/* 绎衡矩阵 (Kintavrel AI) 2026 扩展拓扑与 12 大交付集群多维重排矩阵 — 离线扩展层
 * 声明：100% 虚构合成测试数据集 (Synthetic Benchmark Dataset)
 * License: MIT */
window.DECK_EXTRA = {
  /* 6 大行业 Agent 云 -> 31 个场景套件 -> 12,400 个活跃 Agent 实例 */
  hierarchy: [
    {
      name: "全渠道客服云",
      weight: 3420,
      children: [
        { name: "物流催单与改址套件", weight: 820 },
        { name: "退换货逆向协商套件", weight: 760 },
        { name: "会员权益与账单答疑", weight: 680 },
        { name: "多语种跨境售后工单", weight: 610 },
        { name: "高危舆情升级拦截器", weight: 550 }
      ]
    },
    {
      name: "供应链协同云",
      weight: 2480,
      children: [
        { name: "采购PO自动核验套件", weight: 620 },
        { name: "安全库存动态补货Agent", weight: 540 },
        { name: "跨仓调拨异常仲裁器", weight: 490 },
        { name: "供应商交期催办助手", weight: 450 },
        { name: "冷链温控预警联动器", weight: 380 }
      ]
    },
    {
      name: "财税合规云",
      weight: 2160,
      children: [
        { name: "专票三流合一审验器", weight: 590 },
        { name: "差旅报销反舞弊稽核", weight: 510 },
        { name: "跨境关税HS编码归类", weight: 420 },
        { name: "月度银企对账调节Agent", weight: 360 },
        { name: "研发加计扣除底稿生成", weight: 280 }
      ]
    },
    {
      name: "零售导购云",
      weight: 1840,
      children: [
        { name: "私域企微复购唤醒师", weight: 520 },
        { name: "尺码肤质精准搭配师", weight: 460 },
        { name: "大促凑单满减计算器", weight: 380 },
        { name: "门店导购实时话术伴侣", weight: 260 },
        { name: "沉睡黑卡定向召回器", weight: 220 }
      ]
    },
    {
      name: "政企法务云",
      weight: 1320,
      children: [
        { name: "标准采购合同红线审查", weight: 380 },
        { name: "招投标废标条款扫描器", weight: 310 },
        { name: "劳动用工制度合规问答", weight: 240 },
        { name: "知识产权侵权比对助手", weight: 210 },
        { name: "保密协议NDA秒批流", weight: 180 }
      ]
    },
    {
      name: "工业运维云",
      weight: 1180,
      children: [
        { name: "PLC故障码秒级查手册", weight: 340 },
        { name: "巡检工单语音结构化", weight: 260 },
        { name: "备品备件寿命预测器", weight: 210 },
        { name: "能耗峰谷调度建议Agent", weight: 160 },
        { name: "EHS安全规程问答哨兵", weight: 110 },
        { name: "产线换型SOP引导助手", weight: 100 }
      ]
    }
  ],

  /* 12 大区域与行业交付集群四维对比矩阵 */
  clusters: [
    { name: "华东金融信贷集群", note: "长文档重试多", tokensB: 68.4, trueTsr: 36.5, p99Sec: 22.8, netMargin: 38.2 },
    { name: "华南品牌电商集群", note: "四级路由标杆", tokensB: 54.2, trueTsr: 58.6, p99Sec: 4.1, netMargin: 72.8 },
    { name: "华北央国企法务集群", note: "超长上下文高耗", tokensB: 51.6, trueTsr: 31.4, p99Sec: 25.6, netMargin: 24.5 },
    { name: "长三角汽配供应链", note: "指令结构化强", tokensB: 44.8, trueTsr: 54.2, p99Sec: 4.8, netMargin: 69.4 },
    { name: "大湾区跨境物流云", note: "多语种缓存高命中", tokensB: 39.5, trueTsr: 52.8, p99Sec: 5.2, netMargin: 67.0 },
    { name: "全国SaaS财税审单云", note: "最高单单毛利", tokensB: 36.2, trueTsr: 56.4, p99Sec: 4.5, netMargin: 74.5 },
    { name: "华中连锁零售私域", note: "多轮闲聊未收敛", tokensB: 33.8, trueTsr: 33.0, p99Sec: 16.4, netMargin: 29.8 },
    { name: "成渝智能制造边缘云", note: "边缘8B低延迟冠军", tokensB: 26.4, trueTsr: 49.5, p99Sec: 3.2, netMargin: 65.2 },
    { name: "京津冀医药合规集群", note: "护栏误拦率偏高", tokensB: 24.0, trueTsr: 38.2, p99Sec: 14.9, netMargin: 44.0 },
    { name: "山东化工设备运维云", note: "手册切片待清淤", tokensB: 19.6, trueTsr: 41.0, p99Sec: 9.8, netMargin: 53.6 },
    { name: "福建鞋服快反导购云", note: "大促峰值弹性好", tokensB: 16.8, trueTsr: 47.8, p99Sec: 5.6, netMargin: 61.5 },
    { name: "海外亚太出海服务云", note: "跨境API长尾慢", tokensB: 12.7, trueTsr: 35.8, p99Sec: 18.7, netMargin: 41.2 }
  ]
};
