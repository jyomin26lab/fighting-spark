'use strict';
// node tests/etoffes.cjs — corps et tenues du mode Histoire : aucune pièce trouée, et les manteaux, jupes et ceintures pèsent, traînent, se calment, ne s'étirent pas et laissent passer les jambes.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8').replace("'use strict';",'');
global.window=global;require('../vendor/three.js');global.clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
require('../athletes.js');require('../venus/gestes.js');require('../venus/modele.js');require('../nael/modele.js');
const lire=(...l)=>new Function(l.map(read).join('\n')+'\nObject.assign(globalThis,{coiffures,corps,etoffes,wardrobe,gestes,modeles});')();
lire('story/coiffures.js','story/corps.js','story/etoffes.js','story/toile.js','story/apparence.js','story/peint.js','story/heros.js','story/tenues.js',...fs.readdirSync(__dirname+'/../story/modeles').map(f=>'story/modeles/'+f),'story/gestes.js');
const source=read('story/distribution.js'),gens=new Function("const A={adulte:true};return {"+source.slice(source.indexOf('const gens={')+12,source.indexOf(' // Les coachs gardent')).replace(/\};\s*$/,'')+'}')();
const W=wardrobe,V=THREE.Vector3,pas=1/60;
const pose=(rig,t,geste='attente',marche=null)=>{const v=marche==null?gestes.G[geste](t):gestes.G.course(marche);rig.pose({id:rig.id,i:0,anim:'idle',ground:true,face:1,play:{v,droit:true,roule:marche!=null},ball:{},now:0},t);rig.root.updateMatrixWorld(true);rig.suivre(t)};
const nappes=rig=>rig.parts.veste.children.filter(o=>o.name==='accessoire-etoffe'),monde=(rig,o)=>{o.updateWorldMatrix(true,false);const p=o.geometry.attributes.position,l=[];for(let i=0;i<p.count;i++)l.push(new V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld));return l};

// 1. Chaque vêtement sur chaque carrure, enfant et adulte, et chaque personnage : des nombres partout, une taille humaine.
const entier=(rig,nom)=>rig.root.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.surf)return;const a=o.geometry.attributes.position.array;for(const v of a)assert(Number.isFinite(v)&&Math.abs(v)<4,nom+' : '+o.name+' a un point perdu')});
for(let c=0;c<5;c++)for(const adulte of [false,true]){const f=o=>W.person({...W.fresh(),heros:0,adulte,corps:c,...o});for(const haut of W.TOPS)entier(f({haut}),'haut '+haut);W.LOWS.forEach((bas,i)=>entier(f({bas,chaussures:i%W.SHOES.length}),'bas '+bas))}
for(const [k,g] of Object.entries(gens)){const r=W.person(g.look);pose(r,0);entier(r,k)}

