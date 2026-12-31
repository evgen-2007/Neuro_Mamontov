import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import { NotFoundError } from "./errors.js";
export interface DetailsData {
  disease: Disease;
  related: Disease[];
  relatedAvailable: boolean;
}
export async function loadDetails(
  service: DiseaseService,
  id: string,
  signal?: AbortSignal
): Promise<DetailsData> {
  const [diseaseResult, listResult] = await Promise.allSettled([
    service.getDisease(id, signal),
    service.getDiseases(signal)
  ]);
  if (diseaseResult.status === "rejected") {
    if (diseaseResult.reason instanceof NotFoundError) throw diseaseResult.reason;
    throw diseaseResult.reason;
  }
  const disease = diseaseResult.value;
  const relatedAvailable = listResult.status === "fulfilled";
  const related = relatedAvailable
    ? listResult.value.filter(item => item.url !== disease.url && item.sectionUrl === disease.sectionUrl).slice(0, 6)
    : [];
  if (signal?.aborted) throw signal.reason ?? new DOMException("Операцію скасовано", "AbortError");
  return { disease, related, relatedAvailable };
}
