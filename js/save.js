export const SAVE_KEY="fcm26-save-v2";
export const SAVE_VERSION=2;
function migrate(save){
  if(!save||typeof save!=="object")throw new Error("Saxlama məlumatı etibarsızdır");
  save.version=SAVE_VERSION;
  if(!save.club||typeof save.club.name!=="string"||typeof save.club.short!=="string")throw new Error("Klub məlumatları korlanıb");
  if(!Array.isArray(save.players)||save.players.length<1)throw new Error("Futbolçu məlumatları korlanıb");
  if(!Number.isFinite(save.club.budget)||save.club.budget<0)throw new Error("Büdcə məlumatı etibarsızdır");
  save.lineup=Array.isArray(save.lineup)?save.lineup.filter(id=>save.players.some(p=>p&&p.id===id)):[];
  save.results=Array.isArray(save.results)?save.results:[];
  save.achievements=Array.isArray(save.achievements)?save.achievements:[];
  save.settings={language:"az",liveMode:false,...(save.settings||{})};
  save.tactics={formation:"4-3-3",attack:"balanced",mental:"balanced",style:"possession",defense:"medium",press:"medium",pass:"short",tempo:"normal",...(save.tactics||{})};
  return save;
}
export function loadSave(){
  try{const raw=localStorage.getItem(SAVE_KEY)||localStorage.getItem("fcm26-save-v1");if(!raw)return null;const parsed=JSON.parse(raw);return migrate(parsed)}catch(e){console.warn(e);return null}
}
export function saveGame(state){state.updatedAt=Date.now();localStorage.setItem(SAVE_KEY,JSON.stringify(state));return true}
export function exportSave(state){
  const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`${state.club.short||"FCM26"}-save.json`;a.click();URL.revokeObjectURL(a.href);
}
export async function importSave(file){
  const text=await file.text(),save=JSON.parse(text);
  if(!save||typeof save!== "object")throw new Error("Keçərli FCM 26 saxlama faylı deyil");
  const migrated=migrate(save);
  if(!migrated.league||!Array.isArray(migrated.league.clubs)||!Array.isArray(migrated.league.fixtures))throw new Error("Liqa məlumatları korlanıb");
  if(migrated.lineup.length>11)throw new Error("Əsas heyət 11 oyunçudan çoxdur");
  if(new Set(migrated.players.map(p=>p?.id)).size!==migrated.players.length)throw new Error("Təkrarlanan futbolçu ID-si aşkar edildi");
  save.updatedAt=Date.now();
  localStorage.setItem(SAVE_KEY,JSON.stringify(migrated));return migrated;
}
