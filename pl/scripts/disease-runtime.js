const HOST=location.hostname;
const parts=HOST.split(".").map(Number);
const LOCAL=HOST==="localhost"||HOST==="::1"||HOST.startsWith("127.")||(parts.length===4&&parts.every(part=>Number.isInteger(part)&&part>=0&&part<=255)&&(parts[0]===10||(parts[0]===192&&parts[1]===168)||(parts[0]===172&&parts[1]>=16&&parts[1]<=31)));
const API_BASE="http://"+(HOST==="localhost"||HOST==="127.0.0.1"?"localhost":HOST)+":3000/";
class NotFoundError extends Error{constructor(id){super("Nie znaleziono pozycji");this.name="NotFoundError";this.id=id;}}
function isRecord(value){return typeof value==="object"&&value!==null&&!Array.isArray(value);}
function isDisease(value){return isRecord(value)&&(typeof value.id==="string"||typeof value.id==="number")&&["url","title","code","category","sectionUrl","text","rawText"].every(key=>typeof value[key]==="string");}
function clone(value){return structuredClone(value);}
function buildUrl(path){return new URL(path,API_BASE);}
function makeParams(query){const params=new URLSearchParams();const where={};const q=query.q.trim().toLocaleLowerCase("uk-UA");if(q)where.or=[{title:{contains:q}},{code:{contains:q}},{text:{contains:q}},{rawText:{contains:q}}];if(query.category)where.category={equals:query.category};if(query.group)where.sectionUrl={equals:query.group};if(Object.keys(where).length)params.set("_where",JSON.stringify(where));const [field,order]=query.sort.split("-");params.set("_sort",field==="code"?"code":"title");params.set("_order",order==="desc"?"desc":"asc");params.set("_page",String(query.page));params.set("_limit","6");return params;}
async function request(url,init={},read=true){
 const parent=init.signal;let last;
 for(let attempt=1;attempt<=(read?3:1);attempt+=1){
  const controller=new AbortController();const abort=()=>controller.abort(parent?.reason);if(parent?.aborted)abort();else parent?.addEventListener("abort",abort,{once:true});
  const timer=setTimeout(()=>controller.abort(new DOMException("Przekroczono limit czasu","TimeoutError")),5000);
  try{
   const response=await fetch(url,{...init,signal:controller.signal});
   if(!response.ok&&read){const error=new Error("HTTP "+response.status);error.status=response.status;throw error;}
   return response;
  }catch(error){
   last=error;if(parent?.aborted)throw parent.reason??error;
   const retryable=error instanceof TypeError||error instanceof Error&&((Number(error.status)>=500)||Number(error.status)===429||error.name==="TimeoutError");
   if(!read||attempt===(read?3:1)||!retryable)throw error;
   await new Promise((resolve,reject)=>{const delay=setTimeout(resolve,500*2**(attempt-1)+Math.random()*500);if(parent){const cancel=()=>{clearTimeout(delay);reject(parent.reason??new DOMException("Anulowano","AbortError"));};parent.addEventListener("abort",cancel,{once:true});}});
  }finally{clearTimeout(timer);parent?.removeEventListener("abort",abort);}
 }
 throw last;
}
export function createHttpService(){
 async function getDisease(id,signal){let response;try{response=await request(buildUrl("diseases/"+encodeURIComponent(id)),{signal});}catch(error){if(error&&error.status===404)throw new NotFoundError(id);throw error;}const value=await response.json();if(!isDisease(value))throw new Error("Nieprawidłowa odpowiedź serwera");return {...value,id:String(value.id)};}
 return {
  async getDiseases(){const response=await request(buildUrl("diseases"));const value=await response.json();if(!Array.isArray(value)||!value.every(isDisease))throw new Error("Nieprawidłowa lista chorób");return value.map(item=>({...item,id:String(item.id)}));},
  getDisease:getDisease,
  async getPage(query,signal){const url=buildUrl("diseases");makeParams(query).forEach((value,key)=>url.searchParams.set(key,value));const response=await request(url,{signal});const value=await response.json();if(!isRecord(value)||!Array.isArray(value.data)||typeof value.page!=="number"||typeof value.total!=="number")throw new Error("Nieprawidłowa strona katalogu");const data=value.data.filter(isDisease).map(item=>({...item,id:String(item.id)}));const total=Number(value.total);const totalPages=Math.max(1,Math.ceil(total/6));return {data,page:Math.min(value.page,totalPages),perPage:6,total,totalPages};},
  async createItem(item){const response=await request(buildUrl("diseases"),{method:"POST",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify(item)},false);if(!response.ok)throw new Error("Nie udało się dodać pozycji (HTTP "+response.status+")");const value=await response.json();if(!isDisease(value))throw new Error("Nieprawidłowa odpowiedź POST");return {...value,id:String(value.id)};},
  async updateItem(id,patch){const response=await request(buildUrl("diseases/"+encodeURIComponent(id)),{method:"PATCH",headers:{"Accept":"application/json","Content-Type":"application/json"},body:JSON.stringify(patch)},false);if(response.status===404)throw new NotFoundError(id);if(!response.ok)throw new Error("Nie udało się zaktualizować pozycji (HTTP "+response.status+")");const value=await response.json();if(!isDisease(value))throw new Error("Nieprawidłowa odpowiedź PATCH");return {...value,id:String(value.id)};},
  async deleteItem(id){const response=await request(buildUrl("diseases/"+encodeURIComponent(id)),{method:"DELETE"},false);if(response.status===404)throw new NotFoundError(id);if(!response.ok)throw new Error("Nie udało się usunąć pozycji (HTTP "+response.status+")");}
 };
}
export function createMockService(seed){
 let items=clone(seed);
 const find=id=>{const item=items.find(value=>String(value.id)===String(id));if(!item)throw new NotFoundError(id);return item;};
 return {
  async getDiseases(){return clone(items);},
  async getDisease(id){return clone(find(id));},
  async getPage(query){let rows=items.filter(item=>(!query.group||item.sectionUrl===query.group)&&(!query.category||item.category===query.category)&&(!query.q||[item.title,item.code,item.text,item.rawText].some(value=>value.toLocaleLowerCase("uk-UA").includes(query.q.toLocaleLowerCase("uk-UA")))));const [field,order]=query.sort.split("-");rows.sort((a,b)=>String(field==="code"?a.code:a.title).localeCompare(String(field==="code"?b.code:b.title),"uk-UA")*(order==="desc"?-1:1));const total=rows.length;const totalPages=Math.max(1,Math.ceil(total/6));const page=Math.min(query.page,totalPages);return {data:clone(rows.slice((page-1)*6,page*6)),page,perPage:6,total,totalPages};},
  async createItem(item){const created={...item,id:crypto.randomUUID()};items.push(created);return clone(created);},
  async updateItem(id,patch){const item=find(id);Object.assign(item,patch);return clone(item);},
  async deleteItem(id){find(id);items=items.filter(item=>String(item.id)!==String(id));}
 };
}
export function describeError(error){
 if(error instanceof NotFoundError||error&&error.name==="NotFoundError")return "Nie znaleziono pozycji.";
 if(error&&Number(error.status)===404)return "Nie znaleziono pozycji.";
 if(error&&Number(error.status)>=500||error&&Number(error.status)===429)return "Serwer jest tymczasowo niedostępny. Spróbuj ponownie później.";
 if(error instanceof TypeError||error&&error.name==="TimeoutError")return "Nie udało się połączyć z serwerem. Sprawdź połączenie.";
 return "Nie udało się wykonać operacji. Sprawdź dane i spróbuj ponownie.";
}
export async function createCatalogService(){
 const response=await fetch("api/db.seed.json");if(!response.ok)throw new Error("Nie udało się załadować katalogu początkowego");
 const data=await response.json();const seed=Array.isArray(data.diseases)?data.diseases:[];
 if(LOCAL)return createHttpService();
 const navigation=performance.getEntriesByType("navigation")[0];if(navigation&&navigation.type==="reload")sessionStorage.removeItem("disease-mock-handoff");const handoff=sessionStorage.getItem("disease-mock-handoff");
 if(handoff){try{const snapshot=JSON.parse(handoff);if(Array.isArray(snapshot)&&snapshot.every(isDisease))return createMockService(snapshot);}catch(error){console.warn("Odrzucono tymczasowy stan danych demonstracyjnych",error);}}
 return createMockService(seed);
}
