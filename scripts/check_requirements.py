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
# Review these baselines explicitly when approved mappings change.
required_mapping = {
    'FR01': ('P06', 'BR11'),
    'FR02': ('P07', 'BR12'),
    'FR03': ('P08', 'BR07 BR08 BR13'),
    'FR04': ('P09', 'BR01 BR02 BR08 BR13'),
    'FR05': ('P10/P13', 'BR10 BR06 BR07 BR09 BR13'),
    'FR06': ('P10/P12', 'BR05 BR13'),
    'FR07': ('P10/P12/P13', 'BR01 BR03 BR07 BR10'),
    'FR08': ('P11', 'BR04 BR05 BR06 BR09'),
    'FR09': ('P03/P07', 'BR04 BR09 BR12 BR16'),
    'FR10': ('P19', 'BR12 BR15 BR17'),
    'FR11': ('P14/P15', 'BR04 BR05 BR12 BR14'),
    'NFR01': ('P09–P13/P21', 'BR03 BR04 BR05 BR06 BR09 BR10 BR13 BR17'),
    'NFR02': ('P05/P21', '—'),
    'NFR03': ('P17/P18/P20/P21/P23', '—'),
    'NFR04': ('P02 onward/P23', 'BR11 BR12 BR16'),
    'NFR05': ('P04/P22', '—'),
    'NFR06': ('P00/P24', 'BR14 BR15'),
    'NFR07': ('All', '—'),
    'NFR08': ('P05/P23', 'BR17 BR16'),
    'NFR09': ('P01-02/P03/P05 onward', 'BR16'),
}
mapped = set()
for rid, test, row in zip(fr + nfr, at, entries):
    check(len(row) == 7 and all(cell.strip() for cell in row), f"{rid}: incomplete mapping")
    key, source, phase, policies, criterion, scenario, evidence = map(str.strip, row)
    check(key == rid and scenario.startswith(test + " "), f"{rid}: expected {test}")
    check(source == ("F" if rid in fr else "Q"), f"{rid}: source status")
    expected_phase, required = required_mapping[rid]
    check(phase == expected_phase and sorted(policies.split()) == sorted(required.split()),
          f"{rid}: phase or rule mapping changed")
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
# Check catalogue structure offline. These checks cannot authenticate a publisher.
catalogue = rows(standards, r"\[ISO[^|]+")
ids = re.findall(r"https://www\.iso\.org/standard/(\d+)\.html", standards.read_text())
check(len(catalogue) == 14 and len(ids) == len(set(ids)) == 21
      and all(len(row) == 4 and row[1].isdigit() and row[2].strip() for row in catalogue),
      "catalogue records")
dq = rows(database / "data-governance.md", r"DQ\d+")
check([r[0].strip() for r in dq] == sequence("DQ", 5)
      and all(len(r) == 3 and "AT" in r[2] for r in dq), "data quality coverage")

quality_tests = {
    'DQ01': ['AT02', 'AT20'],
    'DQ02': ['AT20'],
    'DQ03': ['AT04', 'AT08', 'AT20'],
    'DQ04': ['AT05', 'AT12', 'AT19'],
    'DQ05': ['AT18', 'AT20'],
}
for key, measure, review in dq:
    check(measure.strip() and re.findall(r"AT\d+", review) == quality_tests[key.strip()],
          f"{key}: missing measure or scenario")
check("zero tolerance for each count" in (database / "data-governance.md").read_text()
      and ("Zero invalid mandatory or tenant references, unique-key violations, invalid lifecycle "
           "states, negative counters, unexplained allocation drift, missing mandatory fields, "
           "invalid intervals, unapproved schema drift or critical data-quality exceptions.")
      in quality.split("## NFR09")[-1], "NFR09 zero thresholds")

profiles = [
    ['Broadband', '50 Mbps', '10 Mbps', '20 ms', '0%'],
    ['Ordinary mobile', '10 Mbps', '2 Mbps', '80 ms', '0%'],
    ['Constrained mobile', '1.5 Mbps', '750 Kbps', '150 ms', '1%'],
    ['Poor connectivity', '400 Kbps', '200 Kbps', '300 ms', '2%'],
    ['Offline/reconnect', 'Disconnected', 'Disconnected', 'N/A', 'N/A'],
]
method = protocol.read_text()


def section_rows(heading):
    check(f"## {heading}\n" in method, f"missing {heading}")
    section = method.split(f"## {heading}\n", 1)[1].split("\n## ", 1)[0]
    return [line.strip("| ").split(" | ") for line in section.splitlines()
            if line.startswith("| ")][1:]


check(section_rows("Batch 6B network profiles") == profiles, "network profiles")
cadence = section_rows("Testing frequency")
required_checks = {
    "Local/pre-commit": ("formatting", "lint", "targeted fast checks"),
    "Push": ("affected unit tests", "types", "secret scanning"),
    "PR": ("integration", "contract", "migration", "security", "build"),
    "Performance-sensitive PR": ("targeted regression benchmarks",),
    "Scheduled": ("broader regression", "dependency"),
    "Milestone": ("functional", "performance", "security"),
    "Release candidate": ("full release gates", "recovery", "accessibility", "uat"),
}
check([row[0] for row in cadence] == list(required_checks), "testing frequency")
for row in cadence:
    check(len(row) == 2 and all(term in row[1].lower() for term in required_checks[row[0]]),
          f"{row[0]}: missing required check")
manual = method.partition("## Manual accessibility")[2].split("\n## ", 1)[0].lower()
for item in ("keyboard navigation", "screen readers", "focus management", "contrast",
             "text resizing", "touch targets", "error announcements", "date/time selection",
             "localized content", "english", "malayalam"):
    check(item in manual, f"manual accessibility: {item}")

files = [*ROOT.glob("docs/design/*.md"), *database.glob("*.md"), *REQ.glob("*.md"), *ROOT.glob("docs/planning/*.md"), protocol, spec,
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
    unknown = set(re.findall(r"\b(?:N?FR|BR|AT|DQ|W)\d+\b", body)) - set(fr+nfr+br+at+sequence("W", 10)+sequence("DQ", 5))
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
print(f"{len(files)} documents, {links} local links, 11 FR, 9 NFR, 17 BR, 20 AT, 10 workloads, 12 references, 5 DQ rules, 5 profiles, 7 triggers OK")
