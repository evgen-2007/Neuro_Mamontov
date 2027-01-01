import {createCatalogService,describeError} from "./disease-runtime.js";
const locale="pl";
const groups=["cerebrovascular.html","demyelinating.html","headache-epilepsy.html","infectious.html","neurodegenerative.html","traumatic.html"];
const sorts=["title-asc","title-desc","code-asc","code-desc"];
const messages={"empty":"Nie znaleziono chorób spełniających wybrane kryteria.","error":"Nie udało się załadować katalogu.","code":"ICD-11","count":"Wyświetlono"};
function readQuery(){const p=new URLSearchParams(location.search);const group=p.get("group")??"";const category=p.get("category")??"";const sort=p.get("sort")??"title-asc";return {q:(p.get("q")??"").trim().slice(0,120),group:groups.includes(group)?group:"",category,sort:sorts.includes(sort)?sort:"title-asc"};}
function writeQuery(q){const p=new URLSearchParams();if(q.q)p.set("q",q.q);if(q.group)p.set("group",q.group);if(q.category)p.set("category",q.category);if(q.sort!=="title-asc")p.set("sort",q.sort);return p.toString();}
const service=await createCatalogService();
const form=document.querySelector("#catalogFilters");
const list=document.querySelector("#diseaseList");
const status=document.querySelector("#catalogStatus");
let query=readQuery();let allDiseases=[];let debounce=null;
function setAddress(method){const url=new URL(location.href);url.search=writeQuery(query);history[method+"State"](null,"",url);}
function fillForm(){for(const [name,value] of Object.entries(query)){const field=form.elements.namedItem(name);if(field instanceof HTMLInputElement||field instanceof HTMLSelectElement)field.value=String(value);}const categoryField=form.elements.namedItem("category");if(categoryField instanceof HTMLSelectElement){for(const option of categoryField.options){const parent=option.parentElement;const group=parent?.tagName==="OPTGROUP"?parent.dataset.group:"";option.disabled=Boolean(query.group&&group&&group!==query.group);}}}
function filteredItems(){const q=query.q.toLocaleLowerCase(locale==="uk"?"uk-UA":locale==="pl"?"pl-PL":"en");const rows=allDiseases.filter(item=>(!query.group||item.sectionUrl===query.group)&&(!query.category||item.category===query.category)&&(!q||[item.title,item.code,item.text,item.rawText].some(value=>String(value??"").toLocaleLowerCase(locale==="uk"?"uk-UA":locale==="pl"?"pl-PL":"en").includes(q))));const [field,order]=query.sort.split("-");const collator=new Intl.Collator(locale,{sensitivity:"base",numeric:true});rows.sort((a,b)=>collator.compare(String(field==="code"?a.code:a.title),String(field==="code"?b.code:b.title))*(order==="desc"?-1:1));return rows;}
function createTab(item){const link=document.createElement("a");link.className="catalog-disease-tab";link.href=item.url;link.setAttribute("aria-label",item.title+" — "+messages.code+" "+item.code);const title=document.createElement("span");title.className="catalog-disease-tab-title";title.textContent=item.title;const code=document.createElement("small");code.className="catalog-disease-tab-code";code.textContent=item.code;link.append(title,code);return link;}
function render(){const rows=filteredItems();const fragment=document.createDocumentFragment();for(const item of rows)fragment.append(createTab(item));list.replaceChildren(fragment);list.setAttribute("aria-busy","false");status.textContent=rows.length?messages.count+" "+rows.length+" / "+allDiseases.length:messages.empty;status.hidden=false;}
function update(){render();setAddress("replace");}
function restore(){query=readQuery();fillForm();render();}
form.addEventListener("input",event=>{if(event.target instanceof HTMLInputElement&&event.target.name==="q"){query={...query,q:event.target.value};clearTimeout(debounce);debounce=setTimeout(update,120);}});
form.addEventListener("change",event=>{if(event.target instanceof HTMLSelectElement){query={...query,[event.target.name]:event.target.value};if(event.target.name==="group")query.category="";fillForm();update();}});
form.addEventListener("reset",event=>{event.preventDefault();query={q:"",group:"",category:"",sort:"title-asc"};fillForm();update();});
addEventListener("popstate",restore);
try{allDiseases=await service.getDiseases();allDiseases.sort((a,b)=>a.title.localeCompare(b.title,locale));restore();}
catch(cause){console.error("Catalogue load failed",cause);list.replaceChildren();list.setAttribute("aria-busy","false");status.textContent=messages.error+" "+describeError(cause);status.hidden=false;}
