const rand=()=>Math.random();
const FORMATION_POS={
 "4-3-3":["GK","LB","CB","CB","RB","CM","CM","CM","LW","ST","RW"],
 "4-4-2":["GK","LB","CB","CB","RB","LM","CM","CM","RM","ST","ST"],
 "4-2-3-1":["GK","LB","CB","CB","RB","CDM","CDM","LM","CAM","RM","ST"],
 "3-5-2":["GK","CB","CB","CB","LWB","CM","CDM","CM","RWB","ST","ST"],
 "5-3-2":["GK","LB","CB","CB","CB","RB","CM","CM","CM","ST","ST"],
 "4-1-4-1":["GK","LB","CB","CB","RB","CDM","LM","CM","CM","RM","ST"]
};
export function tacticValue(state,key,fallback){
 const ids={attack:{defensive:"defensive",balanced:"balanced",attacking:"attacking",allout:"allout"},mental:{cautious:"cautious",balanced:"balanced",positive:"positive",aggressive:"aggressive"},style:{possession:"possession",counter:"counter",press:"press",direct:"direct",wing:"wing"},defense:{low:"low",medium:"medium",high:"high"},press:{low:"low",medium:"medium",high:"high"},pass:{short:"short",mixed:"mixed",long:"long"},tempo:{slow:"slow",normal:"normal",fast:"fast"}};
 const value=state.tactics?.[key]||fallback;
 if(ids[key]?.[value])return ids[key][value];
 const labelMap={Müdafiə:"defensive",Balanslı:"balanced",Hücum:"attacking","Çox hücum":"allout",Ehtiyatlı:"cautious",Pozitiv:"positive",Aqressiv:"aggressive","Topa sahibolma":"possession","Əks-hücum":"counter","Yüksək pressinq":"press","Birbaşa futbol":"direct","Cinahlardan hücum":"wing",Aşağı:"low",Orta:"medium",Yüksək:"high",Qısa:"short",Qarışıq:"mixed",Uzun:"long",Yavaş:"slow",Normal:"normal",Sürətli:"fast"};
 return labelMap[value]||fallback;
}
function teamStrength(state,opponentRating=55){
 const ids=(state.lineup||[]).slice(0,11);
 const squad=ids.map(id=>state.players.find(p=>p.id===id)).filter(Boolean);
 if(!squad.length)return 55;
 const expected=FORMATION_POS[state.tactics?.formation]||FORMATION_POS["4-3-3"];
 let avg=0;
 squad.forEach((p,i)=>{
   const fit=Math.max(0,Number(p.fitness??85)),morale=Math.max(0,Number(p.morale??70));
   const injury=p.injury?0.72:1;
   const exact=p.pos===expected[i];
   const flexible=["CM","CDM","CAM"].includes(p.pos)&&["CM","CDM","CAM"].includes(expected[i]);
   const suitability=exact?1:flexible?.88:.72;
   avg+=p.rating*suitability*((fit*.45+morale*.55)/100)*injury;
 });
 avg/=squad.length;
 const attack={defensive:-2.5,balanced:0,attacking:2,allout:4}[tacticValue(state,"attack","balanced")]||0;
 const press={low:-.5,medium:.5,high:1.2}[tacticValue(state,"press","medium")]||0;
 const line={low:.3,medium:.7,high:-.2}[tacticValue(state,"defense","medium")]||0;
 const trainingLevel=Number(state.training?.level||1);
 const medicalLevel=Number(state.medical?.level||1);
 return avg*.78+(state.chemistry||70)*.12+trainingLevel*1.4+attack+press+line-medicalLevel*.15;
}
export function simulateMatch(state,opponent,{live=false,home=true}={}){
 const mine=teamStrength(state,opponent?.rating||55);
 const rival=Number(opponent?.rating||55)+(state.league?.clubs?.find(c=>c.short===opponent?.short)?.stadiumBonus||0);
 const diff=mine-rival+(home?2.2:-.8);
 const attack=tacticValue(state,"attack","balanced"),mental=tacticValue(state,"mental","balanced"),style=tacticValue(state,"style","possession");
 const attackMod={defensive:-1.1,balanced:0,attacking:.9,allout:1.8}[attack]||0;
 const styleMod={possession:.35,counter:.15,press:1,direct:.55,wing:.65}[style]||0;
 const expectedMine=Math.max(.35,1.22+(diff/19)+attackMod*.18+styleMod*.12+(rand()-.5)*.75);
 const expectedRival=Math.max(.35,1.12-(diff/21)+(rand()-.5)*.7);
 let hg=0,ag=0;
 for(let i=0;i<8;i++){if(rand()<expectedMine*.11)hg++;if(rand()<expectedRival*.11)ag++}
 hg=Math.min(hg,5);ag=Math.min(ag,5);
 const possession=Math.round(Math.max(35,Math.min(65,50+(diff*.75)+(style==="possession"?3:0)+(rand()*8-4))));
 const shots=Math.round(7+expectedMine*4+(rand()*7));
 const rivalShots=Math.round(7+expectedRival*4+(rand()*7));
 const yellow=1+Math.floor(rand()*5),red=rand()<.022?1:0;
 const injuries=rand()<.16?1:0;
 const subs=1+Math.floor(rand()*3);
 const comments=[];
 const push=(minute,text,type="normal")=>comments.push({minute,text,type,goal:type==="goal"});
 const userName=state.club.name,rivalName=opponent?.name||"Rəqib";
 const homeGoalMinutes=[],awayGoalMinutes=[];
 for(let i=0;i<hg;i++)homeGoalMinutes.push(Math.floor(rand()*90)+1);
 for(let i=0;i<ag;i++)awayGoalMinutes.push(Math.floor(rand()*90)+1);
 const goals=[];
 for(let i=0;i<hg;i++)goals.push({minute:homeGoalMinutes[i],side:"home"});
 for(let i=0;i<ag;i++)goals.push({minute:awayGoalMinutes[i],side:"away"});
 goals.sort((a,b)=>a.minute-b.minute);
 const userSide=home?"home":"away";
 const homeName=home?userName:rivalName,awayName=home?rivalName:userName;
 for(let minute=1;minute<=90;minute++){
   if(minute===45){push(minute,"45' — Birinci hissə başa çatdı.","break");continue}
   if(minute===90){push(minute,"90' — Matç başa çatdı.","fulltime");continue}
   const minuteGoals=goals.filter(g=>g.minute===minute);
   if(minuteGoals.length){
     minuteGoals.forEach(goal=>{
       const matchSide=goal.side==="home"?userSide:userSide==="home"?"away":"home";
       const teamName=matchSide==="home"?homeName:awayName;
       push(minute,`${minute}' — QOL! ${teamName} hücumçusu topu qapıdan keçirir!`,"goal");
       comments[comments.length-1].side=matchSide;
     });
   }else if(rand()<.09)push(minute,`${minute}' — ${rand()<.5?homeName:awayName} təhlükəli hücum qurur.`,"attack");
   else if(rand()<.055)push(minute,`${minute}' — Qapıçı möhtəşəm seyv edir.`,"save");
   else if(rand()<.035)push(minute,`${minute}' — Hakim əvəzedilməz qərar verir; cərimə zərbəsi təyin olunur.`,"penalty");
   else if(rand()<.025)push(minute,`${minute}' — Hakim künc zərbəsi işarəsi verir.`,"corner");
   else if(rand()<.02)push(minute,`${minute}' — Məhəlli hücum ofsayd səbəbindən dayandırılır.`,"offsides");
   else if(rand()<.018)push(minute,`${minute}' — Futbolçu zədələndi; tibbi heyət meydançaya daxil olur.`,"injury");
 }
 const stats={
  possession:possession,shots,shotsOnTarget:Math.max(1,Math.round(shots*(.34+rand()*.22))),rivalShots,
  rivalShotsOnTarget:Math.max(1,Math.round(rivalShots*(.34+rand()*.22))),
  fouls:8+Math.floor(rand()*13),yellowCards:yellow,
  corners:3+Math.floor(rand()*10),offsides:1+Math.floor(rand()*7),injuries,subs,redCards:red,
  mental,style,press:tacticValue(state,"press","medium"),defense:tacticValue(state,"defense","medium")
 };
 const result={home,homeGoals:home?hg:ag,awayGoals:home?ag:hg,stats,comments};
 return result;
}
