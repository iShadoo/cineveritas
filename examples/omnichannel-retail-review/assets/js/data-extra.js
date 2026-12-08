/* 6 大业务事业群层级树（供 OrbitalStage 渲染）与 12 省级战区四维评价矩阵 */
window.DECK_EXTRA = {
  hierarchy: [
    {
      name: "华东旗舰战区",
      weight: 210,
      headline: "210 家直营门店 · 净营收 16.4 亿",
      detail: "3 个省区 · 9 个核心商圈 · 净毛利率 19.6%",
      children: [
        {
          name: "沪苏核心都市圈",
          weight: 95,
          children: [
            { name: "浦东陆家嘴旗舰群", weight: 38 },
            { name: "苏锡常都会门店群", weight: 32 },
            { name: "南京新街口商圈群", weight: 25 },
          ],
        },
        {
          name: "浙江品质生活区",
          weight: 72,
          children: [
            { name: "杭州钱江新城群", weight: 31 },
            { name: "宁波湾区生活群", weight: 23 },
            { name: "温台沿海商贸群", weight: 18 },
          ],
        },
        {
          name: "皖赣成长战区",
          weight: 43,
          children: [
            { name: "合肥政文化商圈", weight: 24 },
            { name: "南昌红谷滩门店", weight: 19 },
          ],
        },
      ],
    },
    {
      name: "华南即时零售",
      weight: 155,
      headline: "155 家门店/前置仓 · 净营收 11.2 亿",
      detail: "2 个省区 · 6 个前置仓网 · 净毛利率 17.4%",
      children: [
        {
          name: "广深珠三角集群",
          weight: 108,
          children: [
            { name: "深圳科技园前置仓", weight: 44 },
            { name: "广州天河直营群", weight: 38 },
            { name: "佛莞制造新城仓", weight: 26 },
          ],
        },
        {
          name: "闽琼沿海战区",
          weight: 47,
          children: [
            { name: "厦漳泉海岸门店", weight: 28 },
            { name: "海口免税联动仓", weight: 19 },
          ],
        },
      ],
    },
    {
      name: "线上自营商城",
      weight: 95,
      headline: "小程序+APP · 净营收 8.6 亿",
      detail: "3 个运营中心 · 7 个履约网格 · 黑卡复购率 76%",
      children: [
        {
          name: "黑卡会员中心",
          weight: 42,
          children: [
            { name: "家庭周期购专席", weight: 18 },
            { name: "高净值尊享管家", weight: 14 },
            { name: "积分权益兑换池", weight: 10 },
          ],
        },
        {
          name: "次日达云超部",
          weight: 33,
          children: [
            { name: "华东中心云仓网", weight: 19 },
            { name: "华南冷链云仓网", weight: 14 },
          ],
        },
        {
          name: "企微私域运营",
          weight: 20,
          children: [
            { name: "店长社群团购组", weight: 12 },
            { name: "鲜食晚市闪购组", weight: 8 },
          ],
        },
      ],
    },
    {
      name: "华北仓储会员店",
      weight: 98,
      headline: "98 家门店 · 净营收 5.8 亿",
      detail: "2 个省区 · 5 个仓储网格 · P90 履约偏慢",
      children: [
        {
          name: "京津都市战区",
          weight: 62,
          children: [
            { name: "朝阳望京会员店", weight: 26 },
            { name: "海淀中关村云仓", weight: 20 },
            { name: "天津滨海仓储店", weight: 16 },
          ],
        },
        {
          name: "山东半岛战区",
          weight: 36,
          children: [
            { name: "青岛海湾旗舰群", weight: 20 },
            { name: "济南泉城直营群", weight: 16 },
          ],
        },
      ],
    },
    {
      name: "西南生活中心",
      weight: 82,
      headline: "82 家门店 · 净营收 4.1 亿",
      detail: "2 个省区 · 4 个都市商圈 · 新店补贴偏重",
      children: [
        {
          name: "川渝核心战区",
          weight: 58,
          children: [
            { name: "成都高新旗舰群", weight: 32 },
            { name: "重庆江北观音桥", weight: 26 },
          ],
        },
        {
          name: "云贵拓展战区",
          weight: 24,
          children: [
            { name: "昆明滇池生活群", weight: 14 },
            { name: "贵阳观山湖门店", weight: 10 },
          ],
        },
      ],
    },
    {
      name: "跨境与自有品牌",
      weight: 40,
      headline: "40 个体验店/专柜 · 净营收 2.1 亿",
      detail: "2 个业务线 · 4 个工坊集群 · 毛利率 34.2%",
      children: [
        {
          name: "栖尺鲜食工坊",
          weight: 26,
          children: [
            { name: "现烤烘焙中央厨", weight: 15 },
            { name: "有机熟食冷萃线", weight: 11 },
          ],
        },
        {
          name: "全球精选免税",
          weight: 14,
          children: [
            { name: "保税跨境直邮仓", weight: 8 },
            { name: "口岸精品体验柜", weight: 6 },
          ],
        },
      ],
    },
  ],

  /* 12 个省级战区四把标尺矩阵：[名称, GMV增速倍数, 净毛利率%, 店均月坪效(千元/平), 坪效中位数(千元/平), 新店回本周期(月)] */
  provincial12: [
    ["川渝核心战区", 2.18, 3.8, 3.1, 2.2, 32],
    ["皖赣成长战区", 1.92, 11.4, 3.4, 3.1, 20],
    ["广深珠三角集群", 1.74, 18.2, 5.8, 5.4, 13],
    ["沪苏核心都市圈", 1.65, 20.4, 6.4, 6.0, 11],
    ["浙江品质生活区", 1.58, 18.9, 5.5, 5.1, 12],
    ["云贵拓展战区", 1.54, 5.2, 2.6, 2.0, 29],
    ["闽琼沿海战区", 1.41, 15.6, 4.3, 4.0, 15],
    ["华中两湖战区", 1.33, 13.8, 3.9, 3.6, 17],
    ["山东半岛战区", 1.22, 12.1, 3.5, 3.2, 19],
    ["京津都市战区", 1.14, 8.6, 4.7, 3.1, 25],
    ["西北省会战区", 1.06, 9.4, 2.9, 2.7, 24],
    ["东北调整战区", 0.84, 6.1, 2.3, 2.1, 34],
  ],
};
