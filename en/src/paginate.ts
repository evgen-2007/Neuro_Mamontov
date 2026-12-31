import type { Page } from "./types/catalog-query.js";
export function paginate<T>(items: readonly T[], page: number, perPage: number): Page<T> {
 const size=Math.max(1,Math.floor(perPage));
 const total=items.length;
 const totalPages=Math.max(1,Math.ceil(total/size));
 const current=Math.min(Math.max(1,Math.floor(page)||1),totalPages);
 return {data:items.slice((current-1)*size,current*size),page:current,perPage:size,total,totalPages};
}
