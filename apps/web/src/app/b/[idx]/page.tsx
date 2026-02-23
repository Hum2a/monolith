"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getBlockByIdx } from "@/lib/api";
import { useSessionId } from "@/lib/session";
import { BlockCard } from "@/components/block-card";

export default function BlockPermalinkPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = useSessionId();
  const idx = parseInt(String(params.idx), 10);

  const { data, isLoading, error } = useQuery({
    queryKey: ["block", idx],
    queryFn: () => getBlockByIdx(idx, { sessionId }),
    enabled: idx >= 1,
  });

  const block =
    data && "ok" in data && data.ok ? data.block : null;
  const apiError = data && "ok" in data && !data.ok ? data : null;

  const handleShare = () => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/b/${idx}`;
    void navigator.clipboard.writeText(url);
  };

  const handleReport = async () => {
    if (!sessionId) return;
    const { reportBlock } = await import("@/lib/api");
    await reportBlock({ blockIdx: idx }, { sessionId });
  };

  if (idx < 1) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-100">Invalid block</h1>
        <p className="mt-2 text-zinc-500">Block index must be at least 1.</p>
        <button
          onClick={() => router.push("/")}
          className="mt-4 text-violet-400 hover:text-violet-300"
        >
          Back to tower
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-zinc-500">Loading block #{idx}…</p>
      </div>
    );
  }

  if (apiError || !block) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-zinc-100">Block not found</h1>
        <p className="mt-2 text-zinc-500">
          Block #{idx} doesn&apos;t exist or was removed.
        </p>
        <button
          onClick={() => router.push("/")}
          className="mt-4 text-violet-400 hover:text-violet-300"
        >
          Back to tower
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="border-b border-zinc-800 bg-zinc-950/95 px-4 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="text-sm font-medium text-zinc-400 hover:text-zinc-300"
          >
            ← Back to tower
          </button>
          <a
            href={`/?scrollTo=${idx}`}
            className="text-sm font-medium text-violet-400 hover:text-violet-300"
          >
            View in tower
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">
        <BlockCard
          block={block}
          onShare={handleShare}
          onReport={handleReport}
        />
        <div className="mt-6 flex gap-3">
          <button
            onClick={handleShare}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
          >
            Copy permalink
          </button>
        </div>
      </main>
    </div>
  );
}
