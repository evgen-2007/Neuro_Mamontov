import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const base = process.argv[2] ?? "http://127.0.0.1:8082";
const outDir = process.argv[3] ?? "audit-results/after";
fs.mkdirSync(outDir, { recursive: true });

const targets = [
  { name: "catalog", url: "/classifications.html" },
  { name: "details", url: "/details.html?id=ischemic-stroke" },
  { name: "admin", url: "/admin.html" }
];

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || undefined });
const results = [];
try {
  for (const target of targets) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(new URL(target.url, base).href, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(1200);

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
      .analyze();

    await page.keyboard.press("Tab");
    const firstFocus = await page.evaluate(() => ({
      tag: document.activeElement?.tagName ?? null,
      text: (document.activeElement?.textContent ?? "").trim().slice(0, 120),
      className: document.activeElement?.className?.toString?.() ?? ""
    }));
    const skipLinkFocused = firstFocus.className.includes("skip-link");
    if (!skipLinkFocused) {
      throw new Error(`${target.name}: skip link is not the first keyboard focus target.`);
    }
    await page.keyboard.press("Enter");
    const skipTargetFocused = await page.evaluate(() =>
      document.activeElement?.id === "main-content" || document.activeElement?.closest?.("#main-content") !== null
    );
    if (!skipTargetFocused) {
      throw new Error(`${target.name}: skip link does not move focus to main content.`);
    }

    const cdp = await page.context().newCDPSession(page);
    const axTree = await cdp.send("Accessibility.getFullAXTree");
    await cdp.detach();
    const accessibilityTree = (axTree.nodes ?? []).slice(0, 120).map(node => ({
      role: node.role?.value ?? null,
      name: node.name?.value ?? "",
      ignored: Boolean(node.ignored)
    }));

    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    const structuredData = jsonLd.map((source, index) => {
      try {
        const parsed = JSON.parse(source);
        return { index, validJson: true, type: parsed["@type"] ?? null, context: parsed["@context"] ?? null };
      } catch (error) {
        return { index, validJson: false, error: error.message };
      }
    });

    const tabSequence = [];
    for (let step = 0; step < 24; step += 1) {
      await page.keyboard.press("Tab");
      tabSequence.push(await page.evaluate(() => {
        const element = document.activeElement;
        const rect = element?.getBoundingClientRect?.();
        return {
          tag: element?.tagName ?? null,
          id: element?.id ?? null,
          role: element?.getAttribute?.("role") ?? null,
          name: (element?.getAttribute?.("aria-label") || element?.textContent || element?.getAttribute?.("name") || "").trim().slice(0, 100),
          visible: Boolean(rect && rect.width > 0 && rect.height > 0)
        };
      }));
    }

    const formLabels = await page.locator("form").first().evaluate(form =>
      [...form.querySelectorAll("input,select,textarea")]
        .filter(control => !(control instanceof HTMLInputElement && control.type === "hidden"))
        .map(control => ({
        id: control.id || null,
        name: control.getAttribute("name"),
        hasAccessibleName: Boolean(
          control.labels?.length ||
          control.getAttribute("aria-label") ||
          control.getAttribute("aria-labelledby")
        )
      }))
    ).catch(() => []);

    results.push({
      page: target.name,
      url: new URL(target.url, base).href,
      axe: {
        violations: axe.violations.map(v => ({
          id: v.id, impact: v.impact, help: v.help,
          nodes: v.nodes.map(n => ({ target: n.target, summary: n.failureSummary }))
        })),
        passes: axe.passes.length,
        incomplete: axe.incomplete.length
      },
      keyboard: { firstFocus, skipLinkFocused, skipTargetFocused, tabSequence },
      formLabels,
      structuredData,
      accessibilityTree,
      pageErrors: errors
    });
    await context.close();
  }
} finally {
  await browser.close();
}
fs.writeFileSync(path.join(outDir, "axe-keyboard-results.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
if (results.some(r => r.axe.violations.some(v => v.impact === "critical" || v.impact === "serious"))) {
  process.exitCode = 1;
}
