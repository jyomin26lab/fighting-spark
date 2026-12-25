'use strict';
// L'ORDINATEUR, 3/5 : SES COUPS. Portée réelle, issue probable et suites, tirées des volumes et de la physique du moteur.
// Rien n'est écrit à la main : un coup retouché dans SPARK STUDIO ou un nouvel athlète est relevé à son tour, une fois.
const kits=new WeakMap();
// Relevé d'un coup : pour chaque pas actif, ses zones autour du départ du geste (tourné vers la droite) et le chemin parcouru.
function kitOf(p,key){
 const m=books[p.id][key];if(!m?.prep)return null;
 const size=modOf(p,'size');let k=kits.get(m);if(k&&k.feel===feelName&&k.size===size&&k.body===p.body)return k;
 const air=key.startsWith('air'),frames=[],path=[];
 k={key,m,kind:m.kind,prep:m.prep,end:m.prep+m.active,free:freeAt({key,m}),air,size,body:p.body,feel:feelName,frames,path,T:traitsOf(p.id,key,m),dmg:m.damage};
 if(p.id===BOSS||key==='ult'){const z=m.zone||{x:1,y:1,w:1,h:1},f=[boxed({x:z.x*size,y:z.y*size,w:Math.max(.1,z.w*size),h:Math.max(.1,z.h*size)},'coeur')];for(let t=m.prep;t<k.end;t++)frames[t]=f;for(let t=0;t<=k.end+m.recovery;t++)path.push(0,0)}
 else{
  const g=new Duel([p.id,0],2,2,0,{seed:1}),[a,b]=g.ps;a.mods=p.mods;a.body=p.body;a.x=0;a.face=1;b.x=-9;b.held=true;
  if(air){a.y=6;a.ground=false}
  g.start(a,key);const act=a.act;
  for(let t=0;t<k.end+m.recovery;t++){
   const cur=a.act;g.stop=0;b.held=true;b.x=-9;g.tick([neutral(),neutral()]);
   path.push(a.x,air?0:a.y);
   if(cur!==act){while(path.length<2*(k.end+m.recovery+1))path.push(a.x,air?0:a.y);break}
   if(t>=k.prep&&t<k.end&&m.zone?.w&&['strike','grab','capture'].includes(m.kind)){
    const was=a.act;a.act={...act,t,m:act.m,key};const v=hitVolumes(a,gestureOf(a,t),0,0);a.act=was;frames[t]=v;
   }
  }
 }
 // Encombrement total, pour écarter vite un coup hors de portée.
 let [l,r,lo,hi]=[9,-9,9,-9];frames.forEach((f,t)=>f.forEach(v=>{const x=path[2*t]||0,y=air?0:path[2*t+1]||0;l=Math.min(l,x+Math.min(v.x1,v.x2)-v.r);r=Math.max(r,x+Math.max(v.x1,v.x2)+v.r);lo=Math.min(lo,y+Math.min(v.y1,v.y2)-v.r);hi=Math.max(hi,y+Math.max(v.y1,v.y2)+v.r)}));
 // drift : où le geste le mène, au bout de lui-même.
 Object.assign(k,{l,r,lo,hi,drift:path.at(-2)||0,reachX:Math.max(...path.filter((_,i)=>i%2===0),0)});
 kits.set(m,k);return k;
}
// Ce coup peut-il toucher un corps dans cet état ? (corps allongé, au sol, en l'air)
const suits=(k,s)=>!(s.down>=0&&!k.T.downed||s.ground&&k.T.grounded===false||!s.ground&&k.T.airborne===false);
const bodySeg=(x,y,size,low)=>low?{x1:x-.5,x2:x+.5,y1:y+.3,y2:y+.3,r:.28}:{x1:x,x2:x,y1:y+.4*size,y2:y+1.72*size,r:.33*size};
// Pas de contact si le geste part maintenant, ou -1. me(t) et foe(t) : positions des deux corps t pas plus tard.
function contact(k,face,me,foe,s,slop=0){
 const size=s.mods?.size??1,low=s.down>=0;
 for(let t=k.prep;t<k.end;t++){
  const f=k.frames[t];if(!f)continue;
  const [mx,my]=me(t+1),[qx,qy]=foe(t+1),x=(qx-mx)*face,y=qy-my;
  if(x>k.r+.6||x<k.l-.6||y>k.hi+.1||y+2.2*size<k.lo)continue;
  const b=bodySeg(x,y,size,low),px=k.air?0:k.path[2*t],py=k.air?0:k.path[2*t+1];
  for(const v of f)if(gap({x1:v.x1+px,x2:v.x2+px,y1:v.y1+py,y2:v.y2+py},b)<=v.r+b.r-.04-slop)return t;
 }
 return -1;
}
// Le corps du coup au sol suit le relevé ; en l'air, sa propre chute.
const grounded=(p,x=p.x)=>()=>[x,p.y];
// Position après n pas de course vers dir, d'après l'accélération du moteur.
function runPath(g,p,dir,n){
 const B=bodyOf(p),xs=[p.x],grip=g.map.grip||1;let x=p.x,v=p.vx-(p.rx||0),run=p.vx*dir>0?p.run:0;
 for(let t=1;t<=n;t++){run++;const fast=feel.runRamp?smooth(run/feel.runRamp):+(run>6),want=dir*(fast===1?B.run:B.dash+(B.run-B.dash)*fast);v=toward(v,want,(v*dir<0?B.turn:B.accel)*grip);xs.push(x+=v)}
 return xs;
}
// ISSUE D'UN COUP : dégâts, étourdissement, trajectoire de la cible et sortie éventuelle. dir : côté où elle part.
function outcome(g,p,s,k,dir,{charge=0,m=k.m,hp=s.hp,x=s.x,y=s.y,n=90}={}){
 const load=(m.chargeK??1)*charge/60,stale=(p.usage||[]).reduce((a,u,i)=>a+(u===m.name?[.1,.07,.05,.03][i]:0),0),factor=(1+.25*load)*Math.max(.75,1-stale);
 let dmg=m.damage,base=m.base;
 if(p.id===5&&s.mark&&/special[FU]|follow/.test(k.key)){dmg+=2+6*s.seals;base+=.03+.045*s.seals}
 if(p.id===6&&p.arms&&/special[FUD]|ult/.test(k.key)){dmg+=4*p.arms;base+=.035*p.arms}
 if(p.id===1&&p.flow&&k.kind!=='strike'){dmg+=3*p.flow;base+=.025*p.flow}
 dmg=dmg*(1+.4*load)*Math.max(.75,1-stale)*modOf(p,'damage');
 const power=feel.knockback*bodies[p.id].power*(base+m.growth*(hp+dmg)*g.map.launch)*factor/fighters[s.id].weight*modOf(p,'launch')/(s.mods?.heavy??1);
 const a=(k.key==='up'&&m.angle>0?(m.angle+180)/3:m.angle)*Math.PI/180,vx=dir*power*Math.cos(a),vy=power*Math.sin(a);
 const stun=Math.round((9+power*44)*feel.hitstun*(m.stun??1));
 const path=forecast(g,{id:s.id,mods:s.mods,x,y,vx,vy,rx:vx,ry:vy,stun,flung:2,fly:0,ground:false},n);
 const walled=path.exit>0&&g.env.walls.some(w=>!w.broken&&!w.net&&Math.abs(w.x)<Math.abs(path.xs[path.exit])&&w.top>path.ys[Math.min(n,path.exit>>1)]);
 return {dmg,power,stun,path,ko:walled?0:path.exit>0?1:path.exit<0?.3:0};
}
// Valeur d'une issue, en « dégâts équivalents ».
function gainOf(g,p,s,o,P){
 let v=o.dmg;
 if(o.ko)v+=(s.hp>25||s.off?62:20)*o.ko;
 else{
  // Une cible envoyée vers le vide doit dépenser ses ressources ; au-dessus de soi, elle doit redescendre.
  const i=Math.min(o.path.n,40),x=o.path.xs[i];if(Math.abs(x)>g.map.edge+.3&&floorUnder(g,x,o.path.ys[i])===null)v+=5+6*P.edgeguardPreference+(s.jumps?0:3);
  else if(o.path.ys[i]>p.y+2.5)v+=2.5;
 }
 return v;
}
// SUITES : meilleur coup possible après avoir touché, avant que la cible ne retrouve ses commandes. rest : pas avant d'être libre.
const followKeys=['jab','side','up','down','heavy','heavyU','heavyD','grab','special','specialF'],airKeys=['airF','air','airU','airB','airD'];
function followUp(g,p,s,o,rest,x,face,P){
 const lock=o.path.free>=0?o.path.free:o.stun;if(lock-rest<4)return null;
 let best=null;const foe=n=>{const i=Math.min(o.path.n,rest+n);return [o.path.xs[i],o.path.ys[i]]};
 const tx=o.path.xs[Math.min(o.path.n,rest+8)],dir=Math.sign(tx-x)||face,hyp={down:-1,ground:false,mods:s.mods,id:s.id},run=runPath(g,{...p,x,vx:0,run:0,id:p.id,mods:p.mods},dir,16);
 const note=(key,wait,leap,k)=>{const v=k.dmg*(k.key.startsWith('heavy')?1.15:1)-wait*.12+(leap?P.aerialPreference*2:0);if(!best||v>best.v)best={key,wait,leap,v}};
 if(o.path.land<0||o.path.land>rest+4||o.path.ys[Math.min(o.path.n,rest+5)]<1.6)for(const key of followKeys){
  const k=kitOf(p,key);if(!k||!k.frames.length||rest+k.prep>lock)continue;
  for(let w=0;w<=14&&rest+w+k.prep<=lock;w+=2){const t=contact(k,dir,()=>[run[w],0],n=>foe(w+n),hyp,.05);if(t>=0&&rest+w+t<=lock){note(key,w,false,k);break}}
 }
 // Saut puis coup aérien : la hauteur vient du vrai saut de l'athlète.
 const arc=forecast(g,{...p,x,y:0,vx:0,vy:0,rx:0,ry:0,stun:0,flung:0,ground:true,run:0,hang:0,fast:false,id:p.id,mods:p.mods},36,{ux:dir,jump:true,hold:true});
 for(const key of airKeys){
  const k=kitOf(p,key);if(!k||!k.frames.length)continue;
  for(let w=2;w<=20&&rest+w+k.prep<=lock;w+=3){const t=contact(k,face,n=>[arc.xs[Math.min(36,w+n)],arc.ys[Math.min(36,w+n)]],n=>foe(w+n),hyp,.05);if(t>=0&&rest+w+t<=lock){note(key,w,true,k);break}}
 }
 return best;
}
// Rôle d'un coup dans un enchaînement, d'après son issue réelle à ce pourcentage. Sert à l'outil #aidebug et aux tests.
const roleOf=(o,next)=>o.ko===1?'KO':next?'ouverture':o.power>.45?'finition':'neutre';
// Direction de projection qui rapporte le plus, d'après la place sur le terrain et les suites réelles.
function bestThrow(g,p,s,S,P){
 const T=books[p.id].throws,base=books[p.id].throw,list=[];if(!base)return {dir:p.face,v:0};
 for(const [name,d,side] of [['fwd',p.face,p.face],['back',-p.face,-p.face],['up',2,p.face],['down',-2,p.face]]){
  const m={...base,angle:d===2?83:d===-2?-60:30,...T?.[name]},o=outcome(g,p,s,{key:'throw',kind:'grab',m},side,{m,x:p.x+side*.96,y:p.y+.1});
  let v=gainOf(g,p,s,o,P);const next=!o.ko&&S.plan>.2?followUp(g,p,s,o,Math.max(6,(m.recovery||14)+(m.active||2)),p.x,side,P):null;
  if(next)v+=next.v*.7*S.plan*(.5+P.comboPreference);
  list.push({dir:d,v:v+(g.rand()-.5)*S.chaos*1.5,name,next,ko:o.ko});
 }
 return list.sort((a,b)=>b.v-a.v)[0];
}
// Les relevés d'un athlète se font un par image au début du duel, jamais d'un bloc : aucun à-coup.
function warmUp(g,p,q,M){
 const l=M.todo??=[...Object.keys(books[p.id]).filter(k=>books[p.id][k]?.prep&&!/^(dodge|throw|rise|riseroll|getup|tech|techroll|ult)$/.test(k)).map(k=>()=>kitOf(p,k)),...Object.keys(books[q.id]).filter(k=>books[q.id][k]?.prep&&!/^(dodge|throw|ult)$/.test(k)).map(k=>()=>kitOf(q,k)),...rangeSteps(g,p)];
 l.pop()?.();
}
