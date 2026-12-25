'use strict';
// L'ORDINATEUR, 4/5 : SE DÉPLACER. Revenir au terrain (en rejouant le vrai moteur) et trouver son chemin entre les plateformes.

// RETOUR AU TERRAIN. Un essai copie le duel et le laisse avancer avec des commandes données : chaque athlète y garde sa vraie
// remontée, et l'arène ses murs, ses cordes et son eau. Rend le pas où il se pose ou s'accroche, ou -1.
function tryReturn(g,p,script,n=110){
 const s=deepCopy(g),me=s.ps[p.i],foe=s.ps[1-p.i];
 Object.assign(foe,{x:0,y:18,vx:0,vy:0,held:true,act:null,ball:null,wave:null,hole:null,bubble:null,quake:null,hold:null});s.things.length=0;s.boss=null;s.match=null;s.stop=0;s.cine=null;s.winner=-1;s.time=1e9;me.held=false;me.buf={};
 for(let t=0;t<n;t++){
  const u=script(t,me),l=[neutral(),neutral()];l[p.i]=u;foe.held=true;foe.y=18;s.tick(l);
  const now=s.ps[p.i];if(now!==me||s.out(me))return -1;
  if(me.ledge||me.ground&&me.y>-.5&&!me.stun)return t;
 }
 return -1;
}
const inward=(p,edge)=>-Math.sign(p.x)*(Math.abs(p.x)<edge-1?.4:1);
// Les façons de revenir, de la moins chère à la plus chère. wait : pas de dérive avant de commencer.
function routeScript(g,name,wait,aim){
 const edge=g.map.edge;let jumped=0,up=0;
 return (t,p)=>{
  const u={x:inward(p,edge),y:0};if(t<wait)return u;
  if(p.act?.key==='specialU'){u.x=-Math.sign(p.x)*aim[0];u.y=aim[1];if(p.glide||p.id===venus.ID)u.special=true;return u}
  if(p.glide&&p.vy<=0&&p.prev.special)u.special=true;
  if(name==='esquive'){if(t===wait)Object.assign(u,{guard:true,y:.6});return u}
  if((name==='saut'||name==='saut+haut')&&!jumped){jumped=t+1;u.jump=true;return u}
  if(jumped&&p.jumping&&p.vy>0)u.jump=true;
  if((name==='haut'||name==='saut+haut'&&t>jumped+14&&p.vy<.05)&&!up){up=1;u.x=-Math.sign(p.x)*aim[0];u.y=1;u.special=true}
  return u;
 };
}
const aims=[[1,1],[.45,1],[1,.6]];
// Choisit une route sûre en gardant ses ressources : dériver, puis sauter, puis remonter, chacun le plus tard possible.
// Recalculé toutes les quelques images ; entre deux calculs, il tient sa décision.
function recover(g,p,q,s,M,S,P){
 const edge=g.map.edge,R=M.route;M.mode='retour';
 if(p.act?.key==='specialU'){
  const a=R?.aim||aims[0],u={x:-Math.sign(p.x)*a[0],y:a[1]};
  // Le parachute d'Ewan et le vol de Venus se tiennent sans lâcher le bouton : rappuyer lancerait un autre coup.
  if(p.glide||p.id===venus.ID)u.special=true;
  if(p.id===7&&p.vy<.06&&p.y<1&&p.air)u.special=!p.prev.special;
  if(Math.abs(p.x)<edge-.4&&p.y>0)u.x*=.3;
  return u;
 }
 if(p.stun||p.act&&p.act.t<freeAt(p.act))return {x:inward(p,edge),y:0};
 // Une remontée commencée va au bout.
 if(p.glide&&p.vy<=0&&p.prev.special)return {x:inward(p,edge),y:0,special:true};
 if(R&&g.clock<R.until){
  const u={x:inward(p,edge),y:0};if(p.jumping&&p.vy>0)u.jump=true;
  if(g.clock>=R.go){
   if(R.name.startsWith('saut')&&!R.jumped){if(p.prev.jump)return u;R.jumped=true;R.until=g.clock+9;u.jump=true}
   else if(R.name==='haut'&&!R.up&&!p.upUsed){if(p.prev.special)return u;R.up=true;u.x=-Math.sign(p.x)*R.aim[0];u.y=1;u.special=true;R.until=g.clock+6}
   else if(R.name==='esquive'&&!R.up){if(p.prev.guard)return u;R.up=true;u.guard=true;u.y=.6}
  }
  return u;
 }
 // Peu doué, il se trompe parfois de moment : il saute trop tôt, comme un débutant.
 const naive=g.rand()>S.craft&&S.L<1,ok=(name,wait=0,aim=aims[0])=>tryReturn(g,p,routeScript(g,name,wait,aim))>=0;
 const set=(name,go,until,aim)=>{M.route={name,go:g.clock+go,until:g.clock+until,aim,at:g.clock,x:p.x,y:p.y};M.why='retour : '+name+(go?' dans '+go:'');return recover(g,p,q,s,M,S,P)};
 const wait=naive?0:7;
 if(!naive&&ok('derive'))return set('derive',99,8);
 if(p.jumps){
  // Encore sauvé en attendant ? Alors attendre : le double saut reste en réserve, et le moment du retour surprend.
  if(wait&&(ok('saut',wait)||!p.upUsed&&ok('saut+haut',wait)))return set('derive',99,5);
  if(ok('saut')||p.upUsed||ok('saut+haut'))return set('saut',0,9);
 }
 if(!p.upUsed){
  if(wait&&p.vy>-.35&&ok('haut',wait))return set('derive',99,5);
  for(const a of aims)if(ok('haut',0,a))return set('haut',0,6,a);
 }
 if(p.jumps)return set('saut',0,9);
 if(!p.upUsed)return set('haut',0,6,aims[0]);
 if(!p.roll&&ok('esquive'))return set('esquive',0,20);
 return set('derive',99,12);
}
// Jusqu'où peut-il s'éloigner du bord et revenir ? Distance maximale selon la hauteur et ce qu'il lui reste. Relevé une fois par corps.
const ranges=new WeakMap(),rangeKinds=[['ju',1,1],['j',1,0],['u',0,1]],rangeHeights=[3,0,-3];
function rangeSteps(g,p){
 const B=bodyOf(p);let R=ranges.get(B);if(!R||R.feel!==feelName)ranges.set(B,R={feel:feelName,ju:[],j:[],u:[]});
 return rangeKinds.flatMap(([k,jumps,up])=>rangeHeights.map((y,i)=>()=>{
  if(R[k][i]!=null)return;
  const lab=new Duel([p.id===BOSS?0:p.id,0],2,2,0,{seed:1}),me=lab.ps[0];me.mods=p.mods;lab.gravity=g.gravity;let far=0;
  for(let d=4,step=2;step>.9;step/=2){Object.assign(me,{x:-9.5-d,y,vx:-.05,vy:-.1,ground:false,jumps,upUsed:!up,act:null,ledge:0});
   if(tryReturn(lab,me,routeScript(lab,jumps&&up?'saut+haut':jumps?'saut':'haut',0,aims[0]))>=0){far=d;d+=step}else d-=step}
  R[k][i]=far;
 }));
}
function returnRange(g,p){const R=ranges.get(bodyOf(p));if(!R||R.feel!==feelName||R.u[2]==null)for(const f of rangeSteps(g,p))f();return ranges.get(bodyOf(p))}
// Marge restante si son geste s'achève en (x, y) : positive, il revient ; négative, il tombe.
function returnMargin(g,p,x,y,jumps=p.jumps,up=!p.upUsed){
 const d=Math.abs(x)-g.map.edge;if(d<.2||floorUnder(g,x,y)!==null)return 9;
 if(g.map.water!=null)return 5;
 const R=returnRange(g,p),l=jumps&&up?R.ju:jumps?R.j:up?R.u:[1.2,.3,-9],k=clamp((3-y)/3,0,2),i=Math.min(1,Math.floor(k));
 return l[i]+(l[i+1]-l[i])*(k-i)-d-(y<-3?(-3-y)*1.5:0);
}

