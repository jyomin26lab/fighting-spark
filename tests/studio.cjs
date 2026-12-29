'use strict';
// SPARK STUDIO, partie jeu : relevé et rejeu des poses, IK et FK, transfert, miroir, imports, attaques modifiées et retour à l'origine.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;require('../vendor/three.js');require('../locomotion.js');require('../attaques.js');require('../sauts.js');require('../gardes.js');
const read=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8');
(0,eval)(read('studio/squelette'));
const L=new Function(['langue','locales/fr','locales/en','moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs'),'studio/moteur'].map(read).join('\n')+';global.feel=feel;global.tr=tr;global.cfg={lang:"fr"};return {Duel,books,moveFrames,roster,feel,setFeel,fitBody,hitVolumes,hurtVolumes,silhouettes}')();
(0,eval)(read('athletes'));require('../alessia/gestes.js');
const C=sparkClips,M=sparkMods,only=process.argv[2];
const dist=(a,b)=>Math.hypot(...a.slice(0,3).map((v,i)=>v-b[i])),far=(p,q)=>Math.max(...['hips','armL','armR','legL','legR'].map(k=>dist(p[k],q[k])));
const rigs=L.roster.map(f=>makeAthlete(f.id));

// 1. Une pose relevée puis reposée ne bouge pas, membres et accessoires compris.
for(const rig of rigs)for(const slot of ['idle','run','heavy','heavyU','specialF','airD','win']){
 const dur=M.durationOf(rig.id,slot);
 for(const f of [0,dur*.3|0,dur*.6|0]){
  const p=M.stateAt(rig.id,slot,f,dur);rig.pose(p,500+f);rig.root.updateMatrixWorld(true);
  const before=Object.values(rig.parts).map(o=>o.matrixWorld.elements.slice()),pose=C.read(rig);C.apply(rig,pose);rig.root.updateMatrixWorld(true);
  Object.values(rig.parts).forEach((o,i)=>{if(!o.visible)return;const e=Math.max(...o.matrixWorld.elements.map((v,j)=>Math.abs(v-before[i][j])));assert(e<.012,[rig.id,slot,f,o.name,e.toFixed(4)].join(' '))});
 }
}
// 2. Relevé réduit : l'animation modifiable reste fidèle au geste du jeu, avec bien moins de poses que d'images.
for(const [id,slot] of [[0,'heavy'],[4,'specialF'],[6,'air'],[8,'heavyU'],[2,'run'],[3,'idle'],[1,'double'],[2,'double'],[7,'double']]){
 const a=M.bake(id,slot,{rig:rigs[id]}),keys=a.tracks.hips.length;let worst=0;
 for(let f=0;f<=a.dur;f++){const p=M.stateAt(id,slot,f,a.dur,{original:true});if(!f)rigs[id].pose(p,990);rigs[id].pose(p,1000+f/60);worst=Math.max(worst,far(C.read(rigs[id]),C.sample(a,f)))}
 assert(worst<.12&&keys<=a.dur*.8+2,[id,slot,'écart',worst.toFixed(3),'poses',keys,'/',a.dur].join(' '));
}
// 3. IK et FK donnent la même pose sur une clé (aucun saut), les longueurs des membres sont tenues entre deux clés.
{const a=M.bake(0,'heavy',{rig:rigs[0]}),ks=a.tracks.armR.map(k=>k.f);
 for(const fk of [{},{armL:true,armR:true,legL:true,legR:true}]){a.fk=fk;
  for(const f of ks)assert(far(C.sample(a,f),C.sample({...a,fk:{}},f))<.02,'saut IK/FK à '+f);
  for(let f=0;f<=a.dur;f+=.5){const p=C.points(C.sample(a,f),a.dims);for(const l in C.limbs){const [l1,l2]=C.lengths(a.dims,l),u=p[l+'.s'].distanceTo(p[l+'.k'])/l1,v=p[l+'.k'].distanceTo(p[l+'.e'])/l2;assert(u<1.16&&v<1.16&&u>.9&&v>.9,[l,f,u,v].join(' '))}}}}
