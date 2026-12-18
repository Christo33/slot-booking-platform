"""Real Chromium flow with disposable email and loopback Mailpit."""
import json
import os
import re
import time
from urllib.request import urlopen
from uuid import uuid4

from playwright.sync_api import sync_playwright

origin = os.environ.get("GUEST_WEB_ORIGIN", "http://127.0.0.1:3000")
peer = os.environ.get("GUEST_TEST_PEER_ORIGIN")
if peer:
    assert re.fullmatch(r"http://127\.0\.0\.1:[0-9]{1,5}", peer)
    peer_session = peer + "/v1/tenants/" + os.environ["GUEST_TENANT_ID"] + "/guest/session"
destination = f"{uuid4()}@example.invalid"
mail = "http://127.0.0.1:8025/api/v1"
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    context = browser.new_context()
    page = context.new_page()
    page.set_default_timeout(10000)
    page.goto(origin + "/guest")
    response = context.request.post(origin + "/guest/action", headers={"Origin": "https://example.invalid"})
    assert response.status == 403
    page.get_by_label("Email address").fill(destination)
    page.get_by_role("button", name="Send code").click()
    page.get_by_text("If a code can be sent", exact=False).wait_for()
    for _ in range(30):
        with urlopen(mail + "/messages", timeout=2) as inbox:
            listing = json.load(inbox)
        row = next((m for m in listing["messages"] if any(
            receiver["Address"] == destination for receiver in m["To"])), None)
        if row:
            break
        time.sleep(.1)
    assert row, "No SMTP capture for disposable destination"
    with urlopen(mail + "/message/" + row["ID"], timeout=2) as message:
        captured = json.load(message)["Text"]
    match = re.search(r"verification code is (\d{6})\.", captured)
    assert match
    page.get_by_label("Six-digit code").fill(match.group(1))
    page.get_by_role("button", name="Verify code").click()
    page.get_by_text("Email verified.", exact=False).wait_for()
    cookie = next(c for c in context.cookies() if c["name"] == "__Host-slot-guest")
    assert cookie["httpOnly"] and cookie["secure"] and cookie["sameSite"] == "Lax"
    if peer:
        peer_headers = {"Authorization": "Bearer " + cookie["value"]}
        assert context.request.get(peer_session, headers=peer_headers, max_redirects=0).status == 200
    page.get_by_role("button", name="End guest session").click()
    page.get_by_text("Your guest session ended.", exact=True).wait_for()
    if peer:
        assert context.request.get(peer_session, headers=peer_headers, max_redirects=0).status == 401
        print("Guest logout revoked the credential on the second API process")
    context.add_cookies([cookie])
    page.reload()
    page.get_by_text("Your guest session expired.", exact=False).wait_for()
    print("Chromium verified real SMTP OTP, cookie flags, origin denial and revoked-cookie replay")
    browser.close()
