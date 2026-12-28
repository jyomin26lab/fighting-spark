// Alessia : ses techniques, son mur, sa bille, et ce qui se passe quand on les contrarie. node tests/alessia.cjs
const fs=require('fs'),assert=require('assert');
const {Duel,alessia,books,BOSS}=new Function(['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs'),'chimere/combat'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+'\nreturn {Duel,alessia,books,BOSS}')();
const rien={x:0,y:0},at=(a,b,k)=>f=>f>=a&&f<=b?{...rien,...k}:rien;
function run(keys,o={}){
 const ids=[10,o.foe??4],g=new Duel(ids,o.stage??2,0),[p,q]=g.ps,ev=[];p.x=o.x??-2;q.x=o.x2??1.5;Object.assign(p,o.p);Object.assign(q,o.q);
 for(let f=0;f<(o.n??160);f++){o.chaque?.(f,g);g.tick([keys(f,g),o.k2?.(f,g)||rien]);for(const e of g.events)ev.push({...e,f});for(const p of g.ps)assert(Number.isFinite(p.x+p.y+p.vx+p.vy+p.hp))}
 return {g,p:g.ps[0],q:g.ps[1],ev,vu:t=>ev.filter(e=>e.type===t)};
}
const special=at(2,4,{special:1}),mur=at(2,4,{y:-1,special:1});
assert.equal(BOSS,11);
// Chaque coup du guide touche à sa portée.
for(const [nom,keys,o,signe] of [
 ['Bille',special,{x2:2},'bille'],['Pique ancrée',at(2,4,{x:1,special:1}),{x2:-.4},'ancre'],['Ruban d’envol',at(2,4,{y:1,special:1}),{x2:-1.2},'ruban'],['Fresque',mur,{x2:.6},'fresque'],
 ['Perspective',at(2,4,{x:1,heavy:1}),{x2:1}],['Coupole',at(2,4,{y:1,heavy:1}),{x2:-.8},'coupole'],['Première Couche',at(2,4,{y:-1,heavy:1}),{x2:0},'vague'],
 ...[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>['Projection '+[x,y],f=>f>1&&f<5?{...rien,grab:1}:f>20?{x,y}:rien,{x2:-.8,n:110}])]){
 const r=run(keys,{n:200,...o});assert(r.q.hp>0,nom+' : aucun dégât');if(signe)assert(r.vu(signe).length,nom+' : événement '+signe);assert(!r.g.things.length,nom+' : il reste '+r.g.things.map(o=>o.kind));
}
// La bille rebondit une fois, puis frappe plus fort.
{const pres=run(special,{x2:1}),loin=run(special,{x2:4.6});assert.equal(pres.vu('bond').length,0);assert.equal(loin.vu('bond').length,1);assert(loin.q.hp>pres.q.hp,'le rebond doit frapper plus fort : '+[pres.q.hp,loin.q.hp])}
// Une seule bille à la fois.
{let plus=0;run(f=>f%40<3?{...rien,special:1}:rien,{x2:12,n:200,chaque:(f,g)=>plus=Math.max(plus,g.things.filter(o=>o.kind==='bille').length)});assert.equal(plus,1)}
// Le mur : un coup de face ne passe pas, un coup dans le dos ou une prise passent.
{const r=run(mur,{x2:0,k2:at(12,14,{light:1}),q:{face:-1},n:26});assert(r.vu('pierre').length,'le mur devait encaisser');assert.equal(r.p.hp,0)}
{const r=run(mur,{x2:-3.1,k2:at(12,14,{light:1}),q:{face:1},n:40});assert(r.p.hp>0,'le dos est à découvert')}
// La cible clouée ne bouge pas, puis part.
{const r=run(at(2,4,{x:1,special:1}),{x2:-.4,n:120});const a=r.vu('ancre')[0];assert(a);assert(r.vu('hit').some(e=>e.f>a.f+20),'les deux pieds arrivent après la montée')}
// La pointe frappe plus fort que le manche.
{const d=x2=>run(at(2,4,{x:1,light:1}),{x2}).q.hp,l=[-1,-.5,0,.4,.7].map(d);assert(Math.max(...l)>l.find(v=>v),'pointe : '+l)}
// Le ruban la ramène de loin, une fois par saut.
{const r=run(at(2,4,{y:1,special:1}),{x2:9,n:40});assert(Math.max(...[r.p.y])>=0);let haut=0;run(at(2,4,{y:1,special:1}),{x2:9,n:60,chaque:(f,g)=>haut=Math.max(haut,g.ps[0].y)});assert(haut>4&&haut<6.5,'envol : '+haut)}
// Deux Alessia, mêmes commandes : mêmes dégâts, quel que soit le côté.
for(const keys of [special,mur,at(2,4,{x:0,light:1}),at(2,4,{y:-1,heavy:1})]){const r=run(keys,{foe:10,x:-1,x2:1,p:{face:1},q:{face:-1},k2:keys});assert.equal(r.p.hp,r.q.hp,'miroir')}
console.log('Alessia : coups, bille, mur, prises et ruban vérifiés');
