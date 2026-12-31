import {createHttpService} from "../build/src/http-service.js";
import {createMockService} from "../build/src/mock-service.js";
const local=location.hostname==="localhost"||location.hostname==="127.0.0.1";
const response=await fetch("api/db.seed.json");const database=await response.json();const seed=Array.isArray(database.diseases)?database.diseases:[];
const service=local?createHttpService():createMockService(seed,{randomId:()=>crypto.randomUUID()});
const form=document.querySelector("#editDiseaseForm");const status=document.querySelector("#editStatus");const id=new URLSearchParams(location.search).get("id")??"";
const dialog=document.querySelector("#deleteDialog");
const setStatus=value=>{if(status)status.textContent=value;};
const editable=["title","code","category","text"];
let original=null;
function formData(){const result={};for(const name of editable){const field=form.elements.namedItem(name);if(field)result[name]=field.value.trim();}return result;}
function fill(item){for(const [name,value] of Object.entries(item)){const field=form.elements.namedItem(name);if(field instanceof HTMLInputElement||field instanceof HTMLTextAreaElement||field instanceof HTMLSelectElement)field.value=String(value??"");}}
async function load(){form.hidden=true;setStatus("Завантаження…");try{original=await service.getDisease(id);fill(original);form.hidden=false;setStatus("");}catch(error){setStatus(error?.name==="NotFoundError"?"Позицію не знайдено. Відкрийте каталог захворювань.":error.message);}}
if(form){await load();form.addEventListener("submit",async event=>{event.preventDefault();if(!form.reportValidity()||!original)return;const next={...original,...formData(),rawText:formData().text};const patch={};for(const key of editable){if(original[key]!==next[key])patch[key]=next[key];}if(original.rawText!==next.rawText)patch.rawText=next.rawText;if(!Object.keys(patch).length){setStatus("Змін немає");return;}const buttons=form.querySelectorAll("button");buttons.forEach(button=>button.disabled=true);form.setAttribute("aria-busy","true");setStatus("Збереження змін…");try{const saved=await service.updateItem(id,patch);location.assign("details.html?id="+encodeURIComponent(saved.id)+"&notice="+encodeURIComponent("Зміни збережено")+"&record="+encodeURIComponent(JSON.stringify(saved)));}catch(error){setStatus(error.message||"Не вдалося зберегти зміни");}finally{buttons.forEach(button=>button.disabled=false);form.setAttribute("aria-busy","false");}});}
document.querySelector("[data-open-delete]")?.addEventListener("click",()=>dialog?.showModal());
dialog?.querySelector("[data-confirm-delete]")?.addEventListener("click",async()=>{try{await service.deleteItem(id);location.assign("classifications.html?notice="+encodeURIComponent("Позицію видалено"));}catch(error){setStatus(error.message||"Не вдалося видалити позицію");}finally{dialog.close();}});
dialog?.querySelector("[data-cancel-delete]")?.addEventListener("click",()=>dialog.close());
