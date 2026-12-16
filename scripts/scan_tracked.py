"""Baseline high-confidence secret checks on Git index blobs. Never print matches."""
import re
import subprocess
import sys

RULES = {
    "private key": rb"-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----",
    "GitHub token": rb"\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b",
    "AWS access identifier": rb"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b",
    "embedded database password": rb"(?i)\b(?:postgres(?:ql)?|rediss?)://[^/\s:@]+:[^/\s@]+@",
}


def findings(name, data):
    filename = name.rsplit("/", 1)[-1]
    if filename == ".env" or (filename.startswith(".env.") and
                              filename not in {".env.example", ".env.template"}):
        yield "environment file"
    for label, pattern in RULES.items():
        if re.search(pattern, data):
            yield label


def self_test():
    samples = [
        ("note", b"-----BEGIN " + b"PRIVATE KEY-----", "private key"),
        ("note", b"ghp_" + b"x" * 36, "GitHub token"),
        ("note", b"ASIA" + b"A" * 16, "AWS access identifier"),
        ("note", b"postgres://" + b"name:value@host", "embedded database password"),
        ("app/.env.local", b"", "environment file"),
    ]
    for name, sample, expected in samples:
        if list(findings(name, sample)) != [expected]:
            sys.exit(f"Scanner self-test failed for {expected}")
    if list(findings(".env.example", b"DB_URL=")):
        sys.exit("Scanner rejected empty example")
    print("Five synthetic rejections and one clean example passed")


def scan():
    errors = 0
    files = subprocess.check_output(["git", "ls-files", "--stage", "-z"]).split(b"\0")
    for entry in filter(None, files):
        metadata, path = entry.split(b"\t", 1)
        mode, oid, stage = metadata.split()
        if stage != b"0" or mode == b"160000":
            sys.exit("Review unresolved index entries or submodules before scanning")
        data = subprocess.check_output(["git", "cat-file", "blob", oid])
        name = path.decode(errors="backslashreplace")
        for label in findings(name, data):
            print(f"Review {name!a} ({label})", file=sys.stderr)
            errors += 1
    if errors:
        sys.exit("Resolve findings before proceeding")
    print(f"Checked {len(files)-1} tracked files")


if __name__ == "__main__":
    if sys.argv[1:] == ["--self-test"]:
        self_test()
    elif len(sys.argv) == 1:
        scan()
    else:
        sys.exit("Expected no arguments or --self-test")
