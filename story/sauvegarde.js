'use strict';
// HISTOIRE, LA PARTIE ET SA SAUVEGARDE. Des données seules : ni image, ni son. Une partie est un objet simple, écrit tel quel dans le navigateur.
// Tout ce qui vient du stockage ou d'un fichier importé est relu champ par champ : une valeur inconnue prend sa valeur de départ.
const Partie=(()=>{
 const KEY='fighting-spark-histoire',V=1,SLOTS=3,TOP=12;
 const STATS=Regles.STATS,HEURES=['aube','matin','soir'];
 // Étapes de l'Acte 1, dans l'ordre. L'Acte 2 ajoutera les siennes à la suite ; « libre » reste la dernière.
 const ETAPES=['reveil','maman','sortir','labo','choix','tuto','route','ren','mei','kai','pont','academie','coach','journee','soir','alarme','fin','libre'];
 const whole=(v,lo,hi,d)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:d,word=(v,d='',n=40)=>typeof v==='string'&&/^[\w./-]+$/.test(v)&&v.length<=n?v:d,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 // Un prénom : lettres de n'importe quelle langue, chiffres, espace, tiret, apostrophe ; dix signes.
 const nom=v=>typeof v==='string'?[...v.normalize('NFC')].filter(ch=>/[\p{L}\p{N} '’-]/u.test(ch)).slice(0,10).join('').replace(/^\s+/,''):'';
 const x9=o=>Object.keys(o).length,table=(v,test,max=1500)=>{const out={};for(const [k,x] of Object.entries(obj(v)).slice(0,max))if(word(k)&&test(x))out[k]=x;return out};
 // Ce que chaque adversaire a retenu du joueur : {n rencontres, g victoires du joueur, h {situation:{geste:poids}}} (ai/perception.js).
 const court=(v,max)=>Object.entries(obj(v)).filter(([k])=>/^[\w+-]{1,16}$/.test(k)).slice(0,max);
 function souvenirs(v){
  const out={};for(const [k,r] of court(v,30)){const h={};for(const [w,t] of court(obj(r).h,12)){const l=court(t,20).filter(([,x])=>Number.isFinite(x)&&x>=.3&&x<=99);if(l.length)h[w]=Object.fromEntries(l.map(([a,x])=>[a,Math.round(x*10)/10]))}out[k]={n:whole(obj(r).n,0,999,0),g:whole(obj(r).g,0,999,0),h}}
  return out;
 }
 const neuve=()=>({v:V,acte:1,nom:'',fiche:wardrobe.fresh(),style:null,xp:0,niveau:1,points:0,stats:Object.fromEntries(STATS.map(k=>[k,0])),maitrise:Array(10).fill(0),speciaux:[null,null,null,null],
  etape:'reveil',drapeaux:{},relations:{},garde:{},objets:{},pv:Regles.SANTE.depart,pins:{},epingles:Array(Regles.SEUILS.length).fill(null),effets:{},chance:false,repos:'maison',lieu:{id:'chambre',x:-2.2,z:-1.4,dir:0},heure:'aube',temps:0,le:0,pose:0,vus:[],rivaux:{}});
 function lire(d){
  d=obj(d);if(d.v>V||!whole(d.v,1,V,0))return null; // une partie d'une version future n'est pas abîmée : elle est refusée
  const p=neuve(),L=obj(d.lieu),fin=Number.isFinite;p.acte=whole(d.acte,1,9,1);p.nom=nom(d.nom);if(!p.nom)return null;
  p.fiche=wardrobe.clean(d.fiche);p.style=whole(d.style,0,9,null);p.niveau=whole(d.niveau,1,TOP,1);p.xp=whole(d.xp,0,xpPour(p.niveau)-1,0);
  // Les cinq statistiques d'avant deviennent six : chaque point placé reste un point placé.
  const S=obj(d.stats),n0=k=>whole(S[k],0,TOP-1,0),vieux='mobilite' in S;for(const k of STATS)p.stats[k]=n0(k);if(vieux){p.stats.vitesse=Math.ceil(n0('mobilite')/2);p.stats.agilite=floor(n0('mobilite')/2);p.stats.spark=min(TOP-1,n0('maitrise')+n0('energie'))}
  // Chaque niveau vaut un point : le total se vérifie, un fichier retouché ne donne pas plus fort que prévu.
  while(STATS.reduce((s,k)=>s+p.stats[k],0)>p.niveau-1){const k=STATS.reduce((a,b)=>p.stats[b]>p.stats[a]?b:a);p.stats[k]--}
  p.points=p.niveau-1-STATS.reduce((s,k)=>s+p.stats[k],0);
  if(Array.isArray(d.maitrise))p.maitrise=p.maitrise.map((_,i)=>whole(d.maitrise[i],0,999,0));if(Array.isArray(d.speciaux))p.speciaux=p.speciaux.map((_,i)=>whole(d.speciaux[i],0,9,p.style));
  p.etape=ETAPES.includes(d.etape)?d.etape:'reveil';if(p.style==null&&ETAPES.indexOf(p.etape)>ETAPES.indexOf('choix'))p.etape='labo';
  p.drapeaux=table(d.drapeaux,x=>x===true||Number.isInteger(x));p.relations=table(d.relations,x=>whole(x,-20,100,null)!=null);p.garde=table(d.garde,x=>x===true);p.objets=table(d.objets,x=>whole(x,1,99,null)!=null);
  p.lieu={id:word(L.id,'chambre'),x:fin(L.x)?clamp(L.x,-420,420):0,z:fin(L.z)?clamp(L.z,-420,420):0,dir:fin(L.dir)?L.dir:0};p.heure=HEURES.includes(d.heure)?d.heure:'matin';
  p.pins=table(d.pins,x=>x===true);for(const k in p.pins)if(!Regles.PINS[k])delete p.pins[k];p.effets=table(d.effets,x=>whole(x,1,9,null)!=null);for(const k of Object.keys(p.effets))if(!Regles.OBJETS[k]?.duels||x9(p.effets)>Regles.EFFETS_MAX)delete p.effets[k];else p.effets[k]=min(p.effets[k],Regles.OBJETS[k].duels);
  if(Array.isArray(d.epingles))d.epingles.slice(0,Regles.emplacements(p.niveau)).forEach((id,i)=>{if(p.pins[id]&&!p.epingles.includes(id))p.epingles[i]=id});
  if(word(d.suivie))p.suivie=d.suivie;{const n=obj(d.nav);if(word(n.lieu)&&fin(n.x)&&fin(n.z))p.nav={lieu:n.lieu,x:clamp(n.x,-420,420),z:clamp(n.z,-420,420),type:word(n.type,'libre'),...(word(n.id)?{id:n.id}:{})}}{const n=obj(d.velo);if(word(n.lieu)&&fin(n.x)&&fin(n.z))p.velo={lieu:n.lieu,x:clamp(n.x,-420,420),z:clamp(n.z,-420,420),dir:fin(n.dir)?n.dir:0}}p.chance=d.chance===true;p.repos=word(d.repos,'maison');
  // Une partie d'avant le sac à pin's reçoit ceux que son histoire a déjà mérités.
  if(!d.pins){const f=p.drapeaux;for(const [k,ok] of [['foyer',f.sac_recu],['ren',f.ren_rencontre],['mei',f.mei_rencontree],['kai',f.duel_kai===2],['seicho',apres(p,'coach')]])if(ok){p.pins[k]=true;Regles.equiper(p,k)}}
  p.pv=whole(d.pv,0,Regles.pvMax(p),Regles.pvMax(p));p.temps=whole(d.temps,0,1e9,0);p.pose=whole(d.pose,0,5,0);p.le=whole(d.le,0,9e15,0);if(Array.isArray(d.vus))p.vus=[...new Set(d.vus.map(x=>word(x)).filter(Boolean))].slice(0,40);
  p.rivaux=souvenirs(d.rivaux);
  return p;
 }
 // ── Rangement : trois emplacements. Un emplacement illisible reste vide à l'écran et n'est effacé que si le joueur y commence une partie.
 let memoire=null;
 function tout(){
  if(memoire)return memoire;let d;try{d=JSON.parse(localStorage.getItem(KEY))}catch{}
  return memoire=Array.from({length:SLOTS},(_,i)=>{const s=obj(d).slots?.[i];return s?lire(s):null});
 }
 function ecrire(){try{localStorage.setItem(KEY,JSON.stringify({v:V,slots:tout()}));return true}catch{return false}}
 const poser=(i,p)=>{tout()[i]=p&&JSON.parse(JSON.stringify({...p,le:Date.now()}));return ecrire()};
 const exporter=i=>JSON.stringify({jeu:'fighting-spark',histoire:V,partie:tout()[i]},null,1);
 const importer=s=>{let d;try{d=JSON.parse(s)}catch{return null}return obj(d).jeu==='fighting-spark'?lire(obj(d).partie):null};

 // ── Progression. Les écarts restent petits : tout miser sur une statistique vaut moins d'un dixième (story/regles.js).
 const xpPour=n=>70+45*(n-1);
 // Ajoute de l'expérience ; rend le nombre de niveaux gagnés. Chaque niveau donne un point que le joueur place lui-même. Le plafond qui monte ne relève pas quelqu'un d'épuisé.
 function gagner(p,n){let up=0;const pv=Regles.pvMax(p);p.xp+=Math.round(n);while(p.niveau<TOP&&p.xp>=xpPour(p.niveau)){p.xp-=xpPour(p.niveau);p.niveau++;p.points++;up++}if(p.niveau>=TOP)p.xp=min(p.xp,xpPour(TOP)-1);if(p.pv)p.pv+=Regles.pvMax(p)-pv;return up}
 const min=Math.min;
 function placer(p,k){if(p.points<1||!STATS.includes(k))return false;const pv=Regles.pvMax(p);p.points--;p.stats[k]++;if(p.pv)p.pv+=Regles.pvMax(p)-pv;return true}
 // Maîtrise d'une discipline : quatre paliers, chacun ouvre une amélioration de ses techniques.
 const PALIERS=[0,40,110,220],palier=(p,id)=>PALIERS.findLastIndex(n=>(p.maitrise[id]||0)>=n);
 const mods=(p,effets)=>Regles.mods(p,palier(p,p.style??0),effets);
 const floor=Math.floor;
 const lier=(p,qui,n)=>{p.relations[qui]=clamp((p.relations[qui]||0)+n,-20,100)};
 const apres=(p,e)=>ETAPES.indexOf(p.etape)>=ETAPES.indexOf(e);
 return {souvenirs,KEY,V,SLOTS,TOP,STATS,ETAPES,HEURES,PALIERS,nom,neuve,lire,tout,poser,exporter,importer,xpPour,gagner,placer,palier,mods,lier,apres,oublier(){memoire=null}};
})();
