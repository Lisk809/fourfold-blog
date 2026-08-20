import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORY_MAP, SOCIALS, SOCIAL_ICONS, type CategoryKey } from '../../lib/site';
import StyleSwitcher from './StyleSwitcher';
import type { SearchPost } from './SearchModal';

interface Props {
  posts: SearchPost[];
  /** 当前栏目默认皮肤 */
  defaultSkin: CategoryKey;
}

const QUICK_LINKS = [
  { href: '/', label: '首页' },
  { href: '/snippet', label: '碎碎念' },
  { href: '/archive', label: '归档' },
  { href: '/photos', label: '影集' },
  { href: '/books', label: '读书' },
  { href: '/guestbook', label: '留言' },
  { href: '/now', label: 'Now' },
  { href: '/about', label: '关于' },
];

/**
 * VitePress 风格顶栏浮窗：
 * 点击顶栏按钮，从顶栏下方展开一个与顶栏相接的面板 ——
 * 内部分栏目的折叠文章列表，底部为主题（皮肤）切换按钮与社交链接。
 */
export default function NavPopover({ posts, defaultSkin }: Props) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<CategoryKey>>(new Set());
  const [pathname, setPathname] = useState('/');

  useEffect(() => setPathname(window.location.pathname), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest('[data-nav-popover]')) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const groups = useMemo(() => {
    const map = new Map<CategoryKey, SearchPost[]>();
    for (const p of posts) {
      if (p.category === 'snippet') continue; // 碎碎念是独立动态页，不进文章列表
      if (!map.has(p.category)) map.set(p.category, []);
      map.get(p.category)!.push(p);
    }
    return (['essay', 'tech', 'work'] as CategoryKey[]).flatMap((key) => {
      const list = (map.get(key) ?? []).sort((a, b) => b.date.localeCompare(a.date));
      return list.length ? [{ key, meta: CATEGORY_MAP[key], list }] : [];
    });
  }, [posts]);

  const toggleGroup = (key: CategoryKey) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const currentPost = useMemo(() => {
    const m = pathname.match(/^\/(snippet|essay|tech|work)\/([^/]+)/);
    return m ? `${m[1]}/${m[2]}` : null;
  }, [pathname]);

  const openSearch = () => {
    setOpen(false);
    document.dispatchEvent(new Event('fourfold:search'));
  };

  return (
    <div data-nav-popover>
      {/* 顶栏按钮：汉堡 ↔ X（SVG 动画） */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={`group flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-200 ${
          open
            ? 'bg-gray-100 text-[#1d1d1f]'
            : 'text-gray-600 hover:bg-gray-100 hover:text-[#1d1d1f]'
        }`}
        aria-label={open ? '关闭菜单' : '打开菜单'}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="nav-popover-panel"
      >
        <svg
          viewBox="0 0 24 24"
          className={`h-5 w-5 ${open ? 'ham-open' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <line class="ham-line ham-line-1" x1="4" y1="7.5" x2="20" y2="7.5" />
          <line class="ham-line ham-line-2" x1="4" y1="12" x2="20" y2="12" />
          <line class="ham-line ham-line-3" x1="4" y1="16.5" x2="20" y2="16.5" />
        </svg>
      </button>

      {/* 浮窗：与顶栏相接，从顶栏下方展开 */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="nav-popover-panel"
            role="dialog" aria-label="站点菜单"
            className="absolute left-0 right-0 top-[calc(100%+1px)] z-50 flex max-h-[calc(100dvh-3.5rem)] origin-top flex-col overflow-hidden border-b border-gray-200 bg-white shadow-[0_16px_40px_rgba(0,0,0,0.16)] md:left-0 md:right-auto md:w-[400px] md:rounded-b-2xl md:border-x md:shadow-[0_20px_50px_rgba(0,0,0,0.18)]"
            initial={{ opacity: 0, y: -8, scaleY: 0.97 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -6, scaleY: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 36 }}
          >
            <div className="thin-scrollbar flex-1 overflow-y-auto">
              {/* 搜索入口 */}
              <div className="px-4 pb-2 pt-4">
                <button
                  onClick={openSearch}
                  className="flex w-full items-center gap-2.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-left text-[13px] text-gray-400 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-500"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <circle cx="7" cy="7" r="4.5" />
                    <path d="m10.5 10.5 3 3" strokeLinecap="round" />
                  </svg>
                  搜索文章…
                  <kbd className="ml-auto rounded border border-gray-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-gray-400">⌘K</kbd>
                </button>
              </div>

              {/* 折叠的文章列表：按栏目分组 */}
              <nav className="px-2 py-2" aria-label="栏目与文章">
                {groups.map(({ key, meta, list }) => {
                  const isOpen = expanded.has(key);
                  const current = isCurrent(`/${key}`);
                  return (
                    <div key={key} className="mb-0.5">
                      <div className="flex items-center">
                        <a
                          href={`/${key}`}
                          onClick={() => setOpen(false)}
                          aria-current={current ? 'page' : undefined}
                          className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors duration-150 ${
                            current ? 'bg-gray-100 font-medium text-[#1d1d1f]' : 'text-gray-600 hover:bg-gray-50 hover:text-[#1d1d1f]'
                          }`}
                        >
                          <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: meta.accent }} aria-hidden="true" />
                          <span>{meta.label}</span>
                          <span className="text-[11px] tabular-nums text-gray-300">{list.length}</span>
                          <span className="ml-1 hidden text-[10px] uppercase tracking-[0.14em] text-gray-300 sm:inline">
                            {meta.style}
                          </span>
                        </a>
                        <button
                          onClick={() => toggleGroup(key)}
                          aria-expanded={isOpen}
                          aria-label={`展开${meta.label}文章列表`}
                          className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition-colors duration-150 hover:bg-gray-100 hover:text-[#1d1d1f]"
                        >
                          <svg
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] ${isOpen ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          >
                            <path d="m3 6 5 5 5-5" />
                          </svg>
                        </button>
                      </div>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.ul
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: [0.25, 0.1, 0.25, 1] }}
                            className="overflow-hidden"
                          >
                            <li className="ml-[15px] border-l border-gray-200 py-1 pl-3">
                              {list.map((p) => {
                                const href = `/${p.category}/${p.slug}`;
                                const isCurrentPost = currentPost === `${p.category}/${p.slug}`;
                                return (
                                  <a
                                    key={p.slug}
                                    href={href}
                                    onClick={() => setOpen(false)}
                                    aria-current={isCurrentPost ? 'page' : undefined}
                                    className={`group flex items-baseline gap-2 rounded-md px-2 py-1.5 text-[13px] transition-colors duration-150 ${
                                      isCurrentPost
                                        ? 'bg-gray-50 font-medium text-[#1d1d1f]'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-[#1d1d1f]'
                                    }`}
                                  >
                                    <span className="min-w-0 flex-1 truncate">{p.title}</span>
                                    <time className="shrink-0 text-[11px] tabular-nums text-gray-300">
                                      {p.date.slice(0, 10)}
                                    </time>
                                  </a>
                                );
                              })}
                            </li>
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>

              {/* 快捷链接 */}
              <div className="flex flex-wrap gap-1 border-t border-gray-100 px-3 py-3">
                {QUICK_LINKS.map((q) => (
                  <a
                    key={q.href}
                    href={q.href}
                    onClick={() => setOpen(false)}
                    aria-current={isCurrent(q.href) ? 'page' : undefined}
                    className={`rounded-md px-2.5 py-1.5 text-[13px] transition-colors duration-150 ${
                      isCurrent(q.href)
                        ? 'bg-gray-100 font-medium text-[#1d1d1f]'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-[#1d1d1f]'
                    }`}
                  >
                    {q.label}
                  </a>
                ))}
              </div>
            </div>

            {/* 底部：主题切换 + 社交链接 */}
            <div className="border-t border-gray-100 bg-gray-50/60 px-4 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="shrink-0 text-[10px] font-medium uppercase tracking-[0.18em] text-gray-400">
                  主题
                </span>
                <div className="min-w-0">
                  <StyleSwitcher defaultSkin={defaultSkin} />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 border-t border-gray-100 pt-3">
                {SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-all duration-200 hover:bg-white hover:shadow-sm hover:text-[var(--brand)]"
                    style={{ '--brand': s.brand } as React.CSSProperties}
                    aria-label={s.label}
                    title={s.label}
                    dangerouslySetInnerHTML={{ __html: SOCIAL_ICONS[s.icon] }}
                  />
                ))}
                <span className="ml-auto text-[10px] uppercase tracking-[0.18em] text-gray-300">
                  四相集 · FOURFOLD
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
