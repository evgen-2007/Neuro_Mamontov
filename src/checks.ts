import {buildCatalogParams,readCatalogQuery,writeCatalogQuery} from "./catalog-query.js";
import {paginate} from "./paginate.js";
import {parsePageResponse} from "./parse.js";
import {diffItem,isEmptyPatch,EDITABLE_FIELDS} from "./item-diff.js";
import {readNotice,NOTICES} from "./notice.js";
import {createMockService} from "./mock-service.js";
import {createHttpService} from "./http-service.js";
import type {Disease} from "./types/disease.js";
function assert(value:boolean,message:string):void{if(!value)throw new Error("Assertion failed: "+message);}
const fixture:Disease={id:"a",url:"details.html",title:"А",code:"8A00",category:"Цереброваскулярні захворювання",sectionUrl:"cerebrovascular.html",text:"опис",rawText:"опис"};
async function run():Promise<void>{
 let count=0;const mock=createMockService([fixture],{randomId:()=> "new-id"});
 const created=await mock.createItem({...fixture,url:"details.html"});assert(created.id==="new-id","mock create");
 const updated=await mock.updateItem("new-id",{title:"Нова назва"});assert(updated.title==="Нова назва","mock patch");
 await mock.deleteItem("new-id");assert((await mock.getDiseases()).length===1,"mock delete");
 const fetcher=async(_input:RequestInfo|URL,init?:RequestInit)=>{count++;const body=typeof init?.body==="string"?JSON.parse(init.body):null;return new Response(JSON.stringify({...fixture,...body,id:body?.id??"server-id"}),{status:init?.method==="DELETE"?204:200,headers:{"Content-Type":"application/json"}});};
 const http=createHttpService(fetcher,"http://localhost:3000/");
 const newItem={...fixture};delete (newItem as Partial<Disease>).id;
 const post=await http.createItem(newItem);assert(post.id==="server-id","POST response id");assert(count===1,"POST once");
 const q=readCatalogQuery("?category=invalid&sort=random&page=-4");assert(!q.category&&q.sort==="title-asc"&&q.page===1,"invalid query defaults");
 assert(writeCatalogQuery({q:"",category:"",sort:"title-asc",page:1})==="","default query URL");
 assert(buildCatalogParams({q:"інсульт",category:"",sort:"title-asc",page:1}).has("_where"),"where query");
 assert(!buildCatalogParams({q:"",category:"",sort:"title-asc",page:1}).has("_where"),"empty where");
 assert(paginate([1,2,3],99,6).page===1,"paginate out of range");
 assert(paginate([],1,6).totalPages===1,"paginate empty");
 assert(parsePageResponse([fixture,null],(x):x is Disease=>typeof x==="object"&&x!==null&&"id" in x,1,6,2).data.length===1,"page parser filters");
 assert(diffItem(fixture,fixture).title===undefined,"diff no changes");
 assert(diffItem(fixture,{...fixture,title:"B"}).title==="B","diff changed field");
 assert(EDITABLE_FIELDS.includes("title")&&EDITABLE_FIELDS.length===6,"editable fields");
 assert(readNotice("?notice=Позицію%20додано")===NOTICES.created,"known notice");
 assert(readNotice("?notice=alien")===null,"unknown notice");
 console.log("Успішно виконано 16 перевірок каталогу та CRUD.");
}
await run();
