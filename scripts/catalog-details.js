import {createHttpService} from "../build/src/http-service.js";
import {createMockService} from "../build/src/mock-service.js";
import {readNotice} from "../build/src/notice.js";
const local=location.hostname==="localhost"||location.hostname==="127.0.0.1";
const response=await fetch("api/db.seed.json");const database=await response.json();const seed=Array.isArray(database.diseases)?database.diseases:[];
const service=local?createHttpService():createMockService(seed);const id=new URLSearchParams(location.search).get("id")??"";
const title=document.querySelector("#diseaseTitle");const text=document.querySelector("#diseaseText");const code=document.querySelector("#diseaseCode");const status=document.querySelector("#detailStatus");
const notice=readNotice(location.search);if(notice){status.textContent=notice;status.hidden=false;}
try{const item=await service.getDisease(id);title.textContent=item.title;text.textContent=item.rawText;code.textContent="Код МКХ-11: "+item.code;}catch(error){status.textContent=error?.name==="NotFoundError"?"Позицію не знайдено.":"Не вдалося завантажити матеріал.";}
