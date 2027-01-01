import {createCatalogService,describeError} from "./disease-runtime.js";
import {setTransitionName} from "./motion.js";

const params=new URLSearchParams(location.search);
const id=params.get("id")??"";
const status=document.querySelector("#detailStatus");
const titleElement=document.querySelector("#diseaseTitle");
const descriptionElement=document.querySelector("#diseaseText");
const codeElement=document.querySelector("#diseaseCode");
const descriptionMeta=document.querySelector('meta[name="description"]');
const canonical=document.querySelector('link[rel="canonical"]');

function updatePageMetadata(item){
  const title=item.title+" — НейроДовідник (МКХ-11)";
  const description=(item.text||item.rawText||"Детальна інформація про неврологічне захворювання за МКХ-11.").replace(/\s+/g," ").trim().slice(0,300);
  document.title=title;
  if(descriptionMeta) descriptionMeta.content=description;
  const url=new URL("details.html",location.href);
  if(item.id!==undefined) url.searchParams.set("id",String(item.id));
  if(canonical) canonical.href=url.href;
  for(const [property,content] of [["og:title",title],["og:description",description],["og:url",url.href]]){
    let meta=document.querySelector('meta[property="'+property+'"]');
    if(meta) meta.content=content;
  }
}
function createDiseaseJsonLd(item){
  return {
    "@context":"https://schema.org",
    "@type":"MedicalCondition",
    "name":item.title,
    "description":String(item.text||item.rawText||"").replace(/\s+/g," ").trim().slice(0,1000),
    "code":{"@type":"MedicalCode","codeValue":String(item.code||""),"codingSystem":"ICD-11"},
    "url":new URL("details.html?id="+encodeURIComponent(String(item.id)),location.href).href,
    "inLanguage":"uk"
  };
}
function renderDiseaseStructuredData(item){
  let script=document.querySelector("#diseaseStructuredData");
  if(!script){script=document.createElement("script");script.id="diseaseStructuredData";script.type="application/ld+json";document.head.append(script);}
  script.textContent=JSON.stringify(createDiseaseJsonLd(item));
}
function renderItem(item){
  const heroImage=document.querySelector('.detail-picture img');
  if(heroImage) setTransitionName(heroImage,item.id);
  titleElement.textContent=item.title;
  descriptionElement.textContent=String(item.rawText??item.text??"");
  codeElement.textContent="Код МКХ-11: "+String(item.code??"");
  updatePageMetadata(item);
  renderDiseaseStructuredData(item);
}
function showStatus(message){status.textContent=message;status.hidden=false;status.focus();}
const notice=params.get("notice");
if(notice){
  const known=["Позицію додано","Зміни збережено","Позицію видалено"];
  if(known.includes(notice)){status.textContent=notice;status.hidden=false;}
  params.delete("notice");
  const clean=new URL(location.href);clean.search=params.toString();history.replaceState(null,"",clean);
}
const raw=params.get("record");
if(raw){
  params.delete("record");
  const clean=new URL(location.href);clean.search=params.toString();history.replaceState(null,"",clean);
  try{
    const item=JSON.parse(raw);
    if(item&&typeof item==="object"&&typeof item.title==="string"&&typeof item.text==="string") renderItem(item);
    else showStatus("Отримано некоректний запис.");
  }catch{showStatus("Не вдалося прочитати запис.");}
}else{
  try{
    if(!id) throw new Error("Не вказано ідентифікатор захворювання.");
    const service=await createCatalogService();
    const item=await service.getDisease(id);
    renderItem(item);
  }catch(error){
    console.error("Помилка завантаження сторінки захворювання:",error);
    showStatus(describeError(error));
  }
}
