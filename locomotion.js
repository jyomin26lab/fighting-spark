'use strict';
// LA LOCOMOTION. Un seul moteur pour tous ceux qui marchent ou courent : héros, habitants, amis, passants, combattants. Rien ici ne connaît Three.js.
// Unités du gabarit : jambe 1,122 (deux os de 0,561), bassin debout à 1,2, cheville à 0,119. Un corps réel se ramène à ces unités par sa longueur (`long`,
// en unités du monde par unité du gabarit). u : cycle complet, de 0 à 1 ; u = 0, la jambe gauche touche le sol ; u = 0,5, la droite.
// Une foulée se lit ainsi : appui (le pied reste où il s'est posé), poussée sur la pointe, suspension, retour du talon vers la fesse, genou lancé, contact.
const locomotion=(()=>{
 const {sin,cos,PI,max,min,abs,sqrt,acos,atan2,hypot,floor}=Math,TAU=PI*2,D2R=PI/180;
 const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),frac=x=>x-floor(x),wrap=a=>atan2(sin(a),cos(a));
 const OS=.561,JAMBE=2*OS,CHEVILLE=.119,PLANTE=.2,BRAS=.426,DEBOUT=1.2;

 // ── Les allures. Chaque retour de jambe est décrit par ses poses clés : [moment du retour, cuisse, genou, cheville], en degrés.
 //    cuisse : + devant ; genou : pli ; cheville : + pointe relevée par rapport au tibia. Le départ et l'arrivée viennent de l'appui lui-même.
 // C : longueur du cycle = C[0] + C[1] × vitesse, au plus C[2]. appui : distance parcourue pied posé ; devant : part de cet appui située devant le bassin.
 // bassin : hauteur moyenne ; houle : demi-oscillation ; bas, haut : moments du pas où il est le plus bas, le plus haut. pointe : angle du pied quand il quitte le sol ; talon : pointe levée au contact.
 // bras : [devant, derrière] depuis l'épaule ; coude : [bras devant, au passage, bras derrière].
 const ALLURES={
  marche:{C:[1.36,.26,2.3],appui:1.1,duree:.57,devant:.44,bassin:1.17,houle:.024,bas:.08,haut:.58,pointe:46,talon:16,
   retour:[[.16,-16,44,-10],[.36,4,62,-4],[.58,22,50,0],[.8,29,22,3],[.93,26,9,5]],
   buste:3,torsion:5,hanche:5,bras:[20,-20],coude:[26,18,12],ecart:.09,tete:0},
  footing:{C:[1.75,.27,3.3],appui:1,duree:0,devant:.38,bassin:1.14,houle:.048,bas:.2,haut:.72,pointe:50,talon:3,
   retour:[[.16,-20,58,-22],[.38,6,96,-12],[.6,36,92,-4],[.8,47,60,0],[.93,38,36,0]],
   buste:9,torsion:9,hanche:7,bras:[30,-36],coude:[96,84,74],ecart:.07,tete:.02},
  course:{C:[2.35,.23,4.9],appui:1.1,duree:0,devant:.36,bassin:1.14,houle:.062,bas:.13,haut:.68,pointe:56,talon:0,
   retour:[[.16,-31,52,-30],[.36,-4,112,-24],[.57,42,124,-8],[.79,67,82,0],[.92,53,46,2]],
   buste:17,torsion:15,hanche:10,bras:[38,-56],coude:[102,88,78],ecart:.055,tete:.05},
  sprint:{C:[2.7,.21,5.7],appui:1.14,duree:0,devant:.33,bassin:1.135,houle:.066,bas:.11,haut:.66,pointe:60,talon:0,
   retour:[[.15,-34,54,-34],[.34,-6,120,-26],[.55,46,132,-8],[.78,78,90,0],[.92,60,50,2]],
   buste:23,torsion:18,hanche:12,bras:[48,-66],coude:[106,88,74],ecart:.045,tete:.07}
 };
 // Vitesse (gabarits par seconde) où l'on quitte une allure pour la suivante : début et fin du fondu. pose : ceux qui marchent sans se presser résistent plus longtemps au trot.
 const SEUILS=[[3.5,4.5],[5.6,8.4],[11,14]],POSE=[[5.2,6.2],[6.4,8.6],[11,14]];
 const melange=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const o={};for(const n in a)o[n]=typeof a[n]==='number'?mix(a[n],b[n],k):a[n].map((x,i)=>typeof x==='number'?mix(x,b[n][i],k):x.map((y,j)=>mix(y,b[n][i][j],k)));return o};
 function allure(v,pose){const S=pose?POSE:SEUILS,k=i=>clamp((v-S[i][0])/(S[i][1]-S[i][0]));let A=melange(ALLURES.marche,ALLURES.footing,ease(k(0)));A=melange(A,ALLURES.course,ease(k(1)));return melange(A,ALLURES.sprint,ease(k(2)))}

 // ── Les profils : ce que chacun change à la foulée commune. 1 ou 0 : rien.
 // foulee longueur du cycle · appui durée de contact · buste degrés ajoutés · bras amplitude · coude degrés · genou montée · talon retour · hanche, epaule rotations · rebond · lateral balancement
 // bas centre de gravité (abaissé) · virage inclinaison · inertie sac et cheveux · ecart écartement des pieds · garde mains qui restent hautes · boite asymétrie
 const BASE={foulee:1,appui:1,buste:0,bras:1,coude:0,genou:1,talon:1,hanche:1,epaule:1,rebond:1,lateral:1,bas:0,virage:1,inertie:1,ecart:1,garde:0,boite:0};
 const PROFILS={
  heros:{buste:1,bras:1.08,genou:1.05,rebond:1.12,talon:1.04},
  ren:{foulee:1.05,rebond:1.45,bras:.95,coude:-8,genou:1.08,epaule:1.2,lateral:1.3},
  mei:{buste:-3,bas:.03,rebond:.65,bras:.82,epaule:.75,lateral:.5},
  kai:{buste:3,rebond:.6,bras:.95,coude:6,epaule:.7,lateral:.4,foulee:1.03},
  kanda:{foulee:.92,buste:4,bras:.8,coude:12,genou:.88,talon:.9,lateral:1.5},
  maman:{foulee:.95,buste:-4,bras:.75,genou:.88,rebond:.8},
  leger:{rebond:1.25,genou:1.04,foulee:.96},trapu:{foulee:.94,bas:.02,rebond:.8,appui:1.08,lateral:1.5,genou:.94,ecart:1.3},grand:{foulee:1.05,bras:.92,rebond:.92},
  // Combattants, dans l'ordre de la liste.
  0:{foulee:1.07,rebond:1.35,bras:1.12,genou:1.06,epaule:1.2},
  1:{buste:-4,rebond:.6,appui:1.08,bras:.7,garde:.35,bas:.02,epaule:.6,lateral:.4},
  2:{foulee:.97,genou:1.1,talon:1.08,rebond:1.05,buste:2,bras:1.05},
  3:{buste:8,bas:.035,appui:1.12,rebond:1.15,bras:.9,genou:.96,lateral:1.8,ecart:1.5},
  4:{rebond:1.3,epaule:1.6,hanche:1.7,lateral:1.8,bras:1.1,coude:-14,buste:-2},
  5:{foulee:.86,bas:.05,rebond:.5,bras:.75,garde:.45,buste:5,genou:1.02,epaule:.6,lateral:.3},
  6:{foulee:.95,rebond:1.2,garde:.55,buste:-3,bras:.8,epaule:.7},
  7:{foulee:1.05,epaule:1.55,buste:8,bras:1.05,rebond:.85,lateral:1.2},
  8:{foulee:1.04,buste:4,bras:.72,rebond:.65,genou:.9,talon:.88,epaule:.7,lateral:.4},
  // Venus : un défilé qui court. Buste droit, un pied presque devant l'autre, hanches franches, mains légères.
  9:{foulee:1.02,buste:-3,bras:.82,rebond:1.15,genou:1,hanche:1.6,epaule:.9,lateral:.8,ecart:.55,coude:-8,talon:1.04},
  // Alessia : une lancière. Longue foulée rasante, le buste engagé, la hanche qui porte le pinceau ne bouge presque pas.
  10:{foulee:1.05,buste:5,bras:.8,rebond:.8,genou:.96,hanche:1.2,epaule:.7,lateral:.7,talon:1.02}
 };
 const CLES=Object.keys(BASE),connus=new Map();
 const profil=p=>{if(p&&typeof p==='object')return {...BASE,...p};if(!connus.has(p))connus.set(p,{...BASE,...PROFILS[p]});return connus.get(p)};
 // Un passant sans profil : de petites différences, toujours les mêmes pour lui. corps : silhouette de sa fiche.
 function variante(graine,corps,adulte){const n=i=>{const v=sin(graine*91.7+i*47.3)*4371.3;return frac(v)*2-1},c=PROFILS[{rond:'trapu',costaud:'trapu',elance:'grand',fin:'leger'}[corps]]||{},P={...BASE,...c};
  P.foulee*=1+.05*n(1);P.rebond*=1+.2*n(2);P.bras*=1+.15*n(3);P.genou*=1+.05*n(4);P.epaule*=1+.25*n(5);P.lateral*=1+.3*n(6);P.buste+=2.5*n(7)-(adulte?1.5:0);P.coude+=8*n(8);return P}

 // ── Courbes. Hermite à pas inégaux : passe par les clés sans à-coup de vitesse.
 const hermite=(a,b,ma,mb,h,k)=>{const q=k*k,c=q*k;return (2*c-3*q+1)*a+(c-2*q+k)*h*ma+(3*q-2*c)*b+(c-q)*h*mb};
 function courbe(T,V,m0,m1,t){let i=0;const n=T.length;while(i<n-2&&t>T[i+1])i++;const pente=j=>j===0?m0:j===n-1?m1:(()=>{const a=T[j]-T[j-1],b=T[j+1]-T[j],p=(V[j]-V[j-1])/a,q=(V[j+1]-V[j])/b;return p*q<=0?0:(p*b+q*a)/(a+b)})();return hermite(V[i],V[i+1],pente(i),pente(i+1),T[i+1]-T[i],(t-T[i])/(T[i+1]-T[i]))}
 function boucle(T,V,t){const n=T.length;t=frac(t);const X=[T[n-1]-1,...T,T[0]+1,T[1]+1],Y=[V[n-1],...V,V[0],V[1]];if(t<T[0]){X.unshift(T[n-2]-1);Y.unshift(V[n-2])}return courbe(X,Y,0,0,t)}
 const houle=(p,bas,haut)=>{p=frac(p-bas);const m=haut-bas;return p<m?-cos(PI*p/m):cos(PI*(p-m)/(1-m))};

 // Un genou se ferme au plus à 135°, sans buter.
 const plie=b=>max(.05,b<1.95?b:1.95+.4*Math.tanh((b-1.95)/.4));
 // ── La jambe. angles() : cuisse et genou qui mènent la cheville à (dx, dy) du bassin ; cheville() : l'inverse.
 const angles=(dx,dy)=>{const d=min(JAMBE*.9995,hypot(dx,dy)),pli=2*acos(d/JAMBE);return [atan2(dx,-dy)+pli/2,pli]};
 const cheville=(a,b)=>[OS*(sin(a)+sin(a-b)),-OS*(cos(a)+cos(a-b))];

 // Les mesures d'une foulée à cette vitesse : cycle C, part d'appui D, avant A et arrière B de l'appui.
 function mesures(v,P=BASE,o={}){
  let G=o.G||allure(v,o.pose),C=min(G.C[2],G.C[0]+G.C[1]*v)*P.foulee*(o.court??1),appui=max(G.appui*P.appui*min(1,(o.court??1)*1.12)*min(1,.4+v/3),min(G.duree*C,1.2)); // marcher : toujours un pied au sol
  // La jambe arrière garde un genou souple : l'appui finit avant qu'elle soit tendue.
  const p=G.pointe*D2R,h=G.bassin-P.bas+.3*G.houle*P.rebond-CHEVILLE-PLANTE*sin(p);appui=min(appui,(sqrt(1.09*1.09-h*h)+PLANTE*(1-cos(p))-.02)/(1-G.devant));
  return {G,C,D:appui/C,A:appui*G.devant,B:appui*(1-G.devant),appui};
 }
 const cycle=(v,P,o)=>mesures(v,P,o).C;

 // ── LA POSE. u : phase, v : vitesse (gabarits par seconde), P : profil. o : pousse (accélération −1…1), pente (montée +), niveaux (hauteur du sol sous chaque pied), court (foulée raccourcie).
 function poser(u,v,P=BASE,o={}){
  const M=o.M||mesures(v,P,o),{G,D,A,appui}=M,pousse=o.pousse||0,pente=clamp(o.pente||0,-.6,.6),monte=max(0,pente),descend=max(0,-pente);
  const R=G.retour,T=[0,...R.map(r=>r[0]),1],genou=P.genou*(1+.5*monte)*(1+.1*max(0,pousse)),x=.02+.05*max(0,pousse);
  const hauteur=w=>G.bassin-P.bas-.05*max(0,pousse)-.05*max(0,-pousse)-.05*abs(pente)+G.houle*P.rebond*houle(frac(w)*2,G.bas,G.haut);
  // Pied posé : la plante ne bouge plus, seul le talon se lève.
  const pose=(s,w)=>{const p=G.pointe*D2R*ease(clamp((s-.42)/.58)),t=G.talon*D2R*(1-ease(clamp(s/.2)));return {x:A-s*appui+PLANTE*(1-cos(p)),y:CHEVILLE+PLANTE*sin(p)+.12*sin(t),p:t-p,h:hauteur(w)}};
  const plis=(s,w)=>{const q=pose(s,w);return angles(q.x-x,q.y-q.h)};
  const pieds=[],orteils=[],contacts=[],phases=[],genoux=[];
  for(let i=0;i<2;i++){
   const w=frac(u+i*.5),boite=i?1+P.boite:1-P.boite,niveau=o.niveaux?.[i]||0;
   if(w<D){const q=pose(w/D,u);pieds.push([q.x,q.y+niveau,0]);orteils.push(q.p);contacts.push(true);phases.push(w/D);genoux.push(angles(q.x-x,q.y-q.h))}
   else{
    const k=(w-D)/(1-D),e=.004,t0=plis(1,u-w+D),t1=plis(0,u-w+1),d0=plis(1-e/D,u-w+D-e),d1=plis(e/D,u-w+1+e),L=1-D;
    const lire=(j,f)=>courbe(T,[t0[j],...R.map(f),t1[j]],max(-1.4,(t0[j]-d0[j])/e*L),(d1[j]-t1[j])/e*L,k);
    const a=lire(0,r=>r[1]*D2R*(r[1]>0?genou*boite:1)),b=plie(lire(1,r=>r[2]*D2R*(r[2]>90?P.talon:1))),[dx,dy]=cheville(a,b);
    // Le pied prolonge le tibia, la cheville fait le reste.
    const p0=-G.pointe*D2R-(t0[0]-t0[1]),p1=G.talon*D2R-(t1[0]-t1[1]),c=courbe(T,[p0,...R.map(r=>r[3]*D2R),p1],0,0,k);
    pieds.push([x+dx,max(CHEVILLE,hauteur(u)+dy)+niveau,0]);orteils.push(a-b+c);contacts.push(false);phases.push(k);genoux.push([a,b]);
   }
   const s=i?1:-1;pieds[i][2]=s*G.ecart*P.ecart*(1+.4*sin(PI*(contacts[i]?0:phases[i])));
  }
  let y=hauteur(u);
  // Une jambe posée ne s'étire jamais : si le bassin est trop haut pour elle, il descend.
  for(let i=0;i<2;i++)if(contacts[i]){const dx=pieds[i][0]-x,h=pieds[i][1]+sqrt(max(0,1.119*1.119-dx*dx));if(y>h)y=h}
  // Buste : penché depuis les chevilles, tassé à l'impact, épaules à l'opposé du bassin.
  const pas=frac(u*2),choc=sin(PI*min(1,pas/min(1,2*D)))*G.houle*3.2;
  const lean=(G.buste+P.buste*min(1,v/5)+11*max(0,pousse)-20*max(0,-pousse)+20*monte-14*descend)*D2R+choc*.16;
  const tour=-G.torsion*P.epaule*D2R*cos(TAU*(u-.45)),bassin=G.hanche*P.hanche*D2R*cos(TAU*(u-.44));
  const mains=[];for(let i=0;i<2;i++){
   const w=frac(u+i*.5),amp=P.bras*(1+.18*max(0,pousse)),av=G.bras[0]*amp,ar=G.bras[1]*amp,s=i?1:-1;
   let a=boucle([.2,.45,.7,.95],[mix(ar,av,.56),av,mix(ar,av,.42),ar],w)*D2R,c=(boucle([.24,.5,.76,.99],[G.coude[1],G.coude[0],G.coude[1],G.coude[2]],w)+P.coude*min(1,v/5))*D2R;
   if(M.part){const levier=j=>boucle(M.leviers.map(l=>l[0]),M.leviers.map(l=>l[j]*D2R),w);a=mix(a,levier(1),M.part);c=mix(c,levier(2),M.part)}
   // Dans le repère du buste : l'épaule balance, l'avant-bras suit avec un léger retard, la main avant rentre vers le sternum.
   const dedans=clamp(sin(a)*.55+.12)*.17,X=BRAS*(sin(a)+sin(a+c)),Y=.564-BRAS*(cos(a)+cos(a+c)),Z=s*(.314+.11-dedans*(.4+.6*min(1,c)));
   mains.push(P.garde?[mix(X,.52,P.garde),mix(Y,.5,P.garde),mix(Z,s*.2,P.garde)]:[X,Y,Z]);
  }
  // Du repère du buste (devant, haut, droite) au monde du gabarit.
  const yaw=PI/2+tour,cl=cos(lean),sl=sin(lean),dt=tour;
  const hands=mains.map(([X,Y,Z])=>{const a=X*cos(dt)+Z*sin(dt),z=Z*cos(dt)-X*sin(dt);return [x+a*cl+Y*sl,y+Y*cl-a*sl,z]});
  return {x,y,lean,yaw,turnHead:PI/2+tour*.12,headTilt:G.tete+lean*.3-(o.regard||0),hands,feet:pieds,toe:orteils,contacts,phases,genoux,bassin,lateral:-.03*P.lateral*min(1,v/5)*cos(TAU*(u-D/2)),M};
 }
 // La même pose, au format des gestes de l'histoire (voir gestes.js).
 const vecteur=q=>[q.x,q.y,q.lean,q.yaw,q.turnHead,q.headTilt,...q.hands[0],...q.hands[1],...q.feet[0],...q.feet[1],...q.toe,.1,-1,.06,0,0,0];

 // ── LE MENEUR. Suit un corps à soixante pas par seconde : sa phase avance de la distance vraiment parcourue, ses pieds restent où ils se posent, son poids réagit.
 class Allure{
  // corps : sa morphologie (athletes.js).
  constructor(long,P,{height=1,pelvis=1,width=1,thigh=1,calf=1,legSide=[1,1]}={}){Object.assign(this,{long,P,corps:{height,pelvis,width,legK:legSide.map(l=>(thigh+calf)/2*l)},u:0,v:0,k:0,fait:0,pousse:0,penche:0,vire:0,pente:0,pivot:0,frein:0,freinV:0,pic:0,y:null,
   pieds:[0,1].map(()=>({pose:false,x:0,z:0,ex:0,ez:0,s0:0,s1:0})),out:null,appuis:[]})}
  // Pied du gabarit ↔ monde, avec les hanches et les jambes de ce corps.
  repere(i,b,q){const s=i?1:-1,{pelvis,width,legK,height}=this.corps,g=b.K*height,hx=q.x-s*.094*pelvis,h0=q.x-s*.094,hz=s*.137*width*pelvis,z0=s*.137,c=cos(b.turn),n=sin(b.turn),l=legK[i];
   return {vers:([x,,z])=>{const X=(hx+(x-h0)*l)*g,Z=(hz+(z-z0)*l)*g;return [b.x+X*c+Z*n,b.z-X*n+Z*c]},de:(wx,wz)=>{const dx=wx-b.x,dz=wz-b.z,X=dx*c-dz*n,Z=dx*n+dz*c;return [(X/g-hx)/l+h0,(Z/g-hz)/l+z0]}}}
  // b : {x, y, z, turn, dir, K, d (distance parcourue), sol(x, z) facultatif, pose (marcheur posé), veut (vitesse demandée)}
  pas(b){
   // Posé ailleurs par le récit : les anciens appuis ne comptent plus.
   if(this.x!=null&&hypot(b.x-this.x,b.z-this.z)>b.d+.6){for(const f of this.pieds)Object.assign(f,{pose:false,ex:0,ez:0,n:0});this.y=null;this.v=this.k=this.fait=this.frein=this.pic=this.penche=0}
   this.x=b.x;this.z=b.z;
   const vt=b.d*60/this.long,avant=this.v,bouge=vt>.28;this.appuis.length=0;this.choc=0; // choc : vitesse d'un appui violent, ce pas-ci (freinage, demi-tour ; négatif au lancement)
   this.v+=(vt-this.v)*(vt>this.v?.3:.34);if(vt<.05&&this.v<.12)this.v=0;
   const acc=(this.v-avant)*60;
   // Départ : la jambe arrière pousse dès la première image, les deux premières foulées sont courtes.
   if(bouge&&this.k<.05&&!this.fait){this.gauche=!this.gauche;this.v=max(this.v,vt*.5);const M=mesures(max(this.v,1.2),this.P,{pose:b.pose,court:.6});this.u=frac((this.gauche?0:.5)+M.D*.62);this.y=this.y??b.y}
   if(bouge){if(this.fait<1.2&&this.fait+b.d/this.long>=1.2)this.choc=-vt;this.fait+=b.d/this.long}else if(this.v<.3)this.fait=0;
   this.k=bouge?min(1,this.k+.17):max(0,this.k-(.09+.1*(this.v<.5)));
   this.pousse+=(clamp(acc/(acc>0?26:60),-1,1)-this.pousse)*(abs(acc)>4?.4:.12);
   // Arrêt : le poids part devant, un pied se plante, le corps se rassied. Plus il allait vite, plus cela se voit.
   if(bouge&&acc>=-6)this.pic=mix(this.pic,this.v,.2);
   if(!this.frein&&this.pic>1.2&&acc<-9&&vt<this.pic*.55&&this.k>.2){this.frein=1;this.choc=this.freinV=this.pic;this.freinPied=frac(this.u)<.5?1:0;this.pic=0}
   if(this.frein){this.frein-=1/(9+1.5*min(12,this.freinV));if(this.frein<0||bouge&&acc>4)this.frein=0}
   // Virage : on se penche vers l'intérieur ; demi-tour : on se tasse sur un appui avant de repartir.
   const reste=wrap(b.dir-b.turn),taux=wrap(b.turn-(this.turn??b.turn))*60;this.turn=b.turn;
   this.penche+=(clamp(taux*this.v*.0085*this.P.virage,-.34,.34)*min(1,this.v/4)-this.penche)*.16;this.vire+=(clamp(reste,-.9,.9)-this.vire)*.24;
   if(bouge&&abs(reste)>1.7&&this.v>3){if(!this.pivot)this.choc=this.v;this.pivot=1}else this.pivot=max(0,this.pivot-.07);
   const court=mix(.58,1,ease(clamp(this.fait/5)))*(1-.18*max(0,this.pente)),M=mesures(max(this.v,.6),this.P,{pose:b.pose,court});
   this.u=frac(this.u+b.d/this.long/M.C);
   // Hauteur vue : une marche d'escalier se gravit, elle ne téléporte pas.
   this.y=this.y==null||abs(b.y-this.y)>1.4?b.y:this.y+(b.y-this.y)*(this.v>.3?.24:.4);
   if(b.sol&&this.v>.5){const c=cos(b.dir)*.7,s=-sin(b.dir)*.7;this.pente+=(clamp((b.sol(b.x+c,b.z+s)-b.sol(b.x-c,b.z-s))/1.4,-.6,.6)-this.pente)*.1}else this.pente*=.9;
   const q=poser(this.u,this.v,this.P,{M,pousse:this.pousse,pente:this.pente});
   if(this.k>0)for(let i=0;i<2;i++){
    const f=this.pieds[i],r=this.repere(i,b,q),nom=q.feet[i],c=q.contacts[i]&&this.k>.3;
    if(c&&!f.pose){const w=r.vers([nom[0]+f.ex,0,nom[2]+f.ez]);f.x=w[0];f.z=w[1];f.s0=f.s1=b.sol?b.sol(f.x,f.z):b.y;if(this.v>.6)this.appuis.push(i)}
    if(c){const l=r.de(f.x,f.z);f.ex=l[0]-nom[0];f.ez=l[1]-nom[2];
     // Trop loin de sa place (demi-tour, poussée) : le pied lâche et se repose.
     const e=hypot(f.ex,f.ez);if(e>.42){f.ex*=.42/e;f.ez*=.42/e;const w=r.vers([nom[0]+f.ex,0,nom[2]+f.ez]);f.x=w[0];f.z=w[1]}}
    else{f.ex*=.86;f.ez*=.86;if(b.sol&&q.phases[i]<.8&&!q.contacts[i]){const t=(1-q.phases[i])*(1-M.D)*M.C*this.long+M.A*this.long;f.s1=b.sol(b.x+cos(b.dir)*t,b.z-sin(b.dir)*t)}}
    f.pose=c;nom[0]+=f.ex;nom[2]+=f.ez;
    const n=(c||q.contacts[i]?f.s0:mix(f.s0,f.s1,ease(clamp(q.phases[i]*1.25)))+abs(f.s1-f.s0)*.55*sin(PI*q.phases[i]))-this.y;
    if(!c&&!q.contacts[i]&&q.phases[i]>.97)f.s0=f.s1;f.n=clamp(b.sol?n/this.long:0,-.5,.6);nom[1]+=f.n;
   }
   // Un appui plus bas que le corps fait descendre le bassin : la jambe ne s'allonge pas.
   for(let i=0;i<2;i++)if(q.contacts[i]){const h=q.feet[i][1]+sqrt(max(0,1.119*1.119-(q.feet[i][0]-q.x)**2));if(q.y>h){const e=q.y-h;q.y-=e;for(const m of q.hands)m[1]-=e}}
   if(this.pivot){const e=ease(this.pivot);q.y-=.1*e;q.lean-=.12*e;for(const m of q.hands){m[1]-=.06*e;m[2]*=1+.35*e}}
   q.turnHead-=this.vire*.5;q.yaw-=this.vire*.22;
   this.out=q;return q}
  // La pose finale : la foulée fondue dans l'attitude de repos (v, format des gestes), avec le freinage entre les deux.
  fondre(repos){
   const w=repos.slice(),f=this.frein,q=this.out;
   if(f){const F=clamp(this.freinV/11),e=ease(clamp((1-f)*4.5))*ease(clamp(f*1.7))*(.25+.75*F),i=this.freinPied,j=1-i,B=repos.slice();
    B[0]=-.05-.1*F;B[1]=1.17-.14*F;B[2]=.04-.2*F;B[5]=.06*F;for(const [n,a] of [[6,-.62],[9,.62]]){B[n]=.2+.22*F;B[n+1]=1.12+.3*F;B[n+2]=a}
    for(const [n,m] of [[12,0],[15,1]]){const s=m?1:-1,av=m===i;B[n]=av?.2+.36*F:-.16-.12*F;B[n+1]=.119;B[n+2]=s*.2}B[18+i]=.0;
    for(let n=0;n<20;n++)w[n]=mix(w[n],B[n],e)}
   if(this.k&&q){const k=ease(this.k),z=vecteur(q);for(let n=0;n<w.length;n++)w[n]=mix(w[n],z[n],k)}
   return w}
  get niveau(){return this.k*min(0,...this.pieds.map(f=>f.n||0))*this.long}
 }

 // Cycle de course des combattants, en unités du monde : fixe, car leur phase se lit dans la distance courue (p.travelled), qu'un ralenti ou une reprise doit pouvoir relire.
 const COMBAT=[5.6,5.2,5.1,4.3,5.3,2.9,4.4,5.1,4.4,4.7,4.8];
 // ── Les courses dessinées : une allure propre à un combattant, relevée sur sa planche. Elle remplace la foulée commune dès qu'il court vraiment ; plus lent, il trotte comme les autres.
 // Mêmes champs qu'une allure, plus leviers : la même main sur un cycle, [moment, bras depuis l'épaule, pli du coude] ; 0, le pied du même côté touche le sol.
 const DESSINEES={
  // Aya : contact talon loin devant, grand amorti, longue poussée sur la pointe, vol en grand écart. Retour : vol, contact, amorti, poussée, vol opposé.
  1:{C:[2.35,.23,4.9],appui:1.42,duree:0,devant:.42,bassin:1.05,houle:.14,bas:.2,haut:.83,pointe:65,talon:33,
   retour:[[.13,-13,96,-24],[.26,-3,127,-14],[.41,42,132,-12],[.74,88,120,-30],[.87,85,68,1]],
   buste:17,torsion:10,hanche:10,bras:[50,-62],coude:[122,79,55],ecart:.055,tete:.05,
   leviers:[[0,-62,62],[.1,-34,79],[.32,48,116],[.41,42,112],[.5,38,116],[.6,22,116],[.82,-42,50],[.91,-52,50]]}
 };
 const course=(id,vitesse,long)=>{
  const propre=DESSINEES[id],part=propre?ease(clamp((vitesse-5.6)/1.4)):0,P=melange(profil(id),BASE,part),M=mesures(vitesse,P,{G:melange(allure(vitesse),propre,part)});
  M.C=COMBAT[id]/long;M.D=min(.42,M.appui/M.C);return Object.assign(M,{P,part,leviers:propre?.leviers})};

 // ── Mouvement secondaire : une masse amortie accrochée à un point du corps. Ce qu'elle a de retard sur lui, dans le monde, est le déplacement du sac ou des mèches.
 // raideur en 1/s², amorti en 1/s, air : ce que la vitesse couche en arrière, borne : retard maximal.
 class Ressort{
  constructor({raideur=260,amorti=17,air=.004,borne=.12}={}){Object.assign(this,{raideur,amorti,air,borne,p:null,v:[0,0,0],d:[0,0,0],t:null})}
  suivre(x,y,z,t){
   const n=[x,y,z],dt=this.t==null?0:t-this.t;
   // Écran plus rapide que le jeu : le corps n'a pas encore bougé, l'image suivante comptera le temps des deux.
   if(this.p&&dt>=0&&dt<.0165&&x===this.a[0]&&y===this.a[1]&&z===this.a[2])return this.d;
   this.t=t;
   if(!this.p||dt<0||dt>.25||hypot(x-this.a[0],y-this.a[1],z-this.a[2])>1.5){this.p=n.slice();this.a=n;this.v=[0,0,0];return this.d=[0,0,0]}
   if(dt<=0)return this.d;
   // Des sous-pas égaux : le même balancement à 30 comme à 144 images par seconde.
   const N=max(1,Math.ceil(dt*240)),h=dt/N,A=this.a;
   for(let j=1;j<=N;j++)for(let i=0;i<3;i++){const c=mix(A[i],n[i],j/N),va=(n[i]-A[i])/dt;this.v[i]+=((c-this.p[i])*this.raideur-(this.v[i]-va)*this.amorti-va*this.air*this.raideur)*h;this.p[i]+=this.v[i]*h}
   this.a=n;const d=this.p.map((v,i)=>v-n[i]),l=hypot(...d);if(l>this.borne){const k=this.borne/l;for(let i=0;i<3;i++){d[i]*=k;this.p[i]=n[i]+d[i]}}
   return this.d=d}
 }
 return {COMBAT,course,ALLURES,BASE,PROFILS,CLES,JAMBE,CHEVILLE,DEBOUT,allure,profil,variante,mesures,cycle,poser,vecteur,Allure,Ressort,clamp,mix,ease,frac};
})();
if(typeof module!=='undefined')module.exports=globalThis.locomotion=locomotion;
