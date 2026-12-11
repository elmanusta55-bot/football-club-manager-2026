import{createPlayers,POSITIONS,CITIES}from"./database.js";
import{loadSave,saveGame,exportSave,importSave}from"./save.js";
import{simulateMatch}from"./matches.js";
import{createLeague}from"./league.js";
import{i18n}from"./i18n.js";

const I={dashboard:"◈",squad:"♟",tactics:"⌘",transfers:"⇄",matches:"⚽",league:"▦",cups:"♛",training:"▲",youth:"✦",stadium:"▣",finance:"€",infrastructure:"◆",stats:"↗",settings:"⚙"};
const NAV=[
 ["dashboard","İdarəetmə paneli"],["squad","Heyət"],["tactics","Taktika"],["transfers","Transferlər"],["matches","Oyunlar"],["league","Liqa"],["cups","Turnirlər"],["training","Məşqlər"],["youth","Gənclər akademiyası"],["stadium","Stadion"],["finance","Maliyyə"],["infrastructure","Klub infrastrukturu"],["stats","Statistika"],["settings","Parametrlər"]
];
let state=loadSave(),view="dashboard",liveTimer=null;
const $=(q,r=document)=>r.querySelector(q);
const money=n=>new Intl.NumberFormat("az-AZ",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n).replace("€","€ ");
const toast=(text)=>{let s=$(".toast-stack")||(()=>{let e=document.createElement("div");e.className="toast-stack";document.body.append(e);return e})();let t=document.createElement("div");t.className="toast";t.textContent=text;s.append(t);setTimeout(()=>t.remove(),3200)};
const translations={az:{dashboard:"İdarəetmə paneli",newGame:"Yeni klub yarat"},en:{dashboard:"Dashboard",newGame:"Create club"},tr:{dashboard:"Kontrol paneli",newGame:"Kulüp oluştur"}};
function t(k){return(translations[state?.settings?.language||"az"]||translations.az)[k]||k}
function navName(key){
 return i18n[state?.settings?.language||"az"]?.[key]||NAV.find(n=>n[0]===key)?.[1]||key;
}

function initialState(club){
  const all=createPlayers(180);
  const owned=all.slice(0,24).map(p=>({...p,club:club.name}));
  const other=all.slice(24);
  const lineup=owned.slice(0,11).map(p=>p.id);
  return{version:2,club:{...club,budget:15000000,weeklyBudget:450000,managerLevel:1,reputation:55,fans:42000},players:[...owned,...other],lineup,captain:lineup[0]||null,roles:{penalty:lineup[1]||null,freeKick:lineup[2]||null,corner:lineup[3]||null},tactics:{formation:"4-3-3",attack:"balanced",mental:"balanced",style:"possession",defense:"medium",press:"medium",pass:"short",tempo:"normal"},league:createLeague(club,owned),season:2026,week:1,chemistry:72,finance:{history:[{label:"Açılış",in:15000000,out:0}],matchIncome:0,expenses:0},stadium:{capacity:12000,seats:1,lights:1,infrastructure:1,safety:1,construction:null},academy:{level:1},training:{level:1},medical:{level:1},scouting:{level:1},store:{level:1},youth:{players:[],scouted:[]},achievements:[],objectives:createSeasonObjectives(2026),rewards:{last:"",streak:0,weekly:{}},results:[],settings:{language:"az",liveMode:false},cup:null,trainingHistory:[]};
}
function autoSave(){if(state)saveGame(state)}
function createSeasonObjectives(season){
  return[
    {id:`points-${season}`,title:"Liqa xalları",description:"Mövsüm ərzində 12 liqa xalı topla.",target:12,reward:300000,type:"points",progress:0,complete:false,claimed:false},
    {id:`wins-${season}`,title:"Qalib ruhu",description:"Liqa oyunlarında 6 qələbə qazan.",target:6,reward:450000,type:"wins",progress:0,complete:false,claimed:false},
    {id:`academy-${season}`,title:"Akademiyaya sərmayə",description:"Akademiyadan ən azı bir gənci əsas komandaya yüksəlt.",target:1,reward:250000,type:"promotions",progress:0,complete:false,claimed:false}
  ];
}
function updateObjectives(){
  if(!Array.isArray(state.objectives)||state.objectives.some(o=>!o.id?.endsWith(String(state.season))))state.objectives=createSeasonObjectives(state.season);
  const club=state.league.clubs.find(c=>c.short===state.club.short);
  for(const objective of state.objectives){
    if(objective.claimed)continue;
    if(objective.type==="points")objective.progress=club?.points||0;
    if(objective.type==="wins")objective.progress=club?.won||0;
    if(objective.type==="promotions")objective.progress=Number(state.youth.promotions||0);
    if(objective.progress>=objective.target){
      objective.complete=true;
      objective.claimed=true;
      state.club.budget+=objective.reward;
      state.finance.history.push({label:`Məqsəd: ${objective.title}`,in:objective.reward,out:0});
      toast(`Məqsəd tamamlandı: ${objective.title} · ${money(objective.reward)}`);
    }
  }
}
function setupScreen(){
  const colors=["#19a974","#2d65b0","#b93d58","#d59b28","#6d52b5","#e67e22"];
  $("#app").innerHTML=`<main class="setup"><section class="setup-card"><div class="brand"><div class="brand-mark">FC</div><div><strong>FOOTBALL CLUB MANAGER 2026</strong><br><small>Yeni klub yaradın</small></div></div><div class="form-grid">
  <label>Klubun adı <input id="clubName" value="Gəncə Futbol Klub"></label>
  <label>Qısa ad <input id="clubShort" value="GFK" maxlength="4"></label>
  <label>Ölkə <input value="Azərbaycan"></label><label>Şəhər <select id="clubCity">${CITIES.map(c=>`<option ${c==="Gəncə"?"selected":""}>${c}</option>`).join("")}</select></label>
  <label>Çətinlik <select id="difficulty"><option>Həvəskar</option><option selected>Peşəkar</option><option>Əfsanəvi</option></select></label>
  <label>Başlanğıc liqası <select><option>Azərbaycan Premyer Liqası</option></select></label>
  <label>Klubun ləqəbi <input id="nickname" value="Yaşıllar"></label>
  <label>Klub rəngi <select id="clubColor">${colors.map((c,i)=>`<option value="${c}">${["Yaşıl","Mavi","Qırmızı","Qızılı","Bənövşəyi","Narıncı"][i]}</option>`).join("")}</select></label></div>
  <h3>Loqo seçin</h3><div class="logo-grid">${["FC","GK","🏆","★","G"].map((x,i)=>`<button class="logo-choice ${i?"":"active"}" data-logo="${x}" style="background:${colors[i%colors.length]}">${x}</button>`).join("")}</div>
  <p style="color:var(--muted)">Oyun irəliləyişi avtomatik olaraq bu cihazda saxlanacaq.</p><button class="primary" id="startGame" style="width:100%;margin-top:12px">Klubu yaradın və oyuna başlayın</button></section></main>`;
  $$(".logo-choice").forEach(b=>b.onclick=()=>{$$(".logo-choice").forEach(x=>x.classList.remove("active"));b.classList.add("active")});
  $("#startGame").onclick=()=>{
    const name=$("#clubName").value.trim(),short=$("#clubShort").value.trim().toUpperCase();
    if(name.length<3||short.length<2)return toast("Klub adı və qısa adı düzgün doldurun");
    state=initialState({name,short,city:$("#clubCity").value,nickname:$("#nickname").value,color:$("#clubColor").value,logo:$(".logo-choice.active").dataset.logo,difficulty:$("#difficulty").value});
    autoSave();render();
  };
}
function shell(){
  return`<div class="app-shell"><aside class="sidebar"><div class="brand"><div class="brand-mark" style="background:${state.club.color}">${state.club.logo||"FC"}</div><div><strong>${state.club.name}</strong><br><small>${state.club.city} · ${state.club.nickname}</small></div></div><nav class="nav">${NAV.map(([v,n])=>`<button data-view="${v}" class="${view===v?"active":""}" aria-label="${navName(v)}"><span>${I[v]}</span>${navName(v)}</button>`).join("")}</nav></aside>
  <main class="main"><header class="topbar"><div class="club-title"><h1>${navName(view)}</h1><p>${state.club.name} · Mövsüm ${state.season}/${state.season+1}</p></div><div class="top-actions"><div class="resource">Balans <b>${money(state.club.budget)}</b></div><div class="resource">Transfer büdcəsi <b>${money(state.club.budget)}</b></div><div class="resource">Həftə <b>${state.week}</b></div><button class="secondary" id="saveNow" aria-label="Oyunu saxla"><span class="save-icon">💾</span><span class="save-label">Saxla</span></button></div></header><div id="view"></div></main>
  <nav class="bottom-nav">${NAV.slice(0,7).map(([v,n])=>`<button data-view="${v}" class="${view===v?"active":""}"><span>${I[v]}</span>${navName(v).split(" ")[0]}</button>`).join("")}</nav><div class="toast-stack"></div></div>`;
}
function render(){
  if(!state){setupScreen();return}
  $("#app").innerHTML=shell();
  $$("[data-view]").forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});
  $("#saveNow").onclick=()=>{autoSave();toast("Oyun saxlanıldı")};
  const title=navName(view);if($(".club-title h1"))$(".club-title h1").textContent=title;
  const f={dashboard, squad, tactics, transfers, matches, league, cups, training, youth, stadium, finance, infrastructure, stats, settings}[view];if(f)f($("#view"));
}
function card(title,html,cls="col-12"){return`<section class="card ${cls}"><h2>${title}</h2>${html}</section>`}
function $$(q,r=document){return [...r.querySelectorAll(q)]}

