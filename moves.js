'use strict';
const roster = [
 ['Naël','sport.basketball',.206,1,1,'move.beacon_ball','move.ankle_breaker','move.rising_bolt','move.lightning_relay','move.thunder_dunk'],
 ['Aya','sport.judo',.175,1.03,.93,'move.pivot_throw','move.riptide','move.sleeve_snatch','move.undertow','move.maelstrom'],
 ['Téo','sport.football',.234,.96,1.07,'move.curve_master','move.elastico_rush','move.rainbow_flick','move.perfect_touch','move.cyclone_strike'],
 ['Malo','sport.rugby',.158,1.22,1.03,'move.living_boulder','move.big_tackle','move.meteor','move.fault_line','move.avalanche'],
 ['Yara','sport.capoeira',.202,.94,1.12,'move.blazing_heel','move.firewheel','move.blazing_corkscrew','move.negativa','move.roda_inferno'],
 ['Lin','sport.bajiquan',.189,1.02,1,'move.elbow_seal','move.shadow_rush','move.spectral_ascent','move.substitution','move.silent_fist'],
 ['Arun','sport.muay_thai',.19,1.09,1.04,'move.tiger_breath','move.blazing_rush','move.heavens_knee','move.iron_guard','move.asura_barrage'],
 ['Mako','sport.swimming',.204,1,1.05,'move.submerge','move.flip_turn','move.butterfly','move.bubble_prison','move.megalodon'],
 ['Ewan','sport.golf',.18,1.03,1.14,'move.lob_shot','move.drive','move.bunker_blast','move.black_hole','move.hole_in_one'],
 ['Venus','sport.cosmetic_magic',.188,.95,1.02,'move.royal_prism','move.rose_spinner','move.mist_leap','move.sentinel_lotus','move.divine_makeover'],
 ['Alessia','sport.fresco',.176,1,1.1,'move.color_ball','move.anchored_lance','move.ribbon_flight','move.living_fresco','move.masterpiece']
].map(([name,sport,speed,weight,reach,...names],id)=>({name,sport,speed,weight,reach,names,id}));
// Tous les combattants jouables : les athlètes, puis CHIMÈRE-09 (chimere/fiche.js). « roster » reste la liste des athlètes.
const fighters=roster.slice();
// Numéro de CHIMÈRE-09, toujours après les athlètes. Les « neuf » de son histoire (pouvoirs volés, éclats, étoiles) restent les neuf Sparks d'origine.
const BOSS=roster.length;
// Durées en pas, coordonnées relatives aux pieds. Angle positif vers le haut.
function move(name,prep,active,recovery,damage,angle,base,growth,x,y,w,h,kind='strike'){
 return {name,prep,active,recovery,damage,angle,base,growth,zone:{x,y,w,h},kind};
}
const common={
 jab:move('move.straight',3,3,7,3,10,.065,.0004,.83,1.32,1.42,.84),
 jab2:move('move.follow_up',3,4,8,4,16,.077,.0005,.93,1.23,1.62,1),
 jab3:move('move.finisher',5,4,15,7,31,.18,.002,1,1.25,1.84,1),
 side:move('move.side_strike',6,5,13,8,29,.17,.0022,1.07,1.1,1.92,1.1),
 up:move('move.rising_strike',5,6,13,8,82,.24,.0022,.38,2.1,1.65,1.95),
 down:move('move.leg_sweep',5,5,12,7,22,.15,.002,1,.43,1.94,.8),
 dash:move('move.breakthrough',7,7,17,10,33,.21,.0022,1,1.16,1.94,1.4),
 air:move('move.spin_attack',4,10,12,6,42,.16,.0019,0,1.1,3.3,1.85),
 airF:move('move.forward_volley',7,6,15,10,36,.19,.0025,1.15,1.17,2,1.25),
 airB:move('move.backhand',5,5,16,11,26,.21,.0026,-1.03,1.37,1.98,1.12),
 airU:move('move.open_sky',5,7,13,8,84,.26,.0026,0,2.25,1.7,1.65),
 airD:move('move.dive',9,7,19,12,-71,.22,.0024,.21,.04,1.53,1.66),
 heavy:move('move.head_on_smash',13,5,28,15,31,.25,.0029,1.15,1.14,2.37,1.55),
 heavyU:move('move.uplift',12,6,25,14,86,.32,.003,.13,2.05,2.45,2.45),
 heavyD:move('move.groundskimmer',11,7,26,13,24,.23,.0027,0,.54,4.14,1.16),
 grab:move('move.grab',5,4,23,0,0,0,0,.8,1.16,1.24,1.36,'grab'),
 throw:move('move.throw',0,1,17,11,30,.19,.003,0,0,0,0,'pose'),
 dodge:move('move.dodge',2,14,11,0,0,0,0,0,0,0,0,'pose'),
 ball:move('move.rebound',0,1,0,8,39,.15,.0016,0,0,.44,.44,'ball')
};
const specials=[
 [move('Passe',7,1,6,0,0,0,0,0,0,0,0,'shot'),move('move.cross',4,9,13,7,34,.16,.0019,.44,1,1.58,1.52),move('Détente',4,13,18,10,73,.23,.0022,.44,2,1.44,2.1),move('move.lightning_relay',2,6,9,0,0,0,0,0,0,0,0,'pose'),move('Dunk',20,10,10,27,-55,.36,.0034,.86,1.37,2.24,2.6,'capture')],
 [move('Pivot',5,5,25,12,29,.21,.0032,.76,1.18,1.32,1.6,'grab'),move('Courant',9,1,23,5,24,.1,.0004,0,0,0,0,'wave'),move('Manche',4,14,16,9,64,.25,.0024,.52,1.88,1.56,2,'grab'),move('move.undertow',2,10,21,12,35,.23,.0026,0,0,0,0,'counter'),move('Pivot',18,8,10,28,32,.38,.0036,.85,1.22,2.86,2.52,'capture')],
 // Téo, d'après sa fiche (references/teo.jpg) : tir à effet, elastico à 4 touches, double appui sur le ballon, contre qui renvoie la force reçue.
 [move('Tir',7,1,4,0,0,0,0,0,0,0,0,'shot'),{...move('Elastico',6,16,15,12,34,.22,.0025,.8,.6,1.5,1.2),multi:{type:'Elastico',hits:[[0,2,{link:1}],[4,2,{link:1}],[8,2,{link:1}],[12,6]]}},
  {...move('move.rainbow_flick',4,16,17,11,78,.25,.0023,.35,1.95,1.7,2.2),multi:{type:'Arc-en-ciel',hits:[[0,4,{link:1}],[9,7]]}},move('move.perfect_touch',3,14,20,8,32,.24,.0024,0,0,0,0,'counter'),move('move.volley',22,12,10,26,38,.38,.0038,2.4,1.75,5.1,2.65)],
 [move('Charge',9,8,21,12,24,.21,.0026,1,1.22,1.76,1.53),move('move.big_tackle',9,12,32,13,22,.21,.0024,.85,1.02,1.68,1.9,'grab'),move('Touche',5,13,22,11,76,.23,.0024,.1,2.11,1.9,1.93),move('move.fault_line',2,25,14,10,69,.19,.00225,0,0,0,0,'pose'),move('Essai',19,14,11,29,17,.25,.0037,.96,1.08,1.9,1.91,'capture')],
 [move('Talon',6,10,16,8,36,.19,.0025,0,1.15,4.34,1.7),move('Roue',5,15,18,10,47,.205,.0025,.54,1.19,2.73,2.24),{...move('Vrille',4,15,17,11,76,.27,.0021,.23,1.67,1.81,2.64),multi:{type:'Ascendante',hits:[[0,3],[5,3],[10,5]]}},move('move.dodge',2,14,16,0,0,0,0,0,0,0,0,'pose'),move('Roda',17,12,10,25,42,.42,.0036,0,1.09,5.77,2.43,'capture')],
 [move('Coude',2,4,10,9,24,.21,.0021,.68,1.29,1.12,.87),move('Épaule',7,6,24,12,28,.26,.00265,.81,1.19,1.47,1.44),move('move.spectral_ascent',3,13,15,9,79,.24,.0022,.6,1.48,1.48,2.4),move('Retrait',1,10,14,0,0,0,0,0,0,0,0,'pose'),move('Onde',15,5,12,32,32,.34,.0039,.73,1.24,1.46,1.3)],
 [move('move.tiger_breath',10,1,22,7,32,.15,.0017,0,0,0,0,'wave'),{...move('move.blazing_rush',7,13,19,12,40,.215,.0026,.62,1.3,1.46,1.7),multi:{type:'Ruée',hits:[[0,2],[4,2],[9,8]]}},move('move.heavens_knee',4,13,17,9,76,.23,.0023,.45,1.9,1.5,2.2),move('move.iron_guard',3,14,20,8,12,.26,.0003,0,0,0,0,'counter'),move('Asura',19,9,11,27,34,.36,.0035,.9,1.2,2.4,2.3,'capture')],
 [move('move.submerge',7,1,6,0,0,0,0,0,0,0,0,'pose'),move('Virage',7,11,20,10,30,.21,.0026,.7,1.1,1.7,1.2),move('move.butterfly',4,11,17,7,74,.21,.0021,.3,1.8,2.3,2.1),move('Bulle',9,1,12,4,30,.1,.0005,0,0,0,0,'bubble'),move('move.megalodon',22,8,16,28,62,.32,.0033,0,1.9,2.5,4,'capture')],
 [move('Lob',6,1,12,0,0,0,0,0,0,0,0,'shot'),move('move.drive',10,4,19,11,33,.21,.0026,1.1,.95,2,1.6),move('Bunker',5,12,15,9,74,.23,.0022,.2,.9,2.5,2.4),move('move.black_hole',9,3,12,0,0,0,0,0,0,0,0,'pose'),move('move.hole_in_one',20,6,16,28,38,.35,.0035,1.2,1.2,2.7,2.6,'capture')],
 // Venus : tout ce qu'elle pose ou envoie vit dans venus/combat.js ; ici, seulement la durée de ses gestes.
 [move('move.royal_prism',6,12,16,0,0,0,0,0,0,0,0,'pose'),move('move.rose_spinner',9,2,16,0,0,0,0,0,0,0,0,'pose'),move('move.mist_leap',7,3,16,0,0,0,0,0,0,0,0,'pose'),move('move.sentinel_lotus',9,2,15,0,0,0,0,0,0,0,0,'pose'),move('move.divine_makeover',20,9,20,28,40,.36,.0035,1.35,1.25,2.7,1.8,'capture')],
 // Alessia : la bille, le ruban et le pan de mur vivent dans alessia/combat.js. La pique ancrée est une prise : elle cloue, puis les deux pieds partent.
 [move('move.color_ball',15,2,17,0,0,0,0,0,0,0,0,'pose'),move('move.anchored_lance',12,4,24,11,34,.24,.0027,1.65,.45,1.5,.9,'grab'),move('move.ribbon_flight',8,19,18,6,80,.2,.002,.35,2.2,1.3,1.5),move('move.living_fresco',11,3,42,0,0,0,0,0,0,0,0,'pose'),move('move.masterpiece',21,9,20,28,40,.36,.0035,2,1.25,3.6,2.2,'capture')]
];
const slots=['special','specialF','specialU','specialD','ult'];
// Coups normaux de Téo, d'après sa fiche. Valeurs finales (déjà à sa portée et à son échelle de dégâts).
const teo={
 jab:move('move.right_foot',3,3,7,3,12,.065,.0004,.85,.7,1.3,.8),
 jab2:move('move.left_foot',3,4,8,4,18,.077,.0005,.92,.85,1.45,.9),
 jab3:move('move.volley',5,4,15,8,30,.18,.002,1.1,1.25,1.75,1),
 side:move('move.trivela',4,4,12,7,6,.21,.0019,1.08,.6,1.75,.9),
 up:move('move.sombrero',5,9,13,8,88,.22,.0021,.3,1.95,1.6,1.9),
 down:{...move('move.slide_tackle',6,9,16,8,20,.17,.002,1.1,.3,1.9,.6),carry:[.24]},
 dash:move('move.body_feint',9,7,17,10,30,.21,.0022,.85,1.35,1.5,1.3),
 heavy:move('move.thunder_strike',14,5,28,16,32,.27,.0032,1,.8,1.9,1.3),
 heavyU:move('move.rocket_volley',12,10,24,15,86,.3,.003,.55,1.05,1.6,1.4),
 heavyD:move('move.spinning_double_tackle',11,12,24,14,16,.24,.0028,1.05,.4,2.2,.9),
 air:move('move.around_the_world',4,14,12,7,40,.17,.002,.55,.75,1.6,1.3),
 airF:move('move.flying_volley',6,6,16,11,38,.22,.0027,1.2,1.2,1.9,1.2),
 airB:move('move.scorpion_kick',6,5,17,12,26,.21,.0026,-1.05,1.55,1.9,1.2),
 airU:move('move.power_header',4,6,13,8,88,.24,.0024,.1,2.45,1.2,1),
 airD:move('move.meteor_bicycle_kick',8,7,19,12,-72,.22,.0024,.3,.25,1.4,1.5)
};
// Coups normaux de Venus, d'après sa fiche. ghost : pinceaux, lame de rouge, couronne, poudre : la zone est celle de l'accessoire, pas du bras.
const venusMoves={
 jab:move('move.beauty_routine',4,3,7,2,12,.062,.0004,.85,1.35,1.4,.8),
 jab2:move('move.beauty_routine',4,3,8,2,16,.07,.0005,.9,1.3,1.5,.9),
 jab3:{...move('move.beauty_routine',6,4,14,4,34,.19,.0021,1.15,1.35,1.8,1.3),ghost:1},
 side:{...move('move.lipstick_slash',7,4,14,9,28,.18,.0022,1.4,1.2,2.3,.75),ghost:1},
 up:{...move('move.powder_bloom',5,8,17,8,88,.25,.0023,.55,1.75,1.5,3.3),ghost:1},
 down:move('move.silk_sweep',6,7,14,8,20,.17,.002,.55,.35,2.9,.7),
 dash:move('move.runway_rush',7,10,18,10,34,.21,.0022,.85,.85,1.8,1.5),
 heavy:{...move('move.kiss_of_destruction',16,4,29,15,32,.25,.003,1.15,1.6,1.7,1.4),ghost:1},
 heavyU:{...move('move.diamond_crown',13,13,26,14,88,.32,.003,.1,2.75,2.7,2.3),ghost:1},
 heavyD:{...move('move.blush_explosion',14,8,27,13,28,.24,.0027,0,.6,3.4,1.25),ghost:1},
 air:{...move('move.glamour_spin',5,15,13,7,42,.17,.002,0,1.15,3.3,1.7),ghost:1},
 airF:{...move('move.crimson_arc',10,7,17,11,38,.2,.0025,1.3,1.3,2.1,2.4),ghost:1},
 airB:move('move.backstage_kick',6,5,17,12,22,.22,.0027,-1.15,1.25,2.1,.95),
 airU:{...move('move.highlighter',7,9,15,9,88,.25,.0025,.12,3.1,.8,3),ghost:1},
 airD:{...move('move.beauty_drop',11,22,18,13,-76,.24,.0024,0,-.05,1.5,1.5),ghost:1,land:26},
 grab:{...move('move.grab',7,5,25,0,0,0,0,1.15,1.2,1.8,1.3,'grab'),ghost:1}
};
// Coups normaux d'Alessia, d'après son guide. Le pinceau garde l'autre à distance : lance devant, ruban au-dessus, marteau dessous. ghost : la zone est celle de la peinture.
// Tout part tard et se paie s'il manque ; le marteau pèse sur la garde (shield).
const alessiaMoves={
 jab:{...move('move.quick_strokes',5,3,9,3,12,.065,.0004,1.35,1.38,1.9,.6),ghost:1},
 jab2:{...move('move.quick_strokes',5,3,10,3,16,.075,.0005,1.15,1.35,1.6,.75),ghost:1},
 jab3:{...move('move.quick_strokes',8,5,17,5,36,.19,.0021,1.4,1,1.8,1.3),ghost:1},
 side:{...move('move.lance_lunge',10,3,18,10,30,.2,.0024,1.95,.95,2.9,.6),ghost:1},
 up:{...move('move.spiral_ribbon',6,10,16,9,86,.24,.0023,.4,2.5,2,2.2),ghost:1},
 down:{...move('move.hammer_blow',13,4,20,11,68,.23,.0024,1.45,.8,1.5,1.6),ghost:1,shield:1.5},
 dash:{...move('move.underpainting',8,9,19,9,38,.21,.0022,1.35,.6,2.1,1.1),ghost:1},
 heavy:{...move('move.perspective',18,4,31,16,30,.255,.003,2.2,.9,3.4,.75),ghost:1},
 heavyU:{...move('move.dome',14,12,28,14,88,.31,.003,0,1.75,3.7,3.5),ghost:1},
 heavyD:{...move('move.first_coat',17,6,30,15,40,.25,.0028,.45,.65,4.3,1.3),ghost:1,shield:1.4},
 air:{...move('move.whirl',6,15,14,8,44,.18,.0021,0,1.25,3.3,3),ghost:1},
 airF:{...move('move.level_lance',10,4,18,11,34,.21,.0026,1.9,1.3,2.8,.6),ghost:1},
 airB:{...move('move.back_lance',9,4,18,12,28,.22,.0026,-1.75,1.45,2.6,.6),ghost:1},
 airU:{...move('move.rising_whip',7,9,16,9,86,.25,.0025,.35,2.75,2.2,2.1),ghost:1},
 airD:{...move('move.hammer_drop',13,24,20,13,-74,.24,.0024,.1,-.1,1.5,1.4),ghost:1,land:28,shield:1.4}
};
// Attaques à plusieurs impacts, par athlète. Chaque impact : [pas depuis le début de la phase active, dégâts, réglages].
// Le dernier impact est le finisher : il garde l'angle et la puissance du coup, sauf angle/base/growth donnés.
// Réglages d'un impact : link (0 à 1, force de la liaison vers le prochain impact, 0,8 par défaut), y (zone surélevée),
// free (l'étourdissement se termine n pas avant l'impact suivant : on peut parer). Réglages du coup : active (nouvelle
// phase active, prise sur la récupération pour garder la durée totale), carry ([vx, vy] de l'attaquant pendant la phase active).
// Les dégâts intermédiaires sont ceux d'un athlète d'échelle 1 ; le finisher reçoit le reste : la somme vaut exactement le coup d'origine.
const multi=[
 {dash:{type:'Ruée',active:12,carry:[.22],hits:[[0,2],[4,2],[8,6]]},
  airD:{type:'Météore',active:9,hits:[[0,2,{link:1}],[3,2,{link:1}],[6,8,{angle:-75}]]}},
 {side:{type:'Double',active:8,hits:[[0,2,{link:1}],[5,6]]}},
 // Téo, d'après sa fiche : sombrero à 2 contacts, pointe puis volée, balayage devant puis derrière, tour du monde × 4 + frappe.
 {up:{type:'Sombrero',hits:[[0,3,{link:1}],[5,5,{y:.3}]]},
  heavyU:{type:'Volée fusée',hits:[[0,4,{link:1}],[5,11,{zone:{x:.3,y:2.25,w:1.5,h:1.7}}]]},
  heavyD:{type:'Tournoyante',hits:[[0,4,{link:1}],[6,10,{zone:{x:-1.05,y:.4,w:2.2,h:.9}}]]},
  air:{type:'Tour du monde',hits:[[0,1],[3,1],[6,1],[9,1],[12,3]]}},
 {heavy:{type:'Double',active:8,hits:[[0,3,{link:1}],[4,12]]}},
 {heavyD:{type:'Tournoyante',active:12,hits:[[0,3],[4,3],[8,7]]},
  air:{type:'Tournoyante',hits:[[0,2],[4,2],[8,2]]}},
 {heavy:{type:'Retardée',active:16,hits:[[0,10,{link:.4,free:5}],[13,5,{angle:40}]]},
  airF:{type:'Triple',active:8,hits:[[0,2],[3,3],[6,5]]}},
 // Arun, d'après sa fiche : coudes tournants en l'air, double balayage au sol (devant puis derrière).
 {air:{type:'Tournoyante',hits:[[0,1],[3,2],[7,3]]},
  heavyD:{type:'Tournoyante',active:10,hits:[[0,4,{link:1}],[6,10]]}},
 {air:{type:'Rafale',active:12,hits:[[0,1],[2,1],[4,1],[6,1],[9,2]]},
  airD:{type:'Vrille',active:12,carry:[.08,-.14],hits:[[0,2,{link:1}],[3,2,{link:1}],[6,2,{link:1}],[9,6,{angle:55,base:.15,growth:.0017}]]}},
 {heavyD:{type:'Aspirante',active:12,hits:[[0,2,{link:1}],[3,2,{link:1}],[6,2,{link:1}],[9,7]]}},
 // Venus, d'après sa fiche : colonne de poudre, couronne de cristal, pinceaux en orbite.
 {up:{type:'Colonne',hits:[[0,1,{link:1}],[2,1,{link:1}],[4,1,{link:1}],[6,5]]},
  heavyU:{type:'Couronne',hits:[[0,2,{link:1}],[4,2,{link:1}],[8,10]]},
  air:{type:'Orbite',hits:[[0,1],[4,1],[8,1],[12,4]]}},
 // Alessia, d'après son guide : le ruban s'enroule puis claque, l'arc de la coupole se ferme, le pinceau fait un tour entier.
 {up:{type:'Spirale',hits:[[0,2,{link:1}],[3,2,{link:1}],[6,5]]},
  heavyU:{type:'Coupole',hits:[[0,3,{link:1}],[6,11]]},
  air:{type:'Tourbillon',hits:[[0,1],[4,1],[8,1],[12,5]]},
  airU:{type:'Fouet',hits:[[0,3,{link:1}],[5,6]]}}
];
function impacts(m,spec,scale){
 const active=spec.active||m.active;
 const l=spec.hits.map(([at,d,{y,...o}={}],i,all)=>({at,damage:Math.max(1,Math.round(d*scale)),link:.8,...o,fin:i===all.length-1,
  ...(y?{zone:{...m.zone,y:m.zone.y+y}}:{})}));
 l.at(-1).damage=Math.max(1,m.damage-l.slice(0,-1).reduce((s,h)=>s+h.damage,0));
 return {...m,type:spec.type,active,recovery:Math.max(6,m.recovery-(active-m.active)),carry:spec.carry,impacts:l};
}
// Attaque de relevée de chaque discipline : lente à partir, elle balaie bas, devant et derrière, puis laisse une vraie ouverture.
const wakes=[
 [28,2.7,move('move.ground_spring',15,6,23,7,52,.2,.0014,0,.55,3.3,1)],        // Basket : explosif
 [28,3.1,move('move.ukemi_scissors',17,6,22,6,40,.19,.0014,0,.45,3,.9)],          // Judo : la meilleure roulade
 [27,2.8,move('move.get_up_tackle',14,7,24,7,28,.19,.0015,0,.35,3.4,.7)],     // Football : tacle rasant
 [32,2.3,move('move.scrum_drive',18,6,22,9,34,.23,.0017,0,.6,3.1,1.1)],     // Rugby : lourd et lent
 [29,3,move('move.rasteira',15,9,21,6,24,.18,.0013,0,.35,3.5,.7)],               // Capoeira : balayage tournant
 [27,2.2,move('move.rising_shoulder',13,5,25,8,48,.22,.0015,0,.6,2.7,1.1)],      // Bajiquan : impulsion du corps
 [25,2.5,move('move.shin_circle',14,6,23,7,36,.2,.0015,0,.5,3.2,.9)],        // Muay-thaï : relevée la plus vive
 [29,2.9,move('move.fin_kick',16,7,21,7,44,.19,.0014,0,.55,3.3,1)],        // Natation : ondulation
 [30,2.4,move('move.iron_sweep',17,6,23,7,30,.2,.0014,0,.4,3.7,.8)],         // Golf : allonge du club
 [27,2.7,move('move.petal_sweep',16,6,23,6,38,.18,.0013,0,.45,3.3,.9)],        // Venus : l'étoffe balaie en se relevant
 [29,2.4,move('move.ground_stroke',17,6,23,7,36,.19,.0014,0,.4,3.6,.8)]        // Fresque : un trait de pinceau tout autour d'elle
];
// D'où vient l'élan d'un coup. STATIONARY reste sur ses appuis, SMALL_STEP avance d'un pas court, les autres gardent leur course.
// slide : part de la vitesse perdue par pas au sol, step : petite poussée au contact.
// Portée réelle de chaque ultime, de l'athlète au centre de l'adversaire : derrière, devant. Mako : autour de l'ombre. Vérifiée par tests/ultime.cjs.
const ultReach=[[-5.4,6],[-3.8,5.9],[0,8.2],[0,8],[-3.7,4.1],[0,2.9],[0,3.3],[-1.3,1.3],[-2.4,3.7],[0,3.9],[0,4.6],[0,7.6]];
const movementModes={STATIONARY:{slide:.36,step:0},SMALL_STEP:{slide:.24,step:.03},CUSTOM:{slide:.2,step:.02},MOMENTUM_BASED:{},LUNGE:{},FORWARD_ADVANCE:{},AERIAL_DRIFT:{},DASH:{}};
const movementOf=k=>k.startsWith('jab')?'STATIONARY':/^(side|up|down|getup)$/.test(k)?'SMALL_STEP':k==='dash'?'MOMENTUM_BASED':k.startsWith('heavy')?'CUSTOM':k.startsWith('air')?'AERIAL_DRIFT':k==='dodge'?'DASH':k==='specialF'||k==='ult'?'LUNGE':k==='special'||k==='follow'?'FORWARD_ADVANCE':'CUSTOM';
// Propriétés d'impact. trip : fait tomber même à 0 % (1 sur le dos, -1 sur le ventre), tumble : culbute assurée, bounce : écrase au sol
// et fait rebondir (tout coup vers le bas), noTech : ne se rattrape pas. downed, grounded, airborne à false : ne touche pas cette cible.
const traits=[
 {},
 {down:{trip:1},throw:{tumble:true},special:{tumble:true},specialU:{tumble:true}},
 {down:{trip:1},heavyD:{tumble:true}},
 {dash:{tumble:true},specialF:{tumble:true}},
 {down:{trip:-1},follow:{trip:-1},getup:{trip:-1}},
 {heavy:{tumble:true}},
 {specialU:{tumble:true}},
 {heavyD:{tumble:true}},
 {down:{trip:1}},
 {dash:{tumble:true}},
 {specialF:{tumble:true}}
];
const traitsOf=(id,key,m)=>({bounce:m.angle<0,downed:m.kind==='strike'||m.kind==='ball'||key==='ult',...traits[id]?.[key]});
function movesFor(f){
 const out={};
 for(const [key,m] of Object.entries(common)){
  const scale=[1,.98,1.04,1.17,.95,1.08,1.04,1.07,1.04][f.id]??1;
  out[key]={...m,damage:Math.round(m.damage*scale),zone:{...m.zone,x:m.zone.x*f.reach,w:m.zone.w*f.reach}};
 }
 slots.forEach((key,i)=>{const m={...specials[f.id][i],name:f.names[i],key};out[key]=m.multi?impacts(m,m.multi,1):m});
 if(f.id===2)Object.assign(out,teo);if(f.id===9)Object.assign(out,venusMoves);if(f.id===10)Object.assign(out,alessiaMoves);
 const scale=[1,.98,1.04,1.17,.95,1.08,1.04,1.07,1.04][f.id]??1;
 for(const [key,spec] of Object.entries(multi[f.id]||{}))out[key]=impacts(out[key],spec,scale);
 // Le dernier coup de la série prend la forme d'un geste propre au sport.
 const finish=[
  ['move.sleeve_backhand',7,32],['move.hip_bump',7,56],['move.volley',8,30],
  ['move.low_shoulder',9,23],['move.meia_lua',7,40],['move.short_elbow',8,30],['move.slashing_elbow',8,36],['move.double_palm',7,30],['move.iron_backswing',8,34]
 ][f.id];
 if(finish)Object.assign(out.jab3,{name:finish[0],damage:finish[1],angle:finish[2]});
 // Réglages lus par le moteur : élan du spécial avant, portée utile de l'ultime pour l'ordinateur, élan des coups qui foncent.
 // Un nouvel athlète n'a besoin que de ces champs (sinon 0 et 2 par défaut), pas d'une ligne dans duel.js.
 out.specialF.dash=[.37,-.03,.2,.23,.23,.07,.24,.3,0][f.id]??0;
 out.ult.range=[4.5,3.2,6.5,2.4,1.9,1.4,2,6,2.4,2.6,3.6][f.id]??2;
 if(f.id===0)out.airD.zone.h+=.12; // le ballon du dunk part de plus haut : Naël est le plus grand
 if(f.id===0||f.id===3)out.ult.dash=f.id===3?.31:.25;
 if(f.id===2){
  out.ball=move('move.curveball',0,1,0,12,36,.2,.0024,0,0,.44,.44,'ball');
  // Projections de la fiche (18-21). Le rebond au sol ne se rattrape pas : il prolonge le combo.
  out.throws={fwd:{name:'move.penalty_kick',damage:12,angle:12,base:.26,growth:.0029},back:{name:'move.roulette',damage:10,angle:30,base:.22,growth:.0027},
   up:{name:'move.sombrero_toss',damage:8,angle:88,base:.19,growth:.0016},down:{name:'move.ground_bounce',damage:7,angle:-80,base:.2,growth:.0012,bounce:true}};
 }
 // Projections à l'étoffe : elle tire et vaporise, pivote, ouvre le poudrier dessous, plaque sur la houppette.
 if(f.id===9)out.throws={fwd:{name:'move.perfume_burst',damage:10,angle:32,base:.23,growth:.0026},back:{name:'move.ribbon_pivot',damage:10,angle:36,base:.23,growth:.0027},
  up:{name:'move.compact_launch',damage:8,angle:88,base:.22,growth:.0019},down:{name:'move.puff_slam',damage:8,angle:-78,base:.21,growth:.0012,bounce:true}};
 // Projections au pinceau : poussée du manche, passée par-dessus l'épaule, soulevée par le ruban, puis le lion saute dessus.
 if(f.id===10)out.throws={fwd:{name:'move.shaft_push',damage:9,angle:30,base:.23,growth:.0026},back:{name:'move.over_the_shoulder',damage:10,angle:38,base:.23,growth:.0027},
  up:{name:'move.ribbon_toss',damage:8,angle:88,base:.22,growth:.0019},down:{name:'move.lion_pounce',damage:9,angle:-78,base:.21,growth:.0012,bounce:true}};
 // La foudre du relais et la retombée du colosse ont leurs propres valeurs.
 if(f.id===0)out.bolt=move('move.relay_lightning',0,6,0,8,80,.22,.0021,0,1.5,2.3,3.4,'ball');
 if(f.id===3)out.follow=move('move.crash_landing',3,44,17,13,-58,.22,.0026,.15,.85,1.95,1.8);
 if(f.id===4)out.follow=move('move.sweep',4,7,20,11,29,.19,.0025,.95,.42,2.15,.85);
 if(f.id===5)out.follow={...move('move.return',4,5,19,10,32,.238,.0023,.73,1.12,1.48,1),dash:.285};
 if(f.id===8){
  out.ball=move('move.star_ball',0,1,0,7,38,.16,.002,0,0,.44,.44,'ball');
  out.well={...move('move.implosion',0,6,0,6,74,.2,.0026,0,1.3,2.2,2.2,'ball'),key:'well'};
 }
 // Relevées et rattrapages : [total neutre, distance de roulade, attaque]. Intouchables pendant la phase active seulement.
 {const [rise,roll,hit]=wakes[f.id]||wakes[0];
  out.rise=move('move.get_up',2,rise-10,8,0,0,0,0,0,0,0,0,'pose');out.riseroll={...move('move.get_up_roll',2,18,13,0,0,0,0,0,0,0,0,'pose'),dash:roll/18};
  out.tech=move('feel.teching',1,18,6,0,0,0,0,0,0,0,0,'pose');out.techroll={...move('move.tech_roll',1,20,12,0,0,0,0,0,0,0,0,'pose'),dash:roll*1.05/20};out.getup=hit;}
 // Arun porte les noms de sa fiche de coups.
 if(f.id===6)Object.entries({jab:'move.straight',jab2:'move.cross',jab3:'Coude',side:'move.push_teep',up:'move.rising_elbow',down:'move.low_kick',dash:'move.charging_knee',
  heavy:'move.tiger_roundhouse',heavyU:'move.tiger_knee',heavyD:'move.sweeping_storm',air:'move.spinning_elbows',airF:'move.flying_knee',airB:'move.spinning_heel',
  airU:'move.skyward_kick',airD:'move.meteor_elbow'}).forEach(([k,n])=>out[k].name=n);
 if(f.id===7)out.follow=move('move.geyser',2,9,17,9,78,.25,.0027,0,1.5,2,3.2);
 return out;
}
const books=roster.map(movesFor);
// Arènes. Le terrain (sol, plateformes, objectifs) ne dépend pas de la taille choisie : seule la place autour change.
// out : espace horizontal entre le bout du sol et la limite d'élimination ; air : hauteur de la limite haute ;
// under : profondeur de la limite basse. SMALL redonne les anciennes limites (±15, 11,5, −6).
// launch : les coups puissants gagnent en éjection à haut pourcentage pour que les grands espaces ne rallongent
// pas trop les duels (tests/balance.cjs : LARGE sans compensation +50 % de durée, avec ×1,2 environ +35 %).
const arenaSizes=[
 {name:'size.small',out:1,air:1,under:1,launch:1,view:34},
 {name:'size.medium',out:1.5,air:1.5,under:1.35,launch:1.1,view:42},
 {name:'size.large',out:2,air:2,under:1.7,launch:1.2,view:50},
 {name:'size.extra_large',out:2.6,air:2.6,under:2,launch:1.3,view:56},
 {name:'size.custom',out:2,air:2,under:1.7,launch:1.2,view:50}];
