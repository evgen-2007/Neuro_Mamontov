const API_BASE = "http://localhost:3000";
const TIMEOUT_MS = 5000;
class HttpError extends Error { constructor(status) { super("HTTP " + status); this.status = status; this.name = "HttpError"; } }
class NetworkError extends Error { constructor(message, cause) { super(message, { cause }); this.name = "NetworkError"; } }
class ParseError extends Error { constructor(message, cause) { super(message, { cause }); this.name = "ParseError"; } }
class NotFoundError extends Error { constructor(id) { super("Матеріал не знайдено: " + id); this.id = id; this.name = "NotFoundError"; } }
const sourceFromLocation = () => {
  const forced = new URLSearchParams(location.search).get("source");
  if (forced === "api" || forced === "mock") return forced;
  return location.hostname === "localhost" || location.hostname === "127.0.0.1" ? "api" : "mock";
};
const source = sourceFromLocation();
const sleep = (ms, signal) => new Promise((resolve, reject) => {
  if (signal?.aborted) { reject(signal.reason); return; }
  const timer = setTimeout(() => { signal?.removeEventListener("abort", abort); resolve(); }, ms);
  const abort = () => { clearTimeout(timer); reject(signal.reason || new DOMException("Скасовано", "AbortError")); };
  signal?.addEventListener("abort", abort, { once: true });
});
function isRetryable(error) {
  return error instanceof NetworkError || error instanceof DOMException && error.name === "TimeoutError" ||
    error instanceof HttpError && (error.status === 429 || error.status >= 500);
}
async function request(url, signal) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const controller = new AbortController();
    const abortParent = () => controller.abort(signal.reason);
    if (signal?.aborted) abortParent(); else signal?.addEventListener("abort", abortParent, { once: true });
    const timer = setTimeout(() => controller.abort(new DOMException("Час очікування минув", "TimeoutError")), TIMEOUT_MS);
    try {
      let response;
      try { response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } }); }
      catch (error) {
        if (controller.signal.aborted) throw controller.signal.reason || error;
        throw new NetworkError("Мережева помилка", error);
      }
      if (!response.ok) throw new HttpError(response.status);
      let text;
      try { text = await response.text(); }
      catch (error) { if (controller.signal.aborted) throw controller.signal.reason || error; throw new NetworkError("Не вдалося прочитати відповідь сервера", error); }
      try { return JSON.parse(text); } catch (error) { throw new ParseError("Некоректний JSON", error); }
    } catch (error) {
      if (signal?.aborted || attempt === 3 || !isRetryable(error)) throw error;
      await sleep(500 * 2 ** (attempt - 1) + Math.random() * 500, signal);
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abortParent);
    }
  }
  throw new Error("Недосяжний стан повтору");
}
async function createService() {
  if (source === "api") return {
    async list(query = "", signal) {
      const url = new URL("/diseases", API_BASE);
      const normalized = query.trim().toLocaleLowerCase("uk-UA").replace(/\s+/g, " ");
      if (normalized) url.searchParams.set("_where", JSON.stringify({ or: [{ title: { contains: normalized } }, { code: { contains: normalized } }, { category: { contains: normalized } }, { text: { contains: normalized } }] }));
      return request(url, signal);
    },
    async one(id, signal) { try { return await request(new URL("/diseases/" + encodeURIComponent(id), API_BASE), signal); } catch (error) { if (error instanceof HttpError && error.status === 404) throw new NotFoundError(id); throw error; } },
    async auxiliary(id, signal) { const url = new URL("/auxiliary", API_BASE); url.searchParams.set("diseaseId", id); return request(url, signal); }
  };
  return {
    async data(signal) { await sleep(450 + Math.random() * 650, signal); return request(new URL("api/db.json", document.baseURI), signal); },
    async list(query = "", signal) {
      const db = await this.data(signal); const q = query.trim().toLocaleLowerCase("uk-UA");
      return q ? db.diseases.filter(item => [item.title,item.code,item.category,item.text].some(value => value.toLocaleLowerCase("uk-UA").includes(q))) : db.diseases;
    },
    async one(id, signal) { const db = await this.data(signal); const item = db.diseases.find(value => value.id === id); if (!item) throw new NotFoundError(id); return item; },
    async auxiliary(id, signal) { const db = await this.data(signal); return db.auxiliary.filter(value => value.diseaseId === id); }
  };
}
function messageFor(error) {
  if (error instanceof NotFoundError) return "Матеріал не знайдено. Поверніться до каталогу.";
  if (error instanceof NetworkError) return "Не вдалося зв’язатися із сервером. Перевірте підключення.";
  if (error instanceof HttpError && (error.status === 429 || error.status >= 500)) return "Сервер тимчасово недоступний. Спробуйте ще раз.";
  if (error instanceof DOMException && error.name === "TimeoutError") return "Час очікування відповіді минув. Спробуйте ще раз.";
  if (error instanceof ParseError) return "Сервер повернув дані неправильного формату.";
  if (error instanceof HttpError) return "Помилка запиту (HTTP " + error.status + ").";
  return "Не вдалося завантажити дані. Спробуйте ще раз.";
}
function makeSkeletons(list) {
  list.replaceChildren(); list.setAttribute("aria-busy", "true");
  for (let i = 0; i < 6; i += 1) { const card = document.createElement("div"); card.className = "rest-skeleton"; card.setAttribute("aria-hidden", "true"); list.append(card); }
}
function renderList(list, items) {
  list.replaceChildren(); list.setAttribute("aria-busy", "false");
  for (const item of items) {
    const card = document.createElement("a"); card.className = "rest-disease-card"; card.href = item.url;
    const title = document.createElement("h3"); title.textContent = item.title;
    const text = document.createElement("p"); text.textContent = item.text;
    const code = document.createElement("span"); code.textContent = "МКХ-11: " + item.code;
    card.append(title, text, code);
    if (item.codeNote) { const note = document.createElement("small"); note.className = "rest-code-note"; note.textContent = item.codeNote; card.append(note); }
    list.append(card);
  }
}
async function initCatalog(root, service) {
  // The original catalog cards are authored HTML. REST only verifies and
  // attaches data to them; it must never rebuild, shorten, or restyle them.
  const sectionUrl = location.pathname.split("/").pop();
  const cards = [...root.querySelectorAll('a[href$=".html"]')];
  try {
    const items = await service.list();
    const byUrl = new Map(items.map(item => {
      const path = new URL(item.url, document.baseURI).pathname;
      return [decodeURI(path).replace(/\\/+$/, ""), item];
    }));
    let matched = 0;
    for (const card of cards) {
      const path = decodeURI(new URL(card.getAttribute("href"), document.baseURI).pathname).replace(/\\/+$/, "");
      const item = byUrl.get(path);
      if (!item || item.sectionUrl !== sectionUrl) continue;
      card.dataset.restDiseaseId = item.id;
      card.dataset.restRecordLoaded = "true";
      matched += 1;
    }
    root.dataset.restCatalogLoaded = "true";
    root.dataset.restCatalogCount = String(matched);
  } catch (error) {
    // Preserve every original card and its complete description on API failure.
    console.warn("REST-каталог недоступний; показано оригінальний HTML-каталог:", error);
    root.dataset.restCatalogFallback = "true";
  }
}
async function initDetails(root, service) {
  const id = new URLSearchParams(location.search).get("id") || "";
  const loading = root.querySelector("[data-details-loading]"), content = root.querySelector("[data-details-content]");
  const notFound = root.querySelector("[data-details-not-found]"), errorBox = root.querySelector("[data-details-error]");
  const retryButton = root.querySelector("[data-details-retry]");
  async function load() {
    loading.hidden = false; content.hidden = true; notFound.hidden = true; errorBox.hidden = true;
    try {
      const disease = await service.one(id);

      // A REST record contains catalog metadata, not the author's full article.
      // Always open the original disease page so its complete description,
      // illustrations, tables and established site layout remain visible.
      const articleUrl = new URL(disease.url, document.baseURI);
      if (articleUrl.origin !== location.origin) {
        throw new Error("Посилання на матеріал має вести на цей самий сайт.");
      }
      location.replace(articleUrl.href);
      return;

      const [auxiliary] = await Promise.allSettled([service.auxiliary(id)]);
      root.querySelector("[data-details-title]").textContent = disease.title;
      root.querySelector("[data-details-code]").textContent = "Код МКХ-11: " + disease.code;
      const codeNote = root.querySelector("[data-details-code-note]");
      if (codeNote) { codeNote.textContent = disease.codeNote || ""; codeNote.hidden = !disease.codeNote; }
      root.querySelector("[data-details-description]").textContent = disease.rawText;
      const auxList = root.querySelector("[data-details-aux]"); auxList.replaceChildren();
      if (auxiliary.status === "fulfilled") for (const record of auxiliary.value) { const li = document.createElement("li"); const heading = document.createElement("strong"); heading.textContent = record.title + ": "; li.append(heading, document.createTextNode(record.content)); auxList.append(li); }
      content.hidden = false;
    } catch (error) {
      if (error instanceof NotFoundError) notFound.hidden = false;
      else { console.error("Помилка завантаження матеріалу:", error); root.querySelector("[data-details-error-text]").textContent = messageFor(error); retryButton.hidden = false; errorBox.hidden = false; }
    } finally { loading.hidden = true; }
  }
  retryButton.addEventListener("click", load);
  await load();
}
async function syncExistingDetailPage(service) {
  const currentPath = decodeURI(location.pathname).replace(/\\/+$/, "");
  try {
    const diseases = await service.list();
    const disease = diseases.find(item => {
      const itemPath = new URL(item.url, document.baseURI).pathname;
      return decodeURI(itemPath).replace(/\\/+$/, "") === currentPath;
    });
    if (!disease) return;
    const article = document.querySelector("main article");
    if (!article) return;
    // Keep the author's complete HTML article and its original layout intact.
    // REST supplies only structured metadata; it never replaces the article body.
    article.dataset.restDiseaseId = disease.id;
    article.dataset.restRecordLoaded = "true";
    const codeBadge = [...article.querySelectorAll("span")].find(node =>
      node.textContent.trim().startsWith("МКХ-11:")
    );
    if (codeBadge && disease.code) {
      const prefix = codeBadge.textContent.trim().startsWith("МКХ-11: код")
        ? "МКХ-11: " : "МКХ-11: ";
      codeBadge.textContent = prefix + disease.code;
    }
  } catch (error) {
    // The original static page remains fully readable when the API is unavailable.
    console.warn("Не вдалося синхронізувати метадані REST для сторінки:", error);
  }
}
document.addEventListener("DOMContentLoaded", async () => {
  const service = await createService();
  const details = document.querySelector("[data-rest-details]");
  const pageName = location.pathname.split("/").pop();
  const catalogPages = new Set(["cerebrovascular.html", "demyelinating.html", "headache-epilepsy.html", "infectious.html", "neurodegenerative.html", "traumatic.html"]);
  if (catalogPages.has(pageName)) {
    const main = document.querySelector("main");
    if (main) await initCatalog(main, service);
  }
  if (details && new URLSearchParams(location.search).has("id")) { details.hidden = false; await initDetails(details, service); }
  else if (!catalogPages.has(pageName)) await syncExistingDetailPage(service);
});
