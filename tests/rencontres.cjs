'use strict';
// Rencontres de trajet : chaque réplique et chaque nom existent, chaque geste existe, chaque rencontre a un endroit et des gens, et le rythme laisse de vrais silences.
const assert=require('node:assert'),fs=require('node:fs'),path=require('node:path'),R=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=R('story/rencontres.js'),fr=R('locales/fr.js'),en=R('locales/en.js'),G=new Set([...R('story/gestes.js').matchAll(/^ {2}([a-z_]+):/gm)].map(m=>m[1]));
for(const m of src.matchAll(/'(renc_[a-z]+_[a-z0-9]+)'/g))for(const l of [fr,en])assert(l.includes(`'story.${m[1]}'`),'texte manquant : '+m[1]);
for(const m of src.matchAll(/geste[:=] ?'([a-z_]+)'/g))assert(G.has(m[1]),'geste inconnu : '+m[1]);
const THREE={Group:class{}},monde={eye:{yaw:0}},distribution={un:(id,o)=>({id,...o}),passant:()=>({}),eleve:()=>({})},P={temps:0,drapeaux:{},heure:'jour'},H={x:0,z:0,y:0};
const L={id:'residentiel',def:{vaste:true},spots:[],root:{add(){}},ground:()=>0};let peuples=0;
const recit={P,L,hero:H,scene:null,who:()=>null,peupler(){peuples++},flag:(k,v)=>v===undefined?P.drapeaux[k]:P.drapeaux[k]=v},bagarreurs={chasse:null},guidage={grave:()=>false},Partie={apres:()=>true},De={issue:()=>null},sound=()=>{};
const rencontres=eval(src.replace("'use strict';",'').replace('const rencontres=','').replace(/;\s*$/,''));
const ids=new Set();for(const e of rencontres.LISTE){assert(!ids.has(e.id));ids.add(e.id);assert(e.ou.length===2&&e.fil);for(const g of e.gens())assert(Number.isFinite(g.x)&&Number.isFinite(g.z)&&g.id,e.id)}
for(const g of ['tim','livreur','aki','sora','gourmand','lune','zoe','basile'])for(const l of [fr,en])assert(l.includes(`'story.nom_renc_${g}'`),g);
// Un ballon attend sur l'avenue ; après lui, un vrai silence, et il ne revient pas tout de suite.
const e=rencontres.LISTE[0];e.fil=function*(){yield;yield};Object.assign(H,{x:e.ou[0],z:e.ou[1]+40});
const marche=n=>{let k=0;for(let i=0;i<n;i++){P.temps++;const a=!!rencontres.enCours;rencontres.pas(H);if(!a&&rencontres.enCours)k++}return k};
assert.equal(marche(60),1);assert.equal(marche(4000),0,'une rencontre suit la précédente sans silence');assert(!rencontres.enCours);
P.drapeaux.renc_repos=0;assert.equal(marche(3000),0,'la même revient trop tôt');bagarreurs.chasse={};P.temps+=2e5;assert.equal(marche(300),0,'pendant une poursuite');bagarreurs.chasse=null;assert.equal(marche(60),1);
H.x=999;marche(2);assert(!rencontres.enCours,'elle continue loin du joueur');assert(!L.spots.length);
console.log(`Rencontres OK • ${ids.size} scènes de trajet`);
