'use strict';
// Éditeur d'éclairage (mode développement) : ouvrir le jeu avec #lighting à la fin de l'adresse.
// Chaque réglage s'applique à l'image suivante, sans recharger. Les écarts aux profils d'origine sont gardés dans ce navigateur ;
// « Exporter » donne un fichier à reporter dans PROFILES (lumiere.js) pour en faire le nouveau réglage du jeu.
function lightingEditor(){
 const KEY='hors-cadre-lumiere-prereglages',names={...Object.fromEntries(maps.map((m,i)=>[lookOf(i),stageDefs[i].name])),studio:'Studio (menus, portraits, cinématiques)'};
 const panel=document.createElement('aside');panel.setAttribute('aria-label','Éditeur d’éclairage');
 panel.style.cssText='position:fixed;top:0;right:0;width:330px;height:100vh;overflow:auto;background:#151520f2;color:#f6ead2;font:13px system-ui;padding:10px 12px;z-index:9;box-sizing:border-box';
 // Les touches tapées dans le panneau ne pilotent pas les combattants.
 for(const t of ['keydown','keyup'])panel.addEventListener(t,e=>e.stopPropagation());
 document.body.append(panel);
 const make=(tag,props,box=panel)=>{const o=Object.assign(document.createElement(tag),props);box.append(o);return o};
 const button=(text,fn,box=panel,on=false)=>{const b=make('button',{textContent:text,onclick:()=>{fn();render()}},box);b.style.cssText='margin:2px;padding:4px 7px;'+(on?'background:#ffb56a':'');return b};
 const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY));return d&&typeof d==='object'?d:{}}catch{return {}}},write=d=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
 let look=lookOf(arena),level=null,note='';
 // Avant / après : le rendu d'origine revient tant que le bouton est actif, sans toucher au niveau enregistré.
 const compare=()=>{const S=retro.S;[S.quality,level]=level===null?[0,S.quality]:[level,null];lighting.refresh()};
 function play(){const i=maps.findIndex((_,i)=>lookOf(i)===look);if(i<0){go('select');return}arena=i;mode=2;startGame()}
 function render(){
  const top=panel.scrollTop,P=lighting.profile(look),own=lighting.custom[look]||{};panel.innerHTML='<b style="font-size:15px">Éditeur d’éclairage</b>';
  const pick=(label,list,value,fn,box=panel)=>{const s=make('select',{ariaLabel:label,onchange:()=>{fn(s.value);render()}},box);s.style.cssText='width:100%;margin:4px 0';for(const [v,t] of list)s.add(new Option(t,v,false,String(v)===String(value)));return s};
  pick('Terrain',Object.entries(names),look,v=>{look=v;play()});
  const tools=make('div');
  button(level===null?'Voir AVANT':'Revenir à APRÈS',compare,tools,level!==null);
  button(lighting.hdri?'HDRI activé':'HDRI coupé',()=>lighting.hdri=!lighting.hdri,tools,lighting.hdri);
  if(level===null)pick('Niveau',retro.FIELDS.find(f=>f[0]==='quality')[3].map((n,i)=>[i,'Niveau : '+n]),retro.S.quality,v=>retro.set('quality',+v),tools);
  for(const [key,label,range] of lighting.FIELDS){
   const row=make('label',{});row.style.cssText='display:block;margin:4px 0;'+(key in own?'color:#ffcf8a':'');row.append(label+' ');
   const change=v=>{lighting.set(look,key,v);row.style.color='#ffcf8a'};
   if(range==='couleur'){const i=make('input',{type:'color',value:P[key],oninput:()=>change(i.value)},row);i.style.float='right'}
   else if(typeof range==='function')pick(label,range().map((n,i)=>[key==='tone'?i:n,n]),P[key],v=>change(key==='tone'?+v:v),row);
   else{
    const [min,max,step]=range,show=make('span',{textContent:P[key]},row);show.style.float='right';
    const i=make('input',{type:'range',min,max,step,value:P[key],oninput:()=>{change(+i.value);show.textContent=i.value}},row);i.value=P[key];i.style.width='100%';
   }
  }
  const save=make('div');save.style.cssText='margin-top:10px;border-top:1px solid #fff3;padding-top:8px';
  const name=make('input',{placeholder:'Nom du préréglage',maxLength:30,ariaLabel:'Nom du préréglage'},save);
  button('Enregistrer',()=>{const n=name.value.trim();if(n)write(Object.fromEntries([...Object.entries(read()),[n,{...lighting.profile(look)}]]))},save);
  for(const [n,v] of Object.entries(read())){const row=make('div',{},save);button(n,()=>lighting.fit(look,v),row);button('✕',()=>{const all=read();delete all[n];write(all)},row)}
  const to=pick('Copier vers',[['','Appliquer ce profil à…'],...Object.entries(names).filter(([k])=>k!==look)],'',v=>{if(v){lighting.fit(v,lighting.profile(look));note='Profil copié vers '+names[v]}},save);to.style.width='auto';
  button('Valeurs d’origine',()=>lighting.fit(look,null),save);
  button('Exporter (JSON)',()=>{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({[look]:lighting.profile(look)},null,1)],{type:'application/json'}));a.download='eclairage-'+look+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  },save);
  button('Importer (JSON)',()=>{
   const f=document.createElement('input');f.type='file';f.accept='.json,application/json';
   f.onchange=async()=>{let d;try{d=lighting.clean(JSON.parse(await f.files[0].text()))}catch{d={}}const n=Object.keys(d);lighting.restore({...lighting.custom,...d});note=n.length?'Importé : '+n.map(k=>names[k]).join(', '):'Fichier refusé : aucun réglage d’éclairage valable.';render()};f.click();
  },save);
  make('div',{textContent:note,role:'status'},save).style.cssText='margin-top:6px;color:#9dff9d';
  panel.scrollTop=top;
 }
 render();play();
}
if(location.hash==='#lighting')addEventListener('load',()=>lightingEditor());
