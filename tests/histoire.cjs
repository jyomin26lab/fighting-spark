'use strict';
// node tests/histoire.cjs — la partie du mode Histoire : ce qui vient d'un fichier est relu champ par champ, la progression reste bornée.
// Le parcours complet se joue dans tests/histoire.mjs.
const fs=require('node:fs'),assert=require('node:assert/strict');
const store={};
const Partie=new Function('localStorage','clamp','wardrobe',fs.readFileSync(__dirname+'/../story/sauvegarde.js','utf8')+';return Partie')(
 {getItem:k=>store[k]??null,setItem(k,v){if(store.plein)throw Error('plein');store[k]=v}},(v,a,b)=>Math.min(b,Math.max(a,v)),{fresh:()=>({voix:0}),clean:f=>({voix:Number.isInteger(f?.voix)?f.voix:0})});
const lire=p=>Partie.lire(JSON.parse(JSON.stringify(p))),neuve=o=>Object.assign(Partie.neuve(),{nom:'Zoé'},o);

// Une partie bien formée revient à l'identique ; une version future ou sans prénom est refusée, pas abîmée.
const p=neuve({style:4,speciaux:[4,1,4,8],etape:'kai',niveau:3,points:2,xp:12,drapeaux:{sac_recu:true,duel_kai:2},relations:{ren:18},lieu:{id:'parc',x:3.5,z:-20,dir:1}});
assert.deepEqual(lire(p),p);assert.equal(lire({...p,v:Partie.V+1}),null);assert.equal(lire({...p,nom:'<>'}),null);assert.equal(lire(null),null);
// Un fichier retouché : rien d'inconnu n'entre, et on n'en sort pas plus fort que son niveau.
const louche=lire({...p,niveau:2,points:99,stats:{puissance:11,defense:9,triche:5},etape:'acte9',style:44,lieu:{id:'../x y',x:1e9,z:'a'},drapeaux:{'<script>':true,ok:'oui',bon:true},objets:{jetons:1e6,carte:1},heure:'nuit'});
assert.equal(Object.values(louche.stats).reduce((a,b)=>a+b)+louche.points,1);assert.deepEqual([louche.etape,louche.style,louche.lieu.id,louche.lieu.x,louche.lieu.z,louche.heure],['reveil',null,'chambre',420,0,'matin']);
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
const q=neuve({style:0,speciaux:[0,0,0,0]});assert.equal(Partie.gagner(q,Partie.xpPour(1)+Partie.xpPour(2)+5),2);assert.deepEqual([q.niveau,q.xp,q.points],[3,5,2]);
assert(Partie.placer(q,'defense'));assert(!Partie.placer(q,'triche'));assert(Partie.placer(q,'puissance'));assert(!Partie.placer(q,'puissance'));
Partie.gagner(q,1e6);assert.equal(q.niveau,Partie.TOP);while(Partie.placer(q,'puissance'));assert.equal(Partie.gagner(q,1e6),0);assert.deepEqual(lire(q),q);
// Le niveau ne remplace jamais la main : tout miser au même endroit change un coup de moins d'un dixième.
q.maitrise[0]=999;const m=Partie.mods(q),base=Partie.mods(neuve({style:0}));for(const k of ['damage','launch','speed','air','taken','special','ult'])assert(Math.abs(m[k]/base[k]-1)<.1,k);
for(const s of Partie.STATS){const w=neuve({style:0,niveau:12,stats:{...Partie.neuve().stats,[s]:11}}),n=Partie.mods(w);for(const k of ['damage','launch','speed','air','taken','special','ult'])assert(Math.abs(n[k]-1)<.1,s+' '+k)}
Partie.lier(q,'ren',500);assert.equal(q.relations.ren,100);
// Mémoire des adversaires : gardée par partie, nettoyée à la relecture, absente des anciennes sauvegardes.
{const h={approche:{garde:4.2,'roule+':1}},w=neuve({rivaux:{kai:{n:2,g:1,h}}}),old=JSON.parse(JSON.stringify(neuve()));delete old.rivaux;
 assert.deepEqual(lire(w).rivaux,w.rivaux);assert.deepEqual(lire(old).rivaux,{});assert.deepEqual(lire({...w,rivaux:{'<b>':{},kai:{n:-3,h:{approche:{garde:'x',coup:1e9,tir:2}}}}}).rivaux,{kai:{n:0,g:0,h:{approche:{tir:2}}}})}
console.log('Histoire OK • sauvegardes, import, progression');
