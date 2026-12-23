'use strict';
// SPARK STUDIO, bibliothèque : toutes les animations en miniatures, poses gardées, comparaison, transfert, références image et vidéo.
(S=>{
 const C=sparkClips,M=sparkMods,T=THREE,V=C.V,{min,max,round,abs,PI}=Math,clamp=S.clamp,{el,btn,section,slider,check,choice}=S;
 // Portrait d'un athlète, rendu une fois puis recopié. Fait hors de l'image en cours.
 S.portrait=(id,cv)=>{S.later(()=>{const p=getPortrait(id);cv.getContext('2d').drawImage(p,0,0,cv.width,cv.height)},!portraits[id])};
 const jobs=[];S.later=(fn,heavy)=>heavy?jobs.push(fn):fn();S.oneJob=()=>{const j=jobs.shift();if(j)try{j()}catch(e){console.warn(e)}return !!j};
 // Mannequin de miniature : les membres en traits épais, vus de profil comme en combat.
 const figure=S.figure=(g,p,d,x,y,k,near='#ffb067',far='#a8693a')=>{
  const P=C.points(p,d),h=d.height,at=n=>[x+(P[n].x*h+p.move[0])*k,y-(P[n].y*h+p.move[1])*k],line=(a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w*k;g.beginPath();g.moveTo(...at(a));g.lineTo(...at(b));g.stroke()};g.lineCap='round';
  for(const [s,c] of [['L',far],['',null],['R',near]]){if(!s){line('hips','torso',.3,near);g.fillStyle=near;const [u,v]=at('head');g.beginPath();g.arc(u,v,.17*h*k,0,7);g.fill();continue}for(const l of ['leg','arm']){line(l+s+'.s',l+s+'.k',l==='leg'?.17:.12,c);line(l+s+'.k',l+s+'.e',l==='leg'?.13:.1,c)}}
  for(const b of ['ball','club'])if(P[b]){const [u,v]=at(b);g.fillStyle='#f2ead9';g.beginPath();g.arc(u,v,.1*k,0,7);g.fill()}
 };
 const cards=new Map();let sheet=null;
 const quick=(char,slot)=>S.applied.get(M.slotKey(char,slot))||S.source(char,slot);
 // Fenêtre par-dessus l'éditeur. Échap ou un clic à côté la ferme.
 const open=S.dialog=(title,...body)=>{S.closeDialog();const from=document.activeElement,box=el('div.dialog',{role:'dialog','aria-modal':'true','aria-label':title},el('header',{},el('h2',{},title),btn('','×',()=>S.closeDialog(),{tip:'Fermer',cls:'close'})),el('div.scroll',{},body));sheet=el('div.veil',{onpointerdown:e=>{if(e.target===sheet)S.closeDialog()}},box);sheet.from=from;S.ui.root.append(sheet);box.querySelector('input,select,button:not(.close)')?.focus();return box};
 S.closeDialog=()=>{if(!sheet)return false;const f=sheet.from;sheet.remove();sheet=null;cards.clear();f?.isConnected&&f.focus?.();return true};S.dialogOpen=()=>!!sheet;
 let libChar=null,libText='';
 S.library=()=>{libChar=S.doc.char;const grid=el('div.lib'),fill=()=>{
   cards.clear();const words=libText.toLowerCase(),groups=new Map(),add=(cat,o)=>{if(words&&!(o.name+' '+cat).toLowerCase().includes(words))return;if(!groups.has(cat))groups.set(cat,[]);groups.get(cat).push(o)};
   for(const a of S.drafts.values())if(a.char===libChar&&!a.slot)add('Mes animations',{name:a.name,anim:()=>a,open:()=>S.load(S.copy(a)),own:a});
   for(const [k,name,cat] of M.slotsOf(libChar))add(cat,{name,slot:k,anim:()=>quick(libChar,k),open:()=>S.openSlot(libChar,k)});
   grid.replaceChildren(...[...groups].map(([cat,l])=>el('section',{},el('h3',{},cat),el('div.libgrid',{},l.map(o=>{const cv=el('canvas',{width:220,height:170});cards.set(cv,o);
    return el('div.libcard',{},el('button.open',{type:'button',onclick:()=>{S.closeDialog();o.open()},'aria-label':'Ouvrir '+o.name},cv,el('b',{},o.name)),el('div.row',{},btn('copy','',()=>{S.closeDialog();S.variant(S.copy(o.anim()))},{tip:'Dupliquer en variante'}),btn('eye','',()=>{S.compare=S.copy(o.anim());S.closeDialog();S.say('Comparaison affichée à gauche. Échap pour la fermer.')},{tip:'Comparer avec l’animation ouverte'}),btn('swap','',()=>{const a=S.copy(o.anim());S.transferDialog(a)},{tip:'Transférer à un autre personnage'}),o.own?btn('trash','',()=>S.confirm('Supprimer « '+o.name+' » de ce navigateur ?',()=>S.dropDraft(o.own.uid)),{tip:'Supprimer'}):S.applied.has(M.slotKey(libChar,o.slot))?btn('reset','',()=>{S.closeDialog();S.restoreSlot(libChar,o.slot)},{tip:'Rendre l’original au jeu'}):null))}))))) ;
  };
  open('Bibliothèque d’animations',el('div.row.filters',{},choice('Personnage',roster.map(f=>[f.id,f.name]),()=>libChar,v=>{libChar=+v;fill()},{quiet:true}),el('input.grow',{type:'search',placeholder:'Chercher : saut, smash, victoire…','aria-label':'Chercher une animation',value:libText,oninput:e=>{libText=e.target.value;fill()}})),grid);fill();
 };
 // Miniatures : une animation relevée par image, puis toutes jouent en même temps.
 S.drawCards=time=>{
  if(!cards.size)return;let baked=false;
  for(const [cv,o] of cards){if(!cv.isConnected)continue;const r=cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;if(!o.ready){if(baked)continue;baked=true;try{o.ready=o.anim()}catch(e){o.ready=null;cards.delete(cv);console.warn(e);continue}}
   const a=o.ready,g=cv.getContext('2d'),f=(time*60)%(a.dur+(a.loop?0:24));g.fillStyle='#17181c';g.fillRect(0,0,220,170);g.fillStyle='#2b2e36';g.fillRect(0,146,220,2);const p=C.sample(a,min(a.dur,f));if(a.attack&&f>=a.attack.prep&&f<a.attack.prep+a.attack.active){g.fillStyle='#ff5050';g.fillRect(0,164,220,6)}figure(g,{...p,move:[0,max(0,p.move[1])]},a.dims,110,146,50)}
 };
 // ── Ouvrir, dupliquer, transférer.
 S.openSlot=(char,slot)=>{const key=M.slotKey(char,slot),draft=[...S.drafts.values()].filter(a=>a.char===char&&a.slot===slot).sort((a,b)=>(b.at||0)-(a.at||0))[0];S.load(draft?S.copy(draft):S.make(char,slot));if(draft)S.say('Ton brouillon de cette animation est rouvert.')};
 S.variant=a=>{a.uid=M.newId();a.name+=' · variante';S.load(a);S.save();S.say('Variante créée : l’animation de départ n’est pas touchée.')};
 S.transfer=(a,char,slot)=>{
  const src=S.source(char,'idle'),frames=[...new Set([0,...S.frames(a),a.dur])].sort((x,y)=>x-y),rest=C.sample(src,0),curves=new Map((a.tracks.hips||[]).map(k=>[k.f,k.c]));
  const poses=[];for(const f of frames){const p=C.adapt(C.sample(a,f),a.dims,src.dims);for(const k of ['ball','club']){if(!src.base[k])delete p[k];else if(!p[k])p[k]=[p.armR[0],p.armR[1]+.1,p.armR[2],...rest[k].slice(3)]}poses[f]=p}
  const t=C.fromPoses(poses,frames,src.dims);for(const k in t.tracks)for(const o of t.tracks[k])o.c=curves.get(o.f)||'naturel';t.tracks.move=S.copy(a.tracks.move||[]);
  const attack=slot&&M.isAttack(char,slot)?{...M.attackOf(char,slot),...(a.attack?{prep:a.attack.prep,active:a.attack.active,recovery:a.attack.recovery}:{})}:null;
  return M.cleanAnim({...a,uid:M.newId(),char,slot,name:a.name+' → '+roster[char].name,...t,fk:{},attack,boxes:attack?a.boxes:[],fx:a.fx});
 };
 S.transferDialog=a=>{let to=(a.char+1)%roster.length,slot=a.slot||'';const slots=()=>[['','Animation libre'],...M.slotsOf(to).map(([k,n])=>[k,n])],body=el('div'),fill=()=>{if(!slots().some(([k])=>k===slot))slot='';body.replaceChildren(choice('Vers',roster.filter(f=>f.id!==a.char).map(f=>[f.id,f.name]),()=>to,v=>{to=+v;fill()},{quiet:true}),choice('Commande',slots(),()=>slot,v=>{slot=v},{quiet:true}),el('p.hint',{},'Les membres prennent les longueurs du nouveau corps et les pieds posés restent au sol.'),btn('swap','Transférer',S.guard(()=>{const b=S.transfer(a,to,slot||null);S.closeDialog();S.load(b);S.save()}),{cls:'primary wide'}))};open('Transférer « '+a.name+' »',body);fill()};
 S.newAnim=()=>{let name='Nouvelle animation',slot='';open('Nouvelle animation',S.input('Nom',()=>name,v=>{name=v},'Nom'),choice('Commande du jeu (facultatif)',[['','Aucune pour l’instant'],...S.slotList()],()=>slot,v=>{slot=v},{quiet:true}),el('p.hint',{},'Elle part de la position de garde. Tu pourras choisir la commande plus tard, dans ATTACK.'),btn('plus','Créer',()=>{const a=S.create(S.doc.char,slot||null,name);S.closeDialog();S.load(a);S.save();S.setMode('pose')},{cls:'primary wide'}))};
 S.confirm=(text,fn)=>open('Confirmer',el('p',{},text),el('div.grid2',{},btn('','Annuler',()=>S.closeDialog()),btn('','Oui',()=>{S.closeDialog();fn()},{cls:'primary'})));
 // ── Poses gardées, valables pour tous les personnages.
 S.keepPose=()=>{let name='Pose '+(S.poses.length+1);open('Garder cette pose',S.input('Nom',()=>name,v=>{name=v},'Nom'),btn('save','Garder',()=>{S.poses.push({name,pose:S.copy(S.pose),dims:S.copy(S.rig.dims)});S.bank('poses',S.poses);S.closeDialog();S.say('Pose gardée.');S.dirty('right')},{cls:'primary wide'}))};
 S.usePose=p=>{const was=S.clip;S.clip=p;S.ops.pastePose();S.clip=was};S.dropPose=i=>{S.poses.splice(i,1);S.bank('poses',S.poses);S.dirty('right')};
 // ── Références. Rien ne quitte l'ordinateur : l'image ou la vidéo est lue sur place.
 const plane=new T.PlaneGeometry(1,1);
 const setup=async r=>{
  r.url=URL.createObjectURL(r.blob);const video=r.blob.type.startsWith('video/'),src=video?document.createElement('video'):new Image();
  await new Promise((ok,no)=>{src.onerror=()=>no(Error('Ce navigateur ne sait pas lire ce fichier.'));if(video){src.muted=src.playsInline=true;src.preload='auto';src.onloadeddata=ok}else src.onload=ok;src.src=r.url});
  const w=video?src.videoWidth:src.naturalWidth,h=video?src.videoHeight:src.naturalHeight;if(!w||!h)throw Error('Image vide ou illisible.');
  // Film enregistré par un navigateur : sa durée n'est connue qu'une fois lu jusqu'au bout.
  if(video&&src.duration===Infinity)await new Promise(ok=>{const end=()=>{clearTimeout(late);src.ondurationchange=null;src.currentTime=0;ok()},late=setTimeout(end,3000);src.ondurationchange=()=>src.duration<1e6&&end();src.currentTime=1e7});
  if(video){if(!(src.duration<1e6))throw Error('Durée de cette vidéo illisible.');r.video=src;r.out??=src.duration}const tex=video?new T.VideoTexture(src):new T.Texture(src);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;r.ratio=w/h;
  r.mesh=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));world.add(r.mesh);S.refs.push(r);
 };
 const shut=r=>{world.remove(r.mesh);r.mesh.material.map.dispose();r.mesh.material.dispose();URL.revokeObjectURL(r.url)};
 const keep=()=>S.bank('refs',S.refs.map(({mesh,video,url,...r})=>r));S.loadRefs=async list=>{for(const r of list||[])try{await setup(r)}catch(e){console.warn(e)}};
 S.addRef=S.guard(async file=>{
  if(!/^(image\/(png|jpeg|webp)|video\/)/.test(file.type))throw Error('Choisis une image PNG, JPG ou WebP, ou une vidéo.');if(file.size>300e6)throw Error('Fichier trop lourd (300 Mo au plus).');
  await setup({blob:file,name:file.name||'Image collée',x:S.refs.length?-1.6:0,y:0,size:2.6,rot:0,crop:[0,0,0,0],alpha:.55,on:true,above:false,locked:false,ratio:1,in:0,offset:0,rate:1,fps:30,sync:true});S.ref=S.refs.length-1;keep();S.refPanel()});
 S.pickFile=(accept,fn)=>{const i=el('input',{type:'file',accept,onchange:()=>i.files[0]&&fn(i.files[0])});i.click()};
 S.refPanel=()=>{
  const body=el('div'),fill=()=>{const r=S.refs[S.ref],set=(k)=>v=>{r[k]=v},num=(n,k,lo,hi,s,o)=>quiet(slider(n,()=>r[k],set(k),lo,hi,s,o)),quiet=o=>{for(const i of o.querySelectorAll('input'))i.addEventListener('change',keep);return o},crop=(n,i)=>quiet(slider(n,()=>r.crop[i],v=>r.crop[i]=v,0,.9)),tick=(n,k,tip)=>check(n,()=>r[k],v=>{r[k]=v;keep();fill()},{quiet:true,tip});
   body.replaceChildren(...[el('div.row',{},btn('image','Ajouter une image ou une vidéo',()=>S.pickFile('image/png,image/jpeg,image/webp,video/*',S.addRef),{cls:'primary wide'})),el('p.hint',{},'Tu peux aussi la glisser dans la vue ou la coller avec Ctrl+V.'),
    el('div.chips',{},S.refs.map((q,i)=>el('span.chip',{},el('button',{type:'button','aria-pressed':String(i===S.ref),onclick:()=>{S.ref=i;fill()}},q.name),el('button',{type:'button','aria-label':'Retirer '+q.name,onclick:()=>{shut(q);S.refs.splice(i,1);S.ref=min(S.ref,S.refs.length-1);keep();fill()}},'×')))),
    ...(r?[tick('Visible','on'),tick('Devant le personnage','above'),tick('Verrouillée','locked','Ne bouge plus quand on clique dessus'),num('Opacité','alpha',.05,1),num('Taille','size',.2,12),num('Rotation','rot',-180,180,1,{unit:'°'}),num('Avant / arrière','x',-8,8),num('Hauteur','y',-5,5),btn('swap','Placer à côté du personnage',()=>{r.x=-(r.size*r.ratio/2+.9);r.y=0;keep();fill()},{cls:'wide'}),section('Recadrer',crop('Gauche',0),crop('Haut',1),crop('Droite',2),crop('Bas',3)),
     r.video?section('Vidéo',tick('Suivre la timeline','sync'),num('Début','in',0,r.video.duration,.01,{unit:'s'}),num('Fin','out',0,r.video.duration,.01,{unit:'s'}),num('Décalage','offset',-600,600,1,{unit:'im.'}),num('Vitesse','rate',.05,4),num('Images par seconde du film','fps',1,120,1),el('div.grid2',{},btn('prev','Image −',()=>step(r,-1)),btn('next','Image +',()=>step(r,1)),btn('play','Lire / pause',()=>{r.sync=false;r.video.paused?r.video.play():r.video.pause();fill()}),btn('key','Caler ici',()=>{r.offset=round((r.video.currentTime-r.in)*60/r.rate-S.frame);r.sync=true;keep();fill()},{tip:'L’image affichée correspond à l’image courante de la timeline'}))):null]:[])].flat().filter(Boolean))};
  open('Références',body).classList.add('side');fill();
 };
 const step=(r,d)=>{r.sync=false;r.video.pause();r.video.currentTime=clamp(r.video.currentTime+d/r.fps,0,r.video.duration)};
 S.syncRefs=()=>{for(const r of S.refs){const v=r.video;if(!v||!r.on)continue;v.playbackRate=clamp(r.rate,.07,4);if(!r.sync){if(v.currentTime>=r.out||v.currentTime<r.in-.05)v.currentTime=r.in;continue}const t=clamp(r.in+(S.frame+r.offset)/60*r.rate,r.in,max(r.in,r.out-.001)),at=(Math.floor(t*r.fps+.001)+.5)/r.fps;if(!v.paused)v.pause();if(!v.seeking&&abs(v.currentTime-at)>.4/r.fps)v.currentTime=min(at,v.duration)}};
 // Déplacer une référence directement, tant que sa fenêtre est ouverte et qu'elle n'est pas verrouillée.
 S.pressRef=(x,y)=>{if(!sheet?.querySelector('.side'))return null;const r=S.refs[S.ref];if(!r||r.locked||!r.on)return null;const k=1/S.scaleAt(V(0,1,0)),x0=r.x,y0=r.y;return {move:(X,Y)=>{r.x=+(x0+(X-x)*k).toFixed(3);r.y=+(y0-(Y-y)*k).toFixed(3)},end:keep,cancel:()=>{r.x=x0;r.y=y0}}};
})(Studio);
