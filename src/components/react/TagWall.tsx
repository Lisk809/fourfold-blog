import { useEffect, useRef, useState } from 'react';

interface TagModel {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** 主标签 / 辅标签，绘制时映射为当前皮肤色 */
  tone: 'primary' | 'secondary';
  size: number;
  isVertical: boolean;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface SkinColors {
  bg: string;
  primary: string;
  secondary: string;
  font: string;
}

interface TagWallProps {
  /** 标签字符串数组，如 ['游戏', '音乐', '电影'] */
  tags: string[];
  /** 最大字号（px），默认 24 */
  maxSize?: number;
  /** Canvas 逻辑尺寸（正方形），默认 400 */
  size?: number;
  /** 容器额外类名 */
  className?: string;
}

const MIN_TEXT_SIZE = 10;
const PADDING = 6;

/** 文本测量缓存：key = text|size */
const measureCache = new Map<string, { width: number; height: number }>();

/** 读取当前阅读皮肤（data-skin）对应的颜色与字体 */
function readSkin(): SkinColors {
  const cs = getComputedStyle(document.documentElement);
  return {
    bg: cs.getPropertyValue('--skin-bg').trim() || '#f7f6f3',
    primary: cs.getPropertyValue('--skin-accent').trim() || '#1c1c1c',
    secondary: cs.getPropertyValue('--skin-muted').trim() || '#6b6b64',
    font: cs.getPropertyValue('--font-sans').trim() || '-apple-system, "PingFang SC", sans-serif',
  };
}

/**
 * QQ 个性标签墙（Canvas 排版）：
 * 标签随机散落、部分竖排、圆角胶囊底、字号递减、辅标签填空。
 * 颜色与字体跟随博客的阅读皮肤变量，点击「换一批」重新洗牌。
 */
export default function TagWall({ tags, maxSize = 24, size = 400, className = '' }: TagWallProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [models, setModels] = useState<TagModel[]>([]);
  const [skin, setSkin] = useState<SkinColors | null>(null);
  const [seed, setSeed] = useState(0);

  // 皮肤变量：监听 <html data-skin> 变化（含本地存储恢复），只重绘不重排
  useEffect(() => {
    setSkin(readSkin());
    const mo = new MutationObserver(() => setSkin(readSkin()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin'] });
    return () => mo.disconnect();
  }, []);

  // ---------- 核心排版算法 ----------
  useEffect(() => {
    if (!tags || tags.length === 0) {
      setModels([]);
      return;
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const fontStack = skin?.font ?? '-apple-system, "PingFang SC", sans-serif';
    const measure = (text: string, fontSize: number) => {
      const key = `${text}|${fontSize}`;
      const hit = measureCache.get(key);
      if (hit) return hit;
      ctx.font = `600 ${fontSize}px ${fontStack}`;
      const m = { width: ctx.measureText(text).width, height: fontSize * 1.25 };
      measureCache.set(key, m);
      return m;
    };

    const usedRegions: Rect[] = [];
    const result: TagModel[] = [];
    const isOverlapping = (r: Rect) =>
      usedRegions.some(
        (u) => r.x < u.x + u.w && r.x + r.w > u.x && r.y < u.y + u.h && r.y + r.h > u.y,
      );

    const tryPlace = (text: string, fontSize: number, tone: TagModel['tone'], isVertical: boolean): boolean => {
      const { width, height } = measure(text, fontSize);
      let tagW = width + PADDING * 2;
      let tagH = height + PADDING * 2;
      if (isVertical) {
        const charSize = measure(text[0], fontSize);
        tagW = charSize.width + PADDING * 2;
        tagH = charSize.height * text.length + PADDING * 2;
      }
      for (let attempt = 0; attempt < 60; attempt++) {
        const rect: Rect = {
          x: Math.random() * Math.max(1, size - tagW),
          y: Math.random() * Math.max(1, size - tagH),
          w: tagW,
          h: tagH,
        };
        if (!isOverlapping(rect)) {
          usedRegions.push(rect);
          result.push({
            text,
            x: rect.x + PADDING,
            y: rect.y + PADDING,
            width: tagW - PADDING * 2,
            height: tagH - PADDING * 2,
            tone,
            size: fontSize,
            isVertical,
          });
          return true;
        }
      }
      if (fontSize > MIN_TEXT_SIZE) {
        return tryPlace(text, Math.max(MIN_TEXT_SIZE, fontSize - 4), tone, isVertical);
      }
      return false;
    };

    const shuffle = <T,>(arr: T[]): T[] => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    // 主标签：随机顺序、字号递减；竖排判定一次确定并随递归传递
    let currentSize = maxSize;
    for (const tag of shuffle(tags)) {
      const isVertical = Math.random() < 0.25 && tag.length > 1;
      const placed = tryPlace(tag, currentSize, 'primary', isVertical);
      if (!placed) {
        tryPlace(tag, Math.max(MIN_TEXT_SIZE, currentSize - 6), 'secondary', isVertical);
      }
      currentSize = Math.max(MIN_TEXT_SIZE, currentSize - 0.8 + Math.random() * 1.6);
    }

    // 辅标签：小字号填空，主/辅交替
    let fillSize = Math.max(MIN_TEXT_SIZE, maxSize * 0.6);
    let fillIndex = 0;
    const fillTags = shuffle(tags);
    for (let round = 0; round < 30 && fillSize >= MIN_TEXT_SIZE; round++) {
      const tag = fillTags[fillIndex % fillTags.length];
      const tone: TagModel['tone'] = Math.random() < 0.4 ? 'primary' : 'secondary';
      const isVertical = Math.random() < 0.25 && tag.length > 1;
      if (!tryPlace(tag, fillSize, tone, isVertical)) {
        fillSize = Math.max(MIN_TEXT_SIZE, fillSize - 1.5);
      }
      fillIndex++;
      if (round % 3 === 0) {
        fillSize = Math.max(MIN_TEXT_SIZE, fillSize + (Math.random() - 0.5) * 4);
      }
    }

    setModels(result);
  }, [tags, maxSize, size, seed, skin?.font]);

  // ---------- 绘制（高 DPI 适配；皮肤变化只重绘） ----------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !skin) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== size * dpr) canvas.width = size * dpr;
    if (canvas.height !== size * dpr) canvas.height = size * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 背景
    ctx.fillStyle = skin.bg;
    ctx.fillRect(0, 0, size, size);

    if (models.length === 0) {
      ctx.fillStyle = skin.secondary;
      ctx.font = `500 15px ${skin.font}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('暂无标签', size / 2, size / 2);
      return;
    }

    for (const m of models) {
      const color = m.tone === 'primary' ? skin.primary : skin.secondary;
      const radius = 14;
      const bx = m.x - 6;
      const by = m.y - 6;
      const bw = m.width + 12;
      const bh = m.height + 12;

      ctx.beginPath();
      ctx.moveTo(bx + radius, by);
      ctx.arcTo(bx + bw, by, bx + bw, by + bh, radius);
      ctx.arcTo(bx + bw, by + bh, bx, by + bh, radius);
      ctx.arcTo(bx, by + bh, bx, by, radius);
      ctx.arcTo(bx, by, bx + bw, by, radius);
      ctx.closePath();

      ctx.fillStyle = color + '18';
      ctx.fill();
      ctx.strokeStyle = color + '40';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${m.size}px ${skin.font}`;
      ctx.fillStyle = color;

      if (m.isVertical && m.text.length > 1) {
        const charSize = measureCache.get(`${m.text[0]}|${m.size}`) ?? { width: m.size, height: m.size * 1.25 };
        const totalH = charSize.height * m.text.length;
        const startY = m.y + (m.height - totalH) / 2 + charSize.height / 2;
        for (let i = 0; i < m.text.length; i++) {
          ctx.fillText(m.text[i], m.x + m.width / 2, startY + i * charSize.height);
        }
      } else {
        ctx.fillText(m.text, m.x + m.width / 2, m.y + m.height / 2);
      }
    }
  }, [models, skin, size]);

  return (
    <div className={`relative w-full max-w-md ${className}`}>
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[var(--skin-line)] bg-[var(--skin-bg)] shadow-inner">
        <canvas
          ref={canvasRef}
          width={size}
          height={size}
          className="block h-full w-full"
          style={{ display: 'block' }}
          aria-label="个性标签墙"
        />
        {/* 换一批按钮 */}
        <button
          onClick={() => setSeed((s) => s + 1)}
          className="group absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--skin-line)] bg-[var(--skin-surface)]/90 text-[var(--skin-muted)] shadow-sm transition-all duration-300 hover:text-[var(--skin-accent)] active:scale-90"
          aria-label="换一批标签"
          title="换一批"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:rotate-180"
            aria-hidden="true"
          >
            <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
            <path d="M13.5 1.5v3h-3" />
          </svg>
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-[var(--skin-faint)]">
        点击 ↻ 换一批 · 颜色跟随阅读皮肤
      </p>
    </div>
  );
}
