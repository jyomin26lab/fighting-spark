'use strict';
// HISTOIRE, LES QUATRE FAMILLES. La Voie, le Ring, le Stade, l'Atelier : une habitude des gens et des tournois, jamais une règle du Spark. Aucun bonus de combat n'en dépend.
// Qui appartient à quoi, ce que le joueur a fait pour chacune, et leurs drapeaux. Ajouter un personnage : une ligne dans FICHES.
const familles=(()=>{
 const LISTE=['voie','ring','stade','atelier'],{min}=Math;
 // fond et bandes du drapeau ; vfx : la teinte de ses effets (vfx.js).
 const COULEURS={voie:{fond:0x9c1426,clair:0xfbf3df,vif:0xd9ab4a,vfx:17},ring:{fond:0x1c1720,clair:0xfff6ea,vif:0xf07a12,vfx:3},stade:{fond:0x1256e8,clair:0xe6fbff,vif:0x3fe4ff,vfx:1},atelier:{fond:0x5a22b8,clair:0xff2fa6,vif:0x1fd8cf,vfx:9}};
 // La case que l'académie coche pour chaque discipline, dans l'ordre des combattants. Celle de Yara change selon la personne qui remplit le formulaire.
 const STYLES=['stade','voie','stade','stade','voie','voie','ring','stade','stade','atelier','atelier'];
 // [famille, discipline, {aussi : autres familles où il se reconnaît, heritier, avis : la réplique où il dit ce qu'il en pense, liens : ce que les autres sont pour lui}]
 const FICHES={
  nael:['stade','basket',{avis:'voie_nael_o',liens:{lin:'taquin',teo:'rival',ewan:'ami'}}],
  aya:['voie','judo',{heritier:true,avis:'voie_aya_o',liens:{arun:'respect',lin:'ami',mei:'famille'}}],
  teo:['stade','football',{avis:'duo_revanche_1',liens:{venus:'respect',nael:'rival',yara:'ami'}}],
  malo:['stade','rugby',{aussi:['atelier'],avis:'conf_malo_5',liens:{alessia:'ami',aya:'ami'}}],
  yara:['voie','capoeira',{aussi:['stade','atelier'],avis:'voie_yara_o',liens:{teo:'ami',venus:'ami'}}],
  lin:['voie','bajiquan',{avis:'app_lin_l4',liens:{nael:'taquin',aya:'ami',kai:'eleve'}}],
  arun:['ring','muay-thai',{aussi:['voie'],avis:'conf_arun_4',liens:{aya:'respect',mako:'ami'}}],
  mako:['stade','natation',{liens:{arun:'ami'}}],
  ewan:['stade','golf',{liens:{nael:'ami'}}],
  venus:['atelier','cosmetique',{avis:'voie_venus_o',liens:{teo:'respect',yara:'ami',alessia:'rival'}}],
  alessia:['atelier','fresque',{avis:'app_lin_l10',liens:{malo:'ami',venus:'rival'}}],
  ren:['stade','basket',{liens:{hero:'ami',mei:'ami',kai:'timide'}}],
  mei:['voie','judo',{aussi:['atelier'],liens:{hero:'ami',ren:'ami',aya:'famille'}}],
  kai:['voie','bajiquan',{heritier:true,avis:'gal_heritiers',liens:{hero:'rival',genji:'famille'}}],
  genji:['voie','bajiquan',{avis:'tele_2',liens:{kai:'famille'}}],
  saki:['voie','judo'],nino:['stade','football'],dario:['stade','basket'],toma:['stade','football'],lola:['stade','volley'],marco:['stade','tennis'],isao:['atelier','danse',{aussi:['stade']}],
  // Les délégués : la porte d'entrée de chaque famille à l'académie.
  del_voie:['voie','kendo',{avis:'v_del_voie_3',liens:{del_ring:'taquin'}}],del_ring:['ring','lutte',{avis:'v_del_ring_3',liens:{del_voie:'taquin'}}],
  del_stade:['stade','badminton',{avis:'v_del_stade_3',liens:{del_atelier:'respect'}}],del_atelier:['atelier','photographie',{avis:'v_del_atelier_3',liens:{del_stade:'respect'}}],
  // Leurs histoires.
  swann:['atelier','couture',{avis:'v_swann_3',liens:{cassius:'blesse'}}],cassius:['ring','boxe',{aussi:['atelier'],heritier:true,avis:'v_cassius_4',liens:{swann:'respect',marceau:'famille'}}],dylan:['ring','boxe',{avis:'v_dylan_1',liens:{cassius:'ami'}}],marceau:['ring','boxe',{heritier:true,avis:'pere_7',liens:{cassius:'famille'}}],
  honore:['voie','judo',{avis:'v_honore_1',liens:{raymond:'ami'}}],raymond:['ring','boxe',{avis:'v_raymond_1',liens:{honore:'ami'}}],
  romy:['atelier','theatre',{aussi:['voie'],avis:'q_cinquieme_plus',liens:{ousmane:'ami',judith:'ami'}}],ousmane:['stade','jeux-video',{aussi:['atelier'],avis:'v_ousmane_1'}],judith:['voie','karate',{aussi:['atelier'],avis:'v_judith_1'}],
  maud:['atelier','origami',{avis:'v_maud_3',liens:{axel:'respect'}}],axel:['stade','tennis',{avis:'v_axel_2',liens:{maud:'respect'}}],
  // Ceux qu'on croise.
  ancien:['voie','judo',{avis:'v_ancien_4'}],champion_route:['voie','karate',{avis:'v_champion_route_3'}],k1:['voie','karate',{avis:'v_k1_2'}],k2:['voie','karate'],k3:['voie','karate'],dk0:['voie','judo'],dk1:['voie','judo'],dk2:['voie','judo',{avis:'v_dk2_2'}],dk3:['voie','judo'],dk4:['voie','judo'],y0:['voie','judo'],
  sol:['ring','boxe',{avis:'v_sol_2'}],z2:['ring','muay-thai',{avis:'v_z2_1'}],s2:['ring','lutte',{aussi:['atelier'],avis:'v_s2_2'}],boxeur:['ring','boxe'],
  bram:['stade','rugby'],six:['stade','basket'],finaliste:['stade','course'],takumi:['stade','volley'],fa1:['stade','football',{avis:'v_fa1_2'}],gy1:['stade','basket',{avis:'v_gy1_2'}],pia:['atelier','vent'],nour:['atelier','lumiere'],zed:['atelier','spectacle',{avis:'zed_2'}],
  gy2:['atelier','theatre',{aussi:['stade'],avis:'v_gy2_2'}],cn3:['atelier','peluches',{avis:'v_cn3_2'}],mirabelle:['atelier','dessin'],musicienne:['atelier','musique'],ines:['atelier','ecriture'],otis:['atelier','musique',{avis:'v_otis_4'}],cf3:['atelier','ecriture',{avis:'v_cf3_2'}],danseuse:['stade','danse',{aussi:['atelier'],avis:'v_danseuse_2'}],iris:['voie','capoeira',{aussi:['stade','atelier']}],milan:['stade','echecs',{aussi:['atelier']}]
 };
 const fiche=id=>{const f=FICHES[id];return f?{famille:f[0],discipline:f[1],aussi:[],heritier:false,avis:null,liens:{},...f[2]}:null};
 // Le joueur : la case cochée à l'inscription, puis celles des coachs qui lui ont appris un geste.
 const du=p=>p.style==null?null:STYLES[p.style];
 const apprises=p=>LISTE.filter(f=>f===du(p)||STYLES.some((g,i)=>g===f&&Object.keys(p.drapeaux).some(k=>k.startsWith('geste_'+i+'_')&&p.drapeaux[k])));
 // Ce qu'il a fait pour une famille : un compte rangé dans les drapeaux, qui ne redescend jamais et que rien n'affiche. On l'entend dans la façon dont on lui parle.
 const estime=(p,f)=>p.drapeaux['fam_'+f]||0;
 const estimer=(p,f,n=1)=>{p.drapeaux['fam_'+f]=min(9,estime(p,f)+n);STYLES.forEach((g,i)=>{if(g===f)Partie.lier(p,distribution.COACHS[i],n)})};

 // ── Drapeaux et panneaux. Le même tissu partout : la couleur, l'emblème, deux bandes.
 const tissu=(b,f,w,h)=>{const C=COULEURS[f];for(const q of [0,Math.PI])b.at(0,0,0,q,()=>{b.en('tissu',()=>{b.quad([-w/2,-h*.86,.012],[w/2,-h*.86,.012],[w/2,0,.012],[-w/2,0,.012],C.fond);b.tri([-w/2,-h*.86,.012],[0,-h,.012],[w/2,-h*.86,.012],C.fond);for(const [y,c] of [[.76,C.clair],[.82,C.vif]])b.quad([-w/2,-h*(y+.035),.022],[w/2,-h*(y+.035),.022],[w/2,-h*y,.022],[-w/2,-h*y,.022],c)});b.art('embleme-'+f,0,-h*.39-w*.42,.03,w*.84,w*.84)})};
 // Un mât et son drapeau, qui bouge à peine. h : hauteur du mât.
 const drapeau=(k,x,z,ry,f,h=5.6)=>{const b=k.b,w=h*.29;b.at(x,0,z,ry,()=>{b.cyl(0,0,0,.34,.28,.18,8,0xd8c8b0);b.cyl(0,.18,0,.09,.07,h-.18,7,0xf4efe4);b.lum(()=>b.etoile(0,h+.22,0,.26,COULEURS[f].vif,.08));b.box(0,h-.24,.1,w+.2,.09,.09,0xf4efe4);
   k.live(0,h-.22,.15,b=>tissu(b,f,w,h*.56),(o,t)=>{o.rotation.x=.05*Math.sin(t*1.3+x);o.rotation.z=.012*Math.sin(t*2.1+x*2)},90)});k.round(x,z,.34,h,{clear:1})};
 // Sur un mur : le drapeau sans mât, accroché à une tringle.
 const tenture=(b,x,y,z,ry,f,h=2.4)=>b.at(x,y,z,ry,()=>{b.box(0,0,.03,h*.58,.06,.06,0x7a4a2c);tissu(b,f,h*.52,h)});
 return {LISTE,COULEURS,STYLES,FICHES,fiche,du,apprises,estime,estimer,drapeau,tenture,tissu};
})();
