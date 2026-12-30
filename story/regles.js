'use strict';
// HISTOIRE, LES RÈGLES DU JEU DE RÔLE. Santé, statistiques, objets, pin's : des nombres seuls, tous réglables ici. Ni image, ni son, ni sauvegarde.
// Trois couches jamais mélangées : ce que le joueur a construit (niveau, stats), ce qu'il porte (epingles), ce qui passe (effets). Tout le reste se recalcule.
const Regles=(()=>{
 const {min,max,round,exp,floor}=Math;
 // part : points de santé perdus par point de dégâts reçu en duel ; defaite : ce que coûte une défaite en plus ; plafond : le pire combat possible.
 const SANTE={depart:100,niveau:3,vitalite:90,part:.14,defaite:10,plafond:45,bas:.3,moyen:.7};
 const STATS=['vitalite','puissance','defense','vitesse','agilite','spark'];
 // Emplacements de pin's : le niveau qui ouvre chacun. L'Acte 1 seul mène au niveau 4, tout explorer vers 8, le sommet est à 12.
 const SEUILS=[1,2,4,6,8,10],emplacements=n=>SEUILS.filter(s=>n>=s).length;

 // ── Objets du sac. soin : points rendus (1e3 : tout). Un effet dure « duels » combats ; on n'en porte que deux à la fois.
 const OBJETS={pomme:{soin:10,prix:1},onigiri:{soin:20,prix:2},sandwich:{soin:35,prix:3},bento:{soin:60,prix:5},repas:{soin:1e3},plat:{soin:1e3},
  isotonique:{duels:2,prix:2,mods:{guard:.93,regen:1.1}},barre:{duels:2,prix:3,mods:{damage:1.05}},chaussures:{duels:3,prix:4,mods:{speed:1.05,accel:1.08,air:1.05}},serviette:{duels:1,prix:2,fatigue:.75},fragment:{duels:2,prix:4,mods:{meter:1.1}}};
 const EFFETS_MAX=2,soins=Object.keys(OBJETS).filter(k=>OBJETS[k].soin),boosts=Object.keys(OBJETS).filter(k=>OBJETS[k].duels);

 // ── Pin's. r : rareté (0 commun, 1 rare, 2 épique, 3 légendaire). Une rareté dit la difficulté à le trouver et l'originalité de l'effet, pas sa force.
 // pv, soin, xp, victoire, chance, flair : hors combat. mods : les écarts de duel.js. bas : ces écarts, seulement quand la santé est basse.
 // Situations lues par duel.js : jambes, varie, pres, contre, plein (charge pleine), juste (garde au dernier moment), lotus (garde qui remplit l'Ultime).
 const PINS={
  foyer:{r:0,pv:10,stades:[{},{r:1,pv:15,soin:1.05}]}, // il grandit avec l'histoire : un stade par acte terminé
  ren:{r:0,mods:{speed:1.03,accel:1.05}},mei:{r:0,soin:1.1},kai:{r:2,mods:{rage:1.08}},seicho:{r:1,xp:1.05},kanda:{r:1,mods:{meter:1.08}},null:{r:3,mods:{first:1.25}},
  filante:{r:1,mods:{speed:1.05}},champion:{r:1,pv:10},souffle:{r:1,victoire:6},legers:{r:0,mods:{air:1.06,recover:.95}},combatif:{r:2,bas:{damage:1.09}},gourmand:{r:0,soin:1.2},etincelle:{r:0,mods:{meter:1.06}},chance:{r:3,chance:1},explorateur:{r:0,flair:1},prodige:{r:2,xp:1.1},
  // Ceux que donnent les habitants : de petits effets, un par histoire.
  pousse:{r:1,victoire:4},banc:{r:1,mods:{aerial:1.04}},prenom:{r:0,xp:1.03},express:{r:1,mods:{accel:1.07,speed:1.02}},poisson:{r:1,mods:{recover:.93}},chaussette:{r:0,pv:5},festival:{r:1,victoire:5},fresque:{r:1,soin:1.12},chat:{r:2,soin:1.25},carton:{r:1,mods:{meter:1.07}},lanterne:{r:2,bas:{taken:.92}},hibou:{r:2,pv:5,xp:1.06},
  // Les écussons des quatre familles : le même effet pour les quatre, aucune n'aide mieux qu'une autre.
  voie:{r:1,victoire:4},ring:{r:1,victoire:4},stade:{r:1,victoire:4},atelier:{r:1,victoire:4},
  nael:{r:2,mods:{aerial:1.07}},aya:{r:2,mods:{juste:.35}},teo:{r:2,mods:{jambes:1.06}},malo:{r:2,mods:{heavy:1.06}},yara:{r:2,mods:{varie:1.09}},lin:{r:2,mods:{pres:1.08}},arun:{r:2,mods:{contre:1.12}},mako:{r:2,mods:{recover:.88,double:1.05}},ewan:{r:2,mods:{plein:1.1}},venus:{r:2,mods:{lotus:1.1}},alessia:{r:2,mods:{launch:1.07}}
 };
 const stade=(p,id)=>PINS[id].stades?min(PINS[id].stades.length-1,p.drapeaux.acte1_fini||p.drapeaux.demo_terminee?1:0):0,pin=(p,id)=>({...PINS[id],...PINS[id].stades?.[stade(p,id)]});
 const portes=p=>(p.epingles||[]).filter(id=>id&&p.pins[id]).map(id=>pin(p,id)),fois=(p,k)=>portes(p).reduce((v,q)=>v*(q[k]||1),1),somme=(p,k)=>portes(p).reduce((v,q)=>v+(q[k]||0),0);

 // ── Statistiques. Chaque niveau les fait toutes grandir un peu ; le point choisi compte triple. L'effet s'essouffle : le premier point apporte plus que le dixième.
 const pvBase=p=>SANTE.depart+SANTE.niveau*(p.niveau-1)+round(SANTE.vitalite*(1-exp(-p.stats.vitalite/14)));
 const valeur=(p,k)=>k==='vitalite'?pvBase(p):10+(p.niveau-1)+3*p.stats[k],force=(p,k)=>1-exp((10-valeur(p,k))/30);
 const pvMax=p=>pvBase(p)+somme(p,'pv'),part=p=>p.pv/pvMax(p),etat=p=>part(p)<=SANTE.bas?'bas':part(p)<=SANTE.moyen?'moyen':'haut';
 // Ce que la partie donne au duel. m : palier de maîtrise de la discipline jouée.
 const BORNES={damage:[1,1.2],launch:[1,1.12],speed:[1,1.18],air:[1,1.18],accel:[1,1.3],special:[1,1.2],ult:[1,1.12],meter:[1,1.5],aerial:[1,1.12],taken:[.85,1],guard:[.6,1],recover:[.75,1],heavy:[1,1.12],rage:[1,1.12]};
 function mods(p,m=0,effets=true){
  const f=Object.fromEntries(STATS.map(k=>[k,force(p,k)])),o={damage:1+.11*f.puissance,launch:1+.05*f.puissance,charge:1+.17*f.puissance+(m>1?.08:0),speed:1+.1*f.vitesse,accel:1+.16*f.vitesse,air:1+.1*f.agilite,recover:1-.12*f.agilite,tech:floor(4*f.agilite)+(m>2?1:0),taken:1-.1*f.defense,guard:1-.24*f.defense,special:1+.07*f.spark+(m>0?.03:0),meter:1+.22*f.spark+(m>2?.06:0),ult:1+.08*f.spark};
  for(const l of [...portes(p).flatMap(q=>[q.mods,part(p)<=SANTE.bas&&q.bas]),...(effets?Object.keys(p.effets).map(k=>OBJETS[k].mods):[])])for(const k in l||{})o[k]=(o[k]??1)*l[k];
  for(const k in BORNES)if(o[k]!=null)o[k]=max(BORNES[k][0],min(BORNES[k][1],o[k]));return o;
 }
 // Sa course en exploration suit la vitesse, un peu.
 const allure=p=>mods(p,0,false).speed,xp=(p,n)=>round(n*min(1.2,fois(p,'xp')));

 // ── Santé. Équiper un pin's de vitalité ne soigne jamais ; le retirer ne laisse rien au-dessus du maximum.
 const caler=p=>{p.pv=max(0,min(pvMax(p),round(p.pv)))},soigner=(p,n)=>{const a=p.pv;p.pv=min(pvMax(p),a+max(0,round(n)));return p.pv-a};
 const gainDe=(p,id)=>min(pvMax(p)-p.pv,round(OBJETS[id].soin*min(1.4,fois(p,'soin'))));
 // Après un vrai duel. subi : dégâts reçus. Rend ce qui a changé ; à zéro, l'histoire s'occupe de l'épuisement. plancher : un duel du récit laisse toujours debout.
 function apresDuel(p,{subi=0,gagne=true,abandon=false,plancher=0}){
  const avant=p.pv,brut=subi*SANTE.part+(!gagne&&!abandon?SANTE.defaite:0),q=Object.keys(p.effets).reduce((v,k)=>v*(OBJETS[k].fatigue||1),1);
  p.pv=max(plancher,avant-round(min(SANTE.plafond,brut)*(1-.35*force(p,'defense'))*q));let sauve=false;
  if(p.pv<=0&&!p.chance&&somme(p,'chance')){p.pv=1;p.chance=sauve=true}
  const perte=avant-p.pv,soin=gagne&&!abandon&&p.pv>0?soigner(p,somme(p,'victoire')):0;for(const k of Object.keys(p.effets))if(!--p.effets[k])delete p.effets[k];
  return {avant,perte,soin,sauve};
 }
 // Dormir, manger à la maison : tout revient, et Dernière chance se recharge.
 const reposer=(p,lieu)=>{const a=p.pv;p.pv=pvMax(p);p.chance=false;if(lieu)p.repos=lieu;return p.pv-a};

 // ── Sac. Rien ne se consomme pour rien : santé pleine ou effet déjà là, l'objet reste.
 const donner=(p,id,n=1)=>{p.objets[id]=min(99,(p.objets[id]||0)+n)};
 const utile=(p,id)=>!!p.objets[id]&&!!OBJETS[id]&&(OBJETS[id].soin?p.pv<pvMax(p):!p.effets[id]&&Object.keys(p.effets).length<EFFETS_MAX);
 // Ce qu'il mangerait de lui-même : le plus nourrissant dont rien ne se perd, sinon le plus léger. Rien s'il n'a pas faim.
 const juste=p=>{const l=soins.filter(k=>utile(p,k)),q=l.filter(k=>gainDe(p,k)<pvMax(p)-p.pv);return q.at(-1)||l[0]||null};
 function utiliser(p,id){if(!utile(p,id))return null;if(!--p.objets[id])delete p.objets[id];if(OBJETS[id].soin)return {soin:soigner(p,gainDe(p,id))};p.effets[id]=OBJETS[id].duels;return {effet:id}}
 const obtenir=(p,id)=>{if(!PINS[id]||p.pins[id])return false;p.pins[id]=true;return true};
 // place : l'emplacement voulu ; sans lui, le premier libre. Un pin's n'est jamais porté deux fois.
 function equiper(p,id,place=p.epingles.slice(0,emplacements(p.niveau)).indexOf(null)){if(!p.pins[id]||place<0||place>=emplacements(p.niveau))return false;const i=p.epingles.indexOf(id);if(i>=0)p.epingles[i]=null;p.epingles[place]=id;caler(p);return true}
 function retirer(p,id){const i=p.epingles.indexOf(id);if(i<0)return false;p.epingles[i]=null;caler(p);return true}
 return {SANTE,STATS,SEUILS,OBJETS,PINS,EFFETS_MAX,soins,boosts,emplacements,stade,pin,valeur,force,pvBase,pvMax,part,etat,mods,allure,xp,soigner,gainDe,apresDuel,reposer,donner,utile,juste,utiliser,obtenir,equiper,retirer,porte:(p,k)=>somme(p,k)>0,caler};
})();
