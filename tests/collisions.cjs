'use strict';
// Collisions, réactions, chutes et relevées, dans le vrai moteur sous ULTIMATE FEEL.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {bakeAll,file}=require('../silhouettes.cjs'); // installe THREE et makeAthlete
const read=f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8');
const L=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs')].map(read).join('\n')+`;setFeel('ultimate');
 return {Duel,cpu,roster,books,maps,feel,setFeel,silhouettes,hurtVolumes,hitVolumes,touching,strikeContact,active,bakeBody,pushWidth,wakeOptions,animOf,floorsOf,setCustom:v=>{feelCustom=v;setFeel('custom')}}`)();
const {Duel,cpu,roster,books,feel,hurtVolumes}=L,u=(x=0,y=0,k)=>({x,y,...(k?{[k]:true}:{})}),none=()=>u();
const low=v=>Math.min(...v.map(c=>Math.min(c.y1,c.y2)-c.r)),high=v=>Math.max(...v.map(c=>Math.max(c.y1,c.y2)+c.r)),span=v=>Math.max(...v.map(c=>Math.max(c.x1,c.x2)+c.r))-Math.min(...v.map(c=>Math.min(c.x1,c.x2)-c.r));
function pair(a,b,gap=1.15,stage=0,hp=0){const g=new Duel([a,b],stage,0,1,{minutes:0}),[p,q]=g.ps;p.x=-gap/2;q.x=gap/2;p.face=1;q.face=-1;q.hp=hp;return [g,p,q]}
function play(g,n,a=none,b=none){const log=[];for(let t=0;t<n;t++){g.tick([a(t),b(t)]);log.push(...g.events.map(e=>({t,...e})))}return log}
const once=(k,x=0,y=0)=>t=>t?u():u(x,y,k),ok=(n,s)=>console.log(String(n).padStart(2),s);

// 0. Le relevé des squelettes correspond aux modèles et aux poses actuels.
{const now=bakeAll();global.feel=feel;assert.equal(file(now).length,fs.readFileSync(__dirname+'/../silhouettes-data.js','utf8').length,'relancer node silhouettes.cjs');
 assert.deepEqual(JSON.parse(JSON.stringify(now)),L.silhouettes,'silhouettes-data.js est périmé : node silhouettes.cjs')}
ok(0,'silhouettes à jour');

// 1. Chaque jab touche un adversaire immobile, quelle que soit sa taille, à toute distance de corps à corps.
for(const a of roster)for(const b of roster)for(const gap of [.6,1,1.5]){const [g,p,q]=pair(a.id,b.id,gap);play(g,12,once('light'));assert(q.hp>0,`jab de ${a.name} sur ${b.name} à ${gap}`)}
ok(1,'jab : 81 duels, trois distances, aucun raté');

// 2. La série complète passe à 0, 60 et 150 %. La cible reste à portée, l'attaquant reste sur place, le dernier coup projette.
for(const {id,name} of roster)for(const hp of [0,60,150]){
 const [g,p,q]=pair(id,1,1.15,0,hp),x=p.x;let far=0;
 for(let t=0;t<60&&g.stats[0].hits<3;t++){g.tick([u(0,0,t%2||g.stats[0].hits>2?null:'light'),u()]);if(g.stats[0].hits<3)far=Math.max(far,q.x-p.x)}
 assert.equal(g.stats[0].hits,3,name+' série à '+hp);assert(far<1.75,name+' cible trop loin '+far);assert(Math.abs(p.x-x)<.25,name+' glisse de '+(p.x-x));
 const out=q.x;play(g,40);assert(q.x-out>.5,name+' le dernier jab ne projette pas');
}
ok(2,'série de jabs : 3 sur 3, attaquant stable, cible gardée puis projetée');

// 2 bis. Dix jabs dans le vide ne déplacent personne.
for(const {id,name} of roster){const [g,p]=pair(id,1,9),x=p.x;play(g,260,t=>u(0,0,t%26?null:'light'));assert(Math.abs(p.x-x)<.02,name+' dérive '+(p.x-x))}

// 3. Le plus petit et le plus grand se touchent avec toutes leurs attaques au sol.
{const tall=roster.map(f=>L.silhouettes[f.id].h),big=tall.indexOf(Math.max(...tall)),small=tall.indexOf(Math.min(...tall));
 for(const [a,b] of [[big,small],[small,big]])for(const key of ['jab','side','down','heavy','heavyD','dash']){
  const [g,p,q]=pair(a,b,1.2);g.start(p,key);play(g,books[a][key].prep+books[a][key].active+2);assert(q.hp>0,`${key} de ${roster[a].name} sur ${roster[b].name}`)}
 ok(3,roster[big].name+' et '+roster[small].name+' se touchent avec tous leurs coups au sol')}

// 4. Un corps qui traverse un coup circulaire en un seul pas est touché ; à travers un aérien en mouvement aussi.
{const [g,p,q]=pair(6,1,5);g.start(p,'heavy');p.act.t=p.act.m.prep+1;q.lastX=p.x-2.5;assert(L.strikeContact(p,q),'balayage');assert(!L.strikeContact(p,{...q,lastX:q.x}),'fantôme')}
for(const {id,name} of roster){const [g,p,q]=pair(id,1,2.6);Object.assign(p,{y:.9,ground:false,vx:.12,vy:.05});g.start(p,'airF');play(g,26,()=>u(1));assert(q.hp>0,name+' aérien en mouvement')}
ok(4,'coup circulaire balayé, aérien en mouvement');

// 5. Hors de portée : rien. Au-delà de la portée mesurée plus une marge, aucun coup au sol ne touche.
for(const {id,name} of roster)for(const key of ['jab','jab2','jab3','side','up','down']){
 // Portée relevée pendant un coup dans le vide, élan compris (le tacle de Téo glisse).
 const [g,p,q]=pair(id,1,1);p.x=0;q.x=9;let reach=0;g.start(p,key);
 while(p.act){if(L.active(p.act))reach=Math.max(reach,...L.hitVolumes(p).map(v=>Math.max(v.x1,v.x2)+v.r));g.tick([u(),u()])}
 const front=Math.max(...hurtVolumes({...q,x:0,face:-1}).map(v=>-Math.min(v.x1,v.x2)+v.r)),gap=reach+front+.35;
 const [h,a,b]=pair(id,1,gap);h.start(a,key);play(h,30);assert.equal(b.hp,0,`${key} de ${name} touche à ${gap.toFixed(2)}`);
}
ok(5,'aucun coup au sol ne touche au-delà de sa portée visible');

// 6. Plusieurs volumes, un seul impact par phase : la somme des dégâts reste celle du coup.
for(const {id,name} of roster)for(const [key,m] of Object.entries(books[id])){
 if(!/^(jab|side|up|down|dash|heavy|air)/.test(key)||id===2&&/^air[BD]$/.test(key))continue;
 const [g,p,q]=pair(id,4,.8);if(key.startsWith('air')){p.y=q.y=3;p.ground=q.ground=false}g.start(p,key);const log=play(g,m.prep+m.active+8).filter(e=>e.type==='hit'&&e.source===id);
 assert(log.length<=(m.impacts?.length||1),`${name} ${key} : ${log.length} impacts`);assert(q.hp<=Math.round(m.damage*1.2)+1,`${name} ${key} : ${q.hp} dégâts pour ${m.damage}`);
}
ok(6,'un impact par phase et par cible');

// Projette une cible vers le sol à la vitesse voulue, en culbute.
function drop(v,{spin=.4,id=1,tech=()=>u(),stage=0,trapdoor=false}={}){
 const [g,p,q]=pair(0,id,8,stage);Object.assign(q,{y:v*.5+.02,vy:-v,vx:.05,ground:false,stun:30,flung:1,tumble:true,spin,trapdoor});return [g,q,play(g,2,none,tech)];
}
// 7. Impact au sol : amorti, mise au sol, rebond, extrême. Le nombre de rebonds est limité.
{const soft=drop(.1);assert(!soft[1].down&&!soft[1].tumble&&soft[1].ground,'impact faible sur les pieds');
 const mid=drop(.3);assert(mid[1].down&&mid[2].some(e=>e.type==='slam'&&e.power===0),'mise au sol');
 const [g,q,log]=drop(.5);assert(log.some(e=>e.type==='slam'&&e.power===1)&&q.vy>0&&!q.down,'rebond');
 const more=play(g,80);assert.equal(more.filter(e=>e.type==='slam').length,1,'un seul rebond');assert(q.down,'au sol après le rebond');
 assert(drop(.8)[2].some(e=>e.type==='slam'&&e.power===2),'impact extrême')}
ok(7,'impacts au sol : amorti, chute, rebond, extrême');

// 8. Sur le dos ou sur le ventre selon la rotation. Le corps est horizontal, bas, et ne traverse pas le sol.
for(const {id,name} of roster)for(const [spin,side] of [[1.3,'supine'],[-1.3,'prone']]){
 const [g,q]=drop(.3,{spin,id});assert.equal(q.down?.side,side,name);play(g,6);const v=hurtVolumes(q),stand=hurtVolumes({...q,down:null,stun:0,anim:'idle'});
 assert(high(v)-q.y<Math.max(1.35,(high(stand)-q.y)*.72),`${name} ${side} trop haut ${(high(v)-q.y).toFixed(2)}`);assert(low(v)-q.y>-.3,name+' dans le sol');
 assert(span(v)>(high(v)-low(v))*1.05,name+' '+side+' pas allongé');
}
ok(8,'ventre et dos : zone horizontale au ras du sol');

// 9. Les relevées : sur place, roulades, attaque, et d'office au bout du délai. Aucune n'est intouchable jusqu'au bout.
const lie=(id,side='supine')=>{const [g,q]=drop(.3,{id,spin:side==='supine'?1:-1});assert(q.down);play(g,feel.downMin);return [g,q]};
for(const {id,name} of roster)for(const side of ['supine','prone']){
 for(const [cmd,key] of [[u(0,1),'rise'],[u(1),'riseroll'],[u(-1),'riseroll'],[u(0,0,'light'),'getup']]){
  const [g,q]=lie(id,side),x=q.x;let bare=0;play(g,2,none,()=>cmd);assert.equal(q.act?.key,key,`${name} ${key}`);
  for(let t=0;t<90&&q.act;t++){g.tick([u(),u()]);bare+=!q.inv}
  assert(!q.act&&!q.down&&q.ground&&!q.stun,name+' debout');assert(bare>=3,`${name} ${key} toujours intouchable`);
  if(key==='riseroll')assert(Math.sign(q.x-x)===cmd.x&&Math.abs(q.x-x)>1,`${name} roulade ${(q.x-x).toFixed(2)}`);else assert(Math.abs(q.x-x)<.5,`${name} ${key} glisse ${(q.x-x).toFixed(2)}`);
 }
 const [g,q]=lie(id,side);play(g,feel.downMax+4);assert(q.act?.key==='rise'||!q.down,name+' relevée automatique');
}
for(const {id,name} of roster)for(const s of [-1,1]){const [g,q]=lie(id);g.ps[0].x=q.x+s*1.2;play(g,30,none,t=>t<2?u(0,0,'light'):u());assert(g.ps[0].hp>0,name+' attaque de relevée '+(s>0?'devant':'derrière'))}
ok(9,'relevées : place, roulades, attaque des deux côtés, automatique');

// 10. Rattrapage : dans la fenêtre il passe, hors de la fenêtre il échoue, marteler ne suffit pas.
{const fall=(press,vy=.1)=>{const [g,p,q]=pair(0,1,8);g.map={...g.map,shelves:[]};Object.assign(q,{y:9,vy,vx:.03,ground:false,stun:200,flung:1,tumble:true,spin:.5});
  let land=-1;for(let t=0;t<120&&land<0;t++){g.tick([u(),press(t)]);if(q.ground||q.down||q.act||q.bounced)land=t}return [q,land,g]};
 const land=fall(none)[1];assert(land>30,'chute '+land);
 const key=t=>fall(k=>k===t?u(0,0,'guard'):u())[0].act?.key;assert.equal(key(land-3),'tech');assert.equal(fall(k=>k>=land-3?u(1,0,k===land-3?'guard':null):u())[0].act?.key,'techroll');
 assert.equal(key(land-feel.techWindow-4),undefined,'trop tôt');const late=fall(k=>k===land-feel.techWindow-4?u(0,0,'guard'):u());play(late[2],60);assert(late[0].down?.missed!==false||late[0].bounced,'raté');
 let saved=0;for(let o=0;o<48;o++)saved+=/^tech/.test(fall(k=>k%6<3?u(0,0,'guard'):u(),-.35+o*.014)[0].act?.key||'');assert(saved<40&&saved>0,'marteler réussit '+saved+'/48');
 ok(10,'rattrapage au sol : réussi, roulé, manqué ; en martelant '+saved+' fois sur 48')}

// 11. Rattrapage contre un mur, sur un terrain qui en a.
{let done=false;L.maps.forEach((_,stage)=>{const g=new Duel([0,1],stage,0,1,{minutes:0}),walls=g.map.walls;if(done||!walls)return;
  for(const s of [-1,1])for(const y of [1,2,3]){const h=new Duel([0,1],stage,0,1,{minutes:0}),q=h.ps[1];Object.assign(q,{x:0,y,vx:s*.7,rx:s*.7,vy:.1,ry:.1,ground:false,stun:90,flung:1,tumble:true});
   for(let t=0;t<90&&!done;t++){const near=Math.abs(q.x)>8&&!q.techLock;h.tick([u(),u(0,0,near?'guard':null)]);if(!q.tumble&&!q.stun&&q.inv&&!q.ground&&Math.abs(q.x)>3)done=true}}});
 assert(done,'aucun rattrapage au mur');ok(11,'rattrapage au mur')}

// 12. À terre : les coups hauts passent au-dessus, les coups bas touchent, et le verrouillage est limité.
{let over=[],under=0;const strike=(id,key)=>{const h=new Duel([id,1],0,0,1,{minutes:0}),[a,b]=h.ps;Object.assign(b,{x:.6,down:{side:'supine',t:0,locks:0,from:1}});Object.assign(a,{x:-.6,face:1});h.start(a,key);play(h,books[id][key].prep+books[id][key].active+2);return b.hp>0};
 for(const {id,name} of roster){under+=strike(id,'down');for(const key of ['jab','side','up','heavy','heavyU'])if(!strike(id,key))over.push(name+' '+key)}
 assert.equal(under,roster.length,'les coups bas touchent un corps allongé');assert(over.length>=5,'des coups hauts passent au-dessus : '+over);
 const h=new Duel([5,1],0,0,1,{minutes:0}),[a,b]=h.ps;Object.assign(b,{x:.5,down:{side:'supine',t:0,locks:0,from:1}});let locks=0,stuck=0;
 for(let t=0;t<240;t++){a.x=b.x-1;a.face=1;if(!a.act&&!a.lag)h.start(a,'down');h.tick([u(),u()]);locks+=h.events.filter(e=>e.lock).length;stuck=b.down?stuck+1:0;assert(stuck<=feel.downMax+30)}
 assert(locks<=feel.locks+4,'verrous '+locks);ok(12,'au sol : tous les coups bas touchent, passent au-dessus : '+over.join(', '))}

// 13. Croche-pied à 0 %, et une projection vers le haut permet de poursuivre.
for(const id of [1,2,4,8]){const [g,p,q]=pair(id,0,1.1);g.start(p,'down');let fell=false;for(let t=0;t<50;t++){g.tick([u(),u()]);fell||=!!q.down}assert(fell,roster[id].name+' ne fait pas tomber')}
for(const {id,name} of roster){const [g,p,q]=pair(id,4,.9,0,30);g.start(p,'up');play(g,26);assert(q.y>.8&&Math.abs(q.x-p.x)<2,`${name} montante : cible à ${(q.x-p.x).toFixed(1)}, ${q.y.toFixed(1)}`)}
ok(13,'croche-pied à 0 %, montante qui garde la cible au-dessus');

// 14. Corps contre corps : pas de superposition durable, pas de tremblement, l'esquive traverse.
{const [g,p,q]=pair(3,5,.1);play(g,60);const need=L.pushWidth(p)+L.pushWidth(q);assert(Math.abs(q.x-p.x)>need*.9,'superposés '+(q.x-p.x));const x=q.x;play(g,60);assert(Math.abs(q.x-x)<.002,'tremblement');
 const [h,a,b]=pair(1,3,1.3);play(h,40,t=>t<4?u(1,0,'guard'):u());assert(a.x>b.x,'esquive à travers')}
ok(14,'poussée des corps');

// 15. Proportions extrêmes : le corps relevé de nouveau est touché là où il est, et frappe à sa portée.
{global.morphology??=window.morphology;const bake=m=>L.bakeBody(0,makeAthlete(0,false,{...window.morphology.get(0),...m}));const was=L.silhouettes[0],tops=[];
 for(const m of [{height:.6,width:.6,head:1.6},{height:1.5,width:1.6,upper:1.5,fore:1.5,thigh:1.5,calf:1.5}]){
  L.silhouettes[0]=bake(m);const [g,p,q]=pair(1,0,1.1);tops.push(high(hurtVolumes(q)));play(g,12,once('light'));assert(q.hp>0,'jab sur un corps extrême');
  const [h,a,b]=pair(0,1,1.1);play(h,12,once('light'));assert(b.hp>0,'jab d’un corps extrême');assert(high(hurtVolumes(a))>0&&Number.isFinite(span(hurtVolumes(a))))}
 L.silhouettes[0]=was;assert(tops[1]>tops[0]*1.8,'la zone suit la taille '+tops.map(n=>n.toFixed(2)));ok(15,'proportions extrêmes : hauteur touchable '+tops.map(n=>n.toFixed(2)).join(' et '))}

// 16. Le débogage n'influence pas le duel, et le résultat ne dépend pas du rythme d'affichage (le duel avance par pas fixes).
{const run=(boxes,batch)=>{const g=new Duel([4,6],3,0,1,{seed:9,minutes:1});g.boxes=boxes;let s='',left=1200;while(left>0){for(let i=0;i<batch&&left>0;i++,left--)g.tick([cpu(g,g.ps[0],g.ps[1]),cpu(g,g.ps[1],g.ps[0])]);if(left%60===0||!left)s=g.ps.map(p=>[p.x,p.y,p.hp,p.lives].join()).join('|')}return s};
 assert.equal(run(true,1),run(false,1));assert.equal(run(false,1),run(false,4))}
ok(16,'mêmes résultats avec la vue des collisions et à tout rythme d’affichage');

// 17. Personne ne reste coincé au sol ni ne traverse un sol, sur les dix-sept terrains.
{let downs=0;L.maps.forEach((_,stage)=>{const g=new Duel([stage%9,(stage*2+1)%9],stage,0,2,{seed:stage+3,minutes:1}),n=[0,0];
  for(let t=0;t<3000&&g.winner<0;t++){g.tick([cpu(g,g.ps[0],g.ps[1]),cpu(g,g.ps[1],g.ps[0])]);
   g.ps.forEach((p,i)=>{n[i]=p.down?n[i]+1:0;downs+=n[i]===1;assert(n[i]<=feel.downMax+60,'coincé au sol '+stage);assert(Number.isFinite(p.x+p.y+p.vx+p.vy));if(p.down)assert(!p.tumble,'état mêlé')})}});
 assert(downs>10);ok(17,L.maps.length+' terrains, '+downs+' mises au sol')}
console.log('Collisions OK');
