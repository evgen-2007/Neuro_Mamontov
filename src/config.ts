import type { DiseaseService } from "./disease-service.js";
export const API_BASE_URL = "http://localhost:3000";
export const REQUEST_TIMEOUT_MS = 5000;
export type DataSource = "api" | "mock";
export function readDataSource(search: string, hostname: string): DataSource {
  const forced = new URLSearchParams(search).get("source");
  if (forced === "api" || forced === "mock") return forced;
  return hostname === "localhost" || hostname === "127.0.0.1" ? "api" : "mock";
}
