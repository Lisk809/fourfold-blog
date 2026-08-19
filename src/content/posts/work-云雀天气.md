---
title: 云雀 · 极简天气
description: 一个没有「多余按钮」的天气应用。打开即见今日，滑动即见一周。
date: 2026-07-20
category: work
tags: [作品, 移动端, React Native]
role: 独立开发 · 设计 & 开发
stack: [React Native, TypeScript, Skia, 天气 API]
cover: '#dce6f2'
featured: true
---

「云雀」是一个极简天气应用。它的设计目标只有一句话：**打开即见今日，滑动即见一周**。

## 设计理念

市面上的天气应用大多在堆信息：湿度、气压、紫外线、能见度、日出日落……每一项都合理，合在一起就是噪音。

云雀的做法是做减法：

- 首页只展示三件事：当前温度、天气状态、一句人话（如「适合散步」）；
- 下滑展开未来一周，用一条 **Skia 绘制的温度曲线** 代替七张卡片；
- 没有设置页。主题自动跟随系统，单位自动跟随地区。

## 交互细节

最花心思的是那条温度曲线。它不是静态图表，而是可以触摸的：按住任意一点，会显示当天的最高/最低温，并有一条水平参考线跟随手指。

```tsx
// 温度曲线的触摸参考线
const onGesture = (x: number) => {
  const index = Math.round(((x - padding) / chartWidth) * days.length - 1);
  const day = days[Math.max(0, Math.min(index, days.length - 1))];
  setActiveDay(day);
};
```

曲线的绘制使用 React Native Skia，60fps 无压力；动画缓动全部使用 Apple 风格的 `cubic-bezier(0.25, 0.1, 0.25, 1)`。

## 成果

- 上线三个月，App Store 评分 4.9，累计 1.2 万次下载；
- 单日 DAU 峰值 3,400，次留 41%；
- 收到了 37 封用户来信，其中 23 封在说「谢谢你把天气做得这么干净」。

这个项目的意义在于验证了一件事：**功能做减法，体验做乘法**。
