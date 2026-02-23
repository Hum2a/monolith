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

interface Block3DProps {
  block: Block;
  x: number;
  y: number;
  rotation: number;
  onShare: (block: Block) => void;
  onReport: (block: Block) => void;
}

export function Block3D({ block, x, y, rotation, onShare, onReport }: Block3DProps) {
  const baseColor = !block.color
    ? "#27272a"
    : block.color.startsWith("#")
      ? block.color
      : PALETTE[block.color] ?? "#27272a";
  const topColor = baseColor === "#27272a" ? "#3f3f46" : darken(baseColor, -25);
  const rightColor = darken(baseColor, 40);
  const isLight = !!block.color;

  return (
    <div
      className="absolute left-0 top-0 origin-center"
      style={{
        transform: `translate(${x}px, ${y}px) rotate(${rotation}rad)`,
        width: 320,
        height: 72,
      }}
    >
      <div
        className="block-3d"
        style={{
          "--block-top": topColor,
          "--block-front": baseColor,
          "--block-right": rightColor,
        } as React.CSSProperties}
      >
        <div className="block-3d__face block-3d__face--top" aria-hidden />
        <div className="block-3d__face block-3d__face--front">
          <span className="block-3d__idx">#{block.idx}</span>
          <p className={`block-3d__content ${isLight ? "text-zinc-900" : "text-zinc-100"}`}>
            {block.content}
          </p>
          <div className="block-3d__meta">
            <time className={`text-xs ${isLight ? "text-zinc-600" : "text-zinc-500"}`}>
              {formatRelativeTime(block.createdAt)}
            </time>
            <div className="block-3d__actions">
              <button
                type="button"
                onClick={() => onShare(block)}
                className="text-xs font-medium text-violet-400 hover:text-violet-300"
              >
                Share
              </button>
              <button
                type="button"
                onClick={() => onReport(block)}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-400"
              >
                Report
              </button>
            </div>
          </div>
        </div>
        <div className="block-3d__face block-3d__face--right" aria-hidden />
      </div>
    </div>
  );
}
