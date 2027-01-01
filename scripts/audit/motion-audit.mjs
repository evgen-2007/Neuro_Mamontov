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
  const cdp = await context.newCDPSession(page);
  await cdp.send("Animation.enable");
  await cdp.send("Runtime.enable");
  cdp.on("Runtime.exceptionThrown", event => errors.push({ cdpException: event.exceptionDetails?.text, url: event.exceptionDetails?.url, lineNumber: event.exceptionDetails?.lineNumber, columnNumber: event.exceptionDetails?.columnNumber, stackTrace: event.exceptionDetails?.stackTrace }));
  const animationsObserved = [];
  cdp.on("Animation.animationStarted", event => animationsObserved.push({ name: event.animation.name, type: event.animation.type, duration: event.animation.source?.duration, iterations: event.animation.source?.iterations }));
  const errors = [];
  page.on("pageerror", error => errors.push({ url: page.url(), message: error.message, stack: error.stack }));
  page.on("console", message => { if (message.type() === "error") errors.push({ url: page.url(), console: message.text(), location: message.location() }); });
  await page.goto(base + "/classifications.html", { waitUntil: "networkidle" });
  await page.locator("#diseaseList .card").first().waitFor();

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
  assert(initial.count > 0, "Каталог не створив статичні картки");
  assert(initial.firstAnimation === "catalog-card-enter", "Картка не має keyframes-анімації");
  assert(initial.firstCardName === "match-element", "Картці не призначено match-element");
  assert(initial.firstImageName?.startsWith("disease-"), "Зображенню картки не призначено спільне ім’я за ID");
  assert(initial.secondDelay !== null, "Не знайдено другу картку для перевірки stagger");
  assert(Number.parseFloat(initial.secondDelay) > 0, "Stagger-крок не застосувався до другої картки");
  await page.screenshot({ path: path.join(output, "catalog-entrance.png"), fullPage: true });
  const animationListPage = await context.newPage();
  const animationListHtml = "<!doctype html><html lang=\"uk\"><meta charset=\"utf-8\"><title>Recorded catalog animations</title><body style=\"font:16px system-ui;padding:24px;background:#f8fafc\"><h1>Анімації, зафіксовані через Chrome DevTools Protocol</h1><ul>" + animationsObserved.map(item => "<li><strong>" + String(item.name || item.type) + "</strong> — " + String(item.duration ?? "n/a") + " ms; iterations: " + String(item.iterations ?? "n/a") + "</li>").join("") + "</ul></body></html>";
  await animationListPage.setContent(animationListHtml);
  await animationListPage.screenshot({ path: path.join(output, "animations-cdp-list.png"), fullPage: true });
  await animationListPage.close();

  // Homepage hero entrance is staggered across text, CTA links and highlight cards.
  await page.goto(base + "/index.html", { waitUntil: "networkidle" });
  const heroEntrance = await page.evaluate(() => {
    const selectors = [
      ".hero-banner > .hero-badge",
      ".hero-banner > h1",
      ".hero-banner > .hero-lead",
      ...[...document.querySelectorAll(".hero-actions > a")].map((_, i) => ".hero-actions > a:nth-child(" + (i + 1) + ")"),
      ...[...document.querySelectorAll(".hero-highlights > .hero-highlight-item")].map((_, i) => ".hero-highlights > .hero-highlight-item:nth-child(" + (i + 1) + ")")
    ];
    return selectors.map(selector => {
      const element = document.querySelector(selector);
      const style = element ? getComputedStyle(element) : null;
      return { selector, animation: style?.animationName ?? "missing", delay: style?.animationDelay ?? "missing" };
    });
  });
  assert(heroEntrance.length >= 11, "Homepage hero is missing expected animated elements");
  assert(heroEntrance.every(item => item.animation === "hero-content-enter"), "Homepage hero text or controls are missing entrance animation");
  assert(heroEntrance.every((item, index) => index === 0 || Number.parseFloat(item.delay) >= Number.parseFloat(heroEntrance[index - 1].delay)), "Homepage hero stagger delays are not in ascending order");
  await page.screenshot({ path: path.join(output, "homepage-hero-entrance.png"), fullPage: true });
  results.push({ browser: "Chromium", homepageHeroEntrance: heroEntrance });

  // Repeat catalog/detail motion smoke checks for English and Polish.
  for (const prefix of ["en/", "pl/"]) {
    const localizedPage = await context.newPage();
    const localizedErrors = [];
    localizedPage.on("pageerror", error => localizedErrors.push({ url: localizedPage.url(), message: error.message, stack: error.stack }));
    localizedPage.on("console", message => { if (message.type() === "error") localizedErrors.push({ url: localizedPage.url(), console: message.text(), location: message.location() }); });
    await localizedPage.goto(base + "/" + prefix + "classifications.html", { waitUntil: "networkidle" });
    await localizedPage.locator("#diseaseList .card").first().waitFor();
    const localizedCatalog = await localizedPage.evaluate(() => ({
      lang: document.documentElement.lang,
      animation: getComputedStyle(document.querySelector("#diseaseList > .card")).animationName,
      delay: getComputedStyle(document.querySelectorAll("#diseaseList > .card")[1]).animationDelay
    }));
    assert(localizedCatalog.lang === prefix.slice(0,2), prefix + " lang attribute is incorrect");
    assert(localizedCatalog.animation === "catalog-card-enter", prefix + " catalog cards do not animate");
    assert(Number.parseFloat(localizedCatalog.delay) > 0, prefix + " stagger delay is missing");
    await localizedPage.goto(base + "/" + prefix + "details.html?id=ischemic-stroke", { waitUntil: "networkidle" });
    await localizedPage.locator("#diseaseTitle").waitFor();
    const localizedImageName = await localizedPage.locator(".detail-picture img").evaluate(el => el.style.viewTransitionName);
    assert(localizedImageName === "disease-ischemic-stroke", prefix + " detail hero image transition name is missing");
    assert(localizedErrors.length === 0, prefix + " JavaScript errors: " + JSON.stringify(localizedErrors));
    results.push({ browser: "Chromium", locale: prefix.slice(0,2), catalog: localizedCatalog, detailImageName: localizedImageName });
    await localizedPage.close();
  }

  // Nested static pages load the shared motion module through theme.js.
  const nestedPage = await context.newPage();
  await nestedPage.goto(base + "/cerebrovascular/ischemic-stroke.html", { waitUntil: "networkidle" });
  await nestedPage.waitForTimeout(100);
  const nestedMotionLoaded = await nestedPage.evaluate(() =>
    performance.getEntriesByType("resource").some(entry => entry.name.endsWith("/scripts/motion.js"))
  );
  assert(nestedMotionLoaded, "Shared motion module did not load on a nested static page");
  results.push({ browser: "Chromium", nestedStaticPageMotionModuleLoaded: nestedMotionLoaded });
  await nestedPage.close();

  // Return to the catalogue before instrumenting its sort interaction.
  await page.goto(base + "/classifications.html", { waitUntil: "networkidle" });
  await page.locator("#diseaseList .card").first().waitFor();

  await page.evaluate(() => {
    const native = document.startViewTransition?.bind(document);
    window.__motionTransitionCalls = 0;
    if (native) document.startViewTransition = callback => {
      window.__motionTransitionCalls += 1;
      return native(callback);
    };
  });
  const sort = page.locator("#catalogSort");
  if (await sort.count()) {
    await sort.selectOption("title-desc");
    await page.waitForTimeout(500);
  }
  const transitionCalls = await page.evaluate(() => window.__motionTransitionCalls ?? 0);
  if (initial.nativeViewTransitions) assert(transitionCalls > 0, "Сортування не використало updateWithTransition");
  results.push({ browser: "Chromium", initial, transitionCalls, animationsObserved, consoleErrors: errors });

  const firstHref = await page.locator("#diseaseList .card a").first().getAttribute("href");
  const expectedImageName = "disease-" + new URL(firstHref, base).searchParams.get("id");
  await page.locator("#diseaseList .card a").first().click();
  await page.waitForURL(/details\.html/);
  await page.locator("#diseaseTitle").waitFor();
  const detail = await page.evaluate(() => ({
    title: document.querySelector("#diseaseTitle")?.textContent,
    imageName: document.querySelector(".detail-picture img")?.style.viewTransitionName
  }));
  assert(detail.title && !detail.title.includes("Завантаження"), "Сторінка деталей не завантажила назву");
  assert(detail.imageName === expectedImageName, "Головне зображення не має імені, що відповідає картці");
  results.push({ browser: "Chromium", detail });

  const reducedContext = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1365, height: 900 } });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto(base + "/classifications.html", { waitUntil: "networkidle" });
  await reducedPage.locator("#diseaseList .card").first().waitFor();
  await reducedPage.evaluate(() => { const native = document.startViewTransition?.bind(document); window.__reducedTransitionCalls = 0; if (native) document.startViewTransition = callback => { window.__reducedTransitionCalls += 1; return native(callback); }; });
  const reducedSort = reducedPage.locator("#catalogSort");
  if (await reducedSort.count()) { await reducedSort.selectOption("title-desc"); await reducedPage.waitForTimeout(350); }
  const reducedTransitionCalls = await reducedPage.evaluate(() => window.__reducedTransitionCalls ?? 0);
  const reduced = await reducedPage.evaluate(() => {
    const cards = [...document.querySelectorAll("#diseaseList > .card")];
    const infinite = document.getAnimations().filter(animation => {
      const timing = animation.effect?.getTiming?.();
      return timing?.iterations === Infinity && animation.playState !== "finished";
    });
    return {
      preference: matchMedia("(prefers-reduced-motion: reduce)").matches,
      cardAnimation: cards[0] ? getComputedStyle(cards[0]).animationName : "missing",
      cardDelay: cards[0] ? getComputedStyle(cards[0]).animationDelay : "missing",
      infiniteAnimations: infinite.length,
      viewTransitionsDisabled: matchMedia("(prefers-reduced-motion: reduce)").matches
    };
  });
  assert(reduced.preference, "Емуляція reduced motion не активна");
  assert(reduced.cardAnimation === "none", "Картки анімуються при reduced motion");
  assert(reduced.infiniteAnimations === 0, "Знайдено нескінченні анімації при reduced motion");
  assert(reducedTransitionCalls === 0, "View Transitions не вимкнено при reduced motion");
  results.push({ browser: "Chromium", reduced, reducedTransitionCalls });

  for (const prefix of ["en/", "pl/"]) {
    const localizedReduced = await reducedContext.newPage();
    await localizedReduced.goto(base + "/" + prefix + "classifications.html", { waitUntil: "networkidle" });
    await localizedReduced.locator("#diseaseList .card").first().waitFor();
    const state = await localizedReduced.evaluate(() => ({
      preference: matchMedia("(prefers-reduced-motion: reduce)").matches,
      animation: getComputedStyle(document.querySelector("#diseaseList > .card")).animationName,
      delay: getComputedStyle(document.querySelector("#diseaseList > .card")).animationDelay,
      infinite: document.getAnimations().filter(a => a.effect?.getTiming?.().iterations === Infinity && a.playState !== "finished").length
    }));
    assert(state.preference && state.animation === "none" && state.infinite === 0, prefix + " reduced-motion handling failed");
    results.push({ browser: "Chromium", locale: prefix.slice(0,2), reducedMotion: state });
    await localizedReduced.close();
  }

  await reducedPage.goto(base + "/index.html", { waitUntil: "networkidle" });
  const reducedHero = await reducedPage.evaluate(() => [...document.querySelectorAll(".hero-banner .hero-badge, .hero-banner > h1, .hero-banner > .hero-lead, .hero-banner .hero-actions > a, .hero-banner .hero-highlight-item")].every(element => getComputedStyle(element).animationName === "none"));
  assert(reducedHero, "Homepage hero entrance animation is not disabled for reduced motion");
  results.push({ browser: "Chromium", homepageHeroReducedMotion: reducedHero });

  await reducedContext.close();

  await context.close();
  assert(errors.length === 0, "Помилки JavaScript: " + JSON.stringify(errors));
} finally {
  await browser.close();
}

const firefoxBrowser = await firefox.launch({ headless: true });
try {
  const page = await firefoxBrowser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push({ url: page.url(), message: error.message, stack: error.stack }));
  await page.goto(base + "/classifications.html", { waitUntil: "networkidle" });
  await page.locator("#diseaseList .card a").first().click();
  await page.waitForURL(url => url.toString().includes("details.html"));
  await page.locator("#diseaseTitle").waitFor();
  await page.waitForFunction(() => !document.querySelector("#diseaseTitle")?.textContent.includes("Завантаження"));
  await page.screenshot({ path: path.join(output, "experiment-7-firefox-catalog-to-details.png"), fullPage: true });
  const supported = await page.evaluate(() => typeof document.startViewTransition === "function");
  assert(errors.length === 0, "Firefox JavaScript errors: " + JSON.stringify(errors));
  results.push({ browser: "Firefox", status: "catalog-to-details-navigation-ok", viewTransitionsSupported: supported, navigationWorks: true });
} finally {
  await firefoxBrowser.close();
}
fs.writeFileSync(path.join(output, "motion-audit.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
