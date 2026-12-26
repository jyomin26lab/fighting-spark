'use strict';
// LES DOUBLES SAUTS (sauts.js, chimere/gestes.js), joués par le vrai moteur sur les vrais modèles : le geste part au saut, va au bout ou cède à une
// attaque, ne change pas la trajectoire, ne saute jamais d'une image à l'autre, et aucun athlète n'a celui d'un autre.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../silhouettes.cjs');
const files=['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs'),'chimere/combat'];
const {Duel,jointsOf,doubleJump,feel,roster}=new Function(files.map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n')+'\nreturn {Duel,jointsOf,doubleJump,feel,roster}')();
global.feel=feel;
const N={x:0,y:0},J={x:0,y:0,jump:true},ids=[...roster.map(r=>r.id),BOSS],gestes=[];
assert.equal(doubleJump.length,ids.length);
// Joue un saut puis un double saut à l'image 20. plus : commandes ajoutées selon le pas compté depuis le double saut.
function jouer(id,plus=()=>N){
 const g=new Duel([id,1],2,0,1,{minutes:0}),p=g.ps[0],rig=id===BOSS?makeChimera(false):makeAthlete(id,false),l=[];p.x=0;g.ps[1].x=12;
 for(let i=0;i<8;i++)g.tick([N,N]);
 for(let n=-20;n<80&&(n<1||!p.ground);n++){
  g.tick([n<-1||n>=0&&n<30?{...J,...plus(n)}:N,N]);rig.pose(p,g.clock/60);
  if(n>=-1)l.push({n,anim:p.anim,y:p.y,points:jointsOf(rig).slice(0,14)});
 }
 return l;
}
for(const id of ids){
 const l=jouer(id),vus=l.filter(o=>o.anim==='double'),h=roster[id]?.name||'CHIMÈRE-09';
 assert.equal(l[1].anim,'double',h+' : le geste ne part pas avec le saut');assert.equal(vus.length,doubleJump[id]-1,h+' : durée');
 assert(!['double','jump'].includes(l.at(-1).anim));
 // Le plus grand pas d'une articulation entre deux images : un membre lancé, jamais une téléportation.
 let pas=0;for(let i=1;i<l.length-1;i++)l[i].points.forEach((q,k)=>{pas=Math.max(pas,Math.hypot(q[0]-l[i-1].points[k][0],q[1]-l[i-1].points[k][1]))});
 assert(pas<(id===BOSS?1.6:1.1),h+' : à-coup de '+pas.toFixed(2));
 const coup=jouer(id,n=>n===12?{light:true}:N);
 assert(coup.some(o=>o.anim==='air')&&!coup.slice(coup.findIndex(o=>o.anim==='air')).some(o=>o.anim==='double'),h+' : une attaque interrompt le geste pour de bon');
 // Le même corps pour tous : les articulations rapportées à la taille, à neuf instants du geste.
 const taille=id===BOSS?1.6:1;gestes[id]=[...Array(9)].map((_,i)=>vus[Math.round(i/8*(vus.length-1))].points.map(q=>q.map(v=>v/taille)));
 if(process.argv[2])console.log(h.padEnd(11),'plus grand pas',pas.toFixed(2),'durée',vus.length);
}
let proche=[9];
for(const a of ids)for(const b of ids)if(a<b){let d=0;for(let i=0;i<9;i++)for(let k=0;k<14;k++)d+=Math.hypot(...[0,1].map(c=>gestes[a][i][k][c]-gestes[b][i][k][c]))/126;if(d<proche[0])proche=[d,a,b]}
assert(proche[0]>.2,'Deux doubles sauts se ressemblent '+proche);
console.log('Doubles sauts OK • onze gestes, le plus petit écart est de '+proche[0].toFixed(2)+' entre '+proche.slice(1).map(i=>roster[i]?.name||'CHIMÈRE-09').join(' et '));
