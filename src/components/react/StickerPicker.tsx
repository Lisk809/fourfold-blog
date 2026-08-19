import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { STICKERS, type Sticker } from '../../data/stickers';

interface Props {
  /** 点击表情后回调（由调用方插入输入框） */
  onPick: (sticker: Sticker) => void;
}

/**
 * 内置表情包面板：点击按钮弹出网格，点击表情插入输入框。
 * 占位阶段为 Unicode emoji；用户提供图片后自动切换为图片（src 模式）。
 */
export default function StickerPicker({ onPick }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  return (
    <div ref={rootRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="插入表情"
        title="表情"
        className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-150 ${
          open
            ? 'bg-[var(--skin-accent-soft)] text-[var(--skin-accent)]'
            : 'text-[var(--skin-faint)] hover:bg-[var(--skin-accent-soft)] hover:text-[var(--skin-accent)]'
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
          <path d="M9 9.5h.01M15 9.5h.01" />
        </svg>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="表情面板"
            className="absolute bottom-full left-0 z-30 mb-2 grid w-[272px] grid-cols-8 gap-0.5 rounded-xl border border-[var(--skin-line)] bg-[var(--skin-surface)] p-2 shadow-[0_8px_24px_rgba(0,0,0,0.14)]"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {STICKERS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="option"
                aria-label={s.name}
                title={s.name}
                onClick={() => {
                  onPick(s);
                  setOpen(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-md text-[19px] leading-none transition-colors duration-150 hover:bg-[var(--skin-accent-soft)] active:bg-[color-mix(in_oklab,var(--skin-accent)_14%,transparent)]"
              >
                {s.emoji ?? (
                  <img src={s.src} alt={s.name} className="h-6 w-6 object-contain" loading="lazy" />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
