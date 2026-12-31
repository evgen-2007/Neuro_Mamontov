import { NotFoundError } from "./errors.js";
export async function loadDetails(service, id, signal) {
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
  if (signal?.aborted) throw signal.reason ?? new DOMException("Операцію скасовано", "AbortError");
  const related = await service.getDiseasesByCategory(disease.category, signal);
  return { disease, reviews, related: related.filter(item => item.id !== disease.id).slice(0, 3) };
}
