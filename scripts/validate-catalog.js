import { readFile, access } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
let databaseText;
try {
  databaseText = await readFile(resolve(root, "api/db.json"), "utf8");
} catch {
  databaseText = await readFile(resolve(root, "api/db.seed.json"), "utf8");
}
const database = JSON.parse(databaseText);
const expected = {
  "cerebrovascular.html": 15,
  "demyelinating.html": 7,
  "headache-epilepsy.html": 7,
  "infectious.html": 16,
  "neurodegenerative.html": 17,
  "traumatic.html": 6
};
if (!Array.isArray(database.diseases)) throw new Error("api/db.json: diseases має бути масивом");
if (database.diseases.length !== 68) throw new Error(`Очікувалося 68 захворювань, отримано ${database.diseases.length}`);
const ids = new Set();
const reviewDates = new Set();
const counts = Object.create(null);
for (const disease of database.diseases) {
  for (const key of ["id", "url", "title", "code", "category", "sectionUrl", "text", "rawText"]) {
    if (typeof disease[key] !== "string" || !disease[key].trim()) throw new Error(`Некоректне поле ${key} у ${disease.id ?? "невідомого запису"}`);
  }
  if (ids.has(disease.id)) throw new Error("Повторний id: " + disease.id);
  ids.add(disease.id);
  if (typeof disease.reviewedAt === "string") reviewDates.add(disease.reviewedAt);
  counts[disease.sectionUrl] = (counts[disease.sectionUrl] || 0) + 1;
  await access(resolve(root, disease.url));
}
for (const [section, count] of Object.entries(expected)) {
  if (counts[section] !== count) throw new Error(`Для ${section}: очікувалося ${count}, отримано ${counts[section] ?? 0}`);
  await access(resolve(root, section));
}
if (reviewDates.size < 3) throw new Error("Початкові дані мають містити щонайменше три різні дати перевірки");
if (!Array.isArray(database.auxiliary)) throw new Error("auxiliary має бути масивом");
for (const item of database.auxiliary) {
  if (!ids.has(item.diseaseId)) throw new Error("Допоміжний запис посилається на відсутнє захворювання: " + item.diseaseId);
}
console.log("Каталог перевірено: 68 захворювань, 6 розділів, щонайменше три дати перевірки, усі сторінки існують, id унікальні.");
