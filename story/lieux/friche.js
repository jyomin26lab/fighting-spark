'use strict';
// HISTOIRE, LA FRICHE. Le centre d'entraînement du Groupe de Hikari, fermé depuis l'an 12. On y a appris à des centaines d'enfants à tomber. Quelqu'un l'a rouvert sans allumer les grandes lampes.
// Devant, ce qui reste de l'ancien temps. Au fond, ce que « eux » ont apporté : tout est propre, rangé, étiqueté. C'est ce qui fait peur.
const friche=(()=>{
 const {F,salle,dedans}=interieurs,{shade,noise,lieu}=monde,{sin,cos,PI,floor}=Math,S=-PI/2,N=PI/2,V=0x9a5aff,drapeau=k=>!!recit.P?.drapeaux[k];
 const PEAUX=[0xf4cfa8,0xe0a878,0xa86a40,0x6a4028],CHEV=[0x20242e,0x5a3420,0xd8a040,0xb84a2a],TON=[0xe8583a,0x3a9aa8,0xffc83a,0x5ab87a,0xf48ab8];
 // L'étincelle fendue, en lumière froide.
 const signe=(b,x,y,z,r,c=V)=>b.lum(()=>{for(let i=0;i<4;i++){const a=i*N+.0,q=[x+r*cos(a),y+r*sin(a),z],u=r*.2;b.tri([x+u*cos(a+N/2),y+u*sin(a+N/2),z],[x+u*cos(a-N/2),y+u*sin(a-N/2),z],q,c)}});
 const fissure=(b,x,y,z,r)=>{const L=[[.24,.9],[-.06,.34],[.12,.02],[-.14,-.4],[.04,-.95]];for(let i=1;i<L.length;i++)b.bar([x+L[i-1][0]*r,y+L[i-1][1]*r,z],[x+L[i][0]*r,y+L[i][1]*r,z],.05*r+.02,0x16121f)};
 // Un fauteuil d'examen : dossier, casque à anneaux, sangles défaites. Personne n'est attaché ; ce n'est pas nécessaire.
 const fauteuil=(k,x,z)=>{const b=k.b;b.at(x,0,z,0,()=>{b.box(0,0,0,.5,.34,.5,0x4a5266);b.box(0,.34,0,.86,.14,.9,0xe4e8f0);b.box(0,.44,-.42,.86,1.1,.14,0xe4e8f0,{tx:.9});for(const s of [-1,1])b.box(s*.46,.5,.02,.1,.12,.7,0xaab2c4);b.bar([.5,.3,-.5],[.5,2.1,-.5],.05,0x6a7288);b.bar([.5,2.1,-.5],[0,2.1,-.3],.05,0x6a7288);b.lum(()=>{for(let i=0;i<9;i++){const a=i/9*PI*2;b.box(.3*cos(a),1.86,-.2+.3*sin(a),.12,.06,.12,V)}})});k.solid(x,z-.2,.9,.8,1.2,0,{clear:1})};
 lieu('friche',dedans('labo',{pas:'bois',sol:()=>0,cam:{dist:10.5,pitch:.36,yaw:0,fov:45,haut:1.5,bx0:-8,bx1:8,bz0:-9.5,bz1:3},morceaux:[{x:0,z:-3,r:30,make(k){const b=k.b;
  salle(k,-12.6,-14,12.6,7,5.6,{mur:0x8a94a4,bas:0x46506a,sol:[0x8a7458,0x7e6a50,0x947c5e],plinthe:1});
  // L'ancien temps : tatamis éventrés, une corde à nœuds, le classement de l'an 12 que personne n'a effacé.
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){if((i*3+j*5)%7===2)continue;const w=.05*(noise(i*3+j)-.5);b.at(-3.9+i*1.56,.02,-3.2+j*2.05,w,()=>{b.box(0,0,0,1.5,.07,2,(i+j)%2?0x5a7a5a:0x64866a);b.box(0,.07,0,1.36,.01,1.86,(i+j)%2?0x6a8c66:0x769a74)})}
  b.box(1.1,.02,-1.1,.7,.05,.5,0xc8b488);b.bar([9.6,0,2.6],[9.6,5.6,2.6],.05,0xb89a68);for(let i=0;i<5;i++)b.blob(9.6,.8+i*.9,2.6,.12,.1,.12,0xa88a58,i,.05);
  b.at(-12.36,0,-1.6,N,()=>{b.box(0,1.2,0,4.6,2.4,.1,0x3a2a1c);b.box(0,1.3,.06,4.4,2.2,.03,0x24382c);for(let i=0;i<9;i++){b.box(-1.7+(i%3)*1.5,2.9-floor(i/3)*.66,.09,1.1,.07,.01,0xd8dcc8);b.box(-1.9+(i%3)*1.5,2.72-floor(i/3)*.66,.09,.6,.05,.01,0xa8b0a0)}b.box(1.6,1.36,.1,.3,.04,.03,0xf4f0e0)});
  b.at(-12.3,0,2.9,N,()=>{b.box(0,0,0,3,1.1,.7,0x5a4030);for(let i=0;i<5;i++){const x=-1.2+i*.6;b.cyl(x,1.1,0,.13,.1,.1,7,0x6a5a48);b.cyl(x,1.2,0,.05,.16,.26+.05*(i%2),7,shade(0xc8a038,.62))}});k.solid(-12,2.9,.8,3,1.2,0,{clear:1});
  // Le miroir de danse, fendu ; dans l'éclat manquant, le mur est resté propre.
  b.at(12.36,0,-2.4,S,()=>{b.box(0,.5,0,6,2.7,.08,0x5a6478);b.box(0,.56,.05,5.8,2.58,.02,0x9ab4c8);for(const [p,q] of [[[-1.6,.6],[-.4,2]],[[-.4,2],[.6,3.1]],[[-.4,2],[1.6,1.5]],[[-.4,2],[-1.5,2.9]]])b.bar([p[0],p[1],.08],[q[0],q[1],.08],.025,0xe8f4ff);b.tri([-.4,2,.075],[1.6,1.5,.075],[.6,3.1,.075],0x8a94a4)});b.bar([12.1,1.1,-5.3],[12.1,1.1,.5],.05,0xb89a68);
  // Les chaises. Quelqu'un les a rangées, par taille. Il y a un chiffon plié dessus.
  for(let q=0;q<3;q++)for(let i=0;i<4+q;i++)b.at(8.4+q*1.05,i*.17,4.4,.02*i,()=>{b.box(0,.42,0,.5,.05,.5,TON[q]);b.box(0,.47,-.23,.5,.42,.05,TON[q]);if(!i)for(const s of [-1,1])for(const u of [-1,1])b.box(s*.2,0,u*.2,.05,.42,.05,0x3a4050)});b.box(8.4,1.02,4.4,.34,.05,.28,0xf4f0e8);k.solid(9.4,4.4,3.2,.8,1.2,0,{clear:1});
  // La cloison de verre, et derrière, l'éclairage d'une clinique.
  for(const [x0,x1] of [[-12.6,-2],[2,12.6]]){const x=(x0+x1)/2,w=x1-x0;b.box(x,0,-7.6,w,.9,.2,0xd4d8e2);b.box(x,3.5,-7.6,w,.24,.24,0xb8bece);for(let i=0;i<=4;i++)b.box(x0+w*i/4,.9,-7.6,.1,2.6,.12,0xb8bece);k.solid(x,-7.6,w,.3,1,0,{clear:1})}
  b.rect(-12.4,-13.8,12.4,-7.6,.03,0xc8ced8);for(let i=0;i<8;i++)b.rect(-12.4+i*3.1,-13.8,-12.36+i*3.1,-7.6,.035,0xaab2c0);b.lum(()=>{for(const x of [-8,0,8])b.box(x,4.7,-10.6,3.4,.08,.4,0xe0ccff)});for(const x of [-8,0,8])b.box(x,4.78,-10.6,3.6,.1,.6,0x6a7288);
  fauteuil(k,-8.6,-11);fauteuil(k,-6.2,-11);fauteuil(k,-3.8,-11);
  // Le mur des photos : le festival, vu par quelqu'un qui savait où regarder. Une seule au milieu, entourée.
  b.at(6.6,0,-13.86,0,()=>{b.box(0,1,0,7.6,2.9,.08,0xe8ecf2);for(let i=0;i<24;i++){const x=-3.3+(i%8)*.94+.05*sin(i*5),y=1.24+floor(i/8)*.88;if(i===11||i===12)continue;b.box(x,y,.06,.72,.62,.02,0xfffaf0);b.box(x,y+.12,.075,.62,.44,.01,shade(TON[i%5],.8));b.blob(x,y+.34,.09,.1,.12,.03,PEAUX[i%4],i,.05);b.blob(x,y+.42,.09,.11,.07,.035,CHEV[(i*3)%4],i,.08);b.box(x,y+.12,.09,.2,.13,.02,TON[(i*2)%5])}
   b.box(.02,1.96,.08,1.5,1.1,.02,0xfffaf0);b.box(.02,2.12,.095,1.34,.86,.01,0x26346a);b.blob(.02,2.52,.12,.2,.24,.04,PEAUX[0],3,.05);b.blob(.02,2.7,.12,.22,.13,.05,CHEV[1],3,.08);b.box(.02,2.12,.11,.44,.2,.03,0xfffaf0);b.lum(()=>{for(let i=0;i<5;i++)b.box(-.5+i*.26,2.24+.12*(i%2),.12,.09,.09,.01,TON[i])});for(let i=0;i<14;i++){const a=i/14*PI*2,c=(i+1)/14*PI*2;b.bar([.02+.95*cos(a),2.5+.72*sin(a),.12],[.02+.95*cos(c),2.5+.72*sin(c),.12],.035,0xd8433a)}});
  // La table des dossiers ; une étiquette par enfant.
  b.box(5.2,.74,-10.6,4.4,.08,1.3,0xe4e8f0);for(const s of [-1,1])b.box(5.2+s*2,0,-10.6,.1,.74,1.1,0x8a92a4);k.solid(5.2,-10.6,4.4,1.3,.9,0,{clear:1});for(let i=0;i<9;i++)b.at(3.5+(i%5)*.8,.82,-10.9+floor(i/5)*.6,.1*sin(i*3),()=>{b.box(0,0,0,.5,.05+.02*(i%3),.4,[0xe8d49a,0xd8dce8][i%2]);b.box(.12,.06+.02*(i%3),-.1,.16,.02,.08,0xd8433a)});
  k.live(5.2,0,-10.3,q=>{q.box(0,.86,0,.62,.05,.46,0x2a2440);q.box(0,.91,0,.5,.01,.36,0xf4f0ff)},o=>{o.visible=!drapeau('dossier_parti')});
  k.live(9.6,0,-10,q=>{q.cyl(0,0,0,.6,.5,.4,10,0x3a3450);q.cyl(0,.4,0,.34,.28,1.2,10,0x4a4468)},o=>{const w=drapeau('brouilleur_hs')?1:0;o.rotation.z+=(-1.73*w-o.rotation.z)*.14;o.position.y=-.35*o.rotation.z});
  // La lumière s'éteint quand il tombe en panne ; le pied, lui, bascule et reste là.
  k.live(9.6,0,-10,q=>q.lum(()=>{q.blob(0,1.86,0,.32,.36,.32,V,1,0);for(let i=0;i<3;i++)q.ring?.(0,0,.5+i*.02,.56+i*.02,.5+i*.36,V,14)}),(o,t)=>{o.visible=!drapeau('brouilleur_hs');o.scale.y=1+.01*sin(t*22)});k.solid(9.6,-10,1.2,1.2,1.6,0,{clear:1});
  // Leur signe, peint par-dessus l'ancien : l'étincelle du Groupe, en dessous, se voit encore.
  b.at(-5.6,3.6,-13.9,0,()=>{for(let i=0;i<4;i++)b.etoile(0,0,.02,1.5,0x7a8496,.02)});signe(b,-5.6,3.6,-13.82,1.15);fissure(b,-5.6,3.6,-13.76,1.15);
  // L'affiche, dans une pile encore ficelée.
  b.at(-10.8,0,-9,.2,()=>{b.box(0,0,0,.8,.5,.6,0xfffaf0);b.box(0,.5,0,.8,.01,.6,0xe8e0ff);b.box(0,.51,.1,.5,.01,.08,V);b.bar([-.42,.52,0],[.42,.52,0],.03,0xb89a68)});b.at(-12.4,0,-9.4,PI/2,()=>{for(let i=0;i<3;i++)F.affiche(b,-1.1+i*1.1,1.2+.06*(i%2),0,.8,1.76,'tract-horizon',[.02,-.03,.05][i])});k.solid(-10.8,-9,.9,.7,.6,0,{clear:1});
  for(const [x,z,r] of [[-9,-3,1.1],[6,1,.8],[3.6,4.6,1]]){b.disc(x,z,r,.03,0x6a5a48,9,r*.6)}k.put('caisse',11,-5.4,.3);k.put('carton',-11.4,5.6,.5);k.put('carton',-10.6,5.9,1.1);
  F.sortie(k,0,6.94,2,['scolaire',85.4,-33.2,S]);
  k.spot({x:-11.2,z:-1.6,r:1.8,y:2.2,lire:'fr_tableau'});k.spot({x:9.4,z:3.4,r:1.6,y:1.4,lire:'fr_chaises'});k.spot({x:11,z:-2.4,r:1.6,y:2,lire:'fr_miroir'});k.spot({x:-10.4,z:-8.4,r:1.3,y:1,lire:'fr_affiches'});
 }}]}));
 return {signe,fissure};
})();