// Objectifs et surfaces, décrits par des valeurs : un nouveau terrain n'ajoute aucune exception dans le moteur.
// goals : bouche du but à ±mouth, profondeur, hauteur de la barre, demi-ouverture wide. hoops : cerceau à ±x, hauteur y,
// demi-largeur r, panneau de low sous le cercle à up au-dessus, longueur du filet net.
// walls : murs aux bords du sol, résistance hp. ropes : cordes aux bords, raideur k, amortissement, étirement maximal,
// vitesse au-delà de laquelle le corps passe par-dessus ; le tapis dépasse les cordes de plus que l'étirement.
// apron : sol extérieur [demi-largeur, hauteur]. planks : planches cassables [gauche, droite, hauteur, résistance].
// match : jeu de ballon de ce terrain (sport.js). half : longueur d'un camp, edge : bord du sol, net : hauteur du filet,
// roof : hauteur du plafond. Murs et plafond renvoient la balle.
// tip : île flottante, dessous en pointe de cette profondeur (sinon le bloc descend jusqu'au vide).
const stageDefs=[
 {name:'stage.rooftop',look:'toit',edge:9,shelves:[[-6.8,-2.2,2.65],[2,6.4,3.55]],out:6,air:11.5,under:6},
 {name:'stage.courtyard',look:'cour',edge:10,shelves:[[-3,3,3.8]],out:5,air:11.5,under:6},
 {name:'stage.final_arena',look:'finale',edge:9.5,tip:4.7,shelves:[],out:6,air:11.5,under:6},
 {name:'stage.football',look:'stade',edge:17.5,shelves:[],out:5,air:11.5,under:6,goals:{mouth:13,depth:4.5,height:6.6,wide:2.4},match:{kind:'foot'}},
 {name:'stage.basketball',look:'salle',edge:15,shelves:[],out:5,air:12,under:6,hoops:{x:10.4,y:5.6,r:2.1,low:.8,up:3.6,net:2},match:{kind:'basket'}},
 {name:'stage.breakable',look:'chantier',edge:12,planks:[[-7,-3.4,3.2,45],[3.4,7,3.2,45]],shelves:[],out:6,air:11.5,under:6,walls:{height:10,hp:100}},
 {name:'stage.ring',look:'ring',edge:12.8,shelves:[[-10.4,-9.6,2.05],[9.6,10.4,2.05]],out:5,air:11.5,under:6,apron:[18,-2.6],
  ropes:{x:10,height:1.75,k:.1,damping:.06,stretch:2.4,over:.8,rebound:1.2}},
 // Plateformes : [gauche, droite, hauteur, pleine, ressort]. Un ressort renvoie vers le haut une part de la vitesse de chute.
 {name:'stage.volleyball',look:'plage',edge:12,shelves:[],out:5,air:12,under:6,net:{height:2.4,spike:true},match:{kind:'volley',half:11.5,edge:14.6,net:2.9,roof:11}},
 {name:'stage.tennis',look:'tennis',edge:12.5,shelves:[],out:5,air:11.5,under:6,net:{height:1.1},rally:true,match:{kind:'tennis',half:13.5,edge:17,net:1.25,roof:10.5}},
 {name:'stage.skatepark',look:'skate',edge:13,shelves:[[-3,3,3.4]],out:5,air:12,under:6,ramps:{width:3.4,height:3.6}},
 {name:'stage.hockey',look:'glace',edge:13,shelves:[],out:5,air:11.5,under:6,grip:.22,boards:1.5,goals:{mouth:10,depth:1.4,height:2.9,e:.6}},
 {name:'stage.octagon',look:'octogone',edge:11,shelves:[],out:5,air:11.5,under:6,walls:{height:6.5,e:.55}},
 {name:'stage.dojo',look:'tatami',edge:11,shelves:[[-2.5,2.5,3.6]],out:6,air:11.5,under:6,walls:{height:5,hp:45,e:.35,splat:.6,instant:1}},
 {name:'stage.roda',look:'roda',edge:10,shelves:[],out:6,air:11.5,under:6,walls:{height:2.2,e:.9},roda:true},
 {name:'stage.pool',look:'piscine',edge:8,shelves:[[-10.6,-8,1.3,0,.95],[8,10.6,1.3,0,.95]],out:5,air:11.5,under:6,water:-1.4,floats:[[-15,-12.4,-.9],[12.4,15,-.9]]},
 {name:'stage.parkour',look:'parkour',edge:7,shelves:[[-13.5,-10,-1.4,1],[10,13.5,1.2,1]],out:5,air:14,under:6,facades:[[-7,-1,0],[7,1,0],[-10,1,-1.4],[10,-1,1.2]]},
 {name:'stage.trampoline',look:'trampo',edge:11,shelves:[[-6.5,-2.5,3.6,0,.85],[2.5,6.5,3.6,0,.85]],out:6,air:12,under:6,spring:.85},
 // Celle du boss (chimere/labo.js) : large, très haute, de la place sur les côtés. Elle ferme la liste, cachée tant qu'il n'est pas battu.
 {name:'stage.laboratory',look:'omega',edge:15,shelves:[],out:7,air:16,under:6.5,viewMax:35},
 // Celles du mode Histoire (story/arenes.js), jamais proposées ailleurs : essai du labo, parc, marché, pont.
 {name:'stage.trial_room',look:'essai',edge:10,shelves:[[-2.6,2.6,3.2]],out:6,air:11.5,under:6,recit:true},
 {name:'stage.park',look:'parc',edge:10,shelves:[[-6.2,-2.6,2.8],[2.6,6.2,2.8]],out:6,air:11.5,under:6,recit:true},
 {name:'stage.market',look:'marche',edge:11,shelves:[[-9.2,-6,2.9],[6,9.2,2.9]],out:5,air:11.5,under:6,recit:true},
 {name:'stage.bridge',look:'riviere',edge:9.5,shelves:[[-2.4,2.4,3.4]],out:6,air:11.5,under:6,recit:true}];
