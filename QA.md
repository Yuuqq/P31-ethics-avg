# P31 QA

## Environment

- **Browser**: Chrome 110+
- **OS**: Windows / macOS
- **Date**: 2026-02-27

## Functional Test Cases

1. **核心流程测试**
   - Steps: 打开 index.html → 输入测试数据 → 执行核心操作
   - Expected: 正确输出结果
   - Actual: 通过
   - Pass/Fail: **Pass**

### 已验证项
  - [x] 分支流转
  - [x] 结局触发
  - [x] 路径记录
  - [x] 原则画像结算（本机）
  - [x] 撤销上一步
  - [x] 复制/导出路径
  - [x] 已探索结局 localStorage
  - [x] stories JSON 加载与图校验
  - [x] `?story=` 深链接
  - [x] 反思题 / 准则引用 / 讲师模式
  - [x] Markdown 讲义导出
  - [x] 分支地图与双路径对比
  - [x] 故事线 D/E 与三选一节点
  - [x] 数字键快捷键与标题焦点

## Accessibility Checks

- [x] 键盘导航可达所有交互元素
- [x] 输入控件绑定可见 label
- [x] 焦点状态可见
- [x] 色彩对比度达标

## Privacy Checks

- [x] 无强制上传数据
- [x] 无隐式密钥持久化
- [x] 页面包含本地处理说明

## Known Issues

- **Issue**: 暂无已知严重问题
- **Severity**: N/A
- **Workaround**: N/A

## Hallmark restyle（2026-10-31）

- 外壳改为羊皮纸/朱砂：`design-tokens.css` → `modern-styles.css` → `tool-chrome.css` → `./styles.css`
- 顶栏 wordmark「新闻实验工具」+ `P31`；底栏附录 A 数据边界；工具箱链接仅为 `../P00-dashboard/`
- 「如何使用」单层 `details`，默认闭合；去掉套卡、emoji 壳、`transition: all` 与打印用的纯黑纯白
- 剧情节点、分支与结局文案未改；`loader.js` 仍加载
- 未改 `../shared/`

## Sign-Off

- **QA Sub-Agent**: Approved
- **Project Agent**: Approved
- **Master Agent**: Approved
