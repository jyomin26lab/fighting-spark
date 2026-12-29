'use strict';
// CHIMÈRE-09 en combat. Le duel appelle ces fonctions seulement quand un combattant porte le numéro 9 : les neuf athlètes n'en dépendent pas.
//  g.boss  {i, hp, max, phase, I, core, cracked, rupture, ult, fallen} : la réserve de vie et les phases, seulement dans le combat de boss.
//          Débloqué en Versus, il se bat sans g.boss : pourcentage, vies et commandes comme tout le monde.
//  p.mind  sa mémoire : habitudes observées, assimilation en cours, repos, dernières attaques, ballon.
//  g.things ce qui a quitté son corps : ballon, vagues, sceaux, puits de gravité, échos. Tout avance ici, un pas à la fois.
const chimera=(()=>{
 const {abs,sign,max,min,round,floor,hypot,sin,cos,PI}=Math,near=(a,b,k)=>a+(b-a)*k;
 // Reprises autorisées : une attaque qui en appelle une autre, jamais sans son propre temps de préparation.
 const chains={jab3:['blink','ballD'],side:['specialF','heavyU'],down:['heavy','up'],blink:['airF','down','heavyD'],ballI:['side','specialF'],ballO:['dash','side'],heavyD:['dash'],airD:['down','up'],nine:['blink']};
 // [distance idéale min, max, poids, repos avant de la revoir (pas), phase, intensité mini, conditions]
 const plans={
  jab:[0,2.7,3,70],down:[0,3.2,2,110],grab:[0,2.5,1.2,200],side:[1.4,3.8,2.6,130],heavy:[1.6,4,1.3,260],heavyD:[0,5.5,1.2,300],dash:[2.6,7,1.6,260],
  specialF:[2.8,8.5,1.2,420],specialD:[0,3.6,.7,420],special:[3.4,30,3,200],blink:[4.5,30,.6,340],airF:[2,5.5,1,260],airD:[1.5,6,.7,420],
  nine:[1,3.6,1.5,900,2],collapse:[2,30,1.3,1100,2],extinct:[2.5,30,1.3,900,2],replica:[2.5,30,1.2,1200,2],geyser:[2.5,30,0,420]
 };
 // Assimilation : ce que l'athlète joué ajoute aux poids ci-dessus.
 const echoes=[{blink:4,airF:3,special:1.3},{grab:3.5,specialD:4},{special:2.2,dash:.7},{dash:2.2,specialF:2.2,heavyD:1.5},{down:2.6,airD:1.6,extinct:1.5},{side:2,jab:1.5,dash:1.4},{jab:2,grab:1.8,nine:2},{geyser:22,extinct:1.8},{collapse:2.4,special:1.6},{special:2,collapse:2,extinct:1.4},{heavyD:2.4,down:1.8,special:1.5}];
 const powerful=['heavy','heavyD','dash','specialF','ult','nine','collapse','extinct','replica','airD'];
 const rival=(g,p)=>g.ps[1-p.i],lead=p=>p.mind?.echo?.id,I=g=>g.boss?.I??g.level*10/3;
 const orbOf=(g,p)=>g.things.find(o=>o.kind==='orb'&&o.i===p.i);
 const put=(g,p,kind,o)=>{const t={kind,i:p.i,age:0,hit:false,...o};g.things.push(t);return t};
 const floorAt=(g,x,y=0)=>g.floorAt(x,y+1),inside=(g,x,d=.6)=>clamp(x,-g.map.edge+d,g.map.edge-d);
 function born(p){p.mind={rest:50,last:[],cool:{},seen:{total:0,near:0,shot:0,air:0,grab:0,guard:0,since:0},echo:null,wait:600,act:null,late:0,shot:'',next:'',walk:0,lean:1,held:0,armor:0}}
 // Réserve de vie d'après l'intensité ; options de test : phase, hp (part restante), only (attaque répétée), idle (ordinateur coupé).
 function setup(g,o){
  const i=1,v=clamp(o.intensity??5,0,10),full=round(600+34*v),part=clamp(o.hp??(o.phase===2?.5:1),.02,1);
  g.boss={i,I:v,max:full,hp:round(full*part),phase:o.phase===2||part<=.5?2:1,core:0,cracked:0,rupture:0,ult:0,fallen:0,flash:0,only:o.only||'',idle:!!o.idle,spin:0};
  g.ps[i].x=5.2;g.ps[i].face=-1;g.ps[0].x=-5.2;pressure(g);
 }
 // Plus il est abîmé, plus il s'envole : un pourcentage tiré de sa vie, lu par la formule de projection commune.
 const pressure=g=>{const b=g.boss;g.ps[b.i].hp=round((1-b.hp/b.max)*85)};
 // ── Coups portés par lui.
 // Il commence un coup : préparation plus longue à basse intensité, un peu plus courte en surcharge. Rend une copie de la fiche.
 function tune(g,p,key,m){
  if(!g.boss||/^(rise|riseroll|tech|techroll|kneel|glitch|dodge|throw)$/.test(key))return m;
  const k=near(1.4,1,g.boss.I/10)*(g.boss.phase>1?.93:1);return {...m,prep:max(4,round(m.prep*k)),recovery:round(m.recovery*near(1.2,1,g.boss.I/10))};
 }
 // Un seul ballon : le spécial neutre le fait naître, puis le lance ; pressé quand il vole, il s'y téléporte.
 function route(g,p,key){
  if(key!=='special')return key;
  const o=orbOf(g,p);if(!o)return key;
  return o.state==='hand'?p.mind.shot||pick(p):'blink';
 }
 const pick=p=>{const x=(p.u?.x||0)*p.face,y=p.u?.y||0;return y>.5?'ballC':y<-.5?'ballO':x>.5?'ballK':x<-.5?'ballI':'ballD'};
 function begin(g,p,key){
  const a=p.act,q=rival(g,p),M=p.mind;
  if(key==='blink'){
   const o=orbOf(g,p),out=!p.ground&&abs(p.x)>g.map.edge;
   if(o&&o.state!=='hand'&&abs(o.x)<g.map.edge&&o.y>-.3){a.to=[o.x,max(floorAt(g,o.x,o.y-1),o.y-1.4)];a.ball=true}
   else if(p.steer)a.to=[inside(g,q.x+M.lean*2.4),floorAt(g,inside(g,q.x+M.lean*2.4),q.y)+(M.high||0)];
   else{const x=p.u.x||p.u.y?p.u.x:p.face;a.to=[p.x+4*x,max(0,p.y+4*max(0,p.u.y))]}
   if(out)a.to[0]=inside(g,a.to[0]);
  }
  if(key==='ult'&&g.boss)g.boss.ult=1;
  if(key==='replica')a.cast=cast(g,q.id);
 }
 // Trois des neuf, jamais celui qu'il affronte : l'écho doit venir d'ailleurs.
 function cast(g,not){const l=[0,1,2,3,4,5,6,7,8].filter(i=>i!==not);return [0,1,2].map(()=>l.splice(floor(g.rand()*l.length),1)[0])}
 // Son action propre, une fois l'action commune faite.
 function act(g,p,a){
  const {key:k,m,t}=a,on=t-m.prep,F=p.face,q=rival(g,p),live=on>=0&&on<m.active,b=g.boss,M=p.mind;
  // Armure passagère : la fin de la préparation et la charge, contre les coups légers seulement.
  M.armor=(k==='dash'||k==='specialF')&&t>m.prep*.5&&on<m.active?12:k==='airD'&&live?6:lead(p)===3&&['side','heavy','heavyD','jab3'].includes(k)&&t>4&&on<m.active?14:0;
  if(k==='special'){if(on===0){put(g,p,'orb',{state:'hand',x:p.x,y:p.y+2});g.emit('conjure',p,1,p.x+F,p.y+2.6);if(!p.steer)a.go=pick(p)}if(a.go&&on>=1)g.start(p,a.go)}
  if(k.startsWith('ball')&&on===0)release(g,p,k,q);
  if(k==='blink'){if(t>3&&on<3)p.inv=max(p.inv,1);p.vx*=.6;if(!p.ground)p.vy=0;
   if(on===0){const [x,y]=a.to;if(a.ball){const o=orbOf(g,p);if(o)o.dead=1;put(g,p,'bolt',{x,y:floorAt(g,x,y),age:-4,free:1})}g.warp(p,x,y);p.face=sign(q.x-p.x)||F;p.vx=p.vy=0;if(lead(p)===0)put(g,p,'bolt',{x:q.x,y:floorAt(g,q.x,q.y),age:-42})}}
  if(k==='dash'){if(live)p.vx=F*.27;if(a.hit&&!a.boom){a.boom=1;put(g,p,'burst',{x:p.x+F*1.7,y:p.y+1.5});p.vx=F*.04}}
  if(k==='heavy'&&on===0)put(g,p,'shock',{x:p.x+F*3.6,y:p.y,dir:F,v:.24,life:11,w:1,h:1.7,m:'shock'});
  if(k==='heavyU'&&on===(m.impacts?.at(-1).at??16))put(g,p,'column',{x:p.x+F*.2,y:p.y});
  if(k==='heavyD'&&on===0){g.emit('quake',p,3,p.x,p.y);for(const s of [-1,1]){put(g,p,'crack',{x:p.x+s*1.2,y:p.y,dir:s,v:.2,life:26,w:1.1,h:.75,m:'crack'});for(const n of [0,1])put(g,p,'seal',{x:p.x+s*(2.7+2*n),y:p.y,boom:42+10*n})}}
  if(k==='down'&&on===3&&(lead(p)===4||b?.phase>1))put(g,p,'fire',{x:p.x+F*2.2,y:p.y,dir:F,v:.2,life:18,w:.9,h:.8,m:'fire',soft:1});
  if(k==='airD'){if(live){a.fly=true;p.vx*=.8;p.vy=-.6;p.fast=true}else if(on<0&&on>-10)p.vy=max(p.vy,.02)}
  if(k==='specialU'&&on===0)g.emit('geyser',p,3,p.x,floorAt(g,p.x,p.y));
  if(k==='specialF'&&on===m.active)p.vx*=.25;
  if(k==='nine'&&live&&on%9===0)g.emit('swish',p,1);
  if(k==='collapse'&&on===0){
   // Un puits sur la cible, deux de part et d'autre : il reste toujours une sortie entre eux ou au-dessus.
   for(const [n,d] of [[0,0],[1,-5.2],[2,5.2]])put(g,p,'well',{x:inside(g,q.x+d,1.2),y:floorAt(g,q.x,q.y)+1.5+.5*n,boom:96+16*n,r:2.7});g.emit('flag',p,1,q.x,q.y)}
  if(k==='geyser'&&on===0)for(const n of [0,1])put(g,p,'geyser',{x:inside(g,q.x+n*q.vx*30),y:floorAt(g,q.x,q.y),boom:44+22*n});
  if(k==='extinct'&&on===0){g.emit('quake',p,4,p.x,p.y);['rock','water','fire'].forEach((m,n)=>{for(const s of [-1,1])put(g,p,m,{x:p.x+s*1.3,y:p.y,dir:s,v:.17+.025*n,life:150,w:.95,h:[1,1.15,.95][n],m,age:-46*n})})}
  if(k==='replica'&&on===0)a.cast.forEach((id,n)=>{const s=n%2?-1:1,x=inside(g,q.x+s*(2+.35*n));put(g,p,'echo',{id,x,y:floorAt(g,x,q.y),face:sign(q.x-x)||-s,age:-n*34,key:echoKeys[id]})});
  // Coup puissant terminé : le noyau s'ouvre, d'autant plus longtemps en surcharge.
  if(b&&on===m.active+2&&powerful.includes(k)&&!b.core&&!b.rupture&&!(a.hit&&['specialF','ult','dash'].includes(k)))open(g,p,k);
  if(k==='kneel'){p.vx*=.8;if(b?.rupture>0&&t>m.prep+20)a.t=m.prep+5}
  if(k==='glitch'){p.vx*=.8;if(b&&!b.core&&on<m.active-2)a.t=m.prep+m.active}
 }
 const echoKeys=['side','heavy','heavy','dash','special','special','heavyU','heavyU','heavy'];
 function open(g,p,k){const b=g.boss;b.core=(k==='dash'||k==='specialF'?92:112)+(b.phase>1?16:0);b.cracked=0;p.mind.glitch=true;g.emit('coreopen',p,1,p.x,p.y+2.4)}
 function release(g,p,k,q){
  const o=orbOf(g,p)||put(g,p,'orb',{}),F=p.face,L=lead(p)===2?1.12:1;
  Object.assign(o,{state:k,age:0,hit:false,x:p.x+F*1.7,y:p.y+1.9,vx:0,vy:0,face:F});
  if(k==='ballD')o.vx=F*.34*L;
  if(k==='ballK'){o.vx=F*.5*L;o.y=p.y+1.45;g.emit('volley',p,3,o.x,o.y)}
  if(k==='ballC'){const d=clamp(abs(q.x-p.x)-1,2,12);o.y=p.y+3;o.vx=F*d/52;o.vy=.3;o.bend=1}
  if(k==='ballO')o.turn=0;
  if(k==='ballI'){o.vx=F*clamp((abs(q.x-p.x)-1.5)/60,.03,.13);o.boom=84}
  p.mind.shot='';g.emit('pass',p,2,o.x,o.y);
 }
 // Sceaux de Lin assimilé : un coup de poing colossal laisse une marque qui éclate plus tard.
 const afterHit=(g,p,q,key)=>{if(lead(p)===5&&['jab3','side','heavy','down'].includes(key))put(g,p,'seal',{x:q.x,y:floorAt(g,q.x,q.y),boom:52,air:1});if(lead(p)===9&&['jab3','side','heavy','down'].includes(key))put(g,p,'seal',{x:q.x,y:floorAt(g,q.x,q.y),boom:58,noir:1});if(lead(p)===7&&key==='jab3')put(g,p,'geyser',{x:q.x,y:floorAt(g,q.x,q.y),boom:46})};
 // Dunk : pris au sommet du geste, sous le poing, la cible part vers le bas.
 const sweet=(p,q,a,m)=>a.key==='airF'&&a.t<=m.prep+3&&q.y+1<p.y+2.4&&!q.ground?{...m,angle:-68,base:m.base*1.08,precise:true}:m;
 // ── Prises. Chaque étape a son instant ; la cible est relâchée par un vrai coup, donc avec influence, rattrapage et vies habituels.
 const holds={specialF:52,specialD:46,grab:34,ult:30};
 function carry(g,p,q,h){
  const n=++h.n,F=p.face,end=holds[h.key]??30,s=clamp(n/end,0,1),size=modOf(p,'size');
  q.heldPhase=s;q.heldBy=BOSS;q.heldKey=h.key;q.heldDirection=F;q.ground=false;p.vx*=.8;
  const at=(x,y)=>{q.x=p.x+F*x*size;q.y=max(p.y+y*size,p.y)};
  if(h.key==='specialF'){
   // Épaule, bras spectraux, rafale, sceau, détonation.
   if(n<8)p.vx=F*.16;at(near(1.6,2.3,s),.35+.5*sin(PI*s));
   if(n===2)strike(g,p,q,4);if(n>=12&&n<=30&&n%6===0)strike(g,p,q,2);if(n===38)g.emit('seal',p,3,q.x,q.y+1.1);
  }else if(h.key==='specialD'){
   // Le bras dévié, la hanche, puis les poings d'esprit contre une cible retournée.
   const k=clamp(n/22,0,1);at(near(1.7,-1.6,k),2.1*sin(PI*k));if(n>22)at(-1.7,.1);
   if(n>=26&&n<=36&&n%5===1)strike(g,p,q,2);if(n===40)g.emit('seal',p,2,q.x,q.y+1.1);
   h.side=-F;
  }else if(h.key==='grab'){
   const d=p.steer?0:h.dir||0;if(n>2&&(p.u.x||p.u.y)&&!p.steer)h.dir=abs(p.u.y)>abs(p.u.x)?2*sign(p.u.y):sign(p.u.x);
   at(2,.45+.15*sin(n*.5));if(n===10||n===19)strike(g,p,q,2);h.side=abs(d)===1?d:p.steer&&p.mind.lean*F<0&&abs(p.x)<g.map.edge-3?-F:F;h.up=d===2;
  }else at(1.9,.6);
  if(n<end)return;
  p.hold=null;q.held=false;const side=h.side||F;
  const m=h.key==='grab'?{...books[BOSS].throw,angle:h.up?84:32}:h.key==='specialD'?{...books[BOSS].specialD,damage:12}:h.key==='specialF'?{...books[BOSS].specialF,damage:8}:h.m;
  g.start(p,'throw');p.act.releaseKey=h.key;p.act.releaseDirection=side;
  g.hit(p,q,{...m,kind:'strike',key:h.key==='grab'?undefined:h.key},side,0,h.key==='ult');
  if(h.key!=='grab'&&h.key!=='ult')g.emit('detonate',p,2,q.x,q.y+1.1);
  if(p.mind)p.mind.rest=max(p.mind.rest,34);
 }
 // Petit coup d'une prise : des dégâts, jamais de projection.
 function strike(g,p,q,n){const k=max(1,round(n*modOf(p,'damage')*modOf(q,'taken')));if(g.boss?.i===q.i)n=wound(g,p,q,k);else q.hp+=k;g.stats[p.i].damage+=k;g.stats[p.i].hits++;g.emit('combo',q,5,q.x+.3*sin(q.hp),q.y+1.1+.3*cos(q.hp*1.7),{source:BOSS,key:'nine'})}
 // Posture de contre touchée : il retourne la force de l'attaquant.
 function counter(g,p,q){
  p.act.hit=true;p.face=sign(q.x-p.x)||p.face;p.hold={key:'specialD',m:books[BOSS].specialD,n:0,dir:0};p.act=null;
  if(q.hold){q.hold=null}Object.assign(q,{held:true,act:null,guard:false,stun:0,ledge:0,deep:null,down:null,tumble:false,reaction:null,bubbled:0,vx:0,vy:0});p.vx=0;g.stop=8;g.emit('reflect',p,2,q.x,q.y+1.2);
 }
 // ── Coups reçus.
 const armored=(p,damage)=>p.mind.armor>=damage&&p.act;
 // Le noyau ouvert est une cible réelle : le coup doit atteindre la poitrine.
 const chest=p=>{const s=bodyAt(p),y=near((s[5]+s[7])/2,s[3],.3),x=(s[4]+s[6])/2;return {x:p.x+p.face*(x+.25),y:p.y+y}};
 function onCore(g,p,q,m){
  const c=chest(q),k=modOf(q,'size');
  if(p.act&&active(p.act)&&p.act.m.zone.w&&!g.remote)return !!touching(hitVolumes(p),[capsule(c.x,c.y+.15*k,c.x,c.y-.15*k,.55*k,'noyau')],.12);
  return m.kind!=='ball'||g.remote&&abs((p.ball?.y??p.wave?.y??q.y+1.4)-c.y)<1.5;
 }
 // Retire de sa vie. La phase 1 s'arrête net à la moitié : la surcharge se voit toujours.
 function wound(g,p,q,damage,m){
  const b=g.boss;if(!b||b.fallen)return damage;let n=damage;
  if(b.core>0&&m&&onCore(g,p,q,m)){
   n=round(n*1.5);b.cracked+=n;b.flash=14;const c=chest(q);g.emit('corehit',q,n,c.x,c.y);
   if(b.cracked>=b.max*.04&&!b.rupture){b.rupture=190;b.core=190;q.mind.break=true;g.emit('rupture',q,1,c.x,c.y)}
  }
  if(lead(q)===3)n=max(1,round(n*.8));
  b.hp=max(b.phase===1?floor(b.max/2):0,b.hp-n);pressure(g);
  q.mind.rest=min(q.mind.rest,20);
  return n;
 }
 // Son gabarit encaisse : étourdi moins longtemps que les autres, sauf en rupture.
 const grit=b=>b.rupture>0?1.1:.74;
 // ── Le temps du combat de boss.
 function clock(g){
  const b=g.boss,p=g.ps[b.i],q=g.ps[1-b.i],M=p.mind;
  if(b.fallen){g.winner=1-b.i;g.tech='';g.exit={x:p.x,y:p.y,side:''};return}
  const calm=!p.hold&&!p.held&&!q.hold&&!q.held;
  if(b.hp<=0&&calm){settle(g);b.fallen=1;b.core=b.rupture=0;g.emit('fall',p,1);return}
  if(b.phase===1&&b.hp<=b.max/2&&calm){
   settle(g);Object.assign(b,{phase:2,core:0,cracked:0,rupture:0});M.echo=null;M.wait=420;M.rest=36;M.cool={};
   q.vx=sign(q.x-p.x||-p.face)*.3;q.vy=.16;q.ground=false;q.inv=max(q.inv,40);p.inv=30;g.emit('overload',p,1);return;
  }
  // Longue série subie : il se déchire hors de portée. Pas en rupture, et pas deux fois de suite.
  if(p.stun&&p.serie>=6&&!p.held&&!b.rupture&&g.clock>(b.slip||0)){b.slip=g.clock+420;p.stun=p.flung=0;p.tumble=false;p.reaction=null;p.steer=true;M.lean=g.rand()<.5?1:-1;M.high=0;g.start(p,'blink')}
  if(b.flash)b.flash--;if(b.core)b.core--;if(b.rupture)b.rupture--;
 }
 // Les deux corps retombent sur leurs pieds, plus rien ne vole : la cinématique et la reprise partent d'une image nette.
 function settle(g){
  g.things.length=0;
  for(const p of g.ps){const x=inside(g,p.x,1);if(p.reborn)continue;Object.assign(p,{x,y:0,lastX:x,lastY:0,vx:0,vy:0,rx:0,ry:0,ground:true,act:null,stun:0,flung:0,tumble:false,down:null,reaction:null,ledge:0,deep:null,guard:false,bubbled:0,hitlag:0,squat:0,buf:{},ball:null,wave:null,quake:null,bolt:null,bubble:null,hole:null,kod:0})}
  const [a,b]=g.ps;if(abs(a.x-b.x)<3)a.x=inside(g,b.x+(sign(a.x-b.x)||1)*3.2)===a.x?a.x-4*sign(b.x||1):inside(g,b.x+(sign(a.x-b.x)||1)*3.2);
  b.face=sign(a.x-b.x)||-1;a.face=-b.face;g.stop=0;
 }
 // Sorti du cadre : il ne perd pas de vie, il paie un dixième de sa réserve et rentre par une déchirure.
 function edge(g){
  const b=g.boss,p=g.ps[b.i];if(b.fallen||!g.out(p))return;
  const q=g.ps[1-b.i];q.hold=null;q.held=false;p.hold=null;p.held=false;
  g.emit('breach',p,1,p.x,p.y+1);b.hp=max(b.phase===1?floor(b.max/2):1,b.hp-round(b.max*.1));pressure(g);
  Object.assign(p,{x:inside(g,-q.x*.5,3),y:7,vx:0,vy:-.1,rx:0,ry:0,stun:0,flung:0,tumble:false,act:null,ground:false,inv:50,upUsed:false,jumps:1,reaction:null});p.lastX=p.x;p.lastY=p.y;p.mind.rest=26;
  g.emit('warp',p,1,p.x,p.y,{fromX:p.x,fromY:p.y});
 }
 // Fin d'un plongeon : le sol tremble de part et d'autre.
 function crash(g,p,a){if(a.t<a.m.prep)return;g.emit('quake',p,3,p.x,p.y);for(const s of [-1,1])put(g,p,'shock',{x:p.x+s*1.2,y:p.y,dir:s,v:.2,life:17,w:1,h:.9,m:'shock'});if(g.boss&&!g.boss.core&&!g.boss.rupture)open(g,p,'airD')}
 // ── Ce qui a quitté son corps.
 function step(g){
  const {things}=g;g.remote=true;
  for(const o of things.slice()){
   const p=g.ps[o.i],q=rival(g,p);if(p.id!==BOSS||o.dead)continue;if(++o.age<=0)continue;
   const free=!q.held&&!q.inv&&!q.reborn,blow=(m,dir)=>{if((o.kind==='orb'||o.dir)&&venus.mirror(q,o)){venus.renvoi(g,q,p,{vx:(o.dir||0)*(o.v||0),...o,y:o.dir?o.y+.6:o.y},chimeraShots[m],o.kind==='orb'?'ballon':'onde');if(o.kind==='orb')Object.assign(o,{state:'hand',dead:1});else o.dead=1;return}o.hit=true;g.hit(p,q,{...chimeraShots[m]},dir||sign(q.x-o.x)||p.face,0,false)},box=(w,h,y=o.y+h/2)=>({x:o.x,y,w,h});
   if(o.kind==='orb')orb(g,p,q,o,free,blow,box);
   else if(o.dir){
    // Ondes au sol : elles s'arrêtent au bout de la plateforme et se franchissent d'un saut.
    o.x+=o.dir*o.v;if(o.age>o.life||!floorsOf(g.map).some(([l,r,y])=>o.x>=l&&o.x<=r&&abs(y-o.y)<.1))o.dead=1;
    else if(!o.hit&&free&&reaches(box(o.w,o.h),q,o.dir*o.v)){if(o.m==='water'&&!q.guard){blow('water',o.dir)}else blow(o.m,o.dir)}
   }else if(o.kind==='seal'||o.kind==='geyser'){
    if(o.age===o.boom){g.emit(o.kind==='seal'?'detonate':'geyser',p,o.kind==='seal'?2:3,o.x,o.y+(o.air?1:.4));if(free&&reaches(o.kind==='seal'?box(2,1.7):box(1.7,5),q))blow(o.kind)}
    if(o.age>o.boom+20)o.dead=1;
   }else if(o.kind==='well'){
    const dx=o.x-q.x,dy=o.y-q.y-1.1,d=hypot(dx,dy);
    if(o.age<o.boom&&free&&!q.ledge&&d<o.r&&d>.2){const k=.05*min(1,o.age/30);q.x+=dx/d*k;if(!q.ground)q.y+=dy/d*k*.6}
    if(o.age===o.boom){g.emit('pot',p,2,o.x,o.y-1);if(free&&reaches(box(3,3,o.y),q))blow('well')}
    if(o.age>o.boom+18)o.dead=1;
   }else if(o.kind==='bolt'){if(o.age===1){g.emit('bolt',p,1,o.x,o.y);if(free&&reaches(box(1.3,5),q))blow('bolt')}if(o.age>14)o.dead=1}
   else if(o.kind==='burst'){if(o.age===1){g.emit('detonate',p,3,o.x,o.y);if(free&&reaches(box(2.4,2.4,o.y),q))blow('burst')}if(o.age>16)o.dead=1}
   else if(o.kind==='column'){if(o.age>24)o.dead=1}
   else if(o.kind==='echo'){
    // Silhouette d'un des neuf : elle s'arme longtemps, frappe une fois, s'efface.
    const m=books[o.id][o.key],z=m.zone,k=o.age-44;
    if(k>=0&&k<8&&!o.hit&&free&&reaches({x:o.x+o.face*z.x,y:o.y+z.y,w:z.w,h:z.h},q))blow('replica',o.face);
    if(k===0)g.emit('swish',p,1,o.x,o.y+1);if(o.age>80)o.dead=1;
   }
  }
  g.remote=false;for(let i=things.length;i--;)if(things[i].dead)things.splice(i,1);
 }
 function orb(g,p,q,o,free,blow,box){
  if(o.state==='hand'){o.x=p.x+p.face*1.4;o.y=p.y+2.4;if(p.stun||p.held)o.dead=1;return}
  if(o.state==='ballO'){
   // En orbite : il tourne autour de lui, touche, laisse un répit, puis part.
   o.turn+=.085;const r=min(2.7,o.age*.09);o.x=p.x+r*cos(o.turn);o.y=p.y+1.7+.55*r*sin(o.turn);o.z=r*sin(o.turn)*.4;if(o.cool)o.cool--;
   if(!o.cool&&free&&reaches(box(.8,.8,o.y),q)){blow('ballO',sign(q.x-p.x));o.cool=46}
   if(o.age>250||p.stun&&o.age>40)Object.assign(o,{state:'ballD',age:0,hit:false,vx:p.face*.3});return;
  }
  if(o.state==='ballI'){
   o.x+=o.vx;o.vx*=.985;const dx=o.x-q.x,dy=o.y-q.y-1.1,d=hypot(dx,dy);
   if(o.age>18&&o.age<o.boom&&free&&!q.ledge&&d<3.4&&d>.2){q.x+=dx/d*.045;if(!q.ground)q.y+=dy/d*.025}
   if(o.age===o.boom){g.emit('pot',p,3,o.x,o.y-1);if(free&&reaches(box(3.2,3.2,o.y),q))blow('ballI')}
   if(o.age>o.boom+6)o.dead=1;return;
  }
  // Tir courbé : la courbe se décide une fois, à mi-vol ; elle ne suit pas une esquive.
  if(o.bend&&o.age===24){o.bend=0;o.vx+=clamp((q.x-o.x)/40-o.vx,-.06,.06)}
  if(o.state==='ballC')o.vy-=.0115;o.x+=o.vx;o.y+=o.vy||0;
  const f=floorAt(g,o.x,o.y);if(o.state==='ballC'&&o.y<f+.4&&abs(o.x)<g.map.edge&&o.vy<0){o.y=f+.4;o.vy=.17;o.vx*=.8;if(o.bounced)o.dead=1;o.bounced=1;g.emit('bounce',p,1,o.x,o.y)}
  // Une frappe adverse le détourne : inoffensif, il s'éteint.
  if(!o.hit&&active(q.act)&&q.act.m.zone.w&&strikes(q,{x:o.x,y:o.y,w:.8,h:.8})){o.hit=true;o.dead=1;g.emit('shatter',p,1,o.x,o.y);return}
  if(!o.hit&&free&&reaches(box(.85,.85,o.y),q,o.vx,o.vy)){blow(o.state,sign(o.vx));o.dead=1}
  if(o.age>130||abs(o.x)>g.map.blast.right)o.dead=1;
 }
 // ── Observer. Il compte ce que l'adversaire a déjà fait ; rien ici ne lit une touche.
 function watch(g,p,q){
  const M=p.mind,s=M.seen,a=q.act;
  if(a&&a!==M.act&&a.t>=a.m.prep){M.act=a;s.total++;s.since++;const k=a.key;s[k==='grab'?'grab':!q.ground||k.startsWith('air')?'air':a.m.kind==='shot'||a.m.kind==='wave'||a.m.kind==='bubble'?'shot':'near']++;for(const n of ['near','shot','air','grab'])s[n]*=.93}
  if(q.guard&&g.clock%16===0)s.guard=s.guard*.95+1;
  if(M.echo){if(--M.echo.t<=0){M.echo=null;M.wait=g.boss?.phase>1?420:660}}
  else if(M.wait>0)M.wait--;
  else if(s.since>=9){s.since=0;M.echo={id:q.id===BOSS?floor(g.rand()*9):q.id,t:660};g.emit('assimilate',p,1,p.x,p.y+2.2)}
 }
 // ── Décider. Rend des commandes ordinaires ; une attaque choisie passe par p.order et suit le même chemin qu'une touche.
 function order(g,p,key,lean=0){p.mind.last=[key,...p.mind.last].slice(0,3);p.mind.cool[key]=g.clock+(plans[key]?.[3]??120)*near(1.5,1,I(g)/10);p.order=key;if(lean)p.mind.lean=lean}
 function think(g,p,q){
  const M=p.mind,b=g.boss,v=I(g),k=v/10,dx=q.x-p.x,dist=abs(dx)/modOf(p,'size'),dir=sign(dx)||p.face,e=g.map.edge,u=neutral(),up=q.y-p.y,phase=b?.phase||2;
  p.steer=true;watch(g,p,q);if(b?.idle)return u;
  if(p.ledge)return {x:-sign(p.x),y:0,jump:p.ledge<40};
  if(p.stun||p.tumble||p.down){M.next='';
   if(p.tumble&&p.vy<0&&!p.techLock&&p.y<1.2&&g.rand()<.02+.06*k)u.guard=true;
   if(p.down&&p.down.t>feel.downMin&&g.rand()<.05+.08*k)return dist<3&&g.rand()<.4?{x:0,y:0,light:!p.prev.light}:{x:0,y:1};
   return u}
  if(p.hold||p.held)return u;
  const off=abs(p.x)>e-.1;
  // Hors du terrain : saut, puis l'ascension.
  if(!p.ground&&(off||p.y<-.1)){
   u.x=-sign(p.x);if(!p.act&&p.vy<.02){if(p.jumps&&p.y<1)u.jump=!p.prev.jump;else if(!p.upUsed&&p.y<.4){p.face=-sign(p.x);p.order='specialU'}}return u}
  // Rupture ou noyau ouvert : il subit, c'est au joueur.
  if(p.ground&&!p.act&&b){if(b.rupture>0||M.break){M.break=false;p.order='kneel';return u}if(b.core>20&&M.glitch){M.glitch=false;p.order='glitch';return u}}
  if(p.act){
   const a=p.act;
   if(a.charging)return {x:0,y:0,heavy:a.held<M.held};
   if(!p.ground&&a.key.startsWith('air'))u.x=clamp(dx,-1,1)*.6;
   // Enchaînement décidé pendant le coup, joué après sa récupération.
   if(!M.next&&a.hit&&a.t===a.m.prep+a.m.active&&chains[a.key]&&g.rand()<(phase>1?.3+.4*k:.1+.3*k)&&!(b?.core)){const l=chains[a.key];M.next=l[floor(g.rand()*l.length)]}
   return u;
  }
  if(q.reborn||q.protect>12||q.inv>14){M.rest=max(M.rest,16);return {x:dist<4?-dir*.5*(abs(p.x)<e-2):0,y:0}}
  // Repousser la sortie du chemin en l'air : chercher la cible, puis choisir un aérien.
  if(!p.ground){
   u.x=clamp(dx*.7,-1,1);u.jump=!!M.air&&p.vy>0;if(M.air&&p.vy<(M.air==='airF'?.24:.12)){const k=M.air;M.air='';if(p.y>.8)p.order=k==='airF'&&dx*p.face<0?'airB':k==='airF'&&up>1.6?'airU':k}
   return u}
  if(M.next){const n=M.next;M.next='';if(n==='airF'){leap(M,u,'airF');return u}
   if(plans[n]===undefined||dist<=(plans[n][1]||9)+1){order(g,p,n==='ballD'?'special':n,-dir);M.shot=n==='ballD'?n:M.shot;return u}}
  if(b?.only){if(--M.rest<=0){M.rest=70;perform(g,p,q,b.only,dir,u)}else u.x=dist>3?dir*.6:0;return u}
  // Punir : une récupération visible, après un temps de réaction qui dépend de l'intensité.
  const a=q.act,late=round(near(24,10,k)),end=a&&!a.charging?a.m.prep+a.m.active:0;
  if(a&&a!==M.judged&&a.t>=end&&a.t>=late&&!a.hit){M.judged=a;const left=end+a.m.recovery-a.t;if(left>14&&g.rand()<.15+.65*k){
   if(dist<2.7){order(g,p,'jab');return u}if(dist<3.9&&left>20){order(g,p,'side');return u}if(dist<6.5&&left>24){order(g,p,'dash');return u}}}
  // Se protéger d'un coup déjà lancé depuis assez longtemps, rarement.
  if(M.shield>0){M.shield--;return {x:0,y:0,guard:true}}
  if(a&&a!==M.feared&&a.t>=late&&a.t<end&&dist<3){M.feared=a;if(g.rand()<.08+.3*k&&p.shield>40){if(g.rand()<(lead(p)===1?.6:.22)&&ready(g,M,'specialD')){order(g,p,'specialD');return u}M.shield=16;return u}}
  // Tentative unique de PROJECT ZERO, quand il n'a presque plus de vie.
  if(b&&!b.ult&&b.phase>1&&b.hp<b.max*.2&&dist<4.6&&dist>1&&q.ground&&!q.stun&&M.rest<20){order(g,p,'ult');return u}
  if(M.rest>0){
   M.rest--;
   // Entre deux attaques il se déplace : garde sa distance, tourne, avance. Ballon en main, il dribble.
   if(--M.walk<=0){M.walk=18+floor(g.rand()*30);M.lean=dist>4.6?1:dist<2.1?(g.rand()<.6?-1:1):g.rand()<.55?1:g.rand()<.5?0:-1}
   u.x=dir*M.lean*(dist>7?1:.62);if(M.lean<0&&abs(p.x)>e-3&&p.x*dx<0)u.x=dir;if(dist<1.7)u.x=0;
   if(abs(p.x+u.x)>e-1)u.x=0;
   return u}
  // Choisir. Poids de base, puis distance, hauteur, habitudes, assimilation, répétition.
  const s=M.seen,all=max(4,s.near+s.shot+s.air+s.grab),want={};let sum=0;
  for(const [key,[lo,hi,w,,ph=1]] of Object.entries(plans)){
   if(ph>phase||!ready(g,M,key))continue;let n=w;
   if(key==='geyser'&&lead(p)!==7)continue;if(key==='geyser')n=.2;
   if(dist<lo||dist>hi)n*=dist<lo?max(0,1-(lo-dist)*.8):max(0,1-(dist-hi)*1.2);
   if(up>1.4&&['jab','down','grab','side','heavy','heavyD','dash','specialF','extinct'].includes(key))n*=.12;
   if(s.guard>4&&(key==='grab'||key==='specialF'))n*=1.8;if(s.shot>all*.4&&['dash','specialF','blink'].includes(key))n*=1.7;if(s.air>all*.45&&['heavyD','down','extinct'].includes(key))n*=.6;
   if(s.near>all*.6&&key==='specialD')n*=2.2;
   n*=M.last[0]===key?.12:M.last.includes(key)?.4:1;n*=M.echo?echoes[M.echo.id][key]??1:1;if(phase>1&&key==='blink')n*=1.8;
   if(q.stun||q.down)n*=['special','blink','collapse','replica','extinct'].includes(key)?1:.25;
   if(n>0){want[key]=n;sum+=n}
  }
  if(up>1.4&&dist<2.6){for(const [key,n] of [['up',4],['heavyU',2],['airU',2]])if(ready(g,M,key)){want[key]=n;sum+=n}}
  let r=g.rand()*sum;for(const key in want)if((r-=want[key])<=0){perform(g,p,q,key,dir,u);M.rest=round(near(72,24,k)*(phase>1?.8:1)*(.7+.6*g.rand()));return u}
  u.x=dist>2.6?dir:0;return u;
 }
 const ready=(g,M,key)=>(M.cool[key]||0)<=g.clock;
 const leap=(M,u,key)=>{M.air=key;u.jump=true};
 function perform(g,p,q,key,dir,u){
  const M=p.mind,k=I(g)/10;p.face=dir;
  if(/^air/.test(key)){M.last=[key,...M.last].slice(0,3);M.cool[key]=g.clock+(plans[key]?.[3]??160);M.air=key;u.jump=true;u.x=dir*.8;return}
  if(key.startsWith('ball')){M.shot=key;key='special'}
  else if(key==='special'){
   const l=lead(p),o=orbOf(g,p);if(!o||o.state==='hand')M.shot=l===2?['ballK','ballC'][floor(g.rand()*2)]:l===8?['ballI','ballO'][floor(g.rand()*2)]:['ballD','ballC','ballK','ballO','ballI'][floor(g.rand()*(3+2*min(1,k+.4)))];
   else{order(g,p,'blink',-dir);return}
  }
  if(key==='blink'){M.high=g.rand()<.35+.2*(lead(p)===0)?3.4:0;if(M.high)M.next='airF'}
  // Smash parfois chargé : la pose tenue laisse le temps de partir.
  M.held=key.startsWith('heavy')&&g.rand()<.35?10+floor(g.rand()*26):0;
  order(g,p,key,key==='blink'?(g.rand()<.6?dir:-dir):0);
 }
 // La commande choisie part ici : p.order remplace une pression.
 function obey(g,p){
  let k=p.order;p.order='';if(!k)return false;
  if(k==='special'&&orbOf(g,p)?.state==='hand')k='special';
  if(!p.ground&&!/^(air|specialU|blink)/.test(k)||p.ground&&k.startsWith('air'))return false;
  if(k==='specialU'&&p.upUsed)return false;
  g.start(p,k,p.mind.held>0&&k.startsWith('heavy'));if(p.act.loadAt)p.act.src='heavy';return true;
 }
 // Le ballon né, un tir suit : même main, nouvelle préparation.
 function follow(g,p,a){if(a.key==='special'&&p.steer&&p.mind.shot&&orbOf(g,p)&&p.ground&&!p.stun)g.start(p,p.mind.shot)}
 // ── Ce que l'image lit (chimere/gestes.js). Rien ici ne revient dans le jeu.
 const nineHands=[0xffc53d,0x35e6ff,0x9fff5a,0xff8a3d,0x3f8cff,0xb06bff,0xff4f9a,0x2fd6c4,0xd9d2ff];
 function look(g,p){
  const b=g.boss,M=p.mind,o=orbOf(g,p),phase=b?.phase||1,a=p.act,S=p.chimera||(p.chimera={ball:0,core:0,hurt:0}),to=(k,v,s=.12)=>S[k]=near(S[k]||0,v,s);
  S.phase=phase;S.tint=M.echo&&typeof vfx!=='undefined'?colorOf(M.echo.id):undefined;S.multi=phase>1?.55+(M.echo?-.35:0):0;
  to('hurt',(b?1-b.hp/b.max:min(1,p.hp/150))*.5+(p.stun?.5:0));to('core',b?.core>0?1:0,.2);S.eye=undefined;
  S.spectral=a&&/^(heavyU|up|ult|airU)$/.test(a.key)||p.hold?6:lead(p)===6?4:phase>1?6:2;
  S.arms=a?.key==='glitch'||a?.key==='kneel'?.35:1;S.hands=a?.key==='nine'?nineHands:undefined;S.flame=a&&/^(down|airB|specialU|ballK)$/.test(a.key)?1.9:lead(p)===4?1.5:1;
  const idle=!a&&p.ground&&!p.stun&&(g.clock%900)>640;
  to('ball',o?.state==='hand'||idle&&!o?1:0,.14);S.ballAt=o?.state==='hand'&&p.anim==='run'?[1.7,.5+1.35*abs(cos(g.clock*.16)),.75]:undefined;
  S.rate=b?.rupture?1.8:1;S.loose=phase>1?1:a?.key==='heavy'&&a.t<a.m.prep?a.t/a.m.prep:0;S.gone=b?.fallen;
 }
 const colorOf=id=>{const c=vfx.palettes[id]?.[1];return typeof c==='string'?parseInt(c.slice(1),16):c};
 // Écarts du combattant de boss : une seule vie, un quart plus grand que son gabarit de Versus.
 const mods={lives:-2,size:1.25};
 return {mods,grit,born,setup,tune,route,begin,act,sweet,afterHit,carry,counter,armored,wound,clock,edge,crash,step,think,obey,follow,look,orbOf,chest,plans,echoes,lead};
})();
