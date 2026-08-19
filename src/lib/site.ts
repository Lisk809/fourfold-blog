export const SITE = {
  name: "Lisk's Blog",
  nameEn: 'LISKBLOG',
  author: 'Lisk',
  authorEn: 'Lisk',
  description: '一个高中生前端爱好者的个人博客。碎碎念、随笔、技术、作品',
  url: 'https://blog.lisks.icu',
  since: 2026,
};

export type CategoryKey = 'snippet' | 'essay' | 'tech' | 'work';

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  labelEn: string;
  style: string;
  styleEn: string;
  accent: string;
  description: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: 'snippet',
    label: '碎碎念',
    labelEn: 'Snippets',
    style: 'Notion',
    styleEn: 'notion',
    accent: '#2eaadc',
    description: '短小随想、日常片段。像一条没有压力的时间线。',
  },
  {
    key: 'essay',
    label: '随笔',
    labelEn: 'Essays',
    style: 'Editorial',
    styleEn: 'editorial',
    accent: '#1c1c1c',
    description: '中长篇的个人思考与生活感悟，值得慢慢读。',
  },
  {
    key: 'tech',
    label: '技术',
    labelEn: 'Tech',
    style: 'Fluent',
    styleEn: 'fluent',
    accent: '#0078d4',
    description: '代码、架构与深度技术解析，工具理性至上。',
  },
  {
    key: 'work',
    label: '作品',
    labelEn: 'Works',
    style: 'Apple',
    styleEn: 'apple',
    accent: '#0071e3',
    description: '个人代表作与项目落地页，品质感优先。',
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c]),
) as Record<CategoryKey, CategoryMeta>;

export const NAV = [
  { href: '/', label: '首页', note: 'Feed', dot: null as string | null },
  ...CATEGORIES.map((c) => ({
    href: `/${c.key}`,
    label: c.label,
    note: c.style,
    dot: c.accent,
  })),
  { href: '/books', label: '读书', note: 'Bibliophile', dot: null },
  { href: '/guestbook', label: '留言', note: 'Guestbook', dot: null },
  { href: '/now', label: 'Now', note: 'Now & Ideas', dot: null },
  { href: '/about', label: '关于', note: 'About', dot: null },
];

/* ------------------------------------------------------------------ */
/* 社交链接（Lisk）                                                    */
/* ------------------------------------------------------------------ */
export type SocialIconKey = 'github' | 'bilibili' | 'x' | 'pixiv' | 'qq' | 'rss';

export interface Social {
  label: string;
  href: string;
  icon: SocialIconKey;
  /** Simple Icons 官方品牌色 */
  brand: string;
}

export const SOCIALS: Social[] = [
  { label: 'GitHub', href: 'https://github.com/Lisk809', icon: 'github', brand: '#181717' },
  { label: 'Bilibili', href: 'https://space.bilibili.com/1358312343', icon: 'bilibili', brand: '#00A1D6' },
  { label: 'X', href: 'https://x.com/Lisk325301', icon: 'x', brand: '#000000' },
  { label: 'Pixiv', href: 'https://www.pixiv.net/users/110893419', icon: 'pixiv', brand: '#0096FA' },
  { label: 'QQ', href: 'https://qm.qq.com/q/oAJwuc4J3O', icon: 'qq', brand: '#1EBAFC' },
  { label: 'RSS', href: '/rss.xml', icon: 'rss', brand: '#FFA500' },
];

