import type { Disease } from "./types/disease.js";
export interface DiseaseService {
  getDiseases(signal?: AbortSignal): Promise<Disease[]>;
  getDisease(idOrUrl: string, signal?: AbortSignal): Promise<Disease>;
  getDiseasesByCategory(category: string, signal?: AbortSignal): Promise<Disease[]>;
  searchDiseases(query: string, signal?: AbortSignal): Promise<Disease[]>;
}
