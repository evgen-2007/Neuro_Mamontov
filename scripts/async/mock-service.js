import { CATALOG_ITEMS } from "../catalog-data.js";
import { REVIEWS_DATA } from "./reviews-data.js";
import { ServiceError, NotFoundError } from "./errors.js";
import { delay } from "./delay.js";
import { isDisease, isReview, parseList, parseOne } from "./parse.js";

export const DEFAULT_MOCK_OPTIONS = { minDelay: 300, maxDelay: 1200, failureRate: 0, random: Math.random };
export function readMockOptions(search) {
  const params = new URLSearchParams(search);
  const options = { ...DEFAULT_MOCK_OPTIONS };
  const delayValue = params.get("delay");
  const failureValue = params.get("failureRate");
  if (delayValue !== null && delayValue.trim() !== "") {
    const parsed = Number(delayValue);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 60000) options.delay = parsed;
  }
  if (failureValue !== null && failureValue.trim() !== "") {
    const parsed = Number(failureValue);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) options.failureRate = parsed;
  }
  return options;
}
function cloneJson(value) { return JSON.parse(JSON.stringify(value)); }
export function createMockService(options = DEFAULT_MOCK_OPTIONS) {
  async function beforeRequest(signal) {
    const ms = options.delay ?? options.minDelay + options.random() * (options.maxDelay - options.minDelay);
    await delay(ms, signal);
    if (options.random() < options.failureRate) throw new ServiceError("Імітована помилка сервісу. Спробуйте ще раз.");
  }
  return {
    async getDiseases(signal) {
      await beforeRequest(signal);
      return parseList(cloneJson(CATALOG_ITEMS), isDisease);
    },
    async getDisease(id, signal) {
      await beforeRequest(signal);
      const found = CATALOG_ITEMS.find(item => item.id === id);
      if (!found) throw new NotFoundError(id);
      return parseOne(cloneJson(found), isDisease);
    },
    async getDiseasesByCategory(category, signal) {
      await beforeRequest(signal);
      return parseList(cloneJson(CATALOG_ITEMS.filter(item => item.category === category)), isDisease);
    },
    async searchDiseases(query, signal) {
      await beforeRequest(signal);
      const normalized = query.trim().toLocaleLowerCase("uk-UA");
      const found = normalized ? CATALOG_ITEMS.filter(item =>
        [item.title, item.icdCode, item.category, item.summary].some(field => field.toLocaleLowerCase("uk-UA").includes(normalized))
      ) : CATALOG_ITEMS;
      return parseList(cloneJson(found), isDisease);
    },
    async getReviews(id, signal) {
      await beforeRequest(signal);
      return parseList(cloneJson(REVIEWS_DATA.filter(review => review.diseaseId === id)), isReview);
    }
  };
}
