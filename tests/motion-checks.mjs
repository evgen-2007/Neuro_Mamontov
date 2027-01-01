import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [css, motion, catalog, details, edit, html] = await Promise.all([
  readFile(new URL("../styles/style.css", import.meta.url), "utf8"),
  readFile(new URL("../scripts/motion.js", import.meta.url), "utf8"),
  readFile(new URL("../scripts/catalog-page.js", import.meta.url), "utf8"),
  readFile(new URL("../scripts/catalog-details.js", import.meta.url), "utf8"),
  readFile(new URL("../scripts/catalog-edit.js", import.meta.url), "utf8"),
  readFile(new URL("../edit-item.html", import.meta.url), "utf8")
]);

const checks = [
  ["duration and easing tokens", /--motion-duration-fast/.test(css) && /--motion-ease-standard/.test(css)],
  ["reduced-motion token override", /prefers-reduced-motion:\\s*reduce/.test(css) && /--motion-stagger-step:\\s*0ms/.test(css)],
  ["keyboard focus and disabled states", /:focus-visible/.test(css) && /:disabled/.test(css)],
  ["selected/current states", /aria-selected/.test(css) && /aria-current/.test(css)],
  ["invalid form state", /:user-invalid/.test(css) && /aria-invalid/.test(css)],
  ["staggered card entrance", /catalog-card-enter/.test(css) && /--stagger-delay/.test(css) && /motion-ready/.test(catalog)],
  ["skeleton shimmer uses transform", /@keyframes\\s+skeleton-shimmer[\\s\\S]*?transform: translateX/.test(css) && /\\.rest-skeleton::after/.test(css)],
  ["skeleton shimmer does not animate background-position", !/@keyframes\\s+skeleton-shimmer[\\s\\S]*?background-position/.test(css)],
  ["dialog transition and delete confirmation", /dialog\\[open\\]/.test(css) && /transition-behavior:\\s*allow-discrete/.test(css) && /deleteDialog/.test(html)],
  ["popover transition", /:popover-open/.test(css)],
  ["transient message observer on edit page", /observeTransientMessages/.test(motion) && /observeTransientMessages/.test(edit)],
  ["View Transitions support and reduced-motion guard", /startViewTransition/.test(motion) && /prefersReducedMotion/.test(motion) && /updateWithTransition/.test(catalog)],
  ["shared catalog/detail image transition name", /setTransitionName\\(image, item\\.id\\)/.test(catalog) && /setTransitionName\\(heroImage, item\\.id\\)/.test(details)]
];

for (const [label, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} — ${label}`);
  assert.equal(passed, true, `Motion check failed: ${label}`);
}
console.log(`\\n${checks.length} motion checks passed.`);
