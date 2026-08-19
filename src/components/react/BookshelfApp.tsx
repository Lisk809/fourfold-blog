import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import RatingDots from './RatingDots';

export interface BookItem {
  slug: string;
  title: string;
  author: string;
  status: 'reading' | 'planned' | 'done';
  year: number;
  rating: number | null;
  review: string;
  quote?: string;
}

interface Props {
  books: BookItem[];
}

type StatusKey = 'reading' | 'planned' | 'done';

const STATUS_TABS: { key: StatusKey; label: string }[] = [
  { key: 'reading', label: '在读' },
  { key: 'planned', label: '计划' },
  { key: 'done', label: '已读' },
];

const STATUS_LABEL: Record<StatusKey, string> = {
  reading: '在读',
  planned: '计划',
  done: '已读',
};

export default function BookshelfApp({ books }: Props) {
  const [tab, setTab] = useState<StatusKey>('reading');
  const [byYear, setByYear] = useState(false);
  const [openYears, setOpenYears] = useState<Set<number>>(new Set());

  const counts = useMemo(() => {
    const c: Record<StatusKey, number> = { reading: 0, planned: 0, done: 0 };
    for (const b of books) c[b.status]++;
    return c;
  }, [books]);

  const visible = useMemo(() => books.filter((b) => b.status === tab), [books, tab]);

  const years = useMemo(() => {
    const map = new Map<number, BookItem[]>();
    for (const b of visible) {
      if (!map.has(b.year)) map.set(b.year, []);
      map.get(b.year)!.push(b);
    }
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [visible]);

  const toggleYear = (y: number) => {
    setOpenYears((prev) => {
      const next = new Set(prev);
      if (next.has(y)) next.delete(y);
      else next.add(y);
      return next;
    });
  };

  const bookRow = (b: BookItem, index: number) => (
    <li
      key={b.slug}
      className="grid gap-1 border-b border-[#1c1c1c]/10 py-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6"
    >
      <div>
        <h3 className="font-serif text-xl tracking-tight text-[#1c1c1c]">
          {b.title}
          <span className="ml-2 font-sans text-[12px] italic text-[#1c1c1c]/40">
            {b.author}
          </span>
        </h3>
        {b.quote && (
          <p className="mt-2 border-l border-[#1c1c1c]/15 pl-3 font-serif text-[14px] italic leading-relaxed text-[#1c1c1c]/60">
            {b.quote}
          </p>
        )}
        {b.review && (
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#1c1c1c]/60">
            {b.review}
          </p>
        )}
      </div>
      <div className="flex items-start justify-between gap-6 sm:flex-col sm:items-end">
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#1c1c1c]/35">
          {STATUS_LABEL[b.status]} · {b.year}
        </span>
        <RatingDots bookId={b.slug} initial={b.rating ?? 0} />
      </div>
    </li>
  );

  return (
    <div>
      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1c1c1c]/10 pb-5">
        {STATUS_TABS.map((t) => {
          const selected = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-pressed={selected}
              className={`rounded-none border-b-2 px-4 pb-2 pt-1 font-serif text-lg transition-colors duration-300 ${
                selected
                  ? 'border-[#1c1c1c] text-[#1c1c1c]'
                  : 'border-transparent text-[#1c1c1c]/40 hover:text-[#1c1c1c]'
              }`}
            >
              {t.label}
              <span className="ml-1.5 font-sans text-[11px] tabular-nums align-middle text-[#1c1c1c]/30">
                {counts[t.key]}
              </span>
            </button>
          );
        })}
        <button
          onClick={() => setByYear((v) => !v)}
          aria-pressed={byYear}
          className="ml-auto hidden px-4 pb-2 pt-1 text-[12px] uppercase tracking-[0.18em] text-[#1c1c1c]/40 transition-colors duration-300 hover:text-[#1c1c1c] sm:block"
        >
          {byYear ? '平铺视图' : '年度归档'}
        </button>
      </div>

      {/* 平铺视图 */}
      {!byYear && (
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            {visible.map((b) => bookRow(b, 0))}
            {visible.length === 0 && (
              <li className="py-16 text-center font-serif text-lg italic text-[#1c1c1c]/40">
                这个书架还空着。
              </li>
            )}
          </motion.ul>
        </AnimatePresence>
      )}

      {/* 年度归档（折叠） */}
      {byYear && (
        <div className="mt-2">
          {years.map(([year, list]) => {
            const open = openYears.has(year);
            return (
              <div key={year} className="border-b border-[#1c1c1c]/10">
                <button
                  onClick={() => toggleYear(year)}
                  aria-expanded={open}
                  className="group flex w-full items-center gap-4 py-5 text-left"
                >
                  <span
                    className={`font-serif text-3xl tracking-tight text-[#1c1c1c] transition-all duration-300 ${
                      open ? 'italic' : 'group-hover:italic'
                    }`}
                  >
                    {year}
                  </span>
                  <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#1c1c1c]/35">
                    {list.length} 本
                  </span>
                  <span
                    className={`ml-auto text-[#1c1c1c]/30 transition-transform duration-300 ${
                      open ? 'rotate-45' : ''
                    }`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                      className="overflow-hidden"
                    >
                      <ul className="pb-6">{list.map((b) => bookRow(b, 0))}</ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
