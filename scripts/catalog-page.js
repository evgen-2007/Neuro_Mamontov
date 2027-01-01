import {createCatalogService,describeError} from "./disease-runtime.js";
import {updateWithTransition,setTransitionName} from "./motion.js";
const categories=["Гострі порушення мозкового кровообігу","Судинні ураження та аномалії","Хронічні цереброваскулярні стани","Наслідки цереброваскулярних подій","Демієлінізуючі захворювання ЦНС","Розлади з головним болем та епілепсія","Інфекційні захворювання ЦНС","Нейродегенеративні захворювання","Травматичні ураження ЦНС"];
const groups=["cerebrovascular.html","demyelinating.html","headache-epilepsy.html","infectious.html","neurodegenerative.html","traumatic.html"];
const sorts=["title-asc","title-desc","code-asc","code-desc"];
function readQuery(){const p=new URLSearchParams(location.search);const page=Number(p.get("page"));const category=p.get("category")??"";const group=p.get("group")??"";const sort=p.get("sort")??"title-asc";return {q:(p.get("q")??"").trim().slice(0,120),group:groups.includes(group)?group:"",category:categories.includes(category)?category:"",sort:sorts.includes(sort)?sort:"title-asc",page:Number.isSafeInteger(page)&&page>0?page:1};}
function writeQuery(q){const p=new URLSearchParams();if(q.q)p.set("q",q.q);if(q.group)p.set("group",q.group);if(q.category)p.set("category",q.category);if(q.sort!=="title-asc")p.set("sort",q.sort);if(q.page>1)p.set("page",String(q.page));return p.toString();}
const service=await createCatalogService();const form=document.querySelector("#catalogFilters");const list=document.querySelector("#diseaseList");const pagination=document.querySelector("#catalogPagination");const status=document.querySelector("#catalogStatus");const heading=document.querySelector("#catalogHeading");let query=readQuery();let active=null;let debounce=null;let activeNotice="";
function setAddress(method){const url=new URL(location.href);url.search=writeQuery(query);history[method+"State"](null,"",url);}
function showNotice(){const p=new URLSearchParams(location.search);const notice=p.get("notice");const known=["Позицію додано","Зміни збережено","Позицію видалено"];activeNotice=notice&&known.includes(notice)?notice:"";if(activeNotice){status.textContent=activeNotice;status.hidden=false;}else if(notice)status.hidden=true;if(notice){p.delete("notice");const url=new URL(location.href);url.search=p.toString();history.replaceState(null,"",url);}}
function fillForm(){for(const [name,value] of Object.entries(query)){const field=form.elements.namedItem(name);if(field instanceof HTMLInputElement||field instanceof HTMLSelectElement)field.value=String(value);}}
function createCard(item,index){
 const card=document.createElement("article");card.className="card";
 card.style.setProperty("--stagger-index",String(Math.min(index,10)));
 const step=getComputedStyle(document.documentElement).getPropertyValue("--motion-stagger-step").trim()||"0ms";
 const amount=Number.parseFloat(step)||0;const unit=step.endsWith("ms")?"ms":"s";
 card.style.setProperty("--stagger-delay",String(Math.min(index,10)*amount)+unit);
 card.classList.add("motion-ready");
 card.style.viewTransitionName="match-element";
 const link=document.createElement("a");link.href="details.html?id="+encodeURIComponent(String(item.id));
 const image=document.createElement("img");image.src="Asset/1_img.jpg";image.alt="";image.width=640;image.height=360;image.loading=index===0?"eager":"lazy";image.decoding="async";image.setAttribute("aria-hidden","true");setTransitionName(image,item.id);
 const title=document.createElement("h2");title.textContent=item.title;
 const desc=document.createElement("p");desc.textContent=item.text;
 const code=document.createElement("p");code.textContent="Код МКХ-11: "+item.code;
 const reviewed=document.createElement("p");reviewed.textContent=item.reviewedAt?item.reviewedAt:"";
 const content=document.createElement("div");content.className="card-content";content.append(title,desc,code,reviewed);link.append(image,content);card.append(link);return card;
}
function render(items){list.replaceChildren();items.forEach((item,index)=>list.append(createCard(item,index)));}
function renderPages(page){pagination.replaceChildren();if(page.totalPages<=1)return;const nav=document.createElement("nav");nav.setAttribute("aria-label","Сторінки каталогу");for(let n=1;n<=page.totalPages;n++){const a=document.createElement("a");const next={...query,page:n};a.href=location.pathname+(writeQuery(next)?"?"+writeQuery(next):"");a.textContent=String(n);if(n===page.page)a.setAttribute("aria-current","page");a.addEventListener("click",event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();query=next;setAddress("push");void load().then(()=>heading.focus());});nav.append(a);}pagination.append(nav);}
async function load(){active?.abort();const controller=new AbortController();active=controller;list.setAttribute("aria-busy","true");list.replaceChildren();for(let n=0;n<6;n++){const skeleton=document.createElement("div");skeleton.className="rest-skeleton";skeleton.setAttribute("aria-hidden","true");list.append(skeleton);}try{const page=await service.getPage(query,controller.signal);if(controller.signal.aborted)return;if(page.page!==query.page){query={...query,page:page.page};setAddress("replace");}updateWithTransition(()=>{render(page.data);renderPages(page);});if(!page.data.length){status.textContent="За заданими умовами захворювань не знайдено.";status.hidden=false;}else if(activeNotice){status.textContent=activeNotice;status.hidden=false;}else status.hidden=true;}catch(error){if(controller.signal.aborted)return;console.error("Помилка завантаження каталогу:",error);status.textContent="Не вдалося завантажити каталог. "+describeError(error);status.hidden=false;status.focus();}finally{if(!controller.signal.aborted)list.setAttribute("aria-busy","false");}}
function restore(){query=readQuery();fillForm();showNotice();const normalized=writeQuery(query);const params=new URLSearchParams(location.search);params.delete("notice");if(params.toString()!==normalized)history.replaceState(null,"",location.pathname+(normalized?"?"+normalized:""));void load();}
form.addEventListener("input",event=>{if(event.target instanceof HTMLInputElement&&event.target.name==="q"){query={...query,q:event.target.value,page:1};active?.abort();setAddress("replace");clearTimeout(debounce);debounce=setTimeout(()=>void load(),250);}});
form.addEventListener("change",event=>{if(event.target instanceof HTMLSelectElement){query={...query,[event.target.name]:event.target.value,page:1};if(event.target.name==="group")query.category="";fillForm();setAddress("push");void load();}});
form.addEventListener("reset",event=>{event.preventDefault();query={q:"",group:"",category:"",sort:"title-asc",page:1};fillForm();setAddress("push");void load();});
addEventListener("popstate",restore);restore();
