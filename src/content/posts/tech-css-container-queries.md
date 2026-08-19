---
title: CSS Container Queries 实战：从「响应视口」到「响应容器」
description: 组件不再看浏览器脸色，而是看自己住在多大的容器里。
date: 2026-08-08
category: tech
tags: [CSS, 布局, 响应式]
---

响应式设计的历史，是一部「组件不断追问自己住在哪」的历史。过去我们用媒体查询回答「**浏览器**多宽」，现在容器查询可以回答「**我的容器**多宽」。这听起来只是一小步，却让组件第一次真正拥有了自主权。

## 从媒体查询到容器查询

媒体查询的问题是：组件不知道自己在页面里的实际宽度。同一个卡片组件，放在侧边栏和放在主内容区，宽度天差地别，却只能共用一套断点。

容器查询的写法：

```css
/* 1. 声明容器：card-list 里的一切都可以查询它 */
.card-list {
  container-type: inline-size;
  container-name: cards;
}

/* 2. 基于容器宽度做响应，而不是视口 */
@container cards (min-width: 400px) {
  .card {
    display: grid;
    grid-template-columns: 120px 1fr;
  }
}

@container cards (min-width: 700px) {
  .card {
    grid-template-columns: 160px 1fr;
    gap: 24px;
  }
}
```

## 关键概念

**`container-type: inline-size`** 让元素成为容器，并只锁定内联方向的尺寸（避免撑破布局）。配合 `container-name` 可以精准命中：

```css
@container sidebar (min-width: 300px) { ... }
```

**容器查询单位**同样适用，相当于容器内的 `em`：

```css
.card {
  padding: 1cqw;   /* 容器宽度的 1% */
  font-size: 2cqi; /* 容器内联尺寸的 2% */
}
```

## 一个真实例子：侧边栏里的日期组件

同一个 `<EventCard>`，放进侧边栏时是紧凑模式，放进主内容区时是完整模式——组件内部自己判断，外部零配置：

```astro
---
// EventCard.astro：同一份代码，两种形态
---

<article class="event-card">
  <div class="event-date">
    <span class="month">AUG</span>
    <span class="day">19</span>
  </div>
  <div class="event-body">
    <h3><slot name="title" /></h3>
    <p><slot name="desc" /></p>
  </div>
</article>

<style>
  .event-card {
    container-type: inline-size;
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 16px;
    display: grid;
    gap: 12px;
    grid-template-columns: 1fr; /* 窄：竖排 */
  }

  @container (min-width: 320px) {
    .event-card {
      grid-template-columns: 64px 1fr; /* 宽：横排 */
      align-items: start;
    }
  }
</style>
```

## 兼容性与回退

容器查询从 2023 年起被所有主流浏览器支持，但生产环境仍建议提供回退：

```css
/* 回退：用媒体查询兜底 */
@media (min-width: 640px) {
  .event-card { grid-template-columns: 64px 1fr; }
}

/* 增强：支持容器查询的浏览器覆盖之 */
@supports (container-type: inline-size) {
  @container (min-width: 320px) {
    .event-card { grid-template-columns: 64px 1fr; }
  }
}
```

## 什么时候别用

容器查询不是银弹：

- **整页布局**（header / main / footer 的划分）仍然属于视口，用媒体查询；
- **查询链过深**会带来性能问题，嵌套容器时保持克制；
- 图片的 `srcset` 依然基于视口，无法用容器查询替代。

## 总结

容器查询的意义不是「替代媒体查询」，而是**让组件拥有完整的自适应能力**：

- 组件可以在任何宿主中保持形态正确；
- 设计系统里的组件终于可以「自带响应式」；
- 页面组合的自由度大幅提升。

下次写组件时，试着先问它一句：**你住在多宽的房子里？**
