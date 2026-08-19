---
title: 潮汐 · 阅读计时器
description: 一个把「读书」变成「仪式」的桌面小组件。跟随番茄钟呼吸，记录每一页的专注。
date: 2026-06-18
category: work
tags: [作品, 桌面端, 小组件]
role: 个人项目 · 全栈
stack: [Swift, SwiftUI, WidgetKit, Core Data]
cover: '#e8e4da'
featured: false
---

「潮汐」是一个 macOS 桌面小组件：一只跟随阅读节奏缓慢呼吸的圆环。设定 25 分钟，圆环开始收拢；读完一本书，圆环会变成一枚「潮汐纹章」，记录在你的阅读年表里。

## 灵感来源

我读书时经常忘记时间——不是读得太久，而是总在「再读五分钟」和「明天还要早起」之间拉扯。潮汐不负责管理时间，它只负责把时间**变得可见**：圆环的呼吸就是时间的形状。

## 实现要点

**小组件与主应用的通信**：使用 App Group 共享的 `UserDefaults`，主应用写入当前阅读会话，小组件按 `timeline` 刷新：

```swift
struct ReadingTimeline: TimelineProvider {
    func getTimeline(in context: Context) async -> Timeline<ReadingEntry> {
        let session = SessionStore.shared.current
        let entry = ReadingEntry(session: session)
        return Timeline(entries: [entry], policy: .after(session.nextRefreshDate))
    }
}
```

**圆环动画**：SwiftUI 的 `trim` + `spring` 缓动，跟随番茄钟的状态变化：

```swift
Circle()
    .trim(from: 0, to: progress)
    .stroke(style: StrokeStyle(lineWidth: 6, lineCap: .round))
    .animation(.spring(duration: 0.8), value: progress)
```

**阅读年表**：每次完成一个番茄钟，写入 Core Data；按书聚合，生成「读了多少天、多少个番茄、平均时长」的统计。

## 收获

这个项目让我第一次完整走了一遍「设计 → 实现 → 上架」的闭环：

- 学会了 WidgetKit 的 timeline 机制与刷新策略；
- 体会到「小组件是信息设计的练习」——在 150×150pt 里只放一件最重要的事；
- 最意外的收获：有用户来信说，潮汐让他重新开始读纸质书了。

做工具的人最开心的时刻，就是工具被真正使用的那一刻。
