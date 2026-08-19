import { useEffect } from 'react';

interface Props {
  /** 目标容器选择器 */
  root: string;
}

/**
 * 滚动渐显：观察 root 容器的直接子元素，进入视口后添加 .is-revealed。
 * 隐藏样式由全局 CSS 中的 .js-reveal > * 提供（配合内联脚本在首帧前挂载），
 * 这里只负责 IntersectionObserver 的判定，尊重 prefers-reduced-motion。
 */
export default function ScrollReveal({ root }: Props) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const container = document.querySelector(root);
    if (!container) return;

    const items = Array.from(container.children) as HTMLElement[];
    if (!items.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -8% 0px' },
    );

    items.forEach((el) => {
      if (!el.classList.contains('is-revealed')) io.observe(el);
    });

    return () => io.disconnect();
  }, [root]);

  return null;
}
