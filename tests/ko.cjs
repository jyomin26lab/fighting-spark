'use strict';
// node tests/ko.cjs — zoom de KO : la prédiction ne touche jamais au vrai duel, annonce des sorties qui arrivent vraiment,
// et la séquence gèle puis rend la main sans laisser de trace (caméra, décor, horloge).
const fs=require('node:fs');
const assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const {Duel,predictKO,maps}=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(n=>read(n+'.js')).join('\n')+';return {Duel,predictKO,maps}')();

// 1. Matchs CPU sur toutes les arènes : aucune fuite d'état, et chaque « inévitable » est confirmé par la vraie physique.
const snap=g=>JSON.stringify([g.frame,g.clock,g.stop,g.winner,g.ps.map(p=>[p.x,p.y,p.vx,p.vy,p.hp,p.stun,p.hitlag,p.lives,p.flung])]);
let hits=0,sure=0,confirmed=0,finals=0,finalsRight=0,missed=0,kos=0;
for(let s=0;s<maps.length;s++)for(const level of [0,1,2]){
 const g=new Duel([s%10,(s+4)%10],s,1,level),watch=[];
 for(let f=0;f<7000&&g.winner<0;f++){
  g.tick([]);
  for(const e of g.events){
   if(e.type==='ko'||['goal','dunk','ringout','spike'].includes(e.type)){
    // Un coup à plusieurs impacts annonce plusieurs fois la même sortie : elle les confirme toutes.
    const told=watch.filter(w=>w.i===e.i&&!w.done&&!w.checked);told.forEach(w=>w.done=true);if(!told.length&&e.type==='ko')missed++;
    if(e.type==='ko')kos++;
   }
   if(e.type!=='hit'&&e.type!=='finish')continue;
   const before=snap(g),r=predictKO(g,e.i);hits++;
   assert.equal(snap(g),before,'la prédiction a modifié le duel');
   if(r.level==='inevitable'){sure++;watch.push({i:e.i,until:g.frame+Math.max(...r.runs.map(x=>x.frames))+3,final:r.final})}
  }
  for(const w of watch)if(!w.checked&&(w.done||g.frame>w.until||g.winner>=0)){
   w.checked=true;if(w.done)confirmed++;
   if(w.final){finals++;if(w.done&&g.winner===1-w.i)finalsRight++}
  }
 }
}
console.log(`Prédiction : ${hits} coups, ${sure} KO inévitables annoncés, ${confirmed} confirmés ; ${finals} derniers KO annoncés, ${finalsRight} justes ; ${kos} sorties réelles dont ${missed} non annoncées`);
assert(sure>=5,'trop peu de cas pour juger');
assert(confirmed/sure>=.95,'trop de faux positifs');
assert.equal(finalsRight,finals,'un dernier KO annoncé n’a pas fini le match');

// 2. Au centre et à bas pourcentage, aucun scénario ne sort la cible.
{
 const g=new Duel([3,3],0,0),[a,b]=g.ps;a.x=-.5;b.x=.65;
 let r=null;
 for(let f=0;f<90&&!r;f++){g.tick([f?{x:0,y:0}:{x:0,y:0,heavy:true},{x:0,y:0}]);const e=g.events.find(e=>e.type==='hit');if(e)r=predictKO(g,e.i,true)}
 assert(r,'aucun coup porté');assert.equal(r.level,'improbable');assert.equal(r.share,0);assert.equal(r.runs.length,9);
}

