import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { MarkdownContent } from '../../lib/markdown';
import MarkdownComposer from './MarkdownComposer';
import {
  isApiConfigured,
  fetchComments,
  postComment,
  loadLocal,
  saveLocal,
  LOCAL_PREFIX,
  type ApiEntry,
} from '../../lib/api';

interface Props {
  /** 文章 id（如 tech-astro-islands） */
  slug: string;
}

const TONES = ['#2eaadc', '#eb5757', '#0f7b6c', '#dfab01', '#37352f', '#9b9a97', '#7a5af8'];
const LOCAL_KEY = (slug: string) => `fourfold:comments:${slug}`;

function toneForName(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return TONES[h % TONES.length];
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * 文章评论区：Markdown + 内置表情 + Cloudflare Worker 存储（本地降级）。
 * 宽度跟随阅读皮肤的列宽（--skin-column），颜色全部使用皮肤变量。
 */
export default function CommentsSection({ slug }: Props) {
  const [remote, setRemote] = useState<ApiEntry[] | null>(null);
  const [local, setLocal] = useState<ApiEntry[]>([]);
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');

  // 本地评论：hydration 后在客户端加载，避免 SSR/客户端初始状态不一致
  useEffect(() => {
    setLocal(loadLocal<ApiEntry>(LOCAL_KEY(slug)));
  }, [slug]);

  useEffect(() => {
    if (!isApiConfigured) return;
    fetchComments(slug)
      .then((r) => {
        if (r.ok) setRemote(r.data.items);
      })
      .catch(() => setRemote([]));
  }, [slug]);

  const entries = useMemo(() => {
    const byId = new Map<string, ApiEntry>();
    for (const e of [...local, ...(remote ?? [])]) byId.set(e.id, e);
    return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [local, remote]);

  const submit = async (turnstileToken: string | null) => {
    const trimmedName = name.trim();
    const trimmedContent = content.trim();
    if (!trimmedName) {
      setError('留个名字吧，哪怕是个代号。');
      return;
    }
    if (!trimmedContent) {
      setError('想说的话还没写呢。');
      return;
    }
    setError('');

    const entry: ApiEntry = {
      id: `${LOCAL_PREFIX}${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      content: trimmedContent,
      createdAt: new Date().toISOString(),
      tone: toneForName(trimmedName),
    };

    setPending(entry.id);
    setLocal((prev) => {
      const next = [entry, ...prev];
      saveLocal(LOCAL_KEY(slug), next);
      return next;
    });
    setContent('');

    if (isApiConfigured) {
      const r = await postComment(slug, {
        name: trimmedName,
        content: trimmedContent,
        tone: entry.tone,
        turnstileToken: turnstileToken ?? undefined,
      });
      if (r.ok) {
        const created = r.data.item;
        setLocal((prev) => prev.filter((e) => e.id !== entry.id));
        saveLocal(LOCAL_KEY(slug), loadLocal<ApiEntry>(LOCAL_KEY(slug)).filter((e) => e.id !== entry.id));
        setRemote((prev) => [created, ...(prev ?? [])]);
      }
    }

    window.setTimeout(() => setPending(null), 400);
  };

  return (
    <section className="mx-auto mt-16 w-full max-w-[var(--skin-column)]" aria-label="评论">
      <div className="flex items-baseline gap-3 border-b border-[var(--skin-line)] pb-3">
        <h2 className="font-semibold tracking-tight text-[var(--skin-text)]">评论</h2>
        <span className="text-[12px] tabular-nums text-[var(--skin-faint)]">
          {entries.length} 条
        </span>
        <span className="ml-auto text-[11px] text-[var(--skin-faint)]">
          {isApiConfigured ? '在线存储' : '本地存储'}
        </span>
      </div>

      <div className="mt-5">
        <MarkdownComposer
          name={name}
          onNameChange={setName}
          content={content}
          onContentChange={setContent}
          onSubmit={submit}
          submitLabel="评论"
          error={error}
          placeholder="写下你的评论，支持 **Markdown** 和表情。"
        />
      </div>

      <ul className="mt-6">
        {entries.map((entry) => {
          const isPending = pending === entry.id;
          return (
            <motion.li
              key={entry.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex gap-3.5 border-b border-[var(--skin-line)] py-4 transition-colors duration-150 ${
                isPending ? 'opacity-50' : ''
              }`}
            >
              <span
                className="mt-1 h-7 w-7 shrink-0 rounded-full"
                style={{ background: entry.tone ?? toneForName(entry.name) }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-[13.5px] font-medium text-[var(--skin-text)]">
                    {entry.name}
                  </span>
                  <time className="text-[11px] tabular-nums text-[var(--skin-faint)]">
                    {formatTime(entry.createdAt)}
                  </time>
                  {isPending && (
                    <span className="text-[11px] text-[var(--skin-faint)]">正在写入…</span>
                  )}
                </div>
                <div className="mt-1 text-[13.5px] leading-relaxed">
                  <MarkdownContent text={entry.content} />
                </div>
              </div>
            </motion.li>
          );
        })}
        {entries.length === 0 && (
          <li className="py-10 text-center text-[13px] text-[var(--skin-faint)]">
            还没有评论，来抢个沙发。
          </li>
        )}
      </ul>
    </section>
  );
}
