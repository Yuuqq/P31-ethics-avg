# P31 Spec - 电车难题新闻干预与记录 AVG

## 1. Summary

- **Project ID**: P31
- **Project Name**: 电车难题新闻干预与记录 AVG
- **Goal**: 文字冒险游戏，将新闻伦理困境情景化，玩家决策影响结局
- **User Persona**: 新闻学生 / 培训讲师

## 2. Scope

- **In scope**:
  - 文字冒险游戏（JSON 剧本外置）
  - 将新闻伦理困境情景化（含电车难题类比、准则对照、课堂讨论题）
  - 玩家决策影响结局（含三选一灰区）
  - 本机原则画像结算、路径/讲义导出、已探索结局、分支地图、双路径对比
- **Out of scope**:
  - 后端代理或服务端逻辑
  - 跨用户聚合统计（不做服务端饼图/排行）
  - API Key 持久化存储
  - 默认引入 ink / Twine 运行时

## 3. UX

- **Core workflow**: 用户输入 → 前端处理 → 结果展示
- **Inputs**: 选择分支
- **Outputs**: 多结局 + 选择树记录
- **States**: empty (初始) / loading (处理中) / error (失败) / success (完成)

## 4. Functional Requirements

1. FR-1: 文字冒险游戏（分支 + 多结局）
2. FR-2: 结果可视化展示（原则画像条形图）
3. FR-3: 错误状态可见提示
4. FR-4: 决策路径记录、撤销、复制/导出
5. FR-5: 已探索结局仅存本机 localStorage

## 5. Non-Functional Requirements

- **Performance**: 核心任务 3 分钟内完成
- **Accessibility**: 键盘导航、aria-label、焦点可见、WCAG AA 对比度
- **Privacy**: 本地处理优先，不默认上传数据
- **Browser support**: 现代 Chromium (Chrome 110+)

## 6. Dependencies

- **Libraries/CDNs**: 无外部依赖
- **Local data**: 无

## 7. Risks & Mitigations

- **Risk**: 剧情分支覆盖有限
- **Mitigation**: 支持 JSON 扩展剧本（见 ROADMAP Phase 1）
- **Risk**: 课堂复盘缺少结构化讨论抓手
- **Mitigation**: 结局反思题 + 准则引用（ROADMAP Phase 2）

## 8. Acceptance Criteria

- [x] 分支剧情
- [x] 选择记录
- [x] 多结局
- [x] 原则画像与路径导出
- [x] 纯静态页面可部署 GitHub Pages
- [x] 移动端可用
- [x] 隐私提示清晰可见

## 9. Roadmap

后续分期（剧本 JSON、课堂讨论、分支地图、新线等）见 [ROADMAP.md](./ROADMAP.md)。
