'use strict';
// EWAN PEINT, d'après les planches d'Alexandre (dossier du projet, hors dépôt) : la planche habillée donne la construction, l'illustration les couleurs et le club.
// Les longueurs d'os viennent de MORPHS (athletes.js), relevées sur les pivots de la planche ; 1 pixel de la planche vaut .004023. Les pièces sont écrites aux dimensions du dessin.
// La cape est une vraie nappe (story/etoffes.js) cousue sous le col ; pantalon, béret et sacoche pèsent sur des ressorts. Les zones de touche suivent le corps gris de la planche (CORPS), pas l'ampleur du vêtement.
// Limite : les épaisseurs et les couleurs choisies dans #morpho ne changent pas ces pièces, seulement les longueurs et la taille.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,sqrt,hypot}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k,{atelier,matiere,uni,rect,trait}=peinture;
 const TENUE1={
  peau:[0xa8553f,0xdd8a63,0xf2a67c,0xffc39c],cheveu:[0x7a2c10,0xb54c14,0xd2601c,0xec8436],creme:[0xb99a7d,0xe6cba6,0xf6dfbd,0xfff0d6],doublure:[0x8a3d14,0xbd5f1e,0xdc7a2a,0xf09642],
  prune:[0x2c1122,0x44192f,0x5a2440,0x773a58],noir:[0x1f141d,0x32212e,0x46303f,0x66505f],bas:[0x190f17,0x261a23,0x342530,0x4a3844],beret:[0x21101e,0x371c32,0x4a2943,0x664060],gant:[0xb9a48e,0xe8d9c2,0xf8ecd8,0xfffaee],
  cuir:[0x7d3a14,0xb3561b,0xd06c24,0xe98c3c],semelle:[0xb49a78,0xe5cfa8,0xf6e4c2,0xfff3da],or:[0xb8791c,0xe09e2c,0xf6bc42,0xffd97a],bois:[0x571426,0x7d2238,0x9c2f48,0xbd4d62],acier:[0x7f7689,0xaaa2b4,0xcfc8d6,0xf2eef5],grip:[0x120c12,0x1f161e,0x2e222c,0x43353f]};
 const TENUE2={...TENUE1,creme:[0x471323,0x6b1f33,0x872c42,0xa64759],doublure:[0xa9701c,0xd0932c,0xecb148,0xffce74],prune:[0x151531,0x222347,0x32345f,0x4a4d7d],noir:[0xa88b72,0xd6bb98,0xeed6b2,0xfdebcf],bas:[0x151531,0x20213f,0x2d2e54,0x43456c],
  beret:[0x141430,0x212247,0x30325c,0x484a79],cuir:[0x471a16,0x6c2a20,0x893a2a,0xa8553c]};
 let P=TENUE1;
 const BLANC=[0xd9c6c0,0xfaf3ea,0xfffaf4,0xffffff],IRIS=uni(0x3f8a5c),NOIR=uni(0x1c1016),REFLET=uni(0xffffff),SOURCIL=uni(0x6a2b10),TRAIT=uni(0x6b3024),GORGE=uni(0x4a1a22),DENT=uni(0xfff6ea),PLI=[0x8d7058,0xb39674,0xc4a886,0xd2b795];

 // ── Tête : demi-profils [x,z] du devant vers l'arrière. Visage long, joues plates, mâchoire carrée.
 const PROFIL=[[-.183,[[0,.182],[.034,.172],[.062,.135],[.05,.09],[.02,.075],[0,.07]]],[-.13,[[0,.184],[.048,.172],[.09,.105],[.095,.03],[.06,.0],[0,-.01]]],[-.085,[[0,.18],[.056,.168],[.108,.085],[.115,-.005],[.09,-.06],[0,-.08]]],
  [-.03,[[0,.178],[.062,.166],[.119,.075],[.127,-.02],[.1,-.09],[0,-.125]]],[.02,[[0,.18],[.064,.168],[.121,.08],[.13,-.015],[.108,-.095],[0,-.137]]],[.075,[[0,.17],[.066,.16],[.122,.075],[.133,-.01],[.108,-.1],[0,-.137]]],
  [.125,[[0,.15],[.06,.14],[.116,.065],[.128,-.01],[.1,-.09],[0,-.115]]],[.17,[[0,.1],[.035,.095],[.065,.05],[.068,0],[.05,-.03],[0,-.035]]]];
 // lid : paupière baissée, de 0 à 1. s : hauteur des sourcils, côté nez puis côté tempe.
 const HUMEURS={calme:{lid:.3,s:[0,0],bou:'coin'},hargne:{lid:.12,s:[-.008,.006],bou:'dents'},mal:{lid:1,s:[.014,-.008],bou:'cri'},joie:{lid:.25,s:[.006,.006],bou:'rire'}};
 function visage({lid,s:[dedans,dehors],bou}){
  const A=atelier(),R=PROFIL.map(([y,h])=>[...h.map(([x,z])=>[x,y,z]),...h.slice(1,-1).reverse().map(([x,z])=>[-x,y,z])]),xy=p=>[p[0],p[1]];
  A.hull(R,(i,j)=>i>2&&i<7&&j>2||j>6?P.cheveu:P.peau,{uv:xy,tag:(i,j)=>i<3||i>6?'face':'',ao:(i,j)=>j===1?.18:0});
  A.lisser();
  const D=(l,pal,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x,y])),pal,o)},U=(l,pal,o)=>A.decouper('face',l,pal,o);
  // Le collier de barbe : pattes, mâchoire, menton échancré.
  D([[[.107,.13],[.2,.13],[.2,-.08],[.103,-.08]],[[.103,-.081],[.2,-.081],[.2,-.14],[.082,-.14]],[[.083,-.14],[.2,-.14],[.2,-.2],[.05,-.2],[.05,-.157]],[[.05,-.157],[.05,-.2],[0,-.2],[0,-.156],[.018,-.146],[.036,-.146]]],P.cheveu);
  D([[[.066,-.13],[.1,-.1],[.112,-.04],[.088,-.05]]],P.peau,{ao:.16});
  if(lid<1){
   const b=y=>mix(y,-.002,lid);
   D([[[.024,.004],[.05,b(.03)],[.088,b(.037)],[.106,.02],[.086,-.004],[.05,-.008]]],BLANC);
   const iris=r=>[Array.from({length:8},(_,i)=>[.064+r*cos((i+.5)*TAU/8),.013+1.1*r*sin((i+.5)*TAU/8)])];
   D(iris(.0195),IRIS,{seul:[BLANC]});D(iris(.01),NOIR,{seul:[IRIS]});D([rect(.066,.074,.016,.025)],REFLET,{seul:[IRIS,NOIR]});
   D([[[.019,.003],[.022,.009],[.05,b(.038)],[.05,b(.029)]],[[.05,b(.029)],[.05,b(.038)],[.09,b(.046)],[.088,b(.036)]],[[.088,b(.036)],[.09,b(.046)],[.116,.026],[.106,.018]]],NOIR);
  }else D([...trait([[.026,.012],[.06,-.004],[.105,.016]],.0055)],NOIR);
  D([[[.018,.022+dedans],[.02,.043+dedans],[.084,.078+dehors],[.088,.056+dehors]],[[.084,.078+dehors],[.122,.05+dehors],[.088,.056+dehors]]],SOURCIL);
  if(bou==='coin')U(trait([[-.043,-.106],[0,-.106],[.036,-.101],[.05,-.092]],.0038),TRAIT);
  if(bou==='dents'){U([[[-.044,-.092],[.044,-.092],[.05,-.106],[.036,-.128],[-.036,-.128],[-.05,-.106]]],GORGE);U([[[-.04,-.096],[.04,-.096],[.042,-.108],[-.042,-.108]]],DENT)}
  if(bou==='cri')U([[[-.022,-.092],[.022,-.092],[.032,-.112],[.02,-.138],[-.02,-.138],[-.032,-.112]]],GORGE);
  if(bou==='rire'){U([[[-.05,-.09],[0,-.1],[.054,-.086],[.036,-.122],[0,-.132],[-.034,-.122]]],GORGE);U([[[-.044,-.094],[0,-.102],[.047,-.09],[.038,-.106],[0,-.114],[-.036,-.107]]],DENT)}
  // Le nez : une arête droite, longue, qui tombe à pic.
  const q=(a,b,c,ao=0)=>A.tri(a,b,c,P.peau,{ao});for(const s of [-1,1]){const h=[0,.045,.174],b=[0,-.068,.24],w=[s*.029,-.077,.172],o=[s*.015,.01,.174],u=[0,-.086,.176];s>0?(q(h,o,b,.3),q(o,w,b,.3),q(b,w,u,.7)):(q(h,b,o),q(o,b,w),q(b,u,w,.7))}
  A.lisser();return A.geometrie();
 }

 // ── Le béret : un disque de feutre penché sur l'oreille droite, vers l'arrière. Son repère : centre, puis les axes du disque.
 const BERET=(()=>{const o=V(-.08,.08,-.075),n=V(-.33,1,-.27).normalize(),x=V(1,.33,0).normalize(),z=x.clone().cross(n).normalize();x.copy(n).cross(z).normalize();return {o,pt:(r,a,h)=>o.clone().addScaledVector(x,r*sin(a)).addScaledVector(z,r*cos(a)).addScaledVector(n,h)}})();
 // ── La cape : anneaux de haut en bas [hauteur, demi-largeur, demi-profondeur], cousus sous le col. L'ourlet remonte du côté du bras d'épée et montre la doublure, comme sur la planche.
 const N=20,CAPE=[[.706,.15,.118],[.694,.25,.16],[.634,.332,.21],[.552,.4,.252],[.463,.46,.285],[.37,.512,.312]].map(([y,x,z],j)=>Array.from({length:N},(_,i)=>{const a=i*TAU/N,k=(j/5)**2,o=1+.035*k*sin(a*3+.8);return [x*o*sin(a),y-k*(.06*sin(a)-.03*cos(a)),-.03+z*o*cos(a)]}));
 const cape=()=>{
  const A=atelier(),M=CAPE.length-1,E=.1,uv=p=>[p[0]/E,p[1]/E],f=(a,b,c,pal,o)=>{const l=[a,b,c].map(([u,v,s])=>[u*E,v*E,s]);A.tri(...l,pal,{...o,uv:l.map(uv)})};
  for(let j=1;j<=M;j++)for(let i=0;i<N;i++){
   const ao=[0,.1,.26,.04][(i+(j>3?1:0))%4]*(j>1?1:.4);
   f([i,j,0],[i+1,j,0],[i,j-1,0],P.creme,{ao,tag:'cape'});f([i,j-1,0],[i+1,j,0],[i+1,j-1,0],P.creme,{ao:ao*.8,tag:'cape'});
   f([i+1,j,1],[i,j,1],[i,j-1,1],P.doublure,{ao:.3-.05*j+ao*.6});f([i+1,j,1],[i,j-1,1],[i+1,j-1,1],P.doublure,{ao:.3-.05*j+ao*.6});
   if(j===M){f([i,j,1],[i+1,j,1],[i,j,0],P.creme,{ao:.2});f([i,j,0],[i+1,j,1],[i+1,j,0],P.creme,{ao:.2})}
  }
  A.lisser();
  // Coutures des épaules, pan croisé devant, emblème rond dans le dos.
  const l=(p,e=.03)=>A.decouper('cape',trait(p,e),PLI);for(const s of [0,N])l([[s-1,.0],[s+1.2,2.3],[s+3.1,5]]);for(const [a,b] of [[4,3.4],[16,16.6],[7.1,7.7],[12.9,12.3]])l([[a,.3],[b,5]],.024);
  const rond=(r)=>[Array.from({length:14},(_,i)=>{const a=(i+.5)*TAU/14;return [N/2+r/.105*sin(a),2.35-r/.088*cos(a)]})];A.decouper('cape',rond(.088),P.or);A.decouper('cape',rond(.062),uni(0x1d1419));
  const g=A.geometrie(),p=g.attributes.position.array,B=[];
  // Chaque sommet reste lié à sa maille : trois points de la nappe, leurs parts, et l'envers ou l'endroit. La diagonale est celle des facettes.
  for(let k=0;k<p.length;k+=3){const u=p[k]/E,v=p[k+1]/E,i=min(N-1,Math.floor(u+1e-4)),j=max(1,min(M,Math.ceil(v-1e-4))),a=u-i,b=v-(j-1),h=(j-1)*N+i,H=(j-1)*N+(i+1)%N,d=j*N+i,D=j*N+(i+1)%N;B.push(...a<=b?[h,1-b,d,b-a,D,a]:[h,1-a,H,a-b,D,b],p[k+2]>.5?.014:0)}
  g.userData.liens=B;return g;
 };
 // Pose la peinture sur la nappe l (repère du buste).
 const draper=(g,l)=>{
  const M=CAPE.length,nor=new Float64Array(l.length),P=g.attributes.position.array,B=g.userData.liens;
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const G=(j*N+(i+N-1)%N)*3,D=(j*N+(i+1)%N)*3,H=(max(0,j-1)*N+i)*3,S=(min(M-1,j+1)*N+i)*3,ax=l[D]-l[G],ay=l[D+1]-l[G+1],az=l[D+2]-l[G+2],bx=l[H]-l[S],by=l[H+1]-l[S+1],bz=l[H+2]-l[S+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,L=hypot(x,y,z)||1,q=(j*N+i)*3;nor[q]=x/L;nor[q+1]=y/L;nor[q+2]=z/L}
  for(let k=0,b=0;k<P.length;k+=3,b+=7)for(let c=0;c<3;c++){let s=0;for(let i=0;i<6;i+=2){const q=B[b+i]*3+c;s+=B[b+i+1]*(l[q]-nor[q]*B[b+6])}P[k+c]=s}
  g.attributes.position.needsUpdate=true;
 };

 const PIECES={
  visage(){ // oreilles, cheveux, nuque en pointes
   const A=atelier();
   for(const s of [-1,1]){const or=(x,k)=>[[-.052,.0],[-.03,.024],[.024,.034],[.05,.014],[.04,-.03],[.004,-.04],[-.044,-.016]].map(([y,z])=>V(s*x,-.024+y*k,-.012-z*k));A.gaine([or(.11,.9),or(.15,1.12),or(.162,.95)],P.peau);A.gaine([or(.156,.6),or(.165,.55)],P.peau,{ao:.5})}
   A.hull([[.052,.134,.146,.02],[.09,.14,.156,.016],[.135,.132,.145,.01],[.17,.07,.08,.005]].map(([y,x,z,c],j)=>A.ring(y,x,z,0,c,10,.03,j).map(([a,b,d])=>[a,b+(j<2&&d>.09?.035:0),d])),P.cheveu,{ao:(i,j)=>i%3?0:.3});
   for(let i=-2;i<3;i++){const a=i*.5,X=.118*sin(a),Z=.012-.142*cos(a);A.tube([[X,.02,Z],[X*1.02,-.05,Z*1.02+.004],[X*.96,-.1,Z+.022],[X*.9+.012,-.142+.012*abs(i),Z+.046]],[.036,.04,.032,.006],4,P.cheveu,{tour:i,ao:i%2?.2:0})}
   return A.geometrie();
  },
  beret(){
   const A=atelier(),{pt}=BERET,n=14,an=(r,h,k=0)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n;return pt(r*(1+k*sin(a*2+1)),a,h+k*.25*sin(a*3)).toArray()});
   A.hull([an(.125,-.03),an(.2,-.062),an(.262,-.05,.02),an(.286,-.006,.03),an(.262,.04,.03),an(.19,.082,.03),an(.1,.102,.02),an(.03,.107)],P.beret,{ao:(i,j)=>(j<3?.35:0)+(j>3&&(i*2+j)%7<2?.2:0),mou:p=>{const d=V(...p).sub(BERET.o).length();return min(1,(d/.29)**2)*.6}});
   A.hull([an(.05,.1),an(.052,.118),an(.036,.134)],P.or,{bas:false});
   return A.geometrie();
  },
  veste(){
   const A=atelier();
   // Cou, col roulé prune.
   A.hull([[.74,.07,.07,-.004],[.8,.066,.068,.004],[.86,.068,.07,.012],[.96,.06,.06,-.01]].map(([y,x,z,c])=>A.ring(y,x,z,0,c,9)),P.peau,{ao:.25,bas:false});
   A.hull([[.66,.1,.09],[.715,.084,.082],[.782,.08,.082],[.786,.066,.066]].map(([y,x,z])=>A.ring(y,x,z,0,0,10)),P.prune,{bas:false,haut:false});
   // Buste en V sous la cape, taille prise.
   A.hull([[.17,.118,.1,0],[.25,.118,.1,.004],[.34,.145,.118,.012],[.46,.176,.146,.024],[.575,.198,.158,.026],[.66,.17,.12,0],[.7,.09,.08,0]].map(([y,x,z,c],j)=>A.ring(y,x,z,0,c,12,.012,j)),P.prune,{bas:false,ao:(i,j)=>(j>3?.3:0)+((i+j)%4?0:.14)});
   // Bassin du pantalon à plis, puis la ceinture.
   A.hull([[-.18,.09,.09,.0],[-.11,.2,.185,.0],[.0,.236,.2,.004],[.09,.196,.166,.006],[.14,.158,.13,.004],[.17,.12,.104,.004]].map(([y,x,z,c],j)=>A.ring(y,x,z,0,c,12,.02,j)),P.noir,{haut:false,ao:(i,j)=>i%3===1?.3:0});
   A.hull([[.158,.12,.104],[.162,.136,.118],[.232,.132,.114],[.236,.116,.1]].map(([y,x,z])=>A.ring(y,x,z,0,.004,12)),P.bas,{bas:false,haut:false});
   // Col montant croisé : haut dans le dos et à gauche, ouvert à l'avant droit. Au-dehors le feutre, au-dedans la doublure.
   const n=16,col=(k,e,h)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,d=Math.atan2(sin(a+.5),cos(a+.5)),o=Math.exp(-((d/(d>0?.95:.6))**2)),y=mix(.186,.03,o)+.012*sin(a);return [mix(.158,.186,h*(1-o))*k*sin(a),.672+h*y,mix(-.026,-.02,h)+mix(.126,.15,h*(1-o*.2))*k*cos(a)+e]});
   A.hull([col(1,0,-.12),col(.98,0,.45),col(1,0,1),col(.92,0,1),col(.86,0,.4),col(.8,0,-.05)],(i,j)=>j<4?P.creme:P.doublure,{bas:false,haut:false,ao:(i,j)=>j>3?.12:i%3?0:.2});
   return A.geometrie();
  },
  sacoche(){
   const A=atelier(),X=.15,mou=([,y])=>max(0,min(1,(.2-y)/.2)),o=(y,w,d)=>[[1,.5],[.6,1],[-.6,1],[-1,.5],[-1,-.6],[1,-.6]].map(([a,b])=>[X+a*w,y,.16+b*d]).reverse();
   A.hull([o(-.03,.05,.03),o(-.012,.088,.048),o(.07,.1,.054),o(.16,.076,.036)],P.prune,{mou,ao:(i,j)=>i%2?.12:0});
   A.gaine([[.18,.07,.036],[.168,.09,.05],[.11,.1,.066],[.074,.055,.068]].map(([y,w,d])=>o(y,w,d).map(p=>V(...p))),P.doublure,{mou});
   const r=(z,k)=>Array.from({length:10},(_,i)=>V(X+k*sin(i*TAU/10),.085-k*cos(i*TAU/10),z));A.gaine([r(.214,.034),r(.236,.031)],P.or,{mou});A.gaine([r(.232,.019),r(.241,.018)],uni(0x1d1419),{mou});
   return A.geometrie();
  },
  bras(){const A=atelier();A.hull([[-.05,.02],[.0,.042],[.12,.058],[.35,.066],[.7,.053],[1.0,.046],[1.07,.03]].map(([y,r],j)=>A.ring(y,r,r*.94,j>1&&j<4?-.006:0,0,7,.04,j)),P.prune,{ao:(i,j)=>(i+j)%3?0:.28});return A.geometrie()},
  'avant-bras'(s){
   const A=atelier();
   A.hull([[-.08,.03],[-.02,.047],[.22,.064],[.5,.053],[.86,.037],[.9,.041],[.935,.039]].map(([y,r],j)=>A.ring(y,r,r*.93,j===2?.006:0,0,7,.04,j)),P.prune,{ao:(i,j)=>(i+j)%3?0:.28});
   A.hull([[.92,.027],[1.05,.028]].map(([y,r])=>A.ring(y,r,r,0,0,7)),s<0?P.gant:P.peau);return A.geometrie();
  },
  // Le poing serre le manche : y suit le club, pouce vers sa tête, le dos de la main vers l'extérieur.
  poing(s){
   const A=atelier(),pal=s<0?P.gant:P.peau,z=v=>v*s,sec=(x,hy,hz,cz)=>[[1,.5],[.5,1],[-.5,1],[-1,.5],[-1,-.5],[-.5,-1],[.5,-1],[1,-.5]].map(([a,b])=>V(x,a*hy,z(cz+b*hz)));
   A.gaine([sec(-.02,.03,.028,0),sec(.03,.052,.036,.008),sec(.085,.075,.036,.026),sec(.135,.074,.026,.04)],pal);
   for(let i=0;i<4;i++){const y=.056-i*.037,k=[1,1.06,1,.9][i];A.tube([[.115,y,z(.05)],[.16*k,y,z(.036)],[.174*k,y,z(-.008)],[.15*k,y,z(-.046)],[.095,y,z(-.052)],[.07,y,z(-.03)]],[.021,.0225,.0215,.021,.019,.012],5,pal,{ao:i%2?.16:0})}
   A.tube([[.02,.03,z(-.02)],[.06,.072,z(-.034)],[.105,.09,z(-.05)],[.142,.082,z(-.05)]],[.027,.026,.022,.014],5,pal);
   if(s<0)A.tube([[-.035,0,0],[-.03,0,0],[.018,0,0],[.022,0,0]],[.034,.043,.046,.036],8,pal);
   return A.geometrie();
  },
  // L'index tendu vers le béret, les autres doigts repliés sans serrer.
  salut(s){
   const A=atelier(),pal=P.peau,o=(x,hy,hz)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x,a*hy,b*hz]);
   A.hull([o(-.02,.03,.027),o(.04,.052,.034),o(.12,.072,.034),o(.155,.068,.026)],pal);
   A.tube([[.14,.053,0],[.21,.066,s*-.004],[.275,.078,s*-.016],[.33,.084,s*-.034]],[.021,.02,.018,.011],5,pal);
   for(let i=1;i<4;i++){const y=.05-i*.035,l=[0,.05,.034,.016][i];A.tube([[.14,y,s*.006],[.175+l,y,0],[.19+l,y,s*-.036],[.15+l,y,s*-.066],[.105+l,y,s*-.06]],[.021,.021,.02,.018,.012],5,pal,{ao:i%2?.14:0})}
   A.tube([[.02,.035,0],[.066,.07,s*-.03],[.11,.07,s*-.062],[.15,.05,s*-.078]],[.026,.024,.02,.013],5,pal);
   return A.geometrie();
  },
  main(s){ // ouverte, souple
   const A=atelier(),pal=s<0?P.gant:P.peau,o=(x,hy,hz,cy=0)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x,cy+a*hy,b*hz]);
   A.hull([o(-.02,.03,.027),o(.04,.052,.034),o(.12,.072,.032),o(.16,.07,.024)],pal);
   for(let i=0;i<4;i++){const y=.053-i*.035,l=[.135,.155,.145,.115][i],e=1+[.5,.2,.2,.5][i];A.tube([[.145,y,0],[.16+l*.4,mix(y,y*e,.45),s*-.004],[.16+l*.74,y*e*.98,s*-.024],[.16+l,y*e,s*-.054]],[.02,.0195,.0175,.011],5,pal,{ao:i%2?.12:0})}
   A.tube([[.02,.035,0],[.066,.084,s*-.02],[.11,.115,s*-.036],[.15,.128,s*-.054]],[.026,.024,.02,.012],5,pal);
   if(s<0)A.tube([[-.035,0,0],[-.03,0,0],[.018,0,0],[.022,0,0]],[.034,.043,.046,.036],8,pal);
   return A.geometrie();
  },
  // +x : le devant du genou. L'extérieur de la jambe est en +z à gauche, en -z à droite.
  cuisse(s){
   const A=atelier(),u=a=>s<0?a:PI-a;
   A.hull([[-.14,.06,.045],[-.02,.145,.12],[.27,.196,.166],[.55,.228,.19],[.74,.24,.198],[1.0,.196,.142],[1.1,.11,.09]].map(([y,x,z],j)=>A.ring(y,x,z,.012,-s*.012,10,j>1&&j<6?.05:.01,j+(s>0?2:0))),P.noir,{ao:(i,j)=>[0,.22,.04,.34][i%4]*(j>1?1:.5),uv:'tour',tag:'toile',mou:([,y])=>max(0,sin(min(1,max(0,(y-.05)/1.05))*PI))});A.lisser();
   const f=[[u(1.5),.22],[u(1.34),.8],[u(1.24),1.12],[u(.72),1.12],[u(.84),.86]];A.decouper('toile',[f],P.doublure);return A.geometrie();
  },
  jambe(s){
   const A=atelier(),u=a=>s<0?a:PI-a;
   A.hull([[.3,.082],[.42,.084],[.55,.074],[.85,.05],[1.04,.046]].map(([y,r],j)=>A.ring(y,r,r*.95,j&&j<3?-.008:0,0,8)),P.bas,{ao:(i,j)=>i%3?0:.24});
   A.hull([[-.12,.1,.08],[-.03,.176,.132],[.07,.168,.126],[.17,.134,.106],[.245,.1,.094]].map(([y,x,z],j)=>A.ring(y,x,z,.004,-s*.006,10,.04,j*1.3+(s>0?3:0))),P.noir,{ao:(i,j)=>[0,.22,.04,.34][i%4],uv:'tour',tag:'toile',mou:([,y])=>max(0,1-abs(y-.05)/.2)});
   A.hull([[.235,.09],[.24,.114],[.33,.11],[.335,.08]].map(([y,r])=>A.ring(y,r,r*.95,0,0,10)),P.noir,{bas:false,haut:false,ao:(i,j)=>j===2?.0:.2});A.lisser();
   A.decouper('toile',[[[u(.72),-.14],[u(1.24),-.14],[u(1.04),.06],[u(.66),.19],[u(.64),.06]]],P.doublure);return A.geometrie();
  },
  pied(){
   const A=atelier(),S=[[.0,.074],[.09,.09],[.19,.088],[.262,.062],[.296,.0],[.262,-.062],[.19,-.088],[.09,-.09],[.0,-.074],[-.07,-.056],[-.09,0],[-.07,.056]];
   const an=(y,k=1)=>S.map(([x,z])=>[(x-.09)*k+.09,typeof y==='function'?y(x):y,z*k]),nez=x=>max(0,x-.07);
   A.hull([an(-.119,.98),an(-.112,1.04),an(-.08,1.04),an(-.078,.98)],P.semelle,{haut:false,ao:(i,j)=>j===1?.2:0});
   A.hull([an(-.08),an(x=>-.045-nez(x)*.05,.98),S.map(([x,z])=>[min(x,.2)*.95-.002,.004-nez(x)*.2,z*.8]),S.map(([x,z])=>[min(x,.12)*.86-.008,.036-nez(x)*.06,z*.72]),S.map(([x,z])=>[min(x,.09)*.8-.008,.02,z*.6])],P.cuir,{bas:false,ao:(i,j)=>(i+j)%4?0:.22});
   A.tube([[-.004,-.02,0],[-.004,.05,0]],[.046,.044],8,P.bas,{tour:.2});
   A.tube([[.16,-.036,0],[.1,.02,0],[.07,.062,0]],[.04,.046,.034],4,P.cuir);
   for(let i=0;i<3;i++)A.tube([[.168-i*.034,-.016+i*.022,-.05],[.176-i*.034,.006+i*.024,0],[.168-i*.034,-.016+i*.022,.05]],[.009,.012,.009],4,P.semelle);
   return A.geometrie();
  },
  // Origine dans la tête du club, manche vers +y.
  club(){
   const A=atelier(),xy=p=>[p[0],p[1]];
   A.hull([[.08,.019],[.78,.022]].map(([y,r])=>A.ring(y,r,r,0,0,6)),P.acier);A.hull([[.75,.03],[.78,.034],[1.2,.041],[1.24,.034]].map(([y,r])=>A.ring(y,r,r,0,0,6)),P.grip,{ao:(i,j)=>i%2?.3:0});
   A.hull([[-.19,.05,.04,.012],[-.165,.1,.07,.012],[-.09,.15,.1,.01],[-.02,.135,.09,.004],[.05,.08,.06,0],[.1,.036,.034,0],[.15,.03,.03,0]].map(([y,x,z,c])=>A.ring(y,x,z,c,0,10)),P.bois,{uv:xy,tag:(i)=>i<3||i===9||i>3&&i<9?'tete':'',ao:(i,j)=>(i+j)%4?0:.2});A.lisser();
   const rond=r=>[Array.from({length:12},(_,i)=>[.01+r*sin((i+.5)*TAU/12),-.075+r*cos((i+.5)*TAU/12)])];A.decouper('tete',rond(.066),P.or);A.decouper('tete',rond(.042),uni(0x1d1419));
   return A.geometrie();
  }
 };
 // Le corps gris de la planche : c'est lui que l'on touche.
 const boite=(a,b)=>new T.Box3(V(...a),V(...b)),fut=(r,y0=0,y1=1)=>boite([-r,y0,-r],[r,y1,r]);
 const CORPS={visage:boite([-.16,-.19,-.14],[.16,.24,.22]),veste:boite([-.2,-.1,-.13],[.2,.74,.2]),bras:fut(.06),'avant-bras':fut(.055),main:boite([-.02,-.08,-.05],[.19,.09,.05]),cuisse:fut(.13),jambe:fut(.09),pied:boite([-.09,-.119,-.09],[.296,.06,.09])};

 const cache={},geo=(nom,fn)=>cache[nom]??=fn();
 const humeur=p=>/^(hurt|held|lying|tumble|ko)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==8||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),souples=[],piece=(nom,s='',fn=()=>PIECES[nom](s))=>geo(nom+s+cle,fn);
  // Un vêtement souple : ses sommets suivent un point accroché au corps avec le retard d'un ressort. at : ce point ; tombe : de combien il pend quand le membre se couche.
  const tissu=(o3,ressort,at,tombe=0)=>{const b=o3.geometry;o3.geometry=b.clone();souples.push({o:o3,b:b.attributes.position.array,a:o3.geometry.attributes.position,mou:b.userData.mou,r:new locomotion.Ressort(ressort),at,tombe})};
  parts.veste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1;if(!PIECES[base])continue;
   o3.material=m;o3.geometry=piece(base,/1$/.test(nom)?s:'');if(CORPS[base])o3.userData.corps=CORPS[base];
  }
  const DOUX={raideur:210,amorti:10,air:.006,borne:.06};
  for(const s of ['1','-1']){tissu(parts['cuisse'+s],DOUX,V(0,.6,0),.05);tissu(parts['jambe'+s],DOUX,V(0,.05,0),.035)}
  const beret=accroche(parts.visage,'beret',piece('beret')),leve=new T.Quaternion().setFromUnitVectors(V(-.33,1,-.27).normalize(),V(.42,1,.3).normalize()),pose0=V(.05,.13,-.025).sub(BERET.o.clone().applyQuaternion(leve));let incline=0,avantT=0;
  tissu(beret,{raideur:150,amorti:8,air:.012,borne:.075},V(-.2,.02,-.1));
  tissu(accroche(parts.veste,'sacoche',piece('sacoche')),{raideur:90,amorti:6,air:.01,borne:.09},V(.13,0,.2));
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(parts.visage,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  const main=parts.main1.geometry,poings={'-1':piece('poing',-1),1:piece('poing',1)},ouverte=piece('main',-1),salut=piece('salut',1);
  const g=geo('cape'+cle,cape).clone();g.userData=cache['cape'+cle].userData;draper(g,CAPE.flat(2));accroche(parts.veste,'cape',g).frustumCulled=false;

  // Les mains prennent le manche pour de bon : le poing s'aligne sur le club sans casser le poignet, puis le club revient dans la paume.
  const club=parts.club,d=V(),x=V(),y=V(),z=V(),w=V(),mat=new T.Matrix4(),creux=V(.1,0,0),avant=V();
  const serrer=(s)=>{
   const h=parts['main'+s],b=parts['avant-bras'+s];y.set(0,-1,0).applyQuaternion(club.quaternion);x.set(0,1,0).applyQuaternion(b.quaternion);
   const k=y.dot(x),PLI=.72;w.copy(y).addScaledVector(x,-k);if(w.lengthSq()<1e-4)w.set(0,1,0).applyQuaternion(h.quaternion);w.normalize(); // w : le manche vu de travers par rapport au bras
   const a=max(-PLI,min(PLI,Math.asin(max(-1,min(1,k)))));y.copy(w).multiplyScalar(cos(a)).addScaledVector(x,sin(a));x.multiplyScalar(cos(a)).addScaledVector(w,-sin(a));
   h.quaternion.setFromRotationMatrix(mat.makeBasis(x,y,z.crossVectors(x,y)));h.geometry=poings[s];return h;
  };
  let nappe,face;
  const pose=o.pose;o.pose=(p,t)=>{
   pose(p,t);if(p.face!==face){face=p.face;if(nappe)nappe.M=null} // demi-tour : la cape part avec lui
   for(const s of ['1','-1']){peinture.tourner(parts['cuisse'+s],parts['jambe'+s]);peinture.tourner(parts['bras'+s],parts['avant-bras'+s])}
   // Au repos, son index a relevé le béret : il penche de l'autre côté, comme sur l'illustration. L'index ne se tend qu'en approchant.
   const dt=t-avantT,vers=p.anim==='idle'?1:0;avantT=t;incline=dt<0||dt>.16?vers:max(0,min(1,incline+(vers*2-1)*dt/.3));beret.quaternion.identity().slerp(leve,incline);beret.position.copy(pose0).multiplyScalar(incline);parts.main1.rotateZ(-.3*incline);
   const f=humeur(p);for(const k in faces)faces[k].visible=k===f;
   parts['main-1'].geometry=ouverte;parts.main1.geometry=p.anim==='run'?poings[1]:incline>.5?salut:main;if(!club.visible)return;
   const h=parts['main-1'];avant.copy(creux).applyQuaternion(h.quaternion);serrer('-1');d.copy(creux).applyQuaternion(h.quaternion).sub(avant);club.position.add(d);
   // L'autre main tient aussi le manche quand elle l'a rejoint.
   w.copy(parts.main1.position).sub(club.position);y.set(0,1,0).applyQuaternion(club.quaternion);const l=w.dot(y);if(l>.6&&l<1.2&&w.addScaledVector(y,-l).length()<.17)serrer('1');
  };

  const pt=V(),bas=V(),inv=new T.Matrix4(),e0=V();
  // Ce que la cape ne traverse pas : le buste et les bras. r : rayon avant mise à l'échelle.
  const os=[['bras1',.09],['bras-1',.09],['avant-bras1',.07],['avant-bras-1',.07]];
  // La cape passe toujours par-dessus le haut du bras : un bras qui se lève l'emporte, même d'un coup. n : le côté du bras où elle repose, vers le haut et vers l'extérieur.
  // bras : jusqu'où elle est ramenée de l'autre côté ; plus rien quand le bras pointe vers le ciel, elle glisse alors sur l'épaule. Le buste et l'avant-bras la repoussent simplement devant eux.
  function porter(murs,sol,_,K){
   const {p,a,N:total,n:cols,vent}=this;
   for(let q=cols*3;q<total*3;q+=3)a[q]+=vent;
   for(const J of murs)for(let q=cols*3;q<total*3;q+=3){
    const X=p[q]-J.x,Y=p[q+1]-J.y,Z=p[q+2]-J.z,u=X*J.dx+Y*J.dy+Z*J.dz;if(u<-J.r*.4||u>J.l+J.r*.4)continue;
    const px=X-u*J.dx,py=Y-u*J.dy,pz=Z-u*J.dz;let nx=J.nx,ny=J.ny,nz=J.nz;
    if(!J.bras){const l=hypot(px,py,pz)||1;nx=px/l;ny=py/l;nz=pz/l}
    const h=px*nx+py*ny+pz*nz,b2=px*px+py*py+pz*pz-h*h,r2=J.r*J.r;if(b2>=r2||h<-J.bras*K)continue;const m=sqrt(r2-b2)-h;if(m<=0)continue;
    p[q]+=nx*m;p[q+1]+=ny*m;p[q+2]+=nz*m;a[q]+=nx*m*.8;a[q+1]+=ny*m*.8;a[q+2]+=nz*m*.8;
   }
   for(let q=cols*3;q<total*3;q+=3)if(p[q+1]<sol)p[q+1]=sol;
  }
  const draps=t=>{
   if(!nappe){nappe=new etoffes.Etoffe(o,{grille:CAPE,ferme:true,tenue:.1,air:4,col:0,dedans:0},p=>p,m);nappe.o.removeFromParent();nappe.dessine=()=>draper(g,nappe.l);nappe.pousse=porter}
   parts.veste.updateWorldMatrix(true,false);const E=parts.veste.matrixWorld.elements,K=hypot(E[0],E[1],E[2]);
   const murs=os.map(([n,r])=>{const q=parts[n];q.updateWorldMatrix(false,false);const e=q.matrixWorld.elements,l=hypot(e[4],e[5],e[6]),J={x:e[12],y:e[13],z:e[14],dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l,r:r*K};
    // Du centre de la poitrine vers le milieu de l'os, plus vers le haut du buste, le tout en travers de l'os.
    const c=.6*K,vx=J.x+J.dx*l/2-E[12]-E[4]/K*c,vy=J.y+J.dy*l/2-E[13]-E[5]/K*c,vz=J.z+J.dz*l/2-E[14]-E[6]/K*c,v=hypot(vx,vy,vz)||1;w.set(vx/v+E[4]/K,vy/v+E[5]/K,vz/v+E[6]/K);d.set(J.dx,J.dy,J.dz);w.addScaledVector(d,-w.dot(d)).normalize();
    return {...J,nx:w.x,ny:w.y,nz:w.z,bras:n.startsWith('avant')?0:mix(.2,.0,min(1,max(0,(J.dy-.2)/.5)))}});
   murs.push({x:E[12],y:E[13],z:E[14],dx:E[4]/K,dy:E[5]/K,dz:E[6]/K,l:.56*K,r:.2*K,bras:0});
   // Le vent de la course : l'air pousse la nappe à l'opposé du déplacement.
   const X=o.root.matrixWorld.elements[12],v=max(-.2,min(.2,X-(nappe.X??X)));nappe.vent=v*.033-.006*incline*face*(1+.6*sin(t*1.7)+.3*sin(t*3.9));nappe.X=X;
   nappe.suivre(t,murs,(o.root.matrixWorld.elements[13]||0)+.02);
  };
  o.suivre=t=>{
   draps(t);
   for(const q of souples){q.o.updateWorldMatrix(true,false);inv.copy(q.o.matrixWorld).invert();pt.copy(q.at).applyMatrix4(q.o.matrixWorld);const d=q.r.suivre(pt.x,pt.y,pt.z,t);pt.x+=d[0];pt.y+=d[1];pt.z+=d[2];
    if(q.tombe){e0.setFromMatrixColumn(q.o.matrixWorld,1);const L=e0.length(),K=hypot(q.o.matrixWorld.elements[0],q.o.matrixWorld.elements[1],q.o.matrixWorld.elements[2]);e0.divideScalar(L);bas.set(0,-1,0).addScaledVector(e0,e0.y);pt.addScaledVector(bas,q.tombe*K)}
    pt.applyMatrix4(inv).sub(q.at);if(pt.lengthSq()<1e-7&&q.calme)continue;q.calme=pt.lengthSq()<1e-7;
    for(const [i,w] of q.mou)for(let c=0;c<3;c++)q.a.array[i+c]=q.b[i+c]+pt.getComponent(c)*w;q.a.needsUpdate=true}
  };
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
