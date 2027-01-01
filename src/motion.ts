export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function canUseViewTransitions(): boolean {
  return !prefersReducedMotion() &&
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function";
}

export function updateWithTransition(update: () => void): ViewTransition | null {
  if (!canUseViewTransitions()) {
    update();
    return null;
  }
  return document.startViewTransition(update);
}

export function setTransitionName(element: HTMLElement, id: string | number): string {
  if (!element?.style) throw new TypeError("A styled element is required");
  const safeId = Array.from(String(id), char => {
    const point = char.codePointAt(0) ?? 0;
    return /^[a-zA-Z0-9_-]$/.test(char) ? char : "-" + point.toString(16) + "-";
  }).join("");
  const name = "disease-" + (safeId || "unknown");
  element.style.viewTransitionName = name;
  return name;
}
