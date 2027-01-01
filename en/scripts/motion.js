export function prefersReducedMotion() {
  return typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function canUseViewTransitions() {
  return !prefersReducedMotion()
    && typeof document !== "undefined"
    && typeof document.startViewTransition === "function";
}

let transitionQueue = Promise.resolve();

export function updateWithTransition(update) {
  if (typeof update !== "function") throw new TypeError("update must be a function");
  if (!canUseViewTransitions()) {
    update();
    return null;
  }

  // Serialize transitions: starting another one while the previous snapshot is
  // animating makes Chromium skip the first transition and can reject finished.
  const run = () => {
    if (!canUseViewTransitions()) {
      update();
      return null;
    }
    try {
      const transition = document.startViewTransition(update);
      transition.ready?.catch(() => null);
      transition.updateCallbackDone?.catch(() => null);
      return transition.finished.catch(() => null);
    } catch {
      // A failed transition must never prevent the catalog from updating.
      update();
      return null;
    }
  };

  const result = transitionQueue.then(run, run);
  transitionQueue = result.catch(() => null);
  return result;
}

export function setTransitionName(element, id) {
  if (!element || !element.style) throw new TypeError("A styled element is required");
  const safeId = Array.from(String(id ?? ""), char =>
    /[a-zA-Z0-9_-]/.test(char) ? char : "-" + char.codePointAt(0).toString(16) + "-"
  ).join("");
  const name = "disease-" + (safeId || "unknown");
  element.style.setProperty("view-transition-name", name);
  return name;
}

function durationMs(token) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const amount = Number.parseFloat(value) || 0;
  return value.endsWith("ms") ? amount : amount * 1000;
}

export function observeTransientMessages(root = document) {
  if (typeof MutationObserver === "undefined") return null;

  const selector = '[role="status"],[role="alert"],[data-error-state],[data-empty-state],.rest-state';
  const activeAnimations = new WeakMap();

  const findMessage = element => {
    if (!(element instanceof HTMLElement)) return null;
    return element.matches(selector) ? element : element.closest(selector);
  };

  const animate = element => {
    if (prefersReducedMotion() || !element || element.hidden || !element.textContent.trim()) return;
    const duration = durationMs("--motion-duration-normal");
    if (duration <= 0) return;

    activeAnimations.get(element)?.cancel();
    const animation = element.animate(
      [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "both" }
    );
    activeAnimations.set(element, animation);
  };

  const observer = new MutationObserver(records => {
    const targets = new Set();
    for (const record of records) {
      const changed = record.target instanceof HTMLElement
        ? record.target
        : record.target.parentElement;
      const message = findMessage(changed);
      if (message) targets.add(message);

      for (const node of record.addedNodes) {
        const addedMessage = findMessage(node instanceof HTMLElement ? node : node.parentElement);
        if (addedMessage) targets.add(addedMessage);
      }
    }
    targets.forEach(animate);
  });

  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["hidden"]
  });
  return observer;
}

function prepareCardAnimations() {
  document.querySelectorAll(".catalog-grid > .card, .rest-catalog-grid > .card, .related-items > .card")
    .forEach((card, index) => {
      const bounded = Math.min(index, 10);
      const step = getComputedStyle(document.documentElement)
        .getPropertyValue("--motion-stagger-step").trim() || "0ms";
      const amount = Number.parseFloat(step) || 0;
      const unit = step.endsWith("ms") ? "ms" : "s";
      card.style.setProperty("--stagger-index", String(bounded));
      card.style.setProperty("--stagger-delay", String(bounded * amount) + unit);
      card.classList.add("motion-ready");
      card.style.setProperty("view-transition-name", "match-element");
    });
}

function syncAriaStates() {
  document.querySelectorAll("button[popovertarget]").forEach(button => {
    const target = document.getElementById(button.getAttribute("popovertarget"));
    if (!target) return;
    const update = () => {
      let open = false;
      try { open = target.matches(":popover-open"); }
      catch { open = !target.hidden; }
      button.setAttribute("aria-expanded", String(open));
    };
    update();
    target.addEventListener("toggle", update);
    button.addEventListener("click", () => requestAnimationFrame(update));
  });

  document.querySelectorAll("details").forEach(details => {
    const summary = details.querySelector(":scope > summary");
    if (!summary) return;
    const update = () => summary.setAttribute("aria-expanded", String(details.open));
    update();
    details.addEventListener("toggle", update);
  });
}

if (typeof document !== "undefined") {
  const start = () => {
    observeTransientMessages();
    syncAriaStates();
    prepareCardAnimations();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
}
