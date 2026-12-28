// Ultimes : le début est intouchable, la fin de la préparation ne l'est plus, et la portée dessinée au sol est la vraie. node tests/ultime.cjs
const fs=require('fs'),assert=require('assert');
const {Duel,neutral,feel,ultReach}=new Function(['moves','chimere/fiche','techniques','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel','venus/combat','alessia/combat','chimere/combat'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8').replace(/^'use strict';/,'')).join('\n')+';return {Duel,neutral,feel,ultReach}')();
// La borne dessinée est celle de l'adversaire touché de plus loin : tous sont essayés, un corps refait ne peut plus la fausser. Le ballon de Téo passe plus ou moins loin selon la taille adverse : Venus, taille moyenne, sert de mesure.
const cibles=id=>id===2?[8]:[0,1,2,3,4,5,6,7,8,9].filter(a=>a!==id);
function launch(id,dx,rival=cibles(id)[0]){
 const g=new Duel([id,rival],0,0),[p,q]=g.ps;g.map={...g.map,edge:40,shelves:[],ground:[]};
 p.x=p.y=q.y=0;q.x=dx;p.face=1;p.meter=100;g.start(p,'ult');return {g,p,q};
}
const step=g=>g.tick([neutral(),neutral()]);
const touches=(id,dx)=>cibles(id).some(a=>{const {g,q}=launch(id,dx,a);for(let i=0;i<140;i++){step(g);if(q.held||q.hp)return true}return false});
for(let id=0;id<11;id++){
 const {g,p}=launch(id,20);let safe=0;
 assert(p.act.m.prep>feel.ultInv+2,id+' : aucun moment pour le contrer');
 while(g.stop){assert(p.inv,id+' : touchable pendant l’annonce');step(g)}
 while(p.inv&&p.act.t<p.act.m.prep){safe++;step(g)}
 // Mako plonge : il reste intouchable jusqu'au jaillissement.
 if(id===7)assert(safe>=feel.ultInv);else assert(Math.abs(safe-feel.ultInv)<=1,id+' : intouchable '+safe+' pas');
 const [back,front]=ultReach[id];
 if(id===7){assert(touches(id,6));continue}
 assert(touches(id,front-.4)&&!touches(id,front+.4),id+' : borne avant');
 assert(back?touches(id,back+.4)&&!touches(id,back-.4):!touches(id,-1.6),id+' : borne arrière');
}
console.log('Ultimes : départ intouchable et portées exactes pour les onze athlètes.');
