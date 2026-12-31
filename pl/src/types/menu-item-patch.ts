import type { Disease } from "./disease.js";
export type DiseasePatch = Partial<Pick<Disease, "title" | "code" | "category" | "text" | "rawText" | "sectionUrl">>;
export type NewDisease = Omit<Disease, "id">;
export type MenuItemPatch = DiseasePatch;
