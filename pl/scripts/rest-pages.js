const API_BASE = "http://localhost:3000";
const TIMEOUT_MS = 5000;
const SITE_ROOT = new URL("../", import.meta.url);

class HttpError extends Error {
  constructor(status) { super("HTTP " + status); this.status = status; this.name = "HttpError"; }
}
class NetworkError extends Error {
  constructor(message, cause) { super(message, { cause }); this.name = "NetworkError"; }
}
class ParseError extends Error {
  constructor(message, cause) { super(message, { cause }); this.name = "ParseError"; }
}
class NotFoundError extends Error {
  constructor(id) { super("Nie znaleziono materiału: " + id); this.id = id; this.name = "NotFoundError"; }
}

function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isDisease(value) {
  return isRecord(value) &&
    ["id", "url", "title", "code", "category", "sectionUrl", "text", "rawText"]
      .every(key => typeof value[key] === "string" && value[key].trim().length > 0);
}
function isAuxiliary(value) {
  return isRecord(value) &&
    ["id", "diseaseId", "title", "content"]
      .every(key => typeof value[key] === "string");
}
function parseList(value, guard, label) {
  if (!Array.isArray(value) || !value.every(guard)) {
    throw new ParseError("Serwer zwrócił nieprawidłową listę: " + label);
  }
  return value;
}
function parseOne(value, guard, label) {
  if (!guard(value)) throw new ParseError("Serwer zwrócił nieprawidłowy rekord: " + label);
  return value;
}
function parseDatabase(value) {
  if (!isRecord(value)) throw new ParseError("Plik danych lokalnych ma nieprawidłowy format");
  return {
    diseases: parseList(value.diseases, isDisease, "diseases"),
    auxiliary: parseList(value.auxiliary, isAuxiliary, "auxiliary")
  };
}

const sourceFromLocation = () => {
  const forced = new URLSearchParams(location.search).get("source");
  if (forced === "api" || forced === "mock") return forced;
  return location.hostname === "localhost" || location.hostname === "127.0.0.1" ? "api" : "mock";
};
const source = sourceFromLocation();

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason || new DOMException("Anulowano", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, ms);
    const abort = () => {
      clearTimeout(timer);
      reject(signal?.reason || new DOMException("Anulowano", "AbortError"));
    };
    signal?.addEventListener("abort", abort, { once: true });
  });
}
function isRetryable(error) {
  return error instanceof NetworkError ||
    error instanceof DOMException && error.name === "TimeoutError" ||
    error instanceof HttpError && (error.status === 429 || error.status >= 500);
}
async function request(url, parentSignal) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    if (parentSignal?.aborted) {
      throw parentSignal.reason || new DOMException("Anulowano", "AbortError");
    }
    const controller = new AbortController();
    const abortParent = () => controller.abort(parentSignal.reason);
    parentSignal?.addEventListener("abort", abortParent, { once: true });
    const timer = setTimeout(() => {
      controller.abort(new DOMException("Przekroczono limit czasu", "TimeoutError"));
    }, TIMEOUT_MS);

    try {
      let response;
      try {
        response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: "application/json" }
        });
      } catch (error) {
        if (controller.signal.aborted) throw controller.signal.reason || error;
        throw new NetworkError("Błąd sieci", error);
      }
      if (!response.ok) throw new HttpError(response.status);

      let body;
      try {
        body = await response.text();
      } catch (error) {
        if (controller.signal.aborted) throw controller.signal.reason || error;
        throw new NetworkError("Nie udało się odczytać odpowiedzi serwera", error);
      }
      try {
        return JSON.parse(body);
      } catch (error) {
        throw new ParseError("Serwer zwrócił nieprawidłowy JSON", error);
      }
    } catch (error) {
      if (parentSignal?.aborted || attempt === 3 || !isRetryable(error)) throw error;
      await sleep(500 * 2 ** (attempt - 1) + Math.random() * 500, parentSignal);
    } finally {
      clearTimeout(timer);
      parentSignal?.removeEventListener("abort", abortParent);
    }
  }
  throw new Error("Nieosiągalny stan ponowienia");
}

