# 贡献剧本（stories）

感谢为 P31 新闻伦理 AVG 贡献分支剧情。请只改 `stories/*.json`（或新增 `line-*.json` 并登记到 `manifest.json`），尽量不改 `app.js`。

## 原则

1. **课堂可用**：情境具体、无耸人听闻血腥描写；涉及未成年人、暴力、自杀等须克制并强调最小伤害。
2. **无唯一正确答案**：结局应呈现代价与权衡，避免说教式“标准答案”。
3. **可对照准则**：关键选项尽量带 `citations`（短引 + 出处）。
4. **本地隐私**：不要加入需联网 API 或用户追踪的节点逻辑。

## 节点字段（见 `schema.json`）

| 字段 | 说明 |
|------|------|
| `title` / `desc` | 标题与正文 |
| `lens` | 可选，电车类比一句 |
| `choices[]` | `text` / `next` / `note` / `principles` / 可选 `citations` |
| `ending` + `endingId` + `endingTone` | 结局节点必填 |
| `reflection[]` | 结局讨论题 2～3 条 |
| `teach` | 讲师意图与建议分钟数（可选） |

原则键仅限：`truth` `harm` `independence` `accountability` `public`。

## 检查清单

- [ ] 所有 `next` 指向存在的节点 ID
- [ ] 每个结局有唯一 `endingId`
- [ ] 至少给关键伦理冲突选项加上 `citations`
- [ ] 新故事线已写入 `manifest.json` 的 `files` 与 `storyEntry`
- [ ] 本地打开页面无红色错误横幅

## 语气

- 使用简体中文；记者第二人称“你”。
- 避免侮辱性标签作为唯一叙事；负面结局说明机制（信任、法律、流程），而非人身攻击。
