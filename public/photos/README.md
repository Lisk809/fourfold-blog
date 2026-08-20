# 摄影作品（图片占位目录）

将作品图片放入此目录，例如：

```
public/photos/rainy-platform.jpg
```

然后在 `src/data/photos.ts` 中把对应条目加上 `src` 字段：

```ts
{ id: 'p-01', title: '雨后的站台', src: '/photos/rainy-platform.jpg', ... }
```

建议：长边 1600px 以上、JPEG（sRGB）。未提供图片前显示胶片色调占位块。
