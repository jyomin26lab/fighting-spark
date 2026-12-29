'use strict';
// VOLLEY ET TENNIS À L'ÉCRAN : impacts sur les surfaces, Super Shots, flèche de visée, aide de trajectoire et cinématique de point.
// Tout se déduit de la partie et de ses événements ; rien ici ne la modifie. Aucun effet ne passe devant la balle (z .25).
const courtView=(()=>{
 const {sin,cos,PI,max,min,abs,hypot,atan2,floor,sqrt}=Math,TAU=2*PI,{DUST}=encre,BACK=-.55,T3=THREE;
 const rnd=i=>abs(sin(i*71.7+3.1)*43758.5)%1,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
 // ── ÉVÉNEMENTS. Vrai si l'effet est dessiné ici.
 function event(g,e,T,K){
  const {quad,sparks,debris,peint}=T,{x,y}=e,a=e.age,q=min(1,a/17),t=a/fxLife,seed=(x*7.3+y*3.1)%13+13|0,m=g.match,sand=m.kind==='volley',who=g.ps[e.i],own=who?T.hot(who):DUST;
  if(e.type==='touch'){
   const f=e.force,way=atan2(e.vy,e.vx),z=1.5+2.4*f;
   if(e.set){quad(K.RING,x,y,BACK,2.6*z/1.5,1.5*z/1.5,own,q,{seed});sparks(x,y-.3,5,q,1.3,own,seed,.6,PI/2);return true}
   quad(K.RING,x,y,BACK,z*1.5,z*1.5,own,q,{seed});
   for(let i=0;i<3+5*f;i++){const c=way+(rnd(i+seed)-.5)*.9,d=(1+3*f)*(1-(1-q)**2)*(.5+.6*rnd(i+4));quad(K.STREAK,x+cos(c)*d,y+sin(c)*d,BACK+.1,(1+1.5*f)*(1-q*.6),.2,own,q*.5,{rot:c,seed:i,alpha:min(1,(1-q)*4)})}
   if(f>.45||e.smash){quad(K.BURST,x,y,BACK-.2,z*1.7,z*1.7,own,.15+.85*q,{seed});if(e.smash)quad(K.RING,x,y,BACK,z*2.4,z*2.4,own,min(1,a/22),{seed:seed+2});T.element(g,e.id,T.pal(who),x,y,q,.35+.35*f,seed,sign(e.vx),'court')}
   if(e.perfect){
    // Prise parfaite : une étincelle blanche, nette, et des éclats de cristal.
    if(q<1){quad(K.STAR,x,y,BACK+.3,(5+3*f)*(1-.6*q),(5+3*f)*(1-.6*q),DUST,0,{rot:.4+q*.3,extra:.9,alpha:1-q*q});quad(K.RING,x,y,BACK,4+2.4*q,4+2.4*q,DUST,.35+.65*q,{seed:3})}
    for(let i=0;i<14;i++){const c=TAU*i/14+seed,d=.8+2.6*(1-(1-t)**3);quad(K.SHARD,x+cos(c)*d,y+sin(c)*d-1.2*t*t,.6,.5*(1-t),.17*(1-t),DUST,0,{rot:c,seed:i})}
   }
   return true;
  }
  if(e.type==='bank'){
   const p=e.power,n=atan2(e.ny,e.nx),W=2+5.5*p,flat=(w,k=.3)=>e.roof?[w,w*k]:[w*k,w],pal=e.aura>=0?e.aura:own,[u,v]=flat(W);
   quad(K.RING,x+e.nx*.12,y+e.ny*.12,BACK,u,v,pal,q,{seed});quad(K.GLOW,x,y,BACK-.1,...flat(W*1.1,.6),pal,0,{alpha:(1-q)*(.35+.6*p)});
   sparks(x,y,3+floor(15*p),q,1+3.4*p,pal,seed,.55+.6*p,n);
   if(p>.38){const l=min(1,a/24);quad(K.RING,x+e.nx*(.3+.9*l),y+e.ny*(.3+.9*l),BACK,...flat(W*1.5,.34),pal,l,{seed:seed+3});if(q<1)quad(K.STAR,x+e.nx*.2,y+e.ny*.2,BACK,3+4*p,3+4*p,pal,0,{rot:n,extra:p,alpha:1-q})}
   if(p>.62||e.aura>=0&&p>.3){quad(K.BURST,x,y,BACK-.3,W*.95,W*.95,pal,.1+.9*q,{seed});quad(K.CRACK,x+e.nx*.1,y+e.ny*.1,BACK+.05,W*.8,.7,pal,min(1,a/30),{rot:e.roof?0:PI/2,seed})}
   // La toile et les mousses soufflent un peu de sable ; le verre et la fonte renvoient des éclats.
   if(sand)for(let i=0;i<2+3*p;i++)quad(K.SMOKE,x+e.nx*(.3+q)+(e.roof?(i-1.5)*.8:0),y+e.ny*(.3+q)+(e.roof?0:(i-1.5)*.8),BACK,.9+t*1.4,.8+t*1.2,DUST,.2+t*.8,{seed:i+seed,alpha:.35+.5*p});
   else for(let i=0;i<3+9*p;i++){const c=n+(rnd(i+seed)-.5)*2.2,d=2.4*q*(.4+rnd(i+7));quad(K.SHARD,x+cos(c)*d,y+sin(c)*d-3*t*t,BACK,.34*(1-t),.13*(1-t),i%3?DUST:pal,0,{rot:c+t*6,seed:i})}
   if(e.aura>=0)T.element(g,e.aura,T.palOf(e.aura),x,y,q,.55+.4*p,seed,e.nx||1,'court');
   return true;
  }
  if(e.type==='ballbounce'){
   const p=e.power,c=min(1,a/22),f=y+.08;
   quad(K.RING,x,f,.35,1.6+3*p,.36+.5*p,e.aura>=0?e.aura:DUST,min(1,a/15),{seed});
   for(let d=-1;d<=1;d+=2)peint('poussiere',x+d*(.4+c*(.6+p)),f+.3,BACK,(.9+c*.7)*(.6+.7*p)*d,(.9+c*.7)*(.6+.7*p),DUST,.06+c*.94);
   if(sand&&p>.25)debris(x,y,3+floor(7*p),a,1.4+2.4*p,seed,.09);
   if(e.aura>=0)T.element(g,e.aura,T.palOf(e.aura),x,y+.3,q,.9,seed,1,'court');
   return true;
  }
  if(e.type==='dive'||e.type==='slide'){
   const go=e.type==='dive',f=.1,d=who.face,c=min(1,a/26),k=go?1:1.25;
   for(let i=0;i<(go?2:4);i++)peint('poussiere',x-d*(.5+i*.55+c*.8),f+.35*k,go?BACK:.5,(1.1+c*.8)*k*-d,(1.1+c*.8)*k,DUST,min(.99,.05+c*.9+i*.05));
   debris(x,0,sand?go?5:14:3,a,go?1.8:2.6,seed,sand?.1:.07,go?-d*.4:d*.7);if(!go)quad(K.STREAK,x-d*.6,f+.1,.4,3.4*(1-q),.5,DUST,q,{rot:d>0?0:PI,seed});
   return true;
  }
  if(e.type==='arm'){if(e.power&&q<1){quad(K.RING,x,y,BACK,5*(1-.7*q),5*(1-.7*q),own,.35,{seed});quad(K.RING,x,.1,.5,5*q+1,1.1*q+.2,own,q,{seed:2});sparks(x,y,8,q,1.8,own,seed,.8)}return true}
  if(e.type==='super'){
   const go=e.step==='go',z=go?8:6;
   quad(K.RING,x,y,BACK,z*(go?1.2:1.6-q),z*(go?1.2:1.6-q),own,q,{seed});if(q<1)quad(K.STAR,x,y,BACK+.2,z*(1-.5*q),z*(1-.5*q),own,0,{extra:1,alpha:1-q*q,rot:seed});
   if(go){const way=atan2(e.vy,e.vx);if(e.id!==9)quad(K.BURST,x,y,BACK-.3,6.5,6.5,own,.1+.9*q,{seed}); // Venus : son miroir se brise à la place
    sparks(x,y,20,q,5,own,seed,1.7,way+PI);quad(K.RING,x,.1,.5,9*q+1,1.9*q+.2,own,q,{seed:4});T.element(g,e.id===BOSS?m.ball.supA:e.id,T.palOf(e.id===BOSS?m.ball.supA:e.id),x,y,q,1.2,seed,sign(e.vx),'court');
    // Lin : l'onde sort en octogone.
    if(e.id===5&&q<1)poly8(T,K,x,y,1.4+4.5*q,own,q,8)}
   return true;
  }
  if(e.type==='net'){quad(K.RING,x,y,BACK,2,2,DUST,q,{seed});sparks(x,y,5,q,1.2,DUST,seed,.6);return true}
  if(e.type==='point'){splash(g,e,T,K);return true}
  return e.type==='call';
 }
 const sign=v=>Math.sign(v)||1;
 function poly8(T,K,x,y,r,pal,q,n=8,rot=0){for(let i=0;i<n;i++){const c=TAU*(i+.5)/n+rot,l=2*r*sin(PI/n);T.quad(K.SEG,x+cos(c)*r*cos(PI/n),y+sin(c)*r*cos(PI/n),BACK,l*1.06,.2*(1-q)+.03,pal,0,{rot:c+PI/2,extra:2,alpha:1-q*q})}}
 // POINT GAGNÉ. Le sable ou la poussière de brique, des anneaux et des polygones aux couleurs du marqueur, à la mesure du point.
 function splash(g,e,T,K){
  const {quad,sparks,debris}=T,k=[.62,.9,1,1.25,1.5][e.grade||0],a=e.age,q=min(1,a/20),t=a/fxLife,x=e.x,y=max(.3,e.y),p=g.ps[e.by],pal=T.hot(p),sand=g.match.kind==='volley',seed=x*5+7|0,low=y<2.2;
  quad(K.BURST,x,y+.3,BACK-.3,7*k,7*k,pal,.08+.92*q,{seed});quad(K.GLOW,x,y,BACK-.4,13*k,13*k,pal,0,{alpha:(1-t)*.8});
  for(let i=0;i<3;i++){const c=clamp(a/(16+i*7),0,1);quad(K.RING,x,low?.12:y,low?.4:BACK,(7+i*3)*k,(low?1.5+i*.6:7+i*3)*k,i?pal:DUST,c,{seed:seed+i})}
  quad(K.RING,x,y+.3,BACK,8.5*k,8.5*k,pal,min(1,a/26),{seed:seed+5});poly8(T,K,x,y+.3,(1+3.8*q)*k,pal,q,[5,6,8,6,8][e.grade||0],t*.7);
  // Lignes de vitesse vers le haut, polygones qui retombent.
  for(let i=0;i<8+8*k;i++){const c=PI*(low?.08+.84*rnd(i+seed):2*rnd(i+seed)),d=(1.2+4.6*k*(.4+.7*rnd(i+3)))*(1-(1-q)**3);quad(K.STREAK,x+cos(c)*d,y+sin(c)*d,BACK+.1,(1.4+1.6*rnd(i))*k*(1-q*.5),.17,i%3?pal:DUST,q*.5,{rot:c,seed:i,alpha:min(1,(1-q)*4)})
   const s=2.4*t,v=(1.6+2.4*rnd(i+11))*k;quad(K.SHARD,x+cos(c)*v*s,y+.2+sin(c)*v*s*1.5-2.6*s*s,i%2?.7:BACK,(.55+.4*rnd(i))*(1-t),(.3+.2*rnd(i))*(1-t),i%4?pal:DUST,0,{rot:c+a*.12*(i%2?1:-1),seed:i})}
  if(low){debris(x,0,sand?26:9,a,(sand?5:3)*k,seed,sand?.15:.1);for(let d=-1;d<=1;d+=2)for(let i=0;i<(sand?3:2);i++)T.peint('poussiere',x+d*(.6+i*.7+q*1.6)*k,(.7+i*.2)*k,i?BACK:.6,(1.8+q*1.3)*k*d,(1.8+q*1.3)*k,DUST,min(.99,.04+t*.95+i*.04))}
  if(e.aura>=0){T.element(g,e.aura,T.palOf(e.aura),x,y+.4,q,1.9,seed,sign(x),'court');if(e.aura===8&&t<.8)quad(K.HOLE,x,y+.4,BACK,6*(1-t),6*(1-t),8,t,{extra:2.2,seed})}
 }
 // ── EN CONTINU : balle en Super Shot, énergie de l'athlète qui arme, traces au sol.
 function paint(g,T,K){
  const {quad,stone}=T,m=g.match,b=m.ball,t=g.clock,r=sports[m.kind].radius;
  for(const [x,at] of m.marks){const k=(t-at)/110;if(k<1){quad(K.GLOW,x,.06,.3,2.1*r+.7,.34,DUST,0,{extra:2,alpha:.7*(1-k)})}}
  for(const p of g.ps)if(p.armed&&!p.act?.m.save){
   const hand=T.limb(g,p,'main1')||[p.x+p.face*.4,p.y+1.2],pal=T.hot(p),low=p.armed<40&&t%8<4?.5:1;
   quad(K.STAR,hand[0],hand[1],.5,2.3+.3*sin(t*.4),2.3+.3*sin(t*.4),pal,0,{extra:.6,alpha:.85*low,rot:t*.03});
   for(let i=0;i<4;i++){const c=(t*.03+i/4)%1,q=TAU*i/4+t*.05;quad(K.SHARD,p.x+cos(q)*1.5*(1-c),p.y+.2+2*c,i%2?.8:-.8,.32*(1-c),.1,pal,0,{rot:PI/2,seed:i})}
  }
  if(b.aura<0||m.state==='over')return;
  const p=g.ps[b.player]||g.ps[0],held=b.grip>=0,u=held?p.act?.t/p.act?.m.prep||0:1,v=hypot(b.vx,b.vy),way=held?0:atan2(b.vy,b.vx),fast=min(1,v*1.8);
  if(b.aura===BOSS){const A=b.supA,B=b.supB;signature(g,T,K,p,b,held,u,way,fast,b.supT<20?A:B,r);
   // Instable : la balle se dédouble, des éclats se détachent.
   for(let i=0;i<3;i++){const j=floor(t/3)*7+i,s=(rnd(j)-.5)*1.6;quad(K.SEG,b.x+s,b.y+(rnd(j+1)-.5)*1.6,BACK,1.2+rnd(j+2),.16,i%2?T.palOf(A):T.palOf(B),0,{extra:i?2:3})}
   for(let i=0;i<6;i++){const c=(t*.05+rnd(i))%1,q=TAU*rnd(i+4);quad(K.SHARD,b.x+cos(q)*(r+1.4*c),b.y+sin(q)*(r+1.4*c),BACK,.35*(1-c),.2*(1-c),i%2?T.palOf(A):T.palOf(B),0,{rot:q+t*.1,seed:i})}
  }else signature(g,T,K,p,b,held,u,way,fast,b.aura,r);
 }
 function signature(g,T,K,p,b,held,u,way,fast,id,r){
  if(id===9)return venusView.bloom(g,p,b,held,u,way,r);if(id===10)return alessiaView.affresco(g,p,b,held,u,way,r);
  const {quad,stone,arc}=T,t=g.clock,pal=T.palOf(id),x=b.x,y=b.y,bx=cos(way),by=sin(way),R=r+.5;
  // Une traînée de flammes ou d'eau derrière la balle, et un halo derrière elle.
  quad(K.GLOW,x,y,BACK-.2,(5+2*u)*(held?u+.3:1),(5+2*u)*(held?u+.3:1),pal,0,{alpha:.75});
  const tail=(mode,n,w,h,o=0)=>{if(!held)for(let i=1;i<=n;i++)quad(mode,x-bx*i*.62*(.5+fast),y-by*i*.62*(.5+fast)+o*sin(t*.35+i),BACK-.02*i,w*(1-i/(n+2)),h*(1-i/(n+2)),pal,.12*i/n,{rot:mode===K.AURA?way+PI/2:way,seed:i})};
  if(id===0){
   for(let i=0;i<(held?2+3*u:3);i++){const c=TAU*rnd(floor(t/3)*3+i);arc(x+cos(c)*R*.8,y+sin(c)*R*.8,x+cos(c+1.3)*(R+.8*u),y+sin(c+1.3)*(R+.8*u),.09,pal,floor(t/3)+i*5)}
   quad(K.ORB,x,y,BACK,2.5*R*(.6+.4*u),2.5*R*(.6+.4*u),pal,0,{alpha:.45});if(held&&u>.5)quad(K.BOLT,x,y+3,BACK-.1,1.8,6,0,.1,{seed:floor(t/4)});tail(K.BOLT,4,1.3,1.8,.3);
   if(!held)quad(K.STREAK,x-bx*2,y-by*2,BACK,5.4,1.3,0,0,{rot:way});
  }else if(id===1){
   quad(K.SLASH,x,y,BACK,3.4*R*(1.3-.3*u),3.4*R*(1.3-.3*u),1,.2,{rot:-t*.25});quad(K.SLASH,x,y,BACK,2.6*R,2.6*R,1,.25,{rot:-t*.25+PI});
   if(held){quad(K.SPIRAL,p.x,.12,.5,6*u+1,1.5*u+.2,1,0,{seed:1});quad(K.TORNADO,p.x,2,-1,4*u,4.6,1,.15,{seed:2,alpha:.7*u})}
   for(let i=0;i<8;i++){const c=(t*.03+i/8)%1;if(!held)quad(K.ORB,x-bx*c*4,y-by*c*4+.5*sin(c*9+t*.3),BACK,.34*(1-c),.38*(1-c),1)}tail(K.STREAK,3,3.4,1.1,.12);
  }else if(id===2){
   quad(K.SLASH,x,y,BACK,3*R,3*R,2,.15,{rot:t*.55});quad(K.SLASH,x,y,BACK,2.4*R,2.4*R,2,.2,{rot:t*.55+PI});tail(K.SLASH,5,1.9,1.9,.2);
   // Le fantôme : une fausse balle continue tout droit, là où l'œil l'attendait.
   if(!held&&b.supT<46){const k=b.supT/46;for(let i=1;i<=3;i++)quad(K.ORB,x+bx*i*.95*k*1.6,y+by*i*.95*k*1.6,BACK,2*r*(1-i*.16),2*r*(1-i*.16),2,0,{alpha:.42*(1-k)*(1-i*.2)})}
  }else if(id===3){
   for(let i=0;i<7;i++){const c=t*.12+i*TAU/7,d=held?R+1.6*(1-u):R*.92;stone(x+cos(c)*d,y+sin(c)*d,.1+.5*sin(c+i),.2+.1*(i%3),c*2,i)}
   if(held)for(let i=0;i<5;i++)stone(p.x+p.face*(-.35+.1*i),p.y+.6+i*.3,.2-.1*(i%2),.24*u,i+.2,i+1);
   tail(K.AURA,4,1.9,3);if(!held){quad(K.STREAK,x-bx*2.6,y-by*2.6,BACK,7,1.8,3,0,{rot:way});for(let i=0;i<4;i++){const c=(t*.06+i/4)%1;stone(x-bx*4*c,y-by*4*c+.4*sin(i*9),0,.18*(1-c),t*.2+i,i)}}
  }else if(id===4){
   for(let i=0;i<8;i++){const c=t*.16+i*TAU/8,d=held?R+.9*(1-u)+.2:R*.85;quad(K.AURA,x+cos(c)*d,y+sin(c)*d,BACK,.8,1.5,4,0,{rot:c-PI/2,seed:i})}
   if(held)quad(K.RING,p.x,.12,.5,5.5,1.2,4,(t%22)/22,{seed:2});tail(K.AURA,6,1.5,2.3,.35);
  }else if(id===5){
   if(held){poly8(T,K,x,y,R+2.4*(1-u),pal,.15,8,t*.05);quad(K.CIRCLE,p.x,.12,.5,6,1.4,5,0,{extra:u});for(let i=0;i<6;i++){const c=(t*.05+rnd(i))%1,q=TAU*rnd(i+3);quad(K.SHARD,x+cos(q)*3*(1-c),y+sin(q)*3*(1-c),BACK,.4*c,.12,5,0,{rot:q})}}
   else if(b.supT<20){poly8(T,K,x,y,R*(1.5-.4*sin(t*.5)),pal,.1,8,-t*.04);quad(K.CIRCLE,x,y,BACK,3.6*R,3.6*R,5,0,{extra:1})}
   else{quad(K.STREAK,x-bx*3,y-by*3,BACK,8,1.6,5,0,{rot:way});for(let i=1;i<4;i++)quad(K.RING,x-bx*i*1.3,y-by*i*1.3,BACK,1.1,2.4,5,.3+i*.15,{rot:way,seed:i})}
  }else if(id===6){
   const s=held?2+2.6*u:4.6;quad(K.TIGER,x+(held?-p.face*.4:-bx*.7),y-(held?0:by*.7),BACK-.1,(held?p.face<0:bx<0)?s:s,s,6,held?.1:.02,{rot:held?p.face<0?PI:0:way,alpha:held?u:1,seed:2});tail(K.AURA,5,2,3);
   if(held)for(let i=0;i<4;i++)quad(K.AURA,p.x+(i-1.5)*.6,p.y+1.2,-.8,1.3,3*u+.6,6,0,{seed:i,rot:(1.5-i)*.2});
  }else if(id===7){
   if(held){for(let i=0;i<4;i++)quad(K.SLASH,p.x-p.face*(1.2-i*.5),p.y+.6+u*1.4+.2*i,BACK,p.face*3.2*u,3.2*u,7,.2,{rot:.3*p.face,seed:i});quad(K.RING,p.x,.12,.5,6,1.3,7,(t%24)/24,{seed:1})}
   for(let i=0;i<9;i++){const c=(t*.04+rnd(i))%1,q=PI*(.1+.8*rnd(i+5));quad(K.ORB,x-bx*2*c+cos(q)*1.3*c,y-by*2*c+sin(q)*1.4*c-1.6*c*c,BACK,.32*(1-c),.36*(1-c),7)}tail(K.SMOKE,4,1.7,1.4,.2);
  }else if(id===8){
   const s=held?1.4+2.2*u:3.2;quad(K.HOLE,x,y,BACK-.1,s*1.3,s*1.3,8,.05,{extra:2.3,seed:1});
   for(let i=0;i<8;i++){const c=(t*.04+rnd(i))%1,q=TAU*rnd(i+3)+t*.02,d=3*(1-c);quad(K.STREAK,x+cos(q)*d,y+sin(q)*d,BACK,1*c,.12,8,0,{rot:q+PI,seed:i,alpha:c})}
   // Le trou où elle va tomber se creuse au sol : l'adversaire peut le lire.
   if(!held){const k=min(1,b.supT/30);quad(K.CIRCLE,b.supX,.12,.45,3.4*k,.8*k,8,0,{extra:k});quad(K.SPIRAL,b.supX,.1,.4,2.6*k,.6*k,8,.1,{seed:2});if(abs(bx)<.3&&by<0)quad(K.STREAK,x,y+2.6,BACK,6.5,1.3,8,0,{rot:-PI/2})}
  }
 }
 const spectral=(o,k)=>{for(const m of o.root.children){m.material.opacity=k;m.material.transparent=k<1}};
 // Le requin spectral de Mako nage avec la balle ; le même modèle que pendant son ultime, plus petit.
 function shark(g){
  const b=g.match.ball,on=b.aura===7&&b.grip<0||b.aura===BOSS&&b.grip<0&&(b.supT<20?b.supA:b.supB)===7;if(!on)return;
  const o=getShark(b.player),f=sign(b.vx);o.root.visible=true;const way=atan2(b.vy,b.vx);o.set(b.x-cos(way)*.9,b.y-sin(way)*.9,-99,f,.35+.3*sin(g.clock*.35));o.root.scale.multiplyScalar(.46);o.root.position.z=-1;o.root.rotation.z=way-PI/2+.12*sin(g.clock*.3);spectral(o,.62);
 }
 // ── FLÈCHE DE VISÉE. La frappe est jouée d'avance sur une copie du match, avec le stick tenu : ce que montre la flèche est ce qui partira.
 const human=(g,p)=>!(p.i&&(g.mode===1||g.dummy===3))&&!(g.mode===2&&p.i);
 function launch(g,p,stick){
  const s=deepCopy(g),q=s.ps[p.i],b=s.match.ball;q.u=stick;s.rand();
  if(b.grip!==p.i){q.act=null;q.armed=1;b.vx*=1;holdSuper(s,q)}
  const T=q.act.m.prep,[x,y]=gripAt(q,T,T);b.x=x;b.y=clamp(y,.8,s.match.roof-1);launchSuper(s,q);return ballPath(s);
 }
 function guess(g,p){
  const m=g.match,b=m.ball,a=p.act,S=sports[m.kind],serve=m.state==='serve',u=p.u||{x:0,y:0},stick={x:u.x||0,y:u.y||0},s=courtSide(p);
  if(m.wait||g.clock-b.hitAt<5&&b.grip<0||serve&&m.server!==p.i||b.grip>=0&&b.grip!==p.i||p.stun||p.down||p.held)return null;
  if(b.grip===p.i)return {path:launch(g,p,stick),sup:true,k:1};
  if(a&&(!a.m.court||a.m.save||a.sport)||!serve&&b.team===p.i&&m.touches>=S.touches)return null;
  let near=serve?abs(b.x-p.x)<2:false;const k=a?.charging?a.charge/60:0;
  // La fenêtre de renvoi : la balle passera à portée dans les prochains pas.
  const flight=ballPath(g),now=m.n-flight.at;let at=null;
  if(!serve)for(let i=0;i<18;i+=2){const x=flight.pts[2*(now+i)],y=flight.pts[2*(now+i)+1];if(x===undefined)break;if(x*s>.2&&abs(x-p.x)<2&&y-p.y>.3&&y-p.y<3.6){near=true;at=[x,y];break}}
  if(!near)return null;
  if(p.armed)return {path:launch(g,p,stick),sup:true,k:1};
  // Exacte : le coup simulé jusqu'au contact. Sinon, la même frappe à l'endroit où la balle arrive.
  const f=tryShots(g,p,a?{...stick}:{...stick,light:true},[stick],stick)[0];if(f?.pts.length>4)return {path:f,k};
  const c=deepCopy(g),q=c.ps[p.i];q.u=stick;if(at){c.match.ball.x=at[0];c.match.ball.y=at[1]}
  const fwd=stick.x*p.face,key=a?a.key:p.ground?stick.y>.5?'up':stick.y<-.5?'down':fwd>.5?'side':'jab':stick.y>.5?'airU':stick.y<-.5?'airD':fwd>.5?'airF':fwd<-.5?'airB':'air';
  q.act=a?q.act:null;return playBall(c,q,key,{charge:a?.charge||0,quality:.5,limb:.3})&&!c.match.wait?{path:ballPath(c),k}:null;
 }
 const root=new T3.Group();root.name='Visee';world.add(root);
 // Un fuseau à quatre pans, clair dessus, sombre dessous, cerné d'encre ; le corps s'étire, la pointe garde sa taille.
 function spike(rows,shade=[1,.72]){
  const v=[],c=[],P=([x,h,d])=>[[x,h,0],[x,0,d],[x,-h,0]];
  for(let i=0;i<rows.length-1;i++){const A=P(rows[i]),B=P(rows[i+1]);for(const j of [0,1])for(const q of [A[j],B[j],B[j+1],A[j],B[j+1],A[j+1]]){v.push(...q);c.push(shade[j],shade[j],shade[j])}}
  const geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute(v,3));geo.setAttribute('color',new T3.Float32BufferAttribute(c,3));return geo;
 }
 const bodyG=spike([[0,.05,.02],[.12,.1,.08],[1,.17,.12]]),tipG=spike([[-.1,.17,.1],[-.16,.42,.05],[.62,.0,.02]]),bodyI=spike([[-.05,.12,0],[1,.25,0]],[1,1]),tipI=spike([[-.18,.25,0],[-.29,.6,0],[.86,0,0]],[1,1]);
 const arrows=[0,1].map(()=>{
  const o=new T3.Group(),mat=(c,l)=>new T3.MeshBasicMaterial({color:c,vertexColors:true,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,side:T3.DoubleSide}),fill=mat(0xffffff),edge=mat(0x140c1c),add=(geo,m,r)=>{const q=new T3.Mesh(geo,m);q.renderOrder=r;q.frustumCulled=false;o.add(q);return q};
  const A={o,fill,edge,bi:add(bodyI,edge,7),ti:add(tipI,edge,7),b:add(bodyG,fill,8),t:add(tipG,fill,8),a:0,rot:null,len:1,g:null,clock:-9,ghosts:[0,1].map(()=>{const m=mat(0xffffff),q=add(tipG,m,7);q.visible=false;return q})};root.add(o);return A;
 });
 const dots=new T3.InstancedMesh(new T3.OctahedronGeometry(1),new T3.MeshBasicMaterial({transparent:true,opacity:.85,depthWrite:false,toneMapped:false}),72);dots.frustumCulled=false;dots.renderOrder=6;root.add(dots);dots.setColorAt(0,new T3.Color());
 const goal=new T3.Mesh(new T3.RingGeometry(.72,1,4),new T3.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}));goal.rotation.x=-PI/2;goal.renderOrder=6;root.add(goal);
 const M=new T3.Matrix4(),C=new T3.Color(),hue=new T3.Color(),V=new T3.Vector3(),Q=new T3.Quaternion(),Z3=new T3.Vector3();
 let dotted=0;
 const dot=(x,y,s,col)=>{if(dotted<72){dots.setMatrixAt(dotted,M.compose(V.set(x,y,.2),Q,Z3.setScalar(s)));dots.setColorAt(dotted++,C.set(col))}};
 function line(pts,from,to,col,r){for(let i=from,n=0;i<min(to,pts.length/2);i+=4,n++){const k=1-(i-from)/(to-from);dot(pts[2*i],pts[2*i+1],r*(.35+.65*k),col)}}
 function overlay(g){
  const m=g.match,on=m?.camps&&['fight','pause'].includes(screenId)&&intro<=30&&!g.cine;root.visible=!!on;if(!on){for(const A of arrows){A.a=0;A.g=null}return}
  shark(g);dotted=0;goal.visible=false;
  const b=m.ball,r=sports[m.kind].radius,help=cfg.aide,top=sports[m.kind].maxSpeed*sports[m.kind].time*1.25;let aimed=false;
  for(const p of g.ps){
   const A=arrows[p.i];if(!human(g,p)){A.o.visible=false;continue}
   if(g.clock!==A.clock&&(g.clock%3===p.i||!A.g||A.clock>g.clock)){A.clock=g.clock;A.g=screenId==='fight'?guess(g,p):A.g}
   const f=A.g&&A.g.path?.pts.length>4&&!m.wait?A.g:null;A.a=film?0:A.a+((f?1:0)-A.a)*(f?.28:.2);A.o.visible=A.a>.03;if(!A.o.visible){A.rot=null;continue}
   if(f){
    const P=f.path.pts,dx=P[2]-P[0],dy=P[3]-P[1],rot=atan2(dy,dx),v=hypot(dx,dy),len=.75+2.5*clamp(v/top,0,1)*(1+.25*f.k);
    if(A.rot===null)A.rot=rot,A.len=len;A.rot+=atan2(sin(rot-A.rot),cos(rot-A.rot))*.4;A.len+=(len-A.len)*.35;A.k=f.k;A.sup=f.sup;aimed=true;
    // En préparant : quelques points le long de la course, puis toute la course et son arrivée avec l'aide complète.
    const col=colors[p.i],serve=m.state==='serve';
    if(help&&(serve||p.act?.charging||b.grip>=0||help>1))line(P,3,help>1?P.length/2:22,col,.2);
    if(help>1&&f.path.marks.length){goal.visible=true;goal.position.set(f.path.x,.05,0);goal.scale.setScalar(r*1.5);goal.rotation.z=g.clock*.03;goal.material.color.set(col);goal.material.opacity=.8*A.a}
   }
   const beat=.5+.5*sin(g.clock*(A.sup?.45:.16)),pal=vfx.palettes[encre.hot(p.id)];
   hue.set(colors[p.i]);if(A.sup){hue.set(pal[1]).lerp(C.set(pal[2]),beat)}hue.lerp(C.set(0xffffff),.05*beat+.35*(A.k||0)*(A.sup?.3:1));
   A.fill.color.copy(hue);A.fill.opacity=A.a*(.74+.08*beat+.18*(A.k||0));A.edge.opacity=A.a*.62;
   const w=1+.06*beat+.25*(A.k||0),L=A.len;
   A.o.position.set(b.x+cos(A.rot)*(r+.22),b.y+sin(A.rot)*(r+.22),.75);A.o.rotation.z=A.rot;A.o.scale.set(1,w,1);
   for(const q of [A.b,A.bi])q.scale.x=L;for(const q of [A.t,A.ti])q.position.x=L;
   // Super Shot prêt : deux pointes d'énergie courent le long de la flèche.
   A.ghosts.forEach((q,i)=>{const k=((g.clock*.035+i*.5)%1);q.visible=!!A.sup;q.position.x=L*.15+k*(L+.5);q.scale.setScalar(.75+.5*k);q.material.color.set(pal[i?3:2]);q.material.opacity=A.a*.75*(1-k)});
  }
  if(help>1&&!aimed&&m.state==='play'&&!m.wait&&b.grip<0){const f=ballPath(g),n=m.n-f.at;line(f.pts,n+4,f.pts.length/2,b.team<0?paper:colors[b.team],.17)}
  dots.count=dotted;dots.instanceMatrix.needsUpdate=true;if(dots.instanceColor)dots.instanceColor.needsUpdate=true;
 }
 // ── CINÉMATIQUE DE POINT. L'échange est fini : rien de jouable n'est retenu. Ralenti, puis un ou plusieurs cadres, et retour au jeu.
 // slow : pas de présentation au ralenti ; shots : durée de chaque plan, en pas de présentation.
 const plans=[{slow:9,rate:.4},{slow:22,rate:.32},{slow:24,rate:.32},{slow:32,rate:.28},{slow:58,rate:.24}];
 let film=null,turn=0;
 function start(g,e){
  if(!cfg.scene||!g.match?.camps||e.type!=='point')return;
  const q=g.ps[1-e.by],m=g.match,down=q.act?.m.save,smash=['airF','airD','super'].includes(m.key),pool=['sol','defenseur',abs(q.x-e.x)<2?'proche':'sol','balle'];turn++; // défenseur trop loin : l'impact d'abord
  const first=e.why==='out'||e.why==='net'||e.why==='touches'?'balle':down?'rate':e.aura>=0||m.banks>1?turn%2?'plongee':'sol':smash?turn%2?'sol':'defenseur':pool[turn%4];
  const shots=e.grade===4?[[first,56],[down?'proche':'rate',34],['gagnant',999]]:e.grade===3?[[first,52],['gagnant',999]]:e.grade===2?[[first,44],['gagnant',999]]:[[first,999]];
  film={t:0,acc:0,grade:e.grade,by:e.by,x:e.x,y:max(e.y,.4),shots,side:sign(e.x),back:0,g};
 }
 // Vrai si ce pas de jeu est retenu (ralenti).
 function hold(g){
  const f=film;if(!f)return false;if(f.g!==g||!g.match?.wait&&g.winner===-1){film=null;return false}
  f.t++;if(g.match.wait<=walkBack&&!matchWon(g)&&++f.back>20){film=null;return false}
  const P=plans[f.grade];if(cfg.scene<2||f.t>P.slow+14)return false;
  f.acc+=f.t<P.slow?P.rate:P.rate+(1-P.rate)*ease((f.t-P.slow)/14);if(f.acc<1)return true;f.acc-=1;return false;
 }
 function frame(g,name,f){
  const b=g.match.ball,w=g.ps[f.by],q=g.ps[1-f.by],s=f.side,mid=(k,l=1.25)=>[f.x+clamp((q.x-f.x)*k,-3.4,3.4),max(l,(f.y+q.y+1)*.5)],need=max(9.5,abs(q.x-f.x)+4.4);
  return {
   sol:()=>{const [x,y]=mid(.4);return {x,y:y+.9,w:min(15,need*.95),tilt:-.135,yaw:-s*.3,roll:s*.05}},
   balle:()=>({x:b.x*.75+f.x*.25,y:max(1.5,b.y*.6+.8),w:11.5,tilt:.02,yaw:s*.42,roll:-s*.045}),
   proche:()=>({x:q.x+q.face*.5,y:q.y+1.5,w:8.2,tilt:-.07,yaw:-s*.24,roll:s*.035}),
   defenseur:()=>{const [x,y]=mid(.55);return {x,y:y+.7,w:min(14,need),tilt:.06,yaw:s*.62,roll:s*.03}},
   plongee:()=>{const [x,y]=mid(.45);return {x,y:y+.2,w:min(16,need*1.05),tilt:.42,yaw:-s*.22,roll:-s*.05}},
   rate:()=>({x:q.x+q.face*.9,y:max(1.15,q.y+.95),w:7.4,tilt:-.11,yaw:s*.34,roll:-s*.06}),
   gagnant:()=>({x:w.x,y:w.y+2.05,w:8.3-.012*min(90,f.t),tilt:-.09,yaw:(f.by?1:-1)*(.34-.0035*min(120,f.t)),roll:(f.by?-1:1)*.03})}[name]();
 }
 // Cadre du point : mélange du cadre de jeu et du plan en cours.
 function camera(g,x,y,w){
  const f=film;if(!f||screenId==='replay'||f.g!==g)return null;
  const soft=cfg.scene<2,k=min(1,1-2**(-f.t*.75))*(1-ease(f.back/20));let n=0,t=f.t;while(n<f.shots.length-1&&t>f.shots[n][1]){t-=f.shots[n][1];n++}
  const S=frame(g,f.shots[soft?0:n][0],f);
  if(soft)return {x:x+(f.x-x)*.35*k,y:y+(max(2,f.y)-y)*.2*k,w:w*(1-.22*k),yaw:0,roll:0,tilt:0};
  // Changement d'angle : une coupe franche ; dans un plan, l'approche continue.
  const zoom=S.w*(1-.05*min(1,t/60)),still=cfg.shake?1:0;
  return {x:x+(S.x-x)*k,y:y+(S.y-y)*k,w:w+(zoom-w)*k,yaw:S.yaw*k,roll:S.roll*k*still,tilt:S.tilt*k};
 }
 const kick=()=>{const f=film;if(!f||!cfg.flash||cfg.scene<2||f.t>16)return null;const k=(1-f.t/16)*[.3,.6,.7,1,1.2][f.grade];return {chroma:.5*k,wobble:.9*k,glow:.25*k}};
 const lines=()=>film&&cfg.scene>1&&film.grade&&film.t<26?{x:film.x,y:film.y,k:.85*(1-film.t/26),pal:encre.hot(film.g.ps[film.by].id)}:null;
 return {event,paint,overlay,guess,spectral,film:{start,hold,camera,kick,lines,stop(){film=null},get on(){return film}}};
})();
