/* Fictional SaaS Executive Demo Dataset (NovaCloud FY2026) — 100% synthetic sample data */
window.DECK_DATA = {
  theme: "cobalt",
  meta: {
    title: "NovaCloud 年度增长与留存复盘",
    badge: "FY2026",
    subtitle: "虚构云原生 SaaS 经营演示样例 · 账单口径对齐、同批客户净留存与区域多标尺横评",
    kicker: "OPEN-SOURCE DEMO · 离线配音与句级字幕演示",
  },
  cosmos: {
    emblem: "NOVA",
    l1Label: "大区业务群",
    l2Label: "行业战区",
    leafLabel: "付费企业",
  },
  defaultSource: "来源：NovaCloud 虚构演示数据集（FY2026 经审计订阅账单与客户成功埋点，仅用于展示开源引擎能力）。",
  quarters: ["Q1", "Q2", "Q3", "Q4"],
  arrAll: [42.0, 51.5, 63.8, 79.2],
  arrNewLogo: [8.4, 15.2, 26.5, 42.8],
  arrLegacy: [33.6, 36.3, 37.3, 36.4],
  regions: [
    { name: "华东企业战区", arrMult: 1.84, ndr: 118, payback: 11, note: "NDR 领跑" },
    { name: "北美云原生部", arrMult: 2.15, ndr: 104, payback: 19, note: "买量拉新重" },
    { name: "华南数字零售", arrMult: 1.62, ndr: 112, payback: 13, note: "健康均衡" },
    { name: "欧洲合规云部", arrMult: 1.48, ndr: 109, payback: 15, note: "客单价高" },
    { name: "华北政企专区", arrMult: 1.35, ndr: 96, payback: 22, note: "交付周期长" },
    { name: "亚太新兴市场", arrMult: 2.42, ndr: 89, payback: 26, note: "高流失预警" },
    { name: "中西部成长组", arrMult: 1.19, ndr: 101, payback: 14, note: "小单快周转" },
    { name: "生态渠道伙伴", arrMult: 1.76, ndr: 94, payback: 17, note: "折扣率偏高" },
  ],
  roadmap: [
    { date: "M1", label: "锁死净留存与回款口径", pos: 18 },
    { date: "M2", label: "高流失战区客户成功介入", pos: 54 },
    { date: "M3", label: "按回本周期重配买量预算", pos: 86 },
  ],
  actions: [
    { code: "ACT 01", title: "剥离一次性实施费口径", desc: "将定制驻场收入从经常性 ARR 中单列，杜绝虚增订阅基数。", out: "财务双口径底表" },
    { code: "ACT 02", title: "攻坚 90 天首价值激活", desc: "针对未跑通核心工作流的 1,420 家签约企业，建立自动化引导看板。", out: "首季激活率 > 65%" },
    { code: "ACT 03", title: "收紧高流失区折扣权限", desc: "亚太与渠道低于 7 折合同须绑定年度预付与客户成功里程碑。", out: "毛利修复 +4pp" },
    { code: "ACT 04", title: "预算向高 NDR 战区倾斜", desc: "将回本超 20 个月渠道的投放预算切转 30% 至华东与华南复购池。", out: "CAC 回收期 < 15月" },
  ],
};
