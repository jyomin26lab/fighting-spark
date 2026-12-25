'use strict';
// node tests/mesure-feel.cjs [préréglage, ultimate par défaut] — tableau avant / après, mesuré dans le moteur.
const fs=require('node:fs'),name=process.argv[2]||'ultimate';
const {roster,feelMeasure,feelTempo,withFeel,families}=new Function(['moves','silhouettes-data','collisions','chutes','renaissance','duel',...require('./ia-fichiers.cjs'),'ressenti'].map(x=>fs.readFileSync(__dirname+'/../'+x+'.js','utf8')).join('\n')+';return {roster,feelMeasure,feelTempo,withFeel,families}')();
const rows={};
for(const {id,name:who} of roster){
 const [old,now]=['original',name].map(p=>withFeel(p,()=>feelMeasure(id)));
 for(const k in old)(rows[k]??={})[who]=old[k]+' → '+now[k];
}
console.table(rows);
console.table(Object.fromEntries(Object.entries(families).map(([k,n])=>[n,{'avant (dém./actif/récup.)':withFeel('original',()=>feelTempo(k)).join(' / '),'après':withFeel(name,()=>feelTempo(k)).join(' / ')}])));
