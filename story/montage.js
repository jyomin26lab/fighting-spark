'use strict';
// HISTOIRE, LE MONTAGE DU PROLOGUE. Ce que raconte le docteur Kanda, filmé dans de vrais lieux : le monde d'avant (un stade, un dojo, un atelier),
// le dessin qui s'anime, les premiers pouvoirs dans les rues, puis la Terre qui s'allume. Avant le Spark, aucune énergie à l'image : du bois, de la craie, de la sueur.
const montage=(()=>{
 const T=THREE,{noise,shade,mix,ease,lieu,Moule}=monde,{M,C}=mobilier,{salle,dedans,F}=interieurs,{fond,vue,plateau,bloc,debut,fin,acteur,nues,out}=cine,{sin,cos,PI,min,max,abs,floor,hypot}=Math,TAU=PI*2,S=-PI/2,N=PI/2;
 // phase : la réplique en cours dans l'image. ferveur : le public du stade. vie : le dessin qui s'éveille.
 let phase=0,depuis=0,maintenant=0,ferveur=0;
 const piece=(id,l,...r)=>cine.piece(r[0],monde.open(id),l,...r.slice(1)),tenue=(n,o)=>distribution.passant(n,o);

 // ── Le stade d'autrefois : tribunes de bois et de brique, fanions, tableau tenu à la main. Un dimanche, pas de projecteurs.
 const PEAUX=[0xffd9b8,0xeaa878,0xb8683b,0x74391f],TISSUS=[0xc8402e,0xf0e6d0,0xc8402e,0x3a5a8c,0xd8a84a,0x7a6a58,0xf0e6d0,0x5a7a5a];
 function public_(b,rang,bras){for(let j=0;j<7;j++)for(let i=0;i<52;i++){const q=i*7.3+j*31;if(floor(noise(q)*3)!==rang||noise(q+5)>.93)continue;const x=-31.2+i*1.22+.3*noise(q+1),y=1.75+j*.62,z=-19.35-j*1.05,c=TISSUS[floor(noise(q+2)*8)],p=PEAUX[floor(noise(q+3)*4)];
  b.box(x,y,z,.46,.62,.3,c,{tx:.8});b.blob(x,y+.8,z,.17,.19,.17,p,i%5,.05);if(noise(q+4)>.45)b.cyl(x,y+.88,z,.2,.13,.13,6,noise(q+6)>.5?0x5a4634:0xd8c8a0);else b.blob(x,y+.87,z-.03,.19,.17,.18,[0x2a1c18,0x6b3a22,0x8a8a90][floor(noise(q+7)*3)],i,.12);
  for(const s of [-1,1])if(bras)b.bar([x+s*.2,y+.55,z],[x+s*.3,y+1.18,z+.05],.1,noise(q+8)>.5?c:p);else b.bar([x+s*.24,y+.55,z],[x+s*.2,y+.12,z+.18],.1,c)}}
 lieu('souvenir_stade',{sol:()=>0,heures:{matin:{light:'souvenir',ciel:['souvenir',{haut:0x7fa8c8,bas:0xf6dcb0,sol:0xd8b888,n:7}]}},morceaux:[{x:0,z:0,r:60,make(k){const b=k.b,br=0xa8583c;
  b.rect(-60,-24,60,40,-.01,0x8aa050);b.en('herbe',()=>{for(let i=0;i<14;i++)b.rect(-24+i*3.43,-15,-24+(i+1)*3.43,15,.03,i%2?0x7aa845:0x6c9a3c)});b.rect(-29,-18.4,29,-15.4,.02,0xb88a58);
  M.lignes(b,0,0,44,28,.05,0xf4ecd8);b.rect(-.06,-14,.06,14,.05,0xf4ecd8);b.ring(0,0,4,4.12,.05,0xf4ecd8);M.lignes(b,18.8,0,6.4,15,.052,0xf4ecd8);M.but(k,22,0,S);for(let i=0;i<26;i++)b.disc(20-3*noise(i),-3+6*noise(i+7),.3+.4*noise(i+2),.045,0xb09058,6);
  // La tribune : gradins, poteaux, toit de tôle peinte, mur d'arches derrière.
  for(let j=0;j<7;j++)b.box(0,0,-19.2-j*1.05,66,1.1+j*.62,1.06,j%2?0xa87848:0x946638,{top:0xc09058});b.box(0,0,-18.6,66,1.25,.16,0xe8d8b4);for(let i=0;i<17;i++)b.box(-32+i*4,.12,-18.5,3.5,.96,.05,[0xc8402e,0xf0e6d0,0x2f5a8a,0xe0a83a][i%4]);
  b.en('brique',()=>b.box(0,0,-27.4,68,11,.8,br));for(let i=0;i<12;i++)b.box(-30+i*5.5,7.2,-26.95,2.6,2.6,.1,0x5a2e24,{tx:.8});for(let i=0;i<9;i++){b.box(-32+i*8,0,-19.1,.26,9.4,.26,0x3f5a50);b.bar([-32+i*8,8.2,-19.1],[-30.8+i*8,9.4,-19.1],.16,0x3f5a50)}
  for(let i=0;i<34;i++)b.quad([-34+i*2,9.3,-17.2],[-32+i*2,9.3,-17.2],[-32+i*2,11,-27.6],[-34+i*2,11,-27.6],i%2?0x4a7466:0x588474);for(let i=0;i<34;i++)b.quad([-32+i*2,9.28,-17.2],[-34+i*2,9.28,-17.2],[-34+i*2,10.98,-27.6],[-32+i*2,10.98,-27.6],i%2?0x3a4a42:0x44564c,1,.5);for(let i=0;i<34;i++)b.box(-33+i*2,8.9,-17.2,1.9,.5,.06,i%2?0xc8402e:0xf0e6d0);
  // Derrière le but : talus de brique, tableau de marque aux ardoises, clocher de la ville.
  b.at(33,0,0,S,()=>{for(let j=0;j<4;j++)b.box(0,0,-j*1.1,44,1+j*.6,1.1,j%2?0xa87848:0x946638);b.en('brique',()=>b.box(0,0,-5.4,48,4.6,.6,br));b.box(0,4.6,-5.2,9,4,.4,0x3a4a40);b.box(0,8.6,-5.2,9.6,.3,.7,0xe8d8b4);for(const s of [-1,1]){b.box(s*2.1,5.4,-4.96,2.6,2.3,.06,0x26302a);for(let i=0;i<(s>0?2:1);i++)b.box(s*2.1-.3+i*.6,5.8,-4.9,.16,1.5,.04,0xf4ecd8);b.box(s*4.1,5.9,-4.92,.5,1.2,.05,s>0?0xc8402e:0x2f5a8a)}});
  b.at(-36,0,0,N,()=>{for(let j=0;j<4;j++)b.box(0,0,-j*1.1,44,1+j*.6,1.1,j%2?0xa87848:0x946638);b.en('brique',()=>b.box(0,0,-5.4,48,3.8,.6,br));for(let i=0;i<44;i++){const x=-20+(i%22)*1.85+.5*noise(i),j=floor(i/22)*2;b.box(x,1.1+j*.6,-j*1.1,.5,.9,.34,TISSUS[floor(noise(i+3)*8)],{tx:.8});b.blob(x,2.2+j*.6,-j*1.1,.2,.22,.2,PEAUX[i%4],i%5,.05);b.cyl(x,2.32+j*.6,-j*1.1,.24,.15,.14,6,0x5a4634)}});
  for(let i=0;i<13;i++){const z=-30+i*5.4+2*noise(i),h=9+4*noise(i+3);b.cyl(-46-3*noise(i+1),0,z,.3,.2,2,5,0x6a4a34);b.blob(-46-3*noise(i+1),h*.55,z,1.5,h*.5,1.5,i%2?0x6a8a4a:0x7a9850,i,.2,C.feuille)}
  for(let i=0;i<9;i++){const x=44+i*4.6,z=-34+i*7,h=8+6*noise(i);b.box(x,0,z,7,h,7,shade(0xd8b48a,.8+.3*noise(i+2)));b.cyl(x,h,z,5.6,0,3,4,0x9a5a44,{turn:PI/4})}b.box(48,0,-24,4,22,4,0xd0a880);b.cyl(48,22,-24,3.2,0,8,4,0x6a7a80,{turn:PI/4});
  for(let i=0;i<8;i++){const x=-28+i*8;b.box(x,10.6,-18,.1,3.4,.1,0xe8d8b4);k.live(x,13.6,-18,b=>b.tri([0,.4,0],[1.7,0,0],[0,-.4,0],i%2?0xc8402e:0xf0e6d0),(o,t)=>{o.rotation.y=.35*sin(t*3+i)},200)}
  // Le banc des remplaçants, le seau, le ballon de secours.
  b.box(-6,.42,-16.6,5,.1,.5,0x8a5a30);for(const x of [-8,-4])b.box(x,0,-16.6,.12,.42,.4,0x5a3a20);b.cyl(-2.6,0,-16.4,.2,.26,.4,8,0x9aa4a8);
  for(let r=0;r<3;r++)for(const bras of [0,1])k.live(0,0,0,b=>public_(b,r,bras),(o,t)=>{o.visible=!!bras===(ferveur>.3+.2*r);o.position.y=bras?.34*ferveur*abs(sin(t*(6+r*.7)+r*2)):.02*sin(t*1.6+r*2)},300);
 }}]});
 const ballon=root=>({g:bloc(root,b=>{b.blob(0,0,0,.2,.2,.2,0xb8783c,2,.02);for(let i=0;i<8;i++){const a=i/8*TAU;b.bar([.2*cos(a),.2*sin(a),0],[.2*cos(a+.8),.2*sin(a+.8),0],.02,0x5a3418)}})});
 const MAILLOT={adulte:true,corps:'elance',haut:'raye',bas:'short',chaussures:'montantes',accessoire:0},rouge={haut:'#f0e6d0',accent:'#c8402e',bas:'#f4ecd8',chaussures:'#4a3020'},bleu={haut:'#2f5a8a',accent:'#f0e6d0',bas:'#26304a',chaussures:'#4a3020'};
 const court=(h,x,z,v,t)=>{h.x=x;h.z=z;h.dir=h.turn=v<0?PI:0;h.moved=abs(v)/60;h.u=abs(x)/(2.86*(h.long||.8))};
 function stade(t){
  const j=acteur('m_buteur',{look:tenue(5,{...MAILLOT,peau:3,coiffure:'court',cheveux:0,teintes:rouge})}),d=acteur('m_defenseur',{look:tenue(9,{...MAILLOT,peau:1,coiffure:'meche',cheveux:3,teintes:bleu})}),g=acteur('m_gardien',{look:tenue(14,{...MAILLOT,haut:'capuche',bas:'pantalon',peau:0,accessoire:'casquette',teintes:{haut:'#d8a84a',accent:'#5a4634',bas:'#26304a',chaussures:'#4a3020'}})}),a=acteur('m_ailier',{look:tenue(21,{...MAILLOT,peau:5,coiffure:'afro',cheveux:0,teintes:rouge})});
  const TIR=3.1,BUT=3.75,CUT=4.5,p=plateau('ballon',ballon).g,gens=[j,d,g,a],v=7.4;let P,L,f=32;ferveur=t<BUT?.16+.1*sin(t*3)**2:max(.45,1.15-(t-BUT)*.12);
  for(const h of gens){h.lx=null;h.humeur='effort';h.haut=0}
  if(t<TIR){const x=-9+t*v;court(j,x,1.2,v,t);court(d,x-1.7,.1,v,t);court(a,x-3.4,-5.4,v,t);g.x=21.2;g.z=.2;g.dir=g.turn=PI;g.moved=0;g.geste='garde';p.position.set(x+.75+.3*abs(sin(t*5.4)),.22+.05*abs(sin(t*10.8)),1.3);p.rotation.z=-x*3;
   if(t<1.7){P=[x-1.2,1.05,7.6];L=[x+.6,1.25,-1];f=36}else{P=[x+6.4,.75,4.4];L=[x+.2,1.2,0];f=34}}
  else if(t<CUT){const u=min(1,(t-TIR)/(BUT-TIR)),q=t-TIR;j.moved=d.moved=a.moved=0;j.x=14.1;j.z=1.2;j.geste='tir';j.seed=1.05-TIR;j.dir=j.turn=-.05;d.x=12.2;d.z=.1;d.geste='essouffle';a.x=10.6;a.z=-5.4;a.geste='garde';g.geste='tire';g.x=21.2;g.z=.2-1.5*ease(u);g.haut=.5*sin(PI*min(1,q/.9));
   p.position.set(mix(14.9,22.9,out(u*.8)),.25+1.5*sin(PI*.62*u),mix(1.3,1.9,u));p.rotation.z=-t*14;P=[26.4,1.35,3.4-.3*q];L=[17,1.25,.4];f=40}
  else{const q=t-CUT;p.position.set(22.6,.2,1.9);j.x=17.2;j.z=-7.6;a.x=15.7;a.z=-8.1;j.moved=a.moved=d.moved=g.moved=0;j.geste=q<3?'joie':'victoire';j.humeur=a.humeur='rire';a.geste='joie';a.seed=.3;j.dir=j.turn=-N+.5;a.dir=a.turn=-N+1;d.x=30;g.x=30;P=[19-.5*ease(min(1,q/6)),.95,-1.5-.5*ease(min(1,q/6))];L=[15.4,2.35,-12];f=44}
  piece('souvenir_stade','souvenir',t,()=>{gens.forEach(h=>h.draw(t));p.parent.visible=true},P,L,f,(q,s,M)=>{if(t>TIR&&t<TIR+.5)for(let i=0;i<9;i++)q(M.SMOKE,14.6+.6*noise(i),.12+.5*(t-TIR)*noise(i+3),1.3+.5*(noise(i+5)-.5),.5,.4,8,min(.95,(t-TIR)*2),{seed:i,alpha:.5})});
 }

 // ── Le dojo : plancher ciré, panneaux de papier, une seule bougie. Un geste refait mille fois sous l'œil du maître.
 lieu('souvenir_dojo',dedans('foyer',{sol:()=>0,morceaux:[{x:0,z:0,r:24,make(k){const b=k.b,bo=0x5a3424;
  salle(k,-7,-5,7,5,4.2,{mur:0xe8dcc0,bas:0x4a2c1e,sol:[0x9a6238,0x8e5832,0xa66c40],plinthe:.4});
  // Mur du fond : panneaux coulissants, l'un ouvert sur l'érable du jardin.
  b.box(0,3.1,-4.9,14,.28,.3,bo);for(const x of [-7,-3.5,0,3.5,7])b.box(x,0,-4.86,.26,4.2,.26,bo);for(const X of [-5.25,1.75,5.25]){b.lum(()=>b.box(X,.12,-4.8,3.2,2.95,.04,0xf6dfae));for(let i=0;i<=4;i++)b.box(X-1.6+i*.8,.1,-4.76,.05,3,.04,bo);for(let j=0;j<=5;j++)b.box(X,.12+j*.58,-4.76,3.2,.05,.04,bo)}
  b.lum(()=>{b.box(-1.75,.1,-4.82,3.2,2.98,.03,0xbfe0d8);b.box(-1.75,.1,-4.8,3.2,.55,.03,0x7aa860);b.blob(-2.6,.8,-4.815,1,.5,.01,0x9ac8b8,2,.1);b.blob(-.9,.75,-4.812,1,.62,.01,0x8abaa8,4,.1);b.bar([-.72,.5,-4.79],[-.98,1.5,-4.79],.14,0x4a2c20,.02);b.bar([-.95,1.35,-4.79],[-1.6,2.1,-4.79],.08,0x4a2c20,.02);b.bar([-.95,1.35,-4.79],[-.5,2.2,-4.79],.08,0x4a2c20,.02);for(let i=0;i<15;i++)b.blob(-2.3+2.05*noise(i*3),1.75+1.15*noise(i*7+1),-4.785+.002*i,.3+.16*noise(i),.17+.08*noise(i+4),.012,[0xe0602e,0xc8482a,0xf08a3a][i%3],i,.4);for(let i=0;i<8;i++)b.blob(-2.9+2.4*noise(i+20),.35+.2*noise(i+3),-4.77,.05,.03,.01,0xe0602e,i,.2);b.box(-2.72,.62,-4.785,.16,.5,.01,0x8a9088);b.box(-2.72,1.1,-4.784,.4,.12,.01,0x747a74,{tx:.3});b.blob(-2.5,.72,-4.77,.42,.24,.04,0x9aa09a,2,.2)});
  // Poutres et charpente.
  for(const z of [-3,0,3])b.box(0,4.1,z,14,.26,.3,0x3f241a);
  // Mur ouest : l'alcôve, son cercle d'encre, une branche. Mur est : bâtons et sabres de bois.
  b.at(-6.9,0,-1.2,N,()=>{b.box(0,0,.35,3,.3,.8,bo);b.box(0,.95,.06,1.2,2.3,.04,0xfbf4e2);b.box(0,3.2,.08,1.4,.09,.1,bo);b.box(0,.9,.08,1.4,.09,.1,bo);for(let i=0;i<15;i++){const a=.5+i/16*TAU,e=a+TAU/16,w=.05+.09*abs(sin(a*.5));b.bar([.4*cos(a),2.15+.4*sin(a),.1],[.4*cos(e),2.15+.4*sin(e),.1],w,0x1c1a22,.02)}b.cyl(1,.3,.4,.12,.17,.34,8,0x3a6a70);b.bar([1,.6,.4],[.75,1.4,.4],.04,0x5a3a24);for(let i=0;i<6;i++)b.blob(.98-.04*i,.85+.11*i,.42,.07,.06,.07,0xf4b8c8,i,.1)});
  b.at(6.9,0,-1.4,-N,()=>{for(const y of [1.2,1.9])b.box(0,y,.1,2.8,.1,.14,bo);for(let i=0;i<6;i++)b.bar([-1.1+i*.44,.62,.2],[-1.06+i*.44,2.4+.2*(i%2),.2],.07,i%2?0xc89a5a:0x8a5a34)});
  // Le mannequin de frappe, usé là où le poing arrive ; la gourde, la serviette, la bougie.
  b.at(3.5,0,-1.2,0,()=>{b.box(0,0,0,.9,.16,.9,bo);b.cyl(0,.16,0,.2,.19,1.8,8,0xa87444);b.cyl(0,1.15,0,.24,.24,.5,8,0xe0d0a8);b.cyl(0,1.2,0,.245,.245,.16,8,0xb0503a);for(const [y,a] of [[1.72,PI],[1.5,PI+.5],[.75,PI-.3]])b.bar([0,y,0],[.62*cos(a),y,.62*sin(a)],.08,0x8a5a34)});
  b.box(-4.2,0,-3.4,1,.14,1,0x7a4a6a);b.cyl(-3.3,0,-3.5,.2,.2,.32,8,0x2a1a14);b.cyl(-3.3,.32,-3.5,.05,.05,.26,6,0xf6ecd4);k.live(-3.3,.68,-3.5,b=>b.lum(()=>b.cyl(0,-.08,0,.05,0,.2,5,0xffc85a)),(o,t)=>o.scale.setScalar(.9+.25*noise(floor(t*11))),99);b.box(-3.6,.0,-2.6,.4,.05,.3,bo);b.cyl(-3.6,.05,-2.6,.07,.09,.12,7,0x4a7a7a);
 }}]}));
 function dojo(t){
  const h=acteur('m_eleve',{look:tenue(3,{adulte:true,corps:'elance',peau:2,coiffure:'queue',cheveux:0,yeux:2,haut:'kimono',bas:'pantalon',chaussures:'sandales',accessoire:'bandeau',teintes:{haut:'#f2ead8',accent:'#26242e',bas:'#e8dfca',chaussures:'#eaa878'}}),geste:'katas'}),m=acteur('m_maitre',{look:tenue(8,{adulte:true,corps:'moyen',peau:1,coiffure:'chignon',cheveux:8,barbe:1,haut:'kimono',bas:'pantalon',chaussures:'sandales',accessoire:0,teintes:{haut:'#4a4a62',accent:'#1c1a22',bas:'#2a2a38',chaussures:'#f7c09a'}}),geste:'assis_sol',humeur:'calme'});
  h.x=.2;h.z=-.9;h.dir=h.turn=t<3.2?-.25:.05;h.humeur='effort';h.moved=0;m.x=-4.2;m.z=-3.4;m.haut=.14;m.dir=m.turn=-.6;const q=t-3.2,k=ease(min(1,max(0,q)/7));
  piece('souvenir_dojo','souvenir_dedans',t,()=>{h.draw(t);m.draw(t)},t<3.2?[1.9-.18*t,.55,5.1-.12*t]:[2.75-.35*k,1.75,.95+.1*k],t<3.2?[-.55,1.45,-1.6]:[-.05,1.62,-1.2],t<3.2?41:36,(p,s,M)=>{for(let i=0;i<26;i++){const u=(t*.06+noise(i))%1;p(M.GLOW,-3.4+6*noise(i+3)+.3*sin(t*.5+i),.3+2.6*u,-3.2+3*noise(i+5),.05,.05,8,0,{alpha:.8*sin(PI*u)})}});
 }

 // ── L'atelier sous les toits : la verrière, cent croquis au mur, et un oiseau à l'encre qui ne tient pas en place.
 const ENCRE=0x1e1c2a,oiseau=(b,part,c=ENCRE)=>{const L=l=>{for(let i=1;i<l.length;i++)b.bar([l[i-1][0],l[i-1][1],0],[l[i][0],l[i][1],0],l[i][2]||.022,c,.012)};
  if(part===0){L([[-.34,-.02],[-.2,.03],[-.04,.06,.03],[.1,.05,.03],[.2,.11,.028],[.27,.17]]);L([[-.34,-.02],[-.16,-.07,.03],[.04,-.08,.034],[.18,.0,.03],[.25,.08]]);L([[.27,.17],[.33,.16],[.34,.11],[.25,.08]]);L([[.34,.14],[.42,.12],[.34,.11]]);L([[-.34,-.02],[-.5,.05],[-.36,-.05],[-.52,-.05],[-.3,-.07]]);b.disc&&b.bar([.29,.135,0],[.305,.14,0],.03,c,.014)}
  else{const s=1;L([[0,0],[-.06,.16,.03],[-.2,.32,.03],[-.38,.42]]);L([[-.38,.42],[-.3,.28],[-.36,.24],[-.24,.16],[-.28,.11],[-.14,.02],[0,0]]);L([[-.08,.12,.014],[-.22,.27,.014]])}};
 const TOILE=[1.02,1.5,-.35];
 lieu('souvenir_atelier',dedans('foyer',{sol:()=>0,morceaux:[{x:0,z:0,r:24,make(k){const b=k.b,bo=0x8a5a38;
  salle(k,-4.4,-3.2,5,4,3.3,{mur:0xeee0c4,bas:0x7a5236,sol:[0xb8864e,0xac7a44,0xc4925a],plinthe:.5});
  // La verrière d'angle et la ville dehors.
  b.box(2.6,.95,-3.06,3.9,2.3,.1,0x4a3a34);b.lum(()=>{b.box(2.6,1.05,-3,3.7,2.1,.03,0xffdca0);b.box(2.6,1.05,-2.985,3.7,.6,.03,0xd89a6a);for(let i=0;i<8;i++){const h=.35+.55*noise(i*3);b.box(.95+i*.47,1.05,-2.97,.4,h,.02,shade(0xb8745a,.8+.4*noise(i)));b.tri([.72+i*.47,1.05+h,-2.96],[1.18+i*.47,1.05+h,-2.96],[.95+i*.47,1.25+h,-2.96],0x8a4a40)}b.blob(3.7,2.55,-2.97,.24,.24,.02,0xfff6d8,1,0)});for(const x of [.72,1.66,2.6,3.54,4.48])b.box(x,1,-2.93,.07,2.2,.08,0x4a3a34);for(const y of [1.02,1.7,2.4,3.12])b.box(2.6,y,-2.93,3.9,.06,.08,0x4a3a34);
  // Le mur des croquis : études du même oiseau, aile après aile.
  for(let i=0;i<13;i++){const x=-4+(i%5)*.86+.2*noise(i),y=1.0+floor(i/5)*.72+.12*noise(i+4),a=.14*(noise(i+9)-.5);b.box(x,y,-3+.012*(i%3),.62+.12*noise(i+2),.54,.02,[0xfbf4e2,0xf0e2c2,0xe8dcc8][i%3]);b.at(x+.05,y+.26,-2.965+.012*(i%3),0,()=>{oiseau(b,i%3?1:0,i%4===3?0xb05a3a:0x4a4650);if(i%2)oiseau(b,0,0x6a6670)},.5+.12*noise(i))}
  // L'établi : pots, chiffons, plâtre d'un oiseau, livres. Au sol, les essais froissés.
  F.table(k,-2.7,-2.4,2.7,.9,.8,bo);for(let i=0;i<7;i++){const x=-3.8+i*.3;b.cyl(x,.8,-2.5+.2*(i%2),.08,.09,.16,7,[0xc8402e,0xe0a83a,0x2f6a8a,0x5a8a50,0xe8dcc8,0x7a4a7a,0x26242e][i]);if(i%3===0)for(let j=0;j<3;j++)b.bar([x,.95,-2.5+.2*(i%2)],[x+.1*(j-1),1.28+.06*j,-2.52],.02,0xb88a50)}b.blob(-1.7,1.02,-2.5,.24,.18,.15,0xf0ead8,2,.1);b.blob(-1.5,1.22,-2.5,.11,.1,.1,0xf0ead8,2,.08);
  for(let i=0;i<9;i++)b.blob(-1.6+4.6*noise(i*3),.08,-2+4*noise(i*5+1),.11,.09,.11,0xf4ead4,i,.5);for(let i=0;i<6;i++)b.disc(.5+1.4*noise(i+2),-.9+1.6*noise(i+6),.05+.06*noise(i),.012,[0x26242e,0xc8402e,0x2f6a8a][i%3],7);
  // Toiles retournées contre le mur, tabouret, chevalet. La toile regarde l'artiste (vers l'ouest).
  for(let i=0;i<4;i++)b.at(4.6-.12*i,0,-1.6+.3*i,-N+.12,()=>{b.box(0,0,0,1.1-.12*i,1.3-.18*i,.05,0xe8dcc0);b.box(0,.6,.03,1,.06,.03,bo)});b.cyl(-1.4,0,.9,.2,.22,.52,8,bo);
  const [X,Y,Z]=TOILE;for(const s of [-1,1])b.bar([X+.02,0,Z+s*.42],[X+.12,2.45,Z+s*.08],.06,bo);b.bar([X+.75,0,Z],[X+.12,2.2,Z],.06,bo);b.box(X+.03,Y-.62,Z,.16,.06,1.5,bo);b.box(X+.06,Y-.56,Z,.05,1.12,1.42,0xfffaec);
 }}]}));
 function atelier(t){
  const h=acteur('m_artiste',{look:tenue(12,{adulte:false,age:13,corps:'fin',peau:1,coiffure:'chignon',cheveux:3,iris:3,cils:1,haut:'chemise',bas:'pantalon',chaussures:'basses',accessoire:0,teintes:{haut:'#e8dcc4',accent:'#c8402e',bas:'#3a4a5a',chaussures:'#6a4a30'}}),outil:'crayon'}),[X,Y,Z]=TOILE;
  const O=plateau('oiseau',root=>{const g=new T.Group();root.add(g);const e=new T.Group();g.add(e);const c=bloc(e,b=>oiseau(b,0)),a0=bloc(e,b=>oiseau(b,1)),a1=bloc(e,b=>oiseau(b,1));const l=new T.Group();g.add(l);return {g,e,c,a0,a1}});
  const v=phase?maintenant-depuis:0,vol=ease(min(1,max(0,v-1.5)/1.4)),bat=v<.25?0:v<1.5?.5*max(0,sin(v*9)):.55+.75*sin(v*11);
  // Posé sur la toile, puis en cercle au-dessus de l'artiste.
  const w=v*1.35,cx=-.35+1.15*cos(w),cz=Z+.1+.95*sin(w),cy=2.25+.16*sin(v*2.1);O.g.position.set(mix(X-.0,cx,vol),mix(Y+.02,cy,vol),mix(Z,cz,vol));O.g.rotation.set(0,mix(-N,-w-N-PI*2*0,vol),0);O.g.scale.setScalar(1.05-.25*vol);O.e.rotation.x=0;
  O.a0.rotation.x=vol?-bat*vol-.35*vol:-bat*.5;O.a1.rotation.x=vol*(bat+.35)+bat*.3;O.a0.position.set(0,.05,0);O.a1.position.set(0,.05,0);O.a1.scale.set(1,1,1);
  h.x=-.02;h.z=Z+.12;h.dir=h.turn=0;h.moved=0;h.geste=v>1.6?v>4?'montre_haut':'recule':'peint';h.humeur=v>4?'rire':v>.4?'surprise':'calme';if(v>1.6)Object.assign(h,{lx:O.g.position.x,lz:O.g.position.z,ly:O.g.position.y});else Object.assign(h,{lx:X,lz:Z,ly:Y});
  let P,L,f;if(!phase){const k=ease(min(1,t/7));P=[-1.75+.35*k,1.98,1.35-.1*k];L=[.72,1.42,-.75];f=38}else if(v<1.6){P=[X-1.3+.12*v,Y+.12,Z+.42];L=[X,Y+.08,Z];f=36}else{const k=ease(min(1,(v-1.6)/6));P=[.75-.2*k,1.5,2.75-.25*k];L=[.12,1.85,-.6];f=42}
  h.visible=!phase||v>=1.6;piece('souvenir_atelier','souvenir_dedans',t,()=>{h.draw(t);O.root.visible=true},P,L,f,(q,s,M)=>{if(!phase)return;const o=O.g.position;q(M.GLOW,o.x-.45*(1-vol),o.y,o.z,1.1*min(1,v),1.1*min(1,v),1,0,{alpha:.75});for(let i=0;i<16;i++){const u=(t*.7+noise(i))%1,b=v-u*.9;if(b<1.5)continue;const w2=b*1.35;q(i%3?M.GLOW:M.SHARD,-.35+1.15*cos(w2)+.12*noise(i+3),2.25-.3*u,Z+.1+.95*sin(w2),.1,.1,i%9,0,{alpha:1-u,rot:t+i})}});
 }

 // ── Les premiers pouvoirs, là où l'on vit : l'étal, le jardin, la placette. Un plan chacun, à hauteur d'habitant.
 const RUES=[
  {id:'fruitier',o:{look:tenue(31,{adulte:true,corps:'costaud',peau:3,coiffure:'court',cheveux:1,barbe:1,haut:'tee',bas:'pantalon',accessoire:0,teintes:{haut:'#e8e0cc',accent:'#3a8a50',bas:'#4a4238',chaussures:'#3a2a20'}}),geste:'enthousiaste',humeur:'surprise',extra:distribution.spark.fruits},x:-79.2,z:57,dir:.35,p:[-75.4,1.55,55.4],l:[-79.3,1.6,57.1],g:[-.7,.05,.5]},
  {id:'jardiniere',o:{look:tenue(47,{adulte:true,corps:'rond',peau:1,coiffure:'chignon',cheveux:8,haut:'chemise',bas:'jupe',accessoire:'rondes',teintes:{haut:'#c87a9a',accent:'#fff4e0',bas:'#4a5a4a',chaussures:'#6a4a3a'}}),geste:'jardine',humeur:'rire',extra:distribution.spark.pousse},x:-95.5,z:64.5,dir:-.5,p:[-91.8,1.0,67.4],l:[-95,1.0,64.4],g:[-.4,.12,-.6]},
  {id:'gamin',o:{look:tenue(52,{adulte:false,age:11,corps:'fin',peau:4,coiffure:'boucle',cheveux:0,haut:'sport',bas:'short',accessoire:0,palette:3}),geste:'montre_haut',humeur:'rire',extra:distribution.spark.levite},x:-88.6,z:111,dir:-2.15,p:[-86.4,1.05,114.8],l:[-88.8,1.6,110.8],g:[-.6,.1,-.3]}
 ];
 function rues(t){
  const i=min(2,floor(t/2.9)),q=RUES[i],u=t-i*2.9,k=ease(min(1,u/5)),h=acteur('m_'+q.id,q.o);h.x=q.x;h.z=q.z;h.y=monde.open('residentiel').ground(q.x,q.z,9);h.dir=h.turn=q.dir;
  cine.ville(t,'residentiel','matin',q.p.map((v,j)=>v+q.g[j]*k+(j===1?h.y:0)),q.l.map((v,j)=>v+(j===1?h.y:0)),38,0,[h],14,(s,_,M)=>{const c=[3,5,1][i];s(M.GLOW,q.x,h.y+1.4,q.z,3.4,3.4,c,0,{alpha:.45});for(let j=0;j<16;j++){const w=(t*.4+noise(j))%1;s(j%3?M.SHARD:M.STAR,q.x+(noise(j+4)-.5)*2.6,h.y+.3+2.5*w,q.z+(noise(j+7)-.5)*2,.1,.13,j%9,0,{rot:t+j,alpha:sin(PI*w)})}});
 }

 // ── La Terre : la même deux fois. D'abord calme ; puis le Spark la traverse et chacun s'allume.
 const point=(lon,lat,r)=>{const a=lat*PI/180,o=lon*PI/180;return [r*cos(a)*sin(o),r*sin(a),r*cos(a)*cos(o)]};
 const globe=()=>plateau('globe',root=>{
  const g=new T.Group();root.add(g);const W=openingWorld,src=(d)=>new T.IcosahedronGeometry(2,d).attributes.position;
  bloc(g,b=>{const p=src(26),v=i=>[p.getX(i),p.getY(i),p.getZ(i)];for(let i=0;i<p.count;i+=3){const t=[v(i),v(i+1),v(i+2)],m=[0,1,2].map(j=>(t[0][j]+t[1][j]+t[2][j])/3),r=hypot(...m),lat=Math.asin(m[1]/r)*180/PI,lon=Math.atan2(m[0],m[2])*180/PI,n=noise(m[0]*9+m[1]*17+m[2]*23),terre=W.isLand(lon,lat);
   const L=abs(lat)+6*(n-.5),sec=lat>14&&lat<33&&lon>-18&&lon<62||lat<-19&&lat>-31&&lon>117&&lon<145||lat>36&&lat<46&&lon>60&&lon<108||lat<-18&&lat>-28&&lon<21&&lon>10;
   const c=terre?L>70||lon>-56&&lon<-20&&lat>62?0xf2f6f8:L>56?0x6a9a72:sec?0xe2c07a:L<14?0x3f9a48:0x74b04c:L>78?0xe6f2f8:[0x2f9fd4,0x2a90cc,0x2684c2,0x2278b6][max(0,min(3,floor(L/16)))],k=terre?1.014+.004*n:1;b.tri(...t.map(q=>q.map(x=>x*k)),shade(c,.93+.14*n))}});
  const nuages=new T.Group();g.add(nuages);bloc(nuages,b=>{for(let i=0;i<30;i++){const lat=-58+116*noise(i*3.3),lon=360*noise(i*5.1),n=3+floor(5*noise(i));for(let j=0;j<n;j++){const [x,y,z]=point(lon+(j-n/2)*5.5,lat+4*(noise(i+j*3)-.5),2.13);b.blob(x,y,z,.13+.07*noise(j+i),.05,.13,0xffffff,j%5,.16)}}});
  const air=new T.Mesh(new T.IcosahedronGeometry(2.36,10),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:new T.Color(.2,.5,1)}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'uniform vec3 k;varying vec3 w;void main(){vec3 d=normalize(w-cameraPosition);float s=max(0.,-dot(cameraPosition,d)),b=length(cameraPosition+d*s);gl_FragColor=vec4(k*1.2,exp(-max(0.,b-2.)*9.)*smoothstep(2.34,2.1,b)*.8);}'}));root.add(air);
  const feux=[];for(let i=0;feux.length<260;i++){const lon=360*noise(i*1.7)-180,lat=-56+126*noise(i*2.9);if(W.isLand(lon,lat))feux.push([...point(lon,lat,2.06),i%9,noise(i+8)])}
  return {g,nuages,air,feux,foyer:point(138,36,2.05)}});
 function terre(t,feu){
  debut();fond('#04050f','#0b1030','#1c4ab070',800,450,620,110,t);const G=globe(),a=feu?-1.72+t*.03:-1.1-t*.05,v=new T.Vector3();G.g.rotation.set(.32,a,0,'XYZ');G.nuages.rotation.y=t*.03;G.root.position.y=.12;G.root.updateMatrixWorld(true);G.air.material.uniforms.k.value.set(...(feu?[.3+.25*min(1,t/2),.5,1]:[.2,.5,1]));
  const k=out(t/6);vue([.0,.35,feu?6.9+.8*k:7.6-.7*k],[0,.0,0],40,feu?-.05:.04);
  vfx.film(t,(q,s,M)=>{if(!feu)return;const onde=max(0,t-.7)*1.15,F=G.foyer,place=p=>v.set(...p).applyMatrix4(G.g.matrixWorld);place(F);
   if(t<1.4){const u=min(1,t/.7);q(M.STAR,mix(4.6,v.x,u),mix(2.7,v.y,u),v.z+.25,1.1+1.6*max(0,t-.7),1.1+1.6*max(0,t-.7),1,0,{rot:t*5,alpha:t<.7?1:1-(t-.7)/.7});for(let i=0;i<10&&t<.75;i++){const w=max(0,u-i*.035);q(M.STREAK,mix(4.6,v.x,w),mix(2.7,v.y,w),v.z+.2,.9,.08,i%2?1:7,.2,{rot:.42,seed:i})}}
   for(const [x,y,z,c,n] of G.feux){const d=Math.acos(max(-1,min(1,(x*F[0]+y*F[1]+z*F[2])/(2.06*2.05)))),w=onde-d-.4*n;if(w<0)continue;place([x,y,z]);if(v.z<.35)continue;const e=1+2.4*Math.exp(-w*5),p=(.1+.1*n)*e;q(M.GLOW,v.x,v.y,v.z+.03,p*2.4,p*2.4,c,0,{alpha:.9});if(n>.6)q(M.STAR,v.x,v.y,v.z+.05,p*1.5,p*1.5,c,0,{rot:t*.6+n*9,alpha:.6+.4*sin(t*4+n*20)})}});
  fin('orbite');
 }
 const plans={stade,dojo,atelier,rues,terre:t=>terre(t,0),spark:t=>terre(t,1),
  academie(t){const k=ease(min(1,t/9));cine.ville(t,'academie','matin',[-6+34*k,9+26*k,170-26*k],[0,9-3*k,40],50)}};
 // Ce qui viendra plus tard se construit pendant que l'on regarde autre chose.
 const etapes=[()=>globe(),...['stade','dojo','atelier'].map(n=>()=>monde.open('souvenir_'+n).load(0,0,1e9,true)),()=>hikari.avancer('residentiel',5,-88,80)||0,()=>hikari.avancer('academie',5,0,40)||0];let fait=0;
 function preparer(){if(fait<etapes.length&&etapes[fait]()!==0)fait++;return fait>=4}
 return {plans,preparer,etat:{get phase(){return phase},set phase(v){phase=v;depuis=maintenant}},
  plan:nom=>{phase=0;depuis=maintenant=0;return t=>{maintenant=t;plans[nom](t);preparer()}}};
})();
