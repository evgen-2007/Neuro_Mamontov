import type {DiseaseService} from "./disease-service.js";
import type {Disease} from "./types/disease.js";
import {diffItem,isEmptyPatch} from "./item-diff.js";
import {fillItemForm,setPending} from "./form-state.js";
import {NOTICES} from "./notice.js";
export function initEditPage(service:DiseaseService,form:HTMLFormElement):void{
 const status=form.querySelector<HTMLElement>('[role="status"]');if(!status)return;const id=new URLSearchParams(location.search).get("id")??"";let original:Disease|null=null;const dialog=form.querySelector<HTMLDialogElement>("dialog");
 const load=async()=>{setPending(form,true,status,"Завантаження позиції…");try{original=await service.getDisease(id);fillItemForm(form,original);form.hidden=false;}catch(error:unknown){form.hidden=true;status.textContent=error instanceof Error&&error.name==="NotFoundError"?"Позицію не знайдено. Посилання на каталог: classifications.html":"Не вдалося завантажити позицію.";}finally{form.setAttribute("aria-busy","false");}};
 void load();
 form.addEventListener("submit",async event=>{event.preventDefault();if(!original||!form.reportValidity())return;const data=new FormData(form);const updated={...original,title:String(data.get("title")??""),code:String(data.get("code")??""),category:String(data.get("category")??""),text:String(data.get("text")??""),rawText:String(data.get("text")??"")===original.text?original.rawText:String(data.get("text")??"")};const patch=diffItem(original,updated);if(isEmptyPatch(patch)){status.textContent=NOTICES.unchanged;return;}setPending(form,true,status,"Збереження змін…");try{const saved=await service.updateItem(id,patch);original=saved;const target=new URL("details.html",location.href);target.searchParams.set("id",saved.id);target.searchParams.set("notice",NOTICES.updated);target.searchParams.set("record",JSON.stringify(saved));location.assign(target.href);}catch(error:unknown){status.textContent=error instanceof Error?error.message:"Не вдалося зберегти зміни.";}finally{form.setAttribute("aria-busy","false");for(const button of form.querySelectorAll<HTMLButtonElement>("button"))button.disabled=false;}});
 form.querySelector<HTMLButtonElement>("[data-delete]")?.addEventListener("click",()=>dialog?.showModal());
 dialog?.querySelector<HTMLButtonElement>("[data-confirm-delete]")?.addEventListener("click",async()=>{setPending(form,true,status,"Видалення позиції…");try{await service.deleteItem(id);location.assign("classifications.html?notice="+encodeURIComponent(NOTICES.deleted));}catch(error:unknown){status.textContent=error instanceof Error?error.message:"Не вдалося видалити позицію.";}finally{form.setAttribute("aria-busy","false");}});
 dialog?.querySelector<HTMLButtonElement>("[data-cancel-delete]")?.addEventListener("click",()=>{if(dialog)dialog.close();});
}
