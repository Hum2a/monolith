"use client";

import { useState, useCallback } from "react";
import { createBlockSchema, PALETTE_TOKENS } from "@repo/shared";
import { createBlock } from "@/lib/api";
import type { Block } from "@/lib/api";

interface AddBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (block: Block) => void;
  sessionId: string | null;
}

export function AddBlockModal({
  isOpen,
  onClose,
  onSuccess,
  sessionId,
}: AddBlockModalProps) {
  const [content, setContent] = useState("");
  const [color, setColor] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successBlock, setSuccessBlock] = useState<Block | null>(null);

  const trimmed = content.trim();
  const charCount = trimmed.length;
  const maxLen = 48;
  const isValid = charCount >= 1 && charCount <= maxLen;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!sessionId || !isValid || isSubmitting) return;

      setError(null);
      setIsSubmitting(true);

      const parsed = createBlockSchema.safeParse({
        content: trimmed,
        color: color || undefined,
      });

      if (!parsed.success) {
        setError(parsed.error.errors[0]?.message ?? "Invalid input");
        setIsSubmitting(false);
        return;
      }

      const result = await createBlock(parsed.data, { sessionId });

      if ("ok" in result && result.ok) {
        onSuccess(result.block);
        setContent("");
        setColor("");
        setError(null);
        setSuccessBlock(result.block);
      } else {
        const err = result as { ok: false; code: string; message?: string };
        if (err.code === "COOLDOWN") {
          setError("You can only add one block per 24 hours. Try again later.");
        } else if (err.code === "RATE_LIMIT") {
          setError("Rate limit exceeded. Try again later.");
        } else {
          setError(err.message ?? "Something went wrong.");
        }
      }
      setIsSubmitting(false);
    },
    [sessionId, trimmed, color, isValid, isSubmitting, onSuccess]
  );

  const handleClose = () => {
    setSuccessBlock(null);
    onClose();
  };

  if (!isOpen) return null;

  if (successBlock) {
    const permalink = `${typeof window !== "undefined" ? window.location.origin : ""}/b/${successBlock.idx}`;
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        role="dialog"
        aria-modal="true"
      >
        <div className="w-full max-w-md rounded-2xl bg-zinc-900 p-6 shadow-xl">
          <h2 className="text-lg font-semibold text-green-400">
            You placed block #{successBlock.idx}!
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Share your block with the world.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <input
              readOnly
              value={permalink}
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300"
            />
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(permalink);
              }}
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
            >
              Copy
            </button>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="mt-4 w-full rounded-lg border border-zinc-700 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-block-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-zinc-900 p-6 shadow-xl">
        <h2 id="add-block-title" className="text-lg font-semibold text-zinc-100">
          Add your block
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          One block per 24 hours. Make it count.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="block-content" className="block text-sm font-medium text-zinc-300">
              Your message (max 48 chars)
            </label>
            <textarea
              id="block-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={60}
              rows={2}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
              placeholder="Hello, world!"
              disabled={isSubmitting}
              aria-describedby="char-count"
            />
            <p id="char-count" className="mt-1 text-right text-xs text-zinc-500">
              {charCount}/{maxLen}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300">
              Color (optional)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setColor("")}
                className={`h-8 w-8 rounded-full border-2 ${
                  !color ? "border-violet-500" : "border-transparent"
                } bg-zinc-700`}
                aria-label="No color"
              />
              {PALETTE_TOKENS.map((token) => (
                <button
                  key={token}
                  type="button"
                  onClick={() => setColor(token)}
                  className={`h-8 w-8 rounded-full border-2 ${
                    color === token ? "border-violet-500" : "border-transparent"
                  }`}
                  style={{
                    backgroundColor:
                      token === "peach"
                        ? "#ffab91"
                        : token === "mint"
                          ? "#a7ffeb"
                          : token === "sky"
                            ? "#84ffff"
                            : token === "lavender"
                              ? "#b388ff"
                              : token === "coral"
                                ? "#ff8a65"
                                : token === "sage"
                                  ? "#aed581"
                                  : token === "cream"
                                    ? "#fff9c4"
                                    : "#b0bec5",
                  }}
                  aria-label={`Color: ${token}`}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || isSubmitting || !sessionId}
              className="flex-1 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50 disabled:hover:bg-violet-600"
            >
              {isSubmitting ? "Adding…" : "Add block"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
