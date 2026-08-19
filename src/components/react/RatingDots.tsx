import { useEffect, useState } from 'react';

interface Props {
  bookId: string;
  /** 初始评分（0-5），0 表示未评分 */
  initial: number;
}

const STORAGE_KEY = 'fourfold:ratings';

/**
 * 单色评分：五颗空心圆点。hover 时内圈填充 #1C1C1C，点击固化，持久化到 localStorage。
 */
export default function RatingDots({ bookId, initial }: Props) {
  const [rating, setRating] = useState(initial);
  const [hover, setHover] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const map = JSON.parse(raw) as Record<string, number>;
        if (typeof map[bookId] === 'number') setRating(map[bookId]);
      }
    } catch {
      /* ignore */
    }
  }, [bookId]);

  const set = (n: number) => {
    setRating(n);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
      map[bookId] = n;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch {
      /* ignore */
    }
  };

  const shown = hover || rating;

  return (
    <div
      className="flex items-center gap-1.5"
      role="radiogroup"
      aria-label={`《评分》`}
      aria-valuemin={1}
      aria-valuemax={5}
      aria-valuenow={rating}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => set(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          aria-label={`${n} 分`}
          className="group/dot p-0.5"
        >
          <span
            className={`block h-[9px] w-[9px] rounded-full border border-[#1c1c1c]/40 transition-colors duration-150 ${
              n <= shown ? 'bg-[#1c1c1c]' : 'bg-transparent group-hover/dot:bg-[#1c1c1c]/20'
            }`}
          />
        </button>
      ))}
      <span className="ml-1 text-[11px] tabular-nums text-[#1c1c1c]/40">
        {rating > 0 ? `${rating} / 5` : '未评分'}
      </span>
    </div>
  );
}
