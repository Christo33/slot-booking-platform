"""Create a private, disposable Keycloak realm and environment for local execution."""
import argparse
import json
import os
from pathlib import Path
import secrets

parser = argparse.ArgumentParser()
parser.add_argument("directory", type=Path)
parser.add_argument("--test-user", action="store_true")
parser.add_argument("--test-token-seconds", type=int, choices=range(15, 61), metavar="15-60")
args = parser.parse_args()
if args.test_token_seconds and not args.test_user:
    parser.error("--test-token-seconds requires --test-user")
os.umask(0o077)
directory = args.directory.resolve()
directory.mkdir(mode=0o700, parents=True, exist_ok=True)
realm_path = directory / "slot-realm.json"
if realm_path.exists() or (directory / ".env").exists():
    raise SystemExit("Use the existing environment or choose a new directory and Compose project")
web_origin = "http://127.0.0.1:3000"
web_secret = secrets.token_hex(32)
mapper = {
    "name": "slot-api-access-audience",
    "protocol": "openid-connect",
    "protocolMapper": "oidc-audience-mapper",
    "config": {
        "included.custom.audience": "slot-api",
        "access.token.claim": "true",
        "id.token.claim": "false",
    },
}


def client(name, redirect, logout, public):
    return {
        "clientId": name,
        "protocol": "openid-connect",
        "enabled": True,
        "publicClient": public,
        "standardFlowEnabled": True,
        "implicitFlowEnabled": False,
        "directAccessGrantsEnabled": False,
        "serviceAccountsEnabled": False,
        "fullScopeAllowed": False,
        "redirectUris": [redirect],
        "attributes": {
            "pkce.code.challenge.method": "S256",
            "post.logout.redirect.uris": logout,
        },
        "protocolMappers": [mapper],
    }


web = client("slot-web", web_origin + "/auth/callback", web_origin + "/", False)
web["secret"] = web_secret
mobile = client("slot-mobile", "slotbooking://oauth/callback", "slotbooking://oauth/logout", True)
realm = {
    "realm": "slot",
    "enabled": True,
    "sslRequired": "external",
    "registrationAllowed": False,
    "resetPasswordAllowed": False,
    "bruteForceProtected": True,
    "failureFactor": 5,
    "accessTokenLifespan": args.test_token_seconds or 300,
    "ssoSessionIdleTimeout": 900,
    "ssoSessionMaxLifespan": 1800,
    "revokeRefreshToken": True,
    "refreshTokenMaxReuse": 0,
    "clients": [web, mobile],
}
env = {
    "SLOT_IDENTITY_DB_ADMIN_PASSWORD": secrets.token_hex(32),
    "SLOT_IDENTITY_DB_PASSWORD": secrets.token_hex(32),
    "SLOT_REALM_FILE": str(realm_path),
    "AUTH_ISSUER": "http://127.0.0.1:8180/realms/slot",
    "AUTH_ALLOW_LOOPBACK_HTTP": "true",
    "AUTH_WEB_ORIGIN": web_origin,
    "AUTH_WEB_SECRET": web_secret,
}
if args.test_token_seconds:
    env["SLOT_TEST_SESSION_EXPIRY"] = "true"
if args.test_user:
    password = secrets.token_urlsafe(32)
    realm["users"] = [{
        "username": "smoke-user", "enabled": True, "firstName": "Local",
        "lastName": "Smoke", "email": "smoke@example.invalid", "emailVerified": True,
        "credentials": [{"type": "password", "value": password, "temporary": False}],
    }]
    env.update({"SLOT_TEST_USER": "smoke-user", "SLOT_TEST_PASSWORD": password})
with realm_path.open("x") as target:
    json.dump(realm, target)
# The container's unprivileged UID can read the file through its explicit bind mount.
# The host parent remains private.
realm_path.chmod(0o644)
with (directory / ".env").open("x") as target:
    for key, value in env.items():
        if any(c in value for c in "'\n\r"):
            raise SystemExit("Use a directory without quotes or control characters")
        target.write(f"{key}='{value}'\n")
print("Local Keycloak inputs generated")
