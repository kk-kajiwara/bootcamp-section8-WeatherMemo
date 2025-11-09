// apps/frontend/src/lib/apiFetch.ts
import { auth } from "./firebase";

type ApiOptions = RequestInit & {
  /**
   * 絶対URLをそのまま使いたい場合に true
   * 例: absolute: true として apiFetch("https://example.com/health")
   */
  absolute?: boolean;
  /** タイムアウト(ms)。未指定なら無限待ち */
  timeoutMs?: number;
};

/**
 * 共通の API 呼び出し:
 * - ログイン済みなら Authorization: Bearer <idToken> を自動付与
 * - NEXT_PUBLIC_API_BASE (なければ http://localhost:8000) を自動で前置
 * - 401などの扱いは呼び出し側に委譲（互換そのまま）
 */
export async function apiFetch(
  path: string,
  init: ApiOptions = {},
): Promise<Response> {
  const { absolute = false, timeoutMs, ...rest } = init;

  // 認証ヘッダの自動付与（クライアントのみ）
  const headers = new Headers(rest.headers || {});
  if (typeof window !== "undefined") {
    const user = auth.currentUser;
    const idToken = user ? await user.getIdToken() : null;
    if (idToken) headers.set("Authorization", `Bearer ${idToken}`);
  }

  // JSONを返すAPIが多いので Accept を付与（既に指定があれば尊重）
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  // ベースURL処理
  const base = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";
  const url = absolute ? path : base + path;

  // タイムアウト対応（任意）
  const controller = timeoutMs ? new AbortController() : undefined;
  const id = timeoutMs
    ? setTimeout(() => controller!.abort("Request timed out"), timeoutMs)
    : undefined;

  try {
    const res = await fetch(url, {
      ...rest,
      headers,
      signal: controller?.signal,
    });
    return res;
  } finally {
    if (id) clearTimeout(id);
  }
}

/**
 * よくある「GETしてJSONだけ欲しい」を短く書けるヘルパー
 * 例:
 *   const data = await apiGetJson<WeatherRes>("/weather/today")
 */
export async function apiGetJson<T>(
  path: string,
  init?: ApiOptions,
): Promise<T> {
  const res = await apiFetch(path, { method: "GET", ...init });
  if (!res.ok) {
    // 失敗時は本文を読んでメッセージを出す（デバッグしやすい）
    let detail = "";
    try {
      const body = await res.json();
      detail = typeof body === "object" ? JSON.stringify(body) : String(body);
    } catch {
      detail = await res.text().catch(() => "");
    }
    throw new Error(`HTTP ${res.status} ${res.statusText} ${detail}`);
  }
  return (await res.json()) as T;
}

/**
 * よくある「POST JSONしてJSONを受け取る」を短く書けるヘルパー
 * 例:
 *   const created = await apiPostJson<Memo>("/memos", { body: { text } })
 */
export async function apiPostJson<T>(
  path: string,
  body: unknown,
  init?: ApiOptions,
): Promise<T> {
  const headers = new Headers(init?.headers || {});
  if (!headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  const res = await apiFetch(path, {
    method: "POST",
    body: JSON.stringify(body),
    headers,
    ...init,
  });
  if (!res.ok) {
    let detail = "";
    try {
      const b = await res.json();
      detail = typeof b === "object" ? JSON.stringify(b) : String(b);
    } catch {
      detail = await res.text().catch(() => "");
    }
    throw new Error(`HTTP ${res.status} ${res.statusText} ${detail}`);
  }
  return (await res.json()) as T;
}
