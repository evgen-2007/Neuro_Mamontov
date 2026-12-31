import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import { getApiBaseUrl, readDataSource } from "./config.js";
import { createHttpService, type FetchFn } from "./http-service.js";
import { createMockService, readMockOptions } from "./mock-service.js";
export function createService(diseases: readonly Disease[], search = window.location.search, hostname = window.location.hostname, fetchFn: FetchFn = fetch): DiseaseService {
 return readDataSource(search, hostname) === "api" ? createHttpService(fetchFn, getApiBaseUrl(hostname)) : createMockService(diseases, readMockOptions(search));
}
