'use strict';
// node tests/commandes.cjs — la chaîne complète, d'une vraie manette (simulée) ou d'un clavier jusqu'au coup qui part.
// Les scénarios sont numérotés comme la demande : 01 à 24.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['langue','locales/fr','locales/en','moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs'),'input'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n');
const pad={index:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))},on={};
const L=new Function('localStorage','addEventListener','navigator',`let screenId='fight',mode=1;function pauseGame(){}function audioOn(){}function sound(){}
 ${src};return {Duel,sample,assign,cfg,books,feel,roster,readLog,smashState,freeAt,familyOf,hurtVolumes,cpu,inputLogs,hitch:v=>stale=v}`)({getItem(){return null},setItem(){}},(n,f)=>on[n]=f,{getGamepads:()=>[pad],language:'fr-FR'});
const {Duel,sample,assign,cfg,books,feel,smashState}=L;
let g,p,q,leaps=0;
// La cible reste hors de portée, sauf demande contraire.
function setup(id=6,rival=0,device=0,gap=6){
 pad.axes=[0,0,0,0];pad.buttons.forEach(b=>b.pressed=false);for(const k of [...held])on.keyup({code:k});held.clear();
 L.inputLogs.clear();assign(1,device);sample();g=new Duel([id,rival],0,2,1,{minutes:0});[p,q]=g.ps;p.x=-gap/2;q.x=gap/2;p.face=1;q.face=-1;step(3);leaps=0
}
const held=new Set();
const step=(n=1,foe={x:0,y:0})=>{for(let i=0;i<n;i++){g.tick([sample().inputs[0],foe]);leaps+=g.events.filter(e=>e.type==='jump').length}};
const stick=(x,y=0)=>{pad.axes[0]=x;pad.axes[1]=-y},right=(x,y=0)=>{pad.axes[2]=x;pad.axes[3]=-y},button=(i,v)=>pad.buttons[i].pressed=v;
const A=v=>button(2,v),R=v=>button(7,v);
const key=(code,v)=>{if(v){held.add(code);on.keydown({code,preventDefault(){}})}else{held.delete(code);on.keyup({code})}};
// Impulsion réelle : le stick traverse sa course en trois pas.
const push=(x,y=0)=>{for(const k of [.35,.7,1]){stick(x*k,y*k);step()}};
const act=()=>p.act?.key,ok=(n,text)=>console.log(String(n).padStart(2,'0'),text);

setup();A(true);step();assert.equal(act(),'jab');ok(1,'attaque sans direction : jab dès le premier pas');
setup();for(let x=0;x<=1;x+=.05){stick(x);step()}A(true);step();assert.notEqual(act(),'heavy');
setup();for(let i=1;i<=12;i++){stick(.05*i);step()}A(true);step();assert.equal(act(),'side');
for(const [x,y,k] of [[0,.6,'up'],[0,-.6,'down'],[-.6,0,'side']]){setup();for(let i=1;i<=10;i++){stick(x*i/10,y*i/10);step()}A(true);step();assert.equal(act(),k);if(x<0)assert.equal(p.face,-1)}
ok(2,'inclinaison lente + attaque : directionnel, dans les quatre directions');
for(const [x,y,k,f] of [[1,0,'heavy',1],[-1,0,'heavy',-1],[0,1,'heavyU',1],[0,-1,'heavyD',1]]){
 setup();stick(x,y);A(true);step();assert.equal(act(),k);assert.equal(p.face,f);assert.equal(p.act.t,1,'le smash part au pas même de la pression');}
