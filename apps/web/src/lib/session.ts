"use client";

import { useEffect, useState } from "react";

export function useSessionId(): string | null {
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function ensureSession() {
      const res = await fetch("/api/session", { credentials: "include" });
      const data = await res.json();
      if (cancelled) return;
      if (data.ok && data.sessionId) {
        setSessionId(data.sessionId);
      }
    }

    ensureSession();
    return () => {
      cancelled = true;
    };
  }, []);

  return sessionId;
}
