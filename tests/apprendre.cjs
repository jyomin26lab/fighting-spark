'use strict';
// node tests/apprendre.cjs — apprendre chez les coachs : qui accepte et pourquoi, un geste à la fois, l'affinité, l'Ultime en dernier, et quelqu'un qui regarde à chaque leçon.
// Les scènes elles-mêmes se regardent dans le jeu.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const gestes=new Set([...read('story/gestes.js').matchAll(/^ {2}([a-z_]+):t=>/gm)].map(m=>m[1])),COACHS=['nael','aya','teo','malo','yara','lin','arun','mako','ewan','venus','alessia'];
const dits=[],choisis=[],corps=id=>({id,x:id==='hero'?2:0,y:0,z:0,dir:0,size:1});let P,reponses=[],duels=[],des=[],yeux=[],combats=[];
const txt=(k,o={})=>{const s=T.locales?.fr['story.'+k];assert.ok(s,'texte absent : '+k);assert.ok(T.locales.en['story.'+k],'texte anglais absent : '+k);return s.replace(/\{(\w+)\}/g,(_,n)=>{assert.ok(o[n]!=null,k+' attend {'+n+'}');return o[n]})};
const recit={get P(){return P},L:{},hero:corps('hero'),suite:[],skip:true,who:corps,txt,wait:function*(){},cut(){},glide(){},tourne(){},regarde(){},joue(id,g){assert.ok(gestes.has(g),'geste inconnu : '+g)},
 say:function*(id,k,o){assert.ok(gestes.has(o.geste),'geste inconnu : '+o.geste);txt(k,o.mots);dits.push(k)},choix:function*(...l){const r=reponses.shift();const t=l.map(k=>k[0]==='='?k.slice(1):(txt(k),k));choisis.push(t);const i=typeof r==='string'?t.indexOf(r):r??t.length-1;assert.ok(i>=0&&i<t.length,'réponse absente : '+r+' parmi '+t);return i}};
const T=new Function('recit','combat','localStorage','clamp','wardrobe','distribution','cine','vie','sound','vibrate','story','sparkroll','books','tr',`const locales={};${['locales/fr.js','locales/en.js','story/regles.js','story/de.js','story/sauvegarde.js','story/familles.js','story/apprendre.js'].map(read).join('\n').replace(/'use strict';/g,'')};return {locales,Partie,De,apprentissage}`)(
 recit,{duel:function*(o){combats.push(o);return duels.shift()??{gagne:true}},gains:function*(){}},{},(v,a,b)=>Math.min(b,Math.max(a,v)),{fresh:()=>({voix:0}),clean:f=>f},{COACHS,un:(id,o)=>({id,...o})},{nues:[]},{libre:()=>true},()=>{},()=>{},{garder(){}},
 {jouer:function*(ev){const gagne=des.shift();for(const c of ev.choix){txt('roll_'+ev.id+'_'+c.cle);assert.ok(T.De.STATS.includes(c.stat))}txt('roll_'+ev.id);P.drapeaux['issue_'+ev.id]=gagne?40:20;return {gagne}}},Array(11).fill(Object.fromEntries(['special','specialF','specialU','specialD','ult'].map(k=>[k,{name:k}]))),k=>k);
const {Partie}=T,G=Partie.GESTES,flag=(k,v)=>v===undefined?P.drapeaux[k]:P.drapeaux[k]=v;
const A=T.apprentissage({flag,H:()=>recit.hero,P:()=>P,fx(){},scene:(...l)=>yeux.push(l[1].id),finScene(){},voie:()=>({recul:function*(){},demonstration:function*(){},lueur(){},GESTES:Array(11).fill({down:'garde',left:'garde',right:'garde',up:'garde'})})});
const neuve=(style,o={})=>P=Object.assign(Partie.neuve(),{nom:'Zoé',style,speciaux:Array(5).fill(style)},o),voir=(i,...r)=>{reponses=r;dits.length=0;choisis.length=0;[...A.revoir(i)()];assert.equal(reponses.length,0,'réponses non posées : '+reponses)};
const D='app_demander',oui=i=>[1,0,1,null,0,null,1,0,1,0,1][i];