function dashboard(el){
  const next=state.league.fixtures.find(f=>!f.played&&(f.home===state.club.short||f.away===state.club.short));
  const opponent=next?state.league.clubs.find(c=>c.short==(next.home===state.club.short?next.away:next.home)):null;
  el.innerHTML=`<div class="grid"><div class="metric-row col-12"><div class="metric"><small>Transfer büdcəsi</small><strong>${money(state.club.budget)}</strong></div><div class="metric"><small>Komanda gücü</small><strong>${teamAvg()}</strong></div><div class="metric"><small>Kimya</small><strong>${state.chemistry}%</strong></div><div class="metric"><small>Menecer reputasiyası</small><strong>${state.club.reputation}</strong></div></div>
  ${card("Gələcək oyun",next?`<div class="match-card"><div><small>Növbəti oyun</small><br><b>${next.home===state.club.short?state.club.name:state.league.clubs.find(c=>c.short===next.home)?.name||next.home} vs ${next.away===state.club.short?state.club.name:state.league.clubs.find(c=>c.short===next.away)?.name||next.away}</b></div><button class="primary" data-go-match>Matçı oyna</button></div>`:"<p>Mövsüm başa çatdı.</p>","col-8")}
  ${card("Liqa vəziyyəti",leagueMini(),"col-4")}
  ${card("Son nəticələr",state.results.length?state.results.slice(-5).reverse().map(r=>`<div class="match-card"><span>${r.home} ${r.hg}-${r.ag} ${r.away}</span><small>${r.date||"Mövsüm"}</small></div>`).join(""):"<p>Hələ nəticə yoxdur.</p>","col-6")}
  ${card("Mövsüm məqsədləri",objectivesMarkup(),"col-6")}
  ${card("Gündəlik mükafat",`<p>Ardıcıl giriş: <b>${state.rewards.streak}</b> gün</p><button class="primary" id="dailyReward">Günlük mükafatı götür</button>`,"col-6")}</div>`;
  $("[data-go-match]",el)?.addEvent?null:null;
  $("[data-go-match]",el)?.addEventListener("click",()=>{view="matches";render()});
  $("#dailyReward",el).onclick=()=>claimDaily();
}
function objectivesMarkup(){
  if(!Array.isArray(state.objectives)||!state.objectives.length)state.objectives=createSeasonObjectives(state.season);
  return state.objectives.map(o=>{
    const progress=Math.min(100,Math.round((o.progress||0)/o.target*100));
    return`<div class="objective ${o.complete?"complete":""}"><div class="objective-head"><b>${o.title}</b><span>${o.complete?"✓":`${Math.min(o.progress||0,o.target)}/${o.target}`}</span></div><small>${o.description}</small><div class="progress"><i style="width:${progress}%"></i></div><small class="objective-reward">Mükafat: ${money(o.reward)}</small></div>`;
  }).join("");
}
function teamAvg(){const ps=state.lineup.map(id=>state.players.find(p=>p.id===id)).filter(Boolean);return ps.length?Math.round(ps.reduce((n,p)=>n+p.rating,0)/ps.length):0}
function leagueMini(){const sorted=[...state.league.clubs].sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf).slice(0,5);return`<table class="table"><tbody>${sorted.map((c,i)=>`<tr><td>${i+1}</td><td>${c.short}</td><td>${c.points} xal</td></tr>`).join("")}</tbody></table>`}
function claimDaily(){const today=new Date().toISOString().slice(0,10);if(state.rewards.last===today)return toast("Bu günün mükafatını artıq götürmüsünüz");state.rewards.last=today;state.rewards.streak=(state.rewards.streak||0)+1;state.club.budget+=250000;autoSave();toast("Günlük mükafat: €250.000");render()}

