'use strict';
// HISTOIRE, LA DISTRIBUTION. Qui est qui : l'apparence, la voix et la couleur de chacun, puis les objets que les habitants font vivre avec leur Spark.
// Rien ici ne dit où ni quand on les rencontre : voir acte1.js.
const distribution=(()=>{
 const {Moule,shade,noise,mix}=monde,{sin,cos,PI,abs,floor,max,min}=Math,TAU=PI*2;
 // Une personne : sa fiche d'apparence, la couleur de son nom, la hauteur de sa voix écrite.
 const A={adulte:true};
 const gens={
  kanda:{coul:'#5ae0d0',timbre:.86,look:{...A,modele:'kanda'}},
  maman:{coul:'#ff9a7a',timbre:1.1,look:{...A,corps:'fin',tete:0,nez:1,yeux:7,iris:2,sourcils:2,cils:2,peau:1,coiffure:'chignon',cheveux:2,haut:'tablier',bas:'pantalon',chaussures:'sandales',teintes:{haut:'#f0b03a',accent:'#fff4e0',bas:'#5a6a9c',chaussures:'#c87a4a'}}},
  ren:{coul:'#ffb02a',timbre:1.28,athleteId:0,look:{modele:'ren',age:13,corps:'elance',tete:1,peau:4,coiffure:'afro',cheveux:0,yeux:4,iris:0,sourcils:2,taille:3,haut:'ren',bas:'short',chaussures:'montantes',accessoire:'bandeau',teintes:{haut:'#ff9a1f',accent:'#26346a',bas:'#26346a',chaussures:'#ffffff'}}},
  mei:{coul:'#b8a0ff',timbre:1.36,athleteId:1,look:{modele:'fiona',age:12,corps:'fin',tete:3,peau:0,coiffure:'carre',cheveux:0,yeux:2,iris:6,cils:1,sourcils:0,taille:1,haut:'mei',bas:'pantalon',chaussures:'sandales',accessoire:'barrettes',teintes:{haut:'#eef0ff',accent:'#6a4ac8',bas:'#eef0ff',chaussures:'#6a4ac8'}}},
  kai:{coul:'#8ab4ff',timbre:1.02,athleteId:5,look:{age:14,corps:'moyen',modele:'kai'}},
  // Rencontres de la route.
  nino:{coul:'#8ee04a',timbre:1.3,athleteId:2,look:{age:12,corps:'fin',tete:5,nez:1,yeux:4,iris:3,peau:3,coiffure:'boucle',cheveux:2,haut:'sport',bas:'short',chaussures:'course',teintes:{haut:'#e8f0ff',accent:'#2a9a4a',bas:'#2a9a4a',chaussures:'#ffe03a'}}},
  saki:{coul:'#ff8ab8',timbre:1.24,athleteId:1,look:{age:13,corps:'costaud',tete:2,yeux:3,iris:13,sourcils:1,cils:1,peau:2,coiffure:'queue',cheveux:1,haut:'kimono',bas:'pantalon',chaussures:'sandales',teintes:{haut:'#ffd0dc',accent:'#c8283a',bas:'#ffd0dc',chaussures:'#c8283a'}}},
  dario:{coul:'#ff7a3a',timbre:1.08,athleteId:0,look:{age:14,corps:'elance',tete:8,nez:3,yeux:8,iris:9,sourcils:5,peau:6,coiffure:'tresses',cheveux:0,taille:4,haut:'debardeur',bas:'bermuda',chaussures:'montantes',accessoire:'casquette',teintes:{haut:'#26304a',accent:'#ff5a2a',bas:'#ff5a2a',chaussures:'#ffffff'}}},
  isao:{coul:'#ffd24a',timbre:1.16,athleteId:4,look:{age:13,corps:'moyen',tete:4,nez:2,yeux:1,iris:2,sourcils:1,peau:4,coiffure:'rase',cheveux:0,haut:'uniforme',bas:'jogging',chaussures:'basses',teintes:{haut:'#26346a',accent:'#ffc832',bas:'#e8eeff',chaussures:'#ffffff'}}},
  // Habitants.
  vera:{coul:'#ffa0c0',timbre:1.16,look:{...A,corps:'fin',tete:6,nez:4,yeux:4,iris:11,sourcils:4,cils:2,peau:5,coiffure:'boucle',cheveux:12,haut:'chemise',bas:'jupe',chaussures:'bottines',accessoire:'lunettes',teintes:{haut:'#ff8a5a',accent:'#fff4e0',bas:'#5a3a7a',chaussures:'#3a2430'}}},
  gaspard:{coul:'#a8e04a',timbre:.9,look:{...A,corps:'rond',tete:5,nez:3,yeux:7,iris:3,sourcils:3,peau:2,coiffure:'court',cheveux:3,barbe:1,haut:'tablier',bas:'pantalon',chaussures:'basses',teintes:{haut:'#3a8a4a',accent:'#fff4e0',bas:'#5a4632',chaussures:'#3a2a20'}}},
  nana:{coul:'#ffc8e8',timbre:1.5,taille:.7,look:{age:11,corps:'fin',tete:5,nez:1,yeux:4,iris:4,sourcils:2,cils:1,peau:1,coiffure:'couettes',cheveux:6,taille:0,haut:'raye',bas:'jupe',chaussures:'basses',teintes:{haut:'#ffe08a',accent:'#ff8ab0',bas:'#ff8ab0',chaussures:'#ffffff'}}},
  jules:{coul:'#8ad0ff',timbre:1.2,look:{age:13,corps:'fin',tete:1,nez:1,iris:8,peau:2,coiffure:'epis',cheveux:4,haut:'raye',bas:'bermuda',chaussures:'basses',accessoire:'casquette',teintes:{haut:'#ffffff',accent:'#2a8ad8',bas:'#f0d8a0',chaussures:'#2a8ad8'}}},
  lola:{coul:'#ffe04a',timbre:1.26,look:{age:13,corps:'elance',tete:3,nez:1,yeux:1,iris:9,sourcils:4,cils:1,peau:4,coiffure:'queue',cheveux:1,haut:'debardeur',bas:'short',chaussures:'basses',teintes:{haut:'#ffd84a',accent:'#2a6fd8',bas:'#2a6fd8',chaussures:'#ffffff'}}},
  marco:{coul:'#c8f07a',timbre:1.1,look:{age:14,corps:'moyen',tete:7,nez:2,yeux:8,iris:11,sourcils:1,peau:3,coiffure:'court',cheveux:1,haut:'tee',bas:'short',chaussures:'course',accessoire:'bandeau',teintes:{haut:'#ffffff',accent:'#5ac83a',bas:'#ffffff',chaussures:'#5ac83a'}}},
  toma:{coul:'#ff9a5a',timbre:1.2,look:{age:12,corps:'costaud',tete:5,nez:1,yeux:6,iris:3,sourcils:3,peau:1,coiffure:'court',cheveux:6,haut:'sport',bas:'short',chaussures:'course',teintes:{haut:'#ff7a2a',accent:'#ffffff',bas:'#26304a',chaussures:'#ffffff'}}},
  facteur:{coul:'#ff6a5a',timbre:1,look:{...A,corps:'elance',tete:4,nez:3,sourcils:1,peau:5,coiffure:'court',cheveux:0,haut:'chemise',bas:'bermuda',chaussures:'course',accessoire:'casquette',teintes:{haut:'#e8402a',accent:'#ffd84a',bas:'#26304a',chaussures:'#ffffff'}}},
  // Académie.
  accueil:{coul:'#9ae0ff',timbre:1.12,look:{...A,corps:'fin',tete:6,nez:1,yeux:1,iris:8,sourcils:4,cils:2,peau:3,coiffure:'carre',cheveux:1,haut:'uniforme',bas:'jupe',chaussures:'bottines',teintes:{haut:'#26346a',accent:'#ff9a2a',bas:'#26346a',chaussures:'#20242e'}}},
  ito:{coul:'#c8d0ff',timbre:.96,look:{...A,corps:'fin',tete:4,nez:4,yeux:5,iris:5,sourcils:2,cils:1,peau:1,coiffure:'long',cheveux:7,rides:1,haut:'chemise',bas:'pantalon',chaussures:'bottines',accessoire:'lunettes',teintes:{haut:'#5a4a9a',accent:'#fff4e0',bas:'#26304a',chaussures:'#20242e'}}},
  chercheuse:{coul:'#a8ffe0',timbre:1.02,look:{...A,corps:'fin',tete:3,nez:1,iris:1,sourcils:5,cils:1,peau:2,coiffure:'court',cheveux:0,haut:'blouse',bas:'pantalon',chaussures:'basses',accessoire:'lunettes',teintes:{haut:'#f0f4f8',accent:'#c86a8a',bas:'#3a3a4a',chaussures:'#2a2a34'}}},
  voisin:{coul:'#d8c8a8',timbre:.84,look:{...A,corps:'rond',tete:8,nez:3,yeux:5,iris:4,sourcils:3,peau:2,coiffure:'court',cheveux:7,barbe:1,rides:1,haut:'chemise',bas:'pantalon',chaussures:'basses',teintes:{haut:'#8a9a6a',accent:'#fff4e0',bas:'#5a4a3a',chaussures:'#3a2a20'}}},
  voisine:{coul:'#e8b8a8',timbre:1.04,look:{...A,corps:'moyen',tete:0,yeux:2,iris:6,sourcils:2,cils:1,peau:1,coiffure:'chignon',cheveux:7,rides:1,haut:'cardigan',bas:'jupe',chaussures:'sandales',accessoire:'echarpe',teintes:{haut:'#8a5a7a',accent:'#f0d8c0',bas:'#4a4a6a',chaussures:'#6a4a3a'}}},
  leo:{coul:'#ffd8b0',timbre:1.4,look:{age:11,corps:'fin',tete:0,nez:1,yeux:6,iris:13,peau:2,coiffure:'court',cheveux:3,taille:1,haut:'uniforme',bas:'short',chaussures:'basses',teintes:{haut:'#f0f2ff',accent:'#ff9a2a',bas:'#26346a',chaussures:'#ffffff'}}},
  // L'histoire de l'Acte 1 : la directrice, le père de Kaï, l'enfant qui court, l'artiste, et ceux qu'on remarque trop tard.
  aoki:{coul:'#ffe0a0',timbre:.98,look:{...A,corps:'fin',tete:7,nez:4,yeux:3,iris:10,sourcils:4,cils:1,peau:1,taille:1,coiffure:'chignon',cheveux:7,rides:1,haut:'tailleur',bas:'jupe',chaussures:'ville',accessoire:'lunettes',teintes:{haut:'#2c3a72',accent:'#ffc23a',bas:'#222c56',chaussures:'#20242e',cheveux:'#e4e0dc'}}},
  genji:{coul:'#9ab0d8',timbre:.7,taille:1.08,athleteId:5,look:{...A,corps:'moyen',tete:8,nez:2,yeux:2,iris:12,sourcils:1,peau:1,taille:4,coiffure:'court',cheveux:0,rides:1,haut:'costume',bas:'pantalon',chaussures:'basses',teintes:{haut:'#232a42',accent:'#d8ac48',bas:'#1c2236',chaussures:'#14161e',cheveux:'#3a3e4a'}}},
  naoki:{coul:'#b8e08a',timbre:1.32,look:{age:12,corps:'elance',tete:7,nez:1,yeux:2,iris:3,sourcils:5,peau:3,taille:1,coiffure:'epis',cheveux:1,haut:'debardeur',bas:'short',chaussures:'course',accessoire:'bandeau',teintes:{haut:'#e8e0c8',accent:'#5a9a5a',bas:'#3a5a7a',chaussures:'#c84a3a'}}},
  alessia:{coul:'#ffb45a',timbre:1.1,look:{...A,modele:'alessia'}},
  visiteur:{coul:'#c8c8d8',timbre:.88,look:{...A,corps:'elance',tete:4,nez:2,yeux:8,iris:10,sourcils:5,peau:2,taille:4,coiffure:'court',cheveux:3,haut:'impermeable',bas:'pantalon',chaussures:'basses',accessoire:'lunettes',teintes:{haut:'#a89a80',accent:'#d8d0c0',bas:'#5a5650',chaussures:'#3a3430'}}},
  ohm:{coul:'#7ae0c8',timbre:1.06,look:{...A,corps:'fin',tete:1,yeux:1,iris:8,peau:5,taille:2,coiffure:'rase',cheveux:0,haut:'cagoule',bas:'jogging',chaussures:'course',accessoire:'masque',teintes:{haut:'#1c2030',accent:'#4ae0b8',bas:'#141824',chaussures:'#d8fbf0'}}},
  // NULL : la sprinteuse et le gardien de l'unité quatre.
  null1:{coul:'#b86aff',timbre:.9,look:{...A,corps:'fin',tete:7,nez:4,yeux:3,iris:6,sourcils:4,cils:2,peau:6,taille:1,coiffure:'queue',cheveux:0,haut:'null1',bas:'sprint',chaussures:'course',accessoire:'masque',teintes:{haut:'#141c3a',accent:'#a85aff',bas:'#b8a0e0',chaussures:'#ece6d8',cheveux:'#7a34c8'}}},
  null2:{coul:'#8a5aff',timbre:.62,taille:1.16,look:{...A,corps:'costaud',tete:8,nez:3,yeux:8,iris:7,sourcils:3,peau:2,taille:4,coiffure:'rase',cheveux:0,haut:'null2',bas:'armure',chaussures:'basses',accessoire:'masque',teintes:{haut:'#1a1626',accent:'#b89aff',bas:'#141220',chaussures:'#26203a'}}}
 };
 // Les coachs gardent leur corps d'athlète ; Alessia a déjà sa fiche plus haut, et retrouve le sien en duel.
 const COACHS=['nael','aya','teo','malo','yara','lin','arun','mako','ewan','venus','alessia'],teintes=['#4aa8ff','#a8d8ff','#5ae07a','#ffb06a','#ff9a3a','#d07aff','#ff6ab0','#ff9a8a','#ffc86a','#ff5fb0'];
 COACHS.forEach((id,i)=>gens[id]??={athlete:i,coul:teintes[i],timbre:[1.02,1.12,1.04,.72,1.14,.92,.9,.98,1,1.06][i],taille:1});
 // Passants : une fiche tirée d'un numéro, toujours la même.
 const pick=(l,s)=>l[floor(noise(s)*l.length)];
 function passant(n,o={}){
  const {adulte=n%3!==0,...rest}=o,W=wardrobe,s=n*7.31;return {adulte,...(adulte?{}:{age:11+floor(noise(s)*4)}),corps:pick(W.corps||['fin','moyen','costaud','rond','elance'],s+1),tete:pick(adulte?[0,1,2,3,4,5,6,7,8]:[0,1,3,4,5,6,7],s+2),nez:floor(noise(s+15)*5),peau:floor(noise(s+3)*7),coiffure:pick(['court','epis','ebouriffe','carre','long','queue','afro','boucle','tresses','chignon','meche'],s+4),
   cheveux:floor(noise(s+5)*(adulte?9:13)),yeux:floor(noise(s+6)*9),iris:pick([0,0,1,2,3,4,5,8,9,10,11,12,13],s+7),sourcils:floor(noise(s+16)*6),cils:pick([0,0,1,2],s+14),haut:pick(['tee','capuche','chemise','raye','bombers','surchemise','teddy','cardigan'],s+8),bas:pick(['short','pantalon','jogging','jupe','bermuda'],s+9),chaussures:floor(noise(s+10)*4),accessoire:noise(s+11)<.35?pick(['lunettes','casquette','echarpe','bonnet'],s+12):0,palette:floor(noise(s+13)*12),...rest};
 }
 const eleve=n=>passant(n,{adulte:false,haut:'uniforme',bas:n%2?'short':'jupe',palette:0,teintes:{haut:n%4?'#f4f6ff':'#26346a',accent:'#ff8a2a',bas:'#26346a',chaussures:'#ffffff'}});
 // Fiche complète d'un personnage nommé : à poser dans une scène.
 const un=(id,o={})=>{const g=gens[id];return {id,look:g.look,athlete:g.athlete,coul:g.coul,timbre:g.timbre,...(g.taille?{taille:g.taille}:{}),...o}};

 // ── Le Spark de tous les jours : un objet accroché au corps de celui qui le fait bouger. x devant, y en haut, z à sa droite.
 const jouet=(h,key,make,mat)=>{const o=h.jouets??={};if(!o[key]){const g=new THREE.Group(),b=new Moule();b.dessous=true;make(b);b.mesh(g,mat);h.rig.root.add(g);o[key]=g}return o[key]};
 const eclair=(b,seed,c=0xfff2a0,r=.4)=>b.lum(()=>{for(let k=0;k<3;k++){let p=[0,0,0];for(let i=1;i<5;i++){const q=[(noise(seed+i+k*7)-.5)*r*2,(noise(seed+i+k*7+3)-.5)*r*2,(noise(seed+i+k*7+5)-.5)*r*2];b.bar(p,q,.025,c);p=q}}});
 const balle=(b,c=0xf0802a,r=.2)=>{b.blob(0,0,0,r,r,r,c,3,.03);for(const [a,e] of [[[r,0,0],[0,r,0]],[[0,r,0],[-r,0,0]],[[-r,0,0],[0,-r,0]],[[0,-r,0],[r,0,0]]])b.bar(a,e,.03,0x3a2018)};
 const spark={
  // Ballon qui flotte au-dessus de la main levée ; pour tout autre geste il attend à la hanche, jamais devant le visage.
  levite(h,t){const o=jouet(h,'balle',b=>balle(b)),e=jouet(h,'eclair',b=>eclair(b,3,0x9ad8ff,.34)),but=h.geste==='levite'?1:0,k=h.leve=mix(h.leve??but,but,.12);o.position.set(mix(.1,.48,k),mix(1.1,1.86,k)+(.05+.06*k)*sin(t*3.5),mix(.8,.66,k));o.rotation.set(t*2,t*3,0);e.position.copy(o.position);e.rotation.y=floor(t*9)*1.3;e.visible=noise(floor(t*9))>.3},
  // Le petit carnet de Fiona, dans sa main gauche quand elle note.
  carnet(h){const o=jouet(h,'carnet',b=>{b.box(0,0,0,.24,.03,.32,0x6a4ac8);b.box(0,.03,0,.21,.02,.29,0xfff6e0)});o.visible=h.geste==='tablette';if(o.visible)h.rig.root.worldToLocal(o.position.copy(h.point('main-1'))).add({x:.06,y:.05,z:.06})},
  dribble(h,t){const o=jouet(h,'balle',b=>balle(b)),u=(t/.55)%1;o.position.set(.5,.22+.95*abs(cos(PI*u)),.36)},
  etincelles(h,t){for(let i=0;i<2;i++){const e=jouet(h,'e'+i,b=>eclair(b,i*9+1,[0xffe04a,0xff9ad8][i],.3));e.position.set(.5,1.35+.1*sin(t*3),i?.16:-.16);e.rotation.set(floor(t*11+i)*2.1,0,floor(t*7)*1.1);e.scale.setScalar(.6+.7*noise(floor(t*11)+i*4))}},
  // Le peintre : des oiseaux sortent de la toile.
  toile(h,t){jouet(h,'chevalet',b=>{for(const z of [-.4,.4])b.bar([1.05,0,z],[1,1.9,z*.5],.06,0x8a5430);b.box(1,.9,0,.06,.9,1.2,0xfffaf0);b.at(.96,1.35,0,-PI/2,()=>{b.tri([-.4,-.3,0],[.1,-.3,0],[-.15,.2,0],0x4aa8d8);b.tri([.0,-.3,.01],[.45,-.3,.01],[.2,.1,.01],0x5ac86a);b.box(.25,.15,.01,.16,.16,.01,0xffc23a)})});
   for(let i=0;i<4;i++){const o=jouet(h,'oiseau'+i,b=>b.lum(()=>{for(const s of [-1,1])b.tri([0,0,.1],[s*.24,.12,-.04],[0,0,-.1],[0xff6ab0,0x5ad0ff,0xffd23a,0x8ae05a][i])})),u=(t*.16+i*.25)%1,a=u*7+i;o.position.set(1+.9*u*cos(a),1.5+1.7*u,1.1*u*sin(a));o.rotation.y=-a;o.scale.set((.3+u)*(.4+abs(sin(t*9+i))),1,.3+u);o.visible=u<.96}},
  // Le jardinier : la fleur pousse sous ses mains.
  pousse(h,t){const u=(t*.22)%1,k=min(1,u*1.6);const o=jouet(h,'plante',b=>{b.bar([0,0,0],[.02,.9,0],.05,0x4a9a3a);for(const [y,s] of [[.3,1],[.5,-1],[.68,1]])b.tri([0,y,0],[s*.04,y+.05,s*.3],[0,y+.18,s*.16],0x6ac04a);for(let i=0;i<6;i++){const a=i/6*TAU;b.blob(.14*cos(a),.98,.14*sin(a),.11,.06,.11,0xff8ac0,i,.1)}b.blob(0,1.01,0,.08,.07,.08,0xffd23a,2,.1)}),g=jouet(h,'halo',b=>b.lum(()=>{for(let i=0;i<7;i++)b.blob(.4*cos(i*2.4),.1*i,.4*sin(i*2.4),.03,.03,.03,0xc8ff8a,i,0)}));o.position.set(.78,0,0);o.scale.setScalar(.12+.88*k);g.position.set(.78,.1,0);g.rotation.y=t*2;g.scale.setScalar(.5+.6*k)},
  // Le marchand : ses fruits tournent sans qu'il les touche.
  fruits(h,t){for(let i=0;i<5;i++){const o=jouet(h,'f'+i,b=>b.blob(0,0,0,.13,.13,.13,[0xe8402a,0xff9a2a,0x9ad03a,0xffd23a,0xc84ac0][i],i,.06)),a=t*3.4+i*TAU/5;o.position.set(.45+.06*sin(a*2),1.95+.52*sin(a),.62*cos(a));o.rotation.x=a}},
  charge(h,t){const o=jouet(h,'charge',b=>{b.box(0,0,0,1.1,.75,1.3,0xb87a40);b.box(0,.75,.05,1,.7,1.15,0xc88a4a);b.box(0,1.45,-.05,.85,.6,.9,0xa86a34);for(const y of [.3,1,1.7])b.box(.5,y,0,.14,.1,1.2,0x7a4a28)}),e=jouet(h,'force',b=>eclair(b,8,0xa8d8ff,.8));o.position.set(.72,1.18+.03*sin(t*3),0);o.rotation.z=.03*sin(t*2);e.position.set(.72,1.6,0);e.rotation.y=floor(t*6);e.visible=noise(floor(t*6))>.55},
  rubans(h,t){for(let i=0;i<2;i++){const o=jouet(h,'r'+i,b=>b.lum(()=>{let p=[0,0,0];for(let j=1;j<9;j++){const a=j*.42,q=[-.2*j*cos(a*.3),.14*sin(a*2),.2*j*sin(a*.5)];b.bar(p,q,.1-.009*j,j%2?0xff7a3a:0xffc23a,.02);p=q}}));const a=t*2.6+i*PI;o.position.set(.7*cos(a),1.35+.5*sin(t*1.96+i*PI),.7*sin(a));o.rotation.y=-a+PI/2}},
  ballonpied(h,t){const o=jouet(h,'foot',b=>{b.blob(0,0,0,.16,.16,.16,0xffffff,3,.02);for(let i=0;i<5;i++)b.blob(.12*cos(i*2.4),.1*sin(i*1.9),.12*sin(i*2.4),.05,.05,.05,0x26304a,i,.05)}),u=(t/.7)%1;o.position.set(.42,.32+1*4*u*(1-u)*.8,.12);o.rotation.z=-t*6},
  aura(h,t){const o=jouet(h,'aura',b=>b.lum(()=>{for(let i=0;i<10;i++){const a=i*2.4;b.bar([.5*cos(a),.2*i,.5*sin(a)],[.52*cos(a),.2*i+.34,.52*sin(a)],.025,h.teinteAura||0x8ad0ff)}}));o.rotation.y=t*2.2;o.position.y=.3*((t*1.4)%1)}
 };
 return {gens,un,passant,eleve,spark,jouet,balle,eclair,COACHS};
})();
