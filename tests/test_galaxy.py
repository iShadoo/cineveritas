"""Check that an authored business hierarchy reaches an offline cover intact."""

import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

from test_portable_decks import ROOT, cli

sys.path.insert(0, str(ROOT / "scripts"))
from deck_galaxy import compile_galaxy


class DataGalaxyTest(unittest.TestCase):
    def test_offline_case(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory) / "deck"
            plan = ROOT / "examples/galaxy-logistics/deck-plan.json"
            built = cli("build_deck.py", "--plan", plan, "--out", out)
            self.assertEqual(built.returncode, 0, built.stderr)
            audited = cli("audit_deck.py", "--root", out)
            self.assertEqual(audited.returncode, 0, audited.stdout + audited.stderr)
            proof = json.loads((out / "tools/evidence.json").read_text(encoding="utf-8"))["galaxy"]
            self.assertEqual(proof["nodeCounts"], [3, 6, 12])
            self.assertEqual((proof["total"], proof["assigned"], proof["unassigned"]), (1195, 1174, 21))
            topology = (out / "assets/js/data-extra.js").read_text(encoding="utf-8")
            tree = json.loads(topology.removeprefix("window.DECK_EXTRA = ").rstrip().removesuffix(";"))["hierarchy"]

            def verify_tree(nodes):
                for node in nodes:
                    count = node["own"] + sum(child["count"] for child in node["children"])
                    self.assertEqual(node["count"], count)
                    verify_tree(node["children"])

            verify_tree(tree)
            self.assertEqual(sum(node["count"] for node in tree), 1174)
            self.assertTrue((out / "assets/js/vendor/three-LICENSE.txt").is_file())
            html = out / "index.html"
            html.write_text(re.sub(r'^.*vendor/three.min.js.*\n', '', html.read_text(encoding="utf-8"), flags=re.M), encoding="utf-8")
            audited = cli("audit_deck.py", "--root", out)
            self.assertNotEqual(audited.returncode, 0)
            self.assertIn("3D galaxy scripts", audited.stdout)

    def test_unique_entities_and_conflicting_attribution(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            rows = path / "items.csv"
            rows.write_text("region,hub,id\nA,N,one\nA,N,one\nA,,two\n,,three\n", encoding="utf-8")
            spec = {"source": "items", "entityField": "id", "entityLabel": "Orders", "totalMetric": "total",
                    "levels": [{"field": "region", "label": "Region"}, {"field": "hub", "label": "Hub"}]}
            sources = {"items": {"path": "items.csv"}}
            cfg, proof = compile_galaxy(spec, sources, {"total": {"value": 3}}, path)
            self.assertEqual(proof["total"], 3)
            self.assertEqual(proof["unassigned"], 1)
            self.assertEqual(cfg["tree"][0]["own"], 1)
            self.assertIsNone(cfg["data"]["brand"])
            with self.assertRaisesRegex(ValueError, "does not match metric"):
                compile_galaxy(spec, sources, {"total": {"value": 4}}, path)
            with rows.open("a", encoding="utf-8") as stream:
                stream.write("B,S,one\n")
            with self.assertRaisesRegex(ValueError, "multiple paths"):
                compile_galaxy(spec, sources, {"total": {"value": 3}}, path)


if __name__ == "__main__":
    unittest.main()