function normalizePath(value, base = SITE_ROOT) {
  const path = new URL(value, base).pathname;
  return decodeURI(path).replace(/\/+$/, "");
}
function normalizeQuery(value) {
  return value.trim().toLocaleLowerCase("uk-UA").replace(/\s+/g, " ");
}
function messageFor(error) {
  if (error instanceof NotFoundError) return "Nie znaleziono materiału.";
  if (error instanceof NetworkError) return "Nie udało się połączyć z serwerem.";
  if (error instanceof HttpError && (error.status === 429 || error.status >= 500)) return "Serwer jest tymczasowo niedostępny.";
  if (error instanceof DOMException && error.name === "TimeoutError") return "Przekroczono limit czasu odpowiedzi.";
  if (error instanceof ParseError) return "Serwer zwrócił dane w nieprawidłowym formacie.";
  if (error instanceof HttpError) return "Błąd żądania (HTTP " + error.status + ").";
  return "Nie udało się załadować danych.";
}

async function createService() {
  if (source === "api") {
    return {
      async list(query = "", signal) {
        const url = new URL("/diseases", API_BASE);
        const normalized = normalizeQuery(query);
        if (normalized) {
          url.searchParams.set("_where", JSON.stringify({
            or: [
              { title: { contains: normalized } },
              { code: { contains: normalized } },
              { category: { contains: normalized } },
              { text: { contains: normalized } }
            ]
          }));
        }
        return parseList(await request(url, signal), isDisease, "diseases");
      },
      async one(id, signal) {
        try {
          return parseOne(
            await request(new URL("/diseases/" + encodeURIComponent(id), API_BASE), signal),
            isDisease,
            "disease"
          );
        } catch (error) {
          if (error instanceof HttpError && error.status === 404) throw new NotFoundError(id);
          throw error;
        }
      },
      async auxiliary(id, signal) {
        const url = new URL("/auxiliary", API_BASE);
        url.searchParams.set("diseaseId", id);
        return parseList(await request(url, signal), isAuxiliary, "auxiliary");
      }
    };
  }

  async function database(signal) {
    return parseDatabase(await request(new URL("api/db.json", SITE_ROOT), signal));
  }
  return {
    async list(query = "", signal) {
      const db = await database(signal);
      const q = normalizeQuery(query);
      if (!q) return db.diseases;
      return db.diseases.filter(item =>
        [item.title, item.code, item.category, item.text]
          .some(value => value.toLocaleLowerCase("uk-UA").includes(q))
      );
    },
    async one(id, signal) {
      const db = await database(signal);
      const item = db.diseases.find(value => value.id === id);
      if (!item) throw new NotFoundError(id);
      return parseOne(item, isDisease, "disease");
    },
    async auxiliary(id, signal) {
      const db = await database(signal);
      return db.auxiliary.filter(value => value.diseaseId === id);
    }
  };
}

function addCatalogStyles() {
  if (document.getElementById("rest-catalog-styles")) return;
  const style = document.createElement("style");
  style.id = "rest-catalog-styles";
  style.textContent = `
    .rest-catalog-toolbar {
      display:flex; flex-wrap:wrap; align-items:end; gap:12px;
      margin:0 0 18px; padding:16px;
      border:1px solid rgba(148,163,184,.32); border-radius:14px;
      background:rgba(127,127,127,.055);
    }
    .rest-catalog-search-field { display:flex; flex:1 1 320px; flex-direction:column; gap:6px; }
    .rest-catalog-search-field label { font-weight:600; }
    .rest-catalog-search-field input {
      box-sizing:border-box; width:100%; min-height:44px; padding:10px 13px;
      border:1px solid rgba(148,163,184,.55); border-radius:10px;
      background:var(--input-bg, transparent); color:inherit; font:inherit;
    }
    .rest-catalog-toolbar button, .rest-catalog-status button {
      min-height:42px; padding:9px 14px; border:1px solid rgba(148,163,184,.55);
      border-radius:10px; background:rgba(127,127,127,.10); color:inherit;
      font:inherit; cursor:pointer;
    }
    .rest-catalog-status {
      margin:0 0 16px; padding:10px 13px; border-radius:10px;
      border:1px solid rgba(148,163,184,.35); color:inherit;
    }
    .rest-catalog-status[hidden], .rest-skeleton[hidden] { display:none !important; }
    .rest-catalog-status button { margin-left:10px; }
    .rest-skeleton {
      min-height:150px; border-radius:14px;
      background:linear-gradient(100deg, rgba(148,163,184,.10) 20%, rgba(148,163,184,.25) 38%, rgba(148,163,184,.10) 56%);
      background-size:220% 100%; animation:rest-skeleton-loading 1.25s ease-in-out infinite;
    }
    @keyframes rest-skeleton-loading { to { background-position-x:-220%; } }
    @media (prefers-reduced-motion: reduce) { .rest-skeleton { animation:none; } }
    .rest-auxiliary-panel {
      margin:28px 0; padding:20px; border:1px solid rgba(148,163,184,.35);
      border-radius:14px; background:rgba(127,127,127,.055); color:inherit;
    }
    .rest-auxiliary-panel h2 { margin-top:0; }
    .rest-auxiliary-item + .rest-auxiliary-item {
      margin-top:14px; padding-top:14px; border-top:1px solid rgba(148,163,184,.28);
    }
    .rest-auxiliary-item h3 { margin:0 0 6px; }
    .rest-auxiliary-item p { margin:0; }
  `;
  document.head.append(style);
}

