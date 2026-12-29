'use strict';
// node tests/compagnons.cjs — Ren, Fiona et Kaï : chaque réplique existe dans les deux langues, chaque geste et chaque mine aussi ; un bavardage ne se dit qu'une fois et n'arrête jamais le joueur.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
let P;const gens={ren:{id:'ren',x:1,z:0,timbre:1,face(){}},mei:{id:'mei',x:-1,z:0,timbre:1,face(){}}},H={x:0,z:0};
const recit={get P(){return P},L:{id:'parc'},hero:H,suite:[],log:[],scene:null,over:null,flag:(k,v)=>v===undefined?P.drapeaux[k]:P.drapeaux[k]=v,who:id=>gens[id],regarde(){},txt:k=>locales.fr['story.'+k]},guidage={},bagarreurs={};
const {locales,Partie,causeries,compagnons}=new Function('recit','guidage','bagarreurs','sound','wardrobe','localStorage','clamp',read('langue.js').replace(/^'use strict';/,'')+`;const cfg={lang:'fr',voice:''},soundBank=new Set();
 ${['locales/fr.js','locales/en.js','locales/en-GB.js','story/regles.js','story/sauvegarde.js','story/causeries.js','story/compagnons.js'].map(read).join('\n').replace(/'use strict';/g,'')}
 return {locales,Partie,causeries,compagnons}`)(recit,guidage,bagarreurs,()=>{},{TOPS:[],PALETTES:[],fresh:()=>({voix:0}),clean:f=>f},{},(v,a,b)=>Math.min(b,Math.max(a,v)));
const partie=(etape,d={},heure='soir')=>P=Object.assign(Partie.neuve(),{nom:'Akira',style:2,etape,heure,drapeaux:d});
const texte=k=>['fr','en'].forEach(l=>assert(locales[l]['story.'+k],l+' : '+k));

// 1. Textes, gestes et mines : bavardages, réponses aux questions du joueur, et répliques des scènes.
const GESTES=new Set([...read('story/gestes.js').matchAll(/^ {2}([a-z_]+):t=>/gm)].map(m=>m[1])),MINES='calme joie content rire surprise colere decide triste inquiet ferme dort plisse malin doux fier effort cote bas peur fatigue'.split(' ');
const verifier=s=>{const [k,g,h]=s.replace(/^\w+>/,'').split(' ');texte(k);assert(GESTES.has(g),k+' : geste '+g);assert(MINES.includes(h),k+' : mine '+h)};
for(const [,,,...l] of compagnons.BAVARDAGES)l.forEach(verifier);
for(const id of ['ren','mei'])for(const l of Object.values(compagnons.PROPOS[id]).flat(2))verifier(l);
const debut=locales.fr['story.aube_1']&&read('locales/fr.js'),bloc=l=>{const s=read('locales/'+l+'.js');return s.slice(s.indexOf('// Kaï, Ren et Fiona : rencontres'),s.indexOf('// Fin de Kaï, Ren et Fiona'))},cles=l=>[...bloc(l).matchAll(/'story\.(\w+)':/g)].map(m=>m[1]);
assert(debut&&cles('fr').length>200);assert.deepEqual(cles('fr'),cles('en'));
// Le secret du joueur et le nom de l'ennemi n'apparaissent pas dans l'Acte 1.
for(const l of ['fr','en'])assert(!/divergent|\bnull\b/i.test(bloc(l)),l+' : un secret est écrit');
// Rien d'écrit pour rien : chaque réplique est dite quelque part (les clés construites, « aube_ » + 1, comptent par leur début).
{const code=['story/acte1.js','story/compagnons.js','story/paroles.js',...fs.readdirSync(__dirname+'/../story/chapitres').map(f=>'story/chapitres/'+f)].map(read).join('\n');for(const k of cles('fr')){const debut=k.replace(/_[^_]+$/,'_');assert(code.includes(k)||code.includes("'"+debut+"'")||code.includes("'"+k.replace(/\d+$/,'')+"'")||/^avec_/.test(k),'jamais dite : '+k)}}

// 2. Bavarder : seulement avec quelqu'un, une fois, repris à la même réplique après une interruption, jamais pendant une poursuite.
const marcher=n=>{for(let i=0;i<n;i++)compagnons.pas(H)};
partie('kai');recit.suite=[];marcher(2000);assert.equal(compagnons.enCours,null,'il parle tout seul');
recit.suite=[gens.ren,gens.mei];marcher(200);assert.equal(compagnons.enCours.b[0],'carnet');bagarreurs.chasse={};{const n=compagnons.enCours.n;marcher(300);assert.equal(compagnons.enCours.n,n,'il bavarde pendant une poursuite')}bagarreurs.chasse=null;
while(compagnons.enCours.i<2)marcher(1);marcher(20);compagnons.lache();marcher(101);assert.equal(compagnons.enCours.i,2,'la conversation repart du début');
marcher(6000);assert(P.drapeaux.bav_carnet&&P.drapeaux.bav_page);assert.equal(compagnons.enCours,null,'un bavardage revient');
gens.mei.x=40;partie('kai');marcher(1000);assert.equal(compagnons.enCours,null,'Fiona parle de trop loin');gens.mei.x=-1;
// Selon le duel, l'un ou l'autre ; l'étape change en route, la conversation s'arrête.
for(const [d,oui,non] of [[2,'gagne','perdu'],[1,'perdu','gagne']]){partie('soir',{duel_kai:d});compagnons.quitter();marcher(9000);assert(P.drapeaux['bav_'+oui]&&!P.drapeaux['bav_'+non])}
partie('academie');compagnons.quitter();marcher(200);assert(compagnons.enCours);P.etape='coach';marcher(2);assert.equal(compagnons.enCours,null);

// 3. Kaï : quelque part à ces moments-là, nulle part quand l'histoire l'occupe ; ses comptes tombent juste, duel du pont compris.
for(const e of ['labo','choix','tuto','coach','journee','libre'])assert(compagnons.ou(partie(e)),e+' : Kaï introuvable');for(const e of ['route','kai','pont','soir','incidents','enquete'])assert(!compagnons.ou(partie(e)),e);
assert.notEqual(compagnons.ou(partie('libre',{},'matin'))[0],compagnons.ou(partie('libre',{},'soir'))[0]);
partie('libre',{duel_kai:2,revanche_g:1,revanche_p:3});assert.deepEqual(compagnons.score(),{a:2,b:3});
{const q=Partie.lire(JSON.parse(JSON.stringify(P)));assert.deepEqual(q.drapeaux,P.drapeaux)}
console.log(`Compagnons OK • ${compagnons.BAVARDAGES.length} bavardages, ${cles('fr').length} textes par langue`);
