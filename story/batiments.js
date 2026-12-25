'use strict';
// HISTOIRE, LES COMMERCES ET LES IMMEUBLES. Un commerce se reconnaît sans lire : sa vitrine montre ce qu'on y fait, son enseigne est un objet, son trottoir déborde.
// Un immeuble a un âge : brique et pierre, enduit et volets, béton et loggias, ou le blanc de l'académie. Les murs aveugles portent les fresques des disciplines.
(()=>{
 const {C,M}=mobilier,{shade,noise,mix}=monde,{sin,cos,PI,max,min,abs,round,floor}=Math,TAU=PI*2,PAP=0xfffaf0,ENC=0x2a2e3a,OR=0xffc832,LAITON=0xc89a4a;
 // Polygone convexe debout, face à +z.
 const plan=(b,pts,z,c,k0=1,k1=1)=>{for(let i=1;i<pts.length-1;i++)b.tri([...pts[0],z],[...pts[i],z],[...pts[i+1],z],c,k0,k0,k1)};
 const rond=(b,x,y,r,z,c,n=14,ry=r)=>plan(b,Array.from({length:n},(_,i)=>[x+r*cos(i/n*TAU),y+ry*sin(i/n*TAU)]),z,c);
 const anneau=(b,x,y,r,e,z,c,n=14)=>{for(let i=0;i<n;i++)b.bar([x+r*cos(i/n*TAU),y+r*sin(i/n*TAU),z],[x+r*cos((i+1)/n*TAU),y+r*sin((i+1)/n*TAU),z],e,c)};
 // ── Emblèmes, en volume, d'environ 60 cm. Ils servent à la fois d'enseigne et de décor.
 const SIGNE={
  boulanger(b){b.blob(0,0,.04,.34,.17,.1,0xd8923c,3,.08);for(let i=0;i<3;i++)b.bar([-.2+i*.17,-.07,.13],[-.1+i*.17,.1,.13],.035,0xf4d090)},
  primeur(b){b.blob(0,-.03,.05,.24,.23,.12,0xd8382c,2,.05);b.bar([0,.18,.05],[.04,.32,.05],.04,0x6a4426);b.blob(.13,.27,.06,.12,.05,.04,0x5fa03c,1,.1)},
  livres(b){for(const s of [-1,1]){b.quad(...(s>0?[[0,-.2,.12],[.36,-.14,.04],[.36,.24,.04],[0,.18,.12]]:[[-.36,-.14,.04],[0,-.2,.12],[0,.18,.12],[-.36,.24,.04]]),PAP,.82,1);for(let i=0;i<3;i++)b.bar([s*.07,.08-i*.1,.13],[s*.28,.12-i*.1,.08],.02,0x8a7a6a)}b.box(0,-.24,.03,.76,.05,.04,0x3a6aa8)},
  vetements(b){plan(b,[[-.18,-.28],[.18,-.28],[.18,.22],[-.18,.22]],.08,0xe8583a);for(const s of [-1,1])plan(b,s>0?[[.16,.06],[.28,-.02],[.38,.14],[.18,.24]]:[[-.38,.14],[-.28,-.02],[-.16,.06],[-.18,.24]],.08,0xe8583a);b.etoile(0,-.02,.09,.12,PAP,.02)},
  sport(b){b.blob(0,0,.06,.27,.27,.14,0xe8792a,3,.01);b.bar([-.26,0,.2],[.26,0,.2],.025,0x4a2a1a);b.bar([0,-.26,.2],[0,.26,.2],.025,0x4a2a1a)},
  cafe(b){b.cyl(-.04,-.2,.06,.15,.21,.3,10,PAP);b.cyl(-.04,.09,.06,.18,.18,.02,10,0x6a4426);anneau(b,.2,-.04,.09,.045,.06,PAP,8);b.cyl(-.04,-.24,.06,.3,.3,.03,12,0xe8dcc8);for(const s of [-.1,.02])b.bar([s,.16,.06],[s+.05,.36,.06],.035,0xd8ccc0)},
  bol(b){b.cyl(0,-.22,.05,.14,.32,.28,12,0xc8382c);b.cyl(0,.05,.05,.29,.29,.02,12,0xf0c878);for(let i=0;i<5;i++)b.blob(-.16+i*.08,.09,.1,.07,.05,.06,i%2?PAP:0xf4d890,i,.1);for(const s of [0,.07])b.bar([.02+s,.08,.05],[.34+s,.4,.02],.03,0x7a4426)},
  fleuriste(b){for(let i=0;i<6;i++){const a=i/6*TAU;b.blob(.17*cos(a),.05+.17*sin(a),.05,.11,.11,.05,0xf48ab8,i,.06)}b.blob(0,.05,.1,.09,.09,.06,OR,1,.05);b.bar([0,-.14,.03],[.03,-.36,.03],.04,0x4a8a34);b.blob(.14,-.26,.04,.12,.05,.03,0x5fa03c,2,.1)},
  disques(b){rond(b,0,0,.3,.06,0x1c1c26,18);anneau(b,0,0,.21,.012,.065,0x4a4a58,16);rond(b,0,0,.11,.07,0xe8583a,10);rond(b,0,0,.025,.08,PAP,6)},
  superette(b){b.cyl(0,-.24,.05,.2,.3,.28,8,0xe8402a);b.bar([-.28,.05,.05],[-.12,.3,.05],.035,0x8a2a20);b.bar([.28,.05,.05],[.12,.3,.05],.035,0x8a2a20);b.bar([-.12,.3,.05],[.12,.3,.05],.04,0x8a2a20);b.blob(-.1,.08,.05,.11,.12,.1,OR,1,.1);b.blob(.1,.09,.05,.1,.14,.1,0x7ac04a,2,.1)},
  papeterie(b){b.at(0,0,.05,0,()=>{b.bar([-.22,-.24,0],[.16,.2,0],.13,0xffc23a);b.bar([.16,.2,0],[.22,.27,0],.13,0xf08aa0);b.bar([-.22,-.24,0],[-.31,-.34,0],.08,0xf0d8b0);b.bar([-.29,-.32,0],[-.33,-.365,0],.04,ENC)})},
  cycles(b){anneau(b,0,0,.27,.06,.05,ENC,16);for(let i=0;i<4;i++)b.bar([.25*cos(i*PI/4),.25*sin(i*PI/4),.05],[-.25*cos(i*PI/4),-.25*sin(i*PI/4),.05],.015,0xd0d8e0);b.cyl(0,-.04,.05,.05,.05,.08,8,0xe8583a)},
  coiffeur(b){for(let i=0;i<8;i++)b.box(0,-.34+i*.085,.05,.17,.085,.17,[0xe8402a,PAP,0x2f6ad0,PAP][i%4]);for(const y of [-.42,.34])b.blob(0,y+.03,.05,.13,.08,.13,0xd0d8e0,1,.02)},
  poisson(b){b.blob(-.03,0,.05,.28,.14,.07,0x5aa8c8,3,.05);b.tri([.2,0,.06],[.4,-.16,.06],[.4,.16,.06],0x3a88a8);b.blob(-.2,.04,.12,.03,.03,.02,ENC,1,0)},
  outils(b){b.bar([-.2,-.26,.05],[.12,.12,.05],.08,0x8a5a34);b.at(.16,.18,.05,0,()=>b.box(0,-.06,0,.36,.14,.12,0x8a96a4))}
 };
 // ── Ce qu'on voit derrière la vitre : v(b,W,k) pour une baie de largeur W, le bas de la vitrine à y=0, haute de 1.6.
 const etageres=(b,W,ys,c=0x9a6a3c)=>{for(const y of ys)b.box(0,y,.09,W,.045,.18,c)};
 const file=(n,W,fn)=>{for(let i=0;i<n;i++)fn(-W/2+W*(i+.5)/n,i)};
 const VITRINE={
  boulanger(b,W){etageres(b,W,[0,.62]);file(max(3,round(W/.36)),W,(x,i)=>{i%3===2?b.cyl(x,.045,.1,.11,.13,.12,8,0xe8b05c):b.blob(x,.13,.12,.15,.09,.09,[0xd8923c,0xc87c30][i%2],i,.12);b.cyl(x,.665,.1,.1,.1,.02,8,PAP);b.blob(x,.75,.1,.08,.08,.07,[0xf4a0b8,0x8a4a2a,0xffe08a,0xe84a3a][i%4],i,.1)});file(max(2,round(W/.5)),W,(x,i)=>b.bar([x-.03,1.15,.07],[x+.06,1.55,.07],.09,0xd8a050))},
  livres(b,W){etageres(b,W,[0,.52,1.04]);for(const y of [.045,.565,1.085]){let x=-W/2+.08,i=0;while(x<W/2-.12){const g=noise(i*3+y*7+W),u=.06+.06*g;if(g>.82){b.at(x+.16,y,.12,0,()=>b.box(0,0,0,.28,.38,.03,[0xe8583a,0x3a7ac8,0x3a9a7a][i%3]));x+=.34}else{b.box(x+u/2,y,.1,u-.01,.26+.12*noise(i*7+y),.13,[0xe0503a,0x3a7ac8,0xffc23a,0x3a9a6a,0xf4ead6,0x8a5ac0][floor(noise(i*5+y*9)*6)]);x+=u}i++}}},
  vetements(b,W){file(max(1,round(W/1)),W,(x,i)=>{const c=[0xe8583a,0x3a7ac8,0xffc23a,0x3a9a7a][(i+floor(W*3))%4];b.cyl(x,0,.12,.13,.03,.08,8,0x8a7a68);b.box(x,.08,.12,.04,.3,.04,0x8a7a68);b.en('tissu',()=>{b.box(x,.36,.12,.34,.42,.18,[0x26346a,0xe8dcc8,0x5a4a3a][i%3],{tx:.9});b.box(x,.76,.12,.42,.5,.2,c,{tx:.92});for(const s of [-1,1])b.bar([x+s*.22,1.2,.12],[x+s*.3,.82,.16],.11,c)});b.blob(x,1.44,.12,.1,.13,.1,0xf0e4d0,2,.03)})},
  sport(b,W){etageres(b,W,[0,.8],0x5a6478);file(max(2,round(W/.5)),W,(x,i)=>{[()=>b.blob(x,.21,.13,.17,.17,.15,[0xe8792a,PAP,0xffd23a][i%3],i,.02),()=>{b.box(x,.05,.12,.4,.1,.16,[0xe8402a,0x2f6ad0][i%2]);b.box(x-.08,.14,.12,.24,.12,.15,PAP)}][i%2]();b.en('tissu',()=>b.box(x,.92,.08,.34,.46,.05,[0x2f6ad0,0xe8583a,0x3a9a7a][i%3],{tx:1.1}));b.at(x,1.14,.11,0,()=>b.etoile(0,0,0,.09,PAP,.01))})},
  cafe(b,W){b.en('tissu',()=>{for(const s of [-1,1])b.box(s*(W/2-.14),0,.06,.26,1.6,.05,0xb84a3a)});b.box(0,.28,.12,min(W*.6,1.1),.05,.24,0x9a6438);b.box(0,0,.1,.07,.3,.07,ENC);for(const s of [-1,1]){b.cyl(s*.24,.33,.12,.06,.08,.1,8,PAP);b.cyl(s*.24,.325,.12,.13,.13,.012,9,0xe8dcc8)}b.lum(()=>b.cyl(0,1.06,.1,.22,.08,.16,9,0xffdc90,{under:1}));b.box(0,1.22,.1,.02,.38,.02,ENC)},
  bol(b,W){etageres(b,W,[0,.7],0x7a4a2a);file(max(2,round(W/.45)),W,(x,i)=>{for(let j=0;j<2;j++)b.cyl(x,.045+j*.07,.1,.08,.14,.09,9,[0xc8382c,0x2a4a7a][(i+j)%2]);b.cyl(x,.745,.1,.07,.09,.26,8,[0x8a5a34,0x3a5a4a,0xe8dcc8][i%3])});b.en('bois',()=>{for(let i=0;i<=round(W/.16);i++)b.box(-W/2+i*.16,0,.2,.035,1.6,.03,0x6a3a22)})},
  fleuriste(b,W){for(let j=0;j<3;j++)file(max(2,round(W/.36)),W,(x,i)=>{const y=j*.42,z=.2-j*.06;b.cyl(x,y,z,.09,.12,.2,7,[0x5a8a94,0xc8623a,0xe8dcc8][(i+j)%3]);b.blob(x,y+.32,z,.17,.17,.12,[0xf48ab8,0xffd23a,0xe8583a,0xb88ae0,PAP][(i*2+j)%5],i+j*3,.34)})},
  disques(b,W){etageres(b,W,[0,.74],0x3a3a48);file(max(2,round(W/.44)),W,(x,i)=>{for(const y of [.045,.785])b.box(x,y,.1,.38,.38,.03,[0xe8583a,0x2a9aa8,0xffc23a,0x8a4ac0,0x26262e][(i*2+(y>.5))%5]);rond(b,x,.24,.12,.12,[PAP,0xffc23a,0x1c1c26][i%3],10);b.etoile(x,.98,.12,.13,PAP,.01)});},
  superette(b,W){etageres(b,W,[0,.5,1],0xd8e0e4);file(max(3,round(W/.24)),W,(x,i)=>{for(const j of [0,1,2])b.cyl(x,.045+j*.5,.1,.075,.075,.3-.06*((i+j)%3),7,[0xe8402a,0x3a8ad0,0xffc23a,0x4ac06a,0xff8ab0][(i*3+j*2)%5])})},
  papeterie(b,W){etageres(b,W,[0,.6]);file(max(3,round(W/.3)),W,(x,i)=>{b.box(x,.045,.1,.22,.3,.05,[0xffc23a,0x3a9ad0,0xf07a9a,0x5ab87a][i%4]);b.cyl(x,.645,.1,.07,.07,.14,7,[0x3a6aa8,0xe8583a][i%2]);for(let j=0;j<3;j++)b.bar([x-.04+j*.04,.74,.1],[x-.09+j*.09,1,.1],.022,[0xe8583a,0xffc23a,0x3a9a7a][j])})},
  cycles(b,W){b.at(0,.1,.12,0,()=>{for(const s of [-1,1])anneau(b,s*.36,.27,.24,.05,0,ENC,14);const c=0xe8583a;b.bar([-.36,.27,0],[-.1,.66,0],.05,c);b.bar([-.1,.66,0],[.28,.68,0],.05,c);b.bar([-.02,.28,0],[.28,.68,0],.05,c);b.bar([-.02,.28,0],[-.12,.74,0],.05,c);b.bar([.26,.8,0],[.36,.27,0],.05,c);b.box(-.12,.74,0,.22,.06,.1,ENC)});file(max(1,round(W/.8)),W,x=>anneau(b,x,1.3,.2,.035,.06,ENC,12))},
  coiffeur(b,W){file(max(1,round(W/.9)),W,(x,i)=>{b.box(x,.7,.05,.5,.72,.03,0xc8e4ec);b.box(x,.28,.12,.4,.1,.24,0xb83a34);b.box(x,.38,.06,.4,.36,.08,0xb83a34);b.cyl(x,0,.12,.14,.05,.28,8,0x9aa4b0)});etageres(b,W,[1.5],0xe8dcc8)},
  poisson(b,W){b.box(0,.1,.14,W,.2,.24,0xe4eef2);file(max(3,round(W/.34)),W,(x,i)=>{b.blob(x,.35,.16,.15,.06,.07,[0x7ab0c8,0xe88a78,0xb0c4cc][i%3],i,.05);b.tri([x+.13,.35,.17],[x+.22,.29,.17],[x+.22,.41,.17],0x5a90a8)});file(3,W,(x,i)=>b.bar([x,1.6,.08],[x,1.05,.08],.05,[0xe8a03a,0xd89030][i%2]))},
  outils(b,W){etageres(b,W,[0]);file(max(2,round(W/.4)),W,(x,i)=>{b.at(x,.95,.07,0,()=>{b.bar([0,-.35,0],[0,.2,0],.05,0x9a6438);i%2?b.box(0,.18,0,.3,.13,.09,0x7a8694):b.box(0,-.62,0,.2,.32,.04,0x5a6674)});b.box(x,.045,.1,.26,.2,.18,[0xe8402a,0x3a7ac8,0xffc23a][i%3])})}
 };
 VITRINE.primeur=(b,W)=>{for(let j=0;j<3;j++){b.box(0,j*.36,.18-j*.05,W,.12,.22,0xb8844c);file(max(3,round(W/.17)),W,(x,i)=>b.blob(x,.17+j*.36,.2-j*.05,.085,.08,.08,[0xd8382c,0xf0a030,0x7ab83c,0xffd23a,0x8a4a9a][(floor(i/4)+j*2)%5],i,.08))}};
 // ── Ce qui déborde sur le trottoir, à droite ou à gauche de la porte. X : le milieu de la place libre.
 const caisseDe=(k,x,z,n,cols,y=0)=>{const b=k.b;b.en('bois',()=>{b.box(x,y,z,.86,.3,.56,0xc08a4e,{tx:1.05,tz:1.06})});for(let i=0;i<n;i++)b.blob(x-.3+(i%4)*.2,y+.34,z-.16+.16*floor(i/4),.11,.1,.1,cols[i%cols.length],i,.1)};
 const ardoise=(k,x,z,signe,ry=.3)=>{const b=k.b;b.at(x,0,z,ry,()=>{for(const s of [1,-1])b.at(0,0,0,s>0?0:PI,()=>{b.quad([-.32,.05,.26],[.32,.05,.26],[.32,1,.02],[-.32,1,.02],0x8a5a34);b.quad([-.26,.14,.25],[.26,.14,.25],[.26,.92,.055],[-.26,.92,.055],0x2a4438)});b.at(0,.58,.17,0,()=>SIGNE[signe](b),.62)});k.round(x,z,.34,1,{clear:1})};
 const seau=(b,x,z,c,g)=>{b.cyl(x,0,z,.13,.17,.32,8,0x9aa8b0);for(let i=0;i<5;i++)b.blob(x+.13*cos(i*2.4),.52+.08*(i%2),z+.13*sin(i*2.4),.1,.1,.1,i===4?0x5a9c3a:c,i+g,.3)};
 const TROTTOIR={
  primeur(k,X){caisseDe(k,X-.5,.85,8,[0xd8382c]);caisseDe(k,X+.5,.85,8,[0xf0a030]);caisseDe(k,X-.5,1.5,8,[0x7ab83c,0x5a9c3a]);caisseDe(k,X+.5,1.5,8,[0x8a4a9a,0xffd23a]);k.solid(X,1.15,2,1.3,.7,0,{clear:1});const b=k.b;b.bar([X-1.05,.0,.7],[X-1.05,1.5,.7],.05,ENC);b.blob(X-1.05,1.4,.76,.12,.3,.1,0xffd84a,2,.2)},
  boulanger(k,X){ardoise(k,X+.5,1.3,'boulanger');const b=k.b;b.cyl(X-.4,0,.8,.24,.3,.55,9,0xc89a5c);for(let i=0;i<5;i++)b.bar([X-.4+.1*cos(i*1.3),.3,.8+.1*sin(i*1.3)],[X-.4+.24*cos(i*1.3),1.05,.8+.2*sin(i*1.3)],.09,0xd8983e);k.round(X-.4,.8,.3,.9,{clear:1})},
  livres(k,X){const b=k.b;for(const s of [-1,1]){b.at(X+s*.6,0,1,s*.08,()=>{b.en('bois',()=>{b.box(0,.42,0,1,.3,.56,0x9a6438);for(const q of [-.4,.4])b.box(q,0,0,.07,.44,.4,0x7a4a2a)});for(let i=0;i<11;i++)b.box(-.42+i*.084,.56,0,.066,.24+.06*noise(i+X),.4,[0xe0503a,0x3a7ac8,0xffc23a,0x3a9a6a,PAP][i*3%5])})}k.solid(X,1,2.2,.7,.9,0,{clear:1})},
  vetements(k,X){const b=k.b;b.at(X,0,1,0,()=>{for(const s of [-1,1])b.bar([s*.8,0,0],[s*.8,1.45,0],.05,ENC);b.bar([-.86,1.45,0],[.86,1.45,0],.05,ENC);b.en('tissu',()=>{for(let i=0;i<8;i++)b.box(-.66+i*.19,.72,0,.12,.7,.42,[0xe8583a,0x3a7ac8,0xffc23a,0x3a9a7a,PAP,0x7a5ac0][i*5%6],{tz:.7})})});k.solid(X,1,1.7,.5,1.4,0,{clear:1})},
  sport(k,X){const b=k.b;b.en('metal',()=>{for(const s of [-1,1])for(const z of [.7,1.4])b.bar([X+s*.5,0,z],[X+s*.5,.9,z],.05,0x6a7484);for(const y of [.1,.9])for(const z of [.7,1.4])b.bar([X-.5,y,z],[X+.5,y,z],.05,0x6a7484)});for(let i=0;i<9;i++)b.blob(X-.32+(i%3)*.32,.28+.26*floor(i/5),.85+.24*(i%4)*.6,.17,.17,.17,[0xe8792a,PAP,0xffd23a,0x3a9ad0][i%4],i,.02);k.solid(X,1.05,1.1,.8,1,0,{clear:1})},
  cafe(k,X){for(const s of [-1,1]){const b=k.b,x=X+s*.95;b.cyl(x,0,1.2,.22,.05,.06,9,ENC);b.box(x,.05,1.2,.06,.66,.06,ENC);b.cyl(x,.7,1.2,.4,.42,.05,12,0xe8dcc8);b.cyl(x+.1,.75,1.2,.05,.07,.09,8,PAP);for(const q of [-1,1])b.at(x+q*.6,0,1.25,q*N*-1,()=>{b.en('bois',()=>{b.box(0,.42,0,.38,.05,.38,0xc8583a);b.box(0,.47,-.17,.38,.42,.04,0xc8583a)});for(const i of [-.15,.15])for(const j of [-.15,.15])b.box(i,0,j,.04,.42,.04,ENC)});k.round(x,1.2,.62,.9,{clear:1})}ardoise(k,X+1.9,1.5,'cafe',-.2)},
  bol(k,X){const b=k.b;for(let i=0;i<3;i++)b.lum(()=>b.blob(X-.7+i*.7,1.86,.95,.2,.25,.2,0xff6a4a,i,.02));for(let i=0;i<3;i++){b.box(X-.7+i*.7,2.08,.95,.2,.05,.2,ENC);b.box(X-.7+i*.7,1.58,.95,.2,.05,.2,ENC);b.bar([X-.7+i*.7,2.1,.95],[X-.7+i*.7,2.4,.95],.02,ENC)}for(let i=0;i<3;i++){b.cyl(X-.7+i*.7,.44,1.1,.2,.22,.07,10,0xb8433a);b.box(X-.7+i*.7,0,1.1,.08,.44,.08,0x8a94a0);k.round(X-.7+i*.7,1.1,.2,.5,{clear:1})}},
  fleuriste(k,X){for(let i=0;i<7;i++)seau(k.b,X-.9+(i%4)*.6,.75+.55*floor(i/4),[0xf48ab8,0xffd23a,0xe8583a,0xb88ae0,PAP,0xff9a5a][i%6],i);k.solid(X,1,2.3,1,.8,0,{clear:1});k.put('petit',X+1.5,1,1,.7)},
  disques(k,X){const b=k.b;b.at(X,0,1,.05,()=>{b.en('bois',()=>b.box(0,.38,0,1.5,.34,.6,0x3a3a48));for(const s of [-1,1])b.box(s*.6,0,0,.07,.4,.5,ENC);for(let i=0;i<9;i++)b.at(-.62+i*.155,.56,0,PI/2,()=>b.box(0,0,0,.46,.34,.03,[0xe8583a,0x2a9aa8,0xffc23a,0x8a4ac0,PAP][i*2%5]))});k.solid(X,1,1.5,.7,.9,0,{clear:1});for(const s of [-1,1]){b.box(X+s*1.1,0,.7,.4,.9,.36,0x2a2a36);for(const [y,r] of [[.62,.1],[.28,.15]]){rond(b,X+s*1.1,y,r,.885,0x5a5a6a,10);rond(b,X+s*1.1,y,r*.45,.89,0xc8c8d4,8)}}},
  superette(k,X){caisseDe(k,X-.5,.9,8,[0xffd23a,0xf0a030]);const b=k.b;for(let i=0;i<4;i++)b.box(X+.55,.04+i*.13,.95,.5,.1,.36,[0xe8402a,0xc83020][i%2],{tx:1.08,tz:1.08});b.bar([X+.3,.7,.95],[X+.8,.7,.95],.03,0x8a2a20);k.solid(X,.92,1.7,.7,.7,0,{clear:1})},
  papeterie(k,X){const b=k.b;b.cyl(X,0,1,.24,.24,.06,10,ENC);b.box(X,.05,1,.06,1.6,.06,ENC);for(let j=0;j<3;j++)for(let i=0;i<6;i++){const a=i/6*TAU+j*.3;b.at(X+.2*cos(a),.5+j*.38,1+.2*sin(a),-a+PI/2,()=>b.box(0,0,0,.18,.26,.02,[0x9ad0e8,0xffd08a,0xf0a0b8,0xa8d8a0][(i+j)%4]))}k.round(X,1,.32,1.6,{clear:1})},
  cycles(k,X){coins.velos(k,X,1,2,0);const b=k.b;b.at(X+1.5,0,.8,0,()=>{b.cyl(0,0,0,.2,.05,.05,8,ENC);b.box(0,0,0,.05,1.1,.05,ENC);for(let i=0;i<3;i++)anneau(b,0,.6+i*.05,.25,.05,.06+i*.07,ENC,12)})},
  coiffeur(k,X){const b=k.b;b.box(X-.9,0,.3,.24,.7,.24,0x8a94a0);b.at(X-.9,1.2,.34,0,()=>SIGNE.coiffeur(b),1.2);k.put('pot',X+.5,.7,1,1.1)},
  poisson(k,X){for(const s of [-1,1]){const b=k.b;b.box(X+s*.5,.2,1,.9,.34,.62,0xdfeaf0,{tx:1.04});for(let i=0;i<4;i++)b.blob(X+s*.5-.3+i*.2,.58,1,.08,.05,.2,[0x7ab0c8,0xe88a78][i%2],i,.06);for(const q of [-.36,.36])b.box(X+s*.5+q,0,1,.06,.22,.5,ENC)}k.solid(X,1,2,.7,.8,0,{clear:1})},
  outils(k,X){const b=k.b;for(let i=0;i<4;i++)b.at(X-.6+i*.4,0,.5,0,()=>{b.bar([0,0,.3],[0,1.4,0],.04,0xb8844c);i%2?b.box(0,0,.3,.26,.3,.04,0x5a6674):b.box(0,-.0,.32,.4,.08,.05,0x5a6674)});k.solid(X,.7,1.8,.5,1,0,{clear:1});b.at(X+1.3,0,1,.4,()=>b.box(0,.2,0,.9,.35,.6,0x3a8a5a,{tx:1.2,tz:1.2}))}
 };
 // Une devanture : soubassement, baies profondes, bandeau, store. Le caractère vient du métier.
 const N=PI/2,METIER={primeur:[0x3f8a4a,'raye',[0x4a9a54,PAP]],livres:[0x2e5a8a,'toile',0x2e5a8a],boulanger:[0xc8843a,'feston',0xe8a04a],vetements:[0xc84a5a,'toile',0xd85a64],sport:[0x2f6ad0,'marquise'],cafe:[0x7a3e2a,'raye',[0xb84a34,PAP]],bol:[0x5a2e22,'noren',0xc8382c],fleuriste:[0x5a9a8a,'feston',0x7ac0a8],disques:[0x4a3a6a,'marquise'],superette:[0x2f9a5a,'raye',[0x3aa85a,PAP]],papeterie:[0xe0a030,'toile',0xf0b43a],cycles:[0xd8582e,'marquise'],coiffeur:[0xb83a4a,'toile',0xf4ead8],poisson:[0x2a7aa0,'raye',[0x2f8ab8,PAP]],outils:[0x5a6a4a,'toile',0x6a7a52]};
 // Commerces dont l'intérieur est peint derrière la vitre, et marques du monde : elles reviennent sur les publicités, les vêtements, au stade.
 const PEINTE={primeur:'primeur',boulanger:'boulanger',sport:'sport',livres:'livres',cafe:'cafe',vetements:'mode',fleuriste:'fleurs',papeterie:'jouets'},MARQUE={sport:'logo-volt',vetements:'logo-pulse',superette:'logo-mart'};
 const emblemeDe=(b,g)=>art.zone(MARQUE[g])?b.art(MARQUE[g],0,-.27,0,.54,.54):SIGNE[g](b);
 function boutique(k,w,h,{genre='superette',porte=0,store}={}){
  const b=k.b,[c,type,ton]=METIER[genre],px=porte*w*.3,W=w-.5,sb=shade(c,.72),t=type==='raye'&&store?store:ton;
  // Baies de part et d'autre de la porte, coupées en travées.
  b.box(0,.1,.03,W,h-.4,.08,sb);const baies=[[-W/2+.12,px-.82],[px+.82,W/2-.12]].filter(([a,e])=>e-a>.5);
  for(const [a,e] of baies){const L=e-a,m=(a+e)/2;b.en(genre==='bol'||genre==='cafe'?'brique':genre==='poisson'||genre==='coiffeur'?'carreau':'bois',()=>b.box(m,.1,.12,L,.52,.28,genre==='poisson'||genre==='coiffeur'?0xe4eef0:genre==='bol'||genre==='cafe'?0xa85a40:c));b.box(m,.62,.16,L+.1,.07,.42,shade(c,1.25));
   b.lum(()=>b.quad([a,.69,.075],[e,.69,.075],[e,2.3,.075],[a,2.3,.075],0xf0c888,.5,.86));const V=art.zone('vitrine-'+PEINTE[genre]);if(V){const n=max(1,round(L/2)),w=(L-.1)/n,p=min(1,w/1.6*V[3]/V[2]);b.lum(()=>{for(let i=0;i<n;i++){const x=a+.05+i*w,q=(i%2)*(1-p);b.image('vitrine-'+PEINTE[genre],[x,.69,.09],[x+w,.69,.09],[x+w,2.3,.09],[x,2.3,.09],{part:[q,0,p,1],ton:0xe8dcd0})}})}else b.at(m,.69,0,0,()=>VITRINE[genre](b,L-.16));
   const q=max(1,round(L/1.5));for(let i=0;i<=q;i++)b.box(a+L*i/q,.69,.3,.08,1.63,.08,c);b.box(m,2.24,.3,L+.08,.09,.1,c);
   b.lum(()=>{for(let i=0;i<q;i+=2){const x=a+L*(i+.2)/q;b.quad([x,.72,.31],[x+.05,.72,.31],[x+.37,2.22,.31],[x+.32,2.22,.31],0xf4e8d0,.7,1.05)}})}
  M.porte(b,px,.02,.1,1.25,2.15,shade(c,.86),{cadre:shade(c,1.15)});b.en('dalle',()=>b.box(px,-.12,.5,1.9,.18,.6,0xd8ccbc));
  // Bandeau et enseigne en volume ; une autre, plantée en drapeau, se lit de loin dans la rue.
  b.box(0,2.34,.16,W+.1,.58,.2,c);b.box(0,2.9,.2,W+.3,.12,.34,shade(c,1.25));
  const X=porte?-porte*w*.12:0;rond(b,X,2.63,.36,.27,PAP,18);b.at(X,2.62,.29,0,()=>emblemeDe(b,genre),.86);for(const s of [-1,1])for(let i=0;i<3;i++)b.box(X+s*(.62+i*.24),2.6,.27,.14,.05,.02,i%2?OR:PAP);
  const ex=porte>0?-W/2+.1:W/2-.1;b.bar([ex,3.36,.1],[ex,3.36,1.12],.05,ENC);b.bar([ex,3.36,.9],[ex,3.05,.1],.03,ENC);b.at(ex,2.94,.74,0,()=>{for(const s of [1,-1])b.at(0,0,0,s*N,()=>{rond(b,0,0,.36,.045,c,16);rond(b,0,0,.31,.05,PAP,16);b.at(0,-.02,.07,0,()=>emblemeDe(b,genre),.78)});b.bar([0,.36,0],[0,.42,0],.04,ENC)});
  // Stores : chacun sa coupe.
  const y0=2.28,y1=2.86,Z=1.35;
  if(type==='raye'||type==='toile'||type==='feston'){const n=round(W/.46);b.en('tissu',()=>{for(let i=0;i<n;i++){const x=-W/2+W*i/n,e=x+W/n,m=(x+e)/2,u=type==='raye'?t[i%2]:type==='feston'?(i%2?shade(t,1.18):t):t;b.quad([x,y0,Z],[e,y0,Z],[e,y1,.24],[x,y1,.24],u,1,.9);b.quad([e,y0-.01,Z],[x,y0-.01,Z],[x,y1-.02,.24],[e,y1-.02,.24],shade(u,.55));
     if(type==='feston')for(const [f,g] of [[x,m],[m,e]])b.tri([f,y0,Z+.01],[(f+g)/2,y0-.24,Z+.01],[g,y0,Z+.01],u,1,.9,1);else b.quad([x,y0-.2,Z+.01],[e,y0-.2,Z+.01],[e,y0,Z+.01],[x,y0,Z+.01],type==='toile'?(i%4===2?PAP:shade(u,.9)):shade(u,.9))}});for(const s of [-1,1]){b.bar([s*W/2,y0,Z],[s*W/2,y0-.3,.2],.035,ENC);b.tri(...(s>0?[[W/2,y0,Z],[W/2,y1-.5,.24],[W/2,y1,.24]]:[[-W/2,y1-.5,.24],[-W/2,y0,Z],[-W/2,y1,.24]]),shade(type==='raye'?t[0]:t,.8))}}
  if(type==='marquise'){b.box(0,2.36,.75,W,.07,1.2,shade(c,.6),{under:1});for(let i=0;i<=round(W/1.3);i++)b.bar([-W/2+W*i/round(W/1.3),2.42,1.3],[-W/2+W*i/round(W/1.3),2.86,.26],.035,ENC);b.lum(()=>{for(let i=0;i<round(W/.5);i++)b.box(-W/2+.25+i*.5,2.33,1.2,.09,.05,.09,0xfff0b8,{under:1})})}
  if(type==='noren'){b.en('tuile',()=>{b.quad([-W/2-.2,2.42,1],[W/2+.2,2.42,1],[W/2+.2,2.86,.24],[-W/2-.2,2.86,.24],0x4c5876);b.quad([W/2+.2,2.4,1],[-W/2-.2,2.4,1],[-W/2-.2,2.84,.24],[W/2+.2,2.84,.24],0x4a2e22)});b.en('tissu',()=>{for(let i=0;i<4;i++)b.box(px-.72+i*.48,1.62,.4,.45,.6,.03,ton)});b.at(px,1.92,.43,0,()=>b.etoile(0,0,0,.18,PAP,.01))}
  const [a,e]=baies.sort((p,q)=>q[1]-q[0]-p[1]+p[0])[0];TROTTOIR[genre](k,(a+e)/2);
 }
 // ── Fresques. De grands aplats, un geste, une étincelle.
 const FRESQUES=[
  (b,W,H)=>{const z=.03;plan(b,[[-W/2,0],[W/2,0],[W/2,H],[-W/2,H]],z,0x2a9aa8);rond(b,W*.12,H*.62,W*.34,z+.01,0xffc83a,22);plan(b,[[-W/2,0],[W/2,0],[W/2,H*.16],[-W/2,H*.3]],z+.02,0xe8583a);const c=0x1c2444,p=(l,w=.42)=>{for(let i=1;i<l.length;i++)b.bar([...l[i-1],z+.05],[...l[i],z+.05],w,c,.03)};const s=H/9;p([[-1.2*s,1.6*s],[-.4*s,2.9*s],[.5*s,3.8*s],[1*s,5.4*s]],.75*s);p([[.5*s,3.8*s],[1.9*s,3*s],[1.6*s,1.7*s]],.62*s);p([[.9*s,5.2*s],[2.2*s,5.6*s],[2.8*s,6.8*s]],.45*s);p([[.9*s,5.2*s],[-.4*s,5.4*s],[-1.2*s,4.6*s]],.45*s);rond(b,1.4*s,6.4*s,.62*s,z+.06,c,12);b.etoile(3*s,7.4*s,z+.06,.95*s,PAP,.03)},
  (b,W,H)=>{const z=.03;plan(b,[[-W/2,0],[W/2,0],[W/2,H],[-W/2,H]],z,0xf4d8a0);for(let i=0;i<5;i++){const y=H*(.1+i*.13),c=[0x1e5a8a,0x2a7ab0,0x3a9ac8,0x6abce0,0xa8dcf0][i];for(let j=0;j<6;j++){const x=-W/2+W*j/6,e=x+W/6;plan(b,[[x,0],[e,0],[e,y],[(x+e)/2,y+H*.06],[x,y]],z+.03-.004*i,c)}}const s=H/9,c=0xe8583a;b.bar([-1.6*s,5.2*s,z+.05],[1*s,6.2*s,z+.05],.8*s,c,.03);b.bar([1*s,6.2*s,z+.05],[2.8*s,7.4*s,z+.05],.42*s,c,.03);b.bar([-1.6*s,5.2*s,z+.05],[-2.9*s,5.6*s,z+.05],.55*s,c,.03);rond(b,1.7*s,6.1*s,.55*s,z+.06,c,12);b.etoile(-1.4*s,7.6*s,z+.06,.7*s,PAP,.03)},
  (b,W,H)=>{const z=.03;plan(b,[[-W/2,0],[W/2,0],[W/2,H],[-W/2,H]],z,0x5a3a7a);const R=[0xe8583a,0xffc83a,0x3ac0a8,0xf48ab8],s=H/9;R.forEach((c,i)=>{let p=[-W/2,H*(.12+i*.09)];for(let j=1;j<=8;j++){const q=[-W/2+W*j/8,H*(.12+i*.09+.5*(j/8)**1.6+.05*sin(j*1.3+i))];b.bar([...p,z+.02+i*.004],[...q,z+.02+i*.004],.4*s,c,.02);p=q}});const c=PAP;b.bar([0,2*s,z+.05],[-.2*s,4*s,z+.05],.55*s,c,.03);b.bar([-.2*s,4*s,z+.05],[.3*s,5.8*s,z+.05],.75*s,c,.03);b.bar([-.2*s,4*s,z+.05],[1.6*s,3.4*s,z+.05],.5*s,c,.03);b.bar([.2*s,5.6*s,z+.05],[-1.6*s,6.6*s,z+.05],.36*s,c,.03);b.bar([.3*s,5.6*s,z+.05],[1.9*s,6.9*s,z+.05],.36*s,c,.03);rond(b,.4*s,6.7*s,.55*s,z+.06,c,12);b.etoile(2.2*s,7.6*s,z+.06,.7*s,OR,.03)}
 ];
 // ── Immeubles.
 const VOLET=[0x4a8a8a,0xb8583e,0x5a7ab0,0x6a8a4a,0x8a6a4a],PASTEL=[0xf2d8b0,0xe8b898,0xf0e2c4,0xc8d8d0,0xe4c8b8],BRIQ=[0xb06a4e,0xa85c48,0xc08860];
 // Le flanc et l'arrière : là où on range ce qu'on ne montre pas.
 function flancs(k,w,d,n,h,p,{sombre,style,seed}){
  const b=k.b;for(const s of [-1,1])b.at(s*w/2,0,-d/2,s*N,()=>{
   if(seed%4===1&&s<0&&n>2){FRESQUES[seed%3](b,d-1.2,n*h-.4);return}
   for(let j=0;j<n;j++)for(const X of d>9.5?[-d*.24,d*.2]:[d*.1])if(j||noise(seed+s*3+X)>.4)M.fenetre(b,X,j*h+1,.03,1.15,1.3,{...p,graine:seed+j*3+X});
   b.bar([-d*.42,0,.1],[-d*.42,n*h+.2,.1],.13,0x8a949c);for(let j=1;j<n;j++)if(noise(seed*2+j+s)>.45){M.clim(b,d*.42-.3,j*h+.7,.02,0)}
   b.box(d*.36,.4,.1,.6,.8,.22,0x9aa4a0);for(const q of [-.12,.12])b.cyl(d*.36+q,.72,.22,.08,.08,.02,8,PAP);b.cyl(-d*.42,.3,.1,.1,.1,.3,6,0x6a747c);
   // Escalier de secours, une volée par étage.
   if(style==='brique'&&s>0)b.en('metal',()=>{for(let j=1;j<n;j++){const y=j*h+.1,e=j%2?1:-1;b.box(-d*.05,y,.6,2.6,.07,1,sombre,{under:1});M.garde(b,-d*.05-1.3,1.1,-d*.05+1.3,1.1,y,sombre,.36,.8);if(j>1)for(let i=0;i<8;i++)b.box(-d*.05+e*(-1+i*.27),y-h+i*h/8+.2,.7,.26,.05,.5,sombre)}b.bar([-d*.05-.6,h+.1,1],[-d*.05-.6,.9,1],.05,sombre);b.bar([-d*.05-.2,h+.1,1],[-d*.05-.2,.9,1],.05,sombre);for(let i=0;i<6;i++)b.bar([-d*.05-.6,1.1+i*.34,1],[-d*.05-.2,1.1+i*.34,1],.04,sombre)})});
  b.at(0,0,-d,PI,()=>{const m=max(2,round(w/3.4));for(let j=0;j<n;j++)for(let i=0;i<m;i++){const x=-w/2+w*(i+.5)/m;if(!j&&i===m-1){M.porte(b,x,0,.03,1,2.1,0x5a6a74);b.box(x,2.5,.4,1.5,.08,.8,sombre);continue}if(noise(seed+i*5+j*3)>.18)M.fenetre(b,x,j*h+1,.03,1.1,1.2,{...p,graine:seed+40+i+j*7})}
   if(n>1)M.linge(b,-w*.42,.5,-w*.08,.5,h*2-.3,seed);b.bar([w*.02,0,.13],[w*.02,n*h,.13],.15,0x7a848c);for(let i=0;i<2;i++){b.box(-w*.32+i*.8,0,.55,.7,.95,.6,[0x4a8a5a,0x5a7a9a][i],{tx:1.08});b.box(-w*.32+i*.8,.95,.58,.78,.08,.7,[0x3a7a4a,0x4a6a8a][i])}k.put('carton',w*.3,-.0-.7,.3)});
 }
 // Sur le toit : chacun y a installé ce qui lui manquait en bas.
 function sommet(k,w,d,H,seed,clair){
  const b=k.b;[()=>{for(const i of [-1,1])for(const j of [-1,1])b.box(w*.22+i*.8,H,-d*.6+j*.8,.12,1.1,.12,0x6a4a34);b.en('bois',()=>b.cyl(w*.22,H+1.1,-d*.6,1.25,1.2,1.7,12,0x9a6a44));for(const y of [1.4,2.4])b.cyl(w*.22,H+y,-d*.6,1.29,1.28,.08,12,0x4a525c);b.cyl(w*.22,H+2.8,-d*.6,1.4,.1,.7,12,0x5a6a78)},
   ()=>{for(let i=0;i<3;i++){b.box(-w*.24+i*1.9,H,-d*.62,1.6,.36,2.4,0x8a5a38);for(let j=0;j<6;j++)b.blob(-w*.24+i*1.9-.45+(j%2)*.9,H+.55,-d*.62-.8+floor(j/2)*.8,.32,.34,.3,[0x5a9c3a,0x86b83c,0xe87a3a,0x4a8a40][(i+j)%4],i+j*3,.34)}for(const s of [-1,1])for(const z of [-1.3,1.3])b.box(w*.32+s*1.2,H,-d*.5+z,.1,2.2,.1,0xb07a44);for(let i=0;i<6;i++)b.box(w*.32,H+2.2,-d*.5-1.4+i*.56,2.9,.08,.12,0xc08a52);b.box(w*.32,H,-d*.5,1.3,.42,.5,0x3a8ab0)},
   ()=>{for(let i=0;i<3;i++)b.at(-w*.26+i*2,H,-d*.55,0,()=>{b.quad([-.85,.3,.8],[.85,.3,.8],[.85,1.2,-.6],[-.85,1.2,-.6],0x2a4a7a,.8,1.2);for(let j=1;j<4;j++)b.bar([-.85,.3+j*.225,.81-j*.35],[.85,.3+j*.225,.81-j*.35],.03,0x9ac0dc);for(const s of [-.7,.7])b.box(s,0,-.5,.07,1.15,.07,0x8a94a0)});b.box(w*.32,H,-d*.6,2.2,2.1,2,shade(clair,.94));b.box(w*.32,H+2.1,-d*.6,2.5,.14,2.3,0x8a949c);b.box(w*.32,H,-d*.6+1.02,.9,1.8,.06,0x4a6a8a)}
  ][seed%3]();M.antenne(b,-w*.4,H,-d*.35);if(seed%2)M.antenne(b,w*.42,H,-d*.8);
 }
 const entree=(k,c,c2,s=1)=>{const b=k.b;M.porte(b,0,.05,.05,1.7,2.3,c);b.box(0,2.66,.75,2.9,.12,1.4,c2,{under:1});for(const q of [-1,1])b.bar([q*1.3,2.7,1.35],[q*1.3,3.15,.1],.04,ENC);b.en('dalle',()=>{b.box(0,-.2,.7,3,.24,1.4,0xd8ccbc);b.box(0,-.3,1.5,3.4,.2,.7,0xc8bcac)});b.box(1.72,1.1,.09,.62,.7,.14,0x8a949c);for(let i=0;i<6;i++)b.box(1.52+(i%2)*.36,1.14+.2*floor(i/2),.165,.3,.16,.02,i===3?0xe8a040:0xc8d0d4)};
 const IMM={
  // Brique, chaînes d'angle et balcon filant : le centre d'avant.
  brique(k,p){const {b,w,d,n,h,H,seed,boutique}=p,B=BRIQ[seed%3],P=0xe8dcc4,o={cadre:0xf0e8d8,appui:P};
   b.en('brique',()=>b.box(0,0,-d/2,w,H,d,B));b.en('dalle',()=>{b.box(0,-.4,-d/2,w+.3,.9,d+.3,0xb8aea0);for(const s of [-1,1])for(const z of [0,-d])for(let i=0;i<round(H/.6);i++)b.box(s*(w/2-(i%2?.16:.28)+.05),.5+i*.6,z+(z?.12:-.12),i%2?.4:.64,.52,.34,P)});
   for(let j=1;j<n;j++)b.box(0,j*h-.06,.05,w+.12,.2,.2,P);const m=max(2,round(w/2.7));
   for(let j=1;j<n;j++)for(let i=0;i<m;i++){const x=-w/2+w*(i+.5)/m;M.fenetre(b,x,j*h+.7,.03,1.15,1.7,{...o,graine:seed*3+i+j*5,fleurs:j>1&&noise(i+j*3+seed)>.6?[0xe8583a,0xf48ab8,0xffd23a][(i+j)%3]:undefined,chat:i===1&&j===2&&seed%4===0});plan(b,[[x-.7,j*h+2.5],[x+.7,j*h+2.5],[x+.82,j*h+2.78],[x-.82,j*h+2.78]],.12,P);b.box(x,j*h+2.46,.12,.24,.4,.12,shade(P,1.1))}
   b.box(0,h+.42,.6,w*.86,.14,1.1,P,{under:1});M.garde(b,-w*.43,1.1,w*.43,1.1,h+.56,ENC,.24,.8);for(const s of [-1,1])M.garde(b,s*w*.43,.1,s*w*.43,1.1,h+.56,ENC,.24,.8);for(let i=0;i<4;i++)if(noise(i+seed)>.35)k.put('pot',-w*.36+i*w*.24,.8,i,.72,undefined,h+.56);
   b.box(0,H-.1,-d/2,w+.6,.34,d+.6,P);b.box(0,H+.24,-d/2,w+.9,.16,d+.9,shade(P,1.1));for(let i=0;i<round(w/.8);i++)b.box(-w/2+.4+i*.8,H-.36,.18,.2,.28,.3,P);b.box(0,H+.4,-d/2,w+.3,.4,d+.3,shade(B,.95),{top:0xb8aca0});
   if(!boutique){entree(k,0x3a5a4a,ENC);for(const s of [-1,1])for(const q of w>12?[.2,.37]:[.3])M.fenetre(b,s*w*q,.95,.03,1.3,1.5,{...o,graine:seed+s+q})}
   flancs(k,w,d,n,h,o,{sombre:0x3a424c,style:'brique',seed});return H+.8},
  // Enduit, volets et comble d'ardoise : celui où l'on met des géraniums.
  enduit(k,p){const {b,w,d,n,h,H,seed,boutique}=p,B=PASTEL[seed%5],V=VOLET[(seed*3+1)%5],P=0xfaf2e2,o={cadre:P,volets:V},T=p.tons;
   b.en('crepi',()=>b.box(0,0,-d/2,w,H,d,B));b.en('dalle',()=>b.box(0,-.4,-d/2,w+.24,1.1,d+.24,0xc4b8a8));b.box(0,h-.1,.04,w+.14,.22,.18,P);const m=max(2,round(w/3));
   for(let j=1;j<n;j++)for(let i=0;i<m;i++){const x=-w/2+w*(i+.5)/m;M.fenetre(b,x,j*h+.85,.03,1.15,1.4,{...o,graine:seed*3+i+j*5,fleurs:(i+j+seed)%2?[0xe8402a,0xf07ab0,0xffb03a][(i+seed)%3]:undefined});if((i+j+seed)%5===0)b.en('tissu',()=>{for(let q=0;q<5;q++)b.quad([x-.7+q*.28,j*h+1.78,.75],[x-.42+q*.28,j*h+1.78,.75],[x-.42+q*.28,j*h+2.36,.12],[x-.7+q*.28,j*h+2.36,.12],q%2?PAP:V)})}
   b.box(0,H-.12,-d/2,w+.5,.28,d+.5,P);
   // Comble brisé, lucarnes, souches de brique.
   const R=2.5,W=w+.3,D=d+.3,x0=W/2,z0=D/2,q=.86,g=(a,c)=>[a,H+c];b.en('tuile',()=>{const A=[[-x0,H+.1,.15],[x0,H+.1,.15],[x0,H+.1,-d-.15],[-x0,H+.1,-d-.15]],E=[[-x0*q,H+R,-.75],[x0*q,H+R,-.75],[x0*q,H+R,-d+.75],[-x0*q,H+R,-d+.75]];for(let i=0;i<4;i++){const j=(i+1)%4;b.quad(A[i],A[j],E[j],E[i],T[i%3],1.05,.86)}});b.box(0,H+R,-d/2,W*q+.2,.16,D-1.5,0x8a8078,{top:0xa89c90});
   for(let i=0;i<m;i++){const x=(-w/2+w*(i+.5)/m)*.92;b.box(x,H+.5,-.34,1.15,1.4,.9,P);M.fenetre(b,x,H+.66,.12,.8,1,{cadre:P,graine:seed+i*9});b.en('tuile',()=>{for(const s of [-1,1])b.quad(...(s>0?[[x+.78,H+1.82,.3],[x+.78,H+1.82,-.8],[x,H+2.36,-.8],[x,H+2.36,.3]]:[[x-.78,H+1.82,-.8],[x-.78,H+1.82,.3],[x,H+2.36,.3],[x,H+2.36,-.8]]),T[1])});b.tri([x-.66,H+1.88,.14],[x+.66,H+1.88,.14],[x,H+2.32,.14],P)}
   for(const s of [-1,1])M.cheminee(b,s*w*.36,H+R-.4,-d*.6,1.5);M.antenne(b,w*.1,H+R,-d*.5);
   if(!boutique){entree(k,V,shade(V,.8));for(const s of [-1,1])for(const f of w>12?[.22,.39]:[.32])M.fenetre(b,s*w*f,.95,.03,1.1,1.4,{...o,graine:seed+s+f,fleurs:0xe8402a})}
   flancs(k,w,d,n,h,{cadre:P,volets:V},{sombre:0x5a626c,style:'enduit',seed});return H+R},
  // Béton clair et loggias colorées : le quartier neuf.
  loggia(k,p){const {b,w,d,n,h,H,seed,boutique}=p,B=0xe8e4da,Q=[[0xe8a04a,0x3a9aa8],[0xd86a5a,0xf0c86a],[0x5aa88a,0xe8885a]][seed%3],o={cadre:0x4a5460,appui:0x9aa0a4,volets:undefined},E=1.15;
   b.en('beton',()=>{b.box(0,0,-d/2-E/2,w,H,d-E,B);b.box(0,-.4,-d/2,w+.2,.9,d+.2,0xa8a49c)});const m=max(2,round(w/3.6)),L=w/m;
   if(!boutique){b.en('beton',()=>{for(const s of [-1,1])b.box(s*(w/2-.2),0,-E/2,.4,h,E,B)});b.at(0,0,-E,0,()=>{entree(k,0x3a5a78,Q[0]);for(const s of [-1,1])b.box(s*w*.34,.9,.05,w*.22,1.5,.06,0x6fb0cc)})}else b.en('beton',()=>b.box(0,0,-E/2,w,h,E,B));
   b.en('beton',()=>{for(let j=1;j<=n;j++)b.box(0,j*h-.12,-E/2,w+.06,.24,E+.06,B,{under:1});for(let i=0;i<=m;i++)b.box(-w/2+L*i+(i?i<m?0:-.12:.12),h,-E/2,.24,H-h,E,B)});
   for(let j=1;j<n;j++)for(let i=0;i<m;i++){const x=-w/2+L*(i+.5),y=j*h+.12,c=Q[(i+j)%2],g=noise(i*3+j*7+seed);b.box(x,y,-E+.03,L-.26,h-.3,.05,(i*2+j+seed)%3?c:PAP);M.fenetre(b,x+(g>.5?.3:-.3),y+.1,-E+.07,min(1.9,L-1.2),2,{...o,graine:seed+i*3+j*11});
     if((i+j)%3===0)b.box(x,y,-.06,L-.26,.86,.05,shade(c,1.15));else M.garde(b,x-L/2+.14,-.06,x+L/2-.14,-.06,y,0x5a6470,.2,.86);
     if(g<.3)M.linge(b,x-L/2+.3,-.4,x+L/2-.3,-.4,y+1.9,i+j+seed);else if(g<.6){k.put('pot',x+L/2-.6,-.55,i,.8,undefined,y);b.box(x-.5,y,-.6,.5,.42,.4,[0xe8583a,0x3a8ab0][i%2])}else if(g<.8)b.at(x-L/2+.6,y+.1,-.5,N,()=>{for(const s of [-1,1])anneau(b,s*.36,.26,.24,.05,0,ENC,10);b.bar([-.36,.26,0],[.3,.66,0],.05,0xe8583a);b.bar([-.1,.66,0],[.3,.66,0],.05,0xe8583a)});else M.clim(b,x-L/2+.7,y+1.4,-E+.06,0)}
   b.en('beton',()=>b.box(0,H,-d/2,w+.1,.7,d+.1,B,{top:0xb4b0a8}));b.box(0,H+.7,-d/2,w-.3,.02,d-.3,0xa8a49c);flancs(k,w,d,n,h,o,{sombre:0x4a5460,style:'loggia',seed});sommet(k,w,d,H+.7,seed,B);return H+3},
  // Pavillons de l'académie : arcades, pilastres, toit bleu.
  campus(k,p){const {b,w,d,n,h,H,seed}=p,B=0xf6eedf,P=0xffffff,BL=0x3a5ab0,m=2*round(w/7.4)+1,L=w/m,o={cadre:P,appui:0xe0d4c0};
   b.en('crepi',()=>b.box(0,0,-d/2,w,H,d,B));b.en('dalle',()=>b.box(0,-.4,-d/2,w+.5,.9,d+.5,0xc4b8a8));
   for(let i=0;i<=m;i++){const x=-w/2+L*i;b.box(x,.5,.14,.62,H-.52,.36,P);b.box(x,.5,.18,.84,.5,.5,0xe0d4c0);b.box(x,H-.5,.18,.84,.3,.5,0xe0d4c0)}
   for(let i=0;i<m;i++){const x=-w/2+L*(i+.5),R=min(1.05,L/2-.5);if(i!==(m-1)/2){b.box(x,.75,.04,R*2,1.3,.05,0x4a7ab8);for(let q=0;q<8;q++){const a=q/8*PI,e=(q+1)/8*PI;b.tri([x,2.05,.07],[x+R*cos(a),2.05+.8*sin(a),.07],[x+R*cos(e),2.05+.8*sin(e),.07],0x5a90cc);b.bar([x+R*cos(a),2.05+.8*sin(a),.1],[x+R*cos(e),2.05+.8*sin(e),.1],.13,P)}for(const s of [-1,0,1])b.box(x+s*R,.7,.1,.09,s?1.4:2.1,.1,P);b.box(x,.6,.16,R*2+.4,.12,.36,0xe0d4c0)}
    for(let j=1;j<n;j++)M.fenetre(b,x,j*h+.7,.03,1.5,1.7,{...o,rideau:0xdfe8f4,graine:seed+i+j*7})}
   for(let j=1;j<n;j++)b.box(0,j*h-.02,.06,w+.1,.2,.24,0xe8dcc8);b.box(0,H-.1,-d/2,w+.9,.34,d+.9,P);b.at(0,0,0,0,()=>M.toit(b,0,H+.24,-d/2,w,3,d,C.bleu,.7,{mur:B}));
   for(const x of [-w*.3,0,w*.3]){b.box(x,H+.9,-.1,1.5,1.5,1.7,B);rond(b,x,H+1.7,.48,.78,0x5a90cc,14);anneau(b,x,H+1.7,.48,.1,.8,P,14);b.en('tuile',()=>{for(const s of [-1,1])b.quad(...(s>0?[[x+1.05,H+2.3,1],[x+1.05,H+2.3,-1.4],[x,H+3,-1.4],[x,H+3,1]]:[[x-1.05,H+2.3,-1.4],[x-1.05,H+2.3,1],[x,H+3,1],[x,H+3,-1.4]]),C.bleu[0])});b.tri([x-.85,H+2.38,.76],[x+.85,H+2.38,.76],[x,H+2.94,.76],B)}
   M.porte(b,0,.1,.06,2,2.4,0x8a4a26);b.en('dalle',()=>{b.box(0,-.2,.8,4,.3,1.6,0xe0d4c0);b.box(0,-.3,1.8,4.8,.25,.7,0xd0c4b0)});
   for(const s of [-1,1])b.at(s*w/2,0,-d/2,s*N,()=>{for(let j=0;j<n;j++)for(const X of [-d*.26,d*.26])M.fenetre(b,X,j*h+1,.03,1.3,1.5,{...o,graine:seed+j+X})});b.at(0,0,-d,PI,()=>{for(let i=0;i<m;i++)for(let j=0;j<n;j++)M.fenetre(b,-w/2+L*(i+.5),j*h+1,.03,1.4,1.5,{...o,graine:seed+i*3+j})});return H+3}
 };
 function immeuble(k,{w=12,d=10,n=4,mur,tons=C.bleu,boutique:q,seed=1,style}={}){
  const h=3,H=n*h+.4,p={b:k.b,w,d,n,h,H,mur,tons,seed,boutique:q};k.solid(0,-d/2,w,d,IMM[style||['brique','enduit','loggia'][seed%3]](k,p));if(q)boutique(k,w,h,q);
 }
 Object.assign(M,{vitrine:VITRINE,boutique,immeuble,signes:SIGNE,caisseDe,ardoise,rond,anneau,plan,fresque:FRESQUES});
})();
