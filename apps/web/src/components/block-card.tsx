"use client";

import type { Block } from "@/lib/api";

const PALETTE: Record<string, string> = {
  peach: "#ffab91",
  mint: "#a7ffeb",
  sky: "#84ffff",
  lavender: "#b388ff",
  coral: "#ff8a65",
  sage: "#aed581",
  cream: "#fff9c4",
  slate: "#b0bec5",
};

function getBlockColor(color: string | null): string {
  if (!color) return "bg-zinc-800";
  if (color.startsWith("#")) return "";
  return "";
}

function getBlockStyle(color: string | null): React.CSSProperties {
  if (!color) return {};
  if (color.startsWith("#")) {
    return { backgroundColor: color, color: "#0f0f12" };
  }
  const hex = PALETTE[color];
  if (hex) return { backgroundColor: hex, color: "#0f0f12" };
  return {};
}

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

interface BlockCardProps {
  block: Block;
  onShare: (block: Block) => void;
  onReport: (block: Block) => void;
}

export function BlockCard({ block, onShare, onReport }: BlockCardProps) {
  const style = getBlockStyle(block.color);
  const bgClass = getBlockColor(block.color);

  return (
    <article
      className={`group flex items-start gap-4 rounded-xl px-4 py-3 transition ${bgClass}`}
      style={style}
      data-block-idx={block.idx}
    >
      <span className="shrink-0 font-mono text-sm font-medium text-zinc-500">
        #{block.idx}
      </span>
      <div className="min-w-0 flex-1">
        <p className="break-words text-zinc-100">{block.content}</p>
        <div className="mt-1 flex items-center gap-3">
          <time
            className="text-xs text-zinc-500"
            dateTime={block.createdAt}
            title={new Date(block.createdAt).toLocaleString()}
          >
            {formatRelativeTime(block.createdAt)}
          </time>
          <div className="flex gap-2 opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              onClick={() => onShare(block)}
              className="text-xs font-medium text-violet-400 hover:text-violet-300"
              aria-label={`Share block #${block.idx}`}
            >
              Share
            </button>
            <button
              type="button"
              onClick={() => onReport(block)}
              className="text-xs font-medium text-zinc-500 hover:text-zinc-400"
              aria-label={`Report block #${block.idx}`}
            >
              Report
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
