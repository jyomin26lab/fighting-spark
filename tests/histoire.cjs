'use strict';
// node tests/histoire.cjs — la partie du mode Histoire : ce qui vient d'un fichier est relu champ par champ, la progression reste bornée.
// Le parcours complet se joue dans tests/histoire.mjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const store={};
const {Partie,Regles}=new Function('localStorage','clamp','wardrobe',['regles','sauvegarde'].map(f=>fs.readFileSync(__dirname+'/../story/'+f+'.js','utf8')).join('\n')+';return {Partie,Regles}')(
 {getItem:k=>store[k]??null,setItem(k,v){if(store.plein)throw Error('plein');store[k]=v}},(v,a,b)=>Math.min(b,Math.max(a,v)),{fresh:()=>({voix:0}),clean:f=>({voix:Number.isInteger(f?.voix)?f.voix:0})});
const lire=p=>Partie.lire(JSON.parse(JSON.stringify(p))),neuve=o=>Object.assign(Partie.neuve(),{nom:'Zoé'},o);

// Une partie bien formée revient à l'identique ; une version future ou sans prénom est refusée, pas abîmée.
const p=neuve({style:4,speciaux:[4,1,4,8,4],etape:'kai',niveau:3,points:2,xp:12,drapeaux:{geste_1_1:true,geste_8_3:true,sac_recu:true,duel_kai:2},relations:{ren:18},pins:{foyer:true,kai:true},epingles:['foyer',null,null,null,null,null],pv:61,objets:{pomme:2,jetons:4},effets:{barre:1},chance:true,repos:'infirmerie',lieu:{id:'parc',x:3.5,z:-20,dir:1}});
assert.deepEqual(lire(p),p);assert.equal(lire({...p,v:Partie.V+1}),null);assert.equal(lire({...p,nom:'<>'}),null);assert.equal(lire(null),null);
// Un fichier retouché : rien d'inconnu n'entre, et on n'en sort pas plus fort que son niveau.
const louche=lire({...p,niveau:2,points:99,stats:{puissance:11,defense:9,triche:5},etape:'acte9',style:44,lieu:{id:'../x y',x:1e9,z:'a'},drapeaux:{'<script>':true,ok:'oui',bon:true},objets:{jetons:1e6,carte:1},heure:'minuit',jour:-3,album:[{id:'x',img:'javascript:1'},{id:'<b>',img:'data:image/jpeg;base64,AA=='},{id:'ok',img:'data:image/jpeg;base64,AA=="><b>'}]});
assert.equal(Object.values(louche.stats).reduce((a,b)=>a+b)+louche.points,1);assert.deepEqual([louche.etape,louche.style,louche.lieu.id,louche.lieu.x,louche.lieu.z,louche.heure],['reveil',null,'chambre',420,0,'matin']);
assert.deepEqual([louche.jour,louche.album],[1,[]]);
assert.deepEqual([louche.drapeaux,louche.objets],[{bon:true},{carte:1}]);assert.equal(lire({...p,style:null}).etape,'labo','sans discipline, on revient au test');
// Les prénoms du monde entier passent, les signes de mise en forme non.
assert.deepEqual([Partie.nom("Léo-Zoë"),Partie.nom('さくら'),Partie.nom('{nom}<b>'),Partie.nom('  Abcdefghijkl')],['Léo-Zoë','さくら','nomb','Abcdefgh']);

// Trois emplacements indépendants, relus après rechargement ; un navigateur plein le dit au lieu de mentir.
assert(Partie.poser(0,p));assert(Partie.poser(2,neuve({nom:'Max'})));Partie.oublier();assert.deepEqual(Partie.tout().map(q=>q&&q.nom),['Zoé',null,'Max']);
assert(Partie.poser(1,Partie.tout()[0]));Partie.tout()[1].nom='Copie';assert.equal(Partie.tout()[0].nom,'Zoé','une copie reste liée à son original');
store.plein=true;assert.equal(Partie.poser(0,p),false);delete store.plein;
const file=Partie.exporter(2);assert.equal(Partie.importer(file).nom,'Max');for(const s of ['','{','[]',file.replace('fighting-spark','autre')])assert.equal(Partie.importer(s),null);
store[Partie.KEY]='cassé';Partie.oublier();assert.deepEqual(Partie.tout(),[null,null,null]);

// Chaque niveau donne un point, que le joueur place ; au sommet, tout s'arrête.
const q=neuve({style:0,speciaux:[0,0,0,0,0]});assert.equal(Partie.gagner(q,Partie.xpPour(1)+Partie.xpPour(2)+5),2);assert.deepEqual([q.niveau,q.xp,q.points],[3,5,2]);
assert(Partie.placer(q,'defense'));assert(!Partie.placer(q,'triche'));assert(Partie.placer(q,'puissance'));assert(!Partie.placer(q,'puissance'));
Partie.gagner(q,1e6);assert.equal(q.niveau,Partie.TOP);while(Partie.placer(q,'puissance'));assert.equal(Partie.gagner(q,1e6),0);assert.deepEqual(lire(q),q);
// Le niveau ne remplace jamais la main : tout miser au même endroit change un coup de moins d'un dixième.
q.maitrise[0]=999;const m=Partie.mods(q),base=Partie.mods(neuve({style:0}));for(const k of ['damage','launch','speed','air','taken','special','ult'])assert(Math.abs(m[k]/base[k]-1)<.1,k);
for(const s of Partie.STATS){const w=neuve({style:0,niveau:12,stats:{...Partie.neuve().stats,[s]:11}}),n=Partie.mods(w);for(const k of ['damage','launch','speed','air','taken','special','ult'])assert(Math.abs(n[k]-1)<.1,s+' '+k)}

