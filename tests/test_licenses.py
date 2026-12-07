"""Verify the standalone CineVeritas and bundled Three.js notices."""

import tempfile
import unittest
from pathlib import Path

from test_portable_decks import ROOT, cli


class DeckLicenseTest(unittest.TestCase):
    def assert_ok(self, result):
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_compiled_branded_and_plain_decks_copy_the_mit_notice(self):
        expected = (ROOT / "LICENSE").read_bytes()
        with tempfile.TemporaryDirectory() as directory:
            for example in ("galaxy-logistics", "portable-retail"):
                with self.subTest(example=example):
                    plan = ROOT / "examples" / example / "deck-plan.json"
                    out = Path(directory) / example
                    self.assert_ok(cli("build_deck.py", "--plan", plan, "--out", out))
                    self.assertEqual((out / "LICENSE").read_bytes(), expected)
                    vendor_notice = out / "assets/js/vendor/three-LICENSE.txt"
                    if example == "galaxy-logistics":
                        self.assertEqual(vendor_notice.read_bytes(), (ROOT / "resources/vendor/three-LICENSE.txt").read_bytes())
                    else:
                        self.assertFalse(vendor_notice.exists())
                    self.assert_ok(cli("audit_deck.py", "--root", out, "--require-license"))

    def test_scaffolder_copies_the_mit_notice(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory) / "scaffold"
            self.assert_ok(cli("init_deck.py", "--out", out))
            self.assertEqual((out / "LICENSE").read_bytes(), (ROOT / "LICENSE").read_bytes())
            self.assert_ok(cli("audit_deck.py", "--root", out))

    def test_branded_deck_rejects_a_truncated_vendor_notice(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory) / "brand"
            plan = ROOT / "examples/galaxy-logistics/deck-plan.json"
            self.assert_ok(cli("build_deck.py", "--plan", plan, "--out", out))
            (out / "assets/js/vendor/three-LICENSE.txt").write_text("MIT License\n", encoding="utf-8")
            result = cli("audit_deck.py", "--root", out, "--require-license")
            self.assertEqual(result.returncode, 1)
            self.assertIn("Bundled Three.js license differs", result.stdout)

    def test_new_deck_audit_rejects_missing_and_incomplete_notice(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory) / "published"
            plan = ROOT / "examples/portable-retail/deck-plan.json"
            self.assert_ok(cli("build_deck.py", "--plan", plan, "--out", out))
            notice = out / "LICENSE"
            notice.unlink()
            missing = cli("audit_deck.py", "--root", out)
            self.assertEqual(missing.returncode, 1, missing.stdout + missing.stderr)
            self.assertIn("[ERROR] Missing packaged root LICENSE", missing.stdout)

            notice.write_text("MIT License\n", encoding="utf-8")
            incomplete = cli("audit_deck.py", "--root", out)
            self.assertEqual(incomplete.returncode, 1, incomplete.stdout + incomplete.stderr)
            self.assertIn("[ERROR] Root LICENSE is missing the complete CineVeritas MIT notice", incomplete.stdout)

    def test_old_deck_without_notice_can_opt_in_to_strict_audit(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory) / "historical"
            self.assert_ok(cli("init_deck.py", "--out", out))
            data = out / "assets/js/data.js"
            data.write_text(data.read_text(encoding="utf-8").replace('  "cineveritasLicense": "MIT",\n', ""), encoding="utf-8")
            (out / "LICENSE").unlink()

            regular = cli("audit_deck.py", "--root", out)
            self.assert_ok(regular)
            self.assertIn("[WARN] Missing packaged root LICENSE", regular.stdout)
            strict = cli("audit_deck.py", "--root", out, "--require-license")
            self.assertEqual(strict.returncode, 1, strict.stdout + strict.stderr)
            self.assertIn("[ERROR] Missing packaged root LICENSE", strict.stdout)


if __name__ == "__main__":
    unittest.main()