function squad(el){
  el.innerHTML=`<div class="grid">${card("Vizual heyət",`<div class="filters"><select id="formation"><option ${state.tactics.formation==="4-3-3"?"selected":""}>4-3-3</option><option ${state.tactics.formation==="4-4-2"?"selected":""}>4-4-2</option><option ${state.tactics.formation==="4-2-3-1"?"selected":""}>4-2-3-1</option><option ${state.tactics.formation==="3-5-2"?"selected":""}>3-5-2</option><option ${state.tactics.formation==="3-4-3"?"selected":""}>3-4-3</option><option ${state.tactics.formation==="5-3-2"?"selected":""}>5-3-2</option><option ${state.tactics.formation==="4-1-4-1"?"selected":""}>4-1-4-1</option></select></div><div class="pitch" id="pitch">${pitchPlayers()}</div>`,"col-7")}
  ${card("Futbolçu siyahısı",`<div class="filters"><select id="posFilter"><option value="">Bütün mövqelər</option>${POSITIONS.map(p=>`<option>${p}</option>`).join("")}</select><select id="sortFilter"><option value="rating">Reytinq</option><option value="age">Yaş</option><option value="value">Bazar dəyəri</option></select></div><div class="player-grid" id="playerGrid">${playerGrid()}</div>`,"col-5")}</div>`;
  $("#formation",el).onchange=e=>{state.tactics.formation=e.target.value;autoSave();$("#pitch",el).innerHTML=pitchPlayers()};
  $("#posFilter",el).onchange=$("#sortFilter",el).onchange=()=>{$("#playerGrid",el).innerHTML=playerGrid($("#posFilter",el).value,$("#sortFilter",el).value);bindPlayerCards(el)};
  bindPlayerCards(el);
}
function pitchPlayers(){
  const coords4={"GK":[50,90],"LB":[18,72],"CB":[40,74],"RB":[82,72],"CDM":[50,58],"CM":[35,45],"CAM":[65,42],"LW":[20,24],"ST":[50,20],"RW":[80,24]};
  const formationLayouts={
   "4-3-3":[[50,90],[18,72],[38,74],[62,74],[82,72],[32,52],[50,56],[68,52],[18,24],[50,18],[82,24]],
   "4-4-2":[[50,90],[18,72],[38,74],[62,74],[82,72],[18,48],[38,52],[62,52],[82,48],[38,20],[62,20]],
   "4-2-3-1":[[50,90],[18,72],[38,74],[62,74],[82,72],[38,58],[62,58],[22,38],[50,36],[78,38],[50,15]],
   "3-5-2":[[50,90],[30,72],[50,76],[70,72],[12,55],[32,50],[50,58],[68,50],[88,55],[38,18],[62,18]],
   "5-3-2":[[50,90],[10,72],[30,76],[50,78],[70,76],[90,72],[30,52],[50,56],[70,52],[38,18],[62,18]],
   "4-1-4-1":[[50,90],[18,72],[38,74],[62,74],[82,72],[50,58],[18,42],[38,42],[62,42],[82,42],[50,16]]
  };
  const layout=formationLayouts[state.tactics.formation]||formationLayouts["4-3-3"];
  return state.lineup.map((id,i)=>{const p=state.players.find(x=>x.id===id);if(!p)return"";const c=layout[i]||[10+(i%5)*20,18+(Math.floor(i/5)*18)];return`<button class="pitch-player" data-id="${p.id}" style="left:${c[0]}%;top:${c[1]}%"><b>${p.rating}</b>${p.name.split(" ").pop()}</button>`}).join("");
}
function playerGrid(pos="",sort="rating"){
  let ps=state.players.filter(p=>p.club===state.club.name);if(pos)ps=ps.filter(p=>p.pos===pos);ps=[...ps].sort((a,b)=>b[sort]-a[sort]);return ps.map(p=>`<button class="player-card ${state.lineup.includes(p.id)?"selected":""}" data-player="${p.id}" aria-label="${p.name} profilini aç"><div class="player-head"><div class="avatar">${p.name.split(" ").map(x=>x[0]).join("")}</div><div><b>${p.name}</b><br><span class="tag">${p.pos}</span> <span class="tag">${p.age} yaş</span></div><div class="rating">${p.rating}</div></div><div style="margin-top:8px;color:var(--muted);font-size:12px">${p.nation} · ${money(p.value)} · Forma ${p.form}</div></button>`).join("");
}
function bindPlayerCards(el){
  $$("[data-player]",el).forEach(b=>b.onclick=()=>{const id=b.dataset.player;const ps=state.lineup;if(ps.includes(id)){state.lineup=ps.filter(x=>x!==id)}else if(ps.length<11){ps.push(id)}else toast("Əsas heyət 11 futbolçudan ibarətdir");state.chemistry=Math.max(40,100-Math.abs(teamAvg()-70)*.35-Math.abs(ps.length-11)*4);autoSave();render()});
  $$(".pitch-player",el).forEach(b=>b.onclick=()=>{const p=state.players.find(x=>x.id===b.dataset.id);openPlayer(p)});
}
function openPlayer(p){const modal=document.createElement("div");modal.className="modal-backdrop";modal.innerHTML=`<div class="modal"><div style="display:flex;justify-content:space-between"><h2>${p.name}</h2><button class="secondary" data-close>Bağla</button></div><p><span class="tag">${p.pos}</span> ${p.nation} · ${p.age} yaş · ${p.height} sm</p><div class="metric-row"><div class="metric"><small>Reytinq</small><strong>${p.rating}</strong></div><div class="metric"><small>Potensial</small><strong>${p.potential}</strong></div><div class="metric"><small>Dəyər</small><strong>${money(p.value)}</strong></div><div class="metric"><small>Maaş</small><strong>${money(p.wage)}</strong></div></div><h3>Texniki atributlar</h3><div class="table-wrap"><table class="table">${Object.entries(p.technical).slice(0,5).map(([k,v])=>`<tr><td>${k}</td><td><div class="progress"><i style="width:${v}%"></i></div></td><td>${v}</td></tr>`).join("")}</table></div></div>`;document.body.append(modal);$("[data-close]",modal).onclick=()=>modal.remove()}