/** 社交图标（完整 <svg> 字符串，Astro 用 set:html、React 用 dangerouslySetInnerHTML 输出） */
export const SOCIAL_ICONS: Record<SocialIconKey, string> = {
  github:
    '<svg role="img" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
  bilibili:
    '<svg role="img" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M17.813 4.653h.854c1.51.054 2.769.578 3.773 1.574 1.004.995 1.524 2.249 1.56 3.76v7.36c-.036 1.51-.556 2.769-1.56 3.773s-2.262 1.524-3.773 1.56H5.333c-1.51-.036-2.769-.556-3.773-1.56S.036 18.858 0 17.347v-7.36c.036-1.511.556-2.765 1.56-3.76 1.004-.996 2.262-1.52 3.773-1.574h.774l-1.174-1.12a1.234 1.234 0 0 1-.373-.906c0-.356.124-.658.373-.907l.027-.027c.267-.249.573-.373.92-.373.347 0 .653.124.92.373L9.653 4.44c.071.071.134.142.187.213h4.267a.836.836 0 0 1 .16-.213l2.853-2.747c.267-.249.573-.373.92-.373.347 0 .662.151.929.4.267.249.391.551.391.907 0 .355-.124.657-.373.906zM5.333 7.24c-.746.018-1.373.276-1.88.773-.506.498-.769 1.13-.786 1.894v7.52c.017.764.28 1.395.786 1.893.507.498 1.134.756 1.88.773h13.334c.746-.017 1.373-.275 1.88-.773.506-.498.769-1.129.786-1.893v-7.52c-.017-.765-.28-1.396-.786-1.894-.507-.497-1.134-.755-1.88-.773zM8 11.107c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c0-.373.129-.689.386-.947.258-.257.574-.386.947-.386zm8 0c.373 0 .684.124.933.373.25.249.383.569.4.96v1.173c-.017.391-.15.711-.4.96-.249.25-.56.374-.933.374s-.684-.125-.933-.374c-.25-.249-.383-.569-.4-.96V12.44c.017-.391.15-.711.4-.96.249-.249.56-.373.933-.373Z"/></svg>',
  x:
    '<svg role="img" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/></svg>',
  pixiv:
    '<svg role="img" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M4.94 0A4.953 4.953 0 0 0 0 4.94v14.12A4.953 4.953 0 0 0 4.94 24h14.12A4.953 4.953 0 0 0 24 19.06c-.014 1.355 0-14.12 0-14.12A4.953 4.953 0 0 0 19.06 0Zm1.783 5.465h.904a.37.37 0 0 1 .31.17l.752 1.17a6.172 6.172 0 0 1 10.01 4.834 6.172 6.172 0 0 1-9.394 5.265v2.016a.37.37 0 0 1-.37.367H6.724a.37.37 0 0 1-.37-.367V5.834a.37.37 0 0 1 .37-.37m5.804 2.951a3.222 3.222 0 1 0-.002 6.443 3.222 3.222 0 0 0 .002-6.443"/></svg>',
  qq:
    '<svg role="img" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M21.395 15.035a40 40 0 0 0-.803-2.264l-1.079-2.695c.001-.032.014-.562.014-.836C19.526 4.632 17.351 0 12 0S4.474 4.632 4.474 9.241c0 .274.013.804.014.836l-1.08 2.695a39 39 0 0 0-.802 2.264c-1.021 3.283-.69 4.643-.438 4.673.54.065 2.103-2.472 2.103-2.472 0 1.469.756 3.387 2.394 4.771-.612.188-1.363.479-1.845.835-.434.32-.379.646-.301.778.343.578 5.883.369 7.482.189 1.6.18 7.14.389 7.483-.189.078-.132.132-.458-.301-.778-.483-.356-1.233-.646-1.846-.836 1.637-1.384 2.393-3.302 2.393-4.771 0 0 1.563 2.537 2.103 2.472.251-.03.581-1.39-.438-4.673"/></svg>',
  rss:
    '<svg role="img" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M19.199 24C19.199 13.467 10.533 4.8 0 4.8V0c13.165 0 24 10.835 24 24h-4.801zM3.291 17.415c1.814 0 3.293 1.479 3.293 3.295 0 1.813-1.485 3.29-3.301 3.29C1.47 24 0 22.526 0 20.71s1.475-3.294 3.291-3.295zM15.909 24h-4.665c0-6.169-5.075-11.245-11.244-11.245V8.09c8.727 0 15.909 7.184 15.909 15.91z"/></svg>',
};

