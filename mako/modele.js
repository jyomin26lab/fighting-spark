'use strict';
// MAKO, LA NAGEUSE REQUIN, d'après les trois planches d'Alexandre (dossier du projet, hors dépôt).
// Toutes les mesures sont lues sur les planches, en pixels (685 du talon au sommet du crâne), puis mises à l'échelle du jeu par U : la fiche MORPHS de Mako (athletes.js) vient des mêmes relevés.
// Vue de face, la gauche de la planche est le côté -x : le bras nu, le nœud de la ceinture. C'est aussi le côté de la caméra, comme sur l'illustration.
// Limite : comme pour Naël, les épaisseurs et les couleurs de #morpho ne changent pas ces pièces.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,sign,hypot}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,borne=(v,a=0,b=1)=>max(a,min(b,v));
 const {atelier,matiere,uni,rect,trait,tourner}=window.peinture,U=.0041,u=l=>l.map(v=>v*U),px=l=>l.map(f=>f.map(p=>u(p)));
 // Une couleur : ombre, moyen, clair, éclat, relevés sur l'illustration.
 const TENUE1={peau:[0xa8504a,0xdd7658,0xf3926a,0xffb48c],bleu:[0x232d62,0x31448c,0x4059a8,0x5c79c8],aileron:[0x4458a6,0x5f7bca,0x7895e2,0x9db6f4],panneau:[0xa595b2,0xcdbfd2,0xe3dae8,0xf4eff6],corail:[0xb43c48,0xe65a50,0xfd7463,0xff9c86],
  cheveu:[0x1c5663,0x277880,0x349394,0x58b6ae],bande:[0xbd9d9c,0xe4cec5,0xf6eae1,0xfffaf4],dent:[0x2a4696,0x365cb8,0x4672d0,0x6c94e6],monture:[0xa99cb8,0xcfc6da,0xeae4ef,0xfcfaff],verre:[0x6a98bb,0x94c2dc,0xbfe2f0,0xf2fcff]};
 // Tenue 2 : le grand requin blanc, combinaison perle, plastron océan et ceinture dorée.
 const TENUE2={...TENUE1,bleu:[0xa79fbc,0xd2cddf,0xeceaf3,0xfdfcff],aileron:[0x1e4a7c,0x2b67a2,0x3b82c2,0x64a6de],panneau:[0x17355e,0x22497c,0x2e5f9a,0x4a80ba],corail:[0xb6742a,0xe8a63c,0xfcc65c,0xffe08e],cheveu:[0x181c3c,0x252c56,0x343f72,0x505e96],dent:[0xb6742a,0xe8a63c,0xfcc65c,0xffe08e],monture:[0x17355e,0x22497c,0x2e5f9a,0x4a80ba],verre:[0xb6742a,0xf0b04a,0xffd478,0xfff0b8]};
 let P=TENUE1;
 const BLANC=[0xd8c4cc,0xf8f0ee,0xfefaf8,0xfefaf8],IRIS=uni(0x2f9a90),NOIR=uni(0x1c1a2a),PUPILLE=uni(0x14414a),REFLET=uni(0xffffff),SOURCIL=uni(0x22303c),FARD=uni(0xc05a48),BOUCHE=uni(0x7a2c30),LEVRE=uni(0xd9604f),DENT=uni(0xfff8f2),GORGE=uni(0x4a1826),SIGNE=uni(0xf6eaf0);
 // Le corps nu de la planche, en pixels : [x, y, z] mini, puis maxi. Les membres vont de 0 à 1 le long de l'os.
 const CORPS={visage:[-40,-53,-47,40,56,46],veste:[-58,-30,-38,58,205,54],bras:[-18,0,-18,18,1,18],'avant-bras':[-15,0,-15,15,1,15],main:[-6,-22,-12,84,26,18],cuisse:[-35,0,-35,35,1,35],jambe:[-30,0,-28,26,1,28],pied:[-34,-51,-26,78,0,26]};
 const OS=/bras|cuisse|jambe/;

 // ── Tête : demi-profils [x, z] de l'avant vers l'arrière, par hauteur. Menton fin, joues plates.
 const PROFIL=[[-52,[[0,33],[6,31.5],[10,26],[9,17],[5,9],[0,6]]],[-43,[[0,37.5],[10,34.5],[19,23],[21.5,8],[14,-5],[0,-9]]],[-28,[[0,39.5],[15,36],[28,23],[31.5,3],[24,-18],[0,-25]]],
  [-10,[[0,39],[17,36.5],[31,24.5],[35,2],[25,-21],[0,-32]]],[10,[[0,41],[18,38],[32,25],[36,0],[27,-26],[0,-37]]],[28,[[0,36],[16,33],[29,21],[34,-3],[27,-26],[0,-36]]],[44,[[0,18],[12,16],[20,8],[22,-5],[18,-20],[0,-26]]]];
 // Le bonnet : hauteur, demi-largeur, avant, arrière. bonnet(a, y, e) : le point d'azimut a (0 devant), à e pixels de sa surface.
 const CALOTTE=[[-40,20,30,-23],[-28,30,36,-32],[-10,38,40,-43],[5,40.5,42.5,-46.5],[20,40,42,-47],[31,36.5,37,-43.5],[41,29,28,-35],[48,18,16,-23],[52,5,4,-9]];
 const bonnet=(a,y,e=0)=>{let i=1;while(i<CALOTTE.length-1&&CALOTTE[i][0]<y)i++;const [p,q]=[CALOTTE[i-1],CALOTTE[i]],k=borne((y-p[0])/(q[0]-p[0])),[x,f,b]=[1,2,3].map(c=>mix(p[c],q[c],k)),m=(f+b)/2,r=(f-b)/2;return [(x+e)*sin(a),y,m+(r+e)*cos(a)]};
 const HUMEURS={calme:{lid:.3,s:[0,0],bou:'coin'},hargne:{lid:.22,s:[-2,1.6],bou:'dents'},mal:{lid:1,s:[3,-3],bou:'cri'},joie:{lid:.12,s:[1.6,1.2],bou:'rire'}};
 function visage({lid,s:[dedans,dehors],bou}){
  const A=atelier();
  A.hull(PROFIL.map(([y,h])=>[...h.map(([x,z])=>u([x,y,z])),...h.slice(1,-1).reverse().map(([x,z])=>u([-x,y,z]))]),P.peau,{uv:p=>[p[0],p[1]],tag:i=>i<3||i>6?'face':'',ao:(i,j)=>j===1?.3:0});A.lisser();
  const X=(l,pal,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x*U,y*U])),pal,o)},M=(l,pal,o)=>A.decouper('face',l.map(f=>f.map(p=>u(p))),pal,o);
  if(lid<1){
   const h=mix(-1.5,-7,lid);
   X([[[9,-5],[22,2],[29,1],[27,-5],[13,-11]]],FARD);
   X([[[8.6,-13],[12,-8.5],[17,h-1.5],[25.6,h+1],[27,-4.5],[22,-12.6],[15,-14.6]]],BLANC);
   const rond=(r,k)=>[Array.from({length:8},(_,i)=>[16.2+r*cos((i+.5)*TAU/8),-8.8+k*r*sin((i+.5)*TAU/8)])];
   X(rond(5.2,1.15),IRIS,{seul:[BLANC]});X(rond(2.7,1.25),PUPILLE,{seul:[IRIS]});X([rect(17,19.2,-7.6,-5.2)],REFLET,{seul:[IRIS,PUPILLE]});
   // Les cils : une aile épaisse qui file vers la tempe.
   X([[[7.4,-13.6],[9.4,-13.4],[13.6,h-3.6],[12.4,h-1.4]],[[13.6,h-3.6],[18,h-1.6],[17.6,h+1.4],[12.4,h-1.4]],[[18,h-1.6],[26.4,h+1],[33.5,h+6.2],[17.6,h+1.4]],[[26.4,h+1],[26.6,-6],[28.6,-5],[33.5,h+6.2]]],NOIR);
  }else X([...trait([[8,-9],[17,-12.6],[29,-6]],1.4),...trait([[10,-5],[19,-6]],.9)],NOIR);
  // Les sourcils : épais, plongeant vers le nez.
  X([[[6.6,-1.6+dedans],[20,5+dedans],[20.5,10+dedans],[7,3.4+dedans]],[[20,5+dedans],[32.5,6.4+dehors],[20.5,10+dedans]]],SOURCIL);
  // Le sourire de l'illustration : il monte d'un côté et montre les dents.
  if(bou==='coin'){M([[[-12,-32],[0,-34.6],[2,-39.8],[-6,-38.4]],[[0,-34.6],[14.5,-29.6],[9.4,-37],[2,-39.8]]],GORGE);M([[[-10,-33.2],[0,-35.4],[1.6,-38.4],[-5,-37.2]],[[0,-35.4],[12.4,-31.2],[8.4,-36],[1.6,-38.4]]],DENT);M([[[-3.4,-41.4],[4,-41.4],[2.4,-43],[-2,-43]]],LEVRE)}
  if(bou==='dents'){M([[[-11,-31.6],[11,-31.6],[9.6,-40],[-9.6,-40]]],GORGE);M([[[-10,-32.4],[10,-32.4],[9.4,-35.4],[-9.4,-35.4]],[[-9,-36.4],[9,-36.4],[8.4,-39],[-8.4,-39]]],DENT)}
  if(bou==='cri')M([[[-4,-31.5],[4,-31.5],[7,-36.5],[4,-43],[-4,-43],[-7,-36.5]]],GORGE);
  if(bou==='rire'){M([[[-12,-30.6],[12,-30.6],[7.6,-40.6],[0,-42.6],[-7.6,-40.6]]],GORGE);M([[[-10.4,-31.7],[10.4,-31.7],[8.2,-36.2],[0,-37.8],[-8.2,-36.2]]],DENT)}
  const q=(a,b,c,ao=0)=>A.tri(u(a),u(b),u(c),P.peau,{ao});for(const s of [-1,1]){const h=[0,-9,38.6],b=[0,-22.5,46],w=[s*4.6,-26,38.6],l=[0,-27.6,39.6];s>0?(q(h,w,b,.18),q(b,w,l,.45)):(q(h,b,w),q(b,l,w,.45))}
  A.lisser();return A.geometrie();
 }

 // Un anneau du buste : une ellipse un peu carrée, d'avant (av) en arrière (ar). Il part du milieu du devant.
 const carre=(v,e=.86)=>sign(v)*abs(v)**e,anneau=(y,x,av,ar,n=16)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,c=carre(cos(a));return u([x*carre(sin(a)),typeof y==='function'?y(x*sin(a)):y,c>0?c*av:c*ar])});
 // Hauteur, demi-largeur, avant, arrière.
 const TORSE=[[44,43,45,24],[60,37,43,20],[80,34.5,41,18],[102,36.5,44,19],[128,43,49,25],[148,48,53,30],[166,51,54,33],[184,50,47,33],[199,43,32,29],[208,24,20,21],[214,17,17,14]];
 const NOEUD=[-33,60,34],RACINE=[-7,26,-43];

 // ── Les étoffes : la queue de cheval en queue de requin, et les deux bouts de la ceinture.
 // Elles sont dessinées de profil, dans un plan : x vers l'avant du corps, y vers le haut. Leur repère suit le corps, pas la tête : elles filent toujours derrière elle.
 // Une lame le long d'un chemin : à chaque rang, trois colonnes en travers.
 const lame=(origine,pts,larg)=>pts.map(([x,y],j)=>{const a=pts[max(0,j-1)],b=pts[min(pts.length-1,j+1)],l=hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];return [-1,0,1].map(q=>u([origine[0]+x+n[0]*q*larg[j],origine[1]+y+n[1]*q*larg[j],origine[2]]))});
 const CHEMIN=[[0,0],[-26,-10],[-70,-32],[-118,-34],[-166,-46],[-204,-80],[-203,-116],[-176,-146],[-190,-172]],LARGE=[12,36,33,29,27,25,21,16,33];
 const COURSE=[[0,0],[-26,-4],[-70,-14],[-116,-12],[-160,-26],[-204,-40],[-246,-34],[-284,-46],[-306,-50]];
 // La fourche : deux pointes et leur creux.
 const queue=(pts,f)=>[...lame(RACINE,pts,LARGE),f.map(([x,y])=>u([RACINE[0]+x,RACINE[1]+y,RACINE[2]]))];
 const REPOS=queue(CHEMIN,[[-286,-184],[-219,-198],[-206,-252]]),ELAN=queue(COURSE,[[-388,2],[-336,-54],[-390,-96]]);
 const RQ=REPOS.length;
 // Une mèche pleine, pliée sur son arête : large, bombée au milieu, tranchante sur les bords.
 const peauQueue=()=>{const A=atelier(),EP=[1.25,1.5,1.2,1.05,1,.95,.85,.7,.55,.04],R=Array.from({length:RQ},(_,j)=>[[0,0],[.7,EP[j]],[1.35,EP[j]*.55],[2,0],[1.3,-EP[j]],[.65,-EP[j]*.55]].map(([x,z])=>[x,j,z]));
  // Les faces suivent l'ordre des colonnes, l'endroit dehors ; le ton change de part et d'autre de l'arête.
  for(let j=1;j<RQ;j++)for(let k=0;k<6;k++){const l=(k+1)%6,[a,b,c,d]=[R[j-1][k],R[j-1][l],R[j][l],R[j][k]],o={ao:[.34,.1,-.12,.3,.12,0][k]+(j%2?.07:0)+(j===1?.15:0)};if(j%2){A.tri(a,c,b,P.cheveu,o);A.tri(a,d,c,P.cheveu,o)}else{A.tri(a,d,b,P.cheveu,o);A.tri(b,d,c,P.cheveu,o)}}
  A.lisser();return A.geometrie()};
 const RB=7,LB=[7,9,11,12.6,13.8,14.8,15.6],bout=(k,vol)=>lame(NOEUD,Array.from({length:RB},(_,j)=>{const q=j/(RB-1);return vol?[-(k?118:142)*q,(k?-8:-44)*q+9*sin(q*5+k*2)]:[-(k?108:92)*q,(k?-30:-104)*q-(k?26*q*q:0)+8*sin(q*4)]}),LB).map((r,j)=>r.map(([x,y,z])=>[x,y,z+(k?.012:.02)*j]));
 const peauBout=()=>{const A=atelier();for(let j=1;j<RB;j++)for(let i=0;i<2;i++)for(const s of [-1,1]){const [a,b,c,d]=[[i,j-1],[i+1,j-1],[i+1,j],[i,j]].map(([x,y])=>[x,y+(y===RB-1?-.55*x/2:0),s]),o={ao:(i?.02:.16)+(j%2)*.1+(s<0?.08:0)};if(s>0){A.tri(a,d,c,P.corail,o);A.tri(a,c,b,P.corail,o)}else{A.tri(a,c,d,P.corail,o);A.tri(a,b,c,P.corail,o)}}
  A.lisser();return A.geometrie()};

 const PIECES={
  visage(){
   const A=atelier();
   for(const s of [-1,1]){const or=(x,k)=>[[-25,3],[-20,9],[-8,14.5],[2,13],[5,5],[0,-3],[-14,-4]].map(([y,z])=>V(...u([s*x,-11+(y+11)*k,-3-z*k])));A.gaine([or(33,.85),or(44,1),or(46.5,.86)],P.peau);A.gaine([or(46.2,.54),or(47.3,.44)],P.peau,{ao:.6})}
   // Le bonnet : bas sur le front, une patte devant l'oreille, la nuque couverte. Sous le bord, les cheveux.
   const AN=[0,.28,.58,.95,1.3,1.5,1.72,2,2.3,2.7],BORD=[12.5,12.3,11,9,6,-9,3,-8,-32,-39],tour=[...AN,PI,...AN.slice(1).reverse().map(a=>-a)],bord=[...BORD,-34,...BORD.slice(1).reverse()],N=tour.length;
   const an=(f,e)=>tour.map((a,i)=>u(bonnet(a,f(bord[i],abs(a)),e)));
   A.hull([an(b=>b+1,-9),an(b=>b,.6),an((b,a)=>a>1.4?max(b+5,b>-20?6:-20):b+4,1),an(b=>max(b+6,20),.6),an(()=>31,.6),an(()=>41,.4),an(()=>48,.2)],(i,j)=>j<3&&i>3&&i<16?P.cheveu:P.bleu,{bas:false,ao:(i,j)=>j===1?.3:(i+j)%3?0:.1});
   // L'aileron : des tranches en losange, le bord d'attaque bombé, la pointe couchée vers l'arrière.
   A.gaine([[40,13,-26,8.8],[52,8,-25.6,7.8],[60,-1,-26,5.8],[67,-11,-27.6,3.6],[73.5,-25,-30,.8]].map(([y,av,ar,l])=>[[0,av],[l,mix(ar,av,.42)],[0,ar],[-l,mix(ar,av,.42)]].map(([x,z])=>V(...u([x,y,z])))),P.aileron,{ao:(k,j)=>(k===1||k===2?.2:0)+(j%2?.06:0)});
   // La sangle des lunettes, qui descend vers la nuque, et sa boucle.
   const haut=a=>{const q=min(a,TAU-a);return mix(24,-1,borne((q-.7)/(PI-.7))**.85)},NS=18;
   A.gaine(Array.from({length:NS+1},(_,i)=>{const a=mix(.66,TAU-.66,i/NS),y=haut(a);return [[y-3.4,-.5],[y+3.4,-.5],[y+3,2.6],[y-3,2.6]].map(([h,e])=>V(...u(bonnet(a,h,e))))}),P.monture,{ao:(k,j)=>k===0?.2:0});
   A.gaine([-.1,.1].map(d=>{const a=PI+d,y=haut(PI);return [[y-4.6,1],[y+4.6,1],[y+4.2,4],[y-4.2,4]].map(([h,e])=>V(...u(bonnet(a,h,e))))}),P.monture,{ao:.12});
   // Les lunettes relevées : deux hublots tournés un peu vers le haut.
   const pont=[];for(const s of [-1,1]){
    const C=V(...bonnet(s*.47,26.5,0)),Z=V(s*.4,.32,1).normalize(),X=V(0,1,0).cross(Z).normalize(),Y=Z.clone().cross(X),rond=(e,a,b)=>Array.from({length:10},(_,i)=>{const t=(i+.5)*TAU/10;return C.clone().addScaledVector(Z,e).addScaledVector(X,a*cos(t)).addScaledVector(Y,b*sin(t)).multiplyScalar(U)});
    A.gaine([rond(-5,14,10.6),rond(1,15.6,12),rond(5.6,15.2,11.6),rond(7.4,12.6,9.1),rond(8.6,9.6,6.6)],(k,j)=>j===4?P.verre:P.monture,{ao:(k,j)=>j===4?(k<4?-.2:.12):j===3?-.08:k>5?.28:.08});
    pont.push(C.clone().addScaledVector(Z,4).addScaledVector(X,-s*13.4).addScaledVector(Y,1.5));
   }
   A.tube([pont[0],V(0,29.5,46),pont[1]].map(p=>u(p.toArray())),u([2.8,2.8,2.8]),5,P.monture);
   // La base de la queue de cheval sort du bonnet.
   A.gaine([[8,9,9],[2,13,11.5],[-7,13.5,11.5],[-13,9,8]].map(([z,rx,ry])=>Array.from({length:8},(_,i)=>{const a=(i+.5)*TAU/8;return V(...u([RACINE[0]+rx*sin(a),RACINE[1]+ry*cos(a),RACINE[2]+z]))})),P.cheveu,{ao:(k,j)=>k%2?.14:0});
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0],p[1]];
   A.hull([[222,14.5,15,12],[236,13.5,14,12],[252,13,13,12]].map(r=>anneau(...r,10)),P.peau,{ao:(i,j)=>j>0?.42:.2});
   A.hull([[206,18.5,18.5,16.5],[214,17.2,17.6,14.5],[229,16.6,17,13.6],[229.5,14,14.6,11.6]].map(r=>anneau(...r,10)),P.bleu,{bas:false,haut:false,ao:(i,j)=>j===3?.4:i%3?0:.12});
   // Le short : le bassin, avec la pointe claire devant.
   A.hull([[-32,13,16,13],[-22,36,36,28],[-6,56,46,37],[12,57,47,39],[32,51,46,34],[50,42,44,24]].map(r=>anneau(...r)),P.bleu,{haut:false,uv:xy,tag:i=>i<5||i>12?'bas':'',ao:(i,j)=>j===1?.3:(i+2*j)%5?0:.12});
   // Le maillot, taille prise et dos ouvert. Peau, plastron et ouïes sont découpés dedans.
   A.hull(TORSE.map(r=>anneau(...r)),P.bleu,{bas:false,haut:false,uv:xy,tag:i=>i<5||i>12?'devant':'dos',ao:(i,j)=>(i+2*j)%5?0:.13});A.lisser();
   const deux=l=>l.flatMap(f=>[f,f.map(([x,y])=>[-x,y])]),av=(l,p,o)=>A.decouper('devant',px(l),p,o),dos=(l,p,o)=>A.decouper('dos',px(l),p,o);
   A.decouper('bas',px([[[-22,52],[22,52],[5.5,-16],[-5.5,-16]],[[-5.5,-16],[5.5,-16],[4,-40],[-4,-40]]]),P.panneau);
   av([[[-15,220],[15,220],[17,206],[-17,206]]],P.bleu);
   av([[[-16,207],[16,207],[34.5,168],[-34.5,168]],[[-34.5,168],[34.5,168],[21,128],[-21,128]],[[-21,128],[21,128],[15.5,100],[-15.5,100]],[[-15.5,100],[15.5,100],[17,40],[-17,40]]],P.panneau);av([[[-15,208],[15,208],[0,200]]],P.bleu);
   av(deux([[[22,214],[37,190],[90,190],[90,214]],[[37,190],[49.5,163],[90,163],[90,190]]]),P.peau);
   // Les ouïes : trois entailles corail sur chaque flanc.
   av(deux([[[47,150],[43,144],[17,130.6],[14.6,133.4],[18,138]],[[42.5,134],[39,128.6],[17,117],[14.6,119.6],[18,124]],[[38,119],[35.4,113.8],[17,104.4],[14.6,107],[18,111]]]),P.corail);
   dos([[[-18,216],[18,216],[40,203],[-40,203]],[[-40,203],[40,203],[42.5,160],[-42.5,160]],[[-42.5,160],[42.5,160],[38,138],[-38,138]],[[-38,138],[38,138],[22,108],[-22,108]],[[-22,108],[22,108],[8,94],[-8,94]],...deux([[[18,216],[90,216],[90,203],[40,203]],[[47,203],[90,203],[90,164],[49,164]]])],P.peau);
   // La mâchoire de requin tatouée entre les épaules.
   const arc=(r,h)=>Array.from({length:9},(_,i)=>{const a=PI*(1-i/8);return [r*cos(a),176+h*sin(a)]}),E=arc(18,24),I=arc(13.6,18.6),D=[];
   for(let i=0;i<8;i++)D.push([E[i],E[i+1],I[i+1],I[i]]);
   for(let i=1;i<7;i++){const [a,b]=[I[i],I[i+1]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],k=.3;D.push([a,b,[m[0]*(1-k),mix(m[1],178,k)]])}
   D.push([[-18,176],[18,176],[13,172],[-13,172]]);for(const x of [-13,-6.5,0,6.5,13])D.push([[x-3.2,175.8],[x+3.2,175.8],[x*.95,183-abs(x)*.12]]);
   dos(D,SIGNE,{seul:[P.peau]});
   // La ceinture nouée : un tour incliné, plus bas du côté du nœud.
   const pente=y=>x=>y+.1*x;A.hull([[52,43,44,23],[54,47,47,27],[63,44.5,46.5,25],[72,41,45.5,24],[74,36,42,20]].map(([y,...r])=>anneau(pente(y),...r)),P.corail,{bas:false,haut:false,ao:(i,j)=>j===2?.16:i%4?0:.12});
   const n=(p,r,k=0)=>Array.from({length:7},(_,i)=>{const a=(i+k)*TAU/7;return V(...u([NOEUD[0]+p[0]+r*.75*cos(a),NOEUD[1]+p[1]+r*sin(a),NOEUD[2]+p[2]+r*.5*cos(a)]))});
   A.gaine([n([10,3,-9],8),n([4,2,2],12.5,.2),n([-4,0,9],12,.5),n([-9,-1,13],6.5,.7)],P.corail,{ao:(k,j)=>(k+j)%3?0:.2});
   A.tube([[14,9,-1],[2,12,9],[-8,3,13],[-6,-10,9]].map(p=>u(p.map((v,i)=>v+NOEUD[i]))),u([5,6.4,6.4,4.4]),5,P.corail,{ao:.06});
   return A.geometrie();
  },
  // +x : la pointe du coude. Le bras de devant (s -1) porte la manche, l'autre est nu.
  bras(s){
   const U=.0044,A=atelier();
   A.hull([[-.21,8,8],[-.13,14.5,14],[.02,18.5,18],[.2,19,18.4],[.45,17.6,17],[.7,16,15],[.9,14.4,13.6],[1.04,13.4,13],[1.1,8,8]].map(([y,x,z],j)=>A.ring(y,x*U,z*U,0,0,8,j>1&&j<8?.02:0,j)),s<0?P.bleu:P.peau,{ao:(i,j)=>(i+2*j)%5?0:.16});
   return A.geometrie();
  },
  'avant-bras'(s){
   const U=.0044,A=atelier(),R=[[-.08,10,10],[.04,14,13.6],[.22,16,15],[.45,14.6,13.6],[.68,12,11.2],[.84,10.4,9.8]];
   A.hull(R.map(([y,x,z],j)=>A.ring(y,x*U,z*U,0,0,8,j>0&&j<5?.02:0,j)),s<0?P.bleu:P.peau,{ao:(i,j)=>(i+2*j)%5?0:.16});
   A.hull([[.79,10,9.6],[.8,12,11.2],[.9,11.4,10.6],[1.05,11,10.2]].map(([y,x,z])=>A.ring(y,x*U,z*U,0,0,8)),P.bande,{ao:(i,j)=>j===2?.14:0});
   // L'aileron du bras, pointe vers le coude. Bras tendu devant, il se dresse sur le dessus ; bras levé derrière, il coupe l'air dehors.
   const d=s<0?[-.86,-.51]:[.8,.6],t=[-d[1],d[0]],p=(y,o,l)=>V((d[0]*o+t[0]*l)*U,y,(d[1]*o+t[1]*l)*U);
   // Des tranches en losange en travers de la lame : bord d'attaque vers la main, bord de fuite vers le coude.
   A.gaine([[4,1.08,.36,7],[14,1,.4,6.2],[22,.86,.41,4.8],[30,.66,.38,3.2],[37,.42,.3,1.4],[40,.24,.22,.4]].map(([o,a,b,l])=>[p(a,o,0),p(mix(b,a,.4),o,l),p(b,o,0),p(mix(b,a,.4),o,-l)]),P.aileron,{ao:(k,j)=>(k===1||k===2?.2:0)+(j%2?.05:0)});
   return A.geometrie();
  },
  main(){ // la griffe de l'illustration : doigts écartés et recourbés, paume bandée
   const u=l=>l.map(v=>v*.0047),A=atelier(),o=(x,hy,hz,cy=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,b*hz]));
   A.hull([o(-7,11.4,10.6),o(8,14.5,11.4),o(26,21.6,11.4),o(40,22,9.6)],P.bande,{ao:(i,j)=>j===1?.12:(i+j)%3?0:.12});A.hull([o(39,20.6,8.6),o(47,19.6,6.4)],P.peau,{ao:.05});
   for(let i=0;i<4;i++){const y=16-i*10.7,e=[.4,.13,-.14,-.44][i],l=[36,41,39,32][i],p=(k,z)=>u([42+k*l,y+e*k*l,z]);A.tube([p(0,0),p(.2,-3),p(.55,-1),p(.82,7),p(.98,18)],u([5.8,6.7,6.4,5.6,3.6]),5,P.peau,{ao:i%2?.14:0})}
   A.tube([[8,12,4],[22,27,8],[33,34,15],[39,33,25]].map(p=>u(p)),u([8,7.8,6.8,4]),5,(k,j)=>j<2?P.bande:P.peau,{ao:.05});
   return A.geometrie();
  },
  etrave(){ // la main du crawl : doigts serrés, une lame
   const u=l=>l.map(v=>v*.0047),A=atelier(),o=(x,hy,hz,cy=0,cz=0)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.5],[-.6,-1],[.6,-1],[1,-.5]].map(([a,b])=>u([x,cy+a*hy,cz+b*hz]));
   A.hull([o(-7,11.4,10.6),o(8,14.5,10.6),o(26,20.6,10.4),o(40,20.6,8.6)],P.bande,{ao:(i,j)=>j===1?.12:(i+j)%3?0:.12});
   for(let i=0;i<4;i++){const y=15-i*10,l=[36,42,40,32][i];A.tube([[38,y,0],[42+l*.5,y*.94,1],[42+l*.85,y*.88,2],[42+l,y*.84,3]].map(p=>u(p)),u([6,6.2,5.8,3.4]),5,P.peau,{ao:i%2?.16:0})}
   A.tube([[8,12,3],[24,24,5],[39,28,6],[50,27,6]].map(p=>u(p)),u([8,7.6,6.4,4]),5,(k,j)=>j<2?P.bande:P.peau,{ao:.06});
   return A.geometrie();
  },
  // +x : le devant du genou.
  cuisse(){
   const A=atelier(),U=.00455;
   A.hull([[.34,29,28],[.5,29.4,27],[.68,25.6,23],[.84,21.4,19.4],[1,18.4,17.4],[1.08,14,13]].map(([y,x,z],j)=>A.ring(y,x*U,z*U,0,0,9,j&&j<5?.02:0,j)),P.peau,{ao:(i,j)=>(j===1?.22:0)+((i+2*j)%5?0:.15)});
   A.hull([[-.13,11,11],[-.05,20,20],[.08,28,28],[.24,32.6,32],[.4,32,30.6],[.405,28,27]].map(([y,x,z],j)=>A.ring(y,x*U,z*U,0,0,9,j>1&&j<4?.02:0,j)),P.bleu,{haut:false,ao:(i,j)=>j===5?.5:(i+2*j)%5?0:.14});
   return A.geometrie();
  },
  jambe(){
   const A=atelier();
   A.hull([[-.08,12,12],[.02,18.4,17.4,0],[.12,21.6,21,-3],[.26,26,26,-6],[.4,26,25.4,-7],[.6,20,20,-5]].map(([y,x,z,c=0],j)=>A.ring(y,x*U,z*U,c*U,0,9,j>1?.015:0,j)),P.peau,{haut:false,ao:(i,j)=>(i+2*j)%5?0:.15});
   // Le protège-tibia : son bord monte sur le devant, deux rangées de crocs le long des côtés.
   const h=(y,k)=>r=>r.map(([x,Y,z])=>[x,y+(Y-y)+k*(x/(26*U)),z]);
   A.hull([h(.36,-.07)(A.ring(.375,25*U,24.6*U,-6.6*U,0,12)),h(.36,-.07)(A.ring(.36,29*U,28.4*U,-6.8*U,0,12)),A.ring(.5,25.4*U,25*U,-6*U,0,12),A.ring(.68,20*U,19.6*U,-4*U,0,12),A.ring(.84,17.2*U,16.6*U,-2*U,0,12),A.ring(.945,16.4*U,15.8*U,-1*U,0,12),A.ring(.95,13*U,13*U,-1*U,0,12)],P.panneau,{bas:false,haut:false,uv:'tour',tag:'tibia',ao:(i,j)=>j===1?.4:(i+j)%4?0:.1});A.lisser();
   for(const [y0,y1] of [[.45,.62],[.62,.77],[.77,.9]])A.decouper('tibia',[[[-.24,y0],[-.24,y1],[.66,(y0+y1)/2]],[[PI+.24,y0],[PI+.24,y1],[PI-.66,(y0+y1)/2]]],P.dent);
   A.hull([[.91,14,13.6],[.92,16.6,16],[1.0,16,15.6],[1.06,15,15]].map(([y,x,z])=>A.ring(y,x*U,z*U,0,0,9)),P.bande,{ao:(i,j)=>i%3?0:.14});
   return A.geometrie();
  },
  pied(h,s){ // la cheville est l'articulation : pied nu, bande en étrier autour de la cheville et du cou-de-pied
   const A=atelier(),S=[[-34,0],[-30,13],[-16,18],[8,19],[36,23],[56,25],[64,21],[66,0]],tour=[...S.slice(1),...S.slice(0,-1).reverse().map(([x,z])=>[x,-z])];
   const an=(y,k,f=x=>x)=>tour.map(([x,z])=>[f(x)*U,(typeof y==='function'?y(x):y)*h,z*k*U]),nez=x=>max(0,x-12)/54;
   A.hull([an(-51,.9),an(-47,1),an(x=>-34-nez(x)*8,.98),an(x=>-21-nez(x)*17,.86,x=>min(x*.94,60)),an(x=>-11-nez(x)*22,.7,x=>max(-24,min(x,34))),an(-3,.62,x=>max(-15,min(x,15)))],P.peau,{ao:(i,j)=>j===1?.25:(i+j)%4?0:.12,uv:p=>[p[0]/U,p[1]/h],tag:'pied'});A.lisser();
   A.decouper('pied',[[[-40,4],[-15,-19],[14,-19],[40,4]],[[-15,-19],[-3,-56],[12,-56],[30,-32],[34,-14],[14,-10]]],P.bande);A.decouper('pied',[trait([[-13,-20],[22,-46]],.8),trait([[-6,-8],[32,-30]],.8)].flat(),P.bande,{ao:.4,seul:[P.bande]});
   // Cinq orteils, le gros vers l'intérieur.
   for(let i=0;i<5;i++){const z=-s*(-19+i*9.4),r=i===4?7.8:5.8,l=[66,72,76,78,76][i];A.tube([[l-22,-42,z],[l-7,-42.4,z],[l,-45.6,z]].map(([x,y,z])=>[x*U,y*h,z*U]),u([r,r,r*.6]),5,P.peau,{ao:i%2?.12:0})}
   A.hull([[-20,15.6],[-18,18.6],[-6,17.6],[5,16.6],[6,13]].map(([y,r])=>A.ring(y*h,r*U*1.06,r*U,0,0,9)),P.bande,{ao:(i,j)=>(i+j)%3?0:.14});
   return A.geometrie();
  }
 };

 const cache={},geo=(nom,fn)=>cache[nom]??=fn();
 const humeur=p=>/^(hurt|held|lying|tumble|ko|flinch|stagger)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 // Ce qui nage, court ou file garde les doigts serrés ; ce qui mord les ouvre. En garde et au repos : la griffe devant, la lame derrière.
 const NAGE=new Set(['run','dash','up','heavyU','air','airU','airD','double','jump','fall','dodge','special','specialF','specialU','riseroll','techroll']);
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==7||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage,buste=parts.veste;buste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1,B=CORPS[base];if(!B)continue;
   const k=(v,i)=>i%3===1&&OS.test(base)?v:v*U;o3.userData.corps=new T.Box3(V(...B.slice(0,3).map(k)),V(...B.slice(3).map(k)));
   o3.material=m;o3.geometry=geo(base+s+cle,()=>base==='pied'?PIECES.pied(U/o3.scale.y,s):PIECES[base](s));
  }
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  const griffe=parts.main1.geometry,etrave=geo('etrave'+cle,PIECES.etrave);
  let court=false;const pose=o.pose;o.pose=(p,t)=>{court=p.anim==='run';const nage=NAGE.has(p.anim),repos=!p.act?.m&&['idle','guard','poster'].includes(p.anim);parts['main-1'].geometry=nage?etrave:griffe;parts.main1.geometry=nage||repos?etrave:griffe;
   pose(p,t);for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s])}const h=humeur(p);for(const k in faces)faces[k].visible=k===h};
  o.pose({face:1,ground:true},0);
  // Le repère des étoffes : l'avant du corps, d'aplomb. Tête en bas ou couchée, c'est celui de la tête, l'avant au bout du nez.
  const repere=function(E,K){const e=o.pivot.matrixWorld.elements,l=hypot(e[0],e[2])||1;if(E[5]/K>.35&&l>.3*K)return [[e[0]/l,0,e[2]/l],[0,1,0],[-e[2]/l,0,e[0]/l]];return [8,4,0].map(c=>[E[c]/K,E[c+1]/K,E[c+2]/K])};
  const toile=(hote,grille,vol,peau,opts)=>{const n=new etoffes.Toile(hote,{grille,...opts},peau,m,tete);return Object.assign(n,{repere,repos:n.R,vol:Float64Array.from(vol.flat(2)),libre:n.R.slice()})};
  // Hors du navigateur (relevé des silhouettes, essais), le tissu n'est pas chargé : le corps suffit.
  const toiles=typeof etoffes==='undefined'?null:{queue:toile(tete,REPOS,ELAN,geo('queue'+cle,peauQueue),{sorti:[0,1],tenue:.05,air:4,ep:.052}),
   bouts:[0,1].map(k=>toile(buste,bout(k),bout(k,true),geo('bout'+cle,peauBout),{sorti:[0,1],tenue:.028,air:4,ep:.01}))};
  // Une capsule du corps, vue par le tissu : du point a au point b du segment, rayon r en pixels.
  const capsule=(o3,a,b,r)=>{const e=o3.matrixWorld.elements,l=hypot(e[4],e[5],e[6]),K=hypot(e[0],e[1],e[2]);return {x:e[12]+e[4]*a,y:e[13]+e[5]*a,z:e[14]+e[6]*a,dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l:l*(b-a),r:r*U*K}};
  // Ses coups déplacent la tête d'un mètre en deux images : sans être porté en partie par le corps, le tissu resterait en l'air puis fouetterait le visage.
  const porte=(n,hote,k)=>{const e=hote.matrixWorld.elements,V=n.M?.elements;if(V)for(let q=n.n*3;q<n.N*3;q++){const d=k*(e[12+q%3]-V[12+q%3]);n.p[q]+=d;n.a[q]+=d}};
  let elan=0,avant=null;
  o.suivre=t=>{
   o.root.updateMatrixWorld(true);const sol=o.root.matrixWorld.elements[13]+.02,{queue,bouts}=toiles;
   // Du repos à la course, la forme rappelée glisse de l'une à l'autre ; une onde la parcourt, comme une nage.
   elan+=(Number(court)-elan)*(avant===null?1:1-Math.exp(-7*borne(t-avant,0,.1)));avant=t;
   for(const n of [queue,...bouts]){const R=n.libre,c=n.n;for(let i=0;i<R.length;i++)R[i]=mix(n.repos[i],n.vol[i],elan);const L=n.m-1;for(let q=c;q<n.N;q++){const k=(q/c|0)/L;R[q*3+1]+=(n===queue?.05:.028)*k*sin(t*(2.1+3.5*elan)-k*4.2+(n===bouts[1]?1.6:0))}n.R=R}
   porte(queue,tete,.8);for(const n of bouts)porte(n,buste,.6);
   queue.suivre(t,[capsule(buste,.1,.62,32)],sol);
   const cuisses=['-1','1'].flatMap(s=>[capsule(parts['cuisse'+s],0,.5,40),capsule(parts['cuisse'+s],.5,1,34),capsule(parts['jambe'+s],0,.7,36)]);for(const n of bouts)n.suivre(t,cuisses,sol);
  };
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
