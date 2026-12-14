---
title: 从 ESP32 开始探索嵌入式世界
date: 2026-12-13
category: hardware
description: 关于硬件连接、无线通信与固件开发。
tags:
  - ESP32
  - Embedded
  - C++
---

ESP32 是一块很适合「把想法变成实物」的芯片：自带 Wi-Fi 与蓝牙，价格低，社区资料足够多，出错时也容易找到人讨论。

## 硬件清单

| 组件 | 型号 | 用途 |
| --- | --- | --- |
| 主控 | ESP32-S3 DevKit | 主程序与无线通信 |
| 传感器 | BME280 | 温度、湿度、气压 |
| 显示 | 1.3" OLED | 本地状态显示 |
| 电源 | 5V USB / 18650 | 桌面与移动两种形态 |

## 第一个固件

先用 Arduino 框架把传感器读通，不急着联网。能稳定打印数据，再谈其他。

```cpp
#include <Wire.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme;

void setup() {
  Serial.begin(115200);
  Wire.begin();

  if (!bme.begin(0x76)) {
    Serial.println("BME280 not found");
    while (1) delay(1000);
  }
}

void loop() {
  Serial.printf("T=%.2f C  H=%.2f %%  P=%.2f hPa\n",
                bme.readTemperature(),
                bme.readHumidity(),
                bme.readPressure() / 100.0F);
  delay(2000);
}
```

### Wi-Fi 与低功耗

如果设备靠电池运行，Wi-Fi 连接策略比代码本身更重要。可以缩短连接时间、降低发送频率，或者在两次上报之间进入 light sleep。

```cpp
esp_sleep_enable_timer_wakeup(60ULL * 1000000ULL);
esp_deep_sleep_start();
```

## 踩过的坑

1. 开发板上的 `3V3` 引脚不一定能带动大电流外设。
2. 某些 USB 线只能供电，不能传数据。
3. I2C 地址冲突时，先扫总线，再怀疑代码。
4. 天线附近的金属和电池会明显影响信号。

> 嵌入式开发的大部分时间，不是在写代码，而是在确认「到底是什么没接对」。

## 下一步

- [x] 传感器读数稳定
- [x] OLED 显示本地数据
- [ ] MQTT 上报到家庭服务器
- [ ] 外壳与供电一体化
- [ ] 低功耗续航测试

硬件项目最有趣的时刻，往往不是第一次点亮，而是它安静地连续运行了一周之后。
