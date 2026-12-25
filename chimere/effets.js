'use strict';
// CHIMÈRE-09, ses effets. vfx.js prête ses outils (T) et ses formes (M) ; tout se déduit de l'horloge du duel et de l'âge des choses,
// donc pause, ralenti et image par image montrent la même image. Chaque élément garde la palette de l'athlète dont il vient :
// le joueur reconnaît la foudre de Naël, l'eau d'Aya, les sceaux de Lin. La palette BOSS (rouge du noyau) est la sienne.
const chimeraView=(()=>{
 const {sin,cos,PI,abs,min,max,floor,hypot,atan2}=Math,TAU=PI*2,BLUE=24,CYAN=17,{DUST}=encre,OWN=BOSS;
 const rand=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)},echoes=new Map(),strides=[0,0];
 // Couleur du moment : celle de l'athlète assimilé, sinon la sienne ; en surcharge, une des neuf, qui change lentement.
 const palOf=(g,p,i=0)=>chimera.lead(p)??(p.chimera?.phase>1?(floor(g.clock/7)+i*4)%9:OWN);
 // Impact : la rafale des neuf change de couleur à chaque coup.
 const hue=(g,e)=>{const p=g.ps.find(p=>p.id===BOSS);if(e.key==='nine'||e.key==='ult'&&e.type==='combo')return ((e.impact||0)+(e.seed||0)+floor(g.clock/5))%9;return p?chimera.lead(p)??OWN:OWN};
 function fighter(g,p,T,M){
  const {quad,stone,arc,gather,fist,limb}=T,a=p.act,h=p.hold,key=h?.key||a?.key||'',k=modOf(p,'size'),f=p.face,t=g.clock,b=g.boss,x=p.x,y=p.y,q=g.ps[1-p.i];
  const on=a&&!a.charging&&a.t>=a.m.prep&&a.t<a.m.prep+a.m.active,u=on?(a.t-a.m.prep)/a.m.active:0,prep=a&&!a.charging&&a.t<a.m.prep?a.t/a.m.prep:0,n=on?a.t-a.m.prep:-1;
  const lead=chimera.lead(p),pal=palOf(g,p),f0=T.ground(g,x,y)??y,c=chimera.chest(p),hand=limb(g,p,'main1')||[x+f*1.6*k,y+1.4*k],palm=limb(g,p,'main-1')||[x+f*1.2*k,y+2*k];
  if(b?.fallen)return;
  // Assimilation et surcharge : une aura derrière lui, jamais devant.
  if(lead===9)venusView.corrompu(x,y,k,t);else if(lead!=null)quad(M.AURA,x-p.vx*2,y+1.9*k,-1.1,3.8*k,5*k,lead,0,{seed:3,alpha:.42+.1*sin(t*.09)});
  if(b?.phase>1){
   for(let i=0;i<5;i++)quad(M.AURA,x+(i-2)*.62*k,y+(1.2+.5*rand(i))*k,-1.15,1.5*k,(2.6+1.4*rand(i+4)+.3*sin(t*.13+i*2))*k,lead??(i*2+floor(t/11))%9,0,{seed:i+6,alpha:.5});
   if(t%26<9){const s=floor(t/26),v=TAU*rand(s),r=1.3*k;arc(c.x+cos(v)*.4,c.y+sin(v)*.4,c.x+cos(v)*r,c.y+sin(v)*r,.05,s%9,s*5)}
  }else if(t%74<7&&!p.stun){const s=floor(t/74),v=TAU*rand(s+3);arc(c.x,c.y,c.x+cos(v)*.8*k,c.y+sin(v)*.9*k,.04,OWN,s*7)}
  // Abîmé, il fuit : quelques étincelles, de plus en plus.
  if(b&&b.hp<b.max*.75)for(let i=0,m=1+5*(1-b.hp/b.max);i<m;i++){const v=(t*.021+rand(i))%1;quad(M.SHARD,c.x+(rand(i+5)-.5)*1.6*k,c.y-.4+v*2.4,i%2?1.2:-.8,.3*(1-v),.1*(1-v),b.phase>1?i%9:OWN,0,{rot:PI/2,seed:i})}
  // NOYAU OUVERT : lumière blanche, arcs. En rupture, il fume et crache.
  if(b&&(b.core>0||b.rupture>0)){
   const beat=.5+.5*sin(t*.42),late=b.core<24&&!b.rupture?b.core/24:1,z=(2.6+.6*beat)*late+(b.flash?1.6:0);
   quad(M.GLOW,c.x,c.y,1.3,z*1.5,z*1.5,OWN,0,{alpha:.75*late,extra:2});quad(M.STAR,c.x,c.y,1.7,z*1.35,z*1.35,OWN,0,{rot:t*.025,extra:.7+.3*beat,alpha:late});
   for(let i=0,s=floor(t/5)*7,m=b.rupture?5:3;i<m;i++){const v=TAU*rand(s+i*5),r=(.9+1.1*rand(s+i))*k;arc(c.x+cos(v)*.25,c.y+sin(v)*.25,c.x+cos(v)*r,c.y+sin(v)*r,.07,i%2?BLUE:OWN,s+i*11)}
   if(b.rupture>0)for(let i=0;i<4;i++){const v=(t*.017+i/4)%1;quad(M.SMOKE,c.x+(rand(i)-.5)*1.4,c.y+.4+v*2.6,-.9,.8+1.4*v,.8+1.2*v,OWN,.15+.8*v,{seed:i+floor(t*.017+i/4)*4,alpha:.7})}
  }
  if(p.held||a&&g.match?.camps)return; // au volley et au tennis, les effets appartiennent au ballon (terrain-vue.js)
  // Smash : les fragments de roche viennent se ranger autour du poing, dès la préparation.
  if(/^heavy/.test(key)&&(prep||a.charging)){
   const w=a.charging?.7+a.charge/200:prep,[X,Y]=key==='heavyU'?[x,y+3.7*k]:hand;
   for(let i=0;i<9;i++){const v=i*TAU/9+t*.07,r=(2.6*(1-w)+.75)*k;stone(X+cos(v)*r,Y+sin(v)*r*.8,.8*sin(v+t*.05),(.12+.13*rand(i))*(.4+w)*k,t*.05+i,i)}
   if(key==='heavyU')for(let i=0;i<4;i++)quad(M.AURA,X+(i-1.5)*.7*k,Y-.5*k,-.7,1.1*w*k,1.9*w*k,6,0,{seed:i});
   gather(X,Y,8,2.3*k,pal,t,.03,.5*k,17);
  }
  if(key==='jab2'&&on)for(const s of [-1,1])fist(x-f*.6*k,y+2.4*k+s*.5,x+f*2.6*k,y+1.85*k+s*.35,(n%6)/6,1.05*k,t>>2,lead??5);
  if((key==='jab3'||key==='side'||key==='heavy')&&on)quad(M.SLASH,x+f*1.1*k,y+1.6*k,1.2,f*(key==='heavy'?5.4:4.4)*k,(key==='side'?2.6:3.6)*k,OWN,.12+.4*u,{seed:t>>3,rot:(key==='side'?-.25:.2)*f});
  if(key==='heavy'&&on){quad(M.STREAK,x+f*.6*k,y+1.55*k,.9,5.2*k,1.9*k,OWN,u*.4,{rot:f>0?0:PI,seed:2});for(let i=0;i<7;i++)stone(hand[0]-f*(.3+u*2.2*rand(i)),hand[1]+(rand(i+3)-.5)*1.7*k,.5-rand(i+6),.16*k*(1-u*.6),t*.2+i,i)}
  if((key==='up'||key==='airU')&&on)for(let i=0;i<3;i++)fist(x+(i-1)*.8*k,y+2.4*k,x+f*.5*k+(i-1)*.55*k,y+4.4*k,((n+i*3)%9)/9,1.05*k,i+(t>>3),lead??5);
  if(key==='heavyU'&&on)for(let i=0;i<3;i++){const v=((n+i*5)%15)/15;fist(x+(i-1)*1.1*k,y+2.2*k,x+f*.2*k+(i-1)*.5*k,y+(4.6+.3*i)*k,v,(1.6+.5*u)*k,i+(t>>3),lead??5)}
  // Balayage : une traînée de flammes cyan au ras du sol, et les doigts qui raclent.
  if((key==='down'||key==='airB')&&(on||prep>.7)){const Y=key==='down'?f0+.35:y+1.8*k,s=key==='down'?f:-f;for(let i=0;i<5;i++)quad(M.AURA,x+s*(.6+i*.62)*k,Y+.1,i%2?1.2:-.6,.8*k,(1.1+.35*sin(t*.5+i))*k,BLUE,0,{rot:s*.9,seed:i+(t>>2),alpha:on?1-u*.5:.5});if(on)quad(M.SLASH,x+s*.9*k,Y+.2,1.2,s*4.4*k,1.7*k,BLUE,.14+.4*u,{seed:2});if(key==='down'&&on)for(let i=0;i<4;i++)stone(x+f*(1+i*.6)*k,f0+.15+.5*sin(PI*u)*rand(i+2),.7,.1*k,t*.3+i,i)}
  if((key==='dash'||key==='specialF')&&(on||prep>.45)&&!h){
   const w=on?1:prep;quad(M.STREAK,x-f*2.2*k,y+1.5*k,.7,5.6*k*w,2.9*k*w,3,0,{rot:f>0?0:PI,seed:2});
   for(let i=0;i<8;i++){const v=(t*.06+rand(i))%1;stone(x-f*(.6+v*3.6)*k*w,f0+.1+sin(v*PI)*(.4+rand(i+3)*1.4),rand(i+5)*1.4-.7,.24*(1-v)*k,t*.2+i,i)}
   for(let i=0;i<3;i++){const v=(t*.05+i/3)%1;quad(M.SMOKE,x-f*(1.2+v*2.8)*k,f0+.4+v*.6,.9,1.6+v*1.8,1.3+v,DUST,v*.8,{seed:i+floor(t*.05+i/3)*3})}
   if(key==='specialF')quad(M.CIRCLE,x+f*1.8*k,y+1.6*k,1.1,2.4*k*w,2.4*k*w,5,0,{rot:t*.08,extra:w,alpha:.8});
  }
  if(key==='airF'&&on)quad(M.SLASH,x+f*1.1*k,y+2*k,1.2,f*4.6*k,4.6*k,0,.12+.4*u,{seed:2,rot:-1.1*f*u-.3*f});
  if(key==='air'&&on)for(const s of [1,-1])quad(M.SLASH,x,y+1.8*k,s>0?1.2:-.8,s*f*5.2*k,3.6*k,s>0?lead??5:BLUE,.2+.12*sin(t*.4),{rot:-TAU*n/14*f,seed:s+2});
  if(key==='airD'&&(on||a?.fly)){quad(M.STREAK,x,y+3.1*k,.8,6.4*k,2.6*k,OWN,0,{rot:-PI/2,seed:1});quad(M.BURST,x,y+.5*k,.9,2.8*k,2.8*k,3,.08+.04*(t%3),{seed:t>>1})}
  // Ascension : eau et flammes bleues enroulées dans la même vrille.
  if(key==='specialU'&&(on||prep>.4)){const z=on?1:prep;quad(M.TORNADO,x,y+1.5*k,-.9,3.4*k*z,5.2*k*z,7,.08+.2*u,{seed:2});quad(M.BEAM,x,y-.6*k,-.7,2*k*z,4.6*k*z,7,u*.7,{seed:1});for(let i=0;i<4;i++){const v=t*.3+i*PI/2;quad(M.AURA,x+cos(v)*1.5*k*z,y+1.4*k,sin(v)>0?1.2:-.8,.9*k,2*k,BLUE,0,{rot:cos(v)*-.6,seed:i})}if(on)quad(M.SLASH,x,y+1.7*k,1.2,f*5*k,3.4*k,BLUE,.2+.2*u,{rot:-TAU*2*u*f,seed:3})}
  // Contre : deux courants qui tournent autour des mains, un sceau devant lui. Rien d'autre ne lui ressemble.
  if(key==='specialD'&&!h&&(on||prep)){const z=on?1:prep;quad(M.SPIRAL,x+f*1.1*k,y+1.9*k,1.1,3.8*k*z,3.8*k*z,1,on?u*.25:.35,{seed:2});quad(M.CIRCLE,x+f*1.2*k,y+1.9*k,1,2.6*k*z,2.6*k*z,5,0,{rot:-t*.05,extra:z});quad(M.RING,x+f*1.1*k,y+1.9*k,1.2,4.4*k,4.4*k,1,(t%22)/22)}
  if(h&&(h.key==='specialF'&&h.n>=9&&h.n<36||h.key==='specialD'&&h.n>=24||h.key==='grab'&&h.n%9<7))for(let i=0;i<3;i++){const v=((h.n+i*3)%9)/9;fist(x+f*.2*k,y+(1.4+.8*i)*k,q.x,q.y+.7+.45*i,v,.85*k,i+(h.n>>2),lead??5)}
  if(h?.key==='specialD')quad(M.SLASH,x,y+1.8*k,1.2,(f>0?1:-1)*5*k,5*k,1,.12+.5*min(1,h.n/24),{rot:-PI*min(1,h.n/22)*1.3*f,seed:4});
  // Ballon en main ou sur le point de partir : chaque tir a son propre signe.
  if(key==='special'&&prep){quad(M.GLOW,palm[0],palm[1]+.5,1,2.6*prep,2.6*prep,OWN,0);gather(palm[0],palm[1]+.5,10,1.9,OWN,t,.035,.45,7);for(let i=0,s=(t/5|0)*3;i<2;i++){const v=TAU*rand(s+i);arc(palm[0]+cos(v)*.25,palm[1]+.5+sin(v)*.25,palm[0]+cos(v)*1.1,palm[1]+.5+sin(v)*1.1,.05,CYAN,s+i)}}
  if(key.startsWith('ball')&&prep){
   const X=palm[0],Y=palm[1]+.4,z=prep;
   if(key==='ballD')quad(M.STREAK,X+f*2.2*z,Y,.8,4.4*z,.35,OWN,.2,{rot:f>0?0:PI,seed:1});
   if(key==='ballK'){quad(M.SLASH,x+f*.6*k,y+.9*k,1.1,f*3.4*z*k,2.6*z*k,2,.25,{rot:-.9*f*(1-z),seed:1});for(const n of ['pied1','pied-1']){const o=limb(g,p,n);if(o)quad(M.AURA,o[0],o[1]+.3,1,.9*z,1.4*z,2,0,{seed:3})}}
   if(key==='ballC')for(let i=0;i<5;i++){const v=i/5;quad(M.ORB,X+f*(v*3.2)*z,Y+(1.6*sin(PI*(v*.8+.1)))*z,1,.22,.22,2,0,{alpha:.9*z})}
   if(key==='ballO')for(const s of [0,1])quad(M.RING,x,y+1.7*k,s?1:-.8,5.4*z,1.6*z,CYAN,.3,{seed:s});
   if(key==='ballI'){quad(M.HOLE,X,Y,1.3,2.2*z,2.2*z,8,0,{extra:2.6});quad(M.RING,X,Y,1.3,4.2*(1-z)+1,4.2*(1-z)+1,8,.4)}
  }
  // Attaques de surcharge : une couleur annonce la discipline qui sort de lui.
  if(key==='nine'){for(let i=0;i<8;i++){const v=((t*.11+i/8)%1);if(on)fist(x+f*.2*k,y+(.9+rand(i)*2.1)*k,x+f*(2.4+.7*rand(i+4))*k,y+(.8+rand(i+7)*1.9)*k,v,(.95+.3*u)*k,i+(t>>2),i);else if(prep)quad(M.ORB,x-f*(.9+.5*cos(i))*k,y+(1.2+i*.32)*k,-.7,.5*prep*k,.5*prep*k,i)}}
  if(key==='collapse'&&(prep||on)){const z=prep||1-u;quad(M.HOLE,palm[0],palm[1]+.7,1.3,2.8*z,2.8*z,8,0,{extra:3});for(let i=0;i<3;i++)quad(M.RING,palm[0],palm[1]+.7,1.2,(4+i)*z,(4+i)*z,8,((t+i*9)%27)/27)}
  if(key==='extinct'&&prep)for(const [i,s] of [3,1,BLUE].entries())quad(i?M.AURA:M.GLOW,hand[0]+(i-1)*.7,hand[1]+.3,1-i*.6,1.6*prep*k,2.6*prep*k,s,0,{seed:i});
  if(key==='replica'&&(prep||on)){const z=prep||1;for(let i=0;i<9;i++){const v=i*TAU/9+t*.06;quad(M.ORB,x+cos(v)*2.3*z*k,y+1.9*k+sin(v)*.9*z*k,sin(v)>0?1.2:-1,.42,.42,i)}}
  if(key==='ult'&&!h&&(prep||on)){for(let i=0;i<9;i++){const v=i*TAU/9+t*.05,r=(3.2*(1-prep)+1.5)*k;quad(M.STAR,x+cos(v)*r,y+1.9*k+sin(v)*r*.8,-.9,1.5*k,1.5*k,i,0,{rot:t*.03,extra:.7});if(on)fist(x,y+2*k,x+f*2.6*k,y+(.7+i*.27)*k,(u+i*.1)%1,.8*k,i,i)}quad(M.RING,x+f*1.7*k,y+1.5*k,1.1,(6*(1-prep)+2)*k,(6*(1-prep)+2)*k,OWN,.4)}
 }
 // ── Ce qui a quitté son corps.
 function things(g,T,M){
  const {quad,stone,arc}=T,t=g.clock;
  for(const o of g.things){
   if(g.ps[o.i].id!==BOSS)continue;
   const p=g.ps[o.i],a=o.age,{x,y}=o,pal=palOf(g,p);
   if(o.kind==='orb'){
    if(o.state==='hand')continue;
    const v=hypot(o.vx||0,o.vy||0),r=atan2(o.vy||0,o.vx||0);
    quad(M.GLOW,x,y,.6,3,3,OWN);quad(M.RING,x,y,.95,1.7,1.7,CYAN,(t%16)/16,{seed:1});
    if(o.state==='ballI'){const z=1+2.6*min(1,a/60),W=a>18?6.8:0;quad(M.HOLE,x,y,1.2,z,z,8,0,{extra:2.6});if(W)for(let i=0;i<10;i++){const c=1-(t*.028+rand(i))%1,q=i*2.4,d=c*W/2;quad(M.STREAK,x+cos(q)*d,y+sin(q)*d,.9,.4+c,.12,8,0,{rot:q+PI,seed:i,alpha:min(1,c*3)})}if(W)quad(M.RING,x,y,.5,W,W,8,.42,{alpha:.55})}
    else if(v>.05||o.state==='ballO'){const l=o.state==='ballK'?4.6:2.8,w=o.state==='ballO'?o.turn+PI/2:r;quad(M.STREAK,x-cos(w)*l*.42,y-sin(w)*l*.42,.5,l,.9,OWN,0,{rot:w,seed:2});if(o.state==='ballK')quad(M.TORNADO,x-cos(w)*1.6,y-sin(w)*1.6,.3,1.7,3.6,2,0,{rot:w+PI/2})}
    for(let i=0,s=(t/4|0)*3;i<2;i++){const q=TAU*rand(s+i);arc(x+cos(q)*.35,y+sin(q)*.35,x+cos(q+.9)*.85,y+sin(q+.9)*.85,.05,CYAN,s+i*7)}
   }else if(o.dir){
    if(a<0){ // l'onde à venir couve sous le sol : son élément se lit avant qu'elle parte
     if(a>-26)quad(M.GLOW,x,y+.15,.8,2.2,1,{rock:3,water:1,fire:BLUE}[o.kind]??3,0,{alpha:(26+a)/30});continue}
    const d=o.dir,end=clamp((o.life-a)/6,0,1)*min(1,a/4);
    if(o.kind==='water'){for(let i=0;i<3;i++)quad(M.SLASH,x-d*i*.6,y+.95-i*.14,1.1-i*.5,d*(2.5-i*.4)*end,(2.7-i*.5)*end,1,.18+.06*i,{rot:.5*d,seed:i});quad(M.STREAK,x-d*1.6,y+.3,.9,4*end,.8,1,0,{rot:d>0?0:PI,seed:3});quad(M.SPIRAL,x,y+.08,.6,2.6,.6,1)}
    else if(o.kind==='fire'){for(let i=0;i<4;i++)quad(M.AURA,x-d*i*.45,y+.62-i*.05,1.2-i*.4,1.1*end,(1.9-.25*i+.25*sin(t*.4+i))*end,BLUE,0,{rot:-d*.28,seed:i+(t>>2),alpha:o.soft?.6:1});quad(M.GLOW,x,y+.4,.5,2.4,1.6,BLUE,0,{alpha:.6*end})}
    else{ // roche : le sol se soulève sous l'onde, éclats devant, poussière derrière
     const big=o.kind==='rock'?1.25:o.kind==='shock'?.75:.85;for(let i=0;i<7;i++){const c=((t*.09+rand(i))%1);stone(x-d*(c*1.5-.3),y+(.15+.85*sin(PI*min(1,c*1.4))*(.5+.6*rand(i+2)))*big*end,.7-1.3*rand(i+8),(.24+.2*rand(i+1))*big*(1-c*.7)*end,t*.12+i,i)}
     quad(M.CRACK,x-d*.9,y+.06,.62,2.9,.4,o.kind==='shock'?OWN:3,.1,{seed:d+2});quad(M.SMOKE,x-d*1.1,y+.45,.9,1.5,1.1,DUST,.35,{seed:t>>3,alpha:.7*end});
     if(o.kind==='shock')quad(M.SLASH,x,y+.85,1.1,d*2.4*end,2.4*end,OWN,.2+.5*a/o.life,{seed:2})}
   }else if(o.kind==='seal'){
    const k=a/o.boom;if(o.noir)venusView.lotusNoir(x,y,k,t);else if(a<o.boom){const Y=y+(o.air?1:.75),z=1.9*min(1,a/9);quad(M.CIRCLE,x,Y,1.1,z,z,5,0,{rot:t*(.03+.1*k),extra:k});quad(M.RING,x,Y,1.15,z*(2.4-1.5*k),z*(2.4-1.5*k),5,.4);if(!o.air)quad(M.RING,x,y+.07,.7,2.6,.6,5,(t%20)/20)}
   }else if(o.kind==='geyser'){
    if(a<o.boom){const k=max(0,a/o.boom);quad(M.SPIRAL,x,y+.08,.7,2.8*k+.6,.75*k+.1,7,.05,{seed:1});for(let i=0;i<6;i++){const c=(t*.05+rand(i))%1;quad(M.BUBBLE,x+(rand(i+4)-.5)*1.7,y+.1+c*1.6*k,1,.28*(1-c),.28*(1-c),7)}}
    else{const k=(a-o.boom)/20;quad(M.BEAM,x,y+2.5,-.6,2.6,6,7,k,{seed:1});quad(M.TORNADO,x,y+2.3,.8,2.2,5,7,.1+.8*k,{seed:3})}
   }else if(o.kind==='well'){
    if(a<o.boom){const k=min(1,a/30),W=o.r*2.1*k,late=a/o.boom,z=.8+1.7*late;quad(M.HOLE,x,y,1.1,z*k*1.5,z*k*1.5,8,0,{extra:2.4+late});for(const s of [0,1])quad(M.RING,x,y,.5,W*(1-.12*s),W*(1-.12*s),s?17:8,.4+.05*sin(t*.2+s),{seed:s,alpha:.65});
     for(let i=0;i<12;i++){const c=1-(t*(.02+.02*late)+rand(i))%1,q=i*2.4+t*.012,d=c*W/2;quad(M.STREAK,x+cos(q)*d,y+sin(q)*d,.9,(.35+c)*k,.12,8,0,{rot:q+PI*.8,seed:i,alpha:min(1,c*3)})}
     if(a>o.boom-16)quad(M.RING,x,y,1.3,W*(o.boom-a)/16,W*(o.boom-a)/16,8,.5)}
   }else if(o.kind==='bolt'){if(a<0){quad(M.RING,x,y+.08,.8,2.4,.6,0,.35+.3*((a+60)%12)/12);quad(M.BEAM,x,y+5,-.8,.5,10,0,.6,{alpha:.5})}
   }else if(o.kind==='column'){const k=a/24;quad(M.BEAM,x,y+6.2,-.6,4.4,13,OWN,k,{seed:2});quad(M.BURST,x,y+4.2,1.2,6.5,6.5,OWN,k,{seed:3});quad(M.RING,x,y+.1,.7,8*k+2,1.8*k+.4,OWN,k)}
   else if(o.kind==='echo'&&a>-14){const z=min(1,(a+14)/14)*clamp((80-a)/14,0,1);quad(M.AURA,x,y+1.3,-.8,2.4*z,3.7*z,o.id,0,{seed:o.id,alpha:.75});quad(M.CIRCLE,x,y+.06,.6,2.6*z,.65*z,o.id,0,{rot:0,extra:1});if(a>20&&a<44)quad(M.STAR,x+o.face*.5,y+1.4,1.4,1.7*(a-20)/24,1.7*(a-20)/24,o.id,0,{rot:t*.05,extra:.7})
    if(a>=44&&a<58){const m=books[o.id][o.key],Z=m.zone,k=(a-44)/14;quad(M.SLASH,x+o.face*Z.x*.5,y+Z.y,1.3,o.face*(1.7+Z.w),1.7+Z.h,o.id,.12+.6*k,{seed:2})}}
  }
 }
 const paint=(g,T,M)=>{for(const p of g.ps)if(p.id===BOSS&&!p.reborn&&!(g.exit&&g.winner!==p.i))fighter(g,p,T,M);if(g.things.length)things(g,T,M)};
 // Événements à lui. Vrai quand il s'en est chargé.
 function event(g,e,T,M){
  const {quad,sparks,debris}=T,{x,y}=e,q=min(1,e.age/17),u=min(1,e.age/28),s=(x*7.3+y*3.1)%13+13|0,k=e.type;
  if(k==='conjure'){quad(M.RING,x,y,1.4,3.6,3.6,CYAN,q,{seed:s});quad(M.STAR,x,y,1.6,3.4*(1-q),3.4*(1-q),OWN,0,{extra:.8});sparks(x,y,8,q,1.8,OWN,s,.8)}
  else if(k==='coreopen'){quad(M.BURST,x,y,1.3,4.2,4.2,OWN,q,{seed:s});quad(M.RING,x,y,1.4,6,6,OWN,q);quad(M.GLOW,x,y,1.2,7,7,OWN,0,{alpha:1-q,extra:2});for(let i=0;i<4;i++)quad(M.SMOKE,x+(i-1.5)*.7*(1+u),y+.3*i,1,1.2+u,1+u,DUST,u,{seed:i})}
  else if(k==='corehit'){quad(M.STAR,x,y,1.9,5.5*(1-q*.7),5.5*(1-q*.7),OWN,0,{rot:.4+q,extra:1,alpha:1-q*q});quad(M.RING,x,y,1.7,4.6,4.6,BLUE,q);sparks(x,y,14,q,3.4,OWN,s,1.3)}
  else if(k==='rupture'){quad(M.BURST,x,y,1.5,9,9,OWN,q,{seed:s});quad(M.STAR,x,y,1.9,9*(1-q*.5),9*(1-q*.5),OWN,0,{extra:1,alpha:1-q*q});for(let i=0;i<3;i++)quad(M.RING,x,y,1.4-i,6+4*i,(6+4*i)*(i===1?.3:1),i?BLUE:OWN,min(1,e.age/(16+7*i)));sparks(x,y,22,q,6,OWN,s,1.9);debris(x,max(0,y-1.4),14,e.age,4.4,s,.2)}
  else if(k==='breach'||k==='overload'){for(let i=0;i<9;i++)quad(M.RING,x,y+1.6,1.4-i*.2,(3+i*1.5),(3+i*1.5),i,min(1,e.age/(12+3*i)),{seed:i});quad(M.BURST,x,y+1.6,1.3,10,10,OWN,q,{seed:s});sparks(x,y+1.6,24,q,7,OWN,s,2);debris(x,y,20,e.age,5.6,s,.24);quad(M.RING,x,y+.1,.7,15,3,DUST,u)}
  else if(k==='assimilate'){const c=chimera.lead(g.ps[e.i])??OWN;for(let i=0;i<3;i++)quad(M.RING,x,y,1.3,7*(1-u)+1.2+i*.8,7*(1-u)+1.2+i*.8,c,.35+.2*u,{seed:i,alpha:1-u*.5});for(let i=0;i<14;i++){const v=i*2.4,d=4.4*(1-u)*(.6+.5*rand(i));quad(M.STREAK,x+cos(v)*d,y+sin(v)*d,1.4,1.3*(1-u*.6),.18,c,u*.5,{rot:v+PI,seed:i})}quad(M.GLOW,x,y,1.1,5*u,5*u,c,0,{alpha:1-u})}
  else return k==='fall';
  // Il est lourd : la poussière et les cailloux viennent en plus de l'effet commun (vfx.js).
  return true;
 }
 // ── Volumes : le ballon en vol, les silhouettes des neuf. Appelé par fightScene, après les corps.
 const balls=[];
 function bodies(g,t){
  for(const o of g.things){
   if(o.kind==='orb'&&o.state!=='hand'){
    const m=balls[o.i]||(balls[o.i]=(()=>{const b=makeChimeraBall();world.add(b);return b})());m.visible=true;m.position.set(o.x,o.y,.4+(o.z||0));m.scale.setScalar(1.35+(o.state==='ballI'?.5*sin(min(1,o.age/84)*PI):0));m.rotation.set(t*3,t*2,-(o.vx||0)*o.age*2.2-(o.turn||0)*2);
   }else if(o.kind==='echo'&&o.age>-14){
    let r=echoes.get(o.id);if(!r){r=makeAthlete(o.id);r.flat=new THREE.MeshBasicMaterial({color:vfx.palettes[o.id][2],transparent:true,toneMapped:false});r.root.traverse(m=>{if(m.isMesh){m.material=r.flat;m.castShadow=m.receiveShadow=false}});echoes.set(o.id,r);world.add(r.root)}
    const m=books[o.id][o.key],at=o.age-44+m.prep,p={...player(o.id,0),face:o.face,x:o.x,y:o.y};if(at>0&&at<m.prep+m.active+m.recovery)p.act={key:o.key,m,t:at,charge:0};
    Duel.prototype.pose.call({clock:g.clock,shown:a=>a.t,gesture:Duel.prototype.gesture},p);r.root.visible=true;r.root.position.set(o.x,o.y,-.1);r.pose(p,t);r.flat.opacity=.62*min(1,(o.age+14)/14)*clamp((80-o.age)/14,0,1)}
  }
  for(const p of g.ps)if(p.id===BOSS&&screenId==='fight'&&p.anim==='run'&&p.ground&&!p.stun){
   // Chaque appui fait trembler le sol : deux par foulée (gestes.js).
   const n=floor((p.travelled||0)/(1.55+.6*clamp((Math.abs(p.vx||0)-.085)/.07,0,1)));if(n!==strides[p.i]){strides[p.i]=n;trauma=max(trauma,.055*modOf(p,'size'));addEffect({type:'tread',i:p.i,id:BOSS,power:0,x:p.x+p.face*.6,y:p.y,seed:n,dir:p.face});sound('tread',9)}
  }
 }
 return {paint,event,hue,bodies,palOf,BLUE};
})();
