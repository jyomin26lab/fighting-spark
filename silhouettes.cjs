'use strict';
// Relève les squelettes des neuf athlètes dans silhouettes-data.js : node silhouettes.cjs, après tout changement de pose ou de morphologie.
// tests/collisions.cjs refait le relevé et échoue si le fichier n'est plus à jour.
const fs=require('node:fs'),path=require('node:path');
global.window=global;require('./vendor/three.js');require('./athletes.js');
function bakeAll(){
 const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
 const L=new Function(['moves','collisions','chutes','renaissance','duel'].map(n=>read(n+'.js')).join('\n')+'\nreturn {bakeBody,roster,feel}')();
 global.feel=L.feel;
 return L.roster.map(f=>L.bakeBody(f.id,makeAthlete(f.id,false)));
}
const file=all=>'\'use strict\';\n// Fichier produit par silhouettes.cjs, ne pas modifier à la main. Articulations en centimètres, deux caractères par coordonnée.\nconst silhouettes=[\n'+all.map(b=>JSON.stringify(b)).join(',\n')+'\n];\n';
module.exports={bakeAll,file};
if(require.main===module){const s=file(bakeAll());fs.writeFileSync(path.join(__dirname,'silhouettes-data.js'),s);console.log('silhouettes-data.js',Math.round(s.length/1024)+' Ko')}
