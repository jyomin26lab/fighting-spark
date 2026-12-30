'use strict';
// node tests/habitants.cjs — les habitants de Hikari Town : chaque voix a ses textes et ses gestes, chaque quête mène à quelqu'un, une récompense ne se reçoit qu'une fois.
// Les parler vraiment, dans leur quartier, se fait dans le jeu.
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const recus=[],dits=[];let reponses=[],P;
const recit={get P(){return P},L:{id:'parc'},hero:{},flag:(k,v)=>v===undefined?P.drapeaux[k]:P.drapeaux[k]=v,who:()=>null,say:function*(q,k){dits.push(k)},choix:function*(){return reponses.shift()??0},joue(){},shoot(){}};
const nom=n=>new Function('recit','combat','sac','sound','wardrobe','localStorage','clamp','monde','distribution','habitants','THREE',read('langue.js').replace(/^'use strict';/,'')+`;const cfg={lang:'fr',voice:''},soundBank=new Set();
 ${['locales/fr.js','locales/en.js','locales/en-GB.js','story/regles.js','story/sauvegarde.js','story/familles.js','story/causeries.js','story/quetes.js','story/paroles.js','story/population.js'].map(read).join('\n').replace(/'use strict';/g,'')}
 return {locales,Partie,Regles,familles,causeries,quetes,paroles,population}`)(recit,{gains:function*(g){recus.push(g)}},{recevoir:function*(id){recus.push(id)},lever:function*(id){recus.push(id)},accrocher(){}},()=>{},{TOPS:[],PALETTES:[],fresh:()=>({voix:0}),clean:f=>f},{},(v,a,b)=>Math.min(b,Math.max(a,v)),
 {noise:()=>0,shade:c=>c},{COACHS:['nael','aya','teo','malo','yara','lin','arun','mako','ewan','venus','alessia'],jouet(){},spark:{},eclair(){},passant:(s,o)=>({adulte:o.adulte,teintes:o.teintes||{}})},{dans:()=>[],bete:(id,x,z,a,b,o)=>({id,x,z,...o,bete:true})},{});
const {locales,Partie,familles,causeries,quetes,paroles,population}=nom(),neuve=(d={},o={})=>P=Object.assign(Partie.neuve(),{nom:'Akira',style:2,etape:'libre',heure:'matin'},o,{drapeaux:d});
const tours=g=>{let r=g.next(),n=0;while(!r.done&&n++<999)r=g.next();return r.value};
const texte=k=>['fr','en'].forEach(l=>assert(locales[l]['story.'+k],l+' : '+k));

// 1. Voix : conditions lisibles, textes dans les deux langues, gestes et mines qui existent.
const gestes=new Set([...read('story/gestes.js').matchAll(/^ {2}([a-z_]+):t=>/gm)].map(m=>m[1])),MINES='calme joie content rire surprise colere decide triste inquiet ferme dort plisse malin doux fier effort cote bas peur fatigue'.split(' ');
let repliques=0;
for(const [id,blocs] of Object.entries(paroles.voix)){assert(blocs.length&&blocs.length<31,id+' : trop de blocs pour un entier');if(paroles.noms.has(id))texte('nom_'+id);
 for(const [c,...l] of blocs){neuve();causeries.vrai(c,id);
  for(const m of causeries.mots(c)){const k=m.replace('!','').split(':')[0];assert(/^\w+(:\w+)?([=<>]\d+)?$/.test(m.replace('!','')),id+' : condition '+m);if(m.includes(':'))assert(causeries.TESTS[k]||k==='q',id+' : condition '+m)}
  for(const s of l)if(typeof s==='string'){repliques++;const [k,g,h]=s.replace(/^\w+>/,'').split(' ');texte(k);if(g)assert(gestes.has(g),id+' : geste '+g);if(h)assert(MINES.includes(h),id+' : mine '+h)}}}

