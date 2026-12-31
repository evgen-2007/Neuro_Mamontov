import {buildCatalogParams,readCatalogQuery,writeCatalogQuery} from "../src/catalog-query.js";
import {paginate} from "../src/paginate.js";
import {parsePageResponse} from "../src/parse.js";
import {diffItem,isEmptyPatch,EDITABLE_FIELDS} from "../src/item-diff.js";
import {readNotice,NOTICES} from "../src/notice.js";
import {createMockService} from "../src/mock-service.js";
import {createHttpService} from "../src/http-service.js";
import type {Disease} from "../src/types/disease.js";
import type {NewDisease} from "../src/types/menu-item-patch.js";
function assert(value:boolean,message:string):void{if(!value)throw new Error("Assertion failed: "+message);}
async function rejects(operation:Promise<unknown>,check:(error:unknown)=>boolean,message:string):Promise<void>{try{await operation;}catch(error:unknown){assert(check(error),message);return;}throw new Error("Assertion failed: "+message);}
const fixture:Disease={id:"a",url:"details.html",title:"А",code:"8A00",category:"Гострі порушення мозкового кровообігу",sectionUrl:"cerebrovascular.html",text:"опис",rawText:"опис"};
async function run():Promise<void>{
 const mock=createMockService([fixture],{randomId:()=>"new-id"});const newDisease:NewDisease={url:"details.html",title:"Б",code:"8A01",category:fixture.category,sectionUrl:fixture.sectionUrl,text:"опис Б",rawText:"опис Б"};
 const created=await mock.createItem(newDisease);assert(created.id==="new-id","mock create generates configured id");
 assert((await mock.updateItem("new-id",{title:"В"})).title==="В","mock patch updates item");
 await mock.deleteItem("new-id");assert((await mock.getDiseases()).length===1,"mock delete removes item");
 let method="";let headers=new Headers();let body:unknown=null;let responseStatus=201;
 const fakeFetch=async(_input:RequestInfo|URL,init?:RequestInit)=>{method=init?.method??"";headers=new Headers(init?.headers);body=typeof init?.body==="string"?JSON.parse(init.body):null;return new Response(responseStatus===204?null:JSON.stringify({...fixture,...(body&&typeof body==="object"?body:{}),id:"server-id"}),{status:responseStatus,headers:{"Content-Type":"application/json"}});};
 const http=createHttpService(fakeFetch,"http://localhost:3000/");
 const post=await http.createItem(newDisease);assert(method==="POST","createItem POST");assert(headers.get("Content-Type")==="application/json","POST JSON content type");assert(body!==null&&typeof body==="object"&&!Object.hasOwn(body,"id"),"POST body omits id");assert(post.id==="server-id","POST id from response");
 responseStatus=200;await http.updateItem("a",{title:"Оновлено"});assert(method==="PATCH","updateItem PATCH");assert(JSON.stringify(body)==='{"title":"Оновлено"}',"PATCH sends only changed field");
 responseStatus=204;await http.deleteItem("a");assert(method==="DELETE"&&body===null,"DELETE has no body");
 responseStatus=404;await rejects(http.updateItem("missing",{title:"x"}),error=>error instanceof Error&&error.name==="NotFoundError","PATCH 404 NotFoundError");
 const invalid=readCatalogQuery("?category=juice&sort=random&page=99");assert(invalid.category===""&&invalid.sort==="title-asc"&&invalid.page===99,"invalid category and sort defaults, valid page retained");
 const invalidPage=readCatalogQuery("?page=-2");assert(invalidPage.page===1,"invalid page defaults");
 assert(writeCatalogQuery({q:"",category:"",sort:"title-asc",page:1})==="","default query writes empty string");
 assert(buildCatalogParams({q:"інсульт",category:"",sort:"title-asc",page:1}).has("_where"),"search uses one where param");
 const combinedWhere=buildCatalogParams({q:"інсульт",category:fixture.category,sort:"title-asc",page:1}).get("_where")??"";
 assert(combinedWhere.includes("інсульт")&&combinedWhere.includes(fixture.category),"search and category share one _where parameter");
 assert(buildCatalogParams({q:"",category:fixture.category,sort:"title-desc",page:2}).get("_where")?.includes(fixture.category)===true,"category filter is encoded into the single _where parameter");
 assert(!buildCatalogParams({q:"",category:"",sort:"title-asc",page:1}).has("_where"),"no where when query empty");
 assert(paginate([1,2,3],99,6).page===1,"out of range page clamps");
 assert(paginate([],1,6).totalPages===1,"empty page count");
 const guard=(v:unknown):v is Disease=>typeof v==="object"&&v!==null&&"id" in v;const parsed=parsePageResponse({data:[fixture,null],page:2,total:12},guard,1,6,12);assert(parsed!==null&&parsed.data.length===1&&parsed.page===2&&parsed.totalPages===2,"page parser calculates page and drops invalid rows");assert(parsePageResponse([fixture],guard,1,6,1)===null,"page parser returns null for an array");
 assert(isEmptyPatch(diffItem(fixture,fixture)),"diff unchanged");
 assert(diffItem(fixture,{...fixture,title:"Інша"}).title==="Інша","diff one field");
 assert(EDITABLE_FIELDS.length===6&&EDITABLE_FIELDS.includes("sectionUrl"),"editable field list complete");
 assert(readNotice("?notice=Позицію%20додано")===NOTICES.created,"known notice");
 assert(readNotice("?notice=alien")===null,"unknown notice");
 console.log("Успішно виконано 21 перевірку CRUD і каталогу.");
}
await run();
