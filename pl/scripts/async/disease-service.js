import { delay } from "./delay.js";
import { ServiceError, NotFoundError } from "./errors.js";
import { isDisease, parseList, parseOne } from "./parse.js";

function normalize(value) {
  return String(value ?? "").toLocaleLowerCase("uk-UA").replace(/[–—−-]/g, "-").replace(/\s+/g, " ").trim();
}
function extractCode(text) {
  const match = String(text ?? "").match(/\b[0-9][A-Z0-9]{1,3}(?:[–—-][0-9A-Z]{2,4})?\b|\b[A-Z]{1,2}[0-9]{2,3}(?:[–—-][A-Z0-9]{2,4})?\b/);
  return match?.[0] ?? "";
}
export function createDiseaseService(options = {}) {
  const settings = {
    delayMs: Number.isFinite(options.delayMs) ? options.delayMs : 0,
    failureRate: Number.isFinite(options.failureRate) ? options.failureRate : 0,
    random: typeof options.random === "function" ? options.random : Math.random
  };
  let index = [];

  async function beforeRequest(signal) {
    if (settings.delayMs > 0) await delay(settings.delayMs, signal);
    if (signal?.aborted) throw signal.reason ?? new DOMException("Операцію скасовано", "AbortError");
    if (settings.random() < settings.failureRate) {
      throw new ServiceError("Тимчасова помилка завантаження. Спробуйте ще раз.");
    }
  }

  async function getPage(url, signal) {
    await beforeRequest(signal);
    let response;
    try {
      response = await fetch(url, { signal, headers: { Accept: "text/html" } });
    } catch (error) {
      if (signal?.aborted) throw signal.reason ?? error;
      throw new ServiceError("Не вдалося отримати сторінку довідника.");
    }
    if (!response.ok) throw new ServiceError("Сторінка недоступна (HTTP " + response.status + ").");
    return { url: response.url || url, html: await response.text() };
  }

  function setIndex(items) {
    const unique = new Map();
    // Пошукові записи формуються з HTML-сторінок і мають url, але не завжди окремий id.
    // URL є стабільним ідентифікатором такого запису.
    const candidates = Array.isArray(items)
      ? items.map(item => ({ ...item, id: item?.id || item?.url || "" }))
      : [];
    for (const item of parseList(candidates, isDisease)) {
      if (!unique.has(item.url)) unique.set(item.url, item);
    }
    index = [...unique.values()];
  }

  return {
    getPage,
    setIndex,
    async getDiseases(signal) {
      await beforeRequest(signal);
      return parseList(JSON.parse(JSON.stringify(index)), isDisease);
    },
    async searchDiseases(query, signal) {
      await beforeRequest(signal);
      const words = normalize(query).split(" ").filter(Boolean);
      const source = parseList(JSON.parse(JSON.stringify(index)), isDisease);
      if (words.length === 0) return source;
      return source.filter(item => {
        const searchable = normalize(item.text + " " + item.title + " " + item.code + " " + item.category);
        return words.every(word => searchable.includes(word));
      });
    },
    async getDiseasesByCategory(category, signal) {
      await beforeRequest(signal);
      const target = normalize(category);
      return parseList(JSON.parse(JSON.stringify(index)), isDisease)
        .filter(item => normalize(item.category) === target);
    },
    async getDisease(id, signal) {
      const indexed = index.find(item => item.id === id || item.url === id || item.url.endsWith("/" + id));
      const url = indexed?.url ?? id;
      if (!url || typeof url !== "string") throw new NotFoundError(String(id));
      let page;
      try {
        page = await getPage(url, signal);
      } catch (error) {
        if (error instanceof ServiceError && error.message.includes("HTTP 404")) throw new NotFoundError(id);
        throw error;
      }
      const doc = new DOMParser().parseFromString(page.html, "text/html");
      const main = doc.querySelector("main") ?? doc.body;
      if (!main) throw new NotFoundError(id);
      const title = main.querySelector("h1")?.textContent?.trim() ||
        doc.querySelector("title")?.textContent?.trim() || indexed?.title || "";
      const rawText = (main.textContent ?? "").replace(/\s+/g, " ").trim();
      if (!rawText) throw new NotFoundError(id);
      const disease = {
        id: indexed?.id ?? page.url,
        url: page.url,
        title,
        code: indexed?.code ?? extractCode(rawText),
        category: indexed?.category ?? "",
        sectionUrl: indexed?.sectionUrl ?? page.url,
        text: normalize(title + " " + rawText),
        rawText,
        contentHtml: main.innerHTML
      };
      return parseOne(disease, value => isDisease(value) && typeof value.contentHtml === "string");
    }
  };
}