// 4. Transfert : pieds posés toujours posés, angles gardés, aller-retour neutre.
for(const to of rigs){const a=M.bake(3,'idle',{rig:rigs[3]}),p=C.sample(a,0),q=C.adapt(p,a.dims,to.dims),back=C.adapt(q,to.dims,a.dims);
 for(const l of ['legL','legR'])assert(Math.abs(q[l][1]-(C.ANKLE+(p[l][1]-C.ANKLE)*(to.dims.K1[0]+to.dims.K2[0])/(a.dims.K1[0]+a.dims.K2[0])))<1e-3);assert(far(p,back)<.01)}
// 5. Deux miroirs rendent la pose de départ.
{rigs[1].pose(M.stateAt(1,'side',8,30),700);const p=C.read(rigs[1]),q=C.mirror(C.mirror(p));assert(far(p,q)<1e-6);const d=C.quat(p.torso).angleTo(C.quat(q.torso));assert(d<.02)}
// 6. Tour complet : 360° restent un tour, jamais un raccourci.
{const base=C.read(rigs[0]),a={dur:20,loop:false,base,fk:{},dims:rigs[0].dims,tracks:{spin:[{f:0,v:[0,0,0],c:'lin'},{f:20,v:[0,0,-720],c:'lin'}]}};assert.equal(C.sample(a,10).spin[2],-360);
 for(const c in C.eases){assert.equal(C.ease(c,0),0);if(c!=='step')assert.equal(C.ease(c,1),1)}}
// 7. Import : aller-retour exact, valeurs absurdes bornées, fichiers faux refusés.
{const a=M.bake(0,'jab',{rig:rigs[0]});a.fx=[{type:'eclat',f:3,joint:'armR.e'},{type:'inconnu',f:1}];a.sounds=[{name:'lourd',f:2}];a.boxes=[{kind:'hit',shape:'sphere',a:'armR.e',r:1e9,from:-4,to:999}];
 const b=M.cleanAnim(JSON.parse(JSON.stringify(a)));assert.deepEqual(b.tracks.hips,a.tracks.hips);assert.equal(b.fx.length,1);assert(b.boxes[0].r<=4&&b.boxes[0].from===0&&b.boxes[0].to===b.dur);
 assert.deepEqual(M.cleanAnim(JSON.parse(JSON.stringify(b))),b);
 for(const bad of [null,42,{},{...a,char:99},{...a,base:{}},{...a,dims:{L1:'x'}}])assert.throws(()=>M.cleanAnim(bad))}
