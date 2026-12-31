import type { Disease } from "./types/disease.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { DiseasePatch, NewDisease } from "./types/menu-item-patch.js";
export interface DiseaseService {
 getDiseases(signal?: AbortSignal): Promise<Disease[]>;
 getDisease(idOrUrl: string, signal?: AbortSignal): Promise<Disease>;
 getDiseasesByCategory(category: string, signal?: AbortSignal): Promise<Disease[]>;
 searchDiseases(query: string, signal?: AbortSignal): Promise<Disease[]>;
 getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Disease>>;
 createItem(item: NewDisease, signal?: AbortSignal): Promise<Disease>;
 updateItem(id: string, patch: DiseasePatch, signal?: AbortSignal): Promise<Disease>;
 deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}