function tactics(el){
  const fields=[
    ["attack","Hücum yanaşması",[["defensive","Müdafiə yönümlü"],["balanced","Balanslı"],["attacking","Hücum yönümlü"],["allout","Çox hücum yönümlü"]]],
    ["mental","Mentalitet",[["cautious","Ehtiyatlı"],["balanced","Balanslı"],["positive","Pozitiv"],["aggressive","Aqressiv"]]],
    ["style","Oyun üslubu",[["possession","Topa sahibolma"],["counter","Əks-hücum"],["press","Yüksək pressinq"],["direct","Birbaşa futbol"],["wing","Cinahlardan hücum"]]],
    ["defense","Müdafiə xətti",[["low","Aşağı"],["medium","Orta"],["high","Yüksək"]]],
    ["press","Pressinq",[["low","Aşağı"],["medium","Orta"],["high","Yüksək"]]],
    ["pass","Pas üslubu",[["short","Qısa"],["mixed","Qarışıq"],["long","Uzun"]]],
    ["tempo","Oyun tempi",[["slow","Yavaş"],["normal","Normal"],["fast","Sürətli"]]]
  ];
  el.innerHTML=`<div class="grid">${fields.map(([key,label,opts])=>card(label,`<select class="tactic-select" data-key="${key}">${opts.map(([id,text])=>`<option value="${id}" ${state.tactics[key]===id?"selected":""}>${text}</option>`).join("")}</select>`,"col-4")).join("")}<div class="col-12"><button class="primary" id="applyTactics">Taktiki dəyişiklikləri tətbiq et</button></div></div>`;
  $("#applyTactics",el).onclick=()=>{$$(".tactic-select",el).forEach(s=>state.tactics[s.dataset.key]=s.value);state.chemistry=Math.min(100,state.chemistry+1);autoSave();toast("Taktika yadda saxlandı")};
}
function transfers(el){
  el.innerHTML=`<div class="grid">${card("Transfer bazarı",`<div class="filters"><input id="transferSearch" placeholder="Futbolçu axtar" aria-label="Futbolçu axtarış"><select id="transferPos" aria-label="Mövqe filtiri"><option value="">Bütün mövqelər</option>${POSITIONS.map(p=>`<option>${p}</option>`).join("")}</select><select id="transferSort" aria-label="Transfer sıralaması"><option value="potential">Potensial</option><option value="value">Bazar dəyəri</option><option value="rating">Reytinq</option></select></div><div class="table-wrap"><table class="table"><thead><tr><th>Oyunçu</th><th>Mövqe</th><th>Yaş</th><th>Reytinq</th><th>Potensial</th><th>Qiymət</th><th></th></tr></thead><tbody id="transferRows">${transferRows()}</tbody></table></div>`,"col-12")}</div>`;
  ["transferSearch","transferPos","transferSort"].forEach(id=>$("#"+id,el).oninput=$("#"+id,el).onchange=()=>{$("#transferRows",el).innerHTML=transferRows($("#transferSearch",el).value,$("#transferPos",el).value,$("#transferSort",el).value)});
}
function transferRows(search="",pos="",sort="potential"){
  let ps=state.players.filter(p=>p.club!="Gəncə FC"&&p.club!==state.club.name);if(search)ps=ps.filter(p=>p.name.toLowerCase().includes(search.toLowerCase()));if(pos)ps=ps.filter(p=>p.pos===pos);ps=[...ps].sort((a,b)=>b[sort]-a[sort]);return ps.slice(0,30).map(p=>`<tr><td><b>${p.name}</b><br><small>${p.nation}</small></td><td>${p.pos}</td><td>${p.age}</td><td>${p.rating}</td><td>${p.potential}</td><td>${money(p.value)}</td><td><button class="secondary" data-transfer="${p.id}">Təklif</button></td></tr>`).join("")||`<tr><td colspan="7">Nəticə tapılmadı</td></tr>`;
  }
