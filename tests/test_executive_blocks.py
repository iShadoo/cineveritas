"""Verify chromeless layouts, executive blocks, multi-step morphing, and customStage guardrails."""

import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path

from test_portable_decks import ROOT, cli

sys.path.insert(0, str(ROOT / "scripts"))
from build_deck import compile_plan


def sample_fixture(folder: Path) -> Path:
    csv_lines = [
        "dept,team,repo,author,month,commits,mr,self_merge,ai_rev",
        "Platform,CoreAPI,gateway,u1,Jul,100,10,9,0",
        "Platform,CoreAPI,gateway,u1,Nov,180,30,10,18",
        "Platform,Infra,mesh,u2,Jul,50,6,5,0",
        "Platform,Infra,mesh,u2,Nov,70,18,7,9",
        "Security,Threat,scanner,u3,Jul,90,4,4,0",
        "Security,Threat,scanner,u3,Nov,130,12,6,5",
        "Security,Audit,compliance,u4,Jul,20,2,2,0",
        "Security,Audit,compliance,u4,Nov,25,4,2,2",
    ]
    (folder / "repo_stats.csv").write_text("\n".join(csv_lines) + "\n", encoding="utf-8")
    (folder / "custom-stage.js").write_text(
        'window.CV_CUSTOM_STAGES.architectureMap = function (ctx) {\n'
        '  const box = ctx.Animator.make("div", "cd-callout is-accent");\n'
        '  box.textContent = "Verified net commits: " + ctx.text("clean_commits");\n'
        '  ctx.container.appendChild(box);\n'
        '  return [function () { box.dataset.stepReady = String(ctx.metric("clean_commits")); }];\n'
        '};\n',
        encoding="utf-8",
    )
    plan = {
        "meta": {"title": "Engineering Telemetry Audit v0.1", "subtitle": "Jul–Nov Internal Activity", "theme": "emerald", "style": "cinematic"},
        "brief": {"audience": "Engineering VP", "decision": "Align v0.2 governance", "thesis": "Volume rose while concentration stayed invariant"},
        "customScript": "custom-stage.js",
        "sources": {"stats": {"path": "repo_stats.csv", "label": "GitLab Export", "locator": "Jul–Nov"}},
        "metrics": {
            "raw_commits": {"source": "stats", "op": "sum", "field": "commits"},
            "cut_bots": {"op": "difference", "args": ["clean_commits", "raw_commits"]},
            "clean_commits": {"source": "stats", "op": "sum", "field": "commits", "where": {"commits": {"lt": 170}}},
            "jul_commits": {"source": "stats", "op": "sum", "field": "commits", "where": {"month": "Jul"}},
            "nov_commits": {"source": "stats", "op": "sum", "field": "commits", "where": {"month": "Nov"}},
            "jul_mr": {"source": "stats", "op": "sum", "field": "mr", "where": {"month": "Jul"}},
            "nov_mr": {"source": "stats", "op": "sum", "field": "mr", "where": {"month": "Nov"}},
            "growth_pct": {"op": "changePct", "args": ["nov_commits", "jul_commits"], "decimals": 1, "unit": "%"},
            "plat_jul": {"source": "stats", "op": "sum", "field": "commits", "where": {"dept": "Platform", "month": "Jul"}},
            "plat_nov": {"source": "stats", "op": "sum", "field": "commits", "where": {"dept": "Platform", "month": "Nov"}},
            "sec_jul": {"source": "stats", "op": "sum", "field": "commits", "where": {"dept": "Security", "month": "Jul"}},
            "sec_nov": {"source": "stats", "op": "sum", "field": "commits", "where": {"dept": "Security", "month": "Nov"}},
            "plat_mr": {"source": "stats", "op": "sum", "field": "mr", "where": {"dept": "Platform"}},
            "sec_mr": {"source": "stats", "op": "sum", "field": "mr", "where": {"dept": "Security"}},
            "plat_med": {"source": "stats", "op": "median", "field": "commits", "where": {"dept": "Platform"}},
            "sec_med": {"source": "stats", "op": "median", "field": "commits", "where": {"dept": "Security"}},
            "missing_cov": {"source": "stats", "op": "mean", "field": "commits", "where": {"dept": "Ops"}, "allowNull": True, "nullText": "Telemetry uninstrumented"},
            "repo_total": {"source": "stats", "op": "count"},
            "repo_s1": {"source": "stats", "op": "count", "where": {"commits": {"gte": 25}}},
            "repo_s2": {"source": "stats", "op": "count", "where": {"commits": {"gte": 90}}},
            "tier_head_n": {"source": "stats", "op": "count", "where": {"commits": {"gte": 100}}},
            "tier_tail_n": {"source": "stats", "op": "count", "where": {"commits": {"lt": 100}}},
            "tier_head_sh": {"source": "stats", "op": "topShare", "topPct": 25, "field": "commits", "decimals": 1},
            "tier_tail_sh": {"source": "stats", "op": "percentile", "p": 25, "field": "commits", "decimals": 1},
        },
        "slides": [
            {
                "id": "scale-clean",
                "section": "Data Bounds",
                "layout": "split-wide",
                "chrome": "none",
                "title": "Decontaminating raw commits before trend analysis",
                "highlight": "Decontaminating",
                "claim": "observation",
                "scope": "Jul–Nov raw export",
                "steps": [
                    {"text": "Raw export totals and waterfall decontamination.", "hold": 4000},
                ],
                "blocks": [
                    {
                        "type": "waterfall",
                        "items": [
                            {"label": "Raw", "sublabel": "All rows", "value": "raw_commits", "kind": "total"},
                            {"label": "Batch cut", "sublabel": ">=170/mo", "value": "cut_bots", "kind": "delta"},
                            {"label": "Clean", "sublabel": "Verified", "value": "clean_commits", "kind": "total"},
                        ],
                    },
                    {
                        "type": "stat-contrast",
                        "variant": "mega",
                        "label": "Verified internal commits",
                        "value": "{{clean_commits}}",
                        "substats": [{"label": "Growth", "value": "{{growth_pct}}"}],
                    },
                ],
            },
            {
                "id": "funnel-and-remap",
                "section": "Structure",
                "layout": "split",
                "chrome": "subtle",
                "title": "Repository funnel and contributor output share",
                "highlight": "output share",
                "claim": "comparison",
                "scope": "Active repos and contributors",
                "checks": [{"left": "nov_commits", "op": ">", "right": "jul_commits"}],
                "steps": [
                    {"text": "Initial repository grid and uniform contributor dots.", "hold": 4200},
                    {
                        "text": "Morph funnel to core spiral and remap contributors by output area.",
                        "hold": 4500,
                        "actions": [
                            {"type": "morph", "target": "repo-funnel", "at": 0, "lens": 2, "duration": 900},
                            {"type": "morph", "target": "user-remap", "at": 200, "lens": 1, "duration": 900},
                        ],
                    },
                ],
                "blocks": [
                    {
                        "id": "repo-funnel",
                        "type": "particles",
                        "mode": "funnel",
                        "total": "repo_total",
                        "stages": [
                            {"label": "All rows", "count": "repo_total"},
                            {"label": ">=25 commits", "count": "repo_s1"},
                            {"label": "Core >=90", "count": "repo_s2", "color": "accent"},
                        ],
                    },
                    {
                        "id": "user-remap",
                        "type": "particles",
                        "mode": "marimekko",
                        "total": "repo_total",
                        "tiers": [
                            {"label": "Head", "count": "tier_head_n", "share": "tier_head_sh", "color": "accent"},
                            {"label": "Tail", "count": "tier_tail_n", "share": "tier_tail_sh", "color": "slate"},
                        ],
                    },
                    {
                        "type": "stat-contrast",
                        "variant": "strip",
                        "step": 2,
                        "items": [
                            {"label": "July baseline", "value": "{{jul_commits}}", "tone": "blue"},
                            {"label": "November peak", "value": "{{nov_commits}}", "tone": "accent"},
                        ],
                    },
                ],
            },
            {
                "id": "dept-morph",
                "section": "Departments",
                "layout": "split",
                "chrome": "none",
                "title": "Re-ranking departments across multiple lenses",
                "highlight": "multiple lenses",
                "claim": "comparison",
                "scope": "Departmental cross-check",
                "checks": [{"left": "plat_nov", "op": ">", "right": "sec_nov"}],
                "steps": [
                    {"text": "First lens: commit volume and rank with median ticks.", "hold": 4000},
                    {
                        "text": "Second lens: morph bars and re-rank by MR with spotlight.",
                        "hold": 4500,
                        "actions": [
                            {"type": "morph", "target": "dept-bars", "at": 0, "lens": 1, "duration": 800},
                            {"type": "morph", "target": "dept-rank", "at": 100, "lens": 1, "duration": 800},
                            {"type": "focus-rows", "target": "dept-rank", "at": 950, "rows": [0], "tone": "accent"},
                        ],
                    },
                ],
                "blocks": [
                    {
                        "id": "dept-bars",
                        "type": "bar",
                        "categories": ["Platform", "Security"],
                        "lenses": [
                            {
                                "label": "Jul vs Nov Commits",
                                "threshold": {"value": "plat_med", "label": "Platform median"},
                                "series": [
                                    {"name": "Jul", "color": "slate", "values": ["plat_jul", "sec_jul"]},
                                    {"name": "Nov", "color": "accent", "values": ["plat_nov", "sec_nov"]},
                                ],
                            },
                            {
                                "label": "Merged MRs",
                                "series": [
                                    {"name": "MRs", "color": "blue", "values": ["plat_mr", "sec_mr"]},
                                ],
                            },
                        ],
                    },
                    {
                        "id": "dept-rank",
                        "type": "rank",
                        "entries": [{"label": "Platform"}, {"label": "Security"}, {"label": "Ops (Uninstrumented)"}],
                        "lenses": [
                            {
                                "label": "Nov Commits",
                                "values": ["plat_nov", "sec_nov", "missing_cov"],
                                "ticks": ["plat_med", "sec_med", None],
                                "baseline": {"value": "sec_nov", "label": "Sec"},
                            },
                            {
                                "label": "Total MRs",
                                "values": ["plat_mr", "sec_mr", "missing_cov"],
                            },
                        ],
                    },
                ],
            },
            {
                "id": "spread-and-top-table",
                "section": "Departments",
                "layout": "split-wide",
                "title": "Intra-group spread and top repository spotlight",
                "highlight": "spotlight",
                "claim": "observation",
                "scope": "Team min-max and repo leaderboard",
                "steps": [
                    {"text": "Full leaderboard and intra-department min-max spread.", "hold": 4000},
                    {
                        "text": "Spotlight single-account dominant rows.",
                        "hold": 4200,
                        "actions": [
                            {"type": "focus-rows", "target": "repo-table", "at": 0, "rows": [0], "tone": "coral"},
                        ],
                    },
                ],
                "blocks": [
                    {
                        "id": "repo-table",
                        "type": "table",
                        "splitColumns": 2,
                        "barColumn": 1,
                        "barValues": ["plat_nov", "sec_nov", "plat_jul", "sec_jul"],
                        "columns": ["Repo", "Commits"],
                        "rows": [
                            ["gateway", "{{plat_nov}}"],
                            ["scanner", "{{sec_nov}}"],
                            ["mesh", "{{plat_jul}}"],
                            ["compliance", "{{sec_jul}}"],
                        ],
                    },
                    {
                        "type": "dumbbell",
                        "items": [
                            {"label": "Platform", "low": "plat_jul", "high": "plat_nov", "lowTag": "Infra", "highTag": "CoreAPI"},
                            {"label": "Security", "low": "sec_jul", "high": "sec_nov", "lowTag": "Audit", "highTag": "Threat"},
                        ],
                    },
                ],
            },
            {
                "id": "monotone-and-roadmap",
                "section": "Governance",
                "layout": "split",
                "title": "Monotone Lorenz curve and v0.2 governance roadmap",
                "highlight": "v0.2",
                "claim": "target",
                "steps": [
                    {"text": "Phase 1 alignment and monotone curve with end labels.", "hold": 4000},
                    {
                        "text": "Advance governance rail to completion.",
                        "hold": 4200,
                        "actions": [
                            {"type": "morph", "target": "gov-roadmap", "at": 0, "lens": 1},
                        ],
                    },
                ],
                "blocks": [
                    {
                        "type": "line",
                        "curve": "monotone",
                        "endLabels": True,
                        "diagonal": {"label": "Equality"},
                        "categories": ["Jul", "Nov"],
                        "series": [
                            {"name": "Commits", "color": "blue", "values": ["jul_commits", "nov_commits"]},
                            {"name": "MRs", "color": "accent", "values": ["jul_mr", "nov_mr"]},
                        ],
                    },
                    {
                        "id": "gov-roadmap",
                        "type": "roadmap",
                        "lenses": [{"activePhases": 1}, {"activePhases": 2}],
                        "phases": [
                            {"stepLabel": "01", "title": "Org Mapping", "text": "Align L3/L4 teams", "deliverable": "Verified roster"},
                            {"stepLabel": "02", "title": "Lead Sign-off", "text": "Confirm repo ownership", "deliverable": "v0.2 baseline"},
                        ],
                    },
                ],
            },
            {
                "id": "sandbox-custom",
                "section": "Governance",
                "layout": "custom",
                "customStage": "architectureMap",
                "metricIds": ["clean_commits"],
                "title": "Controlled custom stage escape hatch",
                "highlight": "escape hatch",
                "claim": "observation",
                "scope": "Verified custom view",
                "steps": [{"text": "Render custom stage using whitelisted metric context.", "hold": 3800}],
            },
        ],
    }
    plan_path = folder / "deck-plan.json"
    plan_path.write_text(json.dumps(plan, indent=2), encoding="utf-8")
    return plan_path


