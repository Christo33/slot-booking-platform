"""Run with Python 3 from any directory. Checks documentation, never the product."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
REQ = ROOT / "docs/requirements"


def check(condition, message):
    if not condition:
        raise SystemExit(message)


def sequence(prefix, count):
    return [f"{prefix}{i:02}" for i in range(1, count + 1)]


def rows(path, pattern):
    return [line.strip("|").split(" | ") for line in path.read_text().splitlines()
            if re.match(r"^\| " + pattern + r" \|", line)]


fr, nfr = sequence("FR", 11), sequence("NFR", 9)
br, at = sequence("BR", 17), sequence("AT", 20)
spec = ROOT / "PROJECT_SPECIFICATION.md"
protocol = ROOT / "docs/testing/performance-protocol.md"
rules = REQ / "business-rules.md"
matrix = REQ / "traceability.md"
for path, prefix, expected in [(spec, "FR", fr), (REQ / "srs.md", "FR", fr),
                               (rules, "BR", br), (protocol, "W", sequence("W", 10))]:
    actual = [row[0].strip() for row in rows(path, prefix + r"\d+")]
    check(actual == expected, f"{path}: missing, reordered or duplicate IDs {actual}")
quality = (REQ / "nfr.md").read_text()
check(re.findall(r"^## (NFR\d+) ", quality, re.M) == nfr, "NFR definitions")
entries = rows(matrix, r"N?FR\d+")
check(len(entries) == len(at), "matrix length")
mapped = set()
for rid, test, row in zip(fr + nfr, at, entries):
    check(len(row) == 7 and all(cell.strip() for cell in row), f"{rid}: incomplete mapping")
    key, source, phase, policies, criterion, scenario, evidence = map(str.strip, row)
    check(key == rid and scenario.startswith(test + " "), f"{rid}: expected {test}")
    check(source == ("F" if rid in fr else "Q"), f"{rid}: source status")
    check(phase == "All" or re.match(r"P\d\d", phase), f"{rid}: phase")
    if policies != "—":
        mapped.update(policies.split())
check(mapped == set(br), f"rule coverage difference {mapped ^ set(br)}")
check("All 17 rules are approved" in rules.read_text() and "Owner-approved" in quality
      and "**unrun**" in matrix.read_text(), "approval or evidence status")
for term in ("Timed holds only", "no queue holds", "no priority", "At or after 24h"):
    check(term in rules.read_text(), f"review policy change: {term}")

database = ROOT / "docs/database"
standards = database / "standards-compliance-matrix.md"
references = ["ISO/IEC 9075", "ISO/IEC 11179", "ISO/IEC 25012", "ISO 8601",
              "RFC 3339", "RFC 9562", "RFC 3629", "IANA timezone database",
              "ISO/IEC 27001", "ISO/IEC 27002", "ISO/IEC 27701", "ISO 22301"]
records = rows(standards, r"(?:ISO[^|]+|\[(?:RFC|IANA)[^|]+)")
check(len(records) == len(references), "standards coverage")
for name, row in zip(references, records):
    check(len(row) == 5 and all(cell.strip() for cell in row), name)
    source, scope, phase, evidence, limit = row
    check(source.strip().lstrip("[").split("]")[0] == name, name)
    check(re.search(r"N?FR\d+", scope) and re.search(r"P\d+", phase)
          and re.search(r"AT\d+", evidence), f"{name}: missing mapping")
dq = rows(database / "data-governance.md", r"DQ\d+")
check([r[0].strip() for r in dq] == sequence("DQ", 5)
      and all(len(r) == 3 and "AT" in r[2] for r in dq), "data quality coverage")

files = [*database.glob("*.md"), *REQ.glob("*.md"), *ROOT.glob("docs/planning/*.md"), protocol, spec,
         *(ROOT / name for name in ("README.md", "ARCHITECTURE.md", "PROGRESS.md",
                                    "TESTING_STRATEGY.md"))]
stale = re.compile(r"await(?:s|ing) owner decisions|queue policy remains open|"
                   r"queue hold eligibility awaits|open decisions|all 17 decisions are open|"
                   r"queue holds (?:allowed|permitted)|proposed quality objectives|"
                   r"proposed targets remain|resolve BR10|thresholds remain open", re.I)
links = 0
for path in files:
    body = path.read_text()
    check(not stale.search(body), f"{path}: stale policy marker")
    unknown = set(re.findall(r"\b(?:N?FR|BR|AT|W)\d+\b", body)) - set(fr+nfr+br+at+sequence("W", 10))
    check(not unknown, f"{path}: unknown IDs {unknown}")
    for target in re.findall(r"\]\(([^)]+)\)", body):
        if "://" not in target:
            check((path.parent / target.split("#")[0]).is_file(), f"{path}: {target}")
            links += 1
    check(len(re.findall(r"^# ", body, re.M)) == 1, f"{path}: title")
    check(body.count("```") % 2 == 0, f"{path}: code fences")
    lines = body.splitlines()
    width = 0
    for i, line in enumerate(lines):
        if not line.startswith("|"):
            width = 0
            continue
        if not width:
            width = line.count("|")
            check(i+1 < len(lines) and re.fullmatch(r"\|(?: *:?-{3,}:? *\|)+", lines[i+1]),
                  f"{path}:{i+1}: table separator")
        check(line.endswith("|") and line.count("|") == width, f"{path}:{i+1}: columns")
print(f"{len(files)} documents, {links} local links, 11 FR, 9 NFR, 17 BR, 20 AT, 10 workloads, 12 references, 5 DQ rules OK")