// Réglages d'arène enregistrés par l'éditeur (#arene) : utilisés seulement avec la taille PERSO.
let arenaCustom={};
if(typeof document!=='undefined')try{const v=JSON.parse(localStorage.getItem('hors-cadre-arenes'));if(v&&typeof v==='object'&&!Array.isArray(v))arenaCustom=v}catch{}
function makeMap(stage,size=2,sport=false){
 const z=arenaSizes[size]||arenaSizes[2],d={...stageDefs[stage],...(size===4?arenaCustom[stage]:null)};
 // Match : le sol se prolonge derrière les lignes, sans vide ; le filet n'arrête que la balle.
 if(!sport)d.match=null;else if(d.match?.half)Object.assign(d,{edge:d.match.edge,shelves:[],net:null,rally:false});
 // Les limites partent du sol le plus éloigné : ring, toits voisins, plateformes flottantes.
 const reach=Math.max(d.apron?d.apron[0]:d.edge,...[...d.shelves,...(d.floats||[])].flatMap(s=>[-s[0],s[1]]));
 const blast={left:-reach-d.out*z.out,right:reach+d.out*z.out,top:d.air*z.air,bottom:-d.under*z.under};
 // La caméra reste dans les limites d'élimination, sans montrer plus de 2 unités au-delà.
 return {...d,size,launch:d.launch??z.launch,blast,view:{left:blast.left-2,right:blast.right+2,top:blast.top+2,bottom:blast.bottom-1,min:17.5,max:d.viewMax??z.view},
  ground:d.apron?[[-reach,-d.edge,d.apron[1],1],[d.edge,reach,d.apron[1],1]]:[]};
}
// Sol principal (plein), plateformes (traversables) et sol extérieur (plein) : [gauche, droite, hauteur, plein, ressort, cassé].
const floorsOf=m=>[[-m.edge,m.edge,0,1,m.spring||0],...m.shelves.filter(s=>!s[5]),...(m.ground||[])];
const maps=stageDefs.map((_,i)=>makeMap(i));
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const toward=(a,b,d)=>a+clamp(b-a,-d,d);
const neutral=()=>({x:0,y:0});
// Durée de l'animation du double saut, en pas, par athlète : du plus lourd au plus suspendu (poses : sauts.js, chimere/gestes.js).
const doubleJump=[40,32,36,28,36,36,32,38,42,40,40,34];
function player(id,i,lives=3){
 return {id,i,x:i?4:-4,y:0,vx:0,vy:0,rx:0,ry:0,face:i?-1:1,ground:true,double:0,garde:0,coyote:0,groundTime:0,jumps:1,upUsed:false,roll:false,ledge:0,ledgeLock:0,protectedEdge:false,inv:0,stun:0,shield:100,guard:false,block:0,lag:0,flung:0,act:null,hold:null,held:false,mark:0,seals:0,flow:0,rocks:0,arms:0,armed:0,air:3,breath:0,pigment:0,fard:0,deep:null,bubble:null,bubbled:0,dry:0,hole:null,glide:0,gliding:false,links:null,callout:null,rhythm:0,wave:null,quake:null,bolt:null,hp:0,meter:0,lives,ball:null,bonus:false,cross:0,combo:0,chain:0,reborn:null,protect:0,protectMax:0,buf:{},prev:{},last:'',lastFrame:-999,impact:0,landedHit:0,brain:0,ai:neutral(),anim:'idle',phase:0,contact:0,land:0,run:0,drop:0,jumping:false,
  // Réactions et chutes (chutes.js). Tout champ écrit par un coup doit exister dès le départ : both() compare avant et après.
  crouch:false,reaction:null,reactMax:12,reactOn:1,hitLevel:0,struck:null,tumble:false,spin:0,bounced:0,trapdoor:false,noTech:false,tripped:false,speedHit:0,knock:0,down:null,
  // Commandes : dernière impulsion consommée, attente avant de descendre d'une plateforme, dernière commande perdue et pourquoi.
  cmd:{flick:0,sink:0,lost:'',why:'',at:0}};
}
// RESSENTI (game feel). Une seule table pour tout ce qui règle le poids et le rythme : le moteur, la caméra, l'animation et
// l'éditeur (#feel) la lisent. La valeur donnée ici est celle du jeu d'origine : le préréglage ORIGINAL rejoue l'ancien
// moteur au pas près (tests/ressenti.cjs). Vitesses en unités par pas de 1/60 s, durées en pas, « × » = part de l'origine.
// [groupe, [clé, libellé, origine, min, max, pas]...]
const families={jab:'feel.jab',tilt:'feel.tilt',dash:'feel.dash',smash:'feel.smash',air:'feel.aerial',special:'feel.special'};
const curveNames={smash:'puissante',air:'aérienne',base:'autres coups'},curveParts=['préparation','armement','accélération','contact','prolongement','suite','retour'];
const growths={jab:'feel.jab',tilt:'feel.tilt',dash:'feel.dash',smash:'feel.smash',air:'feel.aerial',special:'feel.special',multi:'feel.multi',grab:'move.grab',ball:'feel.projectile'};
const feelFields=[
 ['Sol',['walk','Marche ×',1,.5,1.5,.01],['dash','Départ de course ×',1,.5,1.5,.01],['run','Course ×',1,.5,1.5,.01],['runRamp','Montée en vitesse (pas)',0,0,24,1],
  ['groundAccel','Accélération ×',1,.3,2,.01],['groundDecel','Freinage ×',1,.3,2,.01],['turn','Demi-tour ×',1,.3,2,.01],['attackSlide','Frottement pendant un coup',.21,.02,.4,.01]],
 ['feel.jump',['jumpHeight','Hauteur du saut ×',1,.6,1.6,.01],['hopHeight','Hauteur du petit saut ×',1,.6,1.8,.01],['doubleHeight','Hauteur du double saut ×',1,.6,1.6,.01],
  ['rise','Temps de montée ×',1,.7,1.8,.01],['fall','Temps de chute ×',1,.7,1.8,.01],['hopCut','Coupure du petit saut (par pas)',1,.02,1,.01],['squat','Flexion avant saut (pas)',0,0,6,1]],
 ['Sommet du saut',['apexGravity','Gravité au sommet ×',1,.2,1,.01],['apexZone','Zone du sommet (vitesse)',.11,.03,.3,.01],['apexHang','Suspension maximale (pas)',16,0,60,1],['apexControl','Contrôle au sommet ×',1,1,2,.01]],
 ['Chute',['fallMax','Vitesse de chute maximale',.57,.25,.9,.01],['fastFall','Chute rapide',.42,.3,1.1,.01],['fastPull','Tirage de la chute rapide (par pas)',9,.03,9,.01],['release','Retour au plafond de chute (par pas)',9,.005,9,.005]],
 ['Contrôle aérien',['airSpeed','Vitesse aérienne ×',.86,.4,1.3,.01],['airAccel','Accélération',.014,.003,.05,.0005],['airTurn','Inversion',.014,.003,.05,.0005],
  ['airFriction','Frottement, stick relâché',.014,.001,.04,.0005],['airKeep','Perte de l’élan en trop',.014,.001,.04,.0005]],
 ['Élan',['runJump','Course → saut ×',1,.4,1.1,.01],['dashJump','Départ → saut ×',1,.4,1.1,.01],['doubleTurn','Double saut à contre-sens ×',.43,0,1,.01],
  ['landKeep','Atterrissage ×',1,.3,1,.01],['landSlide','Freinage de la réception',.042,.005,.1,.001],['dodgeKeep','Fin d’esquive, par pas ×',.74,.5,.98,.01],['specialKeep','Fin d’un spécial qui fonce ×',.29,.05,1,.01]],
 ['Coups aériens',['aerials','Réglages propres à chaque coup (0/1)',0,0,1,1],['aerialSpeed','Vitesse pendant un coup (0 = la sienne)',.143,0,.25,.001],['aerialControl','Contrôle pendant un coup ×',.5,.1,1.5,.01]],
 ['Rythme des coups',['attackSpeed','Vitesse des attaques ×',1,.5,1.6,.01],['startup','Démarrage ×',1,.5,2,.01],['activity','Phase active ×',1,.5,2,.01],['recovery','Récupération ×',1,.5,2,.01],['landLag','Réception d’un aérien ×',1,.2,2,.01],['ultInv','feel.ultimate_start_invincibility_frames',0,0,40,1]],
 ['Rythme par famille',...Object.entries(families).flatMap(([k,n])=>[[k+'P','feel.startup_of'+'|'+n,1,.5,2.5,.01],[k+'A','feel.active_of'+'|'+n,1,.5,2,.01],[k+'R','feel.recovery_of'+'|'+n,1,.5,2,.01]])],
 ['Impact et projection',['hitstop','Arrêt sur impact ×',1,0,2,.01],['multiStop','Arrêt maximal d’un impact intermédiaire',18,1,18,1],['hitstun','Étourdissement ×',1,.5,1.6,.01],['knockback','Éjection ×',1,.5,1.6,.01],
  ['decay','Perte de vitesse du recul ×',1,.3,2,.01],['launchStart','Allure au départ de la projection',1,.5,1,.01],['launchEnd','Allure en fin de projection',1,.4,1,.01]],
 ['feel.hitboxes',['volumes','feel.hitboxes_follow_the_body_0',0,0,1,1],['hitScale','feel.hitbox_radius',1,.5,2,.01],['hitPad','feel.extra_hitbox_radius',0,0,.3,.005],['hitReach','feel.extra_limb_reach',0,0,.5,.01],
  ['hitX','feel.horizontal_coverage',1,.5,1.6,.01],['hitY','feel.vertical_coverage',1,.5,1.6,.01],['contactMargin','feel.contact_tolerance',0,0,.25,.005],['hurtScale','feel.hurtbox_radius',1,.5,1.6,.01]],
 ['feel.smash_hitboxes',['tipDamage','feel.tipper_damage',1.2,1,1.5,.01],['closeDamage','feel.point_blank_damage',1,.5,1,.01],['smashEdit','feel.per_smash_tuning_0_1',0,0,1,1]],
 ['feel.hitboxes_by_type',...Object.entries(growths).map(([k,n])=>[k+'Z','feel.times'+'|'+n,1,.6,1.8,.01])],
 ['feel.close_quarters',['push','feel.body_push_per_frame',0,0,.15,.005],['steady','feel.stationary_attacks_0_1',0,0,1,1],['pushback','feel.light_hit_pushback',1,.1,1.5,.05],['staggerAt','feel.knockback_that_staggers',.12,.05,.4,.01],['heavyAt','feel.knockback_that_lifts_off',.2,.05,.6,.01]],
 ['feel.knockdowns_get_ups',['knockdown','feel.tumbles_and_knockdowns_0_1',0,0,1,1],['tumbleAt','feel.knockback_that_causes_tumble',.4,.15,1.2,.01],['softLand','feel.soft_landing_speed',.17,0,.6,.01],['bounceAt','feel.ground_bounce_speed',.4,.1,1,.01],
  ['slamAt','feel.extreme_impact_speed',.62,.2,1.5,.01],['groundBounce','feel.bounce_strength',.8,.1,.9,.01],['bounces','feel.max_ground_bounces',1,0,3,1],['downMin','feel.minimum_time_down_frames',14,1,60,1],['downMax','feel.automatic_get_up_frames',90,20,240,1],
  ['locks','feel.max_jab_locks',2,0,4,1],['wakeInv','feel.get_up_invincibility',1,0,1.5,.05],['rollLength','feel.roll_distance',1,.3,2,.05]],
 ['feel.teching',['techWindow','feel.tech_window_frames',8,2,30,1],['techLockout','feel.lockout_after_an_attempt_frames',24,0,90,1],['techInv','feel.invincibility_after_a_tech_frames',20,0,40,1],['techMax','feel.max_techable_impact_speed',9,.2,9,.05]],
 ['Animation',['remap','Force des courbes de vitesse',0,0,1.5,.05],['blend','Durée des transitions de pose ×',1,1,3,.05],['landing','Amorti de la réception',0,0,1.5,.05]],
 ...Object.entries(curveNames).map(([k,n])=>['Courbe : '+n,...curveParts.map((p,i)=>[k+'V'+i,p+' ×',{smash:[.75,.65,1.6,.5,1.15,.85,.9],air:[.85,.8,1.35,.75,1,.75,.9],base:[.85,.85,1.3,.7,1.1,.9,1]}[k][i],.2,2.5,.05])]),
 ['feel.controls',['flick','feel.flick_attack_smashes_0_1',0,0,1,1],['tiltAt','feel.tilt_threshold',.25,.1,.6,.01],['smashAt','feel.smash_threshold',.8,.5,1,.01],['flickFrom','feel.flick_start_at_most',.3,.05,.6,.01],
  ['flickFrames','feel.flick_duration_at_most_frames',4,1,8,1],['smashWindow','feel.flick_then_attack_frames',5,1,10,1],['preSmash','feel.attack_then_flick_frames',2,0,4,1],['stickReset','feel.stick_reset_point',.35,.1,.7,.01],['sector','feel.horizontal_sector_degrees',50,30,70,1]],
 ['feel.buffer',['bufJump','feel.jump',5,1,15,1],['bufAttack','feel.attack',5,1,15,1],['bufSmash','feel.smash_attack',5,1,15,1],['bufSpecial','feel.special_and_ultimate',5,1,15,1],['bufGuard','feel.shield_and_dodge',5,1,15,1],['bufGrab','move.grab',5,1,15,1],
  ['faf','feel.free_cancel_share_of_recovery',0,0,.5,.01]],
 ['feel.smash_charging',['chargeAt','feel.charge_pose_share_of_startup',0,0,.9,.01],['chargeHold','feel.hold_after_full_charge_frames',0,0,240,5]],
 ['Spark Rebirth',['rebirth','Renaissance après une vie perdue (0/1)',0,0,1,1],['breakTime','Désintégration (pas)',27,0,90,1],['orbWait','Attente avant le noyau (pas)',0,0,120,1],['orbTime','Formation du noyau (pas)',33,0,120,1],['buildTime','Reconstruction (pas)',48,0,150,1],
  ['hoverMax','Suspension maximale (pas)',180,30,600,10],['outAuto','Départ automatique (0/1)',1,0,1,1],['protectMax','Protection la plus longue (pas)',120,0,300,5],['protectMin','Protection la plus courte (pas)',60,0,300,5],['protectDrop','Attaquer coupe la protection (0/1)',0,0,1,1],
  ['spawnHeight','Hauteur (athlètes)',3,1.5,5,.1],['hoverMove','Déplacement permis (0/1)',1,0,1,1],['hoverRange','Zone de déplacement (part du terrain)',.4,0,.8,.01],['hoverSpeed','Vitesse du noyau',.075,.02,.2,.005],
  ['outJump','Partir en sautant (0/1)',1,0,1,1],['outAttack','Partir en attaquant (0/1)',1,0,1,1],['outSpecial','Partir en spécial (0/1)',1,0,1,1]],
 ['Spark Rebirth : image',['shards','Fragments d’énergie',80,0,160,5],['orbiters','Fragments en orbite',24,0,60,1],['orbRings','Anneaux',3,0,5,1],['orbGlow','Lueur ×',1.5,0,3,.1],['hoverSway','Balancement (unités)',.08,0,.3,.01],['hoverRate','Rythme du balancement',2.5,.5,6,.1]],
 ['Identité',['identity','Différences entre athlètes ×',0,0,1.5,.05]],
 ['Caméra',['camPan','Lissage du suivi',.86,.5,.98,.01],['camIn','Lissage du zoom avant',.93,.5,.99,.01],['camOut','Lissage du zoom arrière',.74,.4,.98,.01],['camDead','Zone morte ×',1,0,4,.05],
  ['camLead','Anticipation d’une projection (pas)',10,0,30,1],['camHead','Espace au-dessus de la tête',3.55,2.5,6,.05],['camZoom','Coup de zoom à l’impact ×',1,0,2,.05],['camShake','Secousses ×',1,0,2,.05]]
];
const feelKeys=Object.fromEntries(feelFields.flatMap(([,...rows])=>rows.map(r=>[r[0],r])));
const feelOriginal=Object.fromEntries(Object.entries(feelKeys).map(([k,r])=>[k,r[2]]));
// Socle commun aux préréglages remaniés : élan gardé, coups aériens réglés un par un, courbes d'animation, caméra souple.
const reworked={runRamp:10,groundAccel:.72,groundDecel:.74,turn:1.08,attackSlide:.15,hopCut:.1,apexZone:.12,fastPull:.14,release:.03,airTurn:.0175,airFriction:.0085,airKeep:.004,
 runJump:.95,dashJump:.95,doubleTurn:.25,landKeep:.92,landSlide:.028,dodgeKeep:.84,specialKeep:.42,aerials:1,aerialSpeed:0,aerialControl:.85,
 volumes:1,hitPad:.05,hitReach:.14,contactMargin:.03,jabZ:1.28,tiltZ:1.22,dashZ:1.2,smashZ:1.3,tipDamage:1.1,closeDamage:.85,smashEdit:1,airZ:1.28,specialZ:1.2,multiZ:1.25,grabZ:1.15,ballZ:1.1,
 push:.05,steady:1,pushback:.5,knockdown:1,groundBounce:.5,techWindow:14,techLockout:36,
 multiStop:3,remap:1,blend:1.7,landing:1,flick:1,bufJump:8,bufAttack:7,bufSmash:8,bufSpecial:7,bufGuard:6,bufGrab:7,faf:.12,ultInv:12,chargeAt:.45,chargeHold:120,identity:1,rebirth:1,camPan:.9,camIn:.95,camOut:.84,camDead:1.3,camLead:14,camHead:4.1,camZoom:.9,camShake:.9};