class ExecutiveBlocksTest(unittest.TestCase):
    def test_builds_and_audits_full_v2_executive_plan(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            plan_path = sample_fixture(folder)
            out = folder / "compiled"
            built = cli("build_deck.py", "--plan", plan_path, "--out", out)
            self.assertEqual(built.returncode, 0, built.stdout + built.stderr)
            audited = cli("audit_deck.py", "--root", out, "--require-license")
            self.assertEqual(audited.returncode, 0, audited.stdout + audited.stderr)
            slides_js = (out / "assets/js/slides.js").read_text(encoding="utf-8")
            self.assertIn("window.CV_CUSTOM_STAGES.architectureMap", slides_js)

    def test_rejects_unsafe_custom_script_and_invalid_morph_bounds(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            plan_path = sample_fixture(folder)
            base_plan = json.loads(plan_path.read_text(encoding="utf-8"))

            bad_morph = copy.deepcopy(base_plan)
            bad_morph["slides"][1]["steps"][1]["actions"][0]["lens"] = 9
            with self.assertRaisesRegex(ValueError, "morph lens index is out of range"):
                compile_plan(bad_morph, folder)

            (folder / "custom-stage.js").write_text("fetch('https://example.com/data.json');\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "customScript may not invoke fetch"):
                compile_plan(base_plan, folder)


if __name__ == "__main__":
    unittest.main()
