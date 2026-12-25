'use strict';
// Chimère-09 : chaque athlète peut le battre à toutes les intensités, chacun de ses coups touche et s'évite, ses phases s'enchaînent.
const fs=require('node:fs'),assert=require('node:assert/strict');
const L=new Function(['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs'),'chimere/combat'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+`;setFeel('ultimate');return {Duel,chimera,cpu,mindOf,neutral,books,BOSS}`)(),{BOSS}=L;
const make=(id,boss,seed=7,o={})=>new L.Duel([id,BOSS],17,1,1.5,{size:2,minutes:0,stocks:3,clever:true,seed,mods:[{},L.chimera.mods],boss,...o});
const step=(g,skill,seen)=>{
 const {level}=g;g.level=skill;Object.assign(L.mindOf(g,g.ps[0]),{row:0,calm:0});const u=g.stop&&g.ps[0].u||L.cpu(g,g.ps[0],g.ps[1]);g.level=level;g.tick([u]);
 for(const e of g.events)seen[e.type]=(seen[e.type]||0)+1;
 for(const p of g.ps)for(const k of ['x','y','vx','vy','hp'])assert(Number.isFinite(p[k]),k+' '+p[k]);
};
// 1. Combats entiers : ordinateur du jeu contre boss. Peu d'intensité pour un joueur moyen, beaucoup pour le meilleur niveau.
// Un joueur ne laisse pas souffler le boss : le répit de l'ordinateur (breathe, ai/cerveau.js) est coupé ici.
// 1.15 : la force de l'ancien Sportif, pour que l'étalon reste le même depuis que Sportif est adouci (ease, ai/profils.js).
const rate={};
for(const [I,skill] of [[0,1.15],[5,2],[10,3]]){let won=0;const beaten=new Set();
 for(let id=0;id<BOSS;id++)for(let s=0;s<3;s++){const g=make(id,{intensity:I},100*s+id),seen={};let n=0;while(g.winner<0&&n++<36000)step(g,skill,seen);
  assert(g.winner>=0,'combat fini : '+id+' à '+I);if(g.winner===0){won++;beaten.add(id);assert(seen.overload===1&&seen.fall===1&&g.boss.fallen,'une surcharge, une fin')}}
 rate[I]=won/(3*BOSS);assert(beaten.size>=8,'battu par presque tous à '+I+' : '+[...beaten]);
}
console.log('victoires des joueurs, intensités 0 · 5 · 10 :',Object.values(rate).map(x=>x.toFixed(2)).join(' · '));
assert(rate[0]>.8&&rate[5]>.6&&rate[10]>.5);
// 2. Chaque attaque, répétée seule, finit par toucher une cible immobile ou qui saute, et laisse une vraie récupération.
for(const key of ['jab','side','up','down','dash','heavy','heavyU','heavyD','airF','airB','airU','airD','special','ballK','ballC','ballO','ballI','specialF','specialU','grab','nine','collapse','extinct','replica','geyser','ult']){
 let hurt=0;for(let s=0;s<4&&!hurt;s++){const g=make([0,4,8,3][s],{intensity:5,phase:2,only:key},s+5);g.ps[0].x=[-1,1.6,-4,3][s];for(let t=0;t<1500&&!hurt;t++){g.tick([{...L.neutral(),jump:s>1&&t%60<12}]);hurt=g.ps[0].hp||g.ps[0].lives<3}}
 assert(hurt,key+' touche');if(L.books[BOSS][key]&&!/^(jab|special|ball|air)/.test(key))assert(L.books[BOSS][key].recovery>=14,key+' se punit');
}
// 3. Noyau ouvert : dégâts × 1,5 ; assez de coups, et il tombe à genoux.
{const lose=core=>{const g=make(0,{intensity:5,idle:true});g.boss.core=core;const was=g.boss.hp;g.hit(g.ps[0],g.ps[1],{...L.books[0].side,key:'side'},1,0,false);return was-g.boss.hp};
 const plain=lose(0),open=lose(90);assert(Math.abs(open/plain-1.5)<.08,'noyau × '+open/plain);
 const g=make(0,{intensity:5,idle:true});let n=0;while(!g.boss.rupture&&n++<20){g.boss.core=90;g.ps[1].x=g.ps[0].x+1.5;g.hit(g.ps[0],g.ps[1],{...L.books[0].heavy,key:'heavy'},1,0,false)}assert(g.boss.rupture>0,'rupture')}
// 4. Sans intelligence, il ne fait rien ; sans règle de boss, c'est un combattant ordinaire à trois vies.
{const g=make(2,{intensity:5,idle:true});for(let t=0;t<600;t++)g.tick([L.neutral()]);assert.equal(g.ps[0].hp,0);
 for(let stage=0;stage<17;stage++)for(const ids of [[BOSS,stage%BOSS],[stage%BOSS,BOSS]]){const v=new L.Duel(ids,stage,1,2,{seed:stage,minutes:1,stocks:3,clever:true,mods:ids.map(i=>i===BOSS?{size:.85}:{})});assert(!v.boss&&v.ps.every(p=>p.lives===3));for(let t=0;t<1500&&v.winner<0;t++){v.tick([L.cpu(v,v.ps[0],v.ps[1])]);for(const p of v.ps)assert(Number.isFinite(p.x+p.y+p.hp),'terrain '+stage)}}}
console.log('Chimère-09 ok');
