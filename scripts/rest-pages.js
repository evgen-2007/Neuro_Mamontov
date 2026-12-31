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
  const list = root.querySelector("[data-rest-list]"), search = root.querySelector("[data-rest-search]");
  const empty = root.querySelector("[data-rest-empty]"), errorBox = root.querySelector("[data-rest-error]");
  const errorText = root.querySelector("[data-rest-error-text]"), retryButton = root.querySelector("[data-rest-retry]");
  const resetButton = root.querySelector("[data-rest-reset]");
  let query = "", controller = null, currentRun = 0;
  async function load() {
    const run = ++currentRun; controller?.abort(); controller = new AbortController();
    empty.hidden = true; errorBox.hidden = true; makeSkeletons(list);
    try {
      const fetchedItems = await service.list(query, controller.signal);
      const sectionUrl = root.dataset.restCategory || "";
      const items = sectionUrl ? fetchedItems.filter(item => item.sectionUrl === sectionUrl) : fetchedItems;
      if (run !== currentRun) return;
      if (!items.length) { list.replaceChildren(); list.setAttribute("aria-busy","false"); empty.hidden = false; root.querySelector("[data-rest-empty-text]").textContent = query ? "За запитом «" + query + "» нічого не знайдено." : "Каталог порожній."; return; }
      renderList(list, items);
    } catch (error) {
      if (controller.signal.aborted || run !== currentRun) return;
      console.error("Помилка завантаження каталогу:", error);
      list.replaceChildren(); list.setAttribute("aria-busy","false"); errorText.textContent = messageFor(error);
      retryButton.hidden = !(error instanceof NetworkError || error instanceof HttpError && (error.status === 429 || error.status >= 500) || error instanceof DOMException && error.name === "TimeoutError");
      errorBox.hidden = false;
    }
  }
  let debounce;
  search.addEventListener("input", () => { clearTimeout(debounce); query = search.value; controller?.abort(); debounce = setTimeout(load, 250); });
  retryButton.addEventListener("click", load);
  resetButton.addEventListener("click", () => { search.value = ""; query = ""; load(); });
  await load();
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
  const catalog = document.querySelector("[data-rest-catalog]");
  const details = document.querySelector("[data-rest-details]");
  if (catalog) { document.body.classList.add("rest-catalog-active"); await initCatalog(catalog, service); }
  if (details && new URLSearchParams(location.search).has("id")) { details.hidden = false; await initDetails(details, service); }
  else if (!catalog) await syncExistingDetailPage(service);
});
