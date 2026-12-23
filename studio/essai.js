'use strict';
// SPARK STUDIO, mode TEST : l'animation ouverte est jouée dans un vrai duel, avec le moteur, les collisions et les effets du jeu.
(S=>{
 const M=sparkMods,{round,max,min,abs}=Math,{el,btn,section,slider,check,choice}=S;
 const o={foe:1,who:'fixe',stage:0,hp:0,gap:1.5,speed:1,boxes:true,repeat:true,full:false,every:70};let own=null,wait=0,acc=0,frozen=false,once=false,at=0;
 const p1=()=>game.ps[0],p2=()=>game.ps[1];
 S.enterTest=()=>{
  if(S.loose)S.key();S.play.on=false;at=S.frame;own={ids:[...ids],arena,mode,infos:cfg.infos,devices:[...devices]};S.compare=null;
  M.use([...[...S.applied.values()].filter(a=>a.char!==S.doc.char||a.slot!==S.doc.slot),...(S.doc.slot?[M.cleanAnim(S.copy(S.doc))]:[])]);audioOn();restart();S.stageBox(true);
  if(!S.doc.slot)S.say('Cette animation n’a pas de commande : choisis-en une dans ATTACK pour la voir en combat.',true);
  else if(!M.isAttack(S.doc.char,S.doc.slot)&&S.doc.slot!=='idle')S.say('« '+S.doc.name+' » se voit quand l’athlète le fait : joue au clavier ou à la manette.');
 };
 function restart(){
  ids=[S.doc.char,o.foe];arena=o.stage;mode=o.who==='joueur'?0:2;score=[0,0];assign(mode,-1);setupMatch();intro=0;slow=0;frozen=false;acc=0;wait=20;
  if(mode===2)game.dummy={fixe:0,garde:1,saut:2,ordi:3}[o.who];cfg.infos=o.boxes?cfg.infos|24:cfg.infos&~24;place();clearWorld();fx=[];screenId='fight';
 }
 function place(){const a=p1(),b=p2();Object.assign(a,{x:-o.gap/2,y:0,vx:0,vy:0,face:1,ground:true,act:null,stun:0});Object.assign(b,{x:o.gap/2,y:0,vx:0,vy:0,face:-1,ground:true,act:null,stun:0,hp:o.hp});game.percent=o.hp;if(o.full)a.meter=b.meter=100;wait=16;resetCamera()}
 S.leaveTest=()=>{
  if(!own)return;ko.reset();film.stop();({arena,mode}=own);ids=own.ids;devices=own.devices;cfg.infos=own.infos;own=null;screenId='studio';fx=[];trauma=0;S.publish();S.stageBox(false);S.seek(at);S.dirty();
 };
 // Relance l'attaque ouverte dès que l'athlète est libre.
 function again(){
  const a=p1(),slot=S.doc.slot;if(!o.repeat||!slot||!M.isAttack(S.doc.char,slot)||a.act||a.stun||a.hold||game.stop||intro)return;if(--wait>0)return;
  if(p2().stun||p2().down||!p2().ground&&o.who==='fixe')return;wait=max(6,o.every-S.doc.dur);
  if(o.who==='fixe'||o.who==='garde')Object.assign(p2(),{hp:o.hp});if(abs(p2().x-a.x-o.gap)>.02&&o.who!=='ordi')place(),wait=max(6,o.every-S.doc.dur);
  if(M.airborne(S.doc.char,slot)&&slot!=='specialU'){
   // Coups aériens : l'athlète part en l'air, et l'adversaire est placé du côté que le coup vise.
   a.y=slot==='airD'?1.5:.7;a.vy=.12;a.ground=false;if(o.who!=='ordi'){if(slot==='airB')a.face=-1;if(slot==='airU')Object.assign(p2(),{x:a.x+.25,y:a.y+1.7,vy:.12,ground:false})}}if(slot==='ult')a.meter=100;a.usage=[];/* chaque essai compte comme un coup neuf */if(wakeKeys.includes(slot))wakeUp(game,a,slot,1);else game.start(a,slot);
 }
 S.testTick=()=>{if(missing)missing=false;if(frozen&&!once)return;acc+=once?1:o.speed;once=false;while(acc>=1){acc--;if(screenId==='fight')again();S.game.tick();if(screenId==='end'||screenId==='results'||screenId==='pause'){if(screenId==='results')restart();else if(screenId==='pause')screenId='fight'}}};
 const set=(k,v)=>{o[k]=v;restart()};
 S.pages.test=()=>[section('Adversaire',choice('Qui',roster.map(f=>[f.id,f.name]),()=>o.foe,v=>set('foe',+v),{quiet:true}),choice('Que fait-il ?',[['fixe','Mannequin immobile'],['garde','Il se protège'],['saut','Il saute'],['ordi','Il se bat (ordinateur)'],['joueur','Deuxième joueur']],()=>o.who,v=>set('who',v),{quiet:true}),live('Dégâts au départ','hp',0,200,1,'%'),live('Distance','gap',.6,8,.05,'m'),btn('reset','Replacer les deux',place,{cls:'wide'})),
  section('Terrain',choice('Arène',maps.map((m,i)=>[i,m.name]),()=>o.stage,v=>set('stage',+v),{quiet:true})),
  section('Ton attaque',check('La répéter toute seule',()=>o.repeat,v=>o.repeat=v,{quiet:true}),live('Une fois toutes les','every',20,240,1,'im.'),btn('bolt','Remplir les jauges',()=>{for(const p of game.ps)p.meter=100},{cls:'wide'})),
  section('Regarder',S.segments([[.1,'0,1×'],[.25,'0,25×'],[.5,'0,5×'],[1,'1×']],()=>o.speed,v=>{o.speed=v;frozen=false},'Vitesse'),el('div.grid2',{},btn(frozen?'play':'pause',frozen?'Reprendre':'Figer',()=>{frozen=!frozen;S.dirty('right')}),btn('next','Image suivante',()=>{frozen=once=true;S.dirty('right')})),check('Voir les zones',()=>o.boxes,v=>{o.boxes=v;cfg.infos=v?cfg.infos|24:cfg.infos&~24},{quiet:true})),
  el('div.row',{},btn('back','Retour à l’éditeur',()=>S.setMode(S.before),{cls:'primary wide',tip:'Échap'})),el('p.hint',{},'Tu peux aussi jouer : flèches ou manette, avec tes touches habituelles.')];
 const live=(n,k,lo,hi,s,unit)=>{const r=slider(n,()=>o[k],v=>{o[k]=v;if(k==='hp'){p2().hp=v;game.percent=v}if(k==='gap')place()},lo,hi,s,{unit});return r};
 S.testState=()=>({...o,frozen,p:game?.ps});
})(Studio);
