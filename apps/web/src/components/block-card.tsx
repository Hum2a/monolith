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

function darken(hex: string, amount: number): string {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, ((num >> 16) & 0xff) - amount);
  const g = Math.max(0, ((num >> 8) & 0xff) - amount);
  const b = Math.max(0, (num & 0xff) - amount);
  return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
}

function getBlockStyle(color: string | null): React.CSSProperties {
  const baseColor = !color
    ? "#27272a"
    : color.startsWith("#")
      ? color
      : PALETTE[color] ?? "#27272a";
  const sideColor = darken(baseColor, 35);

  return {
    backgroundColor: baseColor,
    color: baseColor === "#27272a" ? "#e4e4e7" : "#0f0f12",
    boxShadow: `
      4px 4px 0 0 ${sideColor},
      6px 6px 12px rgba(0,0,0,0.4)
    `,
    borderTop: "1px solid rgba(255,255,255,0.08)",
    borderLeft: "1px solid rgba(255,255,255,0.05)",
  };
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
  const isLight = !!block.color;

  return (
    <article
      className="group flex items-start gap-4 rounded-lg px-4 py-3 transition"
      style={style}
      data-block-idx={block.idx}
    >
      <span
        className={`shrink-0 font-mono text-sm font-medium ${isLight ? "text-zinc-600" : "text-zinc-500"}`}
      >
        #{block.idx}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={`break-words ${isLight ? "text-zinc-900" : "text-zinc-100"}`}
        >
          {block.content}
        </p>
        <div className="mt-1 flex items-center gap-3">
          <time
            className={`text-xs ${isLight ? "text-zinc-600" : "text-zinc-500"}`}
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
