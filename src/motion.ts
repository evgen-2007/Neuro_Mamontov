export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function canUseViewTransitions(): boolean {
  if (prefersReducedMotion() || typeof document === "undefined") return false;
  const transitionDocument = document as Document & { startViewTransition?: unknown };
  return typeof transitionDocument.startViewTransition === "function";
}

type ViewTransitionLike = { finished: Promise<void>; ready: Promise<void>; updateCallbackDone: Promise<void>; skipTransition(): void };

export function updateWithTransition(update: () => void): ViewTransitionLike | null {
  if (!canUseViewTransitions()) {
    update();
    return null;
  }
  const transitionDocument = document as Document & { startViewTransition?: (callback: () => void) => ViewTransitionLike };
  return transitionDocument.startViewTransition?.(update) ?? null;
}

export function setTransitionName(element: HTMLElement, id: string | number): string {
  if (!element?.style) throw new TypeError("A styled element is required");
  const safeId = Array.from(String(id), char => {
    const point = char.codePointAt(0) ?? 0;
    return /^[a-zA-Z0-9_-]$/.test(char) ? char : "-" + point.toString(16) + "-";
  }).join("");
  const name = "disease-" + (safeId || "unknown");
  element.style.setProperty("view-transition-name", name);
  return name;
}
