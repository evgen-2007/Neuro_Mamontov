import {createHttpService} from "../build/src/http-service.js";
import {createMockService} from "../build/src/mock-service.js";
const root=location.hostname==="localhost"||location.hostname==="127.0.0.1";
async function loadSeed(){const response=await fetch("api/db.seed.json");if(!response.ok)throw new Error("Не вдалося завантажити каталог");const data=await response.json();return Array.isArray(data.diseases)?data.diseases:[];}
const seed=await loadSeed();
const service=root?createHttpService():createMockService(seed,{randomId:()=>crypto.randomUUID()});
const form=document.querySelector("#diseaseForm");
const status=document.querySelector("#formStatus");
const listing=document.querySelector("#diseaseRows");
const categories=[...new Set(seed.map(item=>item.category))];
function show(text){if(status)status.textContent=text;}
function fillCategories(){const select=form?.elements.namedItem("category");if(!(select instanceof HTMLSelectElement))return;for(const category of categories){const option=document.createElement("option");option.value=category;option.textContent=category;select.append(option);}}
async function render(){if(!listing)return;try{const records=await service.getDiseases();listing.replaceChildren();for(const item of records){const row=document.createElement("tr");for(const value of [item.id,item.title,item.category,item.code]){const cell=document.createElement("td");cell.textContent=String(value);row.append(cell);}const actions=document.createElement("td");const edit=document.createElement("a");edit.href="edit-item.html?id="+encodeURIComponent(item.id);edit.textContent="Редагувати";actions.append(edit);row.append(actions);listing.append(row);}}catch(error){show(error instanceof Error?error.message:"Помилка завантаження");}}
fillCategories();
if(form){form.addEventListener("submit",async event=>{event.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const title=String(data.get("title")??"").trim();const code=String(data.get("code")??"").trim();const category=String(data.get("category")??"");const text=String(data.get("text")??"").trim();const section=seed.find(item=>item.category===category)?.sectionUrl??"classifications.html";const item={url:"details.html",title,code,category,sectionUrl:section,text,rawText:text};const button=form.querySelector('button[type="submit"]');if(button)button.disabled=true;form.setAttribute("aria-busy","true");show("Додавання позиції…");try{const created=await service.createItem(item);location.assign("details.html?id="+encodeURIComponent(created.id)+"&notice="+encodeURIComponent("Позицію додано")+"&record="+encodeURIComponent(JSON.stringify(created)));}catch(error){show(error instanceof Error?error.message:"Не вдалося додати позицію");}finally{if(button)button.disabled=false;form.setAttribute("aria-busy","false");}});}
await render();
