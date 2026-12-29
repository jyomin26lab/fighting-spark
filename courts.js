'use strict';
// GESTES DE TERRAIN. Volley et tennis : frappes, plongeons, sauvetages et Super Shots, en valeurs. Les règles et le ballon sont dans sport.js,
// les poses dans gestes-sport.js. Aucun de ces gestes n'existe pendant un duel : les fiches de coups des combattants ne changent pas.
// Une frappe : nom, préparation, phase active, récupération, puis la zone où la balle se prend, devant le joueur et depuis ses pieds.
const stroke=(name,prep,active,recovery,x,y,w,h)=>({...move(name,prep,active,recovery,0,0,0,0,x,y,w,h,'pose'),court:true});
const aerial=(m,o)=>({...m,air:{g:.86,x:1,y:1,ctl:1,fall:.95,push:0,lag:.6,stall:0,...o}});
const strokes={
 volley:{jab:stroke('court.bump',3,7,11,.5,1.35,1.75,2.4),side:stroke('court.drive',5,6,13,.75,1.75,1.8,2.2),up:stroke('court.set',4,7,11,.3,2.15,1.7,2.2),down:stroke('court.dig',3,8,12,.75,.75,2,1.5),
  dash:stroke('court.run_hit',4,8,14,.85,1.3,1.9,2.2),heavy:stroke('court.power_hit',10,6,18,.75,1.95,1.9,2.6),heavyU:stroke('court.sky_ball',10,6,18,.3,2.1,1.9,2.6),heavyD:stroke('court.flat_hit',10,6,18,.9,1.15,2.1,2),
  air:aerial(stroke('court.tip',3,9,9,.5,1.9,1.9,2.3)),airF:aerial(stroke('court.spike',5,7,12,.65,2.1,1.9,2.4),{stall:5}),airB:aerial(stroke('court.back_hit',5,7,12,-.55,2,1.9,2.3)),
  airU:aerial(stroke('court.jump_set',4,8,10,.15,2.3,1.8,2.2)),airD:aerial(stroke('court.hammer',7,7,13,.55,2,1.9,2.6),{stall:8})},
 tennis:{jab:stroke('court.forehand',4,6,11,.85,1.35,2.1,2.3),side:stroke('court.topspin',6,6,13,.95,1.4,2.2,2.3),up:stroke('court.lob',5,6,12,.75,1.7,2,2.5),down:stroke('court.slice',4,7,12,.95,.95,2.2,1.8),
  dash:stroke('court.run_shot',5,7,14,1.05,1.3,2.2,2.2),heavy:stroke('court.power_drive',11,6,18,.95,1.6,2.2,2.6),heavyU:stroke('court.moon_ball',11,6,18,.7,1.9,2,2.7),heavyD:stroke('court.drop_shot',9,6,16,.95,1.1,2.2,2),
  air:aerial(stroke('court.volley',3,8,9,.8,1.6,2.1,2.4)),airF:aerial(stroke('court.air_drive',5,7,12,.9,1.8,2.1,2.5)),airB:aerial(stroke('court.air_backhand',5,7,12,-.8,1.7,2.1,2.4)),
  airU:aerial(stroke('court.high_volley',4,8,10,.4,2.4,2,2.2)),airD:aerial(stroke('court.overhead',7,7,13,.7,2.3,2,2.7),{stall:6})}};
for(const k in strokes)Object.assign(strokes[k],{jab2:strokes[k].jab,jab3:strokes[k].jab,grab:strokes[k].jab});
// SAUVETAGES. wind : anticipation ; fly : impulsion et suspension ; slide : glissade ; rise : se relever. speed : élan le plus fort, hop : hauteur du vol.
// reach, r : bras tendus (ou raquette) et tolérance autour. free : part de la relevée à finir après une balle sauvée.
const saves={
 dive:{wind:4,fly:20,slide:10,rise:16,speed:.27,hop:.3,reach:1.7,r:.62,free:.7},
 lunge:{wind:3,fly:15,slide:8,rise:10,speed:.24,hop:0,reach:1.75,r:.7,free:.5}};
