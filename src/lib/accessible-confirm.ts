/** Helpers do diálogo de confirmação acessível (SPRINT-093). */

export function getFocusableElements(root: HTMLElement): HTMLElement[] {
  const selector = [
    "button:not([disabled])",
    "[href]",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
  ].join(",");
  return Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.hasAttribute("disabled") && el.tabIndex !== -1,
  );
}

/** Cicla Tab/Shift+Tab dentro do container; retorna true se tratou o evento. */
export function trapTabKey(
  event: { key: string; shiftKey: boolean; preventDefault: () => void },
  focusables: HTMLElement[],
  active: Element | null,
): boolean {
  if (event.key !== "Tab" || focusables.length === 0) return false;
  const first = focusables[0]!;
  const last = focusables[focusables.length - 1]!;
  if (event.shiftKey) {
    if (active === first || !focusables.includes(active as HTMLElement)) {
      event.preventDefault();
      last.focus();
      return true;
    }
  } else if (active === last) {
    event.preventDefault();
    first.focus();
    return true;
  }
  return false;
}

export function isEscapeKey(key: string): boolean {
  return key === "Escape" || key === "Esc";
}
