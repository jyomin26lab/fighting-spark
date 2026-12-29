'use strict';
// Les géométries restent testables sans WebGL. Ce test contrôle la continuité
// du squelette et les positions physiques, sans juger la qualité artistique.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
global.window=global;
require('../vendor/three.js');
require('../athletes.js');require('../venus/gestes.js');require('../venus/modele.js');require('../nael/modele.js');require('../aya/modele.js');require('../teo/modele.js');require('../malo/modele.js');require('../ewan/modele.js');require('../lin/modele.js');require('../yara/modele.js');require('../mako/modele.js');require('../arun/modele.js');require('../alessia/gestes.js');require('../alessia/modele.js');
const source=['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(name=>fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8')).join('\n');
const {Duel,books,player,roster,feel}=new Function(source+'\nreturn {Duel,books,player,roster,feel}')();
global.feel=feel;
const V=()=>new THREE.Vector3();
const box=new THREE.Box3();
const vec=V(),end=V();
const g=new Duel();
let frames=0,contacts=0,dribbles=0;
const rigMap=new Map();
function rigFor(id,alt=false){
 const k=id+'-'+alt;
 if(!rigMap.has(k)){
  const rig=makeAthlete(id,alt);
  rig.parts={};
  rig.root.traverse(o=>{if(o.isMesh)rig.parts[o.name]=o});
  rigMap.set(k,rig);
 }
 return rigMap.get(k);
}
const turn=new THREE.Quaternion(),up=(o,v)=>v.set(0,1,0).applyQuaternion(o.getWorldQuaternion(turn));
function pose(rig,p,t){
 rig.pose(p,t);
 rig.root.updateMatrixWorld(true);
 for(const mesh of Object.values(rig.parts)){
  assert(mesh.matrixWorld.elements.every(Number.isFinite),p.id+' '+p.anim+' '+mesh.name);
  assert(mesh.scale.y>0);
 }
 // Les quatre chaînes IK doivent rejoindre précisément les articulations.
 for(const s of [-1,1]){
  for(const [a,b] of [['bras','avant-bras'],['avant-bras','main'],['cuisse','jambe'],['jambe','pied']]){
   end.set(0,1,0).applyMatrix4(rig.parts[a+s].matrixWorld);
   vec.setFromMatrixPosition(rig.parts[b+s].matrixWorld);
   assert(end.distanceTo(vec)<1e-6,'Articulation déboîtée '+p.id+' '+p.anim+' '+b);
  }
  // Membres anatomiques : pas d'étirement visible, et un genou ou un coude ne se ferme pas sous 30°.
  // La roue de Yara garde son ancien allongement pour poser les mains au sol.
  // Chaque segment a sa propre longueur depuis les morphologies (rig.lengths).
  for(const [a,b] of [['cuisse','jambe'],['bras','avant-bras']]){
   const u=rig.parts[a+s],w=rig.parts[b+s],k=p.id===4&&p.anim==='specialF'?1.16:1.05;
   assert(u.scale.y<=rig.lengths[a]*k&&w.scale.y<=rig.lengths[b]*k,'Membre étiré '+p.id+' '+p.anim+' '+a);
   assert(up(u,end).dot(up(w,vec))>=-.875,'Articulation repliée sous 30° '+p.id+' '+p.anim+' '+b);
  }
 }
 anatomy(rig,p);
 frames++;
}
// Sens des articulations, mesuré dans le repère du buste (bras) et du bassin (jambes). Seuils calibrés sur l'ancienne
// version, où ces trois défauts valaient 1 : coude à l'envers (Lin), genou retourné (coups hauts de Téo), bras dans le buste.
const W=o=>V().setFromMatrixPosition(o.matrixWorld),tip=o=>V().set(0,1,0).applyMatrix4(o.matrixWorld),swing=new THREE.Quaternion();
function front(u,forward,down,across){ // l'avant du segment après la rotation la plus courte depuis la position pendante
 if(u.dot(down)<-.95)swing.setFromAxisAngle(across,Math.PI);else swing.setFromUnitVectors(down,u);
 return forward.clone().applyQuaternion(swing);
}
function bend(a,b,c){ // direction du pli de b, perpendiculaire au premier segment, ou null s'il est presque droit
 const u=b.clone().sub(a).normalize(),l=c.clone().sub(b).normalize(),perp=l.addScaledVector(u,-l.dot(u));
 return perp.length()>.34?[u,perp.normalize()]:[u,null];
}
function anatomy(rig,p){
 const P=rig.parts,sh=[W(P['bras-1']),W(P['bras1'])],hp=[W(P['cuisse-1']),W(P['cuisse1'])];
 const ms=sh[0].clone().add(sh[1]).multiplyScalar(.5),up=ms.clone().sub(hp[0].clone().add(hp[1]).multiplyScalar(.5)).normalize();
 const across=sh[1].clone().sub(sh[0]);across.addScaledVector(up,-across.dot(up)).normalize();
 const chest=V().crossVectors(up,across).normalize().multiplyScalar(p.face),down=up.clone().negate();
 const vest=P.veste,inv=vest.matrixWorld.clone().invert(),bb=vest.userData.corps||vest.geometry.boundingBox||(vest.geometry.computeBoundingBox(),vest.geometry.boundingBox);
 const ax=(bb.max.x-bb.min.x)*.38,cz=(bb.max.z+bb.min.z)/2,az=(bb.max.z-bb.min.z)*.38;
 const tag=p.id+' '+(p.act?.key||p.anim)+' '+(p.act?p.act.t:'');
 for(const s of [-1,1]){
  const S=W(P['bras'+s]),E=tip(P['bras'+s]),H=tip(P['avant-bras'+s]);
  // Un bras pendant ne plie pas le coude vers l'arrière ; levé, la rotation de l'épaule permet tout.
  const [u,b]=bend(S,E,H);
  if(b&&u.dot(up)<-.5)assert(b.dot(front(u,chest,down,across))>-.9,'Coude à l\'envers '+tag);
  let depth=0;
  for(const [A,B,t0] of [[S,E,.5],[E,H,0]])for(let t=t0;t<=1.001;t+=.1){
   const q=A.clone().lerp(B,t).applyMatrix4(inv);
   const r=(q.x/ax)**2+((q.z-cz)/az)**2;
   if(q.y>bb.min.y+.06&&q.y<bb.max.y-.12&&r<1)depth=Math.max(depth,1-r);
  }
  assert(depth<.7,'Bras dans le buste '+tag+' '+depth.toFixed(2));
  // Le genou plie toujours vers l'arrière de la jambe : l'avant est celui du bassin, qui suit le corps quand il tourne ou se couche.
  const [v,k]=bend(W(P['cuisse'+s]),tip(P['cuisse'+s]),tip(P['jambe'+s]));
  const hipsAt=(x,y)=>V().set(x,y,0).transformDirection(P.cuisse1.parent.matrixWorld);
  if(k)assert(k.dot(front(v,hipsAt(1,0),hipsAt(0,-1),across))<.9,'Genou à l\'envers '+tag);
 }
}
function checkContact(rig,p,m){
 const {x,y,w,h}=m.zone;
 const center=x*p.face;
 const reaches=Object.values(rig.parts).some(o=>{
  if(!o.visible||!/bras|main|pied|ballon|club/.test(o.name))return false;
  const {min,max}=box.setFromObject(o,true);
  return max.x>=center-w/2&&min.x<=center+w/2&&max.y>=y-h/2&&min.y<=y+h/2;
 });
 assert(reaches,p.id+' '+p.anim+' sans appui dans la zone déclarée');
 contacts++;
}
// Le point le plus bas de ce qui se voit : le pinceau d'Alessia porte aussi ses formes cachées, lance et marteau.
function bas(mesh){let y=Infinity;mesh.traverseVisible(o=>{const a=o.geometry?.attributes.position;for(let i=0;i<(a?.count||0);i++)y=Math.min(y,vec.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).y)});return y}
function ground(rig,p,n){
 let floor=Infinity,contact;
 for(const mesh of Object.values(rig.parts)){
  if(!mesh.visible)continue;
  const y=bas(mesh);
  if(y<floor){floor=y;contact=mesh.name}
 }
 assert(Math.abs(floor)<.06,p.id+' '+p.anim+' '+n+' '+contact+' y='+floor);
 if(p.id===4&&p.anim==='specialF'){
  assert(Math.abs(floor)<.03);
  // Repères pris sur la progression du geste : la durée de la roue dépend du ressenti choisi.
  if(p.gesture>.36&&p.gesture<.48)assert(contact.startsWith('main'));
  if(p.gesture>.14&&p.gesture<.17||p.gesture>.65&&p.gesture<.68)assert(contact.startsWith('pied'));
 }
}
for(const f of roster){
 const id=f.id;
 for(const alt of [false,true])for(const face of [-1,1]){
  const rig=rigFor(id,alt);
  for(const [key,m] of Object.entries(books[id])){
   if(key==='ball')continue;
   const p={...player(id,0),face,ground:!key.startsWith('air')&&key!=='specialU'&&!(key==='ult'&&id===0)};
   const charged=key.startsWith('heavy')||key==='special'&&(id===2||id===3);
   const duration=m.prep+m.active+m.recovery;
   for(let n=charged?-60:0;n<duration;n++){
    p.act={key,m,t:Math.max(0,n),charging:n<0,charge:charged?60+Math.min(n,0):0,side:alt?'prone':'supine',back:face<0?1:0};
    g.pose(p);pose(rig,p,n/60);
    if(n>=m.prep&&n<m.prep+m.active&&['strike','grab','capture'].includes(m.kind)){
     assert.equal(p.contact,1);
     checkContact(rig,p,m);
    }
    // Une relevée part du sol, couché. Le genou volant d'Arun quitte le sol dès son départ. Mako vole, plonge ou chevauche son requin.
    if(!alt&&face===1&&p.ground&&n>=0&&!['riseroll','techroll','tech','rise','getup'].includes(key)&&!(id===6&&key==='specialF')&&!(id===7&&['special','specialF','follow','ult'].includes(key)))ground(rig,p,n);
   }
  }
  for(const anim of ['idle','guard','run','jump','fall','double','ledge','hurt','poster','win']){
   const p={...player(id,0),anim,face,ground:anim!=='double',vx:anim==='run'?face*f.speed:0};
   for(let n=0;n<48;n++){
    p.x+=p.vx;p.travelled=n*Math.abs(p.vx);p.phase=n/47;
    // Toute la boucle de garde, puis un coup encaissé sur les derniers pas.
    if(anim==='guard'){p.garde=n*3;p.block=n>36?48-n:0}
    pose(rig,p,n/60);
    if(['idle','guard','win'].includes(anim)&&!alt&&face===1)ground(rig,p,n);
   }
  }
  // Les bras et les jambes doivent suivre le miroir sur l'axe du duel.
  const p={...player(id,0),face};
  pose(rig,p,0);
  // Alessia attend de dos : ses pieds sont croisés d'autant.
  assert(vec.setFromMatrixPosition(rig.parts['pied-1'].matrixWorld).x*face*(id===10?-1:1)>0,'miroir '+id);
  const ball=rig.parts.ballon;
  if([0,2,3].includes(id)){
   assert(ball.visible);p.ball={};pose(rig,p,1/60);
   assert.equal(ball.visible,false);
   p.ball=null;pose(rig,p,2/60);assert(ball.visible);
  }else assert.equal(ball,undefined);
 }
}
// Résoudre les portés avec leur vrai pas de simulation et les mêmes commandes.
for(const f of roster)for(const key of ['grab','special','specialF','specialU','ult']){
 const m=books[f.id][key];
 if(!['grab','capture'].includes(m.kind))continue;
 for(const d of key==='grab'?[-2,-1,1,2]:[-1,1]){
  const duel=new Duel([f.id,0],0,0);
  const [a,b]=duel.ps;
  a.x=-.5;b.x=.5;a.meter=100;
  const rig=rigFor(f.id),victim=rigFor(0,true);
  let held=0,released=false;
  for(let n=0;n<110;n++){
   const u=n===0?{x:key==='specialF'?1:0,y:key==='specialU'?1:0,[key==='ult'||key==='grab'?key:'special']:true}:
    {x:Math.abs(d)===1&&(key!=='specialU'||a.hold)?d:0,y:Math.abs(d)===2?Math.sign(d):0};
   duel.tick([u]);
   pose(rig,a,duel.clock/60);pose(victim,b,duel.clock/60);
   if(b.held){
    held++;assert(a.hold&&a.anim==='throw'&&b.anim==='held');
    assert.equal(b.heldBy,f.id);assert.equal(b.heldKey,key);
   }
   if(a.act?.releaseKey===key)released=true;
  }
  assert(held>=8&&released&&b.hp>0,'Porté '+f.name+' '+key+' '+d);
 }
}
// L'arrêt sur impact gèle aussi le rebond. Aucun doublon sonore pendant le gel.
for(const running of [false,true]){
 const duel=new Duel([0,1],0,0),p=duel.ps[0],rig=rigFor(0);
 p.x=-7;
 for(let n=0;n<67;n++){
  if(n===32)duel.stop=4;
  const clock=duel.clock;
  duel.tick([{x:running?1:0,y:0}]);
  pose(rig,p,duel.clock/60);
  const audible=duel.events.some(e=>e.type==='dribble');
  const y=vec.setFromMatrixPosition(rig.parts.ballon.matrixWorld).y;
  assert.equal(audible,clock!==duel.clock&&Math.abs(y-.21)<1e-5,'Rebond décalé '+duel.clock);
  if(audible)dribbles++;
 }
}
assert.equal(dribbles,4);
// Relire une foulée depuis des instantanés ne doit pas immobiliser les jambes.
{
 const duel=new Duel([2,0],0,0),rig=rigFor(2),samples=[];
 for(let i=0;i<28;i++){
  duel.tick([{x:1,y:0}]);
  const p=duel.ps[0];
  pose(rig,p,duel.clock/60);
  if(i>=8)samples.push({p:{...p},t:duel.clock/60,foot:V().setFromMatrixPosition(rig.parts['pied1'].matrixWorld)});
 }
 assert(samples.some(s=>s.foot.y>.4));
 for(const s of samples.reverse()){
  pose(rig,s.p,s.t);
  assert(vec.setFromMatrixPosition(rig.parts['pied1'].matrixWorld).distanceTo(s.foot)<1e-6);
 }
}
{
 // Une entrée en scène laisse les mains sur le joueur : une copie de la partie ne doit jamais emporter la scène 3D (50 ms par copie).
 const p={...player(0,0),play:{v:Array(23).fill(.5)}};rigFor(0).pose(p,0);
 assert(p.fingers.length===2&&!Object.keys(p).includes('fingers'));
}
console.log(frames+' poses, '+contacts+' contacts, '+dribbles+' rebonds synchronisés. Neuf athlètes, deux tenues et deux directions contrôlés.');
