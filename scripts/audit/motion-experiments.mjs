import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const base = process.env.MOTION_AUDIT_URL || "http://127.0.0.1:8082";
const output = process.env.MOTION_AUDIT_OUTPUT || "audit-results/motion";
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const results = [];
try {
  // Experiment 1: duration is zero, but the stagger token is deliberately left intact.
  const reducedContext = await browser.newContext({ reducedMotion: "reduce" });
  const reducedPage = await reducedContext.newPage();
  await reducedPage.goto(base + "/classifications.html", { waitUntil: "networkidle" });
  await reducedPage.locator("#diseaseList .card").first().waitFor();
  await reducedPage.addStyleTag({ content: `
     :root { --motion-stagger-step: 45ms; }
    @media (prefers-reduced-motion: reduce) {
      #diseaseList > .card.motion-ready {
        animation-name: catalog-card-enter;
        animation-duration: 0ms;
        animation-delay: var(--stagger-delay);
        animation-fill-mode: both;
      }
    }` });
  await reducedPage.evaluate(() => document.querySelectorAll("#diseaseList > .card").forEach((card, index) => card.style.setProperty("--stagger-delay", (Math.min(index, 10) * 45) + "ms")));
  await reducedPage.waitForTimeout(8);
  const exp1 = await reducedPage.evaluate(() => ({
    preference: matchMedia("(prefers-reduced-motion: reduce)").matches,
    staggerStep: getComputedStyle(document.documentElement).getPropertyValue("--motion-stagger-step").trim(),
    delays: [...document.querySelectorAll("#diseaseList > .card")].slice(0, 4).map(el => getComputedStyle(el).animationDelay),
    opacities: [...document.querySelectorAll("#diseaseList > .card")].slice(0, 4).map(el => getComputedStyle(el).opacity)
  }));
  await reducedPage.screenshot({ path: path.join(output, "experiment-1-zero-duration-nonzero-stagger.png"), fullPage: true });
  results.push({ experiment: 1, ...exp1, interpretation: "The non-zero delay remains; fill-mode both applies the first keyframe during the delay." });
  await reducedContext.close();

  // Experiment 2: intentionally non-composited background-position and top animations.
  const badHtml = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Temporary non-composited motion experiment</title>
  <style>
    body{font:16px sans-serif;padding:30px;background:#f8fafc}
    .bad-skeleton{position:relative;width:420px;height:150px;overflow:hidden;border-radius:12px;background:linear-gradient(90deg,#dbeafe 25%,#fff 45%,#dbeafe 65%);background-size:400% 100%;animation:bad-shimmer 1.4s linear infinite}
    @keyframes bad-shimmer{from{background-position:100% 0}to{background-position:0 0}}
    .bad-card{position:relative;margin-top:24px;padding:24px;border-radius:12px;background:#fff;box-shadow:0 2px 8px #0002;animation:bad-top 1.4s ease-in-out infinite alternate}
    @keyframes bad-top{from{top:12px;opacity:.4}to{top:0;opacity:1}}
  </style><body><h1>Non-composited animation test</h1><div class="bad-skeleton"></div><article class="bad-card">A card animated with top instead of translate.</article></body></html>`;
  fs.writeFileSync(path.join(output, "experimental-noncomposited.html"), badHtml);
  const badPage = await browser.newPage({ viewport: { width: 900, height: 700 } });
  await badPage.setContent(badHtml);
  const badCdp = await badPage.context().newCDPSession(badPage);
  try { await badCdp.send("Overlay.setShowPaintRects", { result: true }); } catch {}
  await badPage.waitForTimeout(350);
  await badPage.screenshot({ path: path.join(output, "experiment-2-background-position-and-top-paint-flashing.png"), fullPage: true });
  const exp2 = await badPage.evaluate(() => ({
    skeletonAnimation: getComputedStyle(document.querySelector(".bad-skeleton")).animationName,
    cardAnimation: getComputedStyle(document.querySelector(".bad-card")).animationName,
    animatedProperties: [...document.getAnimations()].flatMap(a => a.effect?.getKeyframes?.() ?? []).flatMap(frame => Object.keys(frame)).filter(k => !["offset","easing","composite"].includes(k))
  }));
  results.push({ experiment: 2, ...exp2, interpretation: "background-position repaints the shimmer; top changes layout/paint. The production version uses translate/opacity." });
  try { await badCdp.send("Overlay.setShowPaintRects", { result: false }); } catch {}
  await badPage.close();

  // Experiment 3: compare dialog easing at 10% speed.
  const dialogPage = await browser.newPage({ viewport: { width: 900, height: 700 } });
  await dialogPage.goto(base + "/classifications.html", { waitUntil: "domcontentloaded" });
  await dialogPage.evaluate(() => {
    const dialog = document.createElement("dialog");
    dialog.id = "motionExperimentDialog";
    dialog.innerHTML = "<h2>Delete item?</h2><p>Temporary motion experiment.</p>";
    document.body.append(dialog);
  });
  const curves = ["ease-out", "ease-in-out", "linear"];
  for (const curve of curves) {
    await dialogPage.evaluate(curve => {
      const dialog = document.querySelector("#motionExperimentDialog");
      dialog.style.transitionDuration = "2400ms";
      dialog.style.transitionTimingFunction = curve;
      dialog.showModal();
    }, curve);
    await dialogPage.waitForTimeout(240);
    await dialogPage.screenshot({ path: path.join(output, "experiment-3-dialog-" + curve + ".png") });
    await dialogPage.evaluate(() => document.querySelector("#motionExperimentDialog").close());
    await dialogPage.waitForTimeout(100);
  }
  results.push({ experiment: 3, curves, slowdown: "10%", interpretation: "ease-out starts quickly and settles; ease-in-out eases at both ends; linear has constant speed." });

  // Experiment 4: remove allow-discrete and verify that display switches immediately.
  await dialogPage.addStyleTag({ content: "#motionExperimentDialog { transition-behavior: normal; }" });
  await dialogPage.evaluate(() => document.querySelector("#motionExperimentDialog").showModal());
  await dialogPage.waitForTimeout(250);
  await dialogPage.evaluate(() => document.querySelector("#motionExperimentDialog").close());
  await dialogPage.waitForTimeout(30);
  const exp4 = await dialogPage.evaluate(() => getComputedStyle(document.querySelector("#motionExperimentDialog")).display);
  await dialogPage.screenshot({ path: path.join(output, "experiment-4-no-allow-discrete.png") });
  results.push({ experiment: 4, displayAfterClose: exp4, interpretation: "Without allow-discrete, display:none is applied immediately and the exit transition cannot run." });
  await dialogPage.close();

  // Experiment 5: remove element names and compare sorting.
  const transitionPage = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  await transitionPage.goto(base + "/classifications.html", { waitUntil: "networkidle" });
  await transitionPage.locator("#diseaseList .card").first().waitFor();
  await transitionPage.evaluate(() => {
    const native = document.startViewTransition?.bind(document);
    window.__withoutNames = 0;
    if (native) document.startViewTransition = callback => {
      window.__withoutNames += 1;
      return native(() => {
        callback();
        for (const el of document.querySelectorAll("#diseaseList > .card, #diseaseList img")) {
          el.style.viewTransitionName = "none";
        }
      });
    };
  });
  await transitionPage.locator("#catalogSort").selectOption("title-desc");
  await transitionPage.waitForTimeout(450);
  const exp5 = await transitionPage.evaluate(() => ({
    cardNames: [...document.querySelectorAll("#diseaseList > .card")].slice(0, 3).map(el => getComputedStyle(el).viewTransitionName),
    imageNames: [...document.querySelectorAll("#diseaseList img")].slice(0, 3).map(el => getComputedStyle(el).viewTransitionName),
    transitionCalls: window.__withoutNames
  }));
  await transitionPage.screenshot({ path: path.join(output, "experiment-5-no-view-transition-names.png"), fullPage: true });
  results.push({ experiment: 5, ...exp5, interpretation: "The list update still runs, but individual card/image matching is lost." });
  await transitionPage.close();

  // Experiment 6: CSSOM rejects a custom ident beginning with a digit.
  const namePage = await browser.newPage();
  await namePage.setContent("<img id='sample' alt=''>");
  const exp6 = await namePage.evaluate(() => {
    const image = document.querySelector("#sample");
    image.style.viewTransitionName = "1f3a";
    const invalid = image.style.viewTransitionName;
    image.style.viewTransitionName = "disease-1f3a";
    return { invalidValueAfterAssignment: invalid, safeValue: image.style.viewTransitionName };
  });
  await namePage.screenshot({ path: path.join(output, "experiment-6-invalid-transition-ident.png") });
  results.push({ experiment: 6, ...exp6, interpretation: "The numeric-leading value is rejected; the disease- prefix produces a valid identifier." });
  await namePage.close();

  fs.writeFileSync(path.join(output, "motion-experiments.json"), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
