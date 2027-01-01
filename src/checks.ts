import { canUseViewTransitions, prefersReducedMotion, setTransitionName, updateWithTransition } from "./motion.js";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error("Motion check failed: " + message);
}

export function runMotionChecks(): void {
  assert(prefersReducedMotion() === false, "Node test environment has no reduced-motion preference");
  assert(canUseViewTransitions() === false, "View Transitions are unavailable without a browser document");
  let updated = false;
  const transition = updateWithTransition(() => { updated = true; });
  assert(updated && transition === null, "fallback update runs synchronously");
  let appliedName = "";
  const element = {
    style: { setProperty: (_property: string, value: string) => { appliedName = value; } }
  } as unknown as HTMLElement;
  assert(setTransitionName(element, "c1") === "disease-c1", "identifier c1");
  assert(setTransitionName(element, "1f3a") === "disease-1f3a", "identifier starting with a digit");
  assert(setTransitionName(element, "alpha beta") === "disease-alpha-20-beta", "identifier containing whitespace");
  assert(appliedName === "disease-alpha-20-beta", "CSS custom transition name is assigned");
}
