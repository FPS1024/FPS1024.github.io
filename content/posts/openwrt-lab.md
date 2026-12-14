---
title: 构建自己的家庭网络实验室
date: 2026-12-14
category: tech
description: OpenWrt、Docker 与网络服务的探索记录。
tags:
  - OpenWrt
  - Docker
  - Networking
---

家庭网络实验的第一步，不是买设备，而是先想清楚：哪些流量需要隔离，哪些服务需要长期在线，以及出问题时能不能快速回滚。

这张实验网络已经运行了一段时间，下面是一些仍然有效的笔记。

## 为什么选择 OpenWrt

OpenWrt 最大的价值不是「路由系统」，而是它把一个网络设备变成了可以自由编排的 Linux 主机。你可以在上面跑 Docker、做透明代理、抓包、划分 VLAN，也可以只把它当成一个稳定的拨号网关。

> 把复杂留给自己，把稳定留给家人。实验网络和主网络之间，最好有一条清晰的边界。

## 基础拓扑

![家庭网络实验室拓扑](../attachments/network-lab.svg)

核心思路是三层：上游光猫只负责桥接，OpenWrt 负责路由与策略，下游的旁路由和 NAS 承担具体服务。任何一层出问题，都可以单独替换。

### 设备角色

| 设备 | 角色 | 备注 |
| --- | --- | --- |
| 光猫 | 桥接 | 关闭自带路由与 Wi-Fi |
| OpenWrt | 主路由 | 拨号、DHCP、防火墙 |
| NAS | 存储与服务 | Docker、备份、媒体库 |
| 旁路由 | 实验环境 | 随时可以推倒重来 |

## 安装与初始化

第一次刷机之后，先不要急着装插件。把基础网络、SSH 和时间同步确认好，后面会省很多事。

```bash
# 更新软件源并安装基础工具
opkg update
opkg install luci-app-firewall tcpdump curl htop

# 确认时间同步
/etc/init.d/sysntpd restart
date

# 查看当前网络接口
ip -brief address
```

### Docker 服务编排

NAS 上的服务尽量用 compose 管理，升级和回滚都会简单很多。

```yaml
services:
  dns:
    image: adguard/adguardhome:latest
    restart: unless-stopped
    ports:
      - "53:53/tcp"
      - "53:53/udp"
      - "3000:3000/tcp"
    volumes:
      - ./adguard/work:/opt/adguardhome/work
      - ./adguard/conf:/opt/adguardhome/conf
```

## 带宽与延迟

做链路测试时，一个粗略的估算很有用：

$$
Throughput \approx \frac{TCP\ Window}{RTT}
$$

也就是说，在窗口大小固定时，RTT 越高，单条连接的吞吐越低。所以跨地域访问时，多开几条连接往往比调大单连接窗口更有效。

## 待办清单

- [x] 光猫改桥接
- [x] 主路由拨号与 IPv6
- [x] 内网 DNS 与广告过滤
- [ ] 访客网络与 IoT VLAN 隔离
- [ ] 异地备份链路

## 示例配置

这里有一份整理过的示例配置，可以直接作为模板：

<a href="../attachments/sample-router.conf" download>下载 sample-router.conf</a>

配置永远只是起点。真正重要的是知道自己改了什么，以及如何退回去。
