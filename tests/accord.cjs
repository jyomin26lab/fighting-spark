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
console.log('Accord OK • 90 paires × 2'+(seul.length?' ; au contact, pas d’enchaînement pour '+seul:''));
