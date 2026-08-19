---
title: Tailwind CSS v4 迁移指南：从配置驱动到 CSS 驱动
description: v4 把配置文件收进了 CSS，还带来了一堆开箱即用的新能力。
date: 2026-07-30
category: tech
tags: [Tailwind, CSS, 工具链]
---

Tailwind CSS v4 是一次「从配置驱动到 CSS 驱动」的重构：`tailwind.config.js` 不再是必需品，主题变量直接写进 CSS；构建引擎换成了 Rust 写的 Lightning CSS，快了一个数量级。本文总结迁移要点。

## 1. 安装与初始化

v4 不再需要 PostCSS 插件链，直接使用官方 Vite 插件：

```bash
npm install tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
});
```

然后在全局 CSS 里写一行导入即可：

```css
@import "tailwindcss";
```

## 2. 配置迁移：从 JS 到 CSS

v4 用 `@theme` 指令替代配置文件里的 `theme.extend`：

```css
/* 旧：tailwind.config.js */
/* theme: { extend: { colors: { brand: '#0078d4' } } } */

/* 新：global.css */
@theme {
  --color-brand: #0078d4;
  --font-display: "Songti SC", serif;
}
```

定义后自动生成对应工具类：

```html
<button class="bg-brand text-white font-display">确定</button>
```

## 3. 任意值语法更自由

v4 支持在任意值里直接使用 CSS 变量和函数：

```html
<div class="w-(--sidebar-width)">        <!-- 读取 CSS 变量 -->
<div class="bg-(--color-brand)/50">      <!-- 变量 + 透明度 -->
<div class="p-[calc(1rem_+_2px)]">      <!-- 计算表达式 -->
```

## 4. 变体增强：not / where / 自定义

```html
<!-- 排除某个状态 -->
<div class="not-hover:opacity-100">

<!-- 子元素变体（替代 group-hover 的部分场景） -->
<div class="group">
  <svg class="group-hover:scale-105">
</div>

<!-- 自定义变体：一行 CSS 搞定 -->
@custom-variant pointer-coarse (@media (pointer: coarse));
```

## 5. 迁移清单

如果是从 v3 项目升级，按这个顺序排查：

1. **删除** `tailwind.config.js` 与 `postcss.config.js`，改用 Vite 插件；
2. 把 `theme.extend` 里的 token 搬进 `@theme`（命名规则：`--color-*`、`--font-*`、`--shadow-*` 等）；
3. 检查自定义 `@layer utilities`，迁移为 `@utility` 指令：
   ```css
   @utility hover-underline {
     text-decoration: underline;
     text-underline-offset: 4px;
   }
   ```
4. 旧版本的一些默认值有变化（如默认边框颜色改为 `currentColor`），用 `@apply` 的地方逐条核对；
5. 跑一遍构建，v4 会主动报告废弃的类名和未知变体。

## 6. 实测收益

同一个项目（本博客），迁移前后的构建数据：

| 指标 | v3 | v4 |
| --- | --- | --- |
| 全量构建 | 14.2 s | 3.8 s |
| 产物 CSS | 286 KB | 141 KB |
| 配置代码 | 87 行 JS | 0 行 |

## 总结

Tailwind v4 的核心变化一句话：**配置是 CSS，CSS 是配置**。主题、变体、工具类全部统一在样式表里表达，心智负担更低，构建更快。

如果你还在 v3，迁移成本不大，收益却很实在——尤其是构建速度和产物体积这两项。
