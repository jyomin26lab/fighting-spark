'use strict';
// Relève les squelettes des athlètes dans silhouettes-data.js : node silhouettes.cjs, après tout changement de pose ou de morphologie.
// tests/collisions.cjs refait le relevé et échoue si le fichier n'est plus à jour.
const fs=require('node:fs'),path=require('node:path');
global.window=global;global.BOSS=new Function(fs.readFileSync(path.join(__dirname,'moves.js'),'utf8')+'\nreturn BOSS')();require('./vendor/three.js');require('./athletes.js');new Function(['chimere/gestes','chimere/modele','venus/gestes','venus/modele','nael/modele','aya/modele','teo/modele','malo/modele','ewan/modele','lin/modele','yara/modele','mako/modele','arun/modele','alessia/gestes','alessia/modele'].map(n=>fs.readFileSync(path.join(__dirname,n+'.js'),'utf8')).join('\n'))();
// boss : seulement le relevé de CHIMÈRE-09 (chimere/silhouette.js), avec sa fiche et ses règles.
function bakeAll(boss){
 const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
 const L=new Function(['moves',...(boss?['chimere/fiche']:[]),'collisions','chutes','renaissance','duel','venus/combat','alessia/combat',...(boss?['chimere/combat']:[])].map(n=>read(n+'.js')).join('\n')+'\nreturn {bakeBody,roster,feel}')();
 global.feel=L.feel;
 if(boss)return L.bakeBody(BOSS,makeChimera(false));
 return L.roster.map(f=>L.bakeBody(f.id,makeAthlete(f.id,false)));
}
const file=all=>'\'use strict\';\n// Fichier produit par silhouettes.cjs, ne pas modifier à la main. Articulations en centimètres, deux caractères par coordonnée.\nconst silhouettes=[\n'+all.map(b=>JSON.stringify(b)).join(',\n')+'\n];\n';
const bossFile=b=>'\'use strict\';\n// Fichier produit par silhouettes.cjs, ne pas modifier à la main.\nsilhouettes[BOSS]='+JSON.stringify(b)+';\n';
module.exports={bakeAll,file,bossFile};
if(require.main===module){fs.writeFileSync(path.join(__dirname,'chimere/silhouette.js'),bossFile(bakeAll(true)));const s=file(bakeAll());fs.writeFileSync(path.join(__dirname,'silhouettes-data.js'),s);console.log('silhouettes-data.js',Math.round(s.length/1024)+' Ko')}