setTimeout(()=>{$$("[data-transfer]").forEach(b=>b.onclick=()=>openTransfer(state.players.find(p=>p.id===b.dataset.transfer)))},0);
// Attach transfer handlers after every render is complete
document.addEventListener("click",e=>{const b=e.target.closest("[data-transfer]");if(b&&b.dataset.transfer)openTransfer(state.players.find(p=>p.id===b.dataset.transfer))});
function openTransfer(p){
  if(!p||p.club===state.club.name){toast("Bu futbolçu artıq əsas klubunuzda və ya siyahınızda qeyd olunub");return}
  const modal=document.createElement("div");modal.className="modal-backdrop";modal.innerHTML=`<div class="modal"><div style="display:flex;justify-content:space-between"><h2>${p.name}</h2><button class="secondary" data-close>Bağla</button></div><p>Bazar dəyəri: <b>${money(p.value)}</b></p><label>Məbləğ (avro)<br><input id="offerAmount" type="number" value="${Math.round(p.value*.9)}" style="width:100%;margin-top6px"></label><label style="display:block;margin-top12px">Müqavilə müddəti (il)<br><select id="contractYears" style="width:100%;margin-top6px"><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label><label style="display:block;margin-top12px">Həftəlik maaş<br><input id="offerWage" type="number" value="${p.wage}" style="width:100%;margin-top6px"></label><button class="primary" id="sendOffer" style="width:100%;margin-top16px">Təklifi göndər</button></div>`;document.body.append(modal);
  $("[data-close]",modal).onclick=()=>modal.remove();$("#sendOffer",modal).onclick=()=>{const amount=Number($("#offerAmount",modal).value),wage=Number($("#offerWage",modal).value);if(amount<=0||wage<0)return toast("Yanlış təklif");if(amount>state.club.budget)return toast("Kifayət qədər transfer büdcəsi yoxdur");const ratio=amount/p.value;const chance=.18+ratio*.8+(p.potential-p.rating)*.01-(p.age>31?.12:0);if(ratio>=1.15||Math.random()<chance){p.club=state.club.name;p.contract=Number($("#contractYears",modal).value);p.wage=wage;state.club.budget-=amount;state.finance.history.push({label:`${p.name} transferi`,in:0,out:amount});if(!state.achievements.includes("Transfer Ustası")&&state.finance.history.filter(x=>x.label.includes("transferi")).length>=1)state.achievements.push("Transfer Ustası");autoSave();modal.remove();toast(`${p.name} klubumuzdadır!`);render()}else{modal.remove();toast("Təklif rədd edildi və ya daha yüksək məbləğ tələb olundu")}};
}
function matches(el){
  const fixture=state.league.fixtures.find(f=>!f.played&&(f.home===state.club.short||f.away===state.club.short));
  const opponent=fixture?state.league.clubs.find(c=>c.short==(fixture.home===state.club.short?fixture.away:fixture.home)):null;
  const isHome=fixture?.home===state.club.short;
  el.innerHTML=`<div class="grid">${card("Matç günü",fixture?`<div class="matchday-banner"><div class="matchday-kicker">${isHome?"EV OYUNU":"SƏFƏR OYUNU"} <span>·</span> Həftə ${fixture.round||state.week}</div><div class="matchday-teams"><div class="matchday-club"><div class="matchday-crest" style="--club-color:${isHome?state.club.color:"#34516c"}">${isHome?state.club.logo||"FC":opponent?.short||"OP"}</div><b>${isHome?state.club.name:opponent?.name||"Rəqib"}</b><small>Reytinq ${isHome?teamAvg():opponent?.rating||55}</small></div><div class="matchday-vs">VS</div><div class="matchday-club"><div class="matchday-crest" style="--club-color:${isHome?"#34516c":state.club.color}">${isHome?opponent?.short||"OP":state.club.logo||"FC"}</div><b>${isHome?opponent?.name||"Rəqib":state.club.name}</b><small>Reytinq ${isHome?opponent?.rating||55:teamAvg()}</small></div></div><div class="matchday-actions"><button class="secondary" id="instantMatch">Ani simulyasiya</button><button class="primary" id="liveMatch">⚽ Canlı matç mərkəzi</button></div></div><div id="matchLog"></div>`:"<p>Bütün mövsüm oyunları tamamlanıb.</p>","col-12")}</div>`;
  if(fixture)$("#instantMatch",el)?.addEventListener("click",()=>playFixture(fixture,opponent,false));if(fixture)$("#liveMatch",el)?.addEventListener("click",()=>playFixture(fixture,opponent,true));
}
function playFixture(fixture,opponent,live){
  if(fixture.played)return toast("Bu oyun artıq qeydə alınıb");
  const result=simulateMatch(state,opponent,{live,home:fixture.home===state.club.short});
  const log=$("#matchLog");
  if(live){
    log.innerHTML=matchCenterMarkup(result,opponent,fixture,true);
    let minute=0;
    let liveHomeGoals=0,liveAwayGoals=0;
    if(liveTimer)clearInterval(liveTimer);
    liveTimer=setInterval(()=>{
      minute++;
      const current=$("#liveMinute");
      const progress=$("#matchProgress");
      if(current)current.textContent=minute<=45?`${minute}' · 1-ci hissə`:`${minute}' · 2-ci hissə`;
      if(progress)progress.style.width=`${minute/90*100}%`;
      const events=result.comments.filter(c=>c.minute===minute);
      events.forEach(event=>{
        const node=document.createElement("div");
        node.className=`log-line ${event.goal?"goal":""} ${event.type||""}`;
        node.textContent=event.text;
        $("#liveEvents")?.prepend(node);
        if(event.goal){
          if(event.side==="home")liveHomeGoals++;
          else liveAwayGoals++;
          if($("#homeScore"))$("#homeScore").textContent=liveHomeGoals;
          if($("#awayScore"))$("#awayScore").textContent=liveAwayGoals;
        }
      });
      if(minute>=90){
        clearInterval(liveTimer);
        const label=$("#liveMinute");
        if(label)label.textContent="FT · Matç başa çatdı";
        const badge=$("#matchStatus");
        if(badge)badge.textContent="TAMAMLANIB";
      }
    },90);
  }else{
    log.innerHTML=matchCenterMarkup(result,opponent,fixture,false);
    result.comments.slice(-8).reverse().forEach(event=>{
      const node=document.createElement("div");
      node.className=`log-line ${event.goal?"goal":""} ${event.type||""}`;
      node.textContent=event.text;
      $("#matchEvents")?.append(node);
    });
  }
  const hg=result.homeGoals,ag=result.awayGoals;const mine=fixture.home===state.club.short?hg:ag,other=fixture.home===state.club.short?ag:hg;
  updateLeague(fixture,hg,ag);fixture.played=true;state.results.push({home:fixture.home,away:fixture.away,hg,ag,date:`Həftə ${state.week}`});
  const fans=fixture.home===state.club.short?state.club.fans||42000:Math.round((state.club.fans||42000)*.18);
  const sponsor=state.store?.level?40000*state.store.level:40000;
  const income=Math.round(180000+state.stadium.capacity*.012+fans*.85+sponsor+(mine>other?80000:0));
  const wages=state.players.filter(p=>p.club===state.club.name).reduce((n,p)=>n+(Number(p.wage)||0),0);
  state.club.budget+=income-wages;
  state.club.reputation=Math.max(0,Math.min(100,state.club.reputation+(mine>other?2:mine===other?0:-1)));
  if(mine>other)state.club.fans=Math.min(150000,(state.club.fans||42000)+700);
  state.finance.history.push({label:"Matç gəliri və maaşlar",in:income,out:wages});state.week++;advanceWeek();updateObjectives();autoSave();
  if(!live)setTimeout(()=>toast(`Oyun bitdi: ${result.homeGoals}-${result.awayGoals}`),100);
}
function matchCenterMarkup(result,opponent,fixture,live){
  const clubAtHome=fixture.home===state.club.short;
  const homeName=clubAtHome?state.club.name:opponent?.name||"Rəqib";
  const awayName=clubAtHome?opponent?.name||"Rəqib":state.club.name;
  const homeGoals=result.homeGoals,awayGoals=result.awayGoals;
  const homePossession=clubAtHome?result.stats.possession:100-result.stats.possession;
  const homeShots=clubAtHome?result.stats.shots:result.stats.rivalShots;
  const awayShots=clubAtHome?result.stats.rivalShots:result.stats.shots;
  const homeOnTarget=clubAtHome?result.stats.shotsOnTarget:result.stats.rivalShotsOnTarget;
  const awayOnTarget=clubAtHome?result.stats.rivalShotsOnTarget:result.stats.shotsOnTarget;
  const stat=(label,value)=>`<div class="match-stat"><small>${label}</small><b>${value}</b></div>`;
  return`<section class="match-center"><div class="match-center-top"><span id="matchStatus">${live?"CANLI MATÇ":"MATÇ NƏTİCƏSİ"}</span><b id="liveMinute">${live?"0' · 1-ci hissə":"FT · 90 dəqiqə"}</b></div><div class="match-scoreboard"><div><span class="score-crest">${clubAtHome?state.club.logo||"FC":opponent?.short||"OP"}</span><b>${homeName}</b></div><strong><span id="homeScore">${live?0:homeGoals}</span><i>:</i><span id="awayScore">${live?0:awayGoals}</span></strong><div><span class="score-crest">${clubAtHome?opponent?.short||"OP":state.club.logo||"FC"}</span><b>${awayName}</b></div></div>${live?`<div class="match-progress"><i id="matchProgress"></i></div>`:""}<div class="match-stats">${stat("Topa sahiblik",`${homePossession}% · ${100-homePossession}%`)}${stat("Zərbələr",`${homeShots} · ${awayShots}`)}${stat("Dəqiq zərbələr",`${homeOnTarget} · ${awayOnTarget}`)}${stat("Künclər",result.stats.corners)}${stat("Qayda pozuntuları",result.stats.fouls)}${stat("Sarı vərəqələr",result.stats.yellowCards)}${stat("Qırmızı",result.stats.redCards)}${stat("Ofsayd",result.stats.offsides)}${stat("Zədə",result.stats.injuries)}</div><div class="match-events-title">MATÇ HADİSƏLƏRİ</div><div id="${live?"liveEvents":"matchEvents"}" class="live-log"></div></section>`;
}
function updateLeague(f,mine,other){
  const home=f.home,away=f.away;const hc=state.league.clubs.find(c=>c.short===home),ac=state.league.clubs.find(c=>c.short===away);hc.played++;ac.played++;hc.gf+=mine;hc.ga+=other;ac.gf+=other;ac.ga+=mine;if(mine>other){hc.won++;ac.lost++;hc.points+=3}else if(mine<other){ac.won++;hc.lost++;ac.points+=3}else{hc.drawn++;ac.drawn++;hc.points++;ac.points++}
}
function advanceWeek(){
  state.players.forEach(p=>{
    if(p.club!==state.club.name)return;
    p.age=(Number(p.age)||18)+.02;
    p.fitness=Math.max(55,Math.min(100,p.fitness+(state.tactics.tempo==="fast"?1:-1)));
    p.contract=Math.max(0,(Number(p.contract)||0)-1/52);
    if(p.age<23&&p.rating<p.potential&&Math.random()<.12)p.rating=Math.min(p.potential,p.rating+1);
    else if(p.age>31&&Math.random()<.18)p.rating=Math.max(45,p.rating-1);
    if(p.age>=40&&Math.random()<.04){p.retired=true;p.club="Retired"}
  });
  generateYouth();
}