function createCatalogControls(root) {
  const toolbar = document.createElement("div");
  toolbar.className = "rest-catalog-toolbar";
  toolbar.setAttribute("role", "search");

  const field = document.createElement("div");
  field.className = "rest-catalog-search-field";
  const label = document.createElement("label");
  label.textContent = "Szukaj w katalogu";
  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = "Nazwa, kod ICD-11 lub słowo kluczowe";
  input.autocomplete = "off";
  input.setAttribute("aria-label", "Szukaj chorób według nazwy, kodu lub opisu");
  label.htmlFor = "restCatalogSearch";
  input.id = "restCatalogSearch";
  field.append(label, input);

  const clearButton = document.createElement("button");
  clearButton.type = "button";
  clearButton.textContent = "Wyczyść wyszukiwanie";
  clearButton.hidden = true;
  toolbar.append(field, clearButton);

  const status = document.createElement("div");
  status.className = "rest-catalog-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.hidden = true;
  const message = document.createElement("span");
  const retryButton = document.createElement("button");
  retryButton.type = "button";
  retryButton.textContent = "Ponów";
  retryButton.hidden = true;
  status.append(message, retryButton);

  const firstSection = root.querySelector(".catalog-section");
  root.insertBefore(toolbar, firstSection || root.firstChild);
  root.insertBefore(status, firstSection || root.firstChild);
  return { input, clearButton, status, message, retryButton };
}

async function initCatalog(root, service) {
  addCatalogStyles();
  const grids = [...root.querySelectorAll(".catalog-grid")];
  const cards = grids.flatMap(grid => [...grid.querySelectorAll('a[href$=".html"]')]);
  if (!cards.length) return;

  const skeletons = grids.map(grid => {
    const count = Math.max(1, grid.querySelectorAll('a[href$=".html"]').length);
    const nodes = [];
    for (let i = 0; i < count; i += 1) {
      const skeleton = document.createElement("div");
      skeleton.className = "rest-skeleton";
      skeleton.setAttribute("aria-hidden", "true");
      grid.append(skeleton);
      nodes.push(skeleton);
    }
    return nodes;
  });
  const controls = createCatalogControls(root);
  const pageName = location.pathname.split("/").pop();
  let activeController = null;
  let debounceTimer = null;

  function setSkeletons(visible) {
    for (const group of skeletons) for (const node of group) node.hidden = !visible;
    for (const grid of grids) grid.setAttribute("aria-busy", visible ? "true" : "false");
  }
  function showStatus(text, mode) {
    controls.message.textContent = text;
    controls.retryButton.hidden = mode !== "error";
    controls.clearButton.hidden = mode !== "empty";
    controls.status.hidden = false;
  }

  async function load(query = "") {
    if (activeController) activeController.abort();
    const controller = new AbortController();
    activeController = controller;
    const normalized = normalizeQuery(query);

    setSkeletons(true);
    cards.forEach(card => { card.hidden = true; });
    controls.status.hidden = true;
    controls.retryButton.hidden = true;
    controls.clearButton.hidden = true;
    root.setAttribute("aria-busy", "true");

    try {
      const items = await service.list(query, controller.signal);
      if (controller.signal.aborted) return;
      const sectionItems = items.filter(item => item.sectionUrl === pageName);
      const byUrl = new Map(sectionItems.map(item => [normalizePath(item.url), item]));
      let visibleCount = 0;

      for (const card of cards) {
        const item = byUrl.get(normalizePath(card.getAttribute("href"), location.href));
        if (item) {
          card.dataset.restDiseaseId = item.id;
          card.dataset.restRecordLoaded = "true";
          card.hidden = false;
          visibleCount += 1;
        } else {
          card.hidden = true;
        }
      }

      setSkeletons(false);
      root.setAttribute("aria-busy", "false");
      root.dataset.restCatalogLoaded = "true";
      root.dataset.restCatalogCount = String(visibleCount);
      root.dataset.restCatalogSource = source;

      if (visibleCount === 0 && normalized) {
        showStatus("Nie znaleziono wyników dla „" + query.trim() + "”.", "empty");
      } else {
        controls.status.hidden = true;
        controls.clearButton.hidden = !normalized;
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      setSkeletons(false);
      root.setAttribute("aria-busy", "false");
      root.dataset.restCatalogFallback = "true";
      cards.forEach(card => { card.hidden = false; });
      showStatus(messageFor(error) + " Wyświetlono pełny katalog lokalny.", "error");
    }
  }

  controls.input.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => load(controls.input.value), 300);
  });
  controls.retryButton.addEventListener("click", () => load(controls.input.value));
  controls.clearButton.addEventListener("click", () => {
    controls.input.value = "";
    controls.input.focus();
    load("");
  });

  await load("");
}

