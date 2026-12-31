import {createHttpService} from "../build/src/http-service.js";
import {createMockService} from "../build/src/mock-service.js";
import {readNotice} from "../build/src/notice.js";
const local=location.hostname==="localhost"||location.hostname==="127.0.0.1";
const params=new URLSearchParams(location.search);const id=params.get("id")??"";
const status=document.querySelector("#detailStatus");const notice=readNotice(location.search);if(notice){status.textContent=notice;status.hidden=false;params.delete("notice");const clean=new URL(location.href);clean.search=params.toString();history.replaceState(null,"",clean);}
const rawRecord=params.get("record");
if(rawRecord){try{const value=JSON.parse(rawRecord);if(value&&typeof value==="object"&&"title" in value&&"text" in value){document.querySelector("#diseaseTitle").textContent=String(value.title);document.querySelector("#diseaseText").textContent=String(value.rawText??value.text);document.querySelector("#diseaseCode").textContent="Код МКХ-11: "+String(value.code??"");}}catch{status.textContent="Не вдалося прочитати переданий запис.";}}
else{const response=await fetch("api/db.seed.json");const database=await response.json();const seed=Array.isArray(database.diseases)?database.diseases:[];const service=local?createHttpService():createMockService(seed);try{const item=await service.getDisease(id);document.querySelector("#diseaseTitle").textContent=item.title;document.querySelector("#diseaseText").textContent=item.rawText;document.querySelector("#diseaseCode").textContent="Код МКХ-11: "+item.code;}catch(error){status.textContent=error?.name==="NotFoundError"?"Позицію не знайдено.":"Не вдалося завантажити матеріал.";}}
