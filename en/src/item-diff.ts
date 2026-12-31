import type { Disease } from "./types/disease.js";
import type { DiseasePatch } from "./types/menu-item-patch.js";
export const EDITABLE_FIELDS = ["title","code","category","text","rawText","sectionUrl"] as const;
export function diffItem(original:Disease,updated:Disease):DiseasePatch{
 const patch:DiseasePatch={};
 for(const field of EDITABLE_FIELDS){if(original[field]!==updated[field])Object.assign(patch,{[field]:updated[field]});}
 return patch;
}
export function isEmptyPatch(patch:DiseasePatch):boolean{return Object.keys(patch).length===0;}
