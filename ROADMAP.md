# P31 优化计划（ROADMAP）

> 新闻伦理文字冒险（AVG）的后续完善路线。  
> 约束不变：纯静态、零强制依赖、本机优先、课堂可用。  
> 制定日期：2026-12-16

## 1. 目标

在现有「分支剧情 + 原则画像 + 路径导出」之上，把 P31 做成**讲师可扩展剧本、学生可复盘取舍、课堂可对准则**的教学工具——而不是单纯增加故事字数。

## 2. 参考仓库与可吸收点

下列仓库按「与 P31 形态接近 / 行业标杆」选取。吸收的是**产品与架构模式**，不是照搬技术栈（P31 默认保持零依赖；除非明确立项，否则不引入 ink/Twine 运行时）。

| 参考仓库 | 星标量级（约） | 可吸收到 P31 的点 | 不照搬的部分 |
|---------|----------------|-------------------|--------------|
| [inkle/ink](https://github.com/inkle/ink) | 5k+ | **叙事与引擎分离**；节点可带变量/标签；状态可回放 | C# 运行时、复杂 knot 语法 |
| [y-lohse/inkjs](https://github.com/y-lohse/inkjs) | 600+ | 浏览器侧故事回放思路；内容文件可独立版本 | 引入 ink 编译链 |
| [klembot/twinejs](https://github.com/klembot/twinejs) | 3k | **通道图（passage graph）**可视化；非线性导航；非程序员可编 | 整套编辑器 UI |
| [cauli/TwineJson](https://github.com/cauli/TwineJson) | — | 故事以 **JSON 导出/交换**，便于版本管理 | Twine2 故事格式绑定 |
| [YarnSpinnerTool/YarnSpinner](https://github.com/YarnSpinnerTool/YarnSpinner) | 2.9k | 对话行带 **tags/metadata**；内容与呈现解耦 | Unity 集成 |
| [dfabulich/choicescript](https://github.com/dfabulich/choicescript) | 400+ | **属性/stat 条**随选择变化；多结局与统计挂钩；多选项不仅二选一 | 自有脚本语言 |
| [Joeboukhalil/Ethical-Decisions-Game](https://github.com/Joeboukhalil/Ethical-Decisions-Game) | — | 通过抉择**显现价值观**；鼓励分享洞察 | 泛哲学题材 |
| [zyjennywu/The-Ethics-Game](https://github.com/zyjennywu/The-Ethics-Game) | — | 选择后给出**模式解读**；便于对照讨论 | 服务端饼图/跨用户聚合（违背本机隐私） |
| [Serendipity-al/AI-morality-game](https://github.com/Serendipity-al/AI-morality-game) | — | 终局**结算与判断语** | 娱乐化「人格分数」压过教学 |
| [InALunch/TrolleyGame](https://github.com/InALunch/TrolleyGame) | — | 电车难题**变体叙事**串成冒险 | 纯哲学电车，缺新闻场景 |
| [Eclair/ItsAboutEthicsInJournalism](https://github.com/Eclair/ItsAboutEthicsInJournalism) | — | **新闻伦理**作为游戏主题本身 | Unity / Game Jam 形态 |
| [anthropics/prompt-eng-interactive-tutorial](https://github.com/anthropics/prompt-eng-interactive-tutorial) | 40k+ | 教学型互动：**渐进披露**、小节式目标、即时反馈 | Notebook 载体 |

### 已落地（对应上表）

- 原则权重画像 ← ChoiceScript stats + Ethics Game 价值发现  
- 电车类比 lens ← TrolleyGame 变体框架  
- 本机终局结算 / 导出路径 ← morality-game 结算 + Ethical-Decisions 分享洞察（本地版）  
- 已探索结局收集 ← 轻度游戏化进度（本地）

## 3. 分期计划

### Phase 0 — 基线（已完成 / PR 中）

- [x] 三线故事 + 12 结局  
- [x] 原则画像、撤销、复制/导出、本机结局记忆  
- [x] 节点级电车类比文案  

**验收**：单人 3 分钟内走完一线并看到原则条；刷新后结局收集仍在。

---

### Phase 1 — 剧本数据化（优先）

**借鉴**：ink / TwineJson / YarnSpinner（内容外置 + 元数据）

| ID | 任务 | 验收 |
|----|------|------|
| P1-1 | 定义 `stories/schema.json`（节点、choices、principles、lens、ending、reflection、citations） | 有文档化字段说明 |
| P1-2 | 将现有 A/B/C 线迁出为 `stories/*.json`；`app.js` 只做加载与渲染 | 改 JSON 即可改剧情，无需改逻辑 |
| P1-3 | 启动时校验图完整性（断链、缺 endingId、非法原则键） | 坏剧本给出可见错误状态（SPEC FR-3） |
| P1-4 | 可选 `?story=` / hash 指定起始线 | 作业链接可直达故事 B |

**非目标**：不引入 ink/Twine 编辑器。

---

### Phase 2 — 课堂教育学

**借鉴**：prompt-eng-interactive-tutorial、Ethical-Decisions-Game、新闻伦理准则对照

| ID | 任务 | 验收 |
|----|------|------|
| P2-1 | 每个结局附 2～3 道 `reflection` 讨论题 | 结算区可见，可随导出文本带走 |
| P2-2 | 关键选择可选 `citations`（准则短引 + 出处） | 点击展开，不打断主流程 |
| P2-3 | 「讲师模式」折叠面板：本节点教学意图、建议讨论时长 | 默认对学生隐藏或收起 |
| P2-4 | 打印 / Markdown 导出「课堂讲义」版（路径 + 画像 + 讨论题） | `@media print` 与 `.md` 下载均可用 |

**准则来源建议**（文案引用，非代码依赖）：《中国新闻工作者职业道德准则》、SPJ Code of Ethics（公开网页）。

---

### Phase 3 — 空间感与复盘导航

**借鉴**：Twine passage graph、ChoiceScript 进度感

| ID | 任务 | 验收 |
|----|------|------|
| P3-1 | 分支地图：当前/已访/未访节点（SVG 或纯 CSS 列表树均可） | 一眼看出未探索结局 |
| P3-2 | 已探索结局可点击回看摘要（只读） | 不破坏当前 run，可用 modal/二级页 |
| P3-3 | 本机保存最近 2 次完整路径，支持并排原则画像对比 | 对比区无上传 |

---

### Phase 4 — 内容深度

**借鉴**：TrolleyGame 变体、ItsAboutEthicsInJournalism 题材、ChoiceScript 多选项

| ID | 任务 | 验收 |
|----|------|------|
| P4-1 | 新线 D：隐私 / 人肉 / 未成年人报道 | ≥4 结局，原则标签齐全 |
| P4-2 | 新线 E：利益冲突 / 广告与编辑墙 | 同上 |
| P4-3 | 部分节点改为三选一（含「延期核实 / 请示编辑」等灰区） | 至少 6 个节点非二选一 |
| P4-4 | 社区贡献指南：`stories/CONTRIBUTING.md`（语气、敏感题材、本地化） | 外部贡献者可只改 JSON PR |

---

### Phase 5 — 体验抛光（可选）

| ID | 任务 | 验收 |
|----|------|------|
| P5-1 | 数字键 `1/2/3` 与 `u` 撤销、`r` 重开 | 不与命令面板冲突 |
| P5-2 | 焦点管理：换节点后焦点移到标题或首选项 | 键盘全程可玩 |
| P5-3 | 无障碍复核：原则条 `meter`、地图 `aria` | QA 勾选更新 |
| P5-4 | （远期评估）是否采用 inkjs **仅作作者工具链**导出 JSON | 需单独 RFC；默认否 |

## 4. 明确不做（防范围膨胀）

- 服务端用户统计 / 排行榜 / 跨班饼图（隐私）  
- 强制账号、云存档  
- 默认引入重型图表库或游戏引擎  
- 把「伦理画像」做成人格测评或单一对错打分  

## 5. 建议实施顺序

```text
Phase 1（剧本 JSON）
  → Phase 2（反思题 + 准则引用）
  → Phase 3（分支地图 + 双路径对比）
  → Phase 4（新线 D/E + 三选一）
  → Phase 5（抛光）
```

课堂价值最高、改动边界最清晰的是 **Phase 1 → 2 → 3**。

## 6. 实施状态（2026-12-16）

- Phase 0–5 已落地（P5-4 inkjs 工具链明确不做，保持零依赖）。
- 剧本位于 `stories/`；引擎为 `app.js` 异步加载 + 图校验。
- 深链接：`?story=A|B|C|D|E`。

## 7. 与现有文档的关系

| 文档 | 角色 |
|------|------|
| `SPEC.md` | 需求边界与验收原则 |
| `TASKS.md` | 可勾选执行清单（与本 ROADMAP 分期对齐） |
| `QA.md` | 每期合入后的回归记录 |
| `README.md` | 面向使用者的功能说明 |

本文件是**产品/教学路线图**；具体工单以 `TASKS.md` 勾选为准。