ok(3,'impulsion + attaque au même pas : smash avant, arrière, haut, bas');
for(let late=1;late<=4;late++){setup();stick(1);step(late);A(true);step();assert.equal(act(),'heavy',late+' pas après')}
setup();push(1);A(true);step();assert.equal(act(),'heavy');setup();stick(1);step();stick(0);step();A(true);step();assert.equal(act(),'heavy','stick déjà revenu');
setup();stick(1);step(7);A(true);step();assert.notEqual(act(),'heavy','trop tard');// Image en retard : neuf pas rattrapés d'un coup ne font pas expirer l'impulsion.
setup();stick(1);step(2);L.hitch(true);step(9);L.hitch(false);A(true);step();assert.equal(act(),'heavy','saccade');
ok(4,'impulsion puis attaque 1 à 4 pas après : smash ; 7 pas après : non');
for(const late of [1,2]){setup();A(true);step(late);assert.equal(act(),'jab');stick(-1);step();assert.equal(act(),'heavy');assert.equal(p.face,-1)}
setup();A(true);step(5);stick(1);step();assert.notEqual(act(),'heavy','un jab engagé reste un jab');ok(5,'attaque puis impulsion 1 ou 2 pas après : le jab devient smash ; ensuite non');
setup();stick(1);step(40);A(true);step();assert.equal(act(),'dash');
setup();stick(.6);step(180);A(true);step();assert.equal(act(),'side');setup();stick(0,-1);step(180);A(true);step();assert.equal(act(),'down');
// Tenir ne recrée pas d'impulsion ; revenir puis repousser, si.
setup();push(1);step(60);stick(.95);step();stick(1);step();A(true);step();assert.equal(act(),'dash');
setup();stick(1);step();A(true);step();A(false);p.act=null;step();A(true);step();assert.notEqual(act(),'heavy','impulsion consommée une fois');
ok(6,'direction tenue 3 s + attaque : directionnel ou attaque en course, jamais de smash');
for(const [x,y,k,f] of [[1,0,'heavy',1],[-1,0,'heavy',-1],[0,1,'heavyU',1],[0,-1,'heavyD',1]]){setup();right(x,y);step();assert.equal(act(),k);assert.equal(p.face,f)}
cfg.cstick=1;for(const [x,y,k] of [[1,0,'side'],[0,1,'up'],[0,-1,'down']]){setup();right(x,y);step();assert.equal(act(),k)}cfg.cstick=0;ok(7,'stick droit : smash dans quatre directions, ou directionnels selon l’option');
{ // Mêmes coup, durée et dégâts par les trois chemins.
 const by=go=>{setup(6,0,0,1.7);go();const first=p.act.m;let n=0;while(!q.hp&&n++<60)step();return [first,n,q.hp]};
 const s=by(()=>{stick(1);A(true);step();A(false)}),c=by(()=>{right(1);step();right(0)}),h=by(()=>{button(3,true);step();button(3,false)});
 assert(s[0]===c[0]&&c[0]===h[0]);assert.deepEqual(s.slice(1),c.slice(1));assert.deepEqual(c.slice(1),h.slice(1));ok(8,'stick gauche, stick droit et bouton Puissante : même smash, '+s[1]+' pas, '+s[2]+' %')}
{ // 9 à 14 : la charge.
 const seen=new Set(),watch=n=>{for(let i=0;i<n;i++){step();seen.add(smashState(p.act))}};
 setup();stick(1);A(true);watch(40);assert(p.act.charging&&p.act.charge>10);const x=p.x,c=p.act.charge;ok(9,'attaque maintenue : la charge monte');
 stick(0);watch(6);assert(p.act.charging&&p.act.charge===c+6);stick(-1);watch(6);assert.equal(act(),'heavy');assert.equal(p.face,1,'orientation gardée');stick(0);ok(10,'stick relâché ou retourné : la charge continue, l’orientation reste');
 const at=p.act.charge;A(false);watch(1);assert(!p.act.charging&&p.act.charge===at);assert(Math.abs(p.x-x)<.06,'le corps glisse pendant la charge');let n=1;while(smashState(p.act)!=='ACTIVE'){watch(1);n++}assert(n<=books[6].heavy.prep*.6+1);ok(11,'attaque relâchée : le coup part en '+n+' pas avec sa charge');
 setup();stick(1);A(true);watch(80);assert.equal(p.act.charge,60);assert.equal(smashState(p.act),'FULL_CHARGE');ok(12,'charge pleine après 60 pas');
 watch(60);assert(p.act.charging&&p.act.charge===60);ok(13,'maintien sans gagner de puissance');
 let t=0;while(p.act.charging&&t<200){watch(1);t++}assert.equal(p.act.held,180);watch(60);ok(14,'libération automatique après 180 pas');
 for(const s of ['STARTUP','CHARGE_START','CHARGING','FULL_CHARGE','RELEASE','ACTIVE','FOLLOW_THROUGH','RECOVERY'])assert(seen.has(s),s);
 // Relâché tout de suite : aucun dégât de plus, aucun pas perdu.
 setup();stick(1);A(true);step(2);A(false);let k=0;while(p.act){step();assert(!p.act?.charging);k++}assert(k<=books[6].heavy.prep+books[6].heavy.active+books[6].heavy.recovery)}
{setup(6,0,0,1.2);stick(1);A(true);step(30);assert(p.act.charging);step(1,{x:0,y:0,light:true});step(14);assert(p.hp>0&&!p.act&&p.stun);ok(15,'un coup reçu interrompt la charge, sans armure')}
for(const by of ['stick','cstick','special']){setup();R(true);step(5);assert(p.guard);if(by==='stick'){stick(0,1);A(true)}else if(by==='cstick')right(0,1);else{stick(0,1);button(1,true)}step();assert.equal(act(),by==='special'?'specialU':'heavyU',by)}
setup();R(true);step(5);A(true);step();assert.equal(act(),'grab');setup();R(true);step(5);button(0,true);step();assert(p.vy>0,'garde vers saut');ok(16,'depuis la garde : smash haut, spécial haut, saisie, saut');
{setup();p.x=-8;stick(1);step(30);assert(p.run>8);right(1);step();assert.equal(act(),'heavy');
 setup();p.x=-8;stick(1);step(30);stick(0);step(2);stick(1);A(true);step();assert.equal(act(),'heavy');
 setup();p.x=-4;stick(1);step(30);stick(-1);A(true);step();assert.equal(act(),'heavy');assert.equal(p.face,-1);
 setup();p.x=-8;stick(1);step(30);R(true);step();assert(p.guard&&!p.act,'course vers garde');
 setup();stick(1);R(true);step();assert.equal(act(),'dodge','impulsion + garde : esquive');ok(17,'course vers smash, volte-face en smash, garde ; impulsion + garde : esquive')}
