"""Check evidence resolution and validation for an authored motion timeline."""

import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path

from test_portable_decks import ROOT, cli

sys.path.insert(0, str(ROOT / "scripts"))
from build_deck import compile_plan


class MotionPlanTest(unittest.TestCase):
    fixture = ROOT / "examples/galaxy-logistics"

    def setUp(self):
        self.plan = json.loads((self.fixture / "deck-plan.json").read_text(encoding="utf-8"))

    def test_motion_and_captions_reach_the_offline_package(self):
        with tempfile.TemporaryDirectory() as directory:
            out = Path(directory) / "deck"
            built = cli("build_deck.py", "--plan", self.fixture / "deck-plan.json", "--out", out)
            self.assertEqual(built.returncode, 0, built.stdout + built.stderr)
            narration = json.loads((out / "tools/narration.json").read_text(encoding="utf-8"))
            trend = narration["daily-trend"][0]
            self.assertEqual(trend["captionStarts"], [0, 1750, 3700])
            self.assertEqual([action["at"] for action in trend["actions"]], [0, 320, 1750, 3400, 3700])
            self.assertIn("20.3%", trend["segs"][-1])
            self.assertEqual(trend["actions"][-1]["text"], "11/27 · 20.3%")
            self.assertIn("captionStarts: [0, 1750, 3700]", (out / "assets/js/timeline.js").read_text(encoding="utf-8"))
            proof = json.loads((out / "tools/evidence.json").read_text(encoding="utf-8"))
            page = next(page for page in proof["slides"] if page["id"] == "daily-trend")
            self.assertEqual(page["sourceIds"], ["daily", "weekly"])
            self.assertEqual(len(page["checks"]), 10)

    def test_rejects_inconsistent_timing_or_data_point(self):
        cases = (
            ("Unknown timed action target", lambda step: step["actions"][0].update(target="missing")),
            ("Action times must be sorted", lambda step: step["actions"][2].update(at=10)),
            ("Trace duration", lambda step: step["actions"][1].update(duration=9000)),
            ("Callout point index", lambda step: step["actions"][-1].update(index=7)),
            ("Callout must follow", lambda step: step["actions"][2].update(series=0)),
            ("Caption times must start at 0", lambda step: step["captions"][0].update(at=50)),
            ("explicit hold", lambda step: step.pop("hold")),
        )
        for message, edit in cases:
            with self.subTest(message=message), self.assertRaisesRegex(ValueError, message):
                plan = copy.deepcopy(self.plan)
                page = next(page for page in plan["slides"] if page["id"] == "daily-trend")
                edit(page["steps"][0])
                compile_plan(plan, self.fixture)
