import { useEffect, useState } from 'react';
import { CATEGORIES, type CategoryKey } from '../../lib/site';

interface Props {
  /** 栏目默认皮肤 */
  defaultSkin: CategoryKey;
}

interface SkinOption {
  key: CategoryKey | 'default';
  label: string;
  accent: string;
}

const SKINS: SkinOption[] = [
  { key: 'default', label: '随栏目', accent: '#9b9a97' },
  ...CATEGORIES.map((c) => ({ key: c.key as CategoryKey, label: c.style, accent: c.accent })),
];

/**
 * 阅读皮肤切换器：强制用其他风格阅读当前文章。
 * 写入 <html data-skin>，全局 CSS 变量驱动整页换肤：
 * 字体、字号、列宽、代码块质感、卡片圆角与阴影、页面底色全部变化。
 */
export default function StyleSwitcher({ defaultSkin }: Props) {
  const [skin, setSkin] = useState<CategoryKey | 'default'>(defaultSkin);

  useEffect(() => {
    const saved = localStorage.getItem('fourfold:skin') as CategoryKey | null;
    const current = document.documentElement.getAttribute('data-skin');
    if (saved && current !== saved) {
      document.documentElement.setAttribute('data-skin', saved);
    }
    setSkin(saved ?? 'default');
  }, [defaultSkin]);

  const apply = (key: CategoryKey | 'default') => {
    setSkin(key);
    if (key === 'default') {
      localStorage.removeItem('fourfold:skin');
      document.documentElement.setAttribute('data-skin', defaultSkin);
    } else {
      localStorage.setItem('fourfold:skin', key);
      document.documentElement.setAttribute('data-skin', key);
    }
  };

  return (
    <div
      className="flex flex-wrap items-center gap-0.5 rounded-lg border border-[var(--skin-line)] bg-[var(--skin-surface)]/70 p-1"
      role="group"
      aria-label="阅读皮肤切换"
    >
      <span className="px-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--skin-faint)]">
        皮肤
      </span>
      {SKINS.map((s) => {
        const selected = skin === s.key;
        return (
          <button
            key={s.key}
            onClick={() => apply(s.key)}
            aria-pressed={selected}
            title={s.key === 'default' ? '恢复为当前栏目的默认风格' : `用${s.label}风格阅读本文`}
            className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] transition-all duration-200 ${
              selected ? 'font-medium shadow-sm' : 'opacity-55 hover:opacity-100'
            }`}
            style={{
              background: selected ? 'var(--skin-accent-soft)' : 'transparent',
              color: selected ? s.accent : 'var(--skin-muted)',
            }}
          >
            <span
              className={`h-[6px] w-[6px] rounded-full transition-transform duration-200 ${
                selected ? 'scale-110' : ''
              }`}
              style={{ background: s.accent }}
              aria-hidden="true"
            />
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
