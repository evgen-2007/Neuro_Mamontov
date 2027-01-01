export function prefersReducedMotion(){return typeof window!=="undefined"&&typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;}
export function canUseViewTransitions(){return !prefersReducedMotion()&&typeof document!=="undefined"&&typeof document.startViewTransition==="function";}
export function updateWithTransition(update){if(typeof update!=="function")throw new TypeError("update must be a function");if(!canUseViewTransitions()){update();return null;}return document.startViewTransition(update);}
export function setTransitionName(element,id){if(!element||!element.style)throw new TypeError("A styled element is required");const safeId=Array.from(String(id??""),char=>/[a-zA-Z0-9_-]/.test(char)?char:"-"+char.codePointAt(0).toString(16)+"-").join("");const name="disease-"+(safeId||"unknown");element.style.setProperty("view-transition-name",name);return name;}
function durationMs(token){const value=getComputedStyle(document.documentElement).getPropertyValue(token).trim();const amount=Number.parseFloat(value)||0;return value.endsWith("ms")?amount:amount*1000;}
export function observeTransientMessages(root=document){if(prefersReducedMotion()||typeof MutationObserver==="undefined")return null;const animate=element=>{if(!(element instanceof HTMLElement)||element.hidden||!element.textContent.trim())return;const duration=durationMs("--motion-duration-normal");if(duration<=0)return;element.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"translateY(0)"}],{duration,easing:"cubic-bezier(0.2, 0.8, 0.2, 1)",fill:"both"});};const observer=new MutationObserver(records=>{for(const record of records){const target=record.target instanceof HTMLElement?record.target:record.target.parentElement;if(target?.matches('[role="status"],[role="alert"],[data-error-state],[data-empty-state]'))animate(target);}});observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["hidden"]});return observer;}
function createCard(card,index){
 const bounded=Math.min(index,10);card.style.setProperty("--stagger-index",String(bounded));
 const step=getComputedStyle(document.documentElement).getPropertyValue("--motion-stagger-step").trim()||"0ms";const amount=Number.parseFloat(step)||0;const unit=step.endsWith("ms")?"ms":"s";card.style.setProperty("--stagger-delay",String(bounded*amount)+unit);
 card.style.setProperty("view-transition-name","match-element");card.classList.add("motion-ready");
 return card;
}
function prepareCardAnimations(){
 document.querySelectorAll(".catalog-grid > .card, .rest-catalog-grid > .card, .related-items > .card").forEach(createCard);
}
function syncAriaStates(){
 const syncPopover=button=>{
  const targetId=button.getAttribute("popovertarget");
  const target=targetId?document.getElementById(targetId):null;
  if(!target)return;
  const update=()=>{let open=false;try{open=target.matches(":popover-open");}catch{open=!target.hidden;}button.setAttribute("aria-expanded",String(open));};
  update();target.addEventListener("toggle",update);
 };
 document.querySelectorAll("button[popovertarget]").forEach(syncPopover);
 document.querySelectorAll("details").forEach(details=>{
  const summary=details.querySelector(":scope > summary");
  if(!summary)return;
  const update=()=>summary.setAttribute("aria-expanded",String(details.open));
  update();details.addEventListener("toggle",update);
 });
}
if(typeof document!=="undefined"){
 const start=()=>{observeTransientMessages();syncAriaStates();prepareCardAnimations();};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
}

