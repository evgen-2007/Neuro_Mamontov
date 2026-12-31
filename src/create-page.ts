import type { DiseaseService } from "./disease-service.js";
import type { NewDisease } from "./types/menu-item-patch.js";
import { setPending } from "./form-state.js";
import { NOTICES } from "./notice.js";
export function initCreatePage(service:DiseaseService,form:HTMLFormElement):void{
 const status=form.querySelector<HTMLElement>('[role="status"]');if(!status)return;
 form.addEventListener("submit",async event=>{event.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const category=String(data.get("category")??"");const title=String(data.get("title")??"").trim();const code=String(data.get("code")??"").trim();const text=String(data.get("text")??"").trim();const sectionMap:Record<string,string>={ "Цереброваскулярні захворювання":"cerebrovascular.html","Нейродегенеративні захворювання":"neurodegenerative.html","Демієлінізуючі захворювання ЦНС":"demyelinating.html","Розлади з головним болем та епілепсія":"headache-epilepsy.html","Інфекційні захворювання ЦНС":"infectious.html","Травматичні ураження ЦНС":"traumatic.html"};
 const slug=String(data.get("slug")??"").trim().toLowerCase().replace(/[^a-z0-9-]/g,"-");
 const item:NewDisease={url:"details.html",title,code,category,sectionUrl:sectionMap[category]??"classifications.html",text,rawText:text};
 setPending(form,true,status,"Додавання позиції…");
 try{const created=await service.createItem(item);const target=new URL("details.html",location.href);target.searchParams.set("id",created.id);target.searchParams.set("notice",NOTICES.created);if(slug)target.searchParams.set("slug",slug);location.assign(target.href);}
 catch(error:unknown){status.textContent=error instanceof Error?error.message:"Не вдалося додати позицію. Спробуйте ще раз.";}
 finally{setPending(form,false,status,status.textContent);}
 });
}
