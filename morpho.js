'use strict';
// Éditeur de morphologie : ouvrir le jeu avec #morpho à la fin de l'adresse (l'atelier d'animation, plus ce panneau).
// Chaque réglage est enregistré tout de suite dans ce navigateur et le jeu l'utilise : le combattant change d'allure,
// et ses zones de coups et de vulnérabilité suivent son corps (fitBody, collisions.js). Vitesse, poids et dégâts ne changent pas.
// Clé, libellé, minimum, maximum. Les paires [p, d] règlent l'épaisseur au départ et au bout du segment.
const morphSliders=[
 ['Silhouette',[['height','Hauteur totale',.6,1.5],['width','Largeur générale',.6,1.6],['cog','Centre de gravité',-.3,.2],['lean','Inclinaison du corps',-.3,.3],['asymmetry','Asymétrie gauche / droite',-.3,.3]]],
 ['Tête et cou',[['head','Taille de la tête',.5,1.6],['neck','Longueur du cou',.1,1.8],['neckW','Largeur du cou',.5,2.2]]],
 ['Buste',[['torso','Longueur du torse',.7,1.4],['shoulders','Largeur des épaules',.6,2.2],['shoulderVolume','Volume des épaules',0,2],['chest','Largeur de la poitrine',.5,2.2],
  ['depth','Profondeur du torse',.5,2],['waist','Largeur de la taille',.4,2],['pelvis','Largeur du bassin',.5,2]]],
 ['Bras',[['upper','Longueur du bras',.6,1.5],['upperT.0','Épaisseur du bras (épaule)',.4,2.4],['upperT.1','Épaisseur du bras (coude)',.4,2.4],
  ['fore','Longueur de l’avant-bras',.6,1.5],['foreT.0','Volume de l’avant-bras (coude)',.4,2.4],['foreT.1','Volume de l’avant-bras (poignet)',.4,2.4],['hand','Taille des mains',.6,2.2]]],
 ['Jambes',[['thigh','Longueur des cuisses',.6,1.5],['thighT.0','Épaisseur des cuisses (hanche)',.4,2.4],['thighT.1','Épaisseur des cuisses (genou)',.4,2.4],
  ['calf','Longueur des jambes',.6,1.5],['calfT.0','Épaisseur des mollets',.4,2.4],['calfT.1','Épaisseur à la cheville',.4,2.4],['foot','Taille des pieds',.6,2.2]]],
 ['Facettes',[['facets','Finesse (peu ↔ beaucoup de faces)',.15,1],['contrast','Contraste entre les faces',0,3]]]
];
// Primitive de chaque segment : nombre de côtés de sa section (3 = prisme triangulaire, 4 = boîte, 0 = selon la finesse).
const morphParts=[['visage','Tête'],['veste','Torse'],['bras','Bras'],['avant-bras','Avant-bras'],['cuisse','Cuisses'],['jambe','Jambes']];
const morphSides=[[0,'Auto'],[3,'Prisme'],[4,'Boîte / octaèdre'],[5,'Pentagonal'],[6,'Hexagonal'],[8,'Octogonal']];
const morphColors=[['skin','Peau'],['hair','Cheveux'],['kit','Haut'],['pants','Bas'],['edge','Liseré']];
// Une valeur importée n'est gardée que si elle a la forme de celle du gabarit (nombre, paire de nombres, objet).
function cleanMorph(m){
 const out={},num=v=>typeof v==='number'&&isFinite(v);
 for(const [k,v] of Object.entries(m)){const b=morphology.BASE[k];
  if(num(b)?num(v):Array.isArray(b)?Array.isArray(v)&&v.length===2&&v.every(num):b&&typeof b==='object'&&v&&typeof v==='object'&&!Array.isArray(v))out[k]=v}
 return out;
}
function morphoEditor(){
 const S=window.atelierState,M=morphology;
 const panel=document.createElement('aside');panel.id='morpho';panel.setAttribute('aria-label','Éditeur de morphologie');
 panel.style.cssText='position:fixed;top:0;right:0;width:330px;height:100vh;overflow:auto;background:#151520f2;color:#f6ead2;font:13px system-ui;padding:10px 12px;z-index:9;box-sizing:border-box';
 document.body.append(panel);
 const get=(m,k)=>{const [a,i]=k.split('.');return i?m[a][+i]:m[a]};
 const put=(m,k,v)=>{const [a,i]=k.split('.');if(i){m[a]=[...m[a]];m[a][+i]=v}else m[a]=v};
 // Seules les valeurs qui diffèrent du gabarit d'origine sont enregistrées.
 function save(m){
  const base={...M.BASE,...M.MORPHS[S.id]},diff={};
  for(const k in m)if(JSON.stringify(m[k])!==JSON.stringify(base[k]))diff[k]=m[k];
  M.set(S.id,Object.keys(diff).length?diff:null);refit();
 }
 // Le modèle en cache est jeté pour être reconstruit avec les nouvelles proportions.
 // shortcut: les anciennes géométries restent en mémoire GPU, sans gravité pour un outil de développement ; libérer si l'éditeur sert longtemps.
 function refit(){for(const [k,o] of models)if(k.startsWith(S.id+'/')){world.remove(o.root);models.delete(k)}}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function render(){
  const m=M.get(S.id);
  let h=`<h2 style="margin:4px 0 8px;font-size:18px">Morphologie · ${esc(roster[S.id].name)}</h2>
   <label>Athlète <select data-k="id">${roster.map((r,i)=>`<option value="${i}"${i===S.id?' selected':''}>${esc(r.name)}</option>`).join('')}</select></label>
   <label style="display:block;margin-top:6px">Archétype à appliquer <select data-k="arch"><option value="">—</option>${Object.keys(M.ARCHETYPES).map(a=>`<option>${a}</option>`).join('')}</select></label>
   <p style="margin:6px 0;color:#ffd28a" data-k="tris"></p>`;
  for(const [group,list] of morphSliders){
   h+=`<fieldset style="border:1px solid #444;margin:8px 0;padding:4px 8px"><legend>${group}</legend>`;
   for(const [k,name,lo,hi] of list){const v=get(m,k);
    h+=`<label style="display:block;margin:3px 0">${name} <output>${(+v).toFixed(2)}</output><input type="range" data-k="${k}" min="${lo}" max="${hi}" step=".01" value="${v}" style="width:100%"></label>`}
   h+='</fieldset>';
  }
  h+='<fieldset style="border:1px solid #444;margin:8px 0;padding:4px 8px"><legend>Primitives</legend>';
  for(const [p,name] of morphParts)h+=`<label style="display:block;margin:3px 0">${name} <select data-p="${p}">${morphSides.map(([n,s])=>`<option value="${n}"${(m.parts[p]?.sides||0)===n?' selected':''}>${s}</option>`).join('')}</select></label>`;
  h+='</fieldset><fieldset style="border:1px solid #444;margin:8px 0;padding:4px 8px"><legend>Couleurs</legend>';
  for(const [k,name] of morphColors)h+=`<label style="display:inline-block;margin:3px 8px 3px 0">${name} <input type="color" data-c="${k}" value="${m.colors[k]||'#888888'}"></label>`;
  h+=`</fieldset>
   <p style="line-height:1.6">K silhouette noire · W fil de fer · Y rotation 360° · L comparer (origine, puis roster) · S squelette · Z zones de coups · ↑ ↓ coups</p>
   <button data-a="reset">Revenir au gabarit d'origine</button> <button data-a="export">Exporter</button> <button data-a="import">Importer</button>
   <input type="file" accept=".json,application/json" hidden>`;
  panel.innerHTML=h;
 }
 panel.addEventListener('input',ev=>{
  const t=ev.target,m=M.get(S.id);
  if(t.dataset.k==='id'||t.dataset.k==='arch'||t.type==='file')return;
  if(t.dataset.k){put(m,t.dataset.k,+t.value);t.previousElementSibling.value=(+t.value).toFixed(2)}
  else if(t.dataset.p){m.parts={...m.parts,[t.dataset.p]:{...m.parts[t.dataset.p],sides:+t.value}};if(!+t.value)delete m.parts[t.dataset.p].sides}
  else if(t.dataset.c)m.colors={...m.colors,[t.dataset.c]:t.value};
  save(m);
 });
 panel.addEventListener('change',ev=>{
  const t=ev.target;
  if(t.dataset.k==='id'){S.id=+t.value;S.info=null;render()}
  else if(t.dataset.k==='arch'&&t.value){save({...M.get(S.id),...M.ARCHETYPES[t.value]});render()}
  else if(t.type==='file'&&t.files[0])t.files[0].text().then(text=>{
   // Fichier choisi par l'utilisateur : seules les entrées 0 à 8 contenant des objets sont reprises.
   let data;try{data=JSON.parse(text)}catch{alert('Fichier illisible.');return}
   for(const [id,m] of Object.entries(data||{}))if(roster[id]&&m&&typeof m==='object'){M.set(+id,cleanMorph(m));S.id=+id;refit()}
   render();
  });
 });
 panel.addEventListener('click',ev=>{
  const a=ev.target.dataset.a;
  if(a==='reset'){M.set(S.id,null);refit();render()}
  else if(a==='import')panel.querySelector('input[type=file]').click();
  else if(a==='export'){
   const all={};for(let i=0;i<roster.length;i++){const d=JSON.parse(localStorage.getItem('hors-cadre-morph')||'{}')[i];if(d)all[i]=d}
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(all,null,1)],{type:'application/json'}));
   link.download='fighting-spark-morphologies.json';link.click();URL.revokeObjectURL(link.href);
  }
 });
 // Le panneau suit l'athlète choisi au clavier dans l'atelier, et affiche le compte de triangles.
 let shown=-1;
 setInterval(()=>{if(S.id!==shown){shown=S.id;render()}const p=panel.querySelector('[data-k=tris]');if(p)p.textContent=Math.round(S.triangles||0)+' triangles affichés'},250);
 Object.assign(S,{ref:0,paths:false,cam:2,fx:false});
}
if(location.hash==='#morpho')morphoEditor();
