'use strict';
// MODE ARCADE, règles seules : ni image, ni son, ni duel. Un parcours est un objet simple (newRun) que ces modules font avancer ;
// l'écran (arcade/vue.js) lit son état, le duel ne reçoit que des règles. Tout tirage vient de la graine, de l'étape et d'un nom :
// quitter puis reprendre redonne exactement les mêmes choix.
const arcadeDraw=(seed,...where)=>{
 let h=2166136261^seed;for(const ch of where.join('/'))h=Math.imul(h^ch.charCodeAt(0),16777619);
 return ()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
};
const arcadeMix=(list,draw)=>{const l=list.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(draw()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
// INTENSITÉ : un nombre au dixième, de 0 à 10. Les paliers ne servent qu'à la mise en scène, leurs noms ne s'affichent jamais.
const ArcadeDifficulty={
 start:3,top:10,tiers:[['ÉVEIL',0],['ÉTINCELLE',2],['IMPULSION',4],['EMBRASEMENT',6],['INFERNO',8],['OVERSPARK',10]],
 snap:v=>Math.round(clamp(Number.isFinite(v)?v:3,0,10)*10)/10,
 tier(v){return this.tiers.findLastIndex(([,from])=>v>=from)},
 // Niveau de l'ordinateur : 0 Découverte, 1 Sportif, 2 Expert, 3 au-delà (byLevel, duel.js).
 level:v=>clamp(v,0,10)*.3,
 // Doigt posé sur la direction : un dixième au premier pas, puis de plus en plus vite.
 pace:held=>!held?1:held<16?0:held%Math.max(1,Math.round(7-(held-16)/11))?0:held>100?2:1
};
// Après un combat, seul le meilleur exploit compte.
const ArcadeIntensity={
 gain:s=>!s.damage?.5:!s.lost?.4:s.seconds<25?.3:.2,
 shift(run,d){if(!run.locked)run.currentIntensity=ArcadeDifficulty.snap(run.currentIntensity+d);run.highestIntensity=Math.max(run.highestIntensity,run.currentIntensity)}
};
// Terrain de chaque athlète. Un nouvel athlète sans ligne ici reçoit un terrain d'après son numéro.
const arcadeHomes=[4,12,3,5,13,1,11,14,2,0],homeOf=id=>arcadeHomes[id]??id%stageDefs.length;
const ArcadeOpponentPool={
 kinds:{accessible:{d:-.8,reward:1,mult:1},equilibre:{d:0,reward:2,mult:1.25},risque:{d:1,reward:3,mult:1.6}},
 // Trois propositions parmi ceux qui restent ; deux quand ils ne sont plus que deux ; le dernier ne se choisit pas.
 offers(run){
  const draw=arcadeDraw(run.seed,run.step,'adversaires'),ids=arcadeMix(run.remainingOpponents,draw).slice(0,3),names=['accessible','equilibre','risque'];
  // Une rencontre spéciale au plus par tirage, jamais au premier combat.
  const rare=run.defeatedOpponents.length&&draw()<.4?Math.floor(draw()*ids.length):-1,what=['geant','mini','gravite'][Math.floor(draw()*3)];
  return (ids.length===2?[names[0],names[2]]:ids.length===1?[names[1]]:names).map((kind,i)=>{
   const k=this.kinds[kind];
   return {type:'combat',id:ids[i],kind,intensity:ArcadeDifficulty.snap(run.currentIntensity+k.d),reward:k.reward,mult:k.mult,stage:homeOf(ids[i]),special:i===rare?what:null};
  });
 }
};
// RENCONTRES SPÉCIALES : des écarts aux règles, jamais une triche. Le miroir est un combat en plus, contre soi-même.
const arcadeSpecials={
 geant:{mods:{size:1.45,damage:1.2,launch:1.1,heavy:1.3,speed:.74,air:.8}},
 mini:{mods:{size:.62,damage:.9,heavy:.88,speed:1.28,air:1.25,accel:1.4,jump:1.08}},
 gravite:{gravity:.55},miroir:{}
};
const ArcadeMinigames={
 // Une épreuve : son terrain (dont le match définit les règles) et sa place dans le parcours. Une nouvelle épreuve s'ajoute ici.
 volley:{stage:7,at:.25},tennis:{stage:8,at:.625},target:3,
 list:['volley','tennis'],
 // Gagnée : une amélioration de choix ; sans céder un point : un Continue de plus. Perdue : le parcours continue.
 finish(run,won,points){
  run.completedMinigames.push({type:run.currentEncounter.type,won,points});
  if(won&&!points[1]&&run.continuesRemaining<3)run.continuesRemaining++;
 }
};
const ArcadeEncounter={
 // Une fonction par boss : il prend la suite du dernier adversaire. Chimère-09 (chimere/) garde le laboratoire Omega.
 bosses:[run=>({type:'boss',id:BOSS,kind:'equilibre',intensity:run.currentIntensity,reward:3,mult:2.5,special:null,stage:17})],
 // Le parcours complet, d'après le nombre d'adversaires : combats, épreuves intercalées, parfois un miroir, puis le dernier.
 plan(total,seed){
  const out=[],draw=arcadeDraw(seed,'parcours'),mirror=total>4&&draw()<.6?3+Math.floor(draw()*(total-4)):0;
  for(let n=1;n<=total;n++){
   out.push(n===total?'final':'combat');
   for(const k of ArcadeMinigames.list)if(total>2&&n===Math.round(total*ArcadeMinigames[k].at)&&n<total)out.push(k);
   if(n===mirror)out.push('miroir');
  }
  return [...out,...this.bosses.map((_,i)=>'boss'+i)];
 },
 // La rencontre imposée de l'étape, ou null quand le joueur choisit parmi des propositions.
 fixed(run){
  const what=run.plan[run.step],I=run.currentIntensity,draw=arcadeDraw(run.seed,run.step,'rencontre'),base={kind:'equilibre',intensity:I,reward:2,mult:1.25,special:null};
  if(what==='final'){const id=run.remainingOpponents[0];return {...base,type:'final',id,intensity:run.locked?I:ArcadeDifficulty.snap(I+.5),reward:3,mult:2,stage:homeOf(id)}}
  if(what==='miroir')return {...base,type:'miroir',id:run.playerId,stage:2,special:'miroir'};
  if(ArcadeMinigames.list.includes(what)){const others=roster.map(f=>f.id).filter(id=>id!==run.playerId);return {...base,type:what,id:others[Math.floor(draw()*others.length)],reward:3,stage:ArcadeMinigames[what].stage}}
  if(what?.startsWith('boss'))return this.bosses[+what.slice(4)](run);
  return null;
 },
 // Règles données au duel : trois vies pour le joueur, une seule pour chaque adversaire, points, force de l'ordinateur, écarts des deux combattants.
 rules(run){
  const e=run.currentEncounter,S=arcadeSpecials[e.special],sport=ArcadeMinigames.list.includes(e.type),boss=e.type==='boss';
  return {size:2,win:0,walls:0,ropes:0,stocks:3,minutes:boss?0:5,sport,...(boss?{boss:{intensity:e.intensity}}:{}),...(sport?{target:ArcadeMinigames.target,two:0}:{}),
   level:ArcadeDifficulty.level(e.intensity),clever:true,gravity:S?.gravity??1,mods:[sport?{}:ArcadeModifiers.of(run.upgrades),boss?chimera.mods:{...S?.mods,...(sport?{}:{lives:-2})}],seed:Math.floor(arcadeDraw(run.seed,run.step,run.continuesUsed,'duel')()*1e9)};
 }
};
// AMÉLIORATIONS : [nom, phrase, famille, rareté, cumul, effets]. Un effet se multiplie d'un exemplaire à l'autre, « + » s'ajoute.
// Le moteur (duelMods, duel.js) les lit sur le combattant : les fiches des athlètes ne changent jamais.
const arcadeUpgrades={
 poing:['upgrade.heavy_hitter','upgrade.heavy_hitter_info','puissance',0,3,{damage:1.05}],
 rapace:['upgrade.bird_of_prey','upgrade.bird_of_prey_info','puissance',0,2,{aerial:1.12}],
 prise:['upgrade.iron_grip','upgrade.iron_grip_info','puissance',0,2,{throws:1.2}],
 smash:['upgrade.sledgehammer','upgrade.sledgehammer_info','puissance',1,2,{smash:1.12}],
 onde:['upgrade.shockwave','upgrade.shockwave_info','puissance',1,2,{launch:1.06}],
 foulee:['upgrade.long_stride','upgrade.long_stride_info','mobilite',0,3,{speed:1.07}],
 voltige:['upgrade.aerialist','upgrade.aerialist_info','mobilite',0,2,{accel:1.25,air:1.06}],
 detente:['upgrade.spring_legs','upgrade.spring_legs_info','mobilite',0,2,{jump:1.05}],
 rebond:['upgrade.second_wind','upgrade.second_wind_info','mobilite',0,2,{double:1.09}],
 retour:['upgrade.lifeline','upgrade.lifeline_info','mobilite',1,1,{recover:.72}],
 muraille:['upgrade.bulwark','upgrade.bulwark_info','defense',0,2,{guard:.8}],
 repos:['upgrade.cool_head','upgrade.cool_head_info','defense',0,2,{regen:1.5}],
 ancre:['upgrade.anchor','upgrade.anchor_info','defense',0,2,{anchor:.8}],
 reflexe:['upgrade.quick_reflexes','upgrade.quick_reflexes_info','defense',0,2,{'+tech':5}],
 cuir:['upgrade.thick_skin','upgrade.thick_skin_info','defense',1,2,{taken:.95}],
 dynamo:['upgrade.dynamo','upgrade.dynamo_info','spark',0,2,{meter:1.2}],
 eclat:['upgrade.radiance','upgrade.radiance_info','spark',1,2,{special:1.1}],
 detonateur:['upgrade.detonator','upgrade.detonator_info','spark',1,2,{charge:1.3}],
 braise:['upgrade.ember','upgrade.ember_info','spark',1,1,{keep:1.7}],
 source:['upgrade.wellspring','upgrade.wellspring_info','spark',2,1,{'+flow':2}],
 aile:['upgrade.third_wing','upgrade.third_wing_info','rare',2,1,{'+jumps':1}],
 ombre:['upgrade.shadowstep','upgrade.shadowstep_info','rare',2,1,{'+dodges':1}],
 ouverture:['upgrade.grand_entrance','upgrade.grand_entrance_info','rare',2,1,{first:1.6}],
 brasier:['upgrade.back_to_the_wall','upgrade.back_to_the_wall_info','rare',2,1,{rage:1.15}],
 supernova:['upgrade.supernova','upgrade.supernova_info','rare',3,1,{ult:1.2}],
 phenix:['upgrade.phoenix','upgrade.phoenix_info','rare',3,1,{'+lives':1}]
};
const rarityNames=['Commune','Rare','Épique','Légendaire'];
const ArcadeModifiers={
 // Plafonds du cumul : aucune combinaison ne rend intouchable.
 caps:{damage:[1,1.2],launch:[1,1.15],aerial:[1,1.26],throws:[1,1.45],smash:[1,1.26],special:[1,1.22],speed:[1,1.23],jump:[1,1.11],double:[1,1.2],taken:[.9,1],guard:[.6,1],regen:[1,2.3],charge:[1,1.7],meter:[1,1.45]},
 of(list){
  const m={};
  for(const key of list)for(const [k,v] of Object.entries(arcadeUpgrades[key][5]))if(k[0]==='+')m[k.slice(1)]=(m[k.slice(1)]||0)+v;else m[k]=(m[k]??1)*v;
  for(const [k,[lo,hi]] of Object.entries(this.caps))if(k in m)m[k]=clamp(m[k],lo,hi);
  return m;
 }
};
const ArcadeRewards={
 // Chances d'une commune, rare, épique, légendaire, d'après les losanges de l'adversaire vaincu.
 odds:[[70,25,5,0],[46,34,16,4],[20,40,28,12]],
 open:run=>Object.keys(arcadeUpgrades).filter(k=>run.upgrades.filter(u=>u===k).length<arcadeUpgrades[k][4]),
 draw(run){
  const draw=arcadeDraw(run.seed,run.step,'améliorations'),odds=this.odds[run.currentEncounter.reward-1],pool=this.open(run),out=[];
  while(out.length<3&&pool.length){
   const by=[0,1,2,3].map(r=>pool.filter(k=>arcadeUpgrades[k][3]===r)),w=odds.map((n,r)=>by[r].length?n||.01:0);
   let x=draw()*w.reduce((a,b)=>a+b),r=0;while(r<3&&(x-=w[r])>=0)r++;while(!by[r].length)r=(r+3)%4;
   const key=by[r][Math.floor(draw()*by[r].length)];out.push(key);pool.splice(pool.indexOf(key),1);
  }
  return out;
 }
};
const ArcadeScore={
 fight:(e,s)=>Math.round((1000*(1+e.intensity/5)+200*s.lives+(s.damage?0:1000)+12*Math.max(0,50-s.seconds))*e.mult),
 trial:(e,won,points)=>won?Math.round(800*(1+e.intensity/5))+200*(points[0]-points[1]):100*points[0],
 penalty:1500,
 // Prime de fin de parcours.
 bonus:run=>Math.round(3000+400*run.highestIntensity+300*run.initialIntensity+Math.max(0,500-run.totalTime)*7+(run.continuesUsed?0:3000)),
 ranks:[['D',-Infinity],['C',26],['B',42],['A',56],['S',70],['S+',82],['SPARK',92]],
 merit(run){
  const f=run.fights,n=Math.max(1,f.length),mean=k=>f.reduce((s,x)=>s+k(x),0)/n,trials=run.completedMinigames,all=run.plan.filter(k=>ArcadeMinigames.list.includes(k)).length;
  return (40*run.highestIntensity/10+10*run.initialIntensity/10+16*mean(x=>x.lives/3)+10*(all?trials.filter(t=>t.won).length/all:1)+8*mean(x=>+!x.damage)
   +12*mean(x=>clamp((60-x.seconds)/40,0,1))+8*mean(x=>x.intensity)/10-10*run.continuesUsed)*(run.won?1:run.defeatedOpponents.length/(run.defeatedOpponents.length+run.remainingOpponents.length+1));
 },
 // SPARK reste exceptionnel : le sommet atteint, sans Continue.
 rank(run){const m=this.merit(run),i=this.ranks.findLastIndex(([,from])=>m>=from);return this.ranks[i===6&&(run.continuesUsed||run.highestIntensity<10)?5:i][0]}
};
const ArcadeSave={
 key:'fighting-spark-arcade',
 read(){
  let v=null;try{v=JSON.parse(localStorage.getItem(this.key))}catch{}
  const records={};
  for(const f of roster){const r=v?.records?.[f.id];if(r&&['score','top','time','runs','clean'].every(k=>Number.isFinite(r[k])&&r[k]>=0)&&ArcadeScore.ranks.some(([n])=>n===r.rank))records[f.id]=r}
  const run=this.valid(v?.run)?v.run:null;
  // Un parcours commencé avant l'arrivée du boss le reçoit aussi.
  if(run&&!run.plan.includes('boss0'))run.plan.push('boss0');
  // Le numéro du boss suit celui des athlètes : il a changé avec l'arrivée de Venus.
  if(run?.currentEncounter?.type==='boss')run.currentEncounter.id=BOSS;
  return {records,run,boss:v?.boss===true};
 },
 // Un parcours abîmé est oublié plutôt que de bloquer le mode. Un parcours commencé avant un nouvel athlète se termine avec ses adversaires d'origine.
 valid(r){
  const ids=l=>Array.isArray(l)&&l.every(id=>roster[id]),num=(...l)=>l.every(n=>Number.isFinite(n)&&n>=0);
  if(!r||typeof r!=='object'||r.v!==1||!roster[r.playerId]||!ids(r.remainingOpponents)||!ids(r.defeatedOpponents))return false;
  const met=[...r.remainingOpponents,...r.defeatedOpponents];
  return new Set(met).size===met.length&&!met.includes(r.playerId)&&met.length===r.plan?.filter?.(k=>k==='combat'||k==='final').length&&num(r.initialIntensity,r.currentIntensity,r.highestIntensity,r.step,r.seed,r.totalScore,r.totalTime,r.continuesRemaining,r.continuesUsed)
   &&r.highestIntensity<=10&&r.currentIntensity<=10&&Array.isArray(r.plan)&&r.step<=r.plan.length&&Array.isArray(r.fights)&&Array.isArray(r.completedMinigames)&&Array.isArray(r.upgrades)&&r.upgrades.every(k=>Object.hasOwn(arcadeUpgrades,k))
   &&['choix','combat','prime','continue'].includes(r.phase)&&(r.phase==='choix'||!!stageDefs[r.currentEncounter?.stage]&&(!!roster[r.currentEncounter.id]||r.currentEncounter.type==='boss')&&[1,2,3].includes(r.currentEncounter.reward));
 },
 write(data){try{localStorage.setItem(this.key,JSON.stringify(data))}catch{}},
 // Records d'un athlète, après un parcours terminé.
 record(records,run,rank){
  const old=records[run.playerId]||{score:0,rank:'D',top:0,time:0,runs:0,clean:0},at=n=>ArcadeScore.ranks.findIndex(([r])=>r===n);
  records[run.playerId]={score:Math.max(old.score,run.totalScore),rank:at(rank)>at(old.rank)?rank:old.rank,top:Math.max(old.top,run.highestIntensity),time:old.runs?Math.min(old.time,run.totalTime):run.totalTime,runs:old.runs+1,clean:old.clean+(run.continuesUsed?0:1)};
  return run.totalScore>old.score;
 }
};
// LE PARCOURS. phase : choix (adversaire), combat, prime (amélioration), continue, fin.
const ArcadeRun={
 create(playerId,intensity,locked=false,seed=Math.floor(Math.random()*1e9)){
  const others=roster.map(f=>f.id).filter(id=>id!==playerId),I=ArcadeDifficulty.snap(intensity);
  const run={v:1,playerId,initialIntensity:I,currentIntensity:I,highestIntensity:I,locked,remainingOpponents:others,defeatedOpponents:[],currentEncounter:null,upgrades:[],completedMinigames:[],
   continuesRemaining:2,continuesUsed:0,totalScore:0,totalTime:0,seed,plan:ArcadeEncounter.plan(others.length,seed),step:0,fights:[],phase:'choix',won:false};
  return this.arrive(run);
 },
 // Début d'une étape : rencontre imposée, ou choix du joueur.
 arrive(run){
  if(run.step>=run.plan.length){run.won=true;run.phase='fin';run.currentEncounter=null;run.totalScore+=ArcadeScore.bonus(run);return run}
  run.currentEncounter=ArcadeEncounter.fixed(run);run.phase=run.currentEncounter?'combat':'choix';return run;
 },
 choose(run,i){run.currentEncounter=ArcadeOpponentPool.offers(run)[i];run.phase='combat';return run},
 // Fin d'une rencontre. s : {won, lives, lost, damage, seconds, points}.
 finish(run,s){
  const e=run.currentEncounter;run.totalTime+=s.seconds;run.before=run.currentIntensity;
  if(ArcadeMinigames.list.includes(e.type)){
   ArcadeMinigames.finish(run,s.won,s.points);run.totalScore+=ArcadeScore.trial(e,s.won,s.points);
   if(s.won)run.phase='prime';else{run.step++;this.arrive(run)}
   return run;
  }
  if(!s.won){run.phase=run.continuesRemaining?'continue':'fin';return run}
  if(!['miroir','boss'].includes(e.type)){run.remainingOpponents=run.remainingOpponents.filter(id=>id!==e.id);run.defeatedOpponents.push(e.id)}
  run.highestIntensity=Math.max(run.highestIntensity,e.intensity);
  run.fights.push({id:e.id,intensity:e.intensity,lives:s.lives,damage:s.damage,seconds:s.seconds});run.totalScore+=ArcadeScore.fight(e,s);
  ArcadeIntensity.shift(run,ArcadeIntensity.gain(s));
  run.upgrades=run.upgrades.filter(k=>k!=='phenix');
  // Après le tout dernier adversaire, plus rien à améliorer.
  if(run.step===run.plan.length-1){run.step++;this.arrive(run)}else run.phase='prime';
  return run;
 },
 take(run,key){if(key)run.upgrades.push(key);run.step++;return this.arrive(run)},
 // Le combat reprend avec les mêmes améliorations, un peu moins d'intensité et un score entamé.
 retry(run){
  run.continuesRemaining--;run.continuesUsed++;run.totalScore=Math.max(0,run.totalScore-ArcadeScore.penalty);ArcadeIntensity.shift(run,-.5);
  if(!run.locked)run.currentEncounter.intensity=ArcadeDifficulty.snap(run.currentEncounter.intensity-.5);
  run.phase='combat';return run;
 },
 quit(run){run.phase='fin';return run}
};
