'use strict';
// HISTOIRE, LES INTÉRIEURS. Des pièces ouvertes vers la caméra (côté +z), meublées dans le même mortier que la ville.
// Chaque pièce déclare ses sorties (k.spot {vers:[lieu,x,z,direction]}) et ce qu'on peut y examiner (k.spot {lire:…}).
const interieurs=(()=>{
 const {C,M}=mobilier,{shade,noise,mix,lieu}=monde,{sin,cos,PI,max,min,abs,round,floor,atan2}=Math,TAU=PI*2;
 const nuit=['dedans',{haut:0x14121e,bas:0x1e1a2a,sol:0x14121e,n:0}];
 const dedans=(light,def)=>({...def,interieur:1,heures:{aube:{light,ciel:nuit},matin:{light,ciel:nuit},soir:{light,ciel:nuit}}});
 // Sol et trois murs. trous : [x0,x1] passages dans le mur du fond ; cote : passages [z0,z1] des murs latéraux {o,e}.
 function salle(k,x0,z0,x1,z1,h,{sol=[0xd8a468,0xcc965a,0xe0b078],mur=0xf4e8d2,bas=0xb88050,lattes=1,trous=[],o,e,plinthe=.9,carreaux}={}){
  const b=k.b,W=x1-x0,D=z1-z0;b.box((x0+x1)/2,-.5,(z0+z1)/2,W+.5,.49,D+.3,0x4a3428);
  if(carreaux){const nx=round(W/carreaux),nz=round(D/carreaux);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)b.rect(x0+W*i/nx,z0+D*j/nz,x0+W*(i+1)/nx,z0+D*(j+1)/nz,0,sol[(i+j)%2])}
  else{const n=round(D/.42);for(let j=0;j<n;j++){let x=x0;let i=0;while(x<x1){const w=min(x1-x,2.2+2*noise(j*3.1+i*7.7)),Z=z0+D*j/n;b.rect(x,Z,x+w-.03,Z+D/n-.03,0,sol[floor(noise(i*5+j*2.3)*sol.length)]);x+=w;i++}}b.rect(x0,z0,x1,z1,-.012,shade(sol[0],.6))}
  const pan=(a,c,y,H,wall)=>{b.box((a+c)/2,y,z0-.15,c-a,H,.3,mur,{top:shade(mur,.72)});if(!y&&plinthe){b.box((a+c)/2,0,z0+.02,c-a,plinthe,.07,bas);b.box((a+c)/2,plinthe,z0+.04,c-a,.08,.12,shade(bas,1.25))}if(wall)k.solid((a+c)/2,z0-.15,c-a,.3,h)};
  let x=x0-.3;for(const [a,c,H=2.4] of [...trous].sort((p,q)=>p[0]-q[0])){pan(x,a,0,h,1);pan(a,c,H,h-H);for(const X of [a,c])b.box(X,0,z0,.16,H,.4,shade(bas,.75));b.box((a+c)/2,H-.08,z0,c-a+.16,.16,.4,shade(bas,.75));x=c}pan(x,x1+.3,0,h,1);
  for(const [X,s,g] of [[x0-.15,1,o],[x1+.15,-1,e]]){let z=z0;for(const [a,c] of [...(g||[]),[z1,z1]]){const m=(z+a)/2,L=a-z;if(L>0){b.box(X,0,m,.3,h,L,mur,{top:shade(mur,.72)});if(plinthe)b.box(X+s*.17,0,m,.07,plinthe,L,bas);k.solid(X,m,.3,L,h,0,{clear:1})}z=c;if(a!==z1){b.box(X,2.4,(a+c)/2,.3,h-2.4,c-a,mur);for(const Z of [a,c])b.box(X,0,Z,.4,2.4,.16,shade(bas,.75))}}}
  k.solid((x0+x1)/2,z1+.2,W,.3,1,0,{clear:1});
 }
 // Mobilier. Tout est posé dans le repère courant ; les solides suivent.
 const F={
  fenetre(b,x,y,z,w=2.4,h=1.5,o={}){b.box(x,y-.12,z,w+.3,h+.24,.12,0xa86a3c);b.lum(()=>{b.box(x,y,z+.05,w,h,.05,0x9ad8f6);b.box(x,y,z+.06,w,h*.3,.05,0x8ccc5a);b.box(x-w*.2,y+h*.16,z+.07,w*.24,h*.3,.05,0xf4ead2);b.box(x-w*.2,y+h*.44,z+.075,w*.3,h*.12,.05,0xe8622a);b.box(x+w*.25,y+h*.62,z+.07,w*.3,h*.1,.05,0xffffff)});b.box(x,y,z+.11,.09,h,.05,0xa86a3c);b.box(x,y+h/2,z+.11,w,.08,.05,0xa86a3c);if(o.rideau)for(const s of [-1,1])for(let i=0;i<3;i++)b.box(x+s*(w/2-.02-i*.13),y-.2,z+.17+.03*(i%2),.14,h+.45,.06,shade(o.rideau,i%2?.88:1.05));if(o.rideau)b.box(x,y+h+.22,z+.2,w+.7,.07,.07,0x7a4a2a)},
  livres(k,x,z,w=2,h=2.3,ry=0,seed=1){const b=k.b;b.at(x,0,z,ry,()=>{b.box(0,0,0,w,h,.44,0x8a5430);const n=round(h/.52);for(let j=0;j<n;j++){b.box(0,.1+j*.52,.2,w-.14,.44,.06,0x4a2c1a);let X=-w/2+.12;let i=0;while(X<w/2-.2){const u=.07+.08*noise(i*3+j*7+seed),H=.28+.13*noise(i*7+j*3+seed);if(noise(i*11+j*5+seed)>.1)b.box(X+u/2,.1+j*.52,.23,u-.012,H,.1,[0xe0503a,0x3a7ac8,0xffc23a,0x3a9a6a,0xf4ead6,0x8a5ac0,0xf08a3a][floor(noise(i*5+j+seed)*7)]);X+=u;i++}}k.solid(0,0,w,.5,h)})},
  plante(k,x,z,s=1){const b=k.b;b.at(x,0,z,0,()=>{b.cyl(0,0,0,.24,.34,.5,8,0xf0ead8);b.cyl(0,.44,0,.3,.3,.04,8,0x5a3a26);for(let i=0;i<8;i++){const a=i/8*TAU+.3,h=1.1+.35*noise(i);b.tri([0,.46,0],[.42*cos(a)-.13*sin(a),h*.75,.42*sin(a)+.13*cos(a)],[.62*cos(a),h,.62*sin(a)],i%2?0x4aa03a:0x6cbc44);b.tri([0,.46,0],[.62*cos(a),h,.62*sin(a)],[.42*cos(a)+.13*sin(a),h*.75,.42*sin(a)-.13*cos(a)],i%2?0x3a8a30:0x5aac3c)}},s);k.round(x,z,.34*s,1)},
  tapis(b,x,z,w,d,c,c2=0xf6ecd8){b.box(x,0,z,w,.035,d,c);b.rect(x-w/2+.16,z-d/2+.16,x+w/2-.16,z-d/2+.24,.04,c2);b.rect(x-w/2+.16,z+d/2-.24,x+w/2-.16,z+d/2-.16,.04,c2);b.rect(x-w/2+.16,z-d/2+.16,x-w/2+.24,z+d/2-.16,.04,c2);b.rect(x+w/2-.24,z-d/2+.16,x+w/2-.16,z+d/2-.16,.04,c2)},
  etoileSol(b,x,z,r,y,c){for(let i=0;i<8;i++){const p=j=>{const a=j*PI/4,q=j%2?r*.28:r;return [x+q*sin(a),z-q*cos(a)]};b.flat([[x,z],p(i),p(i+1)],y,i%2?c:shade(c,1.2))}},
  chaise(k,x,z,ry=0,c=0xc07a3c,s=1){const b=k.b;b.at(x,0,z,ry,()=>{b.box(0,.44,0,.5,.07,.48,c);b.box(0,.5,-.22,.5,.56,.06,shade(c,.9));for(const i of [-.2,.2])for(const j of [-.19,.19])b.box(i,0,j,.06,.44,.06,0x3a3f52)},s);k.round(x,z,.26*s,.6,{clear:1})},
  table(k,x,z,w,d,h=.72,c=0xc88a4a,ry=0){const b=k.b;b.at(x,0,z,ry,()=>{b.box(0,h-.08,0,w,.08,d,c);for(const i of [-1,1])for(const j of [-1,1])b.box(i*(w/2-.1),0,j*(d/2-.1),.09,h-.08,.09,shade(c,.75));k.solid(0,0,w,d,h,0,{clear:1})})},
  affiche(b,x,y,z,w,h,fond,dessin){b.box(x,y,z,w,h,.03,fond);b.at(x,y+h/2,z+.02,0,()=>dessin(b))},
  lampe(b,x,y,z,c=0xffe8b0){b.box(x,y,z,.05,.5,.05,0x3a3040);b.lum(()=>b.cyl(x,y-.3,z,.42,.2,.3,8,c,{under:1}))},
  ecran(b,x,y,z,w,h,c=0x3ae0e8,ry=0){b.at(x,y,z,ry,()=>{b.box(0,0,0,w,h,.1,0x26304a);b.lum(()=>{b.box(0,.06,.03,w-.12,h-.12,.05,0x0c3a4a);for(let i=0;i<9;i++){const H=(h-.3)*(.2+.8*noise(i*3+x*7));b.box(-w/2+.2+(w-.4)*i/8,.1,.06,(w-.4)/14,H,.03,i%3?c:0xffc23a)}b.box(0,h*.72,.06,w*.7,.03,.03,0xffffff)})})},
  casier(k,x,z,n,ry=0){const b=k.b;b.at(x,0,z,ry,()=>{for(let i=0;i<n;i++){const X=(i-(n-1)/2)*.52,c=[0x2f6ad0,0xf08a2a][i%2];b.box(X,0,0,.5,2,.5,c);b.box(X,.05,.255,.44,1.88,.02,shade(c,1.18));for(const y of [1.5,1.6,1.7])b.box(X,y,.27,.26,.03,.02,shade(c,.6));b.box(X+.14,.95,.28,.05,.16,.03,0xf0f0f0)}k.solid(0,0,n*.52,.5,2)})},
  sortie(k,x,z,w,vers){k.b.rect(x-w/2,z-.62,x+w/2,z+.1,.02,0xffe9b0);k.b.rect(x-w/2+.08,z-.54,x+w/2-.08,z+.02,.03,0xb86a3a);k.spot({x,z:z+.02,r:.62,vers,porte:1})}
 };
 // ── Chambre. Un peu de tout, une passion nulle part.
 lieu('chambre',dedans('foyer',{sol:()=>0,cam:{dist:9.2,pitch:.46,yaw:0,fov:42,haut:1.1,bx0:-2.4,bx1:3.2,bz0:-1.4,bz1:.4},morceaux:[{x:0,z:0,r:20,make(k){const b=k.b;
  salle(k,-5.2,-4,5.2,3.7,3.3,{mur:0xf6ead0,bas:0xc08a58,e:[[-3.2,-1.7]]});
  F.tapis(b,-.3,.7,4.4,2.7,0x2f5a9a);F.etoileSol(b,-.3,.7,.95,.05,0xffc832);
  // Lit, sous la fenêtre.
  b.box(-3.7,0,-2.35,2,.42,3,0x9a5a30);b.box(-3.7,.42,-2.3,1.9,.2,2.85,0xffffff);b.box(-3.7,.5,-1.75,2,.17,1.75,0xe8502e);b.box(-3.7,.51,-2.62,2.02,.19,.18,0xffffff);b.box(-3.7,.6,-3.35,1.3,.2,.55,0xf2f6ff,{tx:.9,tz:.8});b.box(-3.7,0,-3.93,2.1,1.15,.14,0x8a4c26);k.solid(-3.7,-2.35,2,3,.8,0,{clear:1});
  F.fenetre(b,-1.3,1.15,-3.96,2.3,1.45,{rideau:0xffb04a});
  // Bureau, console de jeu, livres.
  F.table(k,1.35,-3.35,2.3,.95,.8);b.box(1.05,.8,-3.6,1.15,.72,.12,0x20242e);b.lum(()=>{b.box(1.05,.86,-3.53,1.03,.6,.02,0x2a6ad8);b.box(.85,.92,-3.51,.2,.26,.02,0xff7a3a);b.box(1.3,.92,-3.51,.2,.2,.02,0x7ae05a);b.box(1.05,.88,-3.515,1,.07,.02,0x3ab060)});b.box(1.95,.8,-3.4,.42,.12,.34,0x5a4a9a);b.box(1.3,.8,-3.05,.3,.06,.18,0xe8e8f0);b.box(.5,.8,-3.2,.5,.035,.36,0xffffff);b.bar([.4,.86,-3.1],[.62,.86,-3.3],.03,0xf0a020);F.chaise(k,1.25,-2.45,PI);
  F.livres(k,3.4,-3.7,1.3,2.2,0,4);b.blob(3.1,2.42,-3.7,.2,.2,.2,0xf07a2a,3,.05);b.box(3.7,2.2,-3.7,.12,.42,.12,0xffc832);b.box(3.7,2.62,-3.7,.3,.22,.2,0xffc832,{tx:1.3,tz:1.3});
  // Affiches : fusée, vague, note de musique, ballon.
  F.affiche(b,-3.7,1.65,-3.97,1.05,1.3,0x22306a,b=>{b.tri([-.16,-.28,.01],[.16,-.28,.01],[0,.46,.01],0xffffff);b.tri([-.3,-.42,.02],[-.1,-.28,.02],[-.12,-.02,.02],0xe8402a);b.tri([.1,-.28,.02],[.3,-.42,.02],[.12,-.02,.02],0xe8402a);b.tri([.1,-.3,.01],[-.1,-.3,.01],[0,-.56,.01],0xffc832);b.etoile(.34,.4,.01,.1,0xfff0a0,.01)});
  b.at(-5.03,0,0,PI/2,()=>{F.affiche(b,.3,1.5,0,1,1.25,0xffc23a,b=>{b.box(.13,-.3,.01,.06,.72,.01,0x26304a);b.box(-.0,-.36,.01,.28,.18,.01,0x26304a);b.tri([.13,.42,.02],[.36,.12,.02],[.16,.22,.02],0x26304a)});F.affiche(b,1.75,1.35,0,1.15,.85,0x2f9ac8,b=>{b.tri([-.55,-.42,.01],[.55,-.42,.01],[-.1,.3,.01],0xe8f8ff);b.tri([-.3,-.42,.02],[.55,-.42,.02],[.24,.08,.02],0x1a6a9a)})});
  // Des bouts de tout : guitare, palette, longue-vue, planche, ballon.
  b.at(-4.6,0,.9,PI/2-.2,()=>{b.cyl(0,.05,0,.3,.3,.0,3,0xb86a2a);b.box(0,.1,0,.62,.5,.14,0xd8803a,{tx:.8});b.box(0,.55,0,.46,.34,.14,0xd8803a,{tx:.8});b.box(0,.42,.075,.18,.18,.01,0x3a2010);b.box(0,.85,.02,.09,.85,.07,0x5a3018);b.box(0,1.68,.02,.16,.2,.07,0x5a3018)});k.round(-4.6,.9,.35,1.4,{clear:1});
  b.at(4.35,0,.7,-.5,()=>{for(const a of [0,2.1,4.2])b.bar([0,1.05,0],[.42*cos(a),0,.42*sin(a)],.05,0x8a5430);b.bar([-.42,1.02,0],[.5,1.42,0],.17,0x2f5a9a);b.bar([.5,1.42,0],[.62,1.47,0],.21,0xffc832)});k.round(4.35,.7,.4,1.4,{clear:1});
  b.at(-4.6,0,2.4,.4,()=>{b.cyl(0,0,0,.03,.03,1.35,4,0x8a5430);b.box(0,.55,.05,.95,.75,.05,0xfffaf0);b.box(-.2,.8,.08,.26,.26,.02,0xe8502e);b.box(.16,.68,.08,.3,.2,.02,0x3a8ad0);b.tri([-.1,1,.09],[.24,.98,.09],[.1,1.22,.09],0xffc23a);b.bar([-.3,0,.22],[-.1,1,.02],.04,0x8a5430);b.bar([.3,0,.22],[.1,1,.02],.04,0x8a5430)});k.round(-4.6,2.4,.4,1.2,{clear:1});
  b.blob(2.35,.24,1.75,.24,.24,.24,0xf0802a,3,.02,[0xd8601a,0xf0802a,0xff9a3a]);k.round(2.35,1.75,.22,.4,{clear:1});b.at(4.9,0,-.7,PI/2,()=>{b.box(0,.12,0,.3,1.25,.07,0x3aa87a,{tx:.8});b.box(0,.3,.06,.24,.1,.07,0xf4f0ea);b.box(0,1,.06,.24,.1,.07,0xf4f0ea)});
  b.box(-2.35,0,-3.5,.62,.55,.6,0xb87a44);b.box(-2.35,.55,-3.5,.2,.32,.2,0x3a7ac8,{tx:.6,tz:.6});b.lum(()=>b.cyl(-2.35,.82,-3.5,.2,.12,.22,8,0xffe8a0));k.solid(-2.35,-3.5,.6,.6,.9,0,{clear:1});
  // Armoire à miroir : c'est là qu'on se change.
  b.at(4.86,0,2.3,-PI/2,()=>{b.box(0,0,0,1.6,2.4,.6,0xb0703c);b.box(-.39,.1,.31,.72,2.1,.03,0xc8864c);b.box(.39,.14,.31,.72,2.02,.03,0x9a5a30);b.lum(()=>b.box(.39,.2,.33,.6,1.9,.02,0xb8dcf0));k.solid(0,0,1.6,.6,2.4,0,{clear:1})});
  // Palier et marches qui descendent.
  for(let i=0;i<7;i++)b.box(5.65+i*.42,-.5-i*.26,-2.45,.42,.5,1.5,i%2?0xc08850:0xb07a44);b.box(6.9,-2.6,-3.35,3.4,5.9,.3,0xf0e2c6);b.bar([5.4,.9,-1.72],[8.4,-.95,-1.72],.1,0x8a4c26);for(let i=0;i<5;i++)b.box(5.6+i*.62,-.1-i*.38,-1.72,.07,.95,.07,0x9a5a30);
  k.floor({x0:5.2,x1:8.4,z0:-3.2,z1:-1.7,y0:0,y1:-1.85,axe:'x',creux:1});k.solid(6.8,-3.4,3.4,.3,3);k.solid(6.8,-1.58,3.2,.2,3,0,{clear:1});k.spot({x:7.3,z:-2.45,r:.9,vers:['palier',-3.7,-1.2,-PI/2]});
  k.spot({x:4.2,z:2.2,r:.95,y:1.5,id:'armoire'});
  for(const [x,z,id,y] of [[1.2,-2.7,'console',1.2],[-3.9,.9,'guitare',1.2],[-3.9,2.3,'chevalet',1.2],[3.7,.9,'telescope',1.4],[2.35,1.75,'ballon',.6],[3.3,-3,'livres',1.5],[-1.3,-3.3,'fenetre',1.8],[-4,-.4,'affiches',2]])k.spot({x,z,r:.85,y,lire:'chambre_'+id});
 }}]}));
 // ── Rez-de-chaussée : salon, cuisine, entrée.
 lieu('foyer',dedans('foyer',{sol:()=>0,cam:{dist:10.4,pitch:.44,yaw:0,fov:42,haut:1.1,bx0:-3.6,bx1:3.8,bz0:-1.6,bz1:1.4},morceaux:[{x:0,z:0,r:20,make(k){const b=k.b;
  salle(k,-8,-4.8,8,4.4,3.3,{mur:0xf8ecd4,bas:0xc08a58,o:[[2,3.3]]});b.rect(3.1,-4.8,8,4.4,.012,0xece2d2);for(let i=0;i<6;i++)for(let j=0;j<11;j++)if((i+j)%2)b.rect(3.1+i*.817,-4.8+j*.836,3.1+(i+1)*.817,-4.8+(j+1)*.836,.02,0xd8e4ea);
  // Escalier le long du fond.
  for(let i=0;i<8;i++)b.box(-2.4+i*.46,0,-4.1,.47,.24+i*.24,1.35,i%2?0xc08850:0xb07a44);b.bar([-2.7,1,-3.42],[1.1,2.95,-3.42],.1,0x8a4c26);for(let i=0;i<7;i++)b.box(-2.5+i*.56,.2+i*.29,-3.42,.07,.95,.07,0x9a5a30);k.floor({x0:-2.7,x1:1.3,z0:-4.8,z1:-3.4,y0:0,y1:2,axe:'x'});k.solid(-.3,-3.36,2.9,.14,3,0,{clear:1});k.spot({x:.95,z:-4.1,r:.62,vers:['palier',5,.3,PI]});
  // Salon.
  F.tapis(b,-5,.6,4,3,0x3a8a7a);b.box(-5,0,2.15,3,.45,.95,0xe8793a);b.box(-5,.45,2.5,3,.6,.3,0xd8682a);for(const s of [-1,1])b.box(-5+s*1.5,0,2.15,.3,.72,.95,0xd8682a);for(const s of [-.6,.6])b.box(-5+s,.45,2.3,.5,.4,.16,0xffd04a,{tx:.9});k.solid(-5,2.2,3.3,1,1,0,{clear:1});F.table(k,-5,.65,1.5,.8,.42);b.box(-5.2,.42,.6,.36,.05,.46,0x3a7ac8);b.cyl(-4.6,.42,.75,.09,.11,.16,7,0xffffff);
  b.box(-5,0,-4.35,2.6,.55,.6,0xb0703c);b.box(-5,.6,-4.4,1.9,1.1,.14,0x20242e);b.lum(()=>{b.box(-5,.66,-4.32,1.76,.96,.02,0x58b8e8);b.box(-5,.66,-4.31,1.76,.3,.02,0x58b048);b.box(-5.2,.9,-4.3,.18,.42,.02,0xffffff);b.box(-4.7,.86,-4.3,.18,.4,.02,0xe8402a)});k.solid(-5,-4.35,2.6,.6,1.8);
  F.livres(k,-7.3,-4.5,1.2,2.2,0,9);F.plante(k,-7.4,-2.4,1.1);F.plante(k,2.3,-4.3,1);F.fenetre(b,-7.86,1.1,0,0,0);b.at(-7.96,0,.4,PI/2,()=>F.fenetre(b,0,1.05,0,2.2,1.4,{rideau:0x8ac0e8}));
  // Photos de famille.
  for(const [x,y,w,h] of [[-2.6,1.5,.6,.75],[-3.3,1.65,.5,.5]])F.affiche(b,x,y,-4.77,w,h,0x9a5a30,b=>{b.box(0,-h/2+.06,0,w-.12,h-.12,.02,0xa8dcf0);b.box(-.08,-h/2+.06,.02,.16,h*.42,.02,0xe8502e);b.box(.1,-h/2+.06,.02,.12,h*.3,.02,0x2f6ad0);b.box(-.08,-h/2+.06+h*.42,.02,.12,.12,.02,0xf0c8a0);b.box(.1,-h/2+.06+h*.3,.02,.1,.1,.02,0xf0c8a0)});
  // Cuisine : plan de travail, réfrigérateur, fenêtre, table du petit-déjeuner.
  b.box(5.2,0,-4.4,3.8,.9,.75,0xf4efe4);b.box(5.2,.9,-4.4,3.9,.08,.82,0xc88a4a);for(let i=0;i<4;i++){b.box(3.8+i*.94,.12,-4.015,.84,.68,.02,0xe0885a);b.box(3.8+i*.94,.66,-3.99,.3,.04,.03,0xffffff)}b.box(4.2,.98,-4.4,.8,.04,.5,0x3a4050);b.cyl(4.2,1.02,-4.4,.22,.26,.24,8,0xe8402a);b.box(5.8,.96,-4.4,.8,.04,.45,0xa8c0cc);b.bar([5.8,1,-4.6],[5.8,1.3,-4.45],.05,0xd8e0e4);k.solid(5.2,-4.4,3.9,.8,1.2);
  F.fenetre(b,5.8,1.35,-4.76,1.7,1.15);b.box(4,1.75,-4.6,1.4,.75,.4,0xe0885a);b.box(7.55,0,-4.35,.85,2,.8,0xbfe0e8);b.box(7.55,1.22,-3.94,.8,.03,.02,0x6a98a8);b.box(7.25,1.35,-3.92,.05,.4,.05,0xffffff);for(const [i,c] of [[0,0xffc23a],[1,0xe8402a],[2,0x4aa04a]])b.box(7.45+i*.16,1.5-.12*i,-3.94,.11,.11,.02,c);k.solid(7.55,-4.35,.85,.8,2);
  F.table(k,5.4,-.6,2.3,1.35,.74,0xd8985a);for(const s of [-1,1]){F.chaise(k,5.4+s*.55,-1.6,0,0xc07a3c);F.chaise(k,5.4+s*.55,.45,PI,0xc07a3c)}for(const s of [-.55,.55]){b.cyl(5.4+s,.74,-.3,.2,.22,.03,9,0xffffff);b.cyl(5.4+s,.77,-.3,.12,.15,.06,8,s>0?0xffd84a:0xe8a050)}b.cyl(5.4,.74,-.7,.15,.19,.13,9,0x3a8ad0);b.blob(5.4,.92,-.7,.16,.1,.14,0xe8402a,2,.2);b.cyl(5.85,.74,-.75,.07,.08,.22,7,0xfff4e0);F.lampe(b,5.4,2.8,-.6);F.lampe(b,-5,2.8,.6);
  // Entrée : marche, tapis, chaussures, porte-parapluies.
  F.sortie(k,0,4.34,1.7,['residentiel',-62,112.4,-PI/2]);b.box(-1.75,0,3.9,1.2,.9,.45,0xb0703c);for(const [i,c] of [[0,0xe8402a],[1,0x2f6ad0],[2,0xffffff]])b.box(-2.1+i*.35,.9,3.9,.22,.12,.34,c);k.solid(-1.75,3.9,1.2,.45,1,0,{clear:1});b.cyl(1.4,0,3.9,.16,.2,.6,8,0x3a4a6a);b.bar([1.4,.3,3.9],[1.55,1.1,3.95],.05,0xe8502e);b.bar([1.35,.3,3.9],[1.25,1.05,3.85],.05,0x3a9ad0);k.round(1.4,3.9,.2,.9,{clear:1});
  k.spot({x:-8,z:2.65,r:.7,vers:['residentiel',-62,100,PI/2],porte:1});b.box(-9,0,2.65,.1,2.4,1.8,0x8ad060);k.spot({x:-3,z:-3.9,r:.9,y:2,lire:'foyer_photos'});k.spot({x:7.3,z:-3.4,r:.8,y:1.8,lire:'foyer_frigo'});k.spot({x:-5,z:-3.6,r:.9,y:1.6,lire:'foyer_tele'});
 }}]}));
 // ── Laboratoire. Grande machine circulaire au centre ; la salle d'essai est derrière.
 lieu('labo',dedans('labo',{sol:()=>0,cam:{dist:12,pitch:.42,yaw:0,fov:42,haut:1.3,bx0:-5,bx1:5,bz0:-4,bz1:4},morceaux:[{x:0,z:0,r:20,make(k){const b=k.b,cr=0xf2ece0,am=0xf08a2a;
  salle(k,-11,-9,11,7.4,4.4,{mur:cr,bas:0xd8d0c0,sol:[0xe6eaee,0xd4dce4],carreaux:1.3,trous:[[5.6,7.6]]});
  for(const s of [-1,1]){b.at(s*11,0,-9,0,()=>{b.quad([-s*4,0,.02],[0,0,4],[0,4.4,4],[-s*4,4.4,.02],cr);b.quad([0,0,4],[-s*4,0,.02],[-s*4,4.4,.02],[0,4.4,4],cr)});b.at(s*9,0,-7,-s*PI/4,()=>k.solid(0,-.1,5.7,.3,4));for(const z of [-2.6,1.4,5]){b.at(s*10.96,0,z,-s*PI/2,()=>{b.box(0,1.05,0,2.7,2.1,.1,0x2a4a5a);b.lum(()=>b.box(0,1.15,.05,2.5,1.9,.04,0x48c8dc));b.box(0,1.15,.08,.08,1.9,.05,0x2a4a5a)})}}
  b.box(0,4.1,-8.95,22,.3,.2,am);b.lum(()=>b.etoile(0,3.55,-8.9,.5,0xffd23a,.1));
  // Grand cercle au sol, cÂbles, machine.
  b.disc(0,-1.4,4.4,.02,0xc4d0da,28);b.ring(0,-1.4,4.1,4.4,.03,am,28);b.lum(()=>b.ring(0,-1.4,3.3,3.4,.035,0x4ae8f0,28));
  for(const [a,L] of [[.4,7],[2.7,7.4],[3.6,6]]){let p=[3*cos(a),.07,-1.4-3*sin(a)];for(let i=1;i<=6;i++){const q=[(3+L*i/9)*cos(a+.05*sin(i*2)),.07,-1.4-(3+L*i/9)*sin(a+.05*sin(i*2))*.8];b.bar(p,q,.15,i%2?0x3a4458:0x465068);p=q}}
  b.cyl(0,0,-1.4,2.1,1.9,.22,20,0xb8c4d0);b.cyl(0,.22,-1.4,1.7,1.7,.03,20,0x5ae0ea);for(const s of [-1,1]){b.box(s*2.5,0,-1.4,.9,1.7,1.3,cr,{tx:.7,tz:.8});b.box(s*2.5,.2,-.72,.6,.2,.06,am);b.lum(()=>b.box(s*2.5,1.1,-.86,.34,.4,.05,0x58f0f8));k.solid(s*2.5,-1.4,.9,1.3,3)}
  // L'anneau debout, que la cinématique fait tourner.
  k.lieu.anneau=k.live(0,2.35,-1.4,b=>{const N=20;for(let i=0;i<N;i++){const a=i/N*TAU,c=(i+1)/N*TAU,P=(r,w,z)=>[r*cos(w),r*sin(w),z],col=i%5===0?am:cr;for(const z of [.24,-.24]){const q=[P(1.95,a,z),P(2.4,a,z),P(2.4,c,z),P(1.95,c,z)];z>0?b.quad(...q,col):b.quad(q[1],q[0],q[3],q[2],col)}b.quad(P(2.4,a,.24),P(2.4,a,-.24),P(2.4,c,-.24),P(2.4,c,.24),shade(col,.85));b.lum(()=>b.quad(P(1.95,a,-.24),P(1.95,a,.24),P(1.95,c,.24),P(1.95,c,-.24),i%2?0x4ae8f0:0x2ab0c8))}},(o,t)=>{o.rotation.z=t*(k.lieu.tour??.12)},60);
  // Mur du fond : écran principal posé par la cinématique, deux tubes, consoles.
  b.box(0,1.15,-8.86,5.4,2.05,.16,0x2a3448);for(const s of [-1,1])F.ecran(b,s*3.7,1.5,-8.8,1.5,1.2,s>0?0x7af08a:0x58d8ff);b.box(-.2,0,-8.2,5,.95,.8,cr);b.box(-.2,.95,-8.15,5,.08,1,0xc8d2dc);for(let i=0;i<14;i++)b.lum(()=>b.box(-2.3+i*.32,1.03,-8+.18*(i%2),.12,.04,.1,[0xff6a4a,0xffc832,0x5af0a0,0x58d8ff][i%4]));k.solid(-.2,-8.2,5,.9,1.2);
  // Échantillons de Spark : neuf bocaux, neuf couleurs.
  b.at(-8.7,0,-3.2,PI/2,()=>{b.box(0,0,0,4.6,.95,.8,cr);b.box(0,.95,0,4.7,.08,.9,0xc8d2dc);[0x4aa8ff,0xe8f0ff,0x52e07a,0xd8a45a,0xff9a3a,0xff4a4a,0xffc832,0x30d8e8,0xb07aff].forEach((c,i)=>{const x=-2+i*.5;b.cyl(x,1.03,0,.17,.17,.06,8,0x3a4458);b.lum(()=>{b.etoile(x,1.32,0,.17,c,.1);b.etoile(x,1.32,-.01,.17,c,-.1)});b.cyl(x,1.62,0,.17,.1,.1,8,0x3a4458)});k.solid(0,0,4.6,.9,1.4,0,{clear:1})});
  F.livres(k,-9.5,2.4,2.2,2.6,PI/2,3);F.livres(k,-9.5,5,2.2,2.6,PI/2,8);F.plante(k,-8.6,6.6,1.2);F.plante(k,8.8,6.6,1.2);F.plante(k,3.6,-8.3,1);
  // Bureau du docteur, tasse oubliée, papiers, photos d'anciens chercheurs.
  F.table(k,8.4,1.4,1.3,3,.8,0xd8985a);F.ecran(b,8.7,.85,.9,.9,.62,0x58d8ff,-PI/2);F.ecran(b,8.7,.85,1.9,.9,.62,0xffc832,-PI/2);for(let i=0;i<7;i++)b.at(8.1,.8+i*.012,.5+i*.3,noise(i)*2,()=>b.box(0,0,0,.34,.012,.46,0xfffdf4));b.cyl(8.15,.8,2.6,.08,.1,.17,7,0xe8502e);F.chaise(k,7.2,1.4,PI/2,0x3a7ac8);
  for(let i=0;i<4;i++)F.affiche(b,8.7+(i%2)*.72,1.35+floor(i/2)*.85,-8.92,.6,.7,0x8a5a34,b=>{b.box(0,-.29,0,.48,.58,.02,0xe8dcc0);b.box(0,-.29,.02,.3,.24,.02,[0xffffff,0x6a88a8,0xf0f0f0,0x8a6a9a][i]);b.box(0,-.05,.02,.17,.2,.02,[0xe8b890,0xb07a50,0xf0c8a0,0x8a5a3a][i]);b.box(0,.12,.03,.2,.09,.02,[0x5a5a62,0x2a2024,0xd8d8dc,0x3a2a1a][i])});
  b.at(8.6,0,-5.2,0,()=>{for(const s of [-.55,.55]){b.cyl(s,0,0,.42,.42,.3,10,0x3a4458);b.lum(()=>b.cyl(s,.3,0,.32,.32,1.7,10,s>0?0x8af0a8:0x8ad8ff));b.cyl(s,2,0,.42,.3,.3,10,0x3a4458)}k.solid(0,0,2,.9,2.2)});
  F.sortie(k,0,7.34,2.2,['labo_accueil',0,-3.4,-PI/2]);
  k.spot({x:-7.8,z:-3.2,r:1.2,y:1.8,lire:'labo_bocaux'});k.spot({x:8.6,z:-8,r:1,y:2,lire:'labo_photos'});k.spot({x:7,z:2.6,r:.8,y:1.3,lire:'labo_tasse'});k.sound('labo',0,-1.4,12,.8);k.spot({x:6.6,z:-8.9,r:.7,id:'essai'});b.box(6.6,0,-10,2,2.4,.1,0x9ae8f4);
 }}]}));
 // ── Salle d'essai, derrière le laboratoire.
 lieu('essai',dedans('labo',{sol:()=>0,cam:{dist:12,pitch:.36,yaw:0,fov:42,haut:1.3,bx0:-4,bx1:4,bz0:-3,bz1:3},morceaux:[{x:0,z:0,r:20,make(k){const b=k.b;
  b.at(0,0,7.4,0,()=>{salle(k,-8.5,-14.5,8.5,-.0,4.4,{mur:0xdce6ec,bas:0x5a7a92,sol:[0x9cb4c4,0x8ca6b8],carreaux:1.7});for(let i=0;i<5;i++)b.lum(()=>b.box(-6.8+i*3.4,3.5,-14.3,2.2,.18,.08,0xd0f4ff));for(const x of [-5.5,5.5])F.ecran(b,x,1.4,-14.3,2.4,1.4,0x58d8ff);b.disc(0,-7.4,4.6,.02,0xc8d8e2,24);b.lum(()=>b.ring(0,-7.4,4.4,4.55,.03,0x4ae8f0,24));F.etoileSol(b,0,-7.4,2.2,.03,0xf08a2a);for(const s of [-1,1]){b.box(s*7.6,0,-12,1.1,.5,3,0x3a7ac8);b.box(s*7.6,.5,-12,1.1,.12,3,0x58a0e0);k.solid(s*7.6,-12,1.1,3,.8)}});F.sortie(k,0,7.34,2.2,['labo',6.6,-7.6,-PI/2]);
 }}]}));
 // ── Boutique de vêtements.
 lieu('boutique',dedans('foyer',{sol:()=>0,cam:{dist:9.6,pitch:.44,yaw:0,fov:42,haut:1.1,bx0:-2.6,bx1:2.6,bz0:-1.4,bz1:1.4},morceaux:[{x:0,z:0,r:20,make(k){const b=k.b;
  salle(k,-6.4,-4.4,6.4,4.2,3.4,{mur:0xfaeedd,bas:0x3a8a8a,sol:[0xe0b078,0xd8a468,0xe8bc88]});F.tapis(b,0,.8,4.6,3,0xe8604a);b.box(0,2.9,-4.3,12.8,.3,.1,0xff8a3a);
  const portant=(x,z,ry,seed)=>b.at(x,0,z,ry,()=>{for(const s of [-1,1])b.box(s*1.1,0,0,.07,1.5,.07,0x3a4050);b.box(0,1.5,0,2.3,.06,.06,0x3a4050);for(let i=0;i<8;i++){const c=[0xe8502e,0x2f6ad0,0xffc23a,0x3aa878,0xf4f0ea,0x7a5ac0,0xf07ab0][floor(noise(i+seed)*7)];b.box(-.92+i*.26,.72,0,.14,.74,.5,c,{tz:.75})}k.solid(0,0,2.4,.6,1.6,0,{clear:1})});
  portant(-4.4,-.4,PI/2,1);portant(4.4,-.4,PI/2,9);portant(-3.6,-3.6,0,21);
  const etagere=(x,seed)=>{b.box(x,0,-4.1,2.2,2.5,.5,0xc88a4a);for(let j=0;j<4;j++){b.box(x,.14+j*.6,-3.88,2.04,.5,.08,0x7a4a2a);for(let i=0;i<4;i++)b.box(x-.75+i*.5,.14+j*.6,-3.85,.4,.2+.12*noise(i+j*3+seed),.3,[0xe8502e,0x2f6ad0,0xffc23a,0xf4f0ea,0x3aa878][floor(noise(i*3+j+seed)*5)])}k.solid(x,-4.1,2.2,.5,2.5)};etagere(-.7,2);
  b.box(3.6,0,-3,2.6,1,.8,0xb0703c);b.box(3.6,1,-3,2.7,.08,.9,0xf0dcb8);b.box(4.3,1.08,-3,.5,.3,.4,0x3a4050);k.solid(3.6,-3,2.7,.9,1.2,0,{clear:1});
  for(const [x,c,d] of [[-5.4,0xe8502e,0x26346a],[5.4,0xffc23a,0x3a7a5a]]){b.cyl(x,0,2.6,.36,.36,.1,9,0xd8c8b0);b.box(x,.1,2.6,.12,.6,.12,0xa88a68);b.box(x,.6,2.6,.42,.4,.28,d);b.box(x,.95,2.6,.52,.62,.32,c,{tx:.86});b.box(x,1.6,2.6,.24,.3,.24,0xf0e4d0);k.round(x,2.6,.4,2,{clear:1})}
  b.at(6.2,0,1.2,-PI/2,()=>{b.box(0,.1,0,1.3,2.3,.1,0xb0703c);b.lum(()=>b.box(0,.2,.05,1.1,2.1,.03,0xc4e4f4))});F.plante(k,-5.8,-3.8,1);F.lampe(b,0,2.9,.8);F.lampe(b,-3.6,2.9,-1.4);F.lampe(b,3.6,2.9,-1.4);
  F.sortie(k,0,4.14,1.7,['centre',-66,-10.4,-PI/2]);k.spot({x:5.5,z:1.2,r:.9,y:1.6,id:'miroir'});
 }}]}));
 // ── Seichō Academy : le couloir et ses salles.
 lieu('ecole',dedans('foyer',{sol:()=>0,cam:{dist:11.4,pitch:.46,yaw:0,fov:43,haut:1.2,bz0:-5.6,bz1:2},
  vues:[{x0:-8,x1:8,z0:-12,z1:7,dist:12.4,pitch:.38,bx0:-2.4,bx1:2.4,haut:1.8,bz0:-5,bz1:2.4},{x0:-51,x1:-41.2,z0:-12,z1:0,bx0:-47.6,bx1:-44.4,bz0:-6,bz1:0},{x0:-41,x1:-24.2,z0:-12,z1:0,bx0:-36,bx1:-29,bz0:-6,bz1:0},{x0:-24,x1:-8.2,z0:-12,z1:0,bx0:-19,bx1:-13,bz0:-6,bz1:0},{x0:8.2,x1:18.2,z0:-12,z1:0,bx0:11.6,bx1:15,bz0:-6,bz1:0},{x0:18.4,x1:38,z0:-12,z1:0,bx0:23,bx1:33,bz0:-6,bz1:0}],
  morceaux:[{x:0,z:0,r:20,make(k){const b=k.b,mu=0xf8eedc;
   // Couloir d'un bout à l'autre, hall au milieu.
   salle(k,-50,-11,38,4.6,3.4,{mur:mu,bas:0xe0a060,sol:[0xe6c89a,0xdcbc8a],carreaux:1.6,plinthe:1});
   // Cloisons vitrées entre le couloir et les salles : allège basse, cadre fin, on voit tout.
   const cloison=(x0,x1,portes)=>{let x=x0;for(const [a,c] of [...portes,[x1,x1]]){const L=a-x,m=(x+a)/2;if(L>0){b.box(m,0,-.1,L,.8,.2,mu,{top:0xe0a060});b.box(m,2.5,-.1,L,.14,.2,0xc8823e);const n=max(1,round(L/1.9));for(let i=0;i<=n;i++)b.box(x+L*i/n,.8,-.1,.09,1.7,.14,0xc8823e);k.solid(m,-.1,L,.24,3,0,{clear:1})}if(a!==x1){b.box((a+c)/2,2.5,-.1,c-a,.14,.2,0xc8823e);for(const X of [a,c])b.box(X,0,-.1,.13,2.5,.26,0xa8622e)}x=c}};
   cloison(-50,-8,[[-46.8,-45.2],[-33.6,-32],[-13.2,-11.6]]);cloison(8,38,[[12.2,13.8],[25.2,27.6]]);
   for(const x of [-41,-24,-8,8,18.3]){b.box(x,0,-5.5,.24,3.4,11,mu,{top:0xe0a060});k.solid(x,-5.5,.24,11,3.4,0,{clear:1})}
   // Hall : étoile, trophées, panneau, escalier d'honneur.
   b.disc(0,-1,4.6,.02,0xf4e4c4,26);b.ring(0,-1,4.3,4.6,.03,0xc8823e,26);F.etoileSol(b,0,-1,3.6,.035,0xf0a83a);
   for(let i=0;i<7;i++)b.box(0,0,-10.4+i*.42,7.2,1.75-i*.25,.44,i%2?0xf0e2c8:0xe4d2b2,{top:0xe8502e});k.solid(0,-9.4,7.2,2.6,3);k.spot({x:0,z:-7.7,r:1,vers:['etage',-17,2,0]});b.lum(()=>{b.box(0,1.9,-10.86,5.4,1.3,.1,0x9ad8f6);b.etoile(0,2.55,-10.7,.6,0xffffff,.08)});for(const x of [-3.9,3.9]){b.cyl(x,0,-7,.34,.3,3.4,10,0xfffaf0);k.round(x,-7,.36,4,{clear:1})}
   for(const s of [-1,1]){b.box(s*6.2,0,-10.2,2.6,2.3,.8,0xa8622e);b.lum(()=>b.box(s*6.2,.7,-9.82,2.3,1.4,.05,0xffe8b0));for(let i=0;i<4;i++){const X=s*6.2-.84+i*.56;b.cyl(X,.75,-9.7,.1,.05,.2,6,0xd8a030);b.cyl(X,.95,-9.7,.06,.17,.28,7,0xffc832)}k.solid(s*6.2,-10.2,2.6,.9,2.4)}
   b.box(-6.6,.9,-.3,2,1.4,.1,0xc8823e);for(let i=0;i<8;i++)b.box(-7.3+(i%4)*.46,1.05+.6*floor(i/4),-.23,.36,.46,.02,[0xfffdf4,0xffe08a,0xa8dcf0,0xffc0c8][i%4]);F.plante(k,-6.8,3.6,1.2);F.plante(k,6.8,3.6,1.2);F.plante(k,-4.8,-6,1);F.plante(k,4.8,-6,1);
   for(const x of [-47,-38,-29,-20,20,29])F.casier(k,x,-10.7,0);
   // Vestiaires.
   F.casier(k,-45.5,-10.6,14);F.casier(k,-49.6,-6,8,PI/2);b.box(-45.5,0,-6,3.6,.45,.7,0xc07a3c);k.solid(-45.5,-6,3.6,.7,.5,0,{clear:1});b.at(-41.2,0,-5,-PI/2,()=>{b.box(0,.1,0,1.8,2.3,.1,0xa8622e);b.lum(()=>b.box(0,.2,.05,1.6,2.1,.03,0xc4e4f4))});k.spot({x:-42,z:-5,r:1,y:1.6,id:'miroir'});
   // Bibliothèque.
   for(let i=0;i<5;i++)F.livres(k,-39.2+i*3.3,-10.7,3,2.9,0,i*7+2);for(const x of [-37.6,-30.4])F.livres(k,x,-6.7,3.4,1.9,0,x);for(const x of [-36,-29]){F.table(k,x,-3.2,2.6,1.3,.74);F.chaise(k,x-.7,-2.1,PI);F.chaise(k,x+.7,-4.3,0);b.box(x,.74,-3.2,.4,.06,.3,0x3a7ac8);b.lum(()=>b.cyl(x+.9,1.05,-3.3,.2,.1,.2,7,0xffe8a0));b.box(x+.9,.74,-3.3,.06,.32,.06,0x3a4050)}k.spot({x:-33,z:-9.8,r:1.2,y:1.8,lire:'ecole_livres'});
   // Salle de classe : tableau, bureaux face au fond.
   b.box(-16,.95,-10.86,6,1.7,.12,0x8a5430);b.box(-16,1.03,-10.8,5.8,1.54,.05,0x2a6a4a);b.at(-16,1.8,-10.74,0,()=>{b.etoile(-1.6,0,.0,.45,0xf4fff0,.01);b.bar([-.7,.2,0],[.6,.4,0],.04,0xf4fff0);b.bar([-.7,0,0],[1.1,.05,0],.04,0xf4fff0);b.bar([-.7,-.22,0],[.3,-.25,0],.04,0xf4fff0);for(let i=0;i<9;i++)b.bar([1.7+.4*cos(i*.7),.4*sin(i*.7),0],[1.7+.4*cos(i*.7+.7),.4*sin(i*.7+.7),0],.04,0xffe08a)});F.table(k,-11.4,-8.8,1.8,.9,.85);b.box(-11.4,.85,-8.8,.5,.1,.36,0xe8502e);
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=-20.6+i*2.5,z=-6.9+j*2;F.table(k,x,z,1.05,.62,.68,0xd8a060);F.chaise(k,x,z+.72,PI,0x4a7ab0,.92);if((i+j)%2)b.box(x-.2,.68,z,.34,.06,.26,[0xe8502e,0x3a7ac8,0xffc23a][(i+j)%3])}
   // Infirmerie.
   for(const z of [-9.3,-6.4]){b.box(16.6,0,z,2.4,.5,1.1,0xd8e4ea);b.box(16.6,.5,z,2.4,.16,1.05,0xffffff);b.box(17.5,.66,z,.5,.14,.8,0xc4e8f4);k.solid(16.6,z,2.4,1.1,.8,0,{clear:1})}b.box(14.9,.4,-7.85,.06,1.7,2,0xbfe4d8);b.box(10.2,0,-10.5,2.6,2.1,.6,0xffffff);b.box(10.2,1.3,-10.18,.66,.2,.03,0xe8402a);b.box(10.2,1.07,-10.18,.2,.66,.03,0xe8402a);k.solid(10.2,-10.5,2.6,.7,2.2);F.table(k,10,-5,1.6,.9,.76);F.chaise(k,10,-6,0,0xffffff);F.plante(k,8.7,-1.2,1);
   // Cafétéria : comptoir, plats, longues tables.
   b.box(28,0,-9.4,14,1,1,0xf0e4d0);b.box(28,1,-9.4,14.2,.08,1.15,0xc88a4a);for(let i=0;i<12;i++){b.cyl(22+i*1.1,1.08,-9.3,.24,.27,.06,9,0xffffff);b.blob(22+i*1.1,1.22,-9.3,.17,.1,.17,[0xf0b040,0xe8502e,0x6ab040,0xfff0d0][i%4],i,.2)}k.solid(28,-9.4,14.2,1.2,1.3,0,{clear:1});b.lum(()=>{for(let i=0;i<4;i++)b.box(22.8+i*3.5,2.2,-10.86,2.8,.8,.05,[0xffd88a,0xffc0a0,0xc8f0b0,0xffe8b0][i])});for(let i=0;i<4;i++){b.blob(22.8+i*3.5,2.55,-10.7,.4,.24,.1,[0xe8502e,0xf0a030,0x5aa040,0xc07a3c][i],i,.2)}
   for(const x of [21.6,27,32.4])for(const z of [-6.4,-3])  {F.table(k,x+1,z,3.6,1,.74,0xe0a868);for(const s of [-1,0,1])for(const q of [-1,1])F.chaise(k,x+1+s*1.15,z+q*.86,q>0?PI:0,[0xf08a2a,0x3a8ac8][(s+3)%2],.92);b.cyl(x+.5,.74,z,.22,.24,.03,9,0xffffff);b.blob(x+.5,.82,z,.15,.08,.15,0xf0b040,x,.2)}F.plante(k,37.2,-1,1.1);
   for(const x of [-44,-26,-19,15,24,34])b.box(x,2.9,4.4,1.4,.02,.02,0xffffff);
   k.spot({x:0,z:4.4,r:.8,vers:['academie',0,23,-PI/2],porte:1});b.rect(-1.6,3.9,1.6,4.7,.03,0xb86a3a);b.rect(-1.5,4,1.5,4.6,.04,0xe0884a);
   k.spot({x:-6.6,z:.9,r:1,y:1.9,lire:'ecole_panneau'});k.spot({x:6.2,z:-9,r:1.2,y:2,lire:'ecole_trophees'});k.sound('ecole',0,0,50,.7);
  }}]}));
 // ── Gymnase : parquet de basket, ring, gradins.
 lieu('gymnase',dedans('foyer',{sol:()=>0,cam:{dist:13,pitch:.38,yaw:0,fov:44,haut:1.5,bx0:-13,bx1:13,bz0:-4,bz1:3},morceaux:[{x:0,z:0,r:24,make(k){const b=k.b;
  salle(k,-20,-10,20,8,5.4,{mur:0xf0ece0,bas:0x2f6ad0,sol:[0xe8b070,0xe0a462,0xf0bc80],plinthe:1.6});
  b.rect(-18,-6,4,6,.012,0xd88a48);M.lignes(b,-7,0,22,12,.02);b.rect(-7.05,-6,-6.95,6,.02,0xffffff);b.ring(-7,0,1.8,1.9,.02,0xffffff);for(const s of [-1,1]){b.rect(-7+s*9-2,-1.8,-7+s*9+2,1.8,.02,0x2f6ad0);b.ring(-7+s*10,0,4.6,4.7,.022,0xffffff,20,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2);M.panier(k,-7+s*10.6,0,-s*PI/2)}
  for(let j=0;j<3;j++){b.box(-6,0,-9.5+j*.8,24,1.8-j*.6,.8,j%2?0xf08a2a:0x2f6ad0,{top:0xe8dcc8})}k.solid(-6,-8.7,24,2.4,2.2);
  b.at(12.6,0,-2.8,0,()=>{b.box(0,0,0,7.4,.7,7.4,0x26304a);b.box(0,.7,0,7.2,.08,7.2,0xf4efe4);for(const i of [-1,1])for(const j of [-1,1]){b.box(i*3.4,.7,j*3.4,.22,1.7,.22,i===j?0xe8402a:0x2f6ad0)}for(const y of [1.2,1.65,2.1])for(const s of [-1,1]){b.bar([-3.4,y,s*3.4],[3.4,y,s*3.4],.07,0xffffff);b.bar([s*3.4,y,-3.4],[s*3.4,y,3.4],.07,0xe8402a)}F.etoileSol(b,0,0,1.6,.8,0xf0a030);k.solid(0,0,7.4,7.4,1.2,0,{clear:1})});
  for(const x of [17.6,18.6]){b.cyl(x,1.4,3.4,.3,.3,1.6,8,0xc8402a);b.bar([x,3,3.4],[x,5,3.4],.05,0x3a4050);k.round(x,3.4,.4,3,{clear:1})}
  for(let i=0;i<5;i++)b.lum(()=>b.box(-16+i*8,3.6,-9.95,4,1.1,.06,0x9ad8f6));for(let i=0;i<6;i++)b.blob(-19,.25+.4*(i>2?1:0),4.4+(i%3)*.5,.24,.24,.24,0xf0802a,3,.02);b.box(-19,0,4.9,.9,.12,1.8,0x3a4050);k.solid(-19,4.9,.9,1.8,1,0,{clear:1});
  F.sortie(k,0,7.94,2.4,['academie',130,13,-PI/2]);
 }}]}));
 // ── Dojo : tatamis, calligraphie, bois sombre.
 lieu('dojo',dedans('foyer',{sol:()=>0,cam:{dist:11,pitch:.42,yaw:0,fov:42,haut:1.2,bx0:-5,bx1:5,bz0:-3,bz1:2},morceaux:[{x:0,z:0,r:24,make(k){const b=k.b;
  salle(k,-10,-7,10,6,4,{mur:0xf8f0dc,bas:0x7a4024,sol:[0xb07a44,0xa87040,0xb8844c],plinthe:.6});
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=-8+i*2,z=-5+j*2.2;b.box(x+1,0,z+1.1,1.96,.07,2.16,(i+j)%2?0xc4cc7a:0xb4bf6a);b.box(x+1,.0,z+.04,1.96,.075,.08,0x3a5a3a)}
  for(let i=0;i<=5;i++)b.box(-10+i*4,0,-6.95,.3,4,.3,0x5a3020);b.box(0,3.5,-6.9,20,.3,.3,0x5a3020);
  for(const x of [-6,-2.05,6,2.05])for(let i=0;i<3;i++)for(let j=0;j<4;j++)b.lum(()=>b.box(x-.95+i*.95,.75+j*.66,-6.94,.86,.58,.05,0xfff4d8));
  b.box(0,1.1,-6.8,1.1,2.3,.06,0xfffdf4);b.box(0,3.36,-6.76,1.3,.1,.12,0x5a3020);b.box(0,1.04,-6.76,1.3,.1,.12,0x5a3020);b.at(0,2.25,-6.75,0,()=>{b.etoile(0,.1,0,.46,0x26283a,.01);b.bar([-.3,-.7,0],[.3,-.62,0],.09,0x26283a)});
  b.box(0,.0,-6.3,3.2,.35,.8,0x7a4024);b.cyl(-1,.35,-6.3,.12,.18,.3,8,0x3a7a8a);b.blob(-1,.86,-6.3,.26,.24,.24,0xf4aadc,3,.2);k.solid(0,-6.3,3.2,.8,1);
  for(const s of [-1,1]){b.at(s*9.9,0,-1,-s*PI/2,()=>{b.box(0,1.3,.1,2.4,.1,.14,0x5a3020);b.box(0,1.9,.1,2.4,.1,.14,0x5a3020);for(let i=0;i<5;i++)b.box(-.9+i*.45,.9,.2,.08,1.5,.08,0xd8a86a)})}F.plante(k,-9.2,5,1);F.plante(k,9.2,5,1);
  F.sortie(k,0,5.94,2.2,['academie',-130,20.5,-PI/2]);
 }}]}));
 return {F,salle,dedans};
})();
