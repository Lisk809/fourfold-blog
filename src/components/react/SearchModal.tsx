import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORY_MAP } from '../../lib/site';

export interface SearchPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: 'snippet' | 'essay' | 'tech' | 'work';
  tags: string[];
}

interface Props {
  posts: SearchPost[];
}

export default function SearchModal({ posts }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const openModal = useCallback(() => {
    setOpen(true);
    setQuery('');
    setActiveIndex(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) setOpen(false);
        else openModal();
      }
      if (e.key === 'Escape') setOpen(false);
    };
    const onSearchTrigger = () => openModal();
    window.addEventListener('keydown', onKey);
    document.addEventListener('fourfold:search', onSearchTrigger);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fourfold:search', onSearchTrigger);
    };
  }, [open, openModal]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts.slice(0, 6);
    return posts
      .filter((p) =>
        [p.title, p.description, p.category, ...p.tags].some((t) =>
          t.toLowerCase().includes(q),
        ),
      )
      .slice(0, 8);
  }, [query, posts]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      window.location.href = `/${results[activeIndex].category}/${results[activeIndex].slug}`;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label="搜索文章"
        >
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <motion.div
            className="relative w-full max-w-xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
            initial={{ y: -14, opacity: 0, scale: 0.985 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0, scale: 0.99 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          >
            {/* 输入：Notion 底线式 */}
            <div className="flex items-center gap-3 px-5 pb-3 pt-4">
              <svg
                className="h-4 w-4 shrink-0 text-gray-400"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="7" cy="7" r="4.5" />
                <path d="m10.5 10.5 3 3" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="搜索标题、标签、摘要…"
                className="w-full border-b border-gray-200 bg-transparent pb-2 text-[15px] text-[#37352f] outline-none transition-colors duration-150 placeholder:text-gray-300 focus:border-[#2eaadc]"
              />
              <kbd className="shrink-0 rounded border border-gray-200 px-1.5 py-0.5 font-mono text-[10px] text-gray-400">
                Esc
              </kbd>
            </div>

            {/* 结果 */}
            <div
              ref={listRef}
              className="thin-scrollbar max-h-[46vh] overflow-y-auto border-t border-gray-100 px-2 py-2"
            >
              {results.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-gray-400">
                  没有找到「{query}」相关的内容，换个词试试？
                </p>
              ) : (
                results.map((p, i) => {
                  const meta = CATEGORY_MAP[p.category];
                  return (
                    <a
                      key={p.slug}
                      data-index={i}
                      href={`/${p.category}/${p.slug}`}
                      onMouseEnter={() => setActiveIndex(i)}
                      className={`flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150 ${
                        i === activeIndex ? 'bg-[#f7f6f3]' : ''
                      }`}
                    >
                      <span
                        className="mt-1.5 h-[7px] w-[7px] shrink-0 rounded-full"
                        style={{ background: meta.accent }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] text-[#37352f]">
                          {p.title}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-gray-400">
                          {p.description}
                        </span>
                      </span>
                      <span className="mt-0.5 shrink-0 text-[11px] text-gray-300">
                        {meta.label} · {p.date.slice(0, 10)}
                      </span>
                    </a>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-4 border-t border-gray-100 bg-[#f7f6f3] px-5 py-2.5 text-[11px] text-gray-400">
              <span>
                <kbd className="mr-1 rounded border border-gray-200 bg-white px-1">↑↓</kbd>
                选择
              </span>
              <span>
                <kbd className="mr-1 rounded border border-gray-200 bg-white px-1">↵</kbd>
                打开
              </span>
              <span className="ml-auto">共 {posts.length} 篇文章</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
