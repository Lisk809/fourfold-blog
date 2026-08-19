import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface Props {
  siteKey: string;
  /** 验证成功/失效时回调（null = 无有效 token） */
  onVerify: (token: string | null) => void;
}

export interface TurnstileHandle {
  /** 提交后调用：重置 widget（Turnstile token 一次性） */
  reset: () => void;
}

/**
 * Cloudflare Turnstile 人机验证：
 * 加载官方脚本 → 显式渲染 widget → 通过挑战后回调一次性 token。
 * 提交后必须 reset（token 只能用一次）。
 */
const TurnstileWidget = forwardRef<TurnstileHandle, Props>(function TurnstileWidget(
  { siteKey, onVerify },
  ref,
) {
  const divRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // 加载官方脚本（仅一次）
  useEffect(() => {
    if (window.turnstile) {
      setLoaded(true);
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => setLoaded(true);
    document.head.appendChild(s);
    return () => {
      document.head.removeChild(s);
    };
  }, []);

  // 渲染 widget
  useEffect(() => {
    if (!loaded || !window.turnstile || !divRef.current || widgetId.current !== null) return;
    widgetId.current = window.turnstile.render(divRef.current, {
      sitekey: siteKey,
      theme: 'light',
      callback: (token: string) => onVerify(token),
      'expired-callback': () => onVerify(null),
      'error-callback': () => onVerify(null),
    });
  }, [loaded, siteKey, onVerify]);

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetId.current !== null && window.turnstile) {
        window.turnstile.reset(widgetId.current);
      }
      onVerify(null);
    },
  }));

  return <div ref={divRef} className="turnstile-widget min-h-[65px]" />;
});

export default TurnstileWidget;