// 24. Mémoire : commande donnée avant la fin du geste, une seule fois, et jamais périmée.
{const end=(k,go,wait=5)=>{setup();g.start(p,k);step(L.freeAt(p.act)-wait);go();let n=0;while(act()===k&&n++<30)step();return act()};
 assert.equal(end('side',()=>{stick(1);A(true)}),'heavy');assert.equal(end('side',()=>{stick(0,1);A(true)}),'heavyU');
 setup();g.start(p,'side');step(L.freeAt(p.act)-6);button(0,true);step(9);assert(p.vy>0&&!p.act,'saut mémorisé');
 setup();g.start(p,'side');step(3);stick(1);A(true);step();A(false);step(60);assert.equal(p.act,null,'commande périmée');assert.equal(p.cmd.lost,'smash');assert.match(p.cmd.why,/^refuse.busy/);
 // La fin d'un geste se coupe, jamais avant : la fenêtre de punition reste.
 for(const {id} of L.roster)for(const k of ['side','up','down','heavy','heavyU','heavyD']){const m=books[id][k];assert(L.freeAt({key:k,m})>=m.prep+m.active+m.recovery*.88-1)}
 // Un coup demandé en l'air bien avant le sol ne sort pas au sol.
 setup();Object.assign(p,{y:.5,ground:false,vy:-.05});g.start(p,'air');A(true);step();A(false);step(40);assert.equal(p.cmd.lost||'','light');ok(24,'mémoire des commandes : smash, saut, péremption, réception')}
// Bas + attaque sur une plateforme : coup bas, pas de chute. Bas tenu : on descend.
{const on=()=>{setup();const s=g.map.shelves[0];Object.assign(p,{x:(s[0]+s[1])/2,y:s[2]});step(2);assert(p.ground&&p.y>0)};
 on();stick(0,-1);step(2);A(true);step();assert.equal(act(),'heavyD');on();stick(0,-1);step(6);assert(!p.ground,'descendre')}
// Diagonales : un smash avant reste avant jusqu'à 45 degrés et un peu plus.
for(const [deg,k] of [[0,'heavy'],[25,'heavy'],[-30,'heavy'],[48,'heavy'],[60,'heavyU'],[90,'heavyU'],[-65,'heavyD'],[155,'heavy']]){setup();const a=deg*Math.PI/180;stick(Math.cos(a),Math.sin(a));A(true);step();assert.equal(act(),k,deg+'°')}
// Clavier : touche fraîche + attaque = smash, touche tenue = directionnel ou course.
setup(6,0,-1);key('KeyJ',true);step();assert.equal(act(),'jab');
for(const [code,k] of [['KeyD','heavy'],['KeyA','heavy'],['KeyW','heavyU'],['KeyS','heavyD']]){setup(6,0,-1);key(code,true);step(2);key('KeyJ',true);step(30);assert.equal(act(),k);assert(p.act.charging);key(code,false);step(3);assert(p.act.charging);key('KeyJ',false);step();assert(!p.act.charging)}
setup(6,0,-1);key('KeyW',true);step(20);key('KeyJ',true);step();assert.equal(act(),'up');
setup(6,0,-1);key('KeyD',true);step(20);key('KeyJ',true);step();assert.equal(act(),'dash');
setup(6,0,-1);key('KeyD',true);step(20);key('KeyW',true);key('KeyJ',true);step();assert.equal(act(),'heavyU','course puis haut + attaque');
// Affichage à 30, 60, 144 images par seconde : la manette n'est relue qu'à chaque image, le coup ne change pas.
for(const fps of [30,60,144]){setup();let clock=0,read=0;const path=t=>t<50?0:Math.min(1,(t-50)/33),frame=1000/fps;let live=0;
 for(let t=0;t<200;t+=frame){live=t;pad.axes[0]=path(t);A(t>=95);read+=frame;while(read>=1000/60){step();read-=1000/60}}assert.equal(act(),'heavy',fps+' images par seconde')}
