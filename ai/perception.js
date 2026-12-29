'use strict';
// L'ORDINATEUR, 2/5 : CE QU'IL VOIT ET CE QU'IL RETIENT.
// Chaque pas, une photo de l'adversaire entre dans une file ; il décide sur la photo prise il y a quelques pas, prolongée par la
// physique. Un coup n'existe donc pour lui qu'une fois commencé, puis vu. Rien n'est écrit dans le duel : tout vit ici, par duel.
const minds=new WeakMap();
function mindOf(g,p){
 let l=minds.get(g);if(!l)minds.set(g,l=[]);
 return l[p.i]??={ring:[],who:null,late:0,lateAt:-999,seen:null,was:null,plan:null,think:0,habits:{},moods:{guard:0,air:0,still:0},open:[],mine:[],trace:[],judged:null,err:0,bored:0,mode:'neutre',best:[],why:'',goal:'',alert:0,...memoryFrom(g.styles?.[p.i]?.memoire)};
}
const shotOf=b=>b&&{x:b.x,y:b.y,vx:b.vx||0,vy:b.vy||0,age:b.age||0,back:!!b.returning,done:!!b.hit,turned:!!b.reflected,plunge:!!b.plunge,r:b.r,reach:b.reach,n:b.n,bounces:b.bounces};
const photo=(g,q)=>({at:g.clock,id:q.id,i:q.i,mods:q.mods,x:q.x,y:q.y,vx:q.vx,vy:q.vy,rx:q.rx,ry:q.ry,face:q.face,ground:q.ground,run:q.run,act:q.act,key:q.act?.key,m:q.act?.m,t:q.act?.t||0,charging:!!q.act?.charging,hit:!!q.act?.hit,sport:q.act?.sport,
 stun:q.stun,block:q.block,lag:q.lag,flung:q.flung,fly:q.fly,beat:q.beat,guard:q.guard,shield:q.shield,ledge:q.ledge,down:q.down?q.down.t:-1,side:q.down?.side,tumble:q.tumble,inv:q.inv,protect:q.protect,reborn:!!q.reborn,body:q.body,held:q.held,hold:!!q.hold,jumps:q.jumps,upUsed:q.upUsed,deep:!!q.deep,bubbled:q.bubbled,dry:q.dry,hp:q.hp,mark:q.mark,seals:q.seals,rocks:q.rocks,meter:q.meter,squat:q.squat,by:q.launchedBy,
 ball:shotOf(q.ball),wave:shotOf(q.wave),bubble:shotOf(q.bubble),quake:shotOf(q.quake),hole:shotOf(q.hole),
 things:q.id===venus.ID||q.id===alessia.ID?g.things.filter(o=>o.i===q.i&&!o.dead).map(o=>({id:o,kind:o.kind,x:o.x,y:o.y,vx:o.vx||(o.dir||0)*(o.v||0),vy:o.vy||0,etat:o.etat,hit:o.hit,age:o.age,dir:o.dir})):[]});
