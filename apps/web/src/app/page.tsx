"use client";

import { useState, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getStats, getLatestBlocks } from "@/lib/api";
import { useSessionId } from "@/lib/session";
import { TowerHeader } from "@/components/tower-header";
import { TowerList } from "@/components/tower-list";
import { AddBlockModal } from "@/components/add-block-modal";
import type { Block } from "@/lib/api";

export default function HomePage() {
  const sessionId = useSessionId();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [showAddModal, setShowAddModal] = useState(false);
  const [scrollToIdx, setScrollToIdx] = useState<number | null>(null);

  useEffect(() => {
    const scrollTo = searchParams.get("scrollTo");
    if (scrollTo) {
      const idx = parseInt(scrollTo, 10);
      if (idx >= 1) setScrollToIdx(idx);
    }
  }, [searchParams]);

  const opts = { sessionId };

  const { data: statsData } = useQuery({
    queryKey: ["stats"],
    queryFn: () => getStats(opts),
    refetchInterval: 15000,
  });

  const { data: latestData } = useQuery({
    queryKey: ["blocks", "latest"],
    queryFn: async () => getLatestBlocks(100, opts),
    enabled: !!sessionId,
  });

  const stats =
    statsData && "ok" in statsData && statsData.ok
      ? statsData
      : { latestIdx: 0, totalBlocks: 0 };
  const initialBlocks =
    latestData && "ok" in latestData && latestData.ok ? latestData.blocks : [];

  const handleJumpToLatest = useCallback(() => {
    setScrollToIdx(stats.latestIdx);
  }, [stats.latestIdx]);

  const handleAddSuccess = useCallback(
    async (block: Block) => {
      await queryClient.invalidateQueries({ queryKey: ["blocks"] });
      await queryClient.invalidateQueries({ queryKey: ["stats"] });
      setScrollToIdx(block.idx);
    },
    [queryClient]
  );

  return (
    <div className="min-h-screen bg-zinc-950">
      <TowerHeader
        latestIdx={stats.latestIdx}
        totalBlocks={stats.totalBlocks}
        onJumpToLatest={handleJumpToLatest}
        onAddBlock={() => setShowAddModal(true)}
      />

      <main className="mx-auto max-w-2xl px-4 py-8">
        <TowerList
          sessionId={sessionId}
          initialBlocks={initialBlocks}
          scrollToIdx={scrollToIdx}
          onJumpToLatestDone={() => setScrollToIdx(null)}
        />
      </main>

      <AddBlockModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={handleAddSuccess}
        sessionId={sessionId}
      />
    </div>
  );
}