// 8. Attaque modifiée : zone accrochée à la main, dégâts et images exacts en combat, puis retour à l'origine à l'identique.
{const before=JSON.stringify([L.books,L.moveFrames]),a=M.bake(0,'side',{rig:rigs[0]});assert.equal(JSON.stringify([L.books,L.moveFrames]),before);
 Object.assign(a.attack,{prep:9,active:5,recovery:14,damage:23,stun:1.5,gel:4,hits:{n:1,gap:4}});
 a.boxes=[{kind:'hit',shape:'segment',a:'armR.k',b:'armR.e',r:.6,from:9,to:13}];a.sounds=[{name:'lourd',f:4},{name:'leger',f:9,when:'hit'}];
 const c=M.cleanAnim(a);assert.equal(c.dur,28);M.use([c]);const m=L.books[0].side;assert(m.exact&&m.prep===9&&m.active===5&&m.damage===23&&m.zone.w>0);
 L.setFeel('ultimate');assert.equal(L.books[0].side.prep,9);L.fitBody(0);
 const fight=(gap,change)=>{const g=new L.Duel([0,1],0,2);const [p,q]=g.ps;Object.assign(p,{x:0,face:1});Object.assign(q,{x:gap,face:-1});change?.(g);g.start(p,'side');let at=-1;const cues=[];for(let i=0;i<40;i++){g.tick([]);cues.push(...g.events.filter(e=>e.type==='cue').map(e=>e.cue.name));if(q.hp&&at<0)at=i}return {hp:q.hp,at,cues}};
 const hit=fight(1.3);assert.equal(hit.hp,23);assert(hit.at>=9&&hit.at<=13,'touche à '+hit.at);assert.deepEqual(hit.cues,['lourd','leger']);assert.equal(fight(4.3).hp,0);assert.deepEqual(fight(4.3).cues,['lourd']);
 // Zone faible : sa force à elle. Corps intouchable : rien.
 M.use([M.cleanAnim({...c,boxes:[{...c.boxes[0],damage:5}]})]);L.fitBody(0);assert.equal(fight(1.3).hp,5);
 // Déplacement dessiné : la distance parcourue est celle de la piste.
 const go=M.cleanAnim({...c,boxes:[],tracks:{...c.tracks,move:[{f:0,v:[0,0],c:'lin'},{f:20,v:[2,0],c:'lin'}]}});M.use([go]);L.fitBody(0);
 {const g=new L.Duel([0,1],0,2);const p=g.ps[0];p.x=-3;g.ps[1].x=6;g.start(p,'side');for(let i=0;i<28;i++)g.tick([]);assert(Math.abs(p.x+1)<.25,'avancée '+(p.x+3))}
 M.use([]);L.fitBody(0);assert.equal(JSON.stringify([L.books,L.moveFrames]),before,'valeurs d’origine non rendues');}
// 9. En jeu, l'animation du studio remplace la posture, puis la main revient au jeu sans à-coup.
{const a=M.bake(0,'idle',{rig:rigs[0]});for(const k of a.tracks.armR)k.v=k.v.map((v,i)=>i===1?v+.4:v);M.use([M.cleanAnim(a)]);
 const rig=makeAthlete(0),p={...M.stateAt(0,'idle',0,80)};for(let i=0;i<20;i++)rig.pose(p,i/60);
 const y=C.read(rig).armR[1];p.original=true;rig.pose(p,30/60);assert(Math.abs(y-C.read(rig).armR[1])>.15);delete p.original;
 let last=null,jump=0;const q={...M.stateAt(0,'side',0,30),player:1};for(let i=20;i<60;i++){const s=i<40?p:Object.assign(p,{anim:'run',vx:.2,travelled:(i-40)*.12,x:(i-40)*.12});rig.pose(s,i/60);const now=C.read(rig);if(last)jump=Math.max(jump,far(last,now));last=now}
 assert(jump<.6,'à-coup '+jump);M.use([])}
// 10. Un coup ouvert puis appliqué sans modification garde sa portée, son instant et ses dégâts.
{const reach=(id,slot)=>{let r=0,first=99,hp=0;for(let gap=.4;gap<=3.4;gap+=.1){const g=new L.Duel([id,1],0,2),[p,q]=g.ps,s=slot==='airB'?-1:1;Object.assign(p,{x:0,face:1});Object.assign(q,{x:gap*s,face:-s});if(/^air/.test(slot))Object.assign(p,{y:.7,vy:.12,ground:false});
  g.start(p,slot);for(let i=0;i<60;i++){g.tick([]);if(q.hp){r=gap;first=Math.min(first,i);hp=Math.max(hp,q.hp);break}}}return [r,first,hp]};
 for(const rig of rigs)for(const slot of ['side','airB','heavy']){M.use([]);L.fitBody(rig.id);const a=reach(rig.id,slot);M.use([M.cleanAnim(M.bake(rig.id,slot,{rig}))]);L.fitBody(rig.id);const b=reach(rig.id,slot);
  assert(a[0]>0&&Math.abs(a[0]-b[0])<.21&&Math.abs(a[1]-b[1])<=1&&a[2]===b[2],[rig.id,slot,a,b].join(' '))}
 M.use([]);for(const rig of rigs)L.fitBody(rig.id)}
console.log('studio ok');
