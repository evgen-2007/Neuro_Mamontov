import { CATALOG_ITEMS } from "../catalog-data.js";
import { REVIEWS_DATA } from "./reviews-data.js";
import { createMockService, readMockOptions } from "./mock-service.js";
export function createDiseaseService(search = window.location.search) {
  return createMockService(CATALOG_ITEMS, REVIEWS_DATA, readMockOptions(search));
}
