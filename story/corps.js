'use strict';
// HISTOIRE, LES CORPS ET LES TENUES. Tout ce qui est sous la tête : buste, bras, mains, jambes, pieds, taillés en anneaux à grandes facettes d'après la fiche.
// Un vêtement est d'abord une façon de colorer les facettes du corps, puis quelques vrais volumes : col, revers, poche, ourlet. Ce qui pend et bouge est dans etoffes.js.
// Repères : buste face à +z, y vers le haut ; membre de l'attache (y 0) à l'articulation suivante (y 1), +x devant la jambe et derrière le bras ; main et pied vers +x.
const corps=(()=>{
 const T=THREE,{sin,cos,PI,min,max,abs,sign,hypot,round}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k;
 const INK=0x191726,WHITE=0xfffbea,CREAM=0xffefd7,OR=0xf0b640,ACIER=0xc3cbdc,CUIR=0x6a4028;
 const dark=(v,k=.7)=>new T.Color(v).multiplyScalar(k).getHex(),light=(v,k=.4)=>new T.Color(v).lerp(new T.Color(0xffffff),k).getHex();
 // Une couleur plus claire que le blanc : elle reste vive dans l'ombre et se lit comme une lumière.
 const neons=new Map(),neon=(h,k=2.6)=>{const n=h+'/'+k;if(!neons.has(n))neons.set(n,new T.Color(h).multiplyScalar(k));return neons.get(n)};
 // Métal et cuir brillent, le tissu non : [rugosité, métal].
 const surface=c=>c===ACIER||c===OR?[.34,.75]:c===CUIR?[.5,0]:c?.isColor?[.5,0]:null;

 // ── Anneaux. [hauteur, demi-largeur, avant, arrière, décalage x, décalage z, pli] ; pli : une facette sur deux ressort, comme un tissu froncé.
 const pui=(v,k)=>sign(v)*abs(v)**k,COTES=12,angle=(i,n=COTES)=>(i+.5)*TAU/n;
 const point=([y,w,av=w,ar=av,cx=0,cz=0],a,q=1)=>{const c=cos(a);return [cx+w*q*pui(sin(a),.88),y,cz+(c>0?av:ar)*q*pui(c,.88)]};
 const anneau=(r,n=COTES)=>Array.from({length:n},(_,i)=>point(r,angle(i,n),r[6]?1+(i%2?r[6]:-r[6]):1));
 // Un volume fermé d'anneaux, de bas en haut. col : une couleur, ou (facette, rang) => couleur ; la facette n-1 est au milieu devant, n/2-1 au milieu derrière.
 function tube(F,rangs,col,{n=COTES,bas=true,haut=true}={}){
  const at=typeof col==='function'?col:()=>col,R=rangs.map(r=>anneau(r,n)),fin=R.length-1,mid=r=>[0,1,2].map(k=>r.reduce((s,p)=>s+p[k],0)/n);
  for(let j=1;j<=fin;j++)for(let i=0;i<n;i++){const l=(i+1)%n,c=at(i,j);if(c==null)continue;F(R[j-1][i],R[j-1][l],R[j][i],c);F(R[j][i],R[j-1][l],R[j][l],c)}
  if(bas){const m=mid(R[0]);R[0].forEach((p,i)=>F(m,R[0][(i+1)%n],p,at(i,1)))}
  if(haut){const m=mid(R[fin]);R[fin].forEach((p,i)=>F(m,p,R[fin][(i+1)%n],at(i,fin)))}
 }
 // La vraie surface d'un tel volume, devant (s 1) ou derrière (s -1) : ce qu'on y coud en suit les facettes.
 function relief(rangs,n=COTES){
  const R=rangs.map(r=>anneau(r,n));
  return (x,y,s=1)=>{let best=0;for(let j=1;j<R.length;j++){if(y<R[j-1][0][1]-1e-6||y>R[j][0][1]+1e-6)continue;for(let i=0;i<n;i++){const l=(i+1)%n;for(const [a,b,e] of [[R[j-1][i],R[j-1][l],R[j][i]],[R[j][i],R[j-1][l],R[j][l]]]){
   const D=(b[1]-e[1])*(a[0]-e[0])+(e[0]-b[0])*(a[1]-e[1]);if(abs(D)<1e-9)continue;const u=((b[1]-e[1])*(x-e[0])+(e[0]-b[0])*(y-e[1]))/D,v=((e[1]-a[1])*(x-e[0])+(a[0]-e[0])*(y-e[1]))/D,w=1-u-v;
   if(u>=-1e-4&&v>=-1e-4&&w>=-1e-4)best=max(best,s*(u*a[2]+v*b[2]+w*e[2]))}}}return s*best};
 }
 // Plaque : un polygone cousu à lift de la surface z(x,y). Ruban : un trait épais. s -1 : dans le dos.
 function painter(z,F,s=1){
  const at=([x,y],l)=>[x,y,z(x,y,s)+l*s];
  const plate=(pts,col,lift)=>{const m=pts.reduce((q,p)=>[q[0]+p[0]/pts.length,q[1]+p[1]/pts.length],[0,0]);let area=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];area+=p[0]*q[1]-q[0]*p[1]});const l=area*s<0?pts.slice().reverse():pts;l.forEach((p,i)=>F(at(m,lift),at(p,lift),at(l[(i+1)%l.length],lift),col))};
  const ribbon=(pts,w,col,lift)=>{const W=i=>Array.isArray(w)?mix(w[0],w[1],i/(pts.length-1)):w;for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],n=hypot(b[0]-a[0],b[1]-a[1])||1,X=-(b[1]-a[1])/n,Y=(b[0]-a[0])/n;plate([[a[0]+X*W(i),a[1]+Y*W(i)],[a[0]-X*W(i),a[1]-Y*W(i)],[b[0]-X*W(i+1),b[1]-Y*W(i+1)],[b[0]+X*W(i+1),b[1]+Y*W(i+1)]],col,lift)}};
  // L'étoile du Spark : quatre branches, un cœur plus clair.
  const star=(x,y,r,col,coeur,lift,w=.26)=>{const p=Array.from({length:8},(_,i)=>{const q=i%2?r*w:r*(i%4?.78:1);return [x+q*sin(i*PI/4),y+q*cos(i*PI/4)]});plate(p,col,lift);plate(p.map(([a,b])=>[x+(a-x)*.42,y+(b-y)*.42]),coeur,lift+.006)};
  // Un grand morceau de tissu, quatre coins (bas gauche, bas droite, haut droite, haut gauche) : assez de facettes pour épouser le volume.
  const pan=([a,b,c,d],col,lift,n=6,m=4)=>{const P=(u,v)=>at([mix(mix(a[0],b[0],u),mix(d[0],c[0],u),v),mix(mix(a[1],b[1],u),mix(d[1],c[1],u),v)],lift);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const [p,q,e,f]=[P(i/n,j/m),P((i+1)/n,j/m),P(i/n,(j+1)/m),P((i+1)/n,(j+1)/m)];if(s>0){F(p,q,e,col);F(e,q,f,col)}else{F(q,p,e,col);F(q,e,f,col)}}};
  return {plate,ribbon,star,pan};
 }
 // Une barre à section rectangulaire de A à B : demi-largeur le long de U, demi-épaisseur en travers, à chaque bout.
 function barre(F,c,A,B,[a0,b0],[a1,b1]=[a0,b0],U=[0,1,0]){
  const d=B.map((v,i)=>v-A[i]),L=hypot(...d)||1,D=d.map(v=>v/L),k=D[0]*U[0]+D[1]*U[1]+D[2]*U[2],u0=U.map((v,i)=>v-D[i]*k),l=hypot(...u0)||1,u=u0.map(v=>v/l),v=[D[1]*u[2]-D[2]*u[1],D[2]*u[0]-D[0]*u[2],D[0]*u[1]-D[1]*u[0]];
  const S=(O,a,b)=>[[a,b],[-a,b],[-a,-b],[a,-b]].map(([p,q])=>O.map((o,i)=>o+u[i]*p+v[i]*q)),P=S(A,a0,b0),Q=S(B,a1,b1);
  for(let i=0;i<4;i++){const j=(i+1)%4;F(P[i],P[j],Q[i],c);F(Q[i],P[j],Q[j],c)}F(P[0],P[2],P[1],c);F(P[0],P[3],P[2],c);F(Q[0],Q[1],Q[2],c);F(Q[0],Q[2],Q[3],c);
 }
 // Un éclat plein : deux points de base, une pointe, une épaisseur.
 const eclat=(F,a,b,p,col,sous,ep=.02)=>{const m=[0,1,2].map(i=>(a[i]+b[i]+p[i])/3),u=b.map((v,i)=>v-a[i]),w=p.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...n)||1,h=m.map((v,i)=>v+n[i]/l*ep),d=m.map((v,i)=>v-n[i]/l*ep);
  F(a,b,h,col);F(b,p,h,col);F(p,a,h,col);F(b,a,d,sous);F(p,b,d,sous);F(a,p,d,sous)};

 // ── Le buste. k : ampleur du vêtement, bas : où il s'arrête, ventre : ce qui dépasse devant.
 const buste=(k=1,bas=-.08,ventre=0)=>[[bas,.345*k,(.275+ventre*.6)*k,.255*k],[.04,.312*k,(.232+ventre)*k,.22*k],[.16,.278*k,(.2+ventre)*k,.19*k,0,.004],[.3,.29*k,(.213+ventre*.4)*k,.194*k,0,.008],[.43,.322*k,.229*k,.208*k,0,.008],[.53,.336*k,.214*k,.208*k],[.605,.302*mix(1,k,.7),.174,.188*mix(1,k,.5),0,-.008],[.66,.218,.144,.162,0,-.012],[.705,.142,.128,.132,0,-.004]];
 // Une coque ouverte devant (manteau, veste déboutonnée), avec sa doublure et l'épaisseur du bord. ouvre(j) : demi-angle de l'ouverture à ce rang ; angles() donne les mêmes
 // colonnes à l'étoffe qui la prolonge, pour qu'aucune couture ne se voie.
 const colonnes=(n,a)=>Array.from({length:n},(_,i)=>a+(TAU-2*a)*i/(n-1));
 function coque(F,rangs,ouvre,col,dedans,{n=13,ep=.022,lisere=null}={}){
  const P=rangs.map((r,j)=>colonnes(n,ouvre[j]).map(a=>point(r,a))),Q=rangs.map(([y,w,av,ar,cx,cz],j)=>colonnes(n,ouvre[j]).map(a=>point([y,w-ep,av-ep,(ar??av)-ep,cx,cz],a))),at=typeof col==='function'?col:()=>col;
  for(let j=1;j<P.length;j++){for(let i=0;i<n-1;i++){const c=at(i,j);F(P[j-1][i],P[j-1][i+1],P[j][i],c);F(P[j][i],P[j-1][i+1],P[j][i+1],c);F(Q[j-1][i+1],Q[j-1][i],Q[j][i],dedans);F(Q[j-1][i+1],Q[j][i],Q[j][i+1],dedans)}
   const b=lisere??at(0,j),f=lisere??at(n-2,j);F(Q[j-1][0],P[j-1][0],Q[j][0],b);F(Q[j][0],P[j-1][0],P[j][0],b);F(P[j-1][n-1],Q[j-1][n-1],P[j][n-1],f);F(P[j][n-1],Q[j-1][n-1],Q[j][n-1],f)}
  const J=P.length-1;for(let i=0;i<n-1;i++){F(P[J][i],P[J][i+1],Q[J][i],at(i,J));F(Q[J][i],P[J][i+1],Q[J][i+1],at(i,J));F(P[0][i+1],P[0][i],Q[0][i],at(i,1));F(P[0][i+1],Q[0][i],Q[0][i+1],at(i,1))}
 }
 // Le haut des manteaux, de la taille à la nuque. Le premier rang est aussi l'attache de leur étoffe (etoffes.js).
 const MANTEAU=(k=1)=>[[-.03,.325*k,.24*k,.238*k],[.12,.298*k,.224*k,.214*k],[.28,.306*k,.236*k,.214*k,0,.006],[.43,.338*k,.25*k,.226*k,0,.006],[.55,.35*k,.226*k,.224*k],[.625,.3,.186,.202,0,-.008],[.69,.19,.152,.166,0,-.014]];
 // Ce qu'on porte sous un manteau : ajusté, il ne dépasse nulle part.
 const dessous=(ventre=0)=>[[-.17,.285,.21+ventre,.205],[-.04,.292,.212+ventre,.206],[.1,.268,.2+ventre,.19],[.3,.276,.208+ventre*.4,.188,0,.008],[.43,.306,.224,.2,0,.008],[.53,.318,.206,.2],[.605,.285,.168,.18,0,-.008],[.66,.205,.14,.155,0,-.012],[.71,.136,.124,.128,0,-.004]];
 const ventreDe=d=>nom(['fin','moyen','costaud','rond','elance'],d.corps??1)==='rond'?.05:0,nom=(l,v)=>typeof v==='number'?l[v]:v;

 // ── Les hauts. x : {L,O,R,F}, les couleurs C (top, edge, low, skin, shoe), t et e ses deux couleurs, d la fiche.
 const col=(F,y0,y1,w0,w1,c,{z=0,av=.8,de=0,ep=.02,dedans=c,n=11}={})=>coque(F,[[y0,w0,w0*av,w0*av,0,z],[y1,w1,w1*av,w1*av,0,z-.01]],[de,de*1.15],c,dedans,{n,ep});
 const HAUTS={
  tee({F,t,e,V,d}){const B=buste(1.02,-.13,V);tube(F,B,(i,j)=>j===8?e:j===1?dark(t,.93):t);ourlet(F,B[0],dark(t,.8))},
  raye({F,t,e,V}){const B=raies(buste(1.02,-.13,V),[-.02,.09,.15,.24,.3,.39,.45,.53]);tube(F,B,(i,j)=>{const y=(B[j-1][0]+B[j][0])/2;return y>-.02&&y<.09||y>.15&&y<.24||y>.3&&y<.39||y>.45&&y<.53||j===B.length-1?e:t});ourlet(F,B[0],dark(t,.8))},
  debardeur({F,t,e,V}){const B=buste(1.02,-.13,V);tube(F,B,(i,j)=>j===8||(i===2||i===8)&&j<6?e:t);ourlet(F,B[0],dark(t,.8))},
  capuche({F,O,R,t,e,V}){
   const o=dark(t,.8),B=[[-.125,.325,.245],[-.065,.342,.258],...buste(1.1,-.03,V)];tube(F,B,(i,j)=>j===1?o:j===2?dark(t,.9):t);
   // Poche ventrale, cordons, capuche tombée dans le dos.
   const p=painter(relief(B),F);p.pan([[-.19,.0],[.19,.0],[.13,.2],[-.13,.2]],o,.014);p.pan([[-.17,.014],[.17,.014],[.115,.182],[-.115,.182]],dark(t,.9),.024);
   for(const s of [-1,1]){R(e,[s*.06,.63,.19],[s*.068,.43,.262],.012,.012,4);O(e,s*.068,.42,.262,.018,.026,.018)}
   coque(F,[[.6,.235,.17,.24,0,-.02],[.68,.26,.19,.3,0,-.03],[.77,.225,.15,.27,0,-.04]],[.34,.42,.62],t,o,{n:11,ep:.04});O(t,0,.6,-.235,.19,.13,.085);O(o,0,.71,-.19,.13,.055,.1);
  },
  sport({F,t,e,V}){
   const B=[[-.12,.325,.243],[-.065,.34,.255],...buste(1.07,-.03,V)];tube(F,B,(i,j)=>j===1?dark(t,.8):i===2||i===8||j>=8?e:t);
   const p=painter(relief(B),F);p.ribbon([[0,.66],[0,.5],[0,.3],[0,.1],[0,-.09]],.009,WHITE,.012);p.star(.15,.45,.05,WHITE,e,.012);col(F,.64,.78,.175,.17,t,{dedans:e,de:.2,z:-.005});
  },
  chemise({F,t,e,V,C}){
   const B=buste(1.05,-.15,V);tube(F,B,t);ourlet(F,B[0],dark(t,.8));const p=painter(relief(B),F),cl=light(t,.5);
   p.plate([[-.075,.69],[0,.5],[.075,.69]],C.skin,.006);p.ribbon([[0,.5],[0,.3],[0,.1],[0,-.11]],.018,light(t,.22),.01);for(let i=0;i<4;i++)p.plate(rond(0,.43-i*.15,.012,.012),e,.018);
   p.plate([[.08,.32],[.2,.32],[.2,.44],[.08,.44]],dark(t,.9),.01);p.ribbon([[.08,.44],[.2,.44]],.012,light(t,.2),.016);cols(F,cl);
  },
  bombers({F,t,e,V}){
   const B=[[-.16,.34,.285],[-.05,.352,.292],...buste(1.12,.0,V)];tube(F,B,(i,j)=>j===1?e:t);const p=painter(relief(B),F);p.plate([[-.05,.68],[-.03,-.02],[.03,-.02],[.05,.68]],WHITE,.008);for(const s of [-1,1]){p.ribbon([[s*.055,.66],[s*.045,.4],[s*.04,.1],[s*.034,-.02]],.011,e,.016);p.ribbon([[s*.13,.06],[s*.2,.19]],.012,dark(t,.7),.012)}col(F,.63,.74,.19,.176,e,{de:.28});
  },
  teddy({F,t,e,V}){
   // Le blouson d'université : manches claires, bord-côtes rayés, boutons, une étoile brodée sur le cœur.
   const B=[[-.17,.34,.285],[-.125,.345,.288],[-.09,.349,.29],[-.05,.352,.292],...buste(1.12,.0,V)];tube(F,B,(i,j)=>j===2?CREAM:j<4?e:t);const p=painter(relief(B),F);p.ribbon([[0,.66],[0,.4],[0,.2],[0,-.02]],.008,dark(t,.7),.01);for(let i=0;i<4;i++)p.plate(rond(.03,.56-i*.15,.017,.017),CREAM,.016);p.star(.16,.44,.072,CREAM,e,.012,.34);col(F,.63,.74,.19,.176,e,{de:.2});
  },
  basket({F,t,e,V}){
   // Le maillot de Naël : large, long, sans manches, deux bandes sur les flancs et un numéro.
   const B=buste(1.08,-.15,V);tube(F,B,(i,j)=>i===2||i===8||j===8?e:t);ourlet(F,B[0],e);const p=painter(relief(B),F);p.plate([[-.07,.7],[0,.58],[.07,.7]],dark(t,.8),.006);p.ribbon([[.035,.45],[.035,.2]],.02,e,.012);p.ribbon([[.05,.45],[-.05,.38]],.02,e,.013);
  },
  rugby({F,t,e,V}){
   // Le maillot de Malo : épaisses rayures cousues, col blanc boutonné.
   const B=raies(buste(1.07,-.1,V),[-.03,.07,.17,.27,.37,.47]);tube(F,B,(i,j)=>{const y=(B[j-1][0]+B[j][0])/2;return y>-.03&&y<.07||y>.17&&y<.27||y>.37&&y<.47?e:t});ourlet(F,B[0],dark(t,.8));const p=painter(relief(B),F);p.plate([[-.05,.69],[0,.5],[.05,.69]],WHITE,.01);for(let i=0;i<2;i++)p.plate(rond(0,.62-i*.06,.01,.01),INK,.018);cols(F,WHITE);
  },
  uniforme({F,t,e,V}){
   // Seichō : blazer marine à passepoil, chemise claire, cravate, écusson à l'étincelle.
   const B=buste(1.07,-.17,V);tube(F,B,t);ourlet(F,B[0],dark(t,.7));const p=painter(relief(B),F),r=light(t,.22);
   p.plate([[-.09,.69],[0,.3],[.09,.69]],WHITE,.006);p.plate([[-.026,.63],[-.03,.42],[0,.32],[.03,.42],[.026,.63]],e,.014);p.plate([[-.03,.66],[.03,.66],[.022,.61],[-.022,.61]],dark(e,.86),.022);
   for(const s of [-1,1]){p.plate([[s*.09,.69],[s*.15,.56],[s*.12,.52],[s*.13,.49],[0,.27],[s*.05,.44]],r,.022);p.ribbon([[s*.12,.05],[s*.21,.05]],.016,r,.012)}p.ribbon([[0,.27],[.02,.1],[.05,-.16]],.007,e,.01);for(let i=0;i<2;i++)p.plate(rond(.035,.2-i*.12,.014,.014),OR,.016);
   p.star(.17,.44,.042,0xffd84a,WHITE,.026);cols(F,WHITE,.92);
  },
  kimono(x){judogi(x,INK)},
  technique({F,t,e,V}){
   const B=buste(1.1,-.17,V),o=dark(t,.7);tube(F,B,(i,j)=>j===3||j>=8?o:i===2||i===8?dark(t,.82):t);ourlet(F,B[0],o);const p=painter(relief(B),F);p.ribbon([[-.03,.69],[-.05,.45],[.08,.25],[.08,-.15]],.011,e,.012);for(const s of [-1,1])p.ribbon([[s*.2,.6],[s*.25,.42]],.012,e,.012);col(F,.62,.8,.2,.176,t,{dedans:e,de:.16});
  },
  tablier({F,t,e,V}){
   const B=buste(1.03,-.12,V);tube(F,B,(i,j)=>j===8?light(t,.4):t);ourlet(F,B[0],dark(t,.8));const p=painter(relief(B),F);
   p.pan([[-.19,-.02],[.19,-.02],[.15,.45],[-.15,.45]],e,.016,6,7);p.ribbon([[-.15,.445],[0,.445],[.15,.445]],.018,dark(e,.86),.024);for(const s of [-1,1])p.ribbon([[s*.115,.45],[s*.11,.58],[s*.1,.69]],.018,e,.016);tube(F,[[-.045,.348,.262+V*1.05,.25],[.015,.335,.256+V*1.1,.242]],dark(e,.86));
   for(const s of [-1,1])barre(F,dark(e,.86),[0,-.01,-.24],[s*.12,.05,-.27],[.03,.012],[.05,.012]);
  },
  blouse({F,t,e,V}){
   // Une blouse de travail ouverte sur une chemise de couleur ; le bas est une étoffe.
   const B=dessous(V);tube(F,B,(i,j)=>j===8?light(e,.3):e);const p=painter(relief(B),F);p.ribbon([[0,.62],[0,.4],[0,.2],[0,-.15]],.012,light(e,.25),.008);cols(F,light(e,.4),.94);
   const M=MANTEAU(),o=[.5,.5,.52,.56,.62,.7,.8],q=painter(relief(M),F);coque(F,M,o,(i,j)=>j===6?dark(t,.94):t,dark(t,.8));
   for(const s of [-1,1]){revers(F,M,s,light(t,.5),.22);q.plate([[s*.17,.0],[s*.28,.0],[s*.27,.12],[s*.17,.12]],dark(t,.93),.014)}q.plate([[.19,.34],[.28,.34],[.27,.45],[.19,.45]],dark(t,.93),.014);q.ribbon([[.215,.4],[.215,.5]],.011,0x2a6fd8,.024);q.ribbon([[.245,.4],[.245,.48]],.011,0xe8483a,.024);
  }
 };
 // Le bord du bas a une épaisseur : on ne voit jamais un tissu finir comme une feuille.
 const ourlet=(F,r,c)=>tube(F,[[r[0]-.012,r[1]*.93,r[2]*.93,(r[3]??r[2])*.93],[r[0]-.012,r[1]*1.015,r[2]*1.015,(r[3]??r[2])*1.015],[r[0]+.022,r[1]*1.012,r[2]*1.012,(r[3]??r[2])*1.012]],c,{bas:false,haut:false});
 const rond=(x,y,w,h,n=6)=>Array.from({length:n},(_,i)=>[x+w*cos(i*TAU/n),y+h*sin(i*TAU/n)]);
 // Ajoute des anneaux aux hauteurs voulues : une rayure est une bande de vraies facettes.
 const raies=(B,Y)=>{const o=B.slice();for(const y of Y){let i=0;while(i<B.length-2&&B[i+1][0]<y)i++;const a=B[i],b=B[i+1],k=(y-a[0])/(b[0]-a[0]);if(k<.02||k>.98)continue;o.push([0,1,2,3,4,5].map(q=>mix(a[q]??(q===3?a[2]:0),b[q]??(q===3?b[2]:0),k)))}return o.sort((a,b)=>a[0]-b[0])};
 // Un col de chemise rabattu : deux pointes devant, une bande derrière.
 const cols=(F,c,k=1)=>{for(const s of [-1,1]){barre(F,c,[s*.045*k,.72,.14],[s*.115*k,.63,.198],[.034,.012],[.028,.01],[s*.8,.5,.2]);barre(F,c,[s*.06,.715,.13],[s*.155,.72,-.03],[.036,.014],[.04,.014])}barre(F,c,[-.15,.72,-.04],[0,.725,-.16],[.042,.014]);barre(F,c,[.15,.72,-.04],[0,.725,-.16],[.042,.014])};
 // Un revers de manteau : une longue plaque pliée, du col à la taille.
 function revers(F,M,s,c,bas=.05,large=.1){const z=relief(M),P=(x,y,l=.03)=>[s*x,y,z(s*x,min(y,.68))+l],l=[[P(.07,.69,.035),P(.15,.7,.03)],[P(.1,.58),P(.13+large*.9,.57,.034)],[P(.115,.5),P(.12+large*.62,.515,.034)],[P(.125,.4),P(.13+large*.62,.42,.03)],[P(.135,bas+.08),P(.14+large*.3,bas+.1,.028)],[P(.14,bas),P(.142,bas+.004)]];
  for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[e,f]=l[i];for(const q of [[a,b,e],[e,b,f]]){const [x,y,w]=q;s>0?(F(x,w,y,c),F(x,y,w,c)):(F(x,y,w,c),F(x,w,y,c))}}}
 // La veste de judo : deux pans croisés, une ceinture nouée dont les bouts pendent (etoffes.js).
 function judogi({F,t,e,V},ceinture,B=[[-.23,.375,.285,.27,0,0,.02],...buste(1.08,-.1,V)],k=1){
  tube(F,B,(i,j)=>j<=2?dark(t,.95):t);ourlet(F,B[0],dark(t,.82));const p=painter(relief(B),F);
  p.plate([[-.06,.7],[0,.5],[.06,.7]],dark(e,.8),.004);p.ribbon([[.1,.69],[.05,.52],[-.05,.35],[-.16,.12]],[.026,.034],e,.012);p.ribbon([[-.1,.69],[-.05,.52],[.05,.35],[.16,.12],[.2,-.02],[.2,-.19]],[.026,.036],e,.022);
  tube(F,[[.035,.318*k,.236+V,.224*k],[.045,.33*k,.246+V,.234*k],[.115,.322*k,.24+V,.226*k],[.125,.308*k,.226+V,.214*k]],ceinture,{bas:false,haut:false});barre(F,ceinture,[-.05,.085,.25+V],[.05,.075,.25+V],[.042,.03],[.042,.03]);
 }

 // ── Les membres. Une articulation est ronde des deux côtés, le segment du dessous un peu plus fin : ils plient sans se déchirer.
 const BRAS=[[-.19,.03],[-.13,.095],[-.02,.135],[.12,.144],[.3,.137,.132,.132,-.006],[.52,.116],[.8,.105],[1,.102],[1.12,.086],[1.2,.045]];
 const manche=(k,p=.02)=>[[-.22,.03],[-.17,.1*k],[-.05,.146*k],[.12,.157*k],[.36,.15*k],[.6,.143*k],[.76,.15*k,.15*k,.15*k,.006,0,p],[.86,.142*k],[1,.14*k],[1.13,.118*k],[1.23,.07*k],[1.27,.02]];
 const avant=(k,p=.025)=>[[-.22,.03],[-.14,.086*k],[0,.125*k],[.2,.13*k],[.45,.121*k],[.66,.114*k],[.76,.126*k,.126*k,.126*k,0,0,p],[.84,.11*k]];
 const COURTES=new Set(['tee','raye','rugby']),SANS=new Set(['debardeur','basket']),AMPLE=new Set(['capuche','bombers','teddy','sport','blouse','technique']);
 // ── Les tenues qui n'appartiennent qu'à un personnage (story/costumes.js) : {haut, bras, avantBras, main, cuisse, jambe, pied}, chacune facultative.
 const COSTUMES={};
 // L'ordre est enregistré dans les sauvegardes : on ajoute à la fin, on ne déplace rien.
 const LOWS=['short','pantalon','jogging','jupe','bermuda','cargo'],TOPS=['tee','capuche','sport','chemise','debardeur','raye','bombers','uniforme','kimono','technique','teddy','basket','rugby','surchemise'],SHOES=['basses','montantes','bottines','course','sandales'];

 function piece(base,s,d,C){
  const top=nom(TOPS,d.haut),low=nom(LOWS,d.bas),shoe=nom(SHOES,d.chaussures),K=COSTUMES[top]||{},V=ventreDe(d);
  const x=(L,O,R,F)=>({L,O,R,F,C,t:C.top,e:C.edge,V,d,s,low,shoe});
  if(base==='veste')return (L,O,R,F)=>{
   // Bassin et cou sont toujours là : les grands écarts et les cols ouverts les montrent.
   tube(F,[[-.25,.11,.1],[-.17,.27,.2,.205],[-.04,.305,.212,.216],[.06,.285,.2,.196]],C.low);tube(F,[[.56,.17,.13],[.66,.128,.115,.118],[.74,.108,.102,.106,0,.006],[.84,.106,.106,.108,0,.016]],K.cou??C.skin,{n:10});
   (K.haut||HAUTS[top])(x(L,O,R,F));
   if(nom(EXTRAS,d.accessoire)==='echarpe'){tube(F,[[.615,.2,.185,.195,0,0,.03],[.68,.232,.225,.215,0,.006,.03],[.75,.226,.215,.2,0,0,.03],[.8,.17,.16]],(i,j)=>j===2&&i%4===1?dark(C.edge,.82):C.edge);barre(F,C.edge,[.05,.68,.21],[.09,.6,.235],[.055,.035],[.06,.03],[1,0,0])}
  };
  if(base==='bras')return (L,O,R,F)=>{
   const t=C.top,e=C.edge;if(K.bras)return K.bras(x(L,O,R,F));
   if(SANS.has(top)){tube(F,BRAS,(i,j)=>C.skin);tube(F,[[-.215,.05],[-.16,.112],[-.09,.142],[-.06,.146]],(i,j)=>j===3?e:t,{haut:false});return}
   if(COURTES.has(top)){tube(F,BRAS,C.skin);tube(F,[[-.22,.03],[-.17,.102],[-.05,.15],[.14,.164],[.36,.172],[.44,.182],[.445,.13]],(i,j)=>j>=5?e:top==='rugby'&&j===3?e:t);return}
   const k=AMPLE.has(top)?1.1:1,m=top==='teddy'?CREAM:t;tube(F,manche(k),(i,j)=>(top==='sport'||top==='technique')&&j>1&&i===(s>0?COTES-1:COTES/2-1)?e:m);
  };
  if(base==='avant-bras')return (L,O,R,F)=>{
   if(K.avantBras)return K.avantBras(x(L,O,R,F));
   const nu=SANS.has(top)||COURTES.has(top);tube(F,[[-.2,.02],[-.13,.07],[0,.1],[.14,.108,.104],[.32,.106,.1],[.6,.086],[.86,.068],[1.03,.064]],C.skin,{n:10});if(nu)return;
   const k=AMPLE.has(top)?1.1:1,t=top==='teddy'?CREAM:C.top,c=top==='capuche'?dark(C.top,.82):['bombers','teddy','sport','technique'].includes(top)?C.edge:top==='chemise'||top==='uniforme'?WHITE:dark(C.top,.9);
   if(top==='kimono'){tube(F,[[-.22,.04],[-.14,.1],[0,.142],[.25,.158],[.5,.168],[.58,.172],[.585,.12]],(i,j)=>j>=5?C.edge:t);return}
   tube(F,avant(k),(i,j)=>(top==='sport'||top==='technique')&&i===(s>0?COTES-1:COTES/2-1)?C.edge:t,{haut:false});tube(F,[[.8,.098*k],[.82,.104*k],[.95,.094*k],[.96,.075]],c,{bas:false});
  };
  if(base==='main')return (L,O,R,F)=>{const g=K.gant?.(s,C)??(top==='technique'?0x23232e:null);main(F,s,g??C.skin,g??C.skin);K.main?.(x(L,O,R,F))};
  if(base==='cuisse')return (L,O,R,F)=>{
   const c=C.low,CU=[[0,.11],[.14,.148],[.34,.164,.16,.16,.008],[.6,.147,.143,.143,.008],[.84,.122],[1,.117],[1.12,.1],[1.2,.05]];
   if(K.cuisse)return K.cuisse(x(L,O,R,F));
   if(low==='short'||low==='bermuda'){const f=low==='short'?.52:.8;tube(F,CU,C.skin);tube(F,[[-.1,.07],[-.05,.112],[.08,.152],[.28,.186,.182,.182,.004],[f-.07,.202,.198,.198,.004,0,.02],[f,.212,.206,.206,.004,0,.03],[f-.002,.15]],(i,j)=>j===5?C.edge:i===(s>0?COTES/2-1:COTES-1)&&low==='short'?C.edge:c);if(low==='bermuda')poche(F,-s,c);return}
   if(low==='jupe'){tube(F,[[-.1,.08],[-.04,.128],...CU.slice(1)],dark(c,.7));return}
   tube(F,pantalon(low==='jogging'?1.08:1),(i)=>low==='jogging'&&i===(s>0?COTES/2-1:COTES-1)?C.edge:c);
  };
  if(base==='jambe')return (L,O,R,F)=>{
   if(K.jambe)return K.jambe(x(L,O,R,F));
   const nu=low==='short'||low==='bermuda',c=C.low,SK=[[-.2,.03],[-.13,.082],[-.02,.108,.106,.106,.006],[.08,.11,.106,.106,.008],[.24,.116,.112,.112,-.014],[.4,.112,.108,.108,-.02],[.62,.088,.086,.086,-.012],[.84,.069],[1.03,.066]];
   if(nu||low==='jupe')tube(F,SK,nu?C.skin:dark(c,.7));
   if(nu&&shoe!=='sandales')tube(F,[[.7,.086],[.71,.098,.096,.096,-.006],[.77,.094],[.78,.09],[.83,.088],[1.03,.084]],(i,j)=>j===3?C.edge:WHITE,{bas:false,haut:false});
   if(low==='pantalon')tube(F,[[-.2,.04],[-.13,.095],[0,.132],[.18,.139,.139,.139,-.004],[.45,.136,.136,.136,-.006],[.7,.13],[.8,.138,.138,.138,.006,0,.03],[.87,.128],[.94,.142,.142,.142,.008,0,.02],[.95,.1]],c);
   if(low==='jogging'){tube(F,[[-.2,.04],[-.13,.1],[0,.142],[.18,.15,.15,.15,-.004],[.45,.146],[.66,.138,.138,.138,0,0,.03],[.76,.12]],(i)=>i===(s>0?COTES/2-1:COTES-1)?C.edge:c,{haut:false});tube(F,[[.74,.1],[.76,.106],[.86,.094],[.87,.07]],C.edge)}
   if(shoe==='montantes')tube(F,[[.8,.09],[.8,.112],[.86,.116],[1.05,.112]],(i,j)=>j===2?C.edge:C.shoe,{bas:false,haut:false});
   if(shoe==='bottines')tube(F,[[.68,.1],[.68,.126],[.76,.13],[.78,.12],[1.05,.116]],(i,j)=>j<3?light(C.shoe,.12):C.shoe,{bas:false,haut:false});
  };
  if(base==='pied')return (L,O,R,F)=>K.pied?K.pied(x(L,O,R,F)):pied(F,shoe,C.shoe,C.edge,C.skin);
 }
 const EXTRAS=['rien','lunettes','rondes','casquette','bandeau','casque','barrettes','echarpe','bonnet','visiere','nageur'];
 // Une jambe de pantalon, ajustée ou ample ; un pli marque le devant du genou.
 const pantalon=(k=1)=>[[-.11,.06],[-.05,.112*k],[.1,.15*k],[.34,.166*k,.164*k,.164*k,.006],[.6,.156*k,.153*k,.153*k,.008],[.8,.144*k,.142*k,.142*k,.006,0,.02],[1,.142*k,.14*k,.14*k,.006],[1.12,.12*k],[1.22,.068*k],[1.26,.02]];
 const poche=(F,o,c)=>{barre(F,dark(c,.88),[.0,.36,o*.2],[.0,.56,o*.212],[.075,.022],[.08,.024],[1,0,0]);barre(F,dark(c,.78),[.0,.34,o*.205],[.0,.39,o*.21],[.08,.026],[.08,.026],[1,0,0])};

 // La main : une paume, quatre doigts à demi pliés, un pouce. p : couleur de la paume, q : celle des doigts.
 function main(F,s,p,q=p){
  const z=-s;barre(F,p,[-.05,0,0],[.045,.002,0],[.054,.034],[.078,.037]);barre(F,p,[.045,.002,0],[.11,.0,z*.004],[.078,.037],[.072,.03]);
  [[.055,.07,.052],[.019,.078,.058],[-.018,.072,.054],[-.052,.056,.042]].forEach(([y,a,b],i)=>{const A=[.1,y,0],B=[.1+a,y*1.04,z*.016],E=[.1+a+b*.62,y*1.02,z*(.016+b*.76)];barre(F,q,A,B,[.0172,.0205],[.0166,.0185]);barre(F,q,B,E,[.0166,.0185],[.0125,.0125])});
  barre(F,p,[-.02,.05,z*.012],[.05,.112,z*.03],[.03,.026],[.024,.022]);barre(F,q,[.05,.112,z*.03],[.112,.12,z*.05],[.022,.02],[.014,.014]);
 }
 // La chaussure : une vraie forme (talon étroit, avant large, pointe relevée), semelle, empeigne, languette et lacets.
 const pas=(y,l,av,ar,x=0,n=12)=>Array.from({length:n},(_,i)=>{const a=(i+.5)*TAU/n,c=cos(a),s=sin(a),w=c>0?1:.84;return [x+(c>0?av:ar)*pui(c,.8),y+(c>.8&&y<-.09?.012:0),l*w*pui(s,.8)]});
 // Mêmes facettes que tube, mais couchées : la pointe est vers +x.
 function semelles(F,R,col){const n=R[0].length,at=typeof col==='function'?col:()=>col;for(let j=1;j<R.length;j++)for(let i=0;i<n;i++){const l=(i+1)%n,c=at(i,j);F(R[j-1][l],R[j-1][i],R[j][i],c);F(R[j-1][l],R[j][i],R[j][l],c)}for(const [r,o,j] of [[R[0],1,1],[R.at(-1),-1,R.length-1]]){const m=[0,1,2].map(k=>r.reduce((s,p)=>s+p[k],0)/n);r.forEach((p,i)=>{const q=r[(i+1)%n];o>0?F(m,p,q,at(i,j)):F(m,q,p,at(i,j))})}}
 function pied(F,genre,c,e,peau){
  const claire=c===WHITE||new T.Color(c).getHSL({}).l>.8,accent=claire?e:dark(c,.66);
  if(genre==='sandales'){semelles(F,[pas(-.119,.094,.242,.118),pas(-.085,.1,.252,.122)],0x8a5a34);semelles(F,[pas(-.085,.078,.228,.1),pas(-.04,.082,.226,.104),pas(.0,.07,.12,.1),pas(.06,.066,.07,.08),pas(.13,.066,.066,.07)],peau);barre(F,c,[.13,-.03,-.088],[.13,-.03,.088],[.03,.03],[.03,.03],[1,0,0]);barre(F,c,[.02,.02,-.082],[.02,.02,.082],[.026,.034],[.026,.034],[1,0,0]);for(const s of [-1,1])barre(F,c,[.13,-.02,s*.084],[-.06,.03,s*.08],[.018,.008],[.018,.008]);return}
  const sol=genre==='course'?e:genre==='bottines'?0x3a2a22:WHITE,ep=genre==='course'?.012:0;
  semelles(F,[pas(-.119,.092,.245,.118),pas(-.1,.1+ep*.5,.258+ep,.126+ep),pas(-.058,.099,.252,.124+ep)],(i,j)=>j===1&&genre!=='bottines'?dark(sol,.82):sol);
  // Le bout (facettes 0 et 11) et le talon (5, 6) ont leur propre pièce.
  const bout=genre==='bottines'?c:claire?light(e,.1):dark(c,.84);
  semelles(F,[pas(-.058,.093,.243,.12),pas(-.02,.094,.24,.12),pas(.022,.086,.17,.112),pas(.068,.076,.09,.098),pas(.12,.082,.07,.092)],(i,j)=>j===1&&(i===0||i===11)?bout:(i===5||i===6)&&j>1?accent:c);
  if(genre==='bottines'){barre(F,dark(c,.7),[.07,.05,-.07],[.07,.05,.07],[.02,.024],[.02,.024],[1,0,0]);barre(F,OR,[.085,.055,-.025],[.085,.055,.025],[.022,.02],[.022,.02],[1,0,0]);return}
  barre(F,claire?light(c,.2):light(c,.2),[.17,.01,0],[.075,.15,0],[.036,.012],[.04,.014],[0,0,1]);for(let i=0;i<3;i++){const x=.155-i*.032,y=.032+i*.034;barre(F,accent,[x,y,-.052],[x,y,.052],[.0085,.012],[.0085,.012],[1,0,0])}
  for(const s of [-1,1]){barre(F,genre==='course'?e:accent,[-.07,-.036,s*.083],[.045,.03,s*.084],[.012,.008],[.019,.008]);barre(F,genre==='course'?e:accent,[.045,.03,s*.084],[.1,-.03,s*.094],[.019,.008],[.01,.008])}
 }
 return {INK,WHITE,CREAM,OR,ACIER,CUIR,TOPS,LOWS,SHOES,EXTRAS,COTES,nom,neon,dark,light,surface,point,tube,relief,painter,barre,eclat,coque,colonnes,buste,dessous,MANTEAU,BRAS,manche,avant,pantalon,poche,main,pied,semelles,pas,col,cols,revers,judogi,ourlet,rond,ventreDe,COSTUMES,piece};
})();