// Saut au stick, en option.
{const jumps=()=>leaps,rise=n=>{let top=0;for(let i=0;i<n;i++){step();top=Math.max(top,p.y)}return top};
 setup();push(0,1);step(20);assert.equal(jumps(),0,'option coupée : le stick ne saute jamais');
 setup();button(0,true);const full=rise(60);setup();button(0,true);step();button(0,false);const hop=rise(60);assert(hop<full*.8);
 cfg.stickJump=true;
 for(const [x,y] of [[0,1],[.7,.72],[-.7,.72]]){setup();stick(x,y);assert(Math.abs(rise(60)-full)<.01,'stick gardé en haut : grand saut');assert.equal(jumps(),1,'tenir ne ressaute pas')}
 setup();stick(0,1);step();stick(0);assert(Math.abs(rise(60)-hop)<.01,'coup de stick bref : petit saut');assert.equal(jumps(),1);
 setup();push(0,1);step(12);stick(0);step(2);push(0,1);step(6);assert.equal(jumps(),2,'double saut');
 setup();for(let i=1;i<=12;i++){stick(0,i/12);step()}step(10);assert.equal(jumps(),0,'incliner doucement ne saute pas');A(true);step();assert.equal(act(),'up');
 setup();stick(1);step(30);stick(.9,.4);step(20);assert.equal(jumps(),0,'courir de travers ne saute pas');
 for(const late of [0,1,2,3]){setup();stick(0,1);step(late);A(true);step(8);assert.equal(act(),'heavyU',late+' pas après');assert.equal(jumps(),0)
  setup();stick(0,1);step(late);button(1,true);step(8);assert.equal(act(),'specialU');assert.equal(jumps(),0)}
 for(const early of [1,2]){setup();A(true);step(early);stick(0,1);step(8);assert.equal(act(),'heavyU');A(false);step(90);assert.equal(jumps(),0)}
 // En l'air, viser vers le haut avec un coup ou une esquive garde le double saut.
 for(const b of [2,1,7]){setup();button(0,true);step(15);const left=p.jumps;stick(0,1);step(2);button(b,true);step(4);assert(p.act);assert.equal(p.jumps,left);assert.equal(jumps(),1)}
 setup();R(true);step(10);stick(0,1);step(6);assert(p.vy>0&&jumps()===1,'depuis la garde');
 // Image en retard : la poussée attend la lecture suivante, l'attaque a le temps d'arriver.
 setup();stick(0,1);step();L.hitch(true);step(9);L.hitch(false);assert.equal(jumps(),0);A(true);step();assert.equal(act(),'heavyU');
 // La croix et le clavier gardent leur direction haut.
 setup();button(12,true);step(20);assert.equal(jumps(),0);setup(6,0,-1);key('KeyW',true);step(20);assert.equal(jumps(),0);
 for(const fps of [30,60,144]){setup();let read=0;for(let t=0;t<400;t+=1000/fps){stick(0,t<50?0:Math.min(1,(t-50)/60));read+=1000/fps;while(read>=1000/60){step();read-=1000/60}}assert.equal(jumps(),1,fps+' images par seconde')}
 cfg.stickJump=false;ok(25,'saut au stick : petit, grand, double, sans gêner smash haut, spécial haut ni esquive')}
// ORIGINAL ne connaît pas l'impulsion.
feel.flick=0;setup();stick(1);A(true);step();assert.equal(act(),'side');feel.flick=1;
console.log('Commandes OK');
