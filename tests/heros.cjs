'use strict';
// node tests/heros.cjs — les deux silhouettes du héros : chaque coiffure, chose portée sur la tête, habit et sac, sans point perdu ni crâne nu ; leurs zones de touche restent à leur taille. Et les fiches d'avant les silhouettes.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8').replace("'use strict';",'');
global.window=global;require('../vendor/three.js');global.clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
require('../athletes.js');require('../nael/modele.js');
new Function(['coiffures','corps','etoffes','toile','costumes','apparence','peint','heros'].map(f=>read('story/'+f+'.js')).join('\n')+'\nObject.assign(globalThis,{coiffures,corps,etoffes,wardrobe,heros});')();
const W=wardrobe,V=THREE.Vector3,tir=new THREE.Raycaster();
const entier=(rig,nom)=>rig.root.traverse(o=>{const p=o.isMesh&&o.geometry.attributes.position;if(p)for(const v of p.array)assert(Number.isFinite(v)&&Math.abs(v)<4,nom+' : '+o.name+' a un point perdu')});
let n=0,habits=0;
for(const heros of [1,2])for(const s of W.STYLES)for(const e of W.EXTRAS){
 const rig=W.person({...W.fresh(heros),coiffure:W.STYLES.indexOf(s),accessoire:W.EXTRAS.indexOf(e),cheveux:11}),tete=rig.parts.visage,k=rig.morph.head,m=[tete,...tete.children.filter(o=>/regard|bouche/.test(o.name))].map(o=>new THREE.Mesh(o.geometry,new THREE.MeshBasicMaterial())),peau=new THREE.Color(W.hex(W.SKINS[W.fresh(heros).peau]));let nu=0;entier(rig,heros+' '+s+' '+e);n++;
 // Vu de tout autour au-dessus du front, et de près derrière la tête.
 for(let i=0;i<72;i++)for(const y of Math.cos(i*Math.PI/36)<-.3?[.05,.09,.13,.17,.2,.23]:[.17,.2,.23]){const a=i*Math.PI/36,o=new V(Math.sin(a)*2,y*k+.5,Math.cos(a)*2);tir.set(o,new V(0,y*k,0).sub(o).normalize());const h=tir.intersectObjects(m)[0];
  if(h){const c=h.object.geometry.attributes.cL,q=h.face.a;if(Math.hypot(c.getX(q)-peau.r,c.getY(q)-peau.g,c.getZ(q)-peau.b)<.06)nu++}}
 assert.equal(nu,0,heros+' '+s+' '+e+' : la peau du crâne se voit');
}
for(const heros of [1,2]){
 const rig=W.person(W.fresh(heros)),nom='silhouette '+heros;for(let t=0;t<40;t++)rig.pose({id:rig.id,i:0,anim:'idle',ground:true,face:1,ball:{},now:0},t/60);rig.root.updateMatrixWorld(true);entier(rig,nom);
 const b=new THREE.Box3();for(const p of ['pied1','pied-1','visage'])b.expandByObject(rig.parts[p],true);assert(Math.abs(b.min.y)<.01,nom+' : les pieds à '+b.min.y.toFixed(2)+' du sol');assert(b.max.y>2.1&&b.max.y<2.9,nom+' : haut de '+b.max.y.toFixed(2));
 for(const [p,o] of Object.entries(rig.parts))if(/^(visage|veste|bras|avant|cuisse|jambe)/.test(p)){const B=o.userData.corps,g=new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position);assert(B,p+' : pas de zone de touche');assert(g.expandByScalar(.05).containsBox(B),nom+', '+p+' : la zone de touche dépasse du corps')}
 for(const h of Object.keys(W.MOODS)){rig.mood(h);rig.mood(h,true)}entier(rig,nom+', humeurs');
 for(const sac of W.SACS)assert(rig.sac(sac).isGroup);entier(rig,nom+', sacs');
 for(const [champ,noms] of [['haut',W.TOPS],['bas',W.LOWS],['chaussures',W.SHOES]])noms.forEach((q,v)=>{entier(W.person({...W.fresh(heros),[champ]:v}),nom+', '+q);habits++});
}
// Une partie commencée avant les silhouettes garde ses cheveux et ses habits, sur la première ; visage et taille ne se règlent plus.
const vieille=W.clean({heros:1,corps:4,taille:0,yeux:3,peau:6,coiffure:9,cheveux:5,haut:7,bas:2,sac:3,age:13});
assert.deepEqual(vieille,{...W.fresh(1),peau:6,coiffure:9,cheveux:5,haut:7,bas:2,sac:3,age:13});
assert.deepEqual(W.clean({heros:2,coiffure:99}),W.fresh(2));assert.equal(W.clean({}).heros,1);
console.log('Héros OK • '+n+' têtes, 2 silhouettes, '+habits+' habits, '+W.SACS.length+' sacs, '+Object.keys(W.MOODS).length+' humeurs');
