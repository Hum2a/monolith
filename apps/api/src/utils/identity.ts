/** Get session ID from cookie gsid or X-Session-ID header (for cross-origin) */
export function getSessionId(
  cookieHeader: string | null,
  sessionHeader: string | null
): string | null {
  if (sessionHeader?.trim()) return sessionHeader.trim();
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/gsid=([^;]+)/);
  return match ? match[1].trim() : null;
}

/** Hash IP for rate limiting. Never store raw IP. Uses Web Crypto API (Workers-compatible). */
export async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(ip + salt);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Get client IP from Cloudflare request */
export function getClientIp(request: Request): string {
  return (
    (request as Request & { cf?: { clientAddress?: string } }).cf?.clientAddress ??
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
