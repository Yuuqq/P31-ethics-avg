# P31 电车难题新闻干预与记录AVG

> 电车难题新闻干预与记录 AVG

[![Live Demo](https://img.shields.io/badge/Live-Demo-c7491f?style=for-the-badge)](https://yuuqq.github.io/P31-ethics-avg/)
[![PWA](https://img.shields.io/badge/PWA-Offline_Ready-4ade80?style=for-the-badge)](#)

## 🚀 在线体验

**[https://yuuqq.github.io/P31-ethics-avg/](https://yuuqq.github.io/P31-ethics-avg/)**

支持安装为 PWA 应用，离线使用。

## ✨ 功能特性

- 五条新闻伦理主线（灾难 / 信源 / AI / 隐私人肉 / 利益冲突）与多结局分支
- 剧本 JSON 外置（`stories/`），支持 `?story=B` 深链接
- 电车难题类比、准则短引、讲师模式、结局讨论题
- 原则画像、分支地图、已探索结局回看、本机双路径对比
- 复制 / TXT / Markdown 讲义导出；`1–9` / `U` / `R` 快捷键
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
