'use strict';
// HISTOIRE, LES REPÈRES. Ce qui se voit de loin et donne à chaque quartier sa silhouette : l'anneau du laboratoire, la tour de l'horloge du centre, le grand cerisier des maisons.
// Chaque repère a deux tailles de détail : fn, de près ; loin, la même silhouette en quelques volumes, montrée quand le détail n'est pas chargé.
// Les panneaux de carrefour se lisent comme un petit plan : la route monte vers le nord, chaque branche porte le dessin de l'endroit où elle mène. Aucun mot.
const reperes=(()=>{
 const {C,M}=mobilier,{shade,noise}=monde,D=pieces,{sin,cos,PI}=Math,TAU=PI*2,OR=0xffc23a,CY=0x38d8e4,BL=0x24459a;
 const rond=(b,r,e,l,n,col,bas=-2)=>{for(let i=0;i<n;i++){const a=i/n*TAU,c=(i+1)/n*TAU;if(sin((a+c)/2)<bas)continue;b.bar([r*cos(a),r*sin(a),0],[r*cos(c),r*sin(c),0],e,typeof col==='function'?col(i):col,l)}};

 // ── L'anneau du Spark, au-dessus du dôme du docteur Kanda : il tourne lentement, avec l'étoile au milieu.
 const HA=18.4;
 function anneau(k){
  const b=k.b;b.cyl(0,12.5,0,1.5,.7,1.1,10,0xf6eee0);b.cyl(0,13.5,0,.34,.26,1.1,8,0x2a4a5a);
  k.live(0,HA,0,b=>{rond(b,4.4,.62,.9,28,i=>i%7<5?0xf6eee0:0xf08a2a);b.lum(()=>{rond(b,3.92,.26,1,28,0x5af0ff);rond(b,4.86,.16,.6,28,CY);for(const s of [0,PI])b.at(0,0,0,s,()=>b.etoile(0,0,.1,2.7,0xffd84a,.55,.3))});for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.bar([2.2*cos(a),2.2*sin(a),0],[4*cos(a),4*sin(a),0],.14,0x2a4a5a)}},(o,t)=>{o.rotation.y=.5*sin(t*.22)+.25;o.position.y=(o.userData.y??=o.position.y)+.14*sin(t*.9)},190)}
 // La porte du laboratoire : le même anneau, debout sur l'allée. On passe dedans, l'étoile au-dessus de la tête ; la rue la voit d'un bout à l'autre.
 const arc=b=>{b.at(0,4.7,0,0,()=>{rond(b,5.3,.8,1.1,28,i=>i%7<5?0xf6eee0:0xf08a2a,-.8);b.lum(()=>{rond(b,4.78,.24,1.2,28,0x5af0ff,-.8);rond(b,5.82,.16,.7,28,CY,-.8)})});for(const s of [-1,1]){b.box(s*4.2,-.4,0,2.6,1.7,2.2,0xf6eee0,{tx:.7});b.box(s*4.2,1.3,0,1.5,.24,1.5,0xf08a2a)}b.lum(()=>{for(const s of [0,PI])b.at(0,10.1,0,s,()=>b.etoile(0,0,.62,1.5,0xffd84a,.3,.3))})};
 function porte(k){arc(k.b);for(const s of [-1,1])k.solid(s*4.3,0,2.4,1.8,9,0,{clear:1})}
 const anneauLoin=b=>{b.cyl(0,0,0,12,11,4.6,12,0xf6eee0);b.cyl(0,4.6,0,11,6,2.8,12,0xf6eee0);b.lum(()=>b.cyl(0,7.4,0,4.4,3.1,4.2,8,0x38d8e4));b.cyl(0,11.6,0,3.6,1,1.4,8,0xf08a2a);b.at(0,HA,0,.25,()=>{rond(b,4.4,.7,.9,14,0xf6eee0);b.lum(()=>{rond(b,3.9,.3,1,14,0x5af0ff);b.etoile(0,0,.1,2.7,0xffd84a,.55,.3)})})};

 // ── La tour de l'horloge, au coin de la grande place. Ses quatre cadrans donnent l'heure de l'histoire : matin, plein jour, fin des cours, soir.
 const HEURE={aube:6.3,matin:8.2,journee:10.5,jour:13.4,apresmidi:15.1,fincours:17.2,soir:19.1,nuit:22.3},BR=0xc8583a,CR=0xf6ead0,VE=0x2f9a86;
 const tour=b=>{b.box(0,0,0,5,1.6,5,C.pierre[1]);b.en('brique',()=>b.box(0,1.6,0,4.2,6,4.2,BR));for(const x of [-1,1])for(const z of [-1,1])b.box(x*2.02,1.6,z*2.02,.6,6.1,.6,CR);for(const y of [4.4,7.3])b.box(0,y,0,4.7,.4,4.7,CR);
  b.box(0,7.7,0,4.6,4.4,4.6,CR);b.box(0,12.1,0,5.4,.45,5.4,BR);b.box(0,12.55,0,4.9,2.6,4.9,VE,{tx:.5,tz:.5});b.box(0,15.1,0,2.2,.3,2.2,CR);b.box(0,15.4,0,2,1.7,2,VE,{tx:.05,tz:.05});b.lum(()=>b.cyl(0,16.8,0,.2,.02,1.8,6,OR))};
 function horloge(k){
  const b=k.b;tour(b);k.solid(0,0,5,5,17);
  for(let f=0;f<4;f++)b.at(0,0,0,f*PI/2,()=>{
   M.fenetre(b,0,4.9,2.12,1,1.8,{cadre:CR});
   const P=(r,i,n)=>[r*sin(i/n*TAU),9.9+r*cos(i/n*TAU),0];b.lum(()=>{for(let i=0;i<24;i++)b.tri([0,9.9,2.36],P(1.72,i+1,24).with(2,2.36),P(1.72,i,24).with(2,2.36),0xfff6d8)});
   for(let i=0;i<24;i++){const a=P(1.88,i,24),c=P(1.88,i+1,24);b.bar([a[0],a[1],2.34],[c[0],c[1],2.34],.26,OR,.16)}for(let i=0;i<12;i++){const a=P(1.42,i,12);b.box(a[0],a[1]-.13,2.4,i%3?.08:.16,i%3?.16:.28,.03,0x2a2438)}
  });
  M.porte(b,0,0,2.52,1.3,2.5,0x2f6a5c,{cadre:CR});
  // Les huit aiguilles, d'un seul tenant par vitesse : la grande avance vraiment, la petite suit l'heure du récit.
  for(let f=0;f<4;f++){const a=f*PI/2;b.at(0,0,0,a,()=>{for(const [l,e,g] of [[.86,.17,0],[1.3,.11,1]])k.live(0,9.9,2.44+.03*g,b=>{b.bar([0,-.22,0],[0,l,0],e,0x2a2438,.05);if(g)b.cyl(0,-.1,0,.12,.12,.2,8,0x2a2438)},(o,t)=>{const h=(HEURE[recit.P?.heure]??13.4)+t/3600;o.rotation.z=-(g?h%1:h/12)*TAU},140)})}}

 // ── Le grand cerisier du quartier résidentiel, entre l'avenue et l'aire de jeux : un banc rond en fait le tour.
 function cerisier(k){
  const b=k.b;D.cerisier(k,0,0,0);k.round(0,0,2,6);for(let i=0;i<10;i++){const a=i/10*TAU,e=(i+1)/10*TAU,P=(r,w,y)=>[r*cos(w),y,r*sin(w)];if(i===2||i===7)continue;b.quad(P(3.5,e,.52),P(3.5,a,.52),P(2.6,a,.52),P(2.6,e,.52),i%2?0xc08a52:0xb07a44);b.quad(P(3.5,a,.52),P(3.5,e,.52),P(3.5,e,.36),P(3.5,a,.36),0x8a5a30);b.bar(P(3.2,a+.3,0),P(3.2,a+.3,.4),.14,0x8a5a30)}
  for(let i=0;i<26;i++){const a=noise(i)*TAU,r=3.8+4.6*noise(i+9);b.disc(r*cos(a),r*sin(a),.16+.12*noise(i+3),.04,i%2?0xffb4dc:0xffd0ea,5,a)}D.petales(k,0,1.4,0)}
 const cerisierLoin=b=>{b.cyl(0,0,0,1.6,1,5,6,0x7a4430);b.blob(0,8.4,0,6.6,3.6,6,0,5,.24,C.cerise)};

 // ── Le panneau de carrefour : un plan. branches : {n,s,e,o} → dessin.
 const DESSINS={
  labo:b=>{rond(b,.2,.07,.02,12,0x5af0ff);b.etoile(0,0,.02,.14,0xffd84a,.02)},
  fontaine:b=>{b.box(0,-.2,0,.44,.1,.02,0xffffff);for(const s of [-1,1]){b.bar([0,.16,0],[s*.16,.04,0],.05,0x8ae8ff,.02);b.bar([s*.16,.04,0],[s*.19,-.1,0],.05,0x8ae8ff,.02)}b.bar([0,.2,0],[0,-.1,0],.05,0x8ae8ff,.02)},
  mer:b=>{for(let j=0;j<2;j++)for(let i=0;i<4;i++)b.bar([-.24+i*.12,-.12*j+(i%2?.05:0),0],[-.12+i*.12,-.12*j+(i%2?0:.05),0],.06,0x8ae8ff,.02);b.lum(()=>b.box(.1,.12,0,.14,.14,.02,0xffd84a))},
  arbre:b=>{b.box(0,-.22,0,.08,.16,.02,0xe8b88a);b.tri([-.22,-.08,0],[.22,-.08,0],[0,.14,0],0x7ae07a);b.tri([-.17,.06,.004],[.17,.06,.004],[0,.26,.004],0x9af08a)},
  maison:b=>{b.box(0,-.2,0,.3,.22,.02,0xffffff);b.tri([-.23,.02,0],[.23,.02,0],[0,.22,0],0xff8a4a)},
  academie:b=>{b.box(0,-.2,0,.42,.16,.02,0xffffff);b.box(0,-.04,0,.16,.16,.02,0xffffff);b.tri([-.13,.12,0],[.13,.12,0],[0,.27,0],0xffd84a)},
  ballon:b=>{for(let i=0;i<10;i++){const a=i/10*TAU,c=(i+1)/10*TAU;b.tri([0,0,0],[.19*cos(a),.19*sin(a),0],[.19*cos(c),.19*sin(c),0],0xff9a3a)}b.box(0,-.19,.01,.03,.38,.01,0x2a2438);b.box(0,-.015,.01,.38,.03,.01,0x2a2438)}};
 function panneau(Z,x,z,branches){return Z.pose(x,z,0,(k,b)=>{
  const w=0xffffff,Y=3;for(const s of [-1,1])b.cyl(s*1.05,0,-.06,.08,.08,4.4,6,0xe8e4dc);b.box(0,1.65,0,3.4,2.75,.08,w);b.box(0,1.74,.03,3.24,2.57,.06,BL);
  const V={n:[0,.84],s:[0,-.84],e:[1.14,0],o:[-1.14,0]};b.box(0,Y-.09,.07,.18,.18,.02,w);
  for(const [q,dessin] of Object.entries(branches)){const [X,H]=V[q],u=Math.hypot(X,H),dx=X/u,dy=H/u,f=u-.5,px=-dy,py=dx,q0=[dx*(f+.12),Y+dy*(f+.12),.085],a=[dx*(f-.1)+px*.17,Y+dy*(f-.1)+py*.17,.085],c=[dx*(f-.1)-px*.17,Y+dy*(f-.1)-py*.17,.085];
   b.bar([0,Y,.075],[dx*(f-.08),Y+dy*(f-.08),.075],.13,w,.02);b.tri(a,c,q0,w);b.tri(c,a,q0,w);b.lum(()=>b.at(X,Y+H,.1,0,()=>DESSINS[dessin](b),1.75))}
  k.solid(0,0,2.6,.3,4,0,{clear:1})},{sol:[3.6,6,2],niveler:false,carte:0})}
 return {anneau,anneauLoin,porte,porteLoin:arc,horloge,horlogeLoin:tour,cerisier,cerisierLoin,panneau,DESSINS};
})();
