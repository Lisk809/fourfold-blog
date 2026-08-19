import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { MarkdownContent } from '../../lib/markdown';
import MarkdownComposer from './MarkdownComposer';
import {
  isApiConfigured,
  fetchGuestbook,
  postGuestbook,
  loadLocal,
  saveLocal,
  LOCAL_PREFIX,
  type ApiEntry,
} from '../../lib/api';
import type { GuestbookEntry } from '../../data/guestbook';

interface Props {
  seed: GuestbookEntry[];
}

const TONES = ['#2eaadc', '#eb5757', '#0f7b6c', '#dfab01', '#37352f', '#9b9a97', '#7a5af8'];
const LOCAL_KEY = 'fourfold:guestbook';

function toneForName(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return TONES[h % TONES.length];
}

function toApiEntry(g: GuestbookEntry): ApiEntry {
  return {
    id: g.id,
    name: g.name,
    content: g.content,
    createdAt: g.date,
    tone: g.tone ?? toneForName(g.name),
  };
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 合并远程与本地条目，按时间倒序 */
function mergeEntries(remote: ApiEntry[] | null, local: ApiEntry[], seed: ApiEntry[]): ApiEntry[] {
  const base = remote ?? seed;
  const byId = new Map<string, ApiEntry>();
  for (const e of [...local, ...base]) byId.set(e.id, e);
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export default function GuestbookApp({ seed }: Props) {
  const [remote, setRemote] = useState<ApiEntry[] | null>(null);
  const [local, setLocal] = useState<ApiEntry[]>([]);
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');

  const seedEntries = useMemo(() => seed.map(toApiEntry), [seed]);

  // 本地留言：hydration 后在客户端加载，避免 SSR/客户端初始状态不一致
  useEffect(() => {
    setLocal(loadLocal<ApiEntry>(LOCAL_KEY));
  }, []);

  // Worker 已配置：拉取远程留言
  useEffect(() => {
    if (!isApiConfigured) return;
    fetchGuestbook(100)
      .then((r) => {
        if (r.ok) setRemote(r.data.items);
      })
      .catch(() => setRemote([]));
  }, []);

  const entries = useMemo(
    () => mergeEntries(remote, local, seedEntries),
    [remote, local, seedEntries],
  );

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

    // 乐观更新：立即出现在列表顶部
    setPending(entry.id);
    setLocal((prev) => {
      const next = [entry, ...prev];
      saveLocal(LOCAL_KEY, next);
      return next;
    });
    setContent('');

    if (isApiConfigured) {
      // 在线模式：写入 Worker；成功后用服务端条目替换本地占位
      const r = await postGuestbook({
        name: trimmedName,
        content: trimmedContent,
        tone: entry.tone,
        turnstileToken: turnstileToken ?? undefined,
      });
      if (r.ok) {
        const created = r.data.item;
        setLocal((prev) => prev.filter((e) => e.id !== entry.id));
        saveLocal(LOCAL_KEY, loadLocal<ApiEntry>(LOCAL_KEY).filter((e) => e.id !== entry.id));
        setRemote((prev) => [created, ...(prev ?? [])]);
      }
      // 失败：保留在本地（降级模式），下次刷新时与远程合并展示
    }

    window.setTimeout(() => setPending(null), 400);
  };

  return (
    <div>
      <MarkdownComposer
        name={name}
        onNameChange={setName}
        content={content}
        onContentChange={setContent}
        onSubmit={submit}
        submitLabel="写下"
        error={error}
        placeholder="想说点什么？支持 **Markdown** 和表情。"
      />

      <p className="mt-3 text-[11px] text-[var(--skin-faint)]">
        {isApiConfigured
          ? `在线存储已连接${remote === null ? '（同步中…）' : ''} · 共 ${entries.length} 条留言`
          : '当前为本地存储（配置 PUBLIC_API_BASE 后接入 Cloudflare Worker）'}
      </p>

      {/* 留言列表 */}
      <ul className="mt-6">
        {entries.map((entry) => {
          const isPending = pending === entry.id;
          return (
            <motion.li
              key={entry.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`group flex gap-4 border-b border-[var(--skin-line)] bg-[var(--skin-surface)] px-4 py-5 transition-colors duration-150 hover:bg-[var(--skin-accent-soft)] ${
                isPending ? 'opacity-50' : ''
              }`}
            >
              {/* 头像：纯色圆点 */}
              <span
                className="mt-1 h-8 w-8 shrink-0 rounded-full"
                style={{ background: entry.tone ?? toneForName(entry.name) }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-[14px] font-medium text-[var(--skin-text)]">
                    {entry.name}
                  </span>
                  <time className="text-[11px] tabular-nums text-[var(--skin-faint)]">
                    {formatTime(entry.createdAt)}
                  </time>
                  {isPending && (
                    <span className="text-[11px] text-[var(--skin-faint)]">正在写入…</span>
                  )}
                </div>
                <div className="mt-1.5 text-[14px] leading-relaxed">
                  <MarkdownContent text={entry.content} />
                </div>
              </div>
            </motion.li>
          );
        })}
        {entries.length === 0 && (
          <li className="py-14 text-center text-[13px] text-[var(--skin-faint)]">
            还没有留言，来写下第一条吧。
          </li>
        )}
      </ul>
    </div>
  );
}
