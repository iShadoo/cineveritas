# CineVeritas · 真影

<p align="left">
  <a href="./README.md">English</a> &nbsp;|&nbsp; <b>简体中文</b>
</p>

> **AI Agent 时代的零幻觉声明式汇报编译器（Skill + CLI + MCP 三栖引擎）。**  
> 把杂乱的 CSV / TSV / JSON / Markdown 业务底表，一键编译为 **双击 `index.html` 即可离线全屏演播（`file://` 零跨域）、每个数字均由源表确定性重算、内置真人感高管神经配音、支持现场跨表下钻查账与导出核对 CSV** 的高管级交互简报。兼容 **Claude Code、Claude Desktop、Cherry Studio、Google Antigravity、Cursor、Codex 与全部 MCP 客户端**。

[![CI Quality Gate](https://github.com/iShadoo/cineveritas/actions/workflows/ci.yml/badge.svg)](https://github.com/iShadoo/cineveritas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-a794ff.svg)](./LICENSE)
[![Live Showcase](https://img.shields.io/badge/在线交互展厅-GitHub_Pages-e879f9.svg)](https://ishadoo.github.io/cineveritas/?lang=zh)
[![Local Runtime](https://img.shields.io/badge/运行时-零第三方依赖-2dd48f.svg)](#核心技术架构)
[![Offline Ready](https://img.shields.io/badge/离线协议-file%3A%2F%2F_双击直开-f7b249.svg)](#3-分钟极速上手)
[![Neural Voiceover](https://img.shields.io/badge/语音引擎-真人感高管神经配音-f472b6.svg)](#路径三两步进阶定制可选离线配音--自定义团队母版)
[![MCP Server](https://img.shields.io/badge/MCP_Server-零依赖_stdio-38bdf8.svg)](#备选姿势作为本地-mcp-server-接入claude-desktop--cherry-studio--cline--windsurf)
[![Agent Skill](https://img.shields.io/badge/SKILL.md-Skill_%2B_CLI_%2B_MCP-4ba3ff.svg)](#四大典型使用场景一眼对号入座)

<p align="center">
  <a href="https://ishadoo.github.io/cineveritas/?lang=zh">
    <img src="./assets/previews/hero-bento-zh.jpg" alt="CineVeritas v3 全暗色电影级全景展板：3D 数据星系、2x2 四象限聚光治理、脱水瀑布与跨表下钻 CSV 查账台" width="100%" />
  </a>
</p>
<p align="center">
  <b>👉 <a href="https://ishadoo.github.io/cineveritas/?lang=zh">进入中文在线展厅（含真人感高管配音）</a></b> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/">▶ AI 推理审计案例</a> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/omnichannel-retail-review/">▶ 全渠道零售案例</a> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/quadrant-governance/">▶ 四象限治理查账案例</a> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/galaxy-logistics/">▶ 3D 物流星系案例</a>
</p>

---

## 30 秒极速上手（TL;DR）

```bash
# 1. 全局一键安装（支持 Claude Code / Codex / Cursor / Antigravity 等）
npx skills add iShadoo/cineveritas -g
```

2. 把 `.csv` / `.tsv` / `.json` / `.md`（或年度述职 PDF）放进目录，发给你的 AI 助手一句话：
   > *“请使用 `cineveritas` 技能，读取 `./data.csv` 编译一份离线高管决策汇报到 `./output-deck`，所有数字从源表确定性复算并跑完质检。”*
3. **直接双击 `./output-deck/index.html`** 即可全屏离线演播——零服务器、零外网、零 CORS 报错。

---

## 为什么需要「真影 CineVeritas」？

大多数 AI 生成的汇报材料容易陷入两个极端：要么是**堆砌虚荣总数的静态文字 PPT**（一被追问口径与明细就露怯），要么是**依赖 Node/Vite 本地服务的重前端工程**（打包发给老板双击 `index.html` 直接跨域白屏）。

| 核心能力 | **CineVeritas（真影）** | 云端 AI PPT（Gamma 等） | 开发者幻灯片（Slidev / Marp） | 让 LLM 直接手写 HTML |
| :--- | :---: | :---: | :---: | :---: |
| **真 `file://` 双击离线直开**（零服务器/零外网） | ✅ 原生门禁保障 | ❌ 强依赖云端 | ⚠️ 需 Node 构建/起服 | ⚠️ 极易跨域白屏 |
| **源表确定性复算**（零 AI 算术幻觉） | ✅ Python 标准库 + 证据账本 | ❌ 大模型心算 | ❌ 纯手工 | ❌ 大模型心算 |
| **会中跨页下钻查账 & 导出 `.CSV`** | ✅ 内置 + 字段白名单脱敏 | ❌ 静态展示 | ❌ 需手写业务代码 | ❌ 极少且易崩 |
| **零第三方依赖（Skill + CLI + MCP 三栖）** | ✅ 仅需 Python 3.10+ 标准库 | ❌ 闭源 SaaS | ❌ 庞大 npm 依赖树 | ⚠️ 不可复用 |

**CineVeritas（真影）** 采用 **「AI 负责叙事洞察 + 确定性编译器负责重算与渲染」** 的双栖架构：

- **AI 不心算（证据即代码）**：AI 不许心算任何指标。所有均值、中位数（P50/P90）、洛伦兹集中度、量价归因（PVM）与四象限分类，均由纯 Python 标准库编译器从原始表实时重算，并写入 `tools/evidence.json` 供逐页溯源。
- **真正双击离线即播（`file://` 零外网请求）**：禁用 ES Module、本地 `fetch()` 与外链 CDN。整个输出目录打包 `.zip` 发到飞书/微信/邮件，解压双击 `index.html` 即可全屏汇报。
- **不仅能“讲结论”，还能“现场查账派单”**：支持同一文件内嵌离线查账台——会上领导点名某部门或某区域，可当场筛选、点击汇总行跨页下钻人员/门店明细，并一键导出 `.CSV` 核对单（编译期自动物理剥离源表中未声明的敏感字段）。

<p align="center">
  <img src="./assets/previews/live-walkthrough.gif" alt="CineVeritas 10 秒实机演播：3D 星系悬停与无极推镜 → 四刀脱水瀑布 → 暗黑玻璃 2x2 四象限聚光推演 → 点击部门行跨页下钻 32 名员工明细" width="92%" />
  <br/>
  <sub>▲ 10 秒实机离线演播实录：3D 宇宙星座悬停与无极推镜 → 四刀脱水瀑布 → 2×2 四象限聚光灯推演 → 点击部门行瞬间跨页过滤出 32 名员工明细</sub>
</p>

---

## 四大典型使用场景（一眼对号入座）

无论您是不写代码的业务负责人，还是需要每月自动化产出的工程师，都可以按需选择使用姿势：

| 使用场景 | 适用角色 | 解决的核心痛点 | 您怎么用 |
| :--- | :--- | :--- | :--- |
| **场景 1 · 临时专项诊断与高层拍板会**<br/>*(零代码 · AI 对话直接出稿)* | 业务主管、PMO、数据分析师、研发效能负责人 | 手头只有几张导出的 CSV 底表，次日要向管理层汇报，既怕数字算错，又怕会上被追问到具体部门/门店明细答不上来。 | 装好 Skill → 把底表丢给 Claude Code / Antigravity / Cursor 说一句人话 → 直接拿到可全屏播放 + 带现场查账台的离线网页包。 |
| **场景 2 · 周报 / 月报 / 季报固定刷新**<br/>*(零 Token · CLI 1 秒自动重编译)* | 经营分析（FP&A）、BI 数据工程、技术运营周会主理人 | 每月复盘结构固定，每次重新让大模型生成既费 Token 又容易改乱版式；手工贴数又怕口径贴错。 | 首版用 AI 生成 `deck-plan.json` 定型；此后每月替换新 `CSV`，执行一行 `cineveritas build`（或接入 CI 定时任务），**零大模型调用、1 秒零误差刷新**。 |
| **场景 3 · 内网隔离与跨部门数据核对派单**<br/>*(零服务器 · 压缩包即发即查)* | 政企/金融内网交付、投委会保密评审、跨部门治理对齐 | BI 看板受限于内网账号权限打不开；发静态 PDF/截图对方又没法筛选自己部门的待办名单。 | 将输出文件夹压缩为 `.zip` 发给各业务线负责人 → 对方离线双击 `index.html` 看完主线诊断，切到附录筛出本部门异常项并一键导出 `.CSV` 核对单。 |
| **场景 4 · 沉淀团队/行业专属分析套路**<br/>*(可插拔 · 扩展 Playbook 母版)* | 咨询团队、企业 PMO、开源社区行业贡献者 | 团队有成熟的诊断方法论（如门店四象限汰换、科室 DRG 绩效、供应商质量审计），难以标准化教给 AI。 | 执行 `cineveritas create-playbook <id>` 生成剧本骨架，写好 `lens.md`（分析角度）与 `arc.md`（叙事主线），团队全员即可复用同一专家标准。 |

---

## 六大业务母版速查表（换场景会生成什么样？）

系统将「分析角度 + 叙事节拍 + 视觉底色 + 交互组件」封装为 **6 套模块化母版剧本（`playbooks/`）× 6 套视觉风格 × 5 套主题色**。不指定时 AI 会按受众自动匹配，您也可以在提问时直接点名：

| 我要汇报的业务问题 | 母版 ID（`playbook`） | 默认视觉长相与标志性组件 | 一句话提问点名示例 |
| :--- | :--- | :--- | :--- |
| **全司/全网资产首次全景摸底**<br/>*(如 AI 网关、充电桩网、物流清算网)* | `panoramic-searchlight` | **全暗色电影级探照灯舞台（`cinematic`）**：3D 旋转层级数据星系封面 + 毛口径四级脱水瀑布 + 帕累托粒子云 + 洛伦兹集中度曲线 | *“用 `panoramic-searchlight` 暗色星系探照灯母版分析这批全国场站吞吐数据”* |
| **组织/门店/供应商分类治理与派单核对**<br/>*(既要给分类处方，又要会中查明细)* | `quadrant-governance` | **深色首尾压阵 + 暖白纸感正文**：演进/映射架构桥 + `2×2` 四象限散点气泡与处方卡 + 音画同步聚光灯 + **跨页下钻 & 导出 CSV 查账台** | *“用 `quadrant-governance` 四象限治理母版 + `cobalt` 钴蓝配色跑这套部门与人员表”* |
| **季度预算偏差与经营损益复盘**<br/>*(向董事会/CFO 解释钱赚在哪亏在哪)* | `fpa-variance-bridge` | **董事会暖米色衬线纸感风（`board`）**：预算 vs 实际 PVM 量价结构归因瀑布桥 + 单元经济盈亏线 + 尾部亏损止损清单 | *“用 `fpa-variance-bridge` 董事会财报风格拆解 Q4 预算与实际毛利偏差”* |
| **产品增长漏斗与客户留存复盘**<br/>*(SaaS 续费、电商复购、买量转化)* | `cohort-growth-loop` | **电影级或数据故事风（`cinematic` / `data-story`）**：北极星指标拆解 + 激活变现粒子漏斗 + 固定同期群留存折线 + A/B 实验增益 | *“用 `cohort-growth-loop` 增长留存母版分析近 6 个月新客激活与留存队列”* |
| **线上重大故障 / 风控安全攻防复盘**<br/>*(高信任度无指责复盘与整改追责)* | `incident-risk-postmortem` | **深青灰高密度作战台风（`operations`）**：爆炸半径 KPI + 分钟级检测止血时间线 + 瑞士奶酪防线击穿桥 + P0/P1 整改责任表 | *“用 `incident-risk-postmortem` 作战复盘风格整理这次支付网关超时故障记录”* |
| **新业务立项 / 技术架构方案比选**<br/>*(向投委会或架构委员会申请资源拍板)* | `strategy-option-memo` | **深色首尾 + 暖白纸感正文（`cinematic`）**：现状瓶颈实证 + 不作为代价推演 + A/B/C 方案 TCO/ROI 权衡矩阵 + 阶段里程碑路线图 | *“用 `strategy-option-memo` 咨询比选母版生成自建与采购三套方案的立项汇报”* |

> 💡 另有纵向 **[行业口径适配器指南 (`playbooks/DOMAIN_ADAPTERS.md`)](./playbooks/DOMAIN_ADAPTERS.md)**，预置研发效能、连锁零售、B2B SaaS、金融风控清算、供应链能源五大行业的脱水口径与横纵轴搭配词典。

---

## 3 分钟极速上手

### 路径一：零代码 AI 对话生成（推荐 90% 用户从这里开始）

#### 第 1 步：把 Skill 装进您的 AI 编程助手（仅首次，10 秒完成）

```bash
# 通用一键安装（支持 Claude Code / Cursor / Codex / Antigravity）
npx skills add iShadoo/cineveritas

# 或直接 Git 克隆到对应工具的技能目录：
git clone https://github.com/iShadoo/cineveritas.git ~/.claude/skills/cineveritas              # Claude Code
git clone https://github.com/iShadoo/cineveritas.git ~/.cursor/skills/cineveritas              # Cursor
git clone https://github.com/iShadoo/cineveritas.git ~/.gemini/antigravity/skills/cineveritas  # Google Antigravity
git clone https://github.com/iShadoo/cineveritas.git ~/.codex/skills/cineveritas               # OpenAI Codex
git clone https://github.com/iShadoo/cineveritas.git .agents/skills/cineveritas                # 仅当前项目生效
```

#### 备选姿势：作为本地 MCP Server 接入（Claude Desktop / Cherry Studio / Cline / Windsurf）

如果您习惯使用桌面聊天客户端（无需打开终端），项目内置了 **纯 Python 标准库零依赖的 `stdio` MCP 服务端**（`scripts/cineveritas_mcp.py`），直接暴露探表、校验、编译、质检与配音 6 个原子工具及 Schema 文档资源：

```json
{
  "mcpServers": {
    "cineveritas": {
      "command": "python3",
      "args": [
        "/仓库绝对路径/cineveritas/scripts/cineveritas_mcp.py",
        "--root",
        "/您的业务数据工作目录绝对路径"
      ]
    }
  }
}
```
> *安全与调试提示*：`--root` 会把所有数据读取与汇报写出严格限制在指定工作目录内；内网涉密环境可追加 `"--offline-only"` 参数禁用所有在线 TTS 后端。您也可以通过 [Glama MCP Server 目录](https://glama.ai/mcp/servers)（[`iShadoo/cineveritas`](https://glama.ai/mcp/servers/iShadoo/cineveritas)）发现更多 MCP 生态组件，或使用 [Glama MCP Inspector](https://glama.ai/mcp/inspector) 在线联调工具协议。

#### 第 2 步：放入业务数据表，复制任一提示词发给 AI

把导出的 `.csv` / `.tsv` / `.json` / `.md` 数据放到工作目录（支持多表关联），直接用自然语言提问：

- **模板 A · 让 AI 自动判断最合适的母版与风格**：
  > *“读取 `./data/stores_q4.csv` 和 `./data/regions.csv`，帮我面向集团经营委员会生成一份年底门店扩店与止损关店决策汇报。先剔除开业未满 3 个月的新店噪音，再用数据说话。”*

- **模板 B · 指定「四象限分类治理 + 现场跨表下钻查账台」（咨询诊断风）**：
  > *“请用 `cineveritas` 的 `quadrant-governance` 母版（`cobalt` 主题），基于 `./data/units.csv` 和 `./data/employees.csv` 生成一套四象限治理汇报：主线拆清人员与团队的 `2×2` 象限处方，末尾附带支持按业务群筛选、点击部门行自动跳到人员表下钻、并能一键导出核对 CSV 的交互查账台。”*

- **模板 C · 指定「暗色 3D 星系全景探照灯」（发布会/全司摸底风）**：
  > *“请用 `cineveritas` 的 `panoramic-searchlight` 母版（`amber` 主题），把 `./data/clearing_corridors.csv` 编译成一套全暗色高管审计汇报，封面生成三层业务架构 3D 数据星系，正文包含毛吞吐脱水瀑布、均值 vs P90 延迟对比与洛伦兹集中度曲线。”*

#### 第 3 步：双击离线演播 & 会中查账派单

AI 编译并自动质检通过后，会为您交付一个独立的纯静态汇报文件夹（结构如下）：

```text
my-executive-briefing/
├── index.html              # 👈 唯一入口！直接用浏览器双击打开，零联网即可全屏播放
├── LICENSE                 # 随包离线分发许可
├── assets/                 # 编译好的离线图表运行时、脱敏后白名单数据与可选配音
└── tools/
    ├── evidence.json       # 📊 零幻觉证据账本：每个数字对应的源文件、筛选条件与精确复算值
    └── narration.json      # 🎙️ 逐页逐句口播讲稿与字幕时间轴配置
```

**现场演示高频操作**：
- 键盘按 `→` / `Space` 逐步推进讲解（聚光灯 `● 当前讲解重点` 自动高亮当前区块，底部同步显示单行字幕）；
- 被打断追问上一页时按 `←` 瞬时无残影回退；按 `P`（或点击底栏 **`▶ 手动播放`** 胶囊）开启自动播讲，按 `M`（或 **`🔊`**）静音，按 `C`（或 **`CC`**）显隐字幕，按 `F` 全屏，按 `H` 隐藏底栏纯净录屏；
- 在带有 `ledger` 查账台的页面，直接点击筛选胶囊、输入姓名/部门检索、点击行跨页下钻，或点击 **「导出当前筛选 (.CSV)」** 当场生成核对单。

---

### 路径二：命令行 CLI 零 Token 编译与每月自动刷新

项目纯靠 **Python 3.10+ 标准库** 即可运行（零第三方运行时依赖）。您可以直接用 `python3 scripts/cineveritas_cli.py` 零安装运行，也可通过可编辑模式注册全局 `cineveritas` 命令：

```bash
# 可选：以可编辑模式注册全局 cineveritas 命令（兼容 PEP 668 环境；若不安装，将下方 cineveritas 替换为 python3 scripts/cineveritas_cli.py 即可）
uv tool install --editable .    # 或：pipx install -e .  /  在虚拟环境中执行 pip install -e .

# 1. 查看已安装的 6 大官方母版剧本及其页数/底色/组件契约
cineveritas playbooks

# 2. 快速探查任意业务底表的行数、字段类型、缺失率与 P50/P90 分位数
cineveritas inspect examples/quadrant-governance/employees.csv

# 3. 仅校验 deck-plan.json 的指标重算结果、逻辑断言 (checks) 与母版契约
cineveritas lint --plan examples/quadrant-governance/deck-plan.json

# 4. 一键编译为双击可播的离线汇报包（加 --overwrite 支持原位原子覆盖刷新）
cineveritas build \
  --plan examples/quadrant-governance/deck-plan.json \
  --out ./preview/quadrant-governance \
  --overwrite

# 5. 运行零外网请求、零跨域、语法与时间轴完整性审计
cineveritas audit --root ./preview/quadrant-governance --require-license
```

> **周期性报表秘诀**：每月源数据更新后，只要覆盖同名 `.csv` 并重跑第 4、5 步（带 `--overwrite` 原子替换，编译失败不会破坏旧目录），**1 秒即可完成全套图表、象限坐标、查账台明细与字幕的精确刷新**；若新数据违背了您在 `checks` 中设定的商业逻辑断言，编译器会立即报错阻断，防止带着错误结论上会。

---

### 路径三：两步进阶定制（可选离线配音 & 自定义团队母版）

#### 1. 为汇报配齐语音播讲（支持三级离线降级 + 合一内嵌配音包）
引擎内置三级声音通道，底部控制栏提供可直接点击的 **`▶ 自动播放 / ⏸ 暂停`、`🔊 / 🔇 静音` 与 `CC 字幕`** 按钮：
- **模式 A（默认零文件）**：按音节权重精准推进单行字幕（编译时加 `--speech` 可同时开启浏览器本地 Web Speech TTS 朗读）；
- **模式 B（离线真配音 `.mp3`）**：一条命令合成静态 `.mp3` 并按真实音频秒数自动重排全套字幕与动效时间轴；
- **模式 C（合一内嵌配音包 `--inline`）**：将全部配音编码进离线 `assets/js/voice-pack.js`，无散落音频文件、外发绝不丢音：

```bash
# 后端说明：默认 auto 优先使用已安装的 edge-tts 高自然度神经语音，否则降级至本机 macOS say + ffmpeg；
# edge（在线，微软）需 pip install edge-tts；openai（在线）需配置 OPENAI_API_KEY
# 一键合成离线 MP3 配音并自动刷新 timeline.js（自动识别中英文步进讲稿匹配默认音色）
cineveritas voice --root ./preview/quadrant-governance

# 或一键打包为「合一内嵌配音版」（Base64 Data URI 离线内嵌，零外部 .mp3 依赖）
cineveritas voice --root ./preview/quadrant-governance --backend edge --inline
```

#### 2. 创建团队或行业专属的 Playbook 母版（可选）

```bash
cineveritas create-playbook hospital-drg-audit --title "医院科室 DRG 绩效四象限治理"
```
命令会自动在 `playbooks/hospital-drg-audit/` 下生成 `manifest.json`（必选图表与底色契约）、`lens.md`（行业分析角度）、`arc.md`（叙事起承转合）和可立即编译的 `exemplar/deck-plan.json`。

---

## 在线交互演示画廊

点击下方任意真实渲染截图或 **`▶ 在线交互体验`**，无需安装即可通过 GitHub Pages 在浏览器全屏试玩：

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/">
        <img src="./assets/previews/ai-analytics.jpg" alt="绎衡矩阵 AI Agent 推理经济学审计" width="100%" />
      </a>
      <h4>01 · 绎衡矩阵 2026 企业级 AI Agent 生产与推理经济学审计</h4>
      <p><b>母版范式：</b><code>panoramic-searchlight</code> · <code>violet</code> 科技紫 · <b>18 页 / 45 步</b><br/>
      将 428 亿网关原始吞吐脱水至 23.5% 有效净产出，拆解 P50 vs 26.4s P99 长尾延迟、3,600 粒子五级漏斗、四级语义路由毛利逆转（-24% → +74%）与 12 集群动态洗牌。</p>
      <p>
        <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/"><b>▶ 在线交互体验</b></a> &nbsp;|&nbsp;
        <a href="./examples/ai-agent-audit">查看源码目录</a>
      </p>
    </td>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/omnichannel-retail-review/">
        <img src="./assets/previews/retail-showcase.jpg" alt="栖尺零售全渠道经营复盘" width="100%" />
      </a>
      <h4>02 · 栖尺零售 2026 全渠道经营复盘与净毛利归因</h4>
      <p><b>母版范式：</b><code>panoramic-searchlight</code> · <code>emerald</code> 翡翠绿 · <b>18 页 / 45 步</b><br/>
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
        <img src="./assets/previews/saas-showcase.jpg" alt="Sevrinoxel Cloud 纯英文 SaaS 演示" width="100%" />
      </a>
      <h4>03 · Sevrinoxel Cloud FY26 企业级 SaaS 净留存审计（纯英文样板）</h4>
      <p><b>主题：</b><code>cobalt</code> 钴海蓝 · <b>7 页 / 16 步</b>（English UI）<br/>
      展示纯正英文界面、单行字幕与英文 TTS 自动朗读，以及高管组件的手工编排 API。</p>
      <p>
        <a href="https://ishadoo.github.io/cineveritas/examples/saas-quickstart/"><b>▶ 在线交互体验 (English)</b></a> &nbsp;|&nbsp;
        <a href="./examples/saas-quickstart">查看源码目录</a>
      </p>
    </td>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/quadrant-governance/">
        <img src="./assets/previews/quadrant-showcase.jpg" alt="星云数科 2x2 四象限治理与跨表下钻 CSV 查账台" width="100%" />
      </a>
      <h4>04 · 星云数科 AI-Native 产研协同与四象限治理洞察（本地可编译样板）</h4>
      <p><b>母版范式：</b><code>quadrant-governance</code> · 深色首尾 + 暖白纸感 · <b>13 页 / 28 步</b><br/>
      完整示范双源四级脱水瀑布、<code>组织 ↔ 工作面 ↔ 代码仓</code> 语义架构桥、人/项目/部门三张 <code>2×2</code> 实测四象限处方矩阵、A/B/C 推进阶梯，以及 **18 部门点击下钻 400 名员工 + 一键导出 CSV 核对单** 的嵌入式查账台。</p>
      <p>
        <code>cineveritas build --plan examples/quadrant-governance/deck-plan.json --out ./preview/qg --overwrite</code><br/>
        <a href="./examples/quadrant-governance">查看声明式源码与合成数据集</a> &nbsp;|&nbsp;
        <a href="https://ishadoo.github.io/cineveritas/examples/quadrant-governance/"><b>▶ 在线启动演示</b></a>
      </p>
    </td>
  </tr>
</table>

> 🌌 另有在线演示：**[岚衡物流 · 3D 履约星系](https://ishadoo.github.io/cineveritas/examples/galaxy-logistics/)**，由 [`examples/galaxy-logistics`](./examples/galaxy-logistics) 直接编译（每个光点对应一票虚构货件）。

> **虚构数据合规声明**：`examples/` 中的绎衡矩阵（Kintavrel AI）、栖尺零售（Arelquay Retail）、Sevrinoxel Cloud、星云数科（NebulaTech）等全部案例均为 **随机合成的虚构测试数据集**，仅用于展示开源编译器能力，不对应任何真实机构、个人或品牌，如有雷同纯属巧合。

---

## 核心技术架构

| 模块 | 核心亮点 |
| :--- | :--- |
| **六大模块化剧本母版 (`playbooks/` + `deck_playbooks.py`)** | 将「分析角度 `lens.md` + 叙事节拍 `arc.md` + 编译期结构契约 `manifest.json`」解耦封装，在编译期自动校验页数区间、必选叙事组件、允许底色与逻辑断言完整性。 |
| **纯标准库确定性证据引擎 (`deck_evidence.py`)** | 零第三方依赖实时复算分位数 `percentile`（P50/P90）、头部集中度 `topShare`、条件子集占比 `subsetShare`、量价结构归因 `pvmVolume` / `pvmPrice`、`groupBy` + `having` 固定队列、`allowNull` 缺失置底及编译期 `checks` / `expect` 断言。 |
| **四象限咨询治理与离线查账台 (`deck_governance.py` + `plan-slides.js`)** | 原生支持分段阈值锚定的 `2×2` `quadrant` 散点气泡+管理处方卡、`bridge` 演进与三层语义映射桥、`options` A/B/C 推进阶梯、深浅混排底色（`surface: "dark" \| "paper"`）、音画同步区块聚光灯（`spotlight`），以及编译期白名单脱敏、跨页点击下钻与导出 UTF-8 BOM `.CSV` 的嵌入式 `ledger` 查账台。 |
| **高管叙事图表与 3D 数据星系 (`PlotKit` + `data-galaxy.js`)** | 单调样条防撞尾标折线与 45° 洛伦兹线、负向红斜纹瀑布图、多标尺原位变形柱图与洗牌榜、TypedArray 粒子漏斗与 Marimekko 重排、3D 透视叶序力弛豫星系盘与 Three.js 品牌立体徽标（参见[数据星系说明](references/data-galaxy.md)与[虚构物流示例](examples/galaxy-logistics)）。 |
| **手工编排底层工具链 (`init_deck.py` + `audit_deck.py`)** | 除声明式 `deck-plan.json` 编译外，亦保留 `scripts/init_deck.py`（`--lang zh-CN` / `en`）供前端开发者直接手写 `slides.js` 定制极致自由舞台，统一共享 `audit_deck.py` 零跨域与无头浏览器回放门禁。 |

---

## 仓库目录速览

<details>
<summary><b>点击展开完整仓库目录结构</b></summary>

```text
cineveritas/
├── SKILL.md                         # AI Agent 技能主入口、母版路由表与反退化红线
├── pyproject.toml                   # 零依赖 Python 包定义（注册 `cineveritas` 与 `cineveritas-mcp`）
├── Dockerfile                       # 极简零依赖 MCP 容器（供 Glama 自动评测使用）
├── playbooks/                       # 模块化母版剧本库（分析角度 lens.md + 叙事节拍 arc.md + 契约 manifest.json）
│   ├── panoramic-searchlight/       #   01. 暗色电影级全景探照灯审计母版
│   ├── quadrant-governance/         #   02. 浅底咨询四象限治理诊断书 + 现场交互查账台母版
│   ├── fpa-variance-bridge/         #   03. 财务经营损益与 PVM 量价结构归因母版
│   ├── cohort-growth-loop/          #   04. 产品增长留存与商业化漏斗母版
│   ├── incident-risk-postmortem/    #   05. 重大故障与风控安全攻防复盘母版
│   ├── strategy-option-memo/        #   06. 战略立项与方案比选备忘录母版
│   └── DOMAIN_ADAPTERS.md           #   纵向行业口径适配器词典（研发/零售/SaaS/金融/供应链）
├── scripts/                         # 纯 Python 标准库编译器与质检工具链
│   ├── cineveritas_cli.py           #   统一 CLI 入口（playbooks/inspect/lint/build/voice/audit/create-playbook）
│   ├── cineveritas_mcp.py           #   零依赖标准库 stdio JSON-RPC 2.0 MCP 服务端
│   ├── build_deck.py                #   声明式 deck-plan.json 编译器与跨页引用校验器
│   ├── deck_evidence.py             #   确定性表格统计与二阶派生算子引擎
│   ├── deck_governance.py           #   2×2 四象限散点、架构桥、阶梯选项与白名单查账台编译器
│   ├── deck_playbooks.py            #   Playbook 注册表、反退化契约校验器与新剧本脚手架生成器
│   ├── render_voice.py              #   多后端离线配音合成与合一内嵌 voice-pack 打包器
│   └── audit_deck.py                #   零外网请求、零 CORS、防魔改、许可证与时间轴一致性门禁
├── resources/                       # 1920×1080 离线舞台运行时（CSS 主题/深浅纸感 + SVG/Canvas/3D 星系）
├── references/                      # 完整的 deck-plan.json 协议规范、组件目录与叙事手册
├── examples/                        # 官方合成数据集与双旗舰案例（含 quadrant-governance、galaxy-logistics 等）
└── tests/                           # 42 项单元测试与 Headless Chrome 零网络交互回放门禁
```

</details>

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

## 数据处理、隐私与使用边界

CineVeritas 全程本地运行，不会上传你的数据表。但请注意：**编译出的汇报包本身就是一份数据副本**，请按源表同等级别管控：

- **查账台明细会随包分发**：每个 `ledger` 区块的行数据会写入 `assets/js/data.js`，开启 `exportCsv` 后任何打开者都能导出。编译期只保留该区块引用到的字段（`columns`、`toneField`、`filters`、`searchFields`、`drillDown`），其余列会被剥离。对外分享前请检查 `assets/js/data.js` 与 `tools/evidence.json`。
- **个人粒度分析**：`quadrant-governance` 母版支持对个人分象限。使用真实员工数据前，请确认具备合法依据与内部审批（如 GDPR / 《个人信息保护法》/ 内部合规要求），优先采用团队或仓库粒度，且不要把 Token 用量或提交数作为唯一绩效依据。
- **配音后端**：`--backend auto` 优先选用已安装的 `edge-tts` 高自然度神经语音，未安装时降级至本机 macOS `say` + `ffmpeg`（绝不会自动选择付费 `openai`）。由于 `edge` 会将旁白文本发送至微软在线 TTS 服务、`openai` 会发送至你配置的接口，涉密离线场景请显式指定 `--backend macos` 或使用 `--speech` 本地降级。
- **`customScript` 钩子**会把任意 JavaScript 打包进汇报，只编译你信任的 `deck-plan.json`。
- **“可重算”不等于“结论正确”**：编译器保证展示数字与源表及声明公式一致，但无法发现源数据错误、分母口径错误或误导性叙事，请保留人工复核。

发现安全问题？请参阅 [SECURITY.md](./SECURITY.md)。

---

## 参与贡献与本地预览

欢迎提交 Bug 修复、可视化新原语、全新的行业 `Playbook` 母版或纯虚构合成案例！所有 PR 均会自动运行单测、零跨域与无头浏览器回放门禁，提交前请先阅读 **[CONTRIBUTING.md](./CONTRIBUTING.md)**。

如需在本地预览白名单 GitHub Pages 站点构建产物：

```bash
python3 scripts/stage_pages.py --out ./public-preview
```

---

## 开源协议

CineVeritas 代码采用 **[MIT License](./LICENSE)**。所有生成的离线汇报包与随仓示例均在包根目录附带 `LICENSE`；启用 3D 品牌星系的汇报包亦随附原样 Three.js r147 及其 MIT 许可声明。分发汇报包时请保留随附许可文件，详见[运行时来源与第三方许可](references/runtime-provenance.md)。
