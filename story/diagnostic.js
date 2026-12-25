'use strict';
// DIAGNOSTIC DU RENDU. Outil de développement : #renderdebug l'ouvre dans le monde de l'histoire ; sans ce mot dans l'adresse, rien n'est créé.
// suspects() sert aussi aux tests : il relève les faces qui se disputent le même endroit, sans jamais rien supprimer.
const diagnostic=(()=>{
 const T=THREE,{abs,min,max,floor,round,hypot}=Math;
 // Triangles du monde : [positions, couleurs, origine]. Une géométrie répétée n'est lue qu'une fois, dans son propre repère.
 function releve(root,vus){
  const out=[],vues=new Set(),v=new T.Vector3();root.updateMatrixWorld(true);
  root[vus?'traverseVisible':'traverse'](o=>{if(!o.isMesh||o.material.transparent||o.userData.bouge)return;const g=o.geometry,P=g.attributes.position,C=g.attributes.color,G=g.attributes.grain,I=g.index,n=(I||P).count;if(o.isInstancedMesh){if(vues.has(g))return;vues.add(g)}
   for(let i=0;i<n;i+=3){const t=new Float64Array(9);for(let k=0;k<3;k++){v.fromBufferAttribute(P,I?I.getX(i+k):i+k);if(!o.isInstancedMesh)v.applyMatrix4(o.matrixWorld);t[k*3]=v.x;t[k*3+1]=v.y;t[k*3+2]=v.z}
    const a=I?I.getX(i):i,u=[t[3]-t[0],t[4]-t[1],t[5]-t[2]],w=[t[6]-t[0],t[7]-t[1],t[8]-t[2]],N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...N);
    out.push({t,aire:l/2,n:l>1e-9?N.map(x=>x/l):null,c:C?[C.getX(a),C.getY(a),C.getZ(a)]:[1,1,1],m:G?floor(G.getZ(a)+.5):-1,k:G?round((G.getZ(a)-floor(G.getZ(a)+.5))*16):o.material.map?monde.SURFACE_LAYERS.DECAL:monde.SURFACE_LAYERS.DECORATION,o,i:i/3})}});
  return out;
 }
 // Aire commune de deux triangles vus dans le même plan (découpe de l'un par les côtés de l'autre).
 function commun(A,B){
  let q=A;const s=(B[1][0]-B[0][0])*(B[2][1]-B[0][1])-(B[1][1]-B[0][1])*(B[2][0]-B[0][0])>0?1:-1;
  for(let e=0;e<3&&q.length;e++){const a=B[e],b=B[(e+1)%3],d=p=>s*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])),r=[];q.forEach((p,i)=>{const z=q[(i+1)%q.length],x=d(p),y=d(z);if(x>=0)r.push(p);if(x>=0!==y>=0){const k=x/(x-y);r.push([p[0]+(z[0]-p[0])*k,p[1]+(z[1]-p[1])*k])}});q=r}
  let k=0,x=0,y=0;q.forEach((p,i)=>{const z=q[(i+1)%q.length];k+=p[0]*z[1]-p[1]*z[0];x+=p[0]/q.length;y+=p[1]/q.length});return [abs(k)/2,x,y];
 }
 // Faces superposées à moins de tol mètres l'une de l'autre, tournées du même côté, de teintes ou de matières différentes. Rend aussi les faces nulles et les doublons.
 function suspects(root,{tol=.0025,aire=.004,visibles}={}){
  const l=releve(root,visibles),plans=new Map(),out={superposees:[],doublons:0,nulles:0,triangles:l.length,instances:0},PAS=.02,vus=new Set();
  for(const q of l){if(q.aire<1e-7||!q.n){out.nulles++;continue}const [a,b,c]=q.n,d=a*q.t[0]+b*q.t[1]+c*q.t[2];q.d=d;q.x=abs(b)>=abs(a)&&abs(b)>=abs(c)?[0,2]:abs(a)>=abs(c)?[2,1]:[0,1];q.p=[0,3,6].map(k=>[q.t[k+q.x[0]],q.t[k+q.x[1]]]);
   const base=round(a*60)+','+round(b*60)+','+round(c*60)+',',D=floor(d/PAS),x0=floor(min(...q.p.map(p=>p[0]))),x1=floor(max(...q.p.map(p=>p[0]))),y0=floor(min(...q.p.map(p=>p[1]))),y1=floor(max(...q.p.map(p=>p[1])));if((x1-x0)*(y1-y0)>4000)continue;
   const paires=new Set();for(let e=-1;e<2;e++)for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++)for(const r of plans.get(base+(D+e)+','+i+','+j)||[]){if(paires.has(r)||r.k!==q.k)continue;paires.add(r); // deux couches : l'ordre est décidé
     if(r.o.isInstancedMesh!==q.o.isInstancedMesh||q.o.isInstancedMesh&&r.o!==q.o)continue;
     const [s,X,Y]=commun(q.p,r.p);if(s<aire)continue;const w=n=>{const k=q.x,o=3-k[0]-k[1],h=[0,0,0];h[k[0]]=X;h[k[1]]=Y;return (n.d-n.n[k[0]]*X-n.n[k[1]]*Y)/n.n[o]},ecart=abs(w(q)-w(r));if(ecart>tol)continue;
     const meme=hypot(q.c[0]-r.c[0],q.c[1]-r.c[1],q.c[2]-r.c[2])<.03&&q.m===r.m;if(meme){if(s>.98*max(q.aire,r.aire))out.doublons++;continue}
     const o=3-q.x[0]-q.x[1],h=[0,0,0];h[q.x[0]]=X;h[q.x[1]]=Y;h[o]=w(q);out.superposees.push({x:h[0],y:h[1],z:h[2],aire:s,ecart,n:q.n,a:q,b:r})}
   for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const k=base+D+','+i+','+j;let g=plans.get(k);if(!g)plans.set(k,g=[]);g.push(q)}}
  // Instances posées deux fois au même endroit.
  root.traverse(o=>{if(!o.isInstancedMesh)return;const m=o.instanceMatrix.array;for(let i=0;i<o.count;i++){const k=o.geometry.uuid+o.material.uuid+[12,13,14].map(j=>round(m[i*16+j]*50)).join();if(vus.has(k))out.instances++;vus.add(k)}});
  return out;
 }
 // ── Le panneau. Il se branche sur lighting.place, appelé juste avant chaque image du monde, échange les matériaux le temps de l'image et les rend aussitôt.
 function panneau(){
  const VUES=['Normale','Fil de fer','Normales','Profondeur','Repères (UV)','Matières','Couches de surface','Transparents','Morceaux','Détail / silhouette','Instances','Ombres portées'];
  const COUPES={textures:'Textures des matières',ombres:'Ombres',transparents:'Transparences',vent:'Vent',eau:'Animation de l’eau',trame:'Tramage',lod:'Silhouettes lointaines',crt:'Filtre CRT',post:'Post-traitement',images:'Images collées (affiches, plantes)',obstacles:'Effacement des obstacles'};
  const REPERES={distances:'Distances de chargement',camera:'Champ de la caméra (figé en cochant)',soleil:'Boîte des ombres'};
  let vue=0,trouve=null,dernier=0;const off={},rep={},S={...retro.S},echanges=[],G=new T.Group();
  const plat=o=>new T.MeshBasicMaterial({fog:false,toneMapped:false,...o}),teintes=new Map(),teinte=c=>{if(!teintes.has(c))teintes.set(c,plat({color:c}));return teintes.get(c)};
  // Un matériau qui montre une donnée de la facette plutôt que sa couleur.
  const montre=(cle,tete,corps)=>{const m=plat({side:T.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 grain;varying vec3 vD;varying vec3 vE;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+tete);s.fragmentShader='varying vec3 vD;varying vec3 vE;\nvec3 teinte(float h){return .5+.5*cos(6.2832*(h*.381966+vec3(0.,.33,.67)));}\n'+s.fragmentShader.replace('#include <opaque_fragment>',corps+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'diag-'+cle;return m};
  const grain='vD=grain;vE=vec3(uv,0.);',GLOBAL={1:plat({color:0x9adcf2,wireframe:true}),2:new T.MeshNormalMaterial({flatShading:true}),3:montre('z','vD=vec3(-mvPosition.z);','outgoingLight=vec3(1.-log2(1.+vD.x)/9.);'),4:montre('uv',grain,'outgoingLight=vec3(fract(abs(vD.xy)+vE.xy*16.),.4);'),
   5:montre('mat',grain,'outgoingLight=teinte(floor(vD.z+.5));'),6:montre('couche',grain,'outgoingLight=teinte(1.+floor(fract(vD.z+1.e-3)*16.+.4));')};
  const change=(o,m)=>{echanges.push([o,o.material]);o.material=m};
  const parObjet={7:o=>o.material.transparent?0xff3040:o.material.alphaTest?0xffb020:0x404858,10:o=>o.isInstancedMesh?0xc060ff:0x404858,11:o=>o.castShadow?o.receiveShadow?0xffd040:0xff6030:o.receiveShadow?0x4090d0:0x303848};
  const place=lighting.place;
  lighting.place=function(...a){
   const r=place.apply(this,a),L=recit.L;if(!L)return r;const tuiles=L.def.vaste?[...hikari.all[L.id].tiles.values()]:[];
   if(off.ombres)sun.castShadow=false;if(off.obstacles)monde.coupe.value.w=0;monde.vent.arret=!!off.vent;monde.houle.arret=!!off.eau;matieres.uMat.value=off.textures?gris:matieres.tex;
   Object.assign(retro.S,S,off.trame&&{dither:0},off.crt&&{crt:0},off.post&&{crt:0,dither:0,depth:3,snap:0,quality:0});
   const caches=[],cache=o=>{if(o.visible){o.visible=false;caches.push(o)}};if(off.lod)for(const q of tuiles)if(q.loin)cache(q.loin);
   if(off.transparents||off.images)world.traverse(o=>{const m=o.material;if(m&&(off.transparents&&m.transparent||off.images&&m.map&&m.map===art.tex('planche')))cache(o)});
   if(vue===8||vue===9){L.root.traverse(o=>o.isMesh&&change(o,teinte(0x404858)));let i=0;for(const q of tuiles){const c=new T.Color().setHSL(i++*.381966%1,.7,.55).getHex();for(const p of q.parts)p.root?.traverse(o=>{if(o.isMesh)o.material=teinte(vue===8?c:hikari.enFondu(q)?0xffa030:0x40d070)});q.loin?.traverse(o=>{if(o.isMesh)o.material=teinte(vue===8?c:hikari.enFondu(q)?0xffa030:0x4080ff)})}
    if(!tuiles.length)for(const p of L.built){const c=new T.Color().setHSL(i++*.381966%1,.7,.55).getHex();p.root.traverse(o=>{if(o.isMesh)o.material=teinte(c)})}}
   else if(parObjet[vue])world.traverse(o=>o.isMesh&&change(o,teinte(parObjet[vue](o))));
   else world.overrideMaterial=GLOBAL[vue]||null;
   reperes(L);world.add(G);G.visible=true;infos(L,tuiles);
   // L'image est dessinée dans la même tâche : tout est rendu avant que le jeu ne reprenne la main.
   queueMicrotask(()=>{for(const [o,m] of echanges.splice(0))o.material=m;for(const o of caches)o.visible=true;world.overrideMaterial=null;G.visible=false;Object.assign(retro.S,S)});return r};
  const gris=(({depth:n})=>{const t=new T.DataArrayTexture(new Uint8Array(4*n).fill(128),1,1,n);t.needsUpdate=true;return t})(matieres.tex.image);
  const cercle=(r,c)=>new T.LineLoop(new T.BufferGeometry().setFromPoints([...Array(96)].map((_,i)=>new T.Vector3(r*Math.cos(i/48*Math.PI),0,r*Math.sin(i/48*Math.PI)))),new T.LineBasicMaterial({color:c,depthTest:false,fog:false}));
  const pres=cercle(hikari.PRES,0x40ff80),loin=cercle(hikari.LOIN,0xff5040);let champ=null,boite=null;G.add(pres,loin);
  function reperes(L){
   pres.visible=loin.visible=!!rep.distances;for(const c of [pres,loin])c.position.set(recit.hero.x,recit.hero.y+.5,recit.hero.z);
   if(rep.camera&&!champ){const c=monde.lens.clone();c.far=80;c.updateProjectionMatrix();c.updateMatrixWorld();champ=new T.CameraHelper(c);G.add(champ)}if(!rep.camera&&champ){G.remove(champ);champ.dispose();champ=null}
   if(!!rep.soleil!==!!boite){if(boite){G.remove(boite);boite.dispose();boite=null}else G.add(boite=new T.CameraHelper(sun.shadow.camera))}boite?.update();if(trouve)trouve.visible=true}
  // Relevé : rien n'est supprimé, chaque endroit reçoit un repère rouge et une ligne ; un clic y mène.
  function chercher(){
   const L=recit.L;if(!L)return;const t=performance.now(),r=suspects(L.root,{visibles:true}),l=r.superposees.sort((a,b)=>b.aire-a.aire);if(trouve){G.remove(trouve);trouve.geometry.dispose();trouve.material.dispose()}
   trouve=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(l.flatMap(q=>[q.x,q.y+.05,q.z]),3)),new T.PointsMaterial({color:0xff2030,size:7,sizeAttenuation:false,depthTest:false,fog:false}));G.add(trouve);
   const racines=new Set([...L.built].map(p=>p.root)),restes=L.root.children.filter(o=>o.isGroup&&!racines.has(o)).length;
   liste.replaceChildren(ligne(`${r.triangles} triangles · ${l.length} superpositions (${l.reduce((s,q)=>s+q.aire,0).toFixed(1)} m²) · ${r.doublons} doublons · ${r.nulles} nuls · ${r.instances} instances au même endroit · ${restes} groupes permanents · ${(performance.now()-t|0)/1000} s`),
    ...l.slice(0,14).map(q=>{const b=document.createElement('button');b.textContent=`${q.aire.toFixed(2)} m² à ${[q.x,q.y,q.z].map(v=>v.toFixed(1)).join(', ')} (${(q.ecart*1000).toFixed(1)} mm)`;b.onclick=()=>{const h=recit.hero;h.x=q.x;h.z=q.z+3;h.y=L.ground(h.x,h.z);h.net=true};return b}));console.table(l.slice(0,60).map(({x,y,z,aire,ecart})=>({x,y,z,aire,ecart})))}
  const boiteUI=document.createElement('div'),ligne=t=>Object.assign(document.createElement('div'),{textContent:t}),info=ligne(''),liste=ligne('');
  boiteUI.id='renderdebug';boiteUI.style.cssText='position:fixed;right:8px;top:8px;z-index:9999;width:290px;max-height:96vh;overflow:auto;background:#101828e8;color:#e8f0ff;font:12px/1.5 system-ui;padding:10px;border-radius:6px;user-select:text';
  // Le jeu lit clavier et souris sur la fenêtre : ce qui se passe dans le panneau y reste.
  for(const e of ['pointerdown','mousedown','mouseup','click','wheel','keydown','touchstart'])boiteUI.addEventListener(e,v=>v.stopPropagation());
  const choix=document.createElement('select');choix.setAttribute('aria-label','Vue');VUES.forEach((v,i)=>choix.add(new Option(v,i)));choix.onchange=()=>{vue=+choix.value;choix.blur()};
  const case_=(o,k,t,inverse)=>{const l=document.createElement('label'),c=document.createElement('input');l.style.display='block';c.type='checkbox';c.checked=!!inverse;c.onchange=()=>{o[k]=inverse?!c.checked:c.checked;c.blur()};l.append(c,' '+t);return l};
  const bouton=document.createElement('button');bouton.textContent='Chercher les faces suspectes';bouton.onclick=chercher;
  boiteUI.append(choix,info,...Object.entries(COUPES).map(([k,t])=>case_(off,k,t,true)),ligne('— Repères'),...Object.entries(REPERES).map(([k,t])=>case_(rep,k,t)),bouton,liste);document.body.append(boiteUI);
  function infos(L,tuiles){const t=performance.now();if(t-dernier<300)return;dernier=t;const c=monde.lens,h=recit.hero,i=renderer.info;info.textContent=`${L.id} ${h.x.toFixed(1)}, ${h.y.toFixed(1)}, ${h.z.toFixed(1)} · caméra ${c.near.toFixed(2)} à ${c.far} · ${i.programs.length} programmes, ${i.memory.geometries} géométries · morceaux ${L.built.size}/${L.def.morceaux.length} · tuiles en détail ${tuiles.filter(q=>q.vue).length}/${tuiles.length} · charge < ${hikari.PRES}, rend > ${hikari.LOIN}`}
 }
 if(typeof location!=='undefined'&&location.hash==='#renderdebug')addEventListener('load',panneau);
 return {suspects,releve};
})();
