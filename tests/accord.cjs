// Deux disciplines dans un même duel (Histoire, chapitre 10) : le geste emprunté part, rend la main, et rien ne casse quelle que soit la paire.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {Duel}=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(x=>fs.readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n')+';return {Duel}')();
const partie=(a,b,plus)=>{const g=new Duel([a,3],0,0,1,{size:0,stocks:3,accord:{sien:{id:a},autre:{id:b},...plus}});g.ps[0].x=-1.2;g.ps[1].x=1.2;return g},rien={x:0,y:0},seul=[];
// Brouillé : le premier spécial est celui de l'autre ; ensuite, le joueur retrouve sa discipline.
{const g=partie(1,6,{cuirasse:3}),p=g.ps[0];g.tick([{x:0,y:1,special:true},rien]);for(let i=0;i<8&&!p.act;i++)g.tick([rien,rien]);assert.equal(p.id,6);for(let i=0;i<300&&p.id!==1;i++)g.tick([rien,rien]);assert.equal(p.id,1,'la discipline ne revient pas')}
// Seul le geste emprunté entame le brouilleur.
{const g=partie(1,6,{cuirasse:3}),[p,q]=g.ps,m={name:'x',damage:5,base:.2,growth:0,kind:'strike',angle:40};g.hit(p,q,m,1,0,false);assert.equal(g.accord.cuirasse,3);const faible=q.knock;p.id=6;p.act={key:'special',m,t:0};g.hit(p,q,m,1,0,false);assert.equal(g.accord.cuirasse,2);assert(q.knock>faible*2)}
// Libre : son spécial, puis l'autre dans la foulée.
for(let a=0;a<10;a++)for(const x of [-3,-1.2]){const b=a===6?1:6,g=partie(a,b,{libre:true}),p=g.ps[0],vus=new Set();p.x=x;for(let i=0;i<150;i++){g.tick([i%6?rien:{x:0,y:1,special:true},rien]);if(p.act?.key.startsWith('special'))vus.add(p.id)}if(x===-3)assert.deepEqual([...vus],[a,b],'enchaînement '+a);else if(vus.size<2)seul.push(a)}
// Toutes les paires, commandes au hasard, deux façons.
let s=7;const h=()=>(s=Math.imul(s,1103515245)+12345>>>0)/4294967296,K=['special','special','light','heavy','jump','guard','grab'];
for(let a=0;a<10;a++)for(let b=0;b<9;b++)if(a!==b)for(const libre of [true,false]){const g=partie(a,b,{libre,cuirasse:libre?0:3});for(let i=0;i<900&&g.winner<0;i++){const u=()=>i%5?rien:{x:Math.round(h()*2-1),y:Math.round(h()*2-1),[K[Math.floor(h()*K.length)]]:true};g.tick([u(),u()]);for(const p of g.ps)assert(Number.isFinite(p.x+p.y+p.hp),a+'+'+b)}}
// Une technique apprise chez un coach : seule sa direction change de discipline, l'Ultime compris, et la sienne revient dès le geste fini.
const D=[{},{x:1},{y:1},{y:-1}],emprunt=(a,b,n)=>{const g=new Duel([a,3],0,0,1,{size:0,stocks:9,emprunts:{sien:{id:a},gestes:[0,1,2,3,4].map(k=>n.includes(k)?{id:b}:null)}});g.ps[0].x=-.6;g.ps[1].x=.6;return g};
for(let a=0;a<11;a++)for(let b=0;b<11;b++)if(a!==b)for(let n=0;n<5;n++)for(const k of [n,(n+1)%4]){
 const g=emprunt(a,b,[n]),p=g.ps[0],nom='discipline '+a+', geste '+n+' de '+b+', commande '+k;p.meter=100;g.ps[1].hp=30;for(let i=0;i<20;i++)g.tick([rien,rien]);g.tick([k===4?{...rien,ult:true}:{...rien,...D[k],special:true},rien]);let vu=p.act&&p.id;for(let i=0;i<12&&!vu&&vu!==0;i++){g.tick([rien,rien]);vu=p.act&&p.id}
 assert.equal(vu,k===n?b:a,nom);for(let i=0;i<420&&(p.id!==a||p.act||p.hold);i++)g.tick([rien,rien]);assert.equal(p.id,a,nom+' : la discipline ne revient pas')}
for(let a=0;a<11;a++)for(let b=0;b<11;b++)if(a!==b)for(const n of [[0,1,2,3,4],[(a+b)%4]]){const g=emprunt(a,b,n);for(let i=0;i<600&&g.winner<0;i++){if(i%200===0)g.ps[0].meter=100;const u=()=>i%5?rien:{x:Math.round(h()*2-1),y:Math.round(h()*2-1),[[...K,'ult'][Math.floor(h()*8)]]:true};g.tick([u(),u()]);for(const p of g.ps)assert(Number.isFinite(p.x+p.y+p.hp),a+'+'+b)}}
// Ce que le geste emprunté laisse derrière lui (lotus, gravats) vit sa vie quand le joueur a retrouvé sa discipline, puis disparaît.
for(const b of [9,10]){const g=emprunt(0,b,[3]),p=g.ps[0];p.x=-6;for(let i=0;i<20;i++)g.tick([rien,rien]);g.tick([{...rien,y:-1,special:true},rien]);let vu=0;for(let i=0;i<1500;i++){const avant=g.things.map(o=>[o,o.age]);g.tick([rien,rien]);if(p.id===0&&!g.stop)for(const [o,n] of avant)if(!o.dead){assert.equal(o.age,n+1,b+' : '+o.kind+' figé');vu++}}assert(vu&&!g.things.length,b+' : reste '+g.things.map(o=>o.kind))}
console.log('Accord OK • 110 paires × 2, cinq gestes empruntés un par un'+(seul.length?' ; au contact, pas d’enchaînement pour '+seul:''));
