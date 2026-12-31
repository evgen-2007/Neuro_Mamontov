export const NOTICES = {created:"Позицію додано",updated:"Зміни збережено",deleted:"Позицію видалено",unchanged:"Змін немає"} as const;
export type Notice = typeof NOTICES[keyof typeof NOTICES];
export function readNotice(search:string):Notice|null{
 const value=new URLSearchParams(search).get("notice");
 return Object.values(NOTICES).includes(value as Notice)?value as Notice:null;
}