const feelPresets={
 original:{name:'feel.original',set:{}},
 fast:{name:'feel.fast_technical',set:{...reworked,run:1.02,groundAccel:.95,groundDecel:.95,turn:1.2,runRamp:6,hopHeight:.86,rise:.94,fall:.94,apexGravity:.9,apexHang:6,fallMax:.6,fastFall:.78,fastPull:.25,
  airSpeed:.9,airAccel:.016,airTurn:.02,airFriction:.011,tiltP:1.1,airP:1.1,smashP:1.1,tiltR:.95,smashR:.95,jabR:.95,launchEnd:.9,landLag:.8,blend:1.3,camPan:.88}},
 balanced:{name:'feel.balanced',set:{...reworked,run:.93,dash:.95,walk:.95,hopHeight:.86,rise:1.08,fall:1.09,apexGravity:.75,apexHang:12,fallMax:.55,fastFall:.7,airSpeed:.84,airAccel:.0135,
  tiltP:1.35,tiltR:1.1,dashP:1.2,dashR:1.05,smashP:1.25,smashR:1.08,airP:1.25,airA:1.15,airR:1.05,specialP:1.15,hitstop:1.05,launchStart:.97,launchEnd:.82,landLag:.9}},
 floaty:{name:'feel.floaty',set:{...reworked,walk:.9,dash:.88,run:.84,rise:1.27,fall:1.32,hopHeight:.88,apexGravity:.5,apexHang:26,apexControl:1.4,fallMax:.5,fastFall:.66,airSpeed:.84,airAccel:.013,airFriction:.006,airKeep:.003,
  doubleTurn:.35,landKeep:.95,aerialControl:1,tiltP:1.65,tiltA:1.1,tiltR:1.2,dashP:1.45,dashA:1.1,dashR:1.15,smashP:1.6,smashA:1.1,smashR:1.2,airP:1.6,airA:1.4,airR:1.2,jabR:1.15,specialP:1.45,specialR:1.08,
  hitstop:1.15,launchStart:.9,launchEnd:.64,landLag:.85,camPan:.91}},
 ultimate:{name:'feel.ultimate_feel',set:{...reworked,walk:.93,dash:.92,run:.88,rise:1.15,fall:1.17,hopHeight:.86,apexGravity:.62,apexControl:1.25,fallMax:.52,fastFall:.68,airSpeed:.8,airAccel:.0125,
  tiltP:1.5,tiltA:1.1,tiltR:1.15,dashP:1.35,dashA:1.05,dashR:1.1,smashP:1.45,smashA:1.1,smashR:1.15,airP:1.45,airA:1.25,airR:1.12,jabR:1.1,specialP:1.3,specialR:1.05,
  hitstop:1.1,launchStart:.95,launchEnd:.74,landLag:.9}},
 custom:{name:'feel.custom',set:{}}
};
// Identité physique de chaque discipline, en multiplicateurs du préréglage. Le poids (roster) ne sert plus qu'aux coups reçus :
// hauteur, durée de montée et de chute, vitesse et agilité se règlent ici séparément.
// power équilibre les victoires entre athlètes (tests/balance.cjs) : c'est le réglage qui pèse le plus, sans toucher au rythme.
const profileFields=[['height','Détente'],['rise','Temps de montée'],['fall','Temps de chute'],['hang','Suspension au sommet'],['fallMax','Vitesse de chute maximale'],['airSpeed','Vitesse aérienne'],['airAccel','Agilité aérienne'],
 ['airKeep','Conservation de l’élan'],['run','Vitesse au sol'],['accel','Accélération au sol'],['decel','Freinage au sol'],['turn','Demi-tour'],['prep','Démarrage des coups'],['recovery','Récupération des coups'],['power','Force d’éjection']];
