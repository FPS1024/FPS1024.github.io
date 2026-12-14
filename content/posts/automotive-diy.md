---
title: 关于汽车电子与 DIY 辅助驾驶
date: 2026-12-10
category: hardware
description: 从摄像头、计算平台到汽车电子系统。
tags:
  - Automotive
  - Camera
  - Edge AI
---

汽车是一个天然适合折腾的系统：有稳定的电源、丰富的总线、明确的状态信号，也有足够多的约束逼着你把工程做扎实。

## 系统拆解

一个最小可用的 DIY 辅助驾驶原型，大致可以分成四层：

| 层级 | 组成 | 关注点 |
| --- | --- | --- |
| 感知 | 摄像头、雷达 | 标定、曝光、同步 |
| 计算 | 边缘计算平台 | 功耗、散热、延迟 |
| 控制 | CAN / 执行器 | 安全边界、失效策略 |
| 记录 | 存储与回传 | 数据完整性、隐私 |

## 摄像头接入

先用最普通的 USB 摄像头验证流程，再考虑车载摄像头。镜头畸变、夜间曝光和帧率稳定性，比分辨率更影响最终效果。

```python
import cv2

cap = cv2.VideoCapture(0)

if not cap.isOpened():
    raise SystemExit("camera not available")

while True:
    ok, frame = cap.read()
    if not ok:
        break

    frame = cv2.resize(frame, (960, 540))
    cv2.imshow("camera", frame)

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
```

## 安全边界

这是整个项目里最需要克制的地方。实验系统可以提示，但不能在未经充分验证的情况下直接接管车辆控制。

> 任何涉及真实道路的测试，都应该在封闭场地、有人监督、并且有物理急停方案的前提下进行。

## 记录与复盘

- 每段测试视频保留时间戳与配置版本。
- 出现异常时，先保存原始数据，再分析。
- 改动一次只做一件事，否则无法判断效果来自哪里。

## 接下来

- [x] 摄像头采集与本地显示
- [x] 车道线检测原型
- [ ] 夜间与逆光场景测试
- [ ] CAN 数据只读接入
- [ ] 完整的测试记录模板

汽车电子的乐趣在于，它逼着你同时考虑软件、硬件和现实世界的不确定性。
