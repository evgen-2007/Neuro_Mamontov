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
export function createRequestInit(method:HttpMethod,body?:unknown,signal?:AbortSignal):RequestInit{
 const headers=new Headers({Accept:"application/json"});const init:RequestInit={method,headers,signal};
 if(body!==undefined){headers.set("Content-Type","application/json");init.body=JSON.stringify(body);}return init;
}
async function parseResponse<T>(response:Response,guard:(value:unknown)=>value is T):Promise<T>{
 if(!response.ok)throw new HttpError(response.status);let value:unknown;
 try{value=await response.json();}catch(error:unknown){throw new ParseError("Некоректний JSON",{cause:error});}
 if(!guard(value))throw new ParseError("Некоректна структура відповіді");return value;
}
export function createHttpService(fetchFn:FetchFn=fetch,base=API_BASE_URL):DiseaseService{
 const root=new URL(base.endsWith("/")?base:base+"/");const url=(path:string)=>new URL(path,root);
 async function send(target:URL,method:HttpMethod,body?:unknown,signal?:AbortSignal):Promise<Response>{
  const operation=async()=>{let response:Response;try{response=await fetchFn(target,createRequestInit(method,body,signal));}catch(error:unknown){if(signal?.aborted)throw signal.reason??error;throw new NetworkError("Мережева помилка",{cause:error});}return response;};
  if(method==="GET")return retry(async()=>{const response=await operation();if(!response.ok)throw new HttpError(response.status);return response;},{signal});
  return operation();
 }
 async function byId(id:string,method:HttpMethod,body?:unknown,signal?:AbortSignal):Promise<Response>{
  const response=await send(url("diseases/"+encodeURIComponent(id)),method,body,signal);
  if(response.status===404)throw new NotFoundError(id);return response;
 }
 const isDiseaseList=(value:unknown):value is Disease[]=>Array.isArray(value)&&value.every(isDisease);
 return {
  async getDiseases(signal){return parseResponse(await send(url("diseases"),"GET",undefined,signal),isDiseaseList);},
  async getDisease(id,signal){const value=await parseResponse(await byId(id,"GET",undefined,signal),isDisease);return {...value,id:String(value.id)};},
  async getDiseasesByCategory(category,signal){const u=url("diseases");u.searchParams.set("category",category);return parseResponse(await send(u,"GET",undefined,signal),isDiseaseList);},
  async searchDiseases(query,signal){const u=url("diseases");if(query.trim())u.searchParams.set("_where",JSON.stringify({or:[{title:{contains:query}},{code:{contains:query}},{text:{contains:query}}]}));return parseResponse(await send(u,"GET",undefined,signal),isDiseaseList);},
  async getPage(query:CatalogQuery,signal):Promise<Page<Disease>>{const u=url("diseases");buildCatalogParams(query).forEach((value,key)=>u.searchParams.set(key,value));const response=await send(u,"GET",undefined,signal);let value:unknown;try{value=await response.json();}catch(error:unknown){throw new ParseError("Некоректний JSON",{cause:error});}const total=Number(response.headers.get("X-Total-Count")??0);return parsePageResponse(value,isDisease,query.page,6,total);},
  async createItem(item:NewDisease,signal){const value=await parseResponse(await send(url("diseases"),"POST",item,signal),isDisease);return {...value,id:String(value.id)};},
  async updateItem(id:string,patch:DiseasePatch,signal){const value=await parseResponse(await byId(id,"PATCH",patch,signal),isDisease);return {...value,id:String(value.id)};},
  async deleteItem(id:string,signal){const response=await byId(id,"DELETE",undefined,signal);if(!response.ok)throw new HttpError(response.status);}
 };
}
