'use strict';
// ALESSIA, ses effets, d'après le guide de combat : la peinture jade que laisse son pinceau, en bandes claires et foncées.
// Tout se déduit de l'âge du coup, de l'événement ou de la chose posée : pause, ralenti et image par image montrent la même image.
const alessiaView=(()=>{
 const {sin,cos,PI,abs,min,max,floor,hypot,atan2,sqrt}=Math,TAU=PI*2,ID=10,mix=(a,b,k)=>a+(b-a)*k,E=encre,{forme,aiguille,goutte,lueur,ruban,rand,R,S:{LUMIERE,ENCRE,MATIERE}}=E;
 const JADE=10,PLATRE=E.acc(ID),CHAUD=E.hot(ID),CRAIE=E.CRAIE;
 const pas=(t,a,b)=>clamp((t-a)/(b-a),0,1),expo=t=>t>=1?1:1-2**(-9*t),fuseau=q=>sqrt(max(0,1-(2*q-1)**2));
 const pts=new Float32Array(96);
 // Une traînée de peinture. f(q) rend le point, q de la queue (0) à la tête (1).
 function trait(f,e,{nb=20,z=1.2,alpha=1,large=q=>q**.6*sqrt(max(0,1-q**7)),pal=JADE,seed=0}={}){
  for(let i=0;i<nb;i++){const p=f(i/(nb-1));pts[i*2]=p[0];pts[i*2+1]=p[1]}ruban(pts,q=>e*large(q),{nb,pal,style:R.PEINTURE,z,alpha,seed});
 }
 // Portion d'ellipse vue en perspective : ce qui passe derrière elle se dessine derrière.
 function anneau(x,y,rx,ry,de,long,e,{plein}={}){
  const n=max(1,Math.ceil(abs(long)/(PI/4)));for(let i=0;i<n;i++){const l=long/n,a=de+l*i;trait(q=>[x+cos(a+l*q)*rx,y+sin(a+l*q)*ry],e,{nb:6,z:sin(a+l/2)>0?-.5:1.25,large:q=>{const k=(i+q)/n;return plein?1:k**.6*sqrt(max(0,1-k**6))},seed:2})}
 }
 // Des gouttes lâchées d'un point : elles partent vite et retombent.
 function gouttes(x,y,age,fin,{nb=8,v=2.2,a=PI/2,ouv=TAU,s=.34,seed=0,pal=JADE,g=2.2}={}){
  const u=pas(age,0,fin);if(age<0||u>=1)return;nb=Math.round(nb*[.6,.8,1,1.2][retro.S.quality]*(.5+.5*E.force));
  for(let i=0;i<nb;i++){const w=a+(rand(i*7+seed)-.5)*ouv,d=v*(.35+.8*rand(i*3+seed)),X=x+cos(w)*d*expo(u*.7),Y=y+sin(w)*d*expo(u*.7)-g*u*u,q=s*(.5+.8*rand(i+seed+5))*(1-u*.6);goutte(X,Y,q*1.3,q*.7,atan2(sin(w)*(1-u)-2*g*u/v,cos(w)*(1-u*.4)),i%5===4?PLATRE:pal,1,i%3?1.4:-.5)}
 }
 const pointe=(g,p,T)=>T.limb(g,p,'club')||[p.x+p.face*1.2,p.y+1.4];

 // ── Le pinceau en lance : la peinture prolonge la pointe, plus dense au bout.
 function lance(X,Y,d,long,e,use,n){
  const l=long*(1-use*.5),w=e*(1-use);if(l<.1||w<=.01)return;trait(q=>[X-d*.35+d*(l+.35)*q,Y+.02*sin(q*9+n)],w,{nb:10,z:1.22,large:q=>.75*(1-q)**.7+.25*sin(PI*q)});
  if(use<.5)forme('spark',X+d*l*.97,Y,e*5*(1-use*2),e*5*(1-use*2),{pal:CHAUD,z:1.5,rot:n*.12,gain:2});
 }
 // Le pinceau en ruban : depuis la pointe, il se déroule en boucles de plus en plus larges au-dessus d'elle. tete : part déroulée ; fuite : part déjà partie.
 function spirale(X,Y,r,h,tours,tete,F,e,fuite){
  const n=Math.ceil(tours*8);for(let i=0;i<n;i++){const k0=max(fuite,i/n),k1=min(tete,(i+1)/n);if(k1<=k0)continue;
   trait(q=>{const k=mix(k0,k1,q),v=k*tours*TAU,R0=r*(.3+.7*k);return [X-F*R0*sin(v)-F*.35*k*r,Y+h*k+.3*R0*(cos(v)-1)]},e,{nb:6,z:cos((k0+k1)/2*tours*TAU)>0?-.5:1.25,large:q=>{const k=mix(k0,k1,q);return min(1,(tete-k)*7+.05)*min(1,(k-fuite)*9+.12)*(.75+.35*k)},seed:2})}
 }
 // Le pinceau en marteau : l'arc que le bloc vient de décrire, de derrière elle jusqu'au sol.
 const balancier=(x,y,F,r,n,u,use,e)=>trait(q=>{const b=mix(2.35,-.28,mix(.55*u+.45*use,min(1,(n+1)/3),q));return [x+F*(.1+r*cos(b)*.92),y+.95+r*sin(b)]},e*(1-use),{nb:18,z:-.45,large:q=>q**.8});
 function coup(g,p,T){
  const a=p.act;if(!a||p.held||g.match?.camps||!a.m)return;
  const k=a.key,m=a.m,n=a.t-m.prep,fin=m.prep+m.active,use=pas(a.t,fin,fin+10),F=p.face,x=p.x,y=p.y,u=clamp(n/m.active,0,1),C=(a.charge||0)/60,t=g.clock,sol=T.ground(g,x,y)??y;
  if(a.charging||n<0){
   const avant=min(1,a.t/m.prep),C1=a.charging?.35+.65*C:avant*.35;
   if(k==='heavy'){const [X,Y]=pointe(g,p,T);lance(X,Y,F,.3+1.5*C1,.13+.07*C,0,t)}               // la lance s'allonge
   else if(k==='heavyU')anneau(x,sol+.16,.75+.75*C1,.2+.12*C1,t*.13*F,F*TAU*(.35+.6*C1),.13+.07*C); // le ruban s'enroule aux chevilles
   else if(k==='heavyD'&&a.charging){const [X,Y]=pointe(g,p,T);for(let i=0;i<4;i++){const c=(t*.045+i/4)%1;goutte(X+(rand(i+3)-.5)*.7,Y-.2-1.3*c*c,.3*(1-c*.4),.17*(1-c*.5),-PI/2,JADE)}}
   else if(k==='specialD'&&avant>.25){const s=pas(avant,.25,1);trait(q=>{const b=mix(-.5,1.35,q*s);return [x+F*(.35+1.25*cos(b)),y+1.15+1.35*sin(b)]},.3,{z:1.25})}
   return;
  }
  if(use>=1)return;
  const [X,Y]=pointe(g,p,T),portee=m.zone.x+m.zone.w/2;
  if(k==='jab')forme('coup-pinceau',X-F*.35,Y,F*1.6,.5,{pal:JADE,z:1.3,axe:0,tete:.3+u*1.3,t:use,gain:1.2});
  else if(k==='jab2')forme('croissant',x+F*1.05,y+1.35,F*1.5,1.7,{pal:PLATRE,z:1.25,axe:2,tete:.35+u*1.1,t:use,rot:F*.2});
  else if(k==='side'||k==='airF')lance(X,Y,F,max(.3,F*(x+F*portee-X)+.15)*expo(u*2+.2),.17,use,n);
  else if(k==='airB')lance(X,Y,-F,max(.3,-F*(x+F*(m.zone.x-m.zone.w/2)-X)+.15)*expo(u*2+.2),.17,use,n);
  else if(k==='heavy'){
   lance(X,Y,F,max(.5,F*(x+F*portee-X)+.2+.5*C)*expo(u*2.5+.3),.2+.12*C,use,n);
   if(u<1){const s=(1.3+1.3*C)*(1-.5*u);forme('foudre-etoile',x+F*(portee+.1+.4*C),Y,s,s,{pal:CHAUD,z:1.45,rot:n*.3,t:u*.6,gain:1.5})}
  }
  else if(k==='up')spirale(X,Y,1.25,.75,1.75,expo(u*1.2+.15),F,.17,use);
  else if(k==='airU')spirale(X,Y,1.15,.7,1.75,expo(u*1.3+.15),F,.16,use)
  else if(k==='down'){balancier(x,y,F,1.95,n,u,use,.2);if(n<9){gouttes(x+F*1.45,sol+.3,n,16,{nb:7,v:1.7,ouv:2.4,seed:3})}forme('gerbe-eau',x+F*1.45,sol+.55,1.7*F,1.15*expo(u*2),{pal:JADE,z:-.45,t:use})}
  else if(k==='dash'){ // la sous-couche : une large bande posée au sol derrière elle
   trait(q=>[x-F*3.1*(1-q)*min(1,.25+u*1.4)+F*.8*q,sol+.2+.07*sin(q*8+x)],.3*(1-use),{z:-.45,large:q=>q**.4});forme('coup-pinceau',x+F*1.1,sol+.42,F*2.1,.85,{pal:JADE,z:1.2,axe:0,tete:.4+u,t:use});gouttes(x+F*1.4,sol+.35,n%12,12,{nb:4,v:1.2,a:F>0?2.2:.9,ouv:1.2,s:.24,seed:n/12|0});
  }
  else if(k==='air'){ // le tourbillon : un cercle complet de peinture
   const long=F*min(TAU*.97,.6+n*.62),tete=atan2(Y-y-1.2,X-x)+F*.25;trait(q=>{const b=tete-long*(1-q);return [x+1.62*cos(b),y+1.2+1.62*sin(b)]},.23*(1-use),{nb:40,z:1.2,large:q=>min(1,q*2.2)*(q>.97?.6:1)});
  }
  else if(k==='heavyU'){ // la coupole : le ruban se déploie du sol au sol, par-dessus sa tête
   const r=2.05+.45*C,h=3.15+.55*C,o=expo(u*2.2+.12);trait(q=>{const b=PI/2+(q-.5)*PI*o;return [x+r*cos(b),sol+h*sin(b)]},(.3+.12*C)*(1-use),{nb:36,z:1.15,large:q=>.6+.4*abs(2*q-1)});
   const s=(1.5+.8*C)*(1-use);forme('spark',x,sol+h,s,s*1.3,{pal:CHAUD,z:1.45,gain:2});gouttes(x,sol+h,n,24,{nb:8,v:2.2+C,ouv:3.6,seed:5});
  }
  else if(k==='heavyD'){balancier(x,y,F,2.3+.3*C,n,u,use,.26+.1*C);forme('gerbe-eau',x+F*.9,sol+.8,2.4+C,1.9*expo(u*2)+C*.5,{pal:JADE,z:-.45,t:use,gain:1.2})}
  else if(k==='airD'){for(const c of [-.42,0,.42])trait(q=>[x+c+.05*sin(q*6+n),y+3.3-q*2.5+abs(c)*.8],.15*(1-use),{nb:8,z:-.5,large:q=>q**.7})}
  else if(k==='specialU'&&a.pierre){ // le ruban tendu vers la pierre, enroulé autour d'elle
   const [ax,ay]=a.accroche,o=expo(n/5),d=hypot(ax-X,ay-Y);if(use<.4)trait(q=>{const v=q*o,w=.22*sin(v*7+n*.5)*(1-pas(n,0,9))*sin(PI*q);return [mix(X,ax,v)+w,mix(Y,ay,v)+w*.5]},.12,{nb:14,z:1.15,large:q=>.7+.3*q});if(o>.8&&d>.4)anneau(ax,ay,.42,.2,n*.12,TAU*.9,.09,{plein:1});
  }
  else if(k==='specialD')forme('gerbe-eau',x+F*1.2,sol+.5,2.1,1.2,{pal:JADE,z:-.5,t:pas(n,2,16)});
 }

 // ── Ce qui a quitté ses mains. Les volumes sont dans bodies ; ici, la peinture qui les accompagne.
 function chose(g,o){
  const {x,y,age:a}=o,t=g.clock;
  if(o.kind==='bille'){const v=hypot(o.vx,o.vy),nb=8;if(v>.02)trait(q=>{const k=(1-q)*min(a,8);return [x-o.vx*k,y-o.vy*k-.0135*k*k/2]},.24,{nb,z:-.4,large:q=>q**.8});lueur(x,y,1.5,JADE,.35,-.6)}
  else if(o.kind==='fresque'){ // elle coule sur le bord tant que le bras n'est pas sorti ; un coup encaissé l'écaille
   const c=o.choc!==undefined?pas(a-o.choc,0,12):1;if(a<9)forme('vague',x,y+1.3,o.dir*2.3,3.1,{pal:JADE,z:1.25,axe:1,tete:.2+a*.2,t:pas(a,3,9)});if(c<1){forme('fracture',x,y+1.35,1.5,2.1,{pal:PLATRE,z:1.35,t:c,boil:0});eclats(x+o.dir*.3,y+1.4,a-o.choc,14,5,o.dir,3)}
   const b=a-alessia.MUR.bras;if(b>=-2&&b<9){const s=1.7*(1-pas(b,2,9));forme('gerbe-eau',x+o.dir*(.6+.12*b),y+1.3,o.dir*s*1.5,s,{pal:JADE,z:-.45,t:pas(b,2,9)})}
  }else if(o.kind==='eclat')eclats(x,y+1.3,a,o.fin,14,o.dir,9);
 }
 // Le mur s'effrite : plâtre et marbre retombent.
 function eclats(x,y,age,fin,nb,d,seed){
  const u=pas(age,0,fin);if(u>=1)return;for(let i=0;i<nb;i++){const v=TAU*rand(i*3+seed),r=.3+1.5*expo(u*.7)*rand(i+seed+4),s=(.28+.3*rand(i+seed))*(1-u*.7);forme('eclat-roche',x+(rand(i*5+seed)-.5)*.9+cos(v)*r*.7+d*.3*u,y+(rand(i+seed+9)-.5)*2+sin(v)*r*.4+.6*u-3.2*u*u,s,s,{pal:i%3?PLATRE:JADE,style:MATIERE,rot:v+u*6*(i%2?1:-1),z:i%4?1.3:-.4,seed:i,boil:0,halo:0})}
 }
 function paint(g,T){
  for(const p of g.ps)if(p.id===ID&&!p.reborn&&!(g.exit&&g.winner!==p.i)){
   coup(g,p,T);const h=p.hold,q=g.ps[1-p.i];if(!h)continue;
   if(h.key==='specialF'&&h.n>0){const s=expo(h.n/8);forme('gerbe-eau',h.pied??q.x,(h.sol??q.y)+.3,1.5*s,.8*s,{pal:JADE,z:1.25,t:pas(h.n,18,30)});forme('onde-sol',h.pied??q.x,(h.sol??q.y)+.08,2.2*s,.5*s,{pal:JADE,z:.6,t:0})}
   else if(h.jet&&h.d===2)for(let i=0;i<3;i++)anneau(q.x,q.y+.5+.5*i,.62,.16,h.n*.3+i,TAU*.8,.1)
  }
  for(const o of g.things)if(!o.dead&&g.ps[o.i].id===ID)chose(g,o);
 }

 // ── Événements. Vrai quand l'effet est entièrement dessiné ici.
 function event(g,e,T){
  const {x,y,age}=e,k=e.type,p=g.ps[e.i],d=e.dir||p.face,s=(x*7.3+y*3.1)%13+13|0;
  if(k==='bille'){const u=pas(age,0,12);forme('gerbe-eau',x-d*.2,y,d*1.3,.9,{pal:JADE,z:-.45,t:u});return true}
  if(k==='bond'){const u=pas(age,1,14);forme('gerbe-eau',x,y+.32,1.7*expo(age/5),.85,{pal:JADE,z:1.2,t:u});gouttes(x,y+.15,age,18,{nb:6,v:1.3,ouv:2.4,s:.26,seed:s});return true}
  if(k==='tache'){
   // La bille crève : une grande tache étoilée, puis des coulures.
   const z=1+.35*e.power,u=pas(age,4,22),q=expo(age/6)*z;forme('encre-eclat',x,y,3.3*q,3*q,{pal:JADE,style:ENCRE,z:-.6,t:u,seed:s,rot:s});forme('gerbe-eau',x,y,2.7*q,2.3*q,{pal:JADE,z:age<5?1.4:-.5,t:u,rot:s*.7,gain:1.2});forme('gerbe-eau',x,y,2*q,1.9*q,{pal:JADE,z:-.45,t:u,rot:s*.7+PI,gain:1.2});
   if(age<4)forme('etoile-coup',x,y,1.6*z,1.6*z,{pal:CHAUD,z:1.55,gain:1.8});gouttes(x,y,age,26,{nb:12,v:2.5*z,s:.38,seed:s});return true;
  }
  if(k==='vague'){
   // Deux vagues partent en sens opposés.
   const n=e.power,u=pas(age,0,26);if(u>=1)return true;for(const c of [-1,1]){const r=(.8+1.75*expo(u*.8))*(.75+.35*n),h=(1.35+.65*n)*min(1,age/3+.4)*(1-.35*u);forme('vague',x+c*r,y+h*.47,c*h*1.5,h,{pal:JADE,z:c*d>0?1.2:-.5,t:pas(age,8,26),seed:2,gain:1.15});gouttes(x+c*(r+.4),y+h*.75,age,22,{nb:5,v:1.4*n,a:PI/2-c*.6,ouv:1.4,seed:s+c})}
   forme('onde-sol',x,y+.1,4.6*(.4+.6*expo(u))*(.7+.3*n),.7,{pal:JADE,z:.6,t:pas(age,6,22)});return true;
  }
  if(k==='griffes'){forme('griffures',x,y,d*1.9,1.5,{pal:JADE,z:1.4,axe:2,tete:.3+age*.3,t:pas(age,4,13),gain:1.3});return true}
  if(k==='pierre'){forme('etoile-coup',x+d*.3,y,1.5*(1-pas(age,0,8)),1.5*(1-pas(age,0,8)),{pal:CRAIE,z:1.5});return true}
  if(k==='bras'){eclats(x,y,age,18,7,d,s);return true}
  if(k==='ancre'){gouttes(x,y+.1,age,18,{nb:8,v:1.5,ouv:2.6,s:.28,seed:s});return true}
  if(k==='ruban'){gouttes(x,y,age,16,{nb:6,v:1.6,ouv:1.6,s:.26,seed:s});return true}
  return k==='fresque'||k==='coupole'||k==='effrite'; // dessinés par la chose ou par le coup
 }

 // ── Volumes : la bille, le pan de fresque et son bras, la pierre d'accroche. Un de chaque par joueur, gardés d'un duel à l'autre.
 const volumes={},NOMS={bille:'bille',fresque:'fresque',crochet:'volute'};
 function bodies(g){
  for(const m of Object.values(volumes))m.visible=false;
  const v=(nom,i)=>{const m=volumes[nom+i]??=(()=>{const f=alessiaCorps.volume(nom);world.add(f);return f})();m.visible=true;return m};
  for(const o of g.things){
   if(o.dead||g.ps[o.i].id!==ID||!NOMS[o.kind])continue;const m=v(NOMS[o.kind],o.i),a=o.age;
   if(o.kind==='bille'){m.position.set(o.x,o.y,.12);m.scale.setScalar(.36);m.rotation.set(.35,.3,o.r)}
   else if(o.kind==='crochet'){const k=expo(a/5)*(1-pas(a,24,30));m.position.set(o.x,o.y,.02);m.scale.setScalar(1.05*k+.001);m.rotation.set(0,.25,.12*sin(a*.5)*(1-pas(a,4,16)))}
   else{
    const k=expo((a+1)/6),B=alessia.MUR,choc=o.choc!==undefined?max(0,1-(a-o.choc)/9):0;m.position.set(o.x-o.dir*.05*choc,o.y,.05);m.scale.set(1,k,1);m.rotation.set(0,o.dir*.3,.02*sin(a*2.4)*choc);
    const s=expo((a-B.bras+4)/6)*(1-pas(a,B.fin-7,B.fin));if(s>.02){const b=v('pierre-bras',o.i),q=v('pierre-poing',o.i),l=1.45*s;b.position.set(o.x+o.dir*.3,o.y+1.32,.16);q.position.set(o.x+o.dir*(.3+l),o.y+1.32,.16);b.rotation.y=q.rotation.y=o.dir>0?0:PI;b.scale.set(l,1.05,1.05);q.scale.setScalar(1.15*min(1,.3+s))}
   }
  }
 }
 // ── Affresco Volante, au volley et au tennis : le trait que laisse la balle, et la patte du lion qui la relance. Tout reste derrière elle.
 function affresco(g,p,b,held,u,way,r){
  const {x,y}=b,t=g.clock;lueur(x,y,(2+u)*(held?.3+.7*u:1),JADE,.4,-.6);
  if(held){for(const c of [0,PI])trait(q=>{const v=t*.13+c+PI*.85*q,d=(r+.35)+1.8*(1-expo(u*1.6));return [x+cos(v)*d,y+sin(v)*d]},.2*u,{nb:12,z:-.5});return}
  const bx=cos(way),by=sin(way);trait(q=>{const d=3.6*(1-q);return [x-bx*d,y-by*d+.12*sin(q*9+t*.3)*(1-q)]},.42,{nb:12,z:-.5,large:q=>q**.7});gouttes(x-bx*.6,y-by*.6,t%14,14,{nb:5,v:1.4,a:way+PI,ouv:1.4,s:.26,seed:t/14|0});
  const a=b.supT-26;if(a>=0&&a<16){forme('griffures',x-bx*.8,y-by*.8-.4,b.supD*2.6,2.1,{pal:JADE,z:-.45,axe:2,tete:.3+a*.08,t:pas(a,5,16),gain:1.3});forme('gerbe-eau',x-bx,y-by-.3,2.4*expo(a/5),1.7,{pal:JADE,z:-.55,t:pas(a,1,16)})}
 }
 return {paint,event,bodies,affresco,trait,anneau,gouttes,eclats,JADE,PLATRE,CHAUD};
})();