async function initDetails(root, service) {
  const id = new URLSearchParams(location.search).get("id") || "";
  const loading = root.querySelector("[data-details-loading]");
  const content = root.querySelector("[data-details-content]");
  const notFound = root.querySelector("[data-details-not-found]");
  const errorBox = root.querySelector("[data-details-error]");
  const retryButton = root.querySelector("[data-details-retry]");

  async function load() {
    loading.hidden = false;
    content.hidden = true;
    notFound.hidden = true;
    errorBox.hidden = true;
    retryButton.hidden = true;
    try {
      const disease = await service.one(id);
      const articleUrl = new URL(disease.url, SITE_ROOT);
      if (articleUrl.origin !== location.origin) {
        throw new Error("Link do materiału musi prowadzić do tej samej witryny.");
      }
      location.replace(articleUrl.href);
    } catch (error) {
      if (error instanceof NotFoundError) {
        notFound.hidden = false;
      } else {
        root.querySelector("[data-details-error-text]").textContent = messageFor(error);
        retryButton.hidden = false;
        errorBox.hidden = false;
      }
    } finally {
      loading.hidden = true;
    }
  }
  retryButton.addEventListener("click", load);
  await load();
}

function renderAuxiliary(article, records) {
  const existing = article.parentElement.querySelector("[data-rest-auxiliary]");
  if (!records.length) {
    existing?.remove();
    return;
  }

  const panel = existing || document.createElement("section");
  panel.className = "rest-auxiliary-panel";
  panel.dataset.restAuxiliary = "true";
  const heading = document.createElement("h2");
  heading.textContent = "Dodatkowe informacje";
  panel.replaceChildren(heading);

  for (const record of records) {
    const item = document.createElement("div");
    item.className = "rest-auxiliary-item";
    const title = document.createElement("h3");
    title.textContent = record.title;
    const text = document.createElement("p");
    text.textContent = record.content;
    item.append(title, text);
    panel.append(item);
  }
  article.after(panel);
}

async function syncExistingDetailPage(service) {
  const currentPath = normalizePath(location.pathname, SITE_ROOT);
  try {
    const diseases = await service.list();
    const disease = diseases.find(item => normalizePath(item.url) === currentPath);
    if (!disease) return;
    const article = document.querySelector("main article");
    if (!article) return;
    article.dataset.restDiseaseId = disease.id;
    article.dataset.restRecordLoaded = "true";

    const codeBadge = [...article.querySelectorAll("span")].find(node =>
      node.textContent.trim().startsWith("ICD-11:")
    );
    if (codeBadge && disease.code) codeBadge.textContent = "ICD-11: " + disease.code;

    try {
      addCatalogStyles();
      const auxiliary = await service.auxiliary(disease.id);
      renderAuxiliary(article, auxiliary);
    } catch (error) {
      console.warn("Dodatkowe materiały REST są tymczasowo niedostępne:", error);
    }
  } catch (error) {
    console.warn("Nie udało się zsynchronizować metadanych REST; zapisany artykuł pozostawiono bez zmian:", error);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const service = await createService();
  const details = document.querySelector("[data-rest-details]");
  const pageName = location.pathname.split("/").pop();
  const catalogPages = new Set([
    "cerebrovascular.html",
    "demyelinating.html",
    "headache-epilepsy.html",
    "infectious.html",
    "neurodegenerative.html",
    "traumatic.html"
  ]);

  if (catalogPages.has(pageName)) {
    const main = document.querySelector("main");
    if (main) await initCatalog(main, service);
  }
  if (details && new URLSearchParams(location.search).has("id")) {
    details.hidden = false;
    await initDetails(details, service);
  } else if (!catalogPages.has(pageName)) {
    await syncExistingDetailPage(service);
  }
});
