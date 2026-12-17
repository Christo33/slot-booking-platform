"""Exercise confidential-client login against local Keycloak with disposable credentials."""
import os
from time import perf_counter, time
from urllib.parse import parse_qs, urlsplit, urlunsplit, urlencode
from playwright.sync_api import sync_playwright

origin = "http://127.0.0.1:3000"

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    for tamper in (None, "state", "nonce"):
        context = browser.new_context()
        page = context.new_page()
        page.set_default_timeout(10000)
        assert context.request.get(origin + "/auth/session").status == 401
        assert context.request.post(origin + "/auth/login",
                                    headers={"Origin": "https://example.invalid"}).status == 403
        page.goto(origin + "/account?returnTo=https://example.invalid")
        started = perf_counter()
        page.get_by_role("button", name="Sign in", exact=True).click()
        if tamper == "state":
            page.goto(origin + "/auth/callback?state=incorrect&code=discarded")
            page.get_by_text("Sign-in could not be completed", exact=False).wait_for()
            assert context.request.get(origin + "/auth/session").status == 401
            context.close()
            print("Invalid callback state rejected")
            continue
        if tamper == "nonce":
            url = urlsplit(page.url)
            query = parse_qs(url.query)
            assert query.get("nonce"), "Original authorization nonce missing"
            query["nonce"] = ["invalid-test-value"]
            page.goto(urlunsplit(url._replace(query=urlencode(query, doseq=True))))
        page.locator("#username").fill(os.environ["SLOT_TEST_USER"])
        page.locator("#password").fill(os.environ["SLOT_TEST_PASSWORD"])
        flow_cookie = next(c for c in context.cookies() if c["name"] == "__Host-slot-login")
        callbacks = []
        page.on("request", lambda request: callbacks.append(request.url)
                if request.url.startswith(origin + "/auth/callback?") else None)
        page.locator("#kc-login").click()
        if tamper:
            page.get_by_text("Sign-in could not be completed", exact=False).wait_for()
            assert context.request.get(origin + "/auth/session").status == 401
            print("Invalid nonce rejected")
        else:
            page.get_by_text("Signed in.", exact=False).wait_for()
            print(f"Browser login including automation: {(perf_counter() - started)*1000:.0f} ms")
            verified = page.evaluate("async () => {const r = await fetch('/auth/session'); return [r.status, await r.json()];}")
            assert verified[0] == 200 and set(verified[1]) == {"issuer", "subject"}, verified[0]
            cookie = next(c for c in context.cookies() if c["name"] == "__Host-slot-session")
            assert cookie["httpOnly"] and cookie["secure"] and cookie["sameSite"] == "Lax"
            assert cookie["path"] == "/"
            assert len(callbacks) == 1
            replay = browser.new_context()
            replay.add_cookies([flow_cookie])
            replay_page = replay.new_page()
            replay_page.goto(callbacks[0])
            replay_page.get_by_text("Sign-in could not be completed", exact=False).wait_for()
            assert replay_page.evaluate("async () => (await fetch('/auth/session')).status") == 401
            replay.close()
            print("Consumed callback and flow cookie replay rejected")
            page.get_by_role("button", name="Sign out", exact=True).click()
            if "8180" in page.url:
                page.get_by_role("button", name="Logout", exact=False).or_(page.locator("#kc-logout")).first.click()
                page.wait_for_url(origin + "/")
            assert context.request.get(origin + "/auth/session").status == 401
            context.add_cookies([cookie])
            assert page.evaluate("async () => (await fetch('/auth/session')).status") == 401
        context.close()
    print("Keycloak Chromium login, logout, state, nonce, origin and cookie checks passed")
    if os.environ.get("SLOT_TEST_SESSION_EXPIRY"):
        context = browser.new_context()
        page = context.new_page()
        page.goto(origin + "/account")
        page.get_by_role("button", name="Sign in", exact=True).click()
        page.locator("#username").fill(os.environ["SLOT_TEST_USER"])
        page.locator("#password").fill(os.environ["SLOT_TEST_PASSWORD"])
        page.locator("#kc-login").click()
        page.get_by_text("Signed in.", exact=False).wait_for()
        cookie = next(c for c in context.cookies() if c["name"] == "__Host-slot-session")
        assert 0 < cookie["expires"] - time() <= 60
        page.wait_for_timeout(max(0, (cookie["expires"] - time() + 1.5) * 1000))
        context.add_cookies([{**cookie, "expires": int(time()) + 60}])
        assert page.evaluate("async () => (await fetch('/auth/session')).status") == 401
        print("Expired server session rejected even when its cookie was replayed")
        context.close()
    browser.close()
