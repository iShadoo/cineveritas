/* 绎衡矩阵 (Kintavrel AI) 2026 企业级 AI Agent 生产落地与推理经济学审计 — 离线主数据层
 * 声明：100% 虚构合成测试数据集 (Synthetic Benchmark Dataset)，仅用于展示开源引擎能力，与任何真实企业无关
 * License: MIT */
window.DECK_DATA = {
  theme: "violet",
  meta: {
    title: "绎衡矩阵 2026 企业级 AI Agent 生产落地与推理经济学审计",
    badge: "AI AUDIT",
    subtitle: "6 大行业 Agent 云 · 1,860 家企业租户 · 428 亿月度网关 Token 对账与成本重构",
    kicker: "KINTAVREL AI · 2026 PRODUCTION AGENT & TOKEN ECONOMICS BENCHMARK"
  },
  cosmos: {
    emblem: "AI26",
    l1Label: "行业云",
    l2Label: "场景套件",
    l3Label: "工作流簇",
    leafLabel: "生产 Agent 实例"
  },
  defaultSource: "口径声明：绎衡矩阵（Kintavrel AI）纯虚构合成测试数据集（6 大行业云 · 12 交付集群 · FY2026 审计模拟），如有雷同纯属巧合",

  /* 1. 审计底盘与四套台账对齐水位 */
  ledgerScope: {
    heroTokens: 428.0,
    heroUnit: "亿 Token",
    heroCaption: "2026 Q4 月均推理网关原始吞吐量（账面同比暴涨 6.4 倍）",
    chips: [
      { num: 1860, suffix: " 家", label: "在约企业租户总数" },
      { num: 12400, suffix: " 个", label: "生产环境活跃 Agent" },
      { num: 1.84, decimals: 2, suffix: " 亿次", label: "月均生产会话请求" },
      { num: 4620, prefix: "¥", suffix: " 万", label: "单季 GPU 算力直付账单" }
    ],
    ledgers: [
      {
        name: "LLM 推理网关原始日志（Gateway Trace）",
        val: "100.0% 采集",
        pct: 100,
        note: "记录每一次模型请求、重试风暴与 System Prompt 注入字节"
      },
      {
        name: "多云算力计费账单（GPU Billing Ledger）",
        val: "98.6% 核对",
        pct: 98.6,
        note: "覆盖自建 H20/A100 专属集群与三家商业大模型 API 阶梯账单"
      },
      {
        name: "租户业务工单状态库（Ticket Outcome DB）",
        val: "86.4% 贯通",
        pct: 86.4,
        note: "13.6% 私有化单向网关租户仅回传状态码，未回传工单终态"
      },
      {
        name: "坐席接管与 24h 复联审计台（Human Escalation）",
        val: "79.2% 闭环",
        pct: 79.2,
        note: "识别“AI 判定已完成、但用户 24 小时内找人工重办”的假闭环"
      }
    ]
  },

  /* 2. 428 亿网关 Token 泡沫清洗瀑布 */
  tokenWaterfall: [
    {
      kind: "base",
      name: "网关账面原始吞吐",
      valText: "428.0 亿",
      topPct: 0,
      heightPct: 100,
      desc: "对外融资路演口径月度总消耗（100.0%）"
    },
    {
      kind: "cut",
      name: "ReAct 死循环与重试",
      valText: "-121.2 亿",
      topPct: 0,
      heightPct: 28.3,
      desc: "JSON 校验失败、工具超时引发自动循环重试（-28.3%）"
    },
    {
      kind: "cut",
      name: "无缓存提示词复读",
      valText: "-134.0 亿",
      topPct: 28.3,
      heightPct: 31.3,
      desc: "万字静态角色设定与 Schema 每轮重复全量计费（-31.3%）"
    },
    {
      kind: "cut",
      name: "中途弃用与转人工",
      valText: "-72.2 亿",
      topPct: 59.6,
      heightPct: 16.9,
      desc: "多轮拉扯未果后用户关闭窗口或呼叫人工（-16.9%）"
    },
    {
      kind: "final",
      name: "有效闭环净 Token",
      valText: "100.6 亿",
      topPct: 76.5,
      heightPct: 23.5,
      desc: "真正独立办结业务工单的价值产出（仅剩 23.5%）"
    }
  ],

  /* 3. 三大统计红线与评测盲区 */
  redlines: [
    {
      code: "REDLINE 01 · 离线跑分幻觉",
      title: "静态评测集 94.2% vs 线上真闭环 41.2%",
      body: "离线打榜采用清洗过的 500 道标准问答；而生产环境充斥扫描版过期 PDF、口语化残缺指令与接口超时，直接把准确率击穿 53 个百分点。",
      isKey: false
    },
    {
      code: "REDLINE 02 · 均值掩盖长尾延迟",
      title: "平均响应 2.4 秒背后，P99 飙升至 19.8 秒",
      body: "单跳闲聊拉低了算术均值；一旦进入跨系统查单编排，5 跳串行推理叠加工具等待使长尾延迟突破 19 秒，触发 64% 的中途退出。",
      isKey: false
    },
    {
      code: "REDLINE 03 · 核心反虚荣铁律",
      title: "严禁把 Token 消耗增长等同于客户价值",
      body: "审计发现月消耗增速最快的前 30 家租户中，有 19 家是因为工作流死循环放大了账单，其年度续费意愿反而比健康租户低 19 个百分点。",
      isKey: true
    }
  ],

  /* 4. 12 个月全量 Token 膨胀 vs Q1 固定老租户闭环工单量 */
  cohortTrend: {
    months: ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"],
    rawTokenIdx: [100, 124, 152, 185, 226, 268, 355, 462, 538, 584, 615, 640],
    fixedCohortIdx: [100, 105, 111, 116, 120, 124, 127, 129, 131, 134, 136, 138]
  },

  /* 5. 六大高频场景：均值耗时 vs P50 中位数 vs P99 长尾极值（秒） */
  latencyTrap: {
    scenes: ["知识库问答", "工单智能分派", "退换货改签", "财税票据审验", "法务合同审查", "跨系统供应链编排"],
    meanSec: [1.1, 1.4, 2.1, 2.7, 3.2, 3.8],
    p50Sec: [0.8, 1.0, 1.4, 1.9, 2.3, 3.1],
    p99Sec: [4.2, 6.5, 13.8, 17.6, 21.4, 26.4]
  },

  /* 6. 六大行业云内部套件一次办结率（TSR）极差 */
  suiteSpan: [
    { name: "全渠道客服云", badge: "极差 49%", low: 39.0, high: 88.0, lowTag: "复杂投诉协商", highTag: "物流进度查询" },
    { name: "供应链协同云", badge: "极差 53%", low: 33.2, high: 86.2, lowTag: "跨仓异常调拨", highTag: "标准PO核对" },
    { name: "财税合规云", badge: "极差 42%", low: 46.5, high: 88.5, lowTag: "跨境税务抵扣", highTag: "专票三流合一" },
    { name: "零售导购云", badge: "极差 47%", low: 31.8, high: 78.8, lowTag: "高客单搭配促单", highTag: "尺码库存导览" },
    { name: "政企法务云", badge: "极差 46%", low: 29.4, high: 75.4, lowTag: "并购补充协议", highTag: "标准NDA初审" },
    { name: "工业运维云", badge: "极差 44%", low: 36.0, high: 80.0, lowTag: "多传感器根因", highTag: "故障码查手册" }
  ],

  /* 7. 1.84 亿生产会话 5 级质量穿透漏斗 */
  funnelStages: [
    { label: "生产网关接入总会话", countText: "1.84 亿", pct: 100.0, desc: "全年折算月均真实生产流量（剔除压测探针）" },
    { label: "意图识别与权限放行", countText: "1.56 亿", pct: 84.8, desc: "拦截越权查询、提示词注入与超纲闲聊（流失 15.2%）" },
    { label: "RAG 命中有效知识切片", countText: "1.28 亿", pct: 69.6, desc: "向量+重排 Top-5 至少命中 1 条未过期权威文档" },
    { label: "工具链走通且未转人工", countText: "1.14 亿", pct: 61.8, desc: "传统看板汇报的“表观一次办结率（Surface TSR）”" },
    { label: "零幻觉且 24h 无二次复联", countText: "7,581 万", pct: 41.2, desc: "经后置审计确认真实解决问题的“黄金真闭环率”" }
  ],

  /* 8. 7,029 万未闭环会话故障归因（万次） */
  failureSlices: [
    { label: "RAG 切片过期与召回错位", hint: "旧版制度冲突 / 表格解析断裂", value: 3290, colorKey: "coral" },
    { label: "工具 Schema 参数幻觉与超时", hint: "枚举值编造 / 下游 ERP 响应慢", value: 2010, colorKey: "amber" },
    { label: "安全护栏过敏误拦正常诉求", hint: "合规关键词一刀切拒答", value: 998, colorKey: "blue" },
    { label: "基座大模型纯逻辑推理失误", hint: "复杂多跳算术或条件遗漏", value: 731, colorKey: "violet" }
  ],

  /* 9. 算力消耗帕累托洛伦兹曲线与模型档位倒挂 */
  paretoBurn: {
    pctAgents: ["0%", "5%", "8%", "15%", "20%", "35%", "50%", "70%", "85%", "100%"],
    costShare: [0, 48, 63, 77, 84, 92, 96, 98.5, 99.5, 100],
    equalLine: [0, 5, 8, 15, 20, 35, 50, 70, 85, 100],
    tierRows: ["Top 8% 失控高耗实例", "中腰部 32% 业务实例", "长尾 60% 轻量实例", "语义路由改造目标态"],
    tierSegments: [
      { name: "70B+/Frontier 旗舰模型", values: [78.0, 42.0, 24.0, 8.0], colorKey: "coral", textColor: "#1a0706" },
      { name: "14B 领域协同模型", values: [14.0, 31.0, 26.0, 15.0], colorKey: "amber", textColor: "#1b1103" },
      { name: "8B 专精微调小模型", values: [6.0, 20.0, 34.0, 49.0], colorKey: "accent", textColor: "#0a0618" },
      { name: "语义缓存直接命中", values: [2.0, 7.0, 16.0, 28.0], colorKey: "blue", textColor: "#04111f" }
    ]
  },

  /* 10. 六大行业云：旧架构全量旗舰毛利率 vs 新架构四级语义路由毛利率（%） */
  routingMargin: [
    { name: "全渠道客服云", sub: "月闭环 2,840 万单 · 高频重复咨询多", legacyPct: -18.4, cascadePct: 74.2 },
    { name: "零售导购云", sub: "月闭环 1,420 万单 · 多轮闲聊占比高", legacyPct: -24.0, cascadePct: 62.5 },
    { name: "工业运维云", sub: "月闭环 690 万单 · 手册检索密集", legacyPct: -9.6, cascadePct: 66.8 },
    { name: "政企法务云", sub: "月闭环 410 万单 · 超长合同上下文", legacyPct: -14.2, cascadePct: 54.6 },
    { name: "供应链协同云", sub: "月闭环 1,180 万单 · 结构化指令清晰", legacyPct: 8.5, cascadePct: 71.4 },
    { name: "财税合规云", sub: "月闭环 1,041 万单 · 高客单按单计费", legacyPct: 18.2, cascadePct: 76.0 }
  ],

  /* 11. 投委会四大高频灵魂拷问 */
  boardFaq: [
    {
      tag: "证伪 · 降价救不了失控架构",
      tagTone: "bad",
      q: "Q1：商业大模型 API 每年降价 50%，还有必要投入研发四级语义路由吗？",
      a: "必须投。审计表明 59.6% 的无效 Token 源于死循环重试与万字提示词复读，不仅烧钱更直接制造 19.8 秒的 P99 延迟灾难；API 降价无法缩短推理物理耗时，唯有“缓存+8B小模型分流”能把中位耗时压进 0.9 秒。"
    },
    {
      tag: "归因 · 脏数据击穿高分模型",
      tagTone: "warn",
      q: "Q2：为什么客户 PoC 测试准确率普遍超 92%，全量投产首月却跌到 61%？",
      a: "PoC 阶段客户人工挑选了 50 份最新标准制度文档；全量投产后接入企业网盘 3 万份历史附件，存在大量新旧折扣表并存、跨页合并单元格断裂，导致 46.8% 的失败出在“喂错了切片”而非模型不会答。"
    },
    {
      tag: "商业模式 · 告别算力二道贩子",
      tagTone: "acc",
      q: "Q3：企业客户越来越抵触按 Token 充值包续费，定价模型如何重构？",
      a: "全面转向 Outcome-Based（按真闭环工单计费，¥1.8–¥4.5/单）。客户为确定性业务结果买单，而我方通过语义级联路由将单单算力成本从 ¥3.82 压降至 ¥0.64，技术降本红利首次100%转化为软件高毛利。"
    },
    {
      tag: "投入纪律 · 砍掉盲目全参微调",
      tagTone: "blue",
      q: "Q4：是否应该为每个大客户定制训练百亿参数的行业专属大模型？",
      a: "坚决叫停。过去半年 4 个私有百亿模型微调项目平均交付周期 14 周、毛利 -31%，且每次业务规则变更都要重训；改为“标准化切片治理管线 + LoRA 8B 路由分类器”后，交付缩至 9 天、准确率反升 11%。"
    }
  ],

  /* 12. 三条反直觉铁律 + 90 天工程整改路线图 */
  takeaways: [
    {
      num: "IRON LAW 01",
      title: "砍掉网关总 Token 考核，唯一北极星改为“单单真闭环净成本”",
      desc: "把销售与产研奖金从“算力消耗规模”彻底解绑，考核“零幻觉且 24h 不复联的闭环单量 × 单单毛利”。"
    },
    {
      num: "IRON LAW 02",
      title: "80% 的准确率提升来自知识库切片治理与工具契约收敛",
      desc: "纯基座逻辑失误仅占 10.4%；在没有完成文档版本号强制校验与 JSON Schema 强约束前，严禁盲目升级更贵基座。"
    },
    {
      num: "IRON LAW 03",
      title: "大模型只做“最后 8% 疑难兜底”，绝不做全流量守门员",
      desc: "用语义缓存吃掉 28% 高频同义提问，用 8B 专精模型消化 49% 标准工单，让昂贵的旗舰模型只处理复杂长尾。"
    }
  ],
  roadmap: [
    {
      phase: "DAY 01–15 · 止血熔断",
      title: "死循环硬熔断与前缀缓存",
      kpi: "无效 Token 立降 42%",
      detail: "全局强制开启 Prompt Prefix Caching，ReAct 连续报错 ≥2 次立即降级转人工并告警。"
    },
    {
      phase: "DAY 16–45 · 知识清淤",
      title: "RAG 切片时效性与表格重构",
      kpi: "召回命中率 ≥ 86%",
      detail: "上线过期文档自动隔离网关与跨页财税表格结构化解析器，消灭新旧制度冲突幻觉。"
    },
    {
      phase: "DAY 46–70 · 路由切换",
      title: "四级语义级联路由全量接管",
      kpi: "单单成本 ≤ ¥0.64",
      detail: "12 大交付集群完成缓存 + 8B 微调 + 14B 协同 + 旗舰兜底动态分流，P99 压进 5.5 秒。"
    },
    {
      phase: "DAY 71–90 · 商业兑现",
      title: "按真闭环结果计费契约切换",
      kpi: "全站毛利率 ≥ 68%",
      detail: "核心续约租户 100% 接入 24h 无复联真闭环对账看板，完成 Outcome 定价升级。"
    }
  ],
  finale: {
    kicker: "2026 ENTERPRISE AI AUDIT VERDICT",
    headline: "AI 的下半场，不再奖励<em>烧掉最多 Token</em> 的调用者<br>只奖励用最少推理步数<em>交付确定性闭环</em>的架构师",
    subline: "从 428 亿账面泡沫回归 100.6 亿有效净产出 · 单单推理成本 ¥3.82 → ¥0.64 · 整体毛利率 -12.4% → +68.4%"
  }
};
