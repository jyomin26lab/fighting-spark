'use strict';
// node tests/langues.cjs — contrôle de la localisation : clés, variables, pluriels, français oublié, textes écrits en dur, voix.
// Un avertissement (« à écouter ») n'arrête pas le test ; tout le reste, si.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const L=new Function('navigator',read('langue.js')+`;const cfg={lang:'fr',voice:''},soundBank=new Set(['voix_malo','dit_malo']);
 ${['locales/fr.js','locales/en.js','locales/en-GB.js','voix/fr-data.js','voix/en-data.js','voix/vo-data.js','voix/cris-data.js'].map(read).join('\n')}
 return {languages,locales,voiceTakes,tr,cfg,language,voiceLanguage,formatLocalizedNumber,formatLocalizedTime,getLocalizedVoice}`);
const at=l=>L({language:l}),{locales,languages,voiceTakes}=at('fr-FR'),{fr,en}=locales,faults=[],fail=(...a)=>faults.push(a.join(' '));

// 1. Chaque langue a toutes les clés, aucune vide, et les mêmes variables que le français.
const names=s=>[...new Set([...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]))].sort().join();
for(const l in languages){
 for(const k in fr)if(!(k in locales[l]))fail(l,'clé manquante',k);
 for(const [k,v] of Object.entries(locales[l])){
  if(!(k in fr))fail(l,'clé inconnue du français',k);
  else if(names(v)!==names(fr[k]))fail(l,'variables différentes',k,names(v),'/',names(fr[k]));
  if(typeof v!=='string'||!v.trim())fail(l,'texte vide',k);
  if(/\.one$/.test(k)&&!(k.replace(/one$/,'other') in locales[l]))fail(l,'pluriel incomplet',k);
 }
}
for(const k in locales['en-GB'])if(!(k in en)||names(locales['en-GB'][k])!==names(en[k]))fail('en-GB',k);

// 2. Pas de français resté dans l'anglais : ni accent hors des noms propres, ni petit mot français.
const proper=/Naël|Téo|Et voilà|Français|Kaï|Seichō|Café|Olé|Axé/g;
for(const [k,v] of Object.entries(en)){
 const s=v.replace(proper,'');
 if(/[À-ÿœŒ«»]/.test(s.replace(/[×·]/g,''))||/(^|[^\w’'])(le|la|les|des|une|du|est|pour|avec|sans|dans|sur|votre|vos|ton|tes|coup|coups|joueur|terrain|aucun|aucune)(?![\w’'])/i.test(s))fail('français dans en.js :',k,'→',v);
}

// 3. Le code n'emploie que des clés connues, et aucune clé n'est orpheline (les clés composées comptent par leur début).
const page=read('index.html'),scripts=[...page.matchAll(/(?:src="|lourd\(\d+,')([^"']+\.js)/g)].map(m=>m[1]),studio=fs.existsSync(path.join(root,'studio'))?fs.readdirSync(path.join(root,'studio')).filter(f=>f.endsWith('.js')).map(f=>'studio/'+f):[];
const files=[...new Set([...scripts,...studio])].filter(f=>!/^(vendor|locales|voix)\/|-data\.js$/.test(f)),code=files.map(f=>[f,read(f)]);
const known=new Set(Object.keys(fr).flatMap(k=>[k,k.replace(/\.(one|other)$/,'')])),groups=new Set([...known].map(k=>k.split('.')[0])),used=new Set(),starts=new Set();
for(const [f,s] of code)for(const [i,line] of s.split('\n').entries())for(const m of line.matchAll(/(['"`])([a-z_]+\.[a-z0-9_.]*?)(?:\1|\$\{|\|)/gi)){
 const k=m[2];if(!groups.has(k.split('.')[0]))continue;
 if(known.has(k))used.add(k);else if(/[._]$/.test(k)&&[...known].some(x=>x.startsWith(k)))starts.add(k);
 else if(!/\.(js|mp3|png|webp|json|html)$/.test(k)&&!/^(walls|ropes|input)\.(e|height|hp|x|k|damping|stretch|over|rebound|grow)$/.test(k))fail('clé inconnue',f+':'+(i+1),k);
}
for(const [,k] of read('voix/distribution.js').matchAll(/"hometown":"([^"]+)"/g))if(k in fr)used.add(k);else fail('clé inconnue','voix/distribution.js',k);
const orphans=[...known].filter(k=>k in fr||k+'.one' in fr).filter(k=>!used.has(k)&&!used.has(k.replace(/\.(one|other)$/,''))&&![...starts].some(s=>k.startsWith(s)));

