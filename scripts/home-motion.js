(()=>{"use strict";
const doc=document,root=doc.documentElement;
if(!("IntersectionObserver"in window)||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const groups=[
 [".home-hero",0],[".home-assistant-feature",0],[".home-search-panel",0],
 [".home-stat",65],[".home-section-heading",0],[".home-category-card",65],
 [".home-step",80],[".home-guide-card",75],[".home-audience-card",75],[".home-expert-main",0],[".home-feedback-card",0],[".home-resource-heading",0],[".home-resource-card",55],
 [".news-ticker-section",0]
];
const elements=new Set();
for(const [selector,step] of groups)doc.querySelectorAll(selector).forEach((el,index)=>{
 if(elements.has(el))return;
 elements.add(el);el.classList.add("home-motion-reveal");
 el.style.setProperty("--home-motion-delay",Math.min(index,7)*step+"ms");
});
if(!elements.size)return;
root.classList.add("home-motion-enabled");
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  entry.target.classList.add("is-visible");observer.unobserve(entry.target);
 }
},{threshold:.12,rootMargin:"0px 0px -5% 0px"});
elements.forEach(el=>observer.observe(el));
})();