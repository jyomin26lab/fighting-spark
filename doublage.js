'use strict';
// VOIX DES COMBATTANTS : quoi dire, quand, et surtout quand se taire. Les prises viennent de voix/ (sons/generer.py), les fiches de voix/distribution.js.
// mot_<nom>_<événement><n> : une réplique ; cri_<nom>_<famille><n> : un effort ou une douleur ; rec_<nom>_<clé> : une réplique du mode Histoire.
// Ce module écoute le duel sans jamais le modifier : son hasard est à lui, une partie enregistrée se rejoue donc à l'identique.
const doublage=(()=>{
 const takes=new Map(),raw=new Map(),last=new Map(),seats=[{end:0,rank:0},{end:0,rank:0}];
 let quiet=0,sub=null,turn=0,filmed=false,close=0;
 const clock=()=>performance.now()/1000,chance=k=>Math.random()<k;
 // Où prendre une prise : langue d'origine si le joueur l'a choisie, sinon ou à défaut le doublage, puis les cris sans langue. Un combattant qui a son interprète français (Malo) garde ses propres cris en français.
 function source(name){const sien=name.startsWith('cri_')&&voiceLanguage()==='fr'&&voiceCast[name.split('_')[1]]?.frenchVoice;for(const l of [castLanguage(),sien?'vo':voiceLanguage(),'en','fr','cris'])if(voiceTakes[l]?.[name])return [l+'/'+name,voiceTakes[l][name]];return null}
 function load(name){
  const from=source(name);if(!from)return null;
  let take=takes.get(from[0]);
  if(!take){take={buffer:null};take.done=window.OfflineAudioContext?decode(raw,...from).then(()=>{take.buffer=raw.get(from[0])||null;raw.delete(from[0])}):Promise.resolve();takes.set(from[0],take)}
  return take;
 }
 const variants=base=>{let n=0;while(source(base+(n+1)))n++;return n};
 // Prépare les voix des combattants du match et oublie les autres ; sans liste, seulement les phrases de l'écran de sélection.
 let wanted=null;
 function prepare(ids=wanted){
  wanted=ids;const keep=new Set(),jobs=[];
  for(const id of ids||voiceNames.keys()){
   const who=voiceNames[id],all=ids?[...new Set(Object.values(voiceTakes).flatMap(t=>Object.keys(t)))].filter(k=>k.startsWith('mot_'+who+'_')||k.startsWith('cri_'+who+'_')):[1,2].map(n=>'mot_'+who+'_choix'+n);
   for(const name of who?all:[]){const from=source(name);if(from){keep.add(from[0]);jobs.push(load(name).done)}}
  }
  for(const k of takes.keys())if(!keep.has(k))takes.delete(k);
  return Promise.all(jobs);
 }
 // Joue une prise ; rang : une voix n'en coupe une autre du même combattant que si elle compte davantage. Rend sa durée, 0 si rien n'est joué.
 function play(i,base,{rank=1,volume=.8,delay=0,pan=0,line=false,wait=false,caption=''}={}){
  const now=clock(),seat=seats[i];
  if(now<seat.end&&rank<=seat.rank)return 0;
  // Pendant une réplique, les petits cris de l'autre s'effacent.
  if(!line&&rank<4&&now<quiet)return 0;
  const n=variants(base);if(!n)return 0;
  let k=1+Math.floor(Math.random()*n);if(n>1&&last.get(base)===k)k=1+k%n;last.set(base,k);
  const take=load(base+k),go=()=>{
   if(!take.buffer)return 0;
   const at=wait?Math.max(0,delay-(clock()-now)):delay,long=take.buffer.duration;
   if(!vocal(take.buffer,{seat:i,volume,delay:at,pan,line}))return 0;
   const start=clock()+at;seat.end=start+long;seat.rank=rank;
   if(line){quiet=start+long+.15;if(caption&&cfg.subs&&phrase(caption+k))sub={key:caption+k,from:start,to:start+Math.max(long,1.4)+.35}}
   return at+long;
  };
  if(take.buffer||!wait)return go();
  take.done.then(go);return 0;
 }
 // Un combattant se tait quand le mode Histoire lui a prêté le corps d'un autre : le héros n'a pas la voix de Naël parce qu'il joue comme lui.
 const nameAt=(g,i)=>typeof casting!=='undefined'&&casting?.[i]?null:voiceNames[g.ids[i]];
 const side=(g,i)=>clamp((g.ps[i]?.x||0)/14,-.5,.5);
 const cry=(g,i,kind,rank,volume)=>{const who=nameAt(g,i);return who?play(i,'cri_'+who+'_'+kind,{rank,volume,pan:side(g,i)}):0};
 const talk=(g,i,kind,o)=>{const who=nameAt(g,i);return who?play(i,'mot_'+who+'_'+kind,{rank:4,volume:1,line:true,...o}):0};
 function event(g,e){
  const i=e.i,now=clock();if(i!==0&&i!==1||!cfg.speech)return;
  switch(e.type){
   case 'ult':talk(g,i,'ultime',{rank:5});return;
   // Une technique sur trois se dit, jamais deux de suite dans les sept secondes ; les autres s'entendent à l'effort.
   case 'cast':if(screenId!=='replay'&&now>quiet+7&&chance(.33)&&talk(g,i,'coup',{rank:3}))return;if(chance(.6))cry(g,i,'fort',2,.62);return;
   // Le Prisme royal renvoie un tir : elle le dit une fois sur deux, si personne ne parle.
   case 'reflect':if(e.source===9&&now>quiet+3&&chance(.5))talk(g,i,'miroir',{rank:3});return;
   case 'swish':{const k=e.key||'';if(k==='ult'||k.startsWith('special')||k==='follow')return;
    if(k.startsWith('heavy')){if(!g.ps[i].act?.held&&chance(.75))cry(g,i,'fort',2,.68)}else if(chance(.4))cry(g,i,'leger',1,.5);return}
   case 'charge':cry(g,i,'charge',1,.42);return;
   case 'release':if(e.power>.35)cry(g,i,'fort',3,.7+.2*e.power);return;
   case 'break':cry(g,i,'lourd',3,.75);return;
   case 'finish':cry(g,i,'ejecte',4,.9);if(e.key==='ult')talk(g,1-i,'fini',{rank:6});return;
   case 'hit':{
    if(e.impact&&e.of&&e.impact<e.of&&!chance(.25))return;
    const f=e.famille,k=e.intensite||0;
    if(f==='critique')cry(g,i,'ejecte',4,.85);else if(f==='leger'||k<.45){if(chance(.5))cry(g,i,'mal',2,.5+.3*k)}else cry(g,i,'lourd',3,.65+.2*k);return}
   case 'ko':
    cry(g,i,'ko',6,.95);
    // Celui qui vient d'éjecter peut lancer une pique, si le combat continue.
    if(screenId!=='replay'&&g.winner<0&&g.ps.length===2&&now>quiet+4&&chance(.55))talk(g,1-i,'nargue',{delay:1.2});return;
   // CHIMÈRE-09 change de forme : ceux qu'elle a absorbés murmurent.
   case 'assimilate':case 'breach':if(g.ids[i]===BOSS)play(i,'cri_chimere_murmure',{rank:3,volume:.55});
  }
 }
 // Au GO : une phrase pour le rival ou pour la Chimère, sinon une seule, quand aucune entrée filmée n'a parlé. Le mode Histoire a déjà ses dialogues.
 function open(g){
  if(story.on||g.mode===2)return;
  const [a,b]=[0,1].map(i=>nameAt(g,i)),first=!(score[0]+score[1]);turn=1-turn;
  for(const i of [turn,1-turn]){
   const me=[a,b][i],you=[a,b][1-i];if(!me||!you||!first)continue;
   const kind=you==='chimere'&&me!==you?'chimere':voiceCast[me].rival===you?'rival':'';
   if(kind&&talk(g,i,kind,{delay:.9,caption:'voice.'+me+'_'+kind}))return;
  }
  if(!filmed&&(first||chance(.5)))talk(g,turn,'debut',{delay:.9,caption:'voice.'+nameAt(g,turn)+'_debut'});
 }
 // Fin de match, après l'annonceur : le gagnant, puis une fois sur deux le perdant.
 function finish(g,delay){
  const w=g.winner,l=1-w,me=nameAt(g,w),you=nameAt(g,l),token=++close;if(w<0)return;
  const long=me?talk(g,w,'victoire',{rank:7,delay,caption:'voice.'+me+'_victoire'}):0;
  if(you&&(!me||chance(.5)))setTimeout(()=>{if(token===close&&screenId==='results')talk(g,l,'defaite',{rank:7,caption:'voice.'+you+'_defaite'})},1000*(Math.max(long,delay)+.45));
 }
 // Écrans sans duel : le choix d'un combattant, la fin d'un parcours Arcade.
 const alone=(i,id,kind,o={})=>voiceNames[id]?play(i,'mot_'+voiceNames[id]+'_'+kind,{rank:8,volume:1,line:true,wait:true,...o}):0;
 // Une réplique du mode Histoire : rend la prise, ou null s'il n'y en a pas (le murmure du texte prend alors le relais).
 const line=(id,key)=>load('rec_'+id+'_'+key);
 function tell(take){hush();return take.buffer&&vocal(take.buffer,{seat:0,volume:1,line:true})?take.buffer.duration:0}
 function hush(){close++;sub=null;quiet=0;for(const i of [0,1]){fadeVocal(i);seats[i].end=0}}
 const caption=()=>{const now=clock();if(!sub||now>sub.to)return null;return now<sub.from?null:[sub.key,Math.min(1,(now-sub.from)/.1,(sub.to-now)/.1)]};
 return {event,open,finish,alone,prepare,line,tell,hush,caption,source,variants,set filmed(v){filmed=v},left:()=>Math.max(0,quiet-clock())};
})();
