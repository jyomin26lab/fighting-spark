'use strict';
// HISTOIRE, LES OBJETS DE LA RÉGION. Les répétés (arbres, lampes, fleurs) sont des instances ; les constructions (maisons, toits, clôtures) sont
// maçonnées dans le morceau. Couleurs et silhouettes d'après l'illustration de Hikari Town.
const mobilier=(()=>{
 const {prop,shade,noise,mix}=monde,{sin,cos,PI,max,min,abs,round,hypot,atan2,ceil,floor}=Math,TAU=PI*2;
 const C={mur:0xf4e6cc,muret:0xcfc4b4,bois:0x7a4526,bois2:0x9a5a30,tuile:[0xe8622a,0xf07a34,0xd8521f],bleu:[0x44589c,0x3a4a88,0x5068b0],vitre:0x9fd4ec,rideau:0xdfe8ff,encre:0x26283a,fonte:0x343a4c,or:0xffc832,
  dalle:[0xf0dcbc,0xe8d0ac,0xf6e6cc,0xdcc4a4,0xead6b8],joint:0xb89c7c,pierre:[0xb8b0ac,0xa8a0a0,0xc8c0b8],herbe:[0x86c03e,0x7eb83a,0x8ec844],roc:[0x7a7488,0x948ea0,0xaca6b4],rouge:0xe8402a,grille:0x1f8a68,sable:[0xf6dca4,0xf0d094,0xfae6b8],
  feuille:[0x3a7a28,0x5a9c2e,0x86bc36,0xb4d844],sombre:[0x2a6030,0x3a7a34,0x549a3a,0x78b444],cerise:[0xc868a8,0xe48cc8,0xf4aadc,0xffd0ee],hortensia:[0xb85cb0,0xd878cc,0xf0a0e0]};
 const tronc=(b,h,r,lean=.1)=>{b.cyl(0,-.1,0,r*1.7,r,h*.28,6,0x6e3f24);b.bar([0,h*.15,0],[lean,h*.8,lean*.4],r*1.7,0x7c4a2a);b.bar([lean*.6,h*.55,0],[-h*.2,h*.92,.1],r,0x7c4a2a);b.bar([lean*.6,h*.5,0],[h*.22,h*.86,-.15],r,0x6e3f24)};
 const couronne=(b,h,R,tones,seed,n=5)=>{b.blob(0,h,0,R,R*.78,R,0,seed,.26,tones);for(let i=0;i<n;i++){const a=i*TAU/n+seed;b.blob(cos(a)*R*.72,h-R*.18+.3*R*noise(i+seed),sin(a)*R*.72,R*.58,R*.46,R*.58,0,seed+i*3,.28,tones)}};
 prop('arbre',b=>{tronc(b,3.4,.2);couronne(b,4,1.75,C.feuille,1)},{r:.42,h:4,wind:1,clear:1});
 prop('arbre2',b=>{tronc(b,4.4,.26,-.15);couronne(b,5.1,2.2,C.feuille,7,6)},{r:.5,h:5,wind:1,clear:1});
 prop('chene',b=>{tronc(b,3,.24);couronne(b,3.7,1.9,C.sombre,4)},{r:.45,h:4,wind:1,clear:1});
 prop('cerisier',b=>{tronc(b,3.2,.2,.2);couronne(b,3.9,1.8,C.cerise,11,6)},{r:.42,h:4,wind:1,clear:1});
 prop('foret',b=>{b.cyl(0,0,0,.4,.3,2.4,5,0x5a3420);b.blob(0,4.6,0,3,3.1,3,0,5,.3,C.sombre)},{r:1.5,h:6,wind:1});
 prop('buisson',b=>{b.blob(0,.5,0,.85,.62,.8,0,3,.28,C.feuille);b.blob(.6,.36,.25,.52,.42,.5,0,8,.28,C.feuille)},{r:.55,h:.9,wind:1,clear:1});
 prop('hortensia',b=>{b.blob(0,.42,0,.8,.52,.72,0,3,.3,C.sombre);for(let i=0;i<7;i++){const a=i*2.4,r=.2+.13*i**.62;b.blob(cos(a)*r*1.4,.72+.16*noise(i),sin(a)*r*1.1,.26,.22,.26,0,i+20,.2,C.hortensia)}},{r:.55,h:.9,wind:1,clear:1});
 prop('fleurs',b=>{for(let i=0;i<9;i++){const a=i*2.4,r=.12*i**.75,x=cos(a)*r,z=sin(a)*r;b.tri([x-.07,0,z],[x+.07,0,z],[x,.3,z],0x5aa032);b.tri([x+.07,0,z],[x-.07,0,z],[x,.3,z],0x4a8c2a);b.blob(x,.34,z,.08,.06,.08,[0xffd23a,0xff8ac0,0xffffff][i%3],i,.1)}},{wind:1,flat:1});
 prop('touffe',b=>{for(let i=0;i<6;i++){const a=i*1.1,x=.16*cos(a),z=.16*sin(a),q=[x*1.9,.34+.1*noise(i),z*1.9];b.tri([x-.05,0,z],[x+.05,0,z],q,0x9ad244);b.tri([x+.05,0,z],[x-.05,0,z],q,0x78b832)}},{wind:1,flat:1});
 prop('palmier',b=>{let p=[0,0,0];for(let i=0;i<6;i++){const q=[.07*i*i*.5,(i+1)*.82,.02*i];b.bar(p,q,.36-.03*i,i%2?0xa87444:0x946238);p=q}for(let i=0;i<9;i++){const a=i/9*TAU,m=[p[0]+1.1*cos(a),p[1]+.35,p[2]+1.1*sin(a)],e=[p[0]+2.3*cos(a),p[1]-.6,p[2]+2.3*sin(a)],w=[-sin(a)*.34,0,cos(a)*.34],L=[m[0]+w[0],m[1]-.1,m[2]+w[2]],R=[m[0]-w[0],m[1]-.1,m[2]-w[2]];const c=i%2?0x6cb430:0x8ccc3c;for(const [u,v,s] of [[p,L,m],[p,m,R],[L,e,m],[m,e,R]]){b.tri(u,v,s,c);b.tri(u,s,v,shade(c,.7))}}b.blob(p[0]+.2,p[1]-.2,.15,.18,.2,.18,0x8a5a2a,2,.1);b.blob(p[0]-.15,p[1]-.25,-.1,.18,.2,.18,0x8a5a2a,5,.1)},{r:.35,h:4,wind:1,clear:1});
 prop('rocher',b=>{b.blob(0,.35,0,1.05,.78,.9,0,9,.34,C.roc);b.blob(.8,.2,.35,.52,.42,.5,0,4,.34,C.roc)},{r:.95,h:1.1,clear:1});
 prop('galet',b=>b.blob(0,.12,0,.42,.26,.36,0,3,.3,C.roc),{flat:0,clear:1});
 prop('lampe',b=>{b.box(0,0,0,.34,.3,.34,C.fonte);b.box(0,.3,0,.17,1.9,.17,C.fonte);b.box(0,2.2,0,.42,.08,.42,C.fonte);b.lum(()=>b.box(0,2.28,0,.3,.44,.3,0xffe08a));for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])b.box(i*.17,2.28,j*.17,.05,.44,.05,C.fonte);b.box(0,2.72,0,.52,.2,.52,C.fonte,{tx:.3,tz:.3})},{r:.24,h:2.6,clear:1});
 prop('borne',b=>{b.box(0,0,0,.3,.7,.3,C.fonte);b.lum(()=>b.box(0,.7,0,.24,.3,.24,0xffe08a));b.box(0,1,0,.38,.12,.38,C.fonte,{tx:.5,tz:.5})},{r:.24,h:1,clear:1});
 prop('banc',b=>{for(const i of [0,1,2])b.box(0,.42,-.2+i*.2,1.9,.08,.17,i%2?0xc07a3c:0xb06a30);b.box(0,.72,-.33,1.9,.14,.07,0xc07a3c);b.box(0,.92,-.36,1.9,.14,.07,0xb06a30);for(const s of [-1,1]){b.box(s*.72,0,0,.14,.42,.52,C.fonte);b.box(s*.72,.42,-.34,.1,.6,.08,C.fonte)}},{box:[1.9,.6],h:.8,clear:1});
 prop('poteau',b=>{b.cyl(0,0,0,.2,.13,9,6,0x8a7c74);b.box(0,0,0,.44,1,.44,0xb8b0a8);b.box(0,8.1,0,2.1,.14,.16,0x6a5e58);b.box(0,7.4,0,1.6,.14,.16,0x6a5e58);b.box(.42,6.1,0,.6,.95,.55,0xc8d0d8);for(const s of [-.9,-.4,.4,.9])b.cyl(s,8.24,0,.07,.05,.2,5,0xe8f0f4)},{r:.3,h:9,clear:1});
 prop('distributeur',b=>{b.box(0,0,0,1.05,2,.75,0xe8402a,{top:0xc8301f});b.box(0,.86,.385,.86,.98,.02,0xf6fbff);b.lum(()=>b.box(0,1.68,.39,.86,.16,.03,0xd0f6ff));for(let j=0;j<2;j++)for(let i=0;i<5;i++)b.box(-.32+i*.16,1+j*.33,.4,.1,.22,.05,[0x2a8ad8,0xffc23a,0x38b070,0xff7ab0,0xf07028][(i+j*2)%5]);b.box(0,.3,.385,.6,.22,.03,C.encre)},{box:[1.05,.75],h:2});
 prop('poubelle',b=>{b.cyl(0,0,0,.26,.32,.78,8,0x3a8a6a);b.cyl(0,.78,0,.36,.28,.1,8,0x2a5a4a)},{r:.32,h:.9,clear:1});
 prop('pot',b=>{b.cyl(0,0,0,.2,.28,.4,7,0xc8623a);b.blob(0,.66,0,.36,.4,.36,0,3,.3,C.feuille)},{r:.26,h:.9,wind:1,clear:1});
 prop('jardiniere',b=>{b.box(0,0,0,1.3,.34,.42,0xc87444);for(let i=0;i<8;i++)b.blob(-.5+i*.145,.46+.08*noise(i),.08*(i%2?1:-1),.14,.13,.14,[0xffd23a,0xffb020,0xfff08a][i%3],i,.2);b.blob(0,.36,0,.6,.14,.2,0x5a9c2e,3)},{box:[1.3,.42],h:.6,clear:1});
 prop('parasol',b=>{b.cyl(0,0,0,.05,.05,2.5,5,0xe8e0d0);b.cyl(0,2.1,0,1.6,0,.66,10,0xff8a3a,{stripe:0xfff4e0,open:1});b.cyl(0,.72,0,.75,.75,.07,10,0xb06a30,{under:1});b.cyl(0,0,0,.3,.1,.1,6,C.fonte);for(let i=0;i<4;i++){const a=i*PI/2+.6;b.box(1.15*cos(a),0,1.15*sin(a),.42,.46,.42,0x9a5a30)}},{r:1,h:1,clear:1});
 prop('velo',b=>{const roue=x=>{for(let i=0;i<10;i++){const a=i/10*TAU,c=(i+1)/10*TAU;b.bar([x+.36*cos(a),.38+.36*sin(a),0],[x+.36*cos(c),.38+.36*sin(c),0],.07,C.encre)}for(let i=0;i<4;i++){const a=i*PI/4;b.bar([x+.33*cos(a),.38+.33*sin(a),0],[x-.33*cos(a),.38-.33*sin(a),0],.018,0xd8dce4)}};roue(-.52);roue(.52);const j=0xffae1a;for(const [p,q] of [[[-.52,.38,0],[-.18,.86,0]],[[-.18,.86,0],[.36,.86,0]],[[-.1,.4,0],[.36,.86,0]],[[-.1,.4,0],[-.18,.9,0]],[[-.52,.38,0],[-.1,.4,0]],[[.36,.98,0],[.52,.38,0]]])b.bar(p,q,.065,j);b.box(-.2,.93,0,.3,.08,.16,C.encre);b.bar([.36,1.02,-.26],[.36,1.02,.26],.055,C.encre)},{box:[1.7,.4],h:1,clear:1});
 prop('voiture',b=>{const c=0xffffff;b.box(0,.3,0,3.5,.62,1.6,c,{tx:.97,tz:.94});b.box(-.15,.92,0,2.1,.62,1.46,0x4a6a88,{tx:.76,tz:.82,top:c});for(const x of [-1.1,1.1])for(const z of [-.74,.74])b.at(x,.34,z,0,()=>{for(let i=0;i<8;i++){const a=i/8*TAU,e=(i+1)/8*TAU,s=z>0?.13:-.13;b.quad([.33*cos(a),.33*sin(a),-s],[.33*cos(e),.33*sin(e),-s],[.33*cos(e),.33*sin(e),s],[.33*cos(a),.33*sin(a),s],0x22242e);b.tri([0,0,s],[.33*cos(a),.33*sin(a),s],[.33*cos(e),.33*sin(e),s],0x5a6070);b.tri([0,0,s],[.33*cos(e),.33*sin(e),s],[.33*cos(a),.33*sin(a),s],0x5a6070)}});b.lum(()=>{for(const z of [-.55,.55])b.box(1.73,.56,z,.05,.16,.28,0xfff4c0)});for(const z of [-.55,.55])b.box(-1.73,.56,z,.05,.16,.28,0xe03a2a)},{box:[3.5,1.6],h:1.5,clear:1});
 prop('lanterne',b=>{b.box(0,0,0,.8,.2,.8,0xb0a8a4);b.cyl(0,.2,0,.18,.16,.8,6,0xc0b8b4);b.box(0,1,0,.62,.14,.62,0xb0a8a4);b.box(0,1.14,0,.44,.4,.44,0xd0c8c0);b.lum(()=>b.box(0,1.2,.215,.24,.26,.03,0xffd070));b.box(0,1.54,0,.95,.28,.95,0xa09894,{tx:.3,tz:.3})},{r:.4,h:1.7,clear:1});
 prop('banniere',b=>{b.cyl(0,0,0,.1,.08,5.4,6,C.fonte);b.box(.5,5.1,0,1.15,.08,.08,C.fonte);b.box(.55,2.7,0,.95,2.4,.05,0xf07a1c);for(const s of [1,-1])b.at(.55,3.95,0,s>0?0:PI,()=>b.etoile(0,0,.03,.36,0xffffff,.02));b.tri([.07,2.7,.02],[.55,2.3,.02],[1.03,2.7,.02],0xf07a1c);b.tri([1.03,2.7,-.02],[.55,2.3,-.02],[.07,2.7,-.02],0xd8661a)},{r:.22,h:5,clear:1});
 prop('projecteur',b=>{b.cyl(0,0,0,.16,.1,7.4,6,C.fonte);b.box(0,7.2,0,1.9,1,.2,C.fonte);b.lum(()=>{for(let i=0;i<8;i++)b.box(-.68+(i%4)*.45,7.3+(i>>2)*.46,.12,.32,.34,.06,0xfff8e0)})},{r:.24,h:7,clear:1});
 prop('caisse',b=>{b.box(0,0,0,.9,.7,.7,0xb87a40);for(const y of [.05,.38])b.box(0,y,.36,.94,.24,.04,0xd09450)},{box:[.9,.7],h:.7,clear:1});
 prop('carton',b=>{b.box(0,0,0,.8,.6,.6,0xc89a64,{top:0xe0b480});b.box(0,.59,0,.12,.02,.6,0xf0d8a8)},{box:[.8,.6],h:.6,clear:1});

 // ── Constructions. Toutes reçoivent le kit du morceau et travaillent dans son repère courant.
 const M={
  // Toit à deux pans, faîte le long de x : rangs de tuiles décalés, nervures et faîtière.
  toit(b,x,y,z,w,h,d,tons,over=.6){
   const D=d/2+over,W=w/2+over*.8,rows=max(3,round(D/.95)),slope=h/D*(D);for(const s of [1,-1]){
    for(let i=0;i<rows;i++){const p=i/rows,q=(i+1)/rows,z0=s*D*(1-p),z1=s*D*(1-q),y0=y+slope*p-over*h/(d/2+over)*0,y1=y+slope*q,l=.09,c=tons[(i+(s>0?0:1))%tons.length];const A=[x-W,y0+l,z+z0],B=[x+W,y0+l,z+z0],E=[x+W,y1,z+z1],F=[x-W,y1,z+z1];s>0?b.quad(A,B,E,F,c):b.quad(B,A,F,E,c);const G=[x-W,y0,z+z0],H=[x+W,y0,z+z0];s>0?b.quad(G,H,B,A,shade(c,.62)):b.quad(H,G,A,B,shade(c,.62))}
    const n=max(3,round(w/.95));for(let i=0;i<=n;i++){const X=x-W+.1+(2*W-.2)*i/n;b.bar([X,y+.13,z+s*D],[X,y+slope+.08,z],.13,tons[(i+1)%tons.length],.1)}
    const u=[x-W+.2,y-.02,z+s*(D-.1)],v=[x+W-.2,y-.02,z+s*(D-.1)];b.bar(u,v,.14,shade(tons[0],.45));
   }
   b.bar([x-W-.1,y+h+.12,z],[x+W+.1,y+h+.12,z],.36,shade(tons[0],.8),.26);for(const s of [-1,1])b.box(x+s*(W+.05),y+h+.05,z,.22,.42,.46,shade(tons[0],.7));
   // Pignons.
   for(const s of [-1,1]){const X=x+s*w/2,P=[X,y,z+d/2],Q=[X,y,z-d/2],R=[X,y+h*(d/2)/(d/2+over)+.0+h*over/(d/2+over)-.02,z];s>0?b.tri(P,Q,R,C.mur):b.tri(Q,P,R,C.mur)}
  },
  fenetre(b,x,y,z,w=1.5,h=1.2,o={}){b.box(x,y-.1,z,w+.3,h+.2,.08,C.bois);const f=o.nuit?0xffd070:C.vitre;(o.nuit?fn=>b.lum(fn):fn=>fn())(()=>b.box(x,y,z+.02,w,h,.08,f));if(!o.nuit)for(const s of [-1,1])b.box(x+s*w*.33,y,z+.03,w*.26,h,.08,C.rideau);b.box(x,y,z+.05,.08,h,.08,C.bois);b.box(x,y+h*.5,z+.05,w,.06,.08,C.bois);b.box(x,y-.16,z+.08,w+.4,.1,.22,C.bois2)},
  porte(b,x,y,z,w=1.3,h=2.3,c=C.bois2){b.box(x,y,z,w+.36,h+.2,.12,C.bois);b.box(x,y,z+.04,w,h,.12,c);for(const s of [-1,1])b.box(x+s*w*.24,y+h*.42,z+.07,w*.3,h*.42,.1,C.vitre);b.box(x+w*.36,y+h*.3,z+.12,.08,.3,.08,C.or)},
  // Maison : façade vers +z. etages 1 ou 2 ; auvent : toit bas sur la façade.
  maison(k,x,z,{w=9,d=7,h=3,tons=C.bleu,etages=1,ry=0,porte=0,mur=C.mur,solide=true,boutique,ouverte}={}){
   const b=k.b;b.at(x,0,z,ry,()=>{
    if(solide)k.solid(0,-d/2,w,d,etages*h+2.6);
    b.box(0,-.4,-d/2,w+.3,.7,d+.3,C.pierre[0]);b.box(0,.3,-d/2,w,h-.3,d,mur);
    for(const s of [-1,1]){b.box(s*(w/2-.12),.3,.02,.24,h-.3,.12,C.bois)}b.box(0,h-.24,.02,w,.24,.14,C.bois);
    if(boutique)M.boutique(k,w,h,boutique);
    else{const px=porte*w*.3;M.porte(b,px,0,.03);b.box(px,0,.6,1.9,.16,1,C.pierre[2]);for(const X of [-w*.3,w*.3,0])if(abs(X-px)>1.7&&w>5)M.fenetre(b,X,1.05,.03,w>8?1.9:1.4);
     b.box(px,2.62,.5,2.3,.12,1.1,tons[0]);}
    let top=h;
    if(etages===2){const s=.86,W=w*s,D=d*.8;M.auvent(b,w,h,tons);b.box(0,h,-d/2-.2,W,h*.94,D,mur);for(const X of [-W*.27,W*.27])M.fenetre(b,X,h+.85,-d/2-.2+D/2+.03,W*.3);for(const q of [-1,1])b.box(q*(W/2-.12),h,-d/2-.18+D/2,.24,h*.94,.1,C.bois);top=h*1.94;b.at(0,0,-d/2-.2,0,()=>M.toit(b,0,top,0,W,w>10?2.6:2,D,tons))}
    else M.toit(b,0,top,-d/2,w,min(2.6,d*.32),d,tons);
    // Côtés : une fenêtre chacun, une descente de gouttière.
    for(const s of [-1,1])b.at(s*w/2,0,-d/2,s*PI/2,()=>M.fenetre(b,0,1.1,.03,1.4));
    b.bar([w/2-.1,.2,.16],[w/2-.1,h,.16],.12,shade(tons[0],.5));
   });
  },
  auvent(b,w,y,tons){const n=round(w/.95),W=w/2+.5;for(let i=0;i<2;i++){const c=tons[i];b.quad([-W,y-.42+i*.36,1.25-i*.72],[W,y-.42+i*.36,1.25-i*.72],[W,y-.02+i*.3,.5-i*.62],[-W,y-.02+i*.3,.5-i*.62],c)}b.quad([-W,y-.52,1.25],[W,y-.52,1.25],[W,y-.42,1.25],[-W,y-.42,1.25],shade(tons[0],.6));b.quad([W,y-.44,1.24],[-W,y-.44,1.24],[-W,y-.1,-.1],[W,y-.1,-.1],shade(C.bois,.8));for(let i=0;i<=n;i++){const X=-W+.08+(2*W-.16)*i/n;b.bar([X,y-.34,1.26],[X,y+.3,-.2],.13,tons[2-i%2],.1)}},
  // Devanture : store rayé, vitrine éclairée, étal selon le commerce.
  boutique(k,w,h,{store=[0xff7a2a,0xfff4e0],genre,porte=0}){
   const b=k.b,W=w-.8,n=round(W/.55),px=porte*w*.3;b.box(0,.35,.02,W,1.95,.1,C.bois);b.lum(()=>b.box(0,.5,.06,W-.3,1.62,.06,0xffdf9a));for(let i=1;i<5;i++)b.box(-W/2+W*i/5,.5,.1,.1,1.62,.06,C.bois2);
   M.porte(b,px,0,.08,1.3,2.2,0x3a6a78);
   for(let i=0;i<n;i++){const x0=-W/2+W*i/n,x1=x0+W/n,c=store[i%2];b.quad([x0,2.35,1.5],[x1,2.35,1.5],[x1,2.95,.05],[x0,2.95,.05],c);b.quad([x0,2.12,1.52],[x1,2.12,1.52],[x1,2.36,1.5],[x0,2.36,1.5],shade(c,.9));b.quad([x1,2.34,1.5],[x0,2.34,1.5],[x0,2.94,.04],[x1,2.94,.04],shade(c,.6))}
   const etal=(X,cols)=>{b.box(X,0,.95,1.9,.6,.8,0xb87a40);for(let i=0;i<12;i++)b.blob(X-.75+(i%6)*.3,.7+.06*(i%2),.75+.36*floor(i/6),.15,.14,.15,cols[i%cols.length],i,.12);k.solid(X,.95,1.9,.8,.8,0,{clear:1})};
   if(genre==='primeur'){etal(-w*.3,[0xe8402a,0xffb02a,0x7ac23a]);etal(w*.3,[0xffd23a,0xff7a3a,0xa84ac8])}
   if(genre==='boulanger')etal(w*.3,[0xe0a050,0xc8803a,0xf0c070]);
   if(genre==='vetements')for(const X of [-w*.32,w*.32]){b.box(X,.55,.12,.1,1.2,.08,0x8a5a34);b.box(X,1,.16,.72,.8,.14,X<0?0xe8503a:0x2a6fd8,{tx:.8});b.box(X,.62,.16,.6,.4,.12,0x26304a);b.blob(X,1.98,.14,.17,.19,.14,0xf6e6d0,4,.05)}
   if(genre==='livres')for(let i=0;i<9;i++)b.box(-w*.4+i*.2,.62,.16,.15,.55+.1*(i%3),.1,[0xc84a3a,0x3a7ac8,0xffc23a,0x3a9a6a][i%4]);
  },
  // Muret de pierre claire le long d'un segment, avec chaperon.
  muret(k,x0,z0,x1,z1,h=1,o={}){const b=k.b,L=hypot(x1-x0,z1-z0),a=atan2(-(z1-z0),x1-x0),n=max(1,round(L/1.3));b.at((x0+x1)/2,o.y||0,(z0+z1)/2,a,()=>{for(let i=0;i<n;i++)b.box(-L/2+L*(i+.5)/n,-.2,0,L/n-.03,h+.2,o.e||.42,(o.tons||C.pierre)[floor(noise(i+x0*3+z0)*3)]);b.box(0,h,0,L+.1,.14,(o.e||.42)+.16,o.cap??0xe8dccc);if(!o.libre)k.solid(0,0,L,o.e||.42,h+.2+(o.pas||0),0,{clear:h<2.2})})},
  barriere(k,x0,z0,x1,z1,o={}){const b=k.b,L=hypot(x1-x0,z1-z0),a=atan2(-(z1-z0),x1-x0),n=max(1,round(L/2.1)),y=o.y||0,h=o.h||1,c=o.c??0xa8622e;b.at((x0+x1)/2,y,(z0+z1)/2,a,()=>{for(let i=0;i<=n;i++){const X=-L/2+L*i/n;b.box(X,-.1,0,.22,h+.14,.22,shade(c,.85));b.box(X,h,0,.27,.13,.27,C.encre)}for(const q of [.38,.76])b.box(0,h*q,0,L,.13,.1,q<.5?c:shade(c,1.18));if(!o.libre)k.solid(0,0,L,.3,h+.2,0,{clear:1})})},
  grillage(k,x0,z0,x1,z1,h=2.6,o={}){const b=k.b,L=hypot(x1-x0,z1-z0),a=atan2(-(z1-z0),x1-x0),n=max(1,round(L/3)),g=o.c??C.grille;b.at((x0+x1)/2,o.y||0,(z0+z1)/2,a,()=>{b.box(0,-.2,0,L,.5,.3,0xc8beb0);for(let i=0;i<=n;i++)b.box(-L/2+L*i/n,.3,0,.12,h-.3,.12,g);b.box(0,h,0,L,.09,.1,g);b.box(0,.34,0,L,.07,.08,g);const p=.62,m=ceil((L+h)/p);for(let i=0;i<m;i++)for(const s of [1,-1]){let X=-L/2+i*p,Y=.34,E=X-(h-.34),F=h;if(X>L/2){Y+=X-L/2;X=L/2}if(E<-L/2){F-=-L/2-E;E=-L/2}if(Y>=F)continue;const w=.03,A=s>0?X:-X,B=s>0?E:-E;b.quad([A-w,Y,0],[A+w,Y,0],[B+w,F,0],[B-w,F,0],0x3aa07c);b.quad([A+w,Y,0],[A-w,Y,0],[B-w,F,0],[B+w,F,0],0x2c8466)}k.solid(0,0,L,.24,h,0,{clear:1})})},
  // Chemin dallé le long d'une ligne : les nœuds sont dérangés, les joints restent visibles.
  chemin(b,pts,w,y=()=>0,{size=1.25,tons=C.dalle,lift=.03,bord=true}={}){
   const c=new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),L=c.getLength(),n=max(2,round(L/size)),m=max(2,round(w/size)),P=[],q=new THREE.Vector3(),g=new THREE.Vector3();
   for(let i=0;i<=n;i++){c.getPointAt(i/n,q);c.getTangentAt(i/n,g);const r=[];for(let j=0;j<=m;j++){const e=j===0||j===m,u=(j/m-.5)*w+(e?0:(noise(i*3.3+j*7.1+pts[0][0])-.5)*size*.5),v=i===0||i===n?0:(noise(i*5.7+j*2.3+pts[0][1])-.5)*size*.5,x=q.x-g.z*u+g.x*v,z=q.z+g.x*u+g.z*v;r.push([x,z])}P.push(r)}
   for(let i=0;i<n;i++){const A=P[i],B=P[i+1],h=([x,z],d=0)=>[x,y(x,z)+lift+d,z];b.quad(h(A[0]),h(A[m]),h(B[m]),h(B[0]),C.joint);
    for(let j=0;j<m;j++){const Q=[A[j],A[j+1],B[j+1],B[j]],o=Q.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]),R=Q.map(p=>{const d=hypot(p[0]-o[0],p[1]-o[1])||1;return h([p[0]-(p[0]-o[0])/d*.05,p[1]-(p[1]-o[1])/d*.05],.014)});b.quad(R[0],R[1],R[2],R[3],tons[floor(noise(i*9.1+j*4.7+pts[0][0])*tons.length)])}}
   return c;
  },
  marches(k,x0,x1,z0,z1,y0,y1,{tons=C.dalle,n}={}){const b=k.b,N=n||max(2,round(abs(y1-y0)/.24)),d=(z1-z0)/N;for(let i=0;i<N;i++)b.box((x0+x1)/2,min(y0,y1)-.4,z0+d*(i+.5),x1-x0,mix(y0,y1,(i+1)/N)-min(y0,y1)+.4,abs(d)+.02,shade(tons[i%tons.length],.93),{top:tons[(i*3+1)%tons.length]});k.floor({x0,x1,z0:min(z0,z1),z1:max(z0,z1),y0:z0<z1?y0:y1,y1:z0<z1?y1:y0,axe:'z'})},
  // Panneau de rue : flèche et pictogramme plutôt que des mots.
  panneau(b,x,z,ry,dessin,h=2.2){b.at(x,0,z,ry,()=>{b.cyl(0,0,0,.09,.07,h,6,C.fonte);b.box(0,h-.1,.04,1.3,.8,.1,0x2a6a9a);b.box(0,h-.03,.1,1.16,.66,.02,0xf6f0e0);b.at(0,h+.3,.13,0,()=>dessin(b))})},
  // Panier de basket, but de football, filet : les terrains de la ville.
  panier(k,x,z,ry){const b=k.b;b.at(x,0,z,ry,()=>{b.box(0,0,-1.1,.5,1.5,.5,0xf07a2a);b.box(0,1.5,-1.1,.36,1.9,.36,0x26346a);b.bar([0,3.3,-1.1],[0,3.5,-.2],.24,0x26346a);b.box(0,3,-.12,1.9,1.35,.09,0xffffff);b.box(0,3.02,-.07,1.9,.08,.02,C.rouge);for(const [X,Y,W,H] of [[0,4.27,1.9,.08],[-.91,3,.08,1.35],[.91,3,.08,1.35],[0,3.25,.7,.06],[0,3.75,.7,.06],[-.32,3.25,.06,.55],[.32,3.25,.06,.55]])b.box(X,Y,-.06,W,H,.02,C.rouge);for(let i=0;i<10;i++){const a=i/10*TAU,c=(i+1)/10*TAU;b.bar([.3*cos(a),3.15,.36+.3*sin(a)],[.3*cos(c),3.15,.36+.3*sin(c)],.06,0xf0602a);b.bar([.3*cos(a),3.13,.36+.3*sin(a)],[.17*cos(c),2.7,.36+.17*sin(c)],.025,0xffffff)}k.round(0,-1.1,.35,3,{clear:1})})},
  but(k,x,z,ry,w=6,h=2.5){const b=k.b;b.at(x,0,z,ry,()=>{for(const s of [-1,1]){b.box(s*w/2,0,0,.15,h,.15,0xffffff);b.bar([s*w/2,h,0],[s*w/2,.05,-1.8],.06,0xdfe6ea);k.round(s*w/2,0,.14,h,{clear:1})}b.box(0,h,0,w+.15,.15,.15,0xffffff);for(let i=0;i<=12;i++){const X=-w/2+w*i/12;b.bar([X,h,0],[X,.05,-1.8],.025,0xf0f4f6)}for(let j=0;j<5;j++){const q=j/5;b.bar([-w/2,h*(1-q),-1.8*q],[w/2,h*(1-q),-1.8*q],.025,0xf0f4f6)}k.solid(0,-1.4,w,1,h,0,{clear:1})})},
  filet(k,x,z,ry,L,h,sol=.25,c=0xffffff){const b=k.b;b.at(x,0,z,ry,()=>{for(const s of [-1,1]){b.cyl(s*L/2,0,0,.09,.09,h+.15,6,C.encre);k.round(s*L/2,0,.1,h,{clear:1})}b.box(0,h-.06,0,L,.12,.05,c);const n=round(L/.4);for(let i=0;i<=n;i++)b.box(-L/2+L*i/n,h*sol,0,.025,h*(1-sol),.025,0x3a4050);for(let j=0;j<4;j++)b.box(0,mix(h*sol,h,j/4),0,L,.025,.025,0x3a4050);k.solid(0,0,L,.12,h,0,{clear:1})})},
  lignes(b,x,z,w,d,y,col=0xffffff,e=.12){b.rect(x-w/2,z-d/2,x+w/2,z-d/2+e,y,col);b.rect(x-w/2,z+d/2-e,x+w/2,z+d/2,y,col);b.rect(x-w/2,z-d/2,x-w/2+e,z+d/2,y,col);b.rect(x+w/2-e,z-d/2,x+w/2,z+d/2,y,col)},
  // Symbole de NULL : une étincelle fendue en travers.
  symboleNull(b,x,y,z,r,c=0xb04aff){b.etoile(x,y,z,r,c,.03);b.bar([x-r*.5,y+r*.72,z+.05],[x+r*.5,y-r*.72,z+.05],r*.16,0x14121c,.04)}
 };
 return {C,M};
})();
