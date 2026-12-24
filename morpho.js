'use strict';
// Éditeur de morphologie : ouvrir le jeu avec #morpho à la fin de l'adresse (l'atelier d'animation, plus ce panneau).
// Chaque réglage est enregistré tout de suite dans ce navigateur et le jeu l'utilise : le combattant change d'allure,
// et ses zones de coups et de vulnérabilité suivent son corps (fitBody, collisions.js). Vitesse, poids et dégâts ne changent pas.
// Clé, libellé, minimum, maximum. Les paires [p, d] règlent l'épaisseur au départ et au bout du segment.
const morphSliders=[
 ['studio.silhouette',[['height','studio.overall_height',.6,1.5],['width','studio.overall_width',.6,1.6],['cog','studio.center_of_gravity',-.3,.2],['lean','studio.body_lean',-.3,.3],['asymmetry','studio.left_right_asymmetry',-.3,.3]]],
 ['studio.head_and_neck',[['head','studio.head_size',.5,1.6],['neck','studio.neck_length',.1,1.8],['neckW','studio.neck_width',.5,2.2]]],
 ['studio.torso',[['torso','studio.torso_length',.7,1.4],['shoulders','studio.shoulder_width',.6,2.2],['shoulderVolume','studio.shoulder_volume',0,2],['chest','studio.chest_width',.5,2.2],
  ['depth','studio.torso_depth',.5,2],['waist','studio.waist_width',.4,2],['pelvis','studio.hip_width',.5,2]]],
 ['studio.arms',[['upper','studio.upper_arm_length',.6,1.5],['upperT.0','studio.upper_arm_thickness_shoulder',.4,2.4],['upperT.1','studio.upper_arm_thickness_elbow',.4,2.4],
  ['fore','studio.forearm_length',.6,1.5],['foreT.0','studio.forearm_volume_elbow',.4,2.4],['foreT.1','studio.forearm_volume_wrist',.4,2.4],['hand','studio.hand_size',.6,2.2]]],
 ['studio.legs',[['thigh','studio.thigh_length',.6,1.5],['thighT.0','studio.thigh_thickness_hip',.4,2.4],['thighT.1','studio.thigh_thickness_knee',.4,2.4],
  ['calf','studio.lower_leg_length',.6,1.5],['calfT.0','studio.calf_thickness',.4,2.4],['calfT.1','studio.ankle_thickness',.4,2.4],['foot','studio.foot_size',.6,2.2]]],
 ['studio.facets',[['facets','studio.detail_few_many_faces',.15,1],['contrast','studio.contrast_between_faces',0,3]]]
];
// Primitive de chaque segment : nombre de côtés de sa section (3 = prisme triangulaire, 4 = boîte, 0 = selon la finesse).
const morphParts=[['visage','studio.head'],['veste','studio.torso_2'],['bras','studio.arms'],['avant-bras','studio.forearms'],['cuisse','studio.thighs'],['jambe','studio.legs']];
const morphSides=[[0,'Auto'],[3,'studio.prism'],[4,'studio.box_octahedron'],[5,'studio.pentagonal'],[6,'studio.hexagonal'],[8,'studio.octagonal']];
const morphColors=[['skin','studio.skin'],['hair','studio.hair'],['kit','studio.top_wear'],['pants','studio.bottoms'],['edge','studio.trim']];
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
   h+=`<fieldset style="border:1px solid #444;margin:8px 0;padding:4px 8px"><legend>${tr(group)}</legend>`;
   for(const [k,name,lo,hi] of list){const v=get(m,k);
    h+=`<label style="display:block;margin:3px 0">${tr(name)} <output>${(+v).toFixed(2)}</output><input type="range" data-k="${k}" min="${lo}" max="${hi}" step=".01" value="${v}" style="width:100%"></label>`}
   h+='</fieldset>';
  }
  h+='<fieldset style="border:1px solid #444;margin:8px 0;padding:4px 8px"><legend>Primitives</legend>';
  for(const [p,name] of morphParts)h+=`<label style="display:block;margin:3px 0">${tr(name)} <select data-p="${p}">${morphSides.map(([n,s])=>`<option value="${n}"${(m.parts[p]?.sides||0)===n?' selected':''}>${tr(s)}</option>`).join('')}</select></label>`;
  h+='</fieldset><fieldset style="border:1px solid #444;margin:8px 0;padding:4px 8px"><legend>Couleurs</legend>';
  for(const [k,name] of morphColors)h+=`<label style="display:inline-block;margin:3px 8px 3px 0">${tr(name)} <input type="color" data-c="${k}" value="${m.colors[k]||'#888888'}"></label>`;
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
