"use client";

import { useCallback, useEffect, useRef } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getLatestBlocks, getBlocksBefore, type Block } from "@/lib/api";
import { BlockCard } from "./block-card";

interface TowerListProps {
  sessionId: string | null;
  initialBlocks?: Block[];
  scrollToIdx?: number | null;
  onJumpToLatestDone?: () => void;
}

export function TowerList({
  sessionId,
  initialBlocks = [],
  scrollToIdx,
  onJumpToLatestDone,
}: TowerListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollTargetRef = useRef<HTMLDivElement | null>(null);

  const opts = { sessionId };

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["blocks", "tower"],
    queryFn: async ({ pageParam }) => {
      if (pageParam === undefined) {
        const res = await getLatestBlocks(100, opts);
        if ("ok" in res && res.ok) return res.blocks;
        return [];
      }
      const res = await getBlocksBefore(pageParam, 100, opts);
      if ("ok" in res && res.ok) return res.blocks;
      return [];
    },
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => {
      if (lastPage.length === 0) return undefined;
      const minIdx = Math.min(...lastPage.map((b) => b.idx));
      return minIdx > 1 ? minIdx : undefined;
    },
    initialData: initialBlocks.length
      ? {
          pages: [initialBlocks],
          pageParams: [undefined],
        }
      : undefined,
  });

  const blocks = data?.pages.flat() ?? [];
  const oldestIdx = blocks.length ? Math.min(...blocks.map((b) => b.idx)) : 0;

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage && oldestIdx > 1) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, oldestIdx, fetchNextPage]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, blocks.length]);

  const handleShare = useCallback((block: Block) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/b/${block.idx}`;
    void navigator.clipboard.writeText(url);
  }, []);

  const handleReport = useCallback(
    async (block: Block) => {
      if (!sessionId) return;
      const { reportBlock } = await import("@/lib/api");
      await reportBlock({ blockIdx: block.idx }, { sessionId });
    },
    [sessionId]
  );

  useEffect(() => {
    if (scrollToIdx != null && scrollTargetRef.current) {
      scrollTargetRef.current.scrollIntoView({ behavior: "smooth" });
      onJumpToLatestDone?.();
    }
  }, [scrollToIdx, onJumpToLatestDone]);

  return (
    <div className="space-y-2">
      {blocks.map((block, index) => (
        <div
          key={block.idx}
          ref={scrollToIdx === block.idx ? (el) => (scrollTargetRef.current = el) : undefined}
          className="block-fall-in"
          style={{
            animationDelay: `${Math.min(index * 45, 450)}ms`,
          }}
        >
          <BlockCard
            block={block}
            onShare={handleShare}
            onReport={handleReport}
          />
        </div>
      ))}
      <div ref={listRef} className="py-8">
        {isFetchingNextPage && (
          <p className="text-center text-sm text-zinc-500">Loading more…</p>
        )}
      </div>
    </div>
  );
}
