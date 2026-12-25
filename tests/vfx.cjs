'use strict';
// node tests/vfx.cjs — effets de combat : chaque recette appelle des formes qui existent sur la planche, chaque coup trouve sa recette,
// la puissance suit l'importance du coup, et les réglages relus du navigateur sont filtrés.
const assert=require('node:assert/strict'),fs=require('node:fs'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
global.window=global;require('../vendor/three.js');
const garde={'hors-cadre-vfx':'{"0/heavy":{"taille":99,"duree":"x","teinte":"rouge","variante":7,"sans":["onde","inconnu"]},"../x":{},"3/*":null}'};
const noms=new Function(read('art-data.js')+';return artData.formes.noms')();
const {encre,choc}=new Function('art','cfg','retro','localStorage','world',read('moves.js')+read('encre.js')+read('choc.js')+';return {encre,choc}')(
 {D:{formes:{noms}},tex:()=>new THREE.Texture()},{flash:true,vfx:10,trails:true},{S:{quality:2}},{getItem:k=>garde[k]??null,setItem(k,v){garde[k]=v}},new THREE.Scene());
assert.equal(noms.length,80);assert.equal(new Set(noms).size,80);
// Toute forme citée dans un fichier d'effets existe : une faute de frappe laisserait un trou à l'écran, sans erreur.
let couches=0;
for(const [id,l] of choc.RECETTES.entries()){
 assert(l.length>=2,'variantes '+id);
 for(const r of l)for(const o of r){couches++;assert([...choc.COUCHES,'sol'].includes(o.couche),o.couche);if(o.nom)assert(noms.includes(o.nom),id+' '+o.nom);assert(o.n<=o.m&&o.f>o.a&&o.f<=30,id+' '+(o.nom||o.sorte))}
 // Un petit coup reste petit : jamais plus de quatre couches au premier niveau.
 for(const r of l)assert(r.filter(o=>o.n<=1).length<=4,'jab trop chargé '+id);
}
assert.equal(choc.RECETTES.length,11);
for(const f of ['choc.js','vfx.js','ko.js','renaissance-vue.js','venus/effets.js'])for(const [,n] of read(f).matchAll(/\bforme\('([\w-]+)'/g))assert(noms.includes(n),f+' '+n);
for(let id=0;id<11;id++)for(const k of ['jab','side','up','down','heavy','heavyU','heavyD','airF','airD','special','specialF','ult','inconnu'])for(const v of [-1,0,3])assert(choc.recette(id,k,v)?.length,id+' '+k);
const n=(o)=>choc.niveau({type:'hit',intensite:.05,...o});
assert.equal(n({}),1);assert.equal(n({intensite:.2}),2);assert.equal(n({famille:'lourd',key:'heavy'}),3);assert.equal(n({famille:'lourd',key:'heavy',charge:.5}),4);assert.equal(n({famille:'critique'}),5);assert.equal(choc.niveau({type:'finish'}),6);
assert.equal(n({famille:'lourd',impact:1,of:4}),1);assert.equal(n({famille:'lourd',key:'heavy',impact:1,of:2}),2);assert(n({impact:4,of:4})>=3);
const p=choc.propre(JSON.parse(garde['hors-cadre-vfx']));
assert.deepEqual(Object.keys(p),['0/heavy']);assert.deepEqual(p['0/heavy'],{...choc.neutre(),taille:2,sans:['onde']});assert.deepEqual(choc.propre(null),{});
console.log(`Effets OK • ${couches} couches, 11 combattants, 80 formes, puissance, réglages filtrés`);
