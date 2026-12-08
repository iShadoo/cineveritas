"""Exercise the Pages file allowlist with a real local build and private canaries."""

import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
DEMOS = ("ai-agent-audit", "omnichannel-retail-review", "saas-quickstart", "galaxy-logistics", "quadrant-governance")


class StagePagesTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        workspace = Path(temporary.name)
        self.repo, self.site = workspace / "repo", workspace / "site"
        self.repo.mkdir()
        for name in ("index.html", "LICENSE"):
            shutil.copyfile(ROOT / name, self.repo / name)
        for name in ("assets", "resources", "scripts", "playbooks", *(f"examples/{demo}" for demo in DEMOS)):
            shutil.copytree(ROOT / name, self.repo / name, ignore=shutil.ignore_patterns("__pycache__"))

    def run_stage(self):
        return subprocess.run([sys.executable, "-B", str(self.repo / "scripts/stage_pages.py"), "--out", str(self.site)],
                              capture_output=True, text=True)

    def test_publishes_only_browser_assets_and_licenses(self):
        canaries = (
            "assets/previews/private.jpg",
            "examples/ai-agent-audit/assets/js/private.js",
            "examples/ai-agent-audit/assets/audio/private.mp3",
            "examples/unapproved/index.html",
            "examples/galaxy-logistics/private.csv",
        )
        for name in canaries:
            path = self.repo / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("PRIVATE_Canary", encoding="utf-8")

        self.site.mkdir()
        staged = self.run_stage()
        self.assertEqual(staged.returncode, 0, staged.stdout + staged.stderr)
        self.assertEqual(len([path for path in self.site.rglob("*") if path.is_file()]), 311)
        self.assertTrue((self.site / "assets/previews/social-preview.png").is_file())
        self.assertEqual({p.name for p in (self.site / "examples").iterdir()}, set(DEMOS))
        for name in canaries:
            self.assertFalse((self.site / name).exists(), name)
        self.assertFalse((self.site / "assets/previews/ai-cover.jpg").exists())
        for demo in DEMOS:
            deck = self.site / "examples" / demo
            self.assertTrue((deck / "index.html").is_file())
            self.assertTrue(any((deck / "assets/audio").glob("*.mp3")), demo)
            self.assertEqual((deck / "LICENSE").read_bytes(), (self.site / "LICENSE").read_bytes())
            self.assertFalse((deck / "tools").exists())
            self.assertFalse((deck / "deck-plan.json").exists())
            self.assertFalse((deck / "parcels.csv").exists())
            self.assertFalse((deck / "daily-parcels.csv").exists())
            self.assertFalse((deck / "logo.svg").exists())
            self.assertFalse((deck / "employees.csv").exists())
        governance_data = (self.site / "examples/quadrant-governance/assets/js/data.js").read_text(encoding="utf-8")
        self.assertNotIn("private_demo_tier", governance_data)
        self.assertNotIn("PRIVATE-DEMO-", governance_data)
        runtime = self.site / "examples/galaxy-logistics/assets/js"
        self.assertTrue((runtime / "galaxy-logo.js").is_file())
        self.assertTrue((runtime / "vendor/three.min.js").is_file())
        self.assertEqual((runtime / "vendor/three-LICENSE.txt").read_bytes(),
                         (ROOT / "resources/vendor/three-LICENSE.txt").read_bytes())

    def test_fails_for_missing_or_symlinked_approved_file(self):
        approved = self.repo / "index.html"
        self.site.mkdir()
        approved.unlink()

        missing = self.run_stage()
        self.assertNotEqual(missing.returncode, 0)
        self.assertIn("Missing approved Pages file: index.html", missing.stderr)
        approved.symlink_to(ROOT / "index.html")
        symlink = self.run_stage()
        self.assertNotEqual(symlink.returncode, 0)
        self.assertIn("must not use a symlink: index.html", symlink.stderr)
        self.assertEqual(list(self.site.iterdir()), [])

    def test_fails_when_plan_uses_unapproved_data(self):
        plan = self.repo / "examples/galaxy-logistics/deck-plan.json"
        spec = json.loads(plan.read_text(encoding="utf-8"))
        spec["sources"]["weekly"]["path"] = "private.csv"
        (plan.parent / "private.csv").write_text("PRIVATE_Canary", encoding="utf-8")
        plan.write_text(json.dumps(spec), encoding="utf-8")

        staged = self.run_stage()
        self.assertNotEqual(staged.returncode, 0)
        self.assertIn("must use the approved CSV and SVG", staged.stderr)
        self.assertFalse(self.site.exists())

    def test_leaves_nonempty_destination_alone(self):
        self.site.mkdir()
        existing = self.site / "keep.txt"
        existing.write_text("keep", encoding="utf-8")

        staged = self.run_stage()
        self.assertNotEqual(staged.returncode, 0)
        self.assertEqual(list(self.site.iterdir()), [existing])
        self.assertEqual(existing.read_text(encoding="utf-8"), "keep")


if __name__ == "__main__":
    unittest.main()
