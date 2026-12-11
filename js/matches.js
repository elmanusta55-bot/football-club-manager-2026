import {SAVE_KEY} from "./save.js";
const rand=()=>Math.random();
function teamStrength(state){
  const ids=state.lineup||[];
  const ps=ids.map(id=>state.players.find(p=>p.id===id)).filter(Boolean);
  if(!ps.length)return 55;
  const avg=ps.reduce((n,p)=>n+p.rating,0)/ps.length;
  const fitness=ps.reduce((n,p)=>n+p.fitness,0)/ps.length;
  const morale=ps.reduce((n,p)=>n+p.morale,0)/ps.length;
  const tactic=state.tactics||{};
  const attack={Müdafiə:+-2,Balanslı:0,Hücum:3,"Çox hücum":5}[tactic.attack]||0;
  return avg*0.72+fitness*.12+morale*.08+state.chemistry*.06+attack;
}
export function simulateMatch(state,opponent,{live=false,home=true}={}){
  const mine=teamStrength(state),other=Number(opponent.rating||55);
  const diff=mine-other+(home?2:-1)+(state.tactics.mental==="Aggressive"?1:0);
  const attackMod={Müdafiə:-1.2,Balanslı:0,Hücum:1.2,"Çox hücum":2}[state.tactics.attack]||0;
  const styleMod=state.tactics.style==="Əks-hücum"?.4:state.tactics.style==="Yüksək pressinq"?1:0;
  const base=Math.max(.15,1.35+(diff/20)+attackMod*.12+styleMod*.08+(rand()-.5)*.9);
  let hg=0,ag=0;
  for(let i=0;i<5;i++){if(rand()<base*.13)hg++;if(rand()<Math.max(.12,1.2+( -diff)/20)*.13)ag++}
  hg=Math.min(hg,5);ag=Math.min(ag,5);
  const possession=Math.round(48+(diff*.8)+(rand()*10-5));
  const shots=Math.round(7+base*3+(rand()*5));
  const yellow=Math.floor(rand()*5),red=rand()<.018?1:0;
  const comments=[];
  for(let m of [7,14,23,31,38,45,52,61,67,74,82,88,90]){
    let line;
    if(m===45)line="45' — Birinci hissə başa çatdı.";
    else if(m===90)line=`90' — Matç başa çatdı.`;
    else if(rand()<.19)line=`${m}' — ${state.club.name} təhlükəli hücum qurur.`;
    else if(rand()<.12)line=`${m}' — Qapıçı möhtəşəm seyv edir.`;
    else line=`${m}' — Sərt orta ərazi mübarizəsi.`;
    comments.push(line);
  }
  const goalMinutes=[];
  for(let i=0;i<hg;i++)goalMinutes.push(Math.floor(rand()*88)+1);
  for(let i=0;i<ag;i++)goalMinutes.push(Math.floor(rand()*88)+1);
  goalMinutes.sort((a,b)=>a-b).forEach(m=>{comments.push({minute:m,text:`${m}' — QOL! ${state.club.name} topu qapıdan keçirir!`,goal:true})});
  return{home,homeGoals:home?hg:ag,awayGoals:home?ag:hg,stats:{possession:home?Math.max(35,Math.min(65,possession)):100-Math.max(35,Math.min(65,possession)),shots,shotsOnTarget:Math.max(1,Math.round(shots*(.35+rand()*.2))),fouls:8+Math.floor(rand()*12),yellowCards:yellow,redCards:red,corners:3+Math.floor(rand()*9),offsides:Math.floor(rand()*6)},comments};
}
