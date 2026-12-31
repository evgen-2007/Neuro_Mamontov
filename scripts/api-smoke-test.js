const BASE_URL = "http://127.0.0.1:3000";

function assert(condition, message) {
  if (!condition) throw new Error("API integration check failed: " + message);
}

async function get(path) {
  const response = await fetch(new URL(path, BASE_URL), {
    headers: { Accept: "application/json" }
  });
  return response;
}

async function run() {
  const collectionResponse = await get("/diseases");
  assert(collectionResponse.status === 200, "collection responds with HTTP 200");
  assert(collectionResponse.headers.get("content-type")?.includes("application/json"), "collection uses JSON content type");
  const cors = collectionResponse.headers.get("access-control-allow-origin");
  assert(cors === "*" || cors !== null, "CORS response header is present");
  const collection = await collectionResponse.json();
  assert(Array.isArray(collection) && collection.length === 68, "collection contains all 68 diseases");
  console.log("✓ GET /diseases — 68 records; JSON and CORS headers");
  const pageResponse = await get("/diseases?_page=1&_limit=6");
  const page = await pageResponse.json();
  assert(pageResponse.status === 200, "paginated endpoint responds with HTTP 200");
  assert(Array.isArray(page.data) && page.data.length === 6 && page.page === 1 && page.total === 68,
    "paginated endpoint returns a Page object with six items and totals");
  console.log("✓ GET /diseases?_page=1&_limit=6 — Page object with six records");

  const singleResponse = await get("/diseases/ischemic-stroke");
  assert(singleResponse.status === 200, "single item responds with HTTP 200");
  const single = await singleResponse.json();
  assert(single.id === "ischemic-stroke", "single item has the expected id");
  console.log("✓ GET /diseases/ischemic-stroke — one matching record");

  const missingResponse = await get("/diseases/x9");
  assert(missingResponse.status === 404, "missing item responds with HTTP 404");
  console.log("✓ GET /diseases/x9 — HTTP 404");

  const category = "Гострі порушення мозкового кровообігу";
  const categoryResponse = await get("/diseases?category=" + encodeURIComponent(category));
  assert(categoryResponse.status === 200, "category filter responds with HTTP 200");
  const categoryItems = await categoryResponse.json();
  assert(Array.isArray(categoryItems) && categoryItems.length === 5, "category filter returns five matching records");
  assert(categoryItems.every(item => item.category === category), "category filter returns only the requested category");
  console.log("✓ GET /diseases?category=… — 5 matching records");

  const where = {
    or: [
      { title: { contains: "інсульт" } },
      { code: { contains: "8B11" } }
    ]
  };
  const whereResponse = await get("/diseases?" + new URLSearchParams({ _where: JSON.stringify(where) }));
  assert(whereResponse.status === 200, "_where query responds with HTTP 200");
  const whereItems = await whereResponse.json();
  assert(Array.isArray(whereItems) && whereItems.length > 0, "_where OR/contains query returns results");
  assert(whereItems.some(item => item.code === "8B11" || item.title.toLocaleLowerCase("uk-UA").includes("інсульт")),
    "_where OR/contains query includes a matching record");
  console.log("✓ GET /diseases?_where=… — OR with contains");

  const auxiliaryResponse = await get("/auxiliary?diseaseId=ischemic-stroke");
  assert(auxiliaryResponse.status === 200, "auxiliary endpoint responds with HTTP 200");
  const auxiliary = await auxiliaryResponse.json();
  assert(Array.isArray(auxiliary) && auxiliary.length === 2, "ischemic stroke has two auxiliary records");
  assert(auxiliary.every(item => item.diseaseId === "ischemic-stroke"), "auxiliary records belong to the requested disease");
  console.log("✓ GET /auxiliary?diseaseId=ischemic-stroke — 2 records");

  console.log("Успішно виконано 7 інтеграційних перевірок REST API.");
}

await run();
