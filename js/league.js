export function createLeague(club,players){
  const names=[
    {name:"Gəncə FK",short:"GNC",city:"Gəncə",rating:64},
    {name:"Bakı Phoenix",short:"BPX",city:"Bakı",rating:70},
    {name:"Sumqayıt Spartak",short:"SUM",city:"Sumqayıt",rating:62},
    {name:"Qəbələ Lions",short:"GAB",city:"Qəbələ",rating:68},
    {name:"Şamaxı Rockets",short:"SAM",city:"Şamaxı",rating:60},
    {name:"Lənkəran Tigers",short:"LAN",city:"Lənkəran",rating:63},
    {name:"Tovuz Eagles",short:"TOV",city:"Tovuz",rating:58},
    {name:"Mingəçevir Waves",short:"MIN",city:"Mingəçevir",rating:61},
    {name:"Şirvan Falcons",short:"SIR",city:"Şirvan",rating:59}
  ];
  const clubs=[{name:club.name,short:club.short,city:club.city,rating:66,played:0,won:0,drawn:0,lost:0,gf:0,ga:0,points:0},...names.filter(n=>n.name!==club.name).map(n=>({ ...n,played:0,won:0,drawn:0,lost:0,gf:0,ga:0,points:0 }))];
  const fixtures=[];
  for(let i=0;i<clubs.length;i++)for(let j=i+1;j<clubs.length;j++){
    fixtures.push({round:fixtures.length+1,home:clubs[i].short,away:clubs[j].short,played:false});
    fixtures.push({round:fixtures.length+1,home:clubs[j].short,away:clubs[i].short,played:false});
  }
  return{season:2026,clubs,fixtures,week:0};
}