// 2. Le tissu : il se calme debout, traîne à la course, revient, ne s'allonge pas, ne passe pas sous le sol.
// Kaï : son manteau finit en pointes qui s'envolent, elles ne sont alors plus le point le plus bas. On suit donc les points du bas choisis au repos.
const traine=(rig,o)=>{const l=monde(rig,o),y=Math.min(...l.map(p=>p.y)),k=[...l.keys()].filter(i=>l[i].y<y+.25),x=l=>k.reduce((s,i)=>s+l[i].x,0)/k.length-rig.root.position.x,x0=x(l);return l=>x(l)-x0};
const bas=(rig,o)=>{const l=monde(rig,o),y=Math.min(...l.map(p=>p.y)),b=l.filter(p=>p.y<y+.25);return b.reduce((s,p)=>s.add(p),new V()).divideScalar(b.length)};
for(const k of ['kanda','mei','kai','ren','null1','null2','maman','vera']){
 const rig=W.person(gens[k].look),o=nappes(rig)[0];assert(o,k+' : pas d’étoffe');let t=0;const va=(n,f)=>{for(let i=0;i<n;i++){t+=pas;f(i)}};
 va(150,()=>pose(rig,t));const repos=bas(rig,o).x-rig.root.position.x;let agite=0,avant=monde(rig,o);va(60,()=>{pose(rig,t);const l=monde(rig,o);l.forEach((p,i)=>agite=Math.max(agite,p.distanceTo(avant[i])));avant=l});
 assert(agite<.012,k+' : le tissu ne se calme pas ('+agite.toFixed(3)+' par image)');
 const hauteur=l=>Math.max(...l.map(p=>p.y))-Math.min(...l.map(p=>p.y)),H=hauteur(avant);let long=0,sol=9,retard=0;const recul=traine(rig,o);
 // Un tablier, retenu par les cuisses, traîne moins qu'un manteau.
 va(120,i=>{rig.root.position.x+=.11;pose(rig,t,'',i*pas*1.9);const l=monde(rig,o);sol=Math.min(sol,...l.map(p=>p.y));long=Math.max(long,...l.map(p=>p.distanceTo(new V(rig.root.position.x,1.2,0))));if(i>60)retard+=(k==='kai'?recul(l):bas(rig,o).x-rig.root.position.x-repos)/59});
 assert(retard<(k==='maman'?-.02:-.05),k+' : ne traîne pas en courant ('+retard.toFixed(2)+')');assert(sol>-.03,k+' : passe sous le sol ('+sol.toFixed(2)+')');assert(long<1.9,k+' : s’étire ('+long.toFixed(2)+')');
 va(150,()=>pose(rig,t));assert(Math.abs(bas(rig,o).x-rig.root.position.x-repos)<.12&&Math.abs(hauteur(monde(rig,o))-H)<.15,k+' : ne retombe pas en place');
 // Emporté d'un coup à l'autre bout du monde, il suit.
 rig.root.position.x+=60;t+=pas;pose(rig,t);assert(Math.abs(bas(rig,o).x-rig.root.position.x-repos)<.2,k+' : le tissu reste derrière');
}
// 3. Les jambes ne sortent pas du manteau par l'arrière : aucun genou, aucun mollet au-delà du tissu du dos.
{const rig=W.person(gens.kanda.look),o=nappes(rig)[0],ray=new THREE.Raycaster(),rouge=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));let t=0,vu=0,dehors=0;
 for(let i=0;i<180;i++){t+=pas;rig.root.position.x+=.07;pose(rig,t,'',i*pas*1.6);if(i<60||i%6)continue;
  rouge.geometry.setAttribute('position',o.geometry.attributes.position);rouge.geometry.computeBoundingSphere();rouge.matrixWorld.copy(o.matrixWorld);
  for(const s of [-1,1])for(const q of ['cuisse','jambe'])for(const k of [.3,.6]){const p=new V(0,k,0).applyMatrix4(rig.parts[q+s].matrixWorld);ray.set(p,new V(-1,0,0));const h=ray.intersectObject(rouge);if(!h.length)continue;vu++;if(h[0].distance<.05)dehors++}}
 assert(vu>40,'le manteau ne couvre pas les jambes ('+vu+')');assert(dehors/vu<.04,'une jambe traverse le manteau ('+dehors+' sur '+vu+')')}
// Kanda : quand il parle, aucun coude ne passe de l'autre côté de sa poitrine et aucun poignet n'entre dans sa tête.
{const rig=W.person(gens.kanda.look);const p=new V(),tete=new V(),noms=['recule','nuque','enthousiaste','donne','pense','rit','explique','ecoute','main_visage','joie','salut','parle','attente','tablette','telephone','ouvre','tape','genou','montre','hausse','tend','paumes','ajuste','incline'];
 for(const n of noms)for(let i=0;i<40;i++){pose(rig,i*.2,gestes.G[n+'@kanda']?n+'@kanda':n);tete.set(0,.06,0).applyMatrix4(rig.parts.visage.matrixWorld);
  for(const s of [-1,1]){p.setFromMatrixPosition(rig.parts['avant-bras'+s].matrixWorld);assert(p.z*s>.06,n+' : le coude '+s+' croise la poitrine ('+p.z.toFixed(2)+' à '+(i*.2).toFixed(1)+' s)');
   const d=p.setFromMatrixPosition(rig.parts['main'+s].matrixWorld).distanceTo(tete);assert(d>.2,n+' : le poignet '+s+' est dans la tête ('+d.toFixed(2)+')')}}}
