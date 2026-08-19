import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface Props {
  momentId: string;
  /** 初始赞数 */
  initialLikes: number;
  /** 详情页链接（评论入口） */
  detailHref: string;
}

const LIKE_KEY = 'fourfold:likes';

/**
 * 朋友圈动态操作栏：点赞（心形弹跳 + localStorage 持久化）、评论（跳详情）、分享（复制链接）。
 * Notion 风格：仅背景微变，无位移无缩放。
 */
export default function MomentActions({ momentId, initialLikes, detailHref }: Props) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialLikes);
  const [burst, setBurst] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LIKE_KEY);
      if (raw) {
        const set = new Set<string>(JSON.parse(raw) as string[]);
        if (set.has(momentId)) {
          setLiked(true);
          setCount(initialLikes + 1);
        }
      }
    } catch {
      /* ignore */
    }
  }, [momentId, initialLikes]);

  const toggleLike = () => {
    const next = !liked;
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    if (next) setBurst((n) => n + 1);
    try {
      const raw = localStorage.getItem(LIKE_KEY);
      const set = raw ? new Set<string>(JSON.parse(raw) as string[]) : new Set<string>();
      if (next) set.add(momentId);
      else set.delete(momentId);
      localStorage.setItem(LIKE_KEY, JSON.stringify([...set]));
    } catch {
      /* ignore */
    }
  };

  const share = async () => {
    const url = window.location.origin + detailHref;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* ignore */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const btnBase =
    'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12.5px] text-[#6b6b64] transition-colors duration-150 hover:bg-[#efedea] active:bg-[#e3e1db]';

  return (
    <div className="flex items-center gap-1">
      {/* 赞 */}
      <button
        onClick={toggleLike}
        aria-pressed={liked}
        className={`${btnBase} ${liked ? 'text-[#eb5757]' : ''}`}
        aria-label={liked ? '取消点赞' : '点赞'}
      >
        <motion.svg
          key={burst}
          viewBox="0 0 24 24"
          className="h-[15px] w-[15px]"
          fill={liked ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          initial={burst > 0 ? { scale: 1.7, rotate: -12 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          aria-hidden="true"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </motion.svg>
        <span className="tabular-nums">{count}</span>
        赞
      </button>

      {/* 评论 → 详情页 */}
      <a href={detailHref} className={btnBase} aria-label="查看全文与评论">
        <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        评论
      </a>

      {/* 分享 → 复制链接 */}
      <button onClick={share} className={btnBase} aria-label="分享（复制链接）">
        {copied ? (
          <span className="flex items-center gap-1 text-[#0f7b6c]">
            <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            已复制
          </span>
        ) : (
          <>
            <svg viewBox="0 0 24 24" className="h-[15px] w-[15px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
            </svg>
            分享
          </>
        )}
      </button>
    </div>
  );
}
