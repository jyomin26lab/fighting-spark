const cles=ARG;
clearWorld();actor(player(9,0),1,0,0);await art.pret();await new Promise(r=>setTimeout(r,300));
const items=[];for(const k of cles)items.push(...[0,1,2,3,4,5].map(i=>[k,i]));
let g,p,cur,M;
const vol=k=>/^air|specialU/.test(k),Y=.35;
const voir=k=>{g.pose(p);clearWorld();const t=g.clock/60;actor(p,t,0,vol(k)?Y:0);positionCamera(0,1.55,6.4,0);renderer.setClearColor(0xb9a9c0,1);renderer.render(world,cam)};
const draw=([k,i])=>{
 if(cur!==k){cur=k;g=new Duel([9,0],2,2);g.dummy=0;p=g.ps[0];g.ps[1].x=9;p.x=0;p.face=1;for(let n=0;n<20;n++){g.tick([{x:0,y:0},{x:0,y:0}]);voir(k)}
  if(vol(k)){p.y=6;p.ground=false;p.vy=0}g.start(p,k);if(p.act)M=p.act.m}
 const m=M,cible=[Math.round(m.prep*.5),m.prep-1,m.prep+1,m.prep+Math.max(2,m.active-1),m.prep+m.active+Math.round(m.recovery*.35),m.prep+m.active+Math.round(m.recovery*.75)][i];
 let garde=0;while(p.act&&p.act.t<cible&&garde++<70){if(vol(k)){p.y=6;p.vy=0}p.x=0;g.tick([{x:0,y:0},{x:0,y:0}]);voir(k)}
 voir(k)};
return [[cles[0],cel(300,270,6,items,draw,x=>x.join(' '))]];
