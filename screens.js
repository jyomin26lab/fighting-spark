'use strict';
// On compose les textes une seule fois, en privilégiant une coupe entre deux phrases.
const sheetLines=new Map();
function techniqueText(text,x,y,w,size,color){
 text=text.replace(/ (?=[:;!?»])/g,'\u00a0');
 const key=w+'|'+size+'|'+text;
 if(!sheetLines.has(key)){
  c.font='bold '+size+'px "Bahnschrift", Arial';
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
 lines.forEach((s,i)=>label(s,x,y+(i-(lines.length-1)/2)*(size+5),size,color,'left',w));
}
function techniqueEmblem(id,x,y,color){
 c.save();c.translate(x,y);
 if(id===0){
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
function moveSheet(id){
 const f=roster[id],g=moveGuide[id],accent=g.color;
 const device=devices[ficheSeat]??devices[0],b=cfg.binds[bindingBank(device)];
 const m=books[id][slots[moveIndex]],entry=g.moves[moveIndex];
 zones=[];
 // Titre de la planche et cartouche de la discipline.
 badge(76,38,36,ink);
 label('0'+(id+1)+'   /   0'+roster.length+'    •    '+f.sport.toUpperCase(),134,50,22,ink,'left',283);
 const name=f.name.toUpperCase(),width=74*name.length;
 title(name,77,86,width,76,red);title(name,71,80,width,76);
 track(421,72,351,88,ink);techniqueEmblem(id,454,116,accent);
 label(g.role.toUpperCase(),499,103,30,paper,'left',238,'big');
 label(g.element.toUpperCase(),500,138,20,accent,'left',212);
 track(60,690,735,108,ink);track(60,690,10,108,accent);
 label('MÉCANIQUE',92,716,20,accent,'left',140);label(g.mechanic.toUpperCase(),222,715,31,paper,'left',330,'big');
 for(let i=0;i<3;i++){const x=712+i*27;poly([x,704,x+10,715,x,726,x-10,715],accent);poly([x,709,x+5,715,x,721,x-5,715],paper)}
 techniqueText(g.style,92,763,672,20,paper);
 // Commandes du profil actif, même après réaffectation.
 box(815,32,735,761,ink,18);
 label('TECHNIQUES',857,77,36,paper,'left',323,'big');
 label('J'+(ficheSeat+1)+'    /    '+deviceLabel(device).toUpperCase(),1504,78,21,accent,'right',290);
 const [left,right,up,down,,,sp,,,,ult]=b.map(keyName);
 const commands=[sp+' seul',left+' / '+right+'  +  '+sp,up+'  +  '+sp,down+'  +  '+sp,ult+'    •    Jauge pleine'];
 f.names.forEach((name,i)=>{
  const y=114+i*58,chosen=moveIndex===i;
  if(chosen)track(855,y,668,54,accent);
  else if(i%2)box(846,y,670,54,'#ffffff08');
  const color=chosen?ink:paper;
  label(['●','↔','↑','↓','★'][i],882,y+28,25,chosen?ink:accent,'center',34);
  label(commands[i],920,y+29,24,color,'left',238);
  label(name,1495,y+29,27,color,'right',322);
  zones.push({x:845,y,w:676,h:58,cmd:'move'+i});
 });
 // Le détail sélectionné reste au même endroit, quelle que soit sa longueur.
 box(847,423,671,252,paper,8);
 label('EFFET',873,455,26,ink,'left',260,'big');
 label(entry.kind.toUpperCase(),1490,455,20,red,'right',480);
 techniqueText(entry.effect,873,508,618,25,ink);
 box(873,549,616,2,'#17182122');
 label('À ESSAYER',873,577,26,ink,'left',260,'big');
 techniqueText(entry.tip,873,629,618,25,ink);
 const frames=[m.prep,m.active,m.recovery],total=frames.reduce((a,b)=>a+b,0);
 let x=852;
 frames.forEach((n,j)=>{
  const w=n/total*661;box(x,699,w-2,9,[accent,paper,'#9695ac'][j]);x+=w;
  label(['Préparation','Action','Reprise'][j]+'   '+n,960+222*j,735,21,paper,'center',200);
 });
 label('Durées de base en images à 60 images/s',1183,768,18,'#cbc9d4','center',630);
 directions([['↑ ↓','↑ ↓','Changer de coup'],['← →','← →','Changer d’athlète'],['J','X','Fermer'],navHelp[2]]);
}
function guide(){
 printed();box(62,45,1476,746,ink,32);
 title(cursor?'LES COMMANDES':'LE DUEL',132,100,cursor?670:378,87);
 label('0'+(cursor+1)+'   /   02',1460,149,35,paper,'right',200,'big');
 const b=cfg.binds;
 if(cursor===0){
  const sections=[
   ['01','ÉJECTER L’ADVERSAIRE','Plus le pourcentage monte, plus tu voles loin.','Touché ? Incline le stick pour dévier ton vol.','Une sortie du cadre coûte une vie.'],
   ['02','REVENIR','Garde un saut pour revenir.','Déclenche le spécial haut une fois en vol.','Vers le centre, tu remontes du rebord.'],
   ['03','DÉFENDRE','La garde bloque les coups et se fatigue.','Ajoute une direction pour esquiver.','Une saisie traverse la garde.'],
   ['04','SMASHER','Direction vive + attaque : smash. Incline doucement : coup léger.','Garde le bouton pour charger, relâche pour frapper.','À jauge pleine, déclenche ton ultime.'],
   ['05','SE RATTRAPER','Projeté ? Presse la garde juste avant le sol ou un mur.','Ajoute gauche ou droite pour rouler.','Trop tôt ou en martelant, tu t’écrases.'],
   ['06','SE RELEVER','Au sol : haut pour te lever, gauche ou droite pour rouler.','L’attaque frappe des deux côtés en se relevant.','Attendre fait varier ton moment, pas trop longtemps.']
  ];
  sections.forEach(([n,title,...lines],i)=>{
   const x=127+i%2*707,y=236+Math.floor(i/2)*166;
   badge(x+14,y-6,29,fire);label(n+'   '+title,x+62,y+4,33,paper,'left',520,'big');
   lines.forEach((l,k)=>label(l,x,y+47+k*32,24,'#ede3d4','left',630,'500'));
  });
  label('ASTUCE    /    En entraînement, ouvre la pause et essaie le défi du pivot.',129,744,23,cyan);
 }else{
  ['Action','Clavier 1','Clavier 2','Manette'].forEach((s,i)=>label(s.toUpperCase(),[134,753,1059,1364][i],241,25,fire,i?'center':'left',243,'big'));
  bindNames.forEach((s,i)=>{
   const y=289+i*39;
   if(i%2===0)box(119,y-21,1350,38,'#ffffff0d');
   label(s,135,y,24,paper);
   b.forEach((r,j)=>label(keyName(r[i]),753+j*306,y,23,paper,'center',266));
  });
 }
 directions([['← →','✚','Page suivante'],['Entrée','A','Fermer'],navHelp[2]]);
}
function timeLabel(seconds){
 return Math.floor(seconds/60)+' : '+String(seconds%60).padStart(2,'0');
}
function ruleSummary(){
 const m=stageDefs[cursor],r=sportRules(cfg,cursor);
 if(r.sport&&m.match.half)return sports[m.match.kind].name+'    /    '+(mode===2?'Session libre':r.target+(r.target===1?' point':' points')+(r.two?', deux d’écart':''));
 const points=r.sport||cfg.win&&(m.goals||m.hoops||m.ropes);
 return arenaSizes[cfg.size].name+'    /    '+(points?cfg.target+(cfg.target===1?' point':' points'):cfg.stocks+(cfg.stocks===1?' vie':' vies'))+'    /    '+(cfg.minutes?cfg.minutes+' min':'Sans limite');
}
function arenaPitch(m){
 if(sportOn(cfg,stageDefs.indexOf(m)))return {
  volley:'Match : chacun son camp, trois touches, le ballon ne doit pas tomber chez vous. Saut + attaque vers l’avant : smash.',
  tennis:'Match : un seul renvoi, un rebond permis. Bas : slice, haut : lob, saut + attaque : volée. Tapez au dernier moment : retour parfait.',
  foot:'Un ballon entre en jeu : frappez-le dans la cage adverse, ou envoyez-y l’adversaire.',
  basket:'Un ballon entre en jeu : faites-le passer dans le cercle par le haut, ou claquez-y l’adversaire.'}[m.match.kind];
 const pitch={
  plage:'Smashez par-dessus le filet : un coup plongeant qui le fait toucher le sable d’en face marque.',
  tennis:'Chaque renvoi allonge l’échange : les projections accélèrent, jusqu’à +48 %.',
  skate:'Les rampes changent la vitesse en hauteur : prenez de l’élan, ou envoyez-y l’adversaire.',
  glace:'La glace ne freine presque pas : on glisse, on garde son élan, les bandes renvoient. Cages de hockey.',
  octogone:'Cage fermée : rebonds, collages et sauts muraux. On n’en sort que par le haut.',
  tatami:'Des cloisons de papier qui cèdent vite, et une poutre au-dessus du tatami.',
  roda:'Le cercle renvoie au centre. Dès 3 coups enchaînés, la roda remplit la jauge d’ultime.',
  piscine:'L’eau rattrape, mais étourdi on coule. Plongeoirs élastiques, bouées qui tanguent.',
  parkour:'Trois toits séparés par le vide : rattrapez-vous aux façades, sautez de mur en mur.',
  trampo:'Le sol est un trampoline : chaque chute repart vers le haut. Flèche bas pour amortir.'}[m.look];
 if(pitch)return pitch;
 return m.goals?'Envoyez l’adversaire dans la cage : BUT ! Les poteaux et la barre renvoient les corps.'
  :m.hoops?'Faites-le passer dans le cercle par le haut : 2 points, 3 de loin, +1 sur un coup plongeant.'
  :m.walls?'Murs cassables : rebonds, rattrapages et saut mural, jusqu’à ce qu’ils cèdent.'
  :m.ropes?'Les cordes retiennent puis renvoient : rebondissez, sautez des coins, ou passez par-dessus.'
  :m.look==='toit'?'Deux plateformes traversables au-dessus de la ville.':m.look==='cour'?'Une plateforme haute au-dessus de la cour du dojo.'
  :'Une plateforme, deux rebords, rien d’autre : l’arène de référence.';
}
function scoreboard(t){
 const winner=game.ps[game.winner],id=winner.id;
 c=bg;printed();retro.backdrop=true;border(54,48,1492,751,15,paper,48);
 title('VICTOIRE',126-810*Math.pow(1-clamp((t-resultStart)*2.4,0,1),3),95,1360,212);
 displayAthletes([id],t,true);c=ctx;
 const who=i=>mode===1&&i===1?'CPU':'J'+(i+1);
 track(134,354,693,69,ink);
 label(who(winner.i)+'    /    '+roster[id].name.toUpperCase(),157,391,43,paper,'left',260,'big');
 label(game.tech,782,390,25,paper,'right',345);
 const stats=game.stats[winner.i];
 label((game.match?.camps?game.points.join(' – ')+'     •     '+stats.hits+' frappes     •     '+game.match.perfects[winner.i]+' parfaites':stats.damage+' % infligés     •     '+stats.hits+' impacts')+'     •     '+timeLabel(Math.floor(game.frame/60)),128,465,24,ink,'left',648);
 ['Revanche','Revoir le final','Changer de combattant','Accueil'].forEach((s,i)=>menuItem(s,i,133,510+i*65,567,61));
 directions([navHelp[0],navHelp[1],['J','X','Ralenti']]);
 track(1112,827,410,52,ink);
 label('SÉRIE     '+who(0)+'   '+score[0]+'    /    '+score[1]+'   '+who(1),1310,856,25,paper,'center',375);
}
function replayBar(){
 const pct=tape.index/Math.max(1,tape.count-1);
 const g=tape.at();
 g.ps.forEach((p,i)=>{
  const x=i?1196:74;
  track(x+14,709,328,62,ink);label(roster[p.id].name.toUpperCase(),x+30,742,31,colors[i],'left',145,'big');
  label(g.match?.camps?g.points[p.i]:p.hp+' %',x+307,743,40,paper,'right',130,'big');
 });
 if(g.feedback&&g.clock-g.feedback.at<42){
  track(601,709,416,62,ink);
  label(g.feedback.name+'    +'+g.feedback.damage+' %',800,743,26,paper,'center',375);
 }
 track(76,45,297,59,ink);disk(100,74,8,fire);
 label('RALENTI   × '+String(tape.speed).replace('.',','),122,76,30,paper,'left',227,'big');
 box(0,787,1600,113,ink);box(74,805,1452,6,'#605e68');
 box(74,805,1452*pct,6,fire);disk(74+1452*pct,808,10,paper);
 directions([['Entrée','A',tape.paused?'Lecture':'Pause'],['← →','✚',tape.paused?'Image par image':'Parcourir'],['J','X','Vitesse'],['R','Y','Rejouer'],navHelp[2]]);
 label((Math.floor(tape.index)+1)+' / '+tape.count,1523,853,22,paper,'right');
}
function trainingHud(g){
 const d=devices[0],bind=cfg.binds[bindingBank(d)];
 const shortcut=k=>{const code=trainingShortcut(d,k);return code===null?'':keyName(code)};
 const reset=shortcut('resetTraining'),speed=shortcut('slowTraining');
 if(drill){
  const actor=g.ps[0];
  const cue=drill.tick>=12&&drill.tick<=26;
  const prompt=drill.result||(drill.tick<0?'Au rebond, esquive avec  ↓ + '+keyName(bind[8]):
   actor.hold||g.ps[1].hp>126?'Projection en cours':
   actor.anim==='dodge'&&actor.act?.t<23?'Relâche la garde et la direction':
   drill.tick<12?'Attends le rebond…':cue?'Maintenant !    ↓ + '+keyName(bind[8]):
   'Pose les pieds et presse '+keyName(bind[6])+' sans direction');
  track(475,32,674,87,ink);
  label('DÉFI DU PIVOT      '+drill.wins+' / '+drill.tries,800,58,21,cyan,'center');
  label(prompt,800,93,26,cue&&!drill.result?'#ffbc47':paper,'center',601);
  if(!drill.result&&drill.tick<=29){
   box(513,119,570,9,ink);
   box(513+570*86/103,119,570*15/103,9,'#ffbc47');
   disk(513+570*(drill.tick+74)/103,123,8,paper)
  }
 }else{
  const m=g.lastMove;
  track(60,32,496,74,ink);
  label(m?m.name.toUpperCase():'ENTRAÎNEMENT',78,58,26,paper,'left',409,'big');
  label(m?'Prépa. '+m.prep+'     Action '+m.active+'     Reprise '+m.recovery+'    /    images':'Pause pour les réglages et le défi du pivot',78,88,18,cyan,'left',444);
  const a=g.ps[0].act;
  if(a){
   const ratio=a.t/(a.m.prep+a.m.active+a.m.recovery);
   track(44,106,492*ratio,5,fire);
  }
  track(1091,33,476,70,ink);
  const tip=[reset&&reset+'  Replacer',speed&&speed+'  Vitesse',keyName(bind[11])+'  Pause'].filter(Boolean).join('     ');
  label(tip,1310,56,19,paper,'center',420);
  label(speedName()+'    /    '+['Fixe','Garde','Saut','CPU'][g.dummy],1310,86,19,cyan,'center',420);
  if(g.feedback&&g.clock-g.feedback.at<105){
   const f=g.feedback;track(621,741,369,62,ink);
   label(f.name+'   +'+f.damage+' %',798,774,23,paper,'center',328);
  }
 }
}
