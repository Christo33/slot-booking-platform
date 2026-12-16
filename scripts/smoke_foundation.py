"""Start built API and web processes, check HTTP behavior and print local timings."""
import argparse
import json
import os
from pathlib import Path
import re
import statistics
import subprocess
import time
import urllib.error
import urllib.request

parser = argparse.ArgumentParser()
parser.add_argument("--api-port", type=int, default=14000)
parser.add_argument("--web-port", type=int, default=13000)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
api = f"http://127.0.0.1:{args.api_port}"
web = f"http://127.0.0.1:{args.web_port}"
children = []


def request(url, headers=None):
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers or {}), timeout=2) as response:
        return response.read(), response.headers


def start(cmd, cwd, env, url):
    start_time = time.perf_counter()
    child = subprocess.Popen(cmd, cwd=cwd, env=env, stdout=subprocess.DEVNULL)
    children.append(child)
    for _ in range(300):
        if child.poll() is not None:
            raise RuntimeError(f"Startup failed for {cwd}")
        try:
            request(url)
            return child, (time.perf_counter() - start_time) * 1000
        except urllib.error.URLError:
            time.sleep(0.05)
    raise RuntimeError(f"Timed out waiting for {url}")


try:
    api_process, api_ms = start(
        ["node", "apps/api/dist/apps/api/src/main.js"], root,
        {**os.environ, "API_PORT": str(args.api_port), "API_HOST": "127.0.0.1"},
        api + "/live",
    )
    web_process, web_ms = start(
        ["node", "node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1",
         "--port", str(args.web_port)], root / "apps/web",
        {**os.environ, "API_ORIGIN": api, "NEXT_TELEMETRY_DISABLED": "1"}, web + "/",
    )
    state = json.loads(request(web + "/api/status")[0])
    assert state["status"] == "ready"
    assert state["database"] == ("reachable" if os.environ.get("DATABASE_URL") else "not_configured")
    latencies = []
    for _ in range(50):
        before = time.perf_counter()
        assert json.loads(request(api + "/live")[0]) == {"status": "ok"}
        latencies.append((time.perf_counter() - before) * 1000)
    page = request(web + "/")[0].decode()
    assert "API connected." in page, "Connectivity status was missing from the server response"
    scripts = set(re.findall(r'<script[^>]+src="([^"]+\.js)"', page))
    assert scripts
    transfer = 0
    encodings = set()
    for script in scripts:
        payload, headers = request(web + script, {"Accept-Encoding": "br, gzip"})
        transfer += len(payload)
        encodings.add(headers.get("Content-Encoding", "identity"))
    print(f"Startup to first HTTP response: API {api_ms:.0f} ms, web {web_ms:.0f} ms")
    print(f"Liveness (50 sequential requests): median {statistics.median(latencies):.2f} ms, "
          f"p95 {sorted(latencies)[47]:.2f} ms")
    print(f"Initial JS script bodies: {transfer} bytes ({', '.join(sorted(encodings))})")
    for name, process in [("API", api_process), ("web", web_process)]:
        status = Path(f"/proc/{process.pid}/status")
        if status.exists():
            rss = next(line for line in status.read_text().splitlines() if line.startswith("VmRSS:"))
            print(f"{name} {rss}")
    api_process.terminate()
    api_process.wait(timeout=15)
    try:
        request(web + "/api/status")
        raise AssertionError("Web reported readiness after API shutdown")
    except urllib.error.HTTPError as error:
        assert error.code == 502, error.code
    assert b"Service connection could not be verified" in request(web + "/")[0]
    print("Production connectivity and API-offline handling passed")
finally:
    for process in reversed(children):
        if process.poll() is None:
            process.terminate()
            process.wait(timeout=15)
