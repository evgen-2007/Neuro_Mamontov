import type { Disease } from "./types/disease.js";
import type { Review } from "./types/review.js";

export interface DiseaseService {
  getDiseases(signal?: AbortSignal): Promise<Disease[]>;
  getDisease(id: string, signal?: AbortSignal): Promise<Disease>;
  getDiseasesByCategory(category: string, signal?: AbortSignal): Promise<Disease[]>;
  searchDiseases(query: string, signal?: AbortSignal): Promise<Disease[]>;
  getReviews(diseaseId: string, signal?: AbortSignal): Promise<Review[]>;
}
