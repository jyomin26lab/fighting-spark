'use strict';
// HISTOIRE, LES MAISONS DE HIKARI. Quatre manières de bâtir, d'après l'âge du quartier : l'ancienne (pans de bois, grand toit gris, terrasse de bois), le cottage
// (bardage peint, pignon sur rue, véranda), la villa (enduit, avant-corps, balcon, cheminée de brique) et la moderne (deux volumes décalés, béton et lames de bois).
// Une maison = une façon de bâtir + les gens qui y vivent. Le jardin, le mur et la clôture disent qui ils sont ; rien n'est posé au hasard.
(()=>{
 const {C,M}=mobilier,{shade,noise,mix}=monde,{sin,cos,PI,max,min,abs,round,floor}=Math,TAU=PI*2;
 const PAP=0xfffaf0,VERRE=0x6fb0cc,ENCRE=0x2a2e3a,ARD=[0x5a6684,0x4c5876,0x667294];
 // ── Menuiseries. Le vitrage est en creux, le rideau derrière, le cadre et l'appui devant.
 function fenetre(b,x,y,z,w=1.5,h=1.2,o={}){
  const g=o.graine??x*3.1+y*7.7+w,r=noise(g*5.3+1),c=o.cadre??C.bois,W=w/2,f=.09;
  const vitre=()=>b.quad([x-W,y,z+.02],[x+W,y,z+.02],[x+W,y+h,z+.02],[x-W,y+h,z+.02],o.nuit?0xffd070:VERRE,.5,1.12);o.nuit?b.lum(vitre):vitre();
  if(!o.nuit){const R=o.rideau??[0xf6f0e4,0xf4e0c0,0xcfe0f0,0xf0c8c0][floor(noise(g+3)*4)];
   b.en('tissu',()=>{if(r<.72){const k=.2+.16*noise(g+8);for(const s of [-1,1])for(let i=0;i<3;i++){const u=W*(1-k*2*i/3),v=W*(1-k*2*(i+1)/3),a=s>0?v:-u,e=s>0?u:-v;b.quad([x+a,y,z+.03+.02*(i%2)],[x+e,y,z+.03+.02*(i%2)],[x+e,y+h,z+.03],[x+a,y+h,z+.03],R,.72-.1*(i%2),1-.12*(i%2))}}else b.quad([x-W,y+h*.42,z+.035],[x+W,y+h*.42,z+.035],[x+W,y+h,z+.035],[x-W,y+h,z+.035],R,.96,.74)});
   b.quad([x-W*.5,y,z+.05],[x-W*.25,y,z+.05],[x+W*.35,y+h,z+.05],[x+W*.1,y+h,z+.05],0xa8d8ea,.7,1.1)}
  if(o.chat)b.at(x+W*.4,y,z+.07,0,()=>{b.blob(0,.13,0,.11,.15,.04,0x3a3436,2,.05);b.blob(0,.33,0,.08,.075,.04,0x3a3436,1,.05);for(const s of [-1,1])b.tri([s*.03-.03,.37,.03],[s*.03+.03,.37,.03],[s*.055,.46,.03],0x3a3436)});
  for(const s of [-1,1])b.box(x+s*(W+f/2),y,z+.06,f,h,.14,c);b.box(x,y+h,z+.07,w+.3,.13,.2,c);b.box(x,y-.1,z+.1,w+.36,.1,.28,o.appui??0xe8dccc);
  if(w>.9)b.box(x,y,z+.05,.055,h,.07,c);if(h>1)b.box(x,y+h*.6,z+.05,w,.055,.07,c);
  if(o.volets!=null)for(const s of [-1,1]){const X=x+s*(W+f+.22);b.box(X,y-.02,z+.05,.4,h+.06,.07,o.volets);for(let i=0;i<4;i++)b.box(X,y+.1+i*h*.23,z+.09,.3,.05,.03,shade(o.volets,.78))}
  if(o.fleurs!=null){b.box(x,y-.32,z+.24,w*.92,.22,.3,0xb8683a);for(let i=0;i<5;i++)b.blob(x-w*.36+i*w*.18,y-.04,z+.24,.13,.12,.12,i%2?o.fleurs:0x5a9c36,i+g,.2)}
 }
 function porte(b,x,y,z,w=1.3,h=2.3,c=C.bois2,o={}){
  b.box(x,y,z+.01,w+.06,h+.03,.05,0x3a2a20);b.box(x,y,z+.04,w,h,.07,c);for(const s of [-1,1])b.box(x+s*(w/2+.09),y,z+.07,.17,h+.06,.2,o.cadre??C.bois);b.box(x,y+h+.03,z+.08,w+.5,.17,.26,o.cadre??C.bois);
  for(const s of [-1,1]){b.box(x+s*w*.23,y+.18,z+.08,w*.34,h*.26,.03,shade(c,1.16));b.quad([x+s*w*.23-w*.17,y+h*.46,z+.085],[x+s*w*.23+w*.17,y+h*.46,z+.085],[x+s*w*.23+w*.17,y+h*.9,z+.085],[x+s*w*.23-w*.17,y+h*.9,z+.085],VERRE,.6,1.1)}
  b.box(x+w*.4,y+h*.36,z+.1,.07,.24,.05,C.or);b.bar([x+w*.4,y+h*.42,z+.15],[x+w*.28,y+h*.42,z+.15],.045,C.or);b.box(x,y+h*.36,z+.09,.3,.06,.03,0x8a7a60);
  b.box(x+w/2+.44,y+h*.62,z+.05,.3,.2,.04,PAP);b.box(x+w/2+.44,y+h*.62+.07,z+.075,.18,.05,.01,ENCRE);b.lum(()=>b.box(x-w/2-.42,y+h*.76,z+.13,.13,.2,.13,0xffe09a));b.box(x-w/2-.42,y+h*.76+.2,z+.12,.22,.06,.24,C.fonte);
 }
 // ── Toit à deux pans, faîte le long de x. Tuiles canal, rives de bois, gouttières de zinc et descente.
 function toit(b,x,y,z,w,h,d,tons,over=.6,o={}){
  const D=d/2+over,W=w/2+over*.8,rows=max(3,round(D/.95)),n=max(4,round(w/.66)),bois=o.rive??0x7a4a2a,Y=q=>y+h*q;
  b.en(o.matiere??'tuile',()=>{for(const s of [1,-1]){for(let i=0;i<rows;i++){const p=i/rows,q=(i+1)/rows,z0=s*D*(1-p),z1=s*D*(1-q),l=.1,c=tons[(i+(s>0?0:1))%tons.length];const A=[x-W,Y(p)+l,z+z0],B=[x+W,Y(p)+l,z+z0],E=[x+W,Y(q),z+z1],F=[x-W,Y(q),z+z1],G=[x-W,Y(p),z+z0],H=[x+W,Y(p),z+z0];if(s>0){b.quad(A,B,E,F,c,1.06,.84);b.quad(G,H,B,A,c,.5,.62)}else{b.quad(B,A,F,E,c,1.06,.84);b.quad(H,G,A,B,c,.5,.62)}}
   // Le bord du toit ondule : une tuile ronde au bas de chaque rang.
   for(let i=0;i<=n;i++){const X=x-W+.12+(2*W-.24)*i/n;b.bar([X,y+.14,z+s*(D+.04)],[X,Y(1)+.1,z],.15,tons[(i*2+1)%tons.length],.1)}}
  b.bar([x-W-.08,y+h+.14,z],[x+W+.08,y+h+.14,z],.38,shade(tons[0],.82),.24)});
  for(const s of [-1,1]){b.box(x+s*(W+.02),y+h+.06,z,.2,.42,.46,shade(tons[0],.66));for(const q of [-1,1])b.bar([x+s*(W-.02),y-.06,z+q*D],[x+s*(W-.02),y+h-.05,z],.12,bois,.24);
   b.bar([x-W+.05,y-.02,z+s*(D+.08)],[x+W-.05,y-.02,z+s*(D+.08)],.17,o.zinc??0x8a949c,.13);b.quad(...(s>0?[[x+W-.1,y-.02,z+D],[x-W+.1,y-.02,z+D],[x-W+.1,y+.0,z+d/2-.1],[x+W-.1,y+.0,z+d/2-.1]]:[[x-W+.1,y-.02,z-D],[x+W-.1,y-.02,z-D],[x+W-.1,y,z-d/2+.1],[x-W+.1,y,z-d/2+.1]]),bois,.6,.4);
   // Pignon : le mur monte jusqu'au toit.
   const X=x+s*w/2,P=[X,y,z+d/2],Q=[X,y,z-d/2],R=[X,y+h*(d/2)/D+h*over/D-.02,z],m=o.mur??C.mur;s>0?b.tri(P,Q,R,m,.9,.9,.7):b.tri(Q,P,R,m,.9,.9,.7);
   if(h>1.5&&!o.nu)b.at(X,y+h*.34,z,s*PI/2,()=>{b.box(0,0,.02,.62,.5,.06,bois);for(let i=0;i<3;i++)b.box(0,.09+i*.13,.05,.5,.05,.04,shade(bois,1.5))})}
 }
 // ── Pièces rapportées.
 const cheminee=(b,x,y,z,h,c=0xb8583c)=>{b.en('brique',()=>b.box(x,y,z,.8,h,.7,c));b.box(x,y+h,z,1,.16,.9,0xd8ccbc);for(const s of [-1,1])b.cyl(x+s*.2,y+h+.16,z,.13,.11,.34,7,0xc8623a)};
 const antenne=(b,x,y,z)=>{b.bar([x,y,z],[x,y+1.7,z],.05,0x9aa2aa);for(let i=0;i<4;i++)b.bar([x-.42+.05*i,y+1.62-i*.14,z],[x+.42-.05*i,y+1.62-i*.14,z],.03,0xb8c0c8);b.bar([x,y+1.4,z-.4],[x,y+1.4,z+.4],.03,0xb8c0c8)};
 const clim=(b,x,y,z,ry)=>b.at(x,y,z,ry,()=>{b.box(0,0,.2,.95,.62,.36,0xe4e6e2);b.cyl(-.14,.31,.385,.0,.0,.0,3,0);for(let i=0;i<9;i++){const a=i/9*TAU,e=(i+1)/9*TAU;b.tri([-.14,.31,.395],[-.14+.24*cos(a),.31+.24*sin(a),.395],[-.14+.24*cos(e),.31+.24*sin(e),.395],i%2?0x6a747c:0x5a646c)}for(let i=0;i<3;i++)b.box(.3,.14+i*.13,.39,.18,.04,.02,0x9aa4a8);b.bar([.4,.1,.1],[.4,-1.1,.05],.05,0xd8d4c8);for(const s of [-1,1])b.box(s*.36,-.08,.18,.06,.08,.4,0x6a747c)});
 const garde=(b,x0,z0,x1,z1,y,c,pas=.3,h=.86)=>{const n=max(2,round((abs(x1-x0)+abs(z1-z0))/pas));for(let i=0;i<=n;i++)b.box(mix(x0,x1,i/n),y,mix(z0,z1,i/n),.055,h,.055,c);b.bar([x0,y+h,z0],[x1,y+h,z1],.1,shade(c,1.12));b.bar([x0,y+.1,z0],[x1,y+.1,z1],.06,c)};
 const poteaux=(k,xs,z,h,c,e=.18)=>{for(const x of xs){k.b.box(x,0,z,e,h,e,c);k.b.box(x,0,z,e+.12,.24,e+.12,0xcfc4b4);k.round(x,z,.2,h,{clear:1})}};
 const marche=(b,x,z,w=2,n=2)=>{for(let i=0;i<n;i++)b.en('dalle',()=>b.box(x,-.1,z+.34*(n-1-i),w+.4*(n-1-i),.1+.13*(i+1),.4+.02,[0xd8ccbc,0xe4d8c8][i%2]))};
 const linge=(b,x0,z0,x1,z1,y,g)=>{b.bar([x0,y,z0],[x1,y,z1],.03,PAP);const n=max(3,round(Math.hypot(x1-x0,z1-z0)/.75)),a=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const u=(i+.5)/n,c=[PAP,0xe8583a,0x3a7ac8,0xffd48a,0x8ac0a8][floor(noise(i*3+g)*5)],q=noise(i+g*2);b.at(mix(x0,x1,u),y,mix(z0,z1,u),a+.12*(q-.5),()=>b.en('tissu',()=>{if(q<.4){b.box(0,-.72,.02,.42,.7,.05,c,{tx:1.05});for(const s of [-1,1])b.box(s*.28,-.3,.02,.18,.26,.05,c)}else if(q<.7){for(const s of [-1,1])b.box(s*.1,-.7,.02,.17,.7,.05,c);b.box(0,-.16,.02,.4,.16,.07,c)}else b.box(0,-.86,.02,.62,.84,.03,c)}));b.box(mix(x0,x1,u)-.15,y-.03,mix(z0,z1,u),.03,.08,.05,0xe8a83a)}};
 const treillis=(b,x,y,z,w,h,fl,g)=>{for(let i=0;i<=3;i++)b.box(x-w/2+w*i/3,y,z+.06,.05,h,.04,0x9a6a3a);for(let i=0;i<=3;i++)b.box(x,y+h*i/3,z+.07,w,.05,.04,0x9a6a3a);for(let i=0;i<12;i++){const u=noise(i*3+g),v=noise(i*7+g+1);b.blob(x+(u-.5)*w,y+h*v*(1-.3*abs(u-.5)),z+.13,.2,.17,.1,i%3?[0x4a8a34,0x5fa03c][i%2]:fl,i+g,.3)}};
 // Colombages, lames, bandeaux : la peau d'un mur, façade tournée vers +z.
 const lames=(b,x,y,z,w,h,c)=>{const n=round(h/.42);for(let i=1;i<n;i++)b.box(x,y+h*i/n,z,w+.02,.035,.05,shade(c,.7))};

 // ── Les quatre façons. Façade à z=0 vers +z ; p : tout ce qui a été choisi pour cette maison.
 const STYLES={
  ancienne(k,p){
   const {b,w,d,etages,px,n}=p,bo=0x5a3826,H=2.9,mur=0xf2e6cc,ar=p.tons===C.tuile?[0x8a5a44,0x7a4c3a,0x986650]:ARD;
   b.box(0,.1,-d/2,w,H-.13,d,mur);b.en('bois',()=>{b.box(0,.1,-d/2,w+.06,.95,d+.06,0x7a5034)});for(const s of [-1,1])for(const z of [0,-d/2,-d])b.box(s*w/2,.1,z,.24,H-.1,.24,bo);b.box(0,1.05,.02,w-.1,.12,.12,bo);b.box(0,H-.3,.02,w-.1,.3,.16,bo);const m=round(w/1.9);for(let i=1;i<m;i++)b.box(-w/2+w*i/m,.1,.02,.16,H-.1,.14,bo);
   // Portes à claire-voie, treillis de bois devant les fenêtres, tenture à l'entrée.
   b.box(px,.28,.06,1.9,2.1,.08,0x6a4630);for(const s of [-1,1]){b.quad([px+s*.46-.4,.4,.11],[px+s*.46+.4,.4,.11],[px+s*.46+.4,2.26,.11],[px+s*.46-.4,2.26,.11],0xf0e4c4,.8,1);for(let i=0;i<4;i++)b.box(px+s*.46-.3+i*.2,.4,.12,.035,1.86,.03,bo);for(let i=0;i<4;i++)b.box(px+s*.46,.7+i*.42,.125,.8,.035,.03,bo)}
   b.en('tissu',()=>{for(let i=0;i<4;i++)b.box(px-.72+i*.48,1.86,.26,.45,.62,.03,p.accent)});b.at(px,2.16,.29,0,()=>b.etoile(0,0,0,.18,PAP,.01));b.bar([px-1,2.5,.26],[px+1,2.5,.26],.06,bo);
   for(const X of [-w*.32,w*.32,0])if(abs(X-px)>1.9){fenetre(b,X,1.2,.03,1.7,1.05,{cadre:bo,graine:p.g+X,rideau:0xf4ead0,appui:bo});for(let i=0;i<7;i++)b.box(X-.74+i*.247,1.2,.17,.05,1.05,.05,bo)}
   // La terrasse de bois court devant toute la façade ; on y laisse ses sabots.
   b.en('bois',()=>{b.box(0,.12,.72,w+.2,.2,1.3,0xa8703e);for(let i=0;i<4;i++)b.box(0,.325,.24+i*.33,w+.2,.01,.02,0x6a4426)});for(let i=0;i<=4;i++)b.box(-w/2+w*i/4,-.1,1.2,.18,.3,.18,0x9a948c);k.solid(0,.72,w+.2,1.3,.5,0,{clear:1});poteaux(k,[-w/2+.1,w/2-.1,px-1.3,px+1.3].filter((x,i)=>i<2||abs(x)<w/2-.6),1.24,H-.1,bo);b.en('dalle',()=>b.box(px,-.1,1.72,1.5,.26,.6,0xb8b0a8));for(const s of [0,1])b.box(px-.3+s*.2,.32,.9,.12,.06,.3,0x8a5a34);
   const o={rive:bo,mur};if(etages===2){const W=w*.66,D=d*.66;toit(b,0,H,-d/2+.35,w,1.25,d+.9,ar,1,{...o,nu:1});b.box(0,H+.5,-d/2,W,2.27,D,mur);for(const s of [-1,1])b.box(s*W/2,H+.5,-d/2+D/2,.2,2.3,.2,bo);b.box(0,H+2.5,-d/2+D/2+.02,W-.1,.3,.12,bo);for(const X of [-W*.25,W*.25]){fenetre(b,X,H+1.45,-d/2+D/2+.03,W*.3,.85,{cadre:bo,graine:p.g+X,rideau:0xf4ead0,appui:bo});for(let i=0;i<5;i++)b.box(X-W*.12+i*W*.06,H+1.45,-d/2+D/2+.17,.045,.85,.05,bo)}toit(b,0,H+2.8,-d/2,W,1.7,D,ar,.85,o)}else toit(b,0,H,-d/2+.35,w,2.3,d+.9,ar,.9,o);
   b.lum(()=>b.cyl(px+1.25,1.9,1.1,.16,.16,.42,8,0xffdc9a));for(const y of [1.86,2.32])b.cyl(px+1.25,y,1.1,.12,.12,.06,8,bo);clim(b,-w/2-.05,1.1,-d*.7,-PI/2);
   return {haut:etages===2?H+4.4:H+2.2}
  },
  cottage(k,p){
   const {b,w,d,etages,px,n}=p,H=3,HT=etages===2?H+1.5:H,c=p.bardage,bl=0xfaf4e8;
   b.box(0,.1,-d/2,w,HT-.13,d,c);lames(b,0,.1,.015,w,HT-.1,c);for(const s of [-1,1])b.at(s*w/2,0,-d/2,s*PI/2,()=>lames(b,0,.1,.015,d,HT-.1,c));for(const s of [-1,1])for(const z of [.02,-d])b.box(s*w/2,.1,z,.22,HT-.1,.22,bl);
   // Pignon sur rue : le toit descend de chaque côté, une fenêtre ronde sous le faîte.
   const hp=min(3.4,w*.36);b.at(0,0,-d/2,PI/2,()=>toit(b,0,HT,0,d,hp,w,p.tons,.55,{mur:c,rive:bl,nu:1}));b.at(0,HT+hp*.26,.06,0,()=>{const N=12,P=(r,i,z)=>[r*sin(i/N*TAU),.5+r*cos(i/N*TAU),z];for(let i=0;i<N;i++){b.tri([0,.5,.02],P(.44,i+1,.02),P(.44,i,.02),VERRE,1,.7,.7);b.quad(P(.44,i+1,.1),P(.44,i,.1),P(.6,i,.06),P(.6,i+1,.06),bl)}b.box(0,.06,.06,.06,.88,.06,bl);b.box(0,.47,.06,.88,.06,.06,bl)});if(etages===2)for(const s of [-1,1])fenetre(b,s*w*.26,H+.35,.03,1.2,1.05,{cadre:bl,volets:p.accent,graine:p.g+s});
   porte(b,px,.28,.03,1.2,2.2,p.accent,{cadre:bl});for(const X of [-w*.31,w*.31,0])if(abs(X-px)>1.9)fenetre(b,X,1.15,.03,1.5,1.25,{cadre:bl,volets:p.accent,fleurs:n(31)>.5?0xff8ab0:0xffd23a,graine:p.g+X,chat:n(32)>.7&&X>0});
   // Véranda : quatre poteaux blancs, une balustrade, un toit en appentis.
   b.en('bois',()=>b.box(0,.06,.75,w,.22,1.5,0xb88a5a));k.solid(0,.75,w,1.5,.5,0,{clear:1});const xs=[-w/2+.15,w/2-.15,px-1,px+1].filter(x=>abs(x)<w/2);poteaux(k,xs,1.38,2.6,bl,.15);for(const [a,e] of [[-w/2+.15,px-1],[px+1,w/2-.15]])if(e-a>.6)garde(b,a,1.38,e,1.38,.28,bl);b.en('tuile',()=>{b.quad([-w/2-.35,2.56,1.75],[w/2+.35,2.56,1.75],[w/2+.35,3.16,0],[-w/2-.35,3.16,0],p.tons[0],1.05,.8);b.quad([-w/2-.35,2.44,1.75],[w/2+.35,2.44,1.75],[w/2+.35,2.56,1.75],[-w/2-.35,2.56,1.75],bl)});b.quad([w/2+.35,2.44,1.74],[-w/2-.35,2.44,1.74],[-w/2-.35,3.02,0],[w/2+.35,3.02,0],0xd8c8a8,.6,.5);for(const s of [-1,1])b.tri(...(s>0?[[w/2+.35,2.5,1.75],[w/2+.35,3.1,0],[w/2+.35,2.5,0]]:[[-w/2-.35,2.5,1.75],[-w/2-.35,2.5,0],[-w/2-.35,3.1,0]]),bl);marche(b,px,1.7,1.7);
   // Fauteuil à bascule, pot de lait, cheminée de pierre plaquée sur le côté.
   const X=px>0?-w*.3:w*.3;b.at(X,.28,.7,.3,()=>{b.box(0,.34,0,.5,.06,.5,0x9a5c30);b.box(0,.4,-.24,.5,.66,.06,0x9a5c30);for(const s of [-1,1]){b.bar([s*.24,.06,-.34],[s*.24,.02,.3],.05,0x7a4a26);for(const z of [-.18,.18])b.box(s*.22,.05,z,.05,.32,.05,0x7a4a26)}b.en('tissu',()=>b.box(0,.4,0,.42,.08,.4,p.accent))});
   b.en('dalle',()=>{b.box(-w/2-.35,-.1,-d*.55,.7,HT+hp*.7,1.5,0xa89c94);b.box(-w/2-.32,HT+hp*.6,-d*.55,.56,1.3,1,0xb4a8a0)});b.box(-w/2-.3,HT+hp*.6+1.3,-d*.55,.8,.14,1.2,0xd8ccbc);b.cyl(-w/2-.3,HT+hp*.6+1.44,-d*.55,.16,.13,.3,7,0xc8623a);
   return {haut:HT+hp}
  },
  villa(k,p){
   const {b,w,d,etages,px,mur,n}=p,s=px>0?-1:1,H=3,HT=etages*H,aw=w*.42,ax=s*w*.27,av=.85,cl=0xfaf2e2,c=p.tons;
   b.box(0,.1,-d/2,w,HT-.1,d,mur);b.en('brique',()=>b.box(0,.1,-d/2,w+.08,.62,d+.08,0xb0644a));b.box(ax,.1,av/2-.2,aw,HT-.1,av+.42,mur);b.en('brique',()=>b.box(ax,.1,av/2-.2,aw+.08,.62,av+.48,0xb0644a));k.solid(ax,av/2,aw,av,2,0,{clear:1});
   if(etages===2){b.box(0,H-.12,-d/2,w+.12,.2,d+.12,cl);b.box(ax,H-.12,av/2-.2,aw+.12,.2,av+.52,cl)}
   toit(b,0,HT,-d/2,w,min(2.6,d*.32),d,c,.6,{mur,rive:cl});b.at(ax,0,-d*.12+av/2,PI/2,()=>toit(b,0,HT,0,d*.62+av*.9,min(2.2,aw*.42),aw,c,.45,{mur,rive:cl}));b.tri([ax-aw/2,HT,av+.01],[ax+aw/2,HT,av+.01],[ax,HT+min(2.2,aw*.42)*.94,av+.01],mur,.95,.95,.8);b.box(ax,HT+.34,av+.03,.5,.5,.05,0x8a5a3a);for(let i=0;i<3;i++)b.box(ax,HT+.42+i*.13,av+.06,.4,.05,.03,0xb8845a);
   const vo=p.accent;for(let e=0;e<etages;e++){fenetre(b,ax,e*H+1.1,av+.01,aw*.52,1.35,{volets:vo,graine:p.g+e,fleurs:e===0&&n(33)>.4?0xff8ab0:undefined,cadre:cl,chat:e&&n(34)>.75})}
   porte(b,px,.28,.02,1.25,2.2,p.boisporte);marche(b,px,.5,1.9);
   // Porche sous le balcon, ou simple marquise.
   const q=[px-1.15,px+1.15];if(etages===2){b.box(px,H-.08,.62,3,.2,1.3,cl,{under:1});garde(b,px-1.45,1.22,px+1.45,1.22,H+.12,C.fonte,.24);for(const t of [-1,1])garde(b,px+t*1.45,0,px+t*1.45,1.22,H+.12,C.fonte,.3);poteaux(k,q,1.1,H-.08,cl,.2);b.quad([px-.8,H+.15,.04],[px+.8,H+.15,.04],[px+.8,H+2.3,.04],[px-.8,H+2.3,.04],VERRE,.55,1.1);for(const t of [-.84,0,.84])b.box(px+t,H+.12,.07,.09,2.24,.12,cl);b.box(px,H+2.3,.08,1.9,.13,.2,cl);b.cyl(px-1.1,H+.12,.8,.16,.21,.32,7,0xc8623a);b.blob(px-1.1,H+.62,.8,.26,.28,.26,0x5a9c36,3,.32)}
   else{b.en('tuile',()=>b.quad([px-1.4,2.72,1.15],[px+1.4,2.72,1.15],[px+1.4,3.14,0],[px-1.4,3.14,0],c[1],1,.8));b.box(px,2.62,1.12,2.8,.1,.08,cl);for(const t of q)b.bar([t,2.1,.04],[t,2.68,.95],.09,C.bois)}
   const fx=px===0?-s*w*.36:px-s*2.6;if(abs(fx)<w/2-.9&&abs(fx-px)>1.7)for(let e=0;e<etages;e++)fenetre(b,fx,e*H+1.2,.02,1.15,1.2,{cadre:cl,volets:vo,graine:p.g+7+e});
   cheminee(b,-s*w*.3,HT+.8,-d*.62,2.3);antenne(b,s*w*.1,HT+min(2.6,d*.32),-d/2);for(const t of [-1,1])b.at(t*w/2,0,-d/2,t*PI/2,()=>{for(let e=0;e<etages;e++)fenetre(b,-.6,e*H+1.15,.02,1.3,1.2,{cadre:cl,graine:p.g+t+e*3})});clim(b,s*w/2,1,-d*.78,s*PI/2);b.bar([-s*(w/2-.12),.2,.12],[-s*(w/2-.12),HT,.12],.11,0x8a949c);
   return {haut:HT+2.4}
  },
  moderne(k,p){
   const {b,w,d,px,n}=p,s=px>0?-1:1,H=2.8,be=0xc8c6c0,no=0x3a424e,bo=0xb07a48,W=w*.72,X=s*w*.14;
   // Volume du bas : béton banché. Volume du haut : lames de bois, en porte-à-faux sur l'entrée de voiture.
   b.en('beton',()=>b.box(-s*w*.1,.1,-d/2,w*.8,H-.1,d,be));k.solid(s*w*.4,-d*.3,w*.2,d*.5,3,0,{clear:1});b.en('bois',()=>b.box(X,H,-d/2+.4,W,H,d*.86,p.accentBois));const m=round(W/.36);for(let i=0;i<=m;i++)b.box(X-W/2+W*i/m,H,-d/2+.4+d*.43,.05,H,.08,shade(p.accentBois,.72));b.box(X,H-.12,-d/2+.4,W+.1,.2,d*.86+.1,no);b.box(X,H*2,-d/2+.4,W+.24,.26,d*.86+.24,0xf0ece4);b.box(-s*w*.1,H,-d/2,w*.8+.14,.2,d+.14,0xf0ece4);
   const zf=-d/2+.4+d*.43;fenetre(b,X,H+.95,zf+.03,W*.62,1.15,{cadre:no,appui:no,graine:p.g,rideau:0xf0ece0});b.box(X+W*.31+.3,H+.6,zf+.1,.1,1.9,.3,no);
   // Baie de plain-pied, porte pleine, applique.
   const vx=-s*w*.3;for(let i=0;i<3;i++){const x=vx-.95+i*.95;if(abs(x-px)<1.1)continue;b.quad([x-.44,.22,.04],[x+.44,.22,.04],[x+.44,2.45,.04],[x-.44,2.45,.04],VERRE,.45,1.05);b.box(x-.47,.2,.06,.06,2.3,.1,no);b.box(x+.47,.2,.06,.06,2.3,.1,no)}b.box(vx,2.46,.07,2.9,.1,.14,no);b.en('tissu',()=>b.quad([vx-1.36,.24,.045],[vx-1.06,.24,.045],[vx-1.06,2.44,.045],[vx-1.36,2.44,.045],0xf0ece0,.8,1));
   b.box(px,.2,.03,1.5,2.35,.08,no);b.en('bois',()=>b.box(px,.22,.06,1.16,2.22,.08,bo));b.box(px+.42,.8,.12,.05,1.1,.06,0xe8ecec);b.quad([px+.62,.22,.08],[px+.74,.22,.08],[px+.74,2.44,.08],[px+.62,2.44,.08],VERRE);b.box(px,2.62,.6,2.1,.1,1.3,no,{under:1});b.lum(()=>b.box(px,2.58,.9,1.4,.03,.06,0xffe8b0));marche(b,px,.55,2.4,1);b.box(px-1.05,1.3,.06,.4,.22,.04,0xe8ecec);
   // Sur le toit : panneaux solaires, terrasse avec garde-corps et trois pots.
   for(let i=0;i<3;i++)b.at(X-1.5+i*1.5,H*2+.26,-d/2-.2,0,()=>{b.quad([-.62,.06,.6],[.62,.06,.6],[.62,.62,-.4],[-.62,.62,-.4],0x2a4a86,.8,1.1);for(const q of [-.3,0,.3])b.bar([q,.08,.6],[q,.64,-.4],.02,0xa8b8d0);b.box(0,0,-.4,1.2,.6,.05,no)});const tx=-s*w*.38;garde(b,tx-w*.11,-.1,tx+w*.11,-.1,H+.2,no,.9,.9);for(let i=0;i<2;i++){b.box(tx-.5+i,H+.2,-.6,.5,.4,.5,0xe8e4dc);b.blob(tx-.5+i,H+.95,-.6,.34,.42,.34,0x5a9446,i,.3)}
   for(const t of [-1,1])b.at(t>0?X+W/2:X-W/2,0,-d/2+.4,t*PI/2,()=>fenetre(b,0,H+.95,.02,1.6,1,{cadre:no,appui:no,graine:p.g+t}));b.box(s*w*.46,0,zf-.3,.16,H,.16,no);k.round(s*w*.46,zf-.3,.14,3,{clear:1});clim(b,-s*w/2,1.4,-d*.7,-s*PI/2);
   return {haut:H*2}
  }
 };
 // ── Ceux qui y habitent. Chacun a une activité et la laisse traîner. g : repère du jardin, x vers la droite, z de la façade à la clôture.
 const GENS={
  sport(k,b,w,x){M.panier(k,x,2.2,PI*.5*(x>0?-1:1)*.35);ball(b,x*.55,3.3,.24,0xe87a2a);sac(b,x*.75,1.9,.4,0x3a7ac8);for(let i=0;i<2;i++)b.cyl(x*.62+i*.2,0,1.75,.05,.05,.26,6,[0x4ac0e0,PAP][i]);for(let i=0;i<9;i++){const a=-.9+i*.22;b.rect(x+1.9*sin(a)-.09,2.4+1.7*cos(a)-.05,x+1.9*sin(a)+.09,2.4+1.7*cos(a)+.05,.05,PAP)}},
  plantes(k,b,w,x,g){for(let j=0;j<3;j++){b.box(x,.3+j*.42,1.5-j*.3,2.4,.05,.34,0x9a6a3a);for(let i=0;i<5;i++){b.cyl(x-1+i*.5,.35+j*.42,1.5-j*.3,.1,.14,.18,6,[0xc8623a,0x3a8a8a,0xe8dccc][(i+j)%3]);b.blob(x-1+i*.5,.66+j*.42,1.5-j*.3,.17,.17,.15,[0x5a9c36,0xe87ab0,0x86b83c,0xffc83a,0x4a8a4a][(i*2+j)%5],i+j*5+g,.34)}}for(const s of [-1,1])b.box(x+s*1.15,0,1.2,.06,1.2,.7,0x7a5230);k.solid(x,1.25,2.4,.9,1.2,0,{clear:1});arrosoir(b,x-1.6*(x>0?1:-1),2.5,.6);for(let i=0;i<4;i++)k.put(['fleurs','hortensia','fleurs','buisson'][i],x-1.5+i,3.5+.25*(i%2),i,.8)},
  artiste(k,b,w,x,g){b.at(x,0,2.6,.35,()=>{for(const s of [-1,1])b.bar([s*.42,0,.28],[s*.08,1.75,0],.06,0x9a6438);b.bar([0,0,-.5],[0,1.6,-.02],.06,0x7a4a2a);b.box(0,.66,.12,1,.05,.12,0x9a6438);b.box(0,.71,.09,1.15,.85,.04,PAP);for(let i=0;i<7;i++)b.blob(-.4+.8*noise(i+g),.9+.5*noise(i*3+g),.115,.14,.11,.008,[0xe8583a,0x3a8ad0,0xffc83a,0x3a9a7a][i%4],i,.35)});k.round(x,2.6,.5,1.4,{clear:1});for(let i=0;i<3;i++){b.cyl(x-.9+i*.22,0,2.1,.09,.09,.16,7,[0xe8583a,0x3a8ad0,0xffc83a][i]);b.disc(x-.7+i*.5,3.2+.1*i,.16+.06*i,.045,[0xe8583a,0x3a8ad0,0xffc83a][i],8)}b.at(-x*.86,0,2.9,.6,()=>{b.cyl(0,0,0,.34,.3,.4,8,0xb8b0a8);b.bar([0,.4,0],[.24,1.1,0],.2,0x4ab0a0);b.bar([.24,1.1,0],[-.2,1.6,0],.16,0xe8583a);b.blob(-.2,1.75,0,.2,.2,.2,0xffc83a,2,.02)});k.round(-x*.86,2.9,.36,1.8,{clear:1})},
  bricoleur(k,b,w,x){b.box(x,.78,1.9,2.1,.08,.8,0xb87a44);for(const s of [-1,1])b.box(x+s*.9,0,1.9,.1,.78,.7,0x7a4a2a);k.solid(x,1.9,2.1,.8,1,0,{clear:1});b.at(x-.4,.86,1.9,.2,()=>{b.box(0,0,0,.7,.3,.4,0x5a6a72);b.cyl(.0,.3,0,.12,.12,.16,7,0x3a424e);b.bar([.2,.2,.2],[.45,.42,.25],.05,0xc89a4a)});b.box(x+.5,.86,1.95,.5,.2,.26,0xe8402a);b.bar([x+.3,1.1,1.95],[x+.7,1.1,1.95],.04,ENCRE);b.at(-x*.8,0,2.9,.9,()=>{for(const q of [-.4,0,.4])b.cyl(q*0,0,q*0,0,0,0,3,0);for(let i=0;i<3;i++){b.cyl(0,i*.2,0,.36,.36,.19,10,ENCRE);b.cyl(0,i*.2+.19,0,.2,.2,.012,8,0x5a6070)}});k.round(-x*.8,2.9,.36,.6,{clear:1});for(let i=0;i<5;i++)b.box(x+1.4+.06*i,0,1.2,.05,2+.12*i,.14,[0xc08a52,0xb07a44][i%2])},
  famille(k,b,w,x,g){for(const s of [-1,1])b.box(x+s*1.4,0,1.7,.09,1.75,.09,0x8a5a30);linge(b,x-1.4,1.7,x+1.4,1.7,1.65,g);for(let i=0;i<6;i++){const q=i===2||i===4;for(const t of q?[-.28,.28]:[0]){const X=-x*.5+t,Z=1.7+i*.46;for(const [u,v,U,V] of [[-.24,-.2,.24,-.17],[-.24,.17,.24,.2],[-.24,-.2,-.21,.2],[.21,-.2,.24,.2]])b.rect(X+u,Z+v,X+U,Z+V,.065,PAP)}}b.at(x*.9,0,3.2,.5,()=>{b.cyl(-.3,.0,0,.0,.0,0,3,0);for(const q of [-.34,.3])b.at(q,.17,0,0,()=>{for(let i=0;i<8;i++){const a=i/8*TAU,e=(i+1)/8*TAU;b.bar([.16*cos(a),.16*sin(a),0],[.16*cos(e),.16*sin(e),0],.05,ENCRE)}});b.bar([-.34,.17,0],[.3,.17,0],.05,0xe87ab0);b.bar([.3,.17,0],[.22,.6,0],.05,0xe87ab0);b.bar([-.1,.17,0],[-.16,.42,0],.05,0xe87ab0);b.box(-.16,.42,0,.2,.05,.12,ENCRE);b.bar([.22,.6,-.16],[.22,.6,.16],.04,PAP)});ball(b,-x*.86,2.4,.16,0x3a8ad0)},
  ancien(k,b,w,x,g){k.put('lanterne',x,3.1,0,.9);b.box(-x*.8,.4,1.9,1.9,.07,.5,0x8a5a34);for(const s of [-1,1])b.box(-x*.8+s*.8,0,1.9,.09,.4,.44,0x6a4426);k.solid(-x*.8,1.9,1.9,.5,.6,0,{clear:1});for(let i=0;i<3;i++)b.at(-x*.8-.62+i*.62,.47,1.9,i,()=>{b.box(0,0,0,.36,.1,.24,[0x3a5a7a,0x8a4a34,0x4a6a5a][i]);b.bar([0,.1,0],[.1,.3,.02],.05,0x6a4426);b.bar([.1,.3,.02],[-.08,.44,0],.04,0x6a4426);b.blob(-.1,.5,0,.16,.08,.13,0x3f7a3a,i+g,.3);b.blob(.14,.36,.02,.12,.06,.1,0x4a8a40,i+3,.3)});b.cyl(x*.5,-.05,3.3,.52,.46,.3,9,0xa8a098);b.cyl(x*.5,.2,3.3,.4,.4,.01,9,0x4aa8c0);b.at(x*.5,.24,3.3,.6,()=>b.blob(0,0,0,.14,.02,.05,0xf07a3a,1,.1));k.round(x*.5,3.3,.5,.4,{clear:1});for(let i=0;i<6;i++)k.put('galet',x*.5+.75*cos(i*1.1),3.3+.62*sin(i*1.1),i,.42)},
  musique(k,b,w,x,g){b.at(x,0,2.3,-.3,()=>{b.box(0,0,0,.8,.75,.4,0x2e323e);b.en('tissu',()=>b.box(0,.06,.2,.7,.5,.02,0x7a6a58));for(let i=0;i<4;i++)b.cyl(-.24+i*.16,.62,.2,.03,.03,.03,6,PAP);b.at(.62,.0,.1,.15,()=>{b.box(0,.06,0,.42,.5,.1,0xd85a2a,{tx:.7});b.box(0,.56,.02,.07,.75,.05,0x4a2a16);b.box(0,1.3,.02,.12,.18,.05,0x4a2a16)})});k.solid(x+.2,2.3,1.4,.5,1,0,{clear:1});for(const [X,Z,a] of [[-x*.6,2.3,.6],[-x*.95,2.9,-.4]])b.at(X,0,Z,a,()=>{for(const s of [-1,1]){b.bar([s*.24,0,.24],[s*.24,.5,-.2],.04,0x9aa2aa);b.bar([s*.24,0,-.24],[s*.24,.9,-.3],.04,0x9aa2aa)}b.en('tissu',()=>{b.box(0,.42,0,.5,.04,.44,0x3a8a8a);b.box(0,.5,-.26,.5,.42,.04,0x3a8a8a)})});for(let i=0;i<3;i++)b.at(x*.4+.3*i,.05,3.4,i*2,()=>b.box(0,0,0,.24,.01,.32,PAP))},
  marin(k,b,w,x){for(let i=0;i<3;i++)b.at(x-.6+i*.6,0,.62+.1*i,0,()=>{const c=[0xffc83a,0x3a9ad0,0xe8583a][i];b.box(0,.0,0,.46,1.1,.09,c,{tx:1.1});b.box(0,1.1,0,.506,.85,.09,c,{tx:.3});b.box(0,.1,.05,.08,1.7,.02,PAP)});b.at(-x*.8,.0,2.5,.4,()=>{b.en('bois',()=>{b.box(0,.14,0,2.3,.34,.9,0xe8e0d0,{tx:1.08,tz:1.2});b.box(0,.46,0,2.5,.08,1.14,0x3a7ac8)});b.box(0,.5,0,1.9,.03,.74,0x8a5a34);b.bar([-.9,.6,.2],[.9,.62,-.1],.05,0xc89a5c)});k.solid(-x*.8,2.5,2.4,1.1,.7,.4,{clear:1});b.at(x*.7,0,2.8,.2,()=>{for(let i=0;i<10;i++){const a=i/10*TAU,e=(i+1)/10*TAU;b.bar([.32*cos(a),.36+.32*sin(a),0],[.32*cos(e),.36+.32*sin(e),0],.13,i%5<1?PAP:0xe8402a)}})}
 };
 const ball=(b,x,z,r,c)=>{b.blob(x,r,z,r,r,r,c,3,.01);b.bar([x-r,r,z+.01],[x+r,r,z+.01],.02,0x4a2a1a)},sac=(b,x,z,a,c)=>b.at(x,0,z,a,()=>b.en('tissu',()=>{b.box(0,0,0,.8,.36,.38,c,{tx:.92,tz:.8});b.bar([-.22,.37,0],[.22,.37,0],.05,ENCRE);b.box(0,.1,.2,.4,.2,.02,PAP)})),arrosoir=(b,x,z,a)=>b.at(x,0,z,a,()=>{b.cyl(0,0,0,.16,.14,.28,8,0x4a8a9a);b.bar([.12,.08,0],[.4,.34,0],.05,0x4a8a9a);b.bar([-.12,.24,0],[.08,.44,0],.035,0x3a7a8a)});
 // Clôture assortie au bâti, portillon devant la porte, boîte aux lettres et plaque.
 const CLOT={
  ancienne(k,x0,x1,z){const b=k.b,L=x1-x0,m=(x0+x1)/2;b.en('bois',()=>b.box(m,0,z,L,1.15,.1,0x8a6444));for(let i=0;i<=round(L/1.3);i++)b.box(x0+L*i/round(L/1.3),0,z,.14,1.3,.16,0x5a3826);b.en('tuile',()=>{b.quad([x0-.1,1.2,z+.3],[x1+.1,1.2,z+.3],[x1+.1,1.42,z],[x0-.1,1.42,z],ARD[0]);b.quad([x1+.1,1.2,z-.3],[x0-.1,1.2,z-.3],[x0-.1,1.42,z],[x1+.1,1.42,z],ARD[1])});k.solid(m,z,L,.3,1.4,0,{clear:1})},
  cottage(k,x0,x1,z){const b=k.b,L=x1-x0,n=round(L/.26);for(let i=0;i<=n;i++){b.box(x0+L*i/n,0,z,.13,.72+.1*sin(i/n*PI),.05,PAP);b.box(x0+L*i/n,.72+.1*sin(i/n*PI),z,.13,.1,.05,PAP,{tx:.1})}for(const y of [.22,.56])b.box((x0+x1)/2,y,z-.04,L,.08,.05,0xe8e0d0);k.solid((x0+x1)/2,z,L,.2,.9,0,{clear:1})},
  villa(k,x0,x1,z){const b=k.b,L=x1-x0;M.muret(k,x0,z,x1,z,.55);garde(b,x0,z,x1,z,.68,C.fonte,.34,.55)},
  moderne(k,x0,x1,z){const b=k.b,m=(x0+x1)/2,L=x1-x0;b.en('beton',()=>b.box(m,-.1,z,L,.7,.3,0xc8c6c0));for(let i=0;i<round(L/.8);i++)b.blob(x0+.4+i*L/round(L/.8),.85,z,.5,.42,.36,0,i,.16,C.sombre);k.solid(m,z,L,.6,1.1,0,{clear:1})}
 };
 function jardin(k,p){
  const {b,w,style,px,n,g}=p,W=w/2+1.6,z=4.6,gate=1.1,c=CLOT[style];if(px-gate+W>.6)c(k,-W,px-gate,z);if(W-px-gate>.6)c(k,px+gate,W,z);
  // Portillon ouvert, dalles jusqu'à la porte.
  b.at(px-gate,0,z,-1.15,()=>{if(style==='moderne'||style==='villa')garde(b,.05,0,1,0,.05,C.fonte,.2,.95);else for(let i=0;i<5;i++)b.box(.12+i*.2,.06,0,.16,.9+.06*(i%2),.05,style==='cottage'?PAP:0x7a5034)});
  if(style==='moderne')b.en('beton',()=>{for(let i=0;i<4;i++)b.box(px,-.1,1.7+i*.86,1.7,.15,.7,0xd4d0c8)});else b.en('dalle',()=>{for(let i=0;i<5;i++)b.disc(px+.16*(i%2?1:-1),1.7+i*.72,.44+.08*n(40+i),.05,C.pierre[i%3],7,.34)});
  const X=px+gate+.35;b.box(X,0,z+.1,.1,1,.12,0x6a4a34);b.box(X,1,z+.1,.42,.34,.27,p.accent);b.box(X,1.34,z+.1,.48,.06,.36,shade(p.accent,.7));b.box(X,1.18,z+.26,.26,.04,.01,PAP);b.box(X-.26,1.12,z+.1,.04,.2,.08,0xffc83a);
  const cote=px>0?-1:px<0?1:n(17)>.5?1:-1,xg=cote*(w/2-(px?1.2:.6));GENS[p.metier](k,b,w,xg,g);
  // Fond du terrain, côté rue de derrière : un arbre, des plantes contre le mur, une poubelle, un compteur.
  if(p.metier!=='plantes'&&!['ancienne','cottage'].includes(style))k.put(['hortensia','buisson','hortensia'][floor(n(8)*3)],-cote*(w/2-.4),1.2,0,.9);k.put(p.arbre,-cote*(W-.7),3.4,n(12)*6,.62+.2*n(13));for(let i=0;i<4;i++)k.put(i%2?'touffe':'fleurs',mix(-W,W,n(50+i)),mix(1.6,4.1,n(60+i)),i,.8);
  b.at(w/2+.55,0,-p.d*.35,PI/2,()=>{for(let i=0;i<2;i++){b.box(i*.62,0,0,.52,.8,.5,[0x4a8a5a,0x5a7a9a][i],{tx:1.08});b.box(i*.62,.8,.02,.6,.08,.58,[0x3a7a4a,0x4a6a8a][i])}});if(n(14)>.45){for(const s of [-1,1])b.box(s*1.9,0,-p.d-1.5,.1,1.9,.1,0x8a90a0);linge(b,-1.9,-p.d-1.5,1.9,-p.d-1.5,1.8,g)}
 }
 // L'arrière aussi est habité : porte de service, deux fenêtres, le compteur et la descente.
 const arriere=(b,p)=>{const {w,d,etages,style,n,g}=p;if(style==='moderne')return b.at(0,0,-d,PI,()=>{fenetre(b,-w*.1,.9,.02,2.4,1.4,{cadre:0x3a424e,appui:0x3a424e,graine:g+40});b.box(w*.2,.2,.05,.95,2.1,.08,0x3a424e)});b.at(0,0,-d,PI,()=>{const c=style==='ancienne'?0x5a3826:0xfaf2e2,o={cadre:c,volets:style==='villa'?p.accent:undefined};porte(b,w*.06,.12,.02,1,2.05,p.boisporte,{cadre:c});for(const s of [-1,1])fenetre(b,s*w*.32,1.15,.02,1.35,1.15,{...o,graine:g+41+s});if(etages===2&&style==='villa')for(const s of [-1,0,1])fenetre(b,s*w*.31,4.1,.02,1.2,1.15,{...o,graine:g+45+s});b.box(w*.2,1.2,.08,.34,.5,.16,0x9aa4a8);b.bar([-w/2+.3,.1,.12],[-w/2+.3,2.9,.12],.1,0x8a949c);b.cyl(w*.42,0,.45,.3,.3,.7,8,0x7a5a3a)})};
 const BARDAGE=[0x9cc0c4,0xe8c48a,0xd8a090,0xa8b88c,0xb8a8c8],ACCENT=[0xc8503a,0x2f6a9a,0x3a8a7a,0x8a4a7a,0xd8963a],AB=[0xb8804e,0x9a6440,0x7a5a4a];
 const boutique=M.maison,anciens={boutique};
 // Point d'entrée commun : les commerces gardent leur devanture ; toutes les autres maisons choisissent leur façon d'après leur graine.
 function maison(k,x,z,o={}){
  if(o.boutique)return anciens.boutique(k,x,z,o);const {w=9,d=7,etages=1,tons=C.bleu,ry=0,porte:po=0,mur=C.mur,solide=true}=o,b=k.b,g=o.graine??w*7.3+d*3.1+etages,n=q=>noise(g*3.7+q),style=o.style||'villa',px=po*w*.3;
  const p={b,w,d,etages,tons,mur,px,n,g,style,accent:ACCENT[floor(n(21)*5)],accentBois:AB[floor(n(22)*3)],bardage:BARDAGE[floor(n(23)*5)],boisporte:[0x9a5a30,0x3a6a78,0x8a3a34,0x4a6a4a][floor(n(24)*4)],metier:o.metier,arbre:o.arbre||['petit','cerisier','petit','arbre'][floor(n(11)*4)]};
  b.at(x,0,z,ry,()=>{if(solide)k.solid(0,-d/2,w,d,etages*3+2.6);b.en('dalle',()=>b.box(0,-.5,-d/2,w+.3,.66,d+.3,C.pierre[0]));STYLES[style](k,p);arriere(b,p);if(p.metier)jardin(k,p)});
 }
 Object.assign(M,{fenetre,porte,toit,maison,cheminee,antenne,clim,garde,marche,linge,treillis,poteaux,ball,sac,arrosoir});
 mobilier.METIERS=Object.keys(GENS);mobilier.STYLES=Object.keys(STYLES);
})();
