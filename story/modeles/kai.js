'use strict';
// HISTOIRE, KAÏ, d'après les trois planches d'Alexandre (dossier du projet, hors dépôt : kai/reference).
// Les mesures sont lues sur la planche habillée, en pixels (679 du sol au sommet du crâne), puis mises à l'échelle du jeu par U. La tête est lue sur son gros plan, avec sa propre échelle Z.
// La droite de Kaï est le côté -x (côté 1 des membres) : épaulière et chevron du mollet. La sacoche pend à sa gauche.
{
 const {sin,cos,PI,max,min,hypot}=Math,{V,mix,sat,autour}=peint,{uni}=peinture,U=.0036,Z=.00108;
 const u=l=>l.map(v=>v*U),z=l=>l.map(v=>v*Z),miroir=l=>[l,l.map(([x,...r])=>[-x,...r])];
 // Ombre, moyen, clair, éclat, relevés sur la planche et l'illustration.
 const palette={peau:[0xc07355,0xe5976a,0xf6b083,0xffcea6],rose:[0xb86c50,0xde8f64,0xf1a87c,0xfcbd98],oreille:[0xb0634a,0xdd8a60,0xf3a97a,0xfcc298],cheveu:[0xb5a5b9,0xd6c8d1,0xf1e8e8,0xfffaf5],rase:[0xa496ac,0xc2b4c1,0xdbcfd3,0xe9e0e1],creme:[0xdccac6,0xf5e8d6,0xfff5dc,0xfffbee],
  manteau:[0x231f44,0x322d5a,0x433e70,0x635b96],pantalon:[0x201c3b,0x2b274d,0x393460,0x504980],maillot:[0x15122a,0x1f1b34,0x2a2644,0x37325a],bleu:[0x6d93da,0x8bb6ef,0xa8cdf9,0xc6e0ff],fonce:[0x4d6fbe,0x6690d6,0x84aeef,0xa3c8fb],doublure:[0x43529a,0x566bb0,0x6b83c6,0x8099d8],
  ceinture:[0x36325a,0x433f6b,0x534e79,0x6b6593],acier:[0x857b98,0xaaa1b7,0xcbc3d1,0xf3eef2],bande:[0xc6b1c2,0xe6d8d1,0xf8eedc,0xfffaf0],gant:[0x151226,0x1d1933,0x292440,0x3d365c],mauve:[0x8c75ab,0xa891c4,0xc2afd8,0xd8c8e8],semelle:[0xa388c0,0xbda3d8,0xd2bde6,0xe6d6f3],cuir:[0xcfb8cb,0xeddcd4,0xfdf3e0,0xfffaf0],
  blanc:[0xc9c4dc,0xeeeaf3,0xfcfaff,0xfcfaff],iris:uni(0x2b6fd0),noir:uni(0x14264f),trait:uni(0x1c1630),sourcil:uni(0xfaf4f2),bouche:uni(0x8a4638),gorge:uni(0x4f1a28),langue:uni(0xdf6a6a),reflet:uni(0xffffff)};

 // ── Tête : menton pointu, joues plates, front haut.
 const profil=[[-180,[[0,158],[14,152],[18,140],[16,128],[10,118],[5,112],[0,112]]],[-144,[[0,180],[40,168],[62,132],[58,90],[40,62],[20,48],[0,44]]],[-97,[[0,194],[62,176],[114,112],[120,40],[92,-10],[46,-50],[0,-62]]],
  [-51,[[0,200],[74,184],[142,116],[154,26],[126,-70],[64,-118],[0,-136]]],[51,[[0,210],[84,196],[170,130],[188,10],[158,-118],[84,-196],[0,-216]]],[125,[[0,211],[88,199],[177,131],[204,5],[176,-131],[94,-212],[0,-228]]],
  [236,[[0,186],[76,174],[152,110],[180,0],[155,-124],[80,-192],[0,-208]]],[305,[[0,74],[50,68],[92,40],[108,-4],[92,-52],[50,-76],[0,-82]]]].map(([y,l])=>[y*Z,l.map(z)]);
 function visage(A,P){
  for(const c of [-1,1]){
   const o=(k,x,f)=>[[72,-52],[70,-88],[44,-116],[0,-122],[-48,-98],[-66,-62],[-56,-26],[-20,-16],[30,-22]].map(([y,q])=>V(...z([c*(x+f*(-14-q)*.62),6+(y-4)*k,-42+(q+62)*k])));
   A.gaine([o(.8,160,.3),o(1,182,.9),o(.92,194,1)],P.oreille);A.gaine([o(.66,193,1),o(.55,196,1)],P.oreille,{ao:.5});
   const n=(a,b,d,ao=0)=>c<0?A.tri(z(a),z(b),z(d),P.peau,{ao}):A.tri(z(a),z(d),z(b),P.peau,{ao}),h=[0,-14,205],b=[0,-59,222],w=[c*16,-72,198],q=[0,-82,196];n(h,w,b,.1);n(b,w,q,.55);
  }
  // Tempes et nuque rasées : une coque mince. [angle, bord du bas] de la tempe à la nuque ; elle passe derrière l'oreille et suit les étages du crâne.
  const bord=[[0,190],[.55,186],[1.02,176],[1.12,146],[1.32,72],[1.42,40],[1.85,34],[2.1,-28],[2.45,-72],[2.8,-98],[PI,-102]],tour=[...bord,...bord.slice(1,-1).reverse().map(([a,y])=>[-a,y])];
  A.hull([-102,-97,-51,51,125,200].map((k,j)=>tour.map(([a,y])=>autour(profil,max(y,k)*Z,a,(j?13:-4)*Z))),P.rase,{bas:false,haut:false});
  // Le dessus, plus long, déborde des tempes : une calotte dont le bord monte au-dessus de l'oreille et plonge vers la nuque.
  const N=18,bas=a=>{const q=min(a,2*PI-a);return q<1.3?mix(140,196,q/1.3):q<1.9?196:mix(196,92,(q-1.9)/1.24)},an=(k,g)=>Array.from({length:N},(_,i)=>{const a=(i-.5)*2*PI/N;return autour(profil,mix(bas(a),232,k)*Z,a,g*Z)}),dome=(y,r,x)=>Array.from({length:N},(_,i)=>{const a=(i-.5)*2*PI/N;return z([x+r*sin(a),y,r*1.1*cos(a)-8])});
  A.hull([an(0,8),an(.08,24),an(.6,30),dome(264,178,0),dome(307,126,5),dome(325,44,10)],P.cheveu,{bas:false,ao:(i,j)=>j===1?.45:0});
  // Une mèche : un pan large et plat, plié en son milieu, tourné vers l'extérieur de la tête. Points : [x, y, z, demi-largeur].
  const m=(l,pal=P.cheveu,ao=0,ep=16,libre=.24,creux=.9)=>{const n=l.length-1,p=l.map(q=>V(...z(q.slice(0,3)))),c=V(0,.13,0);
   A.gaine(p.map((q,i)=>{const t=p[min(n,i+1)].clone().sub(p[max(0,i-1)]).normalize(),h=q.clone().sub(c);h.addScaledVector(t,-h.dot(t)).normalize();const w=t.clone().cross(h),L=l[i][3]*Z,e=ep*Z*min(1,l[i][3]/30);return [[1,-.3],[.12,1],[-1,-.3],[0,-creux]].map(([a,b])=>q.clone().addScaledVector(w,a*L).addScaledVector(h,b*e))}),pal,{ao:(k,j)=>ao+(k>1?.5:k*.07),mou:q=>libre*sat(p[0].distanceTo(V(...q))/.36)**2})};
  // La grande mèche du front tombe devant son œil gauche ; une plus petite au milieu.
  m([[-60,312,110,44],[48,276,212,76],[124,176,250,66],[154,72,264,40],[164,-14,264,2]],P.cheveu,0,18);m([[-60,292,150,44],[-6,196,236,56],[26,112,250,34],[44,42,252,2]],P.cheveu,.05);
  m([[10,318,60,44],[-104,276,152,72],[-196,214,136,54],[-250,164,78,3]],P.cheveu,.02);m([[70,316,40,54],[186,264,96,82],[238,164,126,60],[262,44,112,2]],P.cheveu,.1);
  // La houppe crème couvre le dessus et part vers sa gauche.
  m([[-116,256,-84,24],[-34,336,-50,104],[84,362,24,130],[196,300,110,98],[284,176,186,3]],P.creme,-.06,24,.36,3);
  // Les épis de derrière, puis les quatre pans de la nuque.
  m([[-40,280,-50,44],[-84,330,-92,30],[-118,374,-128,2]],P.cheveu,.34,18,.36);m([[-70,276,-60,46],[-160,274,-116,46],[-236,250,-176,3]],P.cheveu,.2,18,.3);
  m([[80,304,-70,54],[166,232,-160,96],[204,140,-184,66],[200,50,-190,3]],P.cheveu,.1);m([[-110,294,-40,54],[-206,226,-94,92],[-232,146,-110,58],[-226,92,-134,3]],P.cheveu,.07);
  m([[-30,310,-90,54],[-100,232,-226,106],[-122,136,-268,70],[-116,44,-286,3]]);m([[30,314,-90,54],[36,226,-246,100],[28,110,-266,62],[14,-12,-244,3]],P.cheveu,.04);
 }

 // ── Une coque ouverte et épaisse : manteau, col, épaulière. G : rangs de points, du bas vers le haut ; centre(j) : l'axe vers lequel est la doublure.
 function coque(A,G,pal,dedans,ep,{tag='',uv=null,ao=0,bord=pal}={}){
  const m=G.length-1,n=G[0].length-1,f=typeof ao==='function'?ao:()=>ao,N=G.map((r,j)=>r.map((p,i)=>{const s=(a,b)=>V(...b).sub(V(...a)),X=s(r[max(0,i-1)],r[min(n,i+1)]),Y=s(G[max(0,j-1)][i],G[min(m,j+1)][i]);return X.cross(Y).normalize()})),D=G.map((r,j)=>r.map((p,i)=>V(...p).addScaledVector(N[j][i],-ep).toArray()));
  const F=(a,b,c,p,o={})=>A.tri(a,b,c,p,{...o,uv:o.tag&&uv?[uv(a),uv(b),uv(c)]:null});
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const [a,b,c,d]=[G[j][i],G[j][i+1],G[j+1][i],G[j+1][i+1]],o={ao:f(i,j),tag:typeof tag==='function'?tag(i,j):tag};if((i+j)%2){F(a,b,c,pal,o);F(c,b,d,pal,o)}else{F(a,b,d,pal,o);F(a,d,c,pal,o)}
   const [A1,B1,C1,D1]=[D[j][i],D[j][i+1],D[j+1][i],D[j+1][i+1]];F(B1,A1,C1,dedans,{ao:.15});F(B1,C1,D1,dedans,{ao:.15})}
  for(let i=0;i<n;i++)for(const j of [0,m]){const [a,b,c,d]=[G[j][i],G[j][i+1],D[j][i],D[j][i+1]];j?(F(a,b,c,bord),F(c,b,d,bord)):(F(b,a,c,bord),F(b,c,d,bord))}
  for(let j=0;j<m;j++)for(const i of [0,n]){const [a,b,c,d]=[G[j][i],G[j+1][i],D[j][i],D[j+1][i]];i?(F(b,a,c,bord),F(b,c,d,bord)):(F(a,b,c,bord),F(c,b,d,bord))}
 }
 // Sept colonnes par moitié, du bord de devant (côté gauche) au milieu du dos, puis l'autre moitié. double : la colonne du dos est dédoublée, le manteau est fendu.
 const tour=(l,y,double=false)=>{const d=l.map(([x,q,h=y])=>[-x,h,q]),g=[...l].reverse().map(([x,q,h=y])=>[x,h,q]);return [...d,...(double?g:g.slice(1))].map(u)};
 // Le bas du manteau : haut, milieu et ourlet de chaque colonne [x, y, z] ; la quatrième descend jusqu'à la longue pointe.
 const CHUTE=[[[-29.5,61,39],[-46,-18,42],[-76,-181,22]],[[-38,61,30],[-60,-18,33],[-100,-190,6]],[[-42,61,12.5],[-72,-18,15],[-122,-196,-18]],[[-42,61,-6],[-75,-18,-8],[-116,-228,-46]],[[-35.5,61,-23],[-64,-18,-35],[-104,-178,-70]],[[-21,61,-31.5],[-40,-18,-49],[-64,-170,-80]],[[0,61,-33.5],[-1,-18,-51],[-10,-163,-84]]];
 const RANGS=8,chute=t=>CHUTE.map(([a,b,c])=>{const k=.32;return a.map((_,i)=>a[i]*(t-k)*(t-1)/k+b[i]*t*(t-1)/(k*(k-1))+c[i]*t*(t-k)/(1-k))});
 const coupe={grille:Array.from({length:RANGS+1},(_,j)=>{const l=chute(j/RANGS);return [...l.map(([x,y,q])=>[-x,y,q]),...[...l].reverse()].map(u)}),fente:[6,4],tenue:.005,ep:.014};
 // Devant : le bleu s'ouvre depuis la ceinture jusqu'à la pointe. Derrière : un éclat bleu sur le coin de chaque pan.
 function toile(){
  const A=peinture.atelier(),g=coupe.grille,n=13,f=(a,b,c,p,o={})=>A.tri(a,b,c,p,{...o,uv:[a,b,c].map(q=>[q[0],q[1]])}),d=p=>[p[0],p[1],-1],ouvert=(i,j)=>i===6&&j>4;
  for(let j=1;j<=RANGS;j++)for(let i=0;i<n;i++){if(ouvert(i,j))continue;const h=[i,j-1,0],H=[i+1,j-1,0],b=[i,j,0],B=[i+1,j,0],o={ao:(min(i,12-i)%2?.16:0)+(j<2?.12:0),tag:'drap'},P=palette;
   f(b,B,h,P.manteau,o);f(h,B,H,P.manteau,o);f(d(B),d(b),d(h),P.doublure,{ao:.1*(i%2)});f(d(B),d(h),d(H),P.doublure,{ao:.1*(i%2)});
   if(j===RANGS){f(d(b),d(B),b,P.fonce);f(b,d(B),B,P.fonce)}if(!i||i===7&&j>4){f(d(b),b,d(h),P.fonce);f(d(h),b,h,P.fonce)}if(i===12||i===5&&j>4){f(B,d(B),H,P.fonce);f(H,d(B),d(H),P.fonce)}}
  A.lisser();for(const l of [[[0,1.2],[.5,3.4],[0,3.4]],[[0,3.4],[.5,3.4],[1.3,6],[0,6]],[[0,6],[1.3,6],[2.5,8.1],[0,8.1]],[[4.7,3.2],[5,8.1],[3.25,8.1]]]){A.decouper('drap',[l],palette.bleu);A.decouper('drap',[l.map(([x,y])=>[13-x,y])],palette.bleu)}
  return A.geometrie();
 }

 const chevron=(l)=>[l,l.map(([x,y])=>[-x,y])].map(q=>q.map(u)),xy=p=>[p[0],p[1]],anneau=(A,y,x,av,ar,n=12,c=0)=>A.ring(0,1,1,0,0,n).map(([a,,b])=>u([c+x*a,y,b>0?av*b:ar*b]));
 // La sacoche, dans son propre repère : x sa largeur, y sa hauteur, z ce qui regarde dehors.
 function sacoche(A,P){
  const b=(l,q)=>l.map(([x,y])=>u([x,y,q])),C=[[-32,-6],[-32,-58],[-22,-68],[24,-68],[33,-58],[33,-6],[26,2],[-26,2]].reverse(),R=(l)=>l.map(([x,y])=>[x*.9,y*.96-1]);
  A.gaine([b(R(C),-9),b(C,-6),b(C,6),b(R(C),9)].map(l=>l.map(p=>V(...p))),P.manteau,{ao:(k,j)=>j===3?.1:.2});
  // Le rabat, épais, en écusson.
  const r=[[-31,4],[31,4],[34,-12],[33,-32],[24,-44],[-22,-44],[-33,-32],[-34,-12]],h=[r.map(([x,y])=>u([x,y,7])),r.map(([x,y])=>u([x,y,12])),r.map(([x,y])=>u([x*.93,y*.93-1,14]))];
  for(let j=1;j<3;j++)for(let i=0;i<8;i++){const l=(i+1)%8;A.tri(h[j-1][l],h[j-1][i],h[j][i],P.manteau,{ao:.1});A.tri(h[j-1][l],h[j][i],h[j][l],P.manteau,{ao:.1})}
  const c=u([0,-20,14]);h[2].forEach((p,i)=>{const q=h[2][(i+1)%8];A.tri(c,q,p,P.manteau,{tag:'rabat',uv:[c,q,p].map(xy)})});A.lisser();A.decouper('rabat',chevron([[-24,-5],[0,-22],[0,-36],[-19,-22]]),P.bleu);
  A.gaine([[-6,-36,13],[6,-36,13],[6,-53,13],[-6,-53,13]].map(u).reduce((o,p)=>{o[0].push(V(...p));o[1].push(V(p[0],p[1],p[2]+4*U));return o},[[],[]]),P.acier);
 }

 const pieces={visage,
  veste(A,P){
   A.hull([[150,20,18,16],[172,17,17,14],[192,15.5,17,11],[214,14.5,16,10]].map(([y,x,a,r])=>anneau(A,y,x,a,r,9)),P.peau,{ao:(i,j)=>j>1?.42:.12});
   // Bassin, puis maillot noir à deux chevrons, ceinture et boucle.
   A.hull([[-34,24,24,18],[-18,54,33,30],[6,45,40,32],[30,35,37,27]].map(([y,...r],j)=>anneau(A,y,...r)),P.pantalon,{});
   A.hull([[24,33,35,24],[46,30,36,20],[80,29,38,19],[112,37,43,22],[145,43,43,27],[162,36,33,25],[172,20,19,17]].map(([y,...r],j)=>anneau(A,y,...r)),P.maillot,{bas:false,uv:xy,tag:i=>i<3||i>9?'devant':'',ao:(i,j)=>(i+j)%4===1?.16:0});A.lisser();
   A.decouper('devant',chevron([[-23,166],[0,143],[0,126],[-17,146]]),P.bleu);A.decouper('devant',chevron([[-12,119],[0,109.5],[0,99],[-10,112]]),P.bleu);
   A.hull([[11,38,38,29],[12,41,41,32],[32,39,40.5,31],[33,34,36,27]].map(([y,...r])=>anneau(A,y,...r)),P.ceinture,{bas:false,haut:false});
   A.gaine([38,43.5].map(q=>[[-12.5,12],[12.5,12],[12.5,32],[-12.5,32]].map(p=>V(...u([...p,q])))),P.acier);
   // Le manteau, ouvert, cousu à sa chute sous la taille ; liserés bleus au pli de la taille.
   coque(A,[tour([[-31,40],[-40,31],[-45.5,13],[-45.5,-7],[-38,-25],[-23,-35],[0,-37]],50),tour([[-28,43],[-37,34],[-41.5,15],[-41,-5],[-34,-21],[-20,-29],[0,-31]],77),tour([[-24,49],[-39,41],[-49,17],[-49,-6],[-40,-23],[-23,-32],[0,-34]],115),tour([[-23,49],[-40,40],[-51,17],[-52,-6],[-43,-25],[-25,-34],[0,-36]],145),tour([[-23,40],[-39,30],[-50,12],[-51,-6],[-42,-22],[-25,-30],[0,-32]],164),tour([[-23,26],[-31,19],[-37,8],[-37,-5],[-31,-17],[-19,-25],[0,-27]],175)],P.manteau,P.doublure,2.5*U,
    {uv:xy,tag:(i,j)=>j>2?'':i<2||i>9?'pan':i>3&&i<8?'dos':'',ao:(i,j)=>j===0?.1:(i===2||i===9)&&j<3?.14:0});A.lisser();
   for(const l of miroir([[-29,126],[-40,94],[-41,74],[-46,50],[-37,50],[-31,82]]))A.decouper('pan',[l.map(u)],P.bleu);for(const l of miroir([[-33,118],[-41,92],[-46,52],[-39,58],[-33,84]]))A.decouper('dos',[l.map(u)],P.bleu);
   // Le col montant s'évase, plus haut derrière.
   coque(A,[tour([[-23,28],[-30,20],[-34,8],[-34,-5],[-28,-18],[-17,-26],[0,-29]],168),tour([[-33,29],[-38,18],[-38,5],[-37,-8],[-30,-22],[-17,-31],[0,-34]],184),tour([[-47,22,196],[-49,12,198],[-47,1,200],[-45,-12,201],[-37,-27,202],[-21,-37,202],[0,-40,202]])],P.manteau,P.maillot,2.5*U);
   // La sangle : de l'épaule droite à la hanche gauche, devant et derrière.
   for(const l of [[[-37,171,-6],[-41,170,14],[-35,158,38],[-18,126,51],[6,86,44],[28,50,45],[42,36,47],[52,28,44]],[[-37,171,-6],[-34,162,-32],[-14,120,-37.5],[10,76,-33.5],[34,46,-38],[60,36,-34],[84,27,-14]]]){
    const p=l.map(q=>V(...q));A.gaine(p.map((q,i)=>{const t=p[min(p.length-1,i+1)].clone().sub(p[max(0,i-1)]).normalize(),n=V(q.x*.8,i<2?30:0,q.z).normalize();n.addScaledVector(t,-n.dot(t)).normalize();const w=t.clone().cross(n);return [[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>q.clone().addScaledVector(w,a*8.5).addScaledVector(n,b*1.6).multiplyScalar(U))}),(k,j)=>j===p.length-1?P.acier:P.ceinture)}
  },
  bras(A,P,s){
   const h=v=>v/93.5,r=(d,x,e=x,c=0)=>A.ring(h(d),x*U,e*U,0,c*s*U,9);
   A.hull([r(-24,7),r(-14,17),r(4,21,20),r(30,21,20),r(62,21)],P.manteau,{haut:false,ao:(i,j)=>(i+j)%4===1?.2:0});
   // Le revers roulé au-dessus du coude, puis la peau.
   A.hull([[60,21],[63,26.5],[72,28.5],[86,28],[93,25.5],[94,17]].map(([d,x],j)=>A.ring(h(d),x*U,x*U,0,0,9,.02,j)),P.manteau,{bas:false,haut:false,ao:(i,j)=>j===5?.6:j===4?.18:0});
   A.hull([r(82,15.5),r(100,15)],P.peau,{ao:.2});
   if(s<0)return;
   // L'épaulière : une plaque à pans, bombée vers l'extérieur. [le long du bras, vers l'extérieur] à l'arête, à mi-côté, au bord.
   const L=[[[-25,9],[-2,31],[33,32],[40,21]],[[-22,6],[-1,26],[31,28],[39,17]],[[-15,-2],[4,10],[26,14],[33,4]]],G=[[2,-35],[1,-23],[0,0],[1,23],[2,35]].map(([k,x])=>L[k].map(([d,n])=>[x*U,h(d),n*U]));
   coque(A,G[0].map((_,i)=>G.map(l=>l[i])),P.acier,P.ceinture,3*U,{ao:(i,j)=>[.1,0,.06,.22][i]+(j===0?.12:0)});
  },
  'avant-bras'(A,P){
   const h=v=>v/86,r=(d,x)=>A.ring(h(d),x*U,x*U*.96,0,0,9);
   A.hull([r(-10,11),r(2,15),r(18,16.5),r(32,16)],P.peau,{ao:(i,j)=>(i+j)%4?0:.2});
   // Quatre tours de bande, chacun un peu bombé.
   [[25,42,20.5,20],[41,58,20,18.5],[57,73,18.5,16.5],[72,90,17,15]].forEach(([a,b,x,y],k)=>A.hull([r(a,x-3),r(a+1.5,x),r((a+b)/2,(x+y)/2+1),r(b-1.5,y),r(b,y-3)],P.bande,{bas:false,haut:false,ao:(i,j)=>(j===4?.42:0)+((i+k)%4?0:.14)}));
  },
  main(A,P,s){
   // Le gant couvre toute la main.
   const q=-s,o=(x,hy,hz,cy=0)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>u([x,cy+a*hy,b*hz]));
   A.hull([o(-4,13.5,13),o(3,14.5,12.5),o(12,18,12.5),o(27,22,12),o(39,21,9.5)],P.gant,{ao:(i,j)=>(i+j)%4?0:.14});
   for(let i=0;i<4;i++){const y=16-i*10.8,l=[36,42,39,30][i],e=1+[.28,.1,.12,.34][i];A.tube([[34,y,0],[38+l*.35,mix(y,y*e,.4),q],[38+l*.66,y*e,q*5],[38+l,y*e,q*11]].map(u),u([6.2,6.5,6,4.4]),5,P.gant,{ao:i%2?.16:0})}
   A.tube([[2,11,q*3],[16,25,q*7],[30,32,q*11],[42,34,q*14]].map(u),u([8,7.8,6.8,4.6]),5,P.gant);
  },
  cuisse(A,P,s){
   const h=v=>v/171,r=(d,x,e,cx=0,cz=0)=>A.ring(h(d),x*U,e*U,cx*U,-s*cz*U,9,.01,d);
   A.hull([r(-20,15,14),r(-8,30,28),r(18,36,35),r(60,37,35,4),r(108,38,34,5,1),r(142,37,36,6,2),r(156,36,35,5,4),r(172,25,26,1,1),r(180,16,16)],P.pantalon,{ao:(i,j)=>j===7?.34:j===6?.16:(i*2+j)%5===0?.26:0});
  },
  jambe(A,P,s){
   const h=v=>v/151,n=9,R=[[-14,27,26,3,0],[2,25,25,2,1],[14,27,27,1,2],[32,35,34,-2,6],[62,34,36,-6,8],[92,37,39,-16,9],[121,27,26,-5,3],[131,30,31,-11,2],[143,24,25,-7,0],[144,14,14,-7,0]];
   A.hull(R.map(([d,x,e,cx,cz],j)=>A.ring(h(d),x*U,e*U,cx*U,-s*cz*U,n,.01,d)),P.pantalon,{uv:'tour',tag:'toile',ao:(i,j)=>j===6?.4:j===9?.6:j===7?.12:(i*2+j)%5===0?.24:0});A.lisser();
   // La bande mauve descend de l'extérieur vers l'intérieur, un peu vers l'avant.
   const y=a=>66+13*s*cos(a)+7*sin(a),l=Array.from({length:14},(_,i)=>-.5+i*(2*PI+.4)/13);A.decouper('toile',l.slice(1).map((b,i)=>[[l[i],h(y(l[i])-8)],[b,h(y(b)-8)],[b,h(y(b)+8)],[l[i],h(y(l[i])+8)]]),P.mauve);
   if(s>0)A.decouper('toile',[[[2.08,h(86)],[1.57,h(102)],[1.57,h(120)]],[[1.06,h(90)],[1.57,h(120)],[1.57,h(102)]]],P.mauve);
  },
  pied(A,P){
   // Hautes baskets à grosse semelle. La cheville est à 56 du sol ; h rattrape l'étirement du pied avec la jambe.
   const h=U/JAMBE,S=[[-6,33],[20,34],[48,34],[68,28],[80,0],[68,-28],[48,-34],[20,-34],[-6,-33],[-30,-26],[-42,0],[-30,26]],an=(y,k,f=x=>x)=>S.map(([x,q])=>[f(x)*U,(typeof y==='function'?y(x):y)*h,q*k*U]),nez=x=>max(0,x-18)/62;
   A.hull([an(-56,.98),an(-54,1.03),an(x=>-41+4*nez(x)*nez(x),1.03),an(-40,.95)],P.semelle,{haut:false,ao:(i,j)=>j===1?.2:0});
   A.hull([an(-42,.95),an(x=>-28-nez(x)*9,.94,x=>min(x*.97,75)),an(x=>-18-nez(x)*9,.8,x=>max(-36,min(x*.9,62))),an(x=>-4-nez(x)*24,.68,x=>max(-33,min(x*.8,36))),an(x=>8-nez(x)*10,.68,x=>max(-31,min(x*.75,22))),an(17,.62,x=>max(-29,min(x*.7,19)))],P.cuir,{bas:false,uv:p=>[p[0]/U,p[1]/h],tag:(i,j)=>i<4||i>7||i<8?'cote':'',ao:(i,j)=>j===2&&i%3===1?.1:0});A.lisser();
   A.decouper('cote',[[[-31,-20],[-26,-13],[-15,-25],[-14,-38]],[[-15,-25],[0,-10],[6,-17],[-14,-38]]],P.fonce);A.decouper('cote',[[[27,-20],[33,-20],[24,-42],[16,-42]]],P.mauve);
   // Deux sangles sur le cou-de-pied et la grande languette.
   for(const [x,y] of [[24,-8],[36,-17]])A.gaine([[0,0],[9,-6.5]].map(([a,b])=>[[-21,-6],[-15,3],[15,3],[21,-6],[15,-5],[-15,-5]].map(([q,e])=>V((x+a)*U,(y+b+e)*h,q*U))),P.cuir,{ao:.06});
   A.gaine([[4,3,18,20],[3,15,18,19],[5,24,19,20]].map(([x,y,a,b])=>[[1,.6],[.6,1],[-.6,1],[-1,.6],[-1,-.6],[-.6,-1],[.6,-1],[1,-.6]].map(([c,d])=>V((x+a*c)*U,y*h,b*d*U))),P.cuir);
  }
 };
 // Longueurs lues entre les pivots de la planche : épaule-coude 93,5, coude-poignet 86, hanche-genou 171, genou-cheville 151, cheville à 56 du sol.
 const thigh=171*U/.561,calf=151*U/.561,JAMBE=(thigh+calf)/2,head=.00076/Z,torso=159*U/.564;
 peint.modele('kai',{palette,profil,pieces,traits:{oeil:[.94,.7],sourcil:.0195,bouche:-.117,severe:.45},rayons:{cuisse:.125,jambe:.13},
  proportions:{height:1.05,head,neck:(232.5*U+.123-.62*torso-.223*head)/.207,neckW:.7,torso,shoulders:53.5*U/.314,chest:.6,waist:.6,pelvis:.907,depth:.78,upper:93.5*U/.426,fore:86*U/.426,thigh,calf,cog:56*U/JAMBE-.119},
  tissus:[{coupe,patron:toile}],
  // La sacoche se balance contre sa hanche gauche, tournée un peu vers l'arrière.
  apres(rig,m,P){
   const A=peinture.atelier();sacoche(A,P);const sac=new THREE.Mesh(A.geometrie(),m);sac.name='sacoche';sac.castShadow=true;sac.onBeforeRender=rig.parts.visage.onBeforeRender;sac.position.set(...u([70,27,15]));sac.rotation.order='YXZ';
   const repos=[-.24,.92],at=V(0,-.12,0),d=V(),inv=new THREE.Matrix4(),r=new locomotion.Ressort({raideur:120,amorti:8,air:.01,borne:.09}),pose=()=>sac.rotation.set(repos[0],repos[1],0);pose();rig.parts.veste.add(sac);
   const suivre=rig.suivre;rig.suivre=function(t){suivre.call(this,t);pose();sac.updateWorldMatrix(true,false);d.copy(at).applyMatrix4(sac.matrixWorld);const e=r.suivre(d.x,d.y,d.z,t);d.x+=e[0];d.y+=e[1];d.z+=e[2];d.applyMatrix4(inv.copy(sac.matrixWorld).invert()).sub(at);sac.rotation.set(repos[0]-max(-.05,d.z)*3,repos[1],d.x*3)};
  }});
}
