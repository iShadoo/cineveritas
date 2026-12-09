from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import audit_deck  # noqa: E402
from deck_playbooks import validate_plan_against_playbook  # noqa: E402


def _make_slides(cover_block_type: str = "kpi", chart_types: list[str] | None = None,
                 steps_per_slide: int = 2) -> list[dict]:
    charts = chart_types if chart_types is not None else ["bar", "dumbbell"]
    slides = [
        {
            "id": "opening",
            "kind": "cover",
            "surface": "dark",
            "blocks": [{"type": cover_block_type}],
            "steps": [{"text": f"step {i}"} for i in range(steps_per_slide)],
        },
        {
            "id": "s1",
            "kind": "content",
            "surface": "paper",
            "blocks": [{"type": charts[0]}] if len(charts) > 0 else [{"type": "cards"}],
            "steps": [{"text": f"step {i}"} for i in range(steps_per_slide)],
            "checks": [{"left": "a", "op": ">", "right": "b"}],
        },
        {
            "id": "s2",
            "kind": "content",
            "surface": "paper",
            "blocks": [{"type": charts[1]}] if len(charts) > 1 else [{"type": "table"}],
            "steps": [{"text": f"step {i}"} for i in range(steps_per_slide)],
        },
        {
            "id": "s3",
            "kind": "content",
            "surface": "paper",
            "blocks": [{"type": "cards"}],
            "steps": [{"text": f"step {i}"} for i in range(steps_per_slide)],
        },
        {
            "id": "choices",
            "kind": "content",
            "surface": "paper",
            "blocks": [{"type": "options"}],
            "steps": [{"text": f"step {i}"} for i in range(steps_per_slide)],
        },
        {
            "id": "next",
            "kind": "closing",
            "surface": "paper",
            "blocks": [{"type": "roadmap"}],
            "steps": [{"text": f"step {i}"} for i in range(steps_per_slide)],
        },
    ]
    return slides


class AntiDegradationGateTests(unittest.TestCase):
    def test_valid_rich_deck_passes_strategy_option_memo(self) -> None:
        slides = _make_slides(cover_block_type="kpi", chart_types=["bar", "dumbbell"], steps_per_slide=2)
        plan = {"meta": {"playbook": "strategy-option-memo"}, "slides": slides}
        res = validate_plan_against_playbook(plan, slides, "strategy-option-memo", root=ROOT / "playbooks")
        self.assertEqual(res["id"], "strategy-option-memo")

    def test_rejects_table_as_sole_cover_centerpiece(self) -> None:
        slides = _make_slides(cover_block_type="table", chart_types=["bar", "dumbbell"], steps_per_slide=2)
        plan = {"meta": {"playbook": "strategy-option-memo"}, "slides": slides}
        with self.assertRaisesRegex(ValueError, "must not use a raw 'table' as its sole centerpiece"):
            validate_plan_against_playbook(plan, slides, "strategy-option-memo", root=ROOT / "playbooks")

    def test_rejects_wall_of_text_single_chart_deck(self) -> None:
        slides = _make_slides(cover_block_type="kpi", chart_types=["bar"], steps_per_slide=2)
        plan = {"meta": {"playbook": "strategy-option-memo"}, "slides": slides}
        with self.assertRaisesRegex(ValueError, "anti-wall-of-text gate failed"):
            validate_plan_against_playbook(plan, slides, "strategy-option-memo", root=ROOT / "playbooks")

    def test_rejects_single_step_static_deck(self) -> None:
        slides = _make_slides(cover_block_type="kpi", chart_types=["bar", "dumbbell"], steps_per_slide=1)
        plan = {"meta": {"playbook": "strategy-option-memo"}, "slides": slides}
        with self.assertRaisesRegex(ValueError, "pacing gate failed"):
            validate_plan_against_playbook(plan, slides, "strategy-option-memo", root=ROOT / "playbooks")

    def test_audit_flags_post_build_dom_tampering(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            deck = Path(tmp)
            js_dir = deck / "assets" / "js"
            js_dir.mkdir(parents=True)
            (deck / "index.html").write_text(
                "<!doctype html><html><body><script>"
                "document.querySelector('.cd-launch-manual').click();"
                "const p = document.createElement('p'); p.className = 'brief-note';"
                "</script></body></html>",
                encoding="utf-8",
            )
            issues: list[str] = []
            audit_deck.verify_offline_safety(deck, js_dir, issues)
            self.assertTrue(
                any("unauthorized post-build DOM tampering" in item for item in issues),
                f"Expected DOM tampering issue, got: {issues}",
            )


if __name__ == "__main__":
    unittest.main()
