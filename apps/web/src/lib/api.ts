const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787/api";

export interface Block {
  idx: number;
  content: string;
  color: string | null;
  createdAt: string;
}

export interface Stats {
  latestIdx: number;
  totalBlocks: number;
  cooldownHours: number;
}

export interface ApiError {
  ok: false;
  code: string;
  message?: string;
}

async function fetchApi<T>(
  path: string,
  options?: RequestInit & { sessionId?: string | null }
): Promise<T | ApiError> {
  const { sessionId, ...restOptions } = options ?? {};
  const headers = new Headers(restOptions.headers);
  headers.set("Content-Type", "application/json");
  if (sessionId) headers.set("X-Session-ID", sessionId);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...restOptions,
      credentials: "include",
      headers,
    });
  } catch (err) {
    const message =
      err instanceof TypeError && err.message === "Failed to fetch"
        ? `Cannot reach API at ${API_BASE}. Is the API server running? (Run: npx pnpm dev:api)`
        : err instanceof Error
          ? err.message
          : "Network error";
    return { ok: false, code: "INTERNAL", message } as ApiError;
  }

  let data: T | ApiError;
  try {
    data = (await res.json()) as T | ApiError;
  } catch {
    return {
      ok: false,
      code: "INTERNAL",
      message: `Invalid response from API (status ${res.status})`,
    } as ApiError;
  }
  if (!res.ok && "ok" in data && data.ok === false) {
    return data as ApiError;
  }
  if (!res.ok) {
    return { ok: false, code: "INTERNAL", message: res.statusText } as ApiError;
  }
  return data as T;
}

export type ApiOptions = { sessionId?: string | null };

export async function getStats(
  opts?: ApiOptions
): Promise<{ ok: true } & Stats | ApiError> {
  return fetchApi<{ ok: true } & Stats>("/stats", opts);
}

export async function getLatestBlocks(
  limit = 100,
  opts?: ApiOptions
): Promise<{ ok: true; blocks: Block[] } | ApiError> {
  return fetchApi<{ ok: true; blocks: Block[] }>(
    `/blocks/latest?limit=${limit}`,
    opts
  );
}

export async function getBlocksBefore(
  cursorIdx: number,
  limit = 100,
  opts?: ApiOptions
): Promise<{ ok: true; blocks: Block[] } | ApiError> {
  return fetchApi<{ ok: true; blocks: Block[] }>(
    `/blocks/before?cursorIdx=${cursorIdx}&limit=${limit}`,
    opts
  );
}

export async function getBlocksAfter(
  cursorIdx: number,
  limit = 100,
  opts?: ApiOptions
): Promise<{ ok: true; blocks: Block[] } | ApiError> {
  return fetchApi<{ ok: true; blocks: Block[] }>(
    `/blocks/after?cursorIdx=${cursorIdx}&limit=${limit}`,
    opts
  );
}

export async function getBlockByIdx(
  idx: number,
  opts?: ApiOptions
): Promise<{ ok: true; block: Block } | ApiError> {
  return fetchApi<{ ok: true; block: Block }>(
    `/blocks/by-idx?idx=${idx}`,
    opts
  );
}

export async function createBlock(
  body: { content: string; color?: string },
  opts?: ApiOptions
): Promise<
  | { ok: true; block: Block }
  | { ok: false; code: string; message?: string }
> {
  return fetchApi<{ ok: true; block: Block } | ApiError>("/blocks", {
    method: "POST",
    body: JSON.stringify(body),
    ...opts,
  }) as Promise<
    | { ok: true; block: Block }
    | { ok: false; code: string; message?: string }
  >;
}

export async function reportBlock(
  body: { blockIdx: number; reason?: string },
  opts?: ApiOptions
): Promise<{ ok: true } | ApiError> {
  return fetchApi<{ ok: true }>("/reports", {
    method: "POST",
    body: JSON.stringify(body),
    ...opts,
  });
}