// Smashs repris un par un, là où la mesure montrait un manque (coup qui passe sous une cible en l'air, bras court) et pas ailleurs.
// l : allonge du membre, up : hauteur couverte au-dessus de la zone, active : pas actifs en plus, r : rayon.
const smashEdits=[
 {heavyD:{active:1}},                                                    // Naël : le ballon écrasé reste au sol un instant de plus
 {heavy:{up:.35},heavyU:{active:1}},                                     // Aya : projection à hauteur de poitrine, passait sous un petit saut
 {heavy:{up:.35,l:.12}},                                                 // Téo : la frappe monte avec la jambe
 {heavyU:{active:1},heavyD:{active:2}},                                  // Malo : masse lente, présente plus longtemps
 {heavyU:{l:.1}},                                                        // Yara : déjà la plus large
 {heavy:{l:.22,up:.25},heavyU:{up:.55,active:1},heavyD:{l:.12}},         // Lin : frappes d'épaule et de coude, les plus courtes du jeu
 {heavy:{up:.3},heavyU:{l:.1}},                                           // Arun : le tibia passe au-dessus de la tête
 {heavy:{up:.3},heavyU:{active:1}},                                      // Mako
 {},                                                                    // Ewan : le club couvre déjà tout
 {heavyU:{up:.2}},                                                       // Venus : la couronne s'ouvre au-dessus du poudrier
 {}                                                                     // Alessia : la peinture couvre déjà tout
];
const feelProfiles=[
 {height:1.08,rise:1.04,fall:1.05,hang:1.5,airSpeed:1.04,airAccel:1.12,power:1.03},                                // Basket : détente, suspension
 {rise:.98,fall:.96,hang:.8,airSpeed:.98,airAccel:.88,run:1,accel:.85,decel:1.15,recovery:1.03,power:1.06},            // Judo : stable, inertie
 {rise:.98,fall:.97,airSpeed:1.05,airAccel:1.08,airKeep:1.3,accel:1.05,decel:1.1,turn:1.8,power:0.92},                 // Football : vitesse gardée, volte-face vive
 {height:1.16,rise:1.06,fall:1.04,hang:.8,fallMax:1.08,airSpeed:1.04,airAccel:.9,accel:.88,decel:.85,prep:1.05,power:.94}, // Rugby : lourd à éjecter, mais bonne détente
 {rise:1.02,fall:1.05,hang:1.3,fallMax:.92,airSpeed:1.03,airAccel:1.18,airKeep:1.6,decel:.88,power:0.89},           // Capoeira : légère, rotations longues
 {height:.96,rise:.95,fall:.92,hang:.6,fallMax:1.08,airSpeed:.95,airAccel:.85,accel:1.45,decel:1.2,turn:1.1,prep:.95,power:0.97}, // Bajiquan : bas, explosif au sol, frappe courte et sèche
 {height:1.04,rise:1.03,fall:1.03,prep:.92,recovery:.96,power:1.1},                                                  // Muay-thaï : équilibré, frappes vives
 {rise:1.02,fall:1.04,hang:1.1,fallMax:.96,airAccel:1.05,airKeep:1.35,decel:.9,power:1.09},                            // Natation : ondulation
 {rise:1.03,fall:1.07,hang:1.2,fallMax:.88,airAccel:.94,recovery:1.03,power:0.95},                                      // Golf : sa propre gravité
 {height:1.1,rise:1.03,fall:1.06,hang:1.3,fallMax:.92,airSpeed:1.12,airAccel:1.14,airKeep:1.3,run:1,accel:.92,decel:.95,prep:1.03,recovery:1.05,power:0.94}, // Magie cosmétique : légère, longue en l'air, pas pressée au sol
 {height:1.02,rise:1.02,fall:1.02,airSpeed:.95,airAccel:.92,accel:.9,decel:1.1,recovery:1.04,power:1} // Fresque : posée, elle tient sa place et attend
];
// Coups aériens : gravité, part de l'élan gardée au départ (x, y), contrôle, plafond de chute, poussée en avant au contact,
// réception, suspension (pas, une seule fois par envol : aucun vol possible). Les écarts par athlète suivent l'idée du coup.
const aerialFields=[['g','Gravité ×',0,2.5,.05],['x','Élan horizontal gardé ×',0,1.2,.01],['y','Élan vertical gardé ×',0,1.2,.01],['ctl','Contrôle ×',0,1.5,.05],['fall','Plafond de chute ×',.4,2,.05],
 ['push','Poussée au contact',-.1,.15,.005],['lag','Réception ×',.2,2,.05],['stall','Suspension (pas)',0,14,1]];
