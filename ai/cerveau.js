'use strict';
// L'ORDINATEUR, 5/5 : CE QU'IL DÉCIDE. À chaque décision il note plusieurs actions (frapper, bondir, attendre, se placer, feinter,
// garder…) en « dégâts équivalents » : chance × gain − (1 − chance) × risque − temps − répétition, puis en choisit une parmi les
// meilleures. Un plan se tient quelques pas ; une menace vue, une ouverture ou un coup reçu l'interrompt.
const groundKeys=['jab','side','up','down','dash','heavy','heavyU','heavyD','grab'];
const specialKeys=['special','specialF','specialD'];
const HIT_AIR=['air','airF','airB','airU','airD'];

function cpu(g,p,q){
 if(p.id===BOSS)return chimera.think(g,p,q);
 const M=mindOf(g,p),S=levelSkill(g,p),s=look(g,p,q,M,S),P=M.temper=humour(g,p,q,M);
 retain(g,p,M,s);warmUp(g,p,q,M);
 if(M.act!==p.act){const a=M.act;M.act=p.act;
  if(a&&!a.hit&&!s.block&&a.m.kind==='strike'&&!p.stun&&!M.open.some(o=>o.w==='rate'))M.open.push({w:'rate',at:g.clock})}
 if(p.landedHit===8||p.stun)M.bored=0;else M.bored+=1/60;
 breathe(g,p,s,M,S);
 if(p.reborn){M.plan=M.route=null;M.mode='renaissance';return rebirthCpu(g,p,q)}
 const u=forced(g,p,q,s,M,S,P)||busy(g,p,q,s,M,S,P)||guardUp(g,p,s,M,S,P)||carryOn(g,p,q,s,M,S,P);
 return prudent(g,p,u,M);
}
// Tempérament du moment : plus prudent à sa dernière vie, plus pressant quand le temps manque ou qu'il mène largement.
function humour(g,p,q,M){
 const P=temperOf(g,p),lead=p.lives-q.lives+(q.hp-p.hp)/120,late=g.limit&&g.time<1800&&lead<0;let a=P.aggression,r=P.riskTolerance;
 if(p.lives===1&&g.stocks>1)r-=.15;if(lead>1.2)a+=.12;if(late){a+=.35;r+=.25}
 return {...P,aggression:clamp(a,0,1.2),riskTolerance:clamp(r,.05,1)};
}
// RÉPIT : après quelques coups d'affilée, ou dès que sa cible lui échappe, il recule et la laisse reprendre ses appuis.
// Le compte à rebours attend qu'elle soit debout et libre. Il se défend toujours ; un coup reçu ou une attaque qu'il remarque relance l'échange.
function breathe(g,p,s,M,S){
 // Le niveau choisi compte seul, sans la forme ni le tempérament de l'athlète : le répit promis est le même face à tous.
 const R=skillOf(g.level);
 const taken=s.stun||s.down>=0||s.held||s.tumble||s.off||s.ledge||s.block;
 if(p.stun||p.held){M.row=M.calm=0;return}
 // Un geste à plusieurs impacts, ou une série de jabs, compte pour un coup. Une garde martelée fatigue autant qu'un coup reçu.
 const blow=p.act||g.clock,struck=p.landedHit===8,knock=s.block&&!M.knock;M.knock=!!s.block;
 if((struck||knock)&&M.blow!==blow&&!/^jab[23]/.test(p.act?.key)){M.blow=blow;if(!M.row)M.rowMax=R.string*(.75+.5*g.rand());M.row=(M.row||0)+1}
 if(struck||knock)M.rowAt=g.clock;
 const full=M.row>=M.rowMax;
 if(M.row&&(full||!taken&&!p.act&&g.clock-(M.rowAt??0)>M.late+4)){M.calm=Math.round(R.rest*(.8+.4*g.rand())*(full?1:.5));M.row=0;if(!M.plan?.sure)M.plan=null}
 if(!M.calm)return;
 if(s.act&&s.act!==M.calmAct&&s.dist<4){M.calmAct=s.act;if(g.rand()<S.read)M.calm=0}
 else if(!taken)M.calm--;
}
const tap=(p,u,k)=>(p.prev[k]?0:u[k]=true,u);

// ÉTATS SUBIS : saisi, projeté, à terre, au bord, dans une bulle, hors du terrain.
function forced(g,p,q,s,M,S,P){
 if(p.hold){
  if(p.hold.key!=='grab')return {x:p.hold.key==='special'?0:Math.abs(p.x)>g.map.edge-3?-Math.sign(p.x):p.face,y:0};
  if(M.held!==p.hold){M.held=p.hold;const b=bestThrow(g,p,{...s,x:q.x,y:q.y,hp:q.hp},S,P);M.throwDir=b.dir;M.combo=b.next?.key;M.why='projection '+(b.name||'')}
  const d=M.throwDir;return p.hold.n<2?neutral():Math.abs(d)===2?{x:0,y:d/2}:{x:d,y:0};
 }
 if(p.held)return neutral();
 if(p.flung===2||p.stun||p.tumble||p.down||p.bubbled)M.plan=null,M.judged=null;
 // Influence : il cherche la direction qui l'éloigne le plus de la sortie, une fois par coup reçu.
 if(p.flung===2){
  if(M.diAt!==p.launchedAt){M.diAt=p.launchedAt;M.di={x:0,y:0};if(g.rand()<S.notice)M.di=influenceOf(g,p,S)}
  return M.di;
 }
 if(p.bubbled)return {x:0,y:0,light:!p.prev.light&&g.rand()<.06+.055*S.L};
 if(p.stun||p.tumble&&!p.ground){
  M.mode='projeté';const floor=floorUnder(g,p.x,p.y);
  if(!p.techLock&&p.vy<0&&floor!==null&&p.y+p.vy*9<floor){
   if(M.techAt!==p.launchedAt){M.techAt=p.launchedAt;M.tech=g.rand()<S.notice*.75?leastRead(g,p,s,M,S):null}
   if(M.tech)return {x:M.tech.x,y:0,guard:true};
  }
  // Mur : même réflexe, au même coup.
  if(!p.techLock&&p.stun&&S.L>1&&g.env.walls.some(w=>!w.broken&&w.tech&&(w.x-p.x)*p.vx>0&&Math.abs(w.x-p.x)<Math.abs(p.vx)*7)&&g.rand()<S.notice*.2)return {x:0,y:0,guard:true};
  if(!p.stun&&floor===null&&p.y<4)return recover(g,p,q,s,M,S,P);
  // Fin de culbute : reprendre ses appuis en l'air, loin de l'adversaire.
  return !p.stun?{x:Math.abs(p.x)>g.map.edge-2?-Math.sign(p.x):-s.dir,y:0}:neutral();
 }
 if(p.down){
  M.mode='relevée';if(p.down.t<feel.downMin||g.rand()>byLevel([.03,.07,.13,.18],S.L))return neutral();
  const c=leastRead(g,p,s,M,S,true);return c.hit?tap(p,{x:0,y:0},'light'):c.x?{x:c.x,y:0}:{x:0,y:1};
 }
 if(p.deep)return {x:s.dist>.25?s.dir:0,y:0,special:s.bubbled?s.lock>8:p.deep.n<(s.dist<.9?byLevel([8,16,22,20],S.L)+M.err:s.dist<6?90:20)};
 if(p.ledge)return ledgeOut(g,p,s,M,S);
 const lost=!p.ground&&floorUnder(g,p.x,p.y)===null;
 if(lost){
  // Un plan au-dessus du vide se termine, puis il rentre.
  const L=M.plan;if(L?.void&&!p.act&&g.clock<L.until&&returnMargin(g,p,p.x+p.vx*6,p.y+p.vy*6)>.6){const u=play(g,p,q,s,M,S,P);if(u)return u}
  if(!p.act||p.act.key==='specialU'||p.act.t>=freeAt(p.act))M.plan=null;return recover(g,p,q,s,M,S,P);
 }
 if(p.glide&&p.vy<=0&&p.act?.key!=='specialU'&&p.y>2)return {x:s.dist>P.gap?s.dir:-s.dir,y:0,special:p.prev.special&&s.dist>4};
 M.route=null;return null;
}
// Neuf directions de stick, jugées sur la trajectoire qu'elles donnent : survivre d'abord, atterrir loin de l'adversaire ensuite.
function influenceOf(g,p,S){
 let best=null;for(const [x,y] of influences){
  const n=Math.max(1,Math.hypot(x,y))*Math.hypot(p.vx,p.vy)||1,turn=(p.vx*y-p.vy*x)/n*Math.PI/15,k=1+.08*(p.vx*x+p.vy*y)/n,c=k*Math.cos(turn),z=k*Math.sin(turn),vx=p.vx*c-p.vy*z,vy=p.vx*z+p.vy*c;
  const f=forecast(g,{...p,vx,vy,rx:vx,ry:vy,flung:1,stun:p.stun,id:p.id,mods:p.mods,ground:false},80),i=f.free>0?f.free:80,v=(f.exit>0?-100+f.exit*.4:f.exit<0?-20:0)-Math.max(0,Math.abs(f.xs[i])-g.map.edge+2)*2-(f.land<0?2:0)+g.rand()*S.chaos;
  if(!best||v>best.v)best={x,y,v};
 }
 return best;
}
// Se relever, ou se rattraper, par l'option qu'il a le moins montrée ; attaquer si l'adversaire est au contact.
function leastRead(g,p,s,M,S,hit=false){
 const T=M.wakes??={},wall=Math.abs(p.x)>g.map.edge-3.4?-Math.sign(p.x):0,list=[{n:'sur place',x:0,w:1},{n:'loin',x:wall||-s.dir,w:1.6},{n:'près',x:wall?0:s.dir,w:s.dist<2.4?1.1:.5}];
 if(hit&&s.dist<2)list.push({n:'coup',hit:true,x:0,w:s.act||s.guard?.4:1.3});
 for(const o of list)o.v=o.w*(.4+g.rand())/(1+(T[o.n]||0)*S.plan);
 const o=list.sort((a,b)=>b.v-a.v)[0];for(const k in T)T[k]*=.8;T[o.n]=(T[o.n]||0)+1;return o;
}
// Accroché au bord : remonter quand la voie est libre, sinon attendre, lâcher et revenir en frappant.
function ledgeOut(g,p,s,M,S){
 M.mode='bord';const dir=-Math.sign(p.x),edge=g.map.edge,held=74-p.ledge;M.plan=null;M.route=null;
 if(M.ledgeAt!==g.clock-held){M.ledgeAt=g.clock-held;M.ledgeWait=Math.round(8+g.rand()*byLevel([50,34,30,34],S.L));M.ledgeDrop=g.rand()<.35*S.trick}
 if(held<Math.min(6,S.react*.5))return neutral();
 const close=Math.abs(s.x-Math.sign(p.x)*edge)<2.6&&s.y<2.4&&!s.stun&&s.down<0,open=!close||s.lock>7||s.reborn;
 if(M.ledgeDrop&&close&&held>=M.ledgeWait&&p.jumps&&S.L>1)return {x:0,y:-1};
 if(held>=M.ledgeWait&&(open||S.L<1)||p.ledge<(open?70:12))return {x:dir,y:0,jump:!p.prev.jump};
 return neutral();
}

