import { chromium, firefox } from "playwright";
import fs from "node:fs";
import path from "node:path";

const base = process.env.MOTION_AUDIT_URL || "http://127.0.0.1:8082";
const output = process.env.MOTION_AUDIT_OUTPUT || "audit-results/motion";
fs.mkdirSync(output, { recursive: true });
const results = [];
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
try {
  const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  const expectedCrossOriginAssetWarnings = [];
  const animationEvents = [];
  const cdp = await context.newCDPSession(page);
  await cdp.send("Animation.enable");
  await cdp.send("Runtime.enable");
  cdp.on("Animation.animationStarted", event => {
    const animation = event.animation ?? {};
    animationEvents.push({
      id: animation.id,
      type: animation.type,
      name: animation.name ?? animation.source?.keyframesRule?.name ?? animation.source?.animationName ?? null,
      duration: animation.source?.duration ?? null
    });
  });
  cdp.on("Runtime.exceptionThrown", event => errors.push({ exception: event.exceptionDetails?.text, url: event.exceptionDetails?.url }));
  page.on("pageerror", error => errors.push({ url: page.url(), message: error.message }));
  page.on("console", message => {
    if (message.type() !== "error") return;
    if (message.text().includes("NotSameOrigin")) {
      expectedCrossOriginAssetWarnings.push({ url: page.url(), message: message.text(), asset: "remote footer support logo" });
      return;
    }
    errors.push({ url: page.url(), console: message.text() });
  });

  await page.goto(base + "/catalog.html", { waitUntil: "networkidle" });
  await page.locator("#diseaseList > .card").first().waitFor({ state: "visible" });

  const initial = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("#diseaseList > .card")];
    return {
      count: cards.length,
      firstAnimation: getComputedStyle(cards[0]).animationName,
      firstDelay: getComputedStyle(cards[0]).animationDelay,
      secondDelay: cards[1] ? getComputedStyle(cards[1]).animationDelay : null,
      firstCardName: cards[0]?.style.viewTransitionName,
      firstImageName: cards[0]?.querySelector("img")?.style.viewTransitionName,
      nativeViewTransitions: typeof document.startViewTransition === "function",
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches
    };
  });
  assert(initial.count > 0, "Повний каталог не створив картки");
  assert(initial.firstAnimation === "catalog-card-enter", "Картка каталогу не має entrance-анімації");
  assert(initial.firstCardName === "match-element", "Картці не призначено match-element");
  assert(initial.firstImageName?.startsWith("disease-"), "Зображенню картки не призначено ID переходу");
  assert(initial.secondDelay !== null && Number.parseFloat(initial.secondDelay) > 0, "Stagger-крок не застосовано");

  const transientMotion = await page.evaluate(async () => {
    const selectors = ["[role='status']", "[data-error-state]", "[data-empty-state]"];
    const elements = selectors.map(selector => {
      const element = document.createElement("div");
      if (selector === "[role='status']") element.setAttribute("role", "status");
      else element.setAttribute(selector.slice(1, -1), "");
      element.textContent = "Motion observer test";
      document.body.append(element);
      return element;
    });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const result = elements.map(element => ({
      selector: element.getAttribute("role") ? "[role=status]" :
        element.hasAttribute("data-error-state") ? "[data-error-state]" : "[data-empty-state]",
      animationCount: element.getAnimations().length,
      animationName: element.getAnimations()[0]?.effect?.getTiming?.().duration ?? null
    }));
    elements.forEach(element => element.remove());
    return result;
  });
  assert(transientMotion.every(item => item.animationCount > 0), "Error/empty/status messages did not animate");
  await page.screenshot({ path: path.join(output, "catalog-entrance.png"), fullPage: true });

  await page.evaluate(() => {
    const native = document.startViewTransition?.bind(document);
    window.__motionTransitionCalls = 0;
    if (native) document.startViewTransition = callback => {
      window.__motionTransitionCalls += 1;
      return native(callback);
    };
  });
  await page.locator("#catalogSort").selectOption("title-desc");
  await page.waitForTimeout(350);
  await page.locator("#catalogPagination a").nth(1).evaluate(element => element.click());
  await page.waitForURL(/page=2/);
  await page.waitForTimeout(350);
  const transitionCalls = await page.evaluate(() => window.__motionTransitionCalls ?? 0);
  if (initial.nativeViewTransitions) assert(transitionCalls >= 2, "Сортування та пагінація не використали View Transitions");
  results.push({
    browser: "Chromium",
    catalog: initial,
    transitionCalls,
    transientMotion,
    animationsPanelEvidence: {
      capturedByChromeDevToolsProtocol: true,
      animationEvents,
      observedCardEntrance: animationEvents.some(item => item.name === "catalog-card-enter"),
      observedSkeletonShimmer: animationEvents.some(item => ["skeleton-shimmer", "rest-skeleton-shimmer"].includes(item.name)),
      observedAnimationNames: [...new Set(animationEvents.map(item => item.name).filter(Boolean))]
    }
  });

  await page.locator("#catalogCategory").selectOption({ index: 1 });
  await page.waitForTimeout(400);
  await page.locator("#catalogQuery").fill("інсульт");
  await page.waitForTimeout(800);
  const filterState = await page.evaluate(() => ({
    visible: [...document.querySelectorAll("#diseaseList > .card")].filter(card => !card.hidden).length,
    busy: document.querySelector("#diseaseList")?.getAttribute("aria-busy"),
    status: document.querySelector("#catalogStatus")?.textContent ?? ""
  }));
  assert(filterState.busy === "false", "Каталог залишився у стані завантаження після фільтра");
  results.push({ browser: "Chromium", filterState });

  // Popover opening and closing, including the ARIA expanded state.
  const menuButton = page.locator('button[popovertarget="site-navigation"]');
  await menuButton.click();
  await page.waitForFunction(() => document.querySelector("#site-navigation")?.matches(":popover-open"));
  await page.waitForFunction(() => document.querySelector('button[popovertarget="site-navigation"]')?.getAttribute("aria-expanded") === "true");
  const menuOpen = await menuButton.getAttribute("aria-expanded");
  assert(menuOpen === "true", "aria-expanded не синхронізовано з відкритим popover");
  const popoverMotion = await page.locator("#site-navigation").evaluate(element => ({
    transitionDuration: getComputedStyle(element).transitionDuration,
    animationCount: element.getAnimations().length
  }));
  assert(popoverMotion.transitionDuration !== "0s", "Popover does not declare an opening/closing transition");
  await menuButton.click();
  await page.waitForFunction(() => !document.querySelector("#site-navigation")?.matches(":popover-open"));
  results.push({ browser: "Chromium", popoverAriaExpanded: menuOpen });

  // Shared image transition: the same disease ID is assigned on the card and detail image.
  await page.locator("#catalogQuery").fill("");
  await page.locator("#catalogCategory").selectOption("");
  await page.locator("#catalogSort").selectOption("title-asc");
  await page.waitForTimeout(450);
  const firstHref = await page.locator("#diseaseList > .card a").first().getAttribute("href");
  const expectedImageName = await page.locator("#diseaseList > .card img").first().evaluate(el => el.style.viewTransitionName);
  await page.waitForFunction(() => document.getAnimations().every(animation => animation.playState !== "running"));
  await page.waitForTimeout(300);
  await page.locator("#diseaseList > .card a").first().click();
  await page.waitForURL(/details\.html/);
  await page.locator("#diseaseTitle").waitFor();
  await page.waitForFunction(() => !document.querySelector("#diseaseTitle")?.textContent.includes("Завантаження"));
  const detail = await page.evaluate(() => ({
    title: document.querySelector("#diseaseTitle")?.textContent,
    imageName: document.querySelector(".detail-picture img")?.style.viewTransitionName
  }));
  assert(detail.title && !detail.title.includes("Завантаження"), "Сторінка деталей не завантажила назву");
  assert(detail.imageName === expectedImageName, "Спільне ім’я зображення картки й сторінки деталей не збігається");
  results.push({ browser: "Chromium", navigation: firstHref, detail });

  // Dialog open/close animation on the edit page; cancel so no data is changed.
  const itemId = new URL(firstHref, base).searchParams.get("id");
  await page.goto(base + "/edit-item.html?id=" + encodeURIComponent(itemId), { waitUntil: "networkidle" });
  await page.locator("[data-open-delete]").waitFor({ state: "visible" });
  await page.locator("[data-open-delete]").click();
  assert(await page.locator("#deleteDialog").evaluate(dialog => dialog.open), "Діалог видалення не відкрився");
  const dialogMotion = await page.locator("#deleteDialog").evaluate(dialog => ({
    transitionDuration: getComputedStyle(dialog).transitionDuration,
    transitionBehavior: getComputedStyle(dialog).transitionBehavior,
    animationCount: dialog.getAnimations().length
  }));
  assert(dialogMotion.transitionDuration !== "0s", "Delete dialog has no opening/closing transition");
  assert(dialogMotion.transitionBehavior.includes("allow-discrete"), "Delete dialog does not animate discrete display/overlay state");
  await page.locator("[data-cancel-delete]").click();
  await page.waitForFunction(() => !document.querySelector("#deleteDialog")?.open);
  results.push({ browser: "Chromium", deleteDialog: "opened and closed without deleting" });

  // Verify reduced motion disables card entrance, infinite shimmer and View Transitions.
  const reducedContext = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1365, height: 900 } });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto(base + "/catalog.html", { waitUntil: "networkidle" });
  await reducedPage.locator("#diseaseList > .card").first().waitFor({ state: "visible" });
  await reducedPage.evaluate(() => {
    const native = document.startViewTransition?.bind(document);
    window.__reducedTransitionCalls = 0;
    if (native) document.startViewTransition = callback => {
      window.__reducedTransitionCalls += 1;
      return native(callback);
    };
  });
  await reducedPage.locator("#catalogSort").selectOption("title-desc");
  await reducedPage.waitForTimeout(300);
  const reduced = await reducedPage.evaluate(() => ({
    preference: matchMedia("(prefers-reduced-motion: reduce)").matches,
    cardAnimation: getComputedStyle(document.querySelector("#diseaseList > .card")).animationName,
    cardDelay: getComputedStyle(document.querySelector("#diseaseList > .card")).animationDelay,
    infiniteAnimations: document.getAnimations().filter(animation => {
      const timing = animation.effect?.getTiming?.();
      return timing?.iterations === Infinity && animation.playState !== "finished";
    }).length,
    transitionCalls: window.__reducedTransitionCalls ?? 0
  }));
  assert(reduced.preference, "Емуляція reduced motion не активна");
  assert(reduced.cardAnimation === "none", "Картки анімуються при reduced motion");
  assert(reduced.infiniteAnimations === 0, "Знайдено нескінченні анімації при reduced motion");
  assert(reduced.transitionCalls === 0, "View Transitions не вимкнено при reduced motion");
  results.push({ browser: "Chromium", reducedMotion: reduced, expectedCrossOriginAssetWarnings });
  await reducedContext.close();

  // Static category landing pages in EN/PL also receive the shared card entrance.
  for (const prefix of ["en/", "pl/"]) {
    const localized = await context.newPage();
    const localizedErrors = [];
    localized.on("pageerror", error => localizedErrors.push(error.message));
    await localized.goto(base + "/" + prefix + "classifications.html", { waitUntil: "networkidle" });
    const card = localized.locator(".catalog-grid > .card.motion-ready").first();
    await card.waitFor({ state: "visible" });
    const state = await card.evaluate(element => ({
      animation: getComputedStyle(element).animationName,
      delay: getComputedStyle(element).animationDelay
    }));
    assert(state.animation === "catalog-card-enter", prefix + " card entrance is missing");
    assert(localizedErrors.length === 0, prefix + " JavaScript errors: " + localizedErrors.join("; "));
    results.push({ browser: "Chromium", locale: prefix.slice(0,2), ...state });
    await localized.close();
  }

  // Nested detail page verifies relative loading of the shared motion module.
  const nested = await context.newPage();
  await nested.goto(base + "/cerebrovascular/ischemic-stroke.html", { waitUntil: "networkidle" });
  const motionLoaded = await nested.evaluate(() =>
    performance.getEntriesByType("resource").some(entry => entry.name.endsWith("/scripts/motion.js"))
  );
  assert(motionLoaded, "Motion module did not load on a nested detail page");
  results.push({ browser: "Chromium", nestedMotionModuleLoaded: motionLoaded });
  await nested.close();

  await context.close();
  assert(errors.length === 0, "JavaScript errors: " + JSON.stringify(errors));
} finally {
  await browser.close();
}

const firefoxBrowser = await firefox.launch({ headless: true });
try {
  const page = await firefoxBrowser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(base + "/catalog.html", { waitUntil: "networkidle" });
  await page.locator("#diseaseList > .card").first().waitFor({ state: "visible" });
  const supported = await page.evaluate(() => typeof document.startViewTransition === "function");
  await page.locator("#diseaseList > .card a").first().click();
  await page.waitForURL(/details\.html/);
  await page.locator("#diseaseTitle").waitFor();
  assert(errors.length === 0, "Firefox JavaScript errors: " + errors.join("; "));
  await page.screenshot({ path: path.join(output, "firefox-catalog-to-details.png"), fullPage: true });
  results.push({ browser: "Firefox", viewTransitionsSupported: supported, navigationFallbackWorks: true });
} finally {
  await firefoxBrowser.close();
}

fs.writeFileSync(path.join(output, "motion-audit.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
