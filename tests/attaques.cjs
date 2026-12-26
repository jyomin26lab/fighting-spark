'use strict';
// Le moteur des attaques (attaques.js) : chaque coup normal est dessiné, la pose de contact est atteinte à l'instant exact du coup, et rien ne saute ensuite.
const assert=require('node:assert/strict');global.window=global;require('../attaques.js');
const {GESTES,P,jouer,FOUET,SUITE,CORPS}=attaques,normaux='jab,jab2,jab3,side,up,down,dash,heavy,heavyU,heavyD,air,airF,airB,airU,airD'.split(',');
for(const courbe of [FOUET,SUITE,CORPS]){assert.equal(courbe(0),0);assert.equal(courbe(1),1);for(let k=0;k<1;k+=.01)assert(courbe(k+.01)>=courbe(k),'une courbe recule')}
const garde=P(0,1.05,.2,1,[.5,1.5],[.3,1.4],[.35,.119],[-.35,.119]),prep=12,active=8,recovery=24,membres=q=>[...q.h,...q.f];
let n=0;
GESTES.forEach((coups,id)=>{
 for(const k of normaux)assert(coups[k],id+' '+k+' : pas dessiné');
 for(const [k,g] of Object.entries(coups)){
  const at=t=>jouer(g,garde,garde,{t,prep,active,recovery,snap:3,arme:5,over:0}),but=Array.isArray(g.c)?g.c[0]:g.c,nom=id+' '+k;n++;
  membres(at(prep)).forEach((v,i)=>assert(Math.hypot(...v.map((x,j)=>x-membres(but)[i][j]))<.4,nom+' : contact manqué, membre '+i));
  let avant=at(prep+active);
  for(let t=prep+active+1;t<=prep+active+recovery;t++){const q=at(t);membres(q).forEach((v,i)=>{assert(v.every(Number.isFinite),nom);assert(Math.hypot(...v.map((x,j)=>x-membres(avant)[i][j]))<1,nom+' : saut au retour, membre '+i+', image '+t)});avant=q}
  membres(avant).forEach((v,i)=>assert(Math.hypot(...v.map((x,j)=>x-membres(garde)[i][j]))<.05,nom+' : garde non retrouvée, membre '+i));
  // Un corps qui fait un tour emmène ses jambes : si le buste tourne seul (yaw), les pieds tournent aussi. Sinon, le tour s'écrit avec v.
  let yaw=0,pied=0,q0=at(prep);const cap=q=>Math.atan2(q.f[0][2],q.f[0][0]-q.x);
  for(let t=prep+1;t<prep+active;t++){const q=at(t),d=cap(q)-cap(q0);yaw+=q.yaw-q0.yaw;pied+=Math.atan2(Math.sin(d),Math.cos(d));q0=q}
  assert(Math.abs(yaw)<2.6||Math.abs(pied)>2.6,nom+' : le buste tourne sans les jambes');
 }
});
console.log('Attaques OK • '+n+' coups dessinés, contacts à l’heure, retours continus');
