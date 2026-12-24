'use strict';
// HISTOIRE, LES ARÈNES. Quatre terrains arrachés au décor : le choc des deux Sparks soulève un morceau du lieu, et le duel se joue dessus,
// sans quitter son quartier. Le terrain (sol, plateformes) est décrit dans moves.js ; ici, seulement ce qui se voit.
(()=>{
 const T=THREE,{Moule,Kit,noise,shade,mix}=monde,{C,M}=mobilier,{sin,cos,PI,max,abs}=Math,TAU=PI*2,arena=window.makeArena;
 // Un morceau de lieu posé ici : mêmes objets, mêmes matières que la ville.
 function decor(make){const root=new T.Group(),host={solids:[],spots:[],sounds:[],floors:[],anims:[],addSolid:s=>s},b=new Moule(),sets={},k=new Kit(host,root,b,sets);make(k,b);b.mesh(root);for(const n in sets)monde.instances(root,n,sets[n]);return {root,anims:host.anims}}
 // Bloc de terre qui porte le terrain : tranche en marches, racines, cailloux qui flottent dessous.
 function socle(k,b,E,top,side=0x9a6a44){
  const z0=1.5,z1=-7.6;b.box(0,-.5,(z0+z1)/2,2*E,.5,z0-z1,top,{top});
  b.en('terre',()=>{for(let i=0;i<5;i++){const w=2*E*(1-.13*i-.03*noise(i)),y=-.5-(i+1)*1.05;b.box(.4*(noise(i+3)-.5),y,(z0+z1)/2-.3*i,w,1.06,(z0-z1)*(1-.12*i),shade(side,1-.1*i))}});
  for(let i=0;i<14;i++){const x=(noise(i)*2-1)*E*.92,y=-1-3*noise(i+4)*(1-abs(x)/E*.7);b.blob(x,y,z0+.05,.5+.5*noise(i+2),.36,.3,C.roc[i%3],i,.3)}
  for(let i=0;i<9;i++){const s=i%2?1:-1;k.live(s*(E+.8+2.6*noise(i)),-1.4-2.6*noise(i+7),-1-4*noise(i+2),q=>q.blob(0,0,0,.28+.3*noise(i+5),.26,.28,i%3?side:top,i,.3),(o,t)=>{o.rotation.y=t*.3+i;o.position.y=o.userData.y0??=o.position.y,o.position.y=o.userData.y0+.16*sin(t*1.1+i*2)},200)}
 }
 // Plateforme traversable : un plateau suspendu dans le style du lieu.
 const plateau=(b,[x0,x1,y],col,col2)=>{const w=x1-x0,x=(x0+x1)/2;b.box(x,y-.26,-.1,w,.26,2.3,col2,{top:col});b.box(x,y-.52,-.2,w*.82,.26,1.7,shade(col2,.75))};
 // Le lieu continue derrière le terrain : son sol, un peu plus bas, file jusqu'à la toile peinte.
 const suite=(b,y,z,col,mat)=>b.en(mat,()=>{for(let i=-9;i<9;i++)for(let j=0;j<4;j++)b.rect(i*6,z+(-7-z)*j/4,i*6+6,z+(-7-z)*(j+1)/4,y,shade(col,.94+.1*noise(i*3+j*7)))});
 const bancs=(k,E)=>{for(const x of [-E*.52,E*.52])k.put('banc',x,-5.9,0,1.15);for(const x of [-E*.86,E*.86])k.put('lampe',x,-6.4,0,1.15)};
 const scenes={
  parc(k,b,m){
   socle(k,b,m.edge,0x86c03e);b.disc(0,-3,7.6,.012,0xf0dcbc,22,3.6);b.ring(0,-3,2.5,2.8,.02,0xc0a484,24);for(let i=0;i<30;i++)k.put(i%3?'touffe':'fleurs',(noise(i)*2-1)*(m.edge-.6),i%2?-6.8:.9+.3*noise(i),i,.9);
   bancs(k,m.edge);for(const [x,q,s] of [[-8.2,'cerisier',1.35],[8.4,'cerisier',1.3],[-3.4,'arbre',1.05],[3.6,'arbre2',1]])k.put(q,x,-7,x,s);for(const x of [-6,-1.2,1.4,6])k.put('hortensia',x,-7.1,x,1);
   for(const s of m.shelves)plateau(b,s,0x8ec844,0x9a6a44);
   suite(b,-1.4,-25,0x86c03e,'herbe');b.en('terre',()=>b.disc(0,-13.5,30,-1.38,0xe8cfa4,30,1.5));
   // Des gens s'entraînent dans l'herbe, trop loin pour gêner, assez près pour que le parc vive.
   [['taichi',-10.6,-11.4],['corde',-7.4,-12.6],['judo',-3.9,-12],['badminton',.4,-13.4],['foot',4.6,-12.2],['etire',7.6,-11.6],['chien',11.6,-13.2],['coach',-14.6,-12.4]].forEach(([n,x,z],i)=>k.live(x,-1.4,z,q=>q.plante('gens-'+n,0,0,2.1,{n:1}),(o,t)=>{const u=t*(2.2+.5*noise(i))+i*2;if(n==='corde')o.position.y=-1.4+.22*abs(sin(u*2));else if(n==='chien')o.position.x=x+((t*1.1+20)%44)-22;else{o.rotation.z=.025*sin(u);o.scale.y=1+.018*sin(u*1.7)}},200));
   for(let i=0;i<70;i++)b.plante('v-'+['herbe','trefle','herbe','marguerite','tulipes','herbe','fougere'][i%7],-19+38*noise(i*3.3),-8.4-3*noise(i*5.1),.55+.35*noise(i),{y:-1.4,ry:i});
   for(let g=0;g<3;g++)k.live(0,0,-1,q=>{for(let i=0;i<14;i++)q.at((noise(i+g*9)*2-1)*12,8*noise(i*3+g),-5*noise(i+g*5),i,()=>{q.tri([-.1,0,0],[.1,.03,0],[0,.02,.18],0xffc4e8);q.tri([.1,.03,0],[-.1,0,0],[0,.02,.18],0xf09ad0)})},(o,t)=>{const u=(t*.08+g/3)%1;o.position.y=5-9*u;o.position.x=3*u+sin(t*.7+g)},200);
  },
  marche(k,b,m){
   const E=m.edge;socle(k,b,E,0xf0dcbc,0xb08a68);b.paves(-E,-7.6,E,1.5,.012,C.dalle,1.4,3,C.joint);
   b.at(-9.4,0,-6.4,.16,()=>M.maison(k,0,0,{w:6.4,d:4,h:3,tons:C.tuile,boutique:{genre:'primeur'},solide:false}));b.at(9.4,0,-6.4,-.16,()=>M.maison(k,0,0,{w:6.4,d:4,h:3,tons:C.bleu,boutique:{store:[0x3a8ad8,0xfff4e0],genre:'livres'},solide:false}));
   b.cyl(0,0,-5.6,1.7,1.7,.5,14,C.pierre[2]);b.cyl(0,.5,-5.6,1.45,1.45,.04,14,0x4ac0e0);b.cyl(0,.4,-5.6,.3,.2,1.5,8,C.pierre[2]);b.cyl(0,1.8,-5.6,.75,.5,.16,10,C.pierre[2]);b.lum(()=>b.etoile(0,2.6,-5.6,.6,0xffd23a,.16));
   for(const x of [-5.4,5.4])k.put('lampe',x,-6.2,0,1.15);k.put('parasol',-3.5,-6.3,1,.9);k.put('jardiniere',3.4,-5.7,0,1);suite(b,-1.2,-15,0xf0dcbc,'dalle');for(const s of [-1,1])b.plante('avant-etal',s*14.6,-7.6,2.1,{y:-1.2,n:1});
   for(const [x0,x1,y] of m.shelves){const n=7,w=(x1-x0)/n;for(let i=0;i<n;i++){b.box(x0+w*(i+.5),y-.2,-.1,w,.2,2.4,i%2?0xfff4e0:0xff7a2a);b.quad([x0+w*i,y-.55,1.14],[x0+w*(i+1),y-.55,1.14],[x0+w*(i+1),y-.18,1.12],[x0+w*i,y-.18,1.12],i%2?0xf0e4d0:0xe06820)}for(const x of [x0+.2,x1-.2])b.box(x,-.0,-1.15,.16,y-.2,.16,C.bois)}
  },
  riviere(k,b,m){
   const E=m.edge;b.en('dalle',()=>b.box(0,-.42,-2.4,2*E,.42,7.6,C.dalle[0]));
   for(const z of [1.36,-6.1]){for(let i=0;i<=8;i++)if(z<0)b.box(-E+.3+(2*E-.6)*i/8,0,z,.4,1.05,.4,C.pierre[2]);if(z<0)b.box(0,.8,z,2*E,.22,.5,C.pierre[2])}
   // Arches sous le tablier.
   for(let j=-1;j<2;j++){const x=j*E*.64,r=E*.27;for(let i=0;i<10;i++){const a=PI*i/10,c=PI*(i+1)/10,P=(q,R,z)=>[x+cos(q)*R,-3.6+sin(q)*R*1.05,z];b.quad(P(a,r,1.4),P(a,r+.7,1.4),P(c,r+.7,1.4),P(c,r,1.4),C.pierre[i%3]);b.quad(P(a,r,1.4),P(c,r,1.4),P(c,r,-6),P(a,r,-6),0x7a746e)}}
   for(let i=0;i<4;i++)b.box((i-1.5)*E*.64,-8,-2.4,1.5,7.6,7.2,C.pierre[i%3],{front:C.pierre[2]});b.box(0,-.95,1.3,2*E,.55,.2,C.pierre[1]);
   for(const s of m.shelves){plateau(b,s,0xe8402a,0xb83020);b.lum(()=>b.etoile((s[0]+s[1])/2,s[2]-.4,1.1,.3,0xffd23a,.05))}
   for(const x of [-E+.6,E-.6])k.put('lanterne',x,-5.6,0,1.3);
   k.water(-60,-26,60,14,-6.6,[0x2aa8b8,0x34b8c4,0x24a0b0],3.2);
for(const [x,z,n] of [[-15,-12,'avant-roseaux'],[16,-14,'avant-roseaux'],[-19,-15,'v-roseaux'],[20,-11,'v-roseaux']])b.plante(n,x,z,3,{y:-6.7,ry:x});
  },
  essai(k,b,m){
   const E=m.edge;b.box(0,-.5,-3,2*E,.5,9,0xe8eef0,{top:0xa4bcc4});b.box(0,-1.3,-3,2*E-1.4,.8,7.6,0x5a7a8a);b.box(0,-9,-3,5,8,4,0x3a5666);
   b.lum(()=>{for(let i=-9;i<=9;i++)b.rect(i*E/9-.03,-7.3,i*E/9+.03,1.45,.014,0x4ae0e8);for(let j=0;j<6;j++)b.rect(-E,1.4-j*1.7,E,1.46-j*1.7,.015,0x4ae0e8);b.box(0,-.34,1.52,2*E,.12,.04,0xffa03a);for(const [x0,x1,y] of m.shelves)b.box((x0+x1)/2,y-.14,1.06,x1-x0,.1,.04,0xffa03a)});
   for(const s of m.shelves)plateau(b,s,0xf6fbfc,0x6a92a4);
   // La grande salle des machines, derrière ses baies : passerelle, conduites et armoires devant la toile.
   b.box(0,-1.5,-10.4,70,.3,2.4,0xe8f0f2,{front:0x5a7a8a});b.box(0,-.3,-9.4,70,.07,.07,0xffa03a);for(let i=-14;i<=14;i++)b.box(i*2.4,-1.2,-9.4,.06,.95,.06,0xe8f0f2);
   for(const s of [-1,1]){b.at(s*9.6,-1.2,-10.6,0,()=>{b.box(0,0,0,3.4,2.5,.8,0x3a5666,{tx:.96});b.lum(()=>{b.art(s<0?'ecran-signature':'ecran-circuit',0,.95,.42,1.7,1.35)});b.art(s<0?'picto-spark':'picto-machine',-1.25,1.5,.42,.5,.5);b.art('picto-lunettes',1.25,1.5,.42,.5,.5)});b.plante('avant-tuyaux',s*13.4,-10.2,3,{y:-1.2,n:1});b.bar([s*30,8.6,-9.8],[s*6,8.6,-9.8],.5,0xf08a3a);b.bar([s*6,8.6,-9.8],[s*6,14,-9.8],.5,0xf08a3a)}
   b.box(0,10.6,-9,70,.5,.7,0xf4f8fa,{under:1});b.lum(()=>{for(let i=-4;i<=4;i++)b.box(i*7,10.45,-9,3,.12,.8,0xf4ffff,{under:1})});
  }
 };
 const ciels={parc:['#2a86e0','#a4d8f8'],marche:['#2a86e0','#b0dcf4'],riviere:['#2f8ae0','#a8daf4'],essai:['#123a4a','#0c2a3a']},brume={parc:0xc0e4f2,marche:0xc8e6f0,riviere:0xb8e0f2,essai:0x2a5a68};
 // Les couches peintes, du ciel à l'horizon : [image, largeur, profondeur, hauteur du bas, part du mouvement de la caméra].
 const fonds={
  parc:[['ciel-soleil',62,-38,-6,[.75,.6]],['horizon-hikari',29,-25,-1.9,[.45,.25]]],
  marche:[['ciel-nuages',62,-38,-6,[.75,.6]],['rue-marche',27,-15,-1.1,[.12,0]]],
  riviere:[['ciel-soleil',62,-38,-9,[.75,.6]],['berges',29,-26,-3.4,[.4,.1]]],
  essai:[['labo-baies',21,-14,-.9,[.25,.1],.45]]};
 function morceau(map,look){
  const s=decor((k,b)=>scenes[look](k,b,map)),pano=new T.Group();s.root.name=map.name;
  const toiles=fonds[look].filter(f=>art.a(f[0])).map(([nom,l,z,y,suit,sol])=>art.toile(nom,l,{z,y,suit,sol}));if(toiles.length)s.root.add(...toiles);
  const avant=art.a('planche')&&{parc:'avant-cerisier',riviere:'avant-cerisier'}[look],pres=avant&&art.branches(avant);if(pres)s.root.add(pres);
  return {root:s.root,pano,toiles,avant:pres,fog:brume[look],sky:ciels[look],flick:1,update(t){monde.uT.value=t;for(const a of s.anims)a.fn(a.o,t)},after(){if(world.fog){world.fog.near=70;world.fog.far=330}}};
 }
 window.makeArena=(id,map)=>scenes[stageDefs[id].look]?morceau(makeMap(id,map.size),stageDefs[id].look):arena(id,map);
})();