// Du centre du corps au bout des doigts, à plat ventre ; au tennis, la raquette s'ajoute. Mesuré sur les modèles.
const stretch=[2.45,1.85,1.6,2.3,1.95,1.5,1.65,2.05,1.65,1.75,2.6];
const saveMoves=Object.fromEntries(Object.entries(saves).map(([k,o])=>[k,{...stroke(k==='dive'?'court.dive':'court.lunge',o.wind,o.fly,o.slide+o.rise,1,.6,2,1.2),save:o}]));
// La fiche d'un geste dans un match à deux camps ; rien ailleurs, ni pour les techniques propres à chaque athlète.
const courtBook=new Map();
const courtMove=(m,key)=>m?.camps?strokes[m.kind][key]||saveMoves[key]||(key==='super'?superMove:null):null;
function bookIn(m,id){
 if(!m?.camps)return books[id];
 const k=m.kind+id;if(!courtBook.has(k))courtBook.set(k,{...books[id],...strokes[m.kind],...saveMoves});return courtBook.get(k);
}
// SUPER SHOTS, dans l'ordre du registre. hold : la balle reste en main pendant la préparation (l'adversaire la voit venir) ; angle : élévation
// voulue ; speed, pace : force et rythme ; walls : murs recherchés ; bank : rebond des murs, du plafond et du sol permis. fly change la course à chaque fraction de pas.
// Tout tient dans des champs simples du ballon : la prédiction, l'ordinateur, la flèche et le jeu lisent la même course.
const turnBall=(b,a)=>{const c=Math.cos(a),s=Math.sin(a),{vx,vy}=b;b.vx=vx*c-vy*s;b.vy=vx*s+vy*c};
const superMove={...stroke('court.super',30,6,18,0,0,0,0)};
const supers=[
 // Naël : saut, foudre, et la balle s'abat ; la première surface permise la relance plus fort.
 {name:'super.thunder_dunk',hold:28,rise:1.5,angle:[-34,58],speed:.66,pace:.8,bank:1.12,g:.7,fly(b,dt){if(b.supT>7)b.vy-=.011*dt}},
 // Aya : elle rend la force reçue (supA, bornée) dans un courant qui ondule.
 {name:'super.tidal_reversal',hold:30,rise:0,angle:[30,44],speed:.46,pace:.82,g:1.6,fly(b,dt){turnBall(b,.05*Math.cos(b.supT*.13)*dt*b.supD)}},
 // Téo : départ trop haut, puis la balle change d'avis.
 {name:'super.phantom_curve',hold:26,rise:.8,angle:[22,40],speed:.44,pace:.8,g:.7,fly(b,dt){const t=b.supT;turnBall(b,(t<14?.03:t<44?-.052:0)*dt*b.supD)}},
 // Malo : tout droit, et les murs la rendent plus forte.
 {name:'super.meteor_breaker',hold:36,rise:0,angle:[8,30],speed:.8,pace:.86,bank:1.04,walls:1,g:1.05},
 // Yara : une ondulation que l'on peut lire.
 {name:'super.samba_infernal',hold:28,rise:.7,angle:[24,40],speed:.44,pace:.84,g:1.3,fly(b,dt){b.vy+=.046*Math.cos(b.supT*.21)*dt}},
 // Lin : la balle reste en l'air, puis part d'un coup.
 {name:'super.eight_extremities',hold:22,rise:0,angle:[20,34],speed:.62,pace:.84,g:1.9,time:t=>t<17?.07:t<22?.07+(t-17)*.25:1.32},
 // Arun : elle monte, le tigre la rabat.
 {name:'super.tigers_roar',hold:34,rise:.6,angle:[44,56],speed:.48,pace:.84,g:.9,fly(b,dt){if(b.vy<.05){b.vy-=.022*dt;b.vx*=1+.004*dt}}},
 // Mako : la vague porte la balle, puis le requin plonge.
 {name:'super.megalodon_rush',hold:30,rise:0,angle:[34,46],speed:.42,pace:.86,g:1,fly(b,dt){if(b.vy<0){b.vx+=.0045*dt*b.supD;b.vy-=.011*dt}else b.vy+=.012*Math.sin(b.supT*.4)*dt}},
 // Ewan : très haut, puis à la verticale sur le point choisi (supX).
 {name:'super.hole_in_one',hold:32,rise:0,angle:[74,80],speed:.46,pace:.86,g:.85,fly(b,dt){const d=b.supX-b.x,near=Math.abs(d)<.5;b.vx=near?b.vx*(1-.3*dt)+d*.05*dt:toward(b.vx,clamp(d*.05,-.34,.34),.02*dt);if(near&&b.vy<.12)b.vy-=.02*dt}},
 // Venus : la balle s'ouvre comme une fleur, monte dans une boucle courte, puis glisse droit sur son point.
 {name:'super.crystal_bloom',hold:30,rise:.5,angle:[28,42],speed:.45,pace:.82,g:1,fly(b,dt){const t=b.supT;turnBall(b,(t>8&&t<30?.034*Math.sin((t-8)/22*Math.PI*2):0)*dt*b.supD)}},
 // Alessia : un trait bas et tendu, puis le lion relance la balle d'un coup de patte en plein vol.
 {name:'super.affresco_volante',hold:32,rise:.3,angle:[14,34],speed:.46,pace:.82,g:1.1,fly(b,dt){if(b.supT>=26&&b.supT-dt<26)b.vy=.25}},
 // CHIMÈRE-09 : la signature de l'adversaire, puis une autre (supA, supB).
 {name:'super.unstable_spark',hold:32,rise:.9,angle:[24,44],speed:.54,pace:.8,g:.7,mix:true}];
const superOf=b=>{const s=supers[b.sup];return s?.mix?{...s,...supers[b.supT<20?b.supA:b.supB],bank:1}:s};
