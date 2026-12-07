"""Exercise style selection and the style-independent evidence package."""

import json
import sys
import tempfile
import unittest
from pathlib import Path

from test_portable_decks import ROOT, cli

sys.path.insert(0, str(ROOT / "scripts"))
from build_deck import compile_plan
from deck_styles import STYLES, resolve_style


class StyleTest(unittest.TestCase):
    fixture = ROOT / "examples/galaxy-logistics"

    def test_automatic_style_cues_and_fallback(self):
        for style, meta, brief in (
            ("cinematic", {"purpose": "现场演讲"}, {"audience": "管理层", "decision": "复盘"}),
            ("board", {}, {"audience": "管理层", "decision": "方案比选"}),
            ("operations", {}, {"audience": "Operations leads", "decision": "Review exceptions"}),
            ("consulting", {"purpose": "Develop a business case"}, {"audience": "Board", "decision": "Choose"}),
            ("benchmark", {}, {"audience": "评审小组", "decision": "行业对标"}),
            ("data-story", {"purpose": "公众解读"}, {"audience": "运营团队", "decision": "Share"}),
            ("cinematic", {}, {"audience": "Reviewers", "decision": "Discuss the findings"}),
        ):
            with self.subTest(style=style, meta=meta):
                self.assertEqual(resolve_style(meta, brief), (style, "auto"))

    def test_explicit_precedence_and_invalid_options(self):
        plan = json.loads((self.fixture / "deck-plan.json").read_text(encoding="utf-8"))
        plan["meta"].update(style="board", purpose="行业对标")
        for override, style, source in (
            (None, "board", "plan"),
            ("operations", "operations", "cli"),
            ("auto", "benchmark", "auto"),
        ):
            with self.subTest(override=override):
                compiled, _ = compile_plan(plan, self.fixture, override)
                self.assertEqual(compiled["meta"]["style"], style)
                self.assertEqual(compiled["meta"]["styleSource"], source)
                self.assertEqual(plan["meta"]["style"], "board")
        plan["meta"]["style"] = "invalid"
        with self.assertRaisesRegex(ValueError, "Unknown report style"):
            compile_plan(plan, self.fixture)
        plan["meta"].update(style="board", purpose="")
        with self.assertRaisesRegex(ValueError, "meta.purpose"):
            compile_plan(plan, self.fixture)

    def test_six_packages_share_evidence_and_ship_only_used_renderers(self):
        expected_css = (ROOT / "resources/report-styles.css").read_text(encoding="utf-8")
        proof = None
        with tempfile.TemporaryDirectory() as directory:
            for style in STYLES:
                with self.subTest(style=style):
                    out = Path(directory) / style
                    built = cli("build_deck.py", "--plan", self.fixture / "deck-plan.json", "--out", out, "--style", style)
                    self.assertEqual(built.returncode, 0, built.stdout + built.stderr)
                    entry = (out / "index.html").read_text(encoding="utf-8")
                    self.assertIn(f'data-style="{style}"', entry)
                    self.assertTrue((out / "assets/css/custom.css").read_text(encoding="utf-8").endswith(expected_css))
                    evidence = (out / "tools/evidence.json").read_bytes()
                    if proof is None:
                        proof = evidence
                    self.assertEqual(evidence, proof)
                    js = out / "assets/js"
                    data = (js / "data.js").read_text(encoding="utf-8").removeprefix("window.DECK_DATA = ")
                    metadata, _ = json.JSONDecoder().raw_decode(data)
                    self.assertEqual(metadata["style"], style)
                    self.assertEqual(metadata["galaxy"]["total"], 1195)
                    self.assertEqual(metadata["galaxy"]["nodeCounts"], [3, 6, 12])
                    runtime_name = "data-galaxy.js" if style == "cinematic" else "orbital-stage.js"
                    self.assertEqual((js / "cosmos.js").read_bytes(), (ROOT / "resources" / runtime_name).read_bytes())
                    self.assertEqual(bool(metadata["galaxy"]["brand"]), style == "cinematic")
                    self.assertEqual((js / "vendor/three-LICENSE.txt").is_file(), style == "cinematic")
                    self.assertEqual("assets/js/galaxy-logo.js" in entry, style == "cinematic")
                    audit = cli("audit_deck.py", "--root", out, "--require-license")
                    self.assertEqual(audit.returncode, 0, audit.stdout + audit.stderr)
