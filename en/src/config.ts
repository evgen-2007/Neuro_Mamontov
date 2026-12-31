export const API_BASE_URL = "http://localhost:3000";
export const REQUEST_TIMEOUT_MS = 5000;
export type DataSource = "api" | "mock";
export function isLocalHost(hostname:string):boolean {
 if(hostname==="localhost"||hostname==="::1"||hostname.startsWith("127."))return true;
 const parts=hostname.split(".").map(Number);
 if(parts.length!==4||parts.some(part=>!Number.isInteger(part)||part<0||part>255))return false;
 return parts[0]===10||(parts[0]===192&&parts[1]===168)||(parts[0]===172&&parts[1]>=16&&parts[1]<=31);
}
export function getApiBaseUrl(hostname:string):string {
 return "http://"+(hostname==="localhost"||hostname==="127.0.0.1"?"localhost":hostname)+":3000";
}
export function readDataSource(search:string,hostname:string):DataSource {
 const forced=new URLSearchParams(search).get("source");
 if(forced==="api"||forced==="mock")return forced;
 return isLocalHost(hostname)?"api":"mock";
}