for(let i=0;i<11;i++){
 const id=COACHS[i],a=k=>'app_'+id+'_'+k,doute=i===3||i===5;
 // Les autres disciplines : il trouve toujours un lien, et accepte ou non selon son caractère.
 for(let s=0;s<11;s++)if(s!==i){neuve(s);if(doute){des=[true];voir(i,D,'special',0,'app_insister',0)}else voir(i,D,'special',oui(i),0);assert.ok(dits.includes(a('l'+s)));assert.ok(Partie.sait(P,i,0));assert.deepEqual(P.speciaux,[i,s,s,s,s]);assert.ok(dits.includes('eux_1'))}
 // Chez son propre coach, rien à demander.
 neuve(i);voir(i);assert.ok(!choisis[0].includes(D));
 const s=i?0:1;
 if(i!==0&&i!==4){
  // Un non : le dé une seule fois, puis le défi ; partir ne ferme rien.
  neuve(s);des=[false];const non=doute?0:1-oui(i);voir(i,D,'special',non,'app_insister','app_plus_tard');assert.ok(dits.includes(a('non'))&&dits.includes(a('rr')));assert.equal(Partie.appris(P,i),0);
  duels=[{gagne:true}];voir(i,D,'special',non,'app_defi',1);assert.ok(choisis[3].every(k=>k!=='app_insister'));assert.equal(combats.at(-1).mission,id);assert.ok(dits.includes('defi_'+id+'_ok')&&dits.includes(a('rg')));assert.equal(Partie.appris(P,i),1);assert.deepEqual(P.speciaux,Array(5).fill(s));
  // Abandonner le défi ne convainc personne ; l'avoir déjà réussi, si.
  neuve(s);duels=[{abandon:true}];voir(i,D,'special',non,'app_defi');assert.equal(Partie.appris(P,i),0);
  neuve(s);duels=[{gagne:true}];voir(i,'app_defi');voir(i,D,'special',non,1);assert.ok(!dits.includes(a('non')));assert.equal(Partie.appris(P,i),1);
 }
 // Un geste par jour, l'affinité pour les suivants, l'Ultime après un vrai duel gagné.
 neuve(s,{drapeaux:{['accepte_'+i]:true}});
 for(let n=0;n<4;n++){P.relations[id]=Partie.AFFINITE[n];if(n){P.relations[id]--;voir(i,D);assert.deepEqual(dits.slice(1),[a('loin')]);P.relations[id]++}voir(i,D,0,1);assert.equal(Partie.appris(P,i),n+1);voir(i,D);assert.deepEqual(dits.slice(1),[a('jour')]);P.jour++}
 P.relations[id]=60;duels=[{gagne:false}];voir(i,D);assert.ok(dits.includes(a('ult'))&&dits.includes(a('perd')));assert.equal(Partie.appris(P,i),4);
 duels=[{gagne:true}];voir(i,D,0);assert.equal(P.speciaux[4],i);assert.ok(dits.includes(a('maitre')));P.jour++;voir(i,D);assert.ok(dits.includes(a('tout')));assert.equal(P.drapeaux.eux_vus,5);
 assert.deepEqual(Partie.lire(JSON.parse(JSON.stringify(P))).speciaux,P.speciaux);
}
// Le relais de Naël attend son ballon.
neuve(1);voir(0,D,'app_rien');assert.deepEqual(choisis[1],['special','specialF','specialU','app_rien']);
assert.deepEqual([...new Set(yeux)].sort(),['null1','null2','ohm','visiteur']);
console.log('Apprendre OK • 110 liens, '+yeux.length+' leçons vues par quelqu\'un');
