"""Create environment variables for the isolated local BR11 stack."""
import os
from pathlib import Path
import secrets
import sys
import uuid

os.umask(0o077)
directory = Path(sys.argv[1])
directory.mkdir(mode=0o700, parents=True, exist_ok=True)
password = secrets.token_hex(32)
scheme = "postgresql"
with (directory / ".env").open("x") as target:
    values = {
        "SLOT_GUEST_DB_ADMIN_PASSWORD": secrets.token_hex(32),
        "SLOT_GUEST_DB_PASSWORD": password,
        "GUEST_DATABASE_URL": f"{scheme}://slot_guest:{password}@127.0.0.1:55433/slot_guest",
        "GUEST_HMAC_KEY": secrets.token_hex(32),
        "GUEST_TENANT_ID": str(uuid.uuid4()),
        "GUEST_LOCAL_SMTP": "true",
        "GUEST_WEB_ORIGIN": "http://127.0.0.1:3000",
    }
    for key, value in values.items():
        target.write(f"{key}='{value}'\n")
