'use strict';
// ÉCLAIRAGE. Chaque terrain a un profil : un environnement HDR (hdri.js) qui éclaire toute la scène, et quatre lumières dessinées
// par-dessus (principale, remplissage, contour, rebond du sol). Le décor peint reste ce qu'on voit : il ne sert pas d'éclairage.
// Quatre niveaux (Options › Graphismes › Éclairage) : RETRO, l'image d'origine ; CLASSIC, lumières de couleur et ombres rondes ;
// ENHANCED, HDRI, ombres portées, occlusion et halo ; ULTRA, les mêmes en plus fin, avec plus de lumières Spark.
const lighting=(()=>{
 const T=THREE,KEY='hors-cadre-lumiere',{sin,cos,PI,min,max,atan2,round,hypot}=Math,D=PI/180;
 const TONES=['Aucun','ACES','AgX','Neutre'];
 // Réglages d'un profil : clé, libellé, [min, max, pas], 'couleur' ou liste. L'éditeur #lighting s'en sert tel quel.
 const FIELDS=[
  ['hdri','HDRI',()=>Object.keys(hdriSpecs)],['env','Intensité HDRI',[0,1.5,.01]],['rot','Rotation HDRI (°)',[-180,180,1]],['ev','Exposition environnement (EV)',[-2,2,.05]],
  ['back','Luminosité du décor',[0,1.5,.01]],['backC','Teinte du décor','couleur'],['blur','Flou du décor',[0,1,.01]],
  ['az','Soleil : direction (°)',[-180,180,1]],['el','Soleil : hauteur (°)',[5,88,1]],['keyC','Soleil : couleur','couleur'],['key','Principale',[0,7,.05]],
  ['fillC','Remplissage : couleur','couleur'],['fill','Remplissage',[0,4,.05]],['rimC','Contour : couleur','couleur'],['rim','Contour',[0,8,.05]],['raz','Contour : direction (°)',[-180,180,1]],
  ['edge','Liseré des silhouettes',[0,1.5,.01]],['lift','Lisibilité des combattants',[0,.4,.01]],['amb','Lumière ambiante',[0,2,.01]],['bounceC','Rebond du sol : couleur','couleur'],['bounce','Rebond du sol',[0,3,.05]],
  ['shadow','Ombres : force',[0,1,.01]],['soft','Ombres : douceur',[0,6,.1]],['ao','Occlusion ambiante',[0,1.5,.01]],
  ['rough','Rugosité ×',[.3,1.6,.01]],['metal','Métal +',[0,1,.01]],['floor','Clarté du sol',[.3,1.6,.01]],['floorRough','Rugosité du sol',[.05,1,.01]],
  ['expo','Exposition',[.4,2,.01]],['tone','Tone mapping',()=>TONES],['bloom','Bloom',[0,1.5,.01]],['contrast','Contraste',[.7,1.4,.01]],['sat','Saturation',[0,1.6,.01]],['temp','Température',[-1,1,.01]],['vig','Vignettage',[0,.8,.01]]
 ];
 const BASE={env:.35,rot:0,ev:0,back:1,backC:'#ffffff',blur:0,az:-40,el:46,keyC:'#fff0d8',key:3.2,fillC:'#7a90ff',fill:.6,rimC:'#ffc080',rim:2.8,raz:158,edge:.22,lift:.05,amb:.05,bounceC:'#ffd0b0',bounce:.3,
  shadow:.85,soft:2,ao:.7,rough:1,metal:0,floor:1,floorRough:.75,expo:1,tone:3,bloom:.4,contrast:1.08,sat:1.08,temp:0,vig:.12};
 // Un profil par terrain, écrit en écarts à BASE. Nouveau terrain : une ligne ici, une dans hdriSpecs, puis node hdri/generer.mjs.
 const PROFILES={
  toit:{az:62,el:34,keyC:'#ffd6a4',key:4.4,env:.32,back:.94,fillC:'#b9a8e8',fill:.9,contrast:1.14,sat:1,rimC:'#ffd27a',rim:3.5,raz:150,bounceC:'#ff9a70',bounce:.25,edge:.12,temp:.04},
  cour:{az:-42,el:44,keyC:'#fff0c4',fillC:'#58b4e0',fill:.8,rimC:'#ffd890',rim:3,bounceC:'#ffc070',bounce:.5,floorRough:.55},
  finale:{az:36,el:40,keyC:'#ffcdb8',key:2.6,fillC:'#4a5cff',fill:1.3,rimC:'#62ecff',rim:4.4,raz:-150,edge:.5,lift:.09,bounceC:'#7a50ff',bounce:.5,floorRough:.35,bloom:.6},
  stade:{az:-38,el:48,keyC:'#f2f7ff',key:3.3,fillC:'#3a6cff',fill:1,rimC:'#d4e6ff',rim:4.2,bounceC:'#4fd060',bounce:.4,edge:.34,back:.82,temp:-.1,contrast:1.08,lift:.12},
  salle:{az:-24,el:54,keyC:'#ffeacc',key:3.6,fillC:'#7c48ff',fill:.9,rimC:'#ff9a44',rim:3.8,bounceC:'#ffa860',bounce:.8,floorRough:.3,back:.85,temp:.08,contrast:1.1,edge:.3,lift:.06},
  chantier:{az:-64,el:28,keyC:'#ff8a74',key:3.3,fillC:'#4f8cff',fill:2.4,rimC:'#58b0ff',rim:4.4,raz:140,bounceC:'#6a50a0',bounce:.4,back:.42,backC:'#a8a0ff',floorRough:.38,edge:.45,lift:.16,env:.42,bloom:.35,contrast:1.12,vig:.25,shadow:1},
  ring:{az:14,el:70,keyC:'#fff0d8',key:3.68,fillC:'#3450e0',fill:.7,rimC:'#a4c8ff',rim:5.2,raz:-160,bounceC:'#3060ff',bounce:.6,back:.5,edge:.7,lift:.18,env:.34,floor:.85,floorRough:.6,contrast:1.12,vig:.28,shadow:1,bloom:.5},
  plage:{az:-42,el:54,keyC:'#fff0c0',key:3.7,fillC:'#30d0e0',fill:1,rimC:'#fff0c0',rim:3,bounceC:'#ffdc90',bounce:1.2,sat:1.16,temp:.08,floorRough:.95,shadow:1,soft:1},
  tennis:{az:46,el:40,keyC:'#ffe2a8',key:3.6,fillC:'#6aa6ff',fill:.8,rimC:'#fff0c8',rim:3.2,raz:-155,bounceC:'#58c890',bounce:.6,shadow:1,soft:.6,floorRough:.5,temp:.06},
  skate:{az:56,el:26,keyC:'#ffb898',key:3.4,fillC:'#9a5cff',fill:1.1,rimC:'#ff58b4',rim:4.2,raz:-150,edge:.4,bounceC:'#c07aa0',bounce:.4,floorRough:.5},
  glace:{az:-24,el:56,keyC:'#f0f8ff',key:3.1,fillC:'#3a7cff',fill:1,rimC:'#a8dcff',rim:4,bounceC:'#b8e4ff',bounce:1.2,floorRough:.16,temp:-.16,edge:.36,back:.85},
  octogone:{az:18,el:66,keyC:'#fff2e4',key:4.2,fillC:'#a05868',fill:.6,rimC:'#ff8a6a',rim:4.4,bounceC:'#ffe0c8',bounce:.5,back:.6,edge:.55,lift:.09,contrast:1.1,vig:.24,shadow:1},
  tatami:{az:-52,el:34,keyC:'#ffdc9c',key:3.1,fillC:'#8a70c0',fill:.6,rimC:'#ffcc80',rim:3.2,bounceC:'#e0c060',bounce:.8,temp:.1,floorRough:.7},
  roda:{az:-38,el:34,keyC:'#ffbe66',key:3.3,fillC:'#3a68e0',fill:1.2,rimC:'#ffb040',rim:4.2,raz:140,bounceC:'#e09050',bounce:.7,edge:.4,lift:.08,contrast:1.08},
  piscine:{az:-34,el:56,keyC:'#f8fdff',key:3.2,fillC:'#30c8f0',fill:1,rimC:'#e0faff',rim:3.2,bounceC:'#30e0ff',bounce:1.5,floorRough:.24,temp:-.08},
  parkour:{az:60,el:26,keyC:'#ffb48c',key:3.4,fillC:'#5048e0',fill:1.5,rimC:'#ffa878',rim:4.8,raz:-148,bounceC:'#a05080',bounce:.4,edge:.45,lift:.08},
  trampo:{az:-34,el:54,keyC:'#fff0d4',key:3.1,fillC:'#7a90d0',fill:.6,rimC:'#e8f0ff',rim:3,bounceC:'#ffa860',bounce:.8},
  omega:{az:-34,el:50,keyC:'#e6fff8',key:3.3,fillC:'#ff4456',fill:1.1,rimC:'#58ffe6',rim:4.4,raz:150,bounceC:'#1fc0ae',bounce:.5,edge:.42,lift:.14,back:.8,floorRough:.4,contrast:1.1,vig:.26,shadow:1,bloom:.55},
  // Mode histoire : trois heures du jour, deux intérieurs, l'espace mental du test.
  // Ses quatre arènes (story/arenes.js).
  parc:{hdri:'plage',az:34,el:46,keyC:'#fff0cc',key:3.5,fillC:'#6ab0ff',fill:.9,rimC:'#fff2d0',rim:2.6,bounceC:'#c8d890',bounce:.8,shadow:.8,env:.5,sat:1.02,contrast:1.04,edge:.15,lift:.02,expo:.84,floor:.82,back:.8},
  marche:{hdri:'plage',az:-32,el:44,keyC:'#ffeac0',key:3.4,fillC:'#7ab4ff',fill:.9,rimC:'#fff2d0',rim:2.6,bounceC:'#e8c8a0',bounce:.8,shadow:.8,env:.5,sat:1.02,contrast:1.04,edge:.15,lift:.02,expo:.84,floor:.82,back:.8},
  riviere:{hdri:'plage',az:40,el:38,keyC:'#ffe8c0',key:3.4,fillC:'#5aa8ff',fill:1,rimC:'#e8f8ff',rim:3,bounceC:'#7ac8e0',bounce:.9,shadow:.8,env:.55,sat:1.02,contrast:1.04,edge:.15,lift:.02,expo:.84,floor:.82,back:.8},
  essai:{hdri:'salle',az:-24,el:56,keyC:'#f4ffff',key:2.8,fillC:'#6ad8e8',fill:1,rimC:'#9af4ff',rim:3.2,raz:150,bounceC:'#bfe0e4',bounce:.8,shadow:.7,env:.36,sat:1.02,expo:.86,floor:.82,vig:.24},
  aube:{hdri:'cour',az:62,el:20,keyC:'#ffc58a',key:3.1,fillC:'#7a86e0',fill:1,rimC:'#ffb070',rim:3,raz:150,bounceC:'#d8a890',bounce:.7,temp:.12,edge:.3,shadow:.85,soft:1.6,env:.5,sat:1.1},
  matin:{hdri:'plage',az:38,el:48,keyC:'#ffe9c0',key:3.2,fillC:'#5a8cf0',fill:1,rimC:'#fff2d0',rim:1.6,bounceC:'#a8b8a0',bounce:.6,shadow:.95,soft:1.2,env:.4,sat:1.02,temp:.03,contrast:1.04,edge:.1,lift:.02,expo:.94,vig:.16},
  soir:{hdri:'cour',az:-66,el:17,keyC:'#ff9a52',key:3.6,fillC:'#6a5ad8',fill:1.1,rimC:'#ff7a5a',rim:3.6,raz:-140,bounceC:'#c07a90',bounce:.6,temp:.16,edge:.4,shadow:.9,soft:1.8,env:.42,sat:1.1},
  apresmidi:{hdri:'plage',az:-40,el:40,keyC:'#ffe2a8',key:3.3,fillC:'#6a90ea',fill:1,rimC:'#ffeac0',rim:1.9,bounceC:'#c0b098',bounce:.6,shadow:.95,soft:1.3,env:.42,sat:1.04,temp:.06,contrast:1.04,edge:.12,lift:.02,expo:.93,vig:.16},
  // Fin des cours : le soleil passe sous les toits, tout est doré, les ombres sont longues.
  dore:{hdri:'cour',az:-56,el:24,keyC:'#ffbe68',key:3.7,fillC:'#7a78e0',fill:1,rimC:'#ffc070',rim:3,raz:-145,bounceC:'#d8a078',bounce:.65,temp:.13,edge:.28,shadow:.9,soft:1.6,env:.46,sat:1.08,expo:.96},
  nuit:{hdri:'omega',az:-52,el:44,keyC:'#9ab4ff',key:1.7,fillC:'#3a4ab0',fill:1.15,rimC:'#a8c8ff',rim:2.6,raz:140,bounceC:'#3a3a78',bounce:.55,temp:-.06,edge:.35,shadow:.7,soft:2,env:.3,bloom:.5,sat:1.04,contrast:1.05,lift:.05,vig:.24},
  foyer:{hdri:'plage',az:-22,el:46,keyC:'#ffdca8',key:2.8,fillC:'#b09cc8',fill:.75,rimC:'#ffd8a0',rim:1.2,bounceC:'#d8a078',bounce:.6,temp:.08,shadow:.95,soft:2,env:.3,sat:1,contrast:1.03,edge:.1,lift:.02,expo:.92,vig:.26,ao:.8},
  // Chez soi une fois la nuit tombée : la lampe, et le bleu de la fenêtre.
  foyer_soir:{hdri:'cour',az:-30,el:58,keyC:'#ffb868',key:2.4,fillC:'#4a5ab8',fill:.8,rimC:'#ffc888',rim:1.4,bounceC:'#a86a48',bounce:.5,temp:.12,shadow:.9,soft:2.2,env:.2,bloom:.4,sat:1.04,contrast:1.05,edge:.12,lift:.02,expo:.86,vig:.38,ao:.85},
  labo:{hdri:'piscine',az:-24,el:58,keyC:'#fff4e4',key:1.7,fillC:'#30b8d0',fill:.8,rimC:'#7ae8f0',rim:1.6,bounceC:'#5ac0c8',bounce:.4,temp:-.05,shadow:.95,soft:2,env:.22,bloom:.45,sat:1.02,contrast:1.04,edge:.16,lift:.02,expo:.9,vig:.3,ao:.85},
  // Laboratoire lumières baissées, pendant le test : seules la machine et la vitre éclairent.
  veille:{hdri:'omega',az:-24,el:58,keyC:'#4a90b0',key:.5,fillC:'#2a6a9a',fill:.35,rimC:'#58d8ff',rim:1.6,raz:60,bounceC:'#1a3a5a',bounce:.2,shadow:.3,env:.07,bloom:.7,contrast:1.1,vig:.35},
  scanner:{hdri:'piscine',az:-32,el:24,keyC:'#fff0dc',key:2.7,fillC:'#5ab0d8',fill:.55,rimC:'#8af0f4',rim:1.7,raz:165,bounceC:'#4ad0d8',bounce:.5,temp:-.03,shadow:.8,soft:2,env:.14,bloom:.5,sat:1.02,contrast:1.06,edge:.08,lift:.05,expo:.86,vig:.46,ao:.85},
  // Le montage du prologue : le monde d'avant, un peu passé, puis l'orbite.
  souvenir:{hdri:'cour',az:58,el:30,keyC:'#ffd9a0',key:3,fillC:'#8a90c8',fill:.9,rimC:'#ffe0b0',rim:2,raz:-150,bounceC:'#c8a070',bounce:.6,temp:.12,shadow:.95,soft:1.6,env:.36,sat:.86,contrast:1.05,edge:.15,lift:.03,expo:.9,vig:.32},
  souvenir_dedans:{hdri:'cour',az:148,el:34,keyC:'#ffd08a',key:3.1,fillC:'#7a86c0',fill:.9,rimC:'#ffe2b0',rim:3,raz:-160,bounceC:'#d8a070',bounce:.7,temp:.1,shadow:.95,soft:2,env:.3,sat:.9,contrast:1.05,edge:.2,lift:.03,expo:.92,vig:.36,ao:.8},
  orbite:{hdri:'omega',az:-38,el:26,keyC:'#fff4e0',key:3.4,fillC:'#3a5ab0',fill:.9,rimC:'#7ac0ff',rim:2,raz:150,bounceC:'#1a2a5a',bounce:.2,shadow:0,env:.12,bloom:.5,sat:1.06,contrast:1.08,vig:.3},
  mental:{hdri:'omega',az:-30,el:38,keyC:'#e8f0ff',key:2.6,fillC:'#5a4ad0',fill:1,rimC:'#9ad8ff',rim:4.6,raz:150,bounceC:'#4a3aa0',bounce:.6,edge:.5,shadow:0,env:.3,bloom:.6,contrast:1.1,vig:.3},
  studio:{az:-42,el:40,keyC:'#fff0dc',key:3,fillC:'#6a5cff',fill:1.1,rimC:'#ff9048',rim:4.6,raz:142,bounceC:'#ff9a70',bounce:.5,edge:.3}
 };
 // Lecture validée : un réglage inconnu, hors bornes ou d'un mauvais type est ignoré (navigateur et fichiers importés).
 function clean(data){
  const out={};
  for(const name in PROFILES)if(data?.[name]&&typeof data[name]==='object')for(const [k,,range] of FIELDS){
   const v=data[name][k];
   const ok=range==='couleur'?/^#[0-9a-f]{6}$/i.test(v):typeof range==='function'?k==='tone'?Number.isInteger(v)&&!!TONES[v]:Object.hasOwn(hdriSpecs,v):Number.isFinite(v)&&v>=range[0]&&v<=range[1];
   if(ok)(out[name]??={})[k]=v;
  }
  return out;
 }
 let custom={};try{custom=clean(JSON.parse(localStorage.getItem(KEY)))}catch{}
 const ready={};
 const profile=name=>ready[name]??={hdri:name,...BASE,...PROFILES[name],...custom[name]};
 const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(custom))}catch{}};

 // ── Matières. Toutes les MeshStandardMaterial passent ici : rugosité et métal par facette (attribut surf, athletes.js), clarté du sol,
 // liseré. Peau et tissu n'ont qu'un reflet discret : à pleine force, les noirs griseraient. Sans aucun reflet (brillance 0), le calcul est celui des matières Lambert d'origine : le niveau RETRO et les images d'impact s'en servent.
 const U={uGloss:{value:0},uRough:{value:1},uMetal:{value:0},uLift:{value:0},uEdge:{value:new T.Color(0)},uBody:{value:new T.Vector3(1,1,1)}},one={value:new T.Vector3(1,1,1)},full={value:1},snap=T.Material.prototype.onBeforeCompile;
 T.Material.prototype.onBeforeCompile=function(s){
  // La carte d'ombres garde ses sommets exacts : aimantés à la grille de l'écran, ils feraient trembler les ombres.
  if(this.isMeshDepthMaterial)return;
  snap.call(this,s);
  if(!this.isMeshStandardMaterial)return;
  Object.assign(s.uniforms,U,{uGain:this.userData.gain||one,uFront:this.userData.front||one,uSheen:this.userData.sheen||full});
  s.vertexShader='attribute vec2 surf;varying vec2 vSurf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvSurf=surf;');
  s.fragmentShader='varying vec2 vSurf;uniform float uGloss,uSheen,uRough,uMetal,uLift;uniform vec3 uEdge,uGain,uFront,uBody;\n'+s.fragmentShader
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n\troughnessFactor=clamp((vSurf.x>0.?vSurf.x:roughnessFactor)*uRough,.05,1.);')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n\tif(vSurf.x>0.)metalnessFactor=vSurf.y;metalnessFactor=clamp(metalnessFactor+uMetal,0.,1.)*uGloss;')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n\tfloat shine=uGloss*(vSurf.x>.5?.18:uSheen);material.specularColor*=shine;material.specularF90*=shine;material.diffuseColor*=vSurf.x>0.?uBody:mix(uFront,uGain,smoothstep(.3,.8,normal.y));')
   .replace('#include <opaque_fragment>','if(vSurf.x>0.){float side=1.-abs(dot(normal,geometryViewDir));outgoingLight+=diffuseColor.rgb*(uLift+uEdge*3.*side*side)+uEdge*.18*side*side*side*(.5+.5*normal.y);}\n#include <opaque_fragment>');
 };

 // ── Environnements : fichier .hdr, ou la même image repeinte s'il manque ; puis préfiltrage (PMREM), une seule fois par environnement.
 const envs=new Map(),pmrem=new T.PMREMGenerator(renderer);
 function pixels(name){
  try{
   const bytes=Uint8Array.from(atob(hdriData[name]),c=>c.charCodeAt(0)),{data,width,height}=new T.RGBELoader().setDataType(T.FloatType).parse(bytes.buffer);
   return {data,width,height};
  }catch{
   const width=256,height=128,data=new Float32Array(width*height*4);
   paintHdri(hdriSpecs[name],width,height,(i,c)=>{data.set(c,i*4);data[i*4+3]=1});return {data,width,height};
  }
 }
 function environment(name){
  // ULTRA garde toute la définition ; ENHANCED la divise par deux.
  const k=retro.S.quality<3?2:1,id=name+k;
  if(!envs.has(id)){
   const {data,width,height}=pixels(name),w=width/k|0,h=height/k|0,half=new Uint16Array(w*h*4);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<4;c++){let v=0;for(let j=0;j<k;j++)for(let i=0;i<k;i++)v+=data[((y*k+j)*width+x*k+i)*4+c];half[(y*w+x)*4+c]=T.DataUtils.toHalfFloat(v/k/k)}
   const tex=new T.DataTexture(half,w,h,T.RGBAFormat,T.HalfFloatType,T.EquirectangularReflectionMapping,T.RepeatWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearFilter);
   tex.flipY=true;tex.needsUpdate=true;envs.set(id,pmrem.fromEquirectangular(tex));tex.dispose();
  }
  return envs.get(id).texture;
 }
 // Mesures de l'environnement : elles donnent la même force à tous les HDRI, et une lumière de ciel et de sol quand ils sont éteints.
 const luma=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],facts={};
 function measure(name){
  return facts[name]??=(()=>{const [up,down,...sides]=[[0,1,0],[0,-1,0],[0,0,1],[-1,0,0],[1,0,0]].map(n=>hdriOn(hdriSpecs[name],n)),k=1/(.25*sides.concat([up]).reduce((s,c)=>s+luma(c),0));return {k,up:up.map(v=>v*k),down:down.map(v=>v*k),front:sides[0].map(v=>v*k)}})();
 }

 // Lumière reçue de face, et compensation de la moitié de sa teinte sur les corps : une peau reste une peau sous un néon rose, et les
 // faces à l'ombre prennent la couleur opposée, comme dans une illustration.
 const swatch=new T.Color(),side=(az,el)=>cos(az*D)*cos(el*D),around=az=>az+(az<0?105:-105);
 const gather=(base,...lamps)=>{const c=[...base];for(const [hex,k] of lamps)swatch.set(hex).toArray().forEach((v,i)=>c[i]+=v*max(0,k)/PI);return c};
 const facing=P=>gather(measure(P.hdri).front.map(v=>v*P.env*2**P.ev),[P.keyC,P.key*max(.45,side(P.az,P.el))],[P.fillC,P.fill*side(around(P.az),14)],[P.bounceC,P.bounce/2],['#ffffff',P.amb/2]);
 const body=P=>{const c=facing(P),l=luma(c);return c.map(v=>l/(.45*l+.55*max(v,.3*l)))};

 // ── Lumières. Leur nombre ne change jamais : en ajouter une recompilerait toutes les matières en plein combat.
 const fill=new T.DirectionalLight(0xffffff,0),pool=[0,1,2,3].map(()=>Object.assign(new T.PointLight(0xffffff,0,9,1.6),{key:null,want:0}));
 world.add(fill,...pool,sun.target);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 // Au bord de la carte, l'ombre s'éteint au lieu de s'arrêter net : pendant la marche, elle entre dans le cadre sans surgir.
 T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace('return mix( 1.0, shadow, shadowIntensity );','vec2 rive=min(shadowCoord.xy,1.-shadowCoord.xy);return mix(1.,shadow,shadowIntensity*smoothstep(0.,.06,min(rive.x,rive.y)));');
 sun.shadow.normalBias=.035;sun.shadow.bias=-.0006;sun.shadow.camera.near=1;sun.shadow.camera.far=70;
 const fire=new T.Color().setRGB(1,.117,.06),tint=new T.Color(),aim=new T.Vector3(),look=new T.Vector3();
 let name='studio',flick=1,hot=0,ult=null,film=null,ink=0,live=false,hdri=true;
 const toward=(light,az,el,x,y,z=0)=>{const a=az*D,e=el*D;light.position.set(x+30*sin(a)*cos(e),y+30*sin(e),z+30*cos(a)*cos(e))};
 // Appelé avant chaque rendu de la scène : l'état des lumières ne dépend que du profil et du moment, jamais de l'image d'avant.
 function light(camera){
  const q=retro.S.quality,P=profile(name),power=retro.S.light/100,dim=film?film.dim:flick;
  U.uGloss.value=q&&!ink?1:0;U.uLift.value=q&&!ink?P.lift:0;U.uRough.value=P.rough;U.uBody.value.set(...q?body(P):[1,1,1]);U.uMetal.value=P.metal;
  U.uEdge.value.set(P.rimC).multiplyScalar(q&&!ink?P.edge*2:0);
  renderer.toneMapping=q?T.NeutralToneMapping:T.NoToneMapping;
  pool.forEach((l,i)=>l.intensity=q&&live&&i<(q>2?4:2)?l.want:0);
  if(!q){
   world.environment=null;sun.castShadow=false;fill.intensity=0;sun.target.position.set(0,0,0);
   sun.color.set(0xffe6c6);sun.position.set(-5,8,6);sun.intensity=2.1*(1-.45*hot)*power;
   rim.position.set(1,4,-6);rim.intensity=(1.9+3*hot)*power;rim.color.setRGB(1,.667-.55*hot,.39-.33*hot);
   sky.color.set(0xfffaff);sky.groundColor.set(0xffd0c1);sky.intensity=1.67*(1-.4*hot)*power;
   if(film){const e=film.eye;sun.position.set(e.x-3,e.y+6,e.z+2);sun.intensity*=film.dim;rim.position.set(-e.x*.6,5,-e.z-4);rim.intensity=3.4;rim.color.set(film.tint)}
  }else{
   // Centre de la scène : là où regarde la caméra. En cinématique, les lumières tournent avec l'objectif.
   let x=camera.userData.lookX??0,y=camera.userData.lookY??1.5,z=0,w=(camera.right-camera.left)/2+3,yaw=0;
   const F=camera.userData.focus;
   // Monde ouvert : le soleil ne tourne pas avec l'objectif et les ombres entourent le joueur.
   if(F){x=F.x;y=F.y;z=F.z;w=F.w}
   else if(!camera.isOrthographicCamera){camera.getWorldDirection(look);const d=min(9,max(2,look.z<-.1?camera.position.z/-look.z:5));aim.copy(camera.position).addScaledVector(look,d);x=aim.x;y=aim.y;z=aim.z;w=9;yaw=atan2(camera.position.x-x,camera.position.z-z)/D}
   const M=measure(P.hdri),on=hdri&&q>1,k=ult?ult.k:0,env=P.env*2**P.ev*dim*(1-.4*hot)*(1-.45*k)*power,calm=(1-.45*hot)*(1-.4*k)*power;
   world.environment=on?environment(P.hdri):null;world.environmentIntensity=env*M.k;world.environmentRotation.y=(P.rot+yaw)*D;
   sun.color.set(P.keyC);sun.intensity=P.key*dim*calm;
   fill.color.set(P.fillC);fill.intensity=(P.fill+.7*k)*dim*power;toward(fill,around(P.az)+yaw,14,x,y,z);
   rim.color.set(film?film.tint:P.rimC).lerp(fire,hot);rim.intensity=(film?3:P.rim+3*hot)*power;toward(rim,P.raz+yaw,34,x,y,z);
   if(k){fill.color.lerp(tint.set(vfx.palettes[ult.p.id][1]),.6*k);rim.color.lerp(tint.set(vfx.palettes[ult.p.id][2]),.45*k)}
   sky.intensity=1;sky.color.setScalar(P.amb*power);sky.groundColor.set(P.bounceC).multiplyScalar(P.bounce*dim*power);
   if(!on){sky.color.add(tint.setRGB(...M.up).multiplyScalar(env*2.6));sky.groundColor.add(tint.setRGB(...M.down).multiplyScalar(env*2.6))}
   // Ombres portées : le cadre avance par pas entiers de la carte, comptés dans le plan de la lumière. Comptés dans celui du monde, ils tombaient entre deux points dès que le soleil n'est pas d'aplomb, et les bords grouillaient pendant la marche.
   const size=q>2?2048:1024,S=sun.shadow,wide=max(6,Math.ceil(w/3)*3),step=2*wide/size;
   {const a=(P.az+yaw)*D,e=P.el*D,sa=sin(a),ca=cos(a),se=sin(e),ce=cos(e),u=x*ca-z*sa,v=y*ce-(x*sa+z*ca)*se,du=round(u/step)*step-u,dv=round(v/step)*step-v;x+=du*ca-dv*se*sa;y+=dv*ce;z+=-du*sa-dv*se*ca}sun.target.position.set(x,y,z);toward(sun,P.az+yaw,P.el,x,y,z);
   sun.castShadow=q>1&&P.shadow>0;S.intensity=P.shadow;S.radius=P.soft*(q>2?1.6:1);
   if(S.mapSize.x!==size){S.mapSize.set(size,size);S.map?.dispose();S.map=null}
   if(S.camera.right!==wide){Object.assign(S.camera,{left:-wide,right:wide,top:wide,bottom:-wide});S.camera.updateProjectionMatrix()}
  }
  // La scène vient de calculer ses matrices : seules les lumières ont bougé depuis.
  for(const l of [sun,sun.target,rim,fill,...pool])l.updateMatrixWorld();
 }
 world.onBeforeRender=(_,__,camera)=>light(camera);

 // ── Terrains : sol, plateformes et murs reçoivent la lumière et l'ombre des combattants, sans en porter (un combattant sous une plateforme reste lisible) ; le panorama et le public restent peints, seulement assombris.
 function dress(s){
  s.lit=[];s.painted=[];
  s.root.traverse(o=>{
   const m=o.material;if(o.name==='Panorama'){s.painted.push(m);return}if(!o.isMesh||o===s.back||!m.isMeshBasicMaterial||m.transparent)return;
   const floor=!!m.map&&o.rotation.x<-1;
   if(o.isInstancedMesh||!floor&&!m.vertexColors||o.name==='Cadre écran'){if(o===s.pano||o.name==='Public')s.painted.push(m);return}
   if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();
   const lit=new T.MeshStandardMaterial({map:m.map,vertexColors:m.vertexColors,alphaTest:m.alphaTest,side:m.side,flatShading:!floor});
   lit.userData.gain={value:new T.Vector3()};lit.userData.front={value:new T.Vector3()};lit.userData.sheen={value:0};
   // Le sol peint est posé exactement sur le plateau : sans ce décalage, l'un ou l'autre gagne au hasard.
   if(floor)for(const x of [m,lit])Object.assign(x,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-8});o.receiveShadow=true;s.lit.push([o,m,lit,floor]);
  });
 }
 function stage(s,look){
  name=look;flick=s.flick??1;if(!s.lit)dress(s);
  const q=retro.S.quality,P=profile(look),M=measure(P.hdri),e=P.env*2**P.ev;
  // Le décor peint garde sa clarté moyenne, et la moitié de ses teintes, sous n'importe quel éclairage : on divise par la lumière qu'il reçoit,
  // mesurée sur ses faces du dessus et de devant.
  const undo=(env,...lamps)=>{const c=gather(env.map(v=>v*e),...lamps),l=luma(c);return c.map(v=>P.floor/(.5*l+.5*max(v,.25*l)))};
  const up=undo(M.up,[P.keyC,P.key*sin(P.el*D)],[P.rimC,P.rim*sin(34*D)],[P.fillC,P.fill*sin(14*D)],['#ffffff',P.amb]),front=undo(M.front,[P.keyC,P.key*side(P.az,P.el)],[P.fillC,P.fill*side(around(P.az),14)],[P.bounceC,P.bounce/2],['#ffffff',P.amb/2]);
  for(const [o,basic,lit,floor] of s.lit){o.material=q?lit:basic;lit.userData.gain.value.set(...up);lit.userData.front.value.set(...front);lit.roughness=floor?P.floorRough:.8;lit.userData.sheen.value=floor?.9*(1-P.floorRough):.12}
  for(const m of [...s.painted,s.back.material])q?m.color.set(P.backC).multiplyScalar(P.back):m.color.set(0xffffff);
 }

 // ── Lumières Spark : quatre lampes réutilisées sans fin. Chaque source garde la sienne tant qu'elle brille.
 // Couleur de la lumière de chaque élément : foudre, eau, électricité, terre, feu, ombre, esprit, abysses, crépuscule.
 const SPARK=['#5a7dff','#3ac4ff','#5ad0ff','#ffa040','#ff7a2a','#a050ff','#ff4fb0','#35e0ff','#ffb84a','#ff4fa8','#2fe0ae','#ff3a3a'];
 function sparks(g,list){
  live=true;const found=[],add=(key,x,y,color,k)=>{if(k>.2)found.push({key,x,y,color,k})},quiet=(cfg.flash?1:.35)*(cfg.vfx??10)/10;
  for(const p of g.ps){
   const [,k]=vfx.glow(p),bright=SPARK[p.id];
   if(p.reborn)add('renaissance'+p.i,p.x,p.y+1,bright,10);
   else if(k&&p.act?.loadAt)add('charge'+p.i,...vfx.focus(g,p,p.act.key),bright,6.5*k);
   else if(p.protect)add('garde'+p.i,p.x,p.y+1.2,bright,4*k);
   if(p.act?.key==='ult'||p.hold?.key==='ult')add('ultime'+p.i,p.x,p.y+1.6,bright,2.5);
   else if(p.act?.key?.startsWith('special'))add('special'+p.i,p.x+p.face*.5,p.y+1.2,bright,4.5);
   for(const o of [p.ball,p.wave,p.quake,p.bolt])if(Number.isFinite(o?.x)&&Number.isFinite(o.y))add('tir'+p.i,o.x,o.y+.2,bright,5);
  }
  for(const e of list){
   const big=['finish','detonate','ko'].includes(e.type),k=big?1.3:e.type==='hit'?e.intensite||.3:0,len=cfg.flash?11:18;
   if(k&&e.age<len&&Number.isFinite(e.x))add('impact'+e.type+e.seed,e.x,e.y,SPARK[e.id]||SPARK[1],20*k*(1-e.age/len)**2*quiet);
  }
  found.sort((a,b)=>b.k-a.k);const n=retro.S.quality>2?4:2,best=found.slice(0,n);
  pool.forEach((l,i)=>{
   if(i>=n){l.want=0;l.key=null;return}
   const e=best.find(e=>e.key===l.key);if(e){best.splice(best.indexOf(e),1);l.position.set(e.x,e.y,1.5);l.color.set(e.color);l.want+=(e.k-l.want)*(cfg.flash?.6:.15)}
   else if((l.want*=cfg.flash?.6:.85)<.3)l.key=null;
  });
  for(const e of best){const l=pool.slice(0,n).find(l=>!l.key);if(!l)break;l.key=e.key;l.want=cfg.flash?e.k*.6:0;l.position.set(e.x,e.y,1.5);l.color.set(e.color)}
 }
 return {FIELDS,TONES,BASE,PROFILES,profile,clean,light,stage,sparks,
  // Début de composition d'une scène : lumière de studio, celle des menus, des portraits et des cinématiques.
  studio(){name='studio';hot=0;flick=1;ult=film=null;live=false},
  mood(g,h){hot=h;ult=vfx.domain(g)},
  cinema(o){film=o},
  // Éclairage d'un lieu de l'histoire : un profil, sans arène.
  place(look){name=look},
  ink(level){ink=level},
  prepare(look){if(retro.S.quality>1)environment(profile(look).hdri)},
  // Changement de niveau : les anciens environnements quittent la carte graphique, les portraits seront refaits.
  refresh(){for(const e of envs.values())e.dispose();envs.clear();portraits.length=closeUps.length=0},
  get grade(){return film?.grade||profile(name)},get inked(){return ink},
  // Pendant un ultime, le décor devient une source de lumière à lui seul : le halo se retire pour garder les corps nets.
  get glare(){return ult?1-.7*ult.k:1},get current(){return name},get hdri(){return hdri},set hdri(v){hdri=v},
  get custom(){return custom},
  set(look,key,value){(custom[look]??={})[key]=value;delete ready[look];store()},
  // Tout le profil d'un terrain, d'un coup : préréglage, copie vers un autre terrain, retour aux valeurs d'origine (null).
  fit(look,values){this.restore({...custom,[look]:values})},
  restore(data){custom=clean(data);for(const k in ready)delete ready[k];store()}};
})();