// PLATEFORMES. Chaque sol est un nœud ; une liaison existe si les vrais sauts de l'athlète la permettent. Le graphe est refait quand
// une plateforme cède ou se rebâtit.
function groundsOf(g,p,M){
 const F=floorsOf(g.map),B=bodyOf(p),key=F.length+'|'+F.map(f=>f[0].toFixed(1)).join()+B.jump.toFixed(3);
 if(M.nav?.key===key)return M.nav;
 const at={...p,x:0,y:0,vx:0,vy:0,rx:0,ry:0,stun:0,flung:0,ground:true,run:0,hang:0,fast:false},flat={...g,map:{...g.map,edge:0,shelves:[],ground:[]}},top=a=>Math.max(...a.ys);
 // Hauteurs et largeurs des sauts, mesurées loin de tout sol.
 const lab=(o)=>forecast({map:{...flat.map,blast:{left:-99,right:99,top:99,bottom:-99}},env:{goals:[],hoops:[]},gravity:g.gravity,launchPace:g.launchPace,climbPace:g.climbPace,fall:g.fall,drift:g.drift},at,60,{ux:1,jump:true,hold:true,...o});
 const one=lab({}),two=lab({double:18}),rise=a=>top(a)-.25,links=F.map(()=>[]);
 const spread=(a,h)=>{let x=0;for(let t=1;t<=60;t++)if(a.ys[t]>=h)x=a.xs[t];return x};
 F.forEach((a,i)=>F.forEach((b,j)=>{
  if(i===j)return;const dy=b[2]-a[2],gap=Math.max(0,b[0]-a[1],a[0]-b[1]),over=a[0]<b[1]&&a[1]>b[0];
  if(dy<=-.2){if(over&&!a[3])links[i].push([j,'descendre',1]);else if(gap<=spread(two,Math.max(dy,0))*.9||over&&(a[0]>b[0]+.6||a[1]<b[1]-.6))links[i].push([j,gap>1?'sauter':'marcher',1+gap*.3])}
  else if(dy<=rise(one)&&gap<=spread(one,dy)*.85)links[i].push([j,'sauter',2+gap*.2]);
  else if(dy<=rise(two)&&gap<=spread(two,dy)*.85)links[i].push([j,'doubler',3+gap*.2]);
  else if(dy<=rise(two)+3&&gap<2)links[i].push([j,'remonter',6]);
 }));
 return M.nav={key,F,links,bad:{}};
}
const standing=(F,x,y)=>{let k=-1;F.forEach(([l,r,h],i)=>{if(x>=l-.3&&x<=r+.3&&h<=y+.3&&(k<0||h>F[k][2]))k=i});return k};
// Prochain pas vers le sol où se tient la cible. Rend une commande, ou null si rien ne mène là-bas.
function travel(g,p,M,tx,ty,run=1){
 const N=groundsOf(g,p,M),F=N.F,to=standing(F,tx,ty);let from=standing(F,p.x,p.y);
 const steer=(x,near=.35)=>Math.abs(x-p.x)<near?0:Math.sign(x-p.x)*run;
 if(to<0)return null;
 const J=M.trip;
 if(!p.ground){
  if(!J)return null;
  const [l,r,h]=F[J.to],x=clamp(tx,l+.4,r-.4),u={x:steer(x,.2),y:0};
  if(p.jumping&&p.vy>0)u.jump=true;
  // Le double saut part au sommet, seulement si la hauteur manque encore.
  else if(p.jumps&&p.y<h-.05&&p.vy<.05&&J.how!=='descendre'&&!p.prev.jump)u.jump=true;
  else if(J.how==='remonter'&&!p.jumps&&!p.upUsed&&p.vy<.02&&p.y<h&&!p.act&&!p.prev.special)Object.assign(u,{y:1,special:true});
  return u;
 }
 M.trip=null;
 if(from<0||from===to)return from===to?{x:steer(clamp(tx,F[to][0]+.3,F[to][1]-.3)),y:0}:null;
 // Plus court chemin (Dijkstra sur une poignée de sols), en évitant les liaisons qui viennent d'échouer.
 const cost=F.map(()=>1e9),prev=F.map(()=>null),done=new Set();cost[from]=0;
 for(;;){let i=-1;for(let k=0;k<F.length;k++)if(!done.has(k)&&cost[k]<1e9&&(i<0||cost[k]<cost[i]))i=k;if(i<0||i===to)break;done.add(i);
  for(const [j,how,w] of N.links[i]){const c=cost[i]+w+((N.bad[i+'>'+j]||0)>g.clock?20:0);if(c<cost[j]){cost[j]=c;prev[j]=[i,how]}}}
 if(cost[to]>=1e9)return null;
 let k=to;while(prev[k]&&prev[k][0]!==from)k=prev[k][0];
 const how=prev[k]?.[1],[l,r,h]=F[k],[a,b]=F[from];
 // Bloqué : la même liaison tentée trop longtemps est mise de côté quelques secondes, il en cherche une autre.
 const tag=from+'>'+k;if(M.tag!==tag){M.tag=tag;M.tagAt=g.clock}else if(g.clock-M.tagAt>150){N.bad[tag]=g.clock+300;M.tagAt=g.clock;M.stuck=(M.stuck||0)+1}
 if(how==='descendre'){const x=clamp(clamp(tx,l+.4,r-.4),a+.2,b-.2);if(Math.abs(x-p.x)>.8)return {x:steer(x),y:0};M.trip={to:k,how};return p.prev.y<-.5?{x:0,y:0}:{x:0,y:-1}}
 if(how==='marcher'){const x=l<a?a-.5:b+.5;M.trip={to:k,how};return {x:Math.sign(x-p.x)*run,y:0}}
 // Pour sauter : se placer à l'aplomb du bord le plus proche, juste à côté si la plateforme bloque par-dessous.
 const solid=F[k][3],side=p.x<(l+r)/2?-1:1,spot=solid?clamp(side<0?l-.9:r+.9,a+.2,b-.2):clamp(clamp(p.x,l+.3,r-.3),a+.2,b-.2);
 if(Math.abs(spot-p.x)>.5)return {x:steer(spot),y:0};
 M.trip={to:k,how};return p.prev.jump?{x:0,y:0}:{x:Math.sign(clamp(tx,l+.4,r-.4)-p.x)*.5,y:0,jump:true};
}
