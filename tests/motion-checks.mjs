import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [css, motion, catalog, details, edit, html, page, runtime, restPages, sw, enSw, plSw, enCss, plCss, enMotion, plMotion, sitemap, classifications] = await Promise.all([
  readFile(new URL("../styles/style.css", import.meta.url), "utf8"),
  readFile(new URL("../scripts/motion.js", import.meta.url), "utf8"),
  readFile(new URL("../scripts/catalog-page.js", import.meta.url), "utf8"),
  readFile(new URL("../scripts/catalog-details.js", import.meta.url), "utf8"),
  readFile(new URL("../scripts/catalog-edit.js", import.meta.url), "utf8"),
  readFile(new URL("../edit-item.html", import.meta.url), "utf8"),
  readFile(new URL("../catalog.html", import.meta.url), "utf8"),
  readFile(new URL("../scripts/disease-runtime.js", import.meta.url), "utf8"),
  readFile(new URL("../scripts/rest-pages.js", import.meta.url), "utf8"),
  readFile(new URL("../service-worker.js", import.meta.url), "utf8"),
  readFile(new URL("../en/service-worker.js", import.meta.url), "utf8"),
  readFile(new URL("../pl/service-worker.js", import.meta.url), "utf8"),
  readFile(new URL("../en/styles/style.css", import.meta.url), "utf8"),
  readFile(new URL("../pl/styles/style.css", import.meta.url), "utf8"),
  readFile(new URL("../en/scripts/motion.js", import.meta.url), "utf8"),
  readFile(new URL("../pl/scripts/motion.js", import.meta.url), "utf8"),
  readFile(new URL("../sitemap.xml", import.meta.url), "utf8"),
  readFile(new URL("../classifications.html", import.meta.url), "utf8")
]);

const checks = [
  ["duration and easing tokens", /--motion-duration-fast/.test(css) && /--motion-ease-standard/.test(css)],
  ["reduced-motion token override", /prefers-reduced-motion:\s*reduce/.test(css) && /--motion-stagger-step:\s*0ms/.test(css)],
  ["keyboard focus and disabled states", /:focus-visible/.test(css) && /:disabled/.test(css)],
  ["classification search avoids non-composited border-color transitions", !/transition:\s*border-color[^;]*;/.test((await readFile(new URL("../classifications.html", import.meta.url), "utf8")))],
  ["selected/current states", /aria-selected/.test(css) && /aria-current/.test(css)],
  ["invalid form state", /:user-invalid/.test(css) && /aria-invalid/.test(css)],
  ["compact catalogue uses small tabs instead of animated large cards", /catalog-disease-tab/.test(css) && /catalog-compact-list/.test(css) && /catalog-disease-tab/.test(catalog) && !/motion-ready/.test(catalog)],
  ["CSS skeleton shimmer uses transform", /@keyframes\s+skeleton-shimmer[\s\S]*?transform: translateX/.test(css)],
  ["REST skeleton shimmer uses transform", /@keyframes rest-skeleton-shimmer[\s\S]*?transform:translateX/.test(restPages)],
  ["no skeleton background-position animation", !/rest-skeleton-loading|background-position-x:\s*-220%/.test(restPages) && !/skeleton-shimmer[\s\S]{0,700}background-position/.test(css)],
  ["dialog transition and delete confirmation", /dialog\[open\]/.test(css) && /transition-behavior:\s*allow-discrete/.test(css) && /deleteDialog/.test(html)],
  ["popover transition", /:popover-open/.test(css)],
  ["transient message observer can replay updated messages", /activeAnimations = new WeakMap/.test(motion) && /activeAnimations\.get\(element\)\?\.cancel/.test(motion) && /observeTransientMessages/.test(motion) && !/observeTransientMessages/.test(edit)],
  ["full catalogue shows compact links for every disease with search, filters and sorting", /id="catalogFilters"/.test(page) && /name="sort"/.test(page) && /catalog-compact-list/.test(page) && !/catalogPagination/.test(page) && /getDiseases\(\)/.test(catalog) && /item\.url/.test(catalog) && /catalog-disease-tab/.test(catalog) && /scripts\/catalog-page\.js/.test(page)],
  ["main group and subcategory filters work together", /name="group"/.test(page) && /data-group=/.test(page) && /option\.disabled=Boolean\(query\.group/.test(catalog) && /item\.sectionUrl===query\.group/.test(catalog) && /item\.category===query\.category/.test(catalog) && /group:groups\.includes\(group\)/.test(catalog)],
  ["catalogue controls filter the complete list without page reload", /startViewTransition/.test(motion) && /prefersReducedMotion/.test(motion) && /filteredItems\(\)/.test(catalog) && /history\[method\+"State"\]/.test(catalog)],
  ["compact catalogue tabs link directly to each disease page", /link\.href=item\.url/.test(catalog) && /catalog-disease-tab/.test(catalog) && details.includes("setTransitionName(heroImage,item.id)")],
  ["offline caches invalidated for all locales", /neuro-guide-offline-v27/.test(sw) && /neuro-guide-offline-v21/.test(enSw) && /neuro-guide-offline-v18/.test(plSw) && /\.\/catalog\.html/.test(sw)],
  ["motion runtime and reduced-motion skeletons match in EN/PL", enMotion.includes("findMessage") && plMotion.includes("findMessage") && /--motion-skeleton-duration:\s*0ms/.test(enCss) && /--motion-skeleton-duration:\s*0ms/.test(plCss)],
  ["full catalog linked and indexed", /href="catalog\.html"/.test(classifications) && /Neuro_Mamontov\/catalog\.html/.test(sitemap)],
  ["skeleton shimmer animates compositor transform only", /@keyframes\s+skeleton-shimmer[\s\S]*?transform: translateX/.test(css) && !/skeleton-shimmer[\s\S]{0,700}background-position/.test(css)],
  ["dialog has open/close discrete transitions", /dialog\[open\]/.test(css) && /transition-behavior:\s*allow-discrete/.test(css) && /transition-property:[^;]*display[^;]*overlay/.test(css) && /@starting-style[\s\S]*dialog\[open\]/.test(css)],
  ["repeated status updates cancel and replay animation", /activeAnimations = new WeakMap/.test(motion) && /activeAnimations\.get\(element\)\?\.cancel/.test(motion) && /prefersReducedMotion\(\)/.test(motion)],
  ["edit/delete page loads shared motion runtime", /import ["\']\.\/motion\.js["\']/.test(edit)],
  ["nested status content animates its message container", /findMessage/.test(motion) && /element\.closest\(selector\)/.test(motion)],
  ["skeleton shimmer is disabled for reduced-motion users", /--motion-skeleton-duration:\s*0ms/.test(css) && /\.rest-skeleton::after\s*\{[^}]*animation:\s*none !important/.test(css)],
];

for (const [label, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} — ${label}`);
  assert.equal(passed, true, `Motion check failed: ${label}`);
}
console.log(`\\n${checks.length} motion checks passed.`);
