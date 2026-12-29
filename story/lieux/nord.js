'use strict';
// HISTOIRE, LE NORD DE LA RÉGION : Route 01, parc des disciplines, quartier scolaire. Même vocabulaire de plan que sud.js.
const nord=(()=>{
 const {C,M}=mobilier,{noise,mix}=monde,{zone}=hikari,{sin,cos,PI,max,min,abs,floor,hypot}=Math,TAU=PI*2,S=PI/2,O=PI,N=-PI/2,D=pieces,{maison,auBord,arret,garer,fleche,CAM,VOIT,MURS,T3,doux}=sud;
 const ouvert=k=>()=>recit.P?.drapeaux[k];
 // Portillon fermé d'un seul côté : le raccourci s'ouvre depuis l'autre bout et le reste.
 const portillon=(Z,x,z,ry,cle)=>{const est=ouvert(cle);Z.pose(x,z,ry,(k,b)=>{for(const s of [-1,1]){b.box(s*2,0,0,.4,1.9,.4,C.bois);b.box(s*2,1.9,0,.56,.14,.56,C.encre)}M.barriere(k,-9,0,-2.2,0);M.barriere(k,2.2,0,9,0);const s=k.solid(0,0,3.8,.3,1.6,0,{clear:1});k.live(-1.8,0,0,b=>{for(let i=0;i<6;i++)b.box(.3+i*.62,.15,0,.46,1.2,.09,0xa8622e);for(const y of [.35,1])b.box(1.85,y,.07,3.6,.14,.06,0x8a4a26)},o=>{const v=est();s.off=!!v;const w=(o.userData.w??=o.rotation.y);o.rotation.y=w+(v?1.5:0)},60)},{});Z.spot({x:x+1.2*sin(ry),z:z+1.2*cos(ry),r:1.5,y:1.4,id:'portillon',cle,cote:[sin(ry),cos(ry)],type:'agir',si:()=>!est()})};

 // ── 03. ROUTE 01 : collines, forêt, cascade, rivière.
 const val=(x,z)=>{const r=x<-50?-36+(x+86)*.61:x<0?-14+(x+50)*.44:x<60?8-x*.13:x<110?(x-60)*.4:20;return doux((abs(z-r)-12)/52)};
 zone('route',{vue:[[30,38,306],[-10,6,180],[-16,30,262],[-30,6,90],48],bornes:[-152,-328,152,328],clos:[[-102,-36,8.5],[-152,20,3],[152,27,3]],heures:HEURES,cam:{...CAM,dist:12,pitch:.27,fov:47},rebord:13,dense:1.2,foret:['foret','sapin','foret','foret'],
  relief:(x,z)=>{const v=val(x,z);return 1+v*(5+4*sin(z*.017+.8)+3.4*sin(x*.031+z*.012)+7*doux((abs(x)-78)/70))*doux((328-abs(z))/70)+14*doux((-97-x)/6)*doux((74-abs(z+44))/16)},
  horizon(b,p){p.plaine(b);p.monts(b,0,TAU,{h:96,n:26});p.collines(b,0,TAU,{n:30,h:32,c:0x3f7c48});p.academie(b,-PI/2+.06,{R:270,s:1});p.ville(b,PI/2-.05,{R:250,L:130,h:28,n:20});p.mer(b,PI/2-.8,PI/2+.8,{R:310,k:.35})},
  plan(Z){
   // Ce qu'on croise en marchant : un moulin, un champ, une arène oubliée, ceux qui campent.
   Z.pose(44,15.4,O,k=>scenes.moulin(k),{sol:[11,11,-4],fondu:7,carte:'maison',masse:[7,7,6,0xb8b0a8,0xc8583a,-3]});Z.pose(27,284,0,k=>scenes.champ(k),{sol:[24,14],fondu:9,carte:'potager'});Z.pose(-46,-140,.4,k=>scenes.ruine(k),{sol:[20,18],fondu:9,carte:'entrainement'});Z.pose(28,-128,-.5,k=>scenes.bivouac(k),{sol:[11,9],fondu:6});Z.pose(-36,186,.6,k=>scenes.bivouac(k,0x3a9aa8),{sol:[11,9],fondu:6});Z.pose(16,200,.4,k=>scenes.chablis(k),{sol:[10,5]});Z.pose(-26,-196,-.7,k=>scenes.chablis(k),{sol:[10,5]});Z.pose(-111,255,.3,k=>scenes.bucher(k),{sol:[7,4]});Z.pose(29,252,.3,k=>scenes.halte(k),{sol:[9,6],fondu:5});Z.pose(-18,-246,1.2,k=>scenes.halte(k),{sol:[9,6],fondu:5});Z.pose(80,-122,-.3,k=>scenes.halte(k),{sol:[9,6],fondu:5});Z.pose(12,88,.2,k=>scenes.bancRond(k,'chene',1.5,2.2),{sol:[6,6],fondu:5});
   Z.pose(94,199.4,0,k=>scenes.affaires(k,0),{});Z.pose(112,225,0,k=>scenes.affaires(k,4),{});Z.pose(98,-26.6,0,k=>scenes.affaires(k,1),{});
   const main=Z.route('route',5.4,[[216,262],[152,262],[104,256],[62,256],[36,240],[40,214],[60,186],[44,136],[-6,104],[-28,68],[-2,34],[2,10],[4,-16],[18,-52],[58,-90],[66,-140],[32,-188],[-4,-222],[0,-266],[42,-294],[100,-302],[152,-300],[216,-300]],'dalle');
   const ds=Z.route('route_sud',5.4,[[0,318],[-6,284],[8,256],[36,240]],'dalle');
   reperes.panneau(Z,38,207,{n:'arbre',e:'ballon',s:'fontaine'});
   Z.route('foret_o',2.8,[[-5,282],[-56,256],[-98,212],[-119,170],[-121.5,148],[-107,126],[-90,113],[-58,92],[-28,72]],'terre');Z.route('basket',3,[[48,206],[72,216],[90.5,223]],'dalle');Z.route('cascade',2.6,[[-20,54],[-46,40],[-66,14],[-76,-14],[-80,-22]],'terre');
   Z.route('foot',3,[[22,-58],[52,-50],[70,-36],[83,-28]],'dalle');const cr=Z.route('crete',2.8,[[66,-132],[102,-150],[123,-180],[131.5,-206],[122,-234],[104,-258],[78,-280],[70,-299]],'terre');Z.route('sanctuaire',1.8,[[-3,-221],[-28,-216],[-58,-206],[-88,-190],[-112,-176]],'terre');Z.route('riviere_e',2.4,[[6,-14],[46,-16],[80,-3],[92.4,2.5]],'terre');Z.route('riviere_s',2.4,[[104.6,32],[118,58],[104,112],[66,150],[58,168]],'terre');
   Z.route('ermite',2.2,[[-98,212],[-118,228],[-132.5,247],[-131,268],[-112,281],[-84,286],[-55,280],[-34,270]],'terre');
   Z.sortie('centre',152,262,7,1,0);Z.sortie('parc',152,-300,7,1,0);
   Z.riviere([[-90,-36],[-72,-28],[-50,-14],[-24,-2],[2,8],[30,4],[60,0],[88,12],[116,22],[160,20],[240,24]],10,-.9,{fond:1.5,berge:5});Z.lac(-88,-36,13,11,-.9,1.7);
   Z.enjambe(2,8,-.06,22,6.4,k=>{D.pont(k,{L:22,l:6.4,A:1.5,genre:'pierre'});k.sound('riviere',0,0,40,.9)});
   Z.pose(-97.6,-44,S,k=>{D.cascade(k,{w:8,h:14});k.sound('riviere',0,0,46,1)},{y:-1,sol:[4,4],niveler:false,carte:0});
   // Terrains au bord de la route.
   Z.pose(106,214,0,k=>{D.terrains.basket(k);k.put('banc',-6,10.4,O);k.put('banc',4,10.4,O);k.put('distributeur',-18.6,13.4);k.put('lampe',-18,-10);k.b.at(6,0,-13.6,0,()=>D.gradins(k,14,3))},{sol:[40,32],fondu:10,carte:'terrain'});
   Z.pose(106,-44,0,k=>{D.terrains.foot(k);k.put('banc',-8,17.4,O);k.put('banc',8,17.4,O);k.put('distributeur',-18,17.6,O)},{sol:[58,42],fondu:12,carte:'terrain'});
   // Aire d'entraînement dans la forêt, abri du sentier, belvédère de la crête, sanctuaire caché.
   Z.pose(-110,150,0,(k,b)=>{b.disc(0,0,8.6,.05,0xeed8a8,18);for(const [x,z] of [[-4,-3],[0,-5],[4,-3]]){b.cyl(x,0,z,.2,.18,2.2,7,0x7a4526);for(const [y,s] of [[1.6,1],[1.1,-1]])b.bar([x-.6*s,y,z],[x+.6*s,y+.1,z],.12,0x8a5430);k.round(x,z,.3,2,{clear:1})}k.put('banc',6.4,3,N);k.put('lanterne',-6.6,3.4)},{sol:[18,18],fondu:8,carte:'entrainement'});
   Z.pose(-122,262,.2,(k,b)=>{M.maison(k,0,0,{w:8,d:6,tons:[0x4a8a7a,0x3a7a6a,0x5a9a88],mur:0xd8b890});k.put('caisse',5,1);k.put('caisse',5.6,-.6,.3);b.cyl(-3.4,0,3.4,1,1,.3,9,C.pierre[0]);b.lum(()=>b.blob(-3.4,.5,3.4,.4,.5,.4,0xff9a3a,3,.3))},{sol:[14,14,-1],fondu:8,carte:'maison',masse:[8,3,6,0xd8b890,0x4a8a7a,-3]});
   Z.pose(122,-206,0,k=>{D.kiosque(k);k.put('banc',-6.6,1,S);k.put('lanterne',6,3)},{sol:[14,14],h:19,fondu:18,carte:'belvedere'});
   Z.pose(-118,-178,.5,k=>D.sanctuaire(k),{sol:[10,12,2],fondu:8,carte:0});Z.spot({x:-117.4,z:-176.6,r:2,y:1.6,id:'sanctuaire'});
   portillon(Z,-68,97,-.5,'raccourci_foret');
   // Tronc couché en travers de la rivière : l'autre passage, à l'est.
   Z.enjambe(98,16,.4,26,2,(k,b)=>{b.bar([0,0,-13.4],[0,0,13.4],1.5,0x8a5a34,1.1);for(let i=0;i<6;i++)b.blob(.5*(i%2?1:-1),.5,-7+i*2.6,.4,.16,.5,0x7ab834,i,.2);k.floor({x0:-1,x1:1,z0:-11.6,z1:11.6,y0:.55,y1:.55});k.floor({x0:-1,x1:1,z0:-14.4,z1:-11.6,y0:-.1,y1:.55,axe:'z'});b.bar([0,-.12,12.6],[0,-1.75,17.2],1.35,0x7c4f2e,1);k.floor({x0:-1,x1:1,z0:11.6,z1:17,y0:.55,y1:-1.3,axe:'z'})});
   for(const [x,z] of [[4,258],[52,220],[66,176],[24,130],[-14,90],[-12,50],[14,-34],[44,-72],[72,-118],[48,-172],[6,-206],[-30,-236],[-22,-286],[18,306],[-60,-120]])Z.semer(['fleurs','hautes','fleurs','touffe','fleurs'],[x-10,z-9,x+10,z+9],120,x*3+z,{marge:.4,occupe:0});
   arret(Z,ds,8,300);arret(Z,main,-12,-296);
   auBord(Z,ds,'banc',-14,268);for(const [x,z] of [[84,264],[66,170],[28,124],[-20,96],[-16,44],[26,-34],[72,-108],[50,-176],[-38,-226],[-30,-290]])auBord(Z,main,'banc',x,z);
   for(const [x,z] of [[32,220],[-32,58],[72,-96],[-24,-224]])auBord(Z,main,'distributeur',x,z,0x9ad0ff);reperes.panneau(Z,28,232,{n:'arbre',e:'fontaine'});fleche(Z,29,-52.6,1);fleche(Z,62,-128,1,b=>b.box(0,-.4,0,.3,.2,.02,0x3a9a5a));
   for(const [x,z] of [[-60,16],[-72,-8],[-116,186],[120,-160]])Z.met('lanterne',x,z,x);auBord(Z,cr,'lanterne',126,-238);
   for(const r of [main,ds]){Z.bordure(r,'lampe',34,1.2,1,30);Z.bordure(r,['cerisier','arbre2','chene','arbre'],15,4.2,0,8)}Z.pose(142,261.4,S,k=>D.arche(k,{l:11,tons:C.bleu}),{});
   Z.semer(['foret','sapin','foret'],[-150,60,-44,320],210,51,{marge:3});Z.semer(['foret','sapin','foret'],[-94,-320,-34,-60],130,52,{marge:3});Z.semer(['foret','sapin'],[-150,-320,-104,40],90,58,{marge:3});Z.semer(['foret','sapin','foret'],[44,-322,150,-88],150,53,{marge:3});Z.semer(['arbre','arbre2','chene','cerisier','sapin'],[-148,-320,148,320],420,54,{marge:2.6});Z.semer(['massif0','massif1','massif2','buisson','hortensia','massif2'],[-148,-320,148,320],620,55,{marge:1.5});Z.semer(['touffe','hautes','fleurs','touffe','hautes','hautes','champignon'],[-148,-320,148,320],3600,56,{marge:.5,occupe:0});Z.semer(['rocher','rocher2','galet'],[-148,-320,148,320],170,57,{marge:2.2});Z.semer(['galet','rocher'],[-96,-44,150,36],110,59,{marge:.3,occupe:0});Z.semer(['roseau'],[-100,-46,140,34],130,60,{marge:.3,occupe:0});
   Z.sons=[['oiseaux',-80,220,60,.8],['oiseaux',60,240,50,.6],['feuillage',-90,140,50,.7],['oiseaux',-60,-240,60,.8],['feuillage',90,-220,60,.7],['riviere',60,2,40,.7]];
  }});

 // ── 04. PARC DES DISCIPLINES.
 zone('parc',{vue:[[-60,34,150],[0,4,20],[-20,24,96],[10,5,-20],48],bornes:[-196,-188,196,188],heures:HEURES,cam:{...CAM,dist:12.5},rebord:9,
  vues:[{x0:-32,x1:32,z0:-32,z1:32,dist:15,pitch:.22,haut:3.2,fov:50}],
  relief:(x,z)=>1+1.5*sin(x*.024+.4)*cos(z*.02)+3*doux((abs(x)-130)/60)+2.2*doux((-z-110)/70),
  horizon(b,p){p.plaine(b);p.monts(b,PI+.1,TAU-.1,{h:92,n:14});p.collines(b,0,TAU,{n:28,h:28});p.academie(b,-PI/2+.04,{R:235,s:1.05,k:.16});p.ville(b,PI/2,{R:270,L:140,h:26,n:22});p.mer(b,PI/2-.7,PI/2+.7,{R:320,k:.4})},
  plan(Z){
   const ax=Z.route('mail',7,[[0,186],[2,140],[-2,90],[0,29]],'dalle'),an=Z.route('mail_nord',7,[[0,-29],[3,-84],[-2,-132],[0,-152]],'dalle');
   const ao=Z.route('allee_o',5,[[-29,0],[-70,2],[-104,8],[-150,3],[-196,2],[-260,2]],'dalle'),bo=Z.route('boucle_o',4,[[-154,3],[-172,-34],[-168,-96],[-140,-140],[-80,-150],[-34,-146],[-1,-140]],'dalle'),be=Z.route('boucle_e',4,[[29,0],[62,6],[108,8],[158,2],[172,-40],[168,-110],[128,-150],[60,-150],[0,-140]],'dalle');
   const so=Z.route('sud_o',5,[[1,132],[-44,136],[-98,128],[-150,115],[-196,114],[-260,114]],'dalle'),ou=Z.route('ouest',4,[[-154,115],[-169,60],[-154,3]],'dalle'),se=Z.route('sud_e',4,[[1,132],[50,138],[104,130],[156,112],[172,58],[158,2]],'dalle');
   Z.route('diag_o',3,[[-20.5,20.5],[-52,52],[-64,92],[-60,133]],'terre');Z.route('diag_e',3,[[20.5,20.5],[56,48],[66,92],[62,137]],'terre');Z.route('lac_n',2.6,[[62,6],[58,-30],[54,-70],[62,-108],[96,-126],[140,-116],[160,-92],[173,-83]],'planches');Z.route('ponton',2.6,[[55.6,-58],[64,-58]],'planches');
   Z.route('cache',1.5,[[-169,-90],[-182,-104],[-184,-130],[-176,-152]],'terre');Z.route('pique',2.6,[[3,-90],[-26,-96],[-52,-108],[-60,-147]],'terre');
   // Chaque terrain a son chemin, depuis l'allée la plus proche.
   Z.route('basket',2.6,[[-107,126.6],[-105,104],[-107.6,77.6]],'terre');Z.route('courts',2.6,[[62,67],[88,68],[130,68],[170.6,62]],'terre');Z.route('tennis',2.6,[[110.6,51.6],[110,81]],'terre');Z.route('skate',2.6,[[-40,136],[-40,154]],'terre');Z.route('nappes',2.2,[[-27,-96.4],[-24.4,-108.6]],'terre');Z.route('concert',2.2,[[61.6,-108],[45,-111.4]],'terre');Z.route('jeux',2.2,[[58.6,60],[45.4,62]],'terre');
   reperes.panneau(Z,8.4,139,{n:'academie',o:'fontaine'});reperes.panneau(Z,-33,-7,{o:'academie',s:'fontaine'});Z.sortie('route',-196,114,8,-1,0);Z.sortie('scolaire',-196,2,8,-1,0);
   for(const [x,z] of [[-52,26],[52,24],[-80,24],[84,22],[-14,150],[22,160],[-50,-40],[-40,-168],[40,-168],[-130,-20],[140,-14],[-20,-54]])Z.semer(['fleurs','hautes','fleurs','touffe','fleurs'],[x-11,z-9,x+11,z+9],120,x*3+z,{marge:.4,occupe:0});
   // Neuf champions, neuf disciplines : leurs statues accompagnent l'allée du sud au nord.
   [[8.2,122,0],[-8.2,108,1],[8.2,94,2],[-8.2,80,3],[8.2,66,4],[-8.2,52,5],[8.8,-52,6],[-6.2,-70,7],[9.4,-98,8]].forEach(([x,z,i])=>Z.pose(x,z,x>0?N:S,k=>scenes.champion(k,i),{sol:[4,4]}));
   Z.pose(-33,72,.4,k=>scenes.tapis(k),{sol:[14,8]});Z.pose(34,92,0,k=>scenes.jardin(k,24,16,0),{sol:[26,18],carte:'potager'});Z.pose(36,62,0,k=>D.jeux(k),{sol:[18,16],carte:'jeux'});Z.pose(-32,104,0,k=>scenes.jardin(k,22,16,2),{sol:[24,18],carte:'potager'});Z.pose(28,-66,.3,k=>scenes.bancRond(k,'chene',1.5,2.2),{sol:[6,6]});Z.pose(-26,-72,0,k=>scenes.jardin(k,18,14,1),{sol:[20,16],carte:'potager'});Z.pose(47,-60,-.8,k=>scenes.atelier(k),{sol:[5,4]});Z.pose(30,-90,.5,k=>scenes.etude(k,1),{sol:[5,4]});Z.pose(24,-134,-.3,k=>scenes.halte(k),{sol:[9,6]});
   for(const [x,z,ry,g] of [[-120,55,0,0],[-96,77.6,O,4],[96,31.4,0,2],[124,53,O,2],[101,82,0,3],[-85.4,-20.6,0,1],[-71,-44,0,5],[-52,177.6,O,3]])Z.pose(x,z,ry,k=>scenes.affaires(k,g),{});
   // Le grand cerisier, au centre.
   Z.pose(0,0,0,(k,b)=>{b.at(0,0,0,0,()=>{b.disc(0,0,30,.05,0xd8c4a4,48);let n=0;for(let j=0;j<11;j++){const r0=10.4+j*1.75,r1=r0+1.68,m=floor(TAU*r0/2.3);for(let i=0;i<m;i++)b.ring(0,0,r0,r1,.07,C.dalle[floor(noise(n++*3.7)*5)],1,(i+.02+.5*(j%2))/m*TAU,(i+.98+.5*(j%2))/m*TAU)}
     b.cyl(0,0,0,10,9.8,.8,24,0xd0c4b4);b.cyl(0,.8,0,10.3,10.3,.16,24,0xf0e6d6);b.cyl(0,.86,0,9.4,9.4,.14,24,0x7ab834)});k.round(0,0,10.2,1.2,{clear:1});k.round(0,0,2.6,8);
    b.at(0,.9,0,0,()=>D.cerisier(k,0,0,0),1.75);for(let i=0;i<13;i++){const a=i/13*TAU+.3;k.put('hortensia',7.6*cos(a),7.6*sin(a),a,1,undefined,.98)}for(let i=0;i<10;i++){const a=i/10*TAU+.32,r=22;k.put('banc',r*cos(a),r*sin(a),-a-S)}for(let i=0;i<10;i++){const a=(i+.5)/10*TAU;if(abs(sin(a))<.98)k.put('lampe',28.6*cos(a),28.6*sin(a))}D.petales(k,0,4,0);D.petales(k,6,2,8);k.sound('feuillage',0,0,40,.7);k.sound('oiseaux',0,0,44,.6)},{sol:[62,62],fondu:9,carte:'cerisier'});
   // Les terrains, chacun dans son écrin.
   Z.pose(-104,-68,0,(k,b)=>{for(const [r0,r1,c] of [[0,7,0xd8603a]]){const n=56,P=(q,i)=>{const a=i/n*TAU,X=28*Math.sign(cos(a))*Math.min(1,abs(cos(a))*1.6),R=q;return [X+(24+R)*cos(a)*.62,(22+R)*sin(a)]};for(let i=0;i<n;i++){b.flat([P(0,i),P(r1,i),P(r1,i+1),P(0,i+1)],.055,i%2?c:0xcc5633);for(const q of [0,2.3,4.6,6.9])b.flat([P(q,i),P(q+.12,i),P(q+.12,i+1),P(q,i+1)],.075,0xfff4ec)}}
     D.terrains.foot(k,{cloture:0});k.b.at(0,0,-33,0,()=>D.gradins(k,34,5));for(const [x,c] of [[-20,0xf07a2a],[-12,0x2f6ad0],[12,0xffd23a]])b.box(x,0,31,1.2,.7,.4,c);
     // La clôture côté parc, et son portail, que personne ne pense à essayer (epreuves.js).
     M.grillage(k,-46,34.4,12.6,34.4,2.1);M.grillage(k,15.4,34.4,46,34.4,2.1);for(const s of [-1,1]){M.grillage(k,s*46,34.4,s*46,26,2.1);b.box(14+s*1.4,0,34.4,.2,2.4,.2,0xffd23a)}
     const est=ouvert('grille_stade'),passe=k.solid(14,34.4,2.7,.3,2.1,0,{clear:1});k.live(12.7,0,34.4,q=>{for(const y of [.12,1.95])q.box(1.3,y,0,2.6,.1,.1,0xffd23a);for(const x of [.05,2.55])q.box(x,.12,0,.1,1.9,.1,0xffd23a);q.box(2.36,.98,.1,.28,.08,.16,0x2a2a3a);M.grillage({b:q,solid(){}},.1,0,2.5,0,1.95,{y:.02,libre:1})},o=>{const v=est();passe.off=!!v;const w=(o.userData.w??=o.rotation.y);o.userData.a=(o.userData.a||0)+((v?1.45:0)-(o.userData.a||0))*.12;o.rotation.y=w+o.userData.a},90)},{sol:[104,74],fondu:12,carte:'terrain'});
   Z.pose(-108,66,0,k=>{D.terrains.basket(k);k.put('banc',-5,10.4,O);k.put('banc',6,10.4,O);k.put('distributeur',18.4,9)},{sol:[38,28],fondu:8,carte:'terrain'});
   Z.pose(110,42,0,k=>{D.terrains.tennis(k);k.put('banc',-4,10,O);k.put('banc',5,10,O)},{sol:[38,24],fondu:8,carte:'terrain'});
   Z.pose(110,92,0,k=>{D.terrains.volley(k);k.put('banc',-6,9.6,O);k.put('banc',6,9.6,O);k.put('parasol',17,-4)},{sol:[36,22],fondu:8,carte:'terrain'});
   Z.pose(-40,166,0,k=>{D.skate(k);k.put('banc',-6,11.4,O);k.put('distributeur',16.6,8)},{sol:[36,24],fondu:8,carte:'terrain'});
   // Le lac et son ponton, l'aire de pique-nique.
   const la=Z.lac(112,-62,40,34,null,1.8);Z.pose(66,-58,0,(k,b)=>{for(let i=0;i<20;i++)b.box(i*1.02-1,.5,0,.96,.14,3,[0xc08a52,0xb07a44,0xcc9862][i%3]);for(let i=0;i<5;i++)for(const s of [-1,1])b.cyl(i*4.4,-3,s*1.4,.16,.16,4.4,5,0x7a4a26);k.floor({x0:-2.6,x1:19.4,z0:-1.5,z1:1.5,y0:.64,y1:.64});k.put('banc',17.6,0,-S,1,undefined,.64);k.sound('riviere',16,0,40,.4)},{yf:()=>la.niveau,sol:[4,3],niveler:false,carte:0});
   for(const [x,z] of [[104,-48],[126,-72],[98,-78]])Z.pose(x,z,x,(k)=>k.live(0,-.3,0,b=>{b.blob(0,.25,0,.42,.3,.7,0xffffff,1,.1);b.bar([0,.4,.5],[0,1,.7],.14,0xffffff);b.blob(0,1.05,.8,.16,.15,.2,0xffffff,2,.05);b.box(0,1,.98,.08,.06,.2,0xf07a2a)},(o,t)=>{const p=o.userData.p??=o.position.clone(),a=t*.16+x;o.position.set(p.x+5*cos(a),p.y+.03*sin(t*2+x),p.z+4*sin(a));o.rotation.y=-a},140),{yf:()=>la.niveau+.28});
   Z.pose(-26,-118,0,(k,b)=>{for(const [x,z,c] of [[-8,-3,0xf0483a],[3,2,0x2f6ad0],[-3,8,0xffc23a]]){for(let i=0;i<5;i++)for(let j=0;j<5;j++)b.rect(x+i*.7-1.75,z+j*.7-1.75,x+(i+1)*.7-1.75,z+(j+1)*.7-1.75,.06,(i+j)%2?c:0xfff8ee);b.box(x+.6,.06,z-.5,.8,.4,.5,0xb07a40);b.blob(x-.5,.2,z+.4,.16,.14,.16,0xf0a040,1,.1)}for(const [x,z] of [[8,-6],[10,3]]){b.box(x,.72,z,2.6,.1,1,0xb06a30);b.box(x,0,z,.3,.72,.8,0x8a5030);for(const s of [-1,1])b.box(x,.4,z+s*.95,2.6,.08,.36,0xc07a3c);k.solid(x,z,2.6,2.2,.9,0,{clear:1})}},{sol:[26,22],fondu:8,carte:'piquenique'});
   Z.pose(40,-112,0,k=>D.kiosque(k),{sol:[12,12],carte:'kiosque'});Z.pose(-178,-160,0,k=>D.sanctuaire(k),{sol:[11,12,2],fondu:7,carte:0});Z.spot({x:-177.6,z:-157.6,r:2,y:1.6,id:'clairiere'});
   // La camionnette, rangée là où personne ne se gare.
   Z.pose(160,140,.3,k=>D.camionnette(k),{sol:[6,4],fondu:6,carte:0});Z.spot({x:158,z:142.4,r:1.8,y:1.6,id:'camionnette'});
   Z.pose(0,180,0,k=>D.arche(k,{l:13,tons:C.tuile}),{sol:[17,4],niveler:false,carte:0});for(const z of [114,2])Z.pose(-186,z,S,k=>D.arche(k,{l:13,tons:C.bleu}),{sol:[17,4],niveler:false,carte:0});Z.pose(0,-160,0,k=>scenes.bancRond(k,'cerisier',1.5,2.2),{sol:[7,7]});
   for(const r of [ax,an,ao,bo,be,so,ou,se])Z.bordure(r,'lampe',r===ax||r===an?22:32,.9,r===ax||r===an?0:1,10);for(const r of [ax,an])Z.bordure(r,'cerisier',13,3.2,0,5);for(const r of [ao,bo,be,so,ou,se]){Z.bordure(r,['arbre2','cerisier','arbre','chene'],14,3.4,0,7);Z.bordure(r,'banc',44,.7,-1,22)}
   for(const [r,x,z] of [[ao,-42,6],[be,42,-6],[ax,10,150],[an,-10,-160]])auBord(Z,r,'distributeur',x,z);arret(Z,ax,10,171);
   Z.semer(['foret','sapin'],[-194,-186,-150,40],60,61,{marge:3});Z.semer(['arbre','arbre2','chene','cerisier','cerisier'],[-190,-182,190,182],430,62,{marge:2.6});Z.semer(['massif0','massif1','massif2','buisson','hortensia'],[-190,-182,190,182],520,63,{marge:1.5});Z.semer(['touffe','fleurs','hautes','fleurs','touffe'],[-190,-182,190,182],3000,64,{marge:.5,occupe:0});Z.semer(['rocher','galet'],[60,-104,160,-24],60,65,{marge:.5,occupe:0});Z.semer(['roseau'],[66,-100,158,-24],120,66,{marge:.3,occupe:0});
   Z.sons=[['oiseaux',-150,-120,60,.8],['oiseaux',150,-120,60,.7],['feuillage',-150,120,60,.6],['oiseaux',60,150,50,.6]];
  }});

 // ── 05. QUARTIER SCOLAIRE : résidences, boutiques, pont de l'académie, grand escalier.
 const HAUT=12;
 zone('scolaire',{vue:[[46,30,140],[0,6,30],[18,24,70],[0,14,-60],48],bornes:[-152,-170,152,164],heures:HEURES,cam:{...CAM,dist:12},rebord:9,
  vues:[{x0:-9,x1:9,z0:-142,z1:-96,dist:14,pitch:.12,haut:3.4,fov:52},{x0:81,x1:95,z0:-36,z1:-10,dist:10,pitch:.6,fov:42}],
  relief:(x,z)=>{const u=max(0,min(1,(-104-z)/32));return .8*sin(x*.03)*cos(z*.03)*doux((z+40)/30)+HAUT*(abs(x)<13?max(0,u-.09*(1-doux((-136-z)/2))):doux((-94-z)/36))},
  horizon(b,p){p.plaine(b);p.monts(b,PI+.05,TAU-.05,{h:96,n:14});p.collines(b,PI-.2,TAU+.2,{n:20,h:34});p.academie(b,-PI/2,{R:205,s:1.2,k:.08});p.collines(b,0,PI,{n:14,h:20});p.ville(b,PI/2+.1,{R:290,L:140,h:24,n:22});p.mer(b,PI/2-.6,PI/2+.6,{R:335,k:.45})},
  plan(Z){
   Z.riviere([[-240,-72],[-150,-70],[-60,-74],[0,-72],[60,-70],[150,-76],[240,-74]],17,-1.9,{fond:1.5,berge:5});
   const av=Z.route('avenue',9,[[0,154],[0,110],[2,60],[0,10],[0,-40],[0,-56]],'dalle'),ha=Z.route('haut',9,[[0,-140],[0,-170],[0,-234]],'dalle',{plate:false});Z.route('palier',9,[[0,-86],[0,-105]],'dalle');
   const rb=Z.route('rue_basse',5,[[-148,98],[-100,96],[-50,100],[0,98],[54,100],[104,94],[152,98],[216,98]],'dalle'),rh=Z.route('rue_haute',5,[[-148,4],[-104,8],[-50,2],[0,4],[52,2],[88,4],[148,-4]],'dalle');
   const ro=Z.route('rue_o',4.4,[[-104,96],[-110,50],[-104,8]],'dalle'),rx=Z.route('rue_e',4.4,[[104,94],[112,50],[106,2]],'dalle'),qu=Z.route('quai',4.4,[[-148,-46],[-80,-50],[-12,-50],[12,-50],[62,-48],[118,-50],[148,-52]],'dalle');
   Z.route('impasse',3,[[-54,2],[-58,-22],[-56,-49]],'dalle');Z.route('impasse_e',3,[[44,2],[42,-24],[44,-48]],'dalle');Z.route('ruelle',4,[[88,3],[88,-8]],'dalle');Z.route('ruelle_s',2.6,[[54,100],[60,62],[52,30],[52,2]],'dalle');Z.route('ruelle_so',2.6,[[-50,100],[-46,62],[-54,30],[-50,2]],'dalle');
   for(const [n,s] of [['o',-1],['e',1]])Z.route('lisiere_'+n,2.4,[[s*146.4,98],[s*144.6,50],[s*146.4,2],[s*144.6,-22],[s*146.4,-48]],'terre');Z.sortie('parc',152,98,8,1,0);Z.sortie('academie',0,-170,9,0,-1);
   reperes.panneau(Z,8.4,111.5,{n:'academie',e:'arbre'});
   Z.enjambe(0,-72,0,30,9,k=>{D.pont(k,{L:30,l:9,A:1.6,genre:'pierre'});k.sound('riviere',0,0,44,.9)});
   // Le grand escalier : quarante-quatre marches, deux rangées de bannières.
   Z.pose(0,-103,0,(k,b)=>{D.escalier(k,{w:13,h:HAUT,d:33});
   // Le palier : sans lui, la dernière marche tombait d'un mètre dans l'herbe et l'on pouvait y rester coincé.
   b.box(0,HAUT-1.4,-34.8,13,1.4,3.7,0xe8dcc4);k.floor({x0:-6.5,x1:6.5,z0:-36.6,z1:-32.9,y0:HAUT});for(let i=0;i<5;i++)for(const s of [-1,1])b.at(s*7.6,HAUT*(i+.6)/5.3+.9,-33*(i+.5)/5.3,0,()=>{if(i%2)k.put('vasque',0,0,0,.8);else k.put('banniere',0,0,s<0?PI:0,1)})},{y:0,sol:[17,36,-17],niveler:false,carte:'escalier'});
   for(const s of [-1,1])Z.pose(s*10,-92,0,(k,b)=>{b.box(0,-.5,0,3,3.4,3,0xf4ead6);b.box(0,2.9,0,3.4,.3,3.4,0xe0d0b8);k.solid(0,0,3.2,3.2,4);b.lum(()=>{for(const q of [0,O])b.at(0,1.5,0,q,()=>b.etoile(0,0,1.54,.9,0xffd23a,.12))});k.put('vasque',0,0,0,1.1,undefined,3.2)},{sol:[4,4],h:0});
   // Boutiques de l'avenue : librairie, restaurants, papeterie, sport.
   const sh=(x,z,ry,genre,store,n,o={})=>{const w=o.w||(n>2?13:12),av=7.4;return Z.pose(x,z,ry,(k,b)=>{if(n>2)D.immeuble(k,{w,d:9,n,tons:T3[abs(floor(z))%4],seed:abs(floor(z))+(o.g||0),boutique:{genre,store,porte:o.p||0}});else M.maison(k,0,0,{w,d:8,tons:T3[abs(floor(z))%4],etages:2,boutique:{genre,store,porte:o.p||0}});coins.seuil(b,w+1.6,av,z+x);if(o.t)b.at(0,0,4.6,0,()=>coins.terrasse(k,2,z));o.plus?.(k,b)},{sol:[w+2,9.5+av,(av-9.5)/2],carte:o.carte||'commerce',masse:[w,n*3+.5,9,C.mur,T3[abs(floor(z))%4][0],-4.5]})};
   const r=[0xe04a3a,0xfffaf0],o=[0xf07a2a,0xfff4e0],v=[0x1f9a8a,0xfffaf0],j=[0xf0b43a,0xfff8e4];
   sh(-13,144,S,'livres',o,3,{carte:'librairie'});sh(-13,122,S,'boulanger',r,2,{t:1});sh(-13,80,S,'papeterie',o,4);sh(-13,62,S,'cafe',j,2,{t:1});sh(-13,40,S,'vetements',v,3);sh(-13,22,S,'cycles',o,2);
   sh(13,146,N,'bol',v,2,{t:1});sh(13,124,N,'sport',r,3);sh(13,82,N,'cafe',v,2,{t:1});sh(13,62,N,'disques',j,3,{g:1});sh(13,42,N,'primeur',r,2);sh(13,22,N,'coiffeur',o,4);sh(-13,-20,S,'bol',r,3,{t:1});sh(13,-20,N,'fleuriste',r,3,{g:1});
   // Résidences étudiantes.
   const re=(x,z,ry,n,w=16)=>Z.pose(x,z,ry,k=>{D.immeuble(k,{w,d:11,n,mur:MURS[abs(floor(x+z*2))%5],tons:T3[abs(floor(x))%4],seed:abs(floor(x))});scenes.parvis(k,w,6,abs(floor(x*2+z)))},{sol:[w+1,18,-2.6],carte:'residence',masse:[w,n*3+.6,11,MURS[abs(floor(x+z*2))%5],0xc8bcac,-5.5]});
   [[-34,112,O,3],[-74,114,O,4],[-122,110,O,3],[34,113,O,4],[78,112,O,3],[124,108,O,4],[-76,88,0,4],[78,86,0,3],[-124,50,S,4,14],[126,48,N,4,14],[-92,46,N,3,14],[92,46,S,3,14],[-78,17,O,3],[-128,16,O,4],[74,14,O,3],[128,14,O,3],[-128,-8,0,3],[-84,-8,0,4]].forEach(a=>re(...a));
   Z.rangee([-46,18],[-46,42],1,i=>maison(401));Z.rangee([45,42],[44,20],1,i=>maison(402));Z.rangee([-39.5,60],[-39.5,74],1,i=>maison(403));Z.rangee([52,84],[51,50],2,i=>maison(404+i));
   // La rue des entrepôts et sa ruelle.
   for(const [x,w,p] of [[65,12,1],[75.6,7,0],[101,9,-1],[114,14,1],[132,14,0]])Z.pose(x,-9,0,k=>D.entrepot(k,0,0,w,0xd4ccc8,p),{sol:[w,9,-3],carte:'entrepot',masse:[w,3.4,6,0xd4ccc8,C.bleu[0],-3]});
   Z.pose(88,-9,0,k=>scenes.ruelle(k),{sol:[14,30,-13],h:0,carte:'ruelle'});
   Z.spot({x:85.4,z:-34.6,r:1.7,y:2.4,id:'symbole'});
   for(const [x,z] of [[-8,107.4],[8,-34]])arret(Z,av,x,z);
   // Entre les résidences : la cour où l'on joue, le jardin partagé, les tables où l'on révise.
   Z.pose(-31,-24,0,k=>scenes.cour(k,0),{sol:[8,10,-1.5]});Z.pose(30,-24,0,k=>scenes.cour(k,1),{sol:[8,10,-1.5]});Z.pose(-70,64,0,k=>scenes.jardin(k,18,13,1),{sol:[20,15],carte:'potager'});Z.pose(79,64,0,k=>scenes.jardin(k,16,12,0),{sol:[18,14],carte:'potager'});Z.pose(-107,-31,0,k=>D.jeux(k),{sol:[17,15],carte:'jeux'});Z.pose(-28,-34,.1,k=>scenes.etude(k,2),{sol:[5,4]});Z.pose(26,-36,-.2,k=>scenes.etude(k,4),{sol:[5,4]});Z.pose(-80,34,.2,k=>scenes.etude(k,0),{sol:[5,4]});Z.pose(80,32,-.1,k=>scenes.etude(k,3),{sol:[5,4]});Z.pose(-104,122,0,k=>scenes.cour(k,2),{sol:[8,10,-1.5]});Z.pose(55,120,0,k=>scenes.cour(k,4),{sol:[8,10,-1.5]});Z.pose(...Z.bordDe(qu,112,-56,1.1),k=>scenes.quai(k),{sol:[7,1.8],niveler:false});Z.pose(...Z.bordDe(qu,-75,-56,.75),k=>scenes.bouquinistes(k,4),{sol:[11,1.6],niveler:false});
   [[rb,-58.5,92],[rb,63.6,92],[rh,-30,8],[rh,70,-1],[rx,116,60],[ro,-113,30]].forEach(([r,x,z],i)=>garer(Z,r,x,z,VOIT[i]));
   Z.bordure(av,'lampe',20,.9,0,8);Z.bordure(av,'cerisier',9.5,2.4,0,3);Z.bordure(ha,'cerisier',12,3,0,3);Z.bordure(ha,'lampe',14,1,0,8);for(const q of [rb,rh,ro,rx])Z.bordure(q,'lampe',24,.9,1,9);Z.bordure(qu,'lampe',22,.8,1,9);Z.bordure(qu,'cerisier',13,2.6,-1,6);
   Z.ligne('barriere',[[-148,-57],[-60,-61],[-6,-59.4]]);Z.ligne('barriere',[[6,-59.4],[60,-57.4],[148,-63]]);
   for(const [r,x,z] of [[av,-8,51],[av,8,108],[av,-8,-36],[qu,64,-44],[qu,-46,-46]])auBord(Z,r,'distributeur',x,z,z>50?0x9ad0ff:undefined);for(const [x,z,q] of [[-30,-46,O],[30,-46,O],[-90,-46,O],[90,-46,O]])Z.met('banc',x,z,q);
   Z.pose(143,97.6,S,k=>D.arche(k,{l:14,h:6,tons:C.bleu}),{});Z.pose(0,160.5,0,k=>scenes.bancRond(k,'cerisier',1.5,2.2),{sol:[7,7]});Z.pose(6.4,-52.6,-.3,k=>D.affiche(k,0,0,0),{});Z.spot({x:6.2,z:-51.6,r:1.3,y:2,lire:'affiche_disparu'});
   Z.semer(['foret','sapin','arbre2'],[-150,-166,-16,-92],120,71,{marge:3});Z.semer(['foret','sapin','arbre2'],[16,-166,150,-92],120,72,{marge:3});Z.semer(['arbre','arbre2','cerisier','chene'],[-148,-60,148,160],230,73,{marge:2.6});Z.semer(['massif0','massif1','massif2','buisson','hortensia'],[-148,-160,148,160],400,74,{marge:1.5});Z.semer(['touffe','hautes','fleurs','touffe'],[-148,-160,148,160],2000,75,{marge:.5,occupe:0});Z.semer(['rocher','galet'],[-150,-88,150,-58],80,76,{marge:.4,occupe:0});
   Z.sons=[['oiseaux',-100,-120,60,.6],['oiseaux',100,-120,60,.6],['marche',0,80,40,.4],['riviere',-90,-72,40,.6],['riviere',90,-72,40,.6]];
  }});
 return {HAUT};
})();