// Trajectoire d'un corps sur n pas avec la physique du moteur : allure, recul, gravité, dérive et sols. Lecture seule.
// o : ux stick tenu, jump saut au départ, hold saut tenu, double pas du double saut, fast chute rapide.
function forecast(g,b,n,o={}){
 const floors=floorsOf(g.map),B=bodyOf(b),xs=new Float32Array(n+1),ys=new Float32Array(n+1),out=g.map.blast,edge=g.map.edge;
 const c={id:b.id,mods:b.mods,x:b.x,y:b.y,vx:b.vx,vy:b.vy,rx:b.rx||0,ry:b.ry||0,stun:b.stun||0,flung:b.flung,fly:b.fly||0,beat:b.beat||0,fast:!!b.fast,hang:b.hang||0,bubbled:b.bubbled||0,ground:b.ground,act:null,u:{x:o.ux||0}};
 let land=c.ground?0:-1,free=c.stun?-1:0,exit=0,jumping=!!b.jumping;
 if(o.jump&&c.ground){c.vx*=(b.run||0)>6?feel.runJump:feel.dashJump;c.vy=B.jump;c.ground=false;jumping=true;land=-1}
 let l=0,r=0;if(c.ground){const f=floors.find(([a,z,h])=>c.x>=a&&c.x<=z&&Math.abs(h-c.y)<.1);l=f?f[0]:-1e9;r=f?f[1]:1e9}
 xs[0]=c.x;ys[0]=c.y;
 for(let t=1;t<=n;t++){
  if(o.double===t){if(c.vx*c.u.x<0)c.vx*=feel.doubleTurn;c.vy=B.double;c.hang=0;c.fast=false;c.ground=false;jumping=true}
  if(c.stun){c.beat+=g.launchPace(c);if(c.beat>=1){c.beat--;if(!--c.stun)free=t}}
  else if(!c.ground){
   if(jumping&&!o.hold&&c.vy>B.hop){c.vy=Math.max(B.hop,c.vy-feel.hopCut);if(c.vy===B.hop)jumping=false}
   if(o.fast&&c.vy<0){c.fast=true;if(c.vy>-feel.fastFall)c.vy=Math.max(-feel.fastFall,c.vy-feel.fastPull)}
   c.vx=c.rx+g.drift(c,c.vx-c.rx,B.air,1);
  }
  if(c.ground){
   if(c.stun||o.slide)c.vx*=.88;
   c.x+=c.vx;if(!c.stun){if(c.x<l){c.x=l;c.vx=0}else if(c.x>r){c.x=r;c.vx=0}}
  }else{
   const pace=g.launchPace(c),lift=pace*g.climbPace(c);c.fly=c.stun&&c.flung?c.fly+1:0;
   const last=c.y;c.x+=c.vx*pace;
   if(!c.flung&&!c.stun)c.rx=c.ry=0;else if(c.rx||c.ry){const h=Math.hypot(c.rx,c.ry),k=h>recoil*feel.decay*pace?1-recoil*feel.decay*pace/h:0;c.vx-=c.rx*(1-k);c.vy-=c.ry*(1-k);c.rx*=k;c.ry*=k}
   if(c.bubbled){c.vx*=.86;c.vy=.02}else g.fall(c,lift);
   if(!c.stun&&c.vy>0&&c.y>out.top-3.4)c.vy=Math.min(c.vy,Math.max(0,(out.top-2.15-c.y)*.18));
   c.y+=c.vy*lift;
   if(c.vy<=0)for(const [a,z,h] of floors)if(last>=h-.001&&c.y<=h&&c.x>=a&&c.x<=z){c.y=h;c.vy=0;c.vx*=feel.landKeep;c.rx=c.ry=0;c.ground=true;l=a;r=z;if(land<0)land=t;break}
   if(!exit&&(c.x<out.left||c.x>out.right||c.y<out.bottom||c.y>out.top))exit=c.stun?t:-t;
   if(!exit&&c.stun&&goalCrossed(g,c,xs[t-1],last))exit=t;
  }
  xs[t]=c.x;ys[t]=c.y;
 }
 return {xs,ys,n,land,free,exit,edge,vx:c.vx,vy:c.vy};
}
// Cage ou panier traversé par un corps projeté.
function goalCrossed(g,c,x,y){
 for(const z of g.env.goals)if(z.s*c.x-.45>z.mouth&&z.s*x-.45<=z.mouth&&c.y+2.1<z.height+.25)return true;
 for(const h of g.env.hoops)if(y+1.1>=h.y&&c.y+1.1<h.y&&Math.abs(c.x-h.x)<h.r-.12)return true;
 return false;
}
// Un geste qui déplace son auteur (remontée, charge, esquive) suit son relevé, puis la chute libre reprend.
function actPath(g,b,n){
 if(b.id===BOSS)return null;
 const K=kitOf(b,b.key),P=K?.path;if(!P)return null;
 const i0=Math.max(0,b.t-1),end=Math.min(K.free,P.length/2-1),xs=new Float32Array(n+1),ys=new Float32Array(n+1),x=t=>P[2*t],y=t=>P[2*t+1];
 // Une esquive va où la vitesse la porte ; le relevé, lui, est fait sur place.
 const own=b.key==='dodge'?b.vx:0;let t=0,cx=b.x,cy=b.y,v=own,land=b.ground?0:-1;
 for(;t<=n&&i0+t<=end;t++){
  cx=b.x+b.face*(x(i0+t)-x(i0));cy=Math.max(b.y+(y(i0+t)-y(i0)),floorUnder(g,cx,b.y)??-99);if(own){cx=xs[Math.max(0,t-1)]||b.x;if(t){cx+=v;if(i0+t>14)v*=feel.dodgeKeep}cy=b.y}
  xs[t]=cx;ys[t]=cy;
 }
 if(t<=n){
  const k=Math.max(1,t-1),f=forecast(g,{...b,act:null,x:cx,y:cy,vx:xs[k]-xs[k-1],vy:Math.min(0,ys[k]-ys[k-1]),rx:0,ry:0,stun:0,flung:0,ground:floorUnder(g,cx,cy)!==null&&cy-floorUnder(g,cx,cy)<.05},n-t+1);
  for(let i=1;t<=n;t++,i++){xs[t]=f.xs[i];ys[t]=f.ys[i]}if(f.land>=0&&land<0)land=n-f.n+f.land;
 }
 return {xs,ys,n,land,free:0,exit:0};
}
// Ce qu'il croit de l'adversaire maintenant. x, y : position estimée ; path[dt+k] : position dans k pas ; lock : pas avant qu'il puisse agir.
function look(g,p,q,M,S){
 const R=M.ring;
 if(M.who!==q){R.length=0;M.who=q;M.was=null;M.open.length=0}
 R.push(photo(g,q));if(R.length>48)R.shift();
 if(g.clock-M.lateAt>50){M.lateAt=g.clock;M.late=Math.max(3,Math.round(S.react*(.88+g.rand()*.24)))}
 // Un coup qu'il vient lui-même de porter se confirme plus vite : il l'attendait.
 const old=R[Math.max(0,R.length-1-M.late)],near=R[Math.max(0,R.length-1-Math.round(M.late*.4))];
 const mine=near.at>old.at&&(near.stun&&near.by===p.i||near.block||near.held||near.reborn||near.bubbled),ph=mine?near:old,dt=g.clock-ph.at;
 const drive=!ph.stun&&!ph.act&&!ph.ledge&&!ph.guard&&ph.down<0&&Math.abs(ph.vx)>.05?Math.sign(ph.vx)*(ph.ground?1:.6):0;
 const s={...ph,dt,late:M.late};
 s.path=ph.ledge||ph.reborn||ph.held||ph.deep?null:ph.act&&!ph.charging&&!ph.stun&&/^(special|follow|dash|dodge)/.test(ph.key)&&actPath(g,ph,dt+64)||forecast(g,ph,dt+64,{ux:drive,slide:!!ph.act||ph.guard||ph.down>=0});
 s.x=s.path?s.path.xs[dt]:ph.x;s.y=s.path?s.path.ys[dt]:ph.y;
 if(s.path&&!ph.ground)s.ground=s.path.land>=0&&s.path.land<=dt;
 if(ph.act!==M.actSeen){M.actSeen=ph.act;M.err=(g.rand()-.5)*S.slop*26}
 let lock=0;s.now=ph.t;s.phase='';
 if(ph.stun)lock=(s.path?.free>=0?s.path.free:60)-dt;
 else if(ph.act&&!ph.charging){s.now=ph.t+dt;const on=ph.m.prep,off=on+ph.m.active,end=freeAt(ph);lock=end-s.now+M.err;s.phase=s.now<on?'prep':s.now<off?'actif':'suite';if(end<=s.now)s.act=null,lock=0,s.phase=''}
 else if(ph.charging)s.phase='charge';
 else if(ph.block||ph.lag)lock=Math.max(ph.block,ph.lag)-dt;
 else if(ph.down>=0)lock=Math.max(0,feel.downMin-ph.down-dt)+6;
 else if(ph.bubbled)lock=ph.bubbled-dt;
 s.lock=Math.max(0,lock);
 s.dx=s.x-p.x;s.dist=Math.abs(s.dx);s.dir=Math.sign(s.dx)||p.face;s.dy=s.y-p.y;
 s.below=floorUnder(g,s.x,s.y);s.off=s.below===null&&!s.ground&&!ph.reborn;
 s.at=k=>s.path?[s.path.xs[Math.min(s.path.n,dt+k)],s.path.ys[Math.min(s.path.n,dt+k)]]:[s.x,s.y];
 s.safe=ph.reborn||ph.protect>dt+2||ph.inv>dt+8;
 return M.seen=s;
}
// Sol le plus haut sous un point, ou null au-dessus du vide.
function floorUnder(g,x,y){let best=null;for(const [l,r,h] of floorsOf(g.map))if(x>=l&&x<=r&&h<=y+.3&&(best===null||h>best))best=h;return best}

