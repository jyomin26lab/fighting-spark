'use strict';
// On compose les textes une seule fois, en privilégiant une coupe entre deux phrases.
const sheetLines=new Map();
function techniqueText(text,x,y,w,size,color){
 text=text.replace(/ (?=[:;!?»])/g,'\u00a0');
 const big=size*(size<34?textScale():1),key=w+'|'+big+'|'+text;
 if(!sheetLines.has(key)){
  c.font='bold '+big+'px '+typeface('"Bahnschrift", Arial');
  const measure=s=>c.measureText(s).width;
  let lines=[text];
  if(measure(text)>w){
   let best=Infinity;
   for(let i=text.indexOf(' ');i>0;i=text.indexOf(' ',i+1)){
    const left=text.slice(0,i),right=text.slice(i+1);
    const longest=Math.max(measure(left),measure(right));
    const cost=longest+(longest>w?500:0)-(/[.!?]$/.test(left)?100:/,$/.test(left)?58:0);
    if(cost<best){best=cost;lines=[left,right]}
   }
  }
  sheetLines.set(key,lines);
 }
 const lines=sheetLines.get(key);
 lines.forEach((s,i)=>label(s,x,y+(i-(lines.length-1)/2)*(big+5),size,color,'left',w));
}
function techniqueEmblem(id,x,y,color){
 c.save();c.translate(x,y);
 if(id===BOSS){ // l'étoile du noyau, fendue
  poly([0,-32,6,-6,30,0,6,6,0,32,-6,6,-30,0,-6,-6],color);poly([3,-13,-4,0,3,2,-3,14,8,0,2,-2],paper);
 }else if(id===0){
  poly([-5,-29,22,-29,3,-6,19,-6,-17,30,-5,5,-21,5],color);
  poly([-26,5,-17,-21,-10,-21],paper);
 }else if(id===1){
  for(const dy of [-13,-1,11]){
   c.beginPath();c.moveTo(-26,dy+7);
   c.bezierCurveTo(-4,dy-22,5,dy+8,26,dy-8);
   c.bezierCurveTo(9,dy+19,-5,dy-9,-26,dy+7);
   c.fillStyle=color;c.fill();
  }
 }else if(id===2){
  for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(-26+i*7,-12+i*14);
   c.quadraticCurveTo(8,-14+i*14,25-i*4,-29+i*16);
   c.quadraticCurveTo(13,-6+i*15,-20+i*7,-5+i*14);
   c.closePath();c.fillStyle=color;c.fill();
  }
 }else if(id===3){
  poly([-28,14,-4,-27,4,-16,-7,4,0,2,-9,17],color);
  poly([-6,23,11,-11,28,16,14,9,13,16],color);
 }else if(id===4){
  c.beginPath();c.moveTo(-6,26);c.bezierCurveTo(-33,13,-15,2,-16,-14);
  c.lineTo(-8,-5);c.quadraticCurveTo(5,-16,1,-29);
  c.bezierCurveTo(27,-5,4,-1,20,-7);c.quadraticCurveTo(26,19,3,26);
  c.quadraticCurveTo(9,17,2,7);c.quadraticCurveTo(-8,15,-6,26);
  c.fillStyle=color;c.fill();
 }else if(id===7){
  // Aileron au-dessus de deux vagues.
  c.beginPath();c.moveTo(-23,10);c.quadraticCurveTo(-8,-20,21,-30);c.quadraticCurveTo(7,-8,19,10);c.closePath();c.fillStyle=color;c.fill();
  for(const [y,w] of [[17,29],[26,20]]){c.beginPath();c.moveTo(-w,y);for(let i=0;i<4;i++)c.quadraticCurveTo(-w+w*(i*.5+.25),y+(i%2?6:-6),-w+w*(i+1)*.5,y);c.lineWidth=4;c.strokeStyle=color;c.stroke()}
 }else if(id===8){
  // Fanion planté dans un disque d'accrétion.
  c.beginPath();c.ellipse(0,18,30,11,-.12,0,Math.PI*2);c.fillStyle=color;c.fill();
  c.beginPath();c.ellipse(0,17,15,6,-.12,0,Math.PI*2);c.fillStyle=ink;c.fill();
  poly([-3,17,-3,-31,2,-31,2,17],paper);poly([2,-31,27,-20,2,-9],color);
 }else if(id===9){
  // Lotus fermé en couronne autour d'un cristal taillé : son emblème.
  for(const a of [-1.35,1.35,-.72,.72]){
   c.save();c.translate(0,24);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-15,-14,-7,-34,0,-43);c.bezierCurveTo(7,-34,15,-14,0,0);
   c.fillStyle=color;c.fill();c.lineWidth=2.5;c.strokeStyle=ink;c.stroke();c.restore();
  }
  poly([0,-32,13,-12,0,24,-13,-12],ink);poly([0,-28,10,-12,0,18,-10,-12],'#4fe3dc');poly([0,-28,3,-12,0,18,-10,-12],paper);
 }else if(id===10){
  // Pinceau levé au-dessus du trait qu'il vient de poser.
  c.beginPath();c.moveTo(-30,14);c.quadraticCurveTo(-4,34,30,8);c.quadraticCurveTo(24,30,-2,31);c.quadraticCurveTo(-22,30,-30,14);c.fillStyle=color;c.fill();
  c.save();c.translate(-2,-2);c.rotate(.55);poly([-2.5,-12,-2,-34,2,-34,2.5,-12],paper);poly([-5.5,-13,5.5,-13,6,-5,-6,-5],paper);
  c.beginPath();c.moveTo(-7,-3);c.quadraticCurveTo(-10,12,0,23);c.quadraticCurveTo(10,12,7,-3);c.closePath();c.fillStyle=color;c.fill();c.restore();
 }else if(id===6){
  // Lotus ouvert à cinq pétales.
  for(const a of [-1.15,1.15,-.6,.6,0]){
   c.save();c.translate(0,20);c.rotate(a);
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-13,-22,0,-46);c.quadraticCurveTo(13,-22,0,0);
   c.fillStyle=color;c.fill();c.lineWidth=2.5;c.strokeStyle=ink;c.stroke();c.restore();
  }
 }else{
  c.beginPath();c.moveTo(6,-26);c.bezierCurveTo(-38,-19,-25,39,22,18);
  c.quadraticCurveTo(-12,10,6,-26);c.fillStyle=color;c.fill();
  poly([14,-18,17,-8,25,-5,17,-2,14,8,11,-2,4,-5,11,-8],paper);
 }
 c.restore();
}
// En pause d'un match de volley ou de tennis, la fiche montre les gestes de terrain et le Super Shot de l'athlète.
const courtSheets={volley:['jab','up','heavy','airF','dive','perfect','super'],tennis:['jab','up','down','airD','lunge','perfect','super']};
const sheetCourt=()=>ficheOrigin?.[0]==='pause'&&game.match?.camps?game.match.kind:null;
const sheetLength=()=>sheetCourt()?courtSheets.volley.length:slots.length;
function moveSheet(id){
 const court=sheetCourt(),stroke9=court&&courtSheets[court][moveIndex];
 const f=fighters[id],g=moveGuide[id],accent=g.color;
 const device=devices[ficheSeat]??devices[0],b=cfg.binds[bindingBank(device)];
 const m=!court?books[id][slots[moveIndex]]:stroke9==='super'?{...superMove,prep:supers[id].hold}:courtMove(game.match,stroke9)||strokes[court].jab;
 const entry=!court?g.moves[moveIndex]:{kind:stroke9==='super'?'court.super':'sport.'+(court==='volley'?'volleyball':'tennis'),effect:stroke9==='super'?'court_help.super_'+id:'court_help.'+court+'_'+stroke9,tip:'court_help.'+(stroke9==='super'?'super':court+'_'+stroke9)+'_tip'};
 zones=[];
 // Titre de la planche et cartouche de la discipline.
 label(tr(f.sport).toUpperCase(),76,52,24,paper,'left',283);
 if(voiceCast[voiceNames[id]])label(tr(voiceCast[voiceNames[id]].hometown),423,52,20,paper,'left',349);
 const name=tr(f.name).toUpperCase(),width=Math.min(340,74*name.length);
 title(name,77,86,width,76,red);title(name,71,80,width,76);
 track(421,72,351,88,ink);techniqueEmblem(id,454,116,accent);
 label(tr(g.role).toUpperCase(),499,103,30,paper,'left',238,'big');
 label(tr(g.element).toUpperCase(),500,138,20,accent,'left',212);
 if(!court){
 track(60,690,735,108,ink);track(60,690,10,108,accent);
 label(tr(g.mechanic).toUpperCase(),92,716,31,paper,'left',460,'big');
 for(let i=0;i<3;i++){const x=712+i*27;poly([x,704,x+10,715,x,726,x-10,715],accent);poly([x,709,x+5,715,x,721,x-5,715],paper)}
 techniqueText(tr(g.style),92,763,672,20,paper);
 }
 // Commandes du profil actif, même après réaffectation.
 box(815,32,735,761,ink,18);
 label(tr('sheet.techniques'),857,77,36,paper,'left',323,'big');
 const [left,right,up,down,jump,hit,sp,strong,shield,,ult]=b.map(keyName);
 const commands=court?courtSheets[court].map(k=>({jab:hit,up:up+'  +  '+hit,down:down+'  +  '+hit,heavy:tr('court_help.hold',{key:strong}),airF:tr('court_help.air_forward',{key:jump,hit}),airD:jump+',  '+down+'  +  '+hit,perfect:tr('court_help.last_moment'),super:tr('sheet.full_gauge',{key:ult})})[k]||tr('court_help.save_key',{key:shield})):[tr('sheet.neutral',{key:sp}),left+' / '+right+'  +  '+sp,up+'  +  '+sp,down+'  +  '+sp,tr('sheet.full_gauge',{key:ult})];
 const names=court?courtSheets[court].map(k=>k==='super'?supers[id].name:k==='perfect'?'court.perfect':courtMove(game.match,k).name):f.names,row=290/names.length,mid=row/2;
 names.forEach((name,i)=>{
  const y=114+i*row,chosen=moveIndex===i;
  if(chosen)track(855,y,668,row-4,accent);
  else if(i%2)box(846,y,670,row-4,'#ffffff08');
  const color=chosen?ink:paper;
  label((court?['●','↑',court==='volley'?'◆':'↓','✦','↔','✧','★']:['●','↔','↑','↓','★'])[i],882,y+mid-1,25,chosen?ink:accent,'center',34);
  label(commands[i],920,y+mid,24,color,'left',238);
  label(tr(name),1495,y+mid,27,color,'right',322);
  zones.push({x:845,y,w:676,h:row,cmd:'move'+i});
 });
 // Le détail sélectionné reste au même endroit, quelle que soit sa longueur.
 box(847,423,671,252,paper,8);
 label(tr('sheet.effect'),873,455,26,ink,'left',260,'big');
 label(tr(entry.kind).toUpperCase(),1490,455,20,red,'right',480);
 techniqueText(tr(entry.effect),873,508,618,25,ink);
 box(873,549,616,2,'#17182122');
 label(tr('sheet.tip'),873,577,26,ink,'left',260,'big');
 techniqueText(tr(entry.tip),873,629,618,25,ink);
 const frames=[m.prep,m.active,m.recovery],total=frames.reduce((a,b)=>a+b,0);
 let x=852;
 frames.forEach((n,j)=>{
  const w=n/total*661;box(x,699,w-2,9,[accent,paper,'#9695ac'][j]);x+=w;
  label(tr(['sheet.startup','sheet.active','sheet.recovery'][j],{n}),960+222*j,745,21,paper,'center',200);
 });
 directions([['← →','← →','sheet.change_fighter'],backHelp]);
}
function guide(){
 box(62,45,1476,746,'#150d28f0',32);
 title(tr(cursor?'guide.controls':'guide.basics'),132,100,cursor?560:440,87);
 for(const i of [0,1])disk(1420+i*36,149,9,i===cursor?fire:'#4a4854');
 const b=cfg.binds;
 if(cursor===0){
  const sections=[
   ['01','guide.launch','guide.launch_1','guide.launch_2','guide.launch_3'],
   ['02','guide.recover','guide.recover_1','guide.recover_2','guide.recover_3'],
   ['03','guide.defend','guide.defend_1','guide.defend_2','guide.defend_3'],
   ['04','guide.smash','guide.smash_1','guide.smash_2','guide.smash_3'],
   ['05','guide.tech','guide.tech_1','guide.tech_2','guide.tech_3'],
   ['06','guide.getup','guide.getup_1','guide.getup_2','guide.getup_3']
  ];
  sections.forEach(([n,title,...lines],i)=>{
   const x=127+i%2*707,y=236+Math.floor(i/2)*166;
   badge(x+14,y-6,29,fire);label(n+'   '+tr(title),x+62,y+4,33,paper,'left',520,'big');
   lines.forEach((l,k)=>label(tr(l),x,y+47+k*32,24,'#ede3d4','left',630,'500'));
  });
 }else{
  [tr('guide.action'),tr('device.keyboard',{n:1}),tr('device.keyboard',{n:2}),tr('device.pad')].forEach((s,i)=>label(s.toUpperCase(),[134,753,1059,1364][i],241,25,fire,i?'center':'left',243,'big'));
  bindNames.forEach((s,i)=>{
   const y=289+i*39;
   if(i%2===0)box(119,y-21,1350,38,'#ffffff0d');
   label(tr(s),135,y,24,paper);
   b.forEach((r,j)=>label(keyName(r[i]),753+j*306,y,23,paper,'center',266));
  });
 }
 directions([['← →','✚','guide.next_page'],backHelp]);
}
function ruleSummary(){
 const m=stageDefs[cursor],r=sportRules(cfg,cursor);
 if(r.sport&&m.match.half)return tr(sports[m.match.kind].name)+'    /    '+(mode===2?tr('rules.free_play'):tr(r.two?'rules.points_two':'rules.points_n',{n:r.target}));
 const points=r.sport||cfg.win&&(m.goals||m.hoops||m.ropes);
 return tr(arenaSizes[cfg.size].name)+'    /    '+(points?tr('rules.points_n',{n:cfg.target}):tr('rules.stocks_n',{n:cfg.stocks}))+'    /    '+(cfg.minutes?tr('rules.minutes',{n:cfg.minutes}):tr('rules.no_limit'));
}
function arenaPitch(m){return tr(pitchKey(m))}
function pitchKey(m){
 if(sportOn(cfg,stageDefs.indexOf(m)))return {
  volley:'pitch.volley_match',
  tennis:'pitch.tennis_match',
  foot:'pitch.foot_match',
  basket:'pitch.basket_match'}[m.match.kind];
 const pitch={
  plage:'pitch.beach',
  tennis:'pitch.tennis',
  skate:'pitch.skate',
  glace:'pitch.ice',
  octogone:'pitch.octagon',
  tatami:'pitch.tatami',
  roda:'pitch.roda',
  piscine:'pitch.pool',
  parkour:'pitch.parkour',
  trampo:'pitch.trampoline'}[m.look];
 if(pitch)return pitch;
 return m.goals?'pitch.goals'
  :m.hoops?'pitch.hoops'
  :m.walls?'pitch.walls'
  :m.ropes?'pitch.ropes'
  :m.look==='toit'?'pitch.rooftop':m.look==='cour'?'pitch.courtyard'
  :'pitch.neutral';
}
function scoreboard(t){
 const winner=game.ps[game.winner],id=winner.id,name=nameOf(winner).toUpperCase(),w=winner.i,word=tr('results.victory');
 c=bg;printed();retro.backdrop=true;
 title(word,96-810*Math.pow(1-clamp((t-resultStart)*2.4,0,1),3),78,1408,220);
 displayAthletes([id],t,true);c=ctx;
 outlined(name,112,392,118,paper,'left',620);
 // Score du match aux points, sinon de la série.
 const pts=game.rules.win===1||game.match?.camps?game.points:score[0]+score[1]>1&&score;
 c.font='74px '+typeface('Impact, Haettenschweiler, sans-serif');
 if(pts)[pts[0],'–',pts[1]].forEach((s,i)=>outlined(s,800+(i-1)*74,400,74,paper,'center'));
 if(rich()){
  const stats=game.stats[w];
  label(tr(game.match?.camps?'results.match_stats':'results.stats',
   {finish:tr(game.tech),damage:stats.damage,n:stats.hits,perfects:game.match?.perfects?.[w],time:formatLocalizedTime(Math.floor(game.frame/60))}),116,478,24,paper,'left',740);
 }
 ['battle.rematch','results.replay','battle.change_fighter','menu.home'].forEach((s,i)=>menuItem(s,i,104,520+i*65,600,61));
}
function replayBar(){
 const pct=tape.index/Math.max(1,tape.count-1);
 disk(112,64,9,fire);outlined('× '+formatLocalizedNumber(tape.speed),136,64,46);
 box(0,760,1600,140,(()=>{const f=c.createLinearGradient(0,760,0,900);f.addColorStop(0,'#150d2800');f.addColorStop(.55,'#150d28e0');return f})());
 box(74,812,1452,6,'#ffffff40');box(74,812,1452*pct,6,fire);disk(74+1452*pct,815,10,paper);
 directions([['Enter','A',tape.paused?'replay.play':'battle.pause'],['← →','✚',tape.paused?'replay.frame':'replay.scrub'],['J','X','training.speed'],['R','Y','replay.restart'],backHelp]);
}
// Données techniques choisies par le joueur (pause de l'entraînement, ou niveau ENTRAÎNEMENT).
function techHud(g){
 if(drill){
  const actor=g.ps[0],bind=cfg.binds[bindingBank(devices[0])],cue=drill.tick>=12&&drill.tick<=26;
  const prompt=drill.result?tr(drill.result):(drill.tick<0?tr('drill.on_bounce',{key:keyName(bind[8])}):
   actor.hold||g.ps[1].hp>126?tr('drill.throwing'):
   actor.anim==='dodge'&&actor.act?.t<23?tr('drill.release'):
   drill.tick<12?tr('drill.wait'):cue?tr('drill.now',{key:keyName(bind[8])}):
   tr('drill.pivot',{key:keyName(bind[6])}));
  outlined(prompt,800,74,40,cue&&!drill.result?'#ffbc47':paper,'center',1000);
  for(let i=0;i<drill.wins;i++)star(800+(i-(drill.wins-1)/2)*34,150,10,cyan);
  if(!drill.result&&drill.tick<=29){
   box(515,112,570,9,ink);box(515+570*86/103,112,570*15/103,9,'#ffbc47');disk(515+570*(drill.tick+74)/103,116,8,paper)
  }
  return;
 }
 const m=g.lastMove;
 if(m&&shown(0))outlined(tr(m.name).toUpperCase(),92,46,38,paper,'left',430);
 if(m&&shown(1)){const s=tr('data.frame_line',m);label(s,94,82,20,ink,'left',430);label(s,92,80,20,paper,'left',430)}
 if(mode===2&&slow)outlined(speedName(),800,52,46,'#ffbc47','center');
}