const aerialBase={
 air:{g:.92,x:.97,y:1,ctl:1,fall:1,push:0,lag:.9,stall:0},airF:{g:.95,x:.97,y:1,ctl:.95,fall:1,push:.015,lag:1,stall:0},airB:{g:.95,x:.97,y:1,ctl:1,fall:1,push:0,lag:1,stall:0},
 airU:{g:.92,x:.97,y:1,ctl:1,fall:1,push:0,lag:.9,stall:0},airD:{g:1,x:.95,y:.9,ctl:.7,fall:1.1,push:0,lag:1.15,stall:0}};
const feelAerials=[
 {airD:{stall:8,g:1.5,fall:1.5},airF:{g:.85}},          // le dunk : suspendu, puis la chute voulue
 {airF:{stall:5,x:.9},airU:{stall:3}},                  // la prise se lit avant la projection
 {airD:{stall:9,y:.8},airB:{stall:5}},                  // le retourné et le scorpion
 {airD:{fall:1.35,g:1.2},air:{lag:1.05}},
 {air:{stall:5,g:.75,ctl:1.15,lag:.75},airB:{g:.85}},   // la rotation prolongée
 {airF:{push:.03,ctl:.8},air:{ctl:.85}},
 {airF:{stall:6,push:.04},airU:{g:.88}},                // le genou volant
 {air:{g:.85},airD:{ctl:.5}},
 {air:{g:.8},airD:{stall:4}},
 {air:{g:.82,ctl:1.1,stall:3},airF:{stall:4},airU:{stall:5,g:.8},airD:{stall:6,g:1.4,fall:1.5,ctl:.2,lag:1.2}}, // Venus : la chute sur la houppette l'engage
 {air:{g:.85,stall:3},airF:{stall:5,push:.01},airB:{stall:5},airD:{stall:7,g:1.5,fall:1.5,ctl:.15,lag:1.25}} // Alessia : la pique se tient à hauteur, le marteau l'engage
];
const feel={...feelOriginal},bodies=[],moveFrames=books.map(b=>Object.fromEntries(Object.entries(b).filter(([,m])=>m?.prep!=null).map(([k,m])=>[k,{prep:m.prep,active:m.active,recovery:m.recovery,at:m.impacts?.map(h=>h.at)}])));
// Réglages de l'éditeur : valeurs du préréglage CUSTOM et retouches par athlète. Les autres préréglages restent intacts.
let feelName='ultimate',feelCustom={set:{...feelPresets.ultimate.set},profiles:{},aerials:{},hits:{}};
const familyOf=k=>/^jab/.test(k)?'jab':/^(side|up|down)$/.test(k)?'tilt':k==='dash'?'dash':/^heavy/.test(k)?'smash':/^air/.test(k)?'air':/^(special|follow)/.test(k)?'special':null;
// Hauteur et durée d'un saut se choisissent séparément : g = 2h/t², v = 2h/t.
const jumpPhysics=(height,apex)=>({gravity:2*height/apex**2,velocity:2*height/apex});
const profileOf=id=>({...feelProfiles[id],...(feelName==='custom'?feelCustom.profiles[id]:null)});
const aerialOf=(id,key)=>({...aerialBase[key],...feelAerials[id]?.[key],...(feelName==='custom'?feelCustom.aerials[id]?.[key]:null)});
// Recalcule les corps et la frame data d'après la table. Sans effet de bord : tout repart des valeurs d'origine.
function applyFeel(){
 globalThis.sparkMods?.off();
 fighters.forEach((f,id)=>{
  const P=profileOf(id),k=n=>1+((P[n]??1)-1)*feel.identity,base=.415/Math.sqrt(f.weight),tall=Math.sqrt(feel.jumpHeight*k('height'));
  // Le saut d'origine : v = base, g = .018 × poids. Le moteur garde ces unités et étire le temps vertical : une impulsion
  // quelconque (saut, remontée, ressort, trampoline) atteint donc la même hauteur, plus lentement.
  const accel=f.id===2?.023:.042;
  bodies[id]={power:k('power'),jump:base*tall,double:base*Math.sqrt(feel.doubleHeight*k('height')),hop:.205*Math.sqrt(feel.hopHeight),
   rise:tall/(feel.rise*k('rise')),fall:tall/(feel.fall*k('fall')),hang:feel.apexHang*k('hang'),fallMax:feel.fallMax*k('fallMax'),
   air:f.speed*feel.airSpeed*k('airSpeed'),airAccel:feel.airAccel*k('airAccel'),airTurn:feel.airTurn*k('airAccel'),airFriction:feel.airFriction/k('airKeep'),airKeep:feel.airKeep/k('airKeep'),
   walk:f.speed*(.64*feel.walk)*k('run'),dash:f.speed*(.64*feel.dash)*k('run'),run:f.speed*feel.run*k('run'),
   accel:accel*feel.groundAccel*k('accel'),decel:accel*feel.groundDecel*k('decel'),turn:accel*feel.turn*k('turn')};
  for(const [key,o] of Object.entries(moveFrames[id])){
   const m=books[id][key],c=familyOf(key);if(!c)continue;
   // Un contre, une esquive ou une remontée doit partir tout de suite : son démarrage ne s'allonge pas.
   const quick=c==='special'&&(key==='specialU'||key==='follow'||['pose','counter'].includes(m.kind)),n=(v,...r)=>Math.max(1,Math.round(r.reduce((a,b)=>a*b,v)/feel.attackSpeed));
   m.prep=n(o.prep,feel.startup,quick?1:feel[c+'P'],quick?1:k('prep'));m.recovery=n(o.recovery,feel.recovery,feel[c+'R'],k('recovery'));m.active=n(o.active,feel.activity,feel[c+'A'])+(feel.smashEdit&&smashEdits[id]?.[key]?.active||0);
   // Les impacts suivent la phase active : la pose, la zone et le son restent sur le même pas.
   m.impacts?.forEach((h,i)=>h.at=Math.round(o.at[i]*m.active/o.active));
   if(c==='air')m.air=feel.aerials?aerialOf(id,key):null;
  }
 });
 globalThis.sparkMods?.on(); // les attaques de SPARK STUDIO gardent les durées choisies par leur auteur
}
function setFeel(name){
 feelName=feelPresets[name]?name:'ultimate';
 Object.assign(feel,feelOriginal,feelName==='custom'?feelCustom.set:feelPresets[feelName].set);applyFeel();
}
// Les valeurs relues du navigateur sont bornées : un fichier abîmé ne peut pas casser le moteur.
function readFeel(v){
 const num=(n,lo,hi)=>Number.isFinite(n)?clamp(n,lo,hi):null,pick=(o,rows)=>Object.fromEntries(rows.map(([k,lo,hi])=>[k,num(o?.[k],lo,hi)]).filter(([,n])=>n!==null));
 // Un réglage ajouté depuis l'enregistrement prend sa valeur d'ULTIMATE FEEL, pas celle du moteur d'origine.
 return {set:{...feelPresets.ultimate.set,...pick(v?.set,Object.values(feelKeys).map(r=>[r[0],r[3],r[4]]))},
  profiles:Object.fromEntries(roster.map(f=>[f.id,pick(v?.profiles?.[f.id],profileFields.map(([k])=>[k,.4,2.5]))])),
  aerials:Object.fromEntries(roster.map(f=>[f.id,Object.fromEntries(Object.keys(aerialBase).map(k=>[k,pick(v?.aerials?.[f.id]?.[k],aerialFields.map(([n,,lo,hi])=>[n,lo,hi]))]))])),
  // Retouches d'une zone de frappe : rayon, décalage vers l'avant et vers le haut.
  hits:Object.fromEntries(roster.map(f=>[f.id,Object.fromEntries(Object.keys(books[f.id]).map(k=>[k,pick(v?.hits?.[f.id]?.[k],hitEdits.map(([n,,lo,hi])=>[n,lo,hi]))]).filter(([,o])=>Object.keys(o).length))]))};
}
const hitEdits=[['r','feel.radius',.3,2.5,.05,1],['x','feel.forward_offset',-1,1.5,.05,0],['y','feel.upward_offset',-1,1.5,.05,0],['l','feel.extra_reach',0,1,.02,0],['up','feel.extra_height',0,1.5,.05,0]];
// Les clés de réglages gardent l'ancien nom du jeu : les changer effacerait les réglages des joueurs.
const feelStore='hors-cadre-feel';
function saveFeel(){try{const old=JSON.parse(localStorage.getItem(feelStore))||{};localStorage.setItem(feelStore,JSON.stringify({...old,preset:feelName,custom:feelCustom}))}catch{}}
let feelStart='ultimate';
if(typeof document!=='undefined')try{const v=JSON.parse(localStorage.getItem(feelStore));if(v?.custom)feelCustom=readFeel(v.custom);if(typeof v?.preset==='string')feelStart=v.preset}catch{}
setFeel(feelStart);
