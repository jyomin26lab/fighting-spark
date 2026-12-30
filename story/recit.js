'use strict';
// HISTOIRE, LE RÉCIT. Joue les scènes écrites dans acte1.js : chacune est une fonction génératrice qui avance d'un pas à chaque 1/60 s.
// Entre deux scènes, le joueur marche. Passer une scène la déroule sans attendre : tout ce qu'elle change dans la partie a donc bien lieu.
const recit=(()=>{
 const T=THREE,V=T.Vector3,{sin,cos,PI,max,min,abs,floor,hypot,atan2,round}=Math,{Habitant,Figurant,lens,eye,mix,ease,WALK,RUN,SPRINT}=monde;
 let L=null,hero=null,P=null,gens=[],foule=[],suite=[],scene=null,dial=null,ask=null,over=null,decor=null,rail=null,skip=false,hold=0,cible=null,seuil=null,titre=null,libreCam=true,histo=null,flou=0,serre=false;
 let act=null;                       // l'acte en cours : peuple(), portes, déclencheurs (acte1.js)
 const veil={k:1,to:1,by:.03,c:'#000'},press={ok:false,back:false},log=[],every=new Map(),bars={h:0,ample:false};
 const opts={auto:false};
 const who=id=>id==='hero'?hero:gens.find(h=>h.id===id)||every.get(id);
 const flag=(k,v)=>v===undefined?P.drapeaux[k]:(P.drapeaux[k]=v),txt=(k,o)=>tr('story.'+k,{nom:P?.nom||'',...o});

 // ── Entrer dans un lieu. Le voile est baissé pendant qu'on construit ce qui se voit tout de suite.
 function entrer(id,x,z,dir=-PI/2){
  if(['chambre','foyer','palier'].includes(id))creation.souvenirs(P.fiche);
  if(L?.id==='foyer'&&id==='residentiel')velo.rentrer();
  if(L){L.root.visible=false;for(const h of gens)h.hide()}
  if(hikari.all[id]){while(!hikari.avancer(id,1e9,x,z));hikari.menage(id)}
  // D'un quartier à l'autre, la caméra tournée par le joueur garde son cap. Un intérieur a son propre cadre.
  const cap=L?.def.vaste&&eye.orbit?eye.yaw-eye.cote:null;L=monde.here=monde.open(id);if(!L.def.vaste||cap==null)eye.orbit=0;else{const a=cap-(monde.vueAt(L,x,z).yaw||0);eye.orbit=atan2(sin(a),cos(a))}if(!L.def.vaste)eye.tilt=0;const big=L.def.morceaux.length>1;
  if(L.def.vaste);else if(big){for(const m of L.def.morceaux)if(hypot(m.x-x,m.z-z)-m.r<46)L.build(m)}else L.load(0,0,0,true);
  Object.assign(hero,{x,z,dir,turn:dir,path:null,moved:0,net:true,visible:true,geste:'attente',humeur:'calme',couche:false,mime:null,oeilMi:null,haut:0,lx:null,lz:null,trace:[[x,z]],driven:true});hero.y=L.ground(x,z,9);
  seuil=L.spots.find(s=>s.vers&&hypot(s.x-x,s.z-z)<s.r)||null;P.lieu={id,x,z,dir};peupler();
  // Les compagnons arrivent à ses côtés, là où follow() les garde ensuite, jamais dans son corps.
  suite.forEach((h,i)=>{const s=(i%2?-1:1)*(L.def.interieur?.6:1.15),o={x:x+sin(dir)*s,z:z+cos(dir)*s,y:hero.y};L.slide(o,.3,x,z);Object.assign(h,{x:o.x,z:o.z,dir,turn:dir,at:0,bx:x,bz:z,cote:1,rang:i+1,suit:hero,path:null})});monde.shot=null;monde.suivre(L,hero,true);
 }
 // Les gens présents ici, à ce moment de l'histoire. Un habitant déjà connu garde son corps : le modèle n'est fabriqué qu'une fois.
 function peupler(){
  const list=act.peuple(L.id,P),keep=new Set();foule.forEach(f=>{if(f.o)f.o.visible=false});const old=foule;foule=[];
  const next=list.filter(s=>!s.foule).map(s=>{
   let h=every.get(s.id);const stay=h&&gens.includes(h)&&h.lieu===L;if(!h){h=new Habitant({...s});every.set(s.id,h)}
   if(!stay||s.force)Object.assign(h,{haut:0,couche:false,path:null,rest:0,leg:0,lx:null,suit:null,eclat:0,visible:true,geste:'attente',humeur:'calme',siege:null,arret:null,furtif:false,pace:0,parler:null,libre:null,extra:s.extra},s,{turn:s.dir??h.turn,net:true});else Object.assign(h,{parler:s.parler,veut:s.veut});
   h.lieu=L;if(s.y==null)h.y=L.ground(h.x,h.z,s.sur??1.5);keep.add(h);return h});
  for(const h of gens){if(!keep.has(h)&&!suite.includes(h))h.hide();if(!scene)h.reprise=null}
  gens=[...next,...suite.filter(h=>!keep.has(h))];
  for(const s of list)if(s.foule){const f=old.find(q=>q.cle===s.id&&q.lieu===L)||Object.assign(new Figurant(L,s),{cle:s.id});Object.assign(f,{x:s.x,z:s.z,dir:s.dir??f.dir,parler:s.parler});if(f.corps){f.corps=null;f.lache=true}foule.push(f)}
 }
 const suivreMoi=(...ids)=>{for(const h of suite)if(!ids.includes(h.id))h.suit=null;suite=ids.map(who).filter(Boolean);suite.forEach((h,i)=>Object.assign(h,{suit:hero,rang:i+1,at:null,parler:h.parler,path:null,geste:'attente',humeur:'calme'}))};

 // ── Vocabulaire des scènes.
 const wait=function*(n){for(let i=0;i<n&&!skip;i++)yield};
 const until=function*(ok,most=900){for(let i=0;i<most&&!ok();i++){if(skip)return;yield}};
 const fade=function*(k,n=24,c='#000'){veil.c=c;if(skip){veil.k=veil.to=k;return}veil.to=k;veil.by=1/n;while(veil.k!==veil.to&&!skip)yield;veil.k=veil.to=k};
 const cut=(p,l,f=34,roll=0)=>{libreCam=false;rail=null;monde.shot={p:new V(...p),l:new V(...l),f,k:1,roll}};
 // Mouvement de caméra qui continue pendant que la scène avance.
 const glide=(p,l,f=34,n=90,o={})=>{const s=monde.shot,a=s&&s.k>=1?{p:s.p.clone(),l:s.l.clone(),f:s.f,roll:s.roll||0}:{p:lens.position.clone(),l:new V(eye.x,eye.y,eye.z),f:lens.fov,roll:0};
  libreCam=false;monde.shot={p:a.p.clone(),l:a.l.clone(),f:a.f,k:1,roll:a.roll,net:s?.net};rail={a,b:{p:new V(...p),l:new V(...l),f,roll:o.roll||0},i:0,n,e:o.e||ease};if(skip)turnRail(n)};
 function turnRail(by=1){if(!rail||!monde.shot)return;const r=rail,s=monde.shot;r.i=min(r.n,r.i+by);const k=r.e(r.i/r.n);s.p.lerpVectors(r.a.p,r.b.p,k);s.l.lerpVectors(r.a.l,r.b.l,k);s.f=mix(r.a.f,r.b.f,k);s.roll=mix(r.a.roll,r.b.roll,k);if(r.i>=r.n)rail=null}
 // Mise au point sur quelqu'un ou sur un point, le reste du plan s'adoucit. Dans le même plan, elle glisse de l'un à l'autre ; après une coupe, elle est déjà faite.
 const net=(q,force=1)=>{const h=typeof q==='string'?who(q):null,p=h?null:new V(...q);monde.shot.net={v:h?()=>head(h):()=>p,force,d:monde.shot.net?.d}};
 const axe=new V(),vise=new V();
 function accommoder(){const s=monde.shot,n=s?.net;if(!n)return;const d=max(.3,vise.copy(n.v()).sub(s.p).dot(axe.copy(s.l).sub(s.p).normalize()));n.d=n.d==null?d:mix(n.d,d,.08)}
 const rendre=()=>{libreCam=true;rail=null};
 const act2=(id,geste,humeur)=>{const h=who(id);if(!h)return;if(geste)h.geste=geste;if(humeur)h.humeur=humeur};
 const regarde=(id,o)=>{const h=who(id),q=typeof o==='string'?who(o):o;if(!h)return;if(!q){h.lx=h.lz=null;return}h.lx=q.x;h.lz=q.z;h.ly=yeux(q)};
 // Hauteur du regard de quelqu'un ; un simple point se regarde droit devant, sauf s'il dit sa hauteur (y).
 const yeux=q=>q instanceof Habitant?q.y+1.95*(q.K||q.size):q.y??null;
 const tourne=(id,o)=>{const h=who(id),q=typeof o==='string'?who(o):o;if(h&&q)h.face(q.x,q.z)};
 // Marcher jusqu'à un point, en passant par d'autres. {run, wait:false, dir}
 const va=function*(id,points,o={}){
  const h=who(id);if(!h)return;if(typeof points[0]==='number')points=[points];const end=points.at(-1);
  if(skip){h.path=null;h.x=end[0];h.z=end[1];h.y=L.ground(h.x,h.z,h.y+3);if(o.dir!=null)h.dir=h.turn=o.dir;return}
  h.suit=null;h.leg=0;h.rest=0;h.pace=o.pace||(o.run?RUN*.95:WALK);h.path=points.map(p=>[...p]);h.once=true;h.apres=o.dir;
  if(o.wait===false)return;yield* until(()=>!h.path,1500);if(skip&&h.path){h.path=null;h.x=end[0];h.z=end[1]}h.moved=0;if(o.dir!=null)h.dir=o.dir;
 };
 const place=(id,x,z,dir,o={})=>{const h=who(id);if(!h)return;Object.assign(h,{x,z,path:null,moved:0,visible:true},o);if(dir!=null)h.dir=h.turn=dir;h.y=o.y??L.ground(x,z,h.y+2);h.net=true;return h};

 // ── Cadrage des dialogues : épaule, gros plan ou plan à deux, du côté où aucun mur ne gêne.
 const heads=new Map();
 function head(h){let v=heads.get(h);if(!v){v=new V();heads.set(h,v)}const o=h.rig&&(h.rig.face??=h.rig.root.getObjectByName('visage'));if(o&&h.rig.root.visible&&!h.couche)v.setFromMatrixPosition(o.matrixWorld);
  // Juste après un déplacement d'un coup, le corps dessiné est encore à l'ancienne place.
  if(!o||!h.rig.root.visible||h.couche||hypot(v.x-h.x,v.z-h.z)>1.3||abs(v.y-h.y-1.95*(h.K||h.size))>1.6)v.set(h.x,h.y+1.95*(h.K||h.size),h.z);return v}
 // Ce qui gêne un plan : un mur, un corps devant le visage, ou une tête collée à l'objectif, qui remplit l'écran même un peu de côté.
 function gene(p,l,skipFolk){const n=ceil(p.distanceTo(l)/.4);let g=0;for(let i=0;i<n;i++){const k=i/n;if(L.inside(mix(p.x,l.x,k),mix(p.y,l.y,k),mix(p.z,l.z,k)))return 40}
  for(const h of [hero,...gens]){if(skipFolk.includes(h)||!h.visible)continue;const dx=l.x-p.x,dz=l.z-p.z,d2=dx*dx+dz*dz||1,k=max(0,min(.9,((h.x-p.x)*dx+(h.z-p.z)*dz)/d2));const e=hypot(p.x-h.x,p.z-h.z),pres=e<1&&dx*(h.x-p.x)+dz*(h.z-p.z)>.75*e*Math.sqrt(d2);if(pres||hypot(p.x+dx*k-h.x,p.z+dz*k-h.z)<.5)g+=pres?30:20}return g}
 const ceil=Math.ceil;let side=1,plan=0;
 function cadrer(a,b,kind){
  const A=head(a),lone=!b||b===a,B=lone?new V(A.x+cos(a.turn)*1.5,A.y,A.z-sin(a.turn)*1.5):head(b),d=max(.8,hypot(A.x-B.x,A.z-B.z)),ux=(A.x-B.x)/d,uz=(A.z-B.z)/d;let best=null,low=1e9;
  const tous=['epaule','gros','deux'],kinds=kind?[kind,...tous.filter(q=>q!==kind)]:lone?['gros','deux']:tous;
  for(const s of [side,-side])for(const [i,q] of kinds.entries())for(const tight of [1,.72]){
   let p,l,f;
   if(q==='epaule'){const r=1.8*tight,e=.95+.8*max(0,2.2-d)+.2*max(0,A.y-B.y);p=[B.x-ux*r+uz*s*e,max(B.y+.16,A.y-.1),B.z-uz*r-ux*s*e];l=[A.x-uz*s*.26,A.y-.2,A.z+ux*s*.26];f=33}
   else if(q==='gros'){const r=2.8*tight;p=[A.x-ux*r*.88+uz*s*r*.48,A.y+.02,A.z-uz*r*.88-ux*s*r*.48];l=[A.x-ux*.3,A.y-(tight<1?-.04:.15),A.z-uz*.3];f=33}
   else{const mx=(A.x+B.x)/2,mz=(A.z+B.z)/2,r=(d*.95+2.5)*tight;p=[mx+uz*s*r,(A.y+B.y)/2+.1,mz-ux*s*r];l=[mx,max(A.y,B.y)-.36,mz];f=34}
   const pv=new V(...p),lv=new V(...l);let cost=i*(kind||lone?6:plan%3===0?-.4:.35)+(s===side?0:.5)+(tight<1?.6:0);
   cost+=gene(pv,lv,q==='epaule'?[a,b]:[a,...(q==='deux'?[b]:[])]);
   // Dedans, le quatrième mur manque : on évite de regarder vers lui.
   if(L.def.interieur&&l[2]>p[2])cost+=9*(l[2]-p[2])/d;
   if(cost<low){low=cost;best={p,l,f,s,q}}
  }
  side=best.s;plan++;return best;
 }
 // Un plan se tient : tant que les mêmes personnes parlent sans bouger, on ne coupe pas à chaque phrase. Une émotion forte, elle, mérite son gros plan.
 let tenu=null;const FORTES=new Set(['surprise','triste','peur','colere','pleure']),ici=h=>h?h.x*7+h.z:0;
 function tenir(a,b,fort){
  const q=tenu;if(!q||monde.shot!==q.shot||q.n>=3||abs(ici(a)+ici(b)-q.ou)>2)return false;if(!(q.a===a&&q.b===b)&&!(q.f==='deux'&&q.a===b&&q.b===a))return false;if(fort&&q.f!=='gros')return false;q.n++;return true}
 function shoot(a,b,kind){if(typeof a==='string')a=who(a);if(typeof b==='string')b=who(b);const c=cadrer(a,b,kind),was=monde.shot;libreCam=false;
  if(!L.def.interieur&&(!was||was.k<.05))glide(c.p,c.l,c.f,34);else{cut(c.p,c.l,c.f);const dx=c.l[0]-c.p[0],dz=c.l[2]-c.p[2];rail=null;glide([c.p[0]+dx*.07,c.p[1],c.p[2]+dz*.07],c.l,c.f,320,{e:k=>k})}
  tenu={a,b,f:c.q,shot:monde.shot,n:0,ou:ici(a)+ici(b)}}

 // La tête ne tourne pas dans le dos : quand l'autre est de côté ou derrière, tout le corps se tourne, sauf assis, couché ou en marche.
 const virer=(h,b)=>{const a=atan2(-(b.z-h.z),b.x-h.x)-h.dir;if(!h.path&&!h.mime&&!h.couche&&!/^(assis|dort|tele|lit)/.test(h.geste)&&cos(a)<.45)h.face(b.x,b.z)};
 // Un geste bref du protagoniste (sa réponse, sa surprise) ne reste pas figé : il se termine avec la réplique suivante.
 const BREFS=new Set(['joie','salut','montre','montre_haut','hausse','rit','enthousiaste','incline','nuque','recule','parle','explique','main_visage']);
 // Le bras tendu est celui du côté opposé à l'objectif : l'autre passerait devant la poitrine.
 const bras=h=>{const p=(rail?.b||monde.shot)?.p||lens.position;h.autre=(p.x-h.x)*sin(h.dir)+(p.z-h.z)*cos(h.dir)>0};
 // ── Parole. say('ren','ren_ballon',{humeur,geste,a:'mei',plan:'deux',cam:false})
 const say=function*(id,key,o={}){
  const h=id&&who(id),mot=txt(key,o.mots),nom=id==='hero'?P.nom:id?txt(o.nom||'nom_'+(h?.nom||id)):'';log.push([nom,mot]);if(log.length>60)log.shift();
  if(h){h.autre=!h.autre;if(o.geste)h.geste=o.geste;if(o.humeur)h.humeur=o.humeur}
  if(skip)return;
  const b=o.a?who(o.a):h===hero?null:hero;
  if(h&&o.cam!==false&&L){const fort=FORTES.has(o.humeur);if(o.plan||!tenir(h,b,fort))shoot(h,b,o.plan||(fort?'gros':undefined))}if(h&&b&&h!==b){if(o.regard!==false){regarde(h.id,b);virer(h,b);virer(b,h)}if(b.lx==null||b===hero)regarde(b.id,h)}
  if(h?.geste==='montre')bras(h);
  const chars=[...mot],took=yield* voix(id,key);dial={h,nom,chars,n:0,age:0,coul:o.coul||h?.coul||(id==='hero'?'#ff6a3a':'#5ad0e8'),bruit:!took,pitch:h?.timbre||1,sous:o.sous};press.ok=false;
  const pace=o.lent?.22:.62;
  while(!skip){
   dial.age++;
   if(dial.n<chars.length){dial.n=min(chars.length,dial.n+pace*(/[.,!?…:]/.test(chars[floor(dial.n)-1]||'')&&dial.n<chars.length-1?.18:1));if(h)h.parle=6;if(dial.bruit&&dial.age%5===1&&/[\p{L}]/u.test(chars[floor(dial.n)]||''))sound('syllabe',0,dial.pitch);if(press.ok){dial.n=chars.length;press.ok=false}}
   else{dial.fin=(dial.fin||0)+1;if(press.ok||(opts.auto||o.auto)&&dial.fin>max(50,chars.length*1.7+(took||0)*60)){press.ok=false;break}}
   yield;
  }
  dial=null;if(took)doublage.hush();if(h!==hero&&BREFS.has(hero.geste))hero.geste='attente';
  // Qui parle assis reste assis.
  if(h&&o.tenir!==true&&o.geste&&!o.garde)h.geste=h.siege||(/^assis/.test(o.geste)?o.geste.replace('_parle',''):'attente');
 };
 // Doublage : si une prise existe pour cette réplique, elle remplace le murmure des syllabes. Rend sa durée.
 const voix=function*(id,key){const take=typeof doublage!=='undefined'&&id&&doublage.line(id,key);if(!take)return 0;for(let i=0;i<30&&!take.buffer&&!skip;i++)yield;return doublage.tell(take)};
 // Réponses du joueur : un choix n'est jamais fait à sa place, même en passant la scène.
 // Une devinette garde sa question sous les yeux : choix({mot:clé,de:qui},…).
 const choix=function*(...keys){skip=false;hold=0;const q=keys[0].mot?keys.shift():null;ask={list:keys.map(k=>k[0]==='='?k.slice(1):txt(k)),i:0,age:0,pick:-1,mot:q&&{chars:[...txt(q.mot)],n:1e9,age:9,nom:txt('nom_'+(q.de.nom||q.de.id)),coul:q.de.coul||'#5ad0e8',muet:true}};if(monde.shot==null&&L)shoot(hero,null);while(ask.pick<0){ask.age++;yield}const i=ask.pick;log.push([P.nom,ask.list[i]]);ask=null;return i};
 // Panneau qui prend la main (prénom, éditeur, boutique, niveaux…) : {nav,draw,step} ; il rend sa valeur en appelant close(v).
 const ouvrir=function*(panel){skip=false;hold=0;let out,done=false;panel.close=v=>{out=v;done=true};const before=over;over=panel;panel.age=0;while(!done){panel.age++;panel.step?.();yield}over=before;return out};
 const nommer=(big,small,n=230)=>{titre={big:txt(big),small:small&&txt(small),t:0,n}};
 // ── Une conversation interrompt ce que quelqu'un faisait ; quand le joueur s'en va, il y revient, là où il en était.
 const POSE=/^(assis|lit$|dort|tele)/;
 // Collé à quelqu'un, le protagoniste recule d'un pas avant de parler : plus près, les têtes se touchent.
 const ecart=function*(h){for(let i=0;i<30;i++){const dx=hero.x-h.x,dz=hero.z-h.z,d=hypot(dx,dz);if(d>=1.15||d<.01)break;const x=hero.x,z=hero.z;hero.x+=dx/d*.04;hero.z+=dz/d*.04;L.slide(hero,.32,x,z);hero.mene=true;hero.moved=.04;yield}hero.mene=false;hero.moved=0};
 const causer=function*(q){
  const h=q.foule&&!q.bete?incarner(q):q,av=h.reprise?.av||{geste:h.geste,humeur:h.humeur,dir:h.dir,path:h.path,leg:h.leg,rest:h.rest,arret:h.arret,x:h.x,z:h.z};h.reprise=null;
  if(h.bete){h.fige=h.vuT;yield* h.parler(h);h.lache=true;return}
  h.path=null;yield* ecart(h);h.siege=POSE.test(av.geste)?av.geste.replace('_parle',''):null;if(!h.siege)h.geste='attente';yield* h.parler(h);h.siege=null;
  // Ce qui vient d'être dit fait venir ou partir quelqu'un.
  if(api.neuf){api.neuf=false;peupler()}
  if(h.path||hypot(h.x-av.x,h.z-av.z)>1.5||!gens.includes(h))return;h.reprise={av,n:50};
 };
 // Un passant n'est qu'un dessin : le temps de parler, il reçoit un vrai corps, à la même place.
 function incarner(f){const id=f.cle;let h=every.get(id);if(!h){const {look,nom,coul,timbre,taille,athlete}=f;h=new Habitant({id,look,nom,coul,timbre,athlete,...(taille?{taille}:{})});every.set(id,h)}Object.assign(h,{x:f.x,z:f.z,y:f.y??L.ground(f.x,f.z,3),dir:f.dir,turn:f.dir,geste:f.move?(f.acte?.quoi==='assis'?'assis':'attente'):f.geste,humeur:'calme',parler:f.parler,passant:f,visible:true,net:true,lieu:L,path:null,reprise:null});f.corps=h;f.fige=f.vuT;gens.push(h);return h}
 function reprendre(h){
  const r=h.reprise;if(--r.n>0)return;const f=h.passant;
  if(f&&r.n>-30){h.dir=f.dir;return}h.reprise=null;
  if(f){h.hide();gens.splice(gens.indexOf(h),1);f.corps=null;f.lache=true;return}
  // Ce qu'il fait maintenant peut avoir changé avec ce qui vient d'être dit.
  const s=act.peuple(L.id,P).find(s=>s.id===h.id)||{},a=r.av;
  Object.assign(h,{geste:s.geste||a.geste,humeur:s.humeur||'calme',dir:a.rest>0?a.dir:s.dir??a.dir,extra:s.extra,path:s.path||a.path,leg:a.leg,rest:a.rest,arret:a.arret});
 }
 const lancer=(fn,...a)=>{if(scene)return false;vie.lache();bagarreurs.lache();compagnons.lache();meneur.arret();if(fn!==franchir)velo.poser(true);cible=null;hero.path=null;hero.moved=0;scene=fn(...a);press.ok=false;return true};

 // ── Un pas de 1/60 s.
 function step(u,taps){
  if(!P)return;
  if(over||scene)encas.poser();
  if(over&&!scene){navigation.lacher();over.age=(over.age||0)+1;over.step?.();return}
  if(titre&&++titre.t>titre.n)titre=null;
  if(veil.k!==veil.to)veil.k=veil.k<veil.to?min(veil.to,veil.k+veil.by):max(veil.to,veil.k-veil.by);
  if(scene){
   navigation.scene();
   // Tenir Pause passe la scène.
   if(!ask&&!over&&!histo&&!serre){hold=u?.pause?hold+1:max(0,hold-3);if(hold>=42){hold=0;skip=true;veil.k=1;veil.c='#000'}}
   if(!histo){let r,n=0;do r=scene.next();while(skip&&!r.done&&++n<4000);if(r.done)finir()}
  }else bouger(u);
  press.ok=press.back=false;turnRail();accommoder();
  // Entre deux plans, l'objectif revient doucement à celui de l'exploration.
  if(libreCam&&monde.shot){monde.shot.k-=1/26;if(monde.shot.k<=0)monde.shot=null}
  if(!L)return;if(!scene)for(const h of [...gens])if(h.reprise)reprendre(h);
  monde.uT.value+=1/60;for(const h of gens)if(h.path||h.suit||hypot(h.x-hero.x,h.z-hero.z)<60)h.step(L);
  if(scene){hero.driven=!!hero.mene;hero.step(L);trace()}
  for(const h of [hero,...gens])if(!h.path&&h.apres!=null&&!h.once){h.dir=h.apres;h.apres=null}
  // Rien ne se démonte pendant une scène : elle prépare parfois un endroit loin du joueur, qui serait défait à mesure.
  if(L.def.vaste){const v=monde.shot?.k>=1?monde.shot.l:hero;if(!hikari.suivre(L,v.x,v.z,1,!!scene||v!==hero))voisine()}else if(L.def.morceaux.length>1&&veil.k<1)L.load(hero.x,hero.z,70);
  monde.suivre(L,hero,false);if(!scene)declencher();
 }
 function finir(){scene=null;const s=skip;skip=serre=bars.ample=false;rendre();hold=0;for(const h of [hero,...gens]){h.lx=h.lz=null;h.parle=0}hero.geste='attente';hero.humeur='calme';if(s){monde.shot=null;veil.k=1;veil.to=0;veil.by=.05}else if(veil.to>0){veil.to=0;veil.by=.05}decor=null;garder()}
 const garder=()=>{P.lieu={id:L?.id||P.lieu.id,x:hero.x,z:hero.z,dir:hero.dir};act.garder?.()};
 function trace(){const l=hero.trace,q=l.at(-1);if(hypot(hero.x-q[0],hero.z-q[1])>=.25){l.push([hero.x,hero.z]);if(l.length>400){l.splice(0,160);for(const h of suite)if(h.at!=null)h.at=max(0,h.at-160)}}}
 // Le pied touche le sol : un bruit de la bonne matière. Un départ lancé, un arrêt net ou un demi-tour lèvent un peu de poussière.
 function pas(h){
  const A=h.allure;if(!A)return;const sol=()=>hikari.matiere(L,h.x,h.z,h.y);
  if(A.appuis.length&&h.moved>.02)sound('foulee',0,h.moved>.095?1:.55,sol());
  const plante=A.choc>0;if(abs(A.choc)>6)monde.poussiere(sol(),h.x,h.y,h.z,h.turn+(plante?0:PI),plante?6:4,plante?1.1:.8);
 }
 // Le joueur marche : stick à fond ou clavier, il court ; à moitié ou bouclier tenu, il marche.
 function bouger(u){
  u=encas.pas(navigation.conduire(u));
  const X=u?.x||0,Y=u?.y||0,m=min(1,hypot(X,Y)),rx=u?.rx||0,ry=u?.ry||0;if(rx||ry)monde.tourner(L,hero,-.05*rx*abs(rx),-.03*ry*abs(ry));const w=eye.yaw;
  if(!velo.rouler(u,X,Y,m,w)){hero.driven=true;const px=hero.x,pz=hero.z,top=m<.12||veil.k>.5?0:m<.72||u.guard?WALK*max(.55,min(1,m/.6)):(L.def.interieur?RUN*.74:u.sprint?SPRINT:RUN)*Regles.allure(P);
  hero.elan=(hero.elan||0)+(top-(hero.elan||0))*(top?.16:.3);if(hero.elan<.004)hero.elan=0;
  if(top){const dx=cos(w)*X-sin(w)*Y,dz=-sin(w)*X-cos(w)*Y;hero.dir=atan2(-dz,dx)}
  if(hero.elan){
   hero.x+=cos(hero.dir)*hero.elan;hero.z-=sin(hero.dir)*hero.elan;
   for(const h of gens)if(h.visible&&!h.suit&&!h.passe){const dx=hero.x-h.x,dz=hero.z-h.z,d=hypot(dx,dz);if(d<.62&&abs(h.y-hero.y)<1){hero.x=h.x+dx/(d||1)*.62;hero.z=h.z+dz/(d||1)*.62}}
   const dx=hero.x-px,dz=hero.z-pz;
   // Un vide trop haut (bord de pont, tronc couché) se longe au lieu de coller le héros sur place.
   for(const a of [0,.4,-.4,.8,-.8]){const c=cos(a),s=sin(a);hero.x=px+(dx*c-dz*s)*c;hero.z=pz+(dx*s+dz*c)*c;L.slide(hero,.32,px,pz);const g=L.ground(hero.x,hero.z,hero.y+.3);if(g<=hero.y+.8&&g>=hero.y-1.1)break;hero.x=px;hero.z=pz}
  }
  hero.moved=hypot(hero.x-px,hero.z-pz);hero.step(L);pas(hero)}
  trace();
  if(seuil&&hypot(hero.x-seuil.x,hero.z-seuil.z)>seuil.r+.5)seuil=null;
  viser();if(velo.etat){cible=null;if(press.ok){press.ok=false;velo.poser()}}if(frontiere())return;
  if(press.ok&&cible){const c=cible;press.ok=false;hero.elan=0;hero.face(c.x,c.z);guidage.apprendre('agir');if(c.h)lancer(causer,c.h);else act.spot(c.s)}
  P.temps+=1;act.pas?.(hero);
 }
 // Ce avec quoi on peut agir : le plus proche, devant soi.
 function viser(){
  cible=null;let low=1e9;const see=(x,z,r,o)=>{const dx=x-hero.x,dz=z-hero.z,d=hypot(dx,dz);if(d>r)return;const f=d<.5?1:(dx*cos(hero.turn)-dz*sin(hero.turn))/d,c=d-f*.6;if((f>.1||d<.9)&&c<low){low=c;cible={x,z,d,...o}}};
  for(const h of gens)if(h.parler&&h.visible&&abs(h.y-hero.y)<1.4)see(h.x,h.z,h.portee||1.9,{h,y:h.y+2.62*(h.K||h.size),type:h.veut||'parler'});
  for(const f of foule)if(f.parler&&!f.corps&&!f.dedans&&abs(f.x-hero.x)<3&&abs(f.z-hero.z)<3){const y=f.y??L.ground(f.x,f.z,3);if(abs(y-hero.y)<1.4)see(f.x,f.z,f.portee||1.9,{h:f,y:y+(f.bulle||2.62*(f.taille||(f.look.adulte?1:.82))),type:'parler'})}
  const v=velo.spot();if(v)see(v.x,v.z,v.r+.55,{s:v,y:L.ground(v.x,v.z,hero.y+1)+1.4,type:'velo'});
  for(const s of L.spots){if(s.si&&!s.si())continue;if(s.vers||s.porte){if(s!==seuil&&hypot(s.x-hero.x,s.z-hero.z)<s.r&&!s.main&&hero.moved>.01){seuil=s;act.porte(s);return}continue}if(act.spotVisible?.(s)===false)continue;see(s.x,s.z,s.r+.55,{s,y:L.ground(s.x,s.z,hero.y+1)+(s.y||1.5)+.5,type:s.type||'lire'})}
 }
 function declencher(){for(const d of act.declencheurs)if(d.lieu===L.id&&hero.x>=d.x0&&hero.x<=d.x1&&hero.z>=d.z0&&hero.z<=d.z1&&d.si(P)){lancer(d.scene);return}}
 const passer=(id,x,z,dir=-PI/2)=>lancer(function*(){yield* fade(1,14);yield* aller(id,x,z,dir);yield* wait(4);yield* fade(0,18)});
 // ── D'une zone à l'autre. Sous le voile, la destination se prépare ; si cela dure, le jongle du chargement occupe l'attente, jamais plus longtemps que le vrai travail.
 const aller=function*(id,x,z,dir){
  const t=performance.now();while(!hikari.avancer(id,skip?1e9:14,x,z)){if(!skip&&performance.now()-t>1100){loading.init([...Array(40)].map((_,i)=>['zone',()=>{if(i<39)hikari.avancer(id,8,x,z);else while(!hikari.avancer(id,1e9,x,z));}]),()=>go('aventure'),true);go('loading')}yield}
  entrer(id,x,z,dir)};
 const bout=(s,o)=>{const dx=o.x-s.x,dz=o.z-s.z;return [dx*s.nx+dz*s.nz,s.nx?dz:dx]};
 // Zone voisine préparée d'avance quand on approche d'un passage.
 let prete=null;
 function voisine(){for(const s of hikari.plans(L.id).sorties){const [d,l]=bout(s,hero);if(d>-80&&abs(l)<70&&prete!==s.vers){if(hikari.avancer(s.vers,2))prete=s.vers;return}}}
 function frontiere(){
  if(!L.def.vaste)return false;for(const s of hikari.plans(L.id).sorties){const [d,l]=bout(s,hero);if(d<-2.6||abs(l)>s.l+3)continue;
   const non=act.bloque?.(s.vers);if(non){hero.x-=s.nx*1.2;hero.z-=s.nz*1.2;hero.elan=0;hero.dir=atan2(s.nz,-s.nx);lancer(non);return true}
   lancer(franchir,s,l);return true}return false}
 // Le pas continue, la caméra accompagne, le noir passe, et l'on ressort de l'autre côté dans la même direction.
 const franchir=function*(s,l){
  const vers=s.vers,q=hikari.passage(vers,L.id),dir=hero.dir,pace=max(WALK,hero.elan),cap=atan2(-s.nz,s.nx),k=max(-q.l,min(q.l,l)),neuf=!flag('vu_'+vers);
  yield* va('hero',[hero.x+s.nx*7,hero.z+s.nz*7],{pace,wait:false});yield* wait(12);yield* fade(1,15);prete=null;
  const X=q.x-q.nx+(q.nx?0:k),Z=q.z-q.nz+(q.nx?k:0);yield* aller(vers,X,Z,cap);hero.elan=pace;
  const propre=act.reveler?.(vers);if(propre)yield* propre;else if(neuf)yield* decouvrir(vers);else nommer('zone_'+vers,null,120);
  const pas=va('hero',[X-q.nx*7,Z-q.nz*7],{pace});pas.next();yield* fade(0,neuf?14:16);yield* pas;hero.elan=pace};
 // Première visite : trois secondes de vue d'ensemble, le nom, puis la main revient.
 // Contempler un plan : une pression suffit pour passer à la suite.
 const regarder=function*(n){for(let i=0;i<n&&!skip;i++){yield;if(i>14&&press.ok)break}press.ok=false};
 const decouvrir=function*(id){const d=hikari.all[id].def.vue;flag('vu_'+id,true);if(!d)return;if(!cfg.camera){monde.suivre(L,hero,true);nommer('zone_'+id,null,190);return}cut(d[0],d[1],d[4]||46);nommer('zone_'+id,null,190);glide(d[2],d[3],d[4]||46,215,{e:k=>k});yield* fade(0,16);yield* regarder(172);yield* fade(1,12);monde.shot=null;rendre();monde.suivre(L,hero,true)};

 // ── Commandes.
 function nav(cmd,d){
  if(histo){if(cmd==='up')histo.i=min(max(0,log.length-6),histo.i+1);else if(cmd==='down')histo.i=max(0,histo.i-1);else if(cmd!=='left'&&cmd!=='right')histo=null;return}
  if(over){over.nav(cmd,d);return}
  if(ask){if(ask.age<10)return;if(cmd==='up'||cmd==='down'){ask.i=wrap(ask.i+(cmd==='up'?-1:1),ask.list.length);sound('menu')}else if(cmd==='ok'){ask.pick=ask.i;sound('go')}return}
  if(encas.ouvert){if(cmd==='back'||cmd==='pause')encas.fermer();return}
  if(cmd==='ok')press.ok=true;
  else if(scene){if(cmd==='info'&&log.length&&dial){histo={i:0};sound('menu')}else if(cmd==='reset'&&dial){opts.auto=!opts.auto;sound('menu')}}
  else if(cmd==='pause'||cmd==='back'&&d<0)act.menu();
  else if(cmd==='reset')act.carte?.();
  else if(cmd==='info')velo.appeler();
 }
 // ── Image.
 const DEHORS={fincours:[1,.84,.66],soir:[.86,.5,.46],nuit:[.13,.17,.4]};
 const NUIT=['plafond_nuit',{haut:0x10182a,bas:0x1a2840,sol:0x141c2c,n:0}];
 const near=(h,d=46)=>hypot(h.x-eye.x,h.z-eye.z)<d;
 // devant : quand un écran le montre de près (profil, sac, niveau), personne ne passe entre l'objectif et lui.
 function mondeVu(t){
  const D=L.def.heures[P.heure]||L.def.heures.matin,free=monde.shot,F=free?.p||hero;
  clearWorld();L.root.visible=true;monde.cadre(flou);monde.percer(L,hero,!free&&(!L.def.interieur||!!eye.orbit));if(L.def.vaste)hikari.fondre(L,free||veil.k>.9);const cx=lens.position.x,cz=lens.position.z;
  for(const a of L.anims){const d=hypot(a.x-cx,a.z-cz);a.o.visible=!a.o.userData.range&&d<a.far+(free?20:8);if(a.o.visible)a.fn(a.o,t)}
  const sky=monde.ciel(...(L.def.interieur&&free&&free.k>.5&&act.ambiance==='veille'?NUIT:D.ciel));sky.visible=true;sky.position.set(cx,0,cz);if(L.def.horizon)hikari.horizon(L.id,P.heure).position.set(cx,(L.def.base||0)-1,cz);
  monde.dehors.value.setRGB(...DEHORS[P.heure]||[1,1,1]);monde.uPas.value.set(hero.x,hero.y,hero.z);monde.vole(t);hero.draw(t);let made=0;const devant=over&&free&&!over.plein?hypot(hero.x-cx,hero.z-cz)+1.6:0;for(const h of gens){const loin=hypot(h.x-cx,h.z-cz),seen=loin>devant&&loin<(h.loin||44)*(free?1.9:1);if(!seen){h.hide();continue}if(!h.rig){if(made++&&veil.k<1)continue}
   // Au loin, quelqu'un d'immobile se repose un dessin sur trois : l'œil ne le voit pas, le téléphone si.
   h.draw(t,free||loin<22||h.moved>.012||(frames+(h.seed*9|0))%3===0||h.net)}
  for(const f of foule){if(f.corps){if(f.o)f.o.visible=false;continue}const loin=hypot(f.x-cx,f.z-cz),seen=loin<(f.loin||62)*(free?2:1)&&!(scene&&free&&loin<2.2);if(!seen){if(f.o)f.o.visible=false;continue}if(!f.o&&!monde.cuit(f)&&made++&&veil.k<1)continue;
   // Arrêté pour parler, il repart de là : son temps à lui a pris du retard.
   if(f.lache){f.retard=t-f.fige;f.fige=null;f.lache=false}f.vuT=f.fige??t-(f.retard||0);f.draw(f.vuT)}
  const on=free&&free.k>.5?free.l:hero,dedans=L.def.interieur;lens.userData.focus={x:on.x,y:on===hero?hero.y:L.ground(on.x,on.z,on.y),z:on.z-(dedans?2:4),w:dedans?12:free&&free.k>.5?(free.w||16):24};
  retro.fog(D.fog||0);if(world.fog){world.fog.near=60;world.fog.far=L.def.vaste?360:420}
  act.effets?.(t);navigation.dessiner(t);velo.dessiner(t);navigationOutil?.image();over?.monde?.(t);lighting.place(act.ambiance||D.light);present(world,lens);
 }
 function draw(t){
  if(decor)decor(t);else if(L)mondeVu(t);
  // Bandes noires : une scène ; plus larges et plus vives, un combat ; elles se resserrent à mesure qu'un bagarreur se rapproche.
  c=ctx;bars.h+=((scene?over||decor?0:bars.ample?112:54:56*bagarreurs.tension)-bars.h)*(bars.ample?.24:.12);if(bars.h>.5){box(0,0,1600,bars.h,ink);box(0,900-bars.h,1600,bars.h,ink)}
  if(veil.k>0){c.globalAlpha=ease(veil.k);box(0,0,1600,900,veil.c);c.globalAlpha=1}
  if(!scene&&!over&&cible&&veil.k<.3)icone(cible,t);
  if(titre)titrer();guidage.draw(t);compagnons.draw();
  progres.sante(t);sac.gagnes(t);encas.draw(t);if(over)over.draw(t);
  if(dial&&!over)parole(t);if(ask&&!over){if(ask.mot){dial=ask.mot;parole(t);dial=null}reponses(t)}
  if(hold>3&&scene){const k=min(1,hold/42);c.strokeStyle=ink;c.lineWidth=15;c.beginPath();c.arc(1510,90,26,0,7);c.stroke();c.strokeStyle=paper;c.lineWidth=7;c.beginPath();c.arc(1510,90,26,-PI/2,-PI/2+k*2*PI);c.stroke();for(const x of [-10,2])poly([1510+x,80,1510+x+11,90,1510+x,100],paper)}
  if(histo)memoire();
 }
 const outXY=(x,y,z)=>{const v=new V(x,y,z).project(lens);return [(v.x*.5+.5)*1600,(.5-v.y*.5)*900,v.z<1]};
 // Icône d'action : une bulle qui flotte, un dessin par famille. Pas de texte.
 function icone(o,t){const [x,y0,ok]=outXY(o.x,o.y,o.z);if(!ok)return;const y=y0+4*sin(t*4),r=25;disk(x,y,r+5,ink);poly([x-8,y+r,x+8,y+r,x,y+r+14],ink);disk(x,y,r,paper);
  if(o.type==='parler')for(let i=-1;i<2;i++)disk(x+i*11,y+2*sin(t*6+i),4,ink);
  else if(o.type==='bus')guidage.signe('bus',x,y,15);
  else if(o.type==='velo'){c.strokeStyle=ink;c.lineWidth=3.4;c.beginPath();for(const s of [-1,1]){c.moveTo(x+s*10+6.5,y+5);c.arc(x+s*10,y+5,6.5,0,7)}c.moveTo(x-10,y+5);c.lineTo(x-4,y-6);c.lineTo(x+7,y-6);c.lineTo(x+10,y+5);c.moveTo(x-4,y-6);c.lineTo(x,y+5);c.lineTo(x+7,y-6);c.lineTo(x+5,y-12);c.lineTo(x+11,y-12);c.stroke()}
  else if(o.type==='duel')star(x,y,13,'#ff6a3a',t);
  else if(o.type==='agir'){poly([x-3,y-13,x+3,y-13,x+3,y-3,x+13,y-3,x+13,y+3,x+3,y+3,x+3,y+13,x-3,y+13,x-3,y+3,x-13,y+3,x-13,y-3,x-3,y-3],ink)}
  else{c.strokeStyle=ink;c.lineWidth=4.5;c.beginPath();c.arc(x-3,y-3,8,0,7);c.stroke();c.beginPath();c.moveTo(x+3,y+3);c.lineTo(x+11,y+11);c.stroke()}
  zones.push({x:x-44,y:y-44,w:88,h:96,cmd:'ok'});
 }
 function titrer(){const {t,n,big,small}=titre,k=min(1,t/40,(n-t)/40);c.save();c.globalAlpha=ease(max(0,k));if(small)outlined(small,110,734,34,'#ffd98a');outlined(big,108,790,84,paper);c.restore()}
 const police=s=>c.font='600 '+s*textScale()+'px '+typeface('"Trebuchet MS", "Segoe UI", sans-serif');
 function lignes(chars,w,s){police(s);const mots=chars.join('').split(' '),out=[];let l='';for(const m of mots){const q=l?l+' '+m:m;if(l&&c.measureText(q).width>w){out.push(l);l=m}else l=q}out.push(l);return out}
 // Réplique : le nom sur sa couleur, le texte qui se déroule, rien d'autre.
 function parole(t){
  const D=dial,k=min(1,D.age/8),y=690+26*(1-k),x=190,w=1220;c.save();c.globalAlpha=k;
  poly([x+18,y,x+w+18,y,x+w-18,y+150,x-18,y+150],'rgba(18,13,32,.88)');poly([x-1,y+75,x+18,y,x+27,y,x-9,y+150,x-18,y+150],D.coul);
  if(D.nom){c.font='32px '+typeface('Impact, Haettenschweiler, sans-serif');const nw=c.measureText(D.nom).width;poly([x+42,y-26,x+84+nw,y-26,x+74+nw,y+18,x+32,y+18],D.coul);c.fillStyle='#160f26';c.textAlign='left';c.textBaseline='middle';c.fillText(D.nom,x+58,y-3)}
  D.lignes??=lignes(D.chars,w-110,36);police(36);c.textAlign='left';c.textBaseline='middle';c.fillStyle=D.nom?'#fdf6e6':'#cfe6f2';let left=floor(D.n);const top=y+(D.lignes.length>2?46:D.lignes.length>1?56:80);
  D.lignes.forEach((l,i)=>{const q=[...l];c.fillText(q.slice(0,max(0,left)).join(''),x+58,top+i*(D.lignes.length>2?38:46)*(1+.05*cfg.text));left-=q.length+1});
  if(D.n>=D.chars.length&&!opts.auto&&!D.muet)star(x+w-34,y+118+4*sin(t*6),13,D.coul,0);if(opts.auto){for(const i of [0,1])poly([x+w-50+i*13,y+108,x+w-39+i*13,y+117,x+w-50+i*13,y+126],D.coul)}
  c.restore();zones.push({x:0,y:0,w:1600,h:900,cmd:'ok'});
 }
 function reponses(t){
  const n=ask.list.length,h=74,y0=min(640,(ask.mot?650:790)-n*h);zones=[];ask.list.forEach((s,i)=>{const k=settle((ask.age-i*4)/16),on=i===ask.i,x=760+60*(1-k)-(on?16:0),y=y0+i*h;c.save();c.globalAlpha=k;
   poly([x+14,y,1500,y,1486,y+60,x,y+60],on?'#ff6a3a':'rgba(18,13,32,.9)');police(33);c.fillStyle=on?'#1a0f22':'#fdf6e6';c.textAlign='left';c.textBaseline='middle';c.fillText(s,x+42,y+31,1420-x);c.restore();zones.push({x,y:y-4,w:1500-x,h:h-4,reponse:i,cmd:'ok'})});
 }
 function memoire(){box(0,0,1600,900,'rgba(10,7,20,.93)');const n=6,from=max(0,log.length-n-histo.i),l=log.slice(from,from+n);l.forEach(([nom,mot],i)=>{const y=110+i*125;if(nom)outlined(nom,170,y,30,'#ffb84a');police(29);c.fillStyle='#fdf6e6';c.textAlign='left';c.textBaseline='middle';lignes([...mot],1220,29).slice(0,2).forEach((s,j)=>c.fillText(s,170,y+38+j*36))});if(from>0)poly([790,46,810,46,800,32],paper);if(histo.i>0)poly([790,858,810,858,800,872],paper);directions([backHelp],170)}
 // Souris et doigt : une réponse survolée devient la réponse choisie.
 const hover=z=>{if(z?.reponse!=null&&ask)ask.i=z.reponse;else over?.hover?.(z)};

 const api={step,nav,draw,hover,wait,until,fade,cut,glide,net,rendre,joue:act2,regarde,tourne,va,place,say,choix,ouvrir,nommer,lancer,passer,aller,decouvrir,regarder,entrer,peupler,suivreMoi,who,flag,txt,pas,head,shoot,garder,log,opts,police,lignes,outXY,icone,mondeVu,
  get hero(){return hero},set hero(h){hero=h},get P(){return P},set P(p){P=p},get L(){return L},get gens(){return gens},get foule(){return foule},get suite(){return suite},get scene(){return scene},get bandes(){return bars.h/54},set ample(v){bars.ample=v},get over(){return over},set over(v){over=v},get skip(){return skip},get dial(){return dial},get ask(){return ask},
  get decor(){return decor},set decor(f){decor=f},get acte(){return act},set acte(a){act=a},veil,set flou(v){flou=v},get cible(){return cible},get titre(){return titre},neuf:false,
  // Vide la scène : retour au menu principal.
  // Fin du passage accéléré : ce qui suit se joue (combat, choix).
  tenir(v=true){skip=false;hold=0;serre=v},
  quitter(){if(!hero)return;guidage.quitter();encas.poser();sac.quitter();navigation.quitter();velo.quitter();bagarreurs.lache();compagnons.quitter();meneur.arret();rencontres.finir();for(const h of every.values())h.hide();if(L)L.root.visible=false;foule.forEach(f=>{if(f.o)f.o.visible=false});for(const h of [hero,...every.values()])if(h?.rig)world.remove(h.rig.root);every.clear();heads.clear();gens=[];foule=[];suite=[];scene=dial=ask=over=decor=rail=titre=histo=null;skip=false;L=monde.here=null;monde.shot=null;log.length=0;veil.k=veil.to=1;libreCam=true;opts.auto=false}};
 return api;
})();
