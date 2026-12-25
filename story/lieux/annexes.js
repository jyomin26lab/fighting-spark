'use strict';
// HISTOIRE, LES AUTRES PIÈCES. Le palier de la maison, les salles du laboratoire, les commerces du centre, l'étage et le toit de l'académie.
const annexes=(()=>{
 const {F,salle,dedans}=interieurs,{M}=mobilier,{shade,noise,lieu}=monde,{sin,cos,PI,floor,min}=Math,S=-PI/2,N=PI/2,TAU=PI*2;
 const piece=(id,light,cam,make,o={})=>lieu(id,dedans(light,{sol:()=>0,cam:{dist:10,pitch:.44,yaw:0,fov:42,haut:1.1,...cam},...o,morceaux:[{x:0,z:0,r:24,make}]}));
 // Porte du mur du fond : le battant est ouvert, un emblème au-dessus dit où elle mène.
 const porte=(k,x,z,vers,c,signe)=>{const b=k.b;b.box(x,0,z-1,2,2.5,.1,shade(c,.55));b.at(x,2.86,z+.06,0,()=>{b.box(0,-.26,0,.78,.52,.06,0xffffff);signe(b)});if(vers)k.spot({x,z:z-.05,r:.72,vers,porte:1})};
 const comptoir=(k,x,z,w,c,c2=0xf0dcb8)=>{k.b.box(x,0,z,w,1,.8,c);k.b.box(x,1,z,w+.1,.08,.92,c2);k.solid(x,z,w+.1,.9,1.2,0,{clear:1})};
 // ── Palier de l'étage, entre la chambre et l'escalier.
 piece('palier','foyer',{dist:8.4,bx0:-2.4,bx1:2.4,bz0:-.6,bz1:.4},k=>{const b=k.b;
  salle(k,-5.4,-2.4,5.4,2.6,3,{papier:1,mur:0xf0dcb4,bas:0xb07a48,trous:[[-4.4,-3]],e:[[-.5,1.1]]});F.tapis(b,-.4,.4,7.4,1.5,0x3a7a9a);
  F.fenetre(b,-.6,1.15,-2.36,2,1.35,{rideau:0xffb04a});maisonnee.O.cadre(b,1.7,1.36,-2.38,1.02,.8,'photo-ville');
  b.box(3.5,0,-2.3,1.1,2.1,.1,0x9a5a30);b.box(3.5,.1,-2.24,.94,1.94,.04,0xb87440);b.blob(3.12,1.02,-2.18,.06,.06,.06,0xffd04a,2,0);F.livres(k,-4.9,1.6,1.4,1.5,N,31);F.plante(k,2.3,-1.9,.9);F.lampe(b,-.4,2.8,.3);
  for(let i=0;i<7;i++)b.box(5.8+i*.42,-.5-i*.26,.3,.42,.5,1.5,i%2?0xc08850:0xb07a44);b.box(7,-2.6,-.62,3.4,5.7,.3,0xf0e2c6);b.bar([5.6,.9,1.1],[8.6,-.95,1.1],.1,0x8a4c26);for(let i=0;i<5;i++)b.box(5.8+i*.62,-.1-i*.38,1.1,.07,.95,.07,0x9a5a30);
  k.floor({x0:5.4,x1:8.6,z0:-.5,z1:1.1,y0:0,y1:-1.85,axe:'x',marche:[5.59,8.53,7,.26,-1.56],creux:1});k.solid(7,-.66,3.4,.3,3);k.solid(7,1.24,3.2,.2,3,0,{clear:1});
  k.spot({x:7.4,z:.3,r:.9,vers:['foyer',-1.2,-4.1,PI]});k.spot({x:-3.7,z:-2.45,r:.7,vers:['chambre',3.4,-2.45,PI],porte:1});b.box(-3.7,0,-3.4,2,2.5,.1,0x8a6a4a);k.spot({x:3.5,z:-1.7,r:.8,y:1.6,lire:'palier_porte'});k.spot({x:1.7,z:-1.8,r:.8,y:1.9,lire:'palier_photo'});salles.palier(k);
 });
 // ── Laboratoire : accueil, bureau du docteur, salle de recherche.
 const cr=0xf2ece0,am=0xf08a2a,CAR={mur:cr,bas:0xd8d0c0,sol:[0xe6eaee,0xd4dce4],carreaux:1.3};
 // Le hall : la salle d'attente d'un inventeur que tout le quartier est venu voir un jour. Les enfants y ont laissé des dessins, les adultes une veste. Une ligne peinte mène à l'anneau.
 piece('labo_accueil','labo',{dist:10.4,bx0:-3,bx1:3,bz0:-1.6,bz1:1.4},k=>{const b=k.b,{ecran,hublot,coude,tube,MUR,CR,AM,LA,TQ,AC,NO}=laboratoire,{O,vapeur}=maisonnee,PAP=0xfffaec,DIX=[0x4aa8ff,0xffc832,0x5af0a0,0xff6a4a,0xb07aff,0x30d8e8,0xff8ac0,0xd8a45a];
  salle(k,-8.6,-4.6,8.6,4.8,3.8,{...MUR,plinthe:1.1,trous:[[-6.5,-4.5],[-1,1],[4.5,6.5]]});
  porte(k,-5.5,-4.6,['labo_bureau',0,2.6,N],0x3a7ac8,b=>{b.box(-.16,-.14,.04,.32,.3,.02,0x3a7ac8);for(let i=0;i<3;i++)b.box(0,-.06+i*.08,.06,.2,.025,.01,0xffffff)});porte(k,0,-4.6,['labo',0,6.2,N],AM,b=>b.etoile(0,0,.05,.2,0xffb42a,.02));porte(k,5.5,-4.6,['labo_recherche',0,3.6,N],0x3aa87a,b=>{b.bar([-.05,.16,.05],[-.05,-.02,.05],.07,0x3aa87a);b.tri([-.2,-.18,.05],[.12,-.18,.05],[-.04,.06,.05],0x3aa87a)});
  // Porte du laboratoire : plus haute, cerclée de laiton comme la machine qu'elle cache.
  for(let i=0;i<9;i++){const P=i=>[1.42*cos(i/9*PI),2.3+1.12*sin(i/9*PI),-4.42];b.bar(P(i),P(i+1),.17,i%2?AM:LA)}for(const s of [-1,1]){b.box(s*1.42,0,-4.42,.2,2.34,.2,CR);b.box(s*1.42,1.1,-4.34,.24,.16,.14,LA)}
  for(const x of [-7.6,-3.4,3.4,7.6]){b.box(x,1.1,-4.5,.2,2.7,.2,CR);b.box(x,1.02,-4.46,.3,.18,.26,AM)}
  // Les plaques du sol sont usées en ligne droite : la bande orange ramène tout le monde au même endroit.
  for(let i=0;i<11;i++)if(i<4||i>6)b.rect(-.09,-4.1+i*.76,.09,-3.72+i*.76,.018,AM);b.ring(0,.6,1.86,2.06,.02,AM,26);b.ring(0,.6,2.2,2.26,.02,shade(AC,1.3),26);b.lum(()=>b.ring(0,.6,1.66,1.7,.024,TQ,26));F.etoileSol(b,0,.6,1.3,.022,AM);b.at(8.57,0,3.7,-PI/2,()=>b.art('picto-sortie',0,1.6,0,.46,.46));
  // Comptoir : émail arrondi, registre ouvert, sonnette, thermos entamé.
  b.at(-4.6,0,-.6,0,()=>{b.en('metal',()=>{b.box(0,0,0,3.4,1,.86,CR);b.box(0,.08,.4,3.2,.2,.08,AC);for(let i=0;i<9;i++)b.box(-1.44+i*.36,.36,.42,.05,.5,.04,shade(CR,.86))});b.en('bois',()=>b.box(0,1,0,3.56,.09,1,0xa8683a));b.box(0,.98,.5,3.5,.05,.03,LA);
   b.at(0,0,0,0,()=>b.etoile(0,.62,.47,.2,AM,.02));O.cahier(b,.05,1.09,.14,.12);O.crayons(b,.52,1.09,-.12);O.lampe(b,-1.3,1.09,-.1,.5,0x3a8a7a);b.cyl(1.34,1.09,.2,.1,.1,.03,9,LA);b.cyl(1.34,1.12,.2,.09,.03,.06,9,0xffe08a);b.cyl(-.78,1.09,.1,.08,.08,.34,8,0x3a7a9a);b.cyl(-.78,1.43,.1,.06,.06,.08,8,CR);O.feuille(b,.92,1.09,.2,-.3)});k.solid(-4.6,-.6,3.5,.95,1.2,0,{clear:1});
  ecran(b,-3.72,1.09,-.72,.72,.54,'notes',TQ,PI+.2);O.tasse(b,-5.1,1.09,-.46,0xe8583a);vapeur(k,-5.1,1.26,-.46,.8);
  // Le tube pneumatique : le courrier file du comptoir jusqu'au bureau du docteur.
  coude(b,[[-6.1,1.1,-.7],[-6.1,3.2,-.7],[-6.1,3.2,-4.3],[-7.05,3.2,-4.3],[-7.05,1.2,-4.3]],.17,LA);k.live(-6.1,2.1,-.7,b=>b.lum(()=>b.box(0,0,.02,.1,.2,.18,TQ)),(o,t)=>{const u=t%7;o.visible=u<1.4;o.position.y=1.3+min(1.75,u*1.6)},22);
  // À gauche : la toise où chaque visiteur a été mesuré, et les dessins qu'on lui a offerts.
  b.box(-3.92,.2,-4.5,.22,2.2,.05,0xd8a45a);for(let i=0;i<12;i++)b.box(-3.92+(i%3?.04:0),.36+i*.17,-4.46,i%3?.1:.18,.018,.02,NO);for(const [y,c] of [[1.12,0xe8583a],[1.3,0x3a7ac8],[1.36,0x3aa87a],[1.74,0xffc238]])b.box(-3.74,y,-4.44,.12,.03,.02,c);
  const dessin=(x,y,a,i)=>b.at(x,y,-4.47,0,()=>{b.box(0,0,0,.52,.4,.012,i%3===1?0xffeec2:PAP);b.box(a*.1,.36,.012,.08,.06,.008,0x9ad8d0);const c=DIX[i*3%8];if(i===0){b.box(0,.06,.012,.36,.012,.006,0x5aa04a);b.box(-.09,.07,.014,.07,.14,.006,c);b.blob(-.09,.26,.014,.05,.05,.004,0xe8b890,1,.05);b.blob(.12,.24,.014,.07,.07,.004,0xff9a3a,2,.1)}else if(i===1){for(let q=0;q<7;q++)b.bar([.02,.2,.016],[.02+.17*cos(q*.9),.2+.13*sin(q*.9),.016],.02,DIX[q],.004)}else if(i===2){b.blob(-.1,.22,.014,.09,.06,.004,0x3a7ac8,1,.1);b.tri([0,.22,.016],[.09,.29,.016],[.09,.15,.016],0x3a7ac8);b.box(.02,.06,.012,.4,.03,.004,0x8ad8ff)}else if(i===3){b.tri([-.16,.08,.016],[.16,.08,.016],[0,.3,.016],0x8a5ac0);b.etoile(.14,.29,.02,.05,0xffc238,.004)}else{b.box(-.08,.06,.012,.05,.16,.004,0x7a4a2a);b.blob(-.08,.26,.014,.1,.08,.004,0xf49ac0,3,.2);b.box(.12,.06,.014,.07,.12,.006,c);b.blob(.12,.23,.014,.045,.045,.004,0xb07a50,1,.05)}});
  [[-2.96,2.12,-1],[-2.28,2.2,1],[-1.86,1.62,1],[-3.02,1.56,1],[-2.46,1.5,-1]].forEach(([x,y,a],i)=>i<3?(b.box(x+.06,y-.01,-4.47,.6,.42,.012,PAP),b.art(['dessin-ville','dessin-spark','dessin-champion'][i],x+.06,y,-4.46,.56,.4)):dessin(x+.06,y,a,i));
  // À droite : une courbe, une couleur, un visage. La dernière fiche attend quelqu'un.
  b.box(2.5,1.3,-4.5,1.62,1.42,.05,0x7a4a2a);b.box(2.5,1.37,-4.47,1.48,1.28,.04,0x3a5a62);for(let i=0;i<9;i++){const x=2.02+(i%3)*.48,y=2.24-floor(i/3)*.41,c=DIX[i];b.at(x,y,-4.43,0,()=>{b.box(0,0,0,.42,.34,.012,i<8?PAP:0xffffff);if(i<8){O.tete(b,-.1,.19,.42,[0xe8b890,0xb07a50,0xf0c8a0,0x8a5a3a][i%4],[0x2a1a14,0x6a3a1a,0xe0b060,0x4a4a56][(i*3+1)%4],c);let p;for(let q=0;q<7;q++){const v=[-.0+q*.025+.02,.13+.07*sin(q*(1+i*.23)+i),.016];if(p)b.bar(p,v,.016,c,.004);p=v}}else b.cyl(0,.29,.01,.02,.02,.01,6,0xe8583a)})}
  // Le coin d'attente : une banquette d'usine, une veste oubliée depuis l'hiver, le jouet qu'on prête aux petits.
  b.at(5.6,0,2.7,0,()=>{for(const s of [-1.8,0,1.8])b.box(s,0,0,.1,.36,.7,AC);b.box(0,.3,0,4.1,.07,.86,LA);b.en('tissu',()=>{for(let i=0;i<4;i++){b.box(-1.53+i*1.02,.36,0,.98,.16,.84,0x2a8a92,{tx:.94,tz:.94});b.box(-1.53+i*1.02,.5,.36,.98,.52,.18,0x237882,{tx:.94,tz:.7})}O.drap(b,.95,-.36,1.9,.5,(u,v)=>v>.72?1.05+.02*sin(u*8):v<.12?.4:.55+.02*sin(u*11+v*5),0xd8783a,7,8);O.coussin(b,-1.6,.54,.12,.3,AM,.7)})});k.solid(5.6,2.75,4.2,.95,1,0,{clear:1});
  b.en('bois',()=>F.table(k,5.6,1.05,1.7,.74,.42,0xa8683a));O.pile(b,5.1,.42,1.1,3,4);b.at(6.05,.42,1.06,.3,()=>{b.box(0,0,0,.4,.05,.26,0x7a4a2a);for(let i=0;i<4;i++){b.cyl(-.13+i*.09,.05,0,.012,.012,.2,5,LA);b.blob(-.13+i*.09,.09+.05*(i%3),0,.035,.035,.035,DIX[i*2],i,.05)}});O.tasse(b,5.62,.42,.86,0x3a8a7a);
  b.box(7.9,0,.7,.5,1.02,.5,AC);b.cyl(7.9,1.02,.7,.23,.2,.5,10,0x9ae0f0);b.cyl(7.9,1.52,.7,.12,.12,.05,8,CR);b.box(7.62,.72,.7,.08,.08,.12,0xe8583a);k.solid(7.9,.7,.55,.55,1.4);
  F.plante(k,-7.8,-3.7,1.2);F.plante(k,7.8,-3.7,1.2);F.plante(k,-7.7,3.7,1.1);tube(k,-7.7,1.6,2.6,TQ,1);for(const z of [-2,1.2])hublot(b,-8.55,2.5,z,.62,N);for(const z of [-2,2.4])hublot(b,8.55,2.5,z,.62,-N);
  // Une pendule de laboratoire, arrêtée sur rien : son balancier est une petite étoile.
  b.box(7.02,1.7,-4.46,.5,1.3,.14,0x7a4a2a);b.cyl(7.02,2.66,-4.36,.01,.01,.01,4,NO);b.blob(7.02,2.62,-4.38,.2,.2,.03,PAP,1,0);b.bar([7.02,2.62,-4.33],[7.02,2.77,-4.33],.02,NO);b.bar([7.02,2.62,-4.33],[7.12,2.58,-4.33],.025,NO);b.box(7.02,1.78,-4.38,.34,.56,.02,0x4a2c1a);k.live(7.02,2.32,-4.34,b=>{b.bar([0,0,0],[0,-.34,0],.018,LA);b.etoile(0,-.38,0,.08,LA,.01)},(o,t)=>{o.rotation.z=.3*sin(t*2.6)},20);
  k.sound('labo',0,0,9,.3);F.sortie(k,0,4.74,2.2,['residentiel',-104,-25.6,S]);k.spot({x:2.8,z:-3.9,r:.9,y:2.1,lire:'labo_affichage'});
 });
 piece('labo_bureau','labo',{dist:8.6,bx0:-1.8,bx1:1.8,bz0:-1,bz1:.6},k=>{const b=k.b;
  salle(k,-5,-3.8,5,3.4,3.3,{mur:0xf4e6cc,bas:0x8a5a34});F.tapis(b,0,.3,4.4,2.6,0x3a8a7a);F.table(k,0,-1.7,2.8,1.1,.8,0xb87a44);F.chaise(k,0,-2.7,0,0x3a7ac8,1.1);for(let i=0;i<14;i++)b.at(-.9+.5*noise(i),.8+i*.012,-1.6+.3*noise(i+3),noise(i)*2,()=>b.box(0,0,0,.34,.012,.46,0xfffdf4));
  for(let i=0;i<4;i++)b.cyl(.1+.16*i,.8,-1.35+.1*(i%2),.08,.1,.17,7,[0xe8502e,0x3a7ac8,0xffc23a,0xffffff][i]);F.livres(k,-3.4,-3.5,2.6,2.7,0,41);F.livres(k,3.4,-3.5,2.6,2.7,0,47);F.livres(k,-4.7,-.4,2.4,2.2,N,53);F.plante(k,4.3,2.6,1.1);b.box(4.1,0,-.4,1,.45,2.2,0xe8793a);b.box(4.5,.45,-.4,.24,.5,2.2,0xd8682a);k.solid(4.2,-.4,1,2.2,.9,0,{clear:1});
  F.lampe(b,0,2.9,-.6);
  F.sortie(k,0,3.34,1.7,['labo_accueil',-5.5,-3.4,S]);k.spot({x:0,z:-1,r:.9,y:1.6,lire:'bureau_notes'});k.spot({x:-3.4,z:-2.9,r:1,y:2,lire:'bureau_livres'});k.spot({x:-1.5,z:-3,r:.8,y:2.2,lire:'bureau_photo'});salles.bureau(k);
 });
 piece('labo_recherche','labo',{dist:11,bx0:-3,bx1:3,bz0:-1.6,bz1:1.2},k=>{const b=k.b;
  salle(k,-8.4,-5.4,8.4,4.6,3.9,CAR);for(const x of [-4.6,0]){comptoir(k,x,-1.4,3.4,cr,0xc8d2dc);for(let i=0;i<5;i++){const X=x-1.3+i*.64;b.cyl(X,1.08,-1.4,.12,.12,.05,7,0x3a4458);b.lum(()=>b.blob(X,1.34,-1.4,.1,.12,.1,[0x4aa8ff,0xffc832,0x5af0a0,0xff6a4a,0xb07aff][(i+floor(x))%5<0?0:(i+floor(x))%5],i,.1));b.cyl(X,1.5,-1.4,.12,.08,.06,7,0x3a4458)}}
  F.livres(k,-8,1.8,2.6,2.6,N,61);F.plante(k,-7.6,4,1.1);for(const x of [-6.4,-5.2]){b.cyl(x,0,2.6,.42,.42,.3,10,0x3a4458);b.lum(()=>b.cyl(x,.3,2.6,.32,.32,1.5,10,0x8ad8ff));b.cyl(x,1.8,2.6,.42,.3,.3,10,0x3a4458);k.round(x,2.6,.44,2.2,{clear:1})}
  // La porte dont personne ne parle : épaisse, sans vitre, un voyant violet.
  b.box(5.2,0,-5.24,3.2,3.1,.3,0x3a4052);b.box(5.2,.12,-5.06,2.6,2.8,.1,0x232838);b.box(5.2,.12,-5,.08,2.8,.06,0x4a5268);for(const s of [-1,1])for(let i=0;i<4;i++)b.box(5.2+s*.9,.4+i*.7,-5,.5,.1,.05,0x4a5268);b.box(7.1,1.2,-5.2,.44,.64,.12,0x232838);b.lum(()=>{b.box(7.1,1.62,-5.12,.3,.08,.03,0x9a5aff);b.box(5.2,3,-5.06,2.4,.05,.03,0x7a3ae0)});
  F.sortie(k,0,4.54,2,['labo_accueil',5.5,-3.4,S]);k.spot({x:5.2,z:-4.6,r:1.1,y:2,lire:'recherche_porte'});k.spot({x:-3.4,z:-4.5,r:1,y:2.2,lire:'recherche_ecrans'});k.sound('labo',0,-1,12,.6);salles.recherche(k);
 });
 // ── Commerces du centre-ville.
 piece('cafe','foyer',{dist:10.4,bx0:-3,bx1:3,bz0:-1.4,bz1:1.4},k=>{const b=k.b;
  salle(k,-7.4,-4.6,7.4,4.6,3.5,{mur:0xfaeedd,bas:0x8a4a2a,sol:[0xb8784a,0xa86a3e,0xc48656]});comptoir(k,-3.4,-2.6,5.4,0x8a4a2a);b.box(-3.4,1.4,-4.4,5.6,.08,.5,0xb0703c);b.box(-3.4,2.1,-4.4,5.6,.08,.5,0xb0703c);for(let i=0;i<14;i++)b.cyl(-5.9+i*.38,i%2?1.48:2.18,-4.4,.09,.11,.2,7,[0xffffff,0xe8502e,0xffc23a,0x3a8ad0][i%4]);b.box(-5.3,1.08,-2.7,.9,.7,.5,0x9aa4b0);b.lum(()=>b.box(-5.3,1.5,-2.44,.5,.1,.02,0x5af0a0));for(let i=0;i<4;i++){b.cyl(-3.6+i*.6,1.08,-2.5,.2,.22,.04,9,0xffffff);b.blob(-3.6+i*.6,1.2,-2.5,.14,.1,.14,[0xf0b040,0xe8a0b0,0x8a5a34,0xfff0d0][i],i,.15)}
  for(const [x,z] of [[2.2,-2.4],[5.2,-2.4],[-4.6,1.6],[2.2,1.4],[5.2,1.4]]){b.cyl(x,0,z,.08,.08,.74,6,0x3a4050);b.cyl(x,.74,z,.62,.66,.06,12,0xe0a868);k.round(x,z,.6,.9,{clear:1});F.chaise(k,x-1,z,N,0xe8502e);F.chaise(k,x+1,z,-N,0x3a8a8a);b.cyl(x+.2,.8,z,.07,.09,.13,7,0xffffff)}
  for(const x of [2.4,5])F.fenetre(b,x,1.2,-4.56,2,1.4,{rideau:0xe8604a});F.plante(k,-6.8,3.8,1.1);F.plante(k,6.8,-4,1);for(const x of [-3.4,2.2,5.2])F.lampe(b,x,2.9,0);F.sortie(k,0,4.54,1.8,['centre',-46,3.4,N]);b.box(.55,1.86,-4.5,1.02,.84,.34,0x2a2a34);b.lum(()=>b.art('tele-tournoi',.55,1.94,-4.32,.88,.68));k.spot({x:-1,z:-1.9,r:.8,y:1.7,lire:'cafe_carte'});salles.cafe(k);
 });
 piece('librairie','foyer',{dist:9.8,bx0:-2.6,bx1:2.6,bz0:-1.2,bz1:1.2},k=>{const b=k.b;
  salle(k,-6.4,-4.6,6.4,4.2,3.4,{mur:0xf0e8d8,bas:0x3a5a8a});for(let i=0;i<4;i++)F.livres(k,-4.7+i*3.1,-4.3,2.9,2.9,0,71+i*5);for(const x of [-3.4,.4])for(const z of [-1.8,.9])F.livres(k,x,z,2.6,1.4,0,x*3+z);comptoir(k,4.6,-.6,2.6,0x3a5a8a);b.box(5,1.08,-.6,.5,.3,.4,0x3a4050);F.livres(k,-6.1,1,2.4,2.4,N,91);F.plante(k,5.7,3.4,1);for(const x of [-3.4,.4,4.4])F.lampe(b,x,2.9,-.4);
  F.sortie(k,0,4.14,1.7,['centre',51,-12.4,S]);k.spot({x:.4,z:-1.1,r:.9,y:1.7,lire:'librairie_rayon'});k.spot({x:-4.7,z:-3.6,r:1,y:2,lire:'librairie_eveil'});salles.librairie(k);
 });
 piece('superette','labo',{dist:10.2,bx0:-3,bx1:3,bz0:-1.4,bz1:1.4},k=>{const b=k.b;
  salle(k,-7.4,-4.8,7.4,4.6,3.4,{mur:0xf4f8f4,bas:0x3aa85a,sol:[0xf0f2f0,0xdfe6e2],carreaux:1.2});b.box(0,2.8,-4.7,14.8,.4,.12,0x3aa85a);
  for(let i=0;i<4;i++){const x=-5.4+i*2.1;b.box(x,0,-4.4,2,2.3,.7,0xdfe6ea);b.lum(()=>b.box(x,.2,-4.03,1.84,1.9,.03,0xd8f4ff));for(let j=0;j<3;j++)for(let q=0;q<5;q++)b.cyl(x-.7+q*.35,.3+j*.62,-3.98,.1,.1,.34,6,[0xe8402a,0x3a8ad0,0xffc23a,0x4ac06a,0xff8ab0][floor(noise(i*7+j*3+q)*5)])}k.solid(-2.25,-4.4,8.4,.8,2.4);
  for(const x of [-4,.2]){b.box(x,0,-.6,1,1.5,3.6,0xe8ece8);for(let j=0;j<2;j++)for(let q=0;q<7;q++)for(const s of [-1,1])b.box(x+s*.4,.2+j*.7,-2.1+q*.5,.3,.36+.14*noise(q+j),.36,[0xf0a030,0xe8502e,0x3a9ad0,0x6ac04a,0xf4e0c0,0xb07ae0][floor(noise(x+j*5+q*3+s)*6)]);k.solid(x,-.6,1.2,3.6,1.6,0,{clear:1})}
  F.affiche(b,6.3,1.25,-4.76,.9,1.1,'pub-mart',.01);b.at(-7.36,0,-2,Math.PI/2,()=>{F.affiche(b,0,1.3,0,1,1.22,'pub-soda');F.affiche(b,-1.3,1.3,0,1,1.22,'pub-fete')});b.box(0,2.76,-4.6,1.5,.5,.05,0xfff4dc);b.art('logo-mart',0,2.77,-4.57,.48,.48);b.at(7.2,0,.4,-Math.PI/2,()=>{b.box(0,1.9,0,.94,.78,.3,0x2a2a34);b.lum(()=>b.art('tele-dessin',0,1.97,.16,.8,.62))});b.at(-7.36,0,1.4,Math.PI/2,()=>{b.box(0,0,.3,.6,.8,.5,0x3aa85a);b.art('picto-recycler',0,.24,.56,.42,.42)});k.solid(-7.05,1.4,.5,.6,.8);
  comptoir(k,5,.4,2.8,0x3aa85a);b.box(5.4,1.08,.4,.5,.34,.4,0x3a4050);for(let i=0;i<5;i++)b.blob(4.1+i*.18,1.2,.5,.09,.09,.09,[0xe8402a,0xffc23a,0x9ad03a][i%3],i,.1);F.plante(k,6.7,-4,1);F.sortie(k,0,4.54,1.9,['centre',116,-12.4,S]);k.spot({x:-3,z:-3.5,r:1.2,y:1.9,lire:'superette_frigo'});salles.superette(k);
 });
 // ── Académie : le premier étage. Salle de musique, salle d'arts, salle de sciences, et l'escalier du toit.
 piece('etage','foyer',{dist:11.4,pitch:.46,fov:43,haut:1.2,bx0:-13,bx1:13,bz0:-5,bz1:1.4},k=>{const b=k.b,mu=0xf8eedc;
  salle(k,-19,-10,19,4.2,3.4,{mur:mu,bas:0xe0a060,sol:[0xe6c89a,0xdcbc8a],carreaux:1.6,plinthe:1});
  const cloison=(x0,x1,p)=>{for(const [a,c] of [[x0,p-.9],[p+.9,x1]]){const L=c-a,m=(a+c)/2;b.box(m,0,-.1,L,.8,.2,mu,{top:0xe0a060});b.box(m,2.5,-.1,L,.14,.2,0xc8823e);const n=Math.max(1,Math.round(L/1.9));for(let i=0;i<=n;i++)b.box(a+L*i/n,.8,-.1,.09,1.7,.14,0xc8823e);k.solid(m,-.1,L,.24,3,0,{clear:1})}b.box(p,2.5,-.1,1.8,.14,.2,0xc8823e)};
  cloison(-19,-7,-13);cloison(-7,6,-.5);cloison(6,14,10);for(const [x,c] of [[-7,0xdcd0ec],[6,0xf6d8c0],[14,0xcfe6dc]])salles.refend(k,x,-10,0,c);
  // Musique : piano, tambours, guitares.
  b.box(-16.6,0,-8.6,2.6,1.2,1.2,0x20242e);b.box(-16.6,.85,-7.8,2.4,.1,.5,0xffffff);for(let i=0;i<10;i++)b.box(-17.7+i*.24,.95,-7.9,.08,.04,.3,0x20242e);k.solid(-16.6,-8.4,2.7,1.6,1.4,0,{clear:1});for(const [x,z,r] of [[-11.4,-7.8,.6],[-10.2,-8.4,.45],[-9.4,-7.4,.5]]){b.cyl(x,0,z,r,r,.8,12,0xe8502e);b.cyl(x,.8,z,r,r,.04,12,0xfff8e8);k.round(x,z,r,1,{clear:1})}for(let i=0;i<4;i++){b.at(-14.2+i*.8,1.2,-9.8,0,()=>{b.box(0,0,0,.44,.55,.1,[0xd8803a,0xe8402a,0x3a7ac8,0xffc23a][i],{tx:.75});b.box(0,.5,.02,.08,.75,.06,0x5a3018)})}for(let i=0;i<4;i++)F.chaise(k,-15.6+i*1.5,-4,0,0x3a7ac8);
  // Arts : chevalets, grande fresque.
  b.box(-.5,.9,-9.86,9,1.9,.1,0xffffff);for(let i=0;i<16;i++)b.blob(-4.4+i*.52,1.3+1.1*noise(i),-9.78,.34,.34,.03,[0xff6a4a,0xffc23a,0x3aa8d8,0x5ac06a,0xb07ae0][i%5],i,.25);for(let i=0;i<4;i++){const x=-4.6+i*2.6;b.at(x,0,-5.2,.2-.12*i,()=>{for(const s of [-.35,.35])b.bar([s,0,.3],[s*.4,1.8,0],.05,0x8a5430);b.box(0,.85,.08,.9,.75,.05,0xfffaf0);b.art(['croquis-couleurs','dessin-spark','croquis-port','oiseau-3'][i],0,.88,.115,.84,.69)});k.round(x,-5.2,.4,1.2,{clear:1})}
  // Sciences : une paillasse, des globes de Spark.
  F.table(k,10,-5.2,5,1.1,.86,0xdfe6ea);for(let i=0;i<4;i++){b.cyl(8.2+i*1.2,.86,-5.2,.2,.2,.05,9,0x3a4458);b.lum(()=>b.blob(8.2+i*1.2,1.15,-5.2,.2,.2,.2,[0x4aa8ff,0xffc832,0x5af0a0,0xff6a4a][i],i,.05))}F.livres(k,10,-9.7,5,2.6,0,101);
  // Escaliers : celui qui descend, à gauche ; celui du toit, derrière sa porte bleue, à droite.
  b.box(16.5,0,-3,2.6,2.6,.2,0x3a6ab4);b.box(16.5,.1,-2.88,1.9,2.3,.04,0x4a80cc);b.box(16.5,1.05,-2.82,1.6,.1,.08,0xe8ecf4);b.lum(()=>b.box(16.5,2.72,-2.9,1,.3,.04,0x8af0a8));k.solid(16.5,-6.4,4.8,6.6,3.4);k.spot({x:16.5,z:-2.5,r:.8,vers:['toit',-11,-2.8,S],porte:1});
  for(let i=0;i<5;i++)b.box(-18.3+i*.0,0-.02,1.2+i*.0,0,0,0,mu);b.rect(-18.9,.9,-17.4,3.1,.03,0xe8502e);b.box(-18.86,1.9,2,.08,.5,1.4,0xffffff);b.at(-18.8,2.15,2,N,()=>{b.tri([-.2,.12,.02],[0,-.16,.02],[.2,.12,.02],0xe8502e)});k.spot({x:-18.4,z:2,r:.8,vers:['ecole',0,-5.6,S]});
  for(const x of [-12,-2,8]){F.casier(k,x,-.55,0)}F.fenetre(b,0,0,0,0,0);F.plante(k,18,3.4,1.1);k.sound('ecole',0,0,30,.4);
  k.spot({x:-16.6,z:-7,r:1,y:1.5,lire:'etage_piano'});k.spot({x:-.5,z:-9,r:1.3,y:2,lire:'etage_fresque'});k.spot({x:10,z:-4,r:1.2,y:1.6,lire:'etage_globes'});salles.etage(k);
 });
 // ── Le toit : grillage, bancs, réservoir ; toute la région en contrebas.
 lieu('toit',{sol:()=>0,heures:HEURES,base:-17,cam:{dist:11,pitch:.24,yaw:PI,fov:48,haut:1.4,bx0:-9,bx1:9,bz0:-4,bz1:4},
  horizon(b,p){p.plaine(b);p.mer(b,.2,PI-.2,{R:250,k:.2});p.ville(b,N-.12,{R:235,L:150,h:20,n:26});p.collines(b,.0,.7,{h:18,n:8});p.collines(b,PI-.7,PI,{h:18,n:8});p.monts(b,PI+.1,TAU-.1,{h:104,n:15});for(let i=0;i<60;i++){const a=.35+2.4*noise(i),r=165+90*noise(i+60);b.blob(r*cos(a),-6,r*sin(a),9,5,9,i%5?0x5a9a4a:0xf0a8d4,i,.2)}},
  morceaux:[{x:0,z:0,r:26,make(k){const b=k.b;
   b.box(0,-3,0,30,2.99,17,0xf0e6d4);for(let i=0;i<10;i++)for(let j=0;j<6;j++)b.rect(-14.9+i*3,-8.4+j*2.8,-12+i*3,-5.7+j*2.8,.01,[0xd8d2c8,0xccc6bc,0xe0dace][(i*3+j*5)%3]);for(const [x,z,w,d] of [[0,8.4,30,.3],[0,-8.4,30,.3],[14.9,0,.3,17],[-14.9,0,.3,17]]){b.box(x,0,z,w,.6,d,0xf8f0e0);k.solid(x,z,w,d,3,0,{clear:1})}
   M.grillage(k,-14.8,8.4,14.8,8.4);M.grillage(k,14.9,-8.3,14.9,8.3);M.grillage(k,-14.9,-8.3,-14.9,8.3);b.box(-11,0,-6.6,5,3,3.4,0xf8eedc);b.box(-11,3,-6.6,5.4,.3,3.8,0x4458a0);b.box(-11,0,-4.86,1.8,2.4,.1,0x3a6ab4);k.solid(-11,-6.6,5,3.4,3.4);k.spot({x:-11,z:-4.6,r:.8,vers:['etage',16.5,-1.4,S],porte:1});
   b.cyl(10,.8,-5.6,1.7,1.7,2.4,12,0xe8ecf0);b.cyl(10,3.2,-5.6,1.7,.3,.7,12,0x4458a0);for(const s of [-1,1])for(const q of [-1,1])b.box(10+s,0,-5.6+q,.2,.9,.2,0x5a6478);k.round(10,-5.6,1.8,3.6,{clear:1});for(const x of [-8,-3,5])k.put('banc',x,6.6,0);k.put('distributeur',-6.8,-7.4,0);for(const x of [-3,.6]){b.box(x,0,-6.6,2.6,.5,1.4,0xa8622e);for(let i=0;i<6;i++)b.blob(x-1+i*.4,.66,-6.6+.3*(i%2),.2,.26,.2,i%3?0x5aa03a:0xf08ac0,i,.3);k.solid(x,-6.6,2.6,1.4,.7,0,{clear:1})}
   k.spot({x:0,z:7.4,r:1.4,y:1.6,lire:'toit_vue'});salles.toit(k);k.sound('oiseaux',0,4,24,.4);
  }}]});
 return {porte};
})();
