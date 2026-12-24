'use strict';
// node tests/lumiere.cjs — éclairage : chaque terrain a son environnement et son profil, les .hdr sont lisibles et fidèles, les réglages
// importés sont filtrés, le niveau RETRO rend les lumières d'origine, et aucune lumière n'est créée ni perdue en cours de match.
const assert=require('node:assert/strict'),fs=require('node:fs'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
global.window=global;require('../vendor/three.js');(0,eval)(read('vendor/RGBELoader.js'));
const T=THREE,world=new T.Scene(),sun=new T.DirectionalLight(),rim=new T.DirectionalLight(),sky=new T.HemisphereLight(),cam=new T.OrthographicCamera(-12,12,6.75,-6.75,.1,150);world.add(sun,rim,sky);
const retro={S:{quality:2,light:100}},cfg={flash:true},vfx={palettes:Array(9).fill(['#000000','#ff0000','#00ff00','#ffffff']),domain:()=>null,glow:()=>[0,0],focus:()=>[0,0]};
let built=0;T.PMREMGenerator=class{fromEquirectangular(t){built++;assert(t.image.data.every(Number.isFinite));return {texture:new T.Texture(),dispose(){}}}};
const {lighting,hdriSpecs,hdriData,paintHdri}=new Function('world','sun','rim','sky','renderer','retro','cfg','vfx','portraits','closeUps','localStorage',
 read('hdri-data.js')+read('hdri.js')+read('lumiere.js')+';return {lighting,hdriSpecs,hdriData,paintHdri}')(world,sun,rim,sky,{shadowMap:{}},retro,cfg,vfx,[],[],{getItem:()=>null,setItem(){}});
const looks=['toit','cour','studio',...new Function(read('moves.js')+';return stageDefs')().map(d=>d.look).filter(Boolean)];
assert(looks.length>=18);
for(const look of looks){
 assert(lighting.PROFILES[look],'profil '+look);const P=lighting.profile(look);
 // Un profil du jeu passe lui-même par le filtre des fichiers importés : toutes ses valeurs sont dans les bornes de l'éditeur.
 assert.deepEqual(Object.keys(lighting.clean({[look]:P})[look]).sort(),lighting.FIELDS.map(f=>f[0]).sort(),look);
 const b=Buffer.from(hdriData[P.hdri],'base64'),t=new T.RGBELoader().setDataType(T.FloatType).parse(Uint8Array.from(b).buffer);
 // Un .hdr d'origine correspond à sa peinture de secours ; il dépasse largement le blanc, sinon ce ne serait pas une image HDR.
 let off=0,top=0;paintHdri(hdriSpecs[P.hdri],t.width,t.height,(i,c)=>c.forEach((v,q)=>{const g=t.data[i*4+q];top=Math.max(top,g);off=Math.max(off,Math.abs(g-v)/Math.max(...c,.05))}));
 assert(off<.02&&top>6,look+' '+off+' '+top);
}
// Fichier importé douteux : tout ce qui n'est pas un réglage valable disparaît.
assert.deepEqual(lighting.clean({toit:{key:2,env:99,keyC:'rouge',tone:7,hdri:'../x',truc:1,el:'40'},inconnu:{key:1}}),{toit:{key:2}});
for(const bad of [null,3,'x',[],{toit:null},{toit:5}])assert.deepEqual(lighting.clean(bad),{});
// Terrains à chaque niveau : lumières finies, en nombre constant, un seul environnement préparé par terrain.
const lights=()=>{let n=0;world.traverse(o=>{if(o.isLight){n++;assert(Number.isFinite(o.intensity)&&o.intensity>=0,o.type);assert(o.color.toArray().every(Number.isFinite))}});return n},count=lights();
const stage=()=>{const root=new T.Group(),m=o=>new T.MeshBasicMaterial(o),floor=new T.Mesh(new T.PlaneGeometry(20,5),m({map:new T.Texture()})),deck=new T.Mesh(new T.BoxGeometry(),m({vertexColors:true})),pano=new T.Mesh(new T.PlaneGeometry(),m({map:new T.Texture()})),back=new T.Mesh(new T.PlaneGeometry(),m({vertexColors:true}));floor.rotation.x=-Math.PI/2;root.add(floor,deck,pano,back);return {root,pano,back,floor,deck}};
for(const q of [1,2,3]){
 retro.S.quality=q;lighting.refresh();built=0;
 for(const look of looks)for(let i=0;i<3;i++){const s=stage();lighting.studio();lighting.stage(s,look);lighting.sparks({ps:[]},[]);lighting.light(cam);assert.equal(lights(),count);assert(s.floor.material.isMeshStandardMaterial&&s.pano.material.isMeshBasicMaterial&&s.floor.material.userData.gain.value.toArray().every(v=>v>.1&&v<8),look+' '+s.floor.material.userData.gain.value.toArray())}
 assert.equal(built,q>1?new Set(looks.map(l=>lighting.profile(l).hdri)).size:0,'niveau '+q);
}
// Une source garde sa lampe ; jamais plus de lampes que prévu, et « Flashs réduits » adoucit l'impact.
const hit=(n,flash)=>{cfg.flash=flash;lighting.stage(stage(),'ring');let top=0;for(let i=0;i<12;i++){lighting.sparks({ps:[]},i<11?Array.from({length:n},(_,j)=>({type:'hit',seed:j,x:j,y:1,id:j%9,age:i,intensite:1})):[]);lighting.light(cam);const on=world.children.filter(o=>o.isPointLight&&o.intensity>0);assert(on.length<=(retro.S.quality>2?4:2));top=Math.max(top,...on.map(o=>o.intensity))}return top};
for(const q of [2,3]){retro.S.quality=q;assert(hit(9,false)<.5*hit(9,true))}
// RETRO : exactement les trois lumières d'origine, sans environnement ni ombre portée, sur les matières peintes d'origine.
retro.S.quality=0;const s=stage(),before=s.floor.material;lighting.stage(s,'ring');lighting.light(cam);
assert.equal(world.environment,null);assert.equal(sun.castShadow,false);assert.equal(s.floor.material,before);
assert.deepEqual([sun,rim,sky].map(l=>l.intensity),[2.1,1.9,1.67]);assert.deepEqual([sun.color.getHex(),rim.color.r,sky.color.getHex(),sky.groundColor.getHex()],[0xffe6c6,1,0xfffaff,0xffd0c1]);
assert.equal(world.children.filter(o=>o.isLight&&o.intensity>0).length,3);
console.log('Éclairage : '+new Set(looks).size+' profils, '+count+' lumières constantes. OK');
