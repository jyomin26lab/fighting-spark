'use strict';
// HISTOIRE, LE MODE. Deux écrans : « histoire » (le passage depuis le menu, puis les trois sauvegardes) et « aventure » (tout le reste).
// Il relie le récit au jeu existant : commandes, combats, options, musique. main.js et ui.js n'en connaissent que ces fonctions.
const story=(()=>{
 let on=false,slot=-1,entree=null;
 const P=()=>recit.P;
 // Écrit la partie en cours dans son emplacement. Rend faux si le navigateur refuse.
 const garder=()=>slot<0||!P()?.nom?true:Partie.poser(slot,P());
 function commencer(i,p){
  slot=i;recit.quitter?.();recit.P=p;recit.acte=acte1;recit.hero=heros(p);cine.quitter();go('aventure');acte1.ouvrir(p);
 }
 const sacDe=p=>!!p.drapeaux.sac_recu&&wardrobe.SACS[p.fiche.sac];
 // Le corps du joueur : la même fiche partout, plus le sac une fois reçu.
 const heros=p=>new monde.Habitant({id:'hero',look:p.fiche,partie:p,sac:sacDe(p),x:p.lieu.x,z:p.lieu.z,dir:p.lieu.dir,timbre:[1.12,1.28,1.45,1][p.fiche.voix]});
 function habiller(){const h=recit.hero,p=P();if(h.rig){world.remove(h.rig.root);h.rig=null}h.jouets=null;h.look={...p.fiche};h.partie=p;h.sac=sacDe(p);h.timbre=[1.12,1.28,1.45,1][p.fiche.voix];h.net=true}
 function versSauvegardes(){garder();recit.quitter();cine.quitter();slot=-1;menus.sauvegardes.ouvrir();go('histoire')}
 return {
  sacDe,handles:s=>s==='histoire'||s==='aventure',
  // Depuis le menu principal : la ligne choisie s'allume, et l'on passe à travers.
  open(d){mode=1;assign(1,d);on=true;slot=-1;Partie.oublier();menus.sauvegardes.ouvrir();go('histoire');cine.passage.lancer(512)},
  commencer,habiller,garder,versSauvegardes,
  nav(cmd,d){if(screenId==='histoire'){if(cine.passage.on){if(cmd==='ok'||cmd==='back')cine.passage.passer()}else menus.sauvegardes.nav(cmd,d)}else recit.nav(cmd,d)},
  // Smash ou spécial tenu : sprint.
  step(u){entree=u;if(screenId==='histoire'){if(!cine.passage.pas())menus.sauvegardes.step();return}if(u)u.sprint=u.heavy||u.special;recit.step(u)},
  // Glisser la souris ou un doigt sur l'image tourne la caméra, en promenade seulement.
  get promene(){return screenId==='aventure'&&!!recit.L&&!recit.scene&&!recit.over},
  tourner(dx,dy){if(this.promene)monde.tourner(recit.L,recit.hero,-.004*dx,.003*dy)},
  draw(t){if(screenId==='histoire'){if(cine.passage.on)cine.passage.draw(t);else menus.sauvegardes.draw(t)}else recit.draw(t)},
  hover(z){if(screenId==='histoire')menus.sauvegardes.hover?.(z);else recit.hover(z)},
  // Combat : mêmes règles que le reste du jeu, préparées par combat.js.
  rules:()=>combat.regles,overture:()=>0,avant:inputs=>combat.avant(inputs),apres:()=>combat.apres(),ended(){combat.fin(game.winner===0)},abandon(){combat.fin(false,true)},
  // Retour des options ouvertes depuis le menu d'aventure.
  retour(){go('aventure')},
  leave(){if(slot>=0)garder();recit.quitter();cine.quitter();combat.vider();on=false;slot=-1},
  get on(){return on},get slot(){return slot},get entree(){return entree},
  // Musique du moment (sound.js) et ambiances des lieux.
  get theme(){return screenId==='histoire'?'menu':recit.acte?.musique?.()??null}
 };
})();
