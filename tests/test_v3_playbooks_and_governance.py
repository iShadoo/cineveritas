"""Verify CineVeritas v3 Playbook Packs, CLI commands, PVM/subsetShare operators, quadrant classification, and ledger column whitelisting."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from build_deck import compile_plan
from deck_evidence import resolve_metrics
from deck_playbooks import list_playbooks, scaffold_playbook


def run_cli(*args):
    return subprocess.run(
        [sys.executable, "-B", str(ROOT / "scripts/cineveritas_cli.py"), *map(str, args)],
        capture_output=True,
        text=True,
        check=False,
    )


class V3PlaybooksAndGovernanceTest(unittest.TestCase):
    def test_six_builtin_playbooks_validate_and_cli_lists_them(self):
        packs = list_playbooks()
        ids = {p["id"] for p in packs}
        self.assertEqual(
            ids,
            {
                "panoramic-searchlight",
                "quadrant-governance",
                "fpa-variance-bridge",
                "cohort-growth-loop",
                "incident-risk-postmortem",
                "strategy-option-memo",
            },
        )
        res = run_cli("playbooks", "--json")
        self.assertEqual(res.returncode, 0, res.stderr)
        parsed = json.loads(res.stdout)
        self.assertEqual(len(parsed), 6)

    def test_scaffold_new_playbook_and_compile_exemplar(self):
        with tempfile.TemporaryDirectory() as tmp:
            pb_root = Path(tmp) / "playbooks"
            pb_root.mkdir()
            created = scaffold_playbook("clinical-trial-audit", title="Clinical Trial Audit", root=pb_root)
            self.assertTrue((created / "manifest.json").is_file())
            self.assertTrue((created / "lens.md").is_file())
            self.assertTrue((created / "arc.md").is_file())
            out_deck = Path(tmp) / "built-exemplar"
            built = run_cli(
                "--playbooks-dir", pb_root,
                "build",
                "--plan", created / "exemplar/deck-plan.json",
                "--out", out_deck,
            )
            self.assertEqual(built.returncode, 0, built.stdout + built.stderr)
            self.assertTrue((out_deck / "index.html").is_file())

    def test_subset_share_and_pvm_exact_decomposition(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            (p / "tx.csv").write_text(
                "segment,active,q0,p0,q1,p1\n"
                "Flagship,1,100,20,130,22\n"
                "Core,1,200,10,180,12\n"
                "Dormant,0,50,5,0,5\n",
                encoding="utf-8",
            )
            plan = {
                "sources": {"tx": {"path": "tx.csv"}},
                "metrics": {
                    "flagship_row_sh": {
                        "source": "tx",
                        "op": "subsetShare",
                        "where": {"active": 1, "segment": "Flagship"},
                        "baseWhere": {"active": 1},
                        "decimals": 1,
                        "expect": 50.0,
                    },
                    "flagship_q1_sh": {
                        "source": "tx",
                        "op": "subsetShare",
                        "field": "q1",
                        "where": {"active": 1, "segment": "Flagship"},
                        "baseWhere": {"active": 1},
                        "decimals": 2,
                    },
                    "q0": {"source": "tx", "op": "sum", "field": "q0", "where": {"segment": "Flagship"}},
                    "p0": {"source": "tx", "op": "mean", "field": "p0", "where": {"segment": "Flagship"}},
                    "q1": {"source": "tx", "op": "sum", "field": "q1", "where": {"segment": "Flagship"}},
                    "p1": {"source": "tx", "op": "mean", "field": "p1", "where": {"segment": "Flagship"}},
                    "rev0": {"op": "product", "args": ["q0", "p0"]},
                    "rev1": {"op": "product", "args": ["q1", "p1"]},
                    "total_var": {"op": "difference", "args": ["rev1", "rev0"]},
                    "vol_eff": {"op": "pvmVolume", "args": ["q0", "q1", "p0"], "expect": 600},
                    "prc_eff": {"op": "pvmPrice", "args": ["q1", "p0", "p1"], "expect": 260},
                    "sum_eff": {"op": "sumMetrics", "args": ["vol_eff", "prc_eff"]},
                },
            }
            resolved = resolve_metrics(plan, p)
            self.assertEqual(resolved["total_var"]["value"], 860)
            self.assertEqual(resolved["sum_eff"]["value"], resolved["total_var"]["value"])
            self.assertAlmostEqual(resolved["flagship_q1_sh"]["value"], 13000 / 310, places=4)

    def test_playbook_contract_rejects_missing_blocks_or_disallowed_surface(self):
        fixture = ROOT / "examples/quadrant-governance"
        raw = json.loads((fixture / "deck-plan.json").read_text(encoding="utf-8"))

        # panoramic-searchlight forbids "paper" surface (test on portable-retail which has waterfall + line + rank)
        ret_fixture = ROOT / "examples/portable-retail"
        ret_raw = json.loads((ret_fixture / "deck-plan.json").read_text(encoding="utf-8"))
        wrong_surface = {
            **ret_raw,
            "meta": {**ret_raw["meta"], "playbook": "panoramic-searchlight", "allowCompactPlaybook": True, "surface": "paper"},
        }
        with self.assertRaisesRegex(ValueError, "not permitted by playbook 'panoramic-searchlight'"):
            compile_plan(wrong_surface, ret_fixture)

        # Removing all ledger blocks violates quadrant-governance requiredBlocks
        no_ledger = {
            **raw,
            "slides": [s for s in raw["slides"] if not any(b.get("type") == "ledger" for b in s.get("blocks", []))],
        }
        with self.assertRaisesRegex(ValueError, "requires at least one 'ledger' block"):
            compile_plan(no_ledger, fixture)

    def test_sources_cannot_escape_plan_directory(self):
        fixture = ROOT / "examples/portable-retail"
        with tempfile.TemporaryDirectory() as tmp:
            plan_dir = Path(tmp) / "plan"
            plan_dir.mkdir()
            (Path(tmp) / "sales.csv").write_text((fixture / "sales.csv").read_text(encoding="utf-8"), encoding="utf-8")
            plan_text = (fixture / "deck-plan.json").read_text(encoding="utf-8").replace('"sales.csv"', '"../sales.csv"')
            self.assertIn('"../sales.csv"', plan_text)
            (plan_dir / "deck-plan.json").write_text(plan_text, encoding="utf-8")
            linted = run_cli("lint", "--plan", plan_dir / "deck-plan.json")
            self.assertNotEqual(linted.returncode, 0)
            self.assertIn("inside the plan directory", linted.stderr)

    def test_official_quadrant_governance_builds_audits_and_strips_secret_columns(self):
        fixture = ROOT / "examples/quadrant-governance"
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "governance-deck"
            built = run_cli("build", "--plan", fixture / "deck-plan.json", "--out", out)
            self.assertEqual(built.returncode, 0, built.stdout + built.stderr)
            audited = run_cli("audit", "--root", out, "--require-license", "--require-mp3")
            self.assertEqual(audited.returncode, 0, audited.stdout + audited.stderr)

            data_js = (out / "assets/js/data.js").read_text(encoding="utf-8")
            evidence_json = (out / "tools/evidence.json").read_text(encoding="utf-8")
            # Crucial privacy check: unwhitelisted column private_demo_tier must NEVER leak
            self.assertNotIn("PRIVATE-DEMO-", data_js)
            self.assertNotIn("private_demo_tier", data_js)
            self.assertNotIn("PRIVATE-DEMO-", evidence_json)

            proof = json.loads(evidence_json)
            self.assertEqual(proof["playbook"]["id"], "quadrant-governance")

    def test_voice_synthesis_mp3_and_inline_pack_pass_strict_mp3_audit(self):
        from render_voice import synthesize_deck_voice

        fixture = ROOT / "examples/portable-retail"
        fake_mp3 = b"ID3\x03\x00\x00\x00\x00\x00\x00" + (b"\xff\xfb\x90\x64" + b"\x00" * 100) * 64

        def fake_synth(_text, dest, _voice, _rate):
            dest.write_bytes(fake_mp3)

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "voiced-deck"
            built = run_cli("build", "--plan", fixture / "deck-plan.json", "--out", out, "--speech")
            self.assertEqual(built.returncode, 0, built.stdout + built.stderr)
            narration0 = json.loads((out / "tools/narration.json").read_text(encoding="utf-8"))
            self.assertTrue(all(step["speech"] is True for steps in narration0.values() for step in steps))

            # Mode 1: Standard assets/audio/*.mp3 voiceover
            res1 = synthesize_deck_voice(out, synth_fn=fake_synth, inline=False)
            self.assertGreater(res1["steps"], 0)
            audit1 = run_cli("audit", "--root", out, "--require-mp3")
            self.assertEqual(audit1.returncode, 0, audit1.stdout + audit1.stderr)

            # Mode 2: Single-bundle inline Base64 voice-pack.js ("合一配音包")
            res2 = synthesize_deck_voice(out, synth_fn=fake_synth, inline=True, overwrite=True)
            self.assertTrue(res2["inline"])
            self.assertTrue((out / "assets/js/voice-pack.js").is_file())
            self.assertFalse((out / "assets/audio").exists())
            self.assertIn("voice-pack.js", (out / "index.html").read_text(encoding="utf-8"))
            audit2 = run_cli("audit", "--root", out, "--require-mp3")
            self.assertEqual(audit2.returncode, 0, audit2.stdout + audit2.stderr)

    def test_spoken_text_normalization_and_syllable_estimation(self):
        from build_timeline import clause_weight, estimate_word_syllables
        from render_voice import normalize_spoken_text

        zh = normalize_spoken_text("【看人】把「MR × Tokens」拉通，是备注的 1.9x；11/27 RAG知识库独立办结工单 >= 80%。")
        self.assertIn("M R 与 Token", zh)
        self.assertIn("1.9 倍", zh)
        self.assertIn("11 月 27 日", zh)
        self.assertIn("R A G", zh)
        self.assertIn("闭环工单", zh)
        self.assertNotIn("「", zh)

        en = normalize_spoken_text("FY26 net revenue hit $4.82B at 1.04× same-store growth (+53pp on 8B routers).")
        self.assertIn("fiscal 2026", en)
        self.assertIn("$4.82 billion", en)
        self.assertIn("1.04 times", en)
        self.assertIn("53 percentage points", en)
        self.assertIn("8-billion", en)

        self.assertEqual(estimate_word_syllables("growth"), 1.0)
        self.assertGreaterEqual(estimate_word_syllables("ARR"), 3.0)
        en_seconds = clause_weight("At first glance, ending ARR jumped 88% this year, climbing to $79.2M.") / 4.2
        self.assertGreater(en_seconds, 4.0)
        self.assertLess(en_seconds, 9.5)

    def test_cli_readme_commands_and_overwrite_idempotency(self):
        fixture = ROOT / "examples/quadrant-governance"
        inspected = run_cli("inspect", fixture / "employees.csv")
        self.assertEqual(inspected.returncode, 0, inspected.stdout + inspected.stderr)
        self.assertEqual(json.loads(inspected.stdout)["rows"], 400)

        linted = run_cli("lint", "--plan", fixture / "deck-plan.json")
        self.assertEqual(linted.returncode, 0, linted.stdout + linted.stderr)
        self.assertIn("13 slides", linted.stdout)

        pyproject = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
        for mod in ("cineveritas_cli", "build_deck", "audit_deck", "render_voice", "deck_playbooks", "deck_governance"):
            self.assertIn(f'"{mod}"', pyproject)

        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "qg-out"
            first = run_cli("build", "--plan", fixture / "deck-plan.json", "--out", out)
            self.assertEqual(first.returncode, 0, first.stdout + first.stderr)
            (out / "stale.txt").write_text("old", encoding="utf-8")

            blocked = run_cli("build", "--plan", fixture / "deck-plan.json", "--out", out)
            self.assertNotEqual(blocked.returncode, 0)

            replaced = run_cli("build", "--plan", fixture / "deck-plan.json", "--out", out, "--overwrite")
            self.assertEqual(replaced.returncode, 0, replaced.stdout + replaced.stderr)
            self.assertFalse((out / "stale.txt").exists())


if __name__ == "__main__":
    unittest.main()
