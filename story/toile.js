'use strict';
// UNE TOILE PEINTE : une nappe d'etoffes.js calcule le mouvement, un patron peint (window.peinture) se dessine dessus.
// Le patron est écrit sur la grille du tissu : x la colonne, y le rang, z l'épaisseur (de part et d'autre de la nappe, en fraction de ep). Un objet entier, une corde par exemple, peut donc y être dessiné : il suit le tissu.
etoffes.Toile=class extends etoffes.Etoffe{
 constructor(hote,coupe,patron,m,modele){
  super({parts:{veste:hote}},{col:0,dedans:0,...coupe},p=>p,m);
  const g=patron.clone(),uvw=patron.attributes.position.array,N=uvw.length/3,{n,ferme}=this,rang=this.m-1,{max,min,floor}=Math;this.o.visible=false;
  // Chaque sommet du patron tient à quatre points de la nappe (ou), avec quatre poids, et à une épaisseur (e).
  this.ou=new Int32Array(N*4);this.poids=new Float64Array(N*4);this.e=new Float64Array(N);
  for(let k=0;k<N;k++){const x=uvw[k*3],y=uvw[k*3+1],i=min(ferme?n-1:n-2,max(0,floor(x))),j=min(rang-1,max(0,floor(y))),a=x-i,b=y-j,l=ferme?(i+1)%n:i+1;
   this.ou.set([j*n+i,j*n+l,(j+1)*n+i,(j+1)*n+l].map(v=>v*3),k*4);this.poids.set([(1-a)*(1-b),a*(1-b),(1-a)*b,a*b],k*4);this.e[k]=uvw[k*3+2]*this.ep}
  this.dessus=Object.assign(new THREE.Mesh(g,m),{name:'accessoire-toile',castShadow:true,receiveShadow:true,frustumCulled:false,onBeforeRender:modele.onBeforeRender});hote.add(this.dessus);this.dessine();
  g.setAttribute('aP',new THREE.BufferAttribute(g.attributes.position.array.slice(),3));this.melange(g.attributes.nS.array,this.nor);
 }
 melange(p,A,B){const {ou,poids,e}=this;for(let k=0,N=e.length;k<N;k++)for(let c=0;c<3;c++){let v=0;for(let q=k*4;q<k*4+4;q++){const o=ou[q]+c;v+=poids[q]*(B?A[o]+e[k]*B[o]:A[o])}p[k*3+c]=v}}
 dessine(){super.dessine();if(!this.dessus)return;const a=this.dessus.geometry.attributes.position;this.melange(a.array,this.l,this.nor);a.needsUpdate=true}
 // Une basque ou un ruban sort de la cuisse par le plus court, en penchant vers son côté : poussé toujours du même côté, il tremblerait quand la jambe est haute.
 pousse(jambes,sol){
  const {n,N,p,a,w}=this,{max,min,sqrt}=Math;
  for(let q=n*3;q<N*3;q+=3){
   const [wx,W,wz]=w[q/3%n];
   for(const J of jambes){
    let x=p[q]-J.x,y=p[q+1]-J.y,z=p[q+2]-J.z;const c=max(0,min(J.l,x*J.dx+y*J.dy+z*J.dz));x-=c*J.dx;y-=c*J.dy;z-=c*J.dz;const d2=x*x+y*y+z*z;if(d2>=J.r*J.r)continue;
    const av=max(0,wx*J.dx+W*J.dy+wz*J.dz),wy=W+1.6*av*av,wd=wx*J.dx+wy*J.dy+wz*J.dz,b=.5*J.r;let ox=x+(wx-wd*J.dx)*b,oy=y+(wy-wd*J.dy)*b,oz=z+(wz-wd*J.dz)*b;const l=sqrt(ox*ox+oy*oy+oz*oz)||1;ox/=l;oy/=l;oz/=l;
    const e=x*ox+y*oy+z*oz,s=-e+sqrt(e*e-d2+J.r*J.r),f=.35;
    for(const [i,o] of [[q,ox*s],[q+1,oy*s],[q+2,oz*s]]){p[i]+=o;a[i]+=o+(p[i]-a[i]-o)*f}
   }
   if(p[q+1]<sol){p[q+1]=sol;a[q]+=(p[q]-a[q])*.5;a[q+2]+=(p[q+2]-a[q+2])*.5}
  }
 }
};