// 4. Aucun texte français écrit en dur : chaîne avec un accent, un petit mot français, ou égale à un texte de fr.js. Commentaires sautés.
const french=new Set(Object.keys(fr).filter(k=>fr[k]!==en[k]&&fr[k].length>2).map(k=>fr[k]));
// Panneaux de réglage ouverts par une adresse (#feel, #morpho, #ko, #lighting, #arene, #boss, #renderdebug, #locomotion, #aidebug…) et noms internes, que le joueur ne lit jamais.
const tools=/^(ressenti|morpho|ko|lumiere|lumiere-editeur|atelier|arene|foulees|chimere\/essai|silhouettes|ouverture-essai|ai\/\w+|story\/diagnostic|story\/navigation-outil)\.js$/;
const inner=/console\.|mesh\('|sheet\(|views=S\.views|Créations de SPARK|Error\(|\.name=|name:'|move\('|type:'|Ruée|\['(COMBATTANTS|ANIMATIONS|RENAISSANCE|LUMIÈRE|ARÈNE|SONS ET MUSIQUE|EFFETS SPÉCIAUX|CINÉMATIQUES|ENTRÉE EN SCÈNE)'|tiers:|rarityNames|Fields=|curveNames|draw\(|Draw\(/;
for(const [f,s] of code){if(tools.test(f))continue;
 const lines=s.split('\n'),lineOf=i=>s.slice(0,i).split('\n').length,tuning=f==='moves.js'?[lines.findIndex(l=>l.startsWith('// [groupe, [clé')),lines.findIndex(l=>l.startsWith('const aerialBase'))]:[1e9,0];
 for(const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g)){
  const x=m[1]??m[2];if(!x||/^[a-zéê]+$/.test(x))continue;  // un mot tout en minuscules est un identifiant
  if(!(french.has(x)||/[à-ÿÀ-ÖØ-ÝœŒ]/.test(x)&&/[A-Za-z]/.test(x)&&!/^(Naël|Téo|Français)$/.test(x)||/^[A-Z]?[a-z’]+( [a-z’]+)*$/.test(x)&&/\b(le|la|les|des|une|du|pour|avec|sans|dans)\b/.test(x)))continue;
  const n=lineOf(m.index);if(inner.test(lines[n-1])||n-1>=tuning[0]&&n-1<=tuning[1])continue;
  fail('écrit en dur',f+':'+n,JSON.stringify(x));
 }
}

// 5. Voix : chaque réplique a un personnage, un événement déclenché par le code, ses deux textes, ses fichiers, et tient dans sa fenêtre.
const triggers=read('doublage.js'),lines=JSON.parse(read('sons/voix.json')),shared=new Function(read('sounds-data.js')+';return samples')(),all=code.map(([,s])=>s).join('\n'),toHear=[];
for(const e of lines){
 for(const k of ['personnage','evenement','emotion','voix','fr','en','duree_cible','statut'])if(!e[k])fail('voix',e.id,'sans',k);
 for(const l of e.commun?['fr']:[...Object.keys(languages),...(e.vo?['vo']:[])]){
  if(!(e.commun?shared:voiceTakes[l]||{})[e.id])fail('voix absente du jeu',l,e.id);
  if(!e.fichier?.[l]||!fs.existsSync(path.join(root,e.fichier[l])))fail('enregistrement absent',l,e.id);
  if(!(e.duree?.[l]<=e.duree_cible))fail('trop long',l,e.id,e.duree?.[l]+' s pour '+e.duree_cible+' s');
  if((e.joue||e)[l]!==undefined&&e.enregistre?.[l]!==undefined&&e.enregistre[l].replace(/['’…. ]/g,'')!==(e.joue||e)[l].replace(/['’…. ]/g,''))fail('texte changé, prise à refaire',l,e.id);
  if(e.statut[l]!=='validé')toHear.push(l+' '+e.id);
 }
 // Répliques des combattants : l'événement est connu de doublage.js ; un sous-titre ou un texte de coach dit la même chose que la prise.
 const [head,...tail]=e.id.split('_'),end=tail.join('_');
 if(head==='mot'||head==='rec'){
  const [who,...rest]=tail,event=rest.join('_'),key=head==='rec'?'story.'+event:'voice.'+end;
  if(head==='mot'&&!triggers.includes("'"+event.replace(/\d$/,'')+"'")&&!all.includes("'"+event.replace(/\d$/,'')+"'"))fail('réplique sans événement',e.id);
  if(who!=='chimere'&&!e.vo)fail('sans texte en langue d’origine',e.id);
  if(head==='rec'||key in fr)for(const l in languages)if(locales[l][key]!==e[l])fail('sous-titre différent',l,e.id);
  continue;
 }
 if(!all.includes("'"+e.id+"'")&&!(all.includes("'"+head+"_'")&&new RegExp("'"+end.replace(/\d$/,'')).test(all)))fail('réplique sans événement',e.id);
}
for(const l in voiceTakes)for(const k in voiceTakes[l])if(!lines.some(e=>e.id===k)&&!k.startsWith('cri_'))fail('voix hors du manifeste',l,k);

// 6. Chargement : la page appelle chaque fichier de langue avant le jeu, et aucune clé d'API n'est distribuée.
for(const f of ['langue.js','locales/fr.js','locales/en.js','locales/en-GB.js','voix/fr-data.js','voix/en-data.js','voix/vo-data.js','voix/cris-data.js','voix/distribution.js'])if(!scripts.includes(f))fail('index.html ne charge pas',f);
for(const f of scripts)if(!fs.existsSync(path.join(root,f)))fail('fichier absent',f);
if(/sk_[a-f0-9]{20}|xi-api-key|api\.elevenlabs/i.test(all+page))fail('clé ou adresse ElevenLabs dans les fichiers du jeu');

// Le glossaire dit la même chose que le jeu.
for(const [,a,b,k] of read('locales/GLOSSAIRE.md').matchAll(/^\| ([^|]+) \| ([^|]+) \| `([^`]+)` \|/gm))if(fr[k]?.toLowerCase()!==a.toLowerCase()||en[k]?.toLowerCase()!==b.toLowerCase())fail('glossaire',k,a+' → '+b,'/',fr[k]+' → '+en[k]);

// 7. Règles : premier lancement, choix du joueur, voix séparées des textes, variante britannique, nombres, pluriels, clés composées.
{const [a,b,c,d]=['fr-CA','en-US','ja-JP','en-GB'].map(at);
 assert.deepEqual([a,b,c].map(x=>(x.cfg.lang='',x.language())),['fr','en','en']);b.cfg.lang='fr';assert.equal(b.language(),'fr');b.cfg.voice='en';assert.equal(b.voiceLanguage(),'en');b.cfg.lang='xx';assert.equal(b.language(),'en');
 a.cfg.lang='fr';assert.deepEqual([a.formatLocalizedNumber(2.5),a.formatLocalizedNumber(3,1)],['2,5','3,0']);c.cfg.lang='en';assert.equal(c.formatLocalizedNumber(3,1),'3.0');
 d.cfg.lang='en';assert.equal(d.tr('sport.football'),'Football');assert.equal(c.tr('sport.football'),'Soccer');d.cfg.lang='fr';assert.equal(d.tr('sport.football'),fr['sport.football']);
 c.cfg.lang='en';assert.deepEqual([0,1,2].map(n=>c.tr('rules.stocks_n',{n})),['0 stocks','1 stock','2 stocks']);assert.equal(a.tr('rules.stocks_n',{n:0}),fr['rules.stocks_n.one'].replace('{n}',0));
 assert.equal(c.tr('refuse.busy|move.meteor'),en['refuse.busy'].replace('{0}',en['move.meteor']));assert.equal(c.tr('Mon coup'),'Mon coup');assert.equal(c.tr(null),null);
 assert.equal(a.getLocalizedVoice(3,'name'),'voix_malo');assert.equal(a.getLocalizedVoice(3,'intro'),'dit_malo');assert.equal(a.getLocalizedVoice(0,'intro'),null)}

console.log(faults.join('\n'));if(orphans.length)console.log(orphans.length+' clés sans emploi : '+orphans.join(' '));
assert.equal(faults.length,0,faults.length+' défauts');
console.log('Langues OK • '+Object.keys(fr).length+' textes × '+Object.keys(languages).length+' langues, '+lines.length+' répliques ; à écouter : '+toHear.length);
