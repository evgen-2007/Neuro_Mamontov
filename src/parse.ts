import type { Disease, DiseasePredicate } from "./types/disease.js";
import type { Page } from "./types/catalog-query.js";
export function isRecord(value: unknown): value is Record<string, unknown> { return typeof value==="object" && value!==null && !Array.isArray(value); }
export const isDisease: DiseasePredicate = (value: unknown): value is Disease => isRecord(value) && (typeof value.id==="string" || typeof value.id==="number") && ["url","title","code","category","sectionUrl","text","rawText"].every(key=>typeof value[key]==="string");
export function parseList<T>(value: unknown, guard:(entry:unknown)=>entry is T):T[]{return Array.isArray(value)?value.filter(guard):[];}
export function parseOne<T>(value:unknown,guard:(entry:unknown)=>entry is T):T{if(!guard(value))throw new TypeError("Некоректна структура даних");return value;}
export function isPageResponse<T>(value:unknown,guard:(entry:unknown)=>entry is T):value is T[]{return Array.isArray(value)&&value.every(guard);}
export function parsePageResponse<T>(value:unknown,guard:(entry:unknown)=>entry is T,page:number,perPage:number,total:number):Page<T>{
 if(!Array.isArray(value))throw new TypeError("Відповідь сторінки має бути масивом");
 const data=value.filter(guard); const safeTotal=Number.isFinite(total)&&total>=0?total:data.length;
 const totalPages=Math.max(1,Math.ceil(safeTotal/perPage));
 return {data,page:Math.min(Math.max(1,page),totalPages),perPage,total:safeTotal,totalPages};
}
