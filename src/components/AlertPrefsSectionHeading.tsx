"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ALERT_PREFS_SECTION_ID } from "@/lib/alerts";

/**
 * Título da seção Preferências: id estável + foco ao navegar pelo fragmento.
 * tabIndex=-1 permite foco programático; Tab segue para os controles da seção.
 */
export function AlertPrefsSectionHeading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    function focusIfTargetHash() {
      if (window.location.hash !== `#${ALERT_PREFS_SECTION_ID}`) return;
      const el = ref.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "start" });
    }

    focusIfTargetHash();
    window.addEventListener("hashchange", focusIfTargetHash);
    return () => window.removeEventListener("hashchange", focusIfTargetHash);
  }, []);

  return (
    <h2 id={ALERT_PREFS_SECTION_ID} tabIndex={-1} ref={ref}>
      {children}
    </h2>
  );
}
