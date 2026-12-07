"""Verify the packaged CSV, JSON and Markdown examples through the public CLI."""

import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def cli(script, *args):
    return subprocess.run([sys.executable, "-B", str(ROOT / "scripts" / script), *map(str, args)],
                          capture_output=True, text=True)


class PortableDeckTest(unittest.TestCase):
    def assert_ok(self, result):
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_examples(self):
        with tempfile.TemporaryDirectory() as directory:
            for domain in ("retail", "saas", "operations"):
                with self.subTest(domain=domain):
                    plan = ROOT / "examples" / f"portable-{domain}" / "deck-plan.json"
                    out = Path(directory) / domain
                    self.assert_ok(cli("build_deck.py", "--plan", plan, "--out", out))
                    self.assert_ok(cli("audit_deck.py", "--root", out))
                    proof = json.loads((out / "tools/evidence.json").read_text(encoding="utf-8"))
                    source = json.loads(plan.read_text(encoding="utf-8"))
                    self.assertEqual(list(proof["metrics"]), list(source["metrics"]))
                    self.assertTrue(any(slide["checks"] for slide in proof["slides"]))
                    for key, metric in source["metrics"].items():
                        if "expect" in metric:
                            self.assertAlmostEqual(proof["metrics"][key]["value"], float(metric["expect"]),
                                                   delta=(0.5 * 10 ** -metric.get("decimals", 0)) + 1e-9)
                    narration = json.loads((out / "tools/narration.json").read_text(encoding="utf-8"))
                    self.assertTrue(all(step["audio"] is None and step["speech"] is False
                                        for steps in narration.values() for step in steps))

    def test_audit_detects_missing_step_and_file(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory) / "deck"
            plan = ROOT / "examples/portable-retail/deck-plan.json"
            self.assert_ok(cli("build_deck.py", "--plan", plan, "--out", out))
            timeline = out / "assets/js/timeline.js"
            original = timeline.read_text(encoding="utf-8")
            timeline.write_text(re.sub(r"^\s*\{ cue:.*\n", "", original, count=1, flags=re.M), encoding="utf-8")
            failed = cli("audit_deck.py", "--root", out)
            self.assertNotEqual(failed.returncode, 0)
            self.assertIn("timeline has", failed.stdout)
            timeline.write_text(original, encoding="utf-8")
            (out / "assets/js/plots.js").unlink()
            failed = cli("audit_deck.py", "--root", out)
            self.assertNotEqual(failed.returncode, 0)
            self.assertIn("Missing or out-of-package asset", failed.stdout)

    def test_invalid_comparison_cannot_publish(self):
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            (folder / "source.csv").write_text("period,amount\nold,10\nnew,9\n", encoding="utf-8")
            plan = {
                "meta": {"title": "Source-backed review"},
                "brief": {"audience": "Operations", "decision": "Check the change", "thesis": "Test the direction"},
                "sources": {"data": {"path": "source.csv"}},
                "metrics": {name: {"source": "data", "op": "sum", "field": "amount", "where": {"period": name}}
                            for name in ("old", "new")},
                "slides": [{"id": "direction", "section": "Comparison", "title": "Did volume increase?", "claim": "comparison",
                            "scope": "Two observed periods", "checks": [{"left": "new", "op": ">", "right": "old"}],
                            "steps": [{"text": "Compare the periods"}]}],
            }
            plan_path = folder / "deck-plan.json"
            plan_path.write_text(json.dumps(plan), encoding="utf-8")
            out = folder / "deck"
            failed = cli("build_deck.py", "--plan", plan_path, "--out", out)
            self.assertNotEqual(failed.returncode, 0)
            self.assertIn("Comparison failed", failed.stderr)
            self.assertFalse(out.exists())


if __name__ == "__main__":
    unittest.main()
