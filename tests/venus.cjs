// Venus Perera : ses techniques, ses pigments, ses renvois, et ce qui se passe quand on les contrarie. node tests/venus.cjs
const fs=require('fs'),assert=require('assert');
const {Duel,cpu,venus}=new Function(['moves','chimere/fiche','silhouettes-data','chimere/silhouette','collisions','chutes','renaissance','courts','sport','duel',...require('./ia-fichiers.cjs'),'chimere/combat'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+';setFeel("ultimate");return {Duel,cpu,venus}')();
const rien={x:0,y:0},at=(a,b,k)=>f=>f>=a&&f<=b?{...rien,...k}:rien;
// Un échange complet : la partie, ses événements, et une vérification à chaque pas si on la demande.
function run(keys,o={}){
 const g=new Duel([9,o.foe??4],o.stage??2,0),[p,q]=g.ps,ev=[];
 p.x=o.x??-2;q.x=o.x2??1.5;Object.assign(p,o.p);Object.assign(q,o.q);
 for(let f=0;f<(o.n??160);f++){o.chaque?.(f,g);g.tick([keys(f,g),o.k2?.(f,g)||rien]);for(const e of g.events)ev.push({...e,f});for(const p of g.ps)assert(Number.isFinite(p.x+p.y+p.vx+p.vy+p.hp))}
 return {g,p:g.ps[0],q:g.ps[1],ev,vu:t=>ev.filter(e=>e.type===t)};
}
const special=at(2,4,{special:1});
// Chaque direction du spécial, chaque coup chargé, chaque projection touche à sa portée.
for(const [nom,keys,o,signe] of [
 ['Prisme Royal',special,{},'rayon'],['Toupie Rose',at(2,4,{x:1,special:1}),{},'toupie'],['Lotus Sentinelle',at(2,4,{y:-1,special:1}),{x2:-1,n:200},'eclos'],
 ['Baiser',at(2,4,{x:1,heavy:1}),{x2:2}],['Couronne',at(2,4,{y:1,heavy:1}),{x2:-1.6},'couronne'],['Blush Explosion',at(2,4,{y:-1,heavy:1}),{x2:1},'houppe'],
 ...[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>['Étoffe '+[x,y],f=>f>1&&f<5?{...rien,grab:1}:f>20?{x,y}:rien,{x2:-.8,n:90}])]){
 const r=run(keys,o);assert(r.q.hp>0,nom+' : aucun dégât');if(signe)assert(r.vu(signe).length,nom+' : événement '+signe);
}
// Le lotus se déclenche au passage, et le Prisme l'ouvre à distance, une seule fois.
{const r=run(f=>f<5?at(2,4,{y:-1,special:1})(f):at(60,62,{special:1})(f),{x2:6,n:220});assert.equal(r.vu('eclos').length,1);assert.equal(r.vu('eclos')[0].power,2);assert(!r.g.things.length,'tout doit disparaître')}
// Une pression un peu longue, sans viser, pose quand même le lotus ; tenue plus longtemps, c'est la palette.
for(const [fin,pose] of [[4,1],[14,1],[20,1],[40,0]])assert.equal(run(at(2,fin,{y:-1,special:1}),{x2:9}).vu('poudrier').length,pose,'bas + spécial tenu '+(fin-1)+' pas');
// Un lotus tient sur une plateforme, et un second remplace le premier.
{const r=run(f=>at(2,4,{y:-1,special:1})(f),{stage:1,x:0,x2:8,n:80,p:{y:3.8}}),o=r.g.things.find(o=>o.kind==='poudrier');assert.equal(o.y,r.p.y);assert(o.y>1)}
{const r=run(f=>f<90?at(2,4,{y:-1,special:1})(f):at(90,92,{y:-1,special:1})(f),{x2:9,n:150});assert.equal(r.g.things.filter(o=>o.kind==='poudrier').length,1)}
// Miroirs : un tir adverse repart, deux Venus face à face ne se renvoient pas la balle sans fin.
{const r=run(at(16,18,{special:1}),{foe:9,x2:2.5,k2:special,n:240});assert(r.vu('reflect').length>=1&&r.vu('reflect').length<=4);assert.equal(r.p.hp,0);assert(r.q.hp>0);assert(!r.g.things.length)}
// Un coup de l'adversaire brise la bouteille ; une seconde commande la fait éclater sur place.
{const r=run(at(2,4,{x:1,special:1}),{x2:2.6,k2:at(6,9,{light:1})});assert(r.vu('bris').length||r.q.hp>0)}
{const r=run(f=>at(2,4,{x:1,special:1})(f).x?{x:1,y:0,special:1}:at(34,36,{x:1,special:1})(f),{x:-7,x2:9}),b=r.vu('parfum')[0];assert(b&&b.x<4,'éclatée avant la fin de sa course')}
// Les cinq pigments se choisissent du bout du stick ; frappée pendant le choix, elle garde l'ancien ; une vie perdue le remet à zéro.
for(let i=0;i<5;i++){const v=venus.eventail[i],r=run(f=>f<2?rien:f<14?{x:0,y:-1,special:1}:f<40?{x:Math.cos(v),y:Math.sin(v),special:1}:rien,{x2:8});assert.equal(r.p.pigment,i,'pigment '+i)}
{const r=run(f=>f<2?rien:f<14?{x:0,y:-1,special:1}:f<60?{x:1,y:0,special:1}:rien,{x2:-1,k2:at(10,30,{light:1}),n:70});assert(r.p.hp>0);assert.equal(r.p.pigment,0,'choix interrompu')}
{const r=run(()=>rien,{p:{pigment:3,x:40},n:200});assert.equal(r.p.lives,2);assert.equal(r.p.pigment,0,'le pigment tombe avec la vie')}
const degats=pigment=>run(special,{p:{pigment}}).q.hp;assert(degats(0)>degats(3),'le cramoisi frappe plus fort');
// Saut de Brume : plus loin en turquoise, jamais à travers un mur ni dans la zone d'élimination.
{const saut=(pigment,x=0,stage=2)=>{const r=run(f=>f<2?rien:f<4?{x:0,y:1,special:1}:{x:1,y:0,special:1},{x,x2:-8,stage,p:{pigment},n:11});return r.p.x-x};assert(saut(3)>saut(0)+.3)}
for(let stage=0;stage<17;stage++)for(const s of [-1,1]){const g0=new Duel([9,4],stage,0);run(f=>f<2?rien:{x:f<9?0:s,y:f<9?1:0,special:1},{stage,x:s*(g0.map.edge-1),x2:0,n:60,chaque(f,g){const p=g.ps[0],b=g.map.blast;if(p.act?.key==='specialU')assert(p.x>b.left&&p.x<b.right,'terrain '+stage)}})}
// Relooking divin : il porte sur les onze morphologies, et le maquillage s'efface tout seul ou avec la vie.
for(let foe=0;foe<11;foe++)for(const face of [-1,1]){const r=run(at(2,4,{ult:1}),{foe,x:0,x2:2*face,p:{meter:100,face},n:130});assert.equal(r.vu('finish').length,1,'ultime contre '+foe);assert(r.q.fard>0||r.q.lives<3||r.g.winner>=0)}
{const r=run(at(2,4,{ult:1}),{x2:0,p:{meter:100},q:{hp:150},n:420});assert(r.q.lives<3);assert(!(r.q.fard>0),'maquillage encore là après la vie perdue')}
{const r=run(()=>rien,{q:{fard:30},n:40});assert.equal(r.q.fard,0)}
// L'ordinateur se sert de tout ce qu'elle a, et finit ses matchs contre chacun.
// La couronne est rare (4 matchs sur 60) : jusqu'à soixante matchs pour tout voir.
{const vus=new Set(),tout=['rayon','toupie','brume','poudrier','eclos','pigment','couronne','houppe'];for(let n=0;n<60&&(n<10||!tout.every(t=>vus.has(t)));n++){const foe=n%10,g=new Duel([9,foe],foe%3,2,1,{seed:n+1});for(let f=0;f<5400&&g.winner<0;f++){g.tick(g.ps.map((p,i)=>cpu(g,p,g.ps[1-i])));for(const e of g.events)if(!e.i)vus.add(e.type)}}
 for(const t of tout)assert(vus.has(t),'l’ordinateur n’emploie jamais : '+t)}
// Une autre Venus la vise de loin : l'ordinateur laisse venir et renvoie de temps en temps, jamais à chaque fois.
{let tirs=0,renvois=0;for(let seed=1;seed<9;seed++){const g=new Duel([9,9],0,2,1,{seed}),[p,q]=g.ps;g.level=2;g.clever=true;for(let f=0;f<900&&g.winner<0;f++){if(f%90===0){q.x=7;p.x=-1;p.y=q.y=p.vx=p.vy=0;tirs++}g.tick([cpu(g,p,q),at(2,4,{special:1})(f%90)]);renvois+=g.events.filter(e=>e.type==='reflect'&&!e.i).length}}
 assert(renvois>0&&renvois<tirs/2,'renvois de l’ordinateur : '+renvois+' sur '+tirs)}
console.log('Venus OK • techniques, lotus et prisme, miroirs, pigments, brume, ultime sur onze morphologies, ordinateur');
