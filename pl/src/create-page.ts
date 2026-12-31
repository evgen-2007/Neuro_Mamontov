import type { DiseaseService } from "./disease-service.js";
import type { NewDisease } from "./types/menu-item-patch.js";
import { setPending } from "./form-state.js";
import { NOTICES } from "./notice.js";
import { describeError } from "./errors.js";
export function initCreatePage(service:DiseaseService,form:HTMLFormElement):void{
 const status=form.querySelector<HTMLElement>('[role="status"]');if(!status)return;
 form.addEventListener("submit",async event=>{
  event.preventDefault();if(!form.reportValidity())return;const data=new FormData(form);const category=String(data.get("category")??"");const title=String(data.get("title")??"").trim();const code=String(data.get("code")??"").trim();const text=String(data.get("text")??"").trim();
  const sections:Record<string,string>={"Гострі порушення мозкового кровообігу":"cerebrovascular.html","Судинні ураження та аномалії":"cerebrovascular.html","Хронічні цереброваскулярні стани":"cerebrovascular.html","Наслідки цереброваскулярних подій":"cerebrovascular.html","Демієлінізуючі захворювання ЦНС":"demyelinating.html","Розлади з головним болем та епілепсія":"headache-epilepsy.html","Інфекційні захворювання ЦНС":"infectious.html","Нейродегенеративні захворювання":"neurodegenerative.html","Травматичні ураження ЦНС":"traumatic.html"};
  const item:NewDisease={url:"details.html",title,code,category,sectionUrl:sections[category]??"classifications.html",text,rawText:text};
  setPending(form,true,status,"Додавання позиції…");
  try{const existing=await service.getDiseases();if(existing.some(entry=>entry.title.trim().toLocaleLowerCase("uk-UA")===title.toLocaleLowerCase("uk-UA"))){status.textContent="Позиція з такою назвою вже існує.";return;}const created=await service.createItem(item);const target=new URL("details.html",location.href);target.searchParams.set("id",created.id);target.searchParams.set("notice",NOTICES.created);target.searchParams.set("record",JSON.stringify(created));location.assign(target.href);}
  catch(error:unknown){status.textContent=describeError(error);}
  finally{setPending(form,false,status,status.textContent??"");}
 });
}
