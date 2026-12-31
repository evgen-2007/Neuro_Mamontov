import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import { ServiceError, NotFoundError } from "./errors.js";
import { delay } from "./delay.js";
import { isDisease, parseList, parseOne } from "./parse.js";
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
  const delayValue = params.get("delay");
  const failureValue = params.get("failureRate");
  const options: MockOptions = { ...DEFAULT_MOCK_OPTIONS };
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
export function createMockService(diseases: readonly Disease[], options: MockOptions = DEFAULT_MOCK_OPTIONS): DiseaseService {
  async function beforeRequest(signal?: AbortSignal): Promise<void> {
    const ms = options.delay ?? options.minDelay + options.random() * (options.maxDelay - options.minDelay);
    await delay(ms, signal);
    if (options.random() < options.failureRate) throw new ServiceError("Тимчасова помилка сервісу.");
  }
  return {
    async getDiseases(signal?: AbortSignal): Promise<Disease[]> {
      await beforeRequest(signal);
      return parseList(JSON.parse(JSON.stringify(diseases)) as unknown, isDisease);
    },
    async getDisease(id: string, signal?: AbortSignal): Promise<Disease> {
      await beforeRequest(signal);
      const found = diseases.find(item => item.id === id || item.url === id);
      if (!found) throw new NotFoundError(id);
      return parseOne(JSON.parse(JSON.stringify(found)) as unknown, isDisease);
    },
    async getDiseasesByCategory(category: string, signal?: AbortSignal): Promise<Disease[]> {
      await beforeRequest(signal);
      return parseList(JSON.parse(JSON.stringify(diseases.filter(item => item.category === category))) as unknown, isDisease);
    },
    async searchDiseases(query: string, signal?: AbortSignal): Promise<Disease[]> {
      await beforeRequest(signal);
      const normalized = query.trim().toLocaleLowerCase("uk-UA");
      const found = normalized ? diseases.filter(item =>
        [item.title, item.code, item.category, item.text].some(value => value.toLocaleLowerCase("uk-UA").includes(normalized))
      ) : diseases;
      return parseList(JSON.parse(JSON.stringify(found)) as unknown, isDisease);
    }
  };
}
