'use strict';
// HISTOIRE, LES PIÈCES REMARQUABLES. Les bâtiments et ouvrages qui donnent son visage à la région, dessinés d'après l'illustration de Hikari Town.
// Chacun se construit autour de l'origine du repère courant ; les plans des zones (sud.js, nord.js, academie.js) les posent où il faut.
const pieces=(()=>{
 const {C,M}=mobilier,{shade,noise,mix,Moule,prop}=monde,{sin,cos,PI,max,min,abs,round,hypot,atan2,floor}=Math,TAU=PI*2;
 prop('sapin',b=>{b.cyl(0,0,0,.34,.26,1.6,5,0x5a3420);for(let i=0;i<4;i++)b.cyl(0,1+i*1.35,0,2.3-i*.48,.5-.12*i,1.9,7,[0x24563c,0x2c6644,0x367650,0x468a5c][i],{turn:i*.5})},{r:.6,h:6,wind:1,clear:1});
 prop('champignon',b=>{b.cyl(0,0,0,.07,.05,.2,5,0xf6ead8);b.cyl(0,.18,0,.2,.05,.13,7,0xe8482e,{under:1})},{flat:1});
 prop('chaise_longue',b=>{b.box(0,.28,.2,.8,.09,1.5,0xffffff);b.bar([0,.33,-.5],[0,.95,-1.05],.8,0x3ab0d8,.08);for(const x of [-.32,.32])for(const z of [-.4,.8])b.box(x,0,z,.08,.3,.08,0xb8a080)},{box:[.8,1.9],h:.6,clear:1});
 prop('rocher2',b=>{b.blob(0,1,0,1.9,1.9,1.7,0,13,.3,C.roc);b.blob(1.5,.5,.6,1.1,.9,1,0,7,.32,C.roc);b.blob(-1.2,.35,.9,.8,.6,.8,0,5,.32,C.roc)},{r:1.8,h:2.4,clear:1});
 prop('roseau',b=>{for(let i=0;i<7;i++){const a=i*2.4,x=.3*cos(a)*(i/7),z=.3*sin(a)*(i/7);b.bar([x,0,z],[x*1.4,1+.5*noise(i),z*1.4],.05,0x6aa040);if(i%2)b.box(x*1.4,1+.4*noise(i),z*1.4,.09,.3,.09,0x7a4a26)}},{wind:1,flat:1});
 prop('vasque',b=>{b.cyl(0,0,0,.5,.35,.5,8,0xe8dccc);b.cyl(0,.5,0,.4,.8,.4,8,0xf0e6d8);for(let i=0;i<7;i++)b.blob(.4*cos(i*2.4),1,.4*sin(i*2.4),.26,.24,.26,C.hortensia[i%3],i,.2);b.blob(0,1.05,0,.4,.3,.4,0,3,.3,C.feuille)},{r:.8,h:1.1,wind:1,clear:1});

 // ── Ponts. Une travée bombée le long de z, tablier dallé ou planches ; L longueur, l largeur, A flèche.
 function pont(k,{L=18,l=8,A=1.3,genre='rouge'}={}){
  const b=k.b,N=max(10,round(L/.9)),R=0xe8402a,bois=genre==='bois',pierre=genre==='pierre',H=u=>A*sin(PI*u),Z=u=>L/2-L*u;
  for(let i=0;i<N;i++){const u=(i+.5)/N;b.box(0,H(u)-(pierre?.6:.26),Z(u),l,pierre?.6:.28,L/N+.02,bois?[0xc08a52,0xb07a44,0xcc9862][i%3]:C.dalle[i%5])}
  k.floor({x0:-l/2,x1:l/2,z0:-L/2,z1:L/2,y0:0,y1:A,arc:1,axe:'z'});
  for(const s of [-1,1]){const x=s*(l/2+.1);let p;const M=max(8,round(L/1.6));for(let i=0;i<=M;i++){const u=i/M,q=[x,H(u)+1,Z(u)];
    if(pierre){if(p){b.bar([x,p[1]-.5,p[2]],[x,q[1]-.5,q[2]],.6,0xf0e4cc,1.1);b.bar([x,p[1]+.12,p[2]],[x,q[1]+.12,q[2]],.8,0xe8622a,.16)}}
    else if(p){b.bar(p,q,.22,bois?0x8a5a30:R);b.bar([x,p[1]-.45,p[2]],[x,q[1]-.45,q[2]],.14,bois?0xa87040:0xf05a40);b.bar([x,p[1]-1.1,p[2]],[x,q[1]-1.1,q[2]],.4,bois?0x6a4226:0xc83420,.46)}
    if(!pierre&&i%2===0&&i&&i<M)b.box(x,q[1]-1.1,q[2],.18,1.15,.18,bois?0x8a5a30:R);p=q}
   for(const z of [L/2+.3,-L/2-.3]){if(pierre){b.box(x,-.3,z,1,2.3,1,0xf4ead6);b.box(x,2,z,1.2,.2,1.2,0xe0d0b8);b.lum(()=>b.box(x,2.2,z,.46,.5,.46,0xffe08a));b.box(x,2.7,z,.7,.24,.7,C.fonte,{tx:.3,tz:.3})}else{b.box(x,-.3,z,.62,2,.62,bois?0x7a4a28:R);b.box(x,1.7,z,.8,.16,.8,C.encre);if(!bois)b.cyl(x,1.86,z,.3,.12,.42,8,C.encre)}k.solid(x,z,.9,.9,2.6,0,{clear:1})}
   k.solid(x,0,.34,L+.4,A+3,0,{clear:1})}
  if(pierre)for(let i=1;i<3;i++)b.box(0,-3.4,Z(i/3),l*.86,3.2+H(i/3)-.5,1.5,0xd8ccb8);
 }
 // Escalier large entre deux hauteurs : monte vers -z, de 0 à h. Rampes de pierre et vasques.
 function escalier(k,{w=8,h=6,d=14,rampe=1}={}){
  const b=k.b,n=round(h/.27);for(let i=0;i<n;i++)b.box(0,-.8,-d*(i+.5)/n,w,h*(i+1)/n+.8,d/n+.03,shade(C.dalle[i%5],.95),{top:C.dalle[(i+2)%5]});
  k.floor({x0:-w/2,x1:w/2,z0:-d-.4,z1:.2,y0:h,y1:0,axe:'z'});
  if(rampe)for(const s of [-1,1]){const x=s*(w/2+.5),m=round(d/2.2);for(let i=0;i<m;i++){const z=-d*(i+.5)/m,H=h*(i+.8)/m+.9;b.box(x,-1,z,1,H+1,d/m+.02,C.pierre[i%3],{top:0xf0e4d0});k.solid(x,z,1,d/m+.05,H+1.4,0,{clear:1})}}
 }
 // Immeuble : étages, balcons, commerce au pied, réservoir et linge sur le toit.
 function immeuble(k,{w=12,d=10,n=4,mur=0xf2e2cc,tons=C.bleu,boutique,seed=1}={}){
  const b=k.b,h=3,H=n*h+.4;k.solid(0,-d/2,w,d,H+2);b.box(0,-.4,-d/2,w+.3,.7,d+.3,C.pierre[0]);b.box(0,.3,-d/2,w,H-.3,d,mur);
  if(boutique){M.boutique(k,w,h,boutique);b.box(0,h-.1,.1,w,.3,.3,shade(mur,.8))}else{M.porte(b,0,0,.03,1.6,2.4,0x3a6a78);b.box(0,2.6,.7,3,.16,1.5,tons[0]);for(const s of [-1,1])M.fenetre(b,s*w*.32,.95,.03,w*.22,1.3)}
  const m=max(2,round(w/3.6));for(let j=1;j<n;j++){b.box(0,j*h+.02,.04,w+.1,.16,.16,shade(mur,.82));for(let i=0;i<m;i++){const x=-w/2+w*(i+.5)/m;M.fenetre(b,x,j*h+.85,.03,1.5,1.4);if((i+j+seed)%2){b.box(x,j*h+.35,.55,2.4,.12,1.1,shade(mur,.9),{under:1});b.box(x,j*h+.47,1.06,2.4,.62,.07,[tons[1],0xffffff,0x5ab0c0][seed%3]);for(const s of [-1,1])b.box(x+s*1.17,j*h+.47,.55,.07,.62,1.1,0xffffff);if(noise(i*3+j*5+seed)>.62)for(let q=0;q<4;q++)b.box(x-.75+q*.5,j*h+1.15,.9,.4,.55,.04,[0xffffff,0xf07a2a,0x5a9ad8,0xffd23a][(q+i)%4]);else if(noise(i+j*7+seed)>.4)b.blob(x+.7,j*h+.75,.6,.34,.4,.3,0,i+j,.3,C.feuille)}}}
  for(const s of [-1,1])for(let j=0;j<n;j++)b.at(s*w/2,0,-d/2,s*PI/2,()=>M.fenetre(b,0,j*h+.95,.03,1.6,1.3));
  b.box(0,H,-d/2,w+.5,.5,d+.5,shade(mur,.86),{top:0xc8bcac});b.box(0,H+.5,-d/2,w-.2,.02,d-.2,0xb8ac9c);
  if(seed%2){b.cyl(w*.25,H+.5,-d*.65,1.3,1.3,1.8,10,0x8ab0c0,{top:0xb0d0dc});for(const i of [-1,1])b.box(w*.25+i,H+.4,-d*.65,.14,.4,.14,C.fonte)}else{b.box(-w*.2,H+.5,-d*.6,3,2,2.6,shade(mur,.95));b.box(w*.24,H+.5,-d*.5,1.6,.9,1.2,0xc8d0d8)}
 }
 // Arche de pierre et de tuiles au-dessus d'une rue : la porte d'un quartier.
 function arche(k,{l=11,h=5.2,tons=C.tuile,mur=0xf0e4cc,etoile=1}={}){
  const b=k.b;for(const s of [-1,1]){const x=s*(l/2+1.1);b.box(x,-.6,0,2.2,h+.6,2.6,mur);b.box(x,-.6,0,2.6,1.3,3,C.pierre[1]);b.box(x,h*.55,1.34,.9,1.3,.08,0x5a7ab0);k.solid(x,0,2.4,2.8,h+3)}
  b.box(0,h,0,l+5,1.5,2.4,mur);M.toit(b,0,h+1.5,0,l+5,1.7,2.4,tons,.7);if(etoile)for(const s of [-1,1])b.at(0,h+.75,s*1.22,s>0?0:PI,()=>b.lum(()=>b.etoile(0,0,.04,.62,0xffd23a,.12)));
  for(const s of [-1,1]){b.box(s*l*.34,h-.75,0,.5,.75,.5,0xffffff);b.lum(()=>b.box(s*l*.34,h-.62,0,.54,.4,.54,0xffb45a))}
 }
 function abribus(k){const b=k.b;for(const x of [-1.7,1.7])b.box(x,0,-.5,.14,2.5,.14,C.fonte);b.box(0,2.5,0,4.2,.14,1.8,0x3a9ad0);b.box(0,.7,-.62,3.4,1.5,.06,0x9ad4ea);b.box(0,.42,-.2,2.8,.1,.5,0xb06a30);b.cyl(2.8,0,.4,.06,.06,2.7,6,C.fonte);b.cyl(2.8,2.3,.4,.42,.42,.08,12,0xf07a2a,{under:1});b.at(2.8,2.66,.46,0,()=>{b.box(0,-.4,0,.8,.8,.06,0xffffff);b.box(0,-.22,.04,.5,.26,.03,0x2f6ad0);for(const x of [-.14,.14])b.box(x,-.32,.04,.12,.1,.03,C.encre)});k.solid(0,-.5,4,.9,2.6,0,{clear:1});k.round(2.8,.4,.2,2.6,{clear:1})}
 // Aire de jeux : balançoires qui bougent, toboggan, bac à sable, ressorts.
 function jeux(k){
  const b=k.b;b.disc(0,0,9,.03,0xf0d8a0,20,7);for(const s of [-1,1])for(const q of [-1,1])b.bar([-4+s*2,0,q],[-4+s*2,3,0],.14,0x2f6ad0);b.bar([-6.2,3,0],[-1.8,3,0],.16,0x2f6ad0);for(const x of [-6,-2])k.round(x,0,.5,3,{clear:1});
  for(const [i,x] of [[0,-4.9],[1,-3.1]])k.live(x,3,0,b=>{for(const s of [-.3,.3])b.bar([s,0,0],[s,-2.4,0],.04,0x8a90a0);b.box(0,-2.46,0,.8,.08,.36,0xf0483a)},(o,t)=>{o.rotation.x=.3*sin(t*1.7+i*2)},60);
  b.box(3.6,0,-1.6,1.7,2,1.7,0xf0a030);b.box(3.6,2,-1.6,1.9,.1,1.9,0xffffff);M.toit(b,3.6,3.4,-1.6,1.9,1,1.9,C.tuile,.3);for(const s of [-1,1])for(const q of [-1,1])b.box(3.6+s*.8,2,-1.6+q*.8,.12,1.5,.12,0xf0483a);b.bar([3.6,2,-.7],[3.6,.2,2.6],1,0x3ac0c8,.12);for(const s of [-1,1])b.bar([3.6+s*.5,2.2,-.7],[3.6+s*.5,.4,2.6],.1,0xffffff,.3);k.solid(3.6,-1.4,1.8,2,3.4,0,{clear:1});k.solid(3.6,1.2,1.2,3,1,0,{clear:1});
  b.box(0,0,4.2,4.4,.22,3,0xb06a30);b.box(0,.05,4.2,4,.2,2.6,0xf8e2ac);b.blob(.8,.3,4.4,.6,.4,.5,0xf0d090,2);for(const [x,c] of [[-5,0xffd23a],[-6.6,0x5ac86a]]){b.cyl(x,0,4,.2,.2,.5,6,0x8a90a0);b.box(x,.5,4,1.1,.4,.4,c);b.blob(x+.55,1.05,4,.28,.3,.26,c,3);k.round(x,4,.4,1,{clear:1})}
 }
 // Chute d'eau : une nappe qui défile, l'écume au pied.
 function cascade(k,{w=6,h=8}={}){const b=k.b;for(const s of [-1,1])for(let i=0;i<5;i++)b.blob(s*(w/2+1.2+noise(i)),h*i/5+.4,-.6-noise(i+3),1.6,1.5,1.4,0,i*3+s,.3,C.roc);
  for(let q=0;q<3;q++)k.live(0,0,0,b=>{for(let i=0;i<9;i++){const x=-w/2+w*(i+.5)/9,y=h*noise(i*3+q);b.box(x,y,.1+.12*noise(i),w/9*.7,h*.3,.08,[0xe8faff,0x9adcf2,0x6cc4e8][(i+q)%3])}},(o,t)=>{const u=(t*.55+q/3)%1;o.position.y=o.userData.y0??=o.position.y;o.position.y=o.userData.y0+h*.34*(1-u)-h*.3;o.scale.y=1},90);
  b.box(0,0,-.1,w,h,.14,0x58b8dc);k.live(0,.1,.9,b=>{for(let i=0;i<14;i++)b.blob((noise(i)-.5)*w*1.1,.1,noise(i+5)*1.6,.5,.3,.5,0xf4fdff,i,.2)},(o,t)=>{o.scale.y=1+.3*sin(t*9)},70)}
 // Stand de marché : tréteaux, bâche rayée, marchandises.
 function etal(k,c=0xf07a2a,quoi=[0xe8402a,0xffb02a,0x7ac23a]){const b=k.b;for(const s of [-1,1])for(const q of [-1,1])b.box(s*1.7,0,q*.8,.1,2.3+(q<0?.4:0),.1,0x8a5a30);for(let i=0;i<8;i++){const x=-2+i*.5,t=i%2?0xfff4e0:c;b.quad([x,2.2,1.2],[x+.5,2.2,1.2],[x+.5,2.8,-1],[x,2.8,-1],t);b.quad([x+.5,2.18,1.2],[x,2.18,1.2],[x,2.78,-1],[x+.5,2.78,-1],shade(t,.7));b.quad([x,1.95,1.22],[x+.5,1.95,1.22],[x+.5,2.2,1.2],[x,2.2,1.2],shade(t,.92))}
  b.box(0,0,.2,3.4,.8,1.2,0xb87a40);b.box(0,.8,.2,3.6,.08,1.3,0xe0c090);for(let i=0;i<18;i++)b.blob(-1.4+(i%9)*.35,1+.05*(i%2),.0+.5*floor(i/9),.17,.16,.17,quoi[(floor((i%9)/3))%quoi.length],i,.12);k.solid(0,.2,3.7,1.4,1.4,0,{clear:1})}
 function terrasse(k,n=3,c=0){for(let i=0;i<n;i++)k.put('parasol',(i-(n-1)/2)*4.2,(i%2)*1.6,i+c)}
 function kiosque(k){const b=k.b;b.cyl(0,0,0,4.6,4.5,.34,8,C.pierre[2]);for(let i=0;i<8;i++){const a=i*PI/4+PI/8;b.cyl(3.7*cos(a),.34,3.7*sin(a),.16,.14,3,6,0xfff4e4);k.round(3.7*cos(a),3.7*sin(a),.2,3,{clear:1})}b.cyl(0,3.3,0,5.2,.4,1.9,8,0x3a8a7a,{turn:PI/8,open:1,under:1});b.lum(()=>b.blob(0,5.4,0,.3,.36,.3,0xffd23a,1,.05));k.floor({x0:-3.9,x1:3.9,z0:-3.9,z1:3.9,y0:.34,y1:.34})}
 // Skatepark : rampes, plan incliné, barre.
 function skate(k){
  const b=k.b;b.rect(-15,-10,15,10,.05,0x9aa2b4);b.rect(-14.6,-9.6,14.6,9.6,.06,0xb4bccc);for(let i=0;i<7;i++)b.rect(-14+i*4.4,-9,-13.6+i*4.4,9,.07,[0xf07a2a,0x2fa8bc,0xe0508a][i%3]);
  for(const s of [-1,1])b.at(s*13.2,0,0,s>0?0:PI,()=>{const n=6;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n;b.quad([-3+3*u,2.4*u*u,7],[-3+3*v,2.4*v*v,7],[-3+3*v,2.4*v*v,-7],[-3+3*u,2.4*u*u,-7],i%2?0xe0d0b8:0xd4c4ac)}b.box(.7,0,0,1.4,2.4,14,0xc8b8a0,{top:0xe8dcc8});b.bar([0,2.5,-7],[0,2.5,7],.14,0x8a90a0);k.solid(0,0,3,14,2.6,0,{clear:1})});
  b.quad([-4,0,3],[0,1.1,3],[0,1.1,-1],[-4,0,-1],0xf0a030);b.box(1.6,0,1,3.2,1.1,4,0xe08a20,{top:0xf0b048});b.quad([3.2,1.1,3],[6.4,0,3],[6.4,0,-1],[3.2,1.1,-1],0xf0a030);k.floor({x0:-4,x1:0,z0:-1,z1:3,y0:0,y1:1.1,axe:'x'});k.floor({x0:0,x1:3.2,z0:-1,z1:3,y0:1.1,y1:1.1});k.floor({x0:3.2,x1:6.4,z0:-1,z1:3,y0:1.1,y1:0,axe:'x'});b.bar([-4,.55,-6],[4,.55,-6],.12,0xf0483a);for(const x of [-3.6,3.6]){b.box(x,0,-6,.12,.5,.12,C.fonte);k.round(x,-6,.2,.6,{clear:1})}
 }
 // Terrains complets, posés à plat autour de l'origine ; long côté selon x.
 const terrains={
  basket(k,{cloture=1}={}){const b=k.b;b.rect(-16,-11,16,11,.05,0x1f8a80);b.rect(-14.5,-9,14.5,9,.06,0x25a094);M.lignes(b,0,0,29,18,.075);b.rect(-.06,-9,.06,9,.075,0xffffff);b.ring(0,0,2.6,2.72,.075,0xffffff);for(const s of [-1,1]){b.rect(s*11.7-2.8,-2.6,s*11.7+2.8,2.6,.072,0xf07030);M.lignes(b,s*11.7,0,5.6,5.2,.085);b.ring(s*13.2,0,6.3,6.42,.08,0xffffff,24,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2);M.panier(k,s*14.4,0,-s*PI/2)}if(cloture){M.grillage(k,-16.5,-11.5,16.5,-11.5);for(const s of [-1,1])M.grillage(k,s*16.5,-11.5,s*16.5,6)}},
  foot(k,{cloture=1}={}){const b=k.b;for(let i=0;i<14;i++)b.rect(-24+i*3.43,-16,-24+(i+1)*3.43,16,.05,i%2?0x4aa83a:0x3c9630);M.lignes(b,0,0,44,29,.07);b.rect(-.06,-14.5,.06,14.5,.07,0xffffff);b.ring(0,0,4,4.12,.07,0xffffff);for(const s of [-1,1]){M.lignes(b,s*18.8,0,6.4,16,.072);M.but(k,s*22,0,-s*PI/2)}if(cloture){M.grillage(k,-26,-18,26,-18,2.8);for(const s of [-1,1])M.grillage(k,s*26,-18,s*26,9,2.6)}for(const s of [-1,1])k.put('projecteur',s*27,-19,-s*.3)},
  tennis(k){const b=k.b;b.rect(-17,-8.5,17,8.5,.05,0x3a9a5a);b.rect(-13,-5.6,13,5.6,.06,0x2f6ad0);M.lignes(b,0,0,24,9.4,.075);for(const s of [-1,1]){b.rect(-12,s*3.6-.06,12,s*3.6+.06,.075,0xffffff);b.rect(s*6-.06,-3.6,s*6+.06,3.6,.075,0xffffff)}b.rect(-6,-.06,6,.06,.075,0xffffff);M.filet(k,0,0,PI/2,11,1.1,0);M.grillage(k,-17,-8.6,17,-8.6,2.8);for(const s of [-1,1])M.grillage(k,s*17,-8.6,s*17,4,2.8)},
  volley(k){const b=k.b;b.rect(-15,-8,15,8,.05,0xf0d094);for(let i=0;i<50;i++)b.disc(-14+noise(i)*28,-7.4+noise(i+9)*15,.5+.6*noise(i+3),.056,C.sable[i%3],6);M.lignes(b,0,0,19,9.5,.075,0x2f6ad0,.14);M.filet(k,0,0,PI/2,10.5,2.4,.55)}
 };
 const gradins=(k,L=20,n=4)=>{const b=k.b;for(let j=0;j<n;j++)b.box(0,0,-j*.9,L,.5*(j+1),.9,j%2?0xe8dcc8:0xd8ccb8,{top:j%2?0xf0a040:0x3a7ac8});k.solid(0,-(n-1)*.45,L,n*.9,n*.5+.4,0,{clear:1})};
 // Camionnette sombre : vitres teintées, une fêlure violette à peine visible sur la portière.
 function camionnette(k){const b=k.b;b.box(0,.35,0,4.6,1.5,1.9,0x24222e);b.box(-.5,1.85,0,3.4,.5,1.8,0x2c2a38,{tx:.96,tz:.92});b.box(1.7,1.75,0,1.1,.6,1.7,0x14141c,{tx:.4,tz:.9});for(const x of [-1.4,1.4])for(const z of [-.92,.92])b.at(x,.36,z,0,()=>b.box(-.36,-.36,-.08,.72,.72,.16,0x14121a));M.symboleNull(b,-.6,1.2,.97,.34,0x4a3a6a);for(const z of [-.6,.6])b.box(2.31,.7,z,.06,.24,.4,0xd8d0f0);k.solid(0,0,4.7,2,2.4)}
 // Cabane de plage : planches, comptoir, guirlande.
 function cabane(k,c=0x3ab0d8){const b=k.b;b.box(0,0,-2.5,8,.4,6.4,0xb8905c);b.box(0,.4,-3,7,2.9,4.4,0xf8ecd4);for(let i=0;i<8;i++)b.box(-3.1+i*.89,.4,-.78,.08,2.9,.06,0xe0cca8);b.box(0,1.4,-.76,4.6,1.3,.06,0x4a3428);b.lum(()=>b.box(0,1.6,-.74,4.3,1,.04,0xffd890));b.box(0,1.2,-.4,5,.14,.9,0xc88a4a);M.toit(b,0,3.3,-3,7,1.6,4.4,[c,shade(c,1.2),shade(c,.85)],.9);for(let i=0;i<9;i++)b.lum(()=>b.blob(-3.6+i*.9,3-.2*sin(i/8*PI),.3,.12,.14,.12,[0xffd23a,0xff7a5a,0x7af0c0][i%3],i,.05));k.solid(0,-2.8,7.4,5,4.4);k.solid(0,-.4,5,.8,1.4,0,{clear:1});k.floor({x0:-4,x1:4,z0:-5.7,z1:.7,y0:.4,y1:.4})}
 // Sanctuaire de la clairière et sa pierre d'étincelle.
 function sanctuaire(k){const b=k.b;b.disc(0,2.4,4.6,.05,0xa8d85a,12);b.disc(0,2.4,2.4,.07,0xd0c8b8,9);b.box(0,0,0,1.8,.5,1.4,C.pierre[1]);for(const s of [-1,1])b.box(s*.6,.5,.2,.16,1.3,.16,0x8a4a26);b.box(0,.5,-.3,1.3,1.3,.5,0x7a4024);b.box(0,1.8,0,2.1,.16,1.6,0x44589c);b.box(0,1.96,0,2.1,.5,1.6,0x3a4a88,{tx:.2,tz:.1});b.lum(()=>b.etoile(0,1.05,.08,.34,0xfff4b0,.1));k.solid(0,0,1.8,1.4,2);k.put('lanterne',-2.8,3.4,.4);k.put('lanterne',3,-.6,.4);
  k.live(0,1.6,2.4,b=>{b.lum(()=>{for(let i=0;i<9;i++)b.blob(2*cos(i*2.4),.9*sin(i*3.1),2*sin(i*2.4),.05,.05,.05,0xfff2a0,i,0)})},(o,t)=>{o.rotation.y=t*.4},40)}
 // Fontaine de la grande place.
 function fontaine(k){const b=k.b;b.cyl(0,0,0,6,5.8,.62,20,0xe8dccc);b.cyl(0,.62,0,6.1,6.1,.14,20,0xf4ead8);b.cyl(0,.765,0,5.3,5.3,.01,20,0x38b8d8);b.cyl(0,.6,0,.9,.6,2,8,0xe0d4c4);b.cyl(0,2.4,0,.7,2.3,.4,12,0xf0e4d4,{top:0x58c8e0});b.cyl(0,2.8,0,.35,.3,1.4,7,0xe0d4c4);b.lum(()=>b.at(0,4.9,0,0,()=>{for(const a of [0,PI/2])b.at(0,0,0,a,()=>{b.etoile(0,0,0,.9,0xffd23a,.2);b.at(0,0,0,PI,()=>b.etoile(0,0,0,.9,0xffd23a,.2))})}));k.round(0,0,6.1,1.1,{clear:1});k.round(0,0,1,6);
  for(const [n,R,H,Y] of [[14,4.2,2.2,2.6],[9,1.8,1.4,4]])k.live(0,0,0,b=>{for(let i=0;i<n;i++){const a=i/n*TAU;let p;for(let j=0;j<=6;j++){const u=j/6,r=.3+R*u,q=[r*cos(a),Y+H*u-(H+Y-.8)*u*u,r*sin(a)];if(p)b.bar(p,q,.12,i%2?0xc8f4ff:0x8adcf0);p=q}}},(o,t)=>{o.scale.y=1+.05*sin(t*7+n);o.rotation.y=floor(t*9)%2*.12},80);k.sound('fontaine',0,0,22,.8)}
 // Fils électriques entre des poteaux donnés en repère local [x,y,z].
 const fils=(b,pts)=>{for(let i=1;i<pts.length;i++)for(const s of [-.9,.9]){let p;for(let j=0;j<=8;j++){const u=j/8,q=[mix(pts[i-1][0],pts[i][0],u)+s,mix(pts[i-1][1],pts[i][1],u)+8.4-4*u*(1-u)*.9,mix(pts[i-1][2],pts[i][2],u)];if(p)b.bar(p,q,.05,0x2a2a38);p=q}}};
 // Le laboratoire du docteur Kanda : dôme clair, verrière cyan, étoile dorée.
 function labo(k,x,z){
  const b=k.b,cr=0xf6eee0,am=0xf08a2a,cy=0x2fc4d4;b.at(x,0,z,0,()=>{
   b.cyl(0,-.2,0,13.2,13,.7,24,C.pierre[2]);
   for(let i=0;i<20;i++){const a=i/20*TAU,e=(i+1)/20*TAU,m=(a+e)/2,f=abs(atan2(sin(m-PI/2),cos(m-PI/2)));if(f<.34)continue;const P=(r,y,w)=>[r*cos(w),y,r*sin(w)];
    b.quad(P(12,.5,e),P(12,.5,a),P(11.8,1.2,a),P(11.8,1.2,e),cr);b.lum(()=>b.quad(P(11.8,1.2,e),P(11.8,1.2,a),P(10.9,4.2,a),P(10.9,4.2,e),i%3?0x1f8aa0:cy));b.bar(P(11.9,1.2,a),P(11,4.2,a),.22,0x2a4a5a);b.bar(P(11.86,2.4,a),P(11.6,2.4,e),.1,0x2a6a7a)}
   b.cyl(0,4.1,0,12,12.2,.8,24,cr);b.cyl(0,4.9,0,12.2,10.4,.7,24,cr);b.cyl(0,5.6,0,10.3,10,.5,24,am);b.cyl(0,6.1,0,10.4,8.6,.9,24,cr);b.cyl(0,7,0,8.6,5.6,.5,24,0xe8ddcb);
   b.lum(()=>b.cyl(0,7.4,0,4.4,3.1,4.2,12,0x38d8e4,{top:0x9af4ff}));for(let i=0;i<6;i++){const a=i/6*TAU+.26;b.bar([5.3*cos(a),7.3,5.3*sin(a)],[3.3*cos(a),11.6,3.3*sin(a)],.8,cr,.5);b.bar([5.45*cos(a),7.5,5.45*sin(a)],[4*cos(a),10.4,4*sin(a)],.3,am,.4)}
   b.cyl(0,11.4,0,3.7,3.5,.5,16,cr);b.cyl(0,11.9,0,3.5,3.3,.35,16,am);b.cyl(0,12.25,0,3.4,2.9,.4,16,cr);
   // Porche.
   for(const s of [-1,1]){b.bar([s*3.6,0,13],[s*2.6,5.2,11.6],1.7,cr,1.6);b.bar([s*2.5,.2,13.7],[s*1.9,4,13],.34,am,.4)}b.box(0,4.4,12.2,5.6,2,2.4,cr,{tx:.7});b.box(0,3.7,13.2,4.2,.5,.6,am);b.lum(()=>b.etoile(0,5.5,13.5,1.5,0xffd23a,.22));
   b.box(0,.45,12.4,4,3.3,.2,0x2a4a5a);b.lum(()=>{b.box(-.98,.5,12.52,1.7,3.1,.06,0x2a9ab0);b.box(.98,.5,12.52,1.7,3.1,.06,0x2fa8bc)});b.box(0,.5,12.58,.14,3.1,.08,cr);
   for(let i=0;i<3;i++)b.box(0,-.3,13.2+i*.55,6.4+i*.7,.3+.5-i*.17,.6,C.dalle[i]);
   for(let i=0;i<24;i++){const a=i/24*TAU;if(abs(atan2(sin(a-PI/2),cos(a-PI/2)))>.3)k.round(11.6*cos(a),11.6*sin(a),1.6,5)}k.solid(0,11.6,5.6,1.6,6);for(const s of [-1,1])k.solid(s*3.1,13,1.3,1.8,4);
   k.live(0,7.6,0,b=>b.lum(()=>{for(let j=0;j<3;j++){let p=[0,.2,0];for(let i=1;i<7;i++){const q=[(noise(i+j*9)-.5)*2.6,i*.6,(noise(i+j*9+4)-.5)*2.6+3.4*(j===0?.7:0)];b.bar(p,q,.09,0xffffff);p=q}}}),(o,t)=>{o.rotation.y=floor(t*7)*1.7;o.visible=noise(floor(t*7))>.35},90);
  });
 }
 // Grand cerisier du parc.
 function cerisier(k,x,z,y){const b=k.b;b.at(x,y,z,0,()=>{b.cyl(0,-.4,0,1.9,1,1.8,8,0x6a3a26);b.bar([0,1.2,0],[.3,4,0],1.6,0x7a4430);for(const [a,h] of [[.4,6.6],[1.7,6.2],[2.9,6.9],[4.1,6.3],[5.3,6.8]])b.bar([.2,3.4,0],[4*cos(a),h,3.2*sin(a)],.7,0x7a4430)});
  k.live(x,y,z,b=>{b.blob(0,8.6,0,5.4,3,4.8,0,3,.24,C.cerise);for(let i=0;i<9;i++){const a=i/9*TAU;b.blob(5.2*cos(a),7+.9*sin(i*2),4.6*sin(a),2.8,1.9,2.6,0,i+4,.28,C.cerise)}},(o,t)=>{o.rotation.z=.008*sin(t*.8);o.rotation.x=.006*sin(t*.63)},160)}
 // Pétales : quatre groupes qui dérivent en boucle.
 function petales(k,x,y,z){for(let g=0;g<4;g++)k.live(x,y,z,b=>{for(let i=0;i<16;i++){const a=noise(i+g*20)*TAU,r=3+15*noise(i+g*20+7),h=7*noise(i*3+g);b.at(r*cos(a),h,r*sin(a),a,()=>{b.tri([-.09,0,0],[.09,.03,0],[0,.02,.16],0xffc4e8);b.tri([.09,.03,0],[-.09,0,0],[0,.02,.16],0xf09ad0)})}},(o,t)=>{const u=(t*.09+g*.25)%1;const p=o.userData.p??=o.position.clone();o.position.set(p.x+4*u+sin(t+g),p.y+6*(1-u)-1.5,p.z+2*u);o.rotation.y=.4*sin(t*.4+g)},55)}
 function entrepot(k,x,z,w,mur,p){const b=k.b;b.at(x,0,z,0,()=>{b.box(0,-.2,-3,w,3.4,6,mur);b.box(0,0,.03,w,.5,.06,0xa8a0a4);M.toit(b,0,3.2,-3,w,1.6,6,C.bleu,.45);const g=p*w*.16;b.box(g,0,.05,w*.42,2.4,.08,0x7a7c8a);for(let i=0;i<7;i++)b.box(g,.12+i*.32,.1,w*.4,.05,.04,0x9a9cac);M.porte(b,p>0?-w*.3:w*.3,0,.03,1,2.1,0x6a7090);k.solid(0,-3,w,6,4.6)})}
 // Avis de recherche : un portrait, une étincelle effacée. Pas un mot sur l'affiche ; ceux qui l'examinent en parlent.
 function affiche(k,x,z,ry){const b=k.b;b.at(x,0,z,ry,()=>{for(const s of [-1,1])b.box(s*.8,0,0,.12,2.1,.12,0x7a4526);b.box(0,.8,0,1.7,1.25,.1,0xb87a40);b.box(-.36,.92,.06,.72,.98,.02,0xfffaf0);b.box(-.36,1.3,.08,.5,.5,.02,0xc8d8e8);b.box(-.36,1.34,.1,.2,.26,.02,0xe8b890);b.box(-.36,1.52,.11,.24,.12,.02,0x3a2a3a);b.box(-.36,1.3,.1,.36,.08,.02,0x26346a);for(const y of [1.1,1.2])b.box(-.36,y,.08,.5,.03,.02,0xa8a098);b.box(.42,1.3,.06,.5,.6,.02,0xffe08a);b.box(.36,.9,.06,.62,.3,.02,0x9ad8c8);k.solid(0,0,1.7,.2,2,0,{clear:1})})}

 // Le campus : bâtiment principal et tour de l'horloge, dojo, gymnase et piscine.
 // Le bâtiment principal de l'académie et sa tour de l'horloge : origine au pied du perron.
 function principal(k){
  const b=k.b,cr=0xf8f0e2,bl=C.bleu;b.at(-.5,0,96,0,()=>{
   // Bâtiment principal.
   const aile=(x,w,h,d)=>{b.box(x,0,-105.6,w,h,d,cr);b.box(x,0,-105.6+d/2+.02,w+.1,.8,.2,0xd8ccba);b.box(x,h/2-.1,-105.6+d/2+.05,w+.1,.24,.24,0xe8dcc8);b.box(x,h-.3,-105.6,w+.5,.4,d+.5,0xe8dcc8);M.toit(b,x,h+.1,-105.6,w,2.4,d,bl,.4);const n=round(w/2.6);for(let i=0;i<n;i++)for(const y of [1.1,h/2+.7]){const X=x-w/2+w*(i+.5)/n;b.box(X,y-.12,-105.6+d/2+.02,1.5,h/2-1.3,.12,0xffffff);b.box(X,y,-105.6+d/2+.06,1.24,h/2-1.55,.12,0x3a5a9a);b.box(X,y,-105.6+d/2+.1,.08,h/2-1.55,.12,0xffffff);b.box(X,y+(h/2-1.55)*.5,-105.6+d/2+.1,1.24,.08,.12,0xffffff)}};
   aile(-17.5,20,8.4,11);aile(18.5,20,8.4,11);aile(-34.5,13,7.4,9);aile(35.5,13,7.4,9);
   for(const x of [-28,29,-41.6,42.6,-7.6,8.6]){b.box(x,0,-100.6,2.6,9.8,2.4,cr);b.box(x,9.8,-100.6,3,.5,2.8,0xe8dcc8);b.box(x,10.3,-100.6,2.8,1,2.6,bl[1],{tx:.3,tz:.3})}
   b.box(.5,0,-104.6,13.6,11.4,12,cr);b.box(.5,11.4,-104.6,14.2,.6,12.6,0xe8dcc8);
   // Tour.
   b.box(.5,12,-103,7.6,9,7.4,cr);for(const s of [-1,1]){b.box(.5+s*3.6,12,-99.4,.9,9,.9,0xfffaf0);b.box(.5+s*1.3,12.6,-99.24,1,3,.1,0x3a5a9a)}b.box(.5,21,-103,8.6,.7,8.4,0xe8dcc8);b.box(.5,21.7,-103,7.4,2.6,7.2,bl[0],{tx:.7,tz:.7});b.box(.5,24.3,-103,5.4,.3,5.2,0xe8dcc8);b.box(.5,24.6,-103,4.8,1.8,4.6,bl[2],{tx:.1,tz:.1});b.lum(()=>b.cyl(.5,26.2,-103,.3,0,3.4,6,0xffb42a));
   b.at(.5,18.4,-99.2,0,()=>{const P=(r,i,n)=>[r*sin(i/n*TAU),r*cos(i/n*TAU),0];for(let i=0;i<24;i++){b.tri([0,0,.1],P(2,i+1,24),P(2,i,24),0xd8a04a);b.tri([0,0,.16],P(1.75,i+1,24),P(1.75,i,24),0xfffdf4)}for(let i=0;i<12;i++){const a=P(1.5,i,12);b.box(a[0],a[1]-.12,.18,i%3?.07:.13,i%3?.16:.26,.04,C.encre)}b.bar([0,0,.24],[-.72,.62,.24],.13,C.encre);b.bar([0,0,.24],[.5,1.22,.24],.09,C.encre)});
   // Portique, porte et bannières.
   for(const x of [-3.6,-1.4,2.4,4.6])b.cyl(x,.3,-96.7,.34,.3,4,10,0xffffff);b.box(.5,.0,-97.4,10,.3,2.8,0xe8dcc8);b.box(.5,4.3,-97.4,10,.6,3,cr);b.at(.5,4.9,-97.4,0,()=>{b.tri([-5.2,0,1.5],[5.2,0,1.5],[0,2,1.5],cr);b.quad([5.2,0,1.6],[5.2,0,-1.5],[0,2.1,-1.5],[0,2.1,1.6],bl[0]);b.quad([-5.2,0,-1.5],[-5.2,0,1.6],[0,2.1,1.6],[0,2.1,-1.5],bl[2])});
   M.porte(b,.5,.3,-98.5,2.8,3.2,0x8a4a26);k.solid(.5,-104,14,11.2,14);k.solid(-24.5,-105.6,36,11.4,12);k.solid(25.5,-105.6,36,11.4,12);for(const x of [-28,29,-41.6,42.6,-7.6,8.6])k.solid(x,-100.6,2.6,2.4,11);for(const x of [-3.6,-1.4,2.4,4.6])k.round(x,-96.7,.4,4,{clear:1});
   k.floor({x0:-4.5,x1:5.5,z0:-98.8,z1:-96,y0:.3,y1:.3});
   for(const x of [-7.6,8.6])for(const [w,q] of [[2.1,0]]){b.box(x,3.2,-99.2,w,6,.08,0xf07a1c);b.at(x,6.8,-99.12,0,()=>b.etoile(0,0,.04,.82,0xffffff,.03));b.tri([x-w/2,3.2,-99.15],[x,2.3,-99.15],[x+w/2,3.2,-99.15],0xf07a1c)}
   // Statues des anciens champions.
   for(const [x,i] of [[-13,1],[14,0],[-20.5,3],[21.5,6]]){b.box(x,0,-95.4,1.7,1.2,1.7,0xd0c4b8);b.box(x,1.2,-95.4,1.9,.16,1.9,0xf0e6d8);b.box(x,.4,-94.53,.9,.4,.04,0xd8a84a);k.solid(x,-95.4,1.8,1.8,3,0,{clear:1});statue(k,x,1.36,-95.4,i)}
  });
 }
 function dojo(k){const b=k.b,cr=0xf8f0e2,bl=C.bleu;
   b.at(0,0,0,0,()=>{b.box(0,0,-5,23,.7,11,C.pierre[1]);b.box(0,.7,-5.4,20,3.2,8.4,0xf8f0dc);for(let i=0;i<=8;i++)b.box(-10+i*2.5,.7,-1.15,.26,3.2,.2,0x7a4024);for(let i=0;i<8;i++)if(i!==3&&i!==4)for(const q of [1.1,2.3])b.box(-8.75+i*2.5,q,-1.16,2,1,.08,0xfffaf0);b.box(0,.7,-1.2,4.6,2.9,.1,0x5a3020);b.box(0,3.7,-.9,21,.3,.6,0x7a4024);M.toit(b,0,3.9,-5.4,20,3.4,8.4,bl,1.6);b.at(0,4.1,-1,0,()=>{b.tri([-3.4,0,1.2],[3.4,0,1.2],[0,1.9,1.2],0xd89a4a);b.quad([3.7,-.1,1.4],[3.7,-.1,-1.6],[0,2.1,-1.6],[0,2.1,1.4],bl[1]);b.quad([-3.7,-.1,-1.6],[-3.7,-.1,1.4],[0,2.1,1.4],[0,2.1,-1.6],bl[2])});for(let i=0;i<3;i++)b.box(0,0,.7+i*.5,5+i*.6,.68-i*.22,.5,C.pierre[2]);k.solid(0,-5.6,20.4,9,8);k.floor({x0:-11.5,x1:11.5,z0:-1.2,z1:.4,y0:.7,y1:.7});k.floor({x0:-3,x1:3,z0:.4,z1:2.4,y0:.7,y1:0,axe:'z'})});
 }
 function gymnase(k){const b=k.b,cr=0xf8f0e2,bl=C.bleu;
   b.at(0,0,0,0,()=>{b.box(0,0,0,28,6,12,cr);for(let i=0;i<10;i++){const a=i/10*PI,c=(i+1)/10*PI,P=(w,z)=>[-14.6*cos(w),6+3.4*sin(w),z],t=i<2||i>7?0xf08a2a:bl[i%3];b.quad(P(a,6.6),P(c,6.6),P(c,-6.6),P(a,-6.6),t);b.tri(P(a,6.02),[0,6,6.02],P(c,6.02),cr)}b.box(0,1,6.05,20,.3,.2,0xe8dcc8);b.lum(()=>b.box(0,3,6.02,17,2.2,.1,0x58b8d8));for(let i=0;i<=8;i++)b.box(-8.5+i*2.125,3,6.1,.16,2.2,.1,cr);b.box(0,0,6.1,5,2.8,.12,0x2f6a86);b.box(0,2.8,6.6,6,.24,1.4,0xf08a2a);k.solid(0,0,28.4,12.4,9)});
 }
 // Un champion figé dans la pierre : la pose d'affiche de l'athlète, d'une seule couleur.
 const pierreStatue=new THREE.MeshStandardMaterial({color:0xc8c0b4,flatShading:true,roughness:.9});
 function statue(k,x,y,z,id){const f=monde.figure('statue'+id,{athlete:id,adulte:1},null,{n:1}),g=f.geo.clone();g.morphAttributes={};const m=new THREE.Mesh(g,pierreStatue);m.castShadow=true;const [X,Y,Z]=k.b.v([x,y,z]);m.position.set(X,Y,Z);m.rotation.y=-PI/2+.35+atan2(k.b.f[4],k.b.f[3]);m.scale.setScalar(1.05*k.b.f[5]);k.root.add(m)}
 return {pont,escalier,immeuble,arche,abribus,jeux,cascade,etal,terrasse,kiosque,skate,terrains,gradins,camionnette,cabane,sanctuaire,fontaine,fils,labo,cerisier,petales,entrepot,affiche,principal,dojo,gymnase,statue};
})();