// Tous les gestes de l'histoire, des deux côtés : la paume s'arrête aux cheveux, elle n'entre jamais dans la tête.
{const p=new V(),e=new V(),corps={hero:W.fresh(),...Object.fromEntries(['ren','mei','kai','maman','aoki','kanda','ito'].map(k=>[k,gens[k].look]))};
 for(const [k,look] of Object.entries(corps)){const rig=W.person(look);for(const n of Object.keys(gestes.G).filter(n=>!n.includes('@')))for(const m of gestes.SYMETRIQUES.has(n)?[0,1]:[0])for(let i=0;i<8;i++){
  let v=(gestes.G[n+'@'+k]||gestes.G[n])(i*.5);if(m)v=gestes.miroir(v);rig.pose({id:rig.id,i:0,anim:'idle',ground:true,face:1,play:{v,droit:true},ball:{},now:0},i*.5);rig.root.updateMatrixWorld(true);
  let tete;rig.root.traverse(o=>{if(o.userData.crane)tete=o});const {c,r}=tete.userData.crane;
  for(const s of [-1,1]){p.setFromMatrixPosition(rig.parts['main'+s].matrixWorld);e.setFromMatrixPosition(rig.parts['avant-bras'+s].matrixWorld);const d=tete.worldToLocal(p.addScaledVector(e.sub(p).normalize(),-.1)).sub(c).divide(r).length();assert(d>.9,k+', '+n+' : la main '+s+' entre dans la tête ('+d.toFixed(2)+')')}}}}
// 4. Aya, en duel : manches, jambes, basques, ceinture et rubans se calment debout, traînent à la course, ne s'étirent pas et retombent.
require('../venus/gestes.js');require('../venus/modele.js');require('../nael/modele.js');require('../aya/modele.js');global.feel=new Function(read('moves.js')+';return feel')();
{const cree=()=>{const rig=makeAthlete(1,false),p={id:1,i:0,anim:'idle',ground:true,face:1,ball:{},x:0,vx:0,now:0,stateT:0,meter:0,hp:0,stun:0},toiles=[];rig.root.traverse(o=>{if(o.name==='accessoire-toile')toiles.push(o)});assert.equal(toiles.length,9);
  let t=0;return {p,x:rig.root.position,va:(n,f=()=>{})=>{for(let i=0;i<n;i++){t+=pas;p.stateT++;rig.pose(p,t);rig.root.updateMatrixWorld(true);rig.suivre(t);f(i)}},points:()=>toiles.map(o=>monde(rig,o))}};
 const taille=l=>new THREE.Box3().setFromPoints(l).getSize(new V()).length(),centre=(l,r)=>l.reduce((s,q)=>s+q.x,0)/l.length-r.x.x,court=cree(),place=cree();
 court.va(150);const debout=court.points();let avant=debout;court.va(60,()=>{const l=court.points();l.forEach((l,i)=>l.forEach((q,k)=>assert(q.distanceTo(avant[i][k])<.03,'Aya : tissu '+i+' tremble')));avant=l});
 // Même foulée, l'une avance, l'autre court sur place : l'écart est ce que le tissu traîne.
 place.va(210);for(const r of [court,place])Object.assign(r.p,{anim:'run',vx:6});const retard=debout.map(()=>0);
 for(let i=0;i<120;i++){court.x.x+=.1;for(const r of [court,place])r.p.travelled=i*.1;court.va(1);place.va(1);if(i<60)continue;const fixe=place.points();court.points().forEach((l,k)=>{retard[k]+=(centre(l,court)-centre(fixe[k],place))/60;assert(l.every(q=>Number.isFinite(q.x)&&q.y>-.03),'Aya : tissu '+k+' perdu ou sous le sol');assert(taille(l)<taille(debout[k])*1.5,'Aya : tissu '+k+' s’étire')})}
 retard.forEach((r,k)=>assert(r<(k<3?-.015:-.003),'Aya : tissu '+k+' ne traîne pas ('+r.toFixed(3)+')'));
 // Les rubans et la ceinture filent derrière elle, bien plus loin que debout.
 for(const k of [0,1,3,4]){const recul=centre(court.points()[k],court)-centre(debout[k],{x:{x:0}});assert(recul<-.08,'Aya : ruban '+k+' ne file pas derrière ('+recul.toFixed(3)+')')}
 // Demi-tour d'une image à l'autre : manches et jambes de pantalon partent avec leur membre, sans se retrousser.
 for(const r of [court,place])r.p.travelled=4;court.va(60);Object.assign(place.p,{face:-1});place.va(60);court.p.face=-1;court.va(8);
 {const but=place.points();court.points().forEach((l,k)=>{if(k<5)return;const e=l.reduce((m,q,i)=>m+q.clone().sub(court.x).distanceTo(but[k][i].clone().sub(place.x)),0)/l.length;assert(e<.1,'Aya : tissu '+k+' se retrousse au demi-tour ('+e.toFixed(3)+')')})}
 Object.assign(court.p,{anim:'idle',vx:0,face:1});court.va(150);court.points().forEach((l,k)=>assert(Math.abs(centre(l,court)-centre(debout[k],{x:{x:0}}))<.08,'Aya : tissu '+k+' ne retombe pas en place'));}
