'use strict';
// LES GARDES. Une par athlète, dans le repère de pose des attaques (attaques.js), avec les courbes des doubles sauts (sauts.js).
// tenue : une boucle de poses clés [instant, pose] de 0 à 1, jouée tant que la garde est levée ; la première est celle qu'on voit tout de suite,
// et celle dont le corps touchable est relevé (silhouettes.cjs). choc : la pose prise d'un coup quand la garde encaisse, puis relâchée.
// Les pieds restent posés, sauf quand lever le pied est le geste même. DUREE : la longueur d'une boucle, en pas.
// CHIMÈRE-09 a la sienne dans chimere/gestes.js.
const gardes=(()=>{
 const {P}=attaques,{min,max}=Math;
 const S=(t,p,plus={})=>[t,{v:0,...p,...plus}],boucle=(...l)=>[...l,[1,l[0][1]]];
 const DUREE=[44,96,30,70,76,96,24,52,110,84,100,80];
 const GARDES=[
 // NAËL, décontracté : la défense basse du basket, un bras qui gêne, et le ballon qui tourne au bout des doigts comme si de rien n'était.
 {tenue:boucle(
   S(0,P(-.05,.92,.1,.85,[.62,1.74,-.12],[-.82,1.22,.42],[.55,.119],[-.55,.119],{l:[1.1,.06]}),{b:0}),
   S(.28,P(-.01,.9,.13,.95,[.64,1.7,-.12],[-.74,1.5,.44],[.55,.119],[-.55,.119],{l:[1.1,.02]}),{b:0}),
   S(.5,P(-.05,.92,.1,.85,[.62,1.76,-.12],[-.84,1.28,.42],[.55,.119],[-.55,.119],{l:[1.1,.06]}),{b:0}),
   S(.78,P(-.09,.9,.08,.72,[.6,1.72,-.12],[-.9,.98,.42],[.55,.119],[-.55,.119],{l:[1.1,.1]}),{b:0})),
  choc:S(0,P(-.2,.84,.2,1.15,[.6,1.42,-.1],[-.86,1.5,.44],[.55,.119],[-.55,.119],{l:[1.1,-.08]}),{b:0})[1]},
 // AYA, précise : les mains ouvertes du judo, chacune trace son petit cercle, sans hâte.
 {tenue:boucle(
   S(0,P(-.04,.97,.02,1.2,[.8,1.72,-.2],[.72,1.2,.6],[.5,.119],[-.5,.119])),
   S(.25,P(-.02,.95,.04,1.26,[.94,1.58,-.2],[.62,1.32,.6],[.5,.119],[-.5,.119])),
   S(.5,P(-.04,.97,.02,1.3,[.84,1.46,-.2],[.72,1.42,.6],[.5,.119],[-.5,.119])),
   S(.75,P(-.06,.95,.02,1.24,[.7,1.6,-.2],[.84,1.31,.6],[.5,.119],[-.5,.119]))),
  choc:S(0,P(-.16,.86,.12,1.4,[.92,1.28,-.3],[.78,1.62,.3],[.5,.119],[-.5,.119]))[1]},
 // TÉO, spectaculaire : l'amorti de la poitrine, bras grands ouverts pour le public, le ballon qui rebondit sur le torse.
 {tenue:boucle(
   S(0,P(-.08,.98,-.3,.62,[.94,1.62,-.2],[-1,1.56,.3],[.46,.119],[-.5,.119],{l:[.95,-.05]}),{ball:[.18,1.68,.36]}),
   S(.25,P(-.06,1.03,-.2,.6,[.98,1.44,-.2],[-1.02,1.4,.3],[.46,.119],[-.5,.119],{l:[.95,.2]}),{ball:[.24,2.02,.36]}),
   S(.5,P(-.06,1.04,-.18,.6,[1,1.4,-.2],[-1.02,1.36,.3],[.46,.119],[-.5,.119],{l:[.95,.26]}),{ball:[.26,2.14,.36]}),
   S(.75,P(-.06,1.02,-.22,.6,[.98,1.5,-.2],[-1.02,1.44,.3],[.46,.119],[-.5,.119],{l:[.95,.18]}),{ball:[.24,2.02,.36]})),
  choc:S(0,P(-.2,.88,-.42,.7,[.8,1.9,-.24],[-.94,1.84,.3],[.46,.119],[-.5,.119],{l:[1,-.1]}),{ball:[.12,1.4,.4]})[1]},
 // MALO, direct : la mêlée. L'épaule et l'avant-bras devant, le ballon à l'abri, et le pied arrière qui gratte le sol comme un taureau.
 {tenue:boucle(
   S(0,P(.02,.88,.4,1.7,[.8,1.6,-.16],[.4,1.1,.5],[.68,.119],[-.7,.119],{l:[1.2,-.12]})),
   S(.36,P(0,.86,.44,1.7,[.78,1.56,-.16],[.4,1.1,.5],[.68,.119],[-.7,.119],{l:[1.2,-.16]})),
   S(.5,P(.02,.88,.42,1.7,[.8,1.58,-.16],[.4,1.1,.5],[.68,.119],[-.58,.24],{t:[0,-.6],l:[1.2,-.14]})),
   S(.62,P(.04,.87,.44,1.72,[.82,1.58,-.16],[.4,1.1,.5],[.68,.119],[-.9,.15],{t:[0,-.5],l:[1.2,-.16]})),
   S(.78,P(.02,.88,.42,1.7,[.8,1.6,-.16],[.4,1.1,.5],[.68,.119],[-.7,.119],{l:[1.2,-.12]}))),
  choc:S(0,P(.12,.8,.58,1.85,[.96,1.5,-.14],[.4,1.1,.5],[.68,.119],[-.7,.119],{t:[0,-.2],l:[1.25,-.2]}))[1]},
 // YARA, libre : la ginga ne s'arrête pas. Elle passe d'une jambe à l'autre, un coude devant le visage, l'autre bras au large.
 {tenue:boucle(
   S(0,P(-.18,.86,.3,.7,[.62,1.5,-.12],[-.95,1.02,.4],[.6,.119],[-.62,.119],{t:[0,-.2],l:[1.05,.1]})),
   S(.25,P(0,.78,.44,1.1,[.62,1.1,-.46],[-.2,.86,.72],[.6,.119],[-.62,.13],{t:[0,-.3],l:[1.15,0]})),
   S(.5,P(.16,.86,.34,1.6,[-.3,1.02,-.78],[.96,1.5,.2],[.6,.119],[-.62,.17],{t:[0,-.5],l:[1.2,-.08]})),
   S(.75,P(0,.78,.42,1.15,[.5,1,-.62],[.2,.92,.68],[.6,.119],[-.62,.13],{t:[0,-.3],l:[1.15,0]}))),
  choc:S(0,P(-.2,.66,.66,1.1,[.62,1.34,-.05],[-.72,.42,.5],[.6,.119],[-.62,.119],{t:[0,-.2],l:[1.2,.1]}))[1]},
 // LIN, sobre : une paume suffit. L'autre main reste dans le dos, et rien d'autre ne bouge que le souffle.
 {tenue:boucle(
   S(0,P(-.06,1.06,-.06,1.5,[.97,1.58,-.06],[-.34,1.16,.2],[.36,.119],[-.42,.119],{l:[1.2,.04]})),
   S(.5,P(-.07,1.02,-.04,1.5,[.92,1.53,-.06],[-.34,1.12,.2],[.36,.119],[-.42,.119],{l:[1.2,.02]}))),
  choc:S(0,P(-.1,1.02,-.04,1.62,[.68,1.6,.02],[-.34,1.12,.2],[.36,.119],[-.42,.119],{l:[1.2,.02]}))[1]},
 // ARUN, intense : le tibia monte à la rencontre du coup, les deux avant-bras ferment le visage, et le pied bat déjà la mesure.
 {tenue:boucle(
   S(0,P(-.1,1.09,.12,1.3,[.52,1.86,-.18],[.5,1.74,.22],[.5,.72,-.16],[-.16,.119],{t:[-.9,0],l:[1.2,-.06]})),
   S(.5,P(-.1,1.06,.16,1.34,[.52,1.8,-.18],[.5,1.68,.22],[.44,.58,-.16],[-.16,.119],{t:[-1,0],l:[1.2,-.08]}))),
  choc:S(0,P(-.16,1.08,.3,1.45,[.5,1.72,-.18],[.48,1.62,.22],[.62,.98,-.12],[-.16,.119],{t:[-.7,0],l:[1.2,-.14]}))[1]},
 // MAKO, insaisissable : le requin. Un bras en aileron au-dessus du dos, l'autre godille devant, et tout le corps ondule.
 {tenue:boucle(
   S(0,P(-.08,.92,.72,1.5,[.86,1.02,-.22],[-.02,2.12,.1],[.54,.119],[-.6,.119],{t:[0,-.3],l:[1.25,.35]})),
   S(.25,P(-.02,.9,.8,1.72,[.78,.88,-.42],[.1,2.12,.1],[.54,.119],[-.6,.119],{t:[0,-.3],l:[1.35,.4]})),
   S(.5,P(.04,.92,.76,1.9,[.6,1,-.5],[.2,2.1,.06],[.54,.119],[-.6,.119],{t:[0,-.4],l:[1.45,.38]})),
   S(.75,P(-.02,.9,.7,1.62,[.94,1.14,-.3],[.04,2.12,.1],[.54,.119],[-.6,.119],{t:[0,-.3],l:[1.3,.32]}))),
  choc:S(0,P(-.16,.76,.98,1.5,[.7,.72,-.3],[.12,1.94,.1],[.54,.119],[-.6,.119],{t:[0,-.3],l:[1.3,.55]}))[1]},
 // EWAN, l'épéiste qui calcule : la parade. Le club dressé en travers devant lui, l'autre main sur le manche, et son regard passe derrière la lame.
 {tenue:boucle(
   S(0,P(-.14,.88,-.06,.8,[.5,1.28,.0],[0,0],[.42,.119],[-.5,.119],{club:[.3,.95,.05],j:1,t:[0,-.2],l:[1.15,.04]})),
   S(.25,P(-.12,.87,-.04,.84,[.5,1.27,.0],[0,0],[.42,.119],[-.5,.119],{club:[.26,.96,.05],j:1,t:[0,-.2],l:[1.18,.07]})),
   S(.5,P(-.14,.88,-.06,.8,[.5,1.28,.0],[0,0],[.42,.119],[-.5,.119],{club:[.3,.95,.05],j:1,t:[0,-.2],l:[1.15,.04]})),
   S(.75,P(-.16,.87,-.08,.76,[.5,1.28,.0],[0,0],[.42,.119],[-.5,.119],{club:[.34,.94,.05],j:1,t:[0,-.2],l:[1.12,.0]}))),
  choc:S(0,P(-.24,.82,-.16,.9,[.3,1.34,.0],[0,0],[.42,.119],[-.5,.119],{club:[.02,1,.05],j:1,t:[0,-.2],l:[1.15,-.06]}))[1]},
 // VENUS, élégante : la paume levée lui sert de miroir, l'autre bras s'arrondit au-dessus de l'épaule. Le coup attendra.
 {tenue:boucle(
   S(0,P(-.08,1.08,-.14,.8,[.66,1.76,.04],[-.46,2.14,.36],[.34,.119],[-.36,.119],{l:[.95,.1]})),
   S(.3,P(-.04,1.06,-.12,.82,[.66,1.74,.04],[-.56,2.02,.42],[.34,.119],[-.36,.119],{t:[0,-.2],l:[.98,.02]})),
   S(.55,P(-.1,1.08,-.18,.77,[.64,1.8,.06],[-.4,2.2,.34],[.34,.119],[-.36,.119],{l:[.9,.18]}))),
  choc:S(0,P(-.2,1,-.3,.95,[.86,1.6,-.06],[-.6,2,.4],[.34,.119],[-.36,.119],{l:[.35,.22]}))[1]},
 // ALESSIA, patiente : le manche dressé entre elle et l'autre, les deux mains loin l'une de l'autre, et elle regarde par-dessus comme on juge une toile.
 {tenue:boucle(
   S(0,P(-.16,.9,-.04,.72,[.5,1.78,.1],[.3,1.02,.4],[.5,.119],[-.56,.119],{b:1,t:[0,-.15],l:[1.05,.05]})),
   S(.35,P(-.13,.88,-.02,.76,[.52,1.75,.1],[.31,1,.4],[.5,.119],[-.56,.119],{b:1,t:[0,-.15],l:[1.12,.1]})),
   S(.7,P(-.18,.9,-.06,.68,[.48,1.8,.1],[.3,1.03,.4],[.5,.119],[-.56,.119],{b:1,t:[0,-.15],l:[1,.01]}))),
  choc:S(0,P(-.3,.8,-.16,.86,[.24,1.7,.14],[.12,.94,.4],[.5,.119],[-.56,.119],{b:1,t:[0,-.2],l:[1.1,-.08]}))[1]}
 ];
 const pistes=GARDES.map(g=>({tenue:sauts.piste(g.tenue,true),choc:sauts.plat(g.choc)}));
 // n : pas écoulés garde levée ; bloc : pas restants d'un coup encaissé (p.block). Le choc se prend en une image et se relâche sur les dernières.
 const encaisse=bloc=>{const u=min(1,(bloc||0)/8);return u*u*(3-2*u)};
 const poser=(id,n,bloc)=>sauts.lire(pistes[id].tenue,n/DUREE[id]%1,pistes[id].choc,encaisse(bloc));
 // ── ARUN hors des coups : ses deux gestes, relevés sur sa planche de poses clés, comptée en images à 24 par seconde.
 const cles=(...l)=>{const n=l.at(-1)[0];return {n,p:sauts.piste(l.map(([i,p])=>S(i/n,p)))}},a24=(g,i)=>sauts.lire(g.p,i/g.n);
 // Garde haute : campé, il fléchit (04), le genou jaillit (08), redescend (12), et le pied se repose (18).
 const DEBOUT=P(0,1.16,.02,.72,[.5,1.86,.05],[.17,1.64,.42],[.28,.119],[-.28,.119,.16],{l:[.9,-.04]}),
  GENOU=P(-.22,1.2,-.08,.72,[.36,1.9,.05],[-.06,1.68,.42],[.33,.7],[-.28,.119,.16],{t:[-.95,0],l:[.9,-.04]});
 const HAUTE=cles([0,DEBOUT],[4,P(.02,.9,.26,.76,[.66,1.52,.02],[.36,1.3,.42],[.28,.119],[-.28,.119,.16],{l:[.95,-.08]})],[8,GENOU],
  [12,P(-.18,1.06,.04,.72,[.46,1.76,.05],[.06,1.52,.42],[.37,.52],[-.28,.119,.16],{t:[-.9,0],l:[.9,-.05]})],[18,DEBOUT]);
 // Bras spectraux : ramassé, les bras croisés (05), une première paire s'ouvre (08), puis les six (11) ; il les rend (20) et se remet en garde.
 const FACE=P(0,1.17,0,.15,[.5,1.62,.34],[-.16,1.36,.46],[.37,.119,-.08],[-.37,.119,.1],{l:[.4,-.06]});
 const SPECTRES=cles([0,FACE],[5,P(0,.94,.1,.08,[-.13,1.45,.36],[.13,1.4,.46],[.46,.119,-.08],[-.46,.119,.1],{l:[.2,-.16]})],
  [8,P(0,1.15,-.02,.1,[.25,1.42,.4],[-.18,1.42,.44],[.4,.119,-.08],[-.4,.119,.1],{l:[.25,-.12]})],
  [11,P(0,1.15,.04,.42,[.5,1.62,.1],[.6,1.56,.24],[.4,.119,-.08],[-.4,.119,.1],{l:[.45,-.14]})],
  [20,P(0,1.17,0,.15,[.42,1.44,.42],[-.2,1.4,.46],[.37,.119,-.08],[-.37,.119,.1],{l:[.35,-.04]})],[32,FACE]);
 const arun={DEBOUT,GENOU,
  // s : secondes depuis qu'il est au repos. Le geste dure 18 images, puis il souffle un peu plus d'une seconde.
  garde:s=>a24(HAUTE,(s%2-.8)*24),
  // Rend la pose et le nombre de paires de bras ouvertes. Les six bras restent trois secondes.
  spectres(s){const i=s*24%(SPECTRES.n+72),n=i<11?i:max(11,i-72);return {q:a24(SPECTRES,n),eveil:n<8?max(0,n-6)*.3:n<=11?.6+(n-8)*.8:3*max(0,1-(n-11)/6)}}};
 return {GARDES,DUREE,poser,encaisse,arun};
})();
if(typeof window!=='undefined')window.gardes=gardes;
