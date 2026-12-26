'use strict';
// HISTOIRE, LE GUIDAGE. Ce qui aide à s'orienter quand on marche : la boussole, l'objectif rappelé quand il change, les petites leçons et les « ! » au-dessus de ceux qui ont une quête.
// Rien ici ne décide de l'histoire : l'objectif vient d'acte1.js, les quêtes de quetes.js. Une leçon ne se donne qu'une fois (drapeau « appris_<leçon> »).
const guidage=(()=>{
 const {PI,sin,cos,atan2,hypot,min,max,abs}=Math,P=()=>recit.P,flag=(k,v)=>recit.flag(k,v),txt=(k,o)=>recit.txt(k,o),OR='#ffd23a',FEU='#ff6a3a',SUIVI='#5ad0ff',NUIT='rgba(16,11,30,.82)';

 // ── Par où passer. Chaque pièce donne sur une autre ; les quartiers se suivent dans l'ordre de la carte.
 const DONNE={chambre:'palier',palier:'foyer',foyer:'residentiel',labo_accueil:'residentiel',labo:'labo_accueil',labo_bureau:'labo_accueil',labo_recherche:'labo_accueil',essai:'labo',boutique:'centre',cafe:'centre',librairie:'centre',superette:'centre',ecole:'academie',etage:'ecole',toit:'etage',gymnase:'academie',dojo:'academie'};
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
 const buts=()=>{const q=quetes.cible(P());return [[q&&{lieu:q.zone,x:q.x,z:q.z},SUIVI],[acte1.but(P()),FEU]]};

 // ── La boussole : elle tourne avec la caméra. Étoile orange, l'histoire ; étoile bleue, la quête suivie. Hors du champ, l'étoile attend au bord, avec une flèche.
 const DEMI=244,CHAMP=PI*.45,ecart=a=>atan2(sin(a),cos(a));
 function boussole(t){
  const h=recit.hero,vers=-monde.eye.yaw,Y=62,X=a=>800+DEMI*ecart(a-vers)/CHAMP,lecon=cours?.id==='boussole';
  poly([540,38,1076,38,1060,86,524,86],NUIT);poly([524,38,540,38,524,86,508,86],FEU);poly([1076,38,1092,38,1076,86,1060,86],FEU);
  for(let i=0;i<24;i++){const a=i*PI/12,x=X(a),d=abs(x-800);if(d>DEMI||abs(ecart(a-vers))>CHAMP)continue;c.globalAlpha=min(1,(DEMI-d)/50);if(i%6)box(x-1.5,i%3?70:64,3,i%3?9:15,'#8f84ac');else menus.mot(txt('cap_'+'neso'[i/6]),x,Y+2,27,i?'#e0d6f0':OR,'center')}c.globalAlpha=1;
  for(const [but,col] of buts()){const q=cap(but);if(!q)continue;const dx=q.x-h.x,dz=q.z-h.z,e=ecart(atan2(dx,-dz)-vers),x=800+max(-DEMI,min(DEMI,DEMI*e/CHAMP)),r=(col===FEU?17:14)+(lecon&&col===FEU?5*abs(sin(t*4)):sin(t*3));
   if(abs(e)>CHAMP){const s=Math.sign(e);poly([x+s*20,Y-9,x+s*34,Y,x+s*20,Y+9],col)}star(x,Y,r,col,0);
   if(recit.L.def.vaste){const m=q.zone?txt('zone_'+q.zone):txt('metres',{n:max(1,Math.round(hypot(dx,dz)))});if(col===FEU||abs(x-dernier)>150)outlined(m,max(620,min(980,x)),106,22,col===FEU?'#ffd8c0':'#c8f0ff','center')}if(col===SUIVI)dernier=x}
 }
 let dernier=-999;

 // ── L'objectif, rappelé quelques secondes quand il change ou quand on reprend sa partie.
 let annonce=null,vu='',suivie='';
 function rappel(){
  const p=P(),e=recit.hero.id+p.nom+p.etape,s=p.suivie||'';if(e!==vu){vu=e;suivie=s;if(p.etape!=='libre'||!flag('appris_libre')){annonce={mot:txt(acte1.objectif(p)),col:FEU,n:0};if(p.etape==='libre')flag('appris_libre',true)}}
  else if(s!==suivie){suivie=s;if(s)annonce={mot:txt('quete_'+s),col:SUIVI,n:0}}
  if(annonce&&++annonce.n>360)annonce=null;
 }
 function objectif(t){const {mot,col,n}=annonce,k=settle(n/16)*min(1,(360-n)/24);c.save();c.globalAlpha=k;recit.police(29);const w=min(900,c.measureText(mot).width),x=800-w/2,y=134-24*(1-settle(n/16));poly([x-52,y,x+w+34,y,x+w+18,y+52,x-68,y+52],NUIT);poly([x-68,y+52,x-52,y,x-44,y,x-60,y+52],col);star(x-24,y+26,13,col,t*.6);menus.mot(mot,x,y+27,29,'#fdf6e6','left',900);c.restore()}

 // ── Les leçons. Une à la fois, au moment où elle sert ; le geste fait, elle s'en va et ne revient plus. Le même geste fait avant elle la rend inutile.
 // touche : ce qui se dessine devant la phrase. si : le bon moment. fait : ce qui montre que c'est compris ; sinon apprendre(id) le dit. n : durée de lecture.
 const doigt=()=>lastDevice===touch.INDEX,pad=()=>lastDevice>=0,TOUCHES={
  bouger:()=>doigt()?iconChar('tap'):pad()?txt('stick'):'← ↑ ↓ →',agir:()=>pad()?touch.menu('A'):keyName('Enter'),carte:()=>pad()?touch.menu('Y'):keyName('KeyR'),menu:()=>keyName(pad()?9:'Escape'),sprint:()=>keyName(cfg.binds[bindingBank(lastDevice)][fields.indexOf('special')])};
 let marche=0,sprint=0,signes=[];
 const dehors=()=>recit.L.def.vaste,LECONS=[
  {id:'bouger',touche:'bouger',n:1e9,si:()=>true,fait:()=>marche>4},
  {id:'agir',touche:'agir',n:1e9,si:()=>!!recit.cible},
  {id:'boussole',etoile:FEU,n:480,si:p=>marche>4&&!!acte1.but(p)},
  {id:'courir',touche:'sprint',n:900,si:dehors,fait:()=>sprint>40},
  {id:'carte',touche:'carte',n:900,si:p=>dehors()&&Partie.apres(p,'labo')},
  {id:'ballon',etoile:FEU,n:480,si:p=>p.etape==='ren'&&recit.L.id==='parc',fait:p=>Partie.apres(p,'mei')},
  {id:'pins',touche:'menu',n:900,si:p=>dehors()&&Partie.apres(p,'route')&&Object.keys(p.pins).length>1},
  {id:'quete',signe:true,n:480,si:()=>signes.some(s=>s.d<20)},
  {id:'suivre',touche:'menu',n:900,si:p=>dehors()&&Object.keys(quetes.QUETES).some(k=>quetes.etat(p,k)==='cours'),fait:p=>!!p.suivie},
  {id:'soin',touche:'menu',n:900,si:p=>Regles.part(p)<.6&&Regles.soins.some(k=>p.objets[k])},
  {id:'bus',touche:'carte',n:900,si:p=>p.etape==='journee'&&dehors()},
  {id:'coachs',etoile:OR,n:480,si:p=>p.etape==='journee'&&recit.L.id==='academie'},
  {id:'dormir',etoile:OR,n:480,si:p=>p.etape==='libre'}];
 let cours=null,repos=0;
 const apprendre=id=>{if(P()&&!flag('appris_'+id)){flag('appris_'+id,true);if(cours?.id===id&&!cours.fin)cours.fin=1}};
 function lecons(){
  const p=P();for(const l of LECONS)if(l.fait?.(p))apprendre(l.id);
  if(cours){cours.age++;if(cours.fin){if(++cours.fin>34){cours=null;repos=100}}else if(cours.age>cours.l.n)apprendre(cours.id);else if(cours.l.si(p))cours.perdu=0;else if(++cours.perdu>40){cours=null;repos=60}return}
  // Les moments graves de l'histoire se vivent sans mode d'emploi.
  if(repos>0){repos--;return}if(grave(p)||recit.titre)return;const l=LECONS.find(l=>!flag('appris_'+l.id)&&l.si(p));if(l){cours={id:l.id,l,age:0,fin:0,perdu:0};sound('menu')}
 }
 const grave=p=>['soir','alarme','fin'].includes(p.etape);
 function lecon(t){
  const {l,age,fin}=cours,k=settle(age/16)*(fin?max(0,1-(fin-18)/16):1),L=recit.lignes([...txt('lecon_'+l.id)],690,30),touche=l.touche&&TOUCHES[l.touche](),g=touche?iconSplit.test(touche)?34:max(34,touche.length*12+19):40,w=max(...L.map(s=>c.measureText(s).width)),W=g+24+w,x=800-W/2,H=44+L.length*38,y=798-H+24*(1-settle(age/16));
  c.save();c.globalAlpha=min(1,k);poly([x-22,y,x+W+42,y,x+W+22,y+H,x-42,y+H],NUIT);poly([x-42,y+H,x-22,y,x-12,y,x-32,y+H],fin?'#8ae08a':OR);
  const Y=y+H/2;if(fin)star(x+g/2,Y,17+8*sin(min(1,fin/18)*PI),'#8ae08a',0);else if(touche)keycap(touche,x,Y);else if(l.signe)poly([x+13,Y-22,x+27,Y-22,x+24,Y+6,x+16,Y+6],OR),disk(x+20,Y+16,5,OR);else star(x+20,Y,18+2*sin(t*4),l.etoile,0);
  L.forEach((s,i)=>menus.mot(s,x+g+24,Y+(i-(L.length-1)/2)*38+1,30));c.restore();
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
 function draw(t){if(recit.scene||recit.over||recit.decor||recit.veil.k>.3||!recit.L||!P()?.drapeaux.prologue)return;boussole(t);if(annonce)objectif(t);if(cours)lecon(t)}
 const quitter=()=>{for(const m of marques)m.visible=false;cours=annonce=null;vu='';marche=sprint=repos=compte=0;signes=[]};
 return {cap,pas1,pas,draw,signaler,apprendre,quitter,LECONS,FEU,SUIVI,get cours(){return cours},get annonce(){return annonce},get signes(){return signes},DONNE};
})();
