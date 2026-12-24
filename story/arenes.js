'use strict';
// HISTOIRE, LES ARÈNES. Quatre terrains arrachés au décor : le choc des deux Sparks soulève un morceau du lieu, et le duel se joue dessus,
// au-dessus de Hikari Town. Le terrain (sol, plateformes) est décrit dans moves.js ; ici, seulement ce qui se voit.
(()=>{
 const T=THREE,{Moule,Kit,noise,shade,mix}=monde,{C,M}=mobilier,{sin,cos,PI,max,abs}=Math,TAU=PI*2,arena=window.makeArena;
 // Un morceau de lieu posé ici : mêmes objets, mêmes matières que la ville.
 function decor(make){const root=new T.Group(),host={solids:[],spots:[],sounds:[],floors:[],anims:[],addSolid:s=>s},b=new Moule(),sets={},k=new Kit(host,root,b,sets);make(k,b);b.mesh(root);for(const n in sets)monde.instances(root,n,sets[n]);return {root,anims:host.anims}}
 // Bloc de terre qui porte le terrain : tranche en marches, racines, cailloux qui flottent dessous.
 function socle(k,b,E,top,side=0x9a6a44){
  const z0=1.5,z1=-7.6;b.box(0,-.5,(z0+z1)/2,2*E,.5,z0-z1,top,{top});
  for(let i=0;i<5;i++){const w=2*E*(1-.13*i-.03*noise(i)),y=-.5-(i+1)*1.05;b.box(.4*(noise(i+3)-.5),y,(z0+z1)/2-.3*i,w,1.06,(z0-z1)*(1-.12*i),shade(side,1-.1*i))}
  for(let i=0;i<14;i++){const x=(noise(i)*2-1)*E*.92,y=-1-3*noise(i+4)*(1-abs(x)/E*.7);b.blob(x,y,z0+.05,.5+.5*noise(i+2),.36,.3,C.roc[i%3],i,.3)}
  for(let i=0;i<9;i++){const s=i%2?1:-1;k.live(s*(E+.8+2.6*noise(i)),-1.4-2.6*noise(i+7),-1-4*noise(i+2),q=>q.blob(0,0,0,.28+.3*noise(i+5),.26,.28,i%3?side:top,i,.3),(o,t)=>{o.rotation.y=t*.3+i;o.position.y=o.userData.y0??=o.position.y,o.position.y=o.userData.y0+.16*sin(t*1.1+i*2)},200)}
 }
 // Plateforme traversable : un plateau suspendu dans le style du lieu.
 const plateau=(b,[x0,x1,y],col,col2)=>{const w=x1-x0,x=(x0+x1)/2;b.box(x,y-.26,-.1,w,.26,2.3,col2,{top:col});b.box(x,y-.52,-.2,w*.82,.26,1.7,shade(col2,.75))};
 // La ville, en bas : toits, arbres, canal, l'Académie sur sa colline.
 function ville(k,b,seed=0){
  b.rect(-150,-190,150,-9,-13,0x7ab844);b.rect(-150,-34,150,-27,-12.9,0x3ab0d0);
  for(let i=0;i<24;i++){const x=-66+(i%8)*18.5+6*noise(i+seed),z=[-20,-42,-60][i>>3]-5*noise(i+seed+5);b.at(x,-13,z,(noise(i+seed)-.5)*.5,()=>M.maison(k,0,0,{w:7+3*noise(i+1),d:6,h:3,tons:i%3?C.tuile:C.bleu,etages:1+(i%4===1),solide:false}))}
  for(let i=0;i<54;i++){const z=-14-60*noise(i+seed*3);k.put(['arbre','arbre2','cerisier','chene'][i%4],-80+160*noise(i*3+seed),z,i,1.3+noise(i),undefined,-13)}
  // Collines et montagnes : grandes masses à facettes, de plus en plus bleues.
  for(let i=0;i<13;i++)b.blob(-120+i*20,-13,-96-10*noise(i),20,13+7*noise(i+2),14,0x6aa848,i,.2,[0x5a9a40,0x6eae4a,0x8ac458]);
  for(let i=0;i<11;i++)b.blob(-150+i*30,-14,-165,30,32+20*noise(i+6),14,0x7a9ac8,i,.24,[0x88b0c8,0x7a9cc4,0x9ab8d8,0xe8f2fa]);
  b.at(18,0,-88,-.2,()=>{b.box(0,-3,0,34,7,8,0xf6eee0);M.toit(b,0,4,0,34,3,8,C.bleu);b.box(0,-3,1,6.4,16,6.4,0xf6eee0);b.box(0,13,1,7,.6,7,0xe8dcc8);b.box(0,13.6,1,6.2,4,6.2,C.bleu[0],{tx:.1,tz:.1});b.lum(()=>{const P=(r,i)=>[r*sin(i/16*TAU),10+r*cos(i/16*TAU),4.35];for(let i=0;i<16;i++)b.tri([0,10,4.4],P(2,i+1),P(2,i),0xfff4d8)})});
 }
 const bancs=(k,E)=>{for(const x of [-E*.52,E*.52])k.put('banc',x,-5.9,0,1.15);for(const x of [-E*.86,E*.86])k.put('lampe',x,-6.4,0,1.15)};
 const scenes={
  parc(k,b,m){
   socle(k,b,m.edge,0x86c03e);b.disc(0,-3,7.6,.012,0xf0dcbc,22,3.6);b.ring(0,-3,2.5,2.8,.02,0xc0a484,24);for(let i=0;i<30;i++)k.put(i%3?'touffe':'fleurs',(noise(i)*2-1)*(m.edge-.6),i%2?-6.8:.9+.3*noise(i),i,.9);
   bancs(k,m.edge);for(const [x,q,s] of [[-8.2,'cerisier',1.35],[8.4,'cerisier',1.3],[-3.4,'arbre',1.05],[3.6,'arbre2',1]])k.put(q,x,-7,x,s);for(const x of [-6,-1.2,1.4,6])k.put('hortensia',x,-7.1,x,1);
   for(const s of m.shelves)plateau(b,s,0x8ec844,0x9a6a44);ville(k,b,1);
   for(let g=0;g<3;g++)k.live(0,0,-1,q=>{for(let i=0;i<14;i++)q.at((noise(i+g*9)*2-1)*12,8*noise(i*3+g),-5*noise(i+g*5),i,()=>{q.tri([-.1,0,0],[.1,.03,0],[0,.02,.18],0xffc4e8);q.tri([.1,.03,0],[-.1,0,0],[0,.02,.18],0xf09ad0)})},(o,t)=>{const u=(t*.08+g/3)%1;o.position.y=5-9*u;o.position.x=3*u+sin(t*.7+g)},200);
  },
  marche(k,b,m){
   const E=m.edge;socle(k,b,E,0xf0dcbc,0xb08a68);b.paves(-E,-7.6,E,1.5,.012,C.dalle,1.4,3,C.joint);
   b.at(-6.2,0,-6.4,.1,()=>M.maison(k,0,0,{w:6.4,d:4,h:3,tons:C.tuile,boutique:{genre:'primeur'},solide:false}));b.at(6.2,0,-6.4,-.1,()=>M.maison(k,0,0,{w:6.4,d:4,h:3,tons:C.bleu,boutique:{store:[0x3a8ad8,0xfff4e0],genre:'livres'},solide:false}));
   b.cyl(0,0,-5.6,1.7,1.7,.5,14,C.pierre[2]);b.cyl(0,.5,-5.6,1.45,1.45,.04,14,0x4ac0e0);b.cyl(0,.4,-5.6,.3,.2,1.5,8,C.pierre[2]);b.cyl(0,1.8,-5.6,.75,.5,.16,10,C.pierre[2]);b.lum(()=>b.etoile(0,2.6,-5.6,.6,0xffd23a,.16));
   for(const x of [-10.2,10.2])k.put('lampe',x,-6.2,0,1.15);k.put('parasol',-2.9,-6.3,1,.9);k.put('jardiniere',3,-5.7,0,1);
   for(const [x0,x1,y] of m.shelves){const n=7,w=(x1-x0)/n;for(let i=0;i<n;i++){b.box(x0+w*(i+.5),y-.2,-.1,w,.2,2.4,i%2?0xfff4e0:0xff7a2a);b.quad([x0+w*i,y-.55,1.14],[x0+w*(i+1),y-.55,1.14],[x0+w*(i+1),y-.18,1.12],[x0+w*i,y-.18,1.12],i%2?0xf0e4d0:0xe06820)}for(const x of [x0+.2,x1-.2])b.box(x,-.0,-1.15,.16,y-.2,.16,C.bois)}
   ville(k,b,4);
  },
  riviere(k,b,m){
   const E=m.edge;for(let i=0;i<Math.round(E*2);i++)b.box(-E+i+.5,-.42,-2.4,1,.42,7.6,C.dalle[i%5],{top:C.dalle[(i*3)%5]});
   for(const z of [1.36,-6.1]){for(let i=0;i<=8;i++)if(z<0)b.box(-E+.3+(2*E-.6)*i/8,0,z,.4,1.05,.4,C.pierre[2]);if(z<0)b.box(0,.8,z,2*E,.22,.5,C.pierre[2])}
   // Arches sous le tablier.
   for(let j=-1;j<2;j++){const x=j*E*.64,r=E*.27;for(let i=0;i<10;i++){const a=PI*i/10,c=PI*(i+1)/10,P=(q,R,z)=>[x+cos(q)*R,-3.6+sin(q)*R*1.05,z];b.quad(P(a,r,1.4),P(a,r+.7,1.4),P(c,r+.7,1.4),P(c,r,1.4),C.pierre[i%3]);b.quad(P(a,r,1.4),P(c,r,1.4),P(c,r,-6),P(a,r,-6),0x7a746e)}}
   for(let i=0;i<4;i++)b.box((i-1.5)*E*.64,-8,-2.4,1.5,7.6,7.2,C.pierre[i%3],{front:C.pierre[2]});b.box(0,-.95,1.3,2*E,.55,.2,C.pierre[1]);
   for(const s of m.shelves){plateau(b,s,0xe8402a,0xb83020);b.lum(()=>b.etoile((s[0]+s[1])/2,s[2]-.4,1.1,.3,0xffd23a,.05))}
   for(const x of [-E+.6,E-.6])k.put('lanterne',x,-5.6,0,1.3);
   k.water(-60,-26,60,14,-6.6,[0x2f9ec4,0x38b0d0,0x2a90bc],3.2);b.rect(-90,-34,90,-20,-6.4,0x86c040);for(let i=0;i<30;i++)b.blob(-58+i*4,-6.5,-20.5-noise(i),2.2,1.2,1.4,C.roc[i%3],i,.3);
   for(let i=0;i<22;i++)k.put(['arbre2','cerisier','arbre','foret'][i%4],-54+i*5.2,-24-7*noise(i),i,1.3+.5*noise(i),undefined,-6.4);b.at(0,6,4,0,()=>ville(k,b,7));
  },
  essai(k,b,m){
   const E=m.edge;b.box(0,-.5,-3,2*E,.5,9,0xe8eef0,{top:0xdfe8ea});b.box(0,-1.3,-3,2*E-1.4,.8,7.6,0x5a7a8a);b.box(0,-9,-3,5,8,4,0x3a5666);
   b.lum(()=>{for(let i=-9;i<=9;i++)b.rect(i*E/9-.03,-7.3,i*E/9+.03,1.45,.014,0x4ae0e8);for(let j=0;j<6;j++)b.rect(-E,1.4-j*1.7,E,1.46-j*1.7,.015,0x4ae0e8);b.box(0,-.34,1.52,2*E,.12,.04,0xffa03a);for(const [x0,x1,y] of m.shelves)b.box((x0+x1)/2,y-.14,1.06,x1-x0,.1,.04,0xffa03a)});
   for(const s of m.shelves)plateau(b,s,0xf6fbfc,0x6a92a4);
   b.quad([-46,-22,-15],[46,-22,-15],[46,24,-15],[-46,24,-15],0xb8d4dc);for(let i=-5;i<=5;i++){b.box(i*7,-22,-14.6,1.2,46,.8,0xe8f0f2);b.lum(()=>b.box(i*7,-22,-14.1,.18,46,.08,i%2?0x4ad8e8:0xffb04a))}
   b.box(0,9.5,-12,60,1,5,0xf4f8fa,{under:1});b.lum(()=>{for(let i=-3;i<=3;i++)b.box(i*8,9.4,-11,4,.12,1.4,0xf4ffff,{under:1})});
   for(const s of [-1,1])b.at(s*8.4,3,-12.6,0,()=>{b.box(0,0,0,7,3.6,.3,0x24404c);b.lum(()=>{b.box(0,.2,.18,6.4,3.2,.04,0x0f5a68);for(let i=0;i<9;i++)b.box(-2.7+i*.67,.5,.23,.4,.4+2*noise(i+s*3),.03,i%4?0x4ae8e0:0xffb04a)})});
  }
 };
 const ciels={parc:['#2a86e0','#a4d8f8'],marche:['#2a86e0','#b0dcf4'],riviere:['#2f8ae0','#a8daf4'],essai:['#b8d4dc','#b8d4dc']},brume={parc:0xc0e4f2,marche:0xc8e6f0,riviere:0xb8e0f2,essai:0xb8d4dc};
 function morceau(map,look){
  const s=decor((k,b)=>scenes[look](k,b,map)),pano=new T.Mesh(new T.PlaneGeometry(64,40),new T.MeshBasicMaterial());pano.visible=false;s.root.add(pano);s.root.name=map.name;
  return {root:s.root,pano,fog:brume[look],sky:ciels[look],flick:1,update(t){monde.uT.value=t;for(const a of s.anims)a.fn(a.o,t)},after(){if(world.fog&&look!=='essai'){world.fog.near=70;world.fog.far=330}}};
 }
 window.makeArena=(id,map)=>scenes[stageDefs[id].look]?morceau(makeMap(id,map.size),stageDefs[id].look):arena(id,map);
})();