function league(el){
  const sorted=[...state.league.clubs].sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
  el.innerHTML=`<div class="grid">${card("Azərbaycan Liqası 2026/27",`<div class="table-wrap"><table class="table"><thead><tr><th>#</th><th>Klub</th><th>O</th><th>Q</th><th>H</th><th>M</th><th>VQ</th><th>BQ</th><th>F</th><th>Xal</th></tr></thead><tbody>${sorted.map((c,i)=>`<tr ${c.short===state.club.short?'style="background:#18382f"':""}><td>${i+1}</td><td><b>${c.name}</b></td><td>${c.played}</td><td>${c.won}</td><td>${c.drawn}</td><td>${c.lost}</td><td>${c.gf}</td><td>${c.ga}</td><td>${c.gf-c.ga>0?"+":""}${c.gf-c.ga}</td><td><b>${c.points}</b></td></tr>`).join("")}</tbody></table></div>`,"col-12")}
  ${card("Oyun cədvəli",`<div class="table-wrap"><table class="table">${state.league.fixtures.filter(f=>f.home===state.club.short||f.away===state.club.short).map(f=>`<tr><td>${f.played?"✓":"•"}</td><td>${f.home}</td><td>vs</td><td>${f.away}</td></tr>`).join("")}</table></div>`+(state.league.nextSeason?`<button class="primary" id="nextSeason">Yeni mövsümə keç</button>`:""),"col-12")}</div>`;
  if(state.league.fixtures.every(f=>f.played)&&state.league.fixtures.length&&!state.league.nextSeason){
    const champion=sorted[0];const awardKey=`champion-${state.season}-${champion.short}`;
    if(!state.achievements.includes(awardKey)){state.achievements.push(awardKey);state.club.budget+=(champion.short===state.club.short?500000:100000);if(champion.short===state.club.short&&!state.achievements.includes("İlk Çempionluq"))state.achievements.push("İlk Çempionluq")}
    state.league.nextSeason=true;state.league.archived=(state.league.archived||[]).concat([{season:state.season,clubs:sorted.map(c=>({...c}))}]);autoSave();
  }
  $("#nextSeason",el)?.addEventListener("click",()=>{
    state.season++;
    state.week=1;
    state.league=createLeague(state.club,state.players);
    state.results=[];
    state.cup=null;
    state.objectives=createSeasonObjectives(state.season);
    autoSave();toast(`${state.season} mövsümünə keçildi`);
    render();
  });
}
function cups(el){
  const stages=["1/8 final","1/4 final","Yarımfinal","Final"];
  if(!state.cup)state.cup={stage:0,teams:[state.club.name,"Gəncə FK","Bakı Phoenix","Qəbələ Lions","Şamaxı Rockets","Lənkəran Tigers","Tovuz Eagles","Mingəçevir Waves"],winner:null};
  el.innerHTML=`<div class="grid">${card("Azərbaycan Kuboku",`<p>Cari mərhələ: <b>${state.cup.winner?"Tamamlandı":stages[state.cup.stage]}</b></p><div class="filters">${state.cup.teams.map(n=>`<span class="tag">${n}</span>`).join("")}</div><button class="primary" id="playCup" ${state.cup.winner?"disabled":""}>Pley-off mərhələsini oyna</button>`,"col-12")}</div>`;
  $("#playCup",el).onclick=()=>{
    if(state.cup.winner||state.cup.stage>=4)return toast("Bu kubok tamamlanıb");
    if(Math.random()<.72||state.cup.stage>2){state.cup.stage++;if(state.cup.stage>=4){state.cup.winner=state.club.name;state.club.budget+=350000;state.club.reputation+=10;if(!state.achievements.includes("İlk Kubok"))state.achievements.push("İlk Kubok");toast("Kubok qazandınız!")}else toast(`${stages[state.cup.stage-1]} mərhələsini keçdiniz`)}else{toast("Kubok səfərini başa vurdu");state.cup.stage=4;state.cup.winner="Digər klub"}
    autoSave();render();
  };
}
function training(el){
  el.innerHTML=`<div class="grid">${card("Məşq proqramı",`<div class="form-grid"><label>İntensivlik<select id="intensity"><option>Yüngül</option><option selected>Normal</option><option>Yüksək</option></select></label><label>Məşqçi səviyyəsi<select id="coach"><option value="1">Səviyyə 1</option><option value="2">Səviyyə 2</option><option value="3">Səviyyə 3</option></select></label></div><button class="primary" id="startTraining" style="margin-top14px">Həftəlik məşqə başla</button>`,"col-6")}
  ${card("Məşq təsiri",`<p>Yüksək intensivlik futbolçuların inkişafını sürətləndirir, yorğunluğu və zədə riskini artırır.</p><ul><li>Fiziki hazırlıq: 1-4 həftə</li><li>Gənc inkişafı: potensiala bağlı</li><li>Məşqçilik: səviyyəyə bağlı bonus</li></ul>`,"col-6")}</div>`;
  $("#startTraining",el).onclick=()=>{const intensity=$("#intensity",el).value,coach=Number($("#coach",el).value);const cost=30000*coach*(intensity==="Yüksək"?2:intensity==="Normal"?1:.6);if(state.club.budget<cost)return toast("Məşq xərci üçün kifayət qədər büdcə yoxdur");const gain=intensity==="Yüksək"?4:intensity==="Yüngül"?1:2;state.players.filter(p=>p.club===state.club.name).forEach(p=>{p.fitness=Math.max(45,Math.min(100,p.fitness+(intensity==="Yüksək"?-4:gain)));if(p.age<24&&p.rating<p.potential&&Math.random()<.25+coach*.08)p.rating=Math.min(p.potential,p.rating+1);if(p.age>31&&Math.random()<.12)p.rating=Math.max(45,p.rating-1);p.injury= intensity==="Yüksək"&&Math.random()<.035?true:p.injury||false});state.club.budget-=cost;state.trainingHistory.push({label:`${intensity} məşq`,in:0,out:cost});autoSave();toast("Həftəlik məşq tamamlandı")};
}
function generateYouth(){
  if(state.youth.players.length>8)return;
  const names=["Elşən Qurbanov","Adil Rəhimov","Can Aliyev","Kamil Hüseynov","Məhəmməd Əliyev","Deniz Məmmədov"];
  const pos=POSITIONS[Math.floor(Math.random()*POSITIONS.length)];
  const potential=74+Math.floor(Math.random()*19);
  state.youth.players.push({id:`Y${Date.now().toString(36)}${state.youth.players.length}`,name:names[Math.floor(Math.random()*names.length)],age:15+Math.floor(Math.random()*4),pos,rating:45+Math.floor(Math.random()*14),potential,value:50000+potential*3000});
}
function youth(el){
  el.innerHTML=`<div class="grid">${card("Akademiya gəncləri",`<div class="player-grid">${state.youth.players.map(p=>`<button class="player-card" data-youth="${p.id}" style="width:100%;text-align:left;color:inherit"><b>${p.name}</b><br><span class="tag">${p.pos}</span> <span class="tag">${p.age} yaş</span><div style="margin-top8px">Reytinq ${p.rating} · Potensial <b>${p.potential}</b></div></button>`).join("")||"<p>Akademiyada gənc yoxdur. Yeni istedad skautlayın.</p>"}</div><button class="primary" id="scoutYouth" style="margin-top12px">Yeni istedad skautla</button>`,"col-8")}
  ${card("Akademiya səviyyəsi",`<p>Akademiya: <b>Səviyyə ${state.stadium?.youth||1}</b></p><div class="progress"><i style="width:${Math.min(100,(state.stadium?.youth||1)*20)}%"></i></div><p>Skaut maliyyəti: €50.000</p>`,"col-4")}</div>`;
  $("#scoutYouth",el).onclick=()=>{if(state.club.budget<50000)return toast("Kifayət qədər büdcə yoxdur");state.club.budget-=50000;generateYouth();autoSave();render()};
  $$("[data-youth]",el).forEach(b=>b.onclick=()=>{const p=state.youth.players.find(x=>x.id===b.dataset.youth);const modal=document.createElement("div");modal.className="modal-backdrop";modal.innerHTML=`<div class="modal"><h2>${p.name}</h2><p>${p.age} yaş · ${p.pos} · Potensial ${p.potential}</p><button class="primary" id="signYouth">Əsas müqavilə imzala</button> <button class="secondary" data-close>Bağla</button></div>`;document.body.append(modal);$("[data-close]",modal).onclick=()=>modal.remove();$("#signYouth",modal).onclick=()=>{state.players.push({...p,club:state.club.name,nation:"Azərbaycan",value:p.value,wage:500,contract:3,fitness:90,morale:75,form:70,technical:{},physical:{},mental:{}});state.youth.players=state.youth.players.filter(x=>x.id!==p.id);state.youth.promotions=(state.youth.promotions||0)+1;updateObjectives();modal.remove();toast(`${p.name} müqavilə imzaladı`);autoSave();render()}});
}

function stadium(el){
  const levels=[
    ["capacity","Tutum","1800","Stadion tutumunu 2.000 yer artırır"],
    ["seats","Oturacaqlar","220000","Oturacaq rahatlığı və gəliri artırır"],
    ["lights","İşıqlandırma","160000","Gece matçları və stadion keyfiyyəti"],
    ["infrastructure","İnfrastruktur","200000","Təhlükəsizlik və xidmətlər"],
    ["safety","Təhlükəsizlik","140000","Zədə və hadisə riskini azaldır"]
  ];
  el.innerHTML=`<div class="grid">${card("Stadion",`<div class="metric-row"><div class="metric"><small>Tutum</small><strong>${state.stadium.capacity.toLocaleString()}</strong></div><div class="metric"><small>Oturacaqlar</small><strong>S${state.stadium.seats}</strong></div><div class="metric"><small>İşıqlar</small><strong>L${state.stadium.lights}</strong></div><div class="metric"><small>İnfrastruktur</small><strong>${state.stadium.infrastructure}</strong></div></div>${levels.map(([key,label,price,desc])=>`<div class="match-card"><div><b>${label}</b><br><small>${desc}</small></div><div><small>${money(Number(price))}</small><br><button class="primary" data-upgrade="${key}" data-price="${price}" style="margin-top6px">Təkmilləşdir</button></div></div>`).join("")}`,"col-12")}</div>`;
  $$("[data-upgrade]",el).forEach(b=>b.onclick=()=>{const price=Number(b.dataset.price);if(state.club.budget<price)return toast("Təklif olunan stadion işləri üçün büdcə çatışmır");state.club.budget-=price;if(b.dataset.upgrade==="capacity")state.stadium.capacity+=2000;else state.stadium[b.dataset.upgrade]=(state.stadium[b.dataset.upgrade]||1)+1;state.stadium.construction={key:b.dataset.upgrade,weeks:2};state.finance.history.push({label:"Stadion təkmilləşdirilməsi",in:0,out:price});autoSave();toast("Yenilənmə təsdiqləndi");render()});
}
function finance(el){
  const wages=state.players.filter(p=>p.club===state.club.name).reduce((n,p)=>n+p.wage,0);
  const weeklyIncome=120000+state.stadium.capacity*.012;
  const forecast=weeklyIncome-wages-30000;
  el.innerHTML=`<div class="grid"><div class="metric-row col-12"><div class="metric"><small>Cari balans</small><strong>${money(state.club.budget)}</strong></div><div class="metric"><small>Həftəlik gəlir</small><strong>${money(weeklyIncome)}</strong></div><div class="metric"><small>Həftəlik maaş</small><strong>${money(wages)}</strong></div><div class="metric"><small>Gələcək proqnoz</small><strong>${money(forecast)}</strong></div></div>
  ${card("Maliyyə tarixçəsi",`<div class="table-wrap"><table class="table"><thead><tr><th>Əməliyyat</th><th>Gəlir</th><th>Xərc</th></tr></thead><tbody>${state.finance.history.slice(-12).reverse().map(x=>`<tr><td>${x.label}</td><td style="color:var(--green)">+${money(x.in)}</td><td style="color:var(--red)">-${money(x.out)}</td></tr>`).join("")}</tbody></table></div>`,"col-12")}</div>`;
}
function infrastructure(el){
  const items=[
    ["academy","Gənclər akademiyası",300000,"Gənc istedad potensialı"],
    ["training","Məşq bazası",250000,"Məşq keyfiyyəti"],
    ["medical","Tibbi mərkəz",220000,"Zədə bərpası"],
    ["scouting","Skaut şöbəsi",180000,"Yeni oyunçu kəşfi"],
    ["store","Klub mağazası",150000,"Forma və məhsul gəliri"]
  ];
  el.innerHTML=`<div class="grid">${card("Klub infrastrukturu",items.map(([key,label,price,bonus])=>`<div class="match-card"><div><b>${label}</b><br><small>${bonus} · Səviyyə ${state[key]?.level||1}</small></div><button class="primary" data-infra="${key}" data-price="${price}">${money(price)}</button></div>`).join(""))}</div>`;
  $$("[data-infra]",el).forEach(b=>b.onclick=()=>{const price=Number(b.dataset.price);if(state.club.budget<price)return toast("Kifayət qədər büdcə yoxdur");state.club.budget-=price;const key=b.dataset.infra;state[key]={level:(state[key]?.level||1)+1};if(key==="academy")state.stadium.youth=(state.stadium.youth||1)+1;state.finance.history.push({label:b.parentElement.querySelector("b").textContent,in:0,out:price});autoSave();toast("İnfrastruktur yeniləndi");render()});
}
function stats(el){
  const clubPlayers=state.players.filter(p=>p.club===state.club.name);
  const top=[...clubPlayers].sort((a,b)=>b.rating-a.rating).slice(0,10);
  const matches=state.results.map(r=>{
    const home=r.home===state.club.short;
    const gf=home?r.hg:r.ag,ga=home?r.ag:r.hg;
    return gf>ga?"win":gf===ga?"draw":"loss";
  });
  el.innerHTML=`<div class="grid">${card("Komanda statistika",`<div class="metric-row"><div class="metric"><small>Matç</small><strong>${matches.length}</strong></div><div class="metric"><small>Qələbə / Heç / Məğlubiyyət</small><strong>${matches.filter(x=>x==="win").length} / ${matches.filter(x=>x==="draw").length} / ${matches.filter(x=>x==="loss").length}</strong></div><div class="metric"><small>Ortalama reytinq</small><strong>${teamAvg()}</strong></div><div class="metric"><small>Reputasiya</small><strong>${state.club.reputation}</strong></div></div>`,"col-12")}
  ${card("Ən yaxşı oyunçular",`<div class="table-wrap"><table class="table"><thead><tr><th>Oyunçu</th><th>Mövqe</th><th>Reytinq</th><th>Potensial</th></tr></thead><tbody>${top.map(p=>`<tr><td>${p.name}</td><td>${p.pos}</td><td><b>${p.rating}</b></td><td>${p.potential}</td></tr>`).join("")}</tbody></table></div>`,"col-12")}</div>`;
}
function settings(el){
  el.innerHTML=`<div class="grid">${card("Parametrlər",`<div class="form-grid"><label>Dil<select id="language"><option value="az" ${state.settings.language==="az"?"selected":""}>Azərbaycan dili</option><option value="en" ${state.settings.language==="en"?"selected":""}>English</option><option value="tr" ${state.settings.language==="tr"?"selected":""}>Türkçe</option></select></label><label>Canlı matç animasiyası<select id="liveMode"><option value="true" ${state.settings.liveMode?"selected":""}>Aktiv</option><option value="false" ${!state.settings.liveMode?"selected":""}>Qeyri-aktiv</option></select></label></div><div style="display:flex;gap8px;flex-wrap:wrap;margin-top16px"><button class="primary" id="saveManual">Əl ilə yadda saxla</button><button class="secondary" id="exportSave">Save ixrac et</button><label class="secondary" style="padding10px 14px;cursor:pointer">Save idxal et<input id="importSave" type="file" accept="application/json" hidden></label><button class="danger" id="resetSave">Oyunu sıfırla</button></div>`,"col-12")}
  ${card("PWA və monetizasiya",`<p>Offline servis işçisi aktivdir. Google AdMob inteqrasiyası Android tətbiqi üzrə ayrılmışdır; bu web versiyada imitasiya reklam arxitekturası göstərilməz.</p><button class="secondary" id="bonusAd">Könüllü bonus reklamını simulyasiya et</button>`,"col-12")}</div>`;
  $("#language",el).onchange=e=>{state.settings.language=e.target.value;autoSave();render()};
  $("#liveMode",el).onchange=e=>{state.settings.liveMode=e.target.value==="true";autoSave()};
  $("#saveManual",el).onclick=()=>{autoSave();toast("Save müvəffəqiyyətlə saxlanıldı")};
  $("#exportSave",el).onclick=()=>exportSave(state);
  $("#importSave",el).onchange=async e=>{if(!e.target.files[0])return;try{if(!confirm("Cari düzgün save yüklənəcək. Davam edilsin?"))return;state=await importSave(e.target.files[0]);toast("Save idxal edildi");render()}catch(err){toast(err.message)}};
  $("#resetSave",el).onclick=()=>{if(confirm("Bütün oyun irəliləyişini sıfırlamaq istəyirsiniz?")){localStorage.removeItem("fcm26-save-v2");localStorage.removeItem("fcm26-save-v1");location.reload()}};
  $("#bonusAd",el).onclick=()=>{if(confirm("Tətbiq içi bonus reklamı üçün testdən keçirsiniz?")){state.club.budget+=50000;autoSave();toast("Könüllü bonus: €50.000")}};
}

window.addEventListener("DOMContentLoaded",()=>{render();if("serviceWorker" in navigator)navigator.serviceWorker.register("./service-worker.js").catch(()=>{})});
