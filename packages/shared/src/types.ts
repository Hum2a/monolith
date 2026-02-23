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

export type ApiErrorCode =
  | "COOLDOWN"
  | "VALIDATION"
  | "RATE_LIMIT"
  | "TURNSTILE"
  | "NOT_FOUND"
  | "INTERNAL";

export interface ApiSuccess<T> {
  ok: true;
  [key: string]: unknown;
  block?: T;
}

export interface ApiError {
  ok: false;
  code: ApiErrorCode;
  message?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
