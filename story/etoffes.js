'use strict';
// HISTOIRE, LES ÉTOFFES. Pans de manteau, jupes, tabliers, bouts de ceinture : de vraies nappes de tissu qui pèsent, traînent à la course, retombent et s'écartent des jambes.
// Une étoffe est une grille de points. Son premier rang est cousu au buste ; les autres vivent dans le monde et ne sont ramenés dans le repère du buste que pour être dessinés.
const etoffes=(()=>{
 const T=THREE,{sin,cos,PI,min,max,abs,hypot,sqrt,exp}=Math,PAS=1/120,G=17,AIR=1.7;
 const {point,colonnes,MANTEAU}=corps;
 // ── Les coupes. grille : rangs de haut en bas, dans le repère du buste avant morphologie ; ferme : la dernière colonne rejoint la première ; fente : [colonne, rang] où le tissu s'ouvre, entre cette colonne
 // et la suivante ; col(i,j) : couleur d'une maille ; tenue : rappel vers la forme dessinée, 0 pour un ruban.
 // Un pan de manteau prolonge la coque du même nom : mêmes colonnes, même anneau de départ. bas(k) : [hauteur, ampleur] du rang k (0 à 1).
 function manteau({haut=MANTEAU()[0],ouvre=.5,ouvreBas=ouvre,bas=-.85,ample=1.35,n=13,rangs=7,fente=2,...o}){
  const [y,w,av,ar]=haut,grille=[];
  for(let j=0;j<=rangs;j++){const k=j/rangs,e=1+(ample-1)*k**.8,r=[y+(bas-y)*k,w*e,av*e,ar*e],a=colonnes(n,ouvre+(ouvreBas-ouvre)*k).map(a=>point(r,a));if(fente!=null)a.splice(n>>1,0,a[n>>1].slice());grille.push(a)}
  return {grille,fente:fente==null?null:[n>>1,fente],tenue:.02,...o};
 }
 function jupe({y=-.02,w=.3,av=.215,bas=-.5,ample=1.5,n=14,rangs=5,...o}){
  return {grille:Array.from({length:rangs+1},(_,j)=>{const k=j/rangs,e=1+(ample-1)*k**.75;return Array.from({length:n},(_,i)=>point([y+(bas-y)*k,w*e,av*e],(i+.5)*2*PI/n))}),ferme:true,tenue:.025,...o};
 }
 // Un pan plat, devant (s 1) ou derrière (s -1) : tablier, tabard, bout de ceinture. larg(k) : demi-largeur du haut (0) au bas (1).
 function pan({x=0,y=0,z=.25,s=1,bas=-.5,larg=()=>.1,avance=.04,n=5,rangs=5,biais=0,...o}){
  return {grille:Array.from({length:rangs+1},(_,j)=>{const k=j/rangs,l=larg(k);return Array.from({length:n},(_,i)=>{const u=i/(n-1)*2-1;return [x+biais*k+s*u*l,y+(bas-y)*k,s*(z+avance*k-.25*l*l*u*u/.16*.5)]})}),sorti:[0,s],tenue:.012,...o};
 }

 const inv=new T.Matrix4(),pont=new T.Matrix4(),v=new T.Vector3();
 class Etoffe{
  constructor(rig,{grille,ferme=false,fente=null,col,dedans,bord=null,ep=.012,sorti=null,tenue=.01,air=1},warp,mat){
   const m=grille.length,n=grille[0].length,N=m*n,R=new Float64Array(N*3);Object.assign(this,{rig,m,n,N,tenue,air,ferme,ep});
   grille.forEach((r,j)=>r.forEach((p,i)=>R.set(warp(p),(j*n+i)*3)));this.R=R;this.p=new Float64Array(N*3);this.a=new Float64Array(N*3);this.l=new Float64Array(N*3);this.nor=new Float64Array(N*3);this.C=new Float64Array(n*3);this.D=new Float64Array(n*3);this.M=null;
   // Le sens dans lequel chaque colonne s'écarte du corps : une jambe pousse toujours le tissu de ce côté, jamais à travers.
   this.sens=Array.from({length:n},(_,i)=>{if(sorti)return sorti;const q=((m-1)*n+i)*3,l=hypot(R[q],R[q+2])||1;return [R[q]/l,R[q+2]/l]});
   // Mailles et fils. Une maille (i,j) va de la colonne i à la suivante, du rang j-1 au rang j.
   const maille=(i,j)=>j>0&&j<m&&(ferme||i>=0&&i<n-1)&&!(fente&&i===fente[0]&&j>fente[1]),W=i=>(i+n)%n,L=(a,b)=>hypot(R[a*3]-R[b*3],R[a*3+1]-R[b*3+1],R[a*3+2]-R[b*3+2]);
   this.fils=[];const fil=(a,b,tire,serre)=>this.fils.push([a,b,L(a,b),tire,serre]);
   for(let j=1;j<m;j++)for(let i=0;i<n;i++){fil((j-1)*n+i,j*n+i,1,.6);if(j>1)fil((j-2)*n+i,j*n+i,0,.25);if(maille(i,j)){fil(j*n+i,j*n+W(i+1),.8,.35);fil((j-1)*n+i,j*n+W(i+1),.25,.1);fil((j-1)*n+W(i+1),j*n+i,.25,.1)}}
   this.fils=new Float64Array(this.fils.flat());this.fente=fente;
   // La longueur de chaque fil vertical, qu'aucun à-coup n'allonge.
   this.brin=Float64Array.from({length:N},(_,k)=>k<n?0:1.04*L(k-n,k));
   // Triangles : endroit, doublure, et l'épaisseur du bord partout où une maille n'a pas de voisine. Un indice négatif (~k) désigne le point k de la doublure.
   const tri=[],rgb=[],surf=[],c=new T.Color(),f=(a,b,d,teinte)=>{tri.push(a,b,d);c.set(teinte);c.multiplyScalar(1+.7*(.055*sin(tri.length*3.13)-.024));const s=corps.surface(teinte)||[.86,0];for(let i=0;i<3;i++){rgb.push(c.r,c.g,c.b);surf.push(...s)}};
   for(let j=1;j<m;j++)for(let i=0;i<(ferme?n:n-1);i++){if(!maille(i,j))continue;const h=(j-1)*n+i,H=(j-1)*n+W(i+1),b=j*n+i,B=j*n+W(i+1),t=typeof col==='function'?col(i,j):col,d=typeof dedans==='function'?dedans(i,j):dedans,e=bord??t;
    f(b,B,h,t);f(h,B,H,t);f(~B,~b,~h,d);f(~B,~h,~H,d);
    if(!maille(i,j+1)){f(~b,~B,b,e);f(b,~B,B,e)}if(!maille(ferme?W(i-1):i-1,j)){f(~b,b,~h,e);f(~h,b,h,e)}if(!maille(ferme?W(i+1):i+1,j)){f(B,~B,H,e);f(H,~B,~H,e)}}
   this.tri=tri;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(tri.length*3),3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('surf',new T.Float32BufferAttribute(surf,2));g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(tri.length*3).fill(.577),3));
   this.o=Object.assign(new T.Mesh(g,mat),{name:'accessoire-etoffe',castShadow:true,receiveShadow:true,frustumCulled:false});this.l.set(R);this.dessine();rig.parts.veste.add(this.o);
  }
  // Le repère dans lequel le tissu est dessiné : d'aplomb sous la taille tant que le buste est debout, le long du corps quand il est couché.
  repere(E,K){
   const X=[E[0]/K,E[1]/K,E[2]/K],debout=E[5]/K>.45,miroir=(E[0]*(E[5]*E[10]-E[6]*E[9])-E[4]*(E[1]*E[10]-E[2]*E[9])+E[8]*(E[1]*E[6]-E[2]*E[5]))<0?-1:1;
   if(!debout)return [X,[E[4]/K,E[5]/K,E[6]/K],[E[8]/K,E[9]/K,E[10]/K]];
   const l=hypot(X[0],X[2])||1,x=X[0]/l,z=X[2]/l;return [[x,0,z],[0,1,0],[-z*miroir,0,x*miroir]];
  }
  // Rend vrai si le tissu a bougé.
  suivre(t,jambes,sol,assise){
   const B=this.rig.parts.veste.matrixWorld,E=B.elements,K=hypot(E[0],E[1],E[2]),dt=this.t==null?1:t-this.t,{n,N,R,p,a,C,D}=this;if(dt===0&&this.M)return false;
   const rep=this.repere(E,K),dessin=q=>{const [X,Y,Z]=rep,x=(R[q]-R[(q/3%n)*3])*K,y=(R[q+1]-R[(q/3%n)*3+1])*K,z=(R[q+2]-R[(q/3%n)*3+2])*K;return [X[0]*x+Y[0]*y+Z[0]*z,X[1]*x+Y[1]*y+Z[1]*z,X[2]*x+Y[2]*y+Z[2]*z]};
   for(let i=0;i<n;i++){v.set(R[i*3],R[i*3+1],R[i*3+2]).applyMatrix4(B);D.set([v.x,v.y,v.z],i*3)}
   this.rappel=Array.from({length:N},(_,k)=>dessin(k*3));this.w=this.sens.map(([x,z])=>{const [X,,Z]=rep,q=[X[0]*x+Z[0]*z,X[1]*x+Z[1]*z,X[2]*x+Z[2]*z],l=hypot(...q)||1;return q.map(v=>v/l)});
   const etat={K,jambes,sol,assise,t};
   // Première image, ou corps déplacé d'un bloc (autre lieu, demi-tour d'un combattant) : le tissu part avec lui, puis se repose.
   const V=this.M?.elements,saut=!V||hypot(E[12]-V[12],E[13]-V[13],E[14]-V[14])>1.2*K||(E[8]*V[8]+E[9]*V[9]+E[10]*V[10])/(K*K)<.3||dt<0||dt>.3;
   if(saut){for(let k=0;k<N;k++){const i=k%n;for(let c=0;c<3;c++)p[k*3+c]=a[k*3+c]=D[i*3+c]+this.rappel[k][c]}C.set(D);this.reste=0;for(let i=0;i<70;i++)this.avance(etat,1,.9)}
   else{this.reste=min(.1,this.reste+dt);const q=(this.reste+1e-6)/PAS|0;for(let i=1;i<=q;i++)this.avance(etat,i/q,1);this.reste-=q*PAS;if(q)C.set(D);else{this.t=t;return false}}
   this.t=t;(this.M??=new T.Matrix4()).copy(B);
   inv.copy(B).invert();const e=inv.elements,l=this.l;for(let k=0;k<N*3;k+=3){const x=p[k],y=p[k+1],z=p[k+2];l[k]=e[0]*x+e[4]*y+e[8]*z+e[12];l[k+1]=e[1]*x+e[5]*y+e[9]*z+e[13];l[k+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}
   this.dessine();return true;
  }
  avance({K,jambes,sol,assise,t},k,elan){
   const {n,N,p,a,C,D,fils,brin,rappel,tenue}=this,h2=PAS*PAS,frein=exp(-AIR*this.air*PAS)*elan,vent=.55*sin(t*1.3+C[0]*.5)+.35*sin(t*2.7+C[2]*.6);
   for(let i=0;i<n*3;i++){a[i]=p[i];p[i]=C[i]+(D[i]-C[i])*k}
   for(let q=n*3;q<N*3;q+=3){const i=q/3%n*3,j=q/3/n|0,r=tenue*(j<2?3:1),m=rappel[q/3];for(let c=0;c<3;c++){const x=p[q+c],vx=(x-a[q+c])*frein;a[q+c]=x;p[q+c]=x+vx+(c===1?-G*h2:vent*(c?.7:1)*h2);p[q+c]+=(p[i+c]+m[c]-p[q+c])*r}}
   for(let tour=0;tour<2;tour++){
    for(let f0=0;f0<fils.length;f0+=5){const s=fils[f0],u=fils[f0+1],L0=fils[f0+2],tire=fils[f0+3],serre=fils[f0+4],A=s*3,B=u*3,x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],d=sqrt(x*x+y*y+z*z)||1e-6,L=L0*K,f=d>L?tire:serre;if(!f)continue;const g=(d-L)/d*f,wa=s<n?0:u<n?1:.5,wb=1-wa;if(wa){p[A]+=x*g*wa;p[A+1]+=y*g*wa;p[A+2]+=z*g*wa}p[B]-=x*g*wb;p[B+1]-=y*g*wb;p[B+2]-=z*g*wb}
    this.pousse(jambes,sol,assise,K);
   }
   // Un tissu ne s'allonge pas, même arraché d'un coup.
   for(let q=n*3;q<N*3;q+=3){const h=q-n*3,L=K*brin[q/3],x=p[q]-p[h],y=p[q+1]-p[h+1],z=p[q+2]-p[h+2],d=sqrt(x*x+y*y+z*z);if(d>L){const g=L/d;p[q]=p[h]+x*g;p[q+1]=p[h+1]+y*g;p[q+2]=p[h+2]+z*g}}
  }
  // Les jambes sont des murs : chaque point de tissu reste de leur côté extérieur. Puis l'assise et le sol.
  pousse(jambes,sol,assise,K){
   const {n,N,p,a,w}=this;
   for(let q=n*3;q<N*3;q+=3){
    const W=w[q/3%n];
    for(const J of jambes){
     const x=p[q]-J.x,y=p[q+1]-J.y,z=p[q+2]-J.z;let ox=W[0],oy=W[1],oz=W[2],od=ox*J.dx+oy*J.dy+oz*J.dz;
     // Cuisse tendue vers l'extérieur (assis, genou levé) : le tissu passe par-dessus.
     if(abs(od)>.75){oy+=1.4;const l=sqrt(ox*ox+oy*oy+oz*oz);ox/=l;oy/=l;oz/=l;od=ox*J.dx+oy*J.dy+oz*J.dz}
     const wd=x*J.dx+y*J.dy+z*J.dz,X=x-wd*J.dx,Y=y-wd*J.dy,Z=z-wd*J.dz,A=ox-od*J.dx,B=oy-od*J.dy,F=oz-od*J.dz,aa=A*A+B*B+F*F;if(aa<1e-4)continue;
     const bb=X*A+Y*B+Z*F,cc=X*X+Y*Y+Z*Z-J.r*J.r,dd=bb*bb-aa*cc;if(dd<=0)continue;let s=(-bb+sqrt(dd))/aa;if(s<=0||s>.6*K)continue;
     const u=wd+od*s;if(u<-J.r*.3||u>J.l+J.r*.5)continue;
     if(u>J.l)s*=max(0,1-(u-J.l)/(J.r*.5));
     p[q]+=ox*s;p[q+1]+=oy*s;p[q+2]+=oz*s;const f=.35;a[q]+=ox*s+(p[q]-a[q]-ox*s)*f;a[q+1]+=oy*s+(p[q+1]-a[q+1]-oy*s)*f;a[q+2]+=oz*s+(p[q+2]-a[q+2]-oz*s)*f;
    }
    const y=assise&&hypot(p[q]-assise.x,p[q+2]-assise.z)<assise.r?max(sol,assise.y):sol;if(p[q+1]<y){p[q+1]=y;a[q]+=(p[q]-a[q])*.5;a[q+2]+=(p[q+2]-a[q+2])*.5}
   }
  }
  // Place les triangles. La doublure est le même tissu, reculé de son épaisseur.
  dessine(){
   const {n,m,l,nor,tri,ferme,ep}=this,P=this.o.geometry.attributes.position.array,[f0,f1]=this.fente||[-2,0];
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const coupe=j>f1,g=ferme?(i+n-1)%n:i&&!(coupe&&i===f0+1)?i-1:i,d=ferme?(i+1)%n:i<n-1&&!(coupe&&i===f0)?i+1:i,G=(j*n+g)*3,D=(j*n+d)*3,H=(max(0,j-1)*n+i)*3,B=(min(m-1,j+1)*n+i)*3;
    const ax=l[D]-l[G],ay=l[D+1]-l[G+1],az=l[D+2]-l[G+2],bx=l[H]-l[B],by=l[H+1]-l[B+1],bz=l[H+2]-l[B+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,L=hypot(x,y,z)||1,q=(j*n+i)*3;nor[q]=x/L;nor[q+1]=y/L;nor[q+2]=z/L}
   tri.forEach((k,i)=>{const s=k<0,q=(s?~k:k)*3,e=s?ep:0;P[i*3]=l[q]-nor[q]*e;P[i*3+1]=l[q+1]-nor[q+1]*e;P[i*3+2]=l[q+2]-nor[q+2]*e});
   this.o.geometry.attributes.position.needsUpdate=true;
  }
 }

 // ── Ce que porte chacun : une liste d'étoffes d'après la fiche. Les tenues d'un seul personnage déclarent les leurs dans story/costumes.js.
 const {dark,light}=corps;
 const HAUTS={
  blouse:({t})=>[manteau({ouvreBas:.62,bas:-.62,ample:1.3,rangs:5,fente:2,col:(i,j)=>j===5?dark(t,.93):t,dedans:dark(t,.8)})],
  tablier:({e,V})=>[pan({y:-.03,z:.262+V,bas:-.5,larg:k=>.2+.03*k,n:6,rangs:4,col:(i,j)=>j===4?dark(e,.86):e,dedans:dark(e,.8)})],
  kimono:()=>noeud(corps.INK)
 };
 // Les deux bouts d'une ceinture nouée devant.
 const noeud=(c,{z=.27,y=.05,long=.3,l=.034}={})=>[-1,1].map(s=>pan({x:s*.03,y,z,bas:y-long*(s>0?1:.86),biais:s*.07,larg:()=>l,n:2,rangs:4,avance:.05,tenue:.004,col:(i,j)=>j===4?light(c,.18):c,dedans:dark(c,.7),ep:.014}));
 // Une chemise se rentre dans la jupe ; une veste tombe par-dessus.
 const RENTRE=new Set(['tee','chemise','debardeur','raye','rugby']);
 const BAS={jupe:({low,e,haut})=>[jupe({...(RENTRE.has(haut)?{y:.06,w:.33,av:.25}:{w:.31,av:.23}),bas:-.52,ample:1.38,col:(i,j)=>j===5?e:i%2?low:dark(low,.9),dedans:dark(low,.6)})]};
 // L'épaisseur d'une cuisse et d'un mollet habillés, avant morphologie.
 const RAYONS={cuisse:.17,jambe:.148};
 // Coud les étoffes d'un corps. Rend de quoi les faire vivre, ou rien si sa tenue n'en a pas.
 function monter(rig,warp,mat){
  const M=rig.morph,d=M.look,c=wardrobe.tones(d),haut=corps.nom(corps.TOPS,d.haut),bas=corps.nom(corps.LOWS,d.bas),x={t:c.top,e:c.edge,low:c.low,peau:c.skin,V:corps.ventreDe(d),d,haut};
  const liste=[...((corps.COSTUMES[haut]?.etoffes||HAUTS[haut])?.(x)||[]),...(BAS[bas]?.(x)||[])];if(!liste.length)return null;
  return vivre(rig,liste.map(s=>new Etoffe(rig,s,warp,mat)));
 }
 // Ce qui les fait vivre, image après image : les jambes et le buste sont des murs, le siège un plancher.
 function vivre(rig,nappes,rayons=RAYONS){
  const M=rig.morph,P=rig.parts,os=[-1,1].flatMap(s=>['cuisse','jambe'].map(q=>({o:P[q+s],r:rayons[q]*(q==='cuisse'?M.thighT:M.calfT)[0]+.034})));
  return t=>{
   P.veste.updateWorldMatrix(true,false);const E=P.veste.matrixWorld.elements,K=hypot(E[0],E[1],E[2]);
   const jambes=os.map(({o,r})=>{o.updateWorldMatrix(false,false);const e=o.matrixWorld.elements,l=hypot(e[4],e[5],e[6]);return {x:e[12],y:e[13],z:e[14],dx:e[4]/l,dy:e[5]/l,dz:e[6]/l,l,r:r*K}});
   // Le buste, pour ce qui descend des épaules.
   jambes.push({x:E[12],y:E[13],z:E[14],dx:E[4]/K,dy:E[5]/K,dz:E[6]/K,l:.52*M.torso*K,r:.225*M.depth*K});
   // Les deux cuisses à plat : il est assis, le tissu se pose sur le siège au lieu de le traverser.
   const [A,,B]=jambes,assis=A.dy>-.45&&B.dy>-.45&&E[5]/K>.6,sol=rig.root.getWorldPosition(v).y+.03;
   for(const f of nappes)f.suivre(t,jambes,sol,assis?{x:E[12],y:min(A.y,B.y)-.15*K,z:E[14],r:.36*K}:null);
  };
 }
 return {manteau,jupe,pan,noeud,monter,vivre,Etoffe};
})();
