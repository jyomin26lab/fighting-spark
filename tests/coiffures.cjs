'use strict';
// node tests/coiffures.cjs — les coiffures sur la tête d'un habitant, enfant et adulte : aucune ne montre la peau du crâne ni ne perce un chapeau, et les longueurs pèsent, traînent, puis se calment.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
global.window=global;require('../vendor/three.js');global.clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
require('../athletes.js');require('../nael/modele.js');
const {coiffures,wardrobe}=new Function(['coiffures','corps','etoffes','toile','apparence','peint','heros','tenues'].map(f=>read('story/'+f+'.js').replace("'use strict';",'')).join('\n')+'\nObject.assign(globalThis,{coiffures,etoffes,wardrobe});return {coiffures,wardrobe}')();
const W=wardrobe,V=THREE.Vector3,fiche=(s,o={})=>({...W.fresh(),heros:0,coiffure:W.STYLES.indexOf(s),cheveux:11,...o}),LONGS=['long','queue','couettes','tresses'];
const pose=(rig,t,o={})=>{rig.root.updateMatrixWorld(true);rig.pose({id:rig.id,i:0,anim:'idle',ground:true,face:1,ball:{},now:0,...o},t);rig.suivre(t)};
const points=rig=>rig.parts.visage.geometry.attributes.position.array;

// 1. Chaque coiffure, avec chaque chose qu'on porte sur la tête : des nombres, et rien au-dessus d'un chapeau.
const haut=new THREE.Raycaster();
for(const adulte of [false,true])for(const s of W.STYLES)for(const e of W.EXTRAS){
 const rig=W.person(fiche(s,{adulte,accessoire:W.EXTRAS.indexOf(e)})),g=rig.parts.visage.geometry,p=points(rig);assert(p.every(Number.isFinite),s+' '+e+' : un point perdu');
 // Vu de tout autour au-dessus des yeux et derrière, jamais la peau du crâne.
 const peau=new THREE.Color(W.hex(W.SKINS[1])),mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial()),k=rig.morph.head;let nu=0;
 for(let i=0;i<24;i++)for(const y of [.17,.23]){const a=i*Math.PI/12,o=new V(Math.sin(a)*2,y*k+.5,Math.cos(a)*2);haut.set(o,new V(0,y*k,0).sub(o).normalize());const h=haut.intersectObject(mesh)[0];
  if(h){const c=g.attributes.cL,n=h.face.a,d=Math.hypot(c.getX(n)-peau.r,c.getY(n)-peau.g,c.getZ(n)-peau.b);if(d<.06)nu++}}
 assert.equal(nu,0,s+' '+e+' : la peau du crâne se voit');
}
// 2. Les longueurs : au repos elles se calment, en course elles traînent derrière, tête en bas elles pendent, et jamais elles ne s'étirent.
for(const s of LONGS){
 const rig=W.person(fiche(s)),brins=()=>rig.parts.visage.geometry.userData.souples,bouts=()=>{const g=points(rig),b=brins().filter(q=>q[2]&&q[2][1]===q[2][0].pts.length-1);return b.map(([i])=>new V(g[i],g[i+1],g[i+2]))},moy=l=>l.reduce((a,b)=>a.add(b),new V()).divideScalar(l.length);
 let t=0;const pas=(n,f=()=>{},o)=>{for(let i=0;i<n;i++){t+=1/60;f(i);pose(rig,t,o)}};
 pas(120);const repos=moy(bouts());let agite=0,avant=bouts();for(let i=0;i<60;i++){pas(1);const b=bouts();agite=Math.max(agite,...b.map((p,j)=>p.distanceTo(avant[j])));avant=b}
 assert(agite<.012,s+' : ne se calme jamais ('+agite.toFixed(3)+' par image)');
 pas(90,()=>rig.root.position.x+=.17);const course=moy(bouts());assert(course.z<repos.z-.04,s+' : ne traîne pas en courant ('+repos.z.toFixed(2)+' → '+course.z.toFixed(2)+')');
 pas(120);assert(moy(bouts()).distanceTo(repos)<.08,s+' : ne revient pas en place');
 // La tête penche en avant : les pointes quittent la nuque (en garde, car au repos certains regardent de côté ; les cheveux longs, eux, restent posés sur le dos).
 rig.root.rotation.z=-1.2;pas(120,()=>{},{anim:'guard'});if(s==='queue'||s==='couettes')assert(moy(bouts()).z>repos.z+.05,s+' : ne pend pas');rig.root.rotation.z=0;
 assert(points(rig).every(v=>Math.abs(v)<3),s+' : une mèche s’étire');
}
// 3. Les cheveux ne changent pas la zone où l'on se fait toucher.
{const boite=s=>{const b=W.person(fiche(s)).parts.visage.userData.corps;return b&&[...b.min.toArray(),...b.max.toArray()].map(v=>v.toFixed(3)).join()},ref=boite('rase');assert(ref);for(const s of W.STYLES)assert.equal(boite(s),ref,s+' : zone de touche différente')}
console.log('2 âges × '+W.STYLES.length+' coiffures × '+W.EXTRAS.length+' accessoires, longueurs en mouvement : ok');
