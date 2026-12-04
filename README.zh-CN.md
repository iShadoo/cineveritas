# CineVeritas · 真影

<p align="left">
  <a href="./README.md">English</a> &nbsp;|&nbsp; <b>简体中文</b>
</p>

> **用纪录片级的视听舞台，交付脱水后的数据真相。**  
> 面向 **Claude Code、Google Antigravity、Cursor 与 Codex** 的零依赖、离线双击直开（`file://`）、反虚荣指标高管数据洞察汇报技能。

[![CI Quality Gate](https://github.com/iShadoo/cineveritas/actions/workflows/ci.yml/badge.svg)](https://github.com/iShadoo/cineveritas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-a794ff.svg)](./LICENSE)
[![Live Showcase](https://img.shields.io/badge/在线交互展厅-GitHub_Pages-e879f9.svg)](https://ishadoo.github.io/cineveritas/?lang=zh)
[![Zero Dependencies](https://img.shields.io/badge/运行时外部依赖-零-2dd48f.svg)](#核心技术能力)
[![Offline Ready](https://img.shields.io/badge/离线协议-file%3A%2F%2F_双击直开-f7b249.svg)](#在线交互演示画廊)
[![Agent Skill](https://img.shields.io/badge/SKILL.md-Claude_Code_%7C_Antigravity_%7C_Cursor-4ba3ff.svg)](#一键安装)

<p align="center">
  <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/">
    <img src="./assets/previews/ai-cover.jpg" alt="CineVeritas 智穹智能 AI 推理审计舞台" width="100%" />
  </a>
</p>
<p align="center">
  <b>👉 <a href="https://ishadoo.github.io/cineveritas/?lang=zh">进入中文在线展厅</a></b> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/">▶ AI 推理审计旗舰案例</a> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/omnichannel-retail-review/">▶ 全渠道零售旗舰案例</a> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/saas-quickstart/">▶ 纯英文 SaaS 入门样板</a>
</p>

---

## 为什么需要「真影 CineVeritas」？

大多数 AI 生成的汇报材料容易陷入两个极端：要么是堆砌虚荣总指标的静态文字卡片，要么是依赖 Node/Vite 打包服务、发给老板双击本地 `index.html` 就跨域报错白屏的前端工程。

**CineVeritas（真影）** 致敬纪录片流派 *Cinéma Vérité（真实电影）*，让 AI 编程智能体能将任意行业的杂乱底表、周报或分析文档，一键转化为 **1920×1080 暗黑数据电影感交互汇报**：

- **内置“冷峻审计官”反虚荣纪律**：强制使用断言-证据式标题（Assertion-Evidence），均值必配中位数（P50）与长尾极值（P90/P99），账面暴涨必拆同口径老客队列（Cohort）与帕累托集中度。
- **真正双击离线即播（`file://` 零跨域）**：彻底禁用 ES Module、本地 `fetch()` 与外链 CDN。打包成压缩包通过微信/飞书发给高管，解压双击 `index.html` 即刻全屏演播。
- **中英文多语种自动适应**：共用同一套 `SKILL.md` 与底层引擎——用中文提问即产出中文大屏与中文语音字幕，用英文提问即自动产出纯英文大屏与英文语音字幕。

---

## 在线交互演示画廊

点击下方任意真实渲染截图或 **`▶ 在线交互体验`**，即可通过 GitHub Pages 直接在浏览器全屏试玩（无需克隆或安装）：

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/">
        <img src="./assets/previews/ai-analytics.jpg" alt="智穹智能 AI Agent 推理经济学审计" width="100%" />
      </a>
      <h4>01 · 智穹智能 2026 企业级 AI Agent 生产与推理经济学审计</h4>
      <p><b>主题：</b><code>violet</code> 科技紫 · <b>18 页 / 45 步</b>（约 8 分 43 秒 · 中文旗舰）<br/>
      将 428 亿网关原始吞吐脱水至 23.5% 有效净产出，拆解 P50 vs 26.4s P99 长尾延迟、3,600 粒子五级漏斗、四级语义路由毛利逆转（-24% → +74%）与 12 集群动态洗牌。</p>
      <p>
        <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/"><b>▶ 在线交互体验</b></a> &nbsp;|&nbsp;
        <a href="./examples/ai-agent-audit">查看源码目录</a>
      </p>
    </td>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/omnichannel-retail-review/">
        <img src="./assets/previews/retail-showcase.jpg" alt="星澜零售全渠道经营复盘" width="100%" />
      </a>
      <h4>02 · 星澜零售 2026 全渠道经营复盘与净毛利归因</h4>
      <p><b>主题：</b><code>emerald</code> 翡翠绿 · <b>18 页 / 45 步</b>（约 9 分 11 秒 · 中文旗舰）<br/>
      GMV 退货与补贴挤出瀑布、全盘营收 vs 490 家存量老店同店剪刀差、1,240 万会员黑卡粒子漏斗、品类正负毛利对冲与 12 战区四维排行榜。</p>
      <p>
        <a href="https://ishadoo.github.io/cineveritas/examples/omnichannel-retail-review/"><b>▶ 在线交互体验</b></a> &nbsp;|&nbsp;
        <a href="./examples/omnichannel-retail-review">查看源码目录</a>
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/saas-quickstart/">
        <img src="./assets/previews/saas-showcase.jpg" alt="NovaCloud 纯英文 SaaS 演示" width="100%" />
      </a>
      <h4>03 · NovaCloud FY26 企业级 SaaS 净留存审计（纯英文样板）</h4>
      <p><b>主题：</b><code>cobalt</code> 钴海蓝 · <b>7 页 / 16 步</b>（约 3 分 05 秒 · English UI）<br/>
      仅约 150 行 <code>slides.js</code> 展示纯正硅谷风英文界面、英文单行字幕与英文 TTS 自动朗读，帮助开发者 3 分钟掌握全部组件 API。</p>
      <p>
        <a href="https://ishadoo.github.io/cineveritas/examples/saas-quickstart/"><b>▶ 在线交互体验 (English)</b></a> &nbsp;|&nbsp;
        <a href="./examples/saas-quickstart">查看源码目录</a>
      </p>
    </td>
    <td width="50%" valign="top">
      <h4>🎨 五套高管语义主题内置切换</h4>
      <ul>
        <li><code>violet</code> — AI 转型、推理经济学、前沿技术研发</li>
        <li><code>emerald</code> — 商业增长、全渠道零售、综合经营复盘</li>
        <li><code>cobalt</code> — 企业级云服务、B2B SaaS、财务战略</li>
        <li><code>amber</code> — 供应链审计、成本压降、商业变现</li>
        <li><code>crimson</code> — 安全风控、合规审计、质量红线复盘</li>
      </ul>
      <p><i>提示：两套 18 页旗舰案例右上角均配有实时五色切换圆点，点击即可在线秒切全部主题。</i></p>
      <p><a href="https://ishadoo.github.io/cineveritas/?lang=zh"><b>👉 打开中英双语在线展厅总站</b></a></p>
    </td>
  </tr>
</table>

> **虚构数据合规声明**：`examples/` 中的智穹智能（AetherAI）、星澜零售（StellarRetail）与 NovaCloud 均为 **100% 随机合成的虚构测试数据集**，仅用于展示开源引擎能力，如有雷同纯属巧合。

---

## 一键安装

兼容所有支持开放 `SKILL.md` 规范的 AI 编程助手：

```bash
# 方式 A：通过通用 Agent Skills CLI 一键安装（支持 Claude Code / Cursor / Codex / Antigravity）
npx skills add iShadoo/cineveritas

# 方式 B：Git 克隆安装 — Claude Code（全局生效）
git clone https://github.com/iShadoo/cineveritas.git ~/.claude/skills/cineveritas

# 方式 C：Git 克隆安装 — Google Antigravity（全局生效）
git clone https://github.com/iShadoo/cineveritas.git ~/.gemini/antigravity/skills/cineveritas

# 方式 D：当前工作区局部安装
mkdir -p .agents/skills
git clone https://github.com/iShadoo/cineveritas.git .agents/skills/cineveritas
```

### 唤醒提示词示例

安装完成后，直接把原始 CSV、HTML 报告或业务笔记丢给智能体即可：

> *“请调用 `cineveritas` 技能，把 `@Q4经营底表.csv` 转化为一套 18 页可离线双击播放的高管复盘汇报（使用 `amber` 主题）。要求先做毛收入脱水对账，再对比均值与 P90 履约耗时，并生成配套旁白时间轴。”*

---

## 核心技术能力

| 模块 | 核心亮点 |
| :--- | :--- |
| **7 类原生可视化原语 (`PlotKit`)** | 斜率钳制三次样条折线、可变形分组柱状图、多标尺丝滑洗牌排行榜、真实 SVG `<path>` 极坐标环形图、100% 构成条、P50–P99 极差哑铃图、60fps TypedArray 高性能粒子云。 |
| **2.5D 星环透视舞台 (`OrbitalStage`)** | 多层级组织/产品星群分布、中央 2.5D 挤出立体徽章、点击星团推镜聚焦、文字碰撞避让、内容页自动降频至 24fps 省电。 |
| **代际令牌确定性回放 (`Animator`)** | 单调递增代际计数器彻底阻断跨页残余动画；按 `←` 回退或访问 `#s12.3` 深链时以 `O(1)` 帧瞬时精确重建中间步状态。 |
| **三级自适应配音与单行字幕** | 自动按 `预烘焙静态 MP3 → 浏览器原生 Web Speech 离线朗读（自动识别中/英） → 音节加权计时器` 三级无感降级。 |

---

## 零依赖 Python 工具链

`scripts/` 下所有脚本仅依赖 **Python 3.9+ 标准库**（核心构建与质检无需 `pip install` 任何第三方包）：

```bash
# 1. 初始化独立汇报工程目录
python3 scripts/init_deck.py \
  --out ./my-audit-deck \
  --title "2026 年度经营审计复盘" \
  --badge "FY26" \
  --emblem "FY26" \
  --theme emerald

# 2. 根据旁白文稿生成自适应显示宽度的句级字幕时间轴
python3 scripts/build_timeline.py \
  --input ./my-audit-deck/tools/narration.json \
  --output ./my-audit-deck/assets/js/timeline.js \
  --audio-dir ./my-audit-deck/assets/audio

# 3. （可选）预烘焙静态 MP3 配音（支持 macOS say / edge-tts / OpenAI TTS）
python3 scripts/render_voice.py \
  --input ./my-audit-deck/tools/narration.json \
  --audio-dir ./my-audit-deck/assets/audio \
  --backend macos

# 4. 运行自动化离线跨域、语法与时间轴对齐质检
python3 scripts/audit_deck.py --root ./my-audit-deck
```

---

## 演示快捷键

- `→` / `Space` / `Enter` — 下一步动画或下一页
- `←` / `Backspace` — 瞬时精确回退上一步（适合现场打断追问）
- `P` — 开启 / 暂停纪录片自动播讲
- `M` — 静音 / 取消静音
- `C` — 显示 / 隐藏底部单行字幕
- `F` — 切换全屏舞台
- `H` — 纯净画面模式（隐藏底部进度栏与按钮，便于录屏）

---

## 参与贡献

欢迎提交 Bug 修复、可视化新原语或全新的纯虚构行业案例（`examples/`）！所有 PR 均会自动运行零跨域与无头浏览器预执行门禁检查。提交前请先阅读 **[CONTRIBUTING.md](./CONTRIBUTING.md)**。

---

## 开源协议

本项目基于 **[MIT License](./LICENSE)** 协议开源，允许个人、学术及商业免费自由使用。
