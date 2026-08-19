---
title: Astro Islands 架构实战：让页面 0 交互也能 100 分
description: 从「整页 React」到「静态优先 + 局部岛屿」，讲清楚 Astro 的岛屿架构为什么是内容站的最优解。
date: 2026-08-15
category: tech
tags: [Astro, 架构, 性能]
---

如果你做一个内容型网站，最值得抄的作业就是 Astro 的 **Islands 架构**：整页静态输出，只在需要交互的地方「注水」一个 React 组件。本文用一个真实的搜索弹窗例子，讲清楚它为什么快，以及怎么用好它。

## 问题：整页 SPA 的代价

传统的 React SPA 里，哪怕页面只有一个搜索框需要交互，浏览器也要下载整个应用框架、执行全部 JS、等 hydration 完成才能响应点击。

```
首屏时间 = HTML + JS 下载 + 框架启动 + 组件 hydration
```

内容站的读者往往只想读文章，他付出的却是「全套应用」的成本。

## 思路：静态是默认，交互是例外

Astro 的做法正好反过来：**所有组件默认在服务端渲染成纯 HTML，零 JS**。只有显式标记了 `client:*` 指令的组件，才会被打包成独立的 JS chunk，在浏览器端完成 hydration。

```astro
---
// 默认：服务端渲染，输出纯 HTML，不加载任何 JS
import { Article } from '../components/Article.astro';

// 显式声明：这是一个需要交互的「岛屿」
import SearchModal from '../components/react/SearchModal.tsx';
---

<Article />

<!-- 只有这个组件及其依赖会被打包成 JS -->
<SearchModal client:load posts={posts} />
```

每个 `client:` 组件都是一个独立的「岛屿」，互不依赖。页面上的其他部分仍然是纯静态 HTML。

## 关键：选对 `client:*` 指令

| 指令 | 时机 | 适用场景 |
| --- | --- | --- |
| `client:load` | 页面加载后立即 | 首屏就要可用的交互（如导航抽屉） |
| `client:idle` | 浏览器空闲后 | 不着急的交互（如搜索弹窗） |
| `client:visible` | 元素进入视口后 | 首屏之外的交互（如文章底部的评论） |
| `client:only` | 跳过 SSR，纯客户端渲染 | 依赖 window 的组件 |

```astro
<!-- 搜索弹窗：等浏览器空闲了再加载，不抢首屏带宽 -->
<SearchModal client:idle />

<!-- 评论区：滚到才加载 -->
<CommentSection client:visible />
```

## 给岛屿传数据：props 序列化

Astro 会把 props 直接序列化进 HTML。注意：**只传组件真正需要的数据**，避免把整个集合塞进去。

```astro
---
// ✅ 只序列化检索需要的字段
const searchIndex = (await getCollection('posts')).map((p) => ({
  slug: p.id,
  title: p.data.title,
  description: p.data.description,
  category: p.data.category,
  date: p.data.date.toISOString(),
}));
---

<SearchModal client:idle posts={searchIndex} />
```

## 效果对比

同样的页面，两种方案的实测数据（本地构建，3G 模拟）：

| 指标 | 整页 React | Astro Islands |
| --- | --- | --- |
| 首屏 HTML | 需 JS 执行后才完整 | 直接可用 |
| JS 体积 | ~180 KB | ~9 KB（仅搜索弹窗） |
| 首屏可交互时间 | 1.8 s | 0.4 s |

## 总结

- 内容站的性能瓶颈几乎总是 **JS 体积**，而不是 HTML 体积；
- Islands 架构把「交互」压缩到最小必要集合，其余全部静态化；
- 思考方式要从「页面是应用」转变成「页面是文档，交互是例外」。

本博客就是 Islands 架构的产物——四个栏目四种风格，但页面级的 JS 加起来不到 30 KB。
