'use strict';
// VENUS, ses effets. Tout est peint par encre.js, d'après l'âge du coup, de l'événement ou de la chose posée : pause, ralenti et image par image montrent la même image.
// Le pigment choisi teinte ce qui sort de ses mains ; le miroir garde son turquoise et le rouge à lèvres son cramoisi, pour qu'on les reconnaisse toujours.
const venusView=(()=>{
 const {sin,cos,PI,abs,min,max,floor,hypot,atan2,sign}=Math,TAU=PI*2,ID=9,mix=(a,b,k)=>a+(b-a)*k,E=encre,{forme,aiguille,goutte,lueur,ruban,rand,R,S:{LUMIERE,ENCRE,ADD,MATIERE,VERRE}}=E;
 const OR=34,ROUGE=39,VIOLET=40,JAUNE=41,CRISTAL=42,ROSE=43,NOIR=44,CRAIE=35;
 const pas=(t,a,b)=>clamp((t-a)/(b-a),0,1),expo=t=>t>=1?1:1-2**(-9*t),fard=p=>39+(p.pigment||0);
 const eclat=(x,y,s,i,pal=JAUNE,z=1.5)=>forme('scintille',x,y,s,s*1.15,{pal,z,rot:.1*sin(i),seed:i,boil:0,halo:.4,gain:1.7});
 const petale=(x,y,s,b,pal=ROSE,z=1.4,t=0)=>forme('petale',x,y,s*(.4+.6*abs(cos(b))),s,{pal,z,rot:b,t,seed:floor(b)&7,boil:0,halo:.12});
 // Paillettes et pétales lâchés d'un point : ils partent vite, flottent, puis retombent en tournant.
 function pluie(x,y,age,fin,{nb=8,v=2.2,pal=ROSE,seed=0,sorte='petales',ouv=TAU,a=PI/2,s=.34,z=1.4}={}){
  const u=pas(age,0,fin);if(u>=1||age<0)return;nb=Math.round(nb*[.6,.8,1,1.2][retro.S.quality]*(.5+.5*E.force));
  for(let i=0;i<nb;i++){const w=a+(rand(i*7+seed)-.5)*ouv,d=v*expo(u*.8)*(.35+.8*rand(i*3+seed)),b=u*8*(.5+rand(i+seed))+i*2,X=x+cos(w)*d+.25*sin(b*.6)*u,Y=y+sin(w)*d-1.5*u*u,q=s*(.6+.8*rand(i+seed+5))*(1-u*.5);
   if(sorte==='petales')petale(X,Y,q,b,pal,i%3?z:-.5,max(0,u*2.6-1.6));else if((floor(age/2)+i)%5)eclat(X,Y,q,i+seed,i%3?pal:CRAIE,z)}
 }
 const pointe=(x,y,cap,l)=>[x+cos(cap)*l,y+sin(cap)*l];
 const arcs=new Float32Array(28);
 // Portion d'ellipse en ruban : une orbite de pinceau, un galon qui s'enroule.
 function orbite(x,y,rx,ry,de,long,e,pal,style,z,rot=0,alpha=1){
  const c=cos(rot),s=sin(rot);for(let i=0;i<14;i++){const v=de+long*i/13,X=cos(v)*rx,Y=sin(v)*ry;arcs[i*2]=x+X*c-Y*s;arcs[i*2+1]=y+X*s+Y*c}
  ruban(arcs,u=>e*u**.7*Math.sqrt(max(0,1-u**8)),{nb:14,pal,style,z,alpha,seed:3});
 }

 // ── Ses mains. n : pas depuis le contact ; use : usure après la phase active.
 function coup(g,p,T){
  const a=p.act;if(!a||a.charging||p.held||g.match?.camps)return;
  const k=a.key,m=a.m,n=a.t-m.prep,fin=m.prep+m.active,use=pas(a.t,fin,fin+9),F=p.face,x=p.x,y=p.y,P=fard(p),u=clamp(n/m.active,0,1),avant=n<0?a.t/m.prep:1,C=a.charge/60||0;
  const main=i=>T.limb(g,p,i?'main1':'main-1')||[x+F*.9,y+1.4];
  if(k==='special')return prisme(p,a,F,x,y);
  if(k==='specialU')return brume(p,a,n,F);
  if(k==='specialD'&&a.palette&&!a.rendu){
   // Palette ouverte : la couleur visée brille, sans rien écrire à l'écran.
   const [X,Y]=main(0),q=39+a.choix;lueur(X,Y+.1,1.9,q,.55,-.6);for(let i=0;i<4;i++){const v=(g.clock*.028+i/4)%1;eclat(X+.55*sin(i*2.1+g.clock*.05),Y+v*1.1,.26*sin(PI*v),i,q,1.45)}return;
  }
  if(n<0||use>=1){if(n<0&&k==='specialF'&&avant>.3){const [X,Y]=main(0);forme('brume',X,Y,1.3*avant,1.1*avant,{pal:P,z:-.6,t:.3,tour:g.clock*.05,seed:2})}return}
  if(k==='jab'||k==='jab2'){const [X,Y]=main(k==='jab'?0:1);forme('coup-fard',X-F*.45,Y,F*1.7,.62,{pal:k==='jab'?P:ROSE,rot:F*(k==='jab'?.18:-.3),z:1.3,axe:0,tete:.3+u*1.2,t:use,gain:1.2})}
  else if(k==='jab3'){const [X,Y]=main(0),s=1.3+1.1*expo(u);forme('poudre',X+F*.7,Y+.1,F*s*1.25,s,{pal:P,z:1.3,t:-use,seed:n>>2,gain:1.2});forme('fard',X+F*1.1,Y+.05,F*s*1.5,s*1.1,{pal:ROSE,style:MATIERE,z:-.6,t:.15+use*.8,halo:0})}
  else if(k==='side'){
   // Un trait de rouge posé d'un geste : épais au départ, effilé au bout, un reflet brillant dessus.
   forme('coup-fard',x+F*1.25,y+1.42,F*3.5,1.15,{pal:ROUGE,rot:F*.05,z:1.25,axe:0,tete:.25+1.2*expo(u*1.4),t:use,gain:1.35});orbite(x+F*.5,y+1.42,1.7,.62,F>0?2.6:.55,F>0?-3.1:3.1,.13*(1-use),JAUNE,R.TRAIT,1.32);
   if(u>.3&&use<.6)eclat(x+F*2.75,y+1.45,.95*(1-use),2);
  }else if(k==='up'){
   const h=3.3*expo(u*1.5);[[ROSE,-.42],[CRISTAL,.05],[JAUNE,.45]].forEach(([q,d],i)=>forme('colonne',x+F*(.42+d)+.12*sin(n*.7+i*2),y+1.45+h*.5,1.05,h*(1-.1*i),{pal:q,z:i===1?1.2:-.5-i*.1,seed:(n>>1)+i,t:use,gain:1.15}));
   forme('poudre',x+F*.45,y+1.5+h,2.3*u+.5,1.7*u+.4,{pal:P,z:1.25,t:-use,seed:n>>2});pluie(x+F*.45,y+2.2,n,20,{nb:7,v:2.2,ouv:1.1,sorte:'paillettes',pal:JAUNE,s:.3});
  }else if(k==='down'){
   forme('soie',x+F*.9,y+.45,F*(2.6+1.3*expo(u)),1.25,{pal:ROSE,z:1.2,axe:0,tete:.3+1.2*u,t:use,rot:F*.06});orbite(x+F*.5,y+.4,2.1,.4,F>0?PI:0,(F>0?1:-1)*PI*(.2+u),.13*(1-use),JAUNE,R.TRAIT,1.3);
  }else if(k==='dash'){
   for(let i=0;i<4;i++)forme('brume',x-F*(.6+i*.75),y+.55+.1*i,F*(1.7+.2*i),1.15-.12*i,{pal:i%2?ROSE:P,z:i%2?-.6:-.8,t:min(.95,.12+.2*i+use*.6),seed:i+(n>>2),alpha:.9});ruban([x-F*3.4,y+.7,x-F*2.2,y+1.05,x-F,y+.75,x+F*.5,y+.6],q=>.26*q*(1-use),{pal:JAUNE,style:R.VENT,z:-.45});
   for(let i=0;i<4;i++)petale(x-F*(.8+i*.6+.4*u),y+.4+.35*i,.32*(1-use),n*.3+i*2,ROSE,i%2?1.3:-.5);
  }else if(k==='heavyU'){
   // La couronne se dresse au-dessus du poudrier, tourne d'un cristal à l'autre, puis casse.
   const s=(2.5+1.5*C)*(.35+.65*expo(u*2.2)),Y=y+3.05+.42*s;
   forme('colonne',x,y+2.5,1+.5*C,1.9,{pal:CRISTAL,z:-.6,t:use,seed:n>>2});forme('couronne',x,Y,s*1.35,s,{pal:CRISTAL,z:n%6<3?1.25:-.45,t:-use,gain:1.4});forme('couronne',x,Y-.1,s*1.6,s*1.12,{pal:JAUNE,z:-.7,t:-use,gain:1,alpha:.9});
   for(let i=0;i<5;i++){const v=n*.16+i*TAU/5,d=s*.72;forme('cristal',x+cos(v)*d,Y+.32*s*sin(v)*.5,.55,.8,{pal:CRISTAL,style:i%2?VERRE:LUMIERE,z:sin(v)<0?1.4:-.6,rot:-cos(v)*.4,t:use,boil:0})}
   if(n%5<3)eclat(x+s*.5*sin(n*1.7),Y+s*.35,.9,n>>2);
  }else if(k==='heavyD'){const s=(2.4+1.4*C)*expo(u*1.6);forme('poudre',x,y+.75,s*1.5,s,{pal:ROSE,z:-.55,t:-use,seed:2});for(const c of [-1,1])forme('fard',x+c*s*.42,y+.5,c*s*.9,s*.62,{pal:ROSE,style:MATIERE,z:1.2,t:.1+.85*use,halo:0,seed:c+3})}
  else if(k==='air'){
   // Les pinceaux tournent vraiment autour d'elle (venusGestes.tenue) : ici, seulement la couleur qu'ils laissent.
   for(let i=0;i<3;i++){const v=-F*(n*.42+i*TAU/3);orbite(x,y+1.15,1.42,.98-.16*i,v+F*1.5,-F*1.5,.2*(1-use),[P,JAUNE,CRISTAL][i],R.TRAIT,sin(v)>0?-.5:1.25,.25*(i-1))}
   forme('mandala',x,y+1.15,3.1,3.1,{pal:P,style:ADD,z:-.8,tour:n*.05,t:-use,alpha:.7,halo:0});
  }else if(k==='airF')forme('croissant',x+F*.75,y+1.25,F*2.9,3.1,{pal:ROUGE,z:-.45,rot:F*(.95-1.7*u),axe:2,tete:.35+1.1*u,t:use,gain:1.35}),u>.25&&u<.8&&eclat(x+F*(1.4+.5*sin(PI*u)),y+2.1-1.7*u,.85,n>>1);
  else if(k==='airB'){const X=x-F*1.35,s=1.2+1.1*expo(u*1.6);forme('scintille',X,y+1.1,s*1.25,s*1.25,{pal:VIOLET,z:1.3,t:use,rot:.2*F,gain:1.7});forme('poudre',X-F*.35,y+1.1,-F*s*1.5,s,{pal:VIOLET,z:-.5,t:-use,seed:1});pluie(X,y+1.1,n,18,{nb:6,v:1.8,a:F>0?PI:0,ouv:1.4,sorte:'paillettes',pal:JAUNE})}
  else if(k==='airU'){
   const h=3.5*expo(u*2.4),w=(1-use)*(.3+.06*sin(n*1.9)),X=x+F*.12,Y=y+2.45;ruban([X,Y,X,Y+h*.35,X,Y+h*.7,X,Y+h],q=>w*(1-.55*q),{pal:JAUNE,style:R.TRAIT,z:1.2,gain:1.6});ruban([X,Y,X,Y+h*.5,X,Y+h*.94],q=>w*.35,{pal:CRAIE,style:R.TRAIT,z:1.3,gain:1.8});
   forme('scintille',X,Y,1.7*(1-use*.6),1.7*(1-use*.6),{pal:JAUNE,z:1.45,gain:1.9,rot:n*.05});for(let i=0;i<3;i++)forme('cristal',X+(i-1)*.42,Y+h*(.35+.25*i),.3,.55,{pal:CRISTAL,style:VERRE,z:1.35,t:use,boil:0});
  }else if(k==='airD'){for(let i=0;i<3;i++)forme('brume',x+(i-1)*.45,y+1.5+i*.75,1.3-.2*i,1.5,{pal:i%2?P:ROSE,z:-.6,rot:PI/2,t:min(.95,.2+.2*i+use),seed:i+(n>>2)});for(let i=0;i<3;i++)petale(x+(i-1)*.7,y+1+((n*.17+i*.4)%1)*2.4,.34,n*.4+i,ROSE,i%2?1.3:-.5)}
  else if(k==='specialF'&&n<14){const [X,Y]=main(0);forme('brume',X+F*.4,Y,F*1.6,1,{pal:P,z:-.5,t:pas(n,0,14),seed:1})}
 }
 // Prisme Royal : un éventail d'éclats de miroir s'ouvre devant elle ; ils ne brillent que tant qu'ils renvoient.
 function prisme(p,a,F,x,y){
  if(a.m.court)return;const t=a.t,o=venus.ouvert(p),k=expo(t/6),reste=1-pas(t,a.m.prep+a.m.active,a.m.prep+a.m.active+10);if(reste<=0)return;const X=x+F*.95,Y=y+1.4;
  for(let i=0;i<7;i++){const v=(i-3)*.34*k,d=.75+.12*(i%2),q=(.55+.12*(i%3))*reste;forme('cristal',X+F*cos(v)*d*.75,Y+sin(v)*d*1.35,q*.72,q*1.25,{pal:i===3?JAUNE:CRISTAL,style:o?LUMIERE:VERRE,z:i%2?1.3:-.4,rot:v*F-F*PI/2,seed:i,boil:0,gain:o?1.7:.9})}
  if(o){forme('miroirs',X+F*.3,Y,F*2.5,2.8,{pal:CRISTAL,z:-.55,tour:.03*t*F,gain:1.3,t:.12});if(t%4<2)eclat(X+F*.75,Y+.9*sin(t*1.9),.7,t>>2)}
  if(a.tenu||a.eclat){lueur(X,Y,1.6+.3*sin(t*.5),a.eclat?JAUNE:CRISTAL,.6*reste,-.5);if(a.eclat)forme('mandala',X,Y,2.3,2.3,{pal:JAUNE,style:ADD,z:-.6,tour:(a.tenu||0)*.06,t:0,alpha:.8*reste})}
 }
 // Saut de Brume : cercle incliné cerclé d'or, au départ puis à l'arrivée ; deux jets de parfum tant qu'elle monte.
 function portail(x,y,s,cap,t,seed,z=-.7){
  if(s<=.02)return;const r=cap-PI/2;forme('brume',x,y,s*1.15,s*.92,{pal:VIOLET,z,rot:r,tour:t*.05,seed,gain:1.2});forme('tourbillon',x,y,s*.95,s*.62,{pal:ROSE,z:z+.03,rot:r,tour:-t*.09,t:.15,style:ADD});orbite(x,y,s*.56,s*.36,t*.1,TAU*.98,.075*s,JAUNE,R.TRAIT,z+.08,r);
  for(let i=0;i<4;i++){const v=t*.08+i*TAU/4,c=cos(r),q=sin(r),X=cos(v)*s*.6,Y=sin(v)*s*.4;eclat(x+X*c-Y*q,y+X*q+Y*c,.34*s,i,JAUNE,z+.12)}
 }
 function brume(p,a,n,F){
  const x=p.x,y=p.y;
  if(n<0){portail(x,y+1.1,2.7*expo(a.t/a.m.prep),F>0?.9:PI-.9,a.t,1);return}
  const c=a.cap;if(!c)return;const cap=atan2(c[1],c[0]),age=(a.vol||0)+n;
  if(age<16)portail(a.x,a.y+1.1,2.7*(1-pas(age,5,16)),cap,age+9,1);
  if(n<a.m.active&&hypot(p.vx,p.vy)>.03){const v=atan2(p.vy,p.vx)+PI;for(const s of [-1,1]){const [X,Y]=pointe(x+s*.2,y+.95,v,.75);for(let i=0;i<3;i++){const [A,B]=pointe(X,Y,v+s*.12,i*.6);forme('brume',A,B,1.15+.2*i,.8,{pal:i%2?ROSE:fard(p),z:-.55-.05*i,rot:cos(v)<0?v-PI:v,t:min(.95,.15+.25*i),seed:i+(age>>1)})}}
   for(let i=0;i<3;i++){const u=(age*.05+i/3)%1,[X,Y]=pointe(x,y+1,v,.5+u*2.4);petale(X+.4*sin(i*3+age*.2),Y,.32*(1-u),age*.3+i*2,ROSE,i%2?1.2:-.5)}}
 }

 // ── Ce qui a quitté ses mains.
 const traces=new WeakMap();
 function trace(o){let l=traces.get(o);if(!l||l.age>o.age)traces.set(o,l={age:-1,p:[]});if(l.age!==o.age){l.age=o.age;l.p.push(o.x,o.y);if(l.p.length>44)l.p.splice(0,2)}return l.p}
 function chose(g,o){
  const p=g.ps[o.i],P=39+(o.pigment||0),x=o.x,y=o.y,a=o.age,t=g.clock;
  if(o.kind==='rayon'){
   const u=pas(a,o.life,o.life+8),e=.34*o.fort*(1-u),l=x-o.x0;if(abs(l)<.3||e<=0)return;const pts=[0,.12,.3,.55,.8,1].flatMap(k=>[o.x0+l*k,y]);
   ruban(pts,k=>e*1.7*(1-.72*k)*(k<.03?.4:1),{pal:CRISTAL,style:R.VENT,z:.9,gain:1.2,seed:2});ruban(pts,k=>e*(1-.7*k),{pal:o.fort>1.2?JAUNE:CRISTAL,style:R.TRAIT,z:1,gain:1.6});ruban(pts,k=>e*.42*(1-.6*k),{pal:CRAIE,style:R.TRAIT,z:1.1,gain:2});
   forme('scintille',o.x0,y,1.9*o.fort*(1-u),1.9*o.fort*(1-u),{pal:CRISTAL,z:1.4,gain:1.8});if(!u)forme('cristal',x,y,.9*o.fort,.6*o.fort,{pal:CRAIE,z:1.35,rot:PI/2*o.dir,gain:1.8,boil:0});
   const nb=min(9,floor(abs(l)/1.3));for(let i=1;i<=nb;i++){const X=o.x0+o.dir*i*1.3,s=i%2?1:-1;forme('cristal',X,y+s*(.22+.5*pas(a,0,18))*o.fort,.26,.48,{pal:i%3?CRISTAL:JAUNE,style:VERRE,z:s>0?1.2:-.4,rot:s*(.5+a*.09),t:u,boil:0})}
  }else if(o.kind==='toupie'){
   const l=trace(o),z=min(1,a/7),r=t*.22;
   ruban(l,k=>.42*k,{pal:P,style:R.VENT,z:-.5,seed:4});ruban(l,k=>.15*k,{pal:JAUNE,style:R.TRAIT,z:-.42});
   for(let i=4;i<l.length-6;i+=8){const k=i/l.length;petale(l[i]+.3*sin(i+t*.1),l[i+1]+.25*cos(i*2+t*.08),.34*k,t*.12+i,ROSE,i%16?-.4:1.2)}
   // Les anneaux tournent sur deux plans : un derrière la bouteille, un devant.
   orbite(x,y,.95*z,.34*z,r,PI*1.5,.1,JAUNE,R.TRAIT,1.3,.35);orbite(x,y,.88*z,.36*z,-r*1.3,PI*1.3,.09,P,R.TRAIT,-.3,-.45);lueur(x,y,2.4+.3*sin(t*.4),P,.5,-.6);
   if(o.guide)eclat(...pointe(x,y,o.cap,1),.45,t>>3,JAUNE,1.4);
  }else if(o.kind==='poudrier'){
   if(o.etat==='pose')lueur(x,y+.3,1.2,P,.35,-.5);
   else if(o.etat==='arme'){const b=.5+.5*sin(t*.09);lueur(x,y+.55,1.5+.3*b,CRISTAL,.45,-.5);if(t%46<16)eclat(x+.3*sin(t>>4),y+.7+((t%46)/16)*.5,.45*sin(PI*(t%46)/16),t>>5);if(o.vie<90&&t%10<4)forme('petale',x+.5,y+.5,.3,.3,{pal:P,z:1.3,rot:t*.1,boil:0})}
   else if(o.etat==='eclos'){
    const n=o.t,fin=6+4*((o.pigment===4)?5:7),k=expo(n/8),u=pas(n,fin,fin+16),s=(o.rayon?3.5:3)*k;
    forme('lotus',x,y+.5*s,s*1.15,s,{pal:P,z:-.7,t:-u,gain:1.3,seed:1});forme('mandala',x,y+1.1,s*1.05,s*1.05,{pal:JAUNE,style:ADD,z:-.9,tour:n*.045,t:-u,alpha:.85});
    for(let i=0;i<3;i++){const v=n*(o.pigment===4?.42:.32)+i*TAU/3;orbite(x,y+1.05+.18*i,1.35,.42,v-1.7,1.7,.17*(1-u),[P,JAUNE,CRISTAL][i],R.TRAIT,sin(v)>0?-.5:1.25)}
    for(const c of [-1,1])ruban([0,1,2,3,4,5,6].flatMap(i=>[x+c*(.2+.95*sin(i*.75+n*.16)*k),y+.2+i*.42*k]),q=>.11*(1-u)*(.4+q),{pal:c>0?ROSE:JAUNE,style:R.TRAIT,z:c>0?1.15:-.55});
    pluie(x,y+.9,n,40,{nb:9,v:2.2,ouv:2.6,seed:3});if(n<=fin&&n%3<2)forme('cristal',x,y+.75,.6,.95,{pal:CRISTAL,z:1.3,gain:1.8,boil:0});
   }
  }else if(o.kind==='baiser'){
   // L'empreinte de lèvres garde sa forme tout le trajet ; elle grandit avec la charge et s'efface en poudre.
   const s=(1.9+1.1*(o.charge||0)/60)*expo((a+2)/6),u=pas(a,o.life-8,o.life),F=sign(o.vx);
   forme('coup-fard',x-F*1.2,y,F*2.8,s*.7,{pal:ROUGE,z:-.5,t:max(.15,u),axe:0});forme('baiser',x,y,F*s*1.2,s,{pal:ROUGE,z:1.25,rot:F*.12*sin(a*.3),t:u,gain:1.4,boil:.03});
   for(let i=0;i<5;i++){const v=i*TAU/5+a*.12,d=s*.72;if(i%2)forme('cristal',x+cos(v)*d,y+sin(v)*d*.8,.36,.56,{pal:ROUGE,style:VERRE,z:sin(v)>0?1.35:-.4,rot:v,t:u,boil:0});else eclat(x+cos(v)*d,y+sin(v)*d*.8,.5*(1-u),i)}
  }else if(o.kind==='renvoi'){
   const F=sign(o.vx),u=pas(a,o.life-10,o.life),f={onde:'croissant',bulle:'onde-pinceau',ballon:'etoile-coup',baiser:'baiser'}[o.forme]||'etoile-coup',s=max(1.2,(o.w||1)*1.5);
   forme(f,x,y,F*s,s,{pal:o.forme==='baiser'?ROUGE:o.pal,z:1.2,t:u,tour:o.forme==='bulle'?t*.1:0,gain:1.4});orbite(x,y,s*.62,s*.62,t*.2,PI*1.4,.07,CRISTAL,R.TRAIT,1.3,0,1-u);for(let i=0;i<3;i++)forme('cristal',x-F*(.6+i*.5),y+.35*sin(i*2+t*.3),.3,.5,{pal:CRISTAL,style:VERRE,z:-.4,rot:F*1.4+i,t:max(u,i*.25),boil:0});
  }else if(o.kind==='souffle'){
   const u=pas(a,o.life-4,o.life+6),s=(1.25+.8*(o.charge||0)/60)*(.5+.5*expo(a/6)),d=o.dir;
   forme('fard',x,y+.5*s,d*s*1.7,s*1.25,{pal:ROSE,style:MATIERE,z:1.15,t:max(.05,u),seed:3+d,halo:0});forme('poudre',x+d*.35,y+.55*s,d*s*1.1,s,{pal:P,z:-.5,t:-u,seed:a>>2,gain:1.2});forme('poussiere-sol',x-d*.8,y+.3,d*s*1.6,s*.7,{pal:ROSE,style:MATIERE,z:-.6,t:max(.2,u),halo:0});if(a%3<2)eclat(x+d*.4,y+s*.9,.5,a);
  }
 }
 // Ses provocations, à l'arrêt : des paillettes quittent sa paume, ou la poudre quitte la brosse.
 function souffle(p){
  const q=window.venusGestes.pauses[p.i];if(p.anim!=='idle'||!q||q.nom!=='baiser'&&q.nom!=='brosse')return;
  const u=(q.k-.42)/.5;if(u<=0||u>=1)return;const F=p.face,x=p.x+F*.75,y=p.y+1.72,n=u*60;
  if(q.nom==='baiser')for(let i=0;i<12;i++){const v=max(0,min(1,u*1.5-rand(i)*.5)),d=2.6*expo(v)*(.4+.6*rand(i+4));if(v>0&&v<1)forme(i%4?'scintille':'petale',x+F*d,y+(rand(i+8)-.4)*d*.55-.35*v*v,.34*sin(PI*v),.34*sin(PI*v),{pal:i%3?JAUNE:ROSE,z:1.3,rot:n*.1+i,t:v,gain:1.4})}
  else{forme('poudre',x+F*(.1+1.7*expo(u)),y+.22+.12*u,F*(.6+2.1*expo(u)),.5+.9*u,{pal:ROSE,z:1.2,t:.15+.85*u,seed:3});pluie(x+F*.6,y,n,50,{nb:8,v:1.7,a:F>0?0:PI,ouv:.8,sorte:'paillettes',pal:JAUNE,s:.2})}
 }
 function paint(g,T){
  for(const p of g.ps)if(p.id===ID&&!p.reborn&&!(g.exit&&g.winner!==p.i)){
   coup(g,p,T);souffle(p);
   const h=p.hold;if(h&&h.n>2){
    // L'étoffe enroule la cible : trois tours de soie rose bordée d'or, resserrés à chaque pas.
    const q=g.ps[1-p.i],s=min(1,h.n/8);for(let i=0;i<3;i++){const y=q.y+.75+.36*i,v=h.n*.22+i*2;for(const d of [0,PI])orbite(q.x,y,.72,.15,d,PI*s,.13,ROSE,R.TRAIT,d?1.25:-.45,.12*sin(v));orbite(q.x,y+.12,.74,.15,PI,PI*s,.035,JAUNE,R.TRAIT,1.3,.12*sin(v))}
    ruban([p.x+p.face*.45,p.y+1.45,(p.x+q.x)/2,p.y+1.2+.15*sin(h.n*.4),q.x-p.face*.55,q.y+1.2],k=>.15,{pal:ROSE,style:R.TRAIT,z:.9});
    if(h.jet&&h.d===2)forme('colonne',q.x,q.y+.4*(h.k||0),1.3,1.9*(h.k||0)+.3,{pal:JAUNE,z:-.5,seed:h.n>>2});
   }
  }
  for(const o of g.things)if(!o.dead&&g.ps[o.i].id===ID)chose(g,o);
 }

 // ── Événements. Vrai quand l'effet est entièrement dessiné ici.
 function event(g,e,T){
  const {x,y,age}=e,k=e.type,p=g.ps[e.i],P=39+(e.pigment??p.pigment??0),d=e.dir||p.face,s=(x*7.3+y*3.1)%13+13|0;
  if(k==='jump'){if(T.ground(g,x,y-1)!==null)return false;pluie(x,y-.6,age,22,{nb:9,v:1.5,a:-PI/2,ouv:3.4,seed:s});forme('brume',x,y-.75,1.9,.9,{pal:ROSE,z:-.5,t:pas(age,2,16),seed:s});return true}
  if(k==='reflect'){
   const u=pas(age,2,17);forme('scintille',x,y,3.4*(1-.4*u),3.4*(1-.4*u),{pal:CRISTAL,z:1.55,t:u,gain:2.1});forme('miroirs',x,y,2.2+2.4*expo(age/10),2.2+2.4*expo(age/10),{pal:CRISTAL,style:LUMIERE,z:-.45,t:-u,gain:1.5});
   for(let i=0;i<9;i++){const v=TAU*i/9+s,q=.5+2.6*expo(u)*(.5+.6*rand(i+s));forme('cristal',x+cos(v)*q,y+sin(v)*q-u*u,.45*(1-u*.6),.75*(1-u*.6),{pal:i%3?CRISTAL:JAUNE,style:i%2?VERRE:LUMIERE,z:1.45,rot:v+u*4,boil:0,t:max(0,u*2-1)})}return true;
  }
  if(k==='prisme'){const u=pas(age,0,10);if(u<1)eclat(x,y,1.7*(1-u),s,CRISTAL);return true}
  if(k==='rayon'){const u=pas(age,0,14);if(u<1){forme('mandala',x,y,1.4+2.2*expo(u),1.9+2.6*expo(u),{pal:e.power>1?JAUNE:CRISTAL,style:ADD,z:1.2,t:-u,tour:age*.05});for(const c of [-1,1])aiguille(x,y+c*.9*u,1.4*(1-u),.12,c*(PI/2),CRISTAL,1,1.4,1.5)}return true}
  if(k==='toupie'||k==='poudrier'){const u=pas(age,0,16);forme('brume',x,y,1+1.3*u,.9+u,{pal:P,z:-.5,t:u,seed:s});return true}
  if(k==='parfum'){
   // Explosion de brume colorée au cœur doré, pétales et bris de flacon.
   const z=e.power>1?1.35:1,u=pas(age,6,27),q=expo(age/9)*z;if(age<5)forme('scintille',x,y,3.2*z,3.2*z,{pal:JAUNE,z:1.6,gain:2.2,rot:s});
   forme('fard',x,y+.1,3.7*q,3.1*q,{pal:P,style:MATIERE,z:-.6,t:u,seed:s,halo:.2});forme('poudre',x,y,3*q,3*q,{pal:P,z:age<5?1.4:-.5,t:-pas(age,3,18),gain:1.35,seed:s});forme('poudre',x,y,1.5*q,1.5*q,{pal:JAUNE,z:-.45,t:-pas(age,4,15),gain:1.6,rot:1});
   pluie(x,y,age,26,{nb:11,v:3*z,seed:s});if(e.key==='specialF')for(let i=0;i<6;i++){const v=TAU*rand(i+s),w=.4+2.5*expo(age/20)*rand(i+3),c=pas(age,8,22);forme('cristal',x+cos(v)*w,y+sin(v)*w-c*c,.34,.52,{pal:P,style:VERRE,z:1.4,rot:v+age*.2,t:c,boil:0})}return true;
  }
  if(k==='bris'){const u=pas(age,0,20);forme('fracture',x,y,1.7,1.7,{pal:CRISTAL,style:VERRE,z:1.3,t:-u});for(let i=0;i<8;i++){const v=TAU*rand(i+s),w=.3+1.9*expo(u)*rand(i+3);forme('cristal',x+cos(v)*w,y+sin(v)*w-1.6*u*u,.34,.5,{pal:i%2?P:CRISTAL,style:VERRE,z:1.4,rot:v+u*5,t:max(0,u*2-1),boil:0})}return true}
  if(k==='brume'){const u=pas(age,0,18);forme('brume',x,y-.6,2.6*(.5+u*.5),1.3,{pal:VIOLET,z:.8,t:u,seed:s});return true}
  if(k==='warp'){
   const cap=atan2(y-e.fromY,x-e.fromX),u=pas(age,0,18);if(age<14)portail(x,y+1.1,2.5*(1-pas(age,4,14)),cap,age,2,-.75);
   ruban([0,1,2,3,4,5,6].flatMap(i=>{const q=i/6,b=.35*sin(PI*q*2+1);return [e.fromX+(x-e.fromX)*q-sin(cap)*b,e.fromY+1.1+(y-e.fromY)*q+cos(cap)*b]}),q=>.5*(1-u)*sin(PI*clamp(q*.9+.08,0,1)),{pal:P,style:R.VENT,z:-.5});pluie((x+e.fromX)/2,(y+e.fromY)/2+1.1,age,22,{nb:8,v:1.7,seed:s});return true;
  }
  if(k==='palette')return true;
  if(k==='touche'||k==='pigment'){
   // Le pigment choisi : une seule touche de couleur, posée puis envolée.
   const n=k==='pigment'?1:.5,u=pas(age,0,18);forme('coup-fard',x+d*.2,y+.15,d*2.1*n,.85*n,{pal:P,z:1.35,axe:0,tete:.3+age*.25,t:u,rot:.5*d});if(n===1){forme('poudre',x,y,1.2+1.8*expo(u),1.2+1.6*expo(u),{pal:P,z:-.5,t:-u,gain:1.3});pluie(x,y,age,20,{nb:6,v:1.5,sorte:'paillettes',pal:P,seed:s})}return true;
  }
  if(k==='lotus'){const u=pas(age,0,20);forme('lotus',x,y+.2,1.1+.7*u,1+.6*u,{pal:P,z:-.5,t:-u});eclat(x,y+.4,.9*(1-u),s,CRISTAL);return true}
  if(k==='eclos'){const u=pas(age,2,16);forme('scintille',x,y,2.8*(1-u*.4),2.8*(1-u*.4),{pal:e.power>1?CRISTAL:JAUNE,z:1.5,t:u,gain:2});if(e.power>1)forme('miroirs',x,y,2+2*expo(u),2+2*expo(u),{pal:CRISTAL,style:VERRE,z:-.4,t:-u});return true}
  if(k==='fane'){pluie(x,y,age,24,{nb:7,v:.9,seed:s,pal:P});return true}
  if(k==='couronne'){const u=pas(age,0,16);forme('scintille',x,y,2.4*e.power*(1-u*.5),2.4*e.power*(1-u*.5),{pal:JAUNE,z:1.4,t:u,gain:1.8});if(age>14)pluie(x,y+1.2,age-14,16,{nb:9,v:2.4,sorte:'paillettes',pal:CRISTAL,seed:s});return true}
  if(k==='houppe'){
   const n=e.power,z=1.2+.9*n,u=pas(age,5,26),q=expo(age/8)*z,bas=e.key!=='ult';
   if(age<4)forme('scintille',x,y+.4,z*1.7,z*1.7,{pal:CRAIE,z:1.6,gain:2.2});forme('poudre',x,y+(bas?.45*q:.1),2.5*q,(bas?1.5:2.3)*q,{pal:ROSE,z:age<4?1.4:-.55,t:-pas(age,3,17),gain:1.35,seed:s});
   for(const c of [-1,1])forme('fard',x+c*(.5+.9*expo(age/14))*z,y+.42*z,c*1.7*q,1.25*q,{pal:ROSE,style:MATIERE,z:c*d>0?1.1:-.6,t:u,halo:0,seed:s+c});pluie(x,y+.4,age,26,{nb:8+4*n,v:1.6+.9*n,ouv:bas?2.7:TAU,sorte:'paillettes',pal:JAUNE,seed:s});return true;
  }
  if(k==='retouche'){const u=pas(age,0,15);forme('coup-fard',x,y,1.3*(e.i?-1:1),.6,{pal:[ROSE,ROUGE,JAUNE][s%3],z:1.4,axe:0,tete:.3+age*.3,t:u,rot:(s%5-2)*.3});pluie(x,y,age,16,{nb:4,v:1,sorte:'paillettes',pal:JAUNE,seed:s});return true}
  return false;
 }

 // ── Volumes : la bouteille de cristal en vol, le poudrier posé. Deux de chaque au plus, un par joueur, gardés d'un duel à l'autre.
 const volumes={};
 function bodies(g,t){
  for(const o of g.things){
   if(o.dead||g.ps[o.i].id!==ID||o.kind!=='toupie'&&o.kind!=='poudrier')continue;
   const m=volumes[o.kind+o.i]??=(()=>{const v=venusCorps.objet(o.kind==='toupie'?'flacon':'sentinelle');v.traverse(c=>{if(c.isMesh)c.castShadow=true});world.add(v);return v})();m.visible=true;
   if(o.kind==='toupie'){m.position.set(o.x,o.y-.05,.3);m.scale.setScalar(2.1*min(1,.35+o.age/8));m.rotation.set(.35*sin(o.age*.11),o.age*.42,-.5*clamp(o.vx*5,-1,1)+.12*sin(o.age*.3))}
   else{const eclos=o.etat==='eclos',k=eclos?min(1,o.t/9):o.etat==='arme'?.32+.04*sin(g.clock*.09):o.etat==='pose'?.32*(1-o.arme/28):0,fin=6+4*(o.pigment===4?5:7);
    m.position.set(o.x,o.y+.02,.25);m.scale.setScalar(1.5*(eclos?1-pas(o.t,fin,fin+16):1)+.001);m.rotation.set(0,.4,o.etat==='chute'?o.age*.2:0);m.ouvre(k,o.age*.02+(eclos?o.t*(o.pigment===4?.42:.32):0),eclos?k:0)}
  }
 }
 // ── Crystal Bloom, au volley et au tennis. Le miroir s'ouvre derrière la balle, puis elle le traverse ; tout reste derrière elle, qui garde ses couleurs.
 function bloom(g,p,b,held,u,way,r){
  const P=fard(p),t=g.clock,x=b.x,y=b.y,bx=cos(way),by=sin(way),miroir=(X,Y,s,use,gain=1)=>{
   // La glace, son cadre d'or, deux reflets en biais, et une corolle rose autour.
   const e=s*(1-use*.4),d=e*.5,L=[];for(let i=0;i<12;i++)L.push(X-d+2*d*i/11,Y);ruban(L,q=>d*Math.sqrt(max(0,1-(2*q-1)**2)),{pal:CRISTAL,style:R.TRAIT,z:-.94,alpha:.5*gain});
   for(let i=0;i<10;i++){const c=TAU*i/10+t*.006;forme('petale',X+cos(c)*d*1.24,Y+sin(c)*d*1.24,d*.42,d*.78,{pal:i%2?ROSE:JAUNE,style:MATIERE,z:-.97,rot:c-PI/2,t:use,seed:i,boil:0,halo:0})}
   for(const c of [0,PI])orbite(X,Y,d,d,c,PI*1.04,.24*gain,JAUNE,R.TRAIT,-.9);
   for(const c of [-.3,.12])ruban([X+(c-.3)*d,Y-.62*d,X+(c+.3)*d,Y+.62*d],q=>d*(c<0?.13:.05)*sin(PI*q)**.4,{pal:CRAIE,style:R.TRAIT,z:-.92,alpha:.75*gain})};
  const k=expo(u*1.6);lueur(x,y,(2+u)*(held?.3+.7*u:1),CRISTAL,.4,-.6);
  if(held){
   miroir(x+p.face*.1,y,4.6*k+.01,0);orbite(x,y,r+.55,r*.55+.25,t*.16,PI*1.5,.08,JAUNE,R.TRAIT,-.4,.35);
   for(let i=0;i<7;i++){const c=t*.07+i*TAU/7,d=(r+.35)+2.2*(1-k);petale(x+cos(c)*d,y+sin(c)*d*.9,.36*k,t*.09+i,i%3?ROSE:JAUNE,-.45)}return;
  }
  // Le miroir reste où elle est partie, se brise et s'éteint.
  const m=bloom.depart[p.i]??={};if(b.supT<2||m.seq!==g.match.seq){m.seq=g.match.seq;m.x=x-bx*b.supT*.2;m.y=y-by*b.supT*.2}
  const w=pas(b.supT,0,34);if(w<1){miroir(m.x,m.y,4.6*(1+.25*expo(w)),w,1-w);for(let i=0;i<9;i++){const c=TAU*i/9,d=1.4+3.2*expo(w*.7);forme('cristal',m.x+cos(c)*d,m.y+sin(c)*d-1.6*w*w,.5*(1-w),.85*(1-w),{pal:i%3?CRISTAL:JAUNE,style:VERRE,z:-.6,rot:c+w*3,seed:i,boil:0})}}
  // Deux reflets de lumière la suivent sans jamais la dépasser, dans une traînée de poudre et de pétales.
  for(let i=1;i<=2;i++)forme('scintille',x-bx*i*1.15,y-by*i*1.15,(r*2.4)*(1-.25*i),(r*2.4)*(1-.25*i),{pal:i>1?ROSE:CRISTAL,z:-.5,rot:t*.06*i,seed:i,gain:1.2,boil:0});
  for(let i=1;i<5;i++)forme('brume',x-bx*(i*.85+.3),y-by*(i*.85+.3)+.12*sin(t*.3+i),1.5-.18*i,.95-.13*i,{pal:i%2?P:ROSE,z:-.6-.02*i,rot:way,t:min(.95,.18*i),seed:i+(t>>2),alpha:.85});
  for(let i=0;i<8;i++){const c=(t*.028+i/8)%1;petale(x-bx*(.6+4.6*c)+by*.5*sin(c*7+i),y-by*(.6+4.6*c)-bx*.5*sin(c*7+i)-.9*c*c,.36*(1-c*.7),t*.16+i*2,i%4?ROSE:JAUNE,-.42,max(0,c*2-1))}
 }
 bloom.depart=[];
 // ── Ce que CHIMÈRE-09 fait de son art : miroirs brisés, cristaux fêlés, pigments qui ne tiennent pas en place, poudre noire piquée de fuchsia. Tout reste derrière elle.
 function corrompu(x,y,k,t){
  const Y=y+1.9*k;for(let i=0;i<3;i++)forme('poudre',x+(i-1)*1.1*k+.2*sin(t*.03+i),Y-.5*k+.35*i,2.4*k,2.1*k,{pal:NOIR,style:MATIERE,z:-1.2-.02*i,t:.35+.25*sin(t*.021+i*2),seed:i+(t>>4)});
  for(let i=0;i<6;i++){const v=i*TAU/6+t*.011,r=(1.9+.25*sin(t*.05+i*3))*k,saute=(t+i*17)%53<4?.25:0;forme(i%2?'miroirs':'cristal',x+cos(v)*r+saute,Y+sin(v)*r*.95,(i%2?.95:.6)*k,(i%2?1.05:1.15)*k,{pal:i%2?CRISTAL:NOIR,style:VERRE,z:-.95,rot:v*2+saute*3,t:.22+.12*(i%3),seed:i,boil:0,gain:1.3})}
  for(let i=0;i<7;i++){const u=(t*.012+rand(i))%1,s=39+((i+(t>>3))%5);forme('petale',x+(rand(i+3)-.5)*4.2*k,y+3.6*k*(1-u),.34,.5,{pal:NOIR,style:MATIERE,z:-.85,rot:t*.05+i,t:u*.6,seed:i,boil:0});goutte(x+(rand(i+9)-.5)*3.6*k,y+.4+3.2*k*u,.2*(1-u)+.03,.16*(1-u)+.03,PI/2,s,1,-.8);eclat(x+(rand(i+5)-.5)*3.8*k,y+.5+3*k*((u*1.7+.3)%1),.3*sin(PI*u),i,ROSE,-.8)}
 }
 // Un lotus noir : il pousse sous les pieds touchés, s'ouvre, puis éclate en éclats fuchsia.
 function lotusNoir(x,y,k,t){
  if(k<1){const o=expo(k*1.4);for(let i=0;i<7;i++){const v=PI*(.08+.84*i/6),q=(.6+.75*o)*(i%2?.86:1);forme('petale',x+cos(v)*q*.55*o,y+.12+sin(v)*q*.5,q*.5,q*1.1,{pal:NOIR,style:MATIERE,z:i%2?1.15:.7,rot:mix(PI/2,v,o)-PI/2,seed:i,boil:0,t:.05,halo:.1})}
   eclat(x,y+.45,.5+.9*k*k*(t%6<3?1:.6),t>>2,ROSE,1.3);if(k>.6)orbite(x,y+.08,1.5*(1.7-k),.32*(1.7-k),0,TAU*.98,.05,ROSE,R.TRAIT,1);return}
  const u=min(1,(k-1)*3);for(let i=0;i<10;i++){const v=TAU*i/10,d=2.2*expo(u);forme(i%2?'petale':'cristal',x+cos(v)*d,y+.7+sin(v)*d-u*u,.5*(1-u),.9*(1-u),{pal:NOIR,style:i%2?MATIERE:VERRE,z:1.2,rot:v-PI/2+u*3,seed:i,boil:0})}
 }
 return {paint,event,bodies,bloom,corrompu,lotusNoir,pluie,portail,orbite,eclat,petale};
})();