// HABITUDES. Une situation s'ouvre (il approche, sa cible se relève…), le premier geste notable de l'adversaire la ferme et s'inscrit.
// Deux mémoires : l'une oublie vite, l'autre lentement et pèse moins. Une habitude abandonnée s'efface donc en une dizaine de gestes.
const memoryFrom=o=>o?{long:JSON.parse(JSON.stringify(o))}:{long:{}};
function learn(M,when,what,weight=1){
 for(const [T,keep] of [[M.habits,.88],[M.long,.985]]){const h=T[when]??={};for(const k in h)h[k]*=keep;h[what]=(h[what]||0)+weight}
}
const countOf=h=>{let n=0;for(const k in h)n+=h[k];return n};
// Chance estimée d'un geste dans une situation. Sans assez d'exemples, elle reste à la valeur ordinaire (prior).
function odds(M,S,P,when,what,prior){
 const a=M.habits[when],b=M.long[when],n=countOf(a)+.35*countOf(b),k=(a?.[what]||0)+.35*(b?.[what]||0);
 return prior+((k+prior*3)/(n+3)-prior)*S.read*(.6+.8*P.adaptability);
}
const sureOf=(M,when)=>{const n=countOf(M.habits[when])+.35*countOf(M.long[when]);return n/(n+3)};
function gestureSeen(a,b,p){
 if(b.act&&b.act!==a.act){
  const k=b.key,kind=b.m.kind;
  if(k==='dodge')return Math.abs(b.vx)<.05?'esquive':(b.vx*(p.x-b.x)>0?'roule+':'roule-');
  if(k==='rise'||k==='tech')return 'leve';if(k==='getup')return 'frappe';if(k==='riseroll'||k==='techroll')return b.vx*(p.x-b.x)>0?'roule+':'roule-';
  if(kind==='shot'||kind==='wave'||kind==='bubble')return 'tir';if(kind==='grab'||kind==='capture')return 'saisie';if(kind==='counter')return 'contre';
  return k.startsWith('heavy')?'smash':k.startsWith('air')?'aerien':'coup';
 }
 if(b.guard&&!a.guard)return 'garde';
 if(!b.stun&&!b.ground&&a.ground&&b.vy>.1)return 'saut';
 if(!b.ground&&b.jumps<a.jumps)return 'double';
 return '';
}
const windows={approche:34,garde:30,releve:60,chute:44,rate:30,loin:70,retour:80,bord:90};
function retain(g,p,M,s){
 const a=M.was,b=s.photo=M.ring[Math.max(0,M.ring.length-1-M.late)];
 for(const [k,on] of [['guard',b.guard],['air',!b.ground&&!b.stun],['still',!b.act&&!b.stun&&Math.abs(b.vx)<.03]])M.moods[k]+=((on?1:0)-M.moods[k])*.006;
 if(a&&a!==b){
  const did=gestureSeen(a,b,p),open=(w)=>{if(!M.open.some(o=>o.w===w))M.open.push({w,at:g.clock})};
  if(did){for(const o of M.open)learn(M,o.w,did);M.open.length=0;learn(M,'tout',did);if(did==='coup'||did==='aerien'||did==='smash'||did==='tir')learn(M,'coups',b.key)}
  if(a.ledge&&!b.ledge){learn(M,'bord',b.ground?'monte':'lache');learn(M,'attente',a.ledge>50?'vite':a.ledge>22?'moyen':'tard')}
  if(b.block&&!a.block)open('garde');
  if(b.down>=0&&a.down<0)open('releve');
  if(a.stun&&!b.stun&&!b.ground)open(s.off?'retour':'chute');
  if(!b.stun&&b.ground){
   if(s.dist<4.2&&p.vx*s.dx>0&&Math.abs(p.vx)>.07&&!p.act&&g.clock-(M.nearAt??-99)>45){M.nearAt=g.clock;open(M.mine.at(-1)==='bond'&&M.mine.at(-2)==='bond'?'apresBonds':'approche');if(M.open.at(-1)?.w==='apresBonds')open('approche')}
   if(s.dist>5.5&&g.clock-(M.farAt??-99)>80){M.farAt=g.clock;open('loin')}
  }
  // Une situation sans geste compte aussi : il attend.
  M.open=M.open.filter(o=>g.clock-o.at<(windows[o.w]||34)||(learn(M,o.w,'rien'),false));
 }
 M.was=b;
}