// PENDANT SON GESTE : tenir une charge, enchaîner, se servir de sa mécanique, prolonger.
function busy(g,p,q,s,M,S,P){
 const a=p.act,L=M.plan;
 // Yara : un spécial touché ouvre sa cadence, qui annule la fin du geste. Il choisit un maillon encore neuf, sûr et à portée.
 if(p.id===4&&p.rhythm&&p.rhythm<14){
  if(M.beat?.act!==a){
   const used=[...(p.beatLinks||[]),p.beatKey],safe=Math.abs(p.x)<g.map.edge-4.5,near=s.dist<4,l=[];
   if(!M.calm&&g.rand()<S.follow){if(safe&&near&&Math.abs(s.dy)<2.4)l.push({x:s.dir,y:0,k:'specialF'});if(!p.upUsed&&s.dist<2.6&&Math.abs(p.x)<g.map.edge-1.5)l.push({x:0,y:1,k:'specialU'});if(near&&Math.abs(s.dy)<1.6)l.push({x:0,y:0,k:'special'});if(safe&&p.ground&&near)l.push({x:0,y:-1,k:'specialD'})}
   const go=l.filter(o=>!used.includes(o.k));M.beat={act:a,go:go.find(o=>o.k!=='specialD'&&g.rand()<.7)||go[0]};
  }
  if(M.beat.go)return tap(p,{x:M.beat.go.x,y:M.beat.go.y},'special');
 }
 if(!a||p.guard)return null;
 const k=a.key,edge=g.map.edge;
 if(p.id===venus.ID&&k.startsWith('special')){const u=gestesVenus(g,p,s,M,S);if(u)return u}
 if(a.loadAt&&(a.charging||a.t<=a.loadAt)&&a.src==='heavy'){
  // Il garde sa charge tant que la cible reste prenable, et lâche au moment où le coup arrivera juste.
  const K=kitOf(p,k),left=K.prep-a.loadAt,hits=contact({...K,prep:K.prep},p.face,()=>[p.x,p.y],n=>s.at(Math.max(0,n-a.loadAt)),s,-.05)>=0,want=L?.charge||0;
  if(!want)return neutral();
  const lock=s.lock-left-1,go=a.charging&&(a.charge>=S.charge||lock>0&&lock<=2||!s.lock&&hits&&s.dist<K.r+.4&&(s.phase==='prep'||a.charge>=want));
  return {x:0,y:0,heavy:!go&&a.held<90};
 }
 if(a.charging&&k==='special'){
  const t=p.hole&&p.id===8&&Math.abs(s.x-p.hole.x)<2.6?p.hole:s,want=p.id===8?(Math.abs(t.x-p.x)/60-.06)/.0032:p.id===3?(s.act&&s.dist<3?22:2):(S.L+1)*(s.dist>5?9:4);
  return {x:p.id===2?(M.effect?.x||0)*p.face:0,y:p.id===2&&a.charge+2>want?M.effect?.y||0:0,special:a.charge<want};
 }
 // Série de jabs : le suivant part si le précédent a touché et que la cible est encore là.
 if((k==='jab'||k==='jab2')&&a.hit&&a.t>=a.m.prep+a.m.active-2&&s.dist<1.9)return tap(p,{x:0,y:0},'light');
 const trick=a.t<freeAt(a)&&g.rand()<S.craft&&during(g,p,q,s,M,S,P);if(trick)return trick;
 if(a.t<freeAt(a)-1||p.lag){
  if(p.ground||!k.startsWith('air')&&!k.startsWith('special'))return neutral();
  // Coup aérien : accompagner la cible, ou s'éloigner après le contact ; jamais vers le vide.
  const out=Math.abs(p.x+p.vx*14)>edge-.4&&!L?.void,tx=s.at(6)[0];return {x:out?-Math.sign(p.x):a.hit&&s.block?-s.dir:Math.abs(tx-p.x)>.4?Math.sign(tx-p.x):0,y:0};
 }
 return null;
}
// Venus, une technique spéciale en cours : garder le rayon, guider la bouteille, choisir un fard, viser la brume.
function gestesVenus(g,p,s,M,S){
 const a=p.act,L=M.plan,F=p.face;if(M.soin?.act!==a)M.soin={act:a,habile:g.rand()<S.craft,ecart:(g.rand()-.5)*S.slop*6};
 const {habile,ecart}=M.soin,o=venus.mine(g,p,'toupie');
 // Elle tient son tir tant que la cible n'est pas dans l'axe, et le lâche dès qu'elle y revient.
 if(a.key==='special'&&a.t<=a.m.prep+a.m.active)return {x:0,y:0,special:habile&&!s.safe&&s.dir===F&&Math.abs(s.at(4)[1]-p.y)>1.2};
 if(a.key==='specialF'&&a.t<a.m.prep)return {x:F,y:0,special:habile};
 if(a.key==='specialF'&&a.toupie&&o){
  // Elle la mène vers l'endroit où sera la cible, et la fait éclater à portée ; un danger proche l'interrompt.
  const [x,y]=s.at(8),dx=x+ecart-o.x,dy=y+1.1-o.y,n=Math.hypot(dx,dy)||1,T=threatOf(g,p,s);
  return {x:dx/n,y:dy/n,special:n>1.15+Math.abs(ecart)*.3&&o.age<110&&!(T&&T.eta<12&&g.rand()<S.notice*.3)};
 }
 if(a.key==='specialD'&&L?.fard!=null&&!a.rendu){const v=venus.eventail[L.fard];L.until=g.clock+30;return {x:Math.cos(v)*F,y:Math.sin(v),special:a.choix!==L.fard}}
 if(a.key==='specialU'&&L?.keys&&a.t<=a.m.prep)return {x:L.keys.x,y:.3,special:false};
 return null;
}
// Suites propres à chaque athlète, pendant un spécial ou juste après.
function during(g,p,q,s,M,S,P){
 const a=p.act,k=a.key,edge=g.map.edge,dir=s.dir;
 if(p.id===5&&k==='specialD'&&a.t>=8&&a.t<20&&!s.act&&s.dist<4.6&&Math.abs(p.x+p.face*6)<edge&&dir===p.face)return tap(p,{x:0,y:0},'special');
 if(p.id===4&&k==='specialD'&&a.t>=8&&a.t<20&&s.dist<3.2)return tap(p,{x:Math.abs(p.x)<edge-5&&s.dist>1.5?dir:0,y:0},'special');
 if(p.id===3&&k==='specialU'&&a.t>=14&&s.y<p.y-1&&s.dist<2&&Math.abs(p.x)<edge-1)return tap(p,{x:dir,y:0},'special');
 return null;
}