// ── Santé, objets, pin's (story/regles.js). Un pin's de vitalité monte le plafond sans soigner ; l'enlever ne laisse rien dépasser.
{const R=Regles,h=()=>neuve({style:0});let a=h();assert.equal(R.pvMax(a),100);assert(R.obtenir(a,'foyer'));assert(!R.obtenir(a,'foyer'),'un pin est unique');assert(!R.equiper(a,'champion'),'pas possédé');
 for(let i=0;i<5;i++){assert(R.equiper(a,'foyer'));assert.deepEqual([a.pv,R.pvMax(a)],[100,110]);assert(R.retirer(a,'foyer'));assert.equal(a.pv,100)}
 R.equiper(a,'foyer');R.reposer(a,'maison');assert.equal(a.pv,110);R.retirer(a,'foyer');assert.equal(a.pv,100);
 // Un emplacement fermé refuse ; déplacer un pin's ne le double pas.
 R.obtenir(a,'ren');assert(R.equiper(a,'foyer'));assert(!R.equiper(a,'ren'),'un seul emplacement au niveau 1');assert(!R.equiper(a,'ren',1));assert(R.equiper(a,'ren',0),'il remplace');a.niveau=2;assert(R.equiper(a,'foyer'));R.equiper(a,'ren',1);assert.deepEqual(a.epingles.slice(0,2),[null,'ren']);
 // Duel : sans dégât rien ne change, la défaite coûte plus, jamais plus que le plafond ; la défense compte.
 a=h();assert.equal(R.apresDuel(a,{subi:0}).perte,0);assert.equal(R.apresDuel(a,{subi:100}).perte,14);a=h();assert.equal(R.apresDuel(a,{subi:100,gagne:false}).perte,24);a=h();assert.equal(R.apresDuel(a,{subi:1e4,gagne:false}).perte,R.SANTE.plafond);
 a=h();a.stats.defense=9;a.niveau=10;a.pv=100;assert(R.apresDuel(a,{subi:200}).perte<28);
 a=h();a.pv=5;R.apresDuel(a,{subi:300,gagne:false});assert.equal(a.pv,0);a=h();a.pv=5;R.apresDuel(a,{subi:300,gagne:false,plancher:1});assert.equal(a.pv,1,'une défaite du récit laisse debout');
 // Dernière chance : une fois entre deux repos.
 a=h();R.obtenir(a,'chance');R.equiper(a,'chance');a.pv=5;assert(R.apresDuel(a,{subi:300}).sauve);assert.equal(a.pv,1);assert(!R.apresDuel(a,{subi:300}).sauve);assert.equal(a.pv,0);R.reposer(a);assert.deepEqual([a.pv,a.chance],[100,false]);
 // Sac : rien ne part pour rien, deux effets au plus, et ils s'épuisent en duels.
 a=h();R.donner(a,'pomme',2);assert.equal(R.utiliser(a,'pomme'),null);assert.equal(a.objets.pomme,2);a.pv=95;assert.equal(R.utiliser(a,'pomme').soin,5);a.pv=50;R.obtenir(a,'gourmand');R.equiper(a,'gourmand');assert.equal(R.utiliser(a,'pomme').soin,12);assert(!('pomme' in a.objets));
 // L'en-cas choisi pour lui : rien ne se perd si c'est possible, et rien si la santé est pleine.
 a=h();a.objets={pomme:1,sandwich:1,repas:1};a.pv=R.pvMax(a);assert.equal(R.juste(a),null);a.pv-=12;assert.equal(R.juste(a),'pomme');a.pv-=50;assert.equal(R.juste(a),'sandwich');a.objets={repas:1};assert.equal(R.juste(a),'repas');a.objets={};assert.equal(R.juste(a),null);
 for(const k of R.boosts)R.donner(a,k,3);assert(R.utiliser(a,'barre'));assert.equal(R.utiliser(a,'barre'),null);assert(R.utiliser(a,'serviette'));assert.equal(R.utiliser(a,'fragment'),null,'deux effets au plus');assert(Partie.mods(a).damage>Partie.mods(a,false).damage);R.apresDuel(a,{});assert.deepEqual(a.effets,{barre:1});R.apresDuel(a,{});assert.deepEqual(a.effets,{});
 // Aucun cumul de pin's et d'effets ne franchit les bornes, et chaque pin's change quelque chose.
 for(const id in R.PINS){a=h();a.pv=20;const avant=JSON.stringify([R.pvMax(a),Partie.mods(a)]);R.obtenir(a,id);R.equiper(a,id);const e=R.PINS[id];assert(JSON.stringify([R.pvMax(a),Partie.mods(a)])!==avant||e.soin||e.xp||e.victoire||e.chance||e.flair,id)}
 a=h();a.niveau=12;for(const id of ['filante','ren','etincelle','kanda','combatif','legers']){R.obtenir(a,id);R.equiper(a,id)}a.effets={fragment:2,chaussures:2};a.pv=1;const n=Partie.mods(a);assert(n.speed<=1.18&&n.meter<=1.5&&n.damage<=1.2);
 // Une ancienne partie : cinq statistiques deviennent six sans perdre un point, la santé est pleine, les rencontres déjà faites ont leur pin's.
 const vieille={...neuve({style:0,niveau:8,etape:'journee',drapeaux:{sac_recu:true,ren_rencontre:true,duel_kai:1}}),stats:{puissance:1,mobilite:3,defense:0,maitrise:2,energie:1}};for(const k of ['pv','pins','epingles','effets','chance','repos'])delete vieille[k];
 a=lire(vieille);assert.deepEqual([a.stats,a.points],[{vitalite:0,puissance:1,defense:0,vitesse:2,agilite:1,spark:3},0]);assert.equal(a.pv,R.pvMax(a));assert.deepEqual(Object.keys(a.pins),['foyer','ren','seicho']);assert.deepEqual(a.epingles.slice(0,3),['foyer','ren','seicho']);assert.deepEqual(lire(a),a);
 // Fichier retouché : ni pin's inconnu, ni emplacement fermé, ni doublon, ni santé au-dessus du plafond.
 a=lire({...neuve({}),pins:{foyer:true,triche:true,kai:1},epingles:['foyer','foyer','kai'],pv:9999,effets:{barre:9,pomme:3,isotonique:2,fragment:2}});assert.deepEqual([a.pins,a.epingles.filter(Boolean),a.pv],[{foyer:true},['foyer'],110]);assert(Object.keys(a.effets).length<=2&&!a.effets.pomme&&(a.effets.barre??0)<=2);
}
// Tout objet reçu se présente : un nom et un effet en français et en anglais, une forme pour sa vignette.
{const lis=f=>fs.readFileSync(__dirname+'/../'+f,'utf8'),formes=lis('story/sac.js');for(const id in Regles.OBJETS){for(const l of ['fr','en'])for(const k of ['item_','item_effet_'])assert(lis('locales/'+l+'.js').includes("'story."+k+id+"':"),l+' '+k+id);assert(['b','(b,servi)'].some(a=>formes.includes('\n  '+id+':'+a+'=>')),'forme '+id)}}
// Calendrier : une partie d'avant la refonte reprend là où l'histoire continue, sans rien perdre ; une partie récente garde son jour et son heure.
{const avant=o=>{const v=neuve({style:4,speciaux:[4,4,4,4,4],niveau:4,points:3,drapeaux:{demo_terminee:true,kai_demain:true,duel_kai:2},objets:{jetons:9},...o});delete v.jour;delete v.album;return lire(v)};
 for(const e of ['soir','alarme','fin','libre']){const v=avant({etape:e,heure:'soir'});assert.deepEqual([v.etape,v.heure,v.jour,v.drapeaux.coach,v.drapeaux.demo_terminee,v.niveau,v.objets.jetons],['cours','apresmidi',3,5,true,4,9],e);assert.deepEqual(lire(v),v)}
 assert.deepEqual(['kai','academie','coach','journee'].map(e=>{const v=avant({etape:e});return [v.etape,v.jour,v.drapeaux.coach??0]}),[['kai',1,0],['academie',1,0],['coach',2,0],['journee',3,5]]);
 const n=neuve({style:1,speciaux:[1,1,1,1,1],etape:'libre',jour:10,heure:'nuit'});Partie.photo(n,'copains','data:image/jpeg;base64,AA==');Partie.photo(n,'copains','data:image/jpeg;base64,BB==');assert.equal(n.album.length,1);assert.deepEqual(lire(n),n);
 assert(Partie.sombre(n));Partie.demain(n);assert.deepEqual([n.jour,n.heure,Partie.sombre(n)],[11,'matin',false]);Partie.nouer(n,'aya',3);Partie.nouer(n,'aya',1);assert.equal(Partie.lien(n,'aya'),3)}
Partie.lier(q,'ren',500);assert.equal(q.relations.ren,100);
// Mémoire des adversaires : gardée par partie, nettoyée à la relecture, absente des anciennes sauvegardes.
{const h={approche:{garde:4.2,'roule+':1}},w=neuve({rivaux:{kai:{n:2,g:1,h}}}),old=JSON.parse(JSON.stringify(neuve()));delete old.rivaux;
 assert.deepEqual(lire(w).rivaux,w.rivaux);assert.deepEqual(lire(old).rivaux,{});assert.deepEqual(lire({...w,rivaux:{'<b>':{},kai:{n:-3,h:{approche:{garde:'x',coup:1e9,tir:2}}}}}).rivaux,{kai:{n:0,g:0,h:{approche:{tir:2}}}})}
console.log('Histoire OK • sauvegardes, import, progression, santé, objets, pin\'s');
