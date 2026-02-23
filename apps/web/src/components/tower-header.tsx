"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface TowerHeaderProps {
  latestIdx: number;
  totalBlocks: number;
  onJumpToLatest: () => void;
  onAddBlock: () => void;
}

export function TowerHeader({
  latestIdx,
  totalBlocks,
  onJumpToLatest,
  onAddBlock,
}: TowerHeaderProps) {
  const [goToIdx, setGoToIdx] = useState("");
  const router = useRouter();

  const handleGoTo = () => {
    const idx = parseInt(goToIdx, 10);
    if (idx >= 1 && idx <= latestIdx) {
      router.push(`/b/${idx}`);
    }
  };

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/80">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold tracking-tight text-zinc-100">
            Global Stack
          </h1>
          <span className="text-sm text-zinc-500">
            #{latestIdx} · {totalBlocks.toLocaleString()} blocks
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onJumpToLatest}
            className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-700"
            aria-label="Jump to latest blocks"
          >
            Jump to latest
          </button>

          <div className="flex items-center gap-1">
            <input
              type="number"
              min={1}
              max={latestIdx || 1}
              placeholder="Go to #"
              value={goToIdx}
              onChange={(e) => setGoToIdx(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleGoTo()}
              className="w-24 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
              aria-label="Block index to jump to"
            />
            <button
              type="button"
              onClick={handleGoTo}
              className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-700"
              aria-label="Go to block"
            >
              Go
            </button>
          </div>

          <button
            type="button"
            onClick={onAddBlock}
            className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500"
            aria-label="Add your block"
          >
            Add your block
          </button>
        </div>
      </div>
    </header>
  );
}
