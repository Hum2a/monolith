import { describe, it, expect } from "vitest";
import { createBlockSchema, sanitizeContentForApi } from "@repo/shared";

describe("sanitizeContentForApi", () => {
  it("strips control characters", () => {
    expect(sanitizeContentForApi("hello\x00world")).toBe("helloworld");
  });

  it("trims whitespace", () => {
    expect(sanitizeContentForApi("  hi  ")).toBe("hi");
  });
});

describe("createBlockSchema", () => {
  it("rejects empty content", () => {
    expect(createBlockSchema.safeParse({ content: "" }).success).toBe(false);
    expect(createBlockSchema.safeParse({ content: "   " }).success).toBe(false);
  });

  it("rejects content over 48 chars", () => {
    expect(
      createBlockSchema.safeParse({ content: "a".repeat(49) }).success
    ).toBe(false);
  });

  it("accepts valid content", () => {
    const r = createBlockSchema.safeParse({ content: "Hello" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.content).toBe("Hello");
  });

  it("accepts valid color hex", () => {
    expect(
      createBlockSchema.safeParse({ content: "Hi", color: "#ff0000" }).success
    ).toBe(true);
  });

  it("accepts palette tokens", () => {
    expect(
      createBlockSchema.safeParse({ content: "Hi", color: "peach" }).success
    ).toBe(true);
  });
});
