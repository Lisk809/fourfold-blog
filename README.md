# 四相集 · FOURFOLD

一个高中生的个人博客，四种内容配四种皮囊：

| 栏目 | 风格 | 说明 |
| --- | --- | --- |
| 碎碎念 `/snippet` | Notion | QQ 空间式动态时间线，独立于文章列表 |
| 随笔 `/essay` | Editorial | 编辑杂志风，衬线大字 + 首字母下沉 |
| 技术 `/tech` | Fluent | 微软流利设计，右侧固定目录 |
| 作品 `/work` | Apple | 大留白 + 精致卡片 |

## 技术栈

- **Astro 7**（静态输出） + **React 19**（交互岛屿）
- Tailwind CSS v4（`@tailwindcss/vite`）、Motion
- react-markdown + remark-gfm（留言板/评论）
- Cloudflare Turnstile（人机验证）

## 开发

```bash
pnpm install
pnpm dev        # 开发
pnpm build      # 构建（输出 dist/）
```

## 数据存储（可选）

留言板与评论默认使用浏览器本地存储；配置 Cloudflare Worker 后切换为在线存储：

```bash
cp .env.example .env   # 填写 PUBLIC_API_BASE / PUBLIC_TURNSTILE_SITE_KEY
```

Worker 接口契约见 `API.md`（本地文件，不入库）。

## 内容

- 文章：`src/content/posts/*.md`（Frontmatter 的 `category` 决定渲染风格）
- 书单：`src/content/books/*.md`
- 个性标签：`src/pages/about.astro` 的 `personalityTags`
- 内置表情包：`src/data/stickers.ts` + `public/stickers/`
