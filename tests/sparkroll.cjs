'use strict';
// node tests/sparkroll.cjs — le dé du mode Histoire : hasard égal, issues, bonus bornés, résultat gardé et jamais retiré.
const fs=require('node:fs'),assert=require('node:assert/strict'),lis=f=>fs.readFileSync(__dirname+'/../story/'+f+'.js','utf8');
const store={},{De,Partie,Regles}=new Function('localStorage','clamp','wardrobe',['regles','de','sauvegarde'].map(lis).join('\n')+';return {De,Partie,Regles}')(
 {getItem:k=>store[k]??null,setItem(k,v){store[k]=v}},(v,a,b)=>Math.min(b,Math.max(a,v)),{fresh:()=>({voix:0}),clean:()=>({voix:0})});
const neuve=o=>Object.assign(Partie.neuve(),{nom:'Zoé',style:2},o),relire=p=>Partie.lire(JSON.parse(JSON.stringify(p)));

// Vingt faces, exactement aussi probables : chaque reste de division apparaît autant de fois, et la queue inégale est relancée.
const n=Array(21).fill(0);for(let v=0;v<20000;v++)n[De.tirer(()=>v)]++;assert.deepEqual(n.slice(1),Array(20).fill(1000));
{const l=[4294967295,4294967280,4294967279];assert.equal(De.tirer(()=>l.shift()),20);assert.equal(l.length,0)}
{const f=Array(21).fill(0);for(let i=0;i<60000;i++)f[De.tirer()]++;const x2=f.slice(1).reduce((a,b)=>a+(b-3000)**2/3000,0);assert(x2<60,'répartition suspecte : '+x2)}

// Les six issues : 1 et 20 d'abord, puis l'écart au seuil.
const {DESASTRE,ECHEC,PRESQUE,REUSSI,EXPLOIT,CRITIQUE,SUR}=De;
for(const [d,t,diff,r] of [[1,30,5,DESASTRE],[20,20,30,CRITIQUE],[11,14,12,REUSSI],[12,12,12,REUSSI],[14,17,12,EXPLOIT],[14,16,12,REUSSI],[8,11,12,PRESQUE],[5,8,12,PRESQUE],[4,7,12,ECHEC]])assert.equal(De.juger(d,t,diff),r,[d,t,diff].join());

// Bonus : ceux de la fiche, jamais plus que le plafond, et rien de négatif venu d'une rivalité.
const fort=neuve({niveau:12,stats:{vitalite:0,puissance:11,defense:0,vitesse:0,agilite:0,spark:0}});assert.equal(De.force(fort,'puissance'),De.PLAFOND);assert.equal(De.force(neuve(),'agilite'),0);
assert.equal(De.force(neuve({relations:{kai:-20}}),'charisme'),0);for(const s of De.STATS)assert(Number.isInteger(De.force(fort,s)));

const ev={id:'essai',choix:[{cle:'a',stat:'agilite',diff:12,plus:()=>[['x',2],['y',9]]},{cle:'b',stat:'puissance',diff:15},{cle:'c'},{cle:'d',si:p=>p.drapeaux.cle_porte}]};
let p=neuve();assert.deepEqual(De.ouverts(p,ev),[0,1,2]);p.drapeaux.cle_porte=true;assert.deepEqual(De.ouverts(p,ev),[0,1,2,3]);
let r=De.jeter(p,ev,0,()=>10);assert.deepEqual([r.d,r.total,r.niveau],[11,16,REUSSI]);
// Rechargée au milieu : même dé, même choix, quoi qu'on demande ensuite.
p=relire(p);assert.deepEqual(De.attente(p,ev),{c:0,d:11});r=De.jeter(p,ev,1,()=>19);assert.deepEqual([r.c,r.d],[0,11]);
let fois=0;assert(De.conclure(p,ev,r,()=>fois++));p=relire(p);assert(!De.conclure(p,ev,r,()=>fois++));assert.equal(fois,1);
assert.deepEqual(De.issue(p,ev),{niveau:REUSSI,c:0,gagne:true});assert.equal(De.attente(p,ev),null);
// Une solution sûre ne jette rien.
p=neuve();r=De.jeter(p,ev,2,()=>assert.fail());assert.equal(r.niveau,SUR);assert.equal(De.attente(p,ev),null);
// Un fichier retouché ne donne pas de face impossible.
p.drapeaux.jet_essai=45;assert.equal(De.attente(p,ev),null);p.drapeaux.jet_essai=907;assert.equal(De.attente(p,ev),null);p.drapeaux.jet_essai=true;assert.equal(De.attente(p,ev),null);
console.log('Spark Roll : hasard, issues, bonus et mémoire en ordre.');
