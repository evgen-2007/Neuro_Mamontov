import type { Disease } from "./types/disease.js";
import type { Review } from "./types/review.js";
import type { DiseaseService } from "./disease-service.js";
import { ServiceError, NotFoundError } from "./errors.js";
import { delay } from "./delay.js";
import { isDisease, isReview, parseList, parseOne } from "./parse.js";

export interface MockOptions {
  minDelay: number;
  maxDelay: number;
  delay?: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelay: 300, maxDelay: 1200, failureRate: 0, random: Math.random
};

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const options: MockOptions = { ...DEFAULT_MOCK_OPTIONS };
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

function cloneJson(value: unknown): unknown {
  const serialized = JSON.stringify(value);
  if (serialized === undefined) throw new TypeError("Неможливо серіалізувати дані");
  const parsed: unknown = JSON.parse(serialized);
  return parsed;
}

export function createMockService(
  diseases: readonly Disease[],
  reviews: readonly Review[],
  options: MockOptions = DEFAULT_MOCK_OPTIONS
): DiseaseService {
  async function beforeRequest(signal?: AbortSignal): Promise<void> {
    const randomDelay = options.delay ??
      options.minDelay + options.random() * (options.maxDelay - options.minDelay);
    await delay(randomDelay, signal);
    if (options.random() < options.failureRate) {
      throw new ServiceError("Імітована помилка сервісу. Спробуйте ще раз.");
    }
  }

  return {
    async getDiseases(signal?: AbortSignal): Promise<Disease[]> {
      await beforeRequest(signal);
      return parseList(cloneJson(diseases), isDisease);
    },
    async getDisease(id: string, signal?: AbortSignal): Promise<Disease> {
      await beforeRequest(signal);
      const found = diseases.find((disease) => disease.id === id);
      if (!found) throw new NotFoundError(id);
      return parseOne(cloneJson(found), isDisease);
    },
    async getDiseasesByCategory(category: string, signal?: AbortSignal): Promise<Disease[]> {
      await beforeRequest(signal);
      return parseList(cloneJson(diseases.filter((disease) => disease.category === category)), isDisease);
    },
    async searchDiseases(query: string, signal?: AbortSignal): Promise<Disease[]> {
      await beforeRequest(signal);
      const normalized = query.trim().toLocaleLowerCase("uk-UA");
      const result = normalized.length === 0 ? diseases : diseases.filter((disease) =>
        [disease.title, disease.icdCode, disease.category, disease.summary]
          .some((field) => field.toLocaleLowerCase("uk-UA").includes(normalized))
      );
      return parseList(cloneJson(result), isDisease);
    },
    async getReviews(diseaseId: string, signal?: AbortSignal): Promise<Review[]> {
      await beforeRequest(signal);
      return parseList(cloneJson(reviews.filter((review) => review.diseaseId === diseaseId)), isReview);
    }
  };
}
