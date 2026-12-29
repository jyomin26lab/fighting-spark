'use strict';
// CHOC : la mise en scène des coups. Chaque athlète a sa recette, une liste de couches dessinées par encre.js ; la puissance du coup décide
// lesquelles jouent. Rythme commun, en images : 0 contact, 1-2 éclat, 2-5 expansion, 4-9 étincelles, 6-12 onde, 10-20 usure, 15-30 derniers traits.
// Tout se déduit de l'âge de l'événement : ce fichier ne touche ni aux dégâts, ni aux zones, ni au rythme du combat.
const choc=(()=>{
 const {sin,cos,PI,abs,min,max,atan2,floor,round,sqrt,hypot}=Math,TAU=PI*2,E=encre,{forme,aiguille,goutte,lueur,noyau,cercle,ruban,eclair,rand,S,acc:accent,DUST,CRAIE,BLUE}=E,{LUMIERE,ENCRE,ADD,MATIERE,VERRE}=S;
 const pas=(t,a,b)=>clamp((t-a)/(b-a),0,1),expo=t=>t>=1?1:1-2**(-9*t),doux=t=>t*t*(3-2*t);
 // ── Réglages de VFX STUDIO : par athlète et par coup, « * » pour tous ses coups. Une recette sans réglage garde ces valeurs.
 const COUCHES=['coeur','etoile','encre','etincelles','onde','residu','element','trainee'],CLE='hors-cadre-vfx';
 const neutre=()=>({taille:1,duree:1,lumiere:1,quantite:1,longueur:1,teinte:'',variante:-1,sans:[]}),BORNES={taille:[.4,2],duree:[.5,2],lumiere:[0,2],quantite:[0,2],longueur:[0,2]};
 // Relus du navigateur ou d'un fichier : tout ce qui n'est pas un réglage connu et borné est ignoré.
 function propre(brut){
  const out={};if(!brut||typeof brut!=='object')return out;
  for(const [k,r] of Object.entries(brut)){
   if(!/^\d{1,2}\/[\w*]+$/.test(k)||!r||typeof r!=='object')continue;const n=neutre();
   for(const [c,[lo,hi]] of Object.entries(BORNES))if(Number.isFinite(r[c]))n[c]=clamp(r[c],lo,hi);
   if(/^#[0-9a-f]{6}$/i.test(r.teinte))n.teinte=r.teinte;if([0,1,2,3].includes(r.variante))n.variante=r.variante;if(Array.isArray(r.sans))n.sans=COUCHES.filter(c=>r.sans.includes(c));out[k]=n;
  }
  return out;
 }
 let reglages={};try{reglages=propre(JSON.parse(localStorage.getItem(CLE)))}catch{}
 // Avant Venus, CHIMÈRE-09 portait le numéro 9 : ses réglages la suivent au numéro 10, une seule fois.
 try{if(!localStorage.getItem(CLE+'-dix')){for(const k of Object.keys(reglages))if(k.startsWith('9/')){reglages['10'+k.slice(1)]=reglages[k];delete reglages[k]}localStorage.setItem(CLE+'-dix','1');localStorage.setItem(CLE,JSON.stringify(reglages))}}catch{}
 // Avec Alessia, il passe au numéro 11.
 try{if(!localStorage.getItem(CLE+'-onze')){for(const k of Object.keys(reglages))if(k.startsWith('10/')){reglages['11'+k.slice(2)]=reglages[k];delete reglages[k]}localStorage.setItem(CLE+'-onze','1');localStorage.setItem(CLE,JSON.stringify(reglages))}}catch{}
 const ranger=()=>{try{localStorage.setItem(CLE,JSON.stringify(reglages))}catch{}};
 const NEUTRE=neutre();let essai=null; // essai : réglages en cours dans le studio, prioritaires et jamais enregistrés d'eux-mêmes
 const reglage=(id,key)=>essai?.id===id?essai:reglages[id+'/'+key]||reglages[id+'/*']||NEUTRE;

 // ── Puissance : 1 petit coup, 2 coup normal, 3 coup fort, 4 smash chargé, 5 critique, 6 ultime et KO.
 function niveau(e){
  if(e.type==='finish')return 6;
  // Rafale : des touches légères. Un coup fort en deux ou trois temps garde un premier contact qui se voit.
  if(e.impact&&e.impact<e.of)return e.of<=3&&e.key?.startsWith('heavy')?2:1;
  const n=e.famille==='critique'?5:e.charge>=.25&&e.key?.startsWith('heavy')?4:e.famille==='lourd'||e.famille==='special'&&e.intensite>=.24||e.pointe?3:e.intensite>=.13||e.famille==='special'?2:1;
  return e.impact?max(3,n):n;
 }
 const TAILLE=[0,1.45,2.05,3,4.1,4.9,6.4];

 // ── Recettes. Une couche : [couche, forme, largeur, options]. Largeur et décalages en parts de la taille du coup.
 //  n, m : puissances minimale et maximale • a, p, d, f : début, plein, début d'usure, fin (images) • x, y : décalage le long et en travers du coup
 //  r : angle • droit : ne tourne pas avec le coup • h : hauteur / largeur • g : croissance • pal : 'a' seconde couleur, ou un numéro
 //  s : style • z : profondeur • creux : s'use par le cœur • trace : [axe, images] pour une forme qui se dessine.
 const c=(couche,nom,w,o={})=>({couche,nom,w,n:1,m:6,a:0,p:2,d:3,f:9,x:0,y:0,r:0,h:1,g:.12,pal:0,s:LUMIERE,z:1.4,...o});
 const jet=(couche,sorte,nb,o={})=>({couche,sorte,nb,n:1,m:6,a:1,f:10,ouv:1.1,long:.5,ep:.05,v:1,pal:0,z:1.5,...o});
 const communes=nom=>[c('coeur',nom,.62,{f:3,d:2,p:1,gain:2,contour:0,z:1.6})];
 const RECETTES=[
  // NAËL : la foudre. Lame d'éclair en travers, couronne brisée d'aiguilles, encre déchirée, étincelles d'or.
  [[c('coeur','etoile-coup',.8,{f:4,d:2,p:1,gain:2.2,z:1.62}),c('encre','encre-dechire',1.25,{n:3,a:1,p:3,d:5,f:13,x:.1,s:ENCRE,z:1.2,r:.12}),c('encre','encre-griffe',1.05,{n:4,a:2,p:4,d:6,f:14,s:ENCRE,z:1.22,r:-.5}),
    c('etoile','foudre-etoile',1.05,{n:2,f:8,d:4,g:.25,gain:1.6,creux:1}),jet('element','eclair',1,{n:2,a:0,f:9,long:1.5,ep:.075,ouv:.35}),jet('element','eclair',3,{n:4,a:2,f:13,long:1,ep:.045,ouv:2.6}),
    c('onde','onde-foudre',1.25,{n:3,a:3,p:8,d:8,f:15,g:.45,gain:1.3,creux:1}),jet('etincelles','aiguilles',9,{pal:'a',long:.55,ouv:1.3}),c('residu','foudre-fissure',.9,{n:4,a:7,p:9,d:12,f:22,x:.35,s:ADD,alpha:.8})],
   [c('coeur','etoile-coup',.95,{f:4,d:2,p:1,gain:2.2,z:1.62}),jet('element','eclair',2,{n:1,a:0,f:9,long:1.9,ep:.08,ouv:.5}),c('encre','encre-eclat',1.5,{n:3,a:1,p:3,d:4,f:12,s:ENCRE,z:1.2}),jet('etincelles','aiguilles',14,{pal:'a',long:.7,ouv:.8})],
   [c('coeur','spark',.9,{f:4,d:2,p:1,gain:2,z:1.62}),c('onde','onde-foudre',1.5,{n:2,a:1,p:5,d:6,f:14,g:.4,gain:1.6,creux:1}),c('onde','onde-foudre',.8,{n:3,a:3,p:7,d:7,f:14,g:.5,r:2.2,pal:'a',creux:1}),c('encre','encre-griffe',1.35,{n:3,a:1,p:3,d:5,f:12,s:ENCRE,z:1.2}),jet('etincelles','aiguilles',10,{ouv:6.2,long:.45})],
   [c('coeur','etoile-lourde',.8,{f:4,d:2,p:1,gain:1.8,z:1.6}),c('element','eclair-fourche',1.5,{n:2,f:10,d:5,x:.55,trace:[0,3],gain:1.6}),c('element','foudre-fissure',1.4,{n:3,a:2,p:5,d:8,f:18,x:.5,trace:[0,4]}),c('encre','encre-gerbe',1.5,{n:3,a:1,p:3,d:5,f:13,x:.45,s:ENCRE,z:1.2}),c('onde','onde-foudre',1.05,{n:4,a:3,p:8,d:8,f:15,g:.5,gain:1.3,creux:1}),jet('etincelles','aiguilles',10,{pal:'a',long:.6})]],
  // AYA : l'eau tenue. La vague se referme, l'écume se déchire, les gouttes tombent en arc.
  [[c('coeur','etoile-jab',.75,{f:3,d:2,p:1,gain:1.6,z:1.6}),c('encre','encre-gerbe',1.15,{n:3,a:1,p:3,d:5,f:13,x:.25,s:ENCRE,z:1.2}),c('etoile','gerbe-eau',1,{f:9,d:4,x:.32,y:.22,r:-.45,g:.2}),c('element','vague',1.15,{n:3,a:2,p:6,d:9,f:18,x:.15,y:.12,droit:1,g:.15,trace:[2,4]}),
    c('onde','tourbillon',1.35,{n:4,a:3,p:9,d:8,f:17,g:.4,tour:.09,creux:1}),c('onde','onde-pinceau',1.2,{n:3,m:3,a:3,p:9,d:7,f:14,g:.4,creux:1}),jet('etincelles','gouttes',7,{a:1,f:17,ouv:1.6,long:.3,ep:.1,v:1.1})],
   [c('coeur','etoile-jab',.7,{f:3,d:2,p:1,gain:1.6,z:1.6}),c('etoile','croissant',1.35,{f:11,d:4,x:.1,g:.15,trace:[2,3],gain:1.2}),c('encre','encre-dechire',1.2,{n:3,a:1,p:3,d:5,f:13,s:ENCRE}),c('element','ruban-eau',1.35,{n:2,a:2,p:6,d:7,f:16,x:.7,r:.15,g:.25,h:.8}),c('element','tourbillon',1.25,{n:3,a:1,p:6,d:7,f:16,g:.3,tour:.12,creux:1}),jet('etincelles','gouttes',9,{a:1,f:18,ouv:2.6,long:.3,ep:.1,v:1.1})]],
  // TÉO : l'air. Un croissant de frappe, des lames obliques, une spirale de pression dans l'axe du tir.
  [[c('coeur','etoile-jab',.75,{f:3,d:2,p:1,gain:1.8,z:1.6}),c('etoile','etoile-pied',1.15,{f:8,d:3,x:.12,g:.22,gain:1.2}),c('encre','encre-griffe',1.1,{n:3,a:1,p:3,d:5,f:12,r:-.6,s:ENCRE,z:1.2}),c('element','lame-vent',1.05,{n:2,a:2,p:5,d:5,f:12,x:.45,y:.22,r:.22,g:.5,h:.6}),c('element','lame-vent',.8,{n:3,a:3,p:6,d:6,f:13,x:.5,y:-.25,r:-.28,g:.6,h:.6,pal:'a'}),
    c('element','spirale-vent',1.4,{n:4,a:2,p:6,d:7,f:15,x:.65,g:.35,h:.75,trace:[0,4]}),c('onde','tourne-ballon',1.2,{n:3,a:3,p:8,d:7,f:14,g:.45,tour:.12,creux:1}),jet('etincelles','aiguilles',7,{ouv:.7,long:.8,ep:.032})],
   [c('coeur','spark',.8,{f:3,d:2,p:1,gain:1.8,z:1.6}),c('etoile','cone-pression',1.6,{f:9,d:3,x:.55,g:.3,trace:[0,2],gain:1.3}),c('encre','encre-gerbe',1.2,{n:3,a:1,p:3,d:5,f:12,x:.35,s:ENCRE}),c('element','spirale-vent',1.25,{n:3,a:1,p:5,d:6,f:14,x:.5,g:.4,h:.8,trace:[0,3]}),c('onde','tourne-ballon',1.4,{n:2,a:2,p:7,d:6,f:13,g:.4,tour:.14,creux:1}),jet('etincelles','aiguilles',8,{ouv:.4,long:1,ep:.03})]],
  // MALO : la masse. L'encre épaisse, la roche qui part, le sol qui casse, la poussière lourde.
  [[c('coeur','etoile-lourde',.85,{f:5,d:3,p:1,gain:1.8,z:1.6}),c('encre','encre-eclat',1.4,{n:2,a:1,p:3,d:6,f:15,s:ENCRE,z:1.15,g:.15}),c('etoile','etoile-coup',1.1,{f:8,d:4,g:.1,creux:1}),c('element','rochers',1.05,{n:3,a:2,p:7,d:15,f:24,x:.45,y:.2,g:.55,r:-.2,pal:'a',s:MATIERE}),
    c('onde','onde-pression',1.15,{n:4,a:3,p:9,d:7,f:14,x:.35,g:.4}),jet('sol','fissure',1,{n:3,a:1,f:30}),jet('sol','poussiere',2,{n:3,a:3,f:26}),c('residu','nuage-rupture',1.35,{n:4,a:5,p:12,d:11,f:26,g:.35,pal:DUST,s:MATIERE,z:-.6,creux:1}),jet('etincelles','eclats',7,{a:1,f:22,ouv:1.7,long:.24,v:1.1,pal:'a'}),jet('etincelles','aiguilles',6,{ouv:1.1,long:.5,ep:.07})],
   [c('coeur','etoile-lourde',1.1,{f:5,d:3,p:1,gain:1.7,z:1.6}),c('encre','encre-dechire',1.7,{n:2,a:1,p:3,d:6,f:15,s:ENCRE,z:1.15}),jet('sol','pics',2,{n:3,a:1,f:26}),jet('etincelles','eclats',12,{a:1,f:24,ouv:2.4,long:.3,v:1.2,pal:'a'}),jet('sol','poussiere',2,{n:3,a:3,f:26})],
   [c('coeur','etoile-coup',.9,{f:4,d:3,p:1,gain:1.8,z:1.6}),c('onde','onde-pression',1.5,{n:3,a:1,p:7,d:6,f:14,x:.3,g:.5}),c('encre','encre-eclat',1.2,{n:2,a:1,p:3,d:6,f:14,s:ENCRE,z:1.15}),c('residu','nuage-rupture',1.6,{n:3,a:3,p:10,d:10,f:26,g:.4,pal:DUST,s:MATIERE,creux:1}),jet('etincelles','aiguilles',10,{ouv:.9,long:.7,ep:.08})],
   [c('coeur','etoile-lourde',.8,{f:4,d:3,p:1,gain:1.8,z:1.6}),c('element','rochers',1.7,{n:2,a:1,p:6,d:14,f:24,x:.5,g:.5,pal:'a',s:MATIERE}),jet('sol','fissure',1,{n:2,a:1,f:30}),c('encre','encre-gerbe',1.4,{n:3,a:1,p:3,d:6,f:14,x:.4,s:ENCRE,z:1.15}),jet('sol','poussiere',2,{n:3,a:3,f:26})]],
  // YARA : la danse du feu. La gerbe suit la jambe, la couronne tourne, les braises filent dans le sens du coup.
  [[c('coeur','etoile-jab',.8,{f:3,d:2,p:1,gain:1.8,z:1.6}),c('encre','encre-gerbe',1.2,{n:3,a:1,p:3,d:5,f:13,x:.35,s:ENCRE,z:1.2}),c('etoile','flamme-gerbe',1.15,{f:12,d:5,x:.38,y:.18,r:-.42,g:.25,gain:1.2}),c('element','flamme-couronne',1.35,{n:3,a:1,p:5,d:7,f:16,g:.25,trace:[2,4],gain:1.2}),c('element','flamme-ruban',1.2,{n:4,a:3,p:7,d:9,f:19,x:.75,y:-.12,g:.3,h:.7}),
    c('residu','flamme-langue',.7,{n:3,a:7,p:11,d:12,f:24,y:.35,droit:1,g:.3}),jet('etincelles','braises',8,{a:2,f:22,ouv:1.2,long:.34})],
   [c('coeur','etoile-coup',.8,{f:4,d:2,p:1,gain:1.8,z:1.6}),c('element','flamme-couronne',1.7,{n:2,a:0,p:5,d:6,f:16,g:.2,trace:[2,5],gain:1.3}),c('element','flamme-couronne',1.1,{n:3,a:2,p:6,d:7,f:16,g:.25,r:2.6,trace:[2,5],pal:'a'}),jet('etincelles','braises',12,{a:2,f:22,ouv:2.4,long:.32})],
   [c('coeur','etoile-lourde',.8,{f:4,d:2,p:1,gain:1.6,z:1.6}),c('etoile','flamme-ruban',1.8,{f:14,d:5,x:.6,g:.3,h:.8,trace:[0,3],gain:1.3}),c('encre','encre-griffe',1.4,{n:3,a:1,p:3,d:5,f:12,s:ENCRE,z:1.2}),jet('etincelles','braises',10,{a:2,f:22,ouv:.7,long:.4})],
   [c('coeur','spark',.8,{f:4,d:2,p:1,gain:1.8,z:1.6}),c('etoile','flamme-langue',1.4,{f:16,d:6,y:.35,droit:1,g:.3,gain:1.2}),c('element','flamme-gerbe',1,{n:3,a:2,p:6,d:7,f:15,x:.3,r:-.4}),c('encre','encre-eclat',1.1,{n:3,a:1,p:3,d:5,f:12,s:ENCRE,z:1.2}),jet('etincelles','braises',12,{a:2,f:24,ouv:3,long:.3})]],
  // LIN : le trait juste. Très peu de surface, deux coups de pinceau croisés, l'espace qui se fend, le sceau qui casse.
  [[c('coeur','spark',.8,{f:4,d:2,p:1,gain:2.2,z:1.62,r:.3}),c('etoile','trait-croix',1.05,{f:8,d:4,g:.05,gain:1.4,trace:[0,2]}),c('encre','trait-croix',1.45,{devant:5,n:2,a:1,p:3,d:7,f:15,s:ENCRE,z:1.25,g:.03,r:.1,trace:[0,3]}),c('element','fracture',.85,{n:3,a:2,p:4,d:7,f:15,g:.12,s:VERRE,z:1.3,creux:1}),
    c('element','sceau-brise',1.15,{n:4,a:3,p:6,d:9,f:20,g:.35,z:1.1,tour:.015}),jet('etincelles','verre',6,{a:1,f:15,ouv:5.8,long:.3,v:.8}),jet('etincelles','aiguilles',4,{n:3,ouv:.25,long:1.1,ep:.03})],
   [c('coeur','spark',.75,{f:4,d:2,p:1,gain:2.2,z:1.62}),c('etoile','entaille',1.7,{f:9,d:4,r:.7,g:.06,gain:1.5,trace:[0,2],h:.8}),c('encre','encre-griffe',1.5,{n:2,a:1,p:3,d:7,f:15,s:ENCRE,r:-.8,trace:[0,3]}),c('element','sceau',1.1,{n:3,a:2,p:5,d:8,f:17,g:.2,tour:.02}),c('element','fracture',1.2,{n:4,a:3,p:5,d:8,f:16,g:.12,s:VERRE,creux:1}),jet('etincelles','verre',8,{a:1,f:15,ouv:1.4,long:.3,v:.9})]],
  // ARUN : la soudure. Gerbe d'étincelles à tête lourde, long trait horizontal, griffes, puis le tigre pour les grands coups.
  [[c('coeur','etoile-coup',.8,{f:4,d:2,p:1,gain:2.2,z:1.62}),c('etoile','lame',1.9,{n:2,f:7,d:3,droit:1,h:.5,g:.2,pal:'a',gain:1.8}),c('encre','encre-griffe',1.15,{n:3,a:1,p:3,d:6,f:13,s:ENCRE,z:1.2,r:-.2}),c('element','griffures',1.1,{n:3,a:1,p:3,d:6,f:14,g:.1,trace:[1,3],gain:1.3}),c('element','tigre',1.3,{n:4,a:3,p:7,d:10,f:20,x:.35,y:.25,droit:1,g:.25,z:-.6}),
    c('onde','onde-pression',1,{n:4,a:4,p:9,d:7,f:14,x:.55,g:.5,s:ADD}),jet('etincelles','soudure',12,{a:0,f:12,ouv:1.9,long:.55,ep:.09,pal:'a'}),c('residu','flamme-doree',.75,{n:3,a:8,p:12,d:12,f:23,y:.25,droit:1,s:ADD,alpha:.7})],
   [c('coeur','etoile-coup',.8,{f:4,d:2,p:1,gain:2.2,z:1.62}),c('etoile','poing-esprit',1.3,{n:2,f:11,d:4,x:.35,g:.2,trace:[0,2],gain:1.3}),c('encre','encre-eclat',1.25,{n:3,a:1,p:3,d:6,f:13,s:ENCRE}),c('element','griffures',1.25,{n:3,a:2,p:4,d:7,f:15,r:.5,g:.1,trace:[1,3],gain:1.3}),c('element','flamme-doree',1.3,{n:4,a:3,p:8,d:10,f:21,y:.3,droit:1,g:.25}),jet('etincelles','soudure',14,{a:0,f:12,ouv:1.3,long:.65,ep:.09,pal:'a'})]],
  // MAKO : le grand fond. Mâchoires qui claquent, gerbe asymétrique sombre, bulles qui remontent, requin pour les grands coups.
  [[c('coeur','etoile-jab',.75,{f:3,d:2,p:1,gain:1.6,z:1.6}),c('etoile','gerbe-eau',.95,{f:10,d:4,x:.3,y:.3,r:-.2,g:.25}),c('element','machoires',1,{n:2,a:0,p:2,d:5,f:11,g:-.15,creux:1,ferme:4,z:1.55}),c('encre','encre-dechire',1.2,{n:3,a:1,p:3,d:5,f:13,s:ENCRE,z:1.2}),c('element','requin',1.7,{n:4,a:2,p:6,d:10,f:20,x:.25,y:.1,droit:1,g:.25,z:-.6}),
    c('element','ruban-eau',1.2,{n:3,a:3,p:7,d:7,f:16,x:.6,y:-.2,g:.35,h:.8}),c('residu','bulles',.7,{n:2,a:6,p:14,d:16,f:28,y:.35,droit:1,g:.6,contour:.6}),jet('etincelles','gouttes',6,{a:1,f:17,ouv:1.1,long:.34,ep:.09,v:1.2})],
   [c('coeur','etoile-jab',.75,{f:3,d:2,p:1,gain:1.6,z:1.6}),c('etoile','ruban-eau',1.5,{f:11,d:4,x:.4,g:.25,h:.85,trace:[0,2]}),c('encre','encre-gerbe',1.3,{n:3,a:1,p:3,d:5,f:13,x:.35,s:ENCRE}),c('element','aileron',1.15,{n:2,a:1,p:4,d:7,f:15,x:.35,y:.1,droit:1,g:.2,trace:[1,3]}),c('element','gerbe-eau',1.3,{n:3,a:2,p:6,d:7,f:16,x:.4,y:.4,r:-.1,g:.3}),c('residu','bulles',.8,{n:2,a:6,p:14,d:16,f:28,y:.35,droit:1,g:.6,contour:.6}),jet('etincelles','gouttes',8,{a:1,f:17,ouv:1.5,long:.34,ep:.09,v:1.2})]],
  // EWAN : la gravité. L'espace se creuse trois images, un noyau noir, puis les éclats repartent sur des orbites incomplètes.
  [[c('coeur','spark',.7,{f:3,d:2,p:1,gain:1.8,z:1.62}),jet('element','noyau',1,{n:1,a:0,f:11,long:.42}),c('etoile','eclats-aspires',1.25,{f:9,d:5,g:-.45,creux:1}),c('element','anneau-gravite',1.35,{n:2,a:1,p:4,d:6,f:15,g:.35,tour:.05}),c('onde','lentille',1.5,{n:3,a:4,p:10,d:8,f:17,g:.4,tour:-.03,pal:'a'}),
    c('onde','orbites',1.6,{n:4,a:4,p:10,d:9,f:20,g:.3,tour:.04,s:ADD}),c('encre','encre-dechire',1.15,{n:3,a:1,p:3,d:5,f:12,s:ENCRE,z:1.2,h:.7}),jet('etincelles','aspire',9,{a:0,f:16,ouv:6.2,long:.4,ep:.045,pal:'a'})],
   [c('coeur','spark',.7,{f:3,d:2,p:1,gain:1.8,z:1.62}),jet('element','noyau',1,{n:2,a:0,f:12,long:.6}),c('etoile','lentille',1.2,{f:9,d:4,g:-.35,creux:1}),c('element','orbites',1.7,{n:2,a:1,p:5,d:7,f:17,g:.3,tour:.07,s:ADD,pal:'a'}),c('element','eclats-aspires',1.6,{n:3,a:2,p:6,d:7,f:16,g:-.4,creux:1}),c('onde','anneau-gravite',1.7,{n:3,a:4,p:9,d:8,f:17,g:.4,h:.6,tour:-.04}),c('encre','encre-eclat',1.2,{n:3,a:1,p:3,d:5,f:12,s:ENCRE}),jet('etincelles','aspire',11,{a:0,f:16,ouv:6.2,long:.5,ep:.045})]],
  // VENUS : le maquillage. 0 la poudre qui éclate, 1 le rouge à lèvres étalé, 2 les cristaux et le miroir, 3 la soie et le lotus. Paillettes et pétales retombent.
  [[c('coeur','scintille',.95,{f:4,d:2,p:1,gain:2.2,z:1.62}),c('etoile','poudre',1.25,{a:0,f:14,d:5,x:.22,g:.35,gain:1.25,creux:1}),c('encre','encre-eclat',1.25,{n:3,a:1,p:3,d:5,f:12,s:ENCRE,z:1.2}),c('element','fard',1.5,{n:2,a:2,p:7,d:8,f:21,x:.4,y:.12,g:.4,droit:1,s:MATIERE,contour:.8}),
    c('element','lotus',1.15,{n:4,a:3,p:7,d:10,f:20,x:.2,y:.25,droit:1,g:.3,z:-.6}),jet('etincelles','paillettes',8,{a:1,f:22,ouv:2.4,long:.3,v:1.1,pal:'a'}),jet('etincelles','petales',5,{n:2,a:2,f:26,ouv:2.2,long:.32,v:1})],
   [c('coeur','spark',.75,{f:4,d:2,p:1,gain:2,z:1.62}),c('etoile','coup-fard',1.45,{f:12,d:5,x:.12,r:.12,g:.08,gain:1.35,trace:[0,2]}),c('encre','encre-griffe',1.35,{n:2,a:1,p:3,d:6,f:13,s:ENCRE,z:1.2,r:-.15}),c('element','baiser',.6,{n:3,a:2,p:5,d:8,f:17,x:.6,y:.3,r:.18,g:.2,z:-.6}),
    c('element','cristal',.75,{n:4,a:2,p:5,d:8,f:18,x:.6,y:-.2,g:.4,s:VERRE}),jet('etincelles','gouttes',6,{n:2,a:1,f:17,ouv:1.3,long:.3,ep:.1,v:1.1}),jet('etincelles','paillettes',7,{a:1,f:20,ouv:1.5,long:.3,pal:'a'})],
   [c('coeur','scintille',1.05,{f:5,d:2,p:1,gain:2.4,z:1.62}),c('etoile','cristal',1.25,{f:11,d:4,g:.25,gain:1.5,pal:42,creux:1}),c('element','miroirs',1.55,{n:3,a:1,p:5,d:7,f:17,g:.3,pal:42,s:VERRE,tour:.02}),c('encre','encre-eclat',1.15,{n:3,a:1,p:3,d:5,f:12,s:ENCRE,z:1.2}),
    c('element','couronne',1.5,{n:4,a:3,p:7,d:9,f:20,y:.45,droit:1,g:.25,pal:42}),jet('etincelles','verre',8,{a:1,f:17,ouv:5.6,long:.3,v:.9,pal:42}),jet('etincelles','paillettes',7,{a:1,f:20,ouv:5.8,long:.28,pal:'a'})],
   [c('coeur','scintille',.85,{f:4,d:2,p:1,gain:2.1,z:1.62}),c('etoile','soie',1.55,{f:13,d:5,x:.15,g:.15,gain:1.25,trace:[2,3]}),c('encre','encre-gerbe',1.15,{n:3,a:1,p:3,d:5,f:13,x:.3,s:ENCRE,z:1.2}),c('element','lotus',1.2,{n:3,a:2,p:6,d:9,f:20,droit:1,y:.15,g:.3,z:-.6}),
    c('onde','mandala',1.7,{n:4,a:3,p:9,d:9,f:20,g:.35,tour:.03,pal:'a',s:ADD,creux:1}),jet('etincelles','petales',8,{a:1,f:26,ouv:2.6,long:.34,v:1.1}),jet('etincelles','paillettes',5,{n:2,a:2,f:20,ouv:2,long:.26,pal:'a'})]],
  // ALESSIA : la fresque. 0 le trait de pinceau qui éclabousse, 1 la lance, étoile à la pointe et longue coulée, 2 le marteau, vagues et plâtre arraché, 3 la bille qui crève et le ruban.
  [[c('coeur','etoile-jab',.8,{f:3,d:2,p:1,gain:1.8,z:1.6}),c('etoile','coup-pinceau',1.35,{f:11,d:4,x:.15,g:.12,gain:1.25,trace:[0,2]}),c('encre','encre-gerbe',1.15,{n:3,a:1,p:3,d:5,f:13,x:.3,s:ENCRE,z:1.2}),c('element','gerbe-eau',1.1,{n:2,a:1,p:5,d:6,f:16,x:.45,y:.2,r:-.35,g:.3}),
    c('onde','onde-pinceau',1.2,{n:4,a:3,p:8,d:7,f:15,g:.45,creux:1}),jet('etincelles','gouttes',8,{a:1,f:18,ouv:1.7,long:.32,ep:.11,v:1.15}),jet('etincelles','eclats',4,{n:3,a:1,f:22,ouv:2,long:.2,v:1,pal:'a'})],
   [c('coeur','spark',.95,{f:5,d:2,p:1,gain:2.3,z:1.62}),c('etoile','coup-pinceau',1.85,{f:12,d:4,x:.35,h:.6,g:.15,gain:1.35,trace:[0,2]}),c('encre','encre-griffe',1.3,{n:3,a:1,p:3,d:5,f:13,s:ENCRE,z:1.2}),c('element','ruban-eau',1.4,{n:3,a:2,p:6,d:7,f:16,x:.7,g:.3,h:.7}),jet('etincelles','gouttes',9,{a:1,f:17,ouv:.8,long:.38,ep:.1,v:1.3}),jet('etincelles','aiguilles',5,{n:3,ouv:.5,long:.8,ep:.04,pal:'a'})],
   [c('coeur','etoile-lourde',.85,{f:5,d:3,p:1,gain:1.8,z:1.6}),c('encre','encre-eclat',1.35,{n:2,a:1,p:3,d:6,f:14,s:ENCRE,z:1.15}),c('etoile','gerbe-eau',1.3,{f:13,d:5,y:.25,g:.25,droit:1,gain:1.2}),c('element','rochers',1,{n:3,a:2,p:7,d:14,f:23,x:.35,y:.2,g:.5,pal:'a',s:MATIERE}),jet('sol','fissure',1,{n:3,a:1,f:28}),jet('sol','poussiere',2,{n:3,a:3,f:24}),jet('etincelles','gouttes',11,{a:1,f:20,ouv:2.6,long:.34,ep:.12,v:1.2}),jet('etincelles','eclats',7,{n:2,a:1,f:23,ouv:2.4,long:.24,v:1.1,pal:'a'})],
   [c('coeur','etoile-jab',.75,{f:3,d:2,p:1,gain:1.7,z:1.6}),c('etoile','gerbe-eau',1.25,{f:12,d:4,g:.35,gain:1.2}),c('encre','encre-dechire',1.15,{n:3,a:1,p:3,d:5,f:13,s:ENCRE,z:1.2}),c('element','ruban-eau',1.25,{n:2,a:2,p:6,d:7,f:16,x:.4,y:.3,r:.6,g:.3,h:.8}),c('onde','onde-pinceau',1.3,{n:2,a:2,p:7,d:6,f:14,g:.4,creux:1}),jet('etincelles','gouttes',12,{a:1,f:19,ouv:5.8,long:.32,ep:.12,v:1.1})]],
  // CHIMÈRE-09 : la dimension. Une longue entaille blanche et bleue, des lames de verre noir croisées, braises, et des éclats volés aux autres.
  [[c('coeur','spark',.8,{f:4,d:2,p:1,gain:2,z:1.62,r:.5}),c('encre','encre-dechire',1.45,{n:2,a:0,p:3,d:6,f:15,s:ENCRE,z:1.2}),c('etoile','dechirure',1.7,{f:12,d:6,h:.85,r:.35,g:.12,pal:'a',gain:1.7,trace:[0,2]}),c('element','verre',1.35,{n:2,a:1,p:4,d:7,f:17,r:-.35,g:.12,s:VERRE,pal:'a',devant:4}),
    c('element','eclats-inverses',1.5,{n:3,a:2,p:7,d:8,f:19,g:-.3,s:VERRE,pal:'a',creux:1}),c('element','silhouette-dechiree',1.5,{n:4,a:3,p:7,d:9,f:20,x:.45,g:.2,z:-.6}),jet('etincelles','braises',9,{a:1,f:20,ouv:1.6,long:.4,pal:31}),jet('etincelles','voles',6,{n:3,a:2,f:20,ouv:5.8,long:.26})],
   [c('coeur','spark',.8,{f:4,d:2,p:1,gain:2,z:1.62}),c('etoile','dechirure',2.2,{f:13,d:6,h:.7,r:.15,g:.15,pal:'a',gain:1.8,trace:[0,2]}),c('element','dechirure',1.5,{n:3,a:2,p:4,d:7,f:14,h:.7,r:1.5,g:.1}),c('encre','encre-griffe',1.5,{n:2,a:1,p:3,d:6,f:15,s:ENCRE,z:1.2}),jet('etincelles','voles',8,{n:2,a:2,f:20,ouv:5.8,long:.28})],
   [c('coeur','etoile-coup',.7,{f:4,d:2,p:1,gain:2,z:1.62}),c('element','eclats-inverses',1.8,{n:1,a:1,p:6,d:8,f:19,g:-.35,s:VERRE,pal:'a',creux:1}),c('encre','encre-eclat',1.4,{n:2,a:0,p:3,d:6,f:14,s:ENCRE,z:1.2}),c('element','fracture',1.2,{n:3,a:1,p:4,d:7,f:16,g:.15,s:VERRE}),jet('etincelles','braises',12,{a:1,f:20,ouv:2,long:.4,pal:31})],
   [c('coeur','spark',.8,{f:4,d:2,p:1,gain:2,z:1.62}),c('element','silhouette-dechiree',1.9,{n:2,a:1,p:5,d:8,f:19,x:.4,g:.25,pal:'a'}),c('element','verre',1.6,{n:2,a:1,p:4,d:7,f:17,r:.2,s:VERRE,pal:'a',devant:4}),c('encre','encre-dechire',1.6,{n:3,a:0,p:3,d:6,f:15,s:ENCRE,z:1.2}),jet('etincelles','aiguilles',10,{ouv:1.4,long:.7,pal:'a'})]]
 ];
 // Chaque coup a sa mise en scène : une recette par direction de smash, une autre pour les gestes tournants ou plongeants.
 const CHOIX=[{base:0,heavy:3,heavyU:1,heavyD:2,airD:3,specialF:3,jab3:3},{base:0,heavyU:1,heavyD:0,airF:1,airB:1,side:1,specialF:1},{base:0,heavy:1,side:1,dash:1,special:1,ult:1},{base:0,heavyU:3,heavyD:1,airD:1,specialD:1,dash:2,specialU:3},{base:0,heavy:2,heavyU:3,heavyD:1,airF:2,airU:3,up:3,down:1,specialF:1,specialU:3,dash:2},
  {base:0,heavy:1,side:1,airF:1,airB:1,specialF:1,specialU:1},{base:0,heavy:1,jab3:1,dash:1,airU:1,specialF:1,ult:1},{base:0,heavyU:1,heavyD:1,airU:1,dash:1,airB:1,specialU:1},{base:0,heavyU:1,heavyD:1,special:1,ult:1},{base:0,heavyU:3,heavyD:1,airF:1,jab:2,jab2:2,side:2,specialF:3}];
 CHOIX.splice(9,0,{base:0,side:1,airF:1,heavy:1,up:0,airU:2,heavyU:2,special:2,down:3,airB:3,specialD:3,throw:3,grab:3,ult:0},{base:0,side:1,airF:1,airB:1,heavy:1,specialF:1,heavyD:2,airD:2,specialD:2,special:3,specialU:3,heavyU:3,ult:2});
 const recette=(id,key,v)=>RECETTES[id][v>=0?v%RECETTES[id].length:CHOIX[id][key]??CHOIX[id].base];

 // Étincelles, gouttes, éclats : peu, toutes tournées vers la vraie direction du coup, longueurs et vitesses inégales.
 function lancer(q,l,x,y,a,d,Z,n,age,seed,pal,acc,R){
  const p=l.pal==='a'?acc:l.pal||pal,t=pas(age,l.a,l.f*(.8+.07*n)*R.duree);if(age<l.a||t>=1)return;
  const nb=max(l.nb?1:0,round(l.nb*(.35+.2*n)*R.quantite*(l.couche==='etincelles'?q.budget:1))),pousse=expo(t);
  if(l.sorte==='eclair'){
   const vu=age>>1;for(let i=0;i<nb;i++){if(age>l.f-3&&(vu+i)%2)continue;const v=a+(rand(seed+i*5+3)-.5)*l.ouv+(l.ouv>1?i*TAU/nb:0)+(i&&l.ouv<1?PI*.5:0),L=Z*l.long*(.8+.4*rand(i+seed)),b=l.ouv<1?.5:.12;
    eclair(x-cos(v)*L*b,y-sin(v)*L*b,x+cos(v)*L*(1-b*.4),y+sin(v)*L*(1-b*.4),Z*l.ep*(1-t*.75),{pal:p,seed:seed+i*17+vu*3,z:l.z,nb:10,amp:.1,branches:n>3?2:1,gain:R.lumiere})}
   return;
  }
  if(l.sorte==='noyau'){const s=Z*l.long*(age<3?1.5-.17*age:1-.6*pas(age,3,l.f));noyau(x,y,s,s,p,pas(age,6,l.f)*.9,seed,l.z+.1,R.lumiere);return}
  for(let i=0;i<nb;i++){
   const r1=rand(i*7+seed),r2=rand(i*3+seed+9),r3=rand(i*11+seed+4),v=a+(r1-.5)*l.ouv*(i%5===4?1.8:1),D=Z*l.v*(.35+.95*r2),L=Z*l.long*(.45+.8*r3),ep=Z*l.ep*(.7+.6*r2);
   if(l.sorte==='aiguilles'){const s=D*pousse+Z*.12;aiguille(x+cos(v)*(s+L*.5),y+sin(v)*(s+L*.5),L*(1-t*.75),ep*(1-t),v,i%4===3?pal:p,1,l.z,R.lumiere)}
   else if(l.sorte==='soudure'){const s=D*1.1*pousse,w=L*(1.5-t*.7);forme('etincelle',x+cos(v)*(s+L*.4),y+sin(v)*(s+L*.4)-t*t*.35*Z,w,w*.8,{pal:i%3?p:pal,rot:v-t*.25*cos(v),t:max(0,t*1.6-.6),z:l.z,seed:i,halo:.3,gain:R.lumiere*1.3})}
   else if(l.sorte==='gouttes'){const s=D*pousse,g=Z*.75*t*t,px=x+cos(v)*s,py=y+sin(v)*s*1.1+.12*Z*pousse-g,w=atan2(sin(v)*(1-t)-t*1.2,cos(v)*(1-t*.5));goutte(px,py,L*(1-t*.55),Z*l.ep*(.8+r2)*(1-t*.6),w,p)}
   else if(l.sorte==='braises'){const s=D*pousse;forme('braise',x+cos(v)*s+.08*Z*sin(t*7+i),y+sin(v)*s+.28*Z*t*t,L*.62*(1-t*.5),L*.56*(1-t*.5),{pal:p,rot:v+.35*sin(t*6+i),t:max(0,t*1.5-.5),z:l.z,seed:i,halo:.3,gain:R.lumiere})}
   else if(l.sorte==='eclats'){const s=D*pousse,z=L*(.7+.6*r3)*(1-t*.35);forme('eclat-roche',x+cos(v)*s,y+sin(v)*s+.25*Z*pousse-.95*Z*t*t,z,z,{pal:p,s:MATIERE,style:MATIERE,rot:v+t*(4+5*r2)*d,z:i%3?l.z:-.5,seed:i,halo:0,boil:0,t:max(0,t*4-3)})}
   else if(l.sorte==='verre'||l.sorte==='voles'){const s=D*(l.sorte==='voles'?1.35-pousse*.5:pousse),z=L*(1-t*.6);forme('eclat-roche',x+cos(v)*s,y+sin(v)*s,z*1.3,z*.6,{pal:l.sorte==='voles'?(i*3+seed)%9:p,style:l.sorte==='voles'?LUMIERE:VERRE,rot:v+t*2.2*(i%2?1:-1),z:l.z,seed:i,halo:.2,boil:0,gain:R.lumiere})}
   else if(l.sorte==='paillettes'){const s=D*pousse,z=L*(1-t*.7)*(.65+.35*sin(age*1.1+i*2));forme('scintille',x+cos(v)*s,y+sin(v)*s-.35*Z*t*t,z,z*1.15,{pal:i%4===3?pal:p,rot:.1*sin(i),z:l.z,seed:i,halo:.35,boil:0,gain:1.5*R.lumiere})}
   else if(l.sorte==='petales'){const s=D*pousse,z=L*(1-t*.35),b=t*9*(.6+r2)+i*2;forme('petale',x+cos(v)*s+.14*Z*sin(b*.7)*t,y+sin(v)*s+.12*Z*pousse-.55*Z*t*t,z*(.45+.55*abs(cos(b))),z,{pal:p,rot:v+t*3*(i%2?1:-1),z:i%3?l.z:-.5,seed:i,halo:.15,boil:0,t:max(0,t*3-2)})}
   else if(l.sorte==='aspire'){const u=t<.3?1-t/.3:(t-.3)/.7,s=D*(t<.3?.25+u:.25+1.1*expo(u)),w=v+(t<.3?-.7*u:.9*u);aiguille(x+cos(w)*s,y+sin(w)*s*.8,L*(1-t*.6),ep*(1-t*.8),w+(t<.3?PI:0)+.5,p,1,l.z,R.lumiere)}
  }
 }
 // Le sol répond quand le coup porte près de lui : fissure, pics, poussière chassée des deux côtés.
 function terrain(l,x,f,Z,n,age,seed,pal,acc,d,R){
  const t=pas(age,l.a,l.f*R.duree);if(age<l.a||t>=1||f===null)return;
  if(l.sorte==='fissure')forme('fissure-sol',x,f+.1*Z*.3,Z*1.5*(.6+.4*expo(t*3)),Z*.62,{pal:acc,style:MATIERE,z:.7,t:max(0,t*1.7-.7),seed,boil:0,halo:0});
  else for(const c of [-1,1]){
   if(l.sorte==='pics')forme('pics',x+c*Z*(.45+.35*expo(t*3)),f+Z*.26*min(1,t*7),c*Z*.95,Z*.8*min(1,t*7),{pal:acc,style:MATIERE,z:c>0?.9:-.5,t:max(0,t*1.8-.8),seed:seed+c,boil:0,halo:0});
   else forme('poussiere-sol',x+c*Z*(.35+.75*expo(t*1.3)),f+Z*.2,c*Z*(.7+.35*t),Z*(.62+.2*t),{pal:DUST,style:MATIERE,z:c*d>0?1:-.6,t:max(0,t*1.35-.35),seed:seed+c,halo:0,contour:1});
  }
 }
 const mix={budget:1};
 // Les corps restent lisibles : l'encre, l'onde et l'élément passent derrière eux ; l'étoile ne reste devant que quatre images. devant : exception choisie.
 const fond=(o,vu)=>o.devant?vu<o.devant?1.45:-.55:o.couche==='encre'?-.8:o.couche==='onde'?-.7:o.couche==='coeur'?o.z:o.couche==='etoile'?vu<4?1.4:-.5:o.z===1.4||o.z>0?-.6:o.z;
 // Joue une recette. ang : direction réelle de l'éjection, dir : côté du coup.
 function jouer(id,key,x,y,ang,d,n,age,{seed=0,pal=id,sol=null,court=0}={}){
  const R=reglage(id,key),acc=pal===BLUE?BLUE:accent(id),Z=TAILLE[n]*R.taille*(court?n>1?.95:.78:1),l=recette(id,key,R.variante),P=R.teinte?teinteLibre(R.teinte):pal,D=R.duree;
  mix.budget=[.6,.8,1,1.3][retro.S.quality]*(.5+.5*E.force);
  // Les coups qui montent ou descendent gardent leur axe ; un coup à plat ne penche pas de plus de 40°.
  let a=ang;const plat=d>0?a:PI-a,q=abs(sin(a))>.9?plat:clamp(plat,-.7,.7);a=d>0?q:PI-q;const pr=q; // angle vu depuis le côté du coup
  for(const o of l){
   if(n<o.n||n>o.m||R.sans.includes(o.couche==='sol'?'element':o.couche)||court&&(o.couche==='residu'||o.couche==='onde'||o.couche==='sol'))continue;
   if(o.couche==='sol'){terrain(o,x,sol,Z,n,age,seed,P,acc,d,R);continue}
   if(o.sorte){if(!(court&&o.sorte!=='aiguilles'&&o.sorte!=='gouttes'))lancer(mix,o,x,y,a,d,court?Z*.8:Z,court?1:n,age,seed,P,acc,R);continue}
   // Un coup plus fort dure plus longtemps ; une touche de série s'efface aussitôt.
   const k=(court&&n<2?.62:.82+.06*n)*D,A=o.a,p=max(A+1,A+(o.p-A)*k),dd=A+(o.d-A)*k,F=A+(o.f-A)*k;if(age<A||age>=F)continue;
   const u=pas(age,A-.6,p),v=pas(age,dd,F),s=o.w*Z*(.5+.5*expo(u))*(u<1?1:1)*(1+(age===floor(A)+1?.07:0))*(1+o.g*doux(pas(age,A,F))),r=(o.droit?0:pr)+o.r,w=v**1.25*.98;
   const X=o.x*Z*(o.droit?1:1),px=o.droit?X:X*cos(pr)-o.y*Z*sin(pr),py=o.droit?o.y*Z:X*sin(pr)+o.y*Z*cos(pr),h=s*(o.h||1)*(o.ferme?max(.45,1-.55*pas(age,0,o.ferme)):1);
   forme(o.nom,x+d*px,y+py,d*s,h,{pal:o.pal==='a'?acc:o.pal||P,rot:d*r,z:fond(o,age-A),t:o.creux?-w:w,style:o.s,seed:seed+o.w*7,alpha:o.alpha??1,tour:o.tour?o.tour*age*d:0,halo:o.s===ENCRE?.12*R.lumiere:.4*R.lumiere,gain:(o.gain??1)*R.lumiere,contour:o.contour??(o.s===ENCRE?.9:1.25),
    ...(o.trace?{axe:o.trace[0],tete:1.25*pas(age,A-.5,A+o.trace[1])+.15}:{})});
  }
  if(!R.sans.includes('coeur')&&age<4&&!court)lueur(x,y,Z*(1.5-.2*age),P,.5*(1-age/4)*R.lumiere*(cfg.flash?1:.35),1);
 }
 // Couleur choisie dans le studio : une palette entière déduite d'une seule teinte.
 let libre='';const col=new THREE.Color(),hsl={};
 function teinteLibre(h){
  if(libre!==h){libre=h;col.set(h).getHSL(hsl);const f=(s,l)=>'#'+col.setHSL(hsl.h,min(1,s),l).getHexString();E.teindre(20,[f(.7,.06),f(hsl.s,.28),f(hsl.s,.52),f(hsl.s,.8),'#ffffff'])}
  return 20;
 }

 // ── Traînées : la main, le pied, le genou, le ballon ou le club qui frappe laisse un ruban. Les positions dessinées sont retenues au pas du duel,
 // et oubliées dès que l'horloge recule ; rien n'est inventé entre deux poses.
 const MEMBRES=['main1','main-1','pied1','pied-1','avant-bras1','avant-bras-1','jambe1','jambe-1','ballon','club'],LONG=16;
 const memoire=[0,1].map(()=>({act:null,clock:-1,n:0,choix:'',t:new Float32Array(LONG),p:Object.fromEntries(MEMBRES.map(m=>[m,new Float32Array(LONG*2)]))})),tampon=new Float32Array(LONG*10);
 const portee=m=>m==='ballon'||m==='club'?.35:/avant|jambe/.test(m)?-.22:0; // une extrémité l'emporte sur l'articulation qui la porte
 function retenir(g,p,limb){
  const M=memoire[p.i],a=p.act||p.hold;
  if(!a||a.charging||a!==M.act||M.clock>g.clock){M.n=0;M.act=a;M.choix='';M.clock=-1;if(!a||a.charging)return M}
  if(M.clock===g.clock)return M;M.clock=g.clock;
  if(M.n===LONG){for(const m of MEMBRES)M.p[m].copyWithin(0,2);M.t.copyWithin(0,1);M.n--}
  for(const m of MEMBRES){const q=limb(g,p,m),b=M.p[m];b[M.n*2]=q?q[0]:NaN;b[M.n*2+1]=q?q[1]:NaN}
  M.t[M.n++]=g.clock;
  // Le membre qui frappe : le plus proche du centre de la zone du coup, choisi à son ouverture et gardé jusqu'au bout.
  const z=p.showZone;if(!M.choix&&z&&p.act){let best=1e9;for(const m of MEMBRES){const b=M.p[m],i=M.n-1;if(Number.isNaN(b[i*2]))continue;const e=hypot(b[i*2]-z.x,b[i*2+1]-z.y)-portee(m);if(e<best){best=e;M.choix=m}}}
  return M;
 }
 const RUBAN=[E.R.FOUDRE,E.R.EAU,E.R.VENT,E.R.TRAIT,E.R.FEU,E.R.ENCRE,E.R.FEU,E.R.EAU,E.R.TRAIT,E.R.EAU,E.R.EAU,E.R.ENCRE],LARGE=[.75,1.2,1.15,1.35,1.5,.8,1.05,1.25,.9,1.2,1.4,1.25];
 // Lisse les positions en une courbe (Catmull-Rom, quatre points par pas) et retire celles de plus de « duree » pas.
 function courbe(M,m,clock,duree){
  const b=M.p[m];let k=0,i0=0;while(i0<M.n&&(clock-M.t[i0]>duree||Number.isNaN(b[i0*2])))i0++;
  for(let i=i0;i<M.n;i++){
   const x=b[i*2],y=b[i*2+1];if(Number.isNaN(x))break;
   if(i>i0){const h=max(i0,i-2)*2,j=(i-1)*2,l=min(M.n-1,i+1)*2,nx=Number.isNaN(b[l])?x:b[l],ny=Number.isNaN(b[l+1])?y:b[l+1];
    for(let q=1;q<4;q++){const t=q/4,t2=t*t,t3=t2*t,A=(-t3+2*t2-t)/2,B=(3*t3-5*t2+2)/2,C=(-3*t3+4*t2+t)/2,D=(t3-t2)/2;tampon[k*2]=A*b[h]+B*b[j]+C*x+D*nx;tampon[k*2+1]=A*b[h+1]+B*b[j+1]+C*y+D*ny;k++}}
   tampon[k*2]=x;tampon[k*2+1]=y;k++;
  }
  return k;
 }
 const tete=u=>sqrt(max(0,1-u**7)); // bout arrondi, sans coupe droite
 function trainee(g,p,limb,pal){
  const M=retenir(g,p,limb),a=p.act,id=p.id;if(id===10&&!g.match?.camps)return; // la peinture d'Alessia est dessinée coup par coup (alessia/effets.js)
  if(!cfg.trails||!a||!M.choix||a.t<a.m.prep-2)return;
  const key=a.key||'',R=reglage(id,key);if(R.sans.includes('trainee')||R.longueur<=0)return;
  const fin=a.m.prep+a.m.active,rest=a.t>fin?1-(a.t-fin)/7:1;if(rest<=0)return;
  const lourd=key.startsWith('heavy'),special=key==='ult'||key==='follow'||key.startsWith('special'),k=lourd?1.5+.9*(a.charge||0)/60:special?1.35:key==='jab3'||key.startsWith('air')||key==='dash'?1:.68;
  const P=R.teinte?teinteLibre(R.teinte):pal,acc=pal===BLUE?BLUE:accent(id),duree=(lourd?11:special?10:6.5)*R.longueur,E0=.2*k*LARGE[id]*R.taille*rest;
  const membres=id===4&&special?['pied1','pied-1']:[M.choix];
  for(const m of membres){
   const nb=courbe(M,m,g.clock,duree);if(nb<3)continue;let l=0;for(let i=1;i<nb;i++)l+=hypot(tampon[i*2]-tampon[i*2-2],tampon[i*2+1]-tampon[i*2-1]);if(l<.45)continue;const e=min(E0,l*.16);
   // Le ruban naît épais à la frappe et se vide par la queue ; l'encre derrière lui le détache d'un décor clair.
   if(k>1&&id!==0&&id!==8)ruban(tampon,u=>e*1.45*u**.8*tete(u),{nb,pal:P,style:E.R.ENCRE,z:-.5,seed:id,gain:R.lumiere});
   ruban(tampon,u=>e*(id===0?.34:1)*u**(id===4?.55:.8)*tete(u),{nb,pal:P,style:RUBAN[id],z:-.42,seed:id+3,gain:R.lumiere});
   if(k>1&&id!==4)ruban(tampon,u=>e*.3*u**1.5*tete(u),{nb,pal:acc,style:id===5||id===BOSS?E.R.TRAIT:RUBAN[id]===E.R.FOUDRE?E.R.TRAIT:RUBAN[id],z:1.16,seed:id+8,gain:R.lumiere});
   if(id===0&&k>=1&&a.t<=fin){const x=tampon[nb*2-2],y=tampon[nb*2-1],i=max(0,nb-17);eclair(tampon[i*2],tampon[i*2+1],x,y,.05*k,{pal:P,seed:(g.clock>>1)*7,amp:.3,nb:6,z:1.2})}
  }
 }
 // Balle ou projectile : ses positions passées, déduites de sa vitesse et de la gravité du vol (aucune mémoire à tenir).
 const vol=new Float32Array(24);
 function sillage(x,y,vx,vy,long,e,pal,style,seed=0,chute=0,z=.45){
  const nb=9;for(let i=0;i<nb;i++){const t=(nb-1-i)/(nb-1)*long;vol[i*2]=x-vx*t;vol[i*2+1]=y-vy*t-chute*t*t/2}
  ruban(vol,u=>e*u**.75,{nb,pal,style,z,seed});
 }

 // Traînée du dernier coup (ko.js) : un seul ruban sur la vraie trajectoire de la cible, bord d'encre, élément de l'attaquant, filet clair.
 function comete(pts,e,id,pal){
  const effile=u=>u*min(1,(1-u)*3.2),encre=RUBAN[id]===E.R.ENCRE;
  ruban(pts,u=>e*(encre?.8:.95)*effile(u),{pal,style:E.R.ENCRE,z:-.55,seed:id});if(!encre)ruban(pts,u=>e*.72*effile(u),{pal,style:RUBAN[id],z:-.5,seed:id+3});ruban(pts,u=>e*.2*effile(u),{pal:CRAIE,style:E.R.TRAIT,z:-.45,seed:id+8});
 }
 // Corps projeté : deux traits de pinceau et un filet d'encre dans son sillage, d'autant plus longs que l'éjection est rapide.
 function lance(p,pal){
  const v=hypot(p.vx,p.vy);if(!cfg.trails||!p.stun||p.held||v<.16)return;const k=min(1,(v-.16)/.3),y=p.y+1.1;
  sillage(p.x,y,p.vx,p.vy,6+8*k,.34+.3*k,k>.35?pal:CRAIE,E.R.VENT,p.i+5,0,-.55);if(k>.6)sillage(p.x,y,p.vx,p.vy,5+4*k,.16,CRAIE,E.R.TRAIT,p.i+2,0,-.5);
 }

 // ── Charge des smashs, en trois temps : l'énergie se rassemble, l'élément se montre et bat, puis tout se fige, clair et stable.
 // Les grandes formes restent derrière le corps ; devant, seulement de fines aiguilles et l'étincelle du membre.
 // Alessia n'en a pas : sa lance, son ruban et son bloc grossissent d'eux-mêmes (alessia/effets.js).
 const ELEMENT=['foudre-etoile','tourbillon','tourne-ballon','pics','flamme-couronne','sceau','flamme-doree','aileron','anneau-gravite','mandala','','silhouette-dechiree'];
 function charge(g,p,o){
  const a=p.act,k=a.charge/60,id=p.id,f=p.face,t=g.clock,R=reglage(id,a.key),pal=R.teinte?teinteLibre(R.teinte):o.pal,acc=accent(id),plein=k>=1,bat=plein?.5+.5*sin((a.held-60)*.16):0,off=n=>R.sans.includes(n);
  const [cx,cy]=o.foyer,sol=o.sol,B=o.corps*R.taille,L=R.lumiere,mi=pas(k,.3,.75),x=p.x,y=p.y,eclat=plein?max(0,1-(a.held-60)/9):0;
  if(!off('coeur')){lueur(cx,cy,(1.6+1.5*k+.2*bat)*B,pal,(.35+.4*k)*L,-.62);
   const s=(.75+1.1*k+.12*bat+.5*eclat)*B*(1+(k<1?.1*sin(t*(.35+.5*k)):0));forme(plein?'spark':'etoile-jab',cx,cy,s*(plein?1.5:1),s*(plein?1.5:1),{pal:k>.6?acc:pal,z:1.5,rot:plein?.12*sin(t*.05):t*.11,gain:1.6*L,seed:t>>3,boil:.09})}
  // Aspirées vers le membre : longues au loin, courtes à l'arrivée.
  if(!off('etincelles')){const nb=round((5+11*k)*R.quantite*[.6,.8,1,1.2][retro.S.quality]);
   for(let i=0;i<nb;i++){const c=(t*(.018+.022*k)*(.8+.5*rand(i))+rand(i*3+p.i*40))%1,d=(1.1+1.5*k)*(1-c*c)*(.7+.5*rand(i+7))*B,v=TAU*rand(i*5+p.i*9)+1.2*c*c*(i%2?1:-1),w=v+PI-(i%2?1:-1)*.5*(1-c),l=(.2+.55*k)*(1-c*.6)*B;
    if(id===1||id===7||id===10)goutte(cx+cos(v)*d,cy+sin(v)*d*.85,l*.7,.12*B,w+PI,pal,min(1,c*7),i%3?1.35:-.7);else aiguille(cx+cos(v)*d,cy+sin(v)*d*.85,l,.055*B*(1+k),w,i%4?pal:acc,min(1,c*7),i%3?1.35:-.7,L)}}
  // L'élément se dresse derrière le corps, et bat de plus en plus vite.
  if(!off('element')&&k>.22){
   const s=(1.9+1.7*mi+.18*bat+.9*eclat)*B,n=ELEMENT[id],bas=['pics','flamme-doree','aileron','flamme-couronne'].includes(n),v=.5+.5*sin(t*(.18+.3*k)),usure=max(0,.62-1.5*mi)+(plein?0:.1*v);
   if(n==='pics')for(const c of [-1,1])forme(n,x+c*(.7+.5*k)*B,sol+.42*s*mi*.6,c*s*.62,s*.55*mi,{pal:acc,style:MATIERE,z:c>0?-.55:-.8,boil:0,halo:0,seed:c+2});
   else if(n==='flamme-couronne')for(const c of [0,PI])forme(n,x,y+1.15*B,f*s*1.15,s*1.15,{pal,z:c?-.8:-.7,rot:-f*(t*(.06+.07*k)+c),t:usure,gain:L,seed:c});
   else if(n==='foudre-etoile'){for(let i=0,vu=t>>2;i<1+round(3*mi);i++){const q=TAU*rand(vu*3+i*5),r=.25*B,d=(.8+.9*k)*B;eclair(cx+cos(q)*r,cy+sin(q)*r,cx+cos(q+.8)*d,cy+sin(q+.8)*d,(.035+.03*k)*B,{pal:i%2?acc:pal,seed:vu*7+i*11,z:i%2?1.45:-.6,amp:.28,nb:6})}
    if(k>.5)forme('onde-foudre',x,y+1.1*B,s*1.15,s*1.15,{pal,z:-.75,rot:(t>>3)*1.3,t:usure,gain:L,seed:t>>3})}
   else if(n==='anneau-gravite'){noyau(cx,cy,(.35+.45*k)*B,(.35+.45*k)*B,pal,0,1,1.42,L);forme(n,cx,cy,s,s*.8,{pal,z:-.6,rot:t*.035*f,t:usure,gain:L});if(mi>.5)forme('orbites',cx,cy,s*1.35,s*1.35,{pal:acc,z:-.7,tour:-t*.02,style:ADD,alpha:.8})}
   else forme(n,bas?x:id===2||id===5?cx:x,bas?sol+s*.42:id===2||id===5?cy:y+1.15*B,f*s,s,{pal:id===6?pal:pal,z:-.72,rot:0,tour:id===5||id===1||id===2?t*(.02+.05*k)*(id===5?.3:1):0,t:usure,gain:.9*L,seed:t>>4});
   if(id===5&&mi>.6)forme('encre-dechire',x,y+1.1,s*1.3,s*.9,{pal,style:ENCRE,z:-.85,rot:.1*sin(t*.05),alpha:.85});
   if(id===3&&k>.3)for(let i=0;i<5;i++){const c=(t*.013+rand(i+60))%1,q=(.2+.16*rand(i+62))*min(1,(1-c)*4);forme('eclat-roche',x+(i%2?1:-1)*(1.4-.5*c)*B,sol+c*(.6+1.5*k),q,q,{pal:acc,style:MATIERE,rot:t*.03+i*2,z:i%3?1:-.7,boil:0,halo:0})}
   if(id===7)for(let i=0;i<2;i++){const c=(t*.016+i*.5)%1;forme('bulles',x+(i?.75:-.75)*B,sol+c*(1.2+1.3*k),.8*B,.8*B,{pal,z:i?1.25:-.6,t:max(0,c*2-1),boil:.02,contour:.6})}
   if(id===9)for(let i=0;i<5;i++){const c=(t*.011+rand(i+30))%1,b=t*.05+i*TAU/5;forme('petale',x+cos(b)*(1.5-.5*c)*B,sol+c*(1.2+1.8*k),(.2+.12*rand(i+8))*min(1,(1-c)*4),.3*min(1,(1-c)*4),{pal,rot:b,z:sin(b)>0?1.2:-.7,boil:0,halo:.1})}
   if(id===BOSS)forme('eclats-inverses',cx,cy,s*(1.15-.25*v),s*(1.15-.25*v),{pal,style:VERRE,z:-.6,tour:-t*.02});
  }
  // Le sol : la poussière s'écarte dès le deuxième temps.
  if(!off('residu')&&k>.4)for(const c of [-1,1]){const q=(t*.028+(c>0?.5:0))%1;forme('poussiere-sol',x+c*(.6+q*(.7+k))*B,sol+.22,c*(.7+.5*q),.55+.25*q,{pal:DUST,style:MATIERE,z:c>0?.9:-.7,t:max(.08,q*1.1-.15),seed:floor(t*.028+(c>0?.5:0))+c,halo:0,contour:1})}
  // Pleine puissance : une seule grande ouverture, puis l'anneau reste ouvert autour du membre.
  if(!off('onde')&&plein){const u=pas(a.held,60,72);if(u<1)forme(id===0?'onde-foudre':id===4?'flamme-couronne':id===5?'sceau':id===9?'mandala':'onde-pinceau',cx,cy,(1.2+3.6*expo(u))*B,(1.2+3.6*expo(u))*B,{pal,z:-.5,t:-(u**2),gain:1.5*L,seed:3})}
 }

 // ── Garde. Le même grand cercle pour tous, qu'on le voie du premier coup d'œil ; dedans, derrière le corps, l'élément de l'athlète. Le trait
 // du cercle s'éteint par le haut à mesure que la garde s'use, puis tout bat en rouge avant qu'elle ne casse.
 const ROUGE=39;
 function garde(g,p,{pal,corps:B}){
  const t=g.clock,n=p.garde,id=p.id,f=p.face,k=p.shield/100,x=p.x,y=p.y+1.2*B,u=pas(n,0,7),coup=gardes.encaisse(p.block);
  const s=(.5+.5*expo(u)+.16*sin(PI*u)*(1-u)+.05*coup)*B,d=3.45*s,use=k<.3&&(cfg.flash?t%24<13:true),P=use?ROUGE:pal,A=use?ROUGE:accent(id),angle=g.ps[1-p.i].x<x?PI:0;
  cercle(x,y,d,P,{reste:k,choc:coup,angle});
  const v=t*.012*f,z=-.58,o={pal:P,z,alpha:.62+.38*coup,halo:.12,gain:.8+.8*coup,contour:.6,boil:.04},w=2.5*s*(1+.12*coup);
  if(id===0)forme('onde-foudre',x,y,w,w,{...o,rot:floor(t/5)*1.3,seed:floor(t/5)});
  else if(id===1)forme('tourbillon',x,y,w,w,{...o,tour:-t*.035});
  else if(id===2)forme('tourne-ballon',x,y,w,w,{...o,tour:t*.05});
  else if(id===3)for(let i=0;i<6;i++){const a=v+i*TAU/6,q=(.42+.2*rand(i+5))*s;forme('eclat-roche',x+cos(a)*1.12*s,y+sin(a)*1.12*s,q,q,{...o,pal:A,style:MATIERE,rot:a*2+i,seed:i,boil:0,alpha:1})}
  else if(id===4)for(const c of [0,PI])forme('flamme-couronne',x,y,f*w,w,{...o,rot:-f*(t*.05+c),seed:c});
  else if(id===5)forme('sceau',x,y,w*.92,w*.92,o);
  else if(id===6)forme('flamme-doree',x,y+.1*s,f*w*.95,w*(.95+.05*sin(t*.3)),{...o,seed:t>>4});
  else if(id===7){ // l'aileron fait des allers et retours derrière lui, dans l'eau du cercle
   const a=t*.05;for(let i=0;i<3;i++){const c=(t*.011+i/3)%1;forme('bulles',x+[-.85,.8,-.2][i]*s,y+(c*1.8-.8)*s,.9*s,.9*s,{...o,t:max(0,c*2-1)})}
   forme('aileron',x+sin(a)*.65*s,y-.35*s,(cos(a)>0?1:-1)*1.7*s,1.7*s,{...o,alpha:.9})}
  else if(id===8)forme('orbites',x,y,w,w,{...o,tour:-t*.012});
  else if(id===9)forme('mandala',x,y,w,w,{...o,rot:v});
  else if(id===10)for(const c of [0,PI])ruban(Float32Array.from({length:32},(_,i)=>i%2?y+sin(c-t*.05*f+(i>>1)*.16)*1.12*s:x+cos(c-t*.05*f+(i>>1)*.16)*1.12*s),q=>.17*s*sin(PI*q)**.6,{pal:P,style:E.R.PEINTURE,z,alpha:.8,gain:o.gain}); // deux traits de pinceau tournent dans le cercle
  else forme('eclats-inverses',x,y,w,w,{...o,style:VERRE,tour:-t*.02});
  cercle(x,y,d,P,{choc:coup,angle,devant:true});
 }

 // ── Événements. Renvoie vrai quand l'effet est entièrement dessiné ici.
 const oppose=a=>a>0?a-PI:a+PI;
 function event(g,e,o){
  const k=e.type,age=e.age,x=e.cx??e.x,y=e.cy??e.y,{src,pal,seed,sol,foe}=o,d=e.dir||1;
  if(k==='hit'||k==='combo'){
   const serie=e.impact&&e.impact<e.of||k==='combo'&&e.power<12,n=k==='combo'?(e.power>=12?3:1):niveau(e);
   if(e.type==='combo'&&src===7&&e.key==='ult')return false;
   // Coup à plusieurs touches : l'angle alterne d'une touche à l'autre, et la dernière prend toute la place.
   const i=(e.impact||0)+(k==='combo'?seed:0),ang=serie?(d>0?0:PI)+(i%2?.62:-.55)*(1+.2*(i%3)):e.ang??(d>0?.25:PI-.25);
   jouer(src,e.key,x,y,ang,d,e.of&&e.impact===e.of?max(3,n):n,age,{seed:seed+i*5,pal,sol:sol!==null&&y-sol<2.2?sol:null,court:serie});
   if(!serie&&foe&&(e.charge>=.5)&&age<9&&src!==0)for(let j=0;j<3;j++){const v=TAU*rand(j*3+seed);aiguille(x+cos(v)*(1.2+age*.35),y+sin(v)*(1.2+age*.35),1.1*(1-age/9),.09,v,accent(src),1,1.5,1.6)}
   if(n>=5&&age>=3&&age<16)forme('lignes',x+d*(2.2+.5*age),y,d*(5+.3*age),3.2,{pal,z:-1.2,t:pas(age,5,16),halo:.1});
   return true;
  }
  if(k==='finish'){
   const ang=e.ang??(d>0?.35:PI-.35);
   jouer(src,e.key,x,y,ang,d,6,age,{seed,pal,sol:sol!==null&&y-sol<3?sol:null});
   if(age<17)forme('encre-eclat',x,y,13*(.6+.4*expo(age/4)),9*(.6+.4*expo(age/4)),{pal,style:ENCRE,z:-1.6,t:-pas(age,6,17),rot:.1*d,seed,gain:1.5});
   if(age>1&&age<22){forme('onde-pinceau',x,y,(5+8*expo(age/16)),(5+8*expo(age/16)),{pal,z:-1.1,t:-pas(age,7,22),rot:seed,gain:1.3});forme('lignes',x+d*(3+.45*age),y+.3,d*11,7,{pal,z:-1.2,t:pas(age,6,20)})}
   for(let i=0;i<14*mix.budget;i++){const v=TAU*rand(i*7+seed),u=pas(age,2,24+6*rand(i));if(age<2||u>=1)continue;const s=1.4+7*expo(u)*(.35+.65*rand(i+3));aiguille(x+cos(v)*s,y+sin(v)*s,(1+1.8*rand(i+5))*(1-u*.8),.16*(1-u),v,i%3?pal:accent(src),1,1.45,1.5)}
   return true;
  }
  if(k==='ko'){
   // Le rayon part du bord franchi et revient vers l'arène : colonne peinte, éclat d'encre, puis la signature de l'attaquant.
   const a=atan2(2-y,-x),u=pas(age,0,24),q=cos(a)<0?-1:1,w=q>0?a:a-PI;if(u>=1)return true;
   forme('encre-gerbe',x+cos(a)*4.6,y+sin(a)*4.6,q*12*(.6+.4*expo(u*4)),9,{pal,rot:w,style:ENCRE,z:1.3,t:pas(age,9,24),gain:1.5});
   forme('coup-pinceau',x+cos(a)*(3+6*expo(u*2)),y+sin(a)*(3+6*expo(u*2)),q*(8+9*expo(u*2)),3.8*(1-u*.4),{pal,rot:w,z:1.45,t:pas(age,5,19),gain:1.35});
   forme('etoile-lourde',x+cos(a)*2,y+sin(a)*2,q*8*(.6+.4*expo(u*5)),8,{pal,rot:w,z:1.55,t:-pas(age,4,17),gain:2});
   jouer(src,'ult',x+cos(a)*2.4,y+sin(a)*2.4,a,q,6,age,{seed,pal});
   for(let i=0;i<16*mix.budget;i++){const v=a+(rand(i*3+seed)-.5)*1.1,s=3+13*expo(pas(age,1,26))*(.3+.7*rand(i+4));aiguille(x+cos(v)*s,y+sin(v)*s,2.4*(1-u),.22*(1-u),v,i%3?pal:accent(src),1,1.6,1.6)}
   return true;
  }
  if(k==='ult'){
   const u=pas(age,0,22);if(u>=1)return true;const s=2.4+7*expo(u);
   forme(src===0?'onde-foudre':src===4?'flamme-couronne':src===5?'sceau':src===8?'orbites':src===BOSS?'eclats-inverses':src===1?'tourbillon':src===9?'mandala':'onde-pinceau',x,y,s,s,{pal,z:-.9,t:-pas(age,6,22),tour:age*.05,style:src===BOSS?VERRE:LUMIERE,gain:1.5});
   forme('encre-eclat',x,y,s*1.1,s*.8,{pal,style:ENCRE,z:-1.2,t:-pas(age,5,18),seed});
   if(sol!==null)forme('onde-sol',x,sol+.12,s*1.25,s*.5,{pal,z:.6,t:-pas(age,5,20)});
   return true;
  }
  if(k==='block'){
   // Un bouclier arrête : trois barres de pression courbes devant le corps, aucune étoile.
   const u=pas(age,0,11);if(u>=1)return true;const s=1.5+.5*expo(u*2),c=g.ps[1-e.i].x<g.ps[e.i].x?-1:1;
   forme('onde-pression',x+c*(.75-.2*u),y,c*s*.7,s*1.35,{pal:CRAIE,t:pas(age,3,11),z:1.3,gain:1.3,halo:.25});if(age<3)forme('spark',x+c*.8,y,1.4,1.4,{pal:e.id,z:1.5,gain:1.8});
   for(let i=0;i<4;i++){const v=(c>0?0:PI)+(rand(i+seed)-.5)*1.9,q=.5+1.3*expo(u);aiguille(x+c*.5+cos(v)*q,y+sin(v)*q,.45*(1-u),.05,v,i%2?CRAIE:e.id)}
   return true;
  }
  if(k==='break'||k==='clash'){
   const casse=k==='break',u=pas(age,0,22),s=3+2.4*expo(u*2);if(u>=1)return true;
   forme('encre-eclat',x,y,s*1.15,s*.95,{pal:e.id,style:ENCRE,z:1.1,t:-pas(age,4,16),seed});
   if(casse){forme('fracture',x,y,s*.9,s*.9,{pal:CRAIE,style:VERRE,z:age<4?1.35:-.5,t:-pas(age,5,20),rot:.2,gain:1.2,alpha:.9});for(let i=0;i<9;i++){const v=TAU*i/9+seed,q=.7+2.3*expo(u)*(.6+.6*rand(i+seed));forme('eclat-roche',x+cos(v)*q,y+sin(v)*q-1.4*u*u,.7*(1-u*.6),.5*(1-u*.6),{pal:i%2?CRAIE:e.id,rot:v+u*5,z:1.5,boil:0})}}
   else{forme('trait-croix',x,y,s*1.05,s*.85,{pal:CRAIE,z:age<4?1.4:-.5,t:pas(age,3,12),gain:1.6,tete:.3+age*.4});for(let i=0;i<10;i++){const v=TAU*rand(i*3+seed),q=.6+2.4*expo(u)*(.4+.6*rand(i+seed));aiguille(x+cos(v)*q,y+sin(v)*q,.9*(1-u),.08,v,i%2?CRAIE:pal,1,1.5,1.5)}}
   return true;
  }
  if(k==='catch'){const u=pas(age,0,10);if(u<1)forme('spark',x,y,1.8*(1-u*.5),1.8*(1-u*.5),{pal:e.id,t:pas(age,3,10),gain:1.5});return true}
  if(k==='release'||k==='full'||k==='charge'||k==='fizzle'){
   const u=age/14;if(u>=1)return true;const [cx,cy]=o.foyer||[x,y],f=sol??y-1;
   if(k==='charge')forme('eclats-aspires',cx,cy,2.2*(1-.7*u),2.2*(1-.7*u),{pal,t:-u*.7,z:1.4});
   else if(k==='release'){
    const w=.35+.65*e.power,s=(.5+2.8*w)*(age<2?.55+.4*age:1);
    // Derrière le corps : l'étoile découpe la pose qui se détend au lieu de la cacher.
    if(age<8)forme(e.power>=.9?'etoile-lourde':'etoile-coup',cx,cy,d*s,s,{pal,z:-.5,t:-pas(age,2,8),gain:1.8,rot:.2*d});
    if(e.power>=.25)forme('onde-sol',x,f+.1,(3+6*w)*(.4+.6*expo(u*1.5)),(1.1+1.7*w)*(.4+.6*expo(u*1.5)),{pal,z:.6,t:-pas(age,5,14)});
    for(let i=0;i<round((4+9*w)*mix.budget);i++){const v=TAU*rand(i*7+seed),q=.4+(1.4+2.6*w)*expo(u)*(.4+.6*rand(i+2));aiguille(cx+cos(v)*q,cy+sin(v)*q,.9*w*(1-u),.08*(1-u*.5),v,i%3?pal:accent(src))}
    if(e.power>=.4)for(const c of [1,-1])forme('poussiere-sol',x+c*(.9+2.4*expo(u)*w),f+.35+.2*w,c*(1.4+w),1.1+.6*w,{pal:DUST,style:MATIERE,z:.9,t:pas(age,5,14),halo:0});
   }else if(k==='fizzle')for(let i=0;i<4+5*e.power;i++){const v=TAU*rand(i+seed),q=(.4+1.4*rand(i+9))*u;aiguille(x+cos(v)*q,y+.3+sin(v)*q-1.4*u*u,.35*(1-u),.05,v,pal)}
   return true;
  }
  if(k==='detonate'){
   // Les sceaux de Lin : le signe se resserre, tout s'arrête, puis il casse.
   const foule=fx.filter(f=>f.type==='detonate'&&abs(f.age-age)<6).length,n=foule>1?min(1,e.power):e.power,s=2.4+1.1*n;if(age<5){forme('sceau',x,y,s*(1.7-.16*age),s*(1.7-.16*age),{pal:5,z:-.55,gain:1.4,tour:age*.12});return true}
   const a=age-5,u=pas(a,0,20);if(u>=1)return true;
   forme('encre-dechire',x,y,s*2*(.6+.4*expo(u*4)),s*1.3,{pal:5,style:ENCRE,z:-.8,t:pas(a,6,18),seed});forme('sceau-brise',x,y,s*(1+.6*expo(u*2)),s*(1+.6*expo(u*2)),{pal:5,z:-.55,t:pas(a,5,20),gain:1.5});
   if(a<9)forme('trait-croix',x,y,s*1.7,s*1.5,{pal:30,z:a<4?1.55:-.5,t:pas(a,3,9),halo:.15,tete:.4+a*.4});
   for(let i=0;i<5+3*n;i++){const v=TAU*rand(i*5+seed),q=.5+s*expo(u)*(.4+.6*rand(i+1));forme('eclat-roche',x+cos(v)*q,y+sin(v)*q,.6*(1-u),.28*(1-u),{pal:5,style:VERRE,rot:v,z:i%3?-.5:1.5,boil:0})}
   return true;
  }
  if(k==='slam'){
   const n=e.power,Z=1.5+n*1.1,u=pas(age,0,26);if(u>=1)return true;const f=e.y;
   for(const c of [-1,1])forme('poussiere-sol',x+c*Z*(.35+.9*expo(u*1.4)),f+.34+.12*n,c*(1.1+.45*n+.5*u),.85+.3*n+.3*u,{pal:DUST,style:MATIERE,z:c>0?1:-.6,t:max(0,u*1.3-.3),seed:seed+c,halo:0});
   if(n)forme('fissure-sol',x,f+.08,Z*1.9,Z*.62,{pal:28,style:MATIERE,z:.75,t:max(0,u*1.6-.6),boil:0,halo:0});
   if(n>1){forme('onde-sol',x,f+.15,Z*3*(.4+.6*expo(u*1.6)),Z*1.05*(.4+.6*expo(u*1.6)),{pal:CRAIE,z:.8,t:-pas(age,4,17)});for(let i=0;i<4+3*n;i++){const v=PI*(.15+.7*rand(i+seed)),q=Z*1.5*expo(u)*(.4+.6*rand(i+4)),r=(.22+.2*rand(i+8))*(1-u*.4);forme('eclat-roche',x+cos(v)*q,f+.2+sin(v)*q-3*u*u,r,r,{pal:28,style:MATIERE,rot:v+u*7,z:i%2?1.2:-.4,boil:0,halo:0})}}
   return true;
  }
  if(k==='land'||k==='jump'||k==='turn'||k==='dodge'||k==='bounce'||k==='tread'){
   if(o.auSol===null)return true;const f=o.auSol,Z=k==='land'?o.masse*.9:k==='tread'?.7:.75,u=pas(age,0,k==='land'?20:15);if(u>=1)return true;
   for(const c of k==='turn'?[-d]:k==='jump'||k==='land'?[-1,1]:[-d])forme(k==='turn'||k==='dodge'?'trainee-fumee':'poussiere-sol',x+c*(.4+.85*expo(u*1.3))*Z,f+.24*Z,c*(1+.35*u)*Z*(k==='turn'||k==='dodge'?1.5:1),(.75+.25*u)*Z,{pal:DUST,style:MATIERE,z:1,t:max(.04,u*1.15-.15),seed:seed+c,halo:0,contour:1});
   if(k==='land'&&o.masse>1.25)forme('fissure-sol',x,f+.06,1.9*Z,.55*Z,{pal:28,style:MATIERE,z:.7,t:max(0,u*1.5-.5),boil:0,halo:0});
   return true;
  }
  return false;
 }

 // ── Anciens effets redessinés. Tout ce qui parle encore en primitives (spéciaux, cinématiques, terrains de balle, Spark Rebirth, Chimère-09)
 // passe ici : chaque primitive prend une forme peinte, choisie d'après l'élément de sa palette.
 const elementDe=pal=>pal===BLUE?4:pal===45?0:pal>45?10:pal>BOSS&&pal<=19?pal-11:pal===37||pal>=39?9:pal<=BOSS?pal:-1;
 const ONDE=['onde-foudre','onde-pinceau','tourne-ballon','onde-pinceau','flamme-couronne','onde-pinceau','onde-pinceau','tourbillon','lentille','eclats-inverses','onde-pinceau','eclats-inverses'],
  ECLAT=['foudre-etoile','gerbe-eau','etoile-coup','etoile-lourde','flamme-gerbe','trait-croix','etoile-coup','gerbe-eau','eclats-aspires','eclats-inverses','gerbe-eau','eclats-inverses'],
  FILE=['eclair-long','ruban-eau','lame-vent','coup-pinceau','flamme-ruban','coup-pinceau','flamme-ruban','ruban-eau','coup-pinceau','dechirure','coup-pinceau','dechirure'],
  AURA=['foudre-fissure','vague','spirale-vent','bouffee','flamme-langue','encre-dechire','flamme-langue','vague','orbites','silhouette-dechiree','vague','silhouette-dechiree'],
  PEINT={poing:'etoile-coup',pied:'etoile-pied',fumee:'bouffee',flamme:'flamme-langue',arc:'croissant',foudre:'foudre-etoile',eclabousse:'gerbe-eau',poussiere:'poussiere-sol',spark:'spark',anneau:'onde-pinceau',fissure:'fissure-sol',trait:'lignes'};
 function traduire(m,K,x,y,z,w,h,pal,t,rot,seed,alpha,extra,planche,T){
  const el=elementDe(pal),mat=pal===DUST,style=mat?MATIERE:LUMIERE,q=el<0?3:el,plat=abs(h)<abs(w)*.45;
  if(m===K.GLOW){if(extra>1.5)lueurSombre(x,y,z,w,pal,alpha);else lueur(x,y,min(w,h)*.8,pal,.5*alpha,z);return true}
  if(m===K.BURST){if(t<1){const s=.45+.55*expo(t*3.2);forme(mat?'nuage-rupture':ECLAT[q],x,y,w*s,h*s,{pal,z:w>2.4&&t>.16&&z>0?-.55:z,t:-pas(t,.25,1),rot,seed,alpha,style});if(!mat&&t<.3)forme('etoile-coup',x,y,w*.55,h*.55,{pal,z:z+.05,rot:rot+seed,gain:1.8,alpha})}return true}
  if(m===K.RING){if(t<1){const s=.1+.86*(1-(1-t)**3);forme(plat?'onde-sol':mat?'onde-pinceau':ONDE[q],x,y,w*s,h*s*(plat?1.5:1),{pal,z:plat||w<2.4||z<0?z:-.6,t:-pas(t,.3,1)*.96,rot:plat?rot:rot+seed*1.7,seed,alpha,style:el===BOSS?VERRE:style,tour:plat||el===0?0:t*.8,contour:1})}return true}
  if(m===K.STREAK){if(t<1){if(h<.3||w<1)aiguille(x+cos(rot)*w*.5,y+sin(rot)*w*.5,w*1.05,h*(1-t*.6),rot,pal,alpha,z);else forme(mat?'trainee-fumee':FILE[q],x,y,w,min(w,h*(el===0?1.6:2)),{pal,z,t:pas(t,.1,1),rot,seed,alpha,style,h:1,boil:.07})}return true}
  if(m===K.BOLT){if(t<1){const vu=floor(T*22)+seed,c=cos(rot+PI/2)*h*.5,s=sin(rot+PI/2)*h*.5;eclair(x+c,y+s,x-c,y-s,min(.16,w*.055)*(1.2-t),{pal,seed:floor(vu)*7,amp:.16*min(1,w/h*1.6)+.05,nb:max(5,min(11,round(h*1.4)+3)),z,alpha,branches:h>3?2:1})}return true}
  if(m===K.SLASH){if(t<1&&(el===4||el===6))forme('flamme-couronne',x,y,w*.98,h*.98,{pal,z,rot,t:pas(t,.35,1),seed,alpha,axe:2,tete:.8,queue:.26,gain:1.1});else if(t<1){const f=el===BOSS?'dechirure':'croissant',W=w*.92,H=h*.92;forme(f,x,y,W,H,{pal,z,rot,t:pas(t,.35,1),seed,alpha,axe:2,tete:1.35-1.25*(1-min(1,t*2.6+.25)),style,gain:1.1})}return true}
  if(m===K.TORNADO){if(t<1)forme(el===4||el===6?'flamme-gerbe':el===1||el===7?'gerbe-eau':'spirale-vent',x,y,h*.95,w*1.15,{pal,z,rot:rot+PI/2+(el===1||el===7?-.8:0),t:pas(t,.2,1),seed,alpha,boil:.13});return true}
  if(m===K.SPIRAL){if(t<1){forme(el===8?'anneau-gravite':el===2?'tourne-ballon':'tourbillon',x,y,w*.95,h*.95,{pal,z,rot,tour:(el===1||el===7?-1:1)*T*(el===8?1.5:3.4),t:-pas(t,.1,1),seed,alpha,style})}return true}
  if(m===K.SMOKE){if(t<1)forme(w/h>1.6?'poussiere-sol':'bouffee',x,y,w*1.05,h*1.15,{pal,z,rot:seed*.7*(w/h>1.6?0:1),t:min(.97,max(0,t*1.12-.12)),seed,alpha:alpha*.95,style:MATIERE,halo:0,contour:1});return true}
  if(m===K.BEAM){if(t<1){const l=h*1.02;forme(el===4||el===6?'flamme-ruban':el===1||el===7?'gerbe-eau':el===0?'eclair-long':'coup-pinceau',x,y,l,w*1.5*(1-t*.4),{pal,z,rot:rot+PI/2,t:pas(t,.35,1),seed,alpha,boil:.12,gain:1.3});if(el!==0)ruban([x-sin(-rot)*-h*.5,y-cos(rot)*h*.5,x,y,x-sin(rot)*h*.5,y+cos(rot)*h*.5],u=>w*.2*(1-t)*sqrt(sin(PI*clamp(u,.01,.99))),{pal,style:el===1||el===7?E.R.EAU:E.R.TRAIT,z:z+.02,alpha,seed})}return true}
  if(m===K.CIRCLE){forme(el===5?'sceau':'orbites',x,y,w,h,{pal,z,rot,t:1-min(1,extra+.02),alpha,gain:1.1,seed});return true}
  if(m===K.ORB){if(w<.75)goutte(x,y,w*1.05,h*.9,PI/2,pal,alpha,z);else if(el===8||el===5)noyau(x,y,w*1.1,h*1.1,pal,t*.8,seed,z);else forme('etoile-coup',x,y,w*1.5,h*1.5,{pal,z,rot:T*3,gain:1.8,alpha});return true}
  if(m===K.CRACK){if(t<1&&!plat)forme(el===6?'griffures':el===0?'foudre-fissure':'fracture',x,y,w,h,{pal,z:min(z,-.5),rot,t:pas(t,.3,1),seed,alpha,halo:.2});else if(t<1)forme('fissure-sol',x,y,w*1.05,max(.5,h*1.7),{pal:el===3?28:pal,style:el===3?MATIERE:LUMIERE,z,rot,t:pas(t,.3,1),seed,alpha,boil:0,halo:.2});return true}
  if(m===K.JAW){if(t<1)forme('machoires',x,y,w*1.1,h*1.1*max(.45,1-pas(t,0,.3)*.55),{pal,z,rot,t:-pas(t,.4,1),alpha,gain:1.2});return true}
  if(m===K.TIGER){forme('tigre',x,y,w*1.35,h*1.35,{pal,z,rot,t:pas(t,.1,1),alpha,gain:1.3,boil:.08});return true}
  if(m===K.HOLE){const s=1-t;if(s>0){forme('anneau-gravite',x,y,w,h*(extra>2.8?.55:.8),{pal,z:z-.05,rot:rot+(extra>2.8?-.55:0),t:t*.9,alpha,gain:1.4,boil:.1,seed});forme('orbites',x,y,w*1.05,h*(extra>2.8?.42:.7),{pal:33,z:z-.06,rot,tour:T*.8,style:ADD,alpha:.8*alpha,t:t*.9});noyau(x,y,w*.5*s,h*.5*s,pal,0,seed,z,.9,alpha)}return true}
  if(m===K.SEG){if(extra>1.5&&extra<2.5)aiguille(x+cos(rot)*w*.5,y+sin(rot)*w*.5,w,h*1.5,rot,pal,alpha,z,1.4);else forme('lame',x,y,w*1.1,max(h*2,.05),{pal,z,rot,alpha:extra<.5?alpha*.9:alpha,style:extra<.5?ENCRE:LUMIERE,boil:0,halo:0});return true}
  if(m===K.STAR){const s=.55+.3*extra;forme('spark',x,y,w*s*1.15,h*s*1.15,{pal,z,rot,gain:1.8,alpha,boil:.03,halo:.7});return true}
  if(m===K.SHARD){aiguille(x+cos(rot)*w*.5,y+sin(rot)*w*.5,w*1.15,h*1.1,rot,pal,alpha,z,.8);return true}
  if(m===K.AURA){if(el===3)pal=DUST;forme(AURA[q],x,y,w*(el===4||el===6?1.05:1.15),h*(el===4||el===6?1:.92),{pal,z,rot,seed:seed+floor(T*7),alpha:alpha*.95,t:.04+.05*sin(T*6+seed),style:el===5?ENCRE:el===3?MATIERE:LUMIERE,boil:.16,gain:.8});return true}
  if(m===K.PEINT){const n=PEINT[planche[extra]];if(n)forme(n,x,y,w*(.75+.3*expo(t*2.5)),h*(.75+.3*expo(t*2.5)),{pal:n==='fissure-sol'?28:pal,z,rot,t:(n==='onde-pinceau'||n.startsWith('etoile')?-1:1)*pas(t,.25,1),seed,alpha,style:mat||n==='fissure-sol'?MATIERE:LUMIERE});return true}
  return false;
 }
 const lueurSombre=(x,y,z,w,pal,alpha)=>forme('bouffee',x,y,w,w*.9,{pal,style:ENCRE,z:z-.05,alpha:alpha*.55,t:.25,contour:0,boil:.1,halo:0});

 // ── Image d'impact : une ou deux images, dans la zone du choc seulement. Les corps passent en silhouette devant un éclat clair, puis l'inverse.
 // Réservée aux coups qui comptent, jamais deux fois en moins d'une seconde, absente avec « Flashs réduits ».
 function image(list){
  if(!cfg.flash)return null;let best=null,vu=0;
  for(const e of list)if(e.type==='finish'||e.type==='ko'||e.type==='detonate'&&e.power>1||e.type==='hit'&&niveau(e)>=4&&(e.famille==='critique'||e.charge>=.9)){const at=e.type==='detonate'?e.age-5:e.age;if(at>=0&&at<(e.type==='finish'?3:2))best={e,at};else if(e.age>2)vu++}
  return best&&!vu?{e:best.e,dark:best.at===1,local:true,at:best.at}:null;
 }
 function dessinerImage(h,pal){
  // Chaque athlète a son éclat et son inclinaison : jamais deux fois la même silhouette blanche.
  const {e}=h,x=e.cx??e.x,y=e.cy??e.y,s=e.type==='finish'||e.type==='ko'?15:9.5,d=e.dir||1,q=pal<BOSS?pal:0,r=(q*.73)%1.2-.5;
  forme(['encre-eclat','encre-dechire','encre-griffe'][q%3],x,y,s*1.35,s*1.05,{pal:h.dark?CRAIE:pal,style:h.dark?LUMIERE:ENCRE,z:-3.2,rot:r*d,seed:q,boil:0,gain:2,contour:3});
  forme(['etoile-lourde','etoile-coup','trait-croix','etoile-lourde','etoile-pied'][q%5],x+d*s*.12,y,d*s*.95,s*.95,{pal:h.dark?pal:CRAIE,style:h.dark?ENCRE:LUMIERE,z:-3.1,rot:(e.ang!=null&&d>0?e.ang*.5:0)-r*.5*d,boil:0,gain:2,contour:3});
 }
 // Déformation locale de l'image : quelques pixels poussés autour d'un choc critique, d'une gravité ou d'un KO. Rien avec « Flashs réduits » ou « Caméra calme ».
 const ondes=[0,1,2].map(()=>({x:0,y:0,r:0,k:0}));
 function deformations(g,list){
  let n=0;for(const o of ondes)o.k=0;if(!cfg.flash||cfg.calm||(cfg.vfx??10)<5)return ondes;
  const add=(x,y,r,k)=>{if(n<3)Object.assign(ondes[n++],{x,y,r,k})};
  for(const e of list){
   const src=e.source??e.id,x=e.cx??e.x,y=e.cy??e.y;
   if((e.type==='hit'||e.type==='finish')&&e.age<12){const v=niveau(e),k=(1-e.age/12)**2;if(src===8&&v>1)add(x,y,.9+.35*v,(e.age<3?-.5:.45)*k);else if(src===BOSS&&v>2)add(x,y,1+.4*v,.4*k*(e.age%4<2?1:-1));else if(v>=5||src===2&&v>=3)add(x,y,1.2+.45*v+e.age*.22,.42*k)}
   else if(e.type==='pot'&&e.age<14)add(x,y+1.2,3,(e.age<6?-.8:.5)*(1-e.age/14));
  }
  for(const p of g.ps){if(p.hole)add(p.hole.x,p.hole.y+.3,1.3,-.28);const b=p.ball;if(p.id===2&&b&&(b.level||1)>1)add(b.x,b.y,.8+.2*b.level,-.2*b.level/2)}
  return ondes;
 }
 // Ancien ou nouveau dessin : l'ancien reste entier, pour comparer.
 let moderne=true;try{moderne=localStorage.getItem('hors-cadre-vfx-ancien')!=='1'}catch{}
 return {set memoire(_){for(const m of memoire){m.n=0;m.act=null;m.clock=-1;m.choix=''}},COUCHES,BORNES,RECETTES,neutre,propre,niveau,jouer,event,charge,garde,trainee,comete,lance,retenir,sillage,traduire,image,dessinerImage,deformations,recette,
  get essai(){return essai},set essai(v){essai=v},get reglages(){return reglages},regler(k,r){if(r)reglages[k]=r;else delete reglages[k];ranger()},restaurer(d){reglages=propre(d);ranger()},
  get moderne(){return moderne&&E.noms.length>0},set moderne(v){moderne=v}};
})();
