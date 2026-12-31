import { createDiseaseService } from "./disease-service.js";

export function readServiceOptions(search) {
  const params = new URLSearchParams(search);
  const delayValue = params.get("delay");
  const failureValue = params.get("failureRate");
  const delayMs = delayValue === null ? 0 : Number(delayValue);
  const failureRate = failureValue === null ? 0 : Number(failureValue);
  return {
    delayMs: Number.isFinite(delayMs) && delayMs >= 0 && delayMs <= 60000 ? delayMs : 0,
    failureRate: Number.isFinite(failureRate) && failureRate >= 0 && failureRate <= 1 ? failureRate : 0
  };
}
export function createDiseaseServiceFromSearch(search = window.location.search) {
  return createDiseaseService(readServiceOptions(search));
}
