'use strict';
// HISTOIRE, LES BAGARREURS. Des jeunes qui cherchent un adversaire : dès qu'ils voient le joueur, leur Spark s'allume et ils lui courent après. Rattrapé, on se bat ; en sprintant, on les sème.
// Ajouter quelqu'un : une ligne dans GENS, « nom_<id> » et quatre répliques dans locales/ (story.b_<id>_vu, _revu, _gagne quand le joueur gagne, _perd quand il perd).
const bagarreurs=(()=>{
 const {hypot,cos,sin,max,min,PI}=Math,S=-PI/2,N=PI/2,E=0,O=PI,P=()=>recit.P,flag=(k,v)=>recit.flag(k,v);
 // Distances en unités du monde, durées en pas de 1/60 s. VITESSE : un peu plus que la course du joueur, moins que son sprint (monde.js).
 // REPOS : temps de marche avant qu'un bagarreur ait récupéré. REPIT : calme garanti au joueur après une scène, un combat ou un changement de lieu.
 const VUE=13,DOS=3.4,PRISE=4.4,PERDU=30,SOUFFLE=720,VITESSE=.162,ELAN=34,REPOS=18000,REPIT=240;
 // id : [zone, x, z, direction, geste, silhouette (population.js), discipline, arène (combat.js), niveau, second point de sa ronde]
 const GENS={
  rocco:['residentiel',8,-72,S,'poings','14 costaud epis c6 p1 rugby short montantes bandeau #e8402a #ffffff #26202e #ffc23a',3,'cour',.4,[2,-58]],
  lulu:['residentiel',44,13,S,'garde','11 fin couettes c3 p1 y4 kimono pantalon sandales bandeau #fff4e0 #ff5a8a #fff4e0 #ff5a8a',1,'dojo',.35],
  riko:['centre',-7,160,N,'poings','16 elance queue c0 p4 cils debardeur short montantes bandeau #26202e #ff5a9a #ff5a9a #26202e',6,'marche',.8,[7,160]],
  gus:['centre',62,8,O,'swing','16 rond court c1 p1 chemise pantalon basses lunettes #f4f6ff #e8402a #3a3f5a #5a3a2a',8,'toit',.7],
  vicky:['centre',-62,-3,S,'telephone','15 elance long c11 p2 cils teddy jupe montantes rondes #ff5fb0 #ffffff #26202e #ffffff',9,'marche',.75,[-78,-4]],
  koa:['plage',30,14,N,'etire','15 costaud ebouriffe c6 p4 debardeur bermuda sandales bandeau #18a8c8 #ffe04a #ff7a3a #6a4a3a',7,'riviere',.6,[16,10]],
  jade:['plage',-100,12,N,'danse','16 elance afro c1 p5 cils debardeur pantalon sandales #ffe04a #2a9a4a #2a9a4a #8a5a3a',4,'roda',.8],
  taro:['route',70,192,O,'dribble','14 moyen epis c12 p2 basket short montantes casquette #ff8a2a #ffffff #26346a #ffffff',0,'basket',.7,[67,203]],
  jiro:['route',58,-96,S,'jongle','14 moyen epis c12 p2 basket short course casquette #2a9a4a #ffffff #26346a #ffffff',2,'foot',.7,[54,-82]],
  hilda:['route',-26,68,E,'montre_haut','16 costaud tresses c4 p1 cils chemise bermuda montantes echarpe #c8a05a #e8402a #5a6a4a #6a3a2a',5,'riviere',.9,[-29,57]],
  hector:['parc',-58,14,E,'hanches','16 rond rase c0 p6 kimono pantalon sandales #4a6a3a #c8e08a #5a4a34 #4a3a2a',1,'parc',.9],
  roxy:['parc',-40,134,E,'bras_croises','15 fin meche c10 p1 cils capuche short montantes casque #26202e #8ae04a #5a3ad8 #ffffff',0,'cour',.8,[-54,138]],
  shun:['parc',62,-24,O,'katas','14 fin chignon c0 p1 kimono pantalon sandales bandeau #26346a #ffffff #26346a #e8402a',5,'dojo',.85],
  denis:['scolaire',7,34,N,'nuque','14 moyen ebouriffe c4 p1 uniforme bermuda montantes #26346a #ff8a2a #5a5a6a #e8402a',2,'cour',.9,[-6,22]],
  moka:['scolaire',-72,96,E,'timide','13 fin carre c2 p5 cils uniforme jupe basses rondes #f4f6ff #b06aff #26346a #ffffff',7,'piscine',.6],
  aurele:['academie',-58,102,E,'dos','16 elance court c5 p0 uniforme pantalon bottines lunettes #26346a #ffc85a #26346a #20242e',8,'cour',1.1,[-66,94]],
  tamara:['academie',68,106,O,'bras_croises','15 costaud boucle c1 p6 cils sport jogging course bandeau #ff6a2a #ffffff #26346a #ffffff',4,'roda',1.1,[68,95]]
 };
 const libreA=p=>Partie.apres(p,'route')&&!acte1.grave(p)&&!['incidents','enquete'].includes(p.etape);
 const pret=id=>flag('repos_'+id)==null||P().temps-flag('repos_'+id)>=REPOS;
 const ronde=id=>{const [,x,z,,geste,,,,,b]=GENS[id];return b&&[[x,z,geste,150],[...b,geste,150]]};
 const dans=(zone,p)=>!libreA(p)?[]:Object.entries(GENS).filter(([,g])=>g[0]===zone).map(([id,[,x,z,dir,geste,mots,style]])=>({id,x,z,dir,geste,look:population.fiche(id,mots),humeur:'decide',coul:cine.nues[style],timbre:1.2,veut:'duel',bagarre:true,egare:false,driven:false,parler:rencontre}));

 // ── La poursuite. Un seul à la fois. vu : rien entre eux ; sinon il remonte les pas du joueur, un à un : il passe donc partout où le joueur est passé.
 let C=null,repit=REPIT,n=0;
 function voit(h,H){const x=H.x-h.x,z=H.z-h.z,d=hypot(x,z);return d<VUE&&Math.abs(H.y-h.y)<2.5&&(d<DOS||(x*cos(h.turn)-z*sin(h.turn))/d>.1)&&vie.libre(recit.L,h.x,h.z,H.x,H.z)}
 function allumer(h){h.path=null;h.egare=true;h.geste='montre';h.humeur='colere';h.teinte=cine.nues[GENS[h.id][6]];h.teinteAura=new THREE.Color(h.teinte).getHex();h.eclat=.3;h.extra=distribution.spark.aura}
 function calmer(h,geste){Object.assign(h,{driven:false,moved:0,eclat:0,extra:null,geste,humeur:'decide'})}
 function repere(h,H){allumer(h);h.face(H.x,H.z);sound('hist',0,.8,'repere');vibrate(0,10,120);C={h,n:0,vu:true,but:H.trace.at(-1),d:VUE,bloque:0}}
 // Tout s'arrête : une scène commence, le joueur est loin, ou l'essoufflement gagne.
 function lache(geste='essouffle'){if(C)calmer(C.h,geste);C=null;repit=REPIT;monde.eye.recul=0}
 function courir(H){
  const {h}=C,L=recit.L,x=h.x,z=h.z,d=C.d=hypot(H.x-x,H.z-z);if(++C.n<ELAN){h.face(H.x,H.z);return}
  if(C.n%8===0)C.vu=vie.libre(L,x,z,H.x,H.z);
  if(d<PRISE&&C.vu){recit.lancer(rencontre,h);return}
  if(d>PERDU||C.n>SOUFFLE||C.bloque>50){lache();return}
  if(C.vu)C.but=H.trace.at(-1);else if(hypot(C.but[0]-x,C.but[1]-z)<.3)C.but=H.trace[H.trace.indexOf(C.but)+1]||[H.x,H.z];
  const [X,Z]=C.vu?[H.x,H.z]:C.but,l=hypot(X-x,Z-z)||1,v=min(l,VITESSE*Regles.allure(P())*min(1,(C.n-ELAN)/20));
  h.driven=true;h.geste='attente';h.face(X,Z);h.x+=(X-x)/l*v;h.z+=(Z-z)/l*v;L.slide(h,.3,x,z);
  const g=L.ground(h.x,h.z,h.y+.3);if(g>h.y+.8||g<h.y-1.1){h.x=x;h.z=z}
  h.moved=hypot(h.x-x,h.z-z);C.bloque=h.moved<v*.3?C.bloque+1:0;recit.pas(h);
 }
 // Entre deux poursuites : la ronde, le souffle à reprendre. Celui qui s'est éloigné regagne sa place quand le joueur ne peut plus le voir.
 function vivre(h,H){
  const [,x,z,dir,geste]=GENS[h.id],dispo=pret(h.id);if(h.reprise)return;
  if(h.egare&&hypot(H.x-h.x,H.z-h.z)>46&&hypot(H.x-x,H.z-z)>46){recit.place(h.id,x,z,dir);h.egare=false}
  if(!dispo||h.egare)h.path=null;else if(!h.path&&ronde(h.id)){h.path=ronde(h.id);h.leg=0;h.pace=.05;h.once=false}
  h.geste=!dispo?'essouffle':h.egare?'bras_croises':geste;
 }
 // À chaque pas du joueur.
 function pas(H){
  if(C){courir(H);monde.eye.recul=C?1:0;return}
  // La course automatique ne va jamais au-devant d'un combat facultatif.
  if(navigation.auto)repit=Math.max(repit,60);if(repit>0)repit--;if(++n%6)return;const l=recit.gens.filter(h=>h.bagarre);for(const h of l)vivre(h,H);
  // On ne s'en prend pas à quelqu'un qui tient à peine debout.
  if(repit>0||Regles.etat(P())==='bas')return;const h=l.find(h=>pret(h.id)&&voit(h,H));if(h)repere(h,H);
 }

 // ── La rencontre, au bout de la poursuite ou parce que le joueur est venu lui parler.
 const rencontre=function*(h){
  const p=P(),H=recit.hero,id=h.id,[,,,,,,style,arene,niveau]=GENS[id],f='bagarre_'+id,deja=flag(f),mot=(k,geste,humeur,o)=>recit.say(id,'b_'+id+'_'+k,{geste,humeur,...o});
  if(!pret(id)){yield* mot(deja===2?'gagne':'perd','essouffle','fatigue');return}
  recit.ample=true;allumer(h);sound('hist',0,1,'barres');recit.tourne('hero',id);recit.joue('hero','recule','surprise');
  // Il finit sa course dans le cadre, par-dessus l'épaule du joueur, et freine des deux pieds.
  recit.shoot(h,H,'epaule');const d=hypot(h.x-H.x,h.z-H.z);
  if(d>3){const k=2.7/d;yield* recit.va(id,[H.x+(h.x-H.x)*k,H.z+(h.z-H.z)*k],{run:true});monde.poussiere(hikari.matiere(recit.L,h.x,h.z,h.y),h.x,h.y,h.z,h.dir,7,1.2)}
  recit.tourne(id,'hero');recit.joue(id,'poings','decide');yield* recit.wait(14);recit.joue('hero','garde','decide');
  yield* mot(deja?'revu':'vu','montre','decide',{auto:true,plan:'gros'});
  const xp=(30+20*niveau)*(deja===2?.6:1),r=yield* combat.duel({qui:id,look:h.look,nom:'story.nom_'+id,style,arene,niveau:niveau+.04*(p.niveau-1),vies:1,minutes:2,xp,jetons:deja===2?1:2,maitrise:[null,8]});
  flag(f,max(deja||0,r.gagne?2:1));flag('repos_'+id,p.temps);calmer(h,'essouffle');
  if(!r.abandon)yield* mot(r.gagne?'gagne':'perd',r.gagne?'essouffle':'rit',r.gagne?'fatigue':'content');
 };
 return {GENS,dans,pas,lache,pret,rencontre,REPOS,
  // 0 : personne ; jusqu'à 1 quand il est sur le point de rattraper le joueur. Les bandes noires suivent (recit.js).
  get tension(){return C?.4+.6*max(0,1-C.d/VUE):0},get chasse(){return C}};
})();
