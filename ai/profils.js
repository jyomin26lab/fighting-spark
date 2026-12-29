'use strict';
// L'ORDINATEUR, 1/5 : CE QU'IL EST. Son niveau (réflexes, erreurs, lecture) et son tempérament (ce qu'il aime faire).
// Ordre de chargement : profils, perception, coups, deplacement, cerveau. Point d'entrée : cpu(g,p,q), dans cerveau.js.
// Il ne lit jamais les commandes du joueur, n'écrit rien dans le duel et joue avec les mêmes boutons.
// Valeurs aux niveaux 0 Découverte, 1 Sportif, 2 Expert et 3 (intensité 10 de l'Arcade, qui vaut niveau × 3,33). byLevel fait le reste.
const aiSkill={
 react:[31,22,15,10],     // pas entre un geste adverse et le moment où il le voit
 think:[17,12,8,5],       // pas entre deux décisions ordinaires
 chaos:[4.5,2.8,1.6,.8],      // largeur du choix entre options raisonnables
 slop:[.3,.18,.09,.04],   // erreur sur les distances
 notice:[.2,.5,.8,.93], // chance de répondre à une menace qu'il voit
 follow:[.3,.6,.88,.98], // chance de voir une suite après un coup réussi
 read:[0,.3,.75,1],       // poids des habitudes retenues
 plan:[0,.3,.8,1],        // un coup d'avance
 trick:[0,.15,.6,1],      // feintes et mises en condition
 chase:[0,.18,.7,1],      // défense du bord et poursuite au-dessus du vide
 blank:[.14,.07,.03,.01], // moments d'hésitation
 charge:[14,24,36,44],    // charge la plus longue d'un smash
 craft:[.55,.8,.95,1],     // usage de sa propre mécanique
 string:[1.3,2,3.5,5],    // coups portés d'affilée avant de relâcher la pression
 rest:[150,130,80,50],    // pas de répit laissés ensuite à un adversaire redevenu libre
};
const skillCache=new Map();
function skillOf(level,over){
 const L=clamp(level,0,3),key=Math.round(L*50);let S=skillCache.get(key);
 if(!S){S={L};for(const k in aiSkill)S[k]=byLevel(aiSkill[k],L);skillCache.set(key,S)}
 return over?{...S,...over}:S;
}
// Tempéraments : 0 jamais, .5 comme tout le monde, 1 dès que possible. gap : distance où il aime se tenir. style : son nom, pour l'outil #aidebug.
const temper=(style,o)=>({style,aggression:.5,patience:.5,defense:.5,aerialPreference:.5,grabPreference:.5,projectilePreference:.5,riskTolerance:.5,adaptability:.5,comboPreference:.5,edgeguardPreference:.5,mobility:.5,gap:2.9,...o});
const tempers=[
 temper('PLAYMAKER',{aggression:.6,aerialPreference:.9,projectilePreference:.7,riskTolerance:.7,comboPreference:.65,edgeguardPreference:.65,mobility:.75,gap:3.4}),
 temper('COUNTER',{aggression:.3,patience:.9,defense:.85,aerialPreference:.3,grabPreference:.95,projectilePreference:.45,riskTolerance:.25,adaptability:.8,mobility:.4,gap:2.6}),
 temper('TRICKSTER',{projectilePreference:.95,aerialPreference:.65,riskTolerance:.6,comboPreference:.55,mobility:.85,gap:4.4}),
 temper('JUGGERNAUT',{aggression:.85,patience:.35,defense:.4,aerialPreference:.2,grabPreference:.9,projectilePreference:.2,riskTolerance:.8,comboPreference:.3,edgeguardPreference:.35,mobility:.3,gap:2}),
 temper('DANCER',{aggression:.65,patience:.4,aerialPreference:.7,grabPreference:.35,riskTolerance:.55,comboPreference:.9,mobility:1,gap:2.8}),
 temper('EXECUTIONER',{aggression:.4,patience:.85,defense:.7,aerialPreference:.4,grabPreference:.45,riskTolerance:.3,adaptability:.9,comboPreference:.7,mobility:.6,gap:2.7}),
 temper('PRESSURE',{aggression:1,patience:.15,defense:.3,aerialPreference:.5,grabPreference:.75,projectilePreference:.35,riskTolerance:.65,comboPreference:.85,edgeguardPreference:.5,mobility:.65,gap:1.7}),
 temper('HUNTER',{aggression:.45,patience:.65,defense:.55,aerialPreference:.55,projectilePreference:.8,comboPreference:.6,edgeguardPreference:.9,mobility:.9,gap:3.8}),
 temper('STRATEGIST',{aggression:.2,patience:.95,defense:.7,aerialPreference:.35,grabPreference:.35,projectilePreference:1,riskTolerance:.2,adaptability:.8,comboPreference:.35,mobility:.45,gap:6}),
 temper('ZONER',{aggression:.3,patience:.8,defense:.65,aerialPreference:.55,grabPreference:.3,projectilePreference:1,riskTolerance:.3,adaptability:.9,comboPreference:.6,edgeguardPreference:.8,mobility:.8,gap:5.2}),
 temper('TURTLE',{aggression:.4,patience:.8,defense:.85,aerialPreference:.4,grabPreference:.45,projectilePreference:.7,riskTolerance:.35,adaptability:.6,edgeguardPreference:.6,mobility:.4,gap:3}),
];
// Forme : à niveau égal, un ordinateur tire plus ou moins bien parti de chaque athlète. Ce décalage de niveau, mesuré par
// tests/ia-banc.cjs, rend tous les adversaires aussi difficiles à battre les uns que les autres.
const forms=[-.3,.5,.2,-.5,.75,.05,-.2,-.4,.7,.4,.65];
// Rangs des adversaires de l'Histoire. Chacun change la façon de jouer, pas les dégâts. teach : mécaniques qu'un coach montre volontiers.
const ranks={
 debutant:{skill:{follow:.15,notice:.2,blank:.26,trick:0},temper:{aggression:.4,riskTolerance:.6}},
 eleve:{skill:{},temper:{}},
 avance:{skill:{follow:.75,plan:.5},temper:{comboPreference:.65}},
 rival:{skill:{read:1,plan:.7,trick:.5,follow:.8},temper:{aggression:.75,adaptability:1,comboPreference:.75,edgeguardPreference:.65,riskTolerance:.6}},
 coach:{skill:{react:15,slop:.05,read:.8,follow:.85,plan:1,craft:1,blank:.05},temper:{patience:.75,defense:.65}},
 nul:{skill:{react:14,slop:.04,read:1,notice:.8,trick:.9,blank:0},temper:{patience:.8,adaptability:1,edgeguardPreference:.9,riskTolerance:.35}},
};
// Réglages d'un combattant pour ce duel : rules.styles[i] = {rang, temper, skill, memoire}. Absents, le tempérament de l'athlète suffit.
const temperOf=(g,p)=>{const s=g.styles?.[p.i],t=tempers[p.id]||tempers[0];return s?{...t,...ranks[s.rang]?.temper,...s.temper}:t};
// Sportif joue comme un niveau .82 : demandé après essai à la manette. Le creux s'efface vers Découverte et Expert, qui ne changent pas.
const ease=L=>L-.18*Math.max(0,1-Math.abs(L-1));
const levelSkill=(g,p)=>{const s=g.styles?.[p.i],L=ease(g.level)+(s?.forme??(forms[p.id]??0)*(.5+.5*Math.min(1,g.level)));return s?skillOf(L,{...ranks[s.rang]?.skill,...s.skill}):skillOf(L)};
