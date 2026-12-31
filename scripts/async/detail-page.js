import { createDiseaseService } from "./service-factory.js";
import { loadDetails } from "./details-loader.js";
import { withTimeout } from "./latest-request.js";
import { NotFoundError } from "./errors.js";
import { formatDateUk, formatPriceUah, formatQuantity, createCatalogCardElement } from "../catalog-render.js";

function buildRows(item) {
  return [
    ["Ідентифікатор (id)", item.id],
    ["Код за МКХ-11", item.icdCode],
    ["Категорія", item.category],
    ["Оцінка кількості випадків", formatQuantity(item.casesCount)],
    ["Неврологічний тягар (DALYs, млн)", formatQuantity(item.dalysMillions)],
    ["Орієнтовний базовий пакет", formatPriceUah(item.estimatedCostUah)],
    ["Дата оновлення", formatDateUk(item.updatedAt)]
  ];
}
function createCard(item, template) {
  return createCatalogCardElement(item, template);
}
function renderReviews(container, reviews) {
  container.replaceChildren();
  if (reviews === null) { container.textContent = "Відгуки тимчасово недоступні"; return; }
  if (reviews.length === 0) { container.textContent = "Відгуків поки немає"; return; }
  for (const review of reviews) {
    const article = document.createElement("article");
    article.className = "review-card";
    const heading = document.createElement("h3");
    heading.textContent = review.author + " — " + review.role;
    const rating = document.createElement("p");
    rating.textContent = "Оцінка: " + "★".repeat(review.rating);
    const body = document.createElement("p");
    body.textContent = review.text;
    const date = document.createElement("time");
    date.dateTime = review.createdAt;
    date.textContent = formatDateUk(review.createdAt);
    article.append(heading, rating, body, date);
    container.append(article);
  }
}
async function init() {
  const startedAt = performance.now();
  const id = new URLSearchParams(window.location.search).get("id") ?? "";
  const content = document.getElementById("detailContent");
  const notFound = document.getElementById("detailNotFound");
  const loading = document.getElementById("detailLoading");
  const error = document.getElementById("detailError");
  const related = document.getElementById("relatedDiseases");
  const reviews = document.getElementById("detailReviews");
  if (!content || !notFound || !loading || !error || !related || !reviews) return;

  const service = createDiseaseService();
  try {
    loading.hidden = false;
    content.hidden = true;
    const data = await withTimeout(signal => loadDetails(service, id, signal), 5000);
    loading.hidden = true;
    content.hidden = false;
    document.title = data.disease.title + " (" + data.disease.icdCode + ") — НейроДовідник";
    document.getElementById("detailTitle").textContent = data.disease.title;
    document.getElementById("detailCategory").textContent = data.disease.category;
    const image = document.getElementById("detailImage");
    image.src = data.disease.image;
    image.alt = data.disease.title;
    document.getElementById("detailSummary").textContent = data.disease.summary;
    document.getElementById("detailDescription").textContent = data.disease.description;
    const tbody = document.getElementById("detailSpecsBody");
    tbody.replaceChildren();
    for (const [label, value] of buildRows(data.disease)) {
      const row = document.createElement("tr");
      const th = document.createElement("th");
      const td = document.createElement("td");
      th.scope = "row";
      th.textContent = label;
      td.textContent = String(value);
      row.append(th, td);
      tbody.append(row);
    }
    renderReviews(reviews, data.reviews);
    const template = document.getElementById("relatedCardTemplate");
    related.replaceChildren();
    if (template) for (const item of data.related) related.append(createCard(item, template));
  } catch (cause) {
    loading.hidden = true;
    if (cause instanceof DOMException && cause.name === "AbortError") return;
    if (cause instanceof NotFoundError) { notFound.hidden = false; return; }
    console.error("Помилка завантаження сторінки деталей:", cause);
    error.hidden = false;
    error.textContent = cause?.name === "TimeoutError"
      ? "Час очікування минув. Спробуйте оновити сторінку."
      : "Не вдалося завантажити інформацію. Спробуйте пізніше.";
  } finally {
    console.log("Час завантаження сторінки деталей:", Math.round(performance.now() - startedAt), "мс");
  }
}
document.addEventListener("DOMContentLoaded", () => { void init(); });
