/**
 * 数据存储 API 客户端（配合 Cloudflare Worker）。
 *
 * 接口契约见项目根目录 API.md —— 由你（用户）实现的 Worker 提供。
 * 前端行为：
 *  - 未配置 PUBLIC_API_BASE → 本地存储模式（现状，数据只存在本机浏览器）
 *  - 已配置但请求失败    → 自动降级为本地存储，并标记 syncPending
 *
 * 配置：在 .env 中设置 PUBLIC_API_BASE=https://your-worker.workers.dev
 */

/* ------------------------------------------------------------------ */
/* 类型（与 API.md 契约一致）                                          */
/* ------------------------------------------------------------------ */
export interface ApiEntry {
  id: string;
  name: string;
  /** Markdown 原文 */
  content: string;
  /** ISO 时间 */
  createdAt: string;
  /** 头像圆点颜色（可选，服务端可忽略由客户端计算） */
  tone?: string;
}

export interface ApiListResult {
  items: ApiEntry[];
  nextCursor: string | null;
}

export interface ApiError {
  code: string;
  message: string;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

/* ------------------------------------------------------------------ */
/* 基础配置                                                            */
/* ------------------------------------------------------------------ */
export const API_BASE: string =
  (import.meta.env.PUBLIC_API_BASE as string | undefined)?.replace(/\/+$/, '') ?? '';

/** Worker 是否已配置（配置后留言板/评论走在线存储） */
export const isApiConfigured = API_BASE.length > 0;

/** Cloudflare Turnstile site key（配置后留言/评论提交需先通过人机验证） */
export const TURNSTILE_SITE_KEY: string =
  (import.meta.env.PUBLIC_TURNSTILE_SITE_KEY as string | undefined) ?? '';

export const isTurnstileConfigured = TURNSTILE_SITE_KEY.length > 0;

async function request<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...init,
    });
    const body = (await res.json().catch(() => null)) as ApiResult<T> | null;
    if (res.ok && body?.ok) return body;
    return { ok: false, error: { code: body?.ok === false ? body.error.code : 'HTTP_ERROR', message: body?.ok === false ? body.error.message : `HTTP ${res.status}` } };
  } catch {
    return { ok: false, error: { code: 'NETWORK', message: '无法连接到数据服务' } };
  }
}

/* ------------------------------------------------------------------ */
/* 留言板                                                              */
/* ------------------------------------------------------------------ */
export interface GuestbookInput {
  name: string;
  /** Markdown 原文 */
  content: string;
  tone?: string;
  /** Cloudflare Turnstile 一次性令牌（Worker 端用 secret 校验） */
  turnstileToken?: string;
}

/** GET /api/guestbook */
export async function fetchGuestbook(limit = 50): Promise<ApiResult<ApiListResult>> {
  return request<ApiListResult>(`/api/guestbook?limit=${limit}`);
}

/** POST /api/guestbook */
export async function postGuestbook(input: GuestbookInput): Promise<ApiResult<{ item: ApiEntry }>> {
  return request<{ item: ApiEntry }>('/api/guestbook', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/* ------------------------------------------------------------------ */
/* 文章评论                                                            */
/* ------------------------------------------------------------------ */
export interface CommentInput {
  name: string;
  content: string;
  tone?: string;
  /** Cloudflare Turnstile 一次性令牌 */
  turnstileToken?: string;
}

/** GET /api/posts/:slug/comments */
export async function fetchComments(slug: string): Promise<ApiResult<ApiListResult>> {
  return request<ApiListResult>(`/api/posts/${encodeURIComponent(slug)}/comments`);
}

/** POST /api/posts/:slug/comments */
export async function postComment(slug: string, input: CommentInput): Promise<ApiResult<{ item: ApiEntry }>> {
  return request<{ item: ApiEntry }>(`/api/posts/${encodeURIComponent(slug)}/comments`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/* ------------------------------------------------------------------ */
/* 本地存储降级（未配置 Worker 或请求失败时使用）                      */
/* ------------------------------------------------------------------ */
export const LOCAL_PREFIX = 'local-';

export function loadLocal<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

export function saveLocal<T>(key: string, items: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

/** 本地条目 id 前缀标记，用于合并去重 */
export function isLocalEntry(id: string): boolean {
  return id.startsWith(LOCAL_PREFIX);
}