// DÉFENSE. Menace la plus proche parmi ce qu'il a vu : coup commencé, tir, aileron. eta : pas avant le contact.
function threatOf(g,p,s){
 const size=modOf(p,'size'),me={id:p.id,mods:p.mods,ground:p.ground,down:-1};
 if(s.act&&s.m&&s.phase!=='suite'&&['strike','grab','capture'].includes(s.kind??s.m.kind)&&!s.held){
  const K=kitOf({id:s.id,mods:s.mods},s.key),now=s.phase==='charge'?Math.round(K.prep*feel.chargeAt):Math.round(s.now),x0=(K.path[2*now]||0);
  if(suits(K,me)){
   const mine=p.ground?null:forecast(g,p,Math.max(1,K.end-now+1),{ux:0});
   for(let t=Math.max(K.prep,now);t<K.end;t++){const f=K.frames[t],n=t-now;if(!f)continue;
    const [ax,ay]=s.ground?[s.x+s.face*((K.path[2*t]||0)-x0),s.y+(K.path[2*t+1]||0)]:s.at(n),mx=mine?mine.xs[n]:p.x,my=mine?mine.ys[n]:p.y,b=bodySeg((mx-ax)*s.face,my-ay,size,false);
    if(f.some(v=>gap(v,b)<=v.r+b.r+.22))return {id:s.act,key:s.key,kind:K.kind,eta:n,dmg:K.dmg,far:K.r,until:K.end-now,charge:s.phase==='charge',end:K.free-now};
   }
  }
 }
 for(const [k,dmg,h] of [['ball',10,.9],['wave',8,1],['bubble',12,1.1]]){const b=s[k];if(!b||b.done||b.back)continue;
  const x=b.x+b.vx*s.dt,dx=p.x-x,eta=Math.abs(b.vx)>.02?(Math.abs(dx)-.5)/Math.abs(b.vx):99;
  if(dx*b.vx>0&&eta<34&&Math.abs(b.y+(k==='ball'?b.vy*Math.min(eta,20)*.5:0)-p.y-1)<h+.7)return {id:s[k].id??(g.ps[1-p.i][k]),key:k,kind:'ball',eta:Math.max(0,eta),dmg,until:eta+4,far:99};
 }
 if(s.quake&&Math.abs(s.quake.x-p.x)<s.quake.reach+.4&&p.y<1)return {id:g.ps[1-p.i].quake||s,key:'quake',kind:'ball',eta:Math.abs(s.quake.x-p.x)/.4,dmg:12,until:14,far:99};
 const t=s.id===venus.ID?menaceVenus(p,s):s.id===alessia.ID?menaceAlessia(p,s):null;if(t)return t;
 if(s.deep&&s.dist<1.7)return {id:'deep'+(g.clock>>6),key:'deep',kind:'strike',eta:9,dmg:12,until:22,far:1.6};
 return null;
}
// Ce que Venus prépare ou envoie : le rayon tant que le miroir est ouvert (parti, il est trop rapide), la bouteille, ses souffles, un lotus éclos.
function menaceVenus(p,s){
 if(s.key==='special'&&s.phase!=='suite'&&s.dist<11&&Math.abs(s.dy)<1.3&&(p.x-s.x)*s.face>0)return {id:s.act,key:'rayon',kind:'ball',eta:Math.max(0,18-s.now),dmg:7,until:Math.max(6,24-s.now),far:99};
 for(const o of s.things){
  const x=o.x+o.vx*s.dt,y=o.y+o.vy*s.dt,dx=p.x-x,dy=p.y+1-y;
  if(o.kind==='poudrier'){if(o.etat==='eclos'&&Math.abs(dx)<1.9&&Math.abs(dy)<1.8)return {id:o.id,key:'lotus',kind:'ball',eta:3,dmg:13,until:30,far:99};continue}
  const v=Math.hypot(o.vx,o.vy),eta=(Math.hypot(dx,dy)-.9)/Math.max(.05,v);
  if(!o.hit&&o.kind!=='rayon'&&o.kind!=='poudre'&&dx*o.vx+dy*o.vy>0&&eta<26&&Math.abs(dx*o.vy-dy*o.vx)/v<1.4)return {id:o.id,key:o.kind,kind:'ball',eta:Math.max(0,eta),dmg:10,until:eta+4,far:99};
 }
 return null;
}
// Ce qu'Alessia envoie : sa bille, qui rebondit une fois, et le bras de pierre qui sortira du mur.
function menaceAlessia(p,s){
 for(const o of s.things){
  const x=o.x+o.vx*s.dt,dx=p.x-x,eta=(Math.abs(dx)-.8)/Math.max(.05,Math.abs(o.vx));
  if(o.kind==='bille'&&!o.hit&&dx*o.vx>0&&eta<26&&Math.abs(o.y-p.y-1)<2)return {id:o.id,key:'bille',kind:'ball',eta:Math.max(0,eta),dmg:10,until:eta+4,far:99};
  if(o.kind==='fresque'&&dx*o.dir>-.3&&dx*o.dir<alessia.MUR.portee+.5&&Math.abs(p.y-o.y)<1.6&&o.age<alessia.MUR.bras+4)return {id:o.id,key:'fresque',kind:'strike',eta:Math.max(0,alessia.MUR.bras-o.age-s.dt),dmg:10,until:alessia.MUR.bras+4-o.age,far:alessia.MUR.portee+alessia.MUR.devant};
 }
 return null;
}
function guardUp(g,p,s,M,S,P){
 const L=M.plan,free=!p.act&&!p.lag&&!p.block;
 if(L?.kind==='garde'){
  M.mode='défense';const T=threatOf(g,p,s);
  if(T&&T.kind!=='strike'&&T.kind!=='ball'&&T.eta>2&&M.judged!==T.id&&g.rand()<S.notice){M.judged=T.id;M.plan={kind:'esquive',x:0,y:-1,until:g.clock+4}}
  else if(p.block||T&&T.kind!=='grab'&&p.shield>18||g.clock<L.until&&p.shield>L.keep)return {x:0,y:0,guard:p.prev.guard||p.guard||g.clock-L.at<3||!!p.block};
  else M.plan=null;
  M.think=0;return null;
 }
 if(L?.kind==='miroir'){
  M.mode='défense';const T=threatOf(g,p,s);
  if(T&&free&&g.clock<L.until&&T.eta>=3)return p.face===s.dir||!p.ground?{x:0,y:0,special:T.eta<9}:{x:.3*s.dir,y:0};
  M.plan=null;return null;
 }
 if(!free&&!(p.act&&p.act.t>=freeAt(p.act)))return p.block?{x:0,y:0,guard:true}:null;
 const T=threatOf(g,p,s);if(!T){M.alert=0;return null}
 M.alert=T.eta;
 if(M.judged===T.id)return null;M.judged=T.id;
 // La réponse dépend de ce qu'il a remarqué : fatigue de sa garde, danger du coup, tempérament.
 const heavy=T.dmg>=12||p.hp>90;if(g.rand()>S.notice*(.62+.5*P.defense)*(heavy?1.1:.92))return null;
 const list=[],add=(n,v,plan)=>list.push({n,v:v+(g.rand()-.5)*S.chaos*2.4,plan}),strike=T.kind==='strike'||T.kind==='ball',now=g.clock,B=bodyOf(p),away=-s.dir,room=Math.abs(p.x+away*3)<g.map.edge-.4;
 if(p.ground){
  if(strike&&T.eta>=1&&p.shield>T.dmg*2.7+14)add('garde',7+4*P.defense-(p.shield<55?3:0)-(s.dist<1.3?1.5*odds(M,S,P,'garde','saisie',.2):0),{kind:'garde',until:now+Math.ceil(T.until)+2,keep:16,at:now});
  if(T.eta>=2&&T.eta<14)add('esquive',strike?4+(T.dmg>14?2:0):9,{kind:'esquive',x:0,y:-1,until:now+4});
  if(T.eta>=3)add('roulade',4.5+P.mobility*1.5,{kind:'esquive',x:room?away:s.dir,y:0,until:now+4});
  if(T.far<9&&room&&!T.charge&&T.eta*B.run*.75>T.far-s.dist+.35)add('recul',8.5+2*P.patience,{kind:'aller',to:()=>p.x+away*4,until:now+Math.ceil(T.until),name:'sortir de portée'});
  if(T.charge&&s.dist<T.far+.6)add('recul',7+3*P.patience,{kind:'aller',to:()=>s.x+away*(T.far+1.1),until:now+16,name:'attendre le smash'});
  if(T.eta>=5&&(T.kind!=='strike'||T.key==='down'||T.key==='heavyD'||T.key==='quake'||T.key==='deep'))add('saut',7+3*P.aerialPreference,{kind:'saut',ux:T.kind==='ball'?s.dir:0,until:now+12});
  const c=books[p.id].specialD;if(c?.kind==='counter'&&strike&&T.eta>=c.prep&&T.eta<c.prep+c.active-2)add('contre',(6+5*P.defense)*S.craft,{kind:'geste',keys:{y:-1,special:true},until:now+6});
  // Acculée, Venus disparaît : de l'autre côté si le bord est proche.
  if(p.id===venus.ID&&T.kind!=='ball'&&T.eta>=9&&s.dist<2.6)add('brume',(4+5*P.mobility)*S.craft,{kind:'geste',keys:{x:room?away:s.dir,y:1,special:true},until:now+6});
  // Alessia dresse son mur devant elle : il encaisse, puis le bras répond.
  if(p.id===alessia.ID&&strike&&p.face===s.dir&&T.eta>=books[p.id].specialD.prep-1)add('mur',(6+5*P.defense)*S.craft,{kind:'geste',keys:{y:-1,special:true},until:now+6});
  if(p.id===5&&s.dist<2&&T.kind==='strike'&&T.eta>=1&&T.eta<9)add('substitution',(6+5*P.defense)*S.craft,{kind:'geste',keys:{y:-1,special:true},until:now+6});
  if(p.id===3&&T.dmg<=9&&strike&&T.eta<10)add('armure',8*S.craft,{kind:'geste',keys:{special:true},until:now+6});
  if(T.eta>5)for(const key of ['jab','side','down','special']){const k=kitOf(p,key);if(k?.frames.length&&k.prep<T.eta-1&&contact(k,s.dir,grounded(p),n=>s.at(n),s,0)>=0){add('devancer',5+4*P.aggression+(T.charge?4:0),{kind:'coup',key,until:now+6});break}}
 }else if(T.eta>=2&&T.eta<14&&!p.roll)add('esquive aérienne',strike?5:6,{kind:'esquive',x:Math.abs(p.x)>g.map.edge-3?-Math.sign(p.x):away,y:0,until:now+4});
 // Le miroir met trois pas à s'ouvrir et ne renvoie que le temps de s'ouvrir : elle laisse donc venir le tir.
 if(p.id===venus.ID&&T.kind==='ball'&&!['quake','deep','lotus'].includes(T.key)&&T.eta>=3)add('miroir',(8+6*P.defense)*S.craft,{kind:'miroir',until:now+Math.ceil(T.until)+2});
 if(!list.length)return null;
 const o=list.sort((a,b)=>b.v-a.v)[0];M.plan={at:now,...o.plan,sure:true};M.mode='défense';M.why='face à '+T.key+' : '+o.n;note(M,list.map(l=>({name:l.n,score:l.v})));
 return null;
}

