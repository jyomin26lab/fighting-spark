'use strict';
// node tests/bagarreurs.cjs — les bagarreurs du mode Histoire : leurs textes et leurs gestes existent, ils rattrapent qui court, pas qui sprinte, et ne reviennent pas tout de suite.
// Leurs places et la mise en scène se vérifient dans le jeu.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8').replace(/'use strict';/g,'');
const RUN=.135,SPRINT=.185,combats=[],dits=[];let P,mur=()=>false,gagne=true,ample=false;
const sol={slide:()=>false,ground:()=>0};
const recit={get P(){return P},L:sol,gens:[],hero:null,flag:(k,v)=>v===undefined?P.drapeaux[k]:P.drapeaux[k]=v,set ample(v){ample=v},pas(){},place(id,x,z){Object.assign(recit.gens.find(h=>h.id===id),{x,z})},
 say:function*(q,k){dits.push(k)},wait:function*(){},va:function*(){},joue(){},tourne(){},shoot(){},lancer(f,h){B.lache();for(const _ of f(h));}};
const {locales,Partie,Regles,B,population}=new Function('acte1','navigation','recit','vie','combat','monde','sound','vibrate','cine','distribution','THREE','hikari','localStorage','wardrobe','habitants','clamp',
 read('langue.js')+`;const cfg={lang:'fr',voice:''},soundBank=new Set();${['locales/fr.js','locales/en.js','locales/en-GB.js','story/regles.js','story/sauvegarde.js','story/population.js','story/bagarreurs.js'].map(read).join('\n')}
 return {locales,Partie,Regles,B:bagarreurs,population}`)({grave:p=>['piste','centre','maison'].includes(p.etape)},{auto:null},recit,{libre:(L,x,z,X,Z)=>!mur(x,z,X,Z)},{duel:function*(o){combats.push(o);return {gagne}}},{eye:{},poussiere(){},noise:()=>0,shade:c=>c},()=>{},()=>{},{nues:Array(10).fill('#fff')},{spark:{aura(){}},passant:(s,o)=>o},{Color:class{getHex(){return 0}}},{matiere:()=>'herbe'},{},{TOPS:[],PALETTES:[],fresh:()=>({voix:0}),clean:f=>f},{},(v,a,b)=>Math.min(b,Math.max(a,v)));

// 1. Chacun a un nom, quatre répliques dans les deux langues, un geste, une arène et une discipline qui existent.
const gestes=new Set([...read('story/gestes.js').matchAll(/^ {2}([a-z_]+):t=>/gm)].map(m=>m[1])),arenes=read('story/combat.js').match(/ARENES=\{(.*?)\}/)[1];
for(const [id,g] of Object.entries(B.GENS)){assert(gestes.has(g[4]),id+' : geste '+g[4]);assert(g[6]>=0&&g[6]<10,id+' : discipline');assert(new RegExp(`\\b${g[7]}:`).test(arenes),id+' : arène '+g[7]);assert(!('undefined' in population.fiche(id,g[5])),id+' : silhouette');
 for(const l of ['fr','en'])for(const k of ['nom_'+id,...['vu','revu','gagne','perd'].map(m=>`b_${id}_${m}`)])assert(locales[l]['story.'+k],l+' : '+k)}

// 2. Personne avant la route ni pendant la fin de l'acte.
const partie=etape=>P=Object.assign(Partie.neuve(),{nom:'Akira',style:2,etape});
for(const e of ['reveil','incidents','enquete','centre'])assert.equal(B.dans('residentiel',partie(e)).length,0,e);
assert(B.dans('residentiel',partie('libre')).length>1);

// 3. La poursuite, seul face à Rocco : le joueur part droit devant à la vitesse donnée.
function course(vitesse,pas=1500){
 const H=recit.hero={x:0,y:0,z:0,trace:[[0,0]]},h={...B.dans('residentiel',P).find(h=>h.id==='rocco'),x:-10,z:0,y:0,turn:0,face(){}};recit.gens=[h];B.lache();combats.length=0;let vu=false;
 for(let i=0;i<pas&&!combats.length;i++){if(vu)H.x+=vitesse;if(Math.hypot(H.x-H.trace.at(-1)[0],H.z-H.trace.at(-1)[1])>.25)H.trace.push([H.x,H.z]);h.x=vu?h.x:-10;h.z=vu?h.z:0;P.temps++;B.pas(H);if(vu&&!B.chasse)break;vu||=!!B.chasse}
 return {vu,rattrape:combats.length>0,h}}
partie('libre');assert(course(0).rattrape,'immobile');assert.equal(P.drapeaux.bagarre_rocco,2);assert.equal(ample,true,'bandes larges');const xp=combats[0].xp;assert(xp>0&&dits.includes('b_rocco_vu')&&dits.includes('b_rocco_gagne'));
// Battu, il se repose ; reposé, il revient, avec une autre réplique et moins d'XP.
assert(!course(0).vu,'au repos');P.temps+=B.REPOS;assert(course(0).rattrape,'reposé');assert(combats[0].xp<xp&&dits.includes('b_rocco_revu'));
partie('libre');assert(course(RUN).rattrape,'courir ne suffit pas');
partie('libre');{const r=course(SPRINT);assert(r.vu&&!r.rattrape,'sprinter le sème')}
partie('libre');gagne=false;course(0);assert.equal(P.drapeaux.bagarre_rocco,1);
// Un mur entre les deux : il ne voit rien. À bout de forces, on n'est pas attaqué.
partie('libre');mur=()=>true;assert(!course(0).vu,'à travers un mur');mur=()=>false;
partie('libre');P.pv=1;assert.equal(Regles.etat(P),'bas');assert(!course(0).vu,'à bout de forces');
// La sauvegarde garde tout cela.
partie('libre');gagne=true;course(0);assert.deepEqual(Partie.lire(JSON.parse(JSON.stringify(P))).drapeaux,P.drapeaux);
console.log(`Bagarreurs OK • ${Object.keys(B.GENS).length} bagarreurs dans ${new Set(Object.values(B.GENS).map(g=>g[0])).size} quartiers`);
