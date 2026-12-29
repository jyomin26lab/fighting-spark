'use strict';
// HISTOIRE, LES CHEMINS. Par où marcher pour aller quelque part, sans jamais traverser un mur, une clôture ou une rivière.
// Le sol praticable de chaque lieu est relevé d'avance avec le vrai corps du joueur (node chemins.mjs → chemins-data.js) : rien à calculer sur les collisions en jeu.
// Pour un but, on remplit une seule fois tout le lieu en partant de l'arrivée (Champ) : de n'importe où, la case suivante est alors connue. S'écarter ne demande donc aucun nouveau calcul.
// Entre deux lieux, guidage.cap() donne la porte ou le passage à viser ; ce fichier s'arrête aux limites d'un lieu.
const chemins=(()=>{
 const {hypot,min,max,round,floor,ceil,abs}=Math,V8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
 // Prix d'un mètre : trottoir ou allée, chaussée, sentier, herbe. On suit les rues sans se l'interdire ailleurs.
 const PRIX=[1,1.12,1.25,1.7];
 // Passages fermés tant que le joueur ne les a pas ouverts : [x, z, rayon, drapeau].
 const FERMES={route:[[-68,97,2.6,'raccourci_foret']],parc:[[-90,-33.6,2.4,'grille_stade']]};
 const ouvre=s=>{const b=atob(s),l=[];for(let i=0;i<b.length;i++){const v=b.charCodeAt(i);for(let n=(v&15)+1;n--;)l.push(v>>4)}return l};
 const grilles=new Map(),champs=new Map();
 // Sol d'un lieu : pour chaque case, les huit pas possibles (M) et ce qu'ils coûtent (K). Lu à la première demande.
 function grille(id){
  if(grilles.has(id))return grilles.get(id);const d=cheminsReleves[id];if(!d){grilles.set(id,null);return null}
  const [x0,z0,w,h,q]=d.b,e=ouvre(d.e),t=d.t&&ouvre(d.t),n=w*h,M=new Uint8Array(n),K=new Float32Array(n);
  for(let i=0;i<n;i++)for(let k=0;k<4;k++)if(e[i]>>k&1){M[i]|=1<<k;M[i+V8[k][1]*w+V8[k][0]]|=1<<k+4}
  // Un mur proche coûte un peu : on passe au milieu d'une allée, pas en frôlant la haie.
  for(let i=0;i<n;i++){if(!M[i])continue;let k=t?PRIX[t[i]]:1;if(M[i]!==255)k+=.9;else for(const [u,v] of V8)if(M[i+v*w+u]!==255){k+=.3;break}K[i]=k}
  const G={id,x0,z0,w,h,q,M,K};grilles.set(id,G);return G}
 const case_=(G,x,z)=>{const i=round((x-G.x0)/G.q),j=round((z-G.z0)/G.q);return i<0||j<0||i>=G.w||j>=G.h?-1:j*G.w+i};
 const lieuDe=(G,i)=>[G.x0+i%G.w*G.q,G.z0+floor(i/G.w)*G.q];
 // La case praticable la plus proche. ok : condition de plus.
 function pres(G,x,z,r=4,ok){
  const X=round((x-G.x0)/G.q),Z=round((z-G.z0)/G.q),n=ceil(r/G.q);let best=-1,low=r+.01;
  for(let j=max(0,Z-n);j<=min(G.h-1,Z+n);j++)for(let i=max(0,X-n);i<=min(G.w-1,X+n);i++){const c=j*G.w+i;if(!G.M[c]||ok&&!ok(c))continue;const d=hypot(G.x0+i*G.q-x,G.z0+j*G.q-z);if(d<low){low=d;best=c}}
  return best}
 // ── Le champ d'un but. D : coût restant, L : mètres restants, S : direction du pas suivant.
 class Champ{
  constructor(G,but,murs){
   const n=G.w*G.h;Object.assign(this,{G,but,D:new Float32Array(n).fill(Infinity),L:new Float32Array(n),S:new Uint8Array(n).fill(255),files:[[but]],f:0,e:0,pret:false,murs});this.D[but]=0}
  // Avance le remplissage de n cases ; vrai quand tout est connu.
  avancer(n=1e9){
   const {G,D,L,S,files,murs}=this,{w,M,K,q}=G;
   while(n>0&&!this.pret){
    const l=files[this.f];if(!l||this.e>=l.length){files[this.f]=null;this.e=0;if(++this.f>=files.length)this.pret=true;continue}
    const i=l[this.e++];if(floor(D[i]/q)!==this.f)continue;n--;
    for(let k=0;k<8;k++){if(!(M[i]>>k&1))continue;const j=i+V8[k][1]*w+V8[k][0];if(murs?.has(j))continue;const p=k&1?1.4142*q:q,d=D[i]+p*(K[i]+K[j])/2;if(d>=D[j]-1e-4)continue;D[j]=d;L[j]=L[i]+p;S[j]=(k+4)%8;(files[floor(d/q)]??=[]).push(j)}}
   return this.pret}
  // La case d'où l'on part, si un chemin en part.
  depart(x,z,r=3){return pres(this.G,x,z,r,c=>this.D[c]<Infinity)}
  metres(x,z){const c=this.depart(x,z);return c<0?null:this.L[c]}
  // Le chemin depuis un point, sur m mètres au plus : [[x,z]…], vide si l'on n'en connaît pas.
  suite(x,z,m=1e9){
   const {G,S,L}=this;let c=this.depart(x,z);if(c<0)return [];const l=[lieuDe(G,c)],l0=L[c];while(S[c]!==255&&l0-L[c]<m&&l.length<4000){const [u,v]=V8[S[c]];c+=v*G.w+u;l.push(lieuDe(G,c))}return l}
  // Le point le plus loin sur le chemin qu'on rejoint tout droit : c'est vers lui qu'on marche, sans zigzag de case en case.
  viser(x,z,loin=6){
   const l=this.suite(x,z,loin);if(!l.length)return null;let p=l[min(1,l.length-1)];const K0=max(...l.map(([a,b])=>this.G.K[case_(this.G,a,b)]))+.05;for(let i=l.length-1;i>1;i--)if(droit(this.G,l[0],l[i],K0)){p=l[i];break}return p}
 }
 // Peut-on aller de a à b sans dévier, ni passer par un sol plus cher que kmax ?
 function droit(G,a,b,kmax=1e9){
  const n=max(1,ceil(hypot(b[0]-a[0],b[1]-a[1])/G.q*1.5));let c=case_(G,...a);
  for(let i=1;i<=n;i++){const j=case_(G,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);if(j===c)continue;if(j<0)return false;const u=j%G.w-c%G.w,v=floor(j/G.w)-floor(c/G.w),k=V8.findIndex(q=>q[0]===u&&q[1]===v);if(k<0||!(G.M[c]>>k&1)||G.K[j]>kmax)return false;c=j}
  return true}
 // Le champ qui mène à un point d'un lieu. Les huit derniers restent en mémoire : les trajets habituels ne se recalculent pas.
 function vers(id,x,z,p){
  const G=grille(id);if(!G)return null;let but=pres(G,x,z,5);if(but<0)but=pres(G,x,z,16);if(but<0)return null;const clos=(FERMES[id]||[]).filter(f=>!p?.drapeaux[f[3]]),cle=id+but+clos.map(f=>f[3]);
  let C=champs.get(cle);if(C)champs.delete(cle);else{const murs=clos.length?new Set():null;if(murs)for(const [a,b,r] of clos)for(let i=-r;i<=r;i+=.5)for(let j=-r;j<=r;j+=.5)if(hypot(i,j)<=r){const c=case_(G,a+i,b+j);if(c>=0)murs.add(c)}C=new Champ(G,but,murs)}
  champs.set(cle,C);if(champs.size>8)champs.delete(champs.keys().next().value);return C}
 // Où apparaître près d'un endroit : à quelques pas, sur du dégagé, de préférence sur un trottoir ou une allée.
 function abord(id,x,z){const G=grille(id),C=G&&vers(id,x,z,recit.P);if(!C)return null;C.avancer();let best=null,low=1e9;for(let i=0;i<C.D.length;i++){const m=C.L[i];if(C.D[i]===Infinity||m<4||m>11||G.M[i]!==255)continue;const k=G.K[i]*6+abs(m-6);if(k<low){low=k;best=i}}if(best==null)best=C.but;const [a,b]=lieuDe(G,best);return {x:a,z:b,dir:Math.atan2(-(z-b),x-a)}}
 return {abord,vers,grille,droit,pres,lieuDe,FERMES,oublier(){champs.clear()},get champs(){return champs}};
})();
