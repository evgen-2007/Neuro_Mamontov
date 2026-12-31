import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { DiseasePatch, NewDisease } from "./types/menu-item-patch.js";
import { NotFoundError, ServiceError } from "./errors.js";
import { paginate } from "./paginate.js";
export interface MockOptions{delay?:number;randomId?:()=>string;random?:()=>number;failureRate?:number;}
export function createMockService(seed:readonly Disease[],options:MockOptions={}):DiseaseService{
 let items=seed.map(item=>({...item}));const makeId=options.randomId??(()=>crypto.randomUUID());
 async function before(signal?:AbortSignal):Promise<void>{
  if(signal?.aborted)throw signal.reason??new DOMException("Скасовано","AbortError");
  await new Promise<void>((resolve,reject)=>{const timer=setTimeout(resolve,options.delay??0);const abort=()=>{clearTimeout(timer);reject(signal?.reason??new DOMException("Скасовано","AbortError"));};signal?.addEventListener("abort",abort,{once:true});});
  if((options.random?.()??0)>1-(options.failureRate??0))throw new ServiceError("Тимчасова помилка імітації");
 }
 function find(id:string):Disease{const item=items.find(value=>String(value.id)===id);if(!item)throw new NotFoundError(id);return item;}
 return {
  async getDiseases(signal){await before(signal);return structuredClone(items);},
  async getDisease(id,signal){await before(signal);return structuredClone(find(id));},
  async getDiseasesByCategory(category,signal){await before(signal);return structuredClone(items.filter(item=>item.category===category));},
  async searchDiseases(query,signal){await before(signal);const q=query.toLocaleLowerCase("uk-UA");return structuredClone(items.filter(item=>[item.title,item.code,item.text].some(value=>value.toLocaleLowerCase("uk-UA").includes(q))));},
  async getPage(query:CatalogQuery,signal):Promise<Page<Disease>>{await before(signal);let rows=items.filter(item=>(!query.category||item.category===query.category)&&(!query.q||[item.title,item.code,item.text,item.rawText].some(value=>value.toLocaleLowerCase("uk-UA").includes(query.q.toLocaleLowerCase("uk-UA")))));const [field,order]=query.sort.split("-");rows=rows.sort((a,b)=>String(field==="code"?a.code:a.title).localeCompare(String(field==="code"?b.code:b.title),"uk-UA")*(order==="desc"?-1:1));return structuredClone(paginate(rows,query.page,6));},
  async createItem(item:NewDisease,signal){await before(signal);const created={...item,id:makeId()};items.push(created);return structuredClone(created);},
  async updateItem(id,patch:DiseasePatch,signal){await before(signal);const item=find(id);Object.assign(item,patch);return structuredClone(item);},
  async deleteItem(id,signal){await before(signal);find(id);items=items.filter(item=>String(item.id)!==id);}
 };
}