// 3. Séquence : gel, libération, retour au jeu. Environnement réduit au strict nécessaire.
const played=[],ducked=[];
const env={cfg:{flash:true,shake:true},screenId:'fight',played,ducked,store:{}};
const ko=new Function('env',`
 let {cfg,screenId}=env;const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 const localStorage={getItem:k=>env.store[k]??null,setItem:(k,v)=>{env.store[k]=v}},location={hash:''},addEventListener=()=>{};
 const sound=(...a)=>env.played.push(a),duck=(...a)=>env.ducked.push(a),performance={now:()=>0};
 const predictKO=()=>env.prediction,encre={hot:id=>id};
 ${read('ko.js')};
 return {ko,koPal,setScreen:s=>{screenId=s}};
`)(env);
const fake=()=>({winner:-1,stop:0,ps:[{x:0,y:0,vx:0,vy:0,id:6},{x:2,y:0,vx:.5,vy:.3,id:1,flung:2}]});
const S=ko.ko.S;
// Préréglage CINÉMA : 700 ms de gel, soit 42 pas, puis 12 pas de libération.
ko.ko.set('preset',3);
let g=fake();
env.prediction={share:1,runs:Array(9).fill({ko:true,final:true,kind:'ko'})};
ko.ko.event(g,{type:'hit',i:1,x:2,y:1.1,impact:1,of:3});
assert.equal(ko.ko.seq,null,'un impact intermédiaire ne déclenche rien');
ko.ko.event(g,{type:'hit',i:1,x:2,y:1.1,impact:3,of:3});
assert.equal(ko.ko.seq.level,'final');assert.equal(ko.ko.phase(),'IMPACT');
assert.deepEqual(played.at(-1).slice(0,2),['finImpact',6]);assert(ducked.length===1&&ducked[0][1]===S.duck);
ko.ko.event(g,{type:'hit',i:0,x:0,y:1.1});
assert.equal(ko.ko.seq.i,1,'une seule séquence à la fois');
assert(ko.ko.frame(),'image d’impact');
let held=0,phases=new Set();
for(let t=0;t<400&&ko.ko.seq;t++){
 if(ko.ko.step(g))held++;phases.add(ko.ko.phase());
 if(ko.ko.seq&&ko.ko.seq.t===70)ko.ko.event(g,{type:'ko',i:1,x:20,y:5});
 if(ko.ko.seq&&ko.ko.seq.t===10){assert.equal(ko.ko.veil(),1);assert(ko.ko.camera(0,2,24).w<24/2);assert.equal(ko.ko.rate(),S.slow)}
}
assert.equal(held,42+12-1,'durée du gel');
for(const p of ['CAMERA_ZOOM','DRAMATIC_FREEZE','ENERGY_BURST','RELEASE','LAUNCH','CONFIRMED_KO','RECOVERY'])assert(phases.has(p),p);
assert(played.some(a=>a[0]==='finRelease')&&played.some(a=>a[0]==='finConfirm'&&a[3]==='ko'));
assert.equal(ko.ko.seq,null);assert.equal(ko.ko.camera(0,2,24),null);assert.equal(ko.ko.veil(),0);assert.equal(ko.ko.rate(),1);
// Flashs réduits : pas d'image d'impact ni de distorsion ; survie : la séquence se termine seule.
env.cfg.flash=false;g=fake();
ko.ko.event(g,{type:'hit',i:1,x:2,y:1.1});
assert.equal(ko.ko.frame(),null);assert.equal(ko.ko.kick().chroma,0);
for(let t=0;t<400&&ko.ko.seq;t++)ko.ko.step(g);
assert.equal(ko.ko.seq,null,'sans sortie, la séquence rend la main');
// Probable sans être certain : coup critique, ralenti d'un pas sur deux, jamais de fond.
env.cfg.flash=true;env.prediction={share:7/9,runs:Array(9).fill(0).map((_,i)=>({ko:i<7,final:false}))};
ko.ko.event(fake(),{type:'hit',i:1,x:2,y:1.1});
assert.equal(ko.ko.seq.level,'critical');assert.equal(ko.ko.veil(),0);
held=0;for(let t=0;t<30;t++)if(ko.ko.step(g))held++;assert.equal(held,13);
for(let t=0;t<400&&ko.ko.seq;t++)ko.ko.step(g);
// Prédiction faible : rien. OFF : rien, même certain. Bouton de debug : la prochaine touche joue la séquence complète.
env.prediction={share:2/9,runs:[{ko:true},{ko:true}]};ko.ko.event(fake(),{type:'hit',i:1,x:2,y:1.1});assert.equal(ko.ko.seq,null);
ko.ko.arm();ko.ko.event(fake(),{type:'hit',i:1,x:2,y:1.1});assert.equal(ko.ko.seq.level,'final');ko.ko.reset();
ko.ko.set('preset',0);env.prediction={share:1,runs:Array(9).fill({ko:true,final:true})};
ko.ko.event(fake(),{type:'hit',i:1,x:2,y:1.1});assert.equal(ko.ko.seq,null);
// Réglages relus du navigateur, bornés ; un réglage touché passe en CUSTOM.
ko.ko.set('zoom',9);assert.equal(ko.ko.presetName(),'preset.custom');
const saved=JSON.parse(env.store['hors-cadre-ko']);assert.equal(saved.zoom,9);
env.store['hors-cadre-ko']=JSON.stringify({zoom:99,freeze:'x',preset:2});
const again=new Function('env',`const cfg={},encre={hot:id=>id},clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),localStorage={getItem:k=>env.store[k],setItem(){}},location={hash:''};${read('ko.js')};return ko`)(env);
assert.equal(again.S.zoom,3.5);assert.equal(again.S.freeze,700);
console.log('Séquence OK • gel 53 pas, 9 états, une séquence à la fois, flashs réduits, survie, coup critique, debug, réglages');
