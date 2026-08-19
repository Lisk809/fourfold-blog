import { useRef, useState } from 'react';
import StickerPicker from './StickerPicker';
import TurnstileWidget, { type TurnstileHandle } from './TurnstileWidget';
import { TURNSTILE_SITE_KEY, isTurnstileConfigured } from '../../lib/api';
import type { Sticker } from '../../data/stickers';

interface Props {
  name: string;
  onNameChange: (v: string) => void;
  content: string;
  onContentChange: (v: string) => void;
  /** 提交回调：携带 Turnstile token（未配置人机验证时为 null） */
  onSubmit: (turnstileToken: string | null) => void;
  /** 提交按钮文案 */
  submitLabel: string;
  /** 校验错误信息 */
  error?: string;
  placeholder?: string;
  /** 需要昵称输入框（评论若用固定身份可关） */
  showName?: boolean;
}

/**
 * Markdown 输入框（留言板 / 评论共用）：
 * Notion 底线式输入 + 内置表情面板 + Cloudflare Turnstile 人机验证。
 * 表情插入规则：emoji 直接插入字符；图片表情插入 Markdown 图片语法。
 */
export default function MarkdownComposer({
  name,
  onNameChange,
  content,
  onContentChange,
  onSubmit,
  submitLabel,
  error,
  placeholder = '想说点什么？支持 **Markdown** 和表情。',
  showName = true,
}: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const tsRef = useRef<TurnstileHandle>(null);
  const [tsToken, setTsToken] = useState<string | null>(null);
  const [tsError, setTsError] = useState('');

  const insertSticker = (s: Sticker) => {
    const ta = taRef.current;
    const start = ta?.selectionStart ?? content.length;
    const end = ta?.selectionEnd ?? content.length;
    const token = s.emoji ?? `![${s.name}](${s.src})`;
    const next = content.slice(0, start) + token + content.slice(end);
    onContentChange(next);
    requestAnimationFrame(() => {
      ta?.focus();
      const pos = start + token.length;
      ta?.setSelectionRange(pos, pos);
    });
  };

  const handleSubmit = () => {
    // 配置了 Turnstile 但尚未完成验证：阻止提交
    if (isTurnstileConfigured && !tsToken) {
      setTsError('请先完成人机验证。');
      return;
    }
    setTsError('');
    onSubmit(tsToken);
    // Turnstile token 一次性：提交后立即重置，等待下次验证
    tsRef.current?.reset();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
      className="rounded-xl border border-[var(--skin-line)] bg-[var(--skin-surface)] p-4 shadow-sm"
    >
      {showName && (
        <input
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="你的名字（或代号）"
          maxLength={20}
          className="w-full border-b border-[var(--skin-line)] bg-transparent pb-2 text-[14px] text-[var(--skin-text)] outline-none transition-colors duration-150 placeholder:text-[var(--skin-faint)] focus:border-[var(--skin-accent)]"
        />
      )}

      <textarea
        ref={taRef}
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="mt-3.5 w-full resize-none border-b border-[var(--skin-line)] bg-transparent pb-2 text-[14px] leading-relaxed text-[var(--skin-text)] outline-none transition-colors duration-150 placeholder:text-[var(--skin-faint)] focus:border-[var(--skin-accent)]"
      />

      <div className="mt-3 flex items-center gap-2">
        <StickerPicker onPick={insertSticker} />
        <button
          type="submit"
          className="rounded-md bg-[var(--skin-accent)] px-5 py-1.5 text-[13px] font-medium text-white transition-all duration-150 hover:opacity-90 active:scale-[0.97]"
        >
          {submitLabel}
        </button>
        {(error || tsError) && (
          <p className="text-xs text-[#eb5757]" role="alert">
            {error || tsError}
          </p>
        )}
        <p className="ml-auto hidden text-[11px] text-[var(--skin-faint)] sm:block">
          支持 **Markdown** 与表情
        </p>
      </div>

      {/* Cloudflare Turnstile 人机验证（配置 site key 后启用） */}
      {isTurnstileConfigured && (
        <div className="mt-3 border-t border-[var(--skin-line)] pt-3">
          <TurnstileWidget
            ref={tsRef}
            siteKey={TURNSTILE_SITE_KEY}
            onVerify={setTsToken}
          />
        </div>
      )}
    </form>
  );
}
