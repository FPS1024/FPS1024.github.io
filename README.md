# Ceaser — Personal Archive

一个使用 **markdown-it** 构建的静态个人站点。设计参考 `~/Downloads/index.html`，文章独立保存在 Markdown 文件中，构建时生成静态 HTML。

## 快速开始

```bash
cd ~/blog/site
npm install
npm run build      # 生成 public/
npm run dev        # 启动本地预览 http://localhost:4321，修改自动重建
```

## 目录结构

```
site/
├── build.mjs                 # 构建脚本 + 本地预览服务器
├── content/
│   ├── posts/                # 文章（Markdown）
│   └── attachments/          # 附件、图片（构建时复制到 public/attachments）
├── src/
│   ├── styles/main.css       # 全站样式
│   ├── scripts/main.js       # 主题切换、搜索、代码复制、图片缩放、TOC
│   ├── templates.mjs         # 首页与文章页模板
│   └── static/favicon.svg
└── public/                   # 构建产物（不要手动修改）
```

## 写一篇文章

在 `content/posts/` 新建 `.md` 文件，文件名就是 URL（例如 `my-post.md` → `posts/my-post.html`）：

```markdown
---
title: 文章标题
date: 2026-12-14
category: tech
description: 一句话摘要，会显示在首页列表。
tags:
  - Linux
---

正文从这里开始。
```

- `category` 会出现在首页筛选按钮里，大小写不敏感。
- 不写 `description` 时会自动截取正文前 90 个字符。

## 附件与图片

1. 把文件放进 `content/attachments/`。
2. 构建后会复制到 `/attachments/`。
3. 文章页在 `posts/` 下，Markdown 中引用相对路径：

```markdown
![图片说明](../attachments/diagram.svg)

[下载文件](../attachments/sample.conf)
```

## 已实现的功能

| 功能 | 方案 |
| --- | --- |
| GitHub 风格 Markdown | markdown-it |
| 表格、删除线 | markdown-it 内置 |
| 任务清单 | markdown-it-task-lists |
| 代码高亮 | highlight.js（构建时） |
| 代码复制 | Clipboard API |
| 图片插入 | Markdown 语法 + 懒加载 |
| 图片放大 | medium-zoom |
| HTML 安全 | DOMPurify（构建时） |
| 文章目录 | markdown-it-anchor + 自动 TOC |
| 数学公式 | KaTeX |
| 主题切换 | 原生 CSS 变量 + localStorage |
| 文章筛选 / 搜索 | 原生 JavaScript |

## 部署

**已部署到 GitHub Pages：<https://fps1024.github.io/>**

仓库：<https://github.com/FPS1024/FPS1024.github.io>

推送到 `main` 分支后，`.github/workflows/deploy.yml` 会自动：

1. `npm ci`
2. `npm run build`
3. 把 `public/` 发布到 GitHub Pages

Pages 的 Source 需要设置为 **GitHub Actions**（不是 Deploy from a branch）。

也可以部署到 Cloudflare Pages：Build command `npm run build`，Output directory `public`。

> 大附件（超过 25 MB）建议放在 Cloudflare R2 或其他对象存储，不要提交到 Git 仓库。