// 5. En duel, les tissus de Téo (culotte, basques, ceinture, bandeau) et de Malo (basque, ceinture, corde) traînent à la course, retombent et ne s'étirent pas.
require('../story/toile.js');require('../venus/gestes.js');require('../venus/modele.js');require('../nael/modele.js');require('../teo/modele.js');require('../malo/modele.js');require('../lin/modele.js');require('../yara/modele.js');require('../mako/modele.js');require('../arun/modele.js');global.feel=new Function(read('moves.js')+';return feel')();
// Arun lève le genou toutes les deux secondes : on mesure entre deux gestes, 100 images après son arrivée.
// Yara ne s'arrête jamais : sa ginga porte le tissu de .02 par image, il peut donc bouger un peu plus sans trembler.
for(const [id,nom,combien,calme=.03,attente=150] of [[2,'Téo',8],[3,'Malo',4],[5,'Lin',4],[4,'Yara',3,.04],[7,'Mako',3],[6,'Arun',5,.03,100]]){const cree=()=>{const rig=makeAthlete(id,false),p={id,i:0,anim:'idle',ground:true,face:1,ball:{},x:0,vx:0,now:0,stateT:0,meter:0,hp:0,stun:0},toiles=[];rig.root.traverse(o=>{if(o.name==='accessoire-toile')toiles.push(o)});assert.equal(toiles.length,combien);
  let t=0;return {p,x:rig.root.position,va:(n,f=()=>{})=>{for(let i=0;i<n;i++){t+=pas;p.stateT++;rig.pose(p,t);rig.root.updateMatrixWorld(true);rig.suivre(t);f(i)}},points:()=>toiles.map(o=>monde(rig,o))}};
 const taille=l=>new THREE.Box3().setFromPoints(l).getSize(new V()).length(),centre=(l,r)=>l.reduce((s,q)=>s+q.x,0)/l.length-r.x.x,court=cree(),place=cree();
 court.va(attente);const debout=court.points();// Dans un pli serré, la doublure peut passer d'un côté à l'autre : deux épaisseurs, pas plus.
 let avant=debout;court.va(60,()=>{const l=court.points();l.forEach((l,i)=>l.forEach((q,k)=>assert(q.distanceTo(avant[i][k])<calme,nom+' : tissu '+i+' tremble')));avant=l});
 // Même foulée, l'un avance, l'autre court sur place : l'écart est ce que le tissu traîne.
 place.va(210);for(const r of [court,place])Object.assign(r.p,{anim:'run',vx:6});const retard=debout.map(()=>0);
 for(let i=0;i<120;i++){court.x.x+=.1;court.va(1);place.va(1);if(i<60)continue;const fixe=place.points();court.points().forEach((l,k)=>{retard[k]+=(centre(l,court)-centre(fixe[k],place))/60;assert(l.every(q=>Number.isFinite(q.x)&&q.y>-.03),nom+' : tissu '+k+' perdu ou sous le sol');assert(taille(l)<taille(debout[k])*1.5,nom+' : tissu '+k+' s’étire')})}
 retard.forEach((r,k)=>assert(r<-.01,nom+' : tissu '+k+' ne traîne pas ('+r.toFixed(3)+')'));
 // 108 images : le total tombe juste sur trois gingas de Yara, et entre deux gestes d'Arun ; la comparaison se fait donc sur la même pose.
 Object.assign(court.p,{anim:'idle',vx:0});court.va(108);court.points().forEach((l,k)=>assert(Math.abs(centre(l,court)-centre(debout[k],{x:{x:0}}))<.08,nom+' : tissu '+k+' ne retombe pas en place'));}
console.log(W.TOPS.length+' hauts, '+W.LOWS.length+' bas, 5 carrures, '+Object.keys(gens).length+' personnages ; tissus au repos, en course et emportés : ok');
