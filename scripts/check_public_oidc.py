"""Test the native public client's protocol and API with real Keycloak, using a browser test fixture."""
import base64
import hashlib
import json
import os
import secrets
import re
import statistics
from time import perf_counter
from urllib.error import HTTPError
from urllib.parse import parse_qs, urlencode, urlsplit
from urllib.request import Request, urlopen
from playwright.sync_api import sync_playwright

issuer = os.environ["AUTH_ISSUER"]
api_origin = os.environ.get("TEST_API_ORIGIN", "http://127.0.0.1:4000")
redirect = "slotbooking://oauth/callback"
verifier = secrets.token_urlsafe(48)
challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip("=")
state = secrets.token_urlsafe(24)
params = urlencode({
    "client_id": "slot-mobile", "response_type": "code", "scope": "openid",
    "redirect_uri": redirect, "code_challenge_method": "S256", "code_challenge": challenge,
    "state": state,
})
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page()
    page.goto(issuer + "/protocol/openid-connect/auth?" + params)
    page.locator("#username").fill(os.environ["SLOT_TEST_USER"])
    page.locator("#password").fill(os.environ["SLOT_TEST_PASSWORD"])
    locations = []

    def receive_redirect(route):
        response = route.fetch(max_redirects=0)
        location = response.headers.get("location", "")
        if response.status in (302, 303) and location.startswith(redirect + "?"):
            locations.append(location)
            route.fulfill(status=200, body="Captured registered test callback")
        else:
            route.fulfill(response=response)

    page.route(re.compile(r"/login-actions/authenticate\?"), receive_redirect)
    page.locator("#kc-login").click()
    assert locations, "The public client did not return to its registered callback"
    callback = urlsplit(locations[0])
    query = parse_qs(callback.query)
    assert query.get("state") == [state] and len(query.get("code", [])) == 1
    browser.close()


def grant(fields):
    payload = urlencode({"client_id": "slot-mobile", **fields}).encode()
    with urlopen(issuer + "/protocol/openid-connect/token", data=payload, timeout=5) as response:
        return json.load(response)


def identity(token):
    request = Request(api_origin + "/v1/identity/me", headers={"Authorization": "Bearer " + token})
    with urlopen(request, timeout=3) as response:
        return json.load(response)


credentials = grant({"grant_type": "authorization_code", "code": query["code"][0],
                     "redirect_uri": redirect, "code_verifier": verifier})
start = perf_counter()
external = identity(credentials["access_token"])
cold_ms = (perf_counter() - start) * 1000
assert external["issuer"] == issuer and external["subject"]
samples = []
for _ in range(25):
    start = perf_counter()
    assert identity(credentials["access_token"]) == external
    samples.append((perf_counter()-start)*1000)
try:
    identity(credentials["id_token"])
except HTTPError as error:
    assert error.code == 401
else:
    raise AssertionError("ID token accepted")
renewed = grant({"grant_type": "refresh_token", "refresh_token": credentials["refresh_token"]})
assert identity(renewed["access_token"]) == external
print("Public PKCE, refresh and real ID-token rejection passed")
print(f"First protected request {cold_ms:.2f} ms. 25 warm requests median "
      f"{statistics.median(samples):.2f} ms, p95 {sorted(samples)[23]:.2f} ms")
