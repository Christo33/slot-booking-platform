"""Optional static layout check with the cloud image's Chromium and Playwright."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

page_file = Path(__file__).resolve().parents[1] / "docs/design/wireframes.html"
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(offline=True)
    css = page_file.with_name("tokens.css").read_text()
    page.set_content(page_file.read_text().replace(
        '<link rel="stylesheet" href="tokens.css">', f"<style>{css}</style>"))
    for width, scale in [(320, 100), (390, 100), (768, 100), (1280, 100), (320, 200)]:
        page.set_viewport_size({"width": width, "height": 900})
        page.evaluate("size => document.documentElement.style.fontSize = size", f"{scale}%")
        overflow, panels, gap = page.evaluate("""() => [
          document.documentElement.scrollWidth > innerWidth,
          [...document.querySelectorAll('.grid')].map(el =>
            getComputedStyle(el).gridTemplateColumns.split(' ').length),
          getComputedStyle(document.querySelector('nav a')).minHeight
        ]""")
        if overflow or panels != [1 if width <= 736 else 2] * 3 or float(gap[:-2]) < 44:
            raise SystemExit(f"Layout regression: {width=} {scale=} {panels=} {overflow=} {gap=}")
        print(width, scale, panels)
    for target in ("customer", "provider", "admin"):
        page.keyboard.press("Tab")
        if page.evaluate("document.activeElement.hash") != "#" + target:
            raise SystemExit(f"Tab order failed at {target}")
    browser.close()
