"""Measure all initial scripts requested by a fresh Chromium page."""
import argparse
import json
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
parser.add_argument("--runs", type=int, default=3)
parser.add_argument("--budget", type=int, default=150000)
parser.add_argument("--chromium", default="/usr/bin/chromium")
args = parser.parse_args()
assert Path(args.chromium).exists()
compress = """
const z = require('node:zlib');
const fs = require('node:fs');
process.stdout.write(String(z.brotliCompressSync(fs.readFileSync(0), {
  params: {[z.constants.BROTLI_PARAM_QUALITY]: 11}
}).length));
"""


def size(data):
    return int(subprocess.check_output(["node", "-e", compress], input=data)) if data else 0


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chromium)
    for iteration in range(args.runs + 1):
        page = browser.new_page(service_workers="block")
        scripts = {}

        def collect(response):
            if response.request.resource_type in ("script", "worker"):
                scripts[response.url] = response

        page.on("response", collect)
        page.goto(args.url, wait_until="networkidle")
        page.get_by_role("status").get_by_text("API connected.", exact=False).wait_for()
        chunks = {}
        for url, response in sorted(scripts.items()):
            assert response.ok, url
            chunks[url] = size(response.body())
        inline = page.locator("script:not([src])").all_text_contents()
        inline_size = size("\n".join(inline).encode())
        total = sum(chunks.values()) + inline_size
        if iteration:
            print(json.dumps({"run": iteration, "external_bytes": sum(chunks.values()),
                              "inline_bytes": inline_size, "total_bytes": total, "chunks": chunks}), flush=True)
            if total > args.budget:
                raise SystemExit(f"Brotli-equivalent bytes {total} exceed {args.budget}")
        page.close()
    browser.close()
