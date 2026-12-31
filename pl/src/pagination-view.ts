import type { Page, CatalogQuery } from "./types/catalog-query.js";
import { writeCatalogQuery } from "./catalog-query.js";
export function readLinkTarget(anchor:HTMLAnchorElement):number|null{
 const url=new URL(anchor.href,location.href); const value=Number(url.searchParams.get("page")??"1");
 return Number.isSafeInteger(value)&&value>0?value:null;
}
export function renderPagination(container:HTMLElement,page:Page<unknown>,query:CatalogQuery,onNavigate:(page:number)=>void):void{
 container.replaceChildren(); if(page.totalPages<=1){container.hidden=true;return;} container.hidden=false;
 const nav=document.createElement("nav");nav.setAttribute("aria-label","Сторінки каталогу");
 for(let number=1;number<=page.totalPages;number+=1){
  const link=document.createElement("a"); const next={...query,page:number}; link.href=writeCatalogQuery(next); link.textContent=String(number);
  if(number===page.page)link.setAttribute("aria-current","page");
  link.addEventListener("click",event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();onNavigate(number);});
  nav.append(link);
 }
 container.append(nav);
}
