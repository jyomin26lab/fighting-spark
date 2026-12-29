'use strict';
// HISTOIRE, LES GABARITS. Ce que partagent tous les habits peints du mode Histoire : la liste des pièces d'une fiche et les anneaux dont on taille une coque ou une étoffe.
// Repère : buste face à +z, y vers le haut.
const corps=(()=>{
 const {sin,cos,PI,abs,sign}=Math,TAU=PI*2;
 // L'ordre est enregistré dans les sauvegardes : on ajoute à la fin, on ne déplace rien.
 const LOWS=['short','pantalon','jogging','jupe','bermuda','cargo'],TOPS=['tee','capuche','sport','chemise','debardeur','raye','bombers','uniforme','kimono','technique','teddy','basket','rugby','surchemise'],SHOES=['basses','montantes','bottines','course','sandales'];
 const EXTRAS=['rien','lunettes','rondes','casquette','bandeau','casque','barrettes','echarpe','bonnet','visiere','nageur'];
 // Une fiche nomme une pièce, ou donne son numéro.
 const nom=(l,v)=>typeof v==='number'?l[v]:v;

 // Un point d'un anneau [hauteur, demi-largeur, avant, arrière, décalage x, décalage z], vers l'angle a (0 devant).
 const pui=(v,k)=>sign(v)*abs(v)**k;
 const point=([y,w,av=w,ar=av,cx=0,cz=0],a)=>{const c=cos(a);return [cx+w*pui(sin(a),.88),y,cz+(c>0?av:ar)*pui(c,.88)]};
 // Une coque ouverte devant (manteau, veste déboutonnée), avec sa doublure et l'épaisseur du bord. ouvre[j] : demi-angle de l'ouverture à ce rang ; colonnes() donne les mêmes
 // colonnes à l'étoffe qui la prolonge, pour qu'aucune couture ne se voie.
 const colonnes=(n,a)=>Array.from({length:n},(_,i)=>a+(TAU-2*a)*i/(n-1));
 function coque(F,rangs,ouvre,col,dedans,{n=13,ep=.022,lisere=null}={}){
  const P=rangs.map((r,j)=>colonnes(n,ouvre[j]).map(a=>point(r,a))),Q=rangs.map(([y,w,av,ar,cx,cz],j)=>colonnes(n,ouvre[j]).map(a=>point([y,w-ep,av-ep,(ar??av)-ep,cx,cz],a))),at=typeof col==='function'?col:()=>col;
  for(let j=1;j<P.length;j++){for(let i=0;i<n-1;i++){const c=at(i,j);F(P[j-1][i],P[j-1][i+1],P[j][i],c);F(P[j][i],P[j-1][i+1],P[j][i+1],c);F(Q[j-1][i+1],Q[j-1][i],Q[j][i],dedans);F(Q[j-1][i+1],Q[j][i],Q[j][i+1],dedans)}
   const b=lisere??at(0,j),f=lisere??at(n-2,j);F(Q[j-1][0],P[j-1][0],Q[j][0],b);F(Q[j][0],P[j-1][0],P[j][0],b);F(P[j-1][n-1],Q[j-1][n-1],P[j][n-1],f);F(P[j][n-1],Q[j-1][n-1],Q[j][n-1],f)}
  const J=P.length-1;for(let i=0;i<n-1;i++){F(P[J][i],P[J][i+1],Q[J][i],at(i,J));F(Q[J][i],P[J][i+1],Q[J][i+1],at(i,J));F(P[0][i+1],P[0][i],Q[0][i],at(i,1));F(P[0][i+1],Q[0][i],Q[0][i+1],at(i,1))}
 }
 return {TOPS,LOWS,SHOES,EXTRAS,nom,point,colonnes,coque};
})();
