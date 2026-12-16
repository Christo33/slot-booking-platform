"""Exercise the documentation validator offline on disposable copies."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
CHECKER = Path("scripts/check_requirements.py")


class RequirementsChecks(unittest.TestCase):
    def test_control_and_mutations(self):
        with tempfile.TemporaryDirectory() as directory:
            copy = Path(directory)
            for path in [*ROOT.glob("*.md"), *ROOT.glob("docs/**/*.md"), *ROOT.glob("docs/design/*.html"), *ROOT.glob("docs/design/*.css"),
                         *ROOT.glob("docs/design/*.yaml"),
                         *ROOT.glob("docs/design/*.dot"), ROOT / CHECKER]:
                target = copy / path.relative_to(ROOT)
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, target)

            def validate():
                return subprocess.run([sys.executable, str(copy / CHECKER)], cwd=copy,
                                      capture_output=True, text=True)

            control = validate()
            self.assertEqual(control.returncode, 0, control.stderr)
            trace = "requirements/traceability"
            protocol = "testing/performance-protocol"
            standards = "database/standards-compliance-matrix"
            governance = "database/data-governance"
            cases = [
                (trace, "AT20", "AT19", "expected AT20"),
                (trace, "BR07 BR08 BR13", "BR07 BR08", "FR03: phase or rule"),
                (trace, "P06", "P99", "FR01: phase or rule"),
                (trace, "BR11", "BR99", "FR01: phase or rule"),
                (trace, "**unrun**", "**passed**", "approval or evidence"),
                ("requirements/srs", "FR02", "FR01", "duplicate IDs"),
                ("requirements/srs", "|---|---|", "|---|", "columns"),
                ("requirements/brd", "(srs.md)", "(missing.md)", "missing.md"),
                ("requirements/brd", "## Outcomes", "Queue policy remains open.", "stale policy"),
                ("requirements/nfr", "negative counters,", "", "NFR09 zero"),
                (standards, "| ISO/IEC 9075 |", "| SQL |", "standards coverage"),
                (standards, "93690.html", "93691.html", "catalogue records"),
                (governance, "DQ03", "DQ02", "data quality coverage"),
                (governance, "AT05 AT12 AT19", "AT05 AT19", "missing measure or scenario"),
                (protocol, "750 Kbps", "750 Mbps", "network profiles"),
                (protocol, "screen readers", "readers", "manual accessibility"),
                (protocol, "Scheduled", "Occasional", "testing frequency"),
                (protocol, "secret scanning", "scanning", "missing required check"),
            ]
            for doc, original, replacement, diagnostic in cases:
                with self.subTest(document=doc, mutation=original):
                    path = copy / "docs" / (doc + ".md")
                    before = path.read_text()
                    self.assertIn(original, before)
                    try:
                        path.write_text(before.replace(original, replacement, 1))
                        result = validate()
                        self.assertEqual(result.returncode, 1)
                        self.assertNotIn("Traceback", result.stderr)
                        self.assertIn(diagnostic, result.stderr)
                    finally:
                        path.write_text(before)


if __name__ == "__main__":
    unittest.main()
