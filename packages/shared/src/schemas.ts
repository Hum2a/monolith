import { z } from "zod";

/** Palette tokens allowed for block color */
export const PALETTE_TOKENS = [
  "peach",
  "mint",
  "sky",
  "lavender",
  "coral",
  "sage",
  "cream",
  "slate",
] as const;

export const hexColorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/);
export const paletteTokenSchema = z.enum(PALETTE_TOKENS);
export const colorSchema = z.union([hexColorSchema, paletteTokenSchema]);

/** Strip control chars, trim, validate length 1..48 */
function sanitizeContent(raw: string): string {
  return raw
    .replace(/[\x00-\x1F\x7F]/g, "")
    .trim();
}

export const createBlockSchema = z.object({
  content: z
    .string()
    .transform(sanitizeContent)
    .pipe(z.string().min(1, "Content required").max(48, "Max 48 characters")),
  color: colorSchema.optional(),
  turnstileToken: z.string().optional(),
});

export const reportBlockSchema = z.object({
  blockIdx: z.number().int().positive(),
  reason: z.string().max(200).optional(),
});

export type CreateBlock = z.infer<typeof createBlockSchema>;
export type ReportBlock = z.infer<typeof reportBlockSchema>;

/** Server-side content sanitization (no Zod transform, for API use) */
export function sanitizeContentForApi(raw: string): string {
  return raw.replace(/[\x00-\x1F\x7F]/g, "").trim();
}
