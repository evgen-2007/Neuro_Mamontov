import { CATALOG_ITEMS } from "../scripts/catalog-data.js";
import { REVIEWS_DATA } from "./reviews-data.js";
import { createMockService, readMockOptions } from "./mock-service.js";
import type { DiseaseService } from "./disease-service.js";

export function createDiseaseServiceFromSearch(search: string): DiseaseService {
  return createMockService(CATALOG_ITEMS, REVIEWS_DATA, readMockOptions(search));
}
