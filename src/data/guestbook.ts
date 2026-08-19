export interface GuestbookEntry {
  id: string;
  name: string;
  content: string;
  date: string;
  /** 头像圆点颜色（不在 seed 中指定则由名字哈希生成） */
  tone?: string;
}

export const GUESTBOOK_SEED: GuestbookEntry[] = [
  {
    id: 'g-01',
    name: 'Lisk',
    content: '欢迎来到**四相集**。这里没有评论区的硝烟，只有一张铺开的便签纸。想说什么都可以，[写信给我](mailto:hello@fourfold.blog)。',
    date: '2026-08-19T09:30:00+08:00',
    tone: '#2eaadc',
  },
  {
    id: 'g-02',
    name: '木白',
    content: '从「技术」栏目过来的，那篇 Astro Islands 的文章讲得真清楚，收藏了。',
    date: '2026-08-18T22:41:00+08:00',
    tone: '#0f7b6c',
  },
  {
    id: 'g-03',
    name: '一只猫',
    content: '碎碎念太好笑了，尤其是深夜重构那条，仿佛看到了我自己。',
    date: '2026-08-17T14:05:00+08:00',
    tone: '#dfab01',
  },
  {
    id: 'g-04',
    name: 'Nora',
    content: '留言板用 Notion 风格太合适了，轻飘飘的没有压力。祝博客越写越好。',
    date: '2026-08-15T20:12:00+08:00',
    tone: '#eb5757',
  },
  {
    id: 'g-05',
    name: '老周',
    content: '读书页的书单我种草了两本，读完来还愿。',
    date: '2026-08-10T11:26:00+08:00',
    tone: '#37352f',
  },
];
