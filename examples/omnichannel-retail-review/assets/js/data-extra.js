/* 6 大业务事业群层级树（6 事业群 · 36 城市分部 · 84 商圈网格 · 680 门店）与 12 省级战区四维评价矩阵 */
window.DECK_EXTRA = {
  hierarchy: [
    {
      name: "华东旗舰战区",
      weight: 210,
      headline: "210 家直营门店 · 净营收 16.4 亿",
      detail: "8 个城市分部 · 20 个核心商圈 · 净毛利率 19.6%",
      children: [
        {
          name: "上海核心都市圈",
          weight: 38,
          children: [
            { name: "陆家嘴旗舰群", weight: 14 },
            { name: "徐汇滨江生活群", weight: 13 },
            { name: "虹桥枢纽门店群", weight: 11 },
          ],
        },
        {
          name: "苏南制造都会区",
          weight: 32,
          children: [
            { name: "苏州园区旗舰群", weight: 12 },
            { name: "无锡太湖生活群", weight: 11 },
            { name: "常州新城门店群", weight: 9 },
          ],
        },
        {
          name: "杭州湾品质生活",
          weight: 29,
          children: [
            { name: "钱江新城旗舰群", weight: 11 },
            { name: "未来科技城云仓", weight: 10 },
            { name: "西湖文创体验群", weight: 8 },
          ],
        },
        {
          name: "南京都市商圈部",
          weight: 25,
          children: [
            { name: "新街口核心商圈", weight: 14 },
            { name: "河西新城生活群", weight: 11 },
          ],
        },
        {
          name: "甬舟港口商贸区",
          weight: 24,
          children: [
            { name: "鄞州中心旗舰群", weight: 13 },
            { name: "北仑港湾生鲜仓", weight: 11 },
          ],
        },
        {
          name: "皖中合肥成长区",
          weight: 23,
          children: [
            { name: "政务高新旗舰群", weight: 13 },
            { name: "滨湖新区门店群", weight: 10 },
          ],
        },
        {
          name: "浙南沿海商贸区",
          weight: 20,
          children: [
            { name: "温州鹿城精品群", weight: 11 },
            { name: "台州湾直营门店", weight: 9 },
          ],
        },
        {
          name: "赣北南昌拓展区",
          weight: 19,
          children: [
            { name: "红谷滩中心商圈", weight: 7 },
            { name: "赣江新区生鲜群", weight: 6 },
            { name: "九江沿江直营点", weight: 6 },
          ],
        },
      ],
    },
    {
      name: "华南即时零售",
      weight: 155,
      headline: "155 家门店/前置仓 · 净营收 11.2 亿",
      detail: "7 个城市分部 · 16 个前置仓网 · 净毛利率 17.4%",
      children: [
        {
          name: "深圳科技园集群",
          weight: 32,
          children: [
            { name: "南山高新前置仓", weight: 12 },
            { name: "福田CBD闪送群", weight: 11 },
            { name: "宝安前海云超仓", weight: 9 },
          ],
        },
        {
          name: "广州都会中心区",
          weight: 28,
          children: [
            { name: "天河珠江新城群", weight: 11 },
            { name: "番禺万博生活群", weight: 9 },
            { name: "越秀老城便民仓", weight: 8 },
          ],
        },
        {
          name: "珠江西岸智造区",
          weight: 24,
          children: [
            { name: "佛山千灯湖门店", weight: 13 },
            { name: "珠海横琴口岸仓", weight: 11 },
          ],
        },
        {
          name: "莞惠湾区联动网",
          weight: 24,
          children: [
            { name: "松山湖科技园仓", weight: 13 },
            { name: "南城中心直营群", weight: 11 },
          ],
        },
        {
          name: "闽南厦漳泉集群",
          weight: 20,
          children: [
            { name: "厦门岛内即时仓", weight: 11 },
            { name: "泉州湾品质门店", weight: 9 },
          ],
        },
        {
          name: "福州海峡都市区",
          weight: 14,
          children: [
            { name: "鼓楼东街口商圈", weight: 8 },
            { name: "闽江北岸前置仓", weight: 6 },
          ],
        },
        {
          name: "海南自贸离岛网",
          weight: 13,
          children: [
            { name: "海口国贸直营群", weight: 7 },
            { name: "三亚海棠湾度假仓", weight: 6 },
          ],
        },
      ],
    },
    {
      name: "线上自营商城",
      weight: 95,
      headline: "小程序+APP · 净营收 8.6 亿",
      detail: "6 个数字运营部 · 14 个履约网格 · 黑卡复购率 76%",
      children: [
        {
          name: "黑卡会员运营中心",
          weight: 22,
          children: [
            { name: "家庭周期购专席", weight: 8 },
            { name: "高净值尊享管家", weight: 8 },
            { name: "积分权益兑换池", weight: 6 },
          ],
        },
        {
          name: "次日达中心云超",
          weight: 18,
          children: [
            { name: "华东自动化总仓", weight: 10 },
            { name: "华南温控分拨仓", weight: 8 },
          ],
        },
        {
          name: "冷链生鲜直配网",
          weight: 16,
          children: [
            { name: "产地直采锁鲜线", weight: 9 },
            { name: "夜间航空冷链班", weight: 7 },
          ],
        },
        {
          name: "私域顾问服务台",
          weight: 15,
          children: [
            { name: "店长邻里拼团组", weight: 8 },
            { name: "晚市鲜食闪购组", weight: 7 },
          ],
        },
        {
          name: "家庭周期订阅部",
          weight: 13,
          children: [
            { name: "鲜奶烘焙晨配流", weight: 7 },
            { name: "母婴有机定制箱", weight: 6 },
          ],
        },
        {
          name: "企业福利团购台",
          weight: 11,
          children: [
            { name: "园区下午茶直供", weight: 4 },
            { name: "节令礼盒集采线", weight: 4 },
            { name: "数字提货卡核销", weight: 3 },
          ],
        },
      ],
    },
    {
      name: "华北仓储会员店",
      weight: 98,
      headline: "98 家门店 · 净营收 5.8 亿",
      detail: "6 个城市分部 · 14 个仓储网格 · P90 履约偏慢",
      children: [
        {
          name: "北京东区会员店",
          weight: 22,
          children: [
            { name: "朝阳望京旗舰仓", weight: 8 },
            { name: "亦庄经开仓储店", weight: 7 },
            { name: "通州副中心云仓", weight: 7 },
          ],
        },
        {
          name: "北京西北科创区",
          weight: 20,
          children: [
            { name: "海淀中关村云仓", weight: 11 },
            { name: "昌平未来科学城", weight: 9 },
          ],
        },
        {
          name: "天津滨海港口区",
          weight: 16,
          children: [
            { name: "和平南开核心群", weight: 9 },
            { name: "滨海新区冷链店", weight: 7 },
          ],
        },
        {
          name: "青岛胶东海湾区",
          weight: 15,
          children: [
            { name: "崂山海湾会员店", weight: 8 },
            { name: "西海岸保税直营", weight: 7 },
          ],
        },
        {
          name: "济南鲁中都市区",
          weight: 13,
          children: [
            { name: "历下奥体旗舰群", weight: 7 },
            { name: "高新科创生活店", weight: 6 },
          ],
        },
        {
          name: "冀中石家庄拓展",
          weight: 12,
          children: [
            { name: "裕华中心仓储店", weight: 4 },
            { name: "正定新区物流仓", weight: 4 },
            { name: "保定雄安联动点", weight: 4 },
          ],
        },
      ],
    },
    {
      name: "西南生活中心",
      weight: 82,
      headline: "82 家门店 · 净营收 4.1 亿",
      detail: "5 个城市分部 · 11 个都市商圈 · 新店补贴偏重",
      children: [
        {
          name: "成都高新旗舰区",
          weight: 22,
          children: [
            { name: "金融城交子商圈", weight: 8 },
            { name: "天府新区生活群", weight: 7 },
            { name: "春熙太古精品店", weight: 7 },
          ],
        },
        {
          name: "成都西区生活网",
          weight: 16,
          children: [
            { name: "青羊金沙社区群", weight: 9 },
            { name: "温江光华前置仓", weight: 7 },
          ],
        },
        {
          name: "重庆两江核心区",
          weight: 20,
          children: [
            { name: "江北观音桥旗舰", weight: 11 },
            { name: "渝中解放碑云仓", weight: 9 },
          ],
        },
        {
          name: "昆明滇池生活区",
          weight: 14,
          children: [
            { name: "盘龙中心直营群", weight: 8 },
            { name: "呈贡高原鲜花仓", weight: 6 },
          ],
        },
        {
          name: "贵阳观山湖拓展",
          weight: 10,
          children: [
            { name: "观山湖金融城店", weight: 6 },
            { name: "南明河滨便民店", weight: 4 },
          ],
        },
      ],
    },
    {
      name: "跨境与自有品牌",
      weight: 40,
      headline: "40 个体验店/专柜 · 净营收 2.1 亿",
      detail: "4 个工坊事业部 · 9 条精品产线 · 毛利率 34.2%",
      children: [
        {
          name: "栖尺鲜食中央厨",
          weight: 13,
          children: [
            { name: "现烤欧包工坊线", weight: 5 },
            { name: "低温熟食冷萃线", weight: 4 },
            { name: "时令沙拉净菜线", weight: 4 },
          ],
        },
        {
          name: "有机乳品烘焙坊",
          weight: 13,
          children: [
            { name: "牧场巴氏鲜奶线", weight: 7 },
            { name: "手作甜品研发室", weight: 6 },
          ],
        },
        {
          name: "保税跨境直邮仓",
          weight: 8,
          children: [
            { name: "欧洲酒庄直采馆", weight: 4 },
            { name: "澳新保健营养馆", weight: 4 },
          ],
        },
        {
          name: "口岸免税体验柜",
          weight: 6,
          children: [
            { name: "香化美妆体验吧", weight: 3 },
            { name: "环球精品咖啡吧", weight: 3 },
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
