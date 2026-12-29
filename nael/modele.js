'use strict';
// NAËL PEINT, d'après la planche d'Alexandre (dossier du projet, hors dépôt). Le squelette, les gestes et les longueurs viennent d'athletes.js ; seules les pièces et leur matière changent.
// Les zones de touche suivent le corps, pas l'ampleur du vêtement : chaque pièce garde la boîte du corps d'origine (userData.corps, lue par collisions.js).
// Limite : les épaisseurs et les couleurs choisies dans #morpho ne changent pas ces pièces, seulement les longueurs et la taille.
(()=>{
 const T=THREE,{sin,cos,PI,abs,max,min,sqrt,atan2}=Math,TAU=PI*2,V=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k;
 // Une matière peinte : ombre, moyen, clair, éclat, relevés sur la planche.
 const TENUE1={
  peau:[0x9a4430,0xc8653e,0xe37c4a,0xf0a06c],haut:[0x31278f,0x4236ae,0x5444c6,0x6e5cd6],jean:[0x3f33a2,0x5a4dc6,0x8071e8,0xa48cf0],fond:[0x3c3097,0x4a3db1,0x5a4cc2,0x6255cd],
  mauve:[0x32165c,0x47217c,0x5e2e92,0x7a4ba6],creme:[0xd4a9b2,0xf5cfc0,0xfee0cc,0xfff0e2],or:[0xd58430,0xf5ad48,0xfec661,0xffd98a],semelle:[0xb4642a,0xe6902f,0xf6ae46,0xffc76a],
  cheveu:[0x1f0f2e,0x36204b,0x503463,0x714c86],rase:[0x4c2632,0x6b3638,0x84453f,0x9a5546],lacet:[0x9a6d92,0xb488a4,0xc79aae,0xd4a9b2],creux:[0x2a1450,0x32165c,0x3a1a66,0x3a1a66]};
 const TENUE2={...TENUE1,haut:[0x1f1a48,0x2f2968,0x413a88,0x5a52a6],jean:[0x7c2038,0xa93049,0xd0525c,0xea8078],fond:[0x6a1a30,0x8c273c,0xa93049,0xbc3d50],mauve:[0x2a1a3c,0x3d2650,0x543566,0x6c4a80],creux:[0x1f132e,0x2a1a3c,0x332047,0x332047]};
 let P=TENUE1;
 const uni=c=>[c,c,c,c],BLANC=[0xcdb8dc,0xf4e9f2,0xfaf2f6,0xfaf2f6],IRIS=uni(0x6a3d9e),NOIR=uni(0x25132f),REFLET=uni(0xffffff),SOURCIL=uni(0x2c1836),BOUCHE=uni(0x5e2430),LEVRE=uni(0xb4553c),PAUP=uni(0xa04a34),DENT=uni(0xfff4ea),GORGE=uni(0x47182a);

 // Une teinte, dans l'espace de la lumière. Les mêmes reviennent sans cesse.
 const teintes=new Map(),teinte=h=>{let c=teintes.get(h);if(!c)teintes.set(h,c=new T.Color(h).toArray());return c};

 function atelier(){
  let t=[],serie=0;const nu=()=>0;
  // Un triangle : trois sommets {p,uv,n,w}, sa matière, son étiquette (pour les découpes), son ombre peinte.
  const tri=(a,b,c,pal,{ao=0,mou=nu,tag='',uv=null,al=serie++}={})=>t.push({s:[a,b,c].map((p,k)=>({p,uv:uv?uv[k]:null,w:mou(p)})),pal,ao,tag,al});
  const ring=(y,rx,rz=rx,cx=0,cz=0,n=10,pli=0,ph=0)=>Array.from({length:n},(_,i)=>{const a=(i-.5)*TAU/n,k=1+pli*sin(i*2.4+ph*2.1);return [cx+k*rx*sin(a),y+pli*.6*sin(i*1.7+ph*3.3),cz+k*rz*cos(a)]});
  // Coque d'anneaux. pal, ao, tag : valeur ou fonction (face i, anneau j). uv : 'tour' (angle, hauteur) ou fonction du point.
  const hull=(rings,pal,{bas=true,haut=true,ao=0,mou=nu,tag='',uv=null}={})=>{
   const f=x=>typeof x==='function'?x:()=>x,at=f(pal),om=f(ao),et=f(tag),mid=r=>r.reduce((s,p)=>s.map((v,k)=>v+p[k]/r.length),[0,0,0]);
   rings.forEach((r,j)=>{const q=rings[j-1],n=r.length;if(q)for(let i=0;i<n;i++){const l=(i+1)%n,o={ao:om(i,j),mou,tag:et(i,j)},u0=(i-.5)*TAU/n,u1=u0+TAU/n;
    const c=(x,p)=>uv==='tour'?[x,p[1]]:uv?uv(p):null,F=(a,b,d,ua,ub,ud)=>tri(a,b,d,at(i,j),{...o,uv:uv?[c(ua,a),c(ub,b),c(ud,d)]:null});
    if((i+j)%2){F(q[i],q[l],r[i],u0,u1,u0);F(r[i],q[l],r[l],u0,u1,u1)}else{F(q[i],q[l],r[l],u0,u1,u1);F(q[i],r[l],r[i],u0,u1,u0)}}});
   if(bas){const r=rings[0],m=mid(r);r.forEach((p,i)=>tri(m,r[(i+1)%r.length],p,at(i,0),{ao:om(i,0),mou}))}
   if(haut){const r=rings.at(-1),m=mid(r),k=rings.length-1;r.forEach((p,i)=>tri(m,p,r[(i+1)%r.length],at(i,k),{ao:om(i,k),mou}))}
  };
  // Coque dont les faces se tournent seules vers l'extérieur : doigts, tresses, rubans. sections : listes de points le long d'un axe.
  const gaine=(R,pal,{ao=0,mou=nu}={})=>{
   const f=x=>typeof x==='function'?x:()=>x,at=f(pal),om=f(ao),A=R.map(r=>r.reduce((s,p)=>s.add(p),V()).multiplyScalar(1/r.length)),n=R[0].length;
   const face=(a,b,c,o,k,j)=>{const N=b.clone().sub(a).cross(c.clone().sub(a)),M=a.clone().add(b).add(c).multiplyScalar(1/3).sub(o),l=N.dot(M)>=0?[a,b,c]:[a,c,b];tri(...l.map(v=>v.toArray()),at(k,j),{ao:om(k,j),mou})};
   for(let j=1;j<R.length;j++){const o=A[j-1].clone().add(A[j]).multiplyScalar(.5);for(let k=0;k<n;k++){const l=(k+1)%n;face(R[j-1][k],R[j-1][l],R[j][k],o,k,j);face(R[j][k],R[j-1][l],R[j][l],o,k,j)}}
   for(let k=1;k<n-1;k++){face(R[0][0],R[0][k],R[0][k+1],A[1],k,0);face(R.at(-1)[0],R.at(-1)[k],R.at(-1)[k+1],A.at(-2),k,R.length-1)}
  };
  const tube=(pts,rs,n,pal,{plat=1,tour=0,...o}={})=>{
   const A=pts.map(p=>V(...p));let u=null;
   gaine(A.map((p,i)=>{const d=A[min(A.length-1,i+1)].clone().sub(A[max(0,i-1)]).normalize();u=(u||(abs(d.y)>.8?V(1,0,0):V(0,1,0))).clone();u.addScaledVector(d,-u.dot(d)).normalize();const w=d.clone().cross(u);
    return Array.from({length:n},(_,k)=>{const a=(k+.5)*TAU/n+tour;return p.clone().addScaledVector(u,rs[i]*cos(a)).addScaledVector(w,rs[i]*plat*sin(a))})}),pal,o);
  };
  // Ruban : large dans le plan qui contient son chemin et la direction « haut », mince dans l'autre sens.
  const ruban=(pts,larg,ep,cote,pal,o)=>{const A=pts.map(p=>V(...p)),C=V(...cote).normalize();
   gaine(A.map((p,i)=>{const d=A[min(A.length-1,i+1)].clone().sub(A[max(0,i-1)]).normalize(),w=d.clone().cross(C).normalize();return [[1,0],[0,1],[-1,0],[0,-1]].map(([a,b])=>p.clone().addScaledVector(w,a*larg[i]).addScaledVector(C,b*ep))}),pal,o)};
  // Normales adoucies : à appeler avant les découpes, qui les partagent entre leurs morceaux.
  // Un sommet se reconnaît au millième : sa clé est un nombre, bien plus rapide à comparer qu'un texte.
  const k3=v=>Math.round(v*1e3)+65536,cle=p=>(k3(p[0])*131072+k3(p[1]))*131072+k3(p[2]);
  const normale=([{p:a},{p:b},{p:c}])=>{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2];return [y*Z-z*Y,z*X-x*Z,x*Y-y*X]};
  const lisser=()=>{
   if(t.every(x=>x.s.every(s=>s.n)))return;const m=new Map();
   for(const x of t){const N=normale(x.s);for(const s of x.s){const k=cle(s.p),n=m.get(k);if(n){n[0]+=N[0];n[1]+=N[1];n[2]+=N[2]}else m.set(k,[...N])}}
   for(const n of m.values()){const l=Math.hypot(...n)||1;n[0]/=l;n[1]/=l;n[2]/=l}
   for(const x of t)for(const s of x.s)s.n??=m.get(cle(s.p))};
  // Découpe au pochoir : la forme (polygones convexes dans le plan uv) change la matière des morceaux qu'elle couvre. Rien n'est posé par-dessus : aucune surface ne se superpose.
  const entre=(a,b,k)=>{const l=(x,y)=>x.map((v,i)=>mix(v,y[i],k));return {p:l(a.p,b.p),uv:l(a.uv,b.uv),n:l(a.n,b.n),w:mix(a.w,b.w,k)}};
  const decouper=(tag,formes,pal,{seul=null,ao=null}={})=>{
   for(let f of formes){
    const aire=f.reduce((s,p,i)=>{const q=f[(i+1)%f.length];return s+p[0]*q[1]-q[0]*p[1]},0);if(aire<0)f=[...f].reverse();
    const sortie=[],poser=(poly,x,pl,o)=>{for(let i=1;i<poly.length-1;i++)sortie.push({...x,s:[poly[0],poly[i],poly[i+1]],pal:pl,ao:o})};
    for(const x of t){
     if(x.tag!==tag||seul&&!seul.includes(x.pal)){sortie.push(x);continue}
     let reste=x.s;const dehors=[];
     for(let i=0;i<f.length&&reste.length>2;i++){const [ax,ay]=f[i],[bx,by]=f[(i+1)%f.length],d=s=>(bx-ax)*(s.uv[1]-ay)-(by-ay)*(s.uv[0]-ax),In=[],Out=[];
      reste.forEach((s,k)=>{const q=reste[(k+1)%reste.length],a=d(s),b=d(q);if(a>=-1e-7)In.push(s);if(a<=1e-7)Out.push(s);if(a>1e-7&&b<-1e-7||a<-1e-7&&b>1e-7){const m=entre(s,q,a/(a-b));In.push(m);Out.push(m)}});
      if(Out.length>2)dehors.push(Out);reste=In}
     if(reste.length>2){for(const o of dehors)poser(o,x,x.pal,x.ao);poser(reste,x,pal,ao??x.ao)}else sortie.push(x);
    }
    t=sortie;
   }
  };
  function geometrie(){
   lisser();
   t=t.filter(x=>{const [a,b,c]=normale(x.s);return a*a+b*b+c*c>1e-13});
   const n=t.length*3,F=()=>new Float32Array(n*3),pos=F(),mid=F(),cO=F(),cL=F(),cS=F(),nS=F(),surf=new Float32Array(n*2).fill(.9),q=new Float32Array(n*2),souple=[];
   t.forEach((x,i)=>{const tons=x.pal.map(teinte),g=.5+.5*sin(x.al*12.9898);x.s.forEach((s,k)=>{const o=(i*3+k)*3;for(let c=0;c<3;c++){pos[o+c]=s.p[c];nS[o+c]=s.n[c];cO[o+c]=tons[0][c];mid[o+c]=tons[1][c];cL[o+c]=tons[2][c];cS[o+c]=tons[3][c]}surf[o/3*2+1]=0;q[o/3*2]=g;q[o/3*2+1]=x.ao;if(s.w>.02)souple.push([o,s.w,s.p.brin])})});
   const g=new T.BufferGeometry(),set=(nom,A,s)=>g.setAttribute(nom,new T.BufferAttribute(A,s));
   set('position',pos,3);set('color',mid,3);set('cO',cO,3);set('cL',cL,3);set('cS',cS,3);set('nS',nS,3);set('surf',surf,2);set('aQ',q,2);set('aP',pos.slice(),3);g.computeVertexNormals();g.userData.mou=souple;return g;
  }
  return {tri,ring,hull,gaine,tube,ruban,lisser,decouper,geometrie};
 }
 // Formes à découper.
 const rect=(x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],bande=(l,e)=>l.slice(1).map((q,i)=>{const p=l[i];return [[p[1]-e,p[0]],[p[1]+e,p[0]],[q[1]+e,q[0]],[q[1]-e,q[0]]]});
 const trait=(l,e)=>l.slice(1).map(([x1,y1],i)=>{const [x0,y0]=l[i],d=Math.hypot(x1-x0,y1-y0),a=-(y1-y0)/d*e,b=(x1-x0)/d*e;return [[x0-a,y0-b],[x1-a,y1-b],[x1+a,y1+b],[x0+a,y0+b]]});
 const ETOILE=(x,y,h,l,k)=>[[0,h],[l,0],[0,-h],[-l,0]].map((p,i,A)=>{const c=i=>[[k,k],[k,-k],[-k,-k],[-k,k]][(i+4)%4];return [[x,y],...[c(i-1),p,c(i)].map(([a,b])=>[x+a,y+b])]});
 const SEPT=[[[0,.16],[.15,.16],[.15,.84],[0,.84]],[[.3,.16],[.45,.16],[.45,.84],[.3,.84]],[[0,.16],[.12,0],[.33,0],[.45,.16]],[[0,.84],[.45,.84],[.33,1],[.12,1]],[[.55,.83],[1,.83],[1,1],[.55,1]],[[.83,.83],[1,.83],[.8,0],[.63,0]]];
 const numero=(f)=>SEPT.map(p=>p.map(([x,y])=>f(x,y)));

 // ── La peinture : chaque facette a son ton, franc ; un grain léger de gouache, presque pas de bord de pinceau.
 const GLSL=`varying vec3 vO,vM,vL,vS,vNS,vP;varying vec2 vQ;uniform vec3 uTeinte;uniform float uForce;
  float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 `,PEINDRE=`{
   vec3 nf=normal,ns=normalize(vNS);
   float large=n3(vP*5.),fin=n3(vP*70.);
   float v=.8*dot(nf,normalize(vec3(-.42,.62,.66)))+.2*dot(ns,normalize(vec3(-.42,.62,.66)))-vQ.y+(large-.5)*.12+(vQ.x-.5)*.3;
   vec3 c=mix(vO,vM,smoothstep(-.05,.34,v));c=mix(c,vL,smoothstep(.42,.74,v));c=mix(c,vS,.75*smoothstep(.9,1.04,v));
   // Lumière qui rebondit à l'opposé, par en dessous : l'ombre reste vivante.
   c=mix(c,vM,.55*smoothstep(.45,.8,dot(nf,normalize(vec3(.8,-.3,.35))))*(1.-smoothstep(0.,.3,v)));
   c*=1.+(large-.5)*.07+(fin-.5)*.035;
   outgoingLight=mix(c,uTeinte*(.45+dot(c,vec3(.4))),.35*uForce)+uTeinte*uForce*.8*pow(1.-abs(nf.z),3.);
  }
  #include <opaque_fragment>`;
 function matiere(){
  const m=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,stencilWrite:true,stencilZPass:T.ReplaceStencilOp}),U={uTeinte:{value:new T.Color()},uForce:{value:0}};
  m.onBeforeCompile=function(s){
   T.Material.prototype.onBeforeCompile.call(this,s);Object.assign(s.uniforms,U);
   s.vertexShader='attribute vec3 cO,cL,cS,nS,aP;attribute vec2 aQ;varying vec3 vO,vM,vL,vS,vNS,vP;varying vec2 vQ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vO=cO;vM=color;vL=cL;vS=cS;vP=aP;vQ=aQ;vNS=normalMatrix*nS;');
   s.fragmentShader=GLSL+s.fragmentShader.replace('#include <opaque_fragment>',PEINDRE);
  };
  m.customProgramCacheKey=()=>'peint2';m.toneMapped=false;m.U=U;return m;
 }

 // Les mêmes outils servent au héros de l'Histoire (story/heros.js).
 window.peinture={atelier,matiere,uni,rect,bande,trait,ETOILE};

 // ── Tête : demi-profils [x,z] du devant vers l'arrière. Mâchoire nette, joues plates, crâne court.
 const K=.98,DY=-.035,tete=([x,y,z])=>[x*K,y*K+DY,z*K];
 const PROFIL=[[-.25,[[0,.174],[.036,.164],[.054,.12],[.05,.07],[.03,.05],[0,.045]]],[-.195,[[0,.188],[.052,.176],[.094,.112],[.108,.035],[.076,0],[0,-.01]]],
  [-.12,[[0,.192],[.062,.18],[.134,.108],[.156,0],[.12,-.07],[0,-.09]]],[-.04,[[0,.192],[.08,.182],[.158,.105],[.177,0],[.146,-.11],[0,-.15]]],
  [.04,[[0,.2],[.088,.19],[.166,.112],[.183,0],[.156,-.13],[0,-.18]]],[.12,[[0,.198],[.086,.186],[.164,.11],[.184,0],[.16,-.135],[0,-.19]]],[.2,[[0,.15],[.07,.14],[.13,.08],[.15,0],[.125,-.11],[0,-.15]]]];
 const HUMEURS={calme:{lid:.22,s:[0,0],bou:'coin'},hargne:{lid:.12,s:[-.012,.004],bou:'dents'},mal:{lid:1,s:[.012,-.008],bou:'cri'},joie:{lid:.0,s:[.006,.004],bou:'rire'}};
 // Chaque humeur est un crâne entier : le regard et la bouche y sont découpés dans les facettes.
 function visage({lid,s:[dedans,dehors],bou}){
  const A=atelier(),R=PROFIL.map(([y,h])=>[...h.map(([x,z])=>[x,y,z]),...h.slice(1,-1).reverse().map(([x,z])=>[-x,y,z])].map(tete)),xy=p=>[p[0]/K,(p[1]-DY)/K];
  A.hull(R,(i,j)=>j>=5&&i>=2&&i<=7||j===4&&i>=3&&i<=6||j===3&&(i===4||i===5)?P.rase:P.peau,{uv:xy,tag:(i,j)=>i<3||i>6?'face':'',ao:(i,j)=>j===1?.3:0});
  A.lisser();
  const D=(l,pal,o)=>{for(const s of [-1,1])A.decouper('face',l.map(f=>f.map(([x,y])=>[s*x,y])),pal,o)},U=(l,pal,o)=>A.decouper('face',l,pal,o);
  D([[[.075,-.21],[.17,-.1],[.17,-.05],[.1,-.11]]],P.peau,{ao:.2});U([[[-.03,-.176],[.03,-.176],[.02,-.186],[-.02,-.186]]],P.peau,{ao:.18});  // creux de la joue
  if(lid<1){
   const b=y=>mix(y,-.03,lid);
   D([[[.026,-.026],[.06,b(.002)],[.106,b(.006)],[.14,-.004],[.11,-.031],[.066,-.034]]],BLANC);
   const iris=(r,x=.086,y=-.013)=>[Array.from({length:8},(_,i)=>[x+r*cos((i+.5)*TAU/8),y+1.12*r*sin((i+.5)*TAU/8)])];
   D(iris(.0225),IRIS,{seul:[BLANC]});D(iris(.0115),NOIR,{seul:[IRIS]});D([rect(.09,.099,-.008,.002)],REFLET,{seul:[IRIS,NOIR]});
   D([[[.021,-.024],[.026,-.029],[.061,b(-.001)],[.06,b(.008)]],[[.06,b(.008)],[.061,b(-.001)],[.107,b(.003)],[.109,b(.013)]],[[.109,b(.013)],[.107,b(.003)],[.139,-.007],[.152,.002]]],NOIR);
   D(trait([[.06,-.041],[.112,-.038],[.142,-.012]],.0028),PAUP);
  }else D([...trait([[.028,-.012],[.07,-.03],[.115,-.026],[.15,-.004]],.0065),...trait([[.03,.004],[.08,.002]],.004)],NOIR);
  D([[[.016,.006+dedans],[.02,.032+dedans],[.104,.064+dehors],[.106,.036+dehors]],[[.104,.064+dehors],[.162,.03+dehors],[.106,.036+dehors]]],SOURCIL);
  if(bou==='coin'){U([[[-.05,-.137],[0,-.146],[.052,-.13],[.056,-.124],[.05,-.136],[0,-.1525]]].flatMap(()=>trait([[-.046,-.139],[0,-.1445],[.044,-.137],[.06,-.122]],.0042)),BOUCHE);U([[[-.028,-.156],[.028,-.155],[.018,-.166],[-.018,-.166]]],LEVRE)}
  if(bou==='dents'){U([[[-.056,-.128],[.056,-.128],[.06,-.142],[.046,-.166],[-.046,-.166],[-.06,-.142]]],GORGE);U([[[-.05,-.132],[.05,-.132],[.052,-.146],[-.052,-.146]],[[-.046,-.151],[.046,-.151],[.04,-.161],[-.04,-.161]]],DENT)}
  if(bou==='cri'){U([[[-.024,-.122],[.024,-.122],[.036,-.144],[.024,-.174],[-.024,-.174],[-.036,-.144]]],GORGE);U([[[-.02,-.162],[.02,-.162],[.018,-.171],[-.018,-.171]]],LEVRE)}
  if(bou==='rire'){U([[[-.066,-.12],[0,-.132],[.066,-.12],[.044,-.158],[0,-.17],[-.044,-.158]]],GORGE);U([[[-.056,-.124],[0,-.134],[.056,-.124],[.044,-.142],[0,-.15],[-.044,-.142]]],DENT)}
  const q=(a,b,c,ao=0)=>A.tri(tete(a),tete(b),tete(c),P.peau,{ao});for(const s of [-1,1]){const h=[0,.006,.196],b=[0,-.084,.238],w=[s*.027,-.094,.186],o=[s*.017,-.01,.19],u=[0,-.104,.192];s>0?(q(h,o,b,.3),q(o,w,b,.3),q(b,w,u,.7)):(q(h,b,o),q(o,b,w),q(b,u,w,.7))}
  A.lisser();return A.geometrie();
 }
 // Ce qui flotte : le long du ruban, le poids va de 0 au nœud à 1 au bout.
 const poids=(o,l)=>p=>min(1,(Math.hypot(p[0]-o[0],p[1]-o[1],p[2]-o[2])/l)**1.4);
 const PIECES={
  visage(){
   const A=atelier();
   for(const s of [-1,1]){const or=(x,k)=>[[-.05,.012],[-.032,.03],[.02,.034],[.05,.014],[.046,-.022],[.008,-.032],[-.04,-.012]].map(([y,z])=>V(...tete([s*x,-.018+y*k,-.02-z*k])));A.gaine([or(.15,.9),or(.192,1.05),or(.2,.9)],P.peau);A.gaine([or(.196,.55),or(.204,.5)],P.peau,{ao:.6})}
   const tour=(y,k)=>A.ring(y*K+DY,.186*k*K,.196*k*K,0,.004*K,12);
   A.hull([tour(.066,1),tour(.074,1.13),tour(.128,1.13),tour(.136,1)],P.creme,{bas:false,haut:false});
   A.hull([[.1,.176,.186],[.17,.18,.19],[.235,.14,.15],[.27,.05,.06]].map(([y,x,z])=>A.ring(y*K+DY,x*K,z*K,0,-.008,10)),P.cheveu,{ao:.4});
   // Pierre d'or au milieu du front.
   const g=[[0,.13,.219],[.018,.101,.221],[0,.072,.219],[-.018,.101,.221]].map(tete),m=tete([0,.101,.236]);g.forEach((p,i)=>A.tri(p,m,g[(i+1)%4],P.or));
   // Tresses courtes : des épis serrés, couchés en tourbillon sur le crâne.
   const N=46;for(let i=0;i<N;i++){const h=1-(i+.4)/N*.86,a=i*2.39996,r=sqrt(1-h*h),n=V(sin(a)*r,h,cos(a)*r),o=V(.18*n.x,.135+.15*n.y,.192*n.z-.006),d=V(n.x*.7+.25,-.35,n.z*.5-.55);d.addScaledVector(n,-d.dot(n)).normalize();
    const pt=(k,l)=>tete(o.clone().addScaledVector(d,k).addScaledVector(n,l).toArray());A.tube([[-.075,.004],[-.045,.022],[-.012,.03],[.024,.026],[.058,.01],[.082,-.012]].map(p=>pt(...p)),[.016,.032,.027,.033,.026,.01].map(v=>v*K),5,P.cheveu,{tour:i,ao:(i%3)*.12-.12})}
   // Trois mèches passent par-dessus le bandeau.
   for(const [x,l] of [[-.052,.082],[.012,.1],[.07,.07]])A.tube([[x,.2,.17],[x+.014,.17,.212],[x+.022,.17-l*.5,.226],[x+.012,.17-l,.222]].map(tete),[.018,.021,.018,.008],5,P.cheveu,{tour:x*30,mou:([,y])=>max(0,min(1,(tete([0,.17,0])[1]-y)/.12))*.35});
   A.tube([[0,.13,-.19],[0,.1,-.225],[0,.07,-.19]].map(tete),[.024,.034,.024],5,P.creme);
   return A.geometrie();
  },
  pans(){ // les deux longs pans du bandeau
   const A=atelier(),o=[0,.1,-.215],mou=poids(tete(o),.85);
   A.ruban([o,[-.03,.14,-.34],[-.05,.27,-.5],[-.055,.36,-.64],[-.05,.42,-.72],[-.05,.52,-.84]].map(tete),[.018,.034,.05,.058,.056,.003],.011,[1,0,0],(k,j)=>j>4?P.or:P.creme,{mou,ao:(k,j)=>j%2?.0:.2});
   A.ruban([o,[.03,.055,-.33],[.045,.11,-.53],[.05,.1,-.74],[.05,.065,-.86],[.055,-.03,-1.02]].map(tete),[.018,.036,.046,.056,.058,.003],.011,[1,0,0],(k,j)=>j>4?P.or:P.creme,{mou,ao:(k,j)=>j%2?.0:.2});
   return A.geometrie();
  },
  noeud(){ // les deux bouts de la ceinture
   const A=atelier(),o=[-.17,.02,.15],mou=poids(o,.42),n=(l,e)=>A.ruban(l,[.034,.05,.064,.068,.066],.02,e,(k,j)=>j>3?P.or:P.mauve,{mou});
   n([o,[-.25,-.03,.15],[-.36,-.1,.11],[-.42,-.145,.09],[-.475,-.19,.07]],[.35,.1,1]);n([o,[-.19,-.07,.21],[-.23,-.2,.24],[-.245,-.265,.245],[-.26,-.33,.245]],[.25,.1,1]);
   return A.geometrie();
  },
  veste(){
   const A=atelier(),xy=p=>[p[0],p[1]];
   A.hull([[.6,.17,.12],[.68,.17,.118],[.74,.118,.108],[.83,.097,.098],[1.0,.1,.1]].map(([y,x,z],j)=>A.ring(y,x,z,0,-.012+j*.008,9)),P.peau,{ao:(i,j)=>j>=3?.32:.05});
   // Bassin du pantalon, puis la ceinture nouée.
   A.hull([[-.27,.12,.12],[-.19,.205,.185],[-.07,.228,.188],[.0,.2,.165]].map(([y,x,z],j)=>A.ring(y,x,z,0,0,9,.03,j)),P.jean,{ao:(i,j)=>j===3?.35:j===1?.2:0});
   // Buste en V : pectoraux en avant, dos large, taille prise.
   const B=[[0,.198,.16,0],[.1,.2,.158,0],[.22,.226,.166,.002],[.36,.284,.184,.008],[.47,.32,.196,.014],[.555,.332,.178,.006],[.63,.292,.142,-.004],[.69,.2,.12,-.01],[.715,.15,.11,-.01]];
   A.hull(B.map(([y,x,z,c])=>A.ring(y,x,z,0,c,12).map(([a,b,d],i)=>d>0?[a,b,d+(y>.3&&y<.56?.022*abs(sin(a*9)):0)]:[a,b,d])),P.haut,{bas:false,haut:false,uv:xy,tag:i=>i<4||i>9?'devant':'dos'});
   A.lisser();
   const av=(l,p,o)=>A.decouper('devant',l,p,o),dos=(l,p,o)=>A.decouper('dos',l,p,o);
   // Épaule nue à sa gauche.
   av([[[.245,.8],[.262,.56],[.29,.46],[.5,.46],[.5,.8]]],P.peau);dos([[[.245,.8],[.27,.52],[.5,.46],[.5,.8]]],P.peau);
   // Encolure croisée, liseré, bande qui descend jusqu'à la hanche.
   av([[[-.145,.8],[.145,.8],[.145,.72],[.03,.49],[-.145,.72]]],P.peau,{ao:.05});
   av(trait([[.17,.76],[.045,.5],[-.05,.3],[-.13,.13]],.026),P.creme);av(trait([[-.13,.13],[-.19,0]],.026),P.or);
   av(trait([[-.165,.74],[.05,.475]],.026),P.creme);av(trait([[.158,.77],[.034,.5]],.0055),P.haut);
   av(ETOILE(.01,.345,.175,.145,.034),P.creme);
   dos([rect(-.5,.5,.685,.8)],P.creme);dos(numero((x,y)=>[.135-.27*x,.32+.25*y]),P.creme);dos([[[-.24,.0],[-.215,.0],[-.262,.3],[-.29,.3]]],P.creme);
   A.hull([[-.03,.22,.18],[-.022,.246,.206],[.082,.238,.198],[.09,.205,.166]].map(([y,x,z])=>A.ring(y,x,z,0,0,10)),P.mauve,{bas:false,haut:false});
   A.tube([[-.225,.05,.13],[-.165,.03,.205],[-.1,.045,.215]],[.036,.062,.036],6,P.mauve,{plat:.8});
   return A.geometrie();
  },
  bras(s){
   // Épaule ronde, biceps devant (-x), triceps derrière.
   const A=atelier(),gauche=s<0;
   A.hull((gauche?[[-.24,.045,0],[-.17,.115,0],[-.03,.158,0],[.13,.165,0],[.3,.132,0]]:[[-.2,.05,0],[-.12,.1,0],[0,.135,0],[.13,.14,0],[.3,.126,0]]).concat([[.5,.138,-.026],[.7,.112,-.014],[.92,.082,.008],[1.08,.066,.004]]).map(([y,r,x],j)=>A.ring(y,r,r*.94,x,0,7,j>1&&j<8?.05:0,j)),(i,j)=>gauche&&j>4?P.mauve:P.peau,{ao:(i,j)=>(!gauche&&(j===4||j===5)?.25:0)+((i+j)%3?0:.36)});
   if(!gauche)A.hull([[-.25,.05],[-.19,.13],[-.06,.18],[.1,.198],[.27,.22],[.44,.25],[.445,.236],[.3,.15]].map(([y,r],j)=>A.ring(y,r,r*.95,0,0,8,j>1&&j<6?.05:0,j)),(i,j)=>j===7?P.lacet:P.creme,{bas:false,haut:false,ao:(i,j)=>j===7?.4:0,mou:([,y])=>max(0,(y-.05)/.4)*.6});
   return A.geometrie();
  },
  'avant-bras'(s){
   const A=atelier();
   A.hull([[-.1,.06,0],[-.01,.084,.004],[.2,.126,.012],[.44,.106,0],[.8,.066,0]].map(([y,r,x],j)=>A.ring(y,r,r*.93,x,0,7,j>1?.06:0,j)),s<0?P.mauve:P.peau,{ao:(i,j)=>(i+j)%3?0:.36});
   // Poignet bandé.
   A.hull([[.67,.078],[.685,.088],[.8,.08],[.93,.074],[1.04,.078]].map(([y,r])=>A.ring(y,r,r*.94,0,0,8)),P.creme,{uv:'tour',tag:'bande'});A.lisser();
   A.decouper('bande',[.76,.86,.96].map(y=>[[-1,y-.012],[7,y+.03],[7,y+.042],[-1,y]]),P.lacet);
   return A.geometrie();
  },
  main(){
   const A=atelier(),o=(x,hy,hz,cy=0)=>[[1,.55],[.55,1],[-.55,1],[-1,.55],[-1,-.55],[-.55,-1],[.55,-1],[1,-.55]].map(([a,b])=>[x,cy+a*hy,b*hz]);
   A.hull([o(-.06,.054,.05),o(.0,.07,.053),o(.055,.084,.05)],(i,j)=>P.creme,{haut:false});A.hull([o(.05,.08,.044),o(.1,.082,.042),o(.135,.078,.034)],P.peau,{bas:false});
   for(let i=0;i<4;i++){const y=.06-i*.041,l=[.135,.16,.15,.115][i],e=1+[.55,.18,.2,.6][i];A.tube([[.115,y,0],[.13+l*.4,mix(y,y*e,.45),.004],[.13+l*.74,y*e*.98,.026],[.13+l,y*e,.058]],[.0225,.0225,.02,.013],5,P.peau,{ao:i%2?.1:0})}
   A.tube([[.0,.055,.008],[.055,.105,.026],[.1,.135,.046],[.135,.15,.068]],[.03,.028,.024,.015],5,P.peau);
   return A.geometrie();
  },
  // +x : le devant du genou. L'extérieur de la jambe est en +z à gauche, en -z à droite.
  cuisse(s){
   const A=atelier(),u=a=>s<0?a:PI-a;
   A.hull([[-.12,.09],[-.05,.14],[.12,.176],[.42,.222],[.72,.268],[.96,.258],[1.14,.1]].map(([y,r],j)=>A.ring(y,r,r*.94,0,0,8,j>1&&j<6?.09:.02,j+(s>0?2:0))),P.jean,{ao:(i,j)=>(j<2?.25:0)+((i+2*j)%5<2?.34:0),uv:'tour',tag:'toile'});A.lisser();
   const c=s<0?[...bande([[-.2,2.1],[.12,2.05],[.56,1.85]],.17),[[1.68,.56],[2.02,.56],[2.6,.72],[2.2,.8]],[[2.2,.8],[2.6,.72],[1.98,.88],[1.66,.94]],...bande([[.9,1.83],[1.2,2.05]],.17)]:bande([[-.2,u(.3)],[.3,u(.25)],[.8,u(.3)],[1.2,u(.45)]],.17);
   A.decouper('toile',c,P.or);if(s>0)A.decouper('toile',numero((x,y)=>[2.6-.58*x,.74-.24*y]),P.creme);
   return A.geometrie();
  },
  jambe(s){
   const A=atelier(),u=a=>s<0?a:PI-a,lourd=([,y])=>max(0,sin(min(1,max(0,y/.62))*PI))*.5;
   A.hull([[.5,.09],[.68,.084],[1.04,.076]].map(([y,r])=>A.ring(y,r,r,0,0,7)),P.mauve,{ao:(i,j)=>j===1?.12:0});
   // Le pantalon bouffe sous le genou, puis se serre à la cheville.
   A.hull([[-.18,.1],[-.08,.2],[.13,.29],[.4,.205],[.455,.142],[.5,.158],[.575,.146],[.585,.1]].map(([y,r],j)=>A.ring(y,r,r*.95,0,0,8,j===2?.1:.04,j*1.3+(s>0?3:0))),P.jean,{ao:(i,j)=>(j===4?.3:0)+((i+2*j)%5<2?.34:0),uv:'tour',tag:'toile',mou:lourd});A.lisser();
   A.decouper('toile',bande(s<0?[[-.25,1.85],[.08,2.3],[.42,2.0]]:[[-.25,u(.45)],[.08,u(.5)],[.42,u(.35)]],.17),P.or);
   return A.geometrie();
  },
  pied(){
   const A=atelier(),S=[[.0,.098],[.1,.108],[.2,.112],[.272,.086],[.302,.0],[.272,-.078],[.2,-.1],[.1,-.092],[.0,-.086],[-.09,-.078],[-.128,0],[-.09,.082]]; // de +z vers +x : même sens que ring
   const an=(y,k)=>S.map(([x,z])=>[(x-.08)*k+.08,typeof y==='function'?y(x):y,z*k]),nez=x=>max(0,x-.1);
   A.hull([an(-.119,.96),an(-.11,1.04),an(x=>-.05+(x>.25?.008:0),1.09),an(-.046,.98)],(i,j)=>j===1?P.semelle:P.semelle,{haut:false,ao:(i,j)=>j===1?.25:0});
   A.hull([an(-.05,.97),an(x=>.004-nez(x)*.1,.97),S.map(([x,z])=>[min(x,.24)*.88,.062-nez(x)*.32,z*.84]),S.map(([x,z])=>[min(x,.15)*.74-.005,.088-nez(x)*.2,z*.82]),S.map(([x,z])=>[min(x,.11)*.82-.012,.125+(x<-.05?.022:0),z*.86]),S.map(([x,z])=>[min(x,.1)*.62-.005,.1,z*.62])],
    (i,j)=>j>=5?P.creux:P.creme,{bas:false,uv:p=>[p[0],p[1]],tag:(i,j)=>j<4?'cote':'',ao:(i,j)=>j===3?.12:0});A.lisser();A.decouper('cote',[[[-.3,-.06],[.03,-.06],[-.02,.05],[-.05,.088],[-.3,.088]]],P.mauve);
   A.tube([[-.012,.09,0],[-.014,.15,0]],[.07,.066],8,P.mauve,{tour:.2});
   A.tube([[.15,.02,0],[.1,.1,0],[.1,.178,0]],[.05,.052,.046],4,P.creme);
   for(let i=0;i<3;i++)A.tube([[.205-i*.036,.03+i*.03,-.068],[.212-i*.036,.05+i*.034,0],[.205-i*.036,.03+i*.03,.072]],[.013,.017,.013],4,P.lacet);
   return A.geometrie();
  }
 };
 // Chaque segment garde son avant du côté du pli : la bande du pantalon et les muscles restent à leur place.
 const Y=V(0,1,0),axe=V(),pli=V(),bord=V(),mat=new T.Matrix4(),A=V(),E=V();
 const tourner=(a,b)=>{E.copy(Y).multiplyScalar(b.scale.y).applyQuaternion(b.quaternion).add(b.position);A.subVectors(E,a.position).normalize();pli.subVectors(b.position,a.position);pli.addScaledVector(A,-pli.dot(A));if(pli.lengthSq()<1e-7)return;pli.normalize();
  for(const o of [a,b]){axe.copy(Y).applyQuaternion(o.quaternion);const x=pli.clone().addScaledVector(axe,-pli.dot(axe)).normalize();o.quaternion.setFromRotationMatrix(mat.makeBasis(x,axe,bord.crossVectors(x,axe)))}};
 peinture.tourner=tourner;
 const cache={},geo=(nom,fn)=>cache[nom]??=fn(),vide=()=>geo('vide',()=>{const g=new T.BufferGeometry();for(const [n,s] of [['position',3],['normal',3],['color',3],['surf',2]])g.setAttribute(n,new T.BufferAttribute(new Float32Array(3*s),s));return g});
 const humeur=p=>/^(hurt|held|lying|tumble|ko)/.test(p.anim)||p.stun>0?'mal':p.anim==='win'?'joie':p.act?.m||['heavy','heavyU','heavyD','ult'].includes(p.anim)?'hargne':'calme';
 const origine=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{
  const o=origine(id,alt,M);if(id!==0||M?.look)return o;
  P=alt?TENUE2:TENUE1;const m=matiere(),parts=o.parts,cle=Number(alt),tete=parts.visage,souples=[];parts.veste.children.filter(c=>c.name==='ecusson').forEach(c=>c.removeFromParent());
  const tissu=(o3,g,ressort,at,vent=0)=>{const b=g;g=g.clone();o3.geometry=g;souples.push({o:o3,b:b.attributes.position.array,a:g.attributes.position,mou:b.userData.mou,r:new locomotion.Ressort(ressort),at,vent})};
  const DOUX={raideur:210,amorti:10,air:.006,borne:.07},LIBRE={raideur:52,amorti:6.5,air:.02,borne:.55};
  for(const [nom,o3] of Object.entries(parts)){
   const base=nom.replace(/-?1$/,''),s=nom.endsWith('-1')?-1:1;o3.geometry.computeBoundingBox();o3.userData.corps=o3.geometry.boundingBox;
   if(/^ceinture/.test(nom)){o3.geometry=vide();continue}if(!PIECES[base])continue;
   const g=geo(base+s+cle,()=>PIECES[base](s));o3.material=m;
   if(g.userData.mou.length)tissu(o3,g,DOUX,{visage:V(0,.1,.2),bras:V(0,.4,0),jambe:V(0,.35,0)}[base]);else o3.geometry=g;
  }
  const accroche=(hote,nom,g)=>{const f=new T.Mesh(g,m);f.name=nom;f.castShadow=true;f.onBeforeRender=hote.onBeforeRender;hote.add(f);return f};
  const faces=Object.fromEntries(Object.entries(HUMEURS).map(([k,h])=>[k,accroche(tete,'humeur-'+k,geo('humeur-'+k+cle,()=>visage(h)))]));
  tissu(accroche(tete,'pans',vide()),geo('pans'+cle,PIECES.pans),LIBRE,V(0,.1,-.7),.035);tissu(accroche(parts.veste,'noeud',vide()),geo('noeud'+cle,PIECES.noeud),{...LIBRE,raideur:80,borne:.26},V(-.3,-.2,.2),.012);
  const pose=o.pose;o.pose=(p,t)=>{pose(p,t);for(const s of ['1','-1']){tourner(parts['cuisse'+s],parts['jambe'+s]);tourner(parts['bras'+s],parts['avant-bras'+s])}const h=humeur(p);for(const k in faces)faces[k].visible=k===h};
  const pt=V(),inv=new T.Matrix4();
  o.suivre=t=>{for(const q of souples){q.o.updateWorldMatrix(true,false);pt.copy(q.at).applyMatrix4(q.o.matrixWorld);const d=q.r.suivre(pt.x,pt.y,pt.z,t);pt.x+=d[0];pt.y+=d[1];pt.z+=d[2];pt.applyMatrix4(inv.copy(q.o.matrixWorld).invert()).sub(q.at);
   if(!q.vent&&pt.lengthSq()<1e-7&&q.calme)continue;q.calme=pt.lengthSq()<1e-7;
   for(const [i,w] of q.mou){const f=q.vent&&w*q.vent*sin(t*5.2-w*3.4+(q.b[i+1]>0?1.3:0));q.a.array[i]=q.b[i]+pt.x*w;q.a.array[i+1]=q.b[i+1]+pt.y*w+f;q.a.array[i+2]=q.b[i+2]+pt.z*w+f*.4}q.a.needsUpdate=true}};
  o.glow=(c,k)=>{m.U.uForce.value=k;if(k)m.U.uTeinte.value.set(c)};o.skin=m;return o;
 };
})();
