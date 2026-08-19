import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORIES, CATEGORY_MAP, type CategoryKey } from '../../lib/site';
import type { FeedPost } from '../../lib/format';

interface Props {
  posts: FeedPost[];
}

type TabKey = 'all' | 'essay' | 'tech' | 'work';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  ...CATEGORIES.filter((c) => c.key !== 'snippet').map((c) => ({ key: c.key as TabKey, label: c.label })),
];

export default function FeedTabs({ posts }: Props) {
  const [tab, setTab] = useState<TabKey>('all');

  const counts = useMemo(() => {
    const map = new Map<TabKey, number>();
    map.set('all', posts.length);
    for (const c of CATEGORIES) {
      if (c.key === 'snippet') continue;
      map.set(c.key, posts.filter((p) => p.category === c.key).length);
    }
    return map;
  }, [posts]);

  const visible = useMemo(
    () => (tab === 'all' ? posts : posts.filter((p) => p.category === tab)),
    [tab, posts],
  );

  return (
    <div>
      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#1c1c1c]/10">
        {TABS.map((t) => {
          const selected = tab === t.key;
          const accent =
            t.key === 'all' ? '#1c1c1c' : CATEGORY_MAP[t.key as CategoryKey].accent;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-pressed={selected}
              className={`group relative -mb-px flex items-center gap-1.5 px-4 py-2.5 text-[13px] transition-colors duration-200 ${
                selected ? 'text-[#1c1c1c]' : 'text-[#1c1c1c]/45 hover:text-[#1c1c1c]'
              }`}
            >
              <span
                className={`h-[6px] w-[6px] rounded-full transition-opacity duration-200 ${
                  selected ? 'opacity-100' : 'opacity-30 group-hover:opacity-60'
                }`}
                style={{ background: accent }}
                aria-hidden="true"
              />
              {t.label}
              <span className="text-[11px] tabular-nums text-[#1c1c1c]/30">
                {counts.get(t.key)}
              </span>
              {selected && (
                <motion.span
                  layoutId="feed-tab-underline"
                  className="absolute inset-x-2 bottom-0 h-[2px] rounded-full"
                  style={{ background: accent }}
                />
              )}
            </button>
          );
        })}
        <span className="ml-auto hidden pb-2 pr-1 text-[11px] uppercase tracking-[0.18em] text-[#1c1c1c]/30 sm:block">
          {new Date().getFullYear()} · 全部按时间倒序
        </span>
      </div>

      {/* Feed */}
      <div className="mt-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((p, i) => {
            const meta = CATEGORY_MAP[p.category];
            return (
              <motion.article
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, delay: i * 0.03 }}
              >
                <a
                  href={`/${p.category}/${p.slug}`}
                  className="group flex items-baseline gap-4 border-b border-[#1c1c1c]/8 py-5 transition-colors duration-300 hover:bg-[#1c1c1c]/[0.02] sm:gap-6 sm:px-3"
                >
                  <time
                    dateTime={p.date}
                    className="hidden w-20 shrink-0 text-xs tabular-nums text-[#1c1c1c]/35 sm:block"
                  >
                    {p.date.slice(0, 10)}
                  </time>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-[7px] w-[7px] shrink-0 rounded-full opacity-70 transition-opacity duration-200 group-hover:opacity-100"
                        style={{ background: meta.accent }}
                        aria-hidden="true"
                      />
                      <span className="text-[11px] uppercase tracking-[0.2em]" style={{ color: meta.accent }}>
                        {meta.label}
                      </span>
                      {p.featured && (
                        <span className="rounded-sm border border-[#1c1c1c]/15 px-1.5 py-px text-[10px] tracking-[0.1em] text-[#1c1c1c]/50">
                          精选
                        </span>
                      )}
                    </span>
                    <span className="mt-1.5 block font-serif text-[19px] leading-snug text-[#1c1c1c] transition-all duration-500 group-hover:italic">
                      {p.title}
                    </span>
                    <span className="mt-1 block truncate text-[13px] text-[#1c1c1c]/50">
                      {p.description}
                    </span>
                  </span>
                  <span
                    className="hidden shrink-0 text-[#1c1c1c]/25 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#1c1c1c] md:block"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </a>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
