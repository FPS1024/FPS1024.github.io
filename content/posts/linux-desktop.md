---
title: 我的 Linux 开发环境
date: 2026-12-12
category: tech
description: Ubuntu、开发工具与开源软件。
tags:
  - Linux
  - Ubuntu
  - Tooling
---

我的开发环境一直在做减法。系统越简单，出问题时越容易定位；工具越少，注意力越容易留在真正要做的事情上。

## 桌面环境

Ubuntu 加上一套轻量的 GNOME 配置已经足够。窗口管理、输入法、字体和终端，是我最在意的四件事。

```bash
# 基础工具
sudo apt update
sudo apt install -y git curl build-essential \
  neovim tmux ripgrep fd-find fzf jq

# 常用目录
mkdir -p ~/dev ~/notes ~/archive
```

## 常用工具

| 工具 | 替代 | 为什么留下 |
| --- | --- | --- |
| `rg` | `grep -r` | 快，默认忽略无关目录 |
| `fd` | `find` | 语法短，结果直观 |
| `fzf` | 手动查找 | 模糊匹配，和任何命令都能组合 |
| `tmux` | 多终端窗口 | 断线不丢会话 |
| `nvim` | 重型 IDE | 启动快，配置透明 |

## dotfiles 管理

配置文件统一放在一个仓库里，新机器只需要几步就能恢复。

```bash
git clone git@github.com:FPS1024/dotfiles.git ~/.dotfiles

cd ~/.dotfiles
stow zsh
stow nvim
stow tmux

# 确认软链接
ls -la ~ | grep '\.zshrc'
```

`stow` 的好处是每个工具一个目录，删除时不会牵连其他配置。

## 终端习惯

- 用 `Ctrl-R` 搜索历史，而不是重复敲命令。
- 长任务放进 `tmux`，不要依赖终端窗口。
- 脚本先写清楚失败时怎么办，再写成功路径。
- 定期清理不再使用的别名和插件。

> 好的开发环境不是配置出来的，而是长期使用后慢慢留下来的。

## 备份

代码在 Git 里，笔记在同步盘里，系统配置在 dotfiles 仓库里。除此之外的东西，丢了通常也不影响继续工作。

- [x] dotfiles 仓库
- [x] 笔记自动同步
- [ ] 定期导出浏览器书签
- [ ] 每季度检查一次备份恢复
