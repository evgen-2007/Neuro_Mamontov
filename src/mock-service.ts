import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { DiseasePatch, NewDisease } from "./types/menu-item-patch.js";
import { NotFoundError, ServiceError } from "./errors.js";
import { paginate } from "./paginate.js";
export interface MockOptions { minDelay?:number; maxDelay?:number; delay?:number; failureRate?:number; random?:()=>number; randomId?:()=>string; }
export const DEFAULT_MOCK_OPTIONS:MockOptions={minDelay:300,maxDelay:1200,failureRate:0,random:Math.random};
export function readMockOptions(search:string):MockOptions{
 const params=new URLSearchParams(search);const options:MockOptions={...DEFAULT_MOCK_OPTIONS};
 const delay=params.get("delay");const failure=params.get("failureRate");
 if(delay!==null&&Number.isFinite(Number(delay))&&Number(delay)>=0&&Number(delay)<=60000)options.delay=Number(delay);
 if(failure!==null&&Number.isFinite(Number(failure))&&Number(failure)>=0&&Number(failure)<=1)options.failureRate=Number(failure);
 return options;
}
export function createMockService(seed:readonly Disease[],options:MockOptions=DEFAULT_MOCK_OPTIONS):DiseaseService{
 let items=seed.map(item=>({...item}));const makeId=options.randomId??(()=>crypto.randomUUID());const random=options.random??Math.random;
 async function before(signal?:AbortSignal):Promise<void>{
  if(signal?.aborted)throw signal.reason??new DOMException("Скасовано","AbortError");
  const ms=options.delay??(options.minDelay??0)+random()*((options.maxDelay??0)-(options.minDelay??0));
  await new Promise<void>((resolve,reject)=>{const timer=setTimeout(resolve,ms);const abort=()=>{clearTimeout(timer);reject(signal?.reason??new DOMException("Скасовано","AbortError"));};signal?.addEventListener("abort",abort,{once:true});});
  if(random()<(options.failureRate??0))throw new ServiceError("Тимчасова помилка імітації");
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
