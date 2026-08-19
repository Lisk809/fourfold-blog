# 内置表情包（图片占位目录）

将表情包图片放入此目录，例如：

```
public/stickers/heart.png
```

然后在 `src/data/stickers.ts` 中把对应条目改为图片模式（移除 `emoji` 字段，加上 `src`）：

```ts
{ id: 's-heart', name: '爱心', src: '/stickers/heart.png' },
```

建议：64×64 或 128×128 的 PNG（透明背景）。
提交时图片表情会以 Markdown 图片语法存储：`![爱心](/stickers/heart.png)`。
未提供图片前，面板使用 Unicode emoji 占位，接口与存储格式不变。
