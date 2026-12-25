'use strict';
// HISTOIRE, LES SURFACES. Tout ce qui se pose au sol d'une grande zone passe par ici : l'ordre des couches (monde.SURFACE_LAYERS), l'épaisseur de chaque revêtement,
// la découpe aux croisements et le drapé sur le relief. Un sol n'invente ni sa hauteur ni son chevauchement. Z : une zone de hikari.js.
const surfaces=(()=>{
 const {noise,mix,SURFACE_LAYERS:S}=monde,{C}=mobilier,{abs,min,max,floor,round,hypot}=Math,CASE=12;
 const BITUME=0x62687a,TROTTOIR=[0xe6dccb,0xdcd0bc,0xeee4d2],TERRE=[0xd8b27a,0xcfa66c,0xe0bc88],PLANCHE=[0xc08a52,0xb07a44,0xcc9862];
 // Épaisseurs réelles, en mètres au-dessus du terrain : ce qu'on voit est ce sur quoi on marche.
 const EPAISSEUR={chaussee:.08,rue:.17,chemin:.064,place:.067},CREUX=.13;

 // ── Polygones convexes du plan (x,z).
 const cote=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),aire=p=>{let s=0;for(let i=1;i<p.length-1;i++)s+=cote(p[0],p[i],p[i+1]);return s/2};
 // Ce qui reste de p du côté s de la droite a→b.
 const garder=(p,a,b,s)=>{const r=[];for(let i=0;i<p.length;i++){const q=p[i],z=p[(i+1)%p.length],x=s*cote(a,b,q),y=s*cote(a,b,z);if(x>=0)r.push(q);if(x>0&&y<0||x<0&&y>0){const k=x/(x-y);r.push([mix(q[0],z[0],k),mix(q[1],z[1],k)])}}return r.length>2&&abs(aire(r))>1e-5?r:null};
 // Retire les emprises q de la pièce p : rend des pièces convexes qui se touchent sans se recouvrir.
 function decouper(p,trous){
  let l=[p];for(const q of trous){const s=aire(q)>0?1:-1,out=[];for(const p of l){let dedans=p;const morceaux=[];for(let i=0;i<q.length&&dedans;i++){const a=q[i],b=q[(i+1)%q.length],d=garder(dedans,a,b,-s);if(d)morceaux.push(d);dedans=garder(dedans,a,b,s)}dedans?out.push(...morceaux):out.push(p)}l=out}return l;
 }
 const contient=(q,x,z)=>{const s=aire(q)>0?1:-1;for(let i=0;i<q.length;i++)if(s*cote(q[i],q[(i+1)%q.length],[x,z])<0)return false;return true};

 // ── Emprises d'une zone : chaque revêtement dépose la sienne, rangée par cases. rang : qui l'emporte à un croisement (les grandes rues, puis les rues, les allées, les pontons, les sentiers).
 const RANG={route:0,rue:1000,dalle:2000,planches:3000,terre:4000},rang=r=>(RANG[r.type]??2000)+r.n;
 const bord=(r,i,u)=>{const p=r.ax[i];return [p[0]-p[3]*u,p[1]+p[2]*u]};
 // Un nœud du dallage d'un chemin : la ligne j (0…m) de la rangée i, dérangée ; les bords extérieurs d'un sentier ondulent.
 const rangs=r=>max(2,round(r.larg/1.35)),noeud=(r,i,j,m=rangs(r))=>{const brut=r.type==='terre',e=j===0||j===m,u=(j/m-.5)*r.larg+(brut&&e?(noise(i*3.1+j+r.n)-.5)*.5:e?0:(noise(i*3.3+j*7.1+r.n)-.5)*.6),v=i===0||i===r.ax.length-1?0:(noise(i*5.7+j*2.3+r.n)-.5)*.55,p=bord(r,i,u);return [p[0]+r.ax[i][2]*v,p[1]+r.ax[i][3]*v]};
 function emprises(Z){
  const g=Z.emprises=new Map(),put=(q,nature,o,rg)=>{const e={q,nature,o,rang:rg},x=q.map(p=>p[0]),z=q.map(p=>p[1]);for(let i=floor(min(...x)/CASE);i<=floor(max(...x)/CASE);i++)for(let j=floor(min(...z)/CASE);j<=floor(max(...z)/CASE);j++){const k=i+','+j;g.has(k)?g.get(k).push(e):g.set(k,[e])}};
  for(const r of Z.plan.routes){const n=r.ax.length-1,w=r.larg/2,R=rang(r);
   if(r.type==='terre'){const m=rangs(r);for(let i=0;i<n;i++)put([noeud(r,i,0,m),noeud(r,i,m,m),noeud(r,i+1,m,m),noeud(r,i+1,0,m)],'chemin',r,R);continue}
   // Une ligne droite ne fait qu'une emprise, aussi longue que possible, en retrait de 2 cm : les deux revêtements se touchent sans laisser voir l'herbe.
   for(let i=0;i<n;){let j=i+1;const a=r.ax[i];while(j<n&&j-i<14){const b=r.ax[j+1];let droit=true;for(let k=i+1;k<=j&&droit;k++){const c=r.ax[k];if(abs(cote(a,b,c))/hypot(b[0]-a[0],b[1]-a[1])>.012||abs(c[2]*b[2]+c[3]*b[3])<.99995)droit=false}if(!droit)break;j++}
    const q=l=>[bord(r,i,-l),bord(r,j,-l),bord(r,j,l),bord(r,i,l)];if(r.trot){put(q(w-.02),'chaussee',r,R);put(q(w+r.trot+.03),'rue',r,R)}else put(q(w-.02),'chemin',r,R);i=j}}
  for(const [a,b,c,d] of Z.plan.places)put([[a,b],[c,b],[c,d],[a,d]],'place',null,1500);
 }
 // Ce qui coupe un revêtement : une chaussée coupe les trottoirs de toutes les autres et s'arrête devant plus grande qu'elle ; un chemin s'arrête au trottoir et au bord des places.
 const coupe={chaussee:(e,R)=>e.nature==='chaussee'&&e.rang<R,rue:(e,R)=>e.nature==='chaussee'||e.nature==='rue'&&e.rang<R,marque:e=>e.nature==='chaussee',chemin:(e,R)=>e.nature==='rue'||e.nature==='place'||e.nature==='chemin'&&e.rang<R,place:e=>e.nature==='rue'};
 function trous(Z,nature,x0,z0,x1,z1,o=null,R=1e9){const s=new Set();for(let i=floor(x0/CASE);i<=floor(x1/CASE);i++)for(let j=floor(z0/CASE);j<=floor(z1/CASE);j++)for(const e of Z.emprises.get(i+','+j)||[])if((!o||e.o!==o)&&coupe[nature](e,R)&&!(max(...e.q.map(p=>p[0]))<x0||min(...e.q.map(p=>p[0]))>x1||max(...e.q.map(p=>p[1]))<z0||min(...e.q.map(p=>p[1]))>z1))s.add(e.q);return [...s]}

 // ── Lecture.
 const sampleTerrainHeight=(Z,x,z)=>Z.sol(x,z);
 function dessus(Z,x,z){let h=0,haut=0;for(const e of Z.emprises?.get(floor(x/CASE)+','+floor(z/CASE))||[]){const c=EPAISSEUR[e.nature];if((c>h||e.nature==='chaussee')&&contient(e.q,x,z)){if(e.nature==='chaussee')haut=c;else h=c}}return haut||h}
 const getSurfaceHeight=(Z,x,z)=>Z.sol(x,z)+dessus(Z,x,z);
 const projectToSurface=(Z,pts,h=0)=>pts.map(([x,z])=>[x,Z.sol(x,z)+h,z]);

 // ── Pose. Une pièce est découpée sur les arêtes mêmes du terrain (sa grille et ses diagonales, voir Zone.sol) : elle en épouse chaque facette, et deux pièces voisines partagent leurs sommets, sans fente. h : épaisseur, ou fonction du point.
 function draper(b,Z,p,h,col){
  const P=hikari.PAS;let l=[p];for(const f of [q=>(q[0]-Z.X0)/P,q=>(q[1]-Z.Z0)/P,q=>(q[0]-Z.X0+q[1]-Z.Z0)/P]){const v=p.map(f);
   for(let k=floor(min(...v))+1;k<max(...v);k++)l=l.flatMap(q=>{const w=q.map(e=>f(e)-k);if(min(...w)>-1e-6||max(...w)<1e-6)return [q];
    return [1,-1].map(s=>{const r=[];q.forEach((e,i)=>{const o=(i+1)%q.length,z=q[o],x=s*w[i],y=s*w[o];if(x>=0)r.push(e);if(x*y<0){const t=x/(x-y);r.push([mix(e[0],z[0],t),mix(e[1],z[1],t)])}});return r}).filter(r=>r.length>2)})}
  for(const q of l)b.flat(q,e=>Z.sol(...e)+(typeof h==='function'?h(e):h),col);
 }
 const createGroundDecal=(b,Z,p,h,col,couche=S.DECAL,ote=[])=>b.sur(couche,()=>{let l=0;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],d=hypot(c[0]-a[0],c[1]-a[1]);if(d>l){l=d;b.fil=[c[0]-a[0],0,c[1]-a[1]]}}for(const q of ote.length?decouper(p,ote):[p])draper(b,Z,q,h,col);b.fil=null});
 const createWallDecoration=(b,fn,couche=S.DECAL)=>b.sur(couche,fn);
 const rond=(x,z,r,n,k=1)=>[...Array(n)].map((_,i)=>[x+r*Math.cos(i/n*Math.PI*2),z+r*k*Math.sin(i/n*Math.PI*2)]);
 // Trottoirs d'un tronçon : bordure en relief, dalles, chant extérieur.
 function createSidewalk(b,Z,r,i,ote){
  const w=r.larg/2,T=w+r.trot,B=0xb0a8a0;for(const s of [-1,1]){const o=(u,v,c,d,e=d)=>{const a=[bord(r,i,u*s),bord(r,i+1,u*s)],q=[bord(r,i,v*s),bord(r,i+1,v*s)],f=p=>{const x=abs(cote(...a,p)),y=abs(cote(...q,p));return mix(d,e,x/(x+y||1))};createGroundDecal(b,Z,[a[0],a[1],q[1],q[0]],d===e?d:f,c,S.SIDEWALK,ote)};
   b.en('beton',()=>{o(w,w+.22,B,.18);o(w-.01,w,0x8a8480,0,.18)});b.en('dalle',()=>o(w+.22,T,TROTTOIR[(i*2+(s>0))%3],EPAISSEUR.rue));o(T,T+.05,0x9a9288,EPAISSEUR.rue,-.05)}
 }
 // Le tronçon i0…i1 d'une route, d'une rue ou d'un chemin.
 function createRoadSurface(k,Z,r,i0,i1){
  const b=k.b,w=r.larg/2,R=rang(r),H=EPAISSEUR.chaussee,W=w+(r.trot||.6)+.1;
  for(let i=i0;i<i1;i++){
   const [a,e]=[r.ax[i],r.ax[i+1]],zone=[min(a[0],e[0])-W,min(a[1],e[1])-W,max(a[0],e[0])+W,max(a[1],e[1])+W],ote=n=>trous(Z,n,...zone,r,R),bande=(u,v)=>[bord(r,i,u),bord(r,i+1,u),bord(r,i+1,v),bord(r,i,v)];
   if(r.trot){
    const C1=ote('chaussee'),M=ote('marque');b.en('asphalte',()=>{for(const [u,v] of [[-w+.34,0],[0,w-.34]])createGroundDecal(b,Z,bande(u,v),H,BITUME,S.ROAD,C1)});
    // Le caniveau s'interrompt au carrefour : l'enrobé continue à sa place.
    for(const s of [-1,1]){const q=bande(s*(w-.34),s*w);if(M.length>C1.length)b.en('asphalte',()=>createGroundDecal(b,Z,q,H,BITUME,S.ROAD,C1));createGroundDecal(b,Z,q,H,0x4a5060,S.SIDEWALK,M)}
    createSidewalk(b,Z,r,i,ote('rue'));
    // De loin en loin, une plaque d'égout, une reprise d'enrobé ou une grille.
    const n=noise(i*3.1+r.n*7),[X,Y]=bord(r,i,w*(n>.5?.45:-.5));if(n<.05)createGroundDecal(b,Z,rond(X,Y,.42,10),H,0x3e4452,S.DECAL,M);else if(n>.95)b.en('asphalte',()=>createGroundDecal(b,Z,rond(X,Y,.95,7,.6),H,0x4c5262,S.PAVEMENT,M));else if(n<.09)for(let j=0;j<5;j++){const [x,z]=bord(r,i,w-.22);createGroundDecal(b,Z,[[x-.26+j*.11,z-.16],[x-.2+j*.11,z-.16],[x-.2+j*.11,z+.16],[x-.26+j*.11,z+.16]],H,0x1e222c,S.DECAL,M)}
    if(r.type==='route'?i%4<2:i%6<2)createGroundDecal(b,Z,bande(-.07,.07),H,0xf4ecd8,S.ROAD_MARKING,M);continue}
   const T=ote('chemin'),brut=r.type==='terre',m=rangs(r),h=.05,choix=r.type==='planches'?PLANCHE:C.dalle;
   if(r.type==='planches'){for(const q of [0,.5]){const l=(u,k)=>{const a=bord(r,i,u),e=bord(r,i+1,u);return [mix(a[0],e[0],k),mix(a[1],e[1],k)]};createGroundDecal(b,Z,[l(w,q+.04),l(w,q+.47),l(-w,q+.47),l(-w,q+.04)],EPAISSEUR.chemin,choix[(i*2+q*2)%3],S.ROAD,T)}continue}
   const A=[...Array(m+1)].map((_,j)=>noeud(r,i,j,m)),B=[...Array(m+1)].map((_,j)=>noeud(r,i+1,j,m));
   if(brut){b.en('terre',()=>{for(let j=0;j<m;j++)createGroundDecal(b,Z,[A[j],A[j+1],B[j+1],B[j]],h,TERRE[(j>0&&j<m-1)*1],S.ROAD,T);
     const O=(p,q)=>[mix(q[0],p[0],1.22),mix(q[1],p[1],1.22)];for(const [a,e,c,d] of [[A[0],A[1],B[0],B[1]],[A[m],A[m-1],B[m],B[m-1]]]){const u=O(a,e),v=O(c,d),f=p=>{const x=abs(cote(a,c,p)),y=abs(cote(u,v,p));return h-.03*x/(x+y||1)};createGroundDecal(b,Z,[a,c,v,u],f,0xa8a05a,S.ROAD,T)}});
    // Le chemin est bordé d'herbes et de cailloux que personne ne coupe.
    for(const p of [A[0],A[m]])if(noise(i*2.7+p[0])>.55&&!T.some(q=>contient(q,...p)))k.put(noise(i+p[1])>.7?'galet':'touffe',p[0],p[1],i,.7+.3*noise(i),undefined,Z.sol(...p));continue}
   b.joint(C.joint,choix,()=>createGroundDecal(b,Z,bande(-w,w),h,C.joint,S.ROAD,T));
   for(let j=0;j<m;j++){const Q=[A[j],A[j+1],B[j+1],B[j]],o=[0,1].map(c=>(Q[0][c]+Q[1][c]+Q[2][c]+Q[3][c])/4),q=Q.map(p=>{const d=hypot(p[0]-o[0],p[1]-o[1])||1;return [p[0]-(p[0]-o[0])/d*.05,p[1]-(p[1]-o[1])/d*.05]});createGroundDecal(b,Z,q,EPAISSEUR.chemin,choix[floor(noise(i*3.7+j*9.1+r.n)*choix.length)],S.PAVEMENT,T)}
  }
 }
 // Les trous qu'une place doit laisser aux rues, dans le repère de son morceau.
 const passages=(Z,X,Y,x0,z0,x1,z1)=>trous(Z,'place',x0,z0,x1,z1).map(q=>q.map(([x,z])=>[x-X,z-Y]));
 return {EPAISSEUR,CREUX,decouper,contient,emprises,passages,trous,dessus,getSurfaceHeight,sampleTerrainHeight,projectToSurface,createRoadSurface,createGroundDecal,createSidewalk,createWallDecoration,
  // Relève ce qui se dispute la même place dans un morceau construit : à lancer avant de livrer un décor (story/diagnostic.js).
  validateSurfaceOverlap:(root,o)=>diagnostic.suspects(root,o)};
})();
