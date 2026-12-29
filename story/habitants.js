'use strict';
// HISTOIRE, LES HABITANTS. Qui vit où, à quelle heure, ce qu'il fait de son Spark, ce qu'il a à dire, et les activités facultatives de l'Acte 1.
// Ajouter quelqu'un : une ligne dans le tableau de sa zone. L'histoire principale est dans acte1.js.
const habitants=(()=>{
 const {un,passant,eleve,spark,COACHS,jouet}=distribution,{PI,sin,cos,floor,hypot,min,max,atan2}=Math,S=-PI/2,N=PI/2,E=0,O=PI,noise=monde.noise,flag=(k,v)=>recit.flag(k,v),apres=e=>Partie.apres(recit.P,e);
 // Une réplique s'écrit « clé geste humeur ».
 const dire=function*(h,l){for(const s of l){const [k,geste,humeur]=s.split(' ');yield* recit.say(h.id,k,{geste,humeur})}};
 // Bavardage : tout la première fois, la dernière phrase ensuite.
 const dit=(...l)=>function*(h){const k='parle_'+h.id;yield* dire(h,flag(k)?l.slice(-1):l);if(!flag(k)){flag(k,true);Partie.lier(recit.P,h.id,2)}};
 // Un étal : une phrase, puis ce qu'il y a dessus.
 const vendre=(rayon,...l)=>function*(h){yield* dit(...l)(h);yield* recit.ouvrir(sac.etal(rayon));yield* recit.wait(10)};
 // Duel amical, jamais obligatoire. La première victoire compte plein ; une revanche rapporte moins.
 const defi=o=>function*(h){
  const P=recit.P,f='duel_'+h.id,deja=flag(f);yield* dire(h,deja?[o.encore]:o.avant);
  if(yield* recit.choix('duel_oui','duel_non')){yield* dire(h,[o.non]);return}
  const r=yield* combat.duel({qui:h.id,look:h.look,nom:'story.nom_'+(h.nom||h.id),style:o.style,arene:o.arene,niveau:o.niveau,vies:o.vies||2,regles:o.regles,xp:deja?o.xp*.4:o.xp,jetons:deja?0:o.jetons,garde:deja?[]:o.garde,objets:deja?[]:o.objets});
  if(r.abandon){yield* dire(h,[o.non]);return}
  flag(f,Math.max(deja||0,r.gagne?2:1));Partie.lier(P,h.id,r.gagne?8:6);yield* dire(h,r.gagne?o.gagne:o.perd);if(r.gagne&&o.pin)yield* sac.recevoir(o.pin);
 };
 const recompenser=o=>combat.gains(o,true);

 // ── Bêtes : trois volumes, un pas, une queue. Elles se posent dans la foule avec leur propre dessin.
 const bete=(id,x,z,make,anim,o={})=>({id,foule:true,x,z,loin:40,...o,look:{},draw(t){if(!this.o){const g=new THREE.Group();this.o=g;make(this,g);this.lieu.root.add(g)}this.o.visible=true;this.o.position.set(this.x,this.lieu.ground(this.x,this.z,(this.oy??1)+1),this.z);this.o.rotation.y=this.dir;anim(this,t)}});
 const bloc=(g,f)=>{const o=new THREE.Group(),b=new monde.Moule();f(b);b.mesh(o);g.add(o);return o};
 const chat=(id,x,z,c=0xe89a4a,dir=S)=>bete(id,x,z,(q,g)=>{bloc(g,b=>{b.box(-.05,.1,0,.44,.24,.2,c,{tx:.9});b.blob(.26,.42,0,.15,.14,.15,c,2,.04);for(const s of [-1,1])b.tri([.2,.5,s*.12],[.32,.5,s*.12],[.26,.66,s*.09],c);for(const s of [-1,1])b.box(.39,.43,s*.06,.02,.04,.03,0x20242e);for(const u of [-.2,.14])for(const s of [-1,1])b.box(u,0,s*.07,.07,.14,.07,c)});q.queue=bloc(g,b=>{b.bar([0,0,0],[-.2,.24,0],.06,c);b.bar([-.2,.24,0],[-.16,.44,0],.05,c)});q.queue.position.set(-.26,.26,0)},(q,t)=>{q.queue.rotation.x=.5*sin(t*1.7+x)},{dir});
 const chien=(id,x,z,c=0xc88a4a,r=3)=>bete(id,x,z,(q,g)=>{bloc(g,b=>{b.box(0,.24,0,.62,.28,.26,c);b.blob(.42,.62,0,.19,.18,.18,c,4,.05);b.box(.6,.53,0,.16,.12,.14,0xfff0d8);b.box(.68,.56,0,.03,.05,.06,0x20242e);for(const s of [-1,1])b.box(.38,.58,s*.17,.1,.22,.05,0x8a5a2a)});q.pattes=[-1,1].map(s=>{const p=bloc(g,b=>{for(const u of [-.22,.22])b.box(u*s,-.26,s*.09*(u>0?1:-1),.08,.26,.08,c)});p.position.y=.27;return p});q.queue=bloc(g,b=>b.bar([0,0,0],[-.24,.18,0],.07,c));q.queue.position.set(-.3,.46,0)},
  (q,t)=>{const u=t*.42+x,a=u%(PI*2);q.x=x+r*cos(a);q.z=z+r*.6*sin(a);q.dir=atan2(-r*.6*cos(a),-r*sin(a));q.pattes.forEach((p,i)=>p.rotation.z=(i?-1:1)*.5*sin(t*9));q.queue.rotation.x=.6*sin(t*12)});
 const oiseaux=(id,x,z,n=5,c=0x9aa4b8)=>bete(id,x,z,(q,g)=>{q.l=[...Array(n)].map((_,i)=>{const o=bloc(g,b=>{b.blob(0,.13,0,.14,.1,.09,c,i,.05);b.blob(.13,.24,0,.06,.06,.06,c,i+2,.04);b.tri([.18,.25,.02],[.18,.23,-.02],[.24,.23,0],0xf0a030);for(const s of [-1,1])b.tri([.06,.17,s*.07],[-.1,.17,s*.07],[-.12,.14,s*.16],0x6a7488)});return {o,a:noise(i+x)*6,r:.4+1.5*noise(i+z)}});q.vol=0},
  (q,t)=>{const h=recit.hero,d=hypot(h.x-q.x,h.z-q.z);if(d<3.4&&!q.vol)q.vol=t;if(q.vol&&t-q.vol>9&&d>9)q.vol=0;const u=q.vol?t-q.vol:0;q.l.forEach(({o,a,r},i)=>{const v=Math.max(0,u-i*.06);o.visible=v<4;o.position.set(r*cos(a)+v*5*cos(a),v*3.4+(v?0:.06*Math.abs(sin(t*3+i))),r*sin(a)+v*5*sin(a));o.rotation.y=-a;o.rotation.z=v?.5*sin(t*24+i):(floor(t*1.3+i)%3?0:-.5)})},{dir:0});

 // ── Marcheurs : des figurants qui suivent une rue, dans un sens puis dans l'autre.
 const VIT=1.65,marcheur=(id,axe,look,o={})=>{const cote=o.cote??1.4,L=[0];for(let i=1;i<axe.length;i++)L.push(L[i-1]+hypot(axe[i][0]-axe[i-1][0],axe[i][1]-axe[i-1][1]));const total=L.at(-1),v=o.v||VIT,court=v>3;
  return {id,foule:true,x:axe[0][0],z:axe[0][1],look,key:'pas'+JSON.stringify(look)+v,pace:v,foulee:locomotion.variante(noise(id.length*3+axe[0][0]),look.corps,look.adulte),geste:court?'course':'marche',fast:true,loin:58,court,s:o.d??noise(id.length+axe[0][0])*total,
   axe(m){const u=m%(2*total),retour=u>total,s=retour?2*total-u:u;let i=1;while(i<L.length-1&&L[i]<s)i++;const k=(s-L[i-1])/(L[i]-L[i-1]),a=axe[i-1],b=axe[i],dx=(b[0]-a[0])/(L[i]-L[i-1]),dz=(b[1]-a[1])/(L[i]-L[i-1]),c=retour?-cote:cote,f=retour?-1:1;return [a[0]+(b[0]-a[0])*k-dz*c,a[1]+(b[1]-a[1])*k+dx*c,dx*f,dz*f]},
   // Un nageur reste dans son couloir ; tous les autres vivent leur rue (vie.js).
   move(q,t){if(q.geste!=='nage'){vie.marche(q,t);return}const s=q.s+t*v,[x,z,dx,dz]=q.axe(s);q.x=x;q.z=z;q.dir=atan2(-dz,dx);q.u=s/q.f.pas}}};
 const fig=(id,x,z,look,geste,dir=S,o={})=>({id,foule:true,x,z,look,geste,dir,...o});

 // ── Les activités.
 // Concours de jongles : vingt secondes de concentration, une pose à la clé.
 const jongles=function*(h){
  const deja=flag('jongle_joue');yield* dire(h,deja?['jules_encore enthousiaste']:['jules_1 salut joie','jules_2 enthousiaste']);if(yield* recit.choix('jouer_oui','jouer_non')){yield* dire(h,['jules_non hausse']);return}
  recit.tourne('hero',h.id);const n=yield* recit.ouvrir(menus.jongle(12));if(n>=12){yield* dire(h,['jules_gagne joie rire']);if(deja!==2){flag('jongle_joue',2);flag('sport_joue',true);Partie.lier(recit.P,h.id,8);yield* recompenser({xp:45,jetons:3,maitrise:[2,10],garde:['pose_4'],objets:['gain_pose']})}}else{flag('jongle_joue',deja||1);yield* dire(h,['jules_perd rit content'])}
 };
 // Un match des sports du jeu, avec ses vraies règles.
 const match=o=>function*(h){
  const deja=flag(o.flag);yield* dire(h,deja?[o.encore]:o.avant);if(yield* recit.choix('jouer_oui','jouer_non')){yield* dire(h,[o.non]);return}
  const r=yield* combat.duel({qui:h.id,look:h.look,nom:'story.nom_'+h.id,style:o.style,arene:o.arene,niveau:o.niveau,regles:{sport:true,target:o.points,two:0,size:2},minutes:o.minutes??4,gardien:o.gardien,xp:deja===2?16:42,jetons:deja===2?0:3,maitrise:[o.style,10],garde:deja===2?[]:o.garde,objets:deja===2?[]:o.objets});
  if(r.abandon){yield* dire(h,[o.non]);return}flag(o.flag,Math.max(deja||0,r.gagne?2:1));flag('sport_joue',true);Partie.lier(recit.P,h.id,6);yield* dire(h,[r.gagne?o.gagne:o.perd]);
 };
 // L'objet perdu de Nana.
 const barrette=function*(h){
  if(flag('barrette')===2){yield* dire(h,['nana_merci joie rire']);return}
  if(recit.P.objets.barrette){yield* dire(h,['nana_trouve enthousiaste surprise']);delete recit.P.objets.barrette;flag('barrette',2);Partie.lier(recit.P,'nana',14);yield* dire(h,['nana_merci joie rire']);yield* recompenser({xp:40,jetons:2,garde:['pose_5'],objets:['gain_pose']});return}
  yield* dire(h,['nana_1 triste triste','nana_2 montre inquiet']);flag('barrette',1);
 };
 // Observer les autres disciplines : chaque coach laisse regarder, et l'on en retient un peu.
 // Revenir le voir, c'est relever son défi. Un autre jour, quand la confiance est là, il s'assoit et raconte ; c'est là qu'il donne le pin's de son art.
 const ARENES=['basket','dojo','foot','cour','roda','cour','ring','piscine','cour','cour'],TENUES=['haut_11','palette_12','palette_13','haut_12','palette_14','palette_15','palette_16','accessoire_10','accessoire_9','palette_18'];
 const visite=i=>function*(h){
  const id=COACHS[i],k='observe_'+i,P=recit.P;
  if(!flag(k)){yield* acte1.visiter(i)(h);return}
  if(Partie.confie(P,id)&&(yield* confidence(i,h)))return;
  const deja=!!P.garde[TENUES[i]];yield* dire(h,[deja?'coach_'+id+'_visite explique content':'defi_'+id+' garde decide']);if(yield* recit.choix('duel_oui','duel_non')){yield* dire(h,['coach_plus_tard hausse content']);return}
  const c=TENUES[i],r=yield* combat.duel({qui:id,nom:null,style:i,arene:ARENES[i],niveau:1.15,vies:2,...(id==='venus'?{mission:'lotus'}:{}),xp:deja?20:70,jetons:deja?0:4,maitrise:[i,deja?6:20],garde:deja?[]:[c],objets:deja?[]:[c.startsWith('haut')?'gain_tenue':c.startsWith('pal')?'gain_couleurs':'gain_accessoire']});
  if(r.abandon){yield* dire(h,['coach_plus_tard hausse content']);return}Partie.lier(P,id,r.gagne?12:7);yield* dire(h,['coach_'+id+'_fin salut content']);if(!deja&&(r.gagne||P.relations[id]>=24))P.garde[c]=true;if(r.gagne)Partie.nouer(P,id,min(3,Partie.lien(P,id)+1));
 };
 // Cinq phrases, pas une de plus : ce qu'il ne dit pas devant les caméras. On peut le laisser tranquille ; il attendra.
 const CONFIDENCES=[['salut content','explique calme','pense doux','nuque triste','ecoute content'],['incline calme','pense malin','explique doux','triste triste','hausse content'],['jongle surprise','explique content','pense triste','nuque triste','enthousiaste content'],['montre content','explique calme','triste triste','pense calme','donne malin'],['hausse calme','explique content','triste triste','montre_haut surprise','enthousiaste joie'],['bras_croises ferme','explique calme','incline triste','pense calme','hausse content'],['pense surprise','explique calme','triste triste','incline doux','salut content'],['hanches malin','explique doux','pense inquiet','triste triste','hausse content'],['swing content','hausse malin','explique calme','rit content','swing doux'],['recule inquiet','explique calme','montre doux','triste triste','ecoute doux']];
 function* confidence(i,h){
  const id=COACHS[i],l=k=>dire(h,['conf_'+id+'_'+k+' '+CONFIDENCES[i][k-1]]);yield* l(1);if(yield* recit.choix('conf_reste','conf_va')){yield* dire(h,['coach_plus_tard hausse content']);return true}
  for(const k of [2,3,4,5])yield* l(k);Partie.nouer(recit.P,id,4);Partie.lier(recit.P,id,10);yield* sac.recevoir(id);return true;
 }
 // À la fin des cours, ils se retrouvent entre eux : le thé, les cartes, la piscine, le maquillage. On tombe dessus, on repart avec une phrase.
 const DUOS={lin:['aya',2.3,.5],teo:['nael',2.2,.4],ewan:['nael',.9,2.3],arun:['mako',-1.9,.5],yara:['venus',-1.8,.4]},SCENES={aya:['the',['aya','pense content'],['lin','bras_croises calme']],nael:['cartes',['nael','montre plisse'],['teo','hanches malin'],['ewan','hausse malin']],mako:['flotte',['mako','rit rire'],['arun','incline fier']],venus:['fard',['venus','peint plisse'],['yara','danse rire']]};
 const reunis=P=>P.heure==='fincours'&&Partie.apres(P,'tournoi')&&causeries.CALME.includes(P.etape);
 const chez=(id,A)=>{const i=COACHS.indexOf(id),D=reunis(recit.P)&&DUOS[id];if(!D)return A[i];const [x,z]=A[COACHS.indexOf(D[0])];return [x+D[1],z+D[2],atan2(D[2],-D[1])]};
 const croiser=i=>function*(h){const hote=DUOS[COACHS[i]]?.[0]||COACHS[i],S=SCENES[hote],k='duo_'+S?.[0]+'_vu';if(!S||!reunis(recit.P)||flag(k)===recit.P.jour){yield* visite(i)(h);return}flag(k,recit.P.jour);yield* causeries.jouer(h,S.slice(1).map(([q,g],n)=>q+'>duo_'+S[0]+'_'+(n+1)+' '+g))};

 // ── Zones. L'heure change qui est dehors : beaucoup de monde le matin, presque personne le soir.
 const tenue=(n,o)=>passant(n,o);
 const zones={
  residentiel:P=>{const soir=Partie.sombre(P),L=[
   {...un('gaspard',{x:120.5,z:-103,dir:S,geste:'jardine',outil:'arrosoir',extra:spark.pousse,parler:dit('gaspard_1 jardine content','gaspard_2 montre joie')})},
   {...un('facteur',{x:3,z:80,geste:'attente',outil:'sacpostal',passe:true,eclat:.18,teinte:'#ffd84a',pace:.24,path:[[2.8,50],[4.6,8],[-1,-50],[8,-108,'donne',70,E],[-1,-50],[4.6,8],[2.8,50],[-4.4,100,'donne',70,O]]})},
   {...un('nana',{x:47,z:25,dir:S,geste:P.drapeaux.barrette===2?'joie':'triste',parler:barrette,extra:P.drapeaux.barrette===2?spark.etincelles:null})},
   ...(soir?[]:[{...un('voisin',{x:-14.5,z:-54,dir:E,geste:'parle',humeur:'inquiet',parler:dit('voisin_1 bras_croises inquiet','voisin_2 pense inquiet')})},{...un('voisine',{x:-12.6,z:-54,dir:O,geste:'ecoute',humeur:'inquiet',parler:dit('voisine_1 ecoute inquiet')})},
    {id:'porteur',look:tenue(12,{adulte:true,corps:'costaud',haut:'kimono',bas:'pantalon',coiffure:'chignon',accessoire:0}),x:60,z:53,geste:'porte',passe:true,extra:spark.charge,pace:.034,path:[[50,55],[84,50.6],[110,46.6,'porte',120],[84,50.6]]},
    {id:'etincelle',nom:'enfant',look:tenue(5,{adulte:false,age:11,taille:0}),taille:.72,x:-34,z:12.4,dir:S,geste:'joie',extra:spark.etincelles,parler:dit('etincelle_1 joie rire'),timbre:1.5},
    {id:'joueur_rue',nom:'joueur',look:tenue(8,{adulte:false,haut:'debardeur',bas:'short'}),x:90,z:-2,dir:S,geste:'levite',extra:spark.levite,parler:dit('joueur_rue_1 levite content')},
    ...(!apres('choix')&&!P.drapeaux.indice_silhouette?[{...un('null1',{x:-128,z:-24,dir:.25,geste:'bras_croises',passe:true})}]:[])]),
   chat('chat_a',-54.6,113.4),chat('chat_b',14.6,-32,0x4a4a58),chien('chien_a',30,62.4,0xc88a4a,2.2),oiseaux('ois_a',-22,-46),oiseaux('ois_b',52,12,6,0xe8e4da),
   fig('banc_1',-50.4,-40.8,tenue(21,{adulte:true}),'arrose',E),fig('jeu_1',36,9,tenue(23,{adulte:false,age:11}),'joie',E),fig('jeu_2',39,10,tenue(25,{adulte:false,age:11}),'rit',O),fig('balai',-24.4,121.6,tenue(27,{adulte:true}),'balaie',N)];
   if(!soir)L.push(marcheur('e1',[[0,170],[-2,140],[-6,100],[2,50],[4,6]],eleve(1),{cote:2.1}),marcheur('e2',[[4,6],[-2,-50],[8,-110],[10,-180]],eleve(2),{cote:2}),marcheur('e3',[[0,150],[-6,100],[2,50],[4,6],[-2,-50],[8,-110]],eleve(4),{cote:-2,d:90}),marcheur('v1',[[-4,114],[-40,118],[-90,121]],tenue(31,{adulte:true}),{cote:1.5}),marcheur('v2',[[2,52],[40,56],[84,50],[126,44]],tenue(33,{adulte:true}),{cote:1.4}),marcheur('v3',[[4,6],[-30,10],[-66,6],[-100,-4]],tenue(36,{adulte:true}),{cote:-1.5}),marcheur('j1',[[-3,112],[40,116],[90,112],[132,98]],tenue(38,{haut:'debardeur',bas:'short'}),{cote:-1.4,v:4.6}));
   return L},
  centre:P=>{const soir=Partie.sombre(P),L=[
   {id:'marchand',nom:'marchand',look:tenue(14,{adulte:true,corps:'rond',haut:'tablier',palette:3}),timbre:.9,x:50.4,z:41,dir:S,geste:'jongle',extra:spark.fruits,parler:vendre(['pomme','onigiri','chaussures','fragment'],'marchand_1 jongle rire','marchand_2 enthousiaste joie')},
   {id:'peintre',nom:'peintre',look:tenue(16,{adulte:true,haut:'blouse',accessoire:'bonnet',coiffure:'long',teintes:{haut:'#e8f0ff',accent:'#ff6ab0'}}),x:-14,z:14,dir:S+.5,geste:'peint',outil:'pinceau',extra:spark.toile,parler:dit('peintre_1 peint content')},
   ...(soir?[]:[{...un('nino',{x:5.4,z:62,dir:S,geste:'jongle',extra:spark.ballonpied,veut:'duel',parler:defi({avant:['nino_1 salut joie','nino_2 enthousiaste joie'],non:'nino_non hausse calme',encore:'nino_encore enthousiaste joie',gagne:['nino_gagne nuque rire'],perd:['nino_perd joie rire'],style:2,arene:'marche',niveau:.35,xp:45,jetons:3})})},
    {id:'grandpere',nom:'habitant',look:tenue(18,{adulte:true,coiffure:'court',cheveux:7,accessoire:'lunettes'}),timbre:.8,x:-9,z:-15,dir:S,geste:'parle',parler:dit('grandpere_1 pense calme','grandpere_2 montre_haut content')},
    {id:'livreuse',look:tenue(20,{adulte:true,haut:'bombers',bas:'bermuda',accessoire:'casquette'}),x:-80,z:-2,passe:true,geste:'attente',extra:spark.charge,pace:.05,path:[[-40,-2.6],[-78,-2.4],[-116,1.2,'porte',90],[-78,-2.4]]}]),
   chat('chat_c',-51.6,2.4,0xf4efe4),oiseaux('ois_c',7,16,8),oiseaux('ois_d',-8,58,6),chien('chien_c',-20,30,0x5a4a3a,2.4),
   fig('c1',14,-15,tenue(41,{adulte:true}),'parle',E),fig('c2',15.8,-15,tenue(42,{adulte:true}),'rit',O),fig('c3',-29,-1.4,tenue(43,{adulte:true}),'telephone',S),fig('c4',46,19,tenue(44,{adulte:true}),'pense',N),fig('c5',60,29,tenue(45,{adulte:true}),'montre',N),fig('c6',-66,-9.2,tenue(46),'attente',N),fig('c7',66.2,38.5,tenue(47,{adulte:true,corps:'rond',haut:'tablier'}),'salut',S)];
   if(!soir)L.push(marcheur('ca1',[[0,200],[0,170],[0,128],[0,112]],eleve(1),{cote:2}),marcheur('ca2',[[0,82],[0,62],[0,34]],eleve(2),{cote:3}),marcheur('ca3',[[0,-40],[-2,-80],[6,-124],[2,-170],[0,-210]],eleve(4),{cote:2.1}),marcheur('b1',[[-158,-4],[-118,-2],[-80,-6],[-36,-6]],tenue(31,{adulte:true}),{cote:3}),marcheur('b2',[[36,-6],[80,-6],[118,-10],[150,-8]],tenue(33,{adulte:true}),{cote:-3}),marcheur('b3',[[-80,-6],[-36,-6]],tenue(48,{adulte:true}),{cote:-2.8}),marcheur('b4',[[80,79],[86,40],[80,-6]],tenue(49),{cote:1.3}),marcheur('b5',[[-150,122],[-80,112],[-8,115]],tenue(38,{haut:'debardeur',bas:'short'}),{cote:1,v:4.6}));
   return L},
  plage:P=>[
   {...un('lola',{x:-62,z:14.5,dir:N,geste:'enthousiaste',veut:'agir',parler:match({flag:'volley_joue',avant:['lola_1 salut joie','lola_2 montre joie'],non:'lola_non hausse content',encore:'lola_encore enthousiaste joie',gagne:'lola_gagne joie rire',perd:'lola_perd rit rire',style:7,arene:'volley',niveau:.5,points:3,garde:['accessoire_7'],objets:['gain_accessoire']})})},
   {id:'glacier',nom:'glacier',look:tenue(15,{adulte:true,haut:'tablier',accessoire:'casquette',palette:5}),x:26,z:-26.6,dir:N,geste:'salut',extra:spark.fruits,parler:dit('glacier_1 jongle rire')},
   {id:'surfeur',nom:'surfeur',look:tenue(17,{adulte:true,haut:'sport',bas:'short',coiffure:'long'}),x:92,z:24,dir:N,geste:'etire',parler:dit('surfeur_1 etire content')},
   {id:'pecheur',nom:'pecheur',look:tenue(18,{adulte:true,cheveux:7,accessoire:'bonnet'}),timbre:.78,x:40.8,z:104,dir:N,geste:'assis_sol',sur:3,parler:dit('pecheur_1 assis_sol calme','pecheur_2 assis_sol pense')},
   chat('chat_p',44,-28.4,0xe89a4a,N),oiseaux('ois_p1',10,20,7,0xffffff),oiseaux('ois_p2',-110,30,6,0xffffff),chien('chien_p',70,14,0xf0e0c0,4),
   fig('p1',-66,24,tenue(51,{adulte:false,haut:'debardeur',bas:'short'}),'tir',N),fig('p2',-57,19,tenue(52,{adulte:false,haut:'sport',bas:'short'}),'joie',N),fig('p3',-20,16,tenue(53,{adulte:true}),'assis_sol',N),fig('p4',-18.4,16.4,tenue(54,{adulte:true}),'assis_sol',N),fig('p5',112,30,tenue(55,{adulte:false,age:11}),'genou',N),
   marcheur('r1',[[-190,-24],[-150,-22],[-80,-24],[0,-24]],tenue(38,{haut:'debardeur',bas:'short'}),{cote:1.6,v:4.6}),marcheur('r2',[[0,-24],[80,-24],[116,-22]],tenue(33,{adulte:true}),{cote:-1.6}),marcheur('r3',[[-80,-24],[0,-24]],tenue(36,{adulte:true}),{cote:-1.4})],
  route:P=>{const soir=Partie.sombre(P);return [
   ...(soir?[]:[{...un('dario',{x:101,z:213,dir:S,geste:'dribble',extra:spark.dribble,veut:'duel',parler:defi({avant:['dario_0 dribble decide','dario_1 enthousiaste joie'],non:'dario_non hausse calme',encore:'dario_encore dribble decide',gagne:['dario_gagne nuque content'],perd:['dario_perd joie rire'],style:0,arene:'basket',niveau:1.1,pin:'combatif',xp:60,jetons:4,garde:['pose_2'],objets:['gain_pose']})})},
    {...un('saki',{x:38,z:140,dir:S,geste:'katas',veut:'duel',parler:defi({avant:['saki_1 incline calme','saki_2 ecoute content'],non:'saki_non incline calme',encore:'saki_encore incline decide',gagne:['saki_gagne incline content'],perd:['saki_perd explique content'],style:1,arene:'parc',niveau:.8,xp:55,jetons:3})})},
    {...un('toma',{x:92,z:-43,dir:S,geste:'garde',veut:'agir',parler:match({flag:'foot_joue',avant:['toma_1 enthousiaste joie','toma_2 poings decide'],non:'toma_non hausse calme',encore:'toma_encore poings decide',gagne:'toma_gagne nuque surprise',perd:'toma_perd joie rire',style:2,arene:'foot',niveau:.4,points:3,minutes:2,gardien:true,garde:['accessoire_5'],objets:['gain_accessoire']})})},
    fig('fo1',100,-38,tenue(23,{adulte:false,haut:'sport',bas:'short',palette:2}),'jongle',E),fig('fo2',116,-50,tenue(25,{adulte:false,haut:'sport',bas:'short',palette:6}),'tir',O),fig('ba1',110,217,tenue(8,{adulte:false,haut:'debardeur',bas:'short'}),'tir',E),
    fig('tr1',-106,146,tenue(61,{adulte:false,haut:'kimono',bas:'pantalon'}),'pompe',E),fig('tr2',-113,152,tenue(62,{adulte:false,haut:'sport',bas:'jogging'}),'katas',S)]),
   {id:'ermite',nom:'ermite',look:tenue(63,{adulte:true,coiffure:'long',cheveux:7,barbe:1,haut:'kimono',bas:'pantalon',palette:7}),timbre:.72,x:-118,z:267,dir:S,geste:'assis_sol',eclat:.1,teinte:'#c8f0ff',parler:dit('ermite_1 pense calme','ermite_2 pense calme','ermite_3 pense content')},
   {id:'randonneur',nom:'randonneur',look:tenue(64,{adulte:true,haut:'capuche',accessoire:'bonnet'}),sac:{forme:'dos',teinte:0x8a5a3a},x:118,z:-203,dir:S,geste:'montre',parler:dit('randonneur_1 montre_haut joie')},
   {id:'pagayeur',nom:'pecheur',look:tenue(18,{adulte:true,cheveux:7,accessoire:'bonnet'}),timbre:.78,x:10,z:-14,dir:N,geste:'assis_sol',parler:dit('route_eau_1 assis_sol calme')},
   chat('chat_r',-14,280,0x6a5a4a),oiseaux('ois_r1',12,250,6),oiseaux('ois_r2',60,-120,5),oiseaux('ois_r3',-30,-245,6),chien('chien_r',56,176,0xf0e0c0,3),
   ...(soir?[]:[marcheur('q1',[[0,320],[-6,284],[26,236],[60,186],[44,136]],eleve(1),{cote:1.9}),marcheur('q2',[[-6,104],[-28,68],[-2,34],[2,12]],eleve(2),{cote:1.8}),marcheur('q3',[[18,-52],[58,-90],[66,-140],[32,-188]],eleve(4),{cote:1.9}),marcheur('q4',[[4,-18],[18,-52],[58,-90],[66,-140],[32,-188],[-20,-214],[-38,-262]],tenue(38,{haut:'debardeur',bas:'short'}),{cote:-1.8,v:4.8})])]},
  parc:P=>{const soir=Partie.sombre(P);return [
   {id:'danseuse',nom:'danseuse',look:tenue(71,{adulte:true,corps:'elance',coiffure:'chignon',haut:'debardeur',bas:'jupe',palette:4}),x:-16,z:22,dir:S,geste:'danse',extra:spark.rubans,parler:dit('danseuse_1 danse content')},
   ...(soir?[]:[{...un('jules',{x:-84,z:-52,dir:S,geste:'jongle',extra:spark.ballonpied,veut:'agir',parler:jongles})},
    {...un('marco',{x:104,z:46,dir:S,geste:'swing',veut:'agir',parler:match({flag:'tennis_joue',avant:['marco_1 salut content','marco_2 swing joie'],non:'marco_non hausse calme',encore:'marco_encore swing decide',gagne:'marco_gagne essouffle content',perd:'marco_perd joie rire',style:8,arene:'tennis',niveau:.5,points:3,garde:['accessoire_8'],objets:['gain_accessoire']})})},
    fig('a1',-116,-62,tenue(23,{adulte:false,haut:'sport',bas:'short',palette:2}),'pompe',E),fig('a2',-112,72,tenue(8,{adulte:false,haut:'debardeur',bas:'short'}),'tir',O),fig('a3',-104,62,tenue(25,{adulte:false,haut:'debardeur',bas:'short',palette:6}),'dribble',E),fig('a4',106,90,tenue(51,{adulte:false,haut:'debardeur',bas:'short'}),'tir',E),fig('a5',115,94,tenue(52,{adulte:false,haut:'sport',bas:'short'}),'joie',O),
    fig('k1',-8.4,-62,tenue(61,{adulte:false,haut:'kimono',bas:'pantalon'}),'katas',S),fig('k2',-5.8,-62,tenue(62,{adulte:false,haut:'kimono',bas:'pantalon',palette:3}),'katas',S),fig('k3',-3.2,-62,tenue(65,{adulte:false,haut:'kimono',bas:'pantalon',palette:8}),'katas',S)]),
   {id:'peintre2',nom:'peintre',look:tenue(72,{adulte:true,haut:'blouse',coiffure:'afro',teintes:{haut:'#fff0d8',accent:'#3aa8d8'}}),x:52,z:-66,dir:E,geste:'peint',outil:'pinceau',extra:spark.toile,parler:dit('peintre2_1 peint content')},
   chat('chat_k',38,-106,0xf4efe4),oiseaux('ois_k1',10,30,8),oiseaux('ois_k2',-20,-100,6),oiseaux('ois_k3',30,140,6),chien('chien_k',-30,-110,0xc88a4a,4),
   fig('pq1',-24,-113,tenue(73,{adulte:true}),'assis_sol',S),fig('pq2',-22.4,-112.4,tenue(74,{adulte:false,age:11}),'assis_sol',S),fig('pq3',-26,-111.6,tenue(75,{adulte:true}),'assis_sol',S),
   marcheur('w1',[[0,180],[2,140],[-2,90],[0,38]],soir?tenue(31,{adulte:true}):eleve(1),{cote:2.4}),...(soir?[]:[marcheur('w2',[[3,-84],[-2,-132],[0,-180]],eleve(2),{cote:2.4}),marcheur('w3',[[-34,0],[-70,2],[-104,8],[-150,2],[-172,-34],[-168,-96],[-140,-140],[-80,-150],[-34,-146]],tenue(38,{haut:'debardeur',bas:'short'}),{cote:1.2,v:4.8}),marcheur('w4',[[1,132],[50,138],[104,130],[156,112]],tenue(33,{adulte:true}),{cote:1.2}),marcheur('w5',[[34,0],[62,6],[108,8],[158,2]],tenue(36,{adulte:true}),{cote:-1.2})])]},
  scolaire:P=>{const soir=Partie.sombre(P);return [
   ...(soir?[]:[{id:'delegue',nom:'eleve',look:eleve(9),x:4.3,z:84,dir:S,geste:'explique',parler:dit('delegue_1 montre content')},{id:'gardien',nom:'gardien',look:tenue(81,{adulte:true,corps:'costaud',haut:'chemise',accessoire:'casquette',palette:3}),timbre:.8,x:7,z:-46,dir:S,geste:'salut',parler:dit('gardien_1 salut content')},
    fig('s1',-4.8,60,eleve(5),'rit',E),fig('s2',-3,60.4,eleve(6),'parle',O),fig('s3',9,20,eleve(7),'telephone',O),fig('s4',-8,-38,eleve(8),'etire',E),
    marcheur('t1',[[0,160],[0,110],[2,60],[0,10]],eleve(1),{cote:3}),marcheur('t2',[[0,10],[0,-40],[0,-54]],eleve(2),{cote:3}),marcheur('t3',[[0,110],[2,60],[0,10],[0,-40]],eleve(4),{cote:-3,d:30}),marcheur('t4',[[-148,98],[-100,96],[-50,100],[0,98]],tenue(33,{adulte:true}),{cote:1.7}),marcheur('t5',[[0,98],[54,100],[104,94],[148,98]],tenue(36,{adulte:true}),{cote:-1.7})]),
   chat('chat_s',90.6,1.6,0x4a4a58),chat('chat_s2',-52,99,0xe89a4a),oiseaux('ois_s',-8,-78,6)]},
  academie:P=>{const soir=Partie.sombre(P),A=academie.COACHS;return [
   ...COACHS.map((id,i)=>[id,i,...chez(id,A)]).map(([id,i,x,z,dir])=>({...un(id,{x,z,dir,geste:['levite','incline','jongle','bras_croises','danse','pense','garde','hanches','swing','explique'][i],extra:[spark.levite,null,spark.ballonpied][i]||null,veut:P.etape==='coach'?'agir':'parler',parler:P.etape==='coach'?acte1.visiter(i):croiser(i)})})),
   ...(soir?[]:[{...un('isao',{x:16,z:84,dir:S,geste:'danse',veut:'duel',parler:defi({avant:['isao_1 enthousiaste joie','isao_2 danse joie'],non:'isao_non hausse content',encore:'isao_encore danse joie',gagne:['isao_gagne rit rire'],perd:['isao_perd joie rire'],style:4,arene:'cour',niveau:1.2,pin:'champion',xp:60,jetons:4,garde:['pose_3'],objets:['gain_pose']})})},
    ...[[-14,70,'garde',5],[-11.6,70,'katas',6],[-9.2,70,'garde',7],[22,104,'rit',8],[23.8,104,'parle',1],[-26,100,'assis_sol',2],[-24.4,100.6,'assis_sol',4],[36,76,'danse',9],[-34,60,'enthousiaste',5]].map(([x,z,g,n],i)=>fig('y'+i,x,z,eleve(n+20+i*10),g,[S,S,S,E,O,S,S,S,E][i])),
    ...[[-130,-110,'course'],[-118,-124,'pompe'],[124,-26,'poings'],[-130,56,'katas']].map(([x,z,g],i)=>fig('z'+i,x,z,tenue(82+i,{adulte:false,haut:'sport',bas:'short',palette:i*3}),g==='course'?'etire':g,S)),
    marcheur('g1',[[0,180],[0,140],[0,124]],eleve(1),{cote:3.4}),marcheur('g2',[[-54,110],[-84,108],[-150,112],[-172,70],[-168,20]],eleve(42),{cote:1.6}),marcheur('g3',[[54,110],[84,108],[120,122],[172,124]],eleve(4),{cote:1.6}),marcheur('g4',[[-164,-14],[-100,-18],[-60,-22],[0,-24],[60,-22],[100,-18]],eleve(6),{cote:1.7}),...[[60,1.7,3],[65.4,1.3,7],[70.8,1.9,12]].map(([z,v,n],i)=>({...marcheur('nag'+i,[[131,z],[161,z]],tenue(110+n,{adulte:false,haut:'debardeur',bas:'short',palette:i+4}),{v,cote:.9,d:9*i}),key:'nage'+n,geste:'nage',fast:false,loop:2.2,haut:-.82})),
    ...[0,2.6,9].map((d,i)=>marcheur('pis'+i,[[-146,-134],[-98,-134],[-96,-98],[-148,-98],[-148,-133]],tenue(114+i,{adulte:false,haut:'debardeur',bas:'short',palette:i*2+1}),{cote:0,v:5,d})),
    marcheur('ft1',[[-136,-122],[-116,-110],[-106,-120]],tenue(118,{adulte:false,haut:'sport',bas:'short',palette:2}),{cote:.6,v:4.4}),marcheur('ft2',[[-108,-108],[-126,-124],[-138,-112]],tenue(119,{adulte:false,haut:'sport',bas:'short',palette:5}),{cote:.6,v:4.1,d:8}),
    ...[[-119,-113,'tir',O],[-138,-116,'garde',E],[-112,-122,'tir',O]].map(([x,z,g,d],i)=>fig('fa'+i,x,z,tenue(121+i,{adulte:false,haut:'sport',bas:'short',palette:i?5:2}),g,d)),
    ...[[-136,33],[-132,33],[-128,33],[-134,37],[-130,37]].map(([x,z],i)=>fig('dk'+i,x,z,tenue(126+i,{adulte:false,haut:'kimono',bas:'pantalon',palette:i}),'katas',N,{off:0})),
    ...(P.etape==='ceremonie'?[]:[[-3.6,-69],[3.2,-68.4],[0,-66.4]]).map(([x,z],i)=>fig('am'+i,x,z,tenue(132+i,{adulte:false,haut:'debardeur',palette:i*3}),i?'danse':'enthousiaste',S)),
    marcheur('g5',[[-70,108],[-72,60],[-74,20],[-72,-20]],tenue(38,{haut:'debardeur',bas:'short'}),{cote:1.6,v:4.8})]),
   chat('chat_ac',9,26,0xf4efe4),oiseaux('ois_ac',-10,112,8),oiseaux('ois_ac2',20,-60,6)]},
  // Intérieurs.
  boutique:()=>[{...un('vera',{x:-2.6,z:-2,dir:S,geste:'hanches',veut:'agir',parler:acheter})}],
  cafe:()=>[{id:'barista',nom:'barista',look:tenue(91,{adulte:true,haut:'tablier',palette:4}),x:-3.4,z:-3.5,dir:S,geste:'explique',portee:2.8,parler:vendre(['sandwich','isotonique','serviette'],'barista_1 salut content','barista_2 explique content')},fig('cf1',1.2,-2.4,tenue(92,{adulte:true}),'assis',E),fig('cf2',3.2,-2.4,tenue(93,{adulte:true}),'assis',O),fig('cf3',4.2,1.4,tenue(94,{adulte:true}),'assis',E)],
  librairie:()=>[{id:'libraire',nom:'libraire',look:tenue(95,{adulte:true,haut:'chemise',accessoire:'lunettes',cheveux:7}),x:4.6,z:-1.6,dir:S,geste:'explique',portee:2.6,extra:spark.toile&&null,parler:dit('libraire_1 explique content','libraire_2 pense calme')},fig('lb1',-3.4,2.4,tenue(96),'pense',N)],
  superette:()=>[{id:'caissier',nom:'marchand',look:tenue(97,{adulte:true,haut:'tablier',palette:2}),x:5,z:-.7,dir:S,geste:'salut',portee:2.6,parler:vendre(['pomme','onigiri','sandwich','bento','isotonique','barre'],'caissier_1 salut content')},fig('sp1',-1.9,1.6,tenue(98,{adulte:true}),'pense',N)],
  labo_accueil:P=>[{id:'assistante',nom:'assistante',look:tenue(99,{adulte:true,haut:'blouse',cheveux:3,teintes:{haut:'#fbfaf4',accent:'#f08a2a'}}),x:-4.6,z:-1.6,dir:S,geste:'explique',portee:2.6,parler:dit(apres('tuto')?'assistante_2 salut content':'assistante_1 montre content')}],
  labo_recherche:()=>[{...un('chercheuse',{x:-6.4,z:.4,dir:N,geste:'telephone',humeur:'inquiet',outil:'telephone',parler:function*(h){if(!flag('indice_appel')){flag('indice_appel',true);recit.joue(h.id,'dos');h.dir=N;yield* recit.say(h.id,'appel_1',{geste:'telephone',humeur:'inquiet',regard:false});yield* recit.say(h.id,'appel_2',{geste:'telephone',humeur:'inquiet',regard:false});recit.tourne(h.id,'hero');yield* recit.wait(24)}yield* dire(h,['appel_3 nuque surprise'])}})}],
  ecole:P=>{const soir=Partie.sombre(P);return [
   {...un('accueil',{x:4.4,z:-3.6,dir:S,geste:'attente',portee:2.4,parler:apres('coach')?dit('accueil_apres montre content'):function*(){yield* acte1.rentree()}})},
   {...un('ito',{x:-14.4,z:-9.2,dir:S,geste:'explique',parler:dit('ito_1 explique content','ito_2 pense calme')})},
   {id:'infirmier',nom:'infirmier',look:tenue(101,{adulte:true,haut:'blouse',teintes:{haut:'#f4fbff',accent:'#e8402a'}}),x:12.4,z:-6.4,dir:S,geste:'attente',parler:repos.infirmerie},
   {id:'cuisinier',nom:'cuisinier',look:tenue(102,{adulte:true,corps:'rond',haut:'tablier',palette:3}),timbre:.86,x:27,z:-10.2,dir:S,geste:'jongle',portee:2.8,extra:spark.fruits,parler:repos.cantine},
   {id:'bibliothecaire',nom:'libraire',look:tenue(103,{adulte:true,coiffure:'chignon',haut:'chemise',accessoire:'lunettes'}),x:-30.6,z:-8.4,dir:S,geste:'pense',parler:dit('biblio_1 pense calme')},
   ...(soir?[]:[...[[-20.6,-6.2],[-18.1,-4.2],[-15.6,-6.2],[-13.1,-2.2]].map(([x,z],i)=>fig('cl'+i,x,z+.72,eleve(5+i),'assis',N)),...[[22.6,-5.5,1],[23.8,-5.5,2],[28,-7.2,6],[33.4,-2.1,8]].map(([x,z,n],i)=>fig('cn'+i,x,z,eleve(n+40),'assis',i===2?S:N)),fig('hl1',-5.4,2.6,eleve(9),'telephone',S),marcheur('co1',[[-46,2.4],[-20,2.4],[-7,2.6]],eleve(1),{cote:.4}),marcheur('co2',[[9,2.4],[36,2.4]],eleve(2),{cote:.4})])]},
  etage:P=>Partie.sombre(P)?[]:[{id:'musicienne',nom:'eleve',look:eleve(11),x:-13.4,z:-4.6,dir:S,geste:'joie',extra:spark.rubans,parler:dit('musicienne_1 enthousiaste joie')},{id:'chimiste',nom:'eleve',look:eleve(12),x:11.4,z:-3.6,dir:N,geste:'scanne',extra:spark.etincelles,parler:dit('chimiste_1 nuque content')}],
  toit:P=>Partie.sombre(P)?[]:[{id:'reveur',nom:'eleve',look:eleve(13),x:5.4,z:5.4,dir:N,geste:'assis_sol',parler:dit('reveur_1 assis_sol calme')}],
  gymnase:()=>[fig('gy1',-3,1,tenue(8,{adulte:false,haut:'debardeur',bas:'short'}),'dribble',O),fig('gy2',-10,-2,tenue(25,{adulte:false,haut:'debardeur',bas:'short',palette:6}),'tir',O),{id:'boxeur',nom:'eleve',look:tenue(85,{adulte:false,haut:'sport',bas:'short',palette:9}),x:9,z:3.4,dir:E,geste:'poings',parler:dit('boxeur_1 poings decide')}],
  dojo:()=>[fig('dj1',-4,-2,tenue(61,{adulte:false,haut:'kimono',bas:'pantalon'}),'katas',E),fig('dj2',-1.4,-2,tenue(62,{adulte:false,haut:'kimono',bas:'pantalon',palette:3}),'garde',O),{id:'gardienne',nom:'eleve',look:tenue(86,{adulte:false,haut:'kimono',bas:'pantalon',palette:8}),x:5,z:-1,dir:S,geste:'assis_sol',parler:dit('gardienne_1 incline calme')}]
 };
 const acheter=function*(h){yield* dire(h,[flag('parle_vera')?'vera_2 montre joie':'vera_1 salut joie']);flag('parle_vera',true);yield* recit.fade(1,12);recit.place('hero',1.6,1.4,S);recit.regarde('hero',null);recit.cut([1.4,1.5,6.2],[2.6,1.02,1.4],34);yield* recit.fade(0,12);yield* recit.ouvrir(menus.boutique());recit.rendre();story.habiller();yield* dire(h,['vera_3 salut content']);Partie.lier(recit.P,'vera',2)};

 // ── Éclats de Spark : de petites étoiles rangées là où personne ne passe par hasard. Un jeton chacune.
 const ECLATS={residentiel:[[142,-30],[-142,136],[-139,-20],[74,63]],centre:[[-140,-96],[121,-44],[-122,-36],[136,140]],plage:[[-188,-8],[168,2],[40,121]],route:[[-120,287],[124,50],[-79,-20],[111,-244]],parc:[[-181,-128],[172,-90],[-64,90],[150,-100]],scolaire:[[-57,-30],[42,-24],[-54,30],[124,-54]],academie:[[-188,-84],[176,-60],[-62,-78],[108,-160]]};
 let etoiles=null;
 function eclats(L,t){
  if(etoiles?.lieu!==L){if(etoiles){etoiles.root.removeFromParent();etoiles.root.traverse(o=>o.geometry?.dispose())}etoiles={lieu:L,root:new THREE.Group(),l:(ECLATS[L.id]||[]).map(([x,z],i)=>{const o=bloc(etoiles?.tmp||new THREE.Group(),b=>b.lum(()=>b.etoile(0,0,0,.24,0xffe27a,.08)));return {o,x,z,k:'eclat_'+L.id+'_'+i}})};for(const e of etoiles.l){e.o.removeFromParent();etoiles.root.add(e.o)}L.root.add(etoiles.root)}
  for(const e of etoiles.l){e.o.visible=!flag(e.k);if(e.o.visible){e.o.position.set(e.x,L.ground(e.x,e.z,40)+.8+.12*sin(t*2.6+e.x),e.z);e.o.rotation.y=t*2}}
 }
 const cueillir=(L,h)=>{for(const e of etoiles?.lieu===L?etoiles.l:[])if(!flag(e.k)&&hypot(e.x-h.x,e.z-h.z)<1.1){flag(e.k,true);recit.P.objets.jetons=min(99,(recit.P.objets.jetons||0)+1);sound('hist',0,.6,'spark');return 5}return 0};

 // ── Repères de la carte locale : [x, z, clé, fait]. Ils apparaissent une fois l'endroit approché.
 const LIEUX={
  residentiel:[[-62,110.9,'lieu_foyer'],[-104,-27.9,'lieu_labo'],[40,4,'lieu_jeux'],[90,-6,'lieu_terrain'],[-50,-32,'lieu_etang'],[122,-104,'lieu_potager']],
  centre:[[0,-3,'lieu_fontaine'],[-66,-12,'lieu_boutique'],[-46,5,'lieu_cafe'],[51,-14,'lieu_librairie'],[116,-14,'lieu_superette'],[58,30,'lieu_marche'],[0,96,'lieu_pont_rouge'],[-122,-108,'lieu_belvedere']],
  plage:[[-62,22,'lieu_volley'],[40,96,'lieu_phare'],[158,-6,'lieu_belvedere']],
  route:[[106,214,'lieu_terrain'],[-110,150,'lieu_entrainement'],[-122,262,'lieu_ermite'],[2,8,'lieu_pont_pierre'],[106,-44,'lieu_foot'],[-97,-44,'lieu_cascade'],[122,-206,'lieu_belvedere'],[-117,-176,'lieu_sanctuaire']],
  parc:[[0,0,'lieu_cerisier'],[-104,-68,'lieu_stade'],[-108,66,'lieu_terrain'],[110,42,'lieu_tennis'],[-40,166,'lieu_skate'],[112,-62,'lieu_lac'],[40,-112,'lieu_kiosque'],[-177,-157,'lieu_clairiere']],
  scolaire:[[0,-72,'lieu_pont_ecole'],[0,-103,'lieu_escalier']],
  academie:[[0,20,'lieu_ecole'],[-130,17,'lieu_dojo'],[130,11,'lieu_gymnase'],[146,66,'lieu_piscine'],[-122,-116,'lieu_stade'],[118,-150,'lieu_golf'],[-190,-127,'lieu_serre']]
 };
 const FAITS={lieu_volley:'volley_joue',lieu_foot:'foot_joue',lieu_tennis:'tennis_joue'};
 const reperes=(p,id)=>LIEUX[id].map(([x,z,k],i)=>[x,z,k,p.drapeaux[FAITS[k]]===2,p.drapeaux['ici_'+id+'_'+i]]).filter(q=>q[4]);
 const approcher=(id,h)=>{for(const [i,[x,z]] of (LIEUX[id]||[]).entries())if(hypot(x-h.x,z-h.z)<26&&!flag('ici_'+id+'_'+i)){flag('ici_'+id+'_'+i,true);return 4}return 0};
 return {zones,dire,dit,defi,bete,bloc,dans:(id,P)=>zones[id]?.(P)||[],eclats,cueillir,approcher,reperes,ECLATS,LIEUX,recompenser};
})();
