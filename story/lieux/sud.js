'use strict';
// HISTOIRE, LE SUD DE LA RÉGION : quartier résidentiel, centre-ville, plage. Chaque zone a son propre repère ; le nord est vers -z, l'est vers +x.
// Les positions relatives viennent de SPARK-Concepts/Hikari-Acte-1.zip ; les distances sont celles d'un vrai quartier (voir CONCEPTION.md, « L'échelle du monde »).
const HEURES={aube:{light:'aube',fog:0xf4c8a8,ciel:['aube',{peint:'ciel-matin',haut:0x5a8ad8,bas:0xffd0a0,sol:0xe8a890,soleil:[.9,26,0xfff2c8],nuages:0xffe4d4}]},matin:{light:'matin',fog:0xc4e6f4,ciel:['matin',{peint:'ciel-soleil',haut:0x2a86e0,bas:0xbfe8fa,sol:0xa8d8f0}]},
 journee:{light:'matin',fog:0xc4e6f4,ciel:['matin',{peint:'ciel-soleil',haut:0x2a86e0,bas:0xbfe8fa,sol:0xa8d8f0}]},apresmidi:{light:'apresmidi',fog:0xd8e4e0,ciel:['apresmidi',{peint:'ciel-nuages',haut:0x3a86d8,bas:0xe8ecd8,sol:0xc8d8d8}]},
 fincours:{light:'dore',fog:0xf0c890,ciel:['fincours',{peint:'ciel-nuages',teinte:0xffdca8,haut:0x4a7ac8,bas:0xffd890,sol:0xe0b088,soleil:[Math.PI+.7,34,0xfff0b0]}]},nuit:{light:'nuit',fog:0x2c3a70,ciel:['nuit',{peint:'ciel-nuages',teinte:0x4a5aa0,haut:0x0c1440,bas:0x34488c,sol:0x202c5c,soleil:[Math.PI+.4,120,0xf4f2dc],etoiles:90}]},
 soir:{light:'soir',fog:0xe89a80,ciel:['soir',{peint:'ciel-couchant',haut:0x4a4aa0,bas:0xffa466,sol:0xc86a70,soleil:[Math.PI+.7,22,0xffe08a],nuages:0xff9a8a}]}};