// Les moments écrits dans quetes.js, avec leurs gestes et leurs mines.
for(const [,k,g,h] of read('story/quetes.js').matchAll(/'(?:\w+>)?([a-z]\w*) (\w+) (\w+)'/g)){if(!gestes.has(g)&&!MINES.includes(h))continue;texte(k);assert(gestes.has(g),k+' : geste '+g);assert(MINES.includes(h),k+' : mine '+h)}
for(const f of familles.LISTE)for(const k of [4,5,6])texte('v_del_'+f+'_'+k);
// « geste:objet » : le geste et l'objet tenu existent. Une faute de frappe laisserait les mains vides.
{const cles=(f,r)=>[...read(f).matchAll(r)].map(m=>m[1]),objets=new Set([...cles('story/sac.js',/^  (\w+):(?:b=>|\()/gm),...cles('story/monde.js',/^  (\w+):(?:h=>|\()/gm)]);let tenus=0;
 for(const f of fs.readdirSync(__dirname+'/../story',{recursive:true}))if(f.endsWith('.js'))for(const [,g,o] of read('story/'+f).matchAll(/'([a-z_]+):([a-z_]+)'/g))if(gestes.has(g)||(objets.has(o)&&!['dv','apres'].includes(g))){tenus++;assert(gestes.has(g),f+' : geste '+g+':'+o);assert(objets.has(o),f+' : objet '+g+':'+o)}
 assert(tenus>40)}

// Les quatre familles : chacun a une case qui existe, un avis écrit, et des liens vers des gens connus.
for(const [id,[f,discipline,o={}]] of Object.entries(familles.FICHES)){assert(familles.LISTE.includes(f)&&discipline,id+' : famille');for(const a of o.aussi||[])assert(familles.LISTE.includes(a),id+' : aussi '+a);if(o.avis)texte(o.avis);for(const l in o.liens||{})assert(familles.FICHES[l]||l==='hero',id+' : lien '+l)}
{neuve();const p=P;p.style=6;assert.equal(familles.du(p),'ring');assert.deepEqual(familles.apprises(p),['ring']);p.drapeaux.geste_9_light=1;assert.deepEqual(familles.apprises(p),['ring','atelier']);for(let i=0;i<14;i++)familles.estimer(p,'voie');assert.equal(familles.estime(p,'voie'),9);assert(!familles.estime(p,'stade'))}

// 2. Quêtes : un titre, un objectif par étape, quelqu'un au bout du chemin, et la fin ne paie qu'une fois.
const gens=new Set([...read('story/habitants.js').matchAll(/(?:id:|un\(|fig\(|marcheur\(|chat\(|chien\()'(\w+)'/g)].map(m=>m[1]));const vus=new Set();
neuve();for(const z in population.GENS)for(const [id] of population.GENS[z](P)){assert(!vus.has(id),'deux fois '+id);vus.add(id);assert(paroles.voix[id],id+' ne dit rien')}
for(const [id,q] of Object.entries(quetes.QUETES)){texte('quete_'+id);for(let i=1;i<q.ou.length;i++)texte('q_'+id+'_'+i);
 neuve();for(const o of q.ou){const l=typeof o==='function'?o(P):o;assert(typeof l[1]==='number'||vus.has(l[1])||gens.has(l[1])||Object.values(population.AMES||{}).flat().includes(l[1])||['gribouille','c3','s1','s3','pecheur'].includes(l[1]),id+' : personne '+l[1])}
 recus.length=0;tours(causeries.conclut(id)());assert(recus.length,id+' ne donne rien');assert.equal(quetes.etat(P,id),'faite');
 // Un bloc « conclut » n'est plus proposé une fois la quête finie.
 const n=recus.length;for(let k=0;k<6;k++){reponses=[4,4,4,4];tours(causeries.parler(q.qui,paroles.voix[q.qui]||[])({id:q.qui}))}assert.equal(recus.filter(r=>r===q.gain.pin).length,q.gain.pin?1:0,id+' : pin deux fois');assert(recus.length>=n)}

// Le « ! » : il est au-dessus de qui propose, tant qu'on n'a pas dit oui, et lui parler mène bien à la quête.
{const cause=(q,r)=>{for(let k=0;k<12&&quetes.etat(P,q.id)!=='cours';k++){reponses=[r,r,r,r];tours(causeries.parler(q.qui,paroles.voix[q.qui])({id:q.qui}));if(r&&quetes.etat(P,q.id))return}};
 for(const [id,{qui}] of Object.entries(quetes.QUETES)){const q={id,qui},apres=quetes.QUETES[id].apres,neuf=()=>neuve(apres?{['q_'+apres]:99}:{});if(apres){neuve();assert.notEqual(quetes.offre(P,qui),id,id+' : proposée trop tôt')}neuf();assert.equal(quetes.offre(P,qui),id);cause(q,2);assert.equal(quetes.etat(P,id),'connue',id+' : jamais proposée');assert.equal(quetes.offre(P,qui),id,id+' : refusée, le « ! » reste');
  cause(q,0);assert.equal(quetes.etat(P,id),'cours',id+' : on ne peut plus dire oui');assert.notEqual(quetes.offre(P,qui),id,id+' : le « ! » reste après le oui')}
 neuve();assert.equal(quetes.offre(P,'nana'),'barrette');P.drapeaux.barrette=1;assert(!quetes.offre(P,'nana'));assert(!quetes.offre(P,'maman'))}

// 3. Devinettes : passer, se tromper, puis un indice, puis juste ; la récompense une seule fois.
for(const [id,D] of Object.entries(quetes.DEVINETTES)){for(const s of ['','_a','_b','_c','_d','_oui','_non','_indice','_passe'])texte('dv_'+id+s);assert(D.bonne>=0&&D.bonne<4);
 neuve();recus.length=0;const h={id:'x'},rep=i=>{reponses=[i];return tours(causeries.devine(id)(h))},faux=(D.bonne+1)%4;
 assert.equal(rep(4),'encore');assert.equal(P.drapeaux['dv_'+id],undefined);assert.equal(rep(faux),'encore');assert.equal(dits.at(-1),'dv_'+id+'_non');assert.equal(rep(faux),'encore');assert.equal(dits.at(-1),'dv_'+id+'_indice');assert.equal(recus.length,0);
 rep(D.bonne);const n=recus.length;assert(n>0);rep(D.bonne);assert.equal(recus.length,n,id+' : deux fois')}

// 4. Refuser garde la quête au journal ; une partie qui a tout vu se relit telle quelle, et une ancienne partie s'ouvre.
neuve();reponses=[2];tours(causeries.propose('ballon')({id:'tomi'}));assert.equal(quetes.etat(P,'ballon'),'connue');
neuve();for(const id in paroles.voix)P.drapeaux['d_'+id]=2**paroles.voix[id].length-1,P.drapeaux['n_'+id]=99;for(const k in quetes.QUETES)P.drapeaux['q_'+k]=99;for(const k in quetes.DEVINETTES)P.drapeaux['dv_'+k]=2;P.suivie='ballon';
{const q=Partie.lire(JSON.parse(JSON.stringify(P)));assert.deepEqual(q.drapeaux,P.drapeaux);assert.equal(q.suivie,'ballon');assert(quetes.journal(q).filter(x=>x.etat==='faite').length>=Object.keys(quetes.QUETES).length)}
{const v=JSON.parse(JSON.stringify(Partie.neuve()));v.nom='Zoé';v.style=2;v.etape='libre';delete v.suivie;const q=Partie.lire(v);assert(q&&!q.suivie);assert.deepEqual(quetes.journal(q).filter(x=>x.id!=='observer'),[])}
console.log(`Habitants OK • ${Object.keys(paroles.voix).length} voix, ${repliques} répliques, ${Object.keys(quetes.QUETES).length} quêtes, ${Object.keys(quetes.DEVINETTES).length} devinettes`);
