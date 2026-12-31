import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const LOCALES = ["en", "pl"];
const CYRILLIC = /[\u0400-\u04FF]/;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const LIBRE_ENDPOINTS = [
  "https://libretranslate.de/translate",
  "https://translate.mentality.rip/translate",
  "https://translate.argosopentech.com/translate",
  "https://translate.api.skitzen.com/translate",
  "https://trans.zillyhuhn.com/translate",
  "https://libretranslate.esmailelbob.xyz/translate",
  "https://libretranslate.pussthecat.org/translate",
  "https://translate.foxhaven.cyou/translate",
  "https://lt.psf.lt/translate",
  "https://translate.lotigara.ru/translate"
];
let activeLibreEndpoint = null;

async function translateText(text, target) {
  if (!CYRILLIC.test(text)) return text;
  const candidates = activeLibreEndpoint
    ? [activeLibreEndpoint, ...LIBRE_ENDPOINTS.filter((endpoint) => endpoint !== activeLibreEndpoint)]
    : LIBRE_ENDPOINTS;
  let lastError;

  for (const endpoint of candidates) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ q: text, source: "uk", target, format: "text" })
      });
      if (!response.ok) throw new Error(endpoint + " returned HTTP " + response.status);
      const data = await response.json();
      if (!data.translatedText) throw new Error(endpoint + " returned no translatedText");
      activeLibreEndpoint = endpoint;
      return data.translatedText;
    } catch (error) {
      lastError = error;
      await sleep(250);
    }
  }

  for (const endpoint of [
    "https://translate.google.com/translate_a/single",
    "https://translate.googleapis.com/translate_a/single"
  ]) {
    try {
      const url = new URL(endpoint);
      url.searchParams.set("client", "gtx");
      url.searchParams.set("sl", "uk");
      url.searchParams.set("tl", target);
      url.searchParams.set("dt", "t");
      url.searchParams.set("q", text);
      const response = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 NeuroGuide-static-localisation/1.0" }
      });
      if (!response.ok) throw new Error(endpoint + " returned HTTP " + response.status);
      const data = await response.json();
      const translated = Array.isArray(data[0])
        ? data[0].map((part) => part[0] || "").join("")
        : "";
      if (!translated) throw new Error(endpoint + " returned an empty result");
      return translated;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("All translation providers failed");
}

async function translateMany(values, target) {
  const result = new Map();
  const unique = [...new Set(values.filter((value) => CYRILLIC.test(value)))];
  let offset = 0;
  while (offset < unique.length) {
    const batch = [];
    let size = 0;
    while (offset < unique.length && size + unique[offset].length < 4200 && batch.length < 50) {
      batch.push(unique[offset]);
      size += unique[offset].length + 24;
      offset++;
    }
    if (batch.length === 0) {
      batch.push(unique[offset++]);
    }

    const markers = batch.map((_, index) => "ZXQNEUROSEG" + index + "QXZ");
    const combined = batch.map((value, index) => markers[index] + value).join("\n");
    let translated = "";
    try {
      translated = await translateText(combined, target);
    } catch {
      translated = "";
    }

    const markersPreserved = markers.every((marker) => translated.includes(marker));
    if (markersPreserved) {
      for (let index = 0; index < batch.length; index++) {
        const start = translated.indexOf(markers[index]) + markers[index].length;
        const next = index + 1 < markers.length
          ? translated.indexOf(markers[index + 1], start)
          : translated.length;
        result.set(batch[index], translated.slice(start, next).replace(/^\s+|\s+$/g, ""));
      }
    } else {
      for (const value of batch) {
        result.set(value, await translateText(value, target));
        await sleep(1000);
      }
    }
    await sleep(1500);
  }
  return result;
}

function splitWhitespace(value) {
  const leading = (value.match(/^\s*/) || [""])[0];
  const trailing = (value.match(/\s*$/) || [""])[0];
  return { leading, trailing, core: value.slice(leading.length, value.length - trailing.length) };
}

