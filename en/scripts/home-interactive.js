(()=>{"use strict";
const root=document.querySelector(".home-hero");if(!root)return;
const lang=document.documentElement.lang.slice(0,2);
const content={
uk:{open:"Go to Section",items:[
["Headache and epilepsy","Mags, other kinds of headaches and epileptic disorders.","headache-epilepsy.html"],
["Non-natural symptoms","Poverty, equilibrium violations and coordination in the book of symptoms.","symptoms.html"],
["Non-natural symptoms","Opium, education, and other sensitive occasions, in a theme textbook.","symptoms.html"],
["Neurodegenerative disease.","Memory, attention and cognitive changes: go to the theme group.","neurodegenerative.html"]]},
en:{open:"Explore this section",items:[
["Headache and epilepsy","Migraine, other headache disorders and epileptic conditions.","headache-epilepsy.html"],
["Neurological symptoms","Dizziness, balance and coordination changes are covered in the symptom guide.","symptoms.html"],
["Neurological symptoms","Explore numbness, tingling and other sensory changes in the symptom guide.","symptoms.html"],
["Neurodegenerative diseases","Explore memory, attention and cognitive changes in this clinical group.","neurodegenerative.html"]]},
pl:{open:"Przejdź do działu",items:[
["Bóle głowy i padaczka","Migrena, inne rodzaje bólu głowy i zaburzenia padaczkowe.","headache-epilepsy.html"],
["Objawy neurologiczne","Zawroty głowy, zaburzenia równowagi i koordynacji opisano w przewodniku objawów.","symptoms.html"],
["Objawy neurologiczne","Poznaj drętwienie, mrowienie i inne zaburzenia czucia w przewodniku objawów.","symptoms.html"],
["Choroby neurodegeneracyjne","Poznaj informacje o pamięci, uwadze i zmianach funkcji poznawczych.","neurodegenerative.html"]]}
};
const cfg=content[lang];if(!cfg)return;
const buttons=[...root.querySelectorAll("[data-home-choice]")];
const output=root.querySelector("[data-home-quick-result]");
const link=root.querySelector("[data-home-quick-link]");
buttons.forEach(button=>button.addEventListener("click",()=>{
 const item=cfg.items[Number(button.dataset.homeChoice)];if(!item)return;
 buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
 output.textContent=item[0]+" — "+item[1];
 link.href=item[2];link.textContent=cfg.open+" →";link.hidden=false;
}));
})();