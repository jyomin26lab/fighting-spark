'use strict';
// LES GARDES (gardes.js, chimere/gestes.js), jouées par le vrai moteur sur les vrais modèles : la pose arrive tout de suite, bouge sans à-coup et reboucle,
// encaisse d'un coup sec puis se relâche, garde ses appuis au sol, et aucun athlète n'a celle d'un autre.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../silhouettes.cjs');
const files=['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs'),'chimere/combat'];
const {Duel,jointsOf,books,feel,roster}=new Function(files.map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n')+'\nreturn {Duel,jointsOf,books,feel,roster}')();
global.feel=feel;
const N={x:0,y:0},G={x:0,y:0,guard:true},ids=[...roster.map(r=>r.id),BOSS],PIED=[10,11],poses=[];
assert.equal(gardes.DUREE.length,ids.length);
const ecart=(a,b)=>Math.max(...a.map((q,k)=>Math.hypot(q[0]-b[k][0],q[1]-b[k][1])));
for(const id of ids){
 const h=roster[id]?.name||'CHIMÈRE-09',D=gardes.DUREE[id],g=new Duel([id,1],2,0,1,{minutes:0}),[p,q]=g.ps,rig=id===BOSS?makeChimera(false):makeAthlete(id,false),k=id===BOSS?1.6:1;
 const voir=()=>{rig.pose(p,g.clock/60);return jointsOf(rig).slice(0,14).map(v=>[v[0]/k,v[1]/k])};
 p.x=0;q.x=8;for(let i=0;i<20;i++){g.tick([N,N]);voir()}const cheville=Math.min(...PIED.map(n=>voir()[n][1]));// Malo a les chevilles hautes : la hauteur se compte depuis sa pose debout.
 const l=[];for(let i=0;i<2*D+12;i++){g.tick([G,N]);p.shield=100;l.push(voir());assert.equal(p.anim,'guard',h)}
 // Dix images après l'appui, la garde est prise ; ensuite elle respire, puis revient exactement au même point.
 const tenue=l.slice(id===BOSS?12:8);let pas=0,ampleur=0;for(let i=1;i<tenue.length;i++){pas=Math.max(pas,ecart(tenue[i],tenue[i-1]));ampleur=Math.max(ampleur,ecart(tenue[i],tenue[0]))}
 assert(pas<.18,h+' : à-coup de '+pas.toFixed(2));assert(ampleur>.02,h+' : garde figée');
 if(id!==BOSS)assert(ecart(l[10],l[10+D])<.03,h+' : la boucle ne revient pas');
 // Un appui au moins reste au sol, et il ne glisse pas.
 for(const s of tenue)assert(Math.min(...PIED.map(n=>s[n][1]))<cheville+.15,h+' : en l’air');
 const fixe=PIED.map(n=>Math.max(...tenue.map(s=>s[n][0]))-Math.min(...tenue.map(s=>s[n][0])));assert(Math.min(...fixe)<.03,h+' : les deux pieds glissent '+fixe);
 poses[id]=[0,.25,.5,.75].map(u=>l[Math.round(10+u*D)].map(v=>[v[0]-p.x/k,v[1]]));
 // Coup encaissé : le corps répond à l'image suivante, puis reprend sa garde.
 const avant=voir();g.hit(q,p,{...books[1].heavy},1,0,false);const x=p.x;assert(p.block>8);
 g.stop=0;g.tick([G,N]);const choc=voir().map(v=>[v[0]-(p.x-x)/k,v[1]]);assert(ecart(choc,avant)>.1,h+' : le coup ne se voit pas');
 if(process.argv[2])console.log(h.padEnd(11),'plus grand pas',pas.toFixed(3),'ampleur',ampleur.toFixed(2),'choc',ecart(choc,avant).toFixed(2));
}
let proche=[9];
for(const a of ids)for(const b of ids)if(a<b){let d=0;for(let i=0;i<4;i++)for(let k=0;k<14;k++)d+=Math.hypot(...[0,1].map(c=>poses[a][i][k][c]-poses[b][i][k][c]))/56;if(d<proche[0])proche=[d,a,b]}
assert(proche[0]>.1,'Deux gardes se ressemblent '+proche);
console.log('Gardes OK • onze gardes, le plus petit écart est de '+proche[0].toFixed(2)+' entre '+proche.slice(1).map(i=>roster[i]?.name||'CHIMÈRE-09').join(' et '));
