import { createMockService, readMockOptions } from "./mock-service.js";
export function createDiseaseService(search = window.location.search) {
  return createMockService(readMockOptions(search));
}
