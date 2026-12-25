'use strict';
// CHIMÈRE-09, la fiche : corps, coups, durées. Chargée juste après moves.js, elle ajoute un dixième combattant sans entrer dans « roster »
// (les neuf athlètes : parade, parcours Arcade, éditeurs). Mêmes champs que les autres : le moteur, les collisions et le ressenti les lisent pareil.
// ghost : le coup part des bras spectraux ou d'une énergie, sa zone n'est pas bornée par les membres.
{
 const f={name:'fighter.chimera',sport:'sport.chimera',speed:.168,weight:1.34,reach:1,names:['move.spark_singularity','move.unstoppable_anomaly','move.abyssal_ascension','move.adaptive_counter','move.project_zero'],id:BOSS};
 fighters[BOSS]=f;
 specials[BOSS]=[move('',12,1,8,0,0,0,0,0,0,0,0,'pose'),move('',18,26,46,20,30,.33,.0032,1.4,1.4,2.4,2.2,'capture'),
  {...move('',8,26,24,12,80,.3,.0024,0,2,3.4,3.4),ghost:1,multi:{type:'Ascension',hits:[[0,2,{link:1}],[6,2,{link:1}],[12,2,{link:1}],[19,6]]}},move('',12,28,30,18,34,.3,.003,0,0,0,0,'counter'),
  {...move('',34,14,52,34,38,.34,.0018,1.7,1.5,2.3,2.4,'capture'),ghost:1}];
 wakes[BOSS]=[34,3,move('move.colossus_rising',20,8,24,10,34,.26,.0018,0,.7,4.6,1.5)];
 const b=movesFor(f),set=(key,m,o,spec)=>{m={...m,...o};b[key]=spec?impacts(m,{type:'Fusion',...spec},1):m},g={ghost:1};
 // Broken Combination : direct, double frappe spectrale, crochet du bras colossal.
 set('jab',move('move.broken_combination',10,4,9,5,12,.08,.0004,1.95,1.65,1.7,1));
 set('jab2',move('move.broken_combination',8,14,9,9,16,.1,.0005,2.1,1.85,2.3,1.4),g,{hits:[[0,4],[8,5]]});
 set('jab3',move('move.broken_combination',15,5,28,13,34,.3,.0031,2.5,1.6,2.8,1.7));
 set('side',move('move.titan_backhand',14,6,20,14,20,.29,.003,2.4,1.5,3.2,1.5));
 set('up',move('move.phantom_uppercut',9,20,15,14,88,.3,.0026,.5,3.6,2.3,2.8),g,{hits:[[0,2,{link:.6}],[5,2,{link:.6}],[10,2,{link:.6}],[15,8]]});
 set('down',move('move.corrupted_sweep',10,8,17,10,20,.18,.002,1.7,.4,3,.95));
 set('dash',move('move.breaking_charge',14,18,34,16,32,.33,.0031,1.3,1.4,2.1,2.1));
 set('heavy',move('move.continent_breaker',20,6,38,22,27,.38,.0036,2.7,1.55,3,1.8));
 set('heavyU',move('move.ascension_error',17,22,33,21,87,.36,.0032,.2,3.9,3,3.8),g,{hits:[[0,4,{link:.7}],[8,5,{link:.7}],[16,12]]});
 set('heavyD',move('move.seismic_failure',17,5,38,16,58,.3,.0028,.3,.7,3,1.7));
 set('air',move('move.error_spin',7,20,14,11,42,.24,.0022,0,1.8,4,2.2),g,{hits:[[0,2],[5,2],[10,2],[15,5]]});
 set('airF',move('move.crushing_dunk',13,6,24,16,38,.29,.003,2.1,1.6,2.2,2.6));
 set('airB',move('move.reverse_volley',9,6,20,14,34,.28,.0029,-1.9,1.9,2.4,1.6));
 set('airU',move('move.sky_fracture',9,8,20,13,86,.29,.0027,.4,3.9,2,3),g);
 set('airD',move('move.fallen_experiment',13,70,20,17,-74,.3,.0026,.1,.6,1.9,1.9),{land:38});
 set('grab',move('move.spectral_grab',9,5,26,0,0,0,0,1.8,1.5,2,2,'grab'),g);
 set('throw',move('move.throw',0,1,22,13,32,.27,.003,0,0,0,0,'pose'));
 set('dodge',move('move.dodge',3,14,14,0,0,0,0,0,0,0,0,'pose'));
 // Le ballon : une préparation propre à chaque sort. Les valeurs de l'impact sont dans chimeraShots.
 for(const [k,prep,rec] of [['ballD',13,18],['ballC',15,18],['ballK',19,22],['ballO',14,14],['ballI',18,22]])set(k,move('move.spark_singularity',prep,2,rec,0,0,0,0,0,0,0,0,'pose'),{cast:1});
 set('blink',move('move.relay',9,3,12,0,0,0,0,0,0,0,0,'pose'));
 // Surcharge : quatre attaques qui n'existent qu'en phase 2.
 set('nine',move('move.ninefold_barrage',26,84,44,28,30,.38,.0034,2,1.6,3,2),g,{hits:Array.from({length:9},(_,i)=>[i*9,i===8?12:2,{link:.75}])});b.nine.carry=[.05];
 set('collapse',move('move.gravity_collapse',32,3,34,0,0,0,0,0,0,0,0,'pose'));
 set('extinct',move('move.extinction_wave',34,4,66,14,60,.28,.0026,.3,.7,2.6,1.6));
 set('replica',move('move.unstable_replication',32,4,40,0,0,0,0,0,0,0,0,'pose'));
 set('geyser',move('move.geyser',24,3,26,0,0,0,0,0,0,0,0,'pose'));
 // États : noyau ouvert (il se dérègle) et rupture (à genoux).
 set('glitch',move('move.unstable_core',1,60,10,0,0,0,0,0,0,0,0,'pose'));
 set('kneel',move('move.rupture',1,40,1,0,0,0,0,0,0,0,0,'pose'));
 b.specialF.dash=.31;b.ult.range=4;b.ult.dash=.24;
 for(const k in b)b[k].key??=k.startsWith('special')||k==='ult'?k:undefined;
 books[BOSS]=b;
 traits[BOSS]={jab3:{tumble:true},side:{tumble:true},down:{trip:1},dash:{tumble:true},specialF:{tumble:true},airD:{tumble:true},throw:{tumble:true},nine:{tumble:true}};
 smashEdits[BOSS]={};
 feelProfiles[BOSS]={height:1.2,rise:.98,fall:.86,hang:.7,fallMax:1.25,airSpeed:1.15,airAccel:.9,accel:.7,decel:.9,recovery:1,power:1};
 feelAerials[BOSS]={airF:{stall:5,g:1.1,fall:1.2,push:.04},airD:{stall:12,g:2.2,fall:1.6,ctl:.35},air:{g:.8}};
 moveFrames[BOSS]=Object.fromEntries(Object.entries(b).filter(([,m])=>m?.prep!=null).map(([k,m])=>[k,{prep:m.prep,active:m.active,recovery:m.recovery,at:m.impacts?.map(h=>h.at)}]));
 applyFeel();
}
// Ce que fait chaque énergie qui quitte son corps : dégâts, angle, éjection.
const chimeraHit=(name,damage,angle,base,growth,key='special')=>({...move(name,0,1,0,damage,angle,base,growth,0,0,0,0,'ball'),key});
const chimeraShots={
 ballD:chimeraHit('move.straight_shot',10,30,.2,.0024),ballC:chimeraHit('move.curved_shot',10,55,.2,.0024),ballK:chimeraHit('move.strike',14,28,.27,.003),ballO:chimeraHit('move.orbit',6,40,.17,.0014),ballI:chimeraHit('move.implosion',15,72,.28,.0028),
 crack:chimeraHit('move.fissure',9,66,.22,.0022,'heavyD'),seal:chimeraHit('move.seal',9,75,.22,.0024,'heavyD'),shock:chimeraHit('move.colossus_wave',7,40,.19,.0018,'airD'),burst:chimeraHit('move.charge',6,34,.2,.002,'dash'),
 rock:chimeraHit('move.rock_wave',9,62,.2,.0022,'extinct'),water:chimeraHit('move.water_wave',9,50,.2,.0022,'extinct'),fire:chimeraHit('move.fire_wave',11,58,.25,.0026,'extinct'),
 well:chimeraHit('move.collapse',14,76,.27,.0028,'collapse'),geyser:chimeraHit('move.geyser',9,84,.24,.0022,'specialU'),bolt:chimeraHit('move.lightning',8,70,.2,.002,'blink'),replica:chimeraHit('move.echo',7,40,.19,.0019,'replica')
};
