"""Run against a locally started web foundation with Chromium and Playwright."""
import os
from playwright.sync_api import sync_playwright

origin = os.environ.get("WEB_ORIGIN", "http://127.0.0.1:3000")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page()
    page.goto(origin)
    page.get_by_role("status").get_by_text("API connected.", exact=False).wait_for()
    page.get_by_role("button", name="Check connection").click()
    page.get_by_role("status").get_by_text("API connected.", exact=False).wait_for()
    for width, zoom in [(320, 100), (390, 100), (768, 100), (1280, 100), (320, 200)]:
        page.set_viewport_size({"width": width, "height": 820})
        page.evaluate("zoom => document.documentElement.style.fontSize = zoom", f"{zoom}%")
        assert not page.evaluate("document.documentElement.scrollWidth > innerWidth"), (width, zoom)
    page.reload()
    for text in ("Skip to content", "Customer", "Provider", "Administrator", "Account", "Check connection"):
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement.textContent.trim()") == text, text
    print("Chromium readiness, retry, five layouts and keyboard order passed")
    no_js = browser.new_page(java_script_enabled=False)
    no_js.goto(origin)
    no_js.get_by_role("status").get_by_text("API connected.", exact=False).wait_for()
    with no_js.expect_navigation():
        no_js.get_by_role("button", name="Check connection").click()
    no_js.get_by_role("status").get_by_text("API connected.", exact=False).wait_for()
    print("Server-rendered readiness and retry passed with JavaScript disabled")
    browser.close()
