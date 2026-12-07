"""Verify second-order statistical operators, cohorts, null coverage, and templates in deck_evidence."""

import json
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from deck_evidence import expand_metric_templates, resolve_metrics


class EvidenceV2Test(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.dir = Path(self.tmp.name)
        csv_rows = [
            "author,dept,repo,month,commits,mr,ai_tagged,bot",
            # Power contributor u1: active all 3 months, heavy commits, dominates repo r1
            "u1,plat,r1,2026-09,120,12,20,false",
            "u1,plat,r1,2026-10,150,15,40,false",
            "u1,plat,r1,2026-11,230,23,90,false",
            # Steady AI user u2: active all 3 months
            "u2,plat,r2,2026-09,40,8,10,false",
            "u2,plat,r2,2026-10,50,10,15,false",
            "u2,plat,r2,2026-11,60,12,25,false",
            # Non-AI steady user u3: active all 3 months
            "u3,sec,r1,2026-09,20,2,0,false",
            "u3,sec,r3,2026-10,20,2,0,false",
            "u3,sec,r3,2026-11,24,3,0,false",
            # Sporadic tail users u4, u5: active only 1 month
            "u4,sec,r4,2026-11,6,0,,false",
            "u5,ops,r5,2026-09,4,0,,false",
            # Automated bot row (excluded via ne/in filter)
            "ci-bot,plat,r1,2026-11,600,0,0,true",
        ]
        (self.dir / "activity.csv").write_text("\n".join(csv_rows) + "\n", encoding="utf-8")

    def _resolve(self, metrics, templates=None):
        plan = {
            "sources": {"act": {"path": "activity.csv"}},
            "metrics": metrics,
        }
        if templates is not None:
            plan["metricTemplates"] = templates
        return resolve_metrics(plan, self.dir)

    def test_rich_where_operators_and_percentiles(self):
        res = self._resolve({
            "human_commits": {
                "source": "act", "op": "sum", "field": "commits",
                "where": {"bot": {"ne": "true"}},
            },
            "high_daily_rows": {
                "source": "act", "op": "count",
                "where": {"bot": "false", "commits": {"gte": 50, "lt": 200}},
            },
            "core_depts_commits": {
                "source": "act", "op": "sum", "field": "commits",
                "where": {"bot": "false", "dept": {"in": ["plat", "sec"]}},
            },
            "missing_ai_rows": {
                "source": "act", "op": "count",
                "where": {"bot": "false", "ai_tagged": {"empty": True}},
            },
            "present_ai_rows": {
                "source": "act", "op": "count",
                "where": {"bot": "false", "ai_tagged": {"notEmpty": True}},
            },
            "row_p50": {
                "source": "act", "op": "percentile", "p": 50, "field": "commits",
                "where": {"bot": "false"}, "decimals": 1,
            },
            "row_p90": {
                "source": "act", "op": "percentile", "p": 90, "field": "commits",
                "where": {"bot": "false"}, "decimals": 1,
            },
        })
        self.assertEqual(res["human_commits"]["value"], 724)
        self.assertEqual(res["high_daily_rows"]["value"], 4)
        self.assertEqual(res["core_depts_commits"]["value"], 720)
        self.assertEqual(res["missing_ai_rows"]["value"], 2)
        self.assertEqual(res["present_ai_rows"]["value"], 9)
        # 11 human rows sorted: [4, 6, 20, 20, 24, 40, 50, 60, 120, 150, 230] -> P50 = 40, P90 = 150
        self.assertEqual(res["row_p50"]["value"], 40)
        self.assertEqual(res["row_p90"]["value"], 150)

    def test_group_by_cohorts_lorenz_and_bus_factor(self):
        res = self._resolve({
            # Per-person totals: u1=500, u2=150, u3=64, u4=6, u5=4 (total=724)
            "user_count": {
                "source": "act", "op": "count", "groupBy": "author",
                "where": {"bot": "false"},
            },
            "user_mean": {
                "source": "act", "op": "mean", "field": "commits", "groupBy": "author",
                "where": {"bot": "false"}, "decimals": 1,
            },
            "user_median": {
                "source": "act", "op": "median", "field": "commits", "groupBy": "author",
                "where": {"bot": "false"},
            },
            "top20_share": {
                "source": "act", "op": "topShare", "topPct": 20, "field": "commits",
                "groupBy": "author", "where": {"bot": "false"}, "decimals": 1, "unit": "%",
            },
            "r1_top1_share": {
                "source": "act", "op": "topShare", "topN": 1, "field": "commits",
                "groupBy": "author", "where": {"bot": "false", "repo": "r1"}, "decimals": 1, "unit": "%",
            },
            "fixed_cohort_users": {
                "source": "act", "op": "count", "field": "commits", "groupBy": "author",
                "where": {"bot": "false"},
                "having": {"distinct": {"field": "month", "eq": 3}},
            },
            "core_repos": {
                "source": "act", "op": "count", "field": "commits", "groupBy": "repo",
                "where": {"bot": "false"},
                "having": {"value": {"gte": 100}, "distinct": {"field": "month", "gte": 3}},
            },
        })
        self.assertEqual(res["user_count"]["value"], 5)
        self.assertAlmostEqual(res["user_mean"]["value"], 144.8, places=4)
        self.assertEqual(res["user_median"]["value"], 64)
        # Top 20% of 5 users = 1 user (u1=500) -> 500 / 724 = 69.06077%
        self.assertEqual(res["top20_share"]["text"], "69.1%")
        # Repo r1 human commits: u1=500, u3=20 -> top1 = 500 / 520 = 96.1538%
        self.assertEqual(res["r1_top1_share"]["text"], "96.2%")
        self.assertEqual(res["fixed_cohort_users"]["value"], 3)
        # r1 (520 across 3 months) and r2 (150 across 3 months) qualify; r3 has 44 across 2 months
        self.assertEqual(res["core_repos"]["value"], 2)

    def test_allow_null_min_count_and_templates(self):
        templates = {
            "m_commits_{key}": {
                "over": {"m09": "2026-09", "m10": "2026-10", "m11": "2026-11"},
                "source": "act",
                "op": "sum",
                "field": "commits",
                "where": {"bot": "false", "month": "{item}"},
            }
        }
        res = self._resolve({
            "ops_ai_cov": {
                "source": "act", "op": "mean", "field": "ai_tagged",
                "where": {"bot": "false", "dept": "ops", "ai_tagged": {"notEmpty": True}},
                "minCount": 3, "allowNull": True, "nullText": "AI 字段覆盖不足",
            },
            "ops_ai_ratio": {
                "op": "share", "args": ["ops_ai_cov", "m_commits_m11"],
                "allowNull": True, "nullText": "AI 字段覆盖不足",
            },
        }, templates=templates)
        self.assertIsNone(res["ops_ai_cov"]["value"])
        self.assertEqual(res["ops_ai_cov"]["text"], "AI 字段覆盖不足")
        self.assertIsNone(res["ops_ai_ratio"]["value"])
        self.assertEqual(res["m_commits_m09"]["value"], 184)
        self.assertEqual(res["m_commits_m10"]["value"], 220)
        self.assertEqual(res["m_commits_m11"]["value"], 320)

    def test_template_collision_rejected(self):
        plan = {
            "sources": {"act": {"path": "activity.csv"}},
            "metrics": {"dup_a": {"source": "act", "op": "count"}},
            "metricTemplates": {
                "dup_{key}": {"over": ["a", "b"], "source": "act", "op": "count"},
            },
        }
        with self.assertRaisesRegex(ValueError, "collides"):
            expand_metric_templates(plan)


if __name__ == "__main__":
    unittest.main()
