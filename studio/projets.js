'use strict';
// SPARK STUDIO, projets : brouillons, versions, application au jeu, retour à l'original, échanges de fichiers.
// Trois niveaux : BROUILLON (ce navigateur, sans effet sur le jeu), ESSAI (mode TEST), APPLIQUÉ AU JEU (ce navigateur). Une modification
// n'est définitive, pour tout le monde, qu'une fois exportée vers les sources ou dans un jeu complet.
(S=>{
 const C=sparkClips,M=sparkMods,T=THREE,MO=morphology,{min,max,round}=Math,{el,btn,section}=S,key=d=>M.slotKey(d.char,d.slot);
 S.bank=(k,v)=>(v===undefined?M.store.del('reglages',k):M.store.set('reglages',k,v)).catch(()=>S.say('Ce navigateur refuse l’enregistrement : exporte ton travail en fichier.',true));
 S.loadAll=async()=>{
  const [drafts,game,versions,sounds,misc]=await Promise.all(['brouillons','jeu','versions','sons','reglages'].map(n=>M.store.all(n).catch(()=>null)));
  if(!drafts){S.lost=true;S.say('Navigation privée : rien ne sera gardé après la fermeture. Exporte ton travail en fichier.',true)}
  for(const [uid,a] of drafts||[])try{S.drafts.set(uid,{...M.cleanAnim(a),at:a.at})}catch(e){console.warn(e)}
  for(const [k,v] of versions||[])S.versions.set(k,v);for(const [k,v] of sounds||[])S.sounds.set(k,v);
  await M.ready;for(const a of M.library)S.applied.set(key(a),a);S.own=new Set((game||[]).map(([k])=>k));
  const kept=new Map(misc||[]);S.poses=kept.get('poses')||[];for(const [k,v] of kept)if(k.startsWith('morph:')){const id=+k.slice(6);if(roster[id])MO.try(id,cleanMorph(v))}
  if(kept.get('refs'))S.loadRefs(kept.get('refs'));return kept};
 // Version : une photo de l'animation, prise à chaque sauvegarde demandée. Les trente dernières sont gardées.
 const snapshot=async(d,why)=>{const l=(S.versions.get(d.uid)||[]).concat({at:Date.now(),why,anim:S.copy(d)}).slice(-30);S.versions.set(d.uid,l);await M.store.set('versions',d.uid,l)};
 S.saveNow=S.guard(async()=>{if(S.loose)S.key();S.saving=true;await S.flushSave();if(S.lost)throw Error('Ce navigateur refuse l’enregistrement : exporte ton travail en fichier.');await snapshot(S.doc,'Sauvegarde');S.say('Brouillon sauvegardé. Le jeu n’est pas modifié.')});
 S.morphChanged=()=>JSON.stringify(MO.custom(S.doc.char)||null)!==JSON.stringify(MO.stored()[S.doc.char]||window.sparkCreations?.morphs?.[S.doc.char]||null);
 const publish=()=>M.use([...S.applied.values()]);S.publish=publish;
 const body=a=>JSON.stringify({...M.cleanAnim(S.copy(a)),uid:0,name:0});
 // Le geste d'origine, sur le corps en cours d'essai et sur celui du jeu : l'un ou l'autre, l'animation n'a pas été touchée.
 const untouched=d=>{const now=MO.custom(d.char)||null,mine=body(d);if(mine===body(S.source(d.char,d.slot)))return true;MO.try(d.char,MO.stored()[d.char]||window.sparkCreations?.morphs?.[d.char]||null);try{return mine===body(S.source(d.char,d.slot))}finally{MO.try(d.char,now)}};
 S.apply=S.guard(async()=>{
  if(S.loose)S.key();const d=S.doc,morph=S.morphChanged();if(!d.slot&&!morph)return S.assignDialog();
  // Une animation ouverte sans être modifiée reste celle du jeu.
  const anim=d.slot&&(S.applied.has(key(d))||!untouched(d));if(!anim&&!morph)return S.say('Rien à appliquer : c’est déjà l’animation du jeu.');
  if(anim){const a=M.cleanAnim(S.copy(d));await snapshot(d,'Appliquée au jeu');await M.store.set('jeu',key(a),a);S.applied.set(key(a),a);S.own.add(key(a));publish()}
  if(morph){MO.set(d.char,MO.custom(d.char)||null);S.bank('morph:'+d.char,undefined)}
  S.say(roster[d.char].name+' : '+(anim?'animation appliquée':'')+(anim&&morph?' et ':'')+(morph?'corps appliqué':'')+' au jeu, dans ce navigateur.');S.dirty()});
 S.assignDialog=()=>{let slot='';S.dialog('Appliquer au jeu',el('p',{},'Quelle commande du jeu doit jouer « '+S.doc.name+' » ?'),S.choice('Commande',[['','Choisir…'],...S.slotList()],()=>slot,v=>{slot=v},{quiet:true}),btn('bolt','Appliquer',()=>{if(!slot)return;S.closeDialog();S.assign(slot);S.apply()},{cls:'primary wide'}))};
 // L'original revient dans le jeu ; le brouillon reste.
 S.restoreSlot=S.guard(async(char,slot)=>{const k=M.slotKey(char,slot),shipped=(window.sparkCreations?.anims||[]).some(a=>M.slotKey(a.char,a.slot)===k);if(S.applied.has(k)){await M.store.set('versions','avant:'+k,[...(S.versions.get('avant:'+k)||[]),{at:Date.now(),why:'Avant retour à l’original',anim:S.copy(S.applied.get(k))}].slice(-30))}
  await (shipped?M.store.set('jeu',k,null):M.store.del('jeu',k));S.applied.delete(k);S.own.delete(k);publish();const a=S.source(char,slot);S.load(a);S.say('Original rendu au jeu. Ton brouillon reste dans « Versions ».')});
 S.restoreAll=()=>S.confirm('Rendre au jeu toutes ses animations et tous ses corps d’origine ? Tes brouillons restent.',S.guard(async()=>{for(const k of [...S.applied.keys()]){const shipped=(window.sparkCreations?.anims||[]).some(a=>M.slotKey(a.char,a.slot)===k);await (shipped?M.store.set('jeu',k,null):M.store.del('jeu',k))}S.applied.clear();S.own.clear();for(const f of roster)MO.set(f.id,null);publish();S.refit();S.say('Le jeu a retrouvé tous ses originaux.');S.dirty()}));
 S.dropDraft=S.guard(async uid=>{S.drafts.delete(uid);await M.store.del('brouillons',uid);if(S.doc.uid===uid){S.saving=false;const c=S.doc.char;S.doc=null;S.openSlot(c,'idle')}S.dirty()});
 S.versionsDialog=()=>{const list=[...(S.versions.get(S.doc.uid)||[]),...(S.doc.slot?S.versions.get('avant:'+key(S.doc))||[]:[])].sort((a,b)=>b.at-a.at),others=[...S.drafts.values()].filter(a=>a.uid!==S.doc.uid&&a.char===S.doc.char&&a.slot===S.doc.slot);
  const line=(a,text,date)=>el('div.row.version',{},el('span.grow',{},el('b',{},text),el('small',{},new Date(date||Date.now()).toLocaleString('fr-FR'))),btn('reset','Reprendre',()=>{S.closeDialog();const v=M.cleanAnim(S.copy(a));v.uid=S.doc.uid;S.doc=v;S.seek(0);S.commit('Version reprise');S.dirty()}));
  S.dialog('Versions de « '+S.doc.name+' »',list.length||others.length?[list.map(v=>line(v.anim,v.why+' · '+S.frames(v.anim).length+' poses',v.at)),others.map(a=>line(a,'Autre brouillon · '+a.name,a.at))]:el('p',{},'Aucune version pour l’instant. Chaque « Sauver » en garde une.'))};
 // ── Fichiers.
 const download=S.download=(name,data,type)=>{const a=el('a',{href:URL.createObjectURL(new Blob([data],{type})),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
 const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'animation',json=o=>JSON.stringify(o),stamp=()=>new Date().toISOString().slice(0,10);
 const soundsOf=l=>Object.fromEntries([...new Set(l.flatMap(a=>a.sounds.map(s=>s.name)))].filter(n=>S.sounds.has(n)).map(n=>[n,S.sounds.get(n)]));
 S.exportAnim=()=>{const a=S.copy(S.doc);download(slug(roster[a.char].name+'-'+a.name)+'.spark.json',json({format:'spark-animation',version:1,anims:[a],sounds:soundsOf([a])}),'application/json')};
 S.exportChar=()=>{const id=S.doc.char,anims=[...S.drafts.values()].filter(a=>a.char===id),applied=[...S.applied.values()].filter(a=>a.char===id&&!anims.some(b=>b.uid===a.uid)),l=[...anims,...applied];download(slug(roster[id].name)+'-personnage.spark.json',json({format:'spark-personnage',version:1,char:id,morph:MO.custom(id)||null,anims:l,sounds:soundsOf(l),poses:S.poses}),'application/json')};
 S.exportAll=()=>{const l=[...S.drafts.values(),...[...S.applied.values()].filter(a=>!S.drafts.has(a.uid))];download('spark-studio-'+stamp()+'.spark.json',json({format:'spark-projet',version:1,anims:l,applied:[...S.applied.values()],morphs:MO.stored(),sounds:Object.fromEntries(S.sounds),poses:S.poses}),'application/json')};
 S.importFile=S.guard(async file=>{
  if(file.size>80e6)throw Error('Fichier trop lourd.');let data;try{data=JSON.parse(await file.text())}catch{throw Error('Ce fichier n’est pas un fichier SPARK STUDIO.')}
  const list=Array.isArray(data?.anims)?data.anims:data?.tracks?[data]:null;if(!list)throw Error('Ce fichier ne contient aucune animation.');
  const good=[],bad=[];for(const a of list.slice(0,2000))try{good.push(M.cleanAnim(a))}catch(e){bad.push(e.message)}
  for(const [n,v] of Object.entries(data.sounds||{}))if(/^perso:.{1,70}$/.test(n)&&typeof v==='string'&&/^[A-Za-z0-9+\/]+=*$/.test(v)){await M.store.set('sons',n,v);S.sounds.set(n,v);decode(soundBank,n,v)}
  if(Array.isArray(data.poses))for(const p of data.poses.slice(0,200))try{const q=M.cleanAnim({char:0,dims:p.dims,base:p.pose,dur:1});S.poses.push({name:String(p.name).slice(0,60),pose:q.base,dims:q.dims})}catch{}
  // Jamais de remplacement silencieux : un travail déjà présent garde sa place, le nouveau arrive à côté.
  for(const a of good){if(S.drafts.has(a.uid)&&JSON.stringify(M.cleanAnim(S.drafts.get(a.uid)))!==JSON.stringify(a)){a.uid=M.newId();a.name+=' (importée)'}S.drafts.set(a.uid,a);await M.store.set('brouillons',a.uid,{...a,at:Date.now()})}
  if(!good.length&&!data.morph&&!data.morphs)throw Error('Aucune animation lisible : '+(bad[0]||'fichier vide.'));
  if(good.length)S.load(S.copy(good[0]));const morph=data.morph||data.morphs?.[S.doc.char];if(morph&&typeof morph==='object'&&(!good.length||data.char===S.doc.char||data.morphs)){S.putMorph(S.doc.char,cleanMorph(morph));S.commit('Corps importé')}
  S.say(good.length+' animation(s) importée(s) en brouillon'+(bad.length?', '+bad.length+' illisible(s) ignorée(s)':'')+'.');S.dirty()});
 S.importSound=()=>S.pickFile('audio/*',S.guard(async file=>{
  if(file.size>6e6)throw Error('Son trop lourd (6 Mo au plus).');const url=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>no(Error('Fichier illisible.'));r.readAsDataURL(file)});
  const name='perso:'+file.name.replace(/\.[^.]+$/,'').slice(0,60);audioOn();await decode(soundBank,name,url);if(!soundBank.get(name))throw Error('Ce navigateur ne sait pas lire ce son.');S.sounds.set(name,url);await M.store.set('sons',name,url);S.addSound(name)}));
 // Créations livrées avec le jeu : ce fichier remplace studio/creations-data.js.
 const creations=()=>{const l=[...S.applied.values()],morphs={...(window.sparkCreations?.morphs||{}),...MO.stored()};for(const [id,m] of Object.entries(morphs))if(!roster[id]||!m)delete morphs[id];return {anims:l,sounds:{...(window.sparkCreations?.sounds||{}),...soundsOf(l)},morphs}};
 S.exportSources=()=>{download('creations-data.js',"'use strict';\n// Créations de SPARK STUDIO livrées avec le jeu ("+stamp()+"). Remplace studio/creations-data.js, puis « node build.mjs ».\nwindow.sparkCreations="+json(creations())+";\n",'text/javascript')};
 // Depuis la version en un seul fichier : une copie du jeu qui contient les créations.
 S.bundled=()=>!document.querySelector('script[src]');
 S.exportGame=()=>{const doc=document.documentElement.cloneNode(true),s=[...doc.querySelectorAll('script')].find(s=>/^\s*'use strict';\s*\/\/ Créations de SPARK STUDIO/.test(s.textContent));if(!s)return S.say('Cet export marche depuis la version du jeu en un seul fichier.',true);
  s.textContent="\n'use strict';\n// Créations de SPARK STUDIO livrées avec le jeu.\nwindow.sparkCreations="+json(creations()).replace(/<\/script/gi,'<\\/script')+";\n";doc.querySelector('#studio')?.remove();doc.querySelector('#studio-style')?.remove();
  const body=doc.querySelector('body');body.removeAttribute('class');body.removeAttribute('style');const main=document.createElement('main');main.setAttribute('aria-label',S.home0.label);main.innerHTML=S.home0.html;body.prepend(main);download('FIGHTING-SPARK-modifie.html','<!doctype html>\n'+doc.outerHTML,'text/html')};
 // ── GLB : une pièce par segment, animée en position, rotation et taille. S'ouvre dans Blender, l'explorateur 3D de Windows…
 S.glb=()=>{
  const rig=S.rig,parts=Object.values(rig.parts).filter(o=>o.visible),chunks=[],views=[],accessors=[];let size=0;
  const add=(arr,type,bounds,target)=>{const b=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength),n={SCALAR:1,VEC3:3,VEC4:4}[type];views.push({buffer:0,byteOffset:size,byteLength:b.length,...(target?{target}:{})});const a={bufferView:views.length-1,componentType:5126,count:arr.length/n,type};if(bounds){a.min=Array(n).fill(Infinity);a.max=Array(n).fill(-Infinity);for(let i=0;i<arr.length;i++){a.min[i%n]=min(a.min[i%n],arr[i]);a.max[i%n]=max(a.max[i%n],arr[i])}}accessors.push(a);chunks.push(b);size+=b.length;return accessors.length-1};
  const frames=S.doc.dur+1,time=new Float32Array(frames).map((_,i)=>i/60),tracks=parts.map(()=>({t:new Float32Array(frames*3),r:new Float32Array(frames*4),s:new Float32Array(frames*3)})),p=V3(),q=new T.Quaternion(),s=V3(),last=parts.map(()=>new T.Quaternion());
  for(let f=0;f<frames;f++){const pose=S.sample(f);C.apply(rig,pose);rig.root.position.set(pose.move[0],pose.move[1],0);rig.root.updateMatrixWorld(true);parts.forEach((o,i)=>{o.matrixWorld.decompose(p,q,s);if(q.dot(last[i])<0)q.set(-q.x,-q.y,-q.z,-q.w);last[i].copy(q);p.toArray(tracks[i].t,f*3);q.toArray(tracks[i].r,f*4);s.toArray(tracks[i].s,f*3)})}
  const meshes=[],nodes=[],samplers=[],channels=[],input=add(time,'SCALAR',true);
  parts.forEach((o,i)=>{const a=o.geometry.attributes,tr=tracks[i];meshes.push({name:o.name,primitives:[{attributes:{POSITION:add(new Float32Array(a.position.array),'VEC3',true,34962),NORMAL:add(new Float32Array(a.normal.array),'VEC3',false,34962),COLOR_0:add(new Float32Array(a.color.array),'VEC3',false,34962)},material:0}]});
   nodes.push({name:o.name,mesh:i,translation:[...tr.t.slice(0,3)],rotation:[...tr.r.slice(0,4)],scale:[...tr.s.slice(0,3)]});for(const [path,arr,type] of [['translation',tr.t,'VEC3'],['rotation',tr.r,'VEC4'],['scale',tr.s,'VEC3']]){samplers.push({input,output:add(arr,type),interpolation:'LINEAR'});channels.push({sampler:samplers.length-1,target:{node:i,path}})}});
  nodes.push({name:roster[rig.id].name,children:parts.map((_,i)=>i)});
  const head=new TextEncoder().encode(json({asset:{version:'2.0',generator:'SPARK STUDIO'},scene:0,scenes:[{nodes:[nodes.length-1]}],nodes,meshes,materials:[{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.8},doubleSided:true}],animations:[{name:S.doc.name,samplers,channels}],accessors,bufferViews:views,buffers:[{byteLength:size}]})),pad=(4-head.length%4)%4,total=12+8+head.length+pad+8+size,out=new Uint8Array(total),dv=new DataView(out.buffer);
  [0x46546C67,2,total,head.length+pad,0x4E4F534A].forEach((v,i)=>dv.setUint32(i*4,v,true));out.set(head,20);out.fill(32,20+head.length,20+head.length+pad);let at=20+head.length+pad;dv.setUint32(at,size,true);dv.setUint32(at+4,0x004E4942,true);at+=8;for(const c of chunks){out.set(c,at);at+=c.length}return out};
 const V3=()=>new T.Vector3();
 S.exportGlb=S.guard(async()=>download(slug(roster[S.doc.char].name+'-'+S.doc.name)+'.glb',S.glb(),'model/gltf-binary'));
})(Studio);
