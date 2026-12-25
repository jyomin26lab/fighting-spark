const LISTE=ARG;
await art.pret();await new Promise(r=>setTimeout(r,400));
const at=(a,b,k)=>f=>f>=a&&f<=b?{x:0,y:0,...k}:{x:0,y:0};
const sc={
 jab:[f=>f>1&&f%6<2?{x:0,y:0,light:1}:{x:0,y:0},{x2:-.4}],side:[at(2,4,{x:.6,tilt:1,rx:0}),{x2:0,go:'side'}],up:[at(9,9,{}),{x2:-1.6,go:'up'}],down:[at(9,9,{}),{x2:-.6,go:'down'}],dash:[at(9,9,{}),{x2:1.5,go:'dash'}],
 air:[at(99,99,{}),{x2:-1.2,air:1,go:'air'}],airF:[at(99,99,{}),{x2:-.4,air:1,go:'airF'}],airB:[at(99,99,{}),{x2:-3.4,air:1,go:'airB'}],airU:[at(99,99,{}),{x2:5,air:1,go:'airU'}],airD:[at(99,99,{}),{x2:-1.4,air:1,go:'airD'}],
 kiss:[f=>f>1&&f<34?{x:1,y:0,heavy:1,smash:1}:{x:0,y:0},{x2:2.5}],crown:[at(2,4,{y:1,heavy:1}),{x2:-1.6}],blush:[at(2,4,{y:-1,heavy:1}),{x2:0}],
 prisme:[at(2,30,{special:1}),{x2:4}],reflet:[at(23,25,{special:1}),{foe:0,x2:2.5,k2:at(2,4,{special:1})}],
 toupie:[f=>f<3?{x:0,y:0}:f<70?{x:f<10?1:f<40?.3:1,y:f<10?0:f<40?1:-.4,special:1}:{x:0,y:0},{x2:6}],
 brume:[f=>f<2?{x:0,y:0}:f<60?{x:f<9?0:1,y:1,special:1}:{x:0,y:0},{x2:6}],
 lotus:[at(2,4,{y:-1,special:1}),{x2:-1.2}],combo:[f=>f>1&&f<5?{x:0,y:-1,special:1}:f>60&&f<63?{x:0,y:0,special:1}:{x:0,y:0},{x2:4,pousse:1.6}],
 palette:[f=>f<2?{x:0,y:0}:f<40?{x:f<14?0:1,y:f<14?-1:0,special:1}:{x:0,y:0},{x2:4}],
 saisie:[f=>f>1&&f<5?{x:0,y:0,grab:1}:f>26?{x:1,y:0}:{x:0,y:0},{x2:-.8}],saisieH:[f=>f>1&&f<5?{x:0,y:0,grab:1}:f>20?{x:0,y:1}:{x:0,y:0},{x2:-.8}],saisieB:[f=>f>1&&f<5?{x:0,y:0,grab:1}:f>20?{x:0,y:-1}:{x:0,y:0},{x2:-.8}],saut:[f=>f===3||f===22?{x:0,y:0,jump:1}:{x:0,y:0},{x2:4}],
 ult:[at(2,4,{ult:1}),{x2:0,p:{meter:100}}]};
cfg.hud=false;const items=LISTE.flatMap(([k,...l])=>l.map(f=>[k,f]));let cur,f0,n;screenId='fight';
const draw=([k,f])=>{
 const [keys,o]=sc[k];if(cur!==k){cur=k;n=0;game=new Duel([9,o.foe??4],DECOR,0);game.dummy=0;resetCamera();const [p,q]=game.ps;p.x=-2;q.x=o.x2??1.5;p.face=1;q.face=-1;Object.assign(p,o.p||{});if(o.air){p.y=q.y=5;p.ground=q.ground=false}if(PIG!=null)p.pigment=PIG}
 const p=game.ps[0];
 while(n<f){if(o.go&&n===1)game.start(p,o.go);if(o.air&&n<14)p.vy=Math.max(p.vy,-.02),game.ps[1].vy=Math.max(game.ps[1].vy,-.02);if(o.pousse&&n===45)game.ps[1].x=-.6;
  const u=v=>({x:0,y:0,pressed:{},...v});const a=u(keys(n,game)),prev=n?keys(n-1,game):{};for(const z of ['light','tilt','heavy','special','grab','jump','ult','smash'])if(a[z]&&!prev[z])a.pressed[z]=1;
  const b=u(o.k2?.(n,game)),pb=n?o.k2?.(n-1,game)||{}:{};for(const z of ['special'])if(b[z]&&!pb[z])b.pressed[z]=1;
  game.tick([a,b]);n++;fx=fx.filter(e=>++e.age<=fxLife);for(const e of game.events)if(visualEvents.has(e.type))addEffect(e);
  for(const q of game.ps)game.pose(q);fightScene(game,n/60,1)}
};
return [[NOM,cel(CW,CH,COLS,items,draw,x=>x.join(' '))]];
