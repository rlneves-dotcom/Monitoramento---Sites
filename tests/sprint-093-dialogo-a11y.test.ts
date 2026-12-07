import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { isEscapeKey, trapTabKey } from "@/lib/accessible-confirm";

describe("SPRINT-093 accessible-confirm helpers", () => {
  it("isEscapeKey reconhece Escape", () => {
    expect(isEscapeKey("Escape")).toBe(true);
    expect(isEscapeKey("Esc")).toBe(true);
    expect(isEscapeKey("Enter")).toBe(false);
  });

  it("trapTabKey cicla do último para o primeiro", () => {
    const first = { focus: vi.fn() } as unknown as HTMLElement;
    const last = { focus: vi.fn() } as unknown as HTMLElement;
    const preventDefault = vi.fn();
    const handled = trapTabKey(
      { key: "Tab", shiftKey: false, preventDefault },
      [first, last],
      last,
    );
    expect(handled).toBe(true);
    expect(preventDefault).toHaveBeenCalled();
    expect(first.focus).toHaveBeenCalled();
  });

  it("trapTabKey cicla Shift+Tab do primeiro para o último", () => {
    const first = { focus: vi.fn() } as unknown as HTMLElement;
    const last = { focus: vi.fn() } as unknown as HTMLElement;
    const preventDefault = vi.fn();
    const handled = trapTabKey(
      { key: "Tab", shiftKey: true, preventDefault },
      [first, last],
      first,
    );
    expect(handled).toBe(true);
    expect(last.focus).toHaveBeenCalled();
  });
});

describe("SPRINT-093 ConfirmDeactivateButton fonte", () => {
  it("não usa window.confirm", () => {
    const src = readFileSync(
      resolve(process.cwd(), "src/components/ConfirmDeactivateButton.tsx"),
      "utf8",
    );
    expect(src).not.toMatch(/window\.confirm/);
    expect(src).toMatch(/AccessibleConfirmDialog/);
  });
});
