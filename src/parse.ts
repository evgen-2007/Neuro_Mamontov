import type { Disease, DiseasePredicate } from "./types/disease.js";
import type { Page } from "./types/catalog-query.js";
export function isRecord(value:unknown):value is Record<string,unknown>{return typeof value==="object"&&value!==null&&!Array.isArray(value);}
export const isDisease:DiseasePredicate=(value:unknown):value is Disease=>isRecord(value)&&(typeof value.id==="string"||typeof value.id==="number")&&["url","title","code","category","sectionUrl","text","rawText"].every(key=>typeof value[key]==="string");
export function parseList<T>(value:unknown,guard:(entry:unknown)=>entry is T):T[]{return Array.isArray(value)?value.filter(guard):[];}
export function parseOne<T>(value:unknown,guard:(entry:unknown)=>entry is T):T{if(!guard(value))throw new TypeError("Некоректна структура даних");return value;}
export function isPageResponse<T>(value:unknown,guard:(entry:unknown)=>entry is T):value is {data:unknown[];page:number;total:number}{return isRecord(value)&&Array.isArray(value.data)&&typeof value.page==="number"&&typeof value.total==="number"&&value.data.every(guard);}
export function parsePageResponse<T>(value:unknown,guard:(entry:unknown)=>entry is T,requestedPage:number,perPage:number,total:number):Page<T>|null{
 if(!isRecord(value)||!Array.isArray(value.data))return null;
 const data=value.data.filter(guard);const reportedPage=typeof value.page==="number"&&Number.isSafeInteger(value.page)?value.page:requestedPage;
 const reportedTotal=typeof value.total==="number"&&Number.isFinite(value.total)&&value.total>=0?value.total:total;
 const safeTotal=Number.isFinite(reportedTotal)&&reportedTotal>=0?reportedTotal:data.length;
 const totalPages=Math.max(1,Math.ceil(safeTotal/perPage));
 return {data,page:Math.min(Math.max(1,reportedPage),totalPages),perPage,total:safeTotal,totalPages};
}
