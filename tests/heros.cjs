'use strict';
// node tests/heros.cjs — le héros peint du mode Histoire : chaque carrure, coiffure et chose portée sur la tête, sans point perdu ni crâne nu ; ses zones de touche restent à sa taille.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8').replace("'use strict';",'');
global.window=global;require('../vendor/three.js');global.clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
require('../athletes.js');require('../nael/modele.js');
new Function(['coiffures','corps','etoffes','costumes','apparence','heros'].map(f=>read('story/'+f+'.js')).join('\n')+'\nObject.assign(globalThis,{coiffures,corps,etoffes,wardrobe,heros});')();
const W=wardrobe,V=THREE.Vector3,tir=new THREE.Raycaster();
const entier=(rig,nom)=>rig.root.traverse(o=>{const p=o.isMesh&&o.geometry.attributes.position;if(p)for(const v of p.array)assert(Number.isFinite(v)&&Math.abs(v)<4,nom+' : '+o.name+' a un point perdu')});
let n=0;
for(const s of W.STYLES)for(const e of W.EXTRAS){
 const rig=W.person({...W.fresh(),coiffure:W.STYLES.indexOf(s),accessoire:W.EXTRAS.indexOf(e),cheveux:11}),tete=rig.parts.visage,k=rig.morph.head,m=[tete,...tete.children.filter(o=>/regard|bouche/.test(o.name))].map(o=>new THREE.Mesh(o.geometry,new THREE.MeshBasicMaterial())),peau=new THREE.Color(W.hex(W.SKINS[W.fresh().peau]));let nu=0;entier(rig,s+' '+e);n++;
 // Vu de tout autour au-dessus du front, et de près derrière la tête.
 for(let i=0;i<72;i++)for(const y of Math.cos(i*Math.PI/36)<-.3?[.05,.09,.13,.17,.2,.23]:[.17,.2,.23]){const a=i*Math.PI/36,o=new V(Math.sin(a)*2,y*k+.5,Math.cos(a)*2);tir.set(o,new V(0,y*k,0).sub(o).normalize());const h=tir.intersectObjects(m)[0];
  if(h){const c=h.object.geometry.attributes.cL,q=h.face.a;if(Math.hypot(c.getX(q)-peau.r,c.getY(q)-peau.g,c.getZ(q)-peau.b)<.06)nu++}}
 assert.equal(nu,0,s+' '+e+' : la peau du crâne se voit');
}
for(let c=0;c<5;c++)for(const taille of [0,4]){
 const rig=W.person({...W.fresh(),corps:c,taille});for(let t=0;t<40;t++)rig.pose({id:rig.id,i:0,anim:'idle',ground:true,face:1,ball:{},now:0},t/60);rig.root.updateMatrixWorld(true);entier(rig,'carrure '+c);
 const b=new THREE.Box3();for(const nom of ['pied1','pied-1','visage'])b.expandByObject(rig.parts[nom],true);assert(Math.abs(b.min.y)<.01,'carrure '+c+' : les pieds à '+b.min.y.toFixed(2)+' du sol');assert(b.max.y>2.2&&b.max.y<3,'carrure '+c+' : haut de '+b.max.y.toFixed(2));
 for(const [nom,o] of Object.entries(rig.parts))if(/^(visage|veste|bras|avant|cuisse|jambe)/.test(nom)){const B=o.userData.corps,g=new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position);assert(B,nom+' : pas de zone de touche');assert(g.expandByScalar(.05).containsBox(B),nom+' : la zone de touche dépasse du corps')}
 for(const h of Object.keys(W.MOODS)){rig.mood(h);rig.mood(h,true)}entier(rig,'humeurs');
}
console.log('Héros OK • '+n+' têtes, 5 carrures, '+Object.keys(W.MOODS).length+' humeurs');
