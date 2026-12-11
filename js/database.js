export const POSITIONS=["GK","RB","LB","CB","CDM","CM","CAM","RM","LM","RW","LW","ST"];
export const CITIES=["Gəncə","Bakı","Sumqayıt","Qəbələ","Şamaxı","Lənkəran","Tovuz","Mingəçevir"];
const first=["Əli","Murad","Kamran","Tural","Orxan","Ramin","Vusal","Eldar","Emil","Nicat","Cavid","Rəşad","Kənan","Səbuhi","Elvin","Həsən","Tahir","Zaur","Fərid","Samir","Cəmil","Aydın","Tərlan","Vətən","Qədir","İlqar","Amil","Anar","Ruslan","Namiq"];
const last=["Quliyev","Məmmədov","Hüseynov","Əliyev","Əsədov","Babayev","Rəhimov","Kazımov","Abbasov","Mustafayev","Səlimov","Cəfərov","Xəlilov","Nəzərli","Bayramov","İsmayılov","Hacıyev","Sultanov","Mirzəyev","Rzayev","Mahmudov","Vəliyev","Rüstəmov","Qarayev","Nəcəfov","Əhmədov","İbrahimov","Yusifov","Piriyev","Aslanov"];
const nations=["Azərbaycan","Türkiyə","Gürcüstan","Ukrayna","Serbiya","Xorvatiya","Braziliya","Fransa","İspaniya","Argentina","Nigeriya","Senegal","Mərakeş","İtaliya","Almaniya"];
const mulberry32=a=>{return()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
export function createPlayers(count=180,seed=2606){
  const rnd=mulberry32(seed),players=[];
  for(let i=0;i<count;i++){
    const pos=POSITIONS[Math.floor(rnd()*POSITIONS.length)];
    const age=16+Math.floor(rnd()*21);
    const base=48+Math.floor(rnd()*32)+(age>28?-Math.floor((age-28)*2):0);
    const potential=Math.min(92,base+8+Math.floor(rnd()*18));
    const p={id:`P${String(i+1).padStart(3,"0")}`,name:`${first[Math.floor(rnd()*first.length)]} ${last[Math.floor(rnd()*last.length)]}`,nation:nations[Math.floor(rnd()*nations.length)],age,pos,rating:Math.max(45,Math.min(88,base)),potential,value:Math.round((50000+base*base*3200)*(0.65+rnd()*0.9)/1000)*1000,wage:Math.round((500+base*55)*(0.8+rnd()*0.5)/10)*10,contract:1+Math.floor(rnd()*4),foot:rnd()>.25?"Sağ":"Sol",height:165+Math.floor(rnd()*26),fitness:78+Math.floor(rnd()*21),morale:65+Math.floor(rnd()*31),form:65+Math.floor(rnd()*30),experience:age>20?(age-15)*Math.floor(rnd()*8):Math.floor(rnd()*20),
      technical:{finishing:40+Math.floor(rnd()*55),passing:40+Math.floor(rnd()*55),dribbling:40+Math.floor(rnd()*55),control:40+Math.floor(rnd()*55),tackling:40+Math.floor(rnd()*55),crossing:40+Math.floor(rnd()*55),heading:40+Math.floor(rnd()*55),shooting:40+Math.floor(rnd()*55),longshots:40+Math.floor(rnd()*55)},
      physical:{pace:40+Math.floor(rnd()*55),acceleration:40+Math.floor(rnd()*55),strength:40+Math.floor(rnd()*55),stamina:40+Math.floor(rnd()*55),jumping:40+Math.floor(rnd()*55),agility:40+Math.floor(rnd()*55)},
      mental:{vision:40+Math.floor(rnd()*55),positioning:40+Math.floor(rnd()*55),decisions:40+Math.floor(rnd()*55),leadership:40+Math.floor(rnd()*55),composure:40+Math.floor(rnd()*55),workrate:40+Math.floor(rnd()*55)}};
    p.value=Math.round(p.value*(p.age<21?1.25:1));
    p.club=i<24?"Gəncə FC":"Free";
    p.fatigue=100-p.fitness;
    p.injury=false;
    p.retired=false;
    players.push(p);
  }
  return players;
}
