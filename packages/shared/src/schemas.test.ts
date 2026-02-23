import { describe, it, expect } from "vitest";
import {
  createBlockSchema,
  sanitizeContentForApi,
  colorSchema,
  PALETTE_TOKENS,
} from "./schemas";

describe("sanitizeContentForApi", () => {
  it("strips control characters", () => {
    expect(sanitizeContentForApi("hello\x00world")).toBe("helloworld");
    expect(sanitizeContentForApi("test\x1F\x7F")).toBe("test");
  });

  it("trims whitespace", () => {
    expect(sanitizeContentForApi("  hello  ")).toBe("hello");
  });
});

describe("createBlockSchema", () => {
  it("accepts valid content 1-48 chars", () => {
    const result = createBlockSchema.safeParse({ content: "Hello world" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.content).toBe("Hello world");
  });

  it("rejects empty content", () => {
    const result = createBlockSchema.safeParse({ content: "   " });
    expect(result.success).toBe(false);
  });

  it("rejects content over 48 chars", () => {
    const result = createBlockSchema.safeParse({
      content: "a".repeat(49),
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid hex color", () => {
    const result = createBlockSchema.safeParse({
      content: "Hi",
      color: "#ff0000",
    });
    expect(result.success).toBe(true);
  });

  it("accepts palette tokens", () => {
    for (const token of PALETTE_TOKENS) {
      const result = createBlockSchema.safeParse({
        content: "Hi",
        color: token,
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid color", () => {
    const result = createBlockSchema.safeParse({
      content: "Hi",
      color: "invalid",
    });
    expect(result.success).toBe(false);
  });
});

describe("colorSchema", () => {
  it("accepts hex", () => {
    expect(colorSchema.safeParse("#abcdef").success).toBe(true);
  });
  it("rejects short hex", () => {
    expect(colorSchema.safeParse("#fff").success).toBe(false);
  });
});
