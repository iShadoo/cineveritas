# 星云数科 · 四象限治理示例（NebulaTech Quadrant Governance）

> **Synthetic data only / 纯虚构合成数据。** 本目录所有组织、部门、人名、工号与数值均为随机生成，仅用于演示 `quadrant-governance` 母版的编译能力，不对应任何真实公司、团队或个人，如有雷同纯属巧合。

| 文件 | 内容 |
| --- | --- |
| `l3_units.csv` | 18 个虚构三级部门的人员结构、MR 产出与门禁覆盖率 |
| `employees.csv` | 400 名虚构员工的产出与工具使用记录 |
| `repos.csv` / `repo_cleaning.csv` | 虚构仓库台账与去噪瀑布 |
| `role_composition.csv` | 各事业群岗位构成 |
| `deck-plan.json` | 声明式汇报方案 |

`employees.csv` 中的 `private_demo_tier` 列**故意未在任何区块中引用**，用来验证编译期会剥离未声明字段（见 `tests/test_v3_playbooks_and_governance.py`）。

```sh
python3 scripts/cineveritas_cli.py build --plan examples/quadrant-governance/deck-plan.json --out ./preview/qg --overwrite
python3 scripts/cineveritas_cli.py audit --root ./preview/qg --require-license
```

> [!NOTE]
> 个人粒度象限仅为能力演示。用于真实员工数据前，请先阅读主 README 的「数据处理、隐私与使用边界」一节。
