export function createLeague(club){
 const names=[
  {name:"Gəncə Yıldızları",short:"GNC",city:"Gəncə",rating:64},
  {name:"Bakı Təmsilçiləri",short:"BAK",city:"Bakı",rating:70},
  {name:"Qarabağ Zirvəsi",short:"QRB",city:"Qarabağ",rating:73},
  {name:"Qəbələ Qartalları",short:"GAB",city:"Qəbələ",rating:68},
  {name:"Şamaxı Qalası",short:"SAM",city:"Şamaxı",rating:60},
  {name:"Tovuz İldırım",short:"TOV",city:"Tovuz",rating:58},
  {name:"Lənkəran Canları",short:"LAN",city:"Lənkəran",rating:63},
  {name:"Mingəçevir Dənizi",short:"MIN",city:"Mingəçevir",rating:61},
  {name:"Sumqayıt Dalğası",short:"SUM",city:"Sumqayıt",rating:62},
  {name:"Şəki Qalası",short:"SAK",city:"Şəki",rating:59}
 ];
 const clubNames=new Set([club.name,"Gəncə FK"]);
 const clubs=[
  {name:club.name,short:club.short,city:club.city,rating:66,played:0,won:0,drawn:0,lost:0,gf:0,ga:0,points:0},
  ...names.filter(n=>n.name!==club.name).slice(0,9).map(n=>({...n,played:0,won:0,drawn:0,lost:0,gf:0,ga:0,points:0}))
 ];
 if(clubs.length<10) return null;
 const fixtures=[];
 let round=1;
 for(let i=0;i<clubs.length;i++)for(let j=i+1;j<clubs.length;j++){
  fixtures.push({round,home:clubs[i].short,away:clubs[j].short,played:false});
  fixtures.push({round:round+9,home:clubs[j].short,away:clubs[i].short,played:false});
  round++;
 }
 return{season:2026,clubs,fixtures,week:1,nextSeason:false,archived:[]};
}
