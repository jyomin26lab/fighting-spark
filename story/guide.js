'use strict';
// HISTOIRE, LE GUIDAGE. Ce qui aide à s'orienter quand on marche : la boussole, l'objectif rappelé quand il change, les petites leçons et les « ! » au-dessus de ceux qui ont une quête.
// Rien ici ne décide de l'histoire : l'objectif vient d'acte1.js, les quêtes de quetes.js. Une leçon ne se donne qu'une fois (drapeau « appris_<leçon> »).
const guidage=(()=>{
 const {PI,sin,cos,atan2,hypot,min,max,abs}=Math,P=()=>recit.P,flag=(k,v)=>recit.flag(k,v),txt=(k,o)=>recit.txt(k,o),OR='#ffd23a',FEU='#ff6a3a',SUIVI='#5ad0ff',NUIT='rgba(16,11,30,.82)';

 // ── Par où passer. Chaque pièce donne sur une autre ; les quartiers se suivent dans l'ordre de la carte.
 const DONNE={chambre:'palier',palier:'foyer',foyer:'residentiel',labo_accueil:'residentiel',labo:'labo_accueil',labo_bureau:'labo_accueil',labo_recherche:'labo_accueil',essai:'labo',boutique:'centre',cafe:'centre',librairie:'centre',superette:'centre',ecole:'academie',etage:'ecole',toit:'etage',galerie:'ecole',gymnase:'academie',dojo:'academie',friche:'scolaire',festival:'centre'};
 const Z=menus.ORDRE,voisins=l=>[DONNE[l],...Object.keys(DONNE).filter(k=>DONNE[k]===l),...(Z.includes(l)?[Z[Z.indexOf(l)-1],Z[Z.indexOf(l)+1]]:[])].filter(Boolean);
 // Le lieu où passer d'abord pour aller de a à b.
 function pas1(a,b){const d={[b]:null},file=[b];for(const l of file){if(l===a)return d[a];for(const v of voisins(l))if(!(v in d)){d[v]=l;file.push(v)}}return null}
 // Le point à viser ici pour rejoindre un but {lieu,x,z} : lui-même, une porte, ou un passage (zone : le quartier où il mène).
 function cap(but){
  const L=recit.L,h=recit.hero;if(!but||!L)return null;if(L.id===but.lieu)return {x:but.x,z:but.z};const v=pas1(L.id,but.lieu);if(!v)return null;
  if(Z.includes(L.id)&&Z.includes(v)){const s=hikari.passage(L.id,v);return {x:s.x,z:s.z,zone:v}}
  // Une porte lointaine n'est pas encore bâtie : la place du bâtiment suffit.
  const s=L.spots.filter(s=>s.vers?.[0]===v).sort((a,b)=>hypot(a.x-h.x,a.z-h.z)-hypot(b.x-h.x,b.z-h.z))[0]||acte1.DEHORS[v];return {x:s.x,z:s.z};
 }

 // ── La boussole : une ligne fine, sans fond, qui tourne avec la caméra. Une seule destination : étoile or (l'histoire), losange turquoise (une quête), drapeau (un lieu choisi).
 // Le reste (maison, soins, bus, académie, laboratoire) n'apparaît que tout près, deux signes au plus.
 const DEMI=270,CHAMP=PI*.5,ecart=a=>atan2(sin(a),cos(a)),CYAN='#4fe3f0';
 const AUTOUR={residentiel:[['maison',-62,106],['labo',-104,-28]],centre:[['soin',-46,8]],academie:[['ecole',0,14]]};
 // Ces petits dessins servent aussi à la carte.
 function signe(type,x,y,r,t=0){
  const P=(l,col)=>{poly(l.map((v,i)=>i%2?y+v*r:x+v*r),col)},trait=(l,col)=>{P(l.map(v=>v*1.0),col)};
  c.save();c.lineJoin='round';c.shadowColor='rgba(12,8,26,.85)';c.shadowBlur=5;
  if(type==='histoire'){star(x,y,r*1.15,OR,.12+.08*sin(t*2))}
  else if(type==='quete'){P([0,-1.15,.85,0,0,1.15,-.85,0],'#1b2140');P([0,-.85,.6,0,0,.85,-.6,0],'#3fe0d0')}
  else if(type==='maison'){trait([-1,.05,0,-.95,1,.05,.72,.05,.72,.9,-.72,.9,-.72,.05],'#fdf6e6');P([-.2,.9,-.2,.3,.2,.3,.2,.9],'#ff8a5a')}
  else if(type==='soin'){trait([-.3,-.95,.3,-.95,.3,-.3,.95,-.3,.95,.3,.3,.3,.3,.95,-.3,.95,-.3,.3,-.95,.3,-.95,-.3,-.3,-.3],'#7af0a0')}
  else if(type==='bus'){box(x-r*.95,y-r*.75,r*1.9,r*1.3,'#5ac0ff',r*.3);box(x-r*.7,y-r*.48,r*1.4,r*.5,'#fff',r*.1);disk(x-r*.5,y+r*.62,r*.27,'#fdf6e6');disk(x+r*.5,y+r*.62,r*.27,'#fdf6e6')}
  else if(type==='ecole'){P([-1.05,-.6,-.08,-.35,-.08,.8,-1.05,.55],'#fdf6e6');P([1.05,-.6,.08,-.35,.08,.8,1.05,.55],'#dfe8ff')}
  else if(type==='labo'){P([-.28,-.95,.28,-.95,.28,-.2,.85,.85,-.85,.85,-.28,-.2],'#fdf6e6');P([-.46,.25,.46,.25,.72,.72,-.72,.72],CYAN)}
  else{P([-.62,-1,-.4,-1,-.4,1,-.62,1],'#fdf6e6');P([-.4,-.95,.85,-.5,-.4,-.05],FEU)}
  c.restore()}
 let net=0;
 // Selon le réglage : toujours là, ou seulement quand on demande de l'aide (guide appelé, objectif rappelé).
 const voir=()=>{const b=cfg.nav===1||cfg.nav===3,aide=navigation.guide||navigation.auto||annonce;return cfg.nav!==4&&(b||cfg.nav===0&&!!aide)};
 function boussole(t){
  net+=((voir()?1:0)-net)*.12;if(net<.02)return;
  const h=recit.hero,vers=-monde.eye.yaw,Y=52,X=a=>800+DEMI*ecart(a-vers)/CHAMP,bord=x=>max(0,min(1,(DEMI-abs(x-800))/90));
  c.save();const base=c.globalAlpha=net;const g=c.createLinearGradient(800-DEMI,0,800+DEMI,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.25,'rgba(255,255,255,.75)');g.addColorStop(.75,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');
  const o=c.createLinearGradient(0,Y-34,0,Y+34);o.addColorStop(0,'rgba(14,10,30,0)');o.addColorStop(.5,'rgba(14,10,30,.3)');o.addColorStop(1,'rgba(14,10,30,0)');
  poly([800-DEMI+50,Y-34,800+DEMI+18,Y-34,800+DEMI-50,Y+34,800-DEMI-18,Y+34],o);box(800-DEMI,Y+13,DEMI*2,2.5,g);
  for(let i=0;i<24;i++){const a=i*PI/12;if(abs(ecart(a-vers))>CHAMP)continue;const x=X(a);c.globalAlpha=base*bord(x);if(i%6)poly([x,Y+(i%3?7:3),x+2,Y+(i%3?7:3),x+1,Y+13,x-1,Y+13],'rgba(255,255,255,.7)');else outlined(txt('cap_'+'neso'[i/6]),x,Y-2,27,i?'#fdf6e6':CYAN,'center')}
  c.globalAlpha=base;poly([800,Y+11,807,Y+22,800,Y+19,793,Y+22],FEU);
  const b=navigation.but(),q=b&&cap(b),L=recit.L;let xb=null;
  if(q){const dx=q.x-h.x,dz=q.z-h.z,d=hypot(dx,dz),e=ecart(atan2(dx,-dz)-vers),x=xb=800+max(-DEMI,min(DEMI,DEMI*e/CHAMP)),type=b.type==='libre'?'drapeau':b.type;
   if(abs(e)>CHAMP){const s=Math.sign(e);poly([x+s*17,Y-8,x+s*28,Y,x+s*17,Y+8],b.type==='histoire'?OR:CYAN)}
   signe(type,x,Y-3,19+sin(t*3),t);
   // Le nom et la distance : seulement à l'approche, ou quand on les demande.
   const pres=!q.zone&&L.def.vaste&&d<60?min(1,(60-d)/12):0,k=max(pres,annonce||navigation.auto?1:0);loin+=((L.def.vaste?k:0)-loin)*.1;
   if(loin>.02){c.globalAlpha=base*loin;outlined(q.zone?txt('zone_'+q.zone):txt('metres',{n:max(1,Math.round(d))}),max(640,min(960,x)),Y+40,23,'#fff4d8','center')}}
  const autour=L.def.vaste?[...(AUTOUR[L.id]||[]),...(Partie.apres(P(),'route')?Object.keys(cartes.GARES).filter(g=>cartes.zoneDe(g)===L.id&&cartes.ouverte(g)).map(g=>['bus',...acte1.BUS[g].slice(0,2)]):[])].map(s=>[...s,hypot(s[1]-h.x,s[2]-h.z)]).filter(s=>s[3]<55&&s[3]>5).sort((a,z)=>a[3]-z[3]).slice(0,2):[];
  for(const [type,x,z,d] of autour){const e=ecart(atan2(x-h.x,h.z-z)-vers),X0=800+DEMI*e/CHAMP;if(abs(e)>CHAMP*.95||xb!=null&&abs(X0-xb)<34)continue;c.globalAlpha=base*bord(X0)*min(1,(55-d)/12)*.9;signe(type,X0,Y-2,13)}
  c.restore()
 }
 let loin=0;
 // ── La mini-carte, pour qui la demande dans les options : un hublot sur la vraie carte, le nord en haut.
 let hublot=0;
 function mini(t){
  hublot+=((cfg.nav===2||cfg.nav===3?1:0)-hublot)*.12;const L=recit.L,h=recit.hero;if(hublot<.02||!L.def.vaste)return;
  const V=cartesVues[L.id],i=cartes.img(L.id),[u,v]=cartes.surImage(L.id,h.x,h.z),R=88,X=128,Y=132,K=V.s>1.8?.92:1.5,at=(x,z)=>{const [a,b]=cartes.surImage(L.id,x,z);return [(a-u)*K,(b-v)*K]};
  c.save();c.globalAlpha=hublot;disk(X,Y,R+7,ink);disk(X,Y,R+4,'#fff4d8');c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip();box(X-R,Y-R,2*R,2*R,L.id==='plage'?'#3ebcc0':'#6fa04c');if(i.complete&&i.naturalWidth)c.drawImage(i,X-u*K,Y-v*K,V.w*K,V.h*K);c.restore();
  const b=navigation.but(),q=b&&cap(b);if(q){let [a,o]=at(q.x,q.z);const d=hypot(a,o),k=d>R-4?(R-4)/d:1;signe(b.type==='libre'?'drapeau':b.type,X+a*k,Y+o*k,15,t)}
  const p=(r,o)=>[X+r*Math.cos(h.dir+o),Y-r*Math.sin(h.dir+o)];poly([...p(15,0),...p(11,2.5),...p(11,-2.5)],ink);poly([...p(10,0),...p(8,2.5),...p(8,-2.5)],CYAN);c.restore()}

 // ── L'objectif, rappelé quelques secondes quand il change ou quand on reprend sa partie.
 const DUREE=240;let annonce=null,vu='',suivie='';
 function rappel(){
  const p=P(),e=recit.hero.id+p.nom+p.etape,s=p.suivie||'';if(e!==vu){vu=e;suivie=s;if(p.etape!=='libre'||!flag('appris_libre')){annonce={mot:txt(acte1.objectif(p)),col:OR,n:0};if(p.etape==='libre')flag('appris_libre',true)}}
  else if(s!==suivie){suivie=s;if(s)annonce={mot:txt('quete_'+s),col:SUIVI,n:0}}
  if(annonce&&++annonce.n>DUREE)annonce=null;
 }
 // Rappelé d'une pression : la destination du moment, en toutes lettres.
 function rappeler(){const b=navigation.voulu();annonce=b?.type==='quete'?{mot:txt('quete_'+b.id),col:SUIVI,n:0}:b&&b.type!=='histoire'?{mot:txt(b.id||'nav_libre'),col:SUIVI,n:0}:{mot:txt(acte1.objectif(P())),col:OR,n:0}}
 // Discret : petit, sur un voile léger, et vite parti.
 function voile(x,y,w){poly([x-20,y-20,x+w+20,y-20,x+w+10,y+20,x-30,y+20],'rgba(16,11,30,.5)')}
 function objectif(t){const {mot,col,n}=annonce;c.save();c.globalAlpha=settle(n/16)*min(1,(DUREE-n)/24);recit.police(23);const w=min(800,c.measureText(mot).width),x=814-w/2;voile(x-24,140,w+24);star(x-16,140,8,col,0);menus.mot(mot,x,141,23,'#fdf6e6','left',800);c.restore()}

 // ── Les leçons : une touche et un ou deux mots, au moment où ils servent. Seulement ce que le jeu ne montre pas déjà. Le geste fait, elle s'en va et ne revient plus ; fait avant elle, il la rend inutile.
 // si : le bon moment. fait : ce qui montre que c'est compris ; sinon apprendre(id) le dit. n : durée de lecture.
 const doigt=()=>lastDevice===touch.INDEX,pad=()=>lastDevice>=0,menu=()=>keyName(pad()?9:'Escape');
 let marche=0,sprint=0,signes=[];
 const dehors=()=>recit.L.def.vaste,LECONS=[
  {id:'bouger',touche:()=>doigt()?iconChar('tap'):pad()?txt('stick'):'← ↑ ↓ →',n:1e9,si:()=>true,fait:()=>marche>4},
  {id:'agir',touche:()=>pad()?touch.menu('A'):keyName('Enter'),n:1e9,si:()=>!!recit.cible},
  {id:'courir',touche:()=>keyName(cfg.binds[bindingBank(lastDevice)][fields.indexOf('special')]),n:480,si:dehors,fait:()=>sprint>40},
  {id:'appel',touche:()=>pad()?doigt()?iconChar('velo'):touch.menu('X'):keyName('KeyJ'),n:480,si:()=>dehors()&&velo.possible()&&!velo.etat},
  {id:'carte',touche:()=>pad()?touch.menu('Y'):keyName('KeyR'),n:480,si:p=>dehors()&&Partie.apres(p,'labo')},
  {id:'guide',touche:()=>keyName(cfg.binds[bindingBank(lastDevice)][fields.indexOf('ult')]),n:540,si:p=>dehors()&&navigation.possible()&&!navigation.guide},
  {id:'course',touche:()=>keyName(cfg.binds[bindingBank(lastDevice)][fields.indexOf('ult')]),n:480,si:p=>dehors()&&!!navigation.guide&&flag('appris_guide')},
  {id:'velo',touche:()=>pad()?touch.menu('A'):keyName('Enter'),n:480,si:()=>velo.etat==='roule'},
  {id:'pins',touche:menu,n:480,si:p=>dehors()&&Partie.apres(p,'route')&&Object.keys(p.pins).length>1},
  {id:'encas',touche:()=>doigt()?iconChar('encas'):keyName(cfg.binds[bindingBank(lastDevice)][fields.indexOf('grab')]),n:480,si:p=>Regles.part(p)<.6&&Regles.soins.some(k=>p.objets[k])}];
 let cours=null,repos=0;
 const apprendre=id=>{if(P()&&!flag('appris_'+id)){flag('appris_'+id,true);if(cours?.id===id&&!cours.fin)cours.fin=1}};
 function lecons(){
  const p=P();for(const l of LECONS)if(l.fait?.(p))apprendre(l.id);
  if(cours){cours.age++;if(cours.fin){if(++cours.fin>16){cours=null;repos=100}}else if(cours.age>cours.l.n)apprendre(cours.id);else if(cours.l.si(p))cours.perdu=0;else if(++cours.perdu>40){cours=null;repos=60}return}
  // Les moments graves de l'histoire se vivent sans mode d'emploi.
  if(repos>0){repos--;return}if(grave(p)||recit.titre)return;const l=LECONS.find(l=>!flag('appris_'+l.id)&&l.si(p));if(l)cours={id:l.id,l,age:0,fin:0,perdu:0}
 }
 const grave=p=>acte1.grave?acte1.grave(p):['soir','alarme','fin'].includes(p.etape);
 function lecon(){
  const {l,age,fin}=cours,mot=txt('lecon_'+l.id),touche=l.touche(),k=.72,g=(iconSplit.test(touche)?34:max(34,touche.length*12+19))*k+12;recit.police(23);const w=g+c.measureText(mot).width,x=800-w/2;
  c.save();c.globalAlpha=settle(age/16)*(1-fin/17);voile(x,830,w);c.save();c.translate(x,830);c.scale(k,k);keycap(touche,0,0);c.restore();menus.mot(mot,x+g,831,23);c.restore();
 }

 // ── « ! » : un vrai volume au-dessus de la tête, que les murs cachent comme le reste. Plus on est loin, plus il est grand.
 let formes=null,compte=0;const marques=[];
 function forme(){const b=new monde.Moule();b.lum(()=>{b.box(0,.26,-.03,.3,.62,.1,0x1a1026,{tx:1.5});b.box(0,-.03,-.03,.26,.25,.1,0x1a1026);b.box(0,.31,.05,.18,.51,.1,0xffd23a,{tx:1.6});b.box(0,.02,.05,.16,.15,.1,0xffd23a)});formes=new THREE.Group();b.mesh(formes,monde.lueur,false)}
 // Qui a une quête à proposer, relu trois fois par seconde.
 function chercher(){const p=P(),h=recit.hero;signes=grave(p)?[]:[...recit.gens,...recit.foule.filter(f=>!f.corps)].filter(q=>quetes.offre(p,q.cle||q.id)).map(q=>({q,d:hypot(q.x-h.x,q.z-h.z)}))}
 function signaler(t){
  if(!formes)forme();for(const m of marques)m.visible=false;if(recit.scene||recit.over||!P().drapeaux.prologue)return;let n=0;const e=monde.lens.position;
  for(const {q} of signes){if(q.dedans||q.visible===false||recit.cible?.h===q||q.foule&&!q.o?.visible)continue;const d=hypot(q.x-e.x,q.z-e.z);if(d>90)continue;let m=marques[n++];if(!m){m=formes.clone();marques.push(m);world.add(m)}
   const s=1+max(0,d-12)*.04;m.visible=true;m.position.set(q.x,(q.y??recit.L.ground(q.x,q.z,3))+(q.bulle?q.bulle:2.45*(q.K||q.size||q.taille||(q.look?.adulte?1:.82)))+.08*sin(t*3+q.x),q.z);m.rotation.y=atan2(e.x-q.x,e.z-q.z)+.25*sin(t*1.6);m.scale.setScalar(s)}
 }

 // ── À chaque pas du joueur, puis à l'image.
 function pas(h){marche+=h.moved;sprint=h.moved>.05&&story.entree?.sprint?sprint+1:sprint;if(compte--<=0){compte=20;chercher()}rappel();lecons()}
 function draw(t){if(encas.ouvert||recit.scene||recit.over||recit.decor||recit.veil.k>.3||!recit.L||!P()?.drapeaux.prologue)return;boussole(t);mini(t);if(annonce)objectif(t);if(cours)lecon()}
 const quitter=()=>{for(const m of marques)m.visible=false;cours=annonce=null;vu='';marche=sprint=repos=compte=0;signes=[]};
 return {grave,cap,pas1,rappeler,signe,pas,draw,signaler,apprendre,quitter,LECONS,FEU,SUIVI,get cours(){return cours},get annonce(){return annonce},get signes(){return signes},DONNE};
})();
