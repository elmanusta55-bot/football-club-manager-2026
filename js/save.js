export const SAVE_KEY="fcm26-save-v1";
export function loadSave(){
  try{const raw=localStorage.getItem(SAVE_KEY);if(!raw)return null;const save=JSON.parse(raw);if(save.version!==1||!save.club||!Array.isArray(save.players))throw new Error("Uyğunsuz saxlama versiyası");return save}catch(e){console.warn(e);return null}
}
export function saveGame(state){state.updatedAt=Date.now();localStorage.setItem(SAVE_KEY,JSON.stringify(state));return true}
export function exportSave(state){
  const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`${state.club.short||"FCM26"}-save.json`;a.click();URL.revokeObjectURL(a.href);
}
export async function importSave(file){
  const text=await file.text(),save=JSON.parse(text);
  if(save.version!==1||!save.club||!Array.isArray(save.players))throw new Error("Keçərli FCM 26 saxlama faylı deyil");
  localStorage.setItem(SAVE_KEY,JSON.stringify(save));return save;
}