// DÉCISION
const note=(M,list)=>M.best=list.slice().sort((a,b)=>b.score-a.score).slice(0,7).map(({name,score,chance})=>({name,score,chance}));
function carryOn(g,p,q,s,M,S,P){
 if(p.lag||p.block)return neutral();
 // Ouverture soudaine : l'adversaire vient de se découvrir, le plan en cours ne compte plus.
 const opening=s.lock>9&&!(M.lock>6)&&!M.plan?.sure;M.lock=s.lock;
 if(s.reborn||s.safe&&(s.protect>10||s.inv>14)&&!M.plan?.sure){const w=rebirthRespect(g,p,q);if(w){M.plan=null;M.mode='attente';return w}}
 if(opening&&M.plan?.kind!=='bond')M.plan=null;
 for(let n=0;n<2;n++){
  if(!M.plan||g.clock>=M.plan.until){M.plan=null;decide(g,p,q,s,M,S,P)}
  const u=play(g,p,q,s,M,S,P);if(u)return u;M.plan=null;
 }
 return neutral();
}
// Chance de toucher : certaine tant que la cible est prise, puis elle fond avec le temps qu'on lui laisse et selon ses habitudes.
function chanceOf(k,T,p,s,M,S,P){
 // Un coup qui arrive avant la fin de son intouchabilité le traverse.
 if(T<=s.inv-s.dt)return .02;
 const slack=T-s.lock;if(s.lock>0&&slack<=0)return .96;
 const late=Math.max(0,slack);let c=.15+.47*Math.exp(-late/13);
 // Une longue phase active et un geste qui file droit pardonnent une estimation imparfaite ; un bond se voit venir.
 c+=clamp((k.end-k.prep-5)*.012,0,.12)+(k.reachX>1.5?.07:0)+(k.air?-.05:.04);
 if(!s.ground)c+=.07;if(s.off)c+=.12;
 const near=s.vx*s.dx<0,far=s.vx*s.dx>0&&Math.abs(s.vx)>.09;if(near)c+=.08;if(far)c-=.1;
 const when=k.air&&M.mine.at(-1)==='bond'?'apresBonds':'approche',w=Math.min(1,late/9);
 const guard=odds(M,S,P,when,'garde',.16),jump=odds(M,S,P,when,'saut',.14),dodge=odds(M,S,P,when,'esquive',.06)+odds(M,S,P,when,'roule-',.06);
 if(k.kind==='strike'){c*=s.guard?.14:1-.8*guard*w;if(s.things.some(o=>o.kind==='fresque'&&(p.x-o.x)*o.dir>0))c*=.15} // le mur d'Alessia encaisse à sa place
 else{if(!s.ground)c*=.12;else if(s.guard)c=Math.max(c,.72);else c*=1+.9*guard}
 if(k.hi<2.6&&s.ground)c*=1-.6*jump*w;else if(/U$|^up$/.test(k.key))c*=1+.7*jump;
 return clamp(c*(1-.6*dodge*w),.02,.93);
}
// Ce que coûte un échec : le temps passé sans défense, l'adversaire à portée de punir, ses propres dégâts.
function riskOf(k,p,s,P,blocked=false){
 const rest=k.free-k.prep-(blocked?2+.9*k.dmg:0)+(k.air?Math.round((k.dmg+2)*feel.landLag*.5)-10:0);
 return clamp((rest-7)/22,0,1.2)*(5+Math.min(9,p.hp*.07))*(s.dist<4.5?1:.6)*(1.35-.7*P.riskTolerance);
}
function decide(g,p,q,s,M,S,P){
 const list=[],now=g.clock,edge=g.map.edge;M.mode=M.calm?'répit':s.stun||s.down>=0?'enchaînement':s.off||s.ledge?'bord adverse':'neutre';
 // Hésitation : un joueur peu sûr de lui ne fait parfois rien d'utile.
 if(g.rand()<S.blank&&!(s.lock>14&&g.rand()<S.follow)){M.why='hésite';M.plan={kind:'aller',to:()=>p.x+(M.err>0?1:-1)*1.2,until:now+Math.round(S.think*(.8+g.rand())),name:'hésiter',walk:true,at:now};note(M,[{name:'hésiter',score:0}]);return}
 // Ce qu'il vient de faire s'oublie avec le temps : un tir redevient bon à prendre.
 if(now-(M.mineAt??0)>70){M.mineAt=now;M.mine.shift()}
 const see=s.lock>0?g.rand()<S.follow:true,mine=M.mine.slice(-6);
 const add=(name,score,plan,chance)=>{list.push({name,score,plan:{at:now,...plan,name},chance})};
 const attack=(k,T,plan,{leap=false,end=null,charge=0,from=p.x}={})=>{
  if(s.lock>0&&!see&&T<=s.lock)return;
  const dir=k.key==='airB'?-p.face:leap?p.face:s.dir,at=s.at(T),o=outcome(g,p,s,k,dir,{charge,x:at[0],y:Math.max(at[1],s.y>-.1&&s.ground?0:at[1])}),chance=chanceOf(k,T,p,s,M,S,P);
  let gain=k.kind==='strike'?gainOf(g,p,s,o,P):throwGain(g,p,s,S,P,k,o),next=null;
  if(chance>.35&&!o.ko&&S.plan>.1&&k.kind==='strike'){next=followUp(g,p,s,o,Math.max(3,k.free-k.prep),from+dir*.3,p.face,P);if(next)gain+=next.v*S.plan*(.35+.6*P.comboPreference)}
  if(s.guard&&k.kind==='strike'&&s.shield<k.dmg*2.7)gain+=30;
  gain+=signature(p,s,k)*S.craft;
  let v=chance*gain-(1-chance)*riskOf(k,p,s,P,s.guard)-T*.11;
  v+=(leap?(P.aerialPreference-.5)*5:0)+(k.kind!=='strike'?(P.grabPreference-.5)*5:0)+(s.lock?(P.comboPreference-.4)*2:1+(P.aggression-.5)*4+Math.min(5,M.bored*.9)*(.5+P.aggression));
  v-=mine.filter(x=>x===k.key).length*1.3;
  if(s.off||s.ledge)v+=(P.edgeguardPreference-.4)*5*S.chase;
  if(end)v-=end;
  add(k.key,v,{...plan,key:k.key,until:now+T+10,T,charge,next:next?.key,ko:o.ko},chance);
 };
 if(!M.calm&&(!s.safe&&!s.held&&s.path||s.ledge&&!s.inv))(p.ground?fromGround:fromAir)(g,p,s,M,S,P,attack,now);
 neutralMoves(g,p,s,M,S,P,add,now);
 if(!M.calm)tricks(g,p,q,s,M,S,P,add,now);
 for(const o of list)o.score+=(g.rand()-.5)*S.chaos;
 list.sort((a,b)=>b.score-a.score);
 // Parmi les options presque aussi bonnes que la meilleure, il varie. Une occasion nette, elle, ne se joue pas aux dés.
 const top=list[0],width=S.chaos*(s.lock>8?.45:1),pool=list.filter(o=>o.score>=top.score-width);let r=g.rand()*pool.reduce((a,o)=>a+Math.exp((o.score-top.score)/(width*.6)),0),pick=top;
 for(const o of pool){r-=Math.exp((o.score-top.score)/(width*.6));if(r<=0){pick=o;break}}
 M.plan=pick.plan;M.combo=pick.plan.next;note(M,list);M.why=pick.name+' ('+pick.score.toFixed(1)+')';M.err=(g.rand()-.5)*S.slop*2;
 if(['coup','bond','air'].includes(pick.plan.kind)){M.plan.err=(g.rand()-.5)*2*S.slop;M.mine.push(pick.plan.kind==='coup'?pick.plan.key:'bond');if(pick.plan.kind!=='coup')M.mine.push(pick.plan.key);if(M.mine.length>12)M.mine.splice(0,M.mine.length-12)}
}
// Ce qu'un coup ouvre pour cet athlète : la cadence de Yara, les sceaux de Lin, les bras d'Arun, le souffle de Mako.
const signature=(p,s,k)=>p.id===4&&/^special[FU]?$/.test(k.key)?7:p.id===5&&k.key==='special'?s.mark?1+2*(3-s.seals):4:p.id===6&&k.key==='jab'&&p.arms<3?3:p.id===7&&k.key==='specialF'&&p.air<3?2:0;
function throwGain(g,p,s,S,P,k,o){
 if(k.key!=='grab')return k.dmg+5+(o.ko?55*o.ko:0);
 const T=books[p.id].throws,m={...books[p.id].throw,...T?.fwd},f=outcome(g,p,s,{key:'throw',kind:'grab',m},s.dir,{m});
 return 11+4*P.grabPreference+(f.ko?55*f.ko:0)+(Math.abs(s.x)>g.map.edge-3.5?4:0);
}
// Marge de retour après un geste qui avance : en l'air, il continue de tomber jusqu'à ce que le coup le libère.
function plunge(g,p,k,dir,x){
 const run=k.reachX>.5?Math.max(k.reachX,k.drift)*(p.ground?1:1.35)+.3:p.ground?0:p.vx*dir*20,to=x+dir*Math.max(0,run);if(floorUnder(g,to,p.y)!==null)return 9;
 const y=p.ground?p.y-2.5:forecast(g,{...p,id:p.id,mods:p.mods,x:to},Math.min(60,k.free),{ux:0}).ys[Math.min(60,k.free)];return Math.min(8.9,returnMargin(g,p,to,Math.min(p.y-2,y)));
}
// Depuis le sol : chaque coup, avec la course qu'il demande, puis les bonds.
function fromGround(g,p,s,M,S,P,attack,now){
 const dir=s.dir,far=Math.min(44,Math.round(s.lock>0?Math.max(14,s.lock):16+20*P.aggression)),run=runPath(g,p,dir,far),F=floorsOf(g.map).find(([l,r,h])=>p.x>=l-.05&&p.x<=r+.05&&Math.abs(h-p.y)<.1)||[-g.map.edge,g.map.edge,0];
 const W=hurdle(g,p,dir,9);for(let i=0;i<run.length;i++){run[i]=clamp(run[i],F[0]+.15,F[1]-.15);if(W&&(run[i]-W.x)*dir>-.4)run[i]=W.x-dir*.4}
 const sameLevel=s.y-p.y<3.4&&s.y-p.y>-2.6;
 if(sameLevel)for(const key of [...groundKeys,...specialKeys]){
  const k=kitOf(p,key);if(!k||!k.frames.length||!suits(k,s)||key==='special'&&[7].includes(p.id))continue;
  if(key.startsWith('special')&&g.rand()>S.craft)continue;
  const w0=key==='dash'?Math.max(0,9-p.run):0;
  for(let w=w0;w<=far;w+=w<8?1:2){
   const t=contact(k,dir,()=>[run[w],p.y],n=>s.at(w+n),s,.05);if(t<0)continue;
   // Un geste qui avance ne doit pas le jeter dans le vide.
   let end=0;const m=plunge(g,p,k,dir,run[w]);if(m<9){if(m<1.8||s.lock<=0)break;end=3}
   const T=w+t,spare=s.lock-T-3,charge=key.startsWith('heavy')&&spare>4?Math.min(spare,S.charge):0;
   attack(k,T,{kind:'coup'},{charge,end,from:run[w]});break;
  }
 }
 // Il ne quitte le sol pour suivre au-dessus du vide que s'il en a l'audace, jugée une fois par sortie adverse.
 if(s.off&&M.outAt!==s.by+'|'+s.hp){M.outAt=s.by+'|'+s.hp;M.brave=g.rand()<S.chase*(.35+.8*P.edgeguardPreference)}
 if(s.dist<7&&(s.dy>-1.5||s.off))for(const [ux,hold] of [[dir,true],[dir,false],[0,true],[0,false]]){
  if(!ux&&s.dist>1.6)continue;leap(g,p,s,M,S,P,attack,forecast(g,p,46,{ux,jump:true,hold}),{kind:'bond',ux,hold},2);
 }
}
function leap(g,p,s,M,S,P,attack,arc,plan,first){
 const end=arc.land>0?arc.land:46;
 for(const key of HIT_AIR){
  const k=kitOf(p,key);if(!k?.frames.length||!suits(k,s))continue;
  for(let w=first;w+k.prep<end&&w<=30;w+=2){
   const t=contact(k,p.face,n=>[arc.xs[Math.min(46,w+n)],arc.ys[Math.min(46,w+n)]],n=>s.at(w+n),s,.08);if(t<0)continue;
   const stop=Math.min(46,w+k.free),x=arc.xs[stop],y=arc.ys[stop];let cost=0,out=false;
   if(arc.land<0||arc.land>stop){if(floorUnder(g,x,y)===null){out=true;const m=returnMargin(g,p,x,y,p.jumps-(plan.double?1:0));if(m<1||!M.brave&&s.off)break;cost=m<2.4?6*(1.2-P.riskTolerance):1}}
   attack(k,w+t,{...plan,void:out},{leap:true,end:cost,from:arc.xs[Math.min(46,w)]});break;
  }
 }
}
function fromAir(g,p,s,M,S,P,attack){
 const dir=s.dir;
 for(const ux of [dir,0]){leap(g,p,s,M,S,P,attack,forecast(g,p,46,{ux,hold:p.prev.jump}),{kind:'air',ux},0);
  if(p.jumps&&s.dy>.6)leap(g,p,s,M,S,P,attack,forecast(g,p,46,{ux,hold:true,double:1}),{kind:'air',ux,double:true},2)}
 for(const key of ['special','specialF']){const k=kitOf(p,key);if(!k?.frames.length||p.id===7||!suits(k,s)||g.rand()>S.craft)continue;
  const f=forecast(g,p,46,{ux:0});if(f.land>=0&&f.land<k.prep+2)continue;
  const t=contact({...k,air:false},dir,n=>[p.x,f.ys[n]],n=>s.at(n),s,.05);if(t<0)continue;
  if(plunge(g,p,k,dir,p.x)<2.2)continue;
  attack(k,t,{kind:'coup'},{end:1.5});}
}
// JEU SANS CONTACT : distance, rythme, appâts, centre, plateformes.
function neutralMoves(g,p,s,M,S,P,add,now){
 const edge=g.map.edge,wait=Math.round(S.think*(1.1+g.rand()*.9)),d=s.dist,dir=s.dir,mine=p.meter>=100?-.6:0,gap0=Math.max(1.5,(P.gap+mine+(p.hp>100?.4:0))*(1-Math.min(.65,Math.max(0,M.bored-3)*.09)))+(M.calm?1.3:0),clampX=x=>clamp(x,-edge+1.1,edge-1.1);
 const threatNear=s.meter>=100||s.phase==='charge';
 if(!p.ground){
  // En l'air sans rien à frapper : retomber où l'adversaire n'attend pas. Au-dessus de lui, chaque façon de redescendre a sa chance.
  const land=forecast(g,p,60,{ux:0}),danger=Math.abs(s.x-p.x)<3.2&&s.y<p.y&&!s.lock&&!s.off,away=Math.abs(p.x)>edge-3?-Math.sign(p.x):-dir;
  add('retomber',2,{kind:'chute',ux:danger?away:d>gap0+.5?dir:d<gap0-.8?-dir:0,fast:p.vy<0&&land.land>9&&g.rand()<.25+.5*S.trick*P.mobility&&!danger,until:now+6});
  if(danger){
   if(p.vy<.05&&land.land>8)add('plonger au sol',1.2+2*S.notice+P.mobility,{kind:'chute',ux:away,fast:true,until:now+16});
   if(p.jumps&&p.y<4.5)add('double saut',1.2+2*P.aerialPreference+2*S.notice+4*odds(M,S,P,'chute','rien',.1),{kind:'saut',ux:away,until:now+10});
   if(!p.roll&&p.vy<0&&d<2&&p.y-s.y<3.4)add('esquive aérienne',.8+2.5*S.notice*P.defense,{kind:'esquive',x:g.rand()<.5?away:0,y:0,until:now+4});
  }
  return;
 }
 // Cible hors d'atteinte par la marche : un chemin par les plateformes.
 const F=floorsOf(g.map),differ=standing(F,s.x,s.y)!==standing(F,p.x,p.y);
 if(!M.calm&&differ&&(s.ground||Math.abs(s.dy)>2.5)&&!s.off&&!s.stun)add('rejoindre',4+3*P.aggression+Math.min(4,M.bored),{kind:'route',until:now+Math.max(20,wait*2)});
 if(s.off||s.ledge){
  // Tenir le bord : assez près pour frapper celui qui remonte, assez loin pour ne pas se faire prendre.
  const side=Math.sign(s.x)||1,x=side*(edge-1.9-.5*P.patience);add('garder le bord',3+5*S.chase*(.4+P.edgeguardPreference),{kind:'aller',to:()=>x,until:now+Math.min(12,wait),stand:true});
 }
 const over=d-gap0;
 add('se placer',2.4+Math.min(3,Math.abs(over)*.8)+(over>.4?3.2*P.aggression+Math.min(4,M.bored*.7):over<-.4?1.5*P.patience:0),{kind:'aller',to:()=>clampX(s.x-s.dir*gap0),until:now+wait,walk:Math.abs(over)<1&&P.mobility<.6});
 if(!M.calm&&d<gap0+2.4&&!s.lock){
  // Appât : entrer et sortir de portée pour provoquer un coup dans le vide, d'autant plus tentant que l'adversaire mord.
  const bites=odds(M,S,P,'approche','coup',.2)+odds(M,S,P,'approche','smash',.08)+odds(M,S,P,'approche','aerien',.1);
  add('provoquer',1+2.2*P.mobility*S.trick+7*bites*S.trick-(threatNear?2:0),{kind:'danse',near:gap0-.5,far:gap0+1,until:now+wait+12+Math.round(g.rand()*14)});
  if(S.trick>.1)add('bond à vide',1+5*S.trick*odds(M,S,P,'apresBonds','garde',.16)*(.5+P.grabPreference)+2*P.aerialPreference*S.trick*g.rand(),{kind:'feinte',ux:dir,until:now+46});
 }
 if(d<gap0&&!s.lock)add('reculer',1+2.6*P.patience+(p.shield<45?1.5:0)+(p.hp>90?1:0)+(threatNear?2.5:0)-(Math.abs(p.x)>edge-3&&p.x*-dir>0?4:0),{kind:'aller',to:()=>clampX(s.x-s.dir*(gap0+1)),until:now+Math.round(wait*.8)});
 if(d<2.7&&!s.lock&&p.shield>45)add('se couvrir',.5+3.2*P.defense*S.notice+5*S.read*Math.max(0,odds(M,S,P,'rate','coup',.2)+odds(M,S,P,'approche','coup',.2)-.4)-(odds(M,S,P,'garde','saisie',.15)*5*S.read),{kind:'garde',until:now+8+Math.round(g.rand()*12),keep:40});
 if(Math.abs(p.x)>edge*.55&&Math.abs(s.x)<Math.abs(p.x)&&!s.off)add('reprendre le centre',1.6+2.4*S.plan+(Math.abs(p.x)>edge-2.2?2.5:0),{kind:d<3&&s.dir===-Math.sign(p.x)?'saut':'aller',ux:-Math.sign(p.x),to:()=>0,until:now+wait+6});
 add('observer',1.2+2*P.patience+(threatNear?1.2:0)-M.bored*.5-(d>gap0+2?2:0),{kind:'aller',to:()=>p.x,until:now+wait,stand:true});
 // Une cible à terre se relèvera : se tenir là où elle ira.
 if(s.down>=0&&S.read>.2){const r=odds(M,S,P,'releve','roule+',.2)-odds(M,S,P,'releve','roule-',.2);add('attendre sa relevée',3+3*S.read,{kind:'aller',to:()=>clampX(s.x-s.dir*(1.5-1.8*r)),until:now+8,stand:true})}
}
// MÉCANIQUES PROPRES : balles, bulles, ondes, trou noir, ultimes. Les frappes spéciales, elles, sont notées avec les autres coups.
function tricks(g,p,q,s,M,S,P,add,now){
 const d=s.dist,dir=s.dir,edge=g.map.edge,level=Math.abs(s.dy)<1.6,free=!s.safe&&!s.held&&!s.ledge,press=(name,v,keys,o={})=>add(name,v-(o.tir?exposed(keys):0),{kind:'geste',keys,face:keys.x?0:dir,until:now+12,...o});
 // Tirer découvre : plus l'adversaire est libre et proche au regard de la durée du geste, plus le tir se paie.
 const exposed=keys=>{const m=books[p.id][keys.y<0?'specialD':keys.x?'specialF':'special'],t=m.prep+m.active+m.recovery-s.lock-Math.max(0,d-1.3)/(bodyOf(s).run*.9)-6;return s.off||s.down>=0?0:clamp(t*.22,0,7)*(1.3-.6*P.riskTolerance)};
 if(!free||g.rand()>S.craft)return;
 const zone=(P.projectilePreference-.35)*7,shots=M.mine.slice(-5).filter(x=>x==='tir').length*1.5,quiet=!s.lock||s.lock<20;
 // Ultime : portée propre à chacun, bien meilleur sur une cible prise.
 const U=books[p.id].ult;
 if(p.meter>=100&&p.ground&&d<U.range&&level&&!(Math.abs(p.x+dir*(U.dash||0)*U.active)>edge)){
  const c=chanceOf({key:'ult',kind:'strike',hi:3,air:false,end:U.prep+U.active,prep:U.prep,reachX:0},Math.round(U.prep*.7),p,s,M,S,P);press('ultime',c*(U.damage+16+(s.hp>70?30:0))-4*(1-c)-2,{ult:true});
 }
 const b=p.ball;
 if(p.ground){
  if((p.id===0||p.id===2)&&!b&&d>2.4&&level&&quiet){
   if(p.id===2)M.effect=[{x:0,y:0},{x:0,y:1},{x:0,y:-1},{x:-1,y:0}][Math.floor(g.rand()*(1+3*S.craft))]||{x:0,y:0};
   press('tir',2.2+zone+(d>4?1.5:0)-shots,{special:true},{tir:true});
  }
  if(p.id===6&&d>2.6&&d<6.5&&level)press('souffle',2+zone+(p.arms<2?2:0)-shots,{special:true},{tir:true});
  if(p.id===1&&d>1.8&&d<5.4&&level)press('courant',2.4+zone+(s.lock>14?5:0)-shots,{x:dir,special:true},{tir:true});
  if(p.id===7){
   if(!p.bubble&&!s.bubbled&&!s.dry&&d>1.6&&d<4.4)press('bulle',3+zone-shots,{y:-1,special:true},{tir:true});
   if(p.air>1&&(s.bubbled?d<5:d>1.4&&d<6))press('plongée',s.bubbled?9:2.6+3*P.mobility-M.mine.slice(-4).filter(x=>x==='plongée').length*2.5,{special:true},{mark:'plongée'});
  }
  if(p.id===8){
   const h=p.hole,near=h&&Math.abs(s.x-h.x)<2.4+.4*h.n&&Math.abs(s.y-h.y)<2;
   if(!h&&d>1.6&&d<8)press('trou noir',3+zone,{y:-1,special:true},{tir:true});
   if(!b&&(near?Math.abs(h.x-p.x)>1.5:d>3)&&quiet)press('lob',2.5+zone+(near?6:0)-shots,{special:true},{tir:true,face:near?Math.sign(h.x-p.x):dir});
   if(!b&&d>2.2&&level&&quiet)press('drive',2+zone-shots,{x:dir,special:true},{tir:true});
  }
  if(p.id===venus.ID){
   const fleur=venus.mine(g,p,'poudrier'),pret=fleur?.etat==='arme',prise=pret&&(fleur.x-p.x)*dir>0&&Math.abs(fleur.x-s.x)<1.9&&Math.abs(fleur.y-p.y)<1;
   // Le fard suit le combat : force pour éjecter, garde face aux tireurs, retour quand elle est abîmée, pièges ou bouteille sinon.
   const tireur=odds(M,S,P,'loin','tir',.2)>.34,fard=s.hp>85?0:tireur?2:p.hp>90?3:P.projectilePreference>.8&&M.mine.filter(x=>x==='lotus').length>1?4:1;
   if(d>6.2&&quiet&&fard!==p.pigment)press('palette',3+3*S.plan,{y:-1,special:true},{fard,until:now+40});
   if(d>(prise?1.4:2.8)&&d<10.5&&(prise||Math.abs(s.dy)<1))press(prise?'rayon sur le lotus':'rayon',(prise?9:2.4+zone+(d>5?1.5:0))-shots,{special:true},{tir:true});
   if(d>3.6&&quiet&&!venus.mine(g,p,'toupie'))press('bouteille',2.2+zone+(level?0:3)+(s.off?3*P.edgeguardPreference:0)-shots,{x:dir,special:true},{tir:true});
   // Un lotus se pose devant elle : pour barrer la route, ou au bord quand l'autre doit revenir.
   if(!fleur&&(s.off||s.ledge?Math.abs(p.x)>edge-4&&p.x*s.x>0:d>2.8&&d<8))press('lotus',3+zone+(s.off||s.ledge?5*P.edgeguardPreference:0)-shots,{y:-1,special:true},{tir:true,mark:'lotus'});
  }
  if(p.id===alessia.ID){
   // La bille arrive à terre vers cinq mètres et frappe plus fort juste après : c'est là qu'elle aime voir l'autre.
   if(!alessia.mine(g,p,'bille')&&d>2.6&&d<11&&s.dy<2&&quiet)press('bille',2.6+zone+(d>5.5&&d<9.5?1.8:0)+(s.off||s.ledge?3*P.edgeguardPreference:0)-shots,{special:true},{tir:true});
   // Le mur barre la route de celui qui approche.
   if(d>1.7&&d<4&&level&&s.ground&&(s.vx-(s.rx||0))*dir<-.03)press('fresque',2.2+3*P.defense-M.mine.slice(-4).filter(x=>x==='fresque').length*3,{y:-1,special:true},{mark:'fresque'});
  }
  if(p.id===3&&d<4.6&&level&&s.ground)press('faille',1.5+2*p.rocks+(s.down>=0?4:0)-M.mine.slice(-4).filter(x=>x==='faille').length*3,{y:-1,special:true},{mark:'faille'});
 }
 const flacon=p.id===venus.ID&&!p.act&&venus.mine(g,p,'toupie');if(flacon&&flacon.age>6&&Math.hypot(flacon.x-s.x,flacon.y-s.y-1.1)<1.5)press('faire éclater',12,{x:dir,special:true});
 if(b&&!b.returning){
  if(p.id===0&&b.age>8&&!p.act&&d>1.8&&Math.abs(s.x-b.x)<1.3&&Math.abs(s.y+1-b.y)<2)press('relais',9+3*P.aerialPreference,{y:-1,special:true});
  if(p.id===8&&b.age>5&&!b.plunge&&!p.hole&&Math.abs(s.x-b.x)<.7&&b.y>s.y+2)press('plongeon de balle',12,{special:true});
  if(p.id===2&&b.age>6&&(b.level||1)<3&&Math.abs(b.x-p.x)<2.8&&b.y>p.y+1&&d>(b.hit?1:2.6))add('reprise de volée',4+4*P.comboPreference+2*P.projectilePreference,{kind:'volee',until:now+18});
 }
}