async function translateHtml(filePath, target) {
  let html = await readFile(filePath, "utf8");
  const protectedBlocks = [];
  html = html.replace(/<(script|style|pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, (block) => {
    const token = "__NEURO_PROTECTED_" + protectedBlocks.length + "__";
    protectedBlocks.push(block);
    return token;
  });

  const textValues = [];
  html.replace(/>([^<>]+)</g, (_, value) => {
    const core = splitWhitespace(value).core;
    if (CYRILLIC.test(core)) textValues.push(core);
    return _;
  });

  const attrValues = [];
  html.replace(/\b(aria-label|title|placeholder|alt|content|data-label|data-title|data-description)\s*=\s*(["'])(.*?)\2/gi, (_, name, quote, value) => {
    if (CYRILLIC.test(value)) attrValues.push(value);
    return _;
  });

  const translations = await translateMany([...textValues, ...attrValues], target);

  html = html.replace(/>([^<>]+)</g, (full, value) => {
    const parts = splitWhitespace(value);
    if (!translations.has(parts.core)) return full;
    return ">" + parts.leading + translations.get(parts.core) + parts.trailing + "<";
  });

  html = html.replace(/\b(aria-label|title|placeholder|alt|content|data-label|data-title|data-description)\s*=\s*(["'])(.*?)\2/gi, (full, name, quote, value) => {
    if (!translations.has(value)) return full;
    return name + "=" + quote + translations.get(value).replaceAll(quote, quote === '"' ? "&quot;" : "&#39;") + quote;
  });

  html = html.replace(/\blang=(["'])uk(?:-UA)?\1/i, 'lang="' + target + '"');
  html = html.replace(/__NEURO_PROTECTED_(\d+)__/g, (_, index) => protectedBlocks[Number(index)]);
  await writeFile(filePath, html, "utf8");
  return translations.size;
}

const TRANSLATABLE_JSON_KEYS = new Set([
  "title", "text", "category", "description", "summary", "body",
  "content", "details", "subtitle", "keywords", "label", "name"
]);
const SKIP_JSON_KEYS = new Set([
  "id", "code", "url", "sectionUrl", "image", "icon", "slug",
  "date", "updatedAt", "createdAt", "version", "type"
]);

async function translateJson(filePath, target) {
  let data;
  try {
    data = JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return 0;
  }
  const values = [];
  function collect(node, key = "") {
    if (typeof node === "string") {
      if (!SKIP_JSON_KEYS.has(key) && (TRANSLATABLE_JSON_KEYS.has(key) || CYRILLIC.test(node))) {
        if (CYRILLIC.test(node)) values.push(node);
      }
    } else if (Array.isArray(node)) {
      node.forEach((value) => collect(value, key));
    } else if (node && typeof node === "object") {
      for (const [childKey, value] of Object.entries(node)) collect(value, childKey);
    }
  }
  collect(data);
  const translations = await translateMany(values, target);
  function apply(node, key = "") {
    if (typeof node === "string") {
      return translations.get(node) || node;
    }
    if (Array.isArray(node)) return node.map((value) => apply(value, key));
    if (node && typeof node === "object") {
      for (const [childKey, value] of Object.entries(node)) {
        if (!SKIP_JSON_KEYS.has(childKey)) node[childKey] = apply(value, childKey);
      }
    }
    return node;
  }
  data = apply(data);
  await writeFile(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  return translations.size;
}

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

for (const locale of LOCALES) {
  const localeRoot = join(ROOT, locale);
  const files = await walk(localeRoot);
  let htmlCount = 0;
  let jsonCount = 0;
  let translatedStrings = 0;
  for (const file of files) {
    const extension = file.toLowerCase().split(".").pop();
    if (extension === "html") {
      translatedStrings += await translateHtml(file, locale);
      htmlCount++;
    } else if (extension === "json" && file.endsWith("api/db.seed.json")) {
      translatedStrings += await translateJson(file, locale);
      jsonCount++;
    }
  }
  console.log(locale + ": translated " + translatedStrings + " text values across " + htmlCount + " HTML pages and " + jsonCount + " seed database.");
}
