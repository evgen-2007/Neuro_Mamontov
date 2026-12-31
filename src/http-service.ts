import type { Disease } from "./types/disease.js";
import type { DiseaseService } from "./disease-service.js";
import type { CatalogQuery, Page } from "./types/catalog-query.js";
import type { DiseasePatch, NewDisease } from "./types/menu-item-patch.js";
import { API_BASE_URL } from "./config.js";
import { HttpError, NetworkError, NotFoundError, ParseError } from "./errors.js";
import { isDisease, parseOne, parsePageResponse } from "./parse.js";
import { buildCatalogParams } from "./catalog-query.js";
import { retry } from "./retry.js";
export type FetchFn=(input:RequestInfo|URL,init?:RequestInit)=>Promise<Response>;
export type HttpMethod="GET"|"POST"|"PATCH"|"DELETE";
export function createRequestInit(method:HttpMethod,body?:unknown,signal?:AbortSignal):RequestInit{
 const headers:HeadersInit={Accept:"application/json"};
 const init:RequestInit={method,headers,signal};
 if(body!==undefined){(headers as Record<string,string>)["Content-Type"]="application/json";init.body=JSON.stringify(body);}
 return init;
}
async function responseJson<T>(response:Response,guard:(value:unknown)=>value is T):Promise<T>{
 if(!response.ok)throw new HttpError(response.status);
 let value:unknown;try{value=await response.json();}catch(error:unknown){throw new ParseError("Некоректний JSON",{cause:error});}
 if(!guard(value))throw new ParseError("Некоректна структура відповіді");
 return value;
}
export function createHttpService(fetchFn:FetchFn=fetch,base=API_BASE_URL):DiseaseService{
 const root=new URL(base.endsWith("/")?base:base+"/");
 async function send(url:URL,method:HttpMethod,body?:unknown,signal?:AbortSignal,retryRead=true):Promise<Response>{
  const operation=async()=>{let response:Response;try{response=await fetchFn(url,createRequestInit(method,body,signal));}catch(error:unknown){if(signal?.aborted)throw signal.reason??error;throw new NetworkError("Мережева помилка",{cause:error});}return response;};
  if(retryRead&&method==="GET")return retry(async()=>{const response=await operation();if(!response.ok)throw new HttpError(response.status);return response;},{signal});
  return operation();
 }
 const url=(path:string)=>new URL(path,root);
 async function item(id:string,method:HttpMethod,body?:unknown,signal?:AbortSignal):Promise<Response>{
  const response=await send(url("diseases/"+encodeURIComponent(id)),method,body,signal,false);
  if(response.status===404)throw new NotFoundError(id);
  return response;
 }
 return {
  async getDiseases(signal){const response=await send(url("diseases"),"GET",undefined,signal);return responseJson(response,(v):v is Disease[]=>Array.isArray(v)&&v.every(isDisease));},
  async getDisease(id,signal){const response=await item(id,"GET",undefined,signal);const value=await responseJson(response,isDisease);return {...value,id:String(value.id)};},
  async getDiseasesByCategory(category,signal){const u=url("diseases");u.searchParams.set("category",category);const response=await send(u,"GET",undefined,signal);return responseJson(response,(v):v is Disease[]=>Array.isArray(v)&&v.every(isDisease));},
  async searchDiseases(query,signal){const u=url("diseases");if(query.trim())u.searchParams.set("_where",JSON.stringify({or:[{title:{contains:query}},{code:{contains:query}},{text:{contains:query}}]}));const response=await send(u,"GET",undefined,signal);return responseJson(response,(v):v is Disease[]=>Array.isArray(v)&&v.every(isDisease));},
  async getPage(query:CatalogQuery,signal):Promise<Page<Disease>>{const u=url("diseases");buildCatalogParams(query).forEach((v,k)=>u.searchParams.set(k,v));const response=await send(u,"GET",undefined,signal);if(!response.ok)throw new HttpError(response.status);let value:unknown;try{value=await response.json();}catch(error:unknown){throw new ParseError("Некоректний JSON",{cause:error});}const total=Number(response.headers.get("X-Total-Count")??response.headers.get("X-Total")??0);return parsePageResponse(value,isDisease,query.page,6,total);},
  async createItem(item:NewDisease,signal){const response=await send(url("diseases"),"POST",item,signal,false);const value=await responseJson(response,isDisease);return {...value,id:String(value.id)};},
  async updateItem(id:string,patch:DiseasePatch,signal){const response=await item(id,"PATCH",patch,signal);const value=await responseJson(response,isDisease);return {...value,id:String(value.id)};},
  async deleteItem(id:string,signal){const response=await item(id,"DELETE",undefined,signal);if(!response.ok)throw new HttpError(response.status);}
 };
}
