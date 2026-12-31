import type { Disease } from "./types/disease.js";
export function setPending(form:HTMLFormElement,pending:boolean,status:HTMLElement,message:string):void{
 form.setAttribute("aria-busy",String(pending));
 for(const button of form.querySelectorAll<HTMLButtonElement>('button[type="submit"],button[data-operation]'))button.disabled=pending;
 status.textContent=message;
}
export function fillItemForm(form:HTMLFormElement,item:Disease):void{
 const values:Record<string,string>={id:item.id,title:item.title,code:item.code,category:item.category,text:item.text};
 for(const [name,value] of Object.entries(values)){const field=form.elements.namedItem(name);if(field instanceof HTMLInputElement||field instanceof HTMLTextAreaElement||field instanceof HTMLSelectElement)field.value=value;}
}
