import { useEffect, useState } from 'react';

interface Heading {
  depth: number;
  slug: string;
  text: string;
}

interface Props {
  headings: Heading[];
  /** 文章容器选择器，用于读取滚动位置 */
  articleSelector: string;
}

/**
 * 目录（Fluent 技术文章右侧固定）：滚动监听高亮当前小节，点击平滑滚动。
 */
export default function TocScroll({ headings, articleSelector }: Props) {
  const [active, setActive] = useState<string>('');

  useEffect(() => {
    const article = document.querySelector(articleSelector);
    if (!article || headings.length === 0) return;

    const els = headings
      .map((h) => h.slug)
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { rootMargin: '-15% 0px -70% 0px' },
    );
    els.forEach((el) => io.observe(el));

    return () => io.disconnect();
  }, [headings, articleSelector]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label="文章目录" className="text-sm">
      <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-gray-400">
        本文目录
      </p>
      <ul className="space-y-0.5 border-l border-gray-200">
        {headings.map((h) => {
          const current = active === h.slug;
          return (
            <li key={h.slug}>
              <a
                href={`#${h.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById(h.slug)
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  history.replaceState(null, '', `#${h.slug}`);
                }}
                className={`block border-l-2 py-1.5 transition-all duration-200 ${
                  h.depth === 3 ? 'pl-8 text-[12.5px]' : 'pl-4'
                } ${
                  current
                    ? '-ml-px border-[#0078d4] font-medium text-[#0078d4]'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