// EXÉCUTION D'UN PLAN. Rend une commande, ou null si le plan est fini ou n'a plus de sens.
const buttonOf={jab:{light:1},side:{light:1,x:1},up:{light:1,y:1},down:{light:1,y:-1},dash:{light:1,x:1},heavy:{heavy:1,x:1},heavyU:{heavy:1,y:1},heavyD:{heavy:1,y:-1},grab:{grab:1},special:{special:1},specialF:{special:1,x:1},specialD:{special:1,y:-1},specialU:{special:1,y:1},
 air:{light:1},airF:{light:1,x:1},airB:{light:1,x:-1},airU:{light:1,y:1},airD:{light:1,y:-1}};
function strike(p,key,dir){
 const o=buttonOf[key],air=key.startsWith('air');
 // Se tourner d'abord : un appui léger du stick, comme au pad.
 if(!air&&!o.x&&p.face!==dir)return p.ground?{x:.3*dir,y:0}:{x:0,y:0};
 const x=(o.x||0)*(air?p.face:dir),y=o.y||0,btn=o.light?'light':o.heavy?'heavy':o.grab?'grab':'special';
 if(p.prev[btn])return {x:0,y:0};
 // En pleine course, le coup avant se demande au stick droit, sinon il part en coup de course.
 if(key==='side'&&p.run>7)return p.prev.tilt?{x:dir,y:0}:{x:dir,y:0,tilt:true,rx:dir,ry:0};
 return {x,y,[btn]:true};
}
function play(g,p,q,s,M,S,P){
 const L=M.plan;if(!L)return null;
 const now=g.clock,dir=s.dir,edge=g.map.edge;
 if(L.kind==='coup'){
  const k=kitOf(p,L.key);if(L.gone)return null;
  if(!p.ground&&!L.key.startsWith('special'))return null;
  // Il voit la garde se lever ou la cible partir : renoncer vaut mieux que frapper dans le vide.
  if(!L.sure&&k.kind==='strike'&&s.guard&&now-L.at>3&&g.rand()<S.notice*.5)return null;
  if(s.safe||k.reachX>.5&&plunge(g,p,k,dir,p.x)<1.8)return null;
  // Lancé trop vite près du bord, son élan l'emporterait dans le vide pendant le coup.
  if(p.ground&&floorUnder(g,p.x+p.vx/feel.attackSlide,p.y+.2)===null)return null;
  const ready=L.key!=='dash'||p.run>8,hits=ready&&contact(k,dir,()=>[p.x,p.y],n=>s.at(n),s,.05+L.err*.5||.05)>=0;
  if(hits||L.sure){const u=strike(p,L.key,dir);if(u.light||u.heavy||u.grab||u.special||u.tilt){L.gone=true;L.until=now+(L.charge?90:2);M.mode=s.lock?'enchaînement':'attaque'}return u}
  if(now>L.at+(L.T||0)+6)return null;
  return {x:dir*(s.dist<k.r*.6?-.6:1),y:0};
 }
 if(L.kind==='bond'||L.kind==='air'){
  if(L.kind==='bond'&&p.ground&&!L.up){if(p.prev.jump)return {x:0,y:0};L.up=true;L.until=now+48;return {x:L.ux,y:0,jump:true}}
  if(p.ground)return null;
  if(L.double&&!L.done){if(p.prev.jump)return {x:L.ux,y:0};L.done=true;return {x:L.ux,y:0,jump:true}}
  if(L.gone)return null;
  const k=kitOf(p,L.key),u={x:L.ux,y:0};if((L.hold||L.double)&&p.vy>0&&p.jumping)u.jump=true;
  const f=forecast(g,p,Math.min(40,k.end+2),{ux:L.ux,hold:!!u.jump}),me=n=>[f.xs[Math.min(f.n,n)],f.ys[Math.min(f.n,n)]];
  if(!(f.land>=0&&f.land<=k.prep)&&contact(k,p.face,me,n=>s.at(n),s,.05+L.err*.5||.05)>=0){const v=strike(p,L.key,dir);if(v.light){L.gone=true;L.until=now+2;return {...v,jump:u.jump}}return v}
  // La cible a bougé : corriger la dérive, ou retomber et recommencer autrement.
  const t=s.at(k.prep+2)[0]-(L.key==='airB'?-1:1)*p.face*(L.key==='airU'||L.key==='airD'?0:.7);u.x=Math.abs(t-p.x)<.25?0:Math.sign(t-p.x);
  if(p.vy<0&&now-L.at>12&&s.y>p.y+2.5&&!s.stun)return null;
  return u;
 }
 if(L.kind==='aller'){const x=L.to(),d=x-p.x,a=Math.abs(d);if(!p.ground)return {x:a>.4?Math.sign(d):0,y:0,jump:p.jumping&&p.vy>0};
  if(a<.3||L.stand&&a<.6)return p.face!==dir&&!s.reborn?{x:.3*dir,y:0}:{x:0,y:0};
  return {x:Math.sign(d)*(L.walk||a<.8?.6:1),y:0}}
 if(L.kind==='danse'){
  if(!p.ground)return null;if(L.way==null)L.way=s.dist>L.near?1:-1;
  if(L.way>0&&s.dist<L.near){L.way=-1;L.turn=now}else if(L.way<0&&s.dist>L.far){L.way=1;if(now-L.at>20)return null}
  const x=dir*L.way;return Math.abs(p.x+x*1.2)>edge-.6?null:{x,y:0};
 }
 if(L.kind==='garde'){if(!p.ground)return null;return {x:0,y:0,guard:true}}
 if(L.kind==='esquive'){if(L.gone)return null;if(p.prev.guard)return {x:0,y:0};L.gone=true;return {x:L.x,y:L.y,guard:true}}
 if(L.kind==='saut'){
  if(!L.up){if(!p.ground&&!p.jumps)return null;if(p.prev.jump)return {x:0,y:0};L.up=true;return {x:L.ux,y:0,jump:true}}
  return p.ground?null:{x:L.ux,y:0,jump:p.jumping&&p.vy>0};
 }
 if(L.kind==='feinte'){
  // Bond sans coup : il tombe devant une garde déjà levée, et saisit.
  if(!L.up){if(!p.ground)return null;if(p.prev.jump)return {x:0,y:0};L.up=true;M.mine.push('bond');return {x:L.ux,y:0,jump:true}}
  if(p.ground){const k=kitOf(p,'grab');if(s.ground&&contact(k,dir,()=>[p.x,p.y],n=>s.at(n),s,0)>=0){M.plan={kind:'coup',key:'grab',at:now,until:now+8,sure:true};return play(g,p,q,s,M,S,P)}return null}
  const t=s.x-dir*1.1;return {x:Math.abs(t-p.x)<.3?0:Math.sign(t-p.x),y:p.vy<-.02&&p.y<3?-1:0};
 }
 if(L.kind==='chute')return p.ground?null:{x:L.ux,y:L.fast&&p.vy<0?-1:0,jump:p.jumping&&p.vy>0&&!L.fast};
 if(L.kind==='route'){const u=travel(g,p,M,s.x,s.y);return u}
 if(L.kind==='volee'){const b=p.ball;if(!b||b.returning)return null;const x=Math.sign(b.x-p.x);if(p.ground)return b.y>1.8?tap(p,{x,y:0},'jump'):{x,y:0};
  return Math.abs(b.x-p.x)<1.5&&Math.abs(b.y-p.y-1.2)<1.3?tap(p,{x:dir,y:0},'light'):{x,y:0,jump:p.jumping&&p.vy>0&&b.y>p.y+1.5}}
 if(L.kind==='geste'){
  if(L.gone)return null;const K=L.keys,btn=K.ult?'ult':'special';
  if(L.face&&p.face!==L.face&&p.ground)return {x:.3*L.face,y:0};
  if(p.prev[btn])return {x:0,y:0};
  L.gone=true;L.until=now+2;if(L.tir)M.mine.push('tir');if(L.mark)M.mine.push(L.mark);return {x:K.x||0,y:K.y||0,[btn]:true};
 }
 return null;
}
// Mur bas entre lui et ce côté, assez bas pour être sauté.
const hurdle=(g,p,dir,far=1.1)=>g.env.walls.find(w=>!w.broken&&w.n*dir<0&&(w.x-p.x)*dir>0&&Math.abs(w.x-p.x)<far&&w.bottom<p.y+1&&w.top>p.y+.2&&w.top<p.y+5&&Math.abs(w.x)<g.map.edge-1);
// DERNIER REGARD : jamais un pas ni une dérive vers le vide sans l'avoir décidé.
function prudent(g,p,u,M){
 // Filet ou muret sur sa route : il le saute, et tient son élan jusque de l'autre côté.
 if(u.x&&p.ground&&!p.act&&!p.stun&&!p.down&&!u.guard&&M.plan?.kind!=='danse'){const w=hurdle(g,p,Math.sign(u.x));if(w&&Math.abs(w.x-p.x)<1.1){M.plan={kind:'saut',ux:Math.sign(u.x),at:g.clock,until:g.clock+50,sure:true};return {x:u.x,y:0,jump:!p.prev.jump}}}
 if(!u.x||p.stun||p.ledge||p.reborn||p.held||M.plan?.void||p.down||p.guard)return u;
 // Un poudrier armé sur sa route : s'il l'a remarqué, il le brise d'un coup bas au lieu de marcher dedans.
 const piege=p.ground&&!p.act&&!p.lag&&M.seen.things?.find(o=>o.kind==='poudrier'&&o.etat!=='eclos'&&(o.x-p.x)*u.x>0&&Math.abs(o.x-p.x)<2.3&&Math.abs(o.y-p.y)<1);
 if(piege){if(M.piege?.id!==piege.id)M.piege={id:piege.id,vu:g.rand()<levelSkill(g,p).notice};if(M.piege.vu){const f=Math.sign(piege.x-p.x);return p.face!==f?{x:.3*f,y:0}:{x:0,y:-1,light:!p.prev.light}}}
 if(p.ground){const x=p.x+p.vx*4+u.x*.35;if(floorUnder(g,x,p.y+.2)===null&&M.trip==null&&!(u.special||u.heavy||u.light||u.tilt||u.grab||u.guard&&Math.abs(p.x)>g.map.edge+1))u.x=0}
 else if(u.x*p.x>0&&!u.special&&floorUnder(g,p.x+p.vx*13,p.y+.2)===null&&floorUnder(g,p.x,p.y)!==null&&!p.act)u.x=-Math.sign(p.x);
 return u;
}
