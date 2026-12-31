import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { DiseasePatch, NewDisease } from "./types/menu-item-patch.js";
import { API_BASE_URL } from "./config.js";
import { HttpError, NetworkError, NotFoundError, ParseError } from "./errors.js";
import { isDisease, parsePageResponse } from "./parse.js";
import { buildCatalogParams } from "./catalog-query.js";
import { retry } from "./retry.js";
export type FetchFn=(input:RequestInfo|URL,init?:RequestInit)=>Promise<Response>;
export type HttpMethod="GET"|"POST"|"PATCH"|"DELETE";
export function buildUrl(base:string,resource:string,id?:string):URL{const root=new URL(base.endsWith("/")?base:base+"/");return new URL(id===undefined?resource:resource+"/"+encodeURIComponent(id),root);}
export function buildSearchParams(query:string):URLSearchParams{const p=new URLSearchParams();const q=query.trim().toLocaleLowerCase("uk-UA").replace(/\s+/g," ");if(q)p.set("_where",JSON.stringify({or:[{title:{contains:q}},{code:{contains:q}},{category:{contains:q}},{text:{contains:q}}]}));return p;}
export function createRequestInit(method:HttpMethod,body?:unknown,signal?:AbortSignal):RequestInit{const headers=new Headers({Accept:"application/json"});const init:RequestInit={method,headers,signal};if(body!==undefined){headers.set("Content-Type","application/json");init.body=JSON.stringify(body);}return init;}
async function parseResponse<T>(response:Response,guard:(value:unknown)=>value is T):Promise<T>{if(!response.ok)throw new HttpError(response.status);let value:unknown;try{value=await response.json();}catch(error:unknown){throw new ParseError("Некоректний JSON",{cause:error});}if(!guard(value))throw new ParseError("Некоректна структура відповіді");return value;}
export function createHttpService(fetchFn:FetchFn=fetch,base=API_BASE_URL,timeoutMs=5000):DiseaseService{
 async function attempt(target:URL,method:HttpMethod,body?:unknown,parent?:AbortSignal):Promise<Response>{
  const controller=new AbortController();const abort=()=>controller.abort(parent?.reason);if(parent?.aborted)abort();else parent?.addEventListener("abort",abort,{once:true});
  const timer=setTimeout(()=>controller.abort(new DOMException("Час очікування минув","TimeoutError")),timeoutMs);
  try{return await fetchFn(target,createRequestInit(method,body,controller.signal));}
  catch(error:unknown){if(parent?.aborted)throw parent.reason??error;if(controller.signal.aborted)throw controller.signal.reason??error;throw new NetworkError("Мережева помилка",{cause:error});}
  finally{clearTimeout(timer);parent?.removeEventListener("abort",abort);}
 }
 async function send(target:URL,method:HttpMethod,body?:unknown,signal?:AbortSignal):Promise<Response>{
  if(method!=="GET")return attempt(target,method,body,signal);
  return retry(async()=>{const response=await attempt(target,method,undefined,signal);if(!response.ok)throw new HttpError(response.status);return response;},{signal});
 }
 const root=base.endsWith("/")?base:base+"/";
 const isList=(value:unknown):value is Disease[]=>Array.isArray(value)&&value.every(isDisease);
 async function byId(id:string,method:HttpMethod,body?:unknown,signal?:AbortSignal):Promise<Response>{
  let response:Response;
  try{response=await send(buildUrl(root,"diseases",id),method,body,signal);}
  catch(error:unknown){if(error instanceof HttpError&&error.status===404)throw new NotFoundError(id);throw error;}
  if(response.status===404)throw new NotFoundError(id);return response;
 }
 return {
  async getDiseases(signal){const items=await parseResponse(await send(buildUrl(root,"diseases"),"GET",undefined,signal),isList);return items.map(item=>({...item,id:String(item.id)}));},
  async getDisease(id,signal){const value=await parseResponse(await byId(id,"GET",undefined,signal),isDisease);return {...value,id:String(value.id)};},
  async getDiseasesByCategory(category,signal){const u=buildUrl(root,"diseases");u.searchParams.set("category",category);const items=await parseResponse(await send(u,"GET",undefined,signal),isList);return items.map(item=>({...item,id:String(item.id)}));},
  async searchDiseases(query,signal){const u=buildUrl(root,"diseases");buildSearchParams(query).forEach((v,k)=>u.searchParams.set(k,v));const items=await parseResponse(await send(u,"GET",undefined,signal),isList);return items.map(item=>({...item,id:String(item.id)}));},
  async getPage(query:CatalogQuery,signal):Promise<Page<Disease>>{const u=buildUrl(root,"diseases");buildCatalogParams(query).forEach((v,k)=>u.searchParams.set(k,v));const response=await send(u,"GET",undefined,signal);let value:unknown;try{value=await response.json();}catch(error:unknown){throw new ParseError("Некоректний JSON",{cause:error});}const total=Number(response.headers.get("X-Total-Count")??0);const page=parsePageResponse(value,isDisease,query.page,6,total);if(!page)throw new ParseError("Сервер повернув некоректну сторінку");return {...page,data:page.data.map(item=>({...item,id:String(item.id)}))};},
  async createItem(item:NewDisease,signal){const value=await parseResponse(await send(buildUrl(root,"diseases"),"POST",item,signal),isDisease);return {...value,id:String(value.id)};},
  async updateItem(id,patch:DiseasePatch,signal){const value=await parseResponse(await byId(id,"PATCH",patch,signal),isDisease);return {...value,id:String(value.id)};},
  async deleteItem(id,signal){const response=await byId(id,"DELETE",undefined,signal);if(!response.ok)throw new HttpError(response.status);}
 };
}
