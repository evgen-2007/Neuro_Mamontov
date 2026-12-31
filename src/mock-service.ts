import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { DiseasePatch, NewDisease } from "./types/menu-item-patch.js";
import { NotFoundError, ServiceError } from "./errors.js";
import { paginate } from "./paginate.js";
export interface MockOptions{delay?:number;randomId?:()=>string;random?:()=>number;failureRate?:number;}
export function createMockService(seed:readonly Disease[],options:MockOptions={}):DiseaseService{
 let items=seed.map(item=>({...item}));
 const idFactory=options.randomId??(()=>crypto.randomUUID());
 const wait=(signal?:AbortSignal)=>new Promise<void>((resolve,reject)=>{const timer=setTimeout(resolve,options.delay??0);if(signal?.aborted){clearTimeout(timer);reject(signal.reason);return;}signal?.addEventListener("abort",()=>{clearTimeout(timer);reject(signal.reason??new DOMException("Скасовано","AbortError"));},{once:true});});
 async function before(signal?:AbortSignal){await wait(signal);if((options.random?.()??0)>1-(options.failureRate??0))throw new ServiceError("Тимчасова помилка імітації");}
 function clone<T>(value:T):T{return JSON.parse(JSON.stringify(value)) as T;}
 function find(id:string){const found=items.find(item=>item.id===id);if(!found)throw new NotFoundError(id);return found;}
 return {
  async getDiseases(signal){await before(signal);return clone(items);},
  async getDisease(id,signal){await before(signal);return clone(find(id));},
  async getDiseasesByCategory(category,signal){await before(signal);return clone(items.filter(item=>item.category===category));},
  async searchDiseases(q,signal){await before(signal);const value=q.toLocaleLowerCase("uk-UA");return clone(items.filter(item=>[item.title,item.code,item.text].some(x=>x.toLocaleLowerCase("uk-UA").includes(value))));},
  async getPage(query:CatalogQuery,signal):Promise<Page<Disease>>{await before(signal);let found=items.filter(item=>(!query.category||item.category===query.category)&&(!query.q||[item.title,item.code,item.text,item.rawText].some(x=>x.toLocaleLowerCase("uk-UA").includes(query.q.toLocaleLowerCase("uk-UA")))));const [field,order]=query.sort.split("-");found=found.sort((a,b)=>String(field==="code"?a.code:a.title).localeCompare(String(field==="code"?b.code:b.title),"uk-UA")*(order==="desc"?-1:1));return clone(paginate(found,query.page,6));},
  async createItem(item:NewDisease,signal){await before(signal);const created={...item,id:idFactory()};items.push(created);return clone(created);},
  async updateItem(id,patch: DiseasePatch,signal){await before(signal);const current=find(id);Object.assign(current,patch);return clone(current);},
  async deleteItem(id,signal){await before(signal);find(id);items=items.filter(item=>item.id!==id);}
 };
}