const sud=(()=>{
 const {C,M}=mobilier,{noise,mix}=monde,{zone}=hikari,{sin,cos,PI,max,min,abs,floor}=Math,TAU=PI*2,E=0,S=PI/2,O=PI,N=-PI/2,D=pieces,doux=k=>{k=max(0,min(1,k));return k*k*(3-2*k)};
 const CAM={dist:11.5,pitch:.3,yaw:0,fov:46,haut:1.9},T3=[C.bleu,C.tuile,C.bleu,[0x4a8a7a,0x3a7a6a,0x5a9a88]],MURS=[0xf4e6cc,0xf6ecd8,0xeadcc8,0xe4e4ea,0xf6dcc4];
 // Une maison ordinaire, jamais la même que sa voisine : une façon de bâtir et des habitants (architecture.js).
 const maison=(seed,o={})=>{const n=q=>noise(seed*3.7+q),{STYLES,METIERS}=mobilier,style=STYLES[floor(n(16)*4)];return {graine:seed,style,metier:METIERS[(seed*5+floor(n(18)*3))%METIERS.length],w:8.8+3.2*n(1),d:7+1.6*n(2),etages:n(3)>.42?2:1,tons:T3[floor(n(4)*4)],mur:MURS[floor(n(5)*5)],porte:[-1,1,1,-1,0][floor(n(6)*5)],...o}};
 // Ligne électrique le long d'une rue : un poteau tous les pas mètres, les fils suivent.
 const ligneElec=(Z,r,pas,q,de=4)=>{const P=[],d=r.L/(r.ax.length-1);let s=de;r.ax.forEach(([x,z,gx,gz],i)=>{if(i*d<s)return;s+=pas;const w=(r.larg/2+r.trot+.2)*q,X=x-gz*w,Y=z+gx*w;if(!Z.surRue(X,Y,r,.6))P.push([X,Y,Math.atan2(gx,gz)])});P.forEach(([x,z,a])=>Z.met('poteau',x,z,a));
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],x0=(a[0]+b[0])/2,z0=(a[1]+b[1])/2;Z.items.push({x:x0,z:z0,ry:0,fn:(k,q)=>{const Y=q.v([0,0,0])[1];D.fils(q,[[a[0]-x0,Z.sol(a[0],a[1])-Y,a[1]-z0],[b[0]-x0,Z.sol(b[0],b[1])-Y,b[1]-z0]])}})}return P};
 // Ce qui se pose au bord d'une rue, du côté de (x,z) et tourné vers elle : un objet, un arrêt de bus, une voiture (le long du trottoir de l'avenue, sinon sur sa place en retrait).
 const auBord=(Z,r,nom,x,z,tint,ecart=.7)=>{const [X,Y,a]=Z.bordDe(r,x,z,ecart);Z.met(nom,X,Y,a,1,tint)};
 const arret=(Z,r,x,z)=>Z.pose(...Z.bordDe(r,x,z,1.7),k=>D.abribus(k),{sol:[6,2.6],carte:'bus'});
 const garer=(Z,r,x,z,c)=>{const rue=r.type==='route';Z.pose(...Z.bordDe(r,x,z,rue?-r.trot-1.05:1.4),(k,b)=>{if(!rue)b.en('asphalte',()=>b.rect(-2.7,-1.2,2.7,1.4,.055,0x646a7a));k.put('voiture',0,0,0,1,c)},{sol:rue?[3.6,1.8]:[5.4,2.6],niveler:!rue,carte:0})};
 // Barrière d'un quai, du côté q de sa rue : elle s'ouvre devant chaque pont et chaque chemin.
 const garde=(Z,r,q)=>{let l=[];const fin=()=>{if(l.length>2)Z.ligne('barriere',l.filter((_,i)=>i%5===0||i===l.length-1));l=[]};for(const [x,z,gx,gz] of r.ax){const w=(r.larg/2+1.6)*q,X=x-gz*w,Y=z+gx*w;if(Z.surRue(X,Y,r,.4))fin();else l.push([X,Y])}fin()};
 const VOIT=[0x58a8d8,0xf0c040,0xffffff,0xe8604a,0x7ac0a0,0x8a94b0];
 // Passage piéton : les bandes, en travers d'une avenue.
 const passage=(Z,r,x,z,l=r.larg)=>Z.pose(...Z.bordDe(r,x,z,-r.larg/2-r.trot).map((v,i)=>i===2?v+S:v),(k,b)=>{for(let i=0;i<6;i++)b.rect(-l/2+.3+i*l/6,-1.5,-l/2+.3+(i+.55)*l/6,1.5,.13,0xfffaf0)},{});
 // Panneau d'orientation : une flèche et un dessin.
 const fleche=(Z,x,z,dir,dessin)=>Z.pose(x,z,0,(k,b)=>{M.panneau(b,0,0,0,b=>{const s=dir;b.bar([-.4*s,0,0],[.3*s,0,0],.1,0xf07a2a);s>0?b.tri([.28,-.2,.03],[.56,0,.03],[.28,.2,.03],0xf07a2a):b.tri([-.28,.2,.03],[-.56,0,.03],[-.28,-.2,.03],0xf07a2a);dessin?.(b)});k.round(0,0,.2,2,{clear:1})},{});

 // ── 01. QUARTIER RÉSIDENTIEL.
 zone('residentiel',{vue:[[-40,34,176],[-30,4,60],[-8,26,128],[-20,6,0],48],bornes:[-172,-188,172,186],heures:HEURES,cam:CAM,
  relief:(x,z)=>4.6*doux((40-z)/210)+1.6*sin(x*.021+1)*cos(z*.016)+2.4*doux((abs(x)-90)/90),
  horizon(b,p){p.plaine(b);p.mer(b,.15,PI-.15);p.monts(b,PI+.2,TAU-.2,{h:86,n:13});p.collines(b,PI,TAU,{n:16});p.academie(b,-PI/2+.16,{R:300,s:.8});p.ville(b,-PI/4,{R:225,L:120,h:30,n:18});p.collines(b,-.5,.3,{h:18,n:6});p.collines(b,PI-.3,PI+.4,{h:20,n:6})},
  plan(Z){
   const av=Z.route('avenue',6,[[0,252],[0,186],[-2,140],[-6,100],[2,50],[4,6],[-2,-50],[8,-110],[9,-148]],'route');
   const rm=Z.route('rue_maison',4,[[-4,114],[-36,118],[-62,119.8],[-90,121],[-130,117],[-150,92],[-152,60],[-146,20],[-138,-6],[-136.5,-9]],'rue');
   const rl=Z.route('rue_labo',5,[[4,6],[-30,10],[-66,6],[-106,-4],[-138,-6]],'dalle');
   const re=Z.route('rue_est',4,[[2,52],[40,56],[84,50],[126,44],[146,16],[142,-30],[120,-66],[78,-84],[36,-92],[5,-96]],'rue');
   const rc=Z.route('rue_centre',5,[[118,-68],[146,-75],[172,-78],[236,-78]],'rue');
   const rp=Z.route('rue_parc',4.4,[[-3,112],[40,116],[90,112],[132,98],[142,70],[136,50],[131,41.5]],'dalle');
   Z.route('venelle_o',2.6,[[-83,117.6],[-80,96],[-74,70],[-78,40],[-70,8]],'terre');Z.route('venelle_e',2.6,[[72,113],[70,92],[78,74],[74,52]],'dalle');Z.route('venelle_n',2.6,[[-2,-50],[-36,-58],[-70,-66],[-104,-74],[-140,-60],[-146,-30],[-139,-8]],'terre');
   Z.route('allee_labo',5.4,[[-104,-5],[-104,-27.5]],'dalle');Z.route('sentier_mer',2.4,[[-128,116],[-142,136],[-128,158],[-84,166],[-36,164],[-2,158]],'terre');Z.route('jeux',2.6,[[44,56],[46,32],[43,11]],'dalle');Z.route('basket',2.6,[[100,48],[98,28],[92,5]],'dalle');Z.route('potager',2,[[122,-96.5],[119,-82],[114.5,-69]],'terre');Z.route('oratoire',2,[[-74.5,69],[-66.8,71]],'terre');Z.route('etang',2.4,[[-44,9],[-46,-8],[-40,-26],[-22,-40],[-3,-46]],'terre');
   Z.sortie('centre',172,-78,7,1,0);Z.sortie('plage',0,186,7,0,1);
   // La maison du joueur : toit orange, vélo jaune, boîte rouge, jardin derrière.
   Z.pose(-62,110,0,(k,b)=>{
    maisonnee.exterieur(k);
   },{sol:[27,31,-8.5],carte:'maison_joueur',masse:[15,6,8,C.mur,C.tuile[0],-4]});
   Z.spot({x:-62,z:110.9,r:.95,vers:['foyer',0,3.2,-S],porte:1});Z.spot({x:-62,z:101.5,r:.9,vers:['foyer',-6.9,2.65,0],porte:1});
   // Le laboratoire du docteur Kanda.
   Z.pose(-104,-42,0,k=>{D.labo(k,0,0);reperes.anneau(k);k.put('borne',-3.8,17);k.put('borne',3.8,17);for(const [x,z,s] of [[-13.5,14.5,1.2],[-11,16.5,1],[11,16,1.2],[13.4,14,1],[14,4,1.2],[-14.5,8,1.2],[-8.5,18,.9],[8,17.6,.9]])k.put('hortensia',x,z,x,s);for(const [x,z] of [[-12,17.6],[12,18.4],[-15.5,12],[16,10]])k.put('rocher',x,z,x,.8);k.put('cerisier',-19,8,1,1.3);k.put('cerisier',19,6,2,1.2);k.put('banc',-7,19.4,0);coins.labo(k);k.put('sapin',-16,-12,0,1.3);k.put('sapin',17,-10,0,1.4);},{sol:[40,40,1],carte:'labo',loin:reperes.anneauLoin});
   Z.pose(-104,-13.5,0,k=>reperes.porte(k),{sol:[12,2],niveler:false,carte:0,loin:reperes.porteLoin});
   Z.spot({x:-104,z:-27.9,r:1.2,vers:['labo_accueil',0,3.6,-S],porte:1});
   // Les rues habitées.
   Z.rangee([-30,107],[-12,104],1,i=>maison(3));Z.rangee([-96,112],[-122,107],0,i=>0);
   Z.rangee([-128,105],[-98,110],2,i=>maison(11+i));                        // au nord de la rue de la maison, à l'ouest
   Z.rangee([-24,127],[-122,130],6,i=>i===3?null:maison(20+i));             // au sud, façades vers la rue
   Z.rangee([-161.5,100],[-161.5,40],3,i=>maison(30+i));Z.rangee([-136,24],[-140,96],4,i=>maison(40+i));
   Z.rangee([-15,86],[-10.6,26],4,i=>maison(50+i));Z.rangee([12,24],[8,46],1,i=>0);Z.rangee([-60,18],[-20,20],0,i=>0);
   Z.rangee([-66,-4],[-22,1],2,i=>maison(60+i));Z.rangee([-19,21],[-67,16.5],3,i=>maison(64+i));Z.rangee([-88,14],[-128,4],0,i=>0);
   Z.rangee([20,45],[36,47],1,i=>maison(70));Z.rangee([56,44],[88,41],2,i=>maison(72+i));Z.rangee([118,34],[134,16],1,i=>maison(76));Z.rangee([156,-34],[158,26],3,i=>maison(80+i));
   Z.rangee([20,106],[62,107],3,i=>maison(90+i));Z.rangee([84,104],[122,92],2,i=>maison(94+i));Z.rangee([125,113.5],[30,130],6,i=>i===2?null:maison(100+i));
   Z.rangee([128,-44],[96,-70],2,i=>maison(110+i));Z.rangee([28,-103],[86,-94],4,i=>maison(114+i));Z.rangee([70,-74],[24,-82],3,i=>maison(120+i));
   Z.rangee([-8,-104],[-7,-154],3,i=>maison(130+i));Z.rangee([22,-152],[20,-112],2,i=>maison(140+i));Z.rangee([140,-90],[158,-92.4],1,i=>maison(133));Z.rangee([160,-64],[143,-61],1,i=>maison(142));Z.rangee([-14,-64],[-10,-90],1,i=>maison(146));
   // Le long du chemin qui mène au laboratoire : la placette, le verger et son étal, le terrain improvisé, les tournesols, le petit sanctuaire.
   Z.pose(-90.6,108.4,0,k=>coins.placette(k),{sol:[11,11],carte:'place'});Z.pose(-101,72,0,k=>coins.verger(k),{sol:[28,25],fondu:8,carte:'potager'});Z.pose(-81,57,S,k=>coins.etal(k),{sol:[4,3],carte:0});
   Z.ligne('barriere',[[-86,84],[-85.4,62]],{pas:6});Z.ligne('barriere',[[-86,84],[-115,84]],{pas:6});Z.ligne('haie',[[-115.6,84],[-115.6,60]],{pas:8});
   Z.pose(-103,37,0,k=>coins.foot(k),{sol:[30,18],fondu:7,carte:'terrain'});Z.pose(-54,43,.06,k=>coins.tournesols(k),{sol:[24,16],fondu:7,carte:'potager'});Z.pose(-61,71,-S,k=>coins.sanctuaire(k),{sol:[11,11],fondu:6,carte:'sanctuaire'});
   Z.ligne('muret',[[-72,28],[-76.4,43],[-72.6,60]],{pas:5,args:[.7]});
   // Aire de jeux, terrain de basket de quartier, étang, potagers.
   Z.pose(40,4,0,k=>{D.jeux(k);k.put('banc',-9.4,-1,S);k.put('banc',9.6,2,-S);k.put('lampe',-8.6,6);k.put('lampe',8,-6)},{sol:[24,18],carte:'jeux'});
   Z.pose(90,-6,0,k=>{D.terrains.basket(k);k.put('banc',-6,10.4,O);k.put('banc',6,10.4,O);k.put('distributeur',18,10,0)},{sol:[36,26],carte:'terrain'});
   const et=Z.lac(-62,-32,17,12,null,1.6);
   Z.spot({x:-47.6,z:-32,r:1.1,y:.9,id:'barrette',type:'agir'});Z.pose(-44,-32,0,(k,b)=>{for(let i=0;i<6;i++)b.box(-3.4+i*-1.1+4,.34,0,1.02,.12,2,[0xc08a52,0xb07a44][i%2]);k.floor({x0:-5.2,x1:1.4,z0:-1,z1:1,y0:.46,y1:.46});for(const x of [-4,0])for(const z of [-.8,.8])b.cyl(x,-2,z,.12,.12,2.8,5,0x7a4a26)},{yf:()=>et.niveau+.1,sol:[2,2,0],niveler:false,carte:0});
   Z.pose(122,-104,0,(k,b)=>{M.barriere(k,-11,-7,11,-7);M.barriere(k,-11,7,-2,7);M.barriere(k,2,7,11,7);for(const s of [-1,1])M.barriere(k,s*11,-7,s*11,7);for(let i=0;i<5;i++){b.box(0,0,-5+i*2.3,19,.18,1,0x7a4a2a);for(let j=0;j<17;j++)b.blob(-8.6+j*1.07,.4,-5+i*2.3,.32,.3,.32,0,i*20+j,.3,i%2?C.feuille:C.sombre)}b.box(8.4,0,-5.4,2.4,2,2,0x9a5a30);M.toit(b,8.4,2,-5.4,2.4,.8,2,C.tuile,.3);k.solid(8.4,-5.4,2.4,2,2.6)},{sol:[24,16],carte:'potager'});
   // Mobilier de rue.
   for(const [r,x,z] of [[av,-10,146],[av,10,-30],[av,2,-128],[av,10,84],[rl,-114,-9.8]])arret(Z,r,x,z);
   for(const z of [108,14,58,-90])passage(Z,av,0,z);
   [[av,-10,70],[av,9,30],[av,6,-70],[av,14,-140],[av,-6,164],[rm,-41,110],[re,63,60],[re,150,-14],[rp,85,118]].forEach(([r,x,z],i)=>garer(Z,r,x,z,VOIT[i%6]));
   Z.bordure(av,'lampe',26,3.4);Z.bordure(rm,'lampe',28,1.4,1,10);Z.bordure(rc,'lampe',28,1.4,1,14);Z.bordure(re,'lampe',28,1.4,-1,14);ligneElec(Z,rm,24,-1,40);ligneElec(Z,re,26,1,6);Z.bordure(rl,'lampe',24,1.1,1,6);Z.bordure(rp,'lampe',30,1,-1,12);
   Z.bordure(av,['arbre2','cerisier','arbre'],19,5.4,0,8);for(const [r,x,z] of [[rm,-18,110],[re,30,60],[rl,-17,14],[av,9,-54],[re,105,43],[rm,-131,110]])auBord(Z,r,'distributeur',x,z,x>0?0x9ad0ff:undefined);
   for(const [r,x,z] of [[rm,-20,110],[re,32,60],[rl,-119,-10],[av,-9,-44]])auBord(Z,r,'poubelle',x,z);for(const [x,z,r] of [[-116,-13,0],[-92,-13,0],[-60,-16.6,O],[-81.5,-28,S],[24,10,-S]])Z.met('banc',x,z,r);
   {const P=[[-11,132],[-13,104],[-9,76],[-6,48],[-5,20],[-9,-8],[-12,-36],[-9,-64],[-4,-92],[-2,-120],[0,-150]];for(const [x,z] of P)Z.met('poteau',x,z,.1);for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];Z.items.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,ry:0,fn:(k,q)=>{const [X,Y]=q.v([0,0,0]),x0=(a[0]+b[0])/2,z0=(a[1]+b[1])/2;D.fils(q,[[a[0]-x0,Z.sol(...a)-Y,a[1]-z0],[b[0]-x0,Z.sol(...b)-Y,b[1]-z0]])}})}}
   Z.pose(163,-77,S,k=>D.arche(k,{l:12}),{});Z.pose(9,-157,0,k=>scenes.bancRond(k,'cerisier',1.4,2.2),{sol:[7,7]});Z.pose(0,178,0,k=>D.arche(k,{l:12,tons:C.bleu}),{});
   reperes.panneau(Z,-9.4,.4,{o:'labo',n:'fontaine',s:'mer'});reperes.panneau(Z,-3.6,-88,{e:'fontaine',s:'maison'});
   Z.pose(20,-13,0,k=>reperes.cerisier(k),{sol:[12,12],fondu:8,carte:'place',loin:reperes.cerisierLoin});
   // Ce qui pousse. Les bois de l'ouest et du sud cachent les sentiers.
   Z.semer(['arbre','arbre2','chene','cerisier'],[-166,-180,166,176],330,5,{marge:2.6});Z.semer(['massif0','massif1','massif2','buisson','hortensia'],[-166,-180,166,176],520,2,{marge:1.7});Z.semer(['touffe','hautes','fleurs','touffe','hautes'],[-166,-180,166,180],2100,6,{marge:.5,occupe:0});Z.semer(['chene','sapin','arbre2'],[-166,-150,-70,-84],70,8,{marge:2.6});Z.semer(['rocher','galet','rocher2'],[-160,-170,160,176],60,9,{marge:2.4});Z.semer(['palmier'],[-120,150,120,180],22,12,{marge:2.4});Z.semer(['roseau'],[-84,-48,-42,-18],60,14,{marge:.4,si:(x,z)=>abs(Math.hypot((x+62)/17,(z+32)/12)-1.12)<.16});
   Z.sons=[['oiseaux',-60,60,50,.5],['oiseaux',80,-60,50,.5],['oiseaux',60,70,40,.4],['feuillage',-110,-110,50,.5],['mer',0,196,60,.6]];
  }});

 // ── 02. CENTRE-VILLE.
 zone('centre',{vue:[[-46,30,150],[0,3,60],[-26,24,82],[0,3,-20],48],bornes:[-162,-216,162,212],clos:[[156,79,5],[-159,110,5]],heures:HEURES,cam:{...CAM,dist:12,pitch:.28},rebord:8,
  relief:(x,z)=>3.2*doux((-60-z)/150)+.8*sin(x*.02)*cos(z*.02)+2*doux((abs(x)-100)/60),
  vues:[{x0:-40,x1:40,z0:-40,z1:26,dist:14,pitch:.27,haut:2.6,fov:50}],
  horizon(b,p){p.plaine(b);p.monts(b,PI+.2,TAU-.2,{h:92,n:13});p.collines(b,PI-.2,TAU+.2,{n:18,h:28});p.academie(b,-PI/2+.1,{R:285,s:.92});p.mer(b,.35,PI-.35,{R:260,k:.3});p.collines(b,.0,.4,{h:18,n:5});p.collines(b,PI-.4,PI,{h:18,n:5})},
  plan(Z){
   Z.riviere([[-240,104],[-160,100],[-80,92],[0,96],[70,100],[130,90],[240,92]],15,-1.7,{fond:1.5,berge:5});
   const as=Z.route('avenue_sud',6,[[0,160],[0,128],[0,112]],'route');
   const mail=Z.route('mail',8,[[0,82],[0,62],[0,34]],'dalle');
   const com=Z.route('rue_commerces',12.6,[[-158,-4],[-118,-2],[-80,-6],[-36,-6]],'dalle'),com2=Z.route('rue_commerces_e',12.6,[[36,-6],[80,-6],[118,-6.6],[156,-6.4]],'dalle');
   const an=Z.route('avenue_nord',6,[[0,-40],[-2,-80],[5,-118],[-1,-142],[-30,-154],[-90,-150],[-162,-150],[-226,-150]],'route');
   const qs=Z.route('quai_sud',4,[[-130,119.4],[-80,112],[-8,115],[8,115],[70,121],[134,113.4]],'dalle'),qn=Z.route('quai_nord',4,[[-150,82],[-80,72],[-8,77],[8,77],[70,80],[150,70]],'dalle');
   Z.route('rue_o',4.6,[[-80,72],[-84,40],[-80,-4],[-86,-50],[-70,-96],[-2,-100]],'dalle');Z.route('rue_e',4.6,[[80,79],[86,40],[80,-6],[88,-56],[70,-104],[4,-110]],'dalle');
   Z.route('ruelle_o',2.8,[[-120,-2],[-122,-36],[-112,-66],[-84,-60]],'dalle');Z.route('ruelle_e',2.8,[[122,-8],[123,-44],[108,-72],[86,-62]],'dalle');Z.route('ruelle_place',2.6,[[-36,17.5],[-58,26],[-84,30]],'dalle');Z.route('rue_marche',4,[[36,14],[58,26],[85,34]],'dalle');
   const so=Z.route('rue_sud_o',5,[[0,160],[-46,156],[-100,159],[-134,152],[-162,150],[-226,150]],'rue');const se=Z.route('rue_sud_e',4.4,[[0,160],[50,158],[104,162],[136,144],[132,114]],'dalle');
   Z.route('belvedere',2.4,[[-157,-4],[-158,-30],[-154,-50],[-142,-92],[-122,-99],[-100,-108],[-68,-98]],'terre');
   Z.route('berge_o',2.4,[[-149,82],[-147,54],[-152,26],[-150,2]],'terre');Z.route('berge_e',2.4,[[149,70],[147,46],[151,22],[149,-1]],'terre');
   Z.sortie('residentiel',-162,150,7,-1,0);Z.sortie('route',-162,-150,7,-1,0);
   // Le grand pont rouge et ses deux petits frères.
   Z.enjambe(0,96,0,24,10,k=>{D.pont(k,{L:24,l:10,A:1.9});for(const z of [13.6,-13.6])for(const s of [-1,1])k.put('lampe',s*7.4,z);k.sound('riviere',0,0,40,.8)});
   Z.enjambe(-80,92,0,22,5,k=>{D.pont(k,{L:22,l:5,A:1.2,genre:'bois'});k.sound('riviere',0,0,34,.7)});Z.enjambe(76,100,0,22,5,k=>{D.pont(k,{L:22,l:5,A:1.2,genre:'bois'});k.sound('riviere',0,0,34,.7)});
   Z.route('acces_o',3,[[-80,115],[-80,103]],'dalle');Z.route('acces_e',3,[[76,122],[76,111]],'dalle');Z.route('acces_o2',3,[[-80,81],[-80,71]],'dalle');Z.route('acces_e2',3,[[76,89],[76,79]],'dalle');Z.route('acces_s',9,[[0,114],[0,108]],'dalle');Z.route('acces_n',9,[[0,84],[0,76]],'dalle');
   // La grande place et sa fontaine.
   Z.place(-36,-40,36,34,{size:1.9});Z.pose(0,-3,0,(k,b)=>{b.ring(0,0,8.4,9,.075,0xf0a83a,32);b.ring(0,0,15,15.5,.075,0xb89c7c,40);D.fontaine(k);for(let i=0;i<8;i++){const a=i*PI/4+PI/8;k.put('banc',9.8*cos(a),9.8*sin(a),-a-S);k.put('vasque',13*cos(a+.39),13*sin(a+.39),0,.9)}},{carte:'fontaine'});
   for(const [x,z] of [[-30,-34],[30,-34],[-30,28],[30,28],[-30,-3],[30,-3]])Z.met('lampe',x,z);for(const [x,z,s] of [[-26,-28,1.4],[26,-28,1.4],[-26,22,1.3],[26,22,1.3]])Z.pose(x,z,0,(k,b)=>{b.box(0,0,0,3.6,.5,3.6,0xe8dccc);b.box(0,.5,0,3.2,.04,3.2,0x7ab834);k.solid(0,0,3.6,3.6,.6,0,{clear:1});k.put('cerisier',0,0,x,s,undefined,.4)},{});
   // Commerces : façades vers la rue commerçante, étages au-dessus.
   // Le trottoir d'un commerce lui appartient : ses dalles, sa ligne de couleur, ce qu'il sort le matin. av : profondeur jusqu'à la rue.
   const shop=(x,z,genre,store,o={})=>{const w=o.w||12,av=o.av||2.6;return Z.pose(x,z,o.ry||0,(k,b)=>{if(o.n)D.immeuble(k,{w,d:9,n:o.n,mur:o.mur,tons:o.tons||C.bleu,seed:abs(floor(x))+(o.g||0),boutique:{genre,store,porte:o.porte||0}});else M.maison(k,0,0,{w,d:8,tons:o.tons||C.tuile,etages:2,boutique:{genre,store,porte:o.porte||0}});coins.seuil(b,w+1.6,av,x);if(o.t)b.at(0,0,4.6,0,()=>coins.terrasse(k,o.t,x));o.plus?.(k,b)},{sol:[w+2,9.5+av,(av-9.5)/2],fondu:3.5,carte:o.carte||'commerce',masse:[w,(o.n||2)*3+.5,9,o.mur||C.mur,(o.tons||C.tuile)[0],-4.5]})};
   const O1=[0xf07a2a,0xfff4e0],R1=[0xe04a3a,0xfffaf0],V1=[0x1f9a8a,0xfffaf0],J1=[0xf0b43a,0xfff8e4];
   [[-148,'fleuriste',V1,{n:3}],[-132,'disques',O1,{}],[-104,'boulanger',R1,{porte:-1}],[-91,'primeur',V1,{n:4}],[-66,'vetements',R1,{carte:'boutique',tons:C.bleu}],[-51.5,'coiffeur',J1,{n:3,porte:1}]].forEach(([x,g,s,o])=>shop(x,-13,g,s,o));
   [[51,'livres',O1,{n:3}],[66,'sport',R1,{carte:'sport',tons:C.bleu}],[98,'papeterie',J1,{n:4}],[112.4,'superette',V1,{porte:1}],[134,'cycles',V1,{n:3}],[149,'poisson',R1,{}]].forEach(([x,g,s,o])=>shop(x,-15,g,s,o));
   [[-46,'cafe',O1,{t:3,carte:'cafe',w:14,av:6.6}],[-104,'bol',R1,{av:6.6}],[-132,'outils',J1,{n:4,av:6.6}],[48,'bol',V1,{t:3,w:14,av:6.6}],[104,'disques',R1,{n:3,av:7,g:1}],[134,'boulanger',O1,{av:7}]].forEach(([x,g,s,o])=>shop(x,6,g,s,{...o,ry:O}));
   Z.spot({x:-66,z:-12.1,r:.95,vers:['boutique',0,3,-S],porte:1});Z.spot({x:-46,z:5.1,r:.95,vers:['cafe',0,3.4,-S],porte:1,dx:0});Z.spot({x:51-12*.0,z:-14.1,r:.95,vers:['librairie',0,3.4,-S],porte:1});Z.spot({x:112.4+3.6,z:-14.1,r:.95,vers:['superette',0,3.4,-S],porte:1});
   // Immeubles du nord et du sud, autour des avenues.
   const im=(x,z,ry,n,o={})=>Z.pose(x,z,ry,k=>{D.immeuble(k,{w:o.w||13,d:10,n,mur:MURS[abs(floor(x*3+z))%5],tons:T3[abs(floor(x+z))%4],seed:abs(floor(x*2+z)),boutique:o.b});scenes.parvis(k,o.w||13,6.4,abs(floor(x*2+z)))},{sol:[(o.w||13)+1,16.8,-1.8],carte:'immeuble',masse:[o.w||13,n*3+.6,10,MURS[abs(floor(x*3+z))%5],0xc8bcac,-5]});
   [[-13,-62,S,4],[-13,-80,S,5],[-11,-122,S,4],[-13,-168,0,3],[-33,-172,0,4],[-37,-139,O,3]].forEach(a=>im(...a));[[14,-58,N,5],[14,-78,N,4],[20,-134,N,5],[14,-157,N,4]].forEach(a=>im(...a));
   [[-13,142,S,3],[-9.4,173,O,4],[14,138,N,4],[9.4,173,O,3]].forEach(a=>im(...a));[[-34,-109.5,0,4],[-52,-111,0,3],[38,-120,0,4],[56,-120,0,3]].forEach(a=>im(...a));[[-75,-38,N,3],[-93.5,28,S,4],[-93.5,47,S,3],[95,30,N,4],[95.5,50,N,3],[97.6,-40,N,4]].forEach(a=>im(...a));
   [[-44,146,0,3],[-66,146,0,4],[-88,148,0,3],[44,148,0,4],[66,148,0,3],[92,150,0,4]].forEach(a=>im(...a));
   Z.rangee([-28,170],[-108,174],5,i=>maison(210+i));Z.rangee([112,176],[28,170],5,i=>maison(220+i));
   Z.rangee([-130,-26],[-127,-62],2,i=>maison(230+i));Z.rangee([-132,-163],[-48,-166],5,i=>maison(240+i));Z.rangee([-56,-139],[-90,-137],2,i=>maison(246+i));Z.rangee([128,-62],[131,-26],2,i=>maison(234+i));
   // Marché couvert, à l'est de la place ; port et barques sur le quai.
   Z.place(43,30.6,73,49);Z.pose(58,40,0,k=>{for(const [x,z,c,q] of [[-8,-3,0xf0483a,[0xe8402a,0xff8a3a,0xffd23a]],[-2,-3,0x1fa89a,[0x7ac23a,0x3a8a3a,0xb4d844]],[4,-3,0xf07a2a,[0xb87ae0,0xf08ac0,0xffffff]],[10,-3,0x2f6ad0,[0x9ad0e8,0xd0e0ea,0xf0b0a0]]])k.b.at(x,0,z,0,()=>D.etal(k,c,q));for(const [x,z] of [[-7,5],[1,6],[8,5]])k.put('caisse',x,z,x,1);k.put('carton',3,6,.4);k.sound('marche',0,0,34,.9)},{sol:[30,18],carte:'marche'});
   for(const [x,z,r] of [[-40,95,.2],[38,99,-.1],[-110,96,.1]])Z.pose(x,z,r,(k,b)=>k.live(0,0,0,b=>{b.box(0,-.1,0,4.6,.7,1.7,0xffffff,{tx:1.1,tz:1.25,top:0xc08a52});b.box(-.8,.6,0,1.4,.8,1.1,0xe8602a);b.bar([1.2,.6,0],[1.2,2.4,0],.09,0x8a5a30)},(o,t)=>{o.position.y=-1.72+.07*sin(t*1.1+x);o.rotation.z=.03*sin(t*.9+x)},140),{y:0});
   // Belvédère de l'ouest.
   Z.pose(-122,-108,.3,k=>{D.kiosque(k);k.put('banc',-7,2,S);k.put('lanterne',5.8,3.4)},{sol:[14,12],h:9,fondu:20,carte:'belvedere'});
   Z.pose(-22,-34.6,0,(k)=>D.affiche(k,0,0,0),{});
   // L'arche du festival : montée pour lui, visible seulement quand il est là. La fresque, elle, reste au bord de la place une fois finie.
   // Un mur gris attend au bord de la place. Une fois le festival rangé, la fresque y est remontée.
   Z.pose(-21,34.2,O,k=>fete.fresque(k,true),{});
   Z.pose(48,61,0,k=>k.live(0,0,0,b=>{for(const s of [-1,1]){b.box(s*3.4,0,0,.5,5,.5,0xe8583a);b.box(s*3.4,5,0,.7,.3,.7,0xffd23a)}b.box(0,4.4,0,7.4,1,.3,0x26346a);b.lum(()=>{for(let i=0;i<5;i++)b.etoile(-2.4+i*1.2,4.9,.2,.34,[0xffd23a,0xf48ab8,0x5ad0d8,0xff9a5a,0x9ae08a][i],.08)})},o=>o.scale.setScalar(acte1.fete()?1:.0001),120),{sol:[9,5]});Z.spot({x:48,z:62.4,r:1.8,vers:['festival',0,57,-S],porte:1,si:()=>acte1.fete()});
   // Trois cents jours, le soir où on l'allume. Il ne ment jamais : il suit le calendrier de la partie.
   Z.pose(-7.6,13.6,.32,k=>D.rebours(k,303-(recit.P?.jour||1)),{sol:[6,1.6]});
   // La place vit : le manège, le kiosque, les échecs, le peintre. Des haies basses la tiennent, percées à chaque rue.
   Z.pose(21,-21,0,k=>scenes.manege(k),{});Z.pose(-21,-21,.5,k=>scenes.kiosque(k),{});Z.pose(-14.5,-17.5,.2,k=>scenes.echecs(k),{});Z.pose(-16.5,12,.6,k=>scenes.atelier(k),{});Z.pose(19,17,0,k=>scenes.bancRond(k,'chene',1.15,2),{});Z.pose(-19.5,1,0,k=>scenes.bancRond(k,'chene',1.1,2),{});
   for(const l of [[[-36,-41.4],[-6.4,-41.4]],[[6.4,-41.4],[36,-41.4]],[[-36,35.4],[-7,35.4]],[[7,35.4],[36,35.4]],[[-37.4,-40],[-37.4,-14]],[[-37.4,20.5],[-37.4,34]],[[37.4,-40],[37.4,-14]],[[37.4,18],[37.4,34]]])Z.ligne('haie',l,{h:.8,e:.9,pas:7});
   Z.pose(0,-3,0,k=>scenes.trame(k,-37,-37,37,37,6,6,17.5),{y:.0});
   Z.pose(0,0,0,(k,b)=>{const P=[[-30,-34],[-30,28],[30,28],[30,-34]];for(const [x,z] of P)scenes.mat(k,x*.93,z*.93,5.2);for(let i=0;i<4;i++){const a=P[i],e=P[(i+1)%4];if(i%2)scenes.fanions(b,[a[0]*.93,5,a[1]*.93],[e[0]*.93,5,e[1]*.93],i)}for(const [x,z] of P)scenes.fanions(b,[x*.93,5.1,z*.93],[x*.12,5.6,z*.12-3],1)},{y:.05});
   for(const [s,g] of [[-1,0],[1,1]]){Z.pose(s*18,58,0,k=>scenes.jardin(k,20,22,g),{sol:[21,23],carte:'potager'});Z.pose(s*32,-52,0,k=>scenes.jardin(k,13,12,g+1),{sol:[14,13]})}
   // Entre les commerces : une cour, un square, des places de stationnement.
   Z.pose(-70,2.4,O,k=>scenes.cour(k,0),{sol:[8,10,-1.5]});Z.pose(70,2.8,O,k=>scenes.cour(k,1),{sol:[8,10,-1.5]});Z.pose(-118.4,6,0,k=>scenes.bancRond(k,'cerisier',1.1,1.9),{sol:[5,5]});Z.pose(-114.6,-14,0,k=>{coins.velos(k,0,0,5,0);k.put('poubelle',3.2,0)},{sol:[7,4]});
   // Au milieu de la rue piétonne, entre deux carrefours : un arbre à banc rond, ou deux bancs dos à dos sous un lampadaire.
   [[com,-58],[com,-97],[com,-112],[com,-138],[com2,56],[com2,96],[com2,108],[com2,134]].forEach(([r,x],i)=>{const [X,Y]=Z.bordDe(r,x,-6,-r.larg/2);Z.pose(X,Y,0,k=>{if(i%2)scenes.bancRond(k,'petit',1.35,1.5);else{k.put('jardiniere',-1.4,0);k.put('jardiniere',1.4,0);k.put('banc',0,1,0);k.put('banc',0,-1,O);k.put('lampe',0,0);k.solid(0,0,1.6,1.6,1,0,{clear:1})}},{})});
   for(const [r,x,z,n,g] of [[so,-122,165,4,1],[an,-5,-107,4,4],[an,-104,-140,4,2]])Z.pose(...Z.bordDe(r,x,z,2.7),k=>scenes.parking(k,n,g),{sol:[n*2.6+.6,5.4]});
   // Les quais : les bouquinistes au nord, la pêche au sud.
   for(const [x,n] of [[-28,5],[30,4]])Z.pose(...Z.bordDe(qn,x,84,.75),k=>scenes.bouquinistes(k,n),{sol:[n*2.5+1,1.6],niveler:false});for(const x of [-46,44])Z.pose(...Z.bordDe(qs,x,106,.9),k=>scenes.quai(k),{sol:[7,1.8],niveler:false});
   for(const [r,x,z] of [[so,-30,150],[an,9,-92],[an,-122,-140]])arret(Z,r,x,z);passage(Z,as,0,148);passage(Z,an,0,-46);passage(Z,an,1,-105);
   [[so,-24,163],[as,-5,136],[an,-60,-155],[an,9,-128],[so,-60,163],[se,70,163]].forEach(([r,x,z],i)=>garer(Z,r,x,z,VOIT[i]));
   Z.pose(-153,-150,S,k=>D.arche(k,{l:13,h:6,tons:C.bleu}),{sol:[17,4],niveler:false,carte:0});Z.bordure(as,'lampe',24,3.4);Z.bordure(so,'lampe',28,1.4,-1,14);Z.bordure(an,'lampe',24,3.4);Z.bordure(an,['cerisier','arbre'],18,5,0,9);Z.bordure(as,['arbre','arbre2'],18,5,0,9);for(const r of [qs,qn])Z.bordure(r,'lampe',26,.9,1,6);Z.bordure(qn,['cerisier','cerisier','arbre'],15,3,-1,5);Z.bordure(qs,['cerisier','arbre2'],17,3,1,9);Z.bordure(com,'lampe',22,-1.1,0,9);Z.bordure(com2,'lampe',22,-1.1,0,9);
   // Deux haies tiennent l'avenue : sans elles, on coupait par le quai et le belvédère sans croiser Ren ni le bus.
   Z.ligne('haie',[[-172,-128],[-100,-130],[-59,-121]],{pas:4});Z.ligne('haie',[[-46,-118],[-39,-117]]);Z.ligne('haie',[[-28,-119],[-20,-123]]);Z.ligne('haie',[[-172,130],[-60,128],[-6,128]]);Z.pose(-137,119.4,0,k=>scenes.bancRond(k,'cerisier',1.4,2.2),{sol:[7,7]});
   garde(Z,qn,1);garde(Z,qs,-1);
   for(const [r,x,z] of [[com,-41,-14],[com2,41,-14],[com,-75,-14],[com2,76,2],[com2,87,-14],[qs,-20,119],[qs,24,120]])auBord(Z,r,'distributeur',x,z,x>0?0x9ad0ff:undefined);for(const [r,x,z] of [[com,-42.6,-14],[com2,42.6,-14],[com,-75.6,2],[com2,87,2]])auBord(Z,r,'poubelle',x,z);for(const [r,x,z] of [[qn,-60,68],[qn,-30,72],[qn,30,74],[qn,56,74],[qs,-40,119],[qs,44,122]])auBord(Z,r,'banc',x,z);
   reperes.panneau(Z,8.4,-44.4,{n:'arbre',s:'maison'});reperes.panneau(Z,8.6,71.5,{n:'fontaine',s:'maison'});reperes.panneau(Z,7,153,{n:'fontaine',o:'maison'});
   Z.pose(-12.4,-47.4,0,k=>reperes.horloge(k),{sol:[7,7],carte:'horloge',loin:reperes.horlogeLoin});
   Z.semer(['arbre','arbre2','chene','cerisier'],[-156,-208,156,204],300,31,{marge:2.6});Z.semer(['massif0','massif1','massif2','buisson','hortensia'],[-156,-208,156,204],430,32,{marge:1.6});Z.semer(['touffe','hautes','fleurs','touffe','hautes'],[-156,-208,156,204],1900,33,{marge:.5,occupe:0});Z.semer(['rocher','galet'],[-156,80,156,112],70,34,{marge:.6});Z.semer(['roseau'],[-156,82,156,110],90,35,{marge:.4});
   Z.sons=[['oiseaux',-120,-90,50,.5],['oiseaux',110,-90,50,.5],['riviere',-130,98,40,.6],['riviere',125,92,40,.6],['marche',-70,-4,40,.5]];
  }});

 // ── 07. PLAGE DE HIKARI, au sud : facultative dans l'Acte 1, ouverte tout de suite.
 zone('plage',{vue:[[-90,30,-46],[-20,0,40],[-30,20,-26],[30,0,70],48],bornes:[-212,-92,212,118],heures:HEURES,cam:{...CAM,pitch:.27,dist:12.5,yaw:PI},rebord:9,
  relief:(x,z)=>3.4*doux((-22-z)/60)+15*doux((x-118)/46)*doux((78-z)/46)+7*doux((-150-x)/40)*doux((60-z)/50)+.5*sin(x*.05)*doux((-z-10)/30)+(1-doux((abs(z+4)-3)/9))*(.75+.55*sin(x*.083+2*sin(x*.021))),
  teinte:(x,z,y)=>z>-12&&y<4&&x<128?C.sable:null,
  horizon(b,p){p.plaine(b);p.mer(b,-.25,PI+.25,{R:150,k:.05});p.monts(b,PI+.35,TAU-.35,{h:80,n:12});p.collines(b,PI+.1,TAU-.1,{n:16});p.ville(b,-PI/2,{R:240,L:150,h:26,n:22});p.academie(b,-PI/2+.2,{R:330,s:.6,k:.4})},
  plan(Z){
   Z.mer(58);
   const av=Z.route('avenue',6,[[0,-150],[0,-92],[0,-60],[0,-34]],'route'),pr=Z.route('promenade',6,[[-206,-24],[-150,-22],[-80,-24],[0,-24],[80,-24],[118,-22]],'dalle');
   Z.route('sente',2.4,[[116,-22],[132,-34],[156,-40],[176,-24],[175,-8],[165,-5]],'terre');Z.route('sente_o',2.4,[[-150,-22],[-170,-44],[-186,-30],[-190,-4]],'terre');for(const x of [-104,-52,0,52,96])Z.route('planches'+x,2.6,[[x,-21],[x,-8],[x,8]],'planches');
   Z.sortie('residentiel',0,-92,7,0,-1);
   // La jetée et son petit phare.
   Z.pose(40,82,0,(k,b)=>{for(let i=0;i<62;i++)b.box(0,1.1,-31+i*1.02,5,.16,.96,[0xc08a52,0xb07a44,0xcc9862][i%3]);for(let i=0;i<9;i++)for(const s of [-1,1])b.cyl(s*2.2,-6,-29+i*7.4,.22,.22,8.2,6,0x7a4a26);k.floor({x0:-2.5,x1:2.5,z0:-31.5,z1:32.4,y0:1.26,y1:1.26});k.floor({x0:-2.5,x1:2.5,z0:-36,z1:-31.5,y0:0,y1:1.26,axe:'z'});b.quad([-2.5,1.26,-31.5],[2.5,1.26,-31.5],[2.5,0,-36],[-2.5,0,-36],0xb07a44);b.at(0,1.2,0,0,()=>{for(const s of [-1,1])M.barriere(k,s*2.5,-30,s*2.5,31.4)});
    b.box(0,1.1,37,12,.2,10,0xc08a52);k.floor({x0:-6,x1:6,z0:32,z1:42,y0:1.3,y1:1.3});for(const s of [-1,1])for(const q of [0,1])b.cyl(s*5,-6,34+q*7,.26,.26,8,6,0x7a4a26);b.at(0,1.3,38,0,()=>{b.cyl(0,0,0,1.7,1.2,5.4,10,0xffffff);b.cyl(0,1.8,0,1.52,1.38,1.1,10,0xe8402a);b.cyl(0,4.2,0,1.32,1.24,.7,10,0xe8402a);b.cyl(0,5.4,0,1.7,1.7,.2,10,C.fonte);b.lum(()=>b.cyl(0,5.6,0,.8,.8,1.1,8,0xfff0a0));b.cyl(0,6.7,0,1.2,.1,.9,10,0xe8402a);k.round(0,0,1.8,8)},1.8);b.at(0,1.3,37,0,()=>{for(const s of [-1,1])M.barriere(k,s*6,-5,s*6,5);M.barriere(k,-6,5,6,5);k.put('banc',-4,-1,S);k.put('banc',4,-1,-S)});k.solid(0,-26,4.8,10,.9);k.sound('mer',0,0,60,1)},{y:0,sol:[6,68],niveler:false,carte:'jetee'});
   // Volley, cabanes, parasols, chaises.
   Z.pose(-62,22,0,k=>{D.terrains.volley(k);k.b.at(0,0,-10,0,()=>D.gradins(k,16,3))},{sol:[32,26],h:1,carte:'volley'});
   for(const [x,c,g] of [[-128,0xf07a2a,4],[-88,0x3ab0d8,1],[-26,0xffc23a,2],[26,0xf0483a,0],[74,0x3ac0a0,3]])Z.pose(x,-31,0,k=>{D.cabane(k,c,g);for(const s of [-1,1])k.put('parasol',s*6.4,2.6,x)},{sol:[14,10,-2],carte:'commerce',masse:[7,3.6,5,0xf8ecd4,c,-3]});
   // Chacun a sa place sur le sable : les familles à l'ombre, le surf à l'est, la pêche près de la jetée, le feu à l'écart.
   [[-178,22],[-160,38],[-144,18],[-120,38],[-106,18],[-90,34],[-36,34],[-15.4,19],[4,38],[12,16],[24,34],[62,20],[78,40],[108,14]].forEach(([x,z],i)=>Z.pose(x,z,.5*sin(i*2.3),k=>scenes.famille(k,i),{sol:[8,6]}));
   Z.pose(-2,24,.3,k=>scenes.chateau(k),{sol:[7,6]});Z.pose(-130,29,-.4,k=>scenes.chateau(k),{sol:[7,6]});Z.pose(98,22,-.2,k=>scenes.surf(k,7),{sol:[8,3]});Z.pose(-40,45,0,k=>scenes.guet(k),{sol:[6,7]});Z.pose(86,48,.1,k=>scenes.guet(k),{sol:[6,7]});
   Z.pose(28,48,.4,k=>scenes.barque(k),{sol:[11,4]});Z.pose(52,46,-.5,k=>scenes.barque(k,0xe8703a),{sol:[11,4]});Z.pose(-108,47,2.7,k=>scenes.barque(k,0x5a9a6a),{sol:[11,4]});Z.pose(-172,8,0,k=>scenes.feu(k),{sol:[7,7]});Z.pose(76,8,0,k=>scenes.feu(k),{sol:[7,7]});
   Z.pose(118,50,.2,k=>scenes.mare(k),{sol:[7,6]});Z.pose(136,26,.9,k=>scenes.mare(k,3),{sol:[7,6]});Z.pose(-178,50,.4,k=>scenes.mare(k,7),{sol:[7,6]});
   Z.pose(-28,-14.6,0,k=>scenes.cabines(k,6),{sol:[17,6]});Z.pose(-128,-14.6,0,k=>scenes.cabines(k,5),{sol:[15,6]});Z.pose(74,-14.6,0,k=>scenes.cabines(k,6),{sol:[17,6]});
   for(const [x,w] of [[-184,16],[-164,14],[-144,12],[-118,16],[-90,16],[-70,14],[-40,14],[-16,16],[14,14],[32,18],[64,12],[82,14],[108,14]])Z.pose(x,-5,0,k=>scenes.dune(k,w,x),{niveler:false});
   for(let i=0;i<9;i++)Z.pose(-192+i*38+9*noise(i),51+3*noise(i+3),i,k=>scenes.bois(k,i),{niveler:false});
   Z.pose(128,40,0,k=>{for(let i=0;i<9;i++)k.put('rocher2',-10+noise(i)*24,-8+noise(i+4)*22,i,1+.8*noise(i+7))},{});Z.pose(-196,40,0,k=>{for(let i=0;i<8;i++)k.put('rocher2',-8+noise(i+20)*20,-8+noise(i+24)*20,i,1+.9*noise(i+27))},{});
   Z.pose(158,-6,0,k=>{D.kiosque(k);k.put('lanterne',5.6,3)},{sol:[13,12],fondu:9,carte:'belvedere'});
   Z.rangee([-60,-52],[-14,-50],3,i=>maison(300+i));Z.rangee([16,-50],[66,-52],3,i=>maison(304+i));Z.rangee([-150,-54],[-80,-54],4,i=>maison(308+i));Z.rangee([80,-52],[112,-52],2,i=>maison(314+i));
   Z.bordure(pr,'lampe',22,.8,1,6);Z.bordure(pr,'palmier',15,3.4,-1,4);Z.bordure(pr,'banc',26,.7,-1,12);Z.bordure(av,['palmier'],14,3.6,0,6);arret(Z,av,9,-70);garer(Z,av,-5,-76,VOIT[1]);garer(Z,av,-5,-50,VOIT[0]);passage(Z,av,0,-37);
   Z.pose(0,-84,0,k=>D.arche(k,{l:12,tons:C.bleu}),{});
   // L'écume suit la ligne d'eau.
   for(let i=0;i<14;i++)Z.pose(-196+i*30,63,0,k=>k.live(0,0,0,b=>{for(let j=0;j<10;j++){const x=-15+j*3,a=.7*noise(i*10+j),c=.7*noise(i*10+j+1);b.quad([x,0,.5+a],[x+3,0,.5+c],[x+3,0,-.4+c],[x,0,-.4+a],0xf4fcff)}},(o,t)=>{o.position.z=62.6+1.2*sin(t*.7+i*.2);o.position.y=-.34+.03*sin(t*.7)},150),{y:0});
   Z.pose(-20,150,0,k=>k.live(0,-.4,0,b=>{b.box(0,0,0,9,1.6,3,0x2a5a8c,{tx:1.12,tz:1.2});b.box(-1,1.6,0,4,1.5,2,0xc8b088);b.box(-1,3.1,0,1,1.2,.9,0xf07a2a)},(o,t)=>{o.position.x=(t*1.4)%320-160;o.rotation.z=.03*sin(t)},400),{y:0});
   Z.semer(['palmier'],[-200,-20,120,12],26,41,{marge:2.6});Z.semer(['arbre','arbre2','chene','cerisier'],[-206,-88,206,-34],120,42,{marge:2.6});Z.semer(['buisson','hortensia'],[-206,-88,206,-30],110,43,{marge:1.4});Z.semer(['touffe','hautes','fleurs','touffe'],[-206,-88,206,-12],1000,44,{marge:.5,occupe:0});Z.semer(['massif0','massif1','massif2'],[-206,-88,206,-34],120,47,{marge:1.6});Z.semer(['galet','galet','rocher'],[-206,44,206,60],60,45,{marge:1.2});Z.semer(['sapin','chene'],[128,-80,206,30],60,46,{marge:2.4});
   Z.sons=[['mer',-120,60,80,1],['mer',0,60,80,1],['mer',120,60,80,1],['oiseaux',160,-20,50,.6]];
  }});
 return {maison,auBord,arret,garer,fleche,CAM,T3,MURS,VOIT,doux};
})();
