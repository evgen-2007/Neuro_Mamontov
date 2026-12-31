import type { CatalogQuery } from "./types/catalog-query.js";
import { DEFAULT_QUERY } from "./types/catalog-query.js";
export function readQueryFromForm(form:HTMLFormElement,current:CatalogQuery):CatalogQuery{
 const data=new FormData(form); const q=String(data.get("q")??"").trim();
 const category=String(data.get("category")??"");
 const sort=String(data.get("sort")??DEFAULT_QUERY.sort);
 const validSort=["title-asc","title-desc","code-asc","code-desc"];
 return {q,category,sort:validSort.includes(sort)?sort as CatalogQuery["sort"]:DEFAULT_QUERY.sort,page:q!==current.q||category!==current.category||sort!==current.sort?1:current.page};
}
export function fillFilterForm(form:HTMLFormElement,query:CatalogQuery):void{
 const q=form.elements.namedItem("q"); const category=form.elements.namedItem("category"); const sort=form.elements.namedItem("sort");
 if(q instanceof HTMLInputElement)q.value=query.q;
 if(category instanceof HTMLSelectElement)category.value=query.category;
 if(sort instanceof HTMLSelectElement)sort.value=query.sort;
}
