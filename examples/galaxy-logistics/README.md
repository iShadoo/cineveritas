# 岚衡物流 · 履约星系

用虚构的聚合货件台账验证三级业务层级、按实际计数绘点和可替换品牌徽标。每票已签收货件只有一个归属。末行 21 票没有区域归属，另外 27 票归属到珠江分拨但缺少服务类型。

从 Skill 根目录运行以下命令。

```sh
python3 scripts/build_deck.py --plan examples/galaxy-logistics/deck-plan.json --out /tmp/cineveritas-galaxy-logistics
python3 scripts/audit_deck.py --root /tmp/cineveritas-galaxy-logistics --require-license
```

直接打开输出的 `index.html`。首页应有 3 个区域胶囊、6 个分拨环点、12 个服务实心点及 1,195 个货件光点。有区域归属的 1,174 票进入星群，21 票留在外圈。第二步聚焦华南，第三步回到全景。关闭 WebGL 时，同一份本地徽标轮廓以平面形式显示。

进入第三页播放「日趋势复盘」。华北曲线先绘制，1.75 秒时开始绘制华南曲线并切换字幕，3.40 秒高亮 11 月 27 日，3.70 秒标注华南当日逾期率 20.3%。逐日台账为虚构数据，签收量和逾期量均与原周表核对。周内单日高点用来安排复查，逾期原因待核实。

示例方案指定电影叙事。可以用同一份方案生成六种风格。生成目录分别包含各自的播放器、样式和许可文件。

```sh
for style in cinematic board operations consulting benchmark data-story; do
  python3 scripts/build_deck.py --plan examples/galaxy-logistics/deck-plan.json --style "$style" --out "./logistics-$style"
done
```

选择规则和风格适用场景见[汇报风格](../../references/report-styles.md)。
