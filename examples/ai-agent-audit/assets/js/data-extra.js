/* 绎衡矩阵 (Kintavrel AI) 2026 扩展拓扑与 12 大交付集群多维重排矩阵 — 离线扩展层
 * 声明：100% 虚构合成测试数据集 (Synthetic Benchmark Dataset)
 * License: MIT */
window.DECK_EXTRA = {
  /* 6 大行业 Agent 云 -> 31 个场景套件 -> 12,400 个活跃 Agent 实例 */
  hierarchy: [
    {
      name: "全渠道客服云",
      weight: 3420,
      headline: "3,420 个活跃 Agent · 黄金闭环率 54.2%",
      detail: "5 个场景套件 · 11 个工作流簇 · 四级路由毛利 74%",
      children: [
        {
          name: "物流催单与改址套件",
          weight: 820,
          children: [
            { name: "异常件拦截改址流", weight: 460 },
            { name: "末端驿站签收核验", weight: 360 }
          ]
        },
        {
          name: "退换货逆向协商套件",
          weight: 760,
          children: [
            { name: "运费险秒批赔付流", weight: 420 },
            { name: "破损举证视觉核验", weight: 340 }
          ]
        },
        {
          name: "会员权益与账单答疑",
          weight: 680,
          children: [
            { name: "积分与黑卡续费池", weight: 380 },
            { name: "满减凑单价保计算", weight: 300 }
          ]
        },
        {
          name: "多语种跨境售后工单",
          weight: 610,
          children: [
            { name: "欧美清关延迟安抚", weight: 340 },
            { name: "东南亚本地退仓流", weight: 270 }
          ]
        },
        {
          name: "高危舆情升级拦截器",
          weight: 550,
          children: [
            { name: "情绪识别秒转专席", weight: 220 },
            { name: "合规承诺词护栏流", weight: 190 },
            { name: "24h 复联回访核销", weight: 140 }
          ]
        }
      ]
    },
    {
      name: "供应链协同云",
      weight: 2480,
      headline: "2,480 个活跃 Agent · 极差高达 53pp",
      detail: "5 个场景套件 · 10 个工作流簇 · 接口契约决定成败",
      children: [
        {
          name: "采购PO自动核验套件",
          weight: 620,
          children: [
            { name: "BOM阶梯价三单比对", weight: 350 },
            { name: "交期变更自动签章", weight: 270 }
          ]
        },
        {
          name: "安全库存动态补货",
          weight: 540,
          children: [
            { name: "门店生鲜日配预测", weight: 310 },
            { name: "大促前置仓水位线", weight: 230 }
          ]
        },
        {
          name: "跨仓调拨异常仲裁器",
          weight: 490,
          children: [
            { name: "缺货拆单路径重算", weight: 280 },
            { name: "滞销品跨区平调流", weight: 210 }
          ]
        },
        {
          name: "供应商交期催办助手",
          weight: 450,
          children: [
            { name: "排产里程碑消息巡检", weight: 260 },
            { name: "延期替代源寻源流", weight: 190 }
          ]
        },
        {
          name: "冷链温控预警联动器",
          weight: 380,
          children: [
            { name: "车载IoT断链秒报损", weight: 210 },
            { name: "口岸冷库抽检派单", weight: 170 }
          ]
        }
      ]
    },
    {
      name: "财税合规云",
      weight: 2160,
      headline: "2,160 个活跃 Agent · 单单毛利 74.5%",
      detail: "5 个场景套件 · 10 个工作流簇 · 结构化 Schema 标杆",
      children: [
        {
          name: "专票三流合一审验器",
          weight: 590,
          children: [
            { name: "税务底账秒级验真", weight: 330 },
            { name: "合同收款流水勾稽", weight: 260 }
          ]
        },
        {
          name: "差旅报销反舞弊稽核",
          weight: 510,
          children: [
            { name: "连号票与行程冲突", weight: 290 },
            { name: "职级标准超标拦截", weight: 220 }
          ]
        },
        {
          name: "跨境关税HS编码归类",
          weight: 420,
          children: [
            { name: "商品成分税则映射", weight: 240 },
            { name: "原产地协定税率池", weight: 180 }
          ]
        },
        {
          name: "月度银企对账调节",
          weight: 360,
          children: [
            { name: "未达账项自动勾对", weight: 210 },
            { name: "多币种汇兑损益表", weight: 150 }
          ]
        },
        {
          name: "研发加计扣除底稿",
          weight: 280,
          children: [
            { name: "工时与立项归集流", weight: 160 },
            { name: "留存备查证据链包", weight: 120 }
          ]
        }
      ]
    },
    {
      name: "零售导购云",
      weight: 1840,
      headline: "1,840 个活跃 Agent · 多轮会话待收敛",
      detail: "5 个场景套件 · 10 个工作流簇 · 缓存命中空间大",
      children: [
        {
          name: "私域企微复购唤醒师",
          weight: 520,
          children: [
            { name: "耗材周期复购提醒", weight: 300 },
            { name: "会员日专属券触达", weight: 220 }
          ]
        },
        {
          name: "尺码肤质精准搭配师",
          weight: 460,
          children: [
            { name: "历史退货尺码纠偏", weight: 260 },
            { name: "成分过敏原排雷流", weight: 200 }
          ]
        },
        {
          name: "大促凑单满减计算器",
          weight: 380,
          children: [
            { name: "跨店津贴最优拆单", weight: 220 },
            { name: "赠品库存实时锁定", weight: 160 }
          ]
        },
        {
          name: "门店导购实时话术伴侣",
          weight: 260,
          children: [
            { name: "竞品参数秒查卡", weight: 150 },
            { name: "离店客户跟进摘要", weight: 110 }
          ]
        },
        {
          name: "沉睡黑卡定向召回器",
          weight: 220,
          children: [
            { name: "高净值流失预警池", weight: 130 },
            { name: "到店体验邀约专席", weight: 90 }
          ]
        }
      ]
    },
    {
      name: "政企法务云",
      weight: 1320,
      headline: "1,320 个活跃 Agent · 长文档高耗区",
      detail: "5 个场景套件 · 10 个工作流簇 · 需清淤过期切片",
      children: [
        {
          name: "采购合同红线审查",
          weight: 380,
          children: [
            { name: "违约责任对等扫描", weight: 220 },
            { name: "付款账期背靠背核验", weight: 160 }
          ]
        },
        {
          name: "招投标废标条款扫描",
          weight: 310,
          children: [
            { name: "资质业绩硬门槛核查", weight: 180 },
            { name: "报价偏离表交叉校验", weight: 130 }
          ]
        },
        {
          name: "劳动用工合规问答",
          weight: 240,
          children: [
            { name: "属地社保裁审口径", weight: 140 },
            { name: "竞业协议有效性库", weight: 100 }
          ]
        },
        {
          name: "知识产权侵权比对",
          weight: 210,
          children: [
            { name: "权利要求书特征拆解", weight: 120 },
            { name: "开源许可证传染扫描", weight: 90 }
          ]
        },
        {
          name: "保密协议NDA秒批流",
          weight: 180,
          children: [
            { name: "标准模板差异高亮", weight: 105 },
            { name: "管辖法院白名单流", weight: 75 }
          ]
        }
      ]
    },
    {
      name: "工业运维云",
      weight: 1180,
      headline: "1,180 个活跃 Agent · 边缘 8B 低延迟标杆",
      detail: "6 个场景套件 · 12 个工作流簇 · P99 仅 3.2 秒",
      children: [
        {
          name: "PLC故障码秒级查手册",
          weight: 340,
          children: [
            { name: "多品牌数控报警码库", weight: 195 },
            { name: "历史维修工单相似检索", weight: 145 }
          ]
        },
        {
          name: "巡检工单语音结构化",
          weight: 260,
          children: [
            { name: "车间降噪语音转表单", weight: 150 },
            { name: "缺陷等级自动派修流", weight: 110 }
          ]
        },
        {
          name: "备品备件寿命预测器",
          weight: 210,
          children: [
            { name: "主轴振动频谱预警", weight: 120 },
            { name: "安全备件最小库存池", weight: 90 }
          ]
        },
        {
          name: "能耗峰谷调度建议",
          weight: 160,
          children: [
            { name: "空压站错峰启停排程", weight: 95 },
            { name: "分时电价套利测算", weight: 65 }
          ]
        },
        {
          name: "EHS安全规程哨兵",
          weight: 110,
          children: [
            { name: "动火登高作业票核验", weight: 65 },
            { name: "危化品MSDS秒查卡", weight: 45 }
          ]
        },
        {
          name: "产线换型SOP引导助手",
          weight: 100,
          children: [
            { name: "夹具扭矩参数核对流", weight: 58 },
            { name: "首件质检放行核销", weight: 42 }
          ]
        }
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
