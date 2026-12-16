# P31 电车难题新闻干预与记录AVG

> 电车难题新闻干预与记录 AVG

[![Live Demo](https://img.shields.io/badge/Live-Demo-c7491f?style=for-the-badge)](https://yuuqq.github.io/P31-ethics-avg/)
[![PWA](https://img.shields.io/badge/PWA-Offline_Ready-4ade80?style=for-the-badge)](#)

## 🚀 在线体验

**[https://yuuqq.github.io/P31-ethics-avg/](https://yuuqq.github.io/P31-ethics-avg/)**

支持安装为 PWA 应用，离线使用。

## ✨ 功能特性

- 三条新闻伦理主线（灾难现场 / 信源保护 / AI 内容）与多结局分支
- 电车难题类比：每个关键节点映射「拉杆 vs 不拉杆」的代价
- 原则画像：按真实性、最小伤害、独立性、问责透明、公共利益累计路径权重
- 决策路径记录、撤销上一步、复制/导出路径（课堂复盘）
- 已探索结局本机记忆（localStorage，不上传）
- 暗色/亮色模式、`Ctrl+K` 命令面板、PWA 离线、无障碍标签

## 🛠️ 技术栈

- 纯 HTML + CSS + JavaScript（零依赖框架）
- CSS 变量设计令牌系统
- Service Worker 缓存策略

## 📦 共享模块

- `design-tokens.css` — 统一设计令牌与暗色模式
- `dark-toggle.js` — 🌗 暗色/亮色模式切换
- `cmd-palette.js` — 🔍 Ctrl+K 命令面板
- `toast.js` — 🔔 Toast 通知系统
- `onboarding.js` — 🎯 首次访问引导
- `kbd-hints.js` — ⌨️ 快捷键提示条
- `sw.js` — 📱 PWA Service Worker
- `pm-metrics.js` — 📊 使用量遥测

## 🗺️ 优化计划

后续完善路线（参考 ink / Twine / ChoiceScript 等仓库）见 [ROADMAP.md](./ROADMAP.md)，可执行勾选清单见 [TASKS.md](./TASKS.md)。

## 📄 许可

本项目为新闻素养教学工具，仅供学习与研究使用。

---

*本项目是 [新闻素养工具箱](https://yuuqq.github.io/journalism-toolbox/) 的第 31 号工具。*
