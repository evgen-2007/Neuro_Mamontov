import type { Disease } from "./types/disease.js";
import type { Review } from "./types/review.js";
import type { DiseaseService } from "./menu-service.js";
import { NotFoundError } from "./errors.js";

export interface DetailsData {
  disease: Disease;
  reviews: Review[] | null;
  related: Disease[];
}

export async function loadDetails(
  service: DiseaseService,
  id: string,
  signal?: AbortSignal
): Promise<DetailsData> {
  const [diseaseResult, reviewsResult] = await Promise.allSettled([
    service.getDisease(id, signal),
    service.getReviews(id, signal)
  ]);

  if (diseaseResult.status === "rejected") {
    if (diseaseResult.reason instanceof NotFoundError) throw diseaseResult.reason;
    throw diseaseResult.reason;
  }

  const disease = diseaseResult.value;
  const reviews = reviewsResult.status === "fulfilled" ? reviewsResult.value : null;
  if (signal?.aborted) {
    throw signal.reason ?? new DOMException("Операцію скасовано", "AbortError");
  }
  const related = await service.getDiseasesByCategory(disease.category, signal);
  return {
    disease,
    reviews,
    related: related.filter((item) => item.id !== disease.id).slice(0, 3)
  };
}
