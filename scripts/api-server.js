import jsonServer from "json-server";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
const server=jsonServer.create();
const router=jsonServer.router(resolve("api/db.json"));
server.use((req,res,next)=>{res.header("Access-Control-Allow-Origin","*");res.header("Access-Control-Allow-Methods","GET,POST,PATCH,PUT,DELETE,OPTIONS");res.header("Access-Control-Allow-Headers","Content-Type,Authorization");if(req.method==="OPTIONS"){res.sendStatus(204);return;}next();});
server.use(jsonServer.bodyParser);
server.get("/diseases",async(req,res,next)=>{
 try{
  const raw=await readFile(resolve("api/db.json"),"utf8");const db=JSON.parse(raw);let rows=Array.isArray(db.diseases)?db.diseases:[];
  const where=typeof req.query._where==="string"?JSON.parse(req.query._where):null;
  const q=where&&Array.isArray(where.or)?where.or.flatMap(x=>Object.entries(x).map(([k,v])=>[k,typeof v==="object"&&v!==null&&"contains" in v?String(v.contains):""])):[];
  if(q.length)rows=rows.filter(item=>q.some(([field,value])=>String(item[field]??"").toLocaleLowerCase("uk-UA").includes(String(value).toLocaleLowerCase("uk-UA"))));
  if(where&&where.category&&typeof where.category.equals==="string")rows=rows.filter(item=>item.category===where.category.equals);
  if(typeof req.query.category==="string"&&req.query.category)rows=rows.filter(item=>item.category===req.query.category);
  const sort=String(req.query._sort??"title");const order=req.query._order==="desc"?-1:1;
  rows=rows.slice().sort((a,b)=>String(a[sort]??"").localeCompare(String(b[sort]??""),"uk-UA")*order);
  const total=rows.length;const limit=Math.max(1,Math.min(100,Number(req.query._limit)||6));const requested=Math.max(1,Number(req.query._page)||1);const pages=Math.max(1,Math.ceil(total/limit));const page=Math.min(requested,pages);
  res.setHeader("X-Total-Count",String(total));res.setHeader("X-Total-Pages",String(pages));
  if(req.query._page!==undefined||req.query._limit!==undefined){res.setHeader("X-Current-Page",String(page));res.json({data:rows.slice((page-1)*limit,page*limit),page,perPage:limit,total,totalPages:pages});}
  else{res.setHeader("X-Current-Page","1");res.json(rows);}
 }catch(error){next(error);}
});
server.use(router);
server.listen(3000,"0.0.0.0",()=>console.log("REST API: http://localhost:3000"));
