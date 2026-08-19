import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Inspiration, InspirationType } from '../../data/inspirations';

interface Props {
  items: Inspiration[];
}

const TYPE_LABEL: Record<InspirationType, string> = {
  quote: '摘录',
  photo: '胶片',
  sketch: '草图',
  note: '手记',
};

/** 抽象的胶片/草图占位图案（无图片资源，用克制 SVG 代替） */
function Art({ type, tone }: { type: InspirationType; tone: string }) {
  const ink = '#6e6e73';
  return (
    <div
      className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-t-2xl"
      style={{ background: tone }}
      aria-hidden="true"
    >
      {type === 'photo' && (
        <svg viewBox="0 0 120 90" className="h-full w-full opacity-70">
          <circle cx="30" cy="28" r="9" fill="none" stroke={ink} strokeWidth="1.2" />
          <path d="M12 70 40 44l16 13 14-11 38 24" fill="none" stroke={ink} strokeWidth="1.2" />
          <path d="M12 20h96M12 70h96" stroke={ink} strokeWidth="0.6" opacity="0.4" />
        </svg>
      )}
      {type === 'sketch' && (
        <svg viewBox="0 0 120 90" className="h-full w-full opacity-70">
          <rect x="20" y="18" width="80" height="54" rx="10" fill="none" stroke={ink} strokeWidth="1.2" />
          <circle cx="46" cy="42" r="12" fill="none" stroke={ink} strokeWidth="1" />
          <path d="M60 54c8-6 20-6 28 0" fill="none" stroke={ink} strokeWidth="1" />
          <path d="M70 34l10-6M78 42l12-2" stroke={ink} strokeWidth="0.8" opacity="0.5" />
        </svg>
      )}
    </div>
  );
}

export default function InspirationMasonry({ items }: Props) {
  const [order, setOrder] = useState<Inspiration[]>(items);
  const [shuffleId, setShuffleId] = useState(0);

  const shuffle = useCallback(() => {
    setOrder((prev) => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
    setShuffleId((n) => n + 1);
  }, []);

  return (
    <div>
      <div className="columns-1 gap-5 sm:columns-2 xl:columns-3 [&>*]:mb-5">
        <AnimatePresence initial={false}>
          {order.map((item) => (
            <motion.figure
              key={`${shuffleId}-${item.id}`}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
              className="group break-inside-avoid overflow-hidden rounded-2xl bg-white shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] active:scale-[0.98]"
            >
              {(item.type === 'photo' || item.type === 'sketch') && (
                <div className="overflow-hidden">
                  <div className="transition-transform duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:scale-105">
                    <Art type={item.type} tone={item.tone} />
                  </div>
                </div>
              )}
              <figcaption className="px-5 pb-5 pt-4">
                <span className="text-[10px] uppercase tracking-[0.22em] text-gray-400">
                  {TYPE_LABEL[item.type]}
                </span>
                {item.text && (
                  <p className="mt-2 text-[14px] leading-relaxed text-[#1d1d1f]">{item.text}</p>
                )}
                {item.caption && (
                  <p className="mt-1.5 text-[12px] text-gray-400">{item.caption}</p>
                )}
              </figcaption>
            </motion.figure>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={shuffle}
          className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-2.5 text-[14px] font-medium text-white transition-all duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:bg-[#0077ed] active:scale-[0.96]"
        >
          <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M1.5 4.5h8a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3h-8M4 1.5 1.5 4 4 6.5M14.5 11.5h-8a3 3 0 0 1-3-3v0a3 3 0 0 1 3-3h8M12 9l2.5 2.5L12 14" />
          </svg>
          抓取新灵感
        </button>
        <p className="mt-3 text-[11px] text-gray-300">卡片会重新洗牌，像翻开一本新的灵感簿</p>
      </div>
    </div>
  );
}
