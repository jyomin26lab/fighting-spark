'use strict';
const back=document.querySelector('#back'),front=document.querySelector('#front'),surface=document.querySelector('#stage');
const bg=back.getContext('2d'),ctx=front.getContext('2d');
const renderer=new THREE.WebGLRenderer({canvas:surface,alpha:true,antialias:true,stencil:true,powerPreference:'high-performance'});
const world=new THREE.Scene(),cam=new THREE.OrthographicCamera(-12,12,6.75,-6.75,.1,150);
const sun=new THREE.DirectionalLight(0xffe6c6,2.1),rim=new THREE.DirectionalLight(0xffaa64,1.9);
sun.position.set(-5,8,6);rim.position.set(1,4,-6);
const sky=new THREE.HemisphereLight(0xfffaff,0xffd0c1,1.67);world.add(sky,sun,rim);
let cameraX=0,cameraY=2.5,aimX=0,aimY=2.5,span=24,viewSpan=24,trauma=0,stages=[],models=new Map(),balls=new Map(),portraits=[],fx=[];
function resize(){
 const w=Math.min(1920,Math.round(front.getBoundingClientRect().width*devicePixelRatio)),h=Math.round(w*9/16);
 renderer.setSize(w,h,false);
 for(const c of [back,front]){c.width=w;c.height=h;c.getContext('2d').setTransform(w/1600,0,0,h/900,0,0)}
}
resize();addEventListener('resize',resize);
// yaw : orbite horizontale, roll : roulis (zoom de KO). Le décor en parallaxe suit le point visé (lookX), pas la caméra.
function positionCamera(x,y,w,angle=Math.PI/20,yaw=0,roll=0){
 cam.left=-w/2;cam.right=w/2;cam.top=w*9/32;cam.bottom=-cam.top;
 cam.position.set(x+35*Math.sin(yaw),y+35*Math.tan(angle),35*Math.cos(yaw));cam.lookAt(x,y,0);
 if(roll)cam.rotateZ(roll);cam.userData.lookX=x;cam.userData.lookY=y;cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
function clearWorld(){
 inkWorld(null);lighting.studio();
 for(const o of world.children)if(!o.isLight)o.visible=false;
}
// Distribution du duel en cours, par place : {key, look (fiche d'apparence), name}. Vide hors du mode histoire : chacun est alors l'athlète de son numéro.
let casting=null;
const modelKey=(p,alt)=>[p.id,p.i,alt].join('/')+(casting?.[p.i]?'/'+casting[p.i].key:''),castMorph=i=>casting?.[i]?wardrobe.morphOf(casting[i].look):undefined;
const nameOf=p=>casting?.[p.i]?.name??tr(fighters[p.id].name);
function actor(p,t,x,y,scale=1,alt=false,rot=0,court=null){
 const k=modelKey(p,alt);
 if(!models.has(k)){const obj=makeAthlete(p.id,alt,castMorph(p.i));models.set(k,obj);world.add(obj.root)}
 const obj=models.get(k);rebirthView.whole(obj);obj.frappe=!!p.hold||p.act?.t>=p.act?.m?.prep;obj.root.visible=true;obj.root.position.set(x,y,p.i?.05:0);
 obj.root.rotation.y=rot;obj.root.scale.setScalar(scale);
 const pose=()=>obj.pose(p,t);if(court)courtMoves.wear(court,p,t,obj.morph?.height||1,pose);else pose();venusFard.poser(obj,p);obj.suivre?.(t);return obj;
}
// La pose d'affiche cache le regard d'Aya et de Lin derrière les mains : celle-ci le dégage.
const facePose=id=>({1:'crouch',5:'crouch'})[id]||'poster',stance=id=>facePose(id)==='poster'?'poster':'idle';
// i : place dans le duel, qui compte seulement quand une distribution remplace l'athlète.
const faceKey=(id,i)=>casting?.[i]?id+'/'+casting[i].key:id;
function getPortrait(id,i=0){
 if(!casting?.[i])i=0;
 const key=faceKey(id,i);if(portraits[key])return portraits[key];
 clearWorld();const p=player(id,i);p.anim=facePose(id);
 actor(p,1,0,0,1,false,-.37);
 // Cadré sur la tête, où que la pose et la morphologie la placent.
 world.updateMatrixWorld(true);const at=new THREE.Vector3().setFromMatrixPosition(models.get(modelKey(p,false)).root.getObjectByName('visage').matrixWorld);
 positionCamera(at.x+.02,at.y-.04,1.95,0);
 renderer.render(world,cam);
 const c=document.createElement('canvas');c.width=c.height=256;
 c.getContext('2d').drawImage(surface,(surface.width-surface.height)/2,0,surface.height,surface.height,0,0,256,256);
 c.tetes=headIcons(models.get(modelKey(p,false)).root);
 portraits[key]=c;return c;
}
// La tête seule, détourée, au cadrage du portrait : une vie de l'affichage de combat. [au joueur 1, au joueur 2, perdue], cernée de la couleur du joueur puis d'encre.
function headIcons(root){
 const head=new Set(),hidden=[];root.getObjectByName('visage').traverse(o=>head.add(o));
 root.traverse(o=>{if(!head.has(o)&&o.layers.isEnabled(0)){o.layers.disable(0);hidden.push(o)}});
 renderer.render(world,cam);for(const o of hidden)o.layers.enable(0);
 const make=()=>{const v=document.createElement('canvas');v.width=v.height=96;return v},cut=document.createElement('canvas'),g=cut.getContext('2d',{willReadFrequently:true});cut.width=cut.height=256;
 g.drawImage(surface,(surface.width-surface.height)/2,0,surface.height,surface.height,0,0,256,256);
 const d=g.getImageData(0,0,256,256).data;let x0=255,x1=0,y0=255,y1=0;
 for(let i=0;i<65536;i++)if(d[i*4+3]>60){const x=i&255,y=i>>8;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const w=x1-x0+1,h=y1-y0+1,k=72/Math.max(w,h),stamp=(v,dx=0,dy=0)=>v.drawImage(cut,x0,y0,w,h,48-w*k/2+dx,48-h*k/2+dy,w*k,h*k);
 const flat=color=>{const v=make(),q=v.getContext('2d');stamp(q);q.globalCompositeOperation='source-atop';q.fillStyle=color;q.fillRect(0,0,96,96);return v};
 const ring=(q,color,r)=>{const v=flat(color);for(let a=0;a<24;a++)q.drawImage(v,r*Math.cos(a*Math.PI/12),r*Math.sin(a*Math.PI/12))};
 return [...colors,'#6b6878'].map((color,i)=>{
  const v=make(),q=v.getContext('2d');ring(q,'#171821',11);ring(q,color,6);if(i>1){q.drawImage(flat('#34323f'),0,0);return v}
  // Éclaircie : à cette taille, une peau ou des cheveux sombres se perdraient dans le contour.
  stamp(q);q.globalCompositeOperation='lighter';q.globalAlpha=.35;stamp(q);return v;
 });
}
// Plan serré du regard pour l'annonce d'ultime, rendu une fois au lancement du duel.
const closeUps=[];
function getCloseUp(id,i=0){
 if(!casting?.[i])i=0;
 const key=faceKey(id,i);if(closeUps[key])return closeUps[key];
 getPortrait(id,i);clearWorld();const p=player(id,i);p.anim=facePose(id);
 actor(p,1,0,0,1,false,-.62);
 const head=models.get(modelKey(p,false)).root.getObjectByName('visage');world.updateMatrixWorld(true);
 const at=new THREE.Vector3().setFromMatrixPosition(head.matrixWorld);
 const w=surface.width,h=surface.height;
 positionCamera(at.x+.3,at.y+.02,1.5,0);renderer.render(world,cam);
 const cv=document.createElement('canvas');cv.width=w;cv.height=Math.round(h*.62);
 cv.getContext('2d').drawImage(surface,0,-h*.19);
 closeUps[key]=cv;return cv;
}
// Fond de ciel en dégradé derrière le panorama : rien de vide quand la caméra recule ou monte très haut.
function backdrop([top,bottom]){
 const geo=new THREE.PlaneGeometry(420,260,1,2),c=new THREE.Color(),col=[];
 for(let i=0;i<geo.attributes.position.count;i++){c.set(geo.attributes.position.getY(i)>0?top:bottom);col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));m.position.z=-40;return m;
}
// Nom du décor d'une arène : c'est aussi celui de son profil d'éclairage (lumiere.js).
const lookOf=id=>['toit','cour'][id]||maps[id].look;
let stageKey;
// Angle ajouté par le joueur dans l'aperçu de la première configuration.
const orbit={yaw:0,tilt:0};
function stageFor(id,t,g,map=g?.map||maps[id]){
 // Une arène PERSO réglée dans l'éditeur se reconstruit quand ses réglages changent.
 const key=id+(map.match?'match':'')+(map.size===4?JSON.stringify(arenaCustom[id]||{}):'');
 if(!stages[key]){
  const s=stages[key]=id<2?makeStage(id):makeArena(id,map);
  s.back=backdrop(s.sky);s.root.add(s.back);if(!s.toiles){s.panoY=s.pano.position.y;s.panoW=s.pano.geometry.parameters.width}
  world.add(s.root);retro.scene();
 }
 const s=stages[key];
 // Les toiles des autres terrains quittent la mémoire graphique ; elles y reviennent d'elles-mêmes au prochain affichage.
 if(stageKey!==key){for(const q of Object.values(stages))if(q!==s)for(const m of q.toiles||[])m.material.map.dispose();stageKey=key}
 s.root.visible=true;s.update(t,g);retro.fog(s.fog);lighting.stage(s,lookOf(id));s.after?.();
 // Parallaxe : le panorama suit un tiers du mouvement de la caméra, il paraît donc plus lointain.
 // Il grandit avec l'arène pour couvrir le cadre le plus large (taille, distance maximale de caméra).
 const V=map.view,lookX=cam.userData.lookX??cam.position.x,lookY=cam.userData.lookY??cam.position.y-35*Math.tan(Math.PI/20);
 if(s.toiles)for(const m of s.toiles){const {x,y,suit}=m.userData;m.scale.setScalar(Math.max(1,V.max/46));m.position.x=x+lookX*suit[0];m.position.y=y+(lookY-2.5)*suit[1]}
 else{
  s.pano.scale.setScalar(Math.max(1,2*(.175*V.max+.65*Math.max(V.right,-V.left))/s.panoW));
  s.pano.position.x=lookX*.35;s.pano.position.y=s.panoY+(lookY-2.5)*.35;
 }
 s.avant?.place(cam,lookX,lookY,g?.ps);
 s.back.position.x=lookX;s.back.position.y=lookY;
}
// Ombres au sol : disque lisse ou octogone rétro selon le réglage « Ombres ».
const shadowShapes=[new THREE.CircleGeometry(1,32),new THREE.CircleGeometry(1,8)];
// Le sol peint est lui-même décalé vers la caméra (lumiere.js) : ses ombres le sont davantage.
const overFloor={polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-40};
const shadows=[0,1].map(()=>{
 const mesh=new THREE.Mesh(shadowShapes[0],new THREE.MeshBasicMaterial({color:0x260d20,transparent:true,opacity:.43,depthWrite:false,...overFloor}));
 mesh.rotation.x=-Math.PI/2;world.add(mesh);return mesh;
});
// Sauf en RETRO, leur bord est fondu, et deux petites ombres de contact suivent les pieds.
const softDisc=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);
 r.addColorStop(0,'#fff');r.addColorStop(.55,'#ffffffd0');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)})();
const contacts=[0,1,2,3].map(()=>{
 const mesh=new THREE.Mesh(shadowShapes[1],new THREE.MeshBasicMaterial({color:0x140812,map:softDisc,transparent:true,depthWrite:false,...overFloor}));
 mesh.rotation.x=-Math.PI/2;mesh.visible=false;world.add(mesh);return mesh;
});
const footAt=new THREE.Vector3();
function groundShadow(p,floor,rig){
 const m=shadows[p.i],lit=retro.S.quality>0,h=p.y-floor[2],y=floor[2]+.018;
 if(!!m.material.map!==lit){m.material.map=lit?softDisc:null;m.material.needsUpdate=true}
 m.visible=true;m.geometry=shadowShapes[retro.S.shadow-1];m.position.set(p.x,y,0);
 // En l'air, l'ombre s'élargit et pâlit, mais reste assez nette pour montrer le point de chute.
 const s=lit?1.25+.07*Math.min(h,5):1;m.scale.set((p.deep?1.9:.85)*s,(p.deep?.8:1.12)*s,1);m.material.opacity=lit?Math.max(.56,.66/(1+h*.1)):.41/(1+h*.35);
 if(!lit||p.deep||h>1.2)return;
 rig.root.updateMatrixWorld(true);
 for(const s of [0,1]){
  footAt.setFromMatrixPosition(rig.root.getObjectByName('pied'+(s*2-1)).matrixWorld);const o=contacts[p.i*2+s],up=footAt.y-floor[2],k=.75*clamp(1.15-up/.7,0,1);
  if(k<=.02||footAt.x<floor[0]||footAt.x>floor[1])continue;
  o.visible=true;o.position.set(footAt.x+p.face*.07,y+.004,footAt.z);o.scale.set(.36+up*.2,.3+up*.2,1);o.material.opacity=k;
 }
}
// Images rémanentes : trois poses passées, en aplat de la couleur de l'élément.
const ghostTint=[0x3f7dff,0x2fc6ff,0x39e0a0,0xd9772c,0xff5a2e,0x8a3df0,0xff3f9d,0xff6f62,0xe8a53a,0xff4fa8,0x16c79a,0xe01a2a],pastFrames=[];
function remember(g){
 if(pastFrames.at(-1)?.clock===g.clock)return;
 pastFrames.push({clock:g.clock,ps:g.ps.map(p=>({...p,act:p.act&&{...p.act},hold:p.hold&&{...p.hold}})),match:g.match&&{ball:{...g.match.ball}}});
 if(pastFrames.length>10)pastFrames.shift();
}
// Préparées au lancement du duel : les construire en plein combat figeait une image.
function ghostModel(k,i,id){
 const name='ghost'+k+'/'+modelKey({i,id},'');
 if(!models.has(name)){
  const obj=makeAthlete(id,false,castMorph(i)),flat=obj.flat=new THREE.MeshBasicMaterial({color:ghostTint[id],transparent:true,opacity:.5-.12*k,toneMapped:false,wireframe:!k,depthWrite:!!k});
  obj.root.traverse(m=>{if(m.isMesh){m.material=flat;m.castShadow=false}if(m.name==='ecusson')m.visible=false});obj.root.visible=false;models.set(name,obj);world.add(obj.root);
 }
 return models.get(name);
}
function ghosts(g){
 if(!cfg.trails)return;
 for(const p of g.ps){
  const key=p.hold?.key||p.act?.key||'',fast=Math.hypot(p.vx,p.vy)>.19;
  const rush=key==='ult'||key==='dash'||key==='follow'||key==='dodge'||key.startsWith('special')&&fast||!choc.moderne&&p.stun&&Math.hypot(p.vx,p.vy)>.3||p.protect>0&&fast;
  if(!rush||p.held)continue;
  for(let k=1;k<=3;k++){
   const past=screenId==='replay'?tape.index>=k*3&&tape.at(tape.index-k*3):pastFrames.at(-1-k*3);
   const q=past?.ps?.[p.i];
   if(!q||q.lives!==p.lives||past.clock>g.clock||Math.hypot(q.x-p.x,q.y-p.y)<.22)continue;
   const obj=ghostModel(k,p.i,p.id);obj.root.visible=true;obj.root.position.set(q.x,q.y,-.35*k);obj.pose(q,past.clock/60);
  }
 }
}
// Image d'impact : athlètes et sol passent en silhouette sur un fond à deux tons.
let inked=0;
function inkWorld(hit){
 // local : seuls les corps passent en silhouette, l'arène garde ses couleurs autour de l'éclat.
 const level=hit?hit.dark?2:1:0,state=level+(hit?.local?10:0);
 if(state===inked)return;
 inked=state;lighting.ink(hit?.local?0:level);
 const skin=models.get([...models.keys()].find(k=>!k.startsWith('ghost'))).skin;
 skin.color.set(level?0:0xffffff);skin.emissive.set(level===2?0xffffff:0);
 for(const shark of sharks.values())shark.ink(level);
 for(const stage of Object.values(stages))stage.root.traverse(o=>{
  if(!o.isMesh)return;
  // Teinte d'origine rangée sur la matière, partagée entre plusieurs volumes.
  const {color,userData}=o.material;userData.tint??=color.getHex();color.set(level&&!hit.local?0x0d0812:userData.tint);
 });
}
// Mégalodon : il suit Mako pendant l'ultime, puis replonge. Rien ne dépasse sous son point de sortie.
const sharks=new Map();renderer.localClippingEnabled=true;
function getShark(i){
 if(!sharks.has(i)){
  // Un premier rendu prépare sa matière coupée au sol : compileAsync ignore les plans de coupe.
  const o=makeShark();o.root.traverse(m=>m.frustumCulled=false);world.add(o.root);sharks.set(i,o);
  renderer.render(world,cam);o.root.visible=false;
 }
 return sharks.get(i);
}
function drawShark(p){
 const a=p.act,h=p.hold?.key==='ult'?p.hold:null,late=a?.releaseKey==='ult',on=a?.key==='ult'&&a.t>=a.m.prep;
 if(p.id!==7||!(h||on||late))return;
 const o=getShark(p.i),from=h||a,n=h?h.n:late?a.t:a.t-a.m.prep-a.m.active;
 const sink=h?0:(Math.max(0,n)/17)**2*9,bite=h?Math.abs(Math.sin(Math.PI*((n+5)%9)/9)):late?1:.95;
 o.root.visible=true;o.root.rotation.z=0;courtView.spectral(o,1);o.set(from.x,p.y+1.75-sink,from.y,p.face,.16+.8*bite);
}
function resetCamera(){span=24;cameraX=aimX=0;cameraY=aimY=2.5;trauma=0;fx=[];pastFrames.length=0;courtMoves.reset()}
function project(x,y){
 const v=new THREE.Vector3(x,y,0).project(cam);return [800+800*v.x,450-450*v.y]
}
function fightScene(g,t,advance){
 const [a,b]=g.ps;
 const V=g.map.view||{left:-17,right:17,top:13.5,bottom:-7,min:17.5,max:34};
 // Caméra prédictive : un corps projeté compte aussi là où il sera dans quelques pas, sans dépasser les limites du cadre.
 const ahead=g.ps.filter(p=>p.stun&&(p.flung||Math.hypot(p.vx,p.vy)>.3)).map(p=>({x:clamp(p.x+p.vx*feel.camLead,V.left,V.right),y:clamp(p.y+p.vy*feel.camLead,V.bottom,V.top)}));
 const points=g.ps.flatMap(p=>p.reborn?[rebirthView.focus(p,g.ps[1-p.i])]:[p,p.ball,p.wave].filter(Boolean)).concat(ahead,g.match?matchView.frame(g):[]),near=g.match?.camps?Math.max(V.min,22):V.min;
 const min=Math.min(...points.map(p=>p.x)),max=Math.max(...points.map(p=>p.x));
 const high=Math.max(...points.map(p=>p.y)),low=Math.min(...points.map(p=>p.y));
 // Cadre resserré à courte portée, élargi avant que l'un des deux corps ne le quitte.
 const gap=Math.abs(a.x-b.x);
 const top=high+feel.camHead,bottom=Math.min(low-1.6,-.65);
 // La largeur maximale de l'arène garde chaque combattant lisible (au moins 60 pixels de haut en 900 p).
 const width=clamp(Math.max(near+Math.min(gap,9)*.54,max-min+5.25,(top-bottom)*2.12),near,V.max);
 const w=screenId==='replay'&&tape.paused?1:1-Math.pow(width>span?feel.camOut:feel.camIn,advance);
 const pan=screenId==='replay'&&tape.paused?1:1-Math.pow(feel.camPan,advance);
 span+=(width-span)*w;
 // Suivi hors du terrain et en hauteur, borné par le cadre de l'arène ; zone morte : un petit pas ne bouge pas le cadre.
 const half=span/2,tall=span*9/32,mid=(max+min)/2;
 const tx=clamp(mid,Math.min(0,V.left+half),Math.max(0,V.right-half));
 const ty=clamp(Math.max(1.95,(high+low)*.5+1.55),Math.min(-.58,V.bottom+tall),Math.max(6.4,V.top-tall))+Math.min(0,low)*.5;
 const dx=.6*feel.camDead,dy=.4*feel.camDead;
 if(Math.abs(tx-aimX)>dx)aimX=tx-Math.sign(tx-aimX)*dx;
 if(Math.abs(ty-aimY)>dy)aimY=ty-Math.sign(ty-aimY)*dy;
 cameraX+=(aimX-cameraX)*pan;
 cameraY+=(aimY-cameraY)*pan;
 // Tant que les deux pieds peuvent tenir au-dessus du HUD, conserver cette marge.
 if(top-bottom<span*.51)cameraY=clamp(cameraY,top-span*.26,bottom+span*.25);
 const final=g.exit&&screenId==='end'&&!g.match?.camps,elapsed=50-outro;
 if(final&&elapsed>9&&!cfg.calm){
  const victor=g.ps[g.winner],zoom=clamp((elapsed-9)/39,0,1)**2;
  span+=(10-span)*zoom;
  cameraX+=(victor.x-cameraX)*zoom;
  cameraY+=(victor.y+1.54-cameraY)*zoom;
 }
 const shake=cfg.shake?trauma*feel.camShake:0;
 // Gros plan sur celui qui déclenche son ultime, puis retour sec au cadre du duel.
 let vx=cameraX,vy=cameraY,vw=span;
 const cine=g.cine&&!final?g.cine:null;
 if(cine&&!cfg.calm){
  const p=g.ps[cine.i],k=Math.min(1,cine.t/7)*clamp((superFreeze+7-cine.t)/9,0,1),z=k*k*(3-2*k);
  vw+=(9.6-vw)*z;vx+=(p.x+p.face*.5-vx)*z;vy+=(p.y+1.95-vy)*z;
 }
 // Coup de zoom bref sur les gros impacts.
 if(cfg.shake&&!cfg.calm)for(const e of fx)if((e.type==='finish'||e.type==='detonate'||e.type==='hit'&&e.intensite>=.45)&&e.age<9){
  const k=(1-e.age/9)*(e.type==='hit'?.1:.2)*feel.camZoom;vw*=1-k;vx+=(e.x-vx)*k;vy+=(e.y-vy)*k;
 }
 // Secousse dirigée : un coup lourd pousse le cadre dans le sens de la frappe, d'autant plus fort qu'il était chargé.
 if(cfg.shake)for(const e of fx)if(e.type==='hit'&&e.key?.startsWith('heavy')&&e.age<9){
  const k=(1-e.age/9)**2*Math.cos(e.age*1.3)*(.18+.5*(e.charge||0))*feel.camShake;if(e.key==='heavyU')vy+=k;else if(e.key==='heavyD')vy-=k;else vx+=e.dir*k;
 }
 // Caméra d'impact du zoom de KO : remplace le cadre le temps de la séquence, puis le rend sans saut.
 const K=screenId==='replay'||cfg.calm?null:ko.camera(vx,vy,vw)||courtView.film.camera(g,vx,vy,vw),yaw=(K?.yaw||0)+orbit.yaw,roll=K?.roll||0,tilt=Math.PI/20+(K?.tilt||0)+orbit.tilt;
 if(K)({x:vx,y:vy,w:vw}=K);
 positionCamera(vx+Math.cos(t*145)*shake,vy+Math.sin(t*112)*shake,vw,tilt,yaw,roll);viewSpan=vw;
 trauma*=Math.pow(.76,advance);clearWorld();stageFor(g.stage,t,g);
 // Remplacement du décor : l'arène disparaît derrière l'explosion ; contre-jour coloré et face assombrie sur les combattants.
 const veil=screenId==='replay'?0:ko.veil(),hot=screenId==='replay'?0:ko.hot();
 if(veil>=1&&ko.S.burst>.5)for(const s of Object.values(stages))s.root.visible=false;
 lighting.mood(g,hot);
 for(const p of g.ps){
  if(screenId!=='replay'&&drill?.result==='drill.success'&&p.i===1||g.boss?.fallen&&p.i===g.boss.i)continue;
  if(final&&p.i!==g.winner&&!g.match?.camps){
   if(elapsed<12){
    const dx=g.exit.side==='left'?-1:g.exit.side==='right'?1:0;
    const dy=g.exit.side==='bottom'?-1:g.exit.side==='top'?1:0;
    actor(p,t,p.x+dx*elapsed*.62,p.y+dy*elapsed*.62,modOf(p,'size'),p.i===1&&a.id===b.id);
   }
   continue;
  }
  if(p.reborn){rebirthView.body(p,t,p.i===1&&a.id===b.id);continue}
  const rig=actor(p,final?t+elapsed/60:t,p.x,p.y,modOf(p,'size'),p.i===1&&a.id===b.id,0,g.match?.camps?g:null);rig.glow(...vfx.glow(p));
  const floor=floorsOf(g.map).filter(([l,r,y])=>p.x>=l&&p.x<=r&&p.y>=y).pop();
  if(floor&&retro.S.shadow)groundShadow(p,floor,rig);
  drawBall(p,t);drawShark(p);
 }
 if(g.things.length||g.ids.includes(BOSS))chimeraView.bodies(g,t);
 if(g.things.length&&(g.ids.includes(9)||g.emprunts?.gestes.some(o=>o?.id===9)))venusView.bodies(g,t);
 if(g.ids.includes(10))alessiaView.bodies(g);
 if(screenId!=='pause')remember(g);ghosts(g);matchView.draw(g);
 inkWorld(vfx.draw(g,fx,tilt,false,yaw));lighting.sparks(g,fx);
 retro.warp(choc.moderne?choc.deformations(g,fx).map(o=>o.k?[...project(o.x,o.y),o.r/vw,o.k]:null):[]);
 present(world,cam);
}
const flags=new Map();
function drawBall(p,t){
  if(p.hole){
   if(!flags.has(p.i)){const o=makeFlag();world.add(o.root);flags.set(p.i,o)}
   const o=flags.get(p.i);o.root.visible=true;o.set(p.hole.x,p.hole.y,t,p.face);
  }
  const volley=p.id===2&&p.act?.key==='ult',size=p.id===2&&p.ball?1+.28*((p.ball.level||1)-1):1;
  if(p.ball||volley){
   const k=p.id*2+p.i;
   if(!balls.has(k)){const o=makeBall(p.id);world.add(o);balls.set(k,o)}
   const o=balls.get(k);o.visible=true;o.scale.setScalar(volley?1.5:size);if(volley){
    const n=p.act.t-p.act.m.prep;
    const pos=n>=0?(p.showZone||strikeBox(p)):{x:p.x+p.face*(.68-.019*n),y:p.y+.8+1.93*Math.sin(-n*Math.PI/22)};
    o.position.set(pos.x,pos.y,.39);o.rotation.z=t*25;o.visible=n<=p.act.m.active;
   }else {o.position.set(p.ball.x,p.ball.y,.35);o.rotation.z=-p.ball.age*.23}
  }
}
// Arcade : un seul athlète à choisir, en plus grand.
function displaySolo(id,t){clearWorld();positionCamera(0,1.38,6.1,0);const p=player(id,0);p.anim=stance(id);actor(p,t,-1.85,0,1.1,false,.12);present(world,cam)}
function displayAthletes(ids,t,result=false){
 clearWorld();positionCamera(0,1.38,6.1,0);
 ids.forEach((id,i)=>{
  const p=player(id,i);p.anim=result?'win':'poster';if(result){p.depuis=t-resultStart;p.fin=Math.floor(resultStart*7)%3}
  if(result&&id===1&&game.tech===books[1].special.name&&t-resultStart<.5){
   p.anim='throw';p.phase=.73+(t-resultStart)*.4;p.contact=1;
  }
  actor(p,t,result?1.12:i?1.91:-1.91,result?-.2:.046,result?1:1.04,
   result?game.winner===1&&game.ids[0]===game.ids[1]:i===1&&ids[0]===id,(i?1:-1)*.19);
 });
 present(world,cam)
}
// La fiche technique rejoue une entrée réelle dans un duel isolé.
let demo=null;
function prepareDemo(id,rival,key,stage=0){
 const g=new Duel([id,rival],stage,0);
 if(!stage)g.map={...g.map,edge:9,shelves:[],ground:[]};
 const [a,b]=g.ps;
 a.meter=100;a.x=-.8;
 const shot=[0,2,6].includes(id)&&key==='special';
 const distance=shot?3.5:key==='specialF'?(id===2?1.6:id===1?3.6:2.45):key==='specialU'?.99:1.28;
 b.x=a.x+distance;
 if(id===2&&key==='ult')b.x=2.1;
 if(id===7&&key==='special')b.x=2.1;
 if(id===7&&key==='specialD')b.x=1.5;
 if(id===7&&key==='ult')b.x=2.3;
 if(id===8&&key==='special')b.x=2.9;
 if(id===8&&key==='specialD')b.x=2.9;
 if(id===3&&key==='specialD'){b.x=1.9;a.rocks=2}
 // Une paire déjà éveillée : la fiche montre ce qu'un spécial en fait.
 if(id===6&&key!=='special')a.arms=1;
 if(id===6&&key==='specialD')b.x=.9;
 if(id===1&&['special','ult'].includes(key))a.flow=3;
 // Un sceau déjà posé : la démonstration montre la rupture.
 if(id===5&&['specialF','specialU'].includes(key)){b.mark=240;b.seals=1}
 if(key==='specialD'){
  if(id===0){b.x=2.6;g.shoot(a,{charge:0})}
  if(id===2)b.x=.4;
  if(id===1&&(rival===0||rival===2)){
   b.x=3.44;g.shoot(b,{charge:0});
  }
 }
 return {id,move:moveIndex,start:infoStart,rival,g,frame:0,fx:[]};
}
// Les commandes qui jouent une technique, au pas n de la démonstration (0 : la touche est pressée).
function demoInputs(g,key,n){
 const [a,b]=g.ps,id=a.id,dir=key==='specialF'&&n>=0&&n<=16?1:0,y=key==='specialU'?1:key==='specialD'?-1:0;
 const u={x:dir,y,special:key!=='ult'&&(n===0||[2,3,6,8].includes(id)&&key==='special'&&n>=0&&n<=14),ult:key==='ult'&&n===0};
 const v=neutral();
 // Mako retient son souffle jusqu'à la cible. Son papillon montre une brassée de plus.
 if(id===7&&key==='special'&&n>=0&&n<42){u.special=true;u.x=a.deep&&b.x-a.x>.2?1:0}
 if(id===7&&key==='specialU'&&n===18)u.special=true;
 // Ewan fait plonger sa balle au-dessus de la cible, plane, puis vise son propre trou.
 if(id===8&&key==='special'&&a.ball&&!a.ball.plunge&&Math.abs(a.ball.x-b.x)<.12)u.special=!a.prev.special;
 if(id===8&&key==='specialU'&&n>0)u.special=true;
 if(id===8&&key==='specialD'&&n===27){u.special=true;u.x=1;u.y=0}
 if(key==='specialD'){
  if((id===4||id===5)&&n===12&&a.act?.key===key)u.special=true;
  if((id===1&&!b.ball||id===2||id===4||id===5||id===6)&&n===2)v.light=true;
 }
 // Malo encaisse un coup en se campant, puis retombe en météore. Yara poursuit sa série.
 if(id===3&&key==='special'&&n===3)v.light=true;
 if(id===3&&key==='specialU'&&n===17)u.special=true;
 if(id===4&&key!=='ult'&&a.rhythm===12){
  const next=['specialF','specialU','special'].find(k=>k!==a.beatKey&&!a.beatLinks?.includes(k));
  if(next){u.special=true;u.x=next==='specialF'?a.face:0;u.y=next==='specialU'?1:0}
 }
 return [u,v];
}
// La même fiche au volley et au tennis : la balle arrive, l'athlète joue le geste choisi. Aucun son, le match attend derrière.
function previewCourt(t,kind){
 const id=ficheId,key=courtSheets[kind][moveIndex],move=key==='perfect'?'jab':key,span=key==='super'?96:78,step=Math.max(0,Math.floor((t-infoStart)*45))%span,name=[kind,id,moveIndex,infoStart].join();
 if(demo?.name!==name||demo.frame>step){
  const g=new Duel([id,ficheRival],kind==='tennis'?8:7,0,0,{...sportRules({...cfg,sport:1},kind==='tennis'?8:7),seed:7}),[a,b]=g.ps,air=move.startsWith('air'),save=saves[move],m=g.match;
  Object.assign(a,{x:-7,y:air?2.1:0,vx:0,vy:air?.05:0,face:1,ground:!air,meter:key==='super'?100:0,armed:key==='super'?150:0});b.x=9;
  Object.assign(m,{state:'play',touches:0,bounces:0,serving:false,wait:0});m.seq++;
  const n=8,zone=save?{x:move==='dive'?3.6:2.8,y:.9}:move==='super'?{x:1,y:1.9}:courtMove(m,move).zone,wind=save?n+8:n+(move==='super'?4:courtMove(m,move).prep+2);
  Object.assign(m.ball,{x:a.x+zone.x+.1*wind,y:zone.y+(air?2.1:0)+.035*wind,vx:-.1,vy:.012,w:0,pace:1,team:1,player:1,sup:-1,aura:-1,grip:-1,hitAt:-99});
  demo={name,g,frame:0,fx:[],n,move:key,save};
 }
 const g=demo.g,[a]=g.ps;
 while(demo.frame<step){
  if(demo.frame++===demo.n){const k=demo.move==='perfect'||demo.move==='super'?'jab':demo.move;g.start(a,k);if(demo.save&&a.act)Object.assign(a.act,{dir:1,v:k==='dive'?.11:.09,flew:k==='dive',hop:.3})}
  g.tick([neutral(),neutral()]);if(g.stop>5)g.stop=5;
  demo.fx=demo.fx.filter(e=>++e.age<=fxLife);for(const e of g.events)if(visualEvents.has(e.type))addEffect(e,0,demo.fx);
 }
 clearWorld();positionCamera(-7+6.6,227/96,1600/96,0);
 actor(a,g.clock/60,a.x,a.y,1,false,0,g);matchView.draw(g);vfx.draw(g,demo.fx,0,true);
 const px=surface.width/1600;
 renderer.clear();renderer.setScissor(0,191*px,813*px,545*px);renderer.setScissorTest(true);present(world,cam);renderer.setScissorTest(false);
}
function previewMove(t){
 const court=sheetCourt();if(court)return previewCourt(t,court);
 const id=ficheId,rival=ficheRival,key=slots[moveIndex];
 const span=id===8&&key==='ult'?108:82;
 const elapsed=Math.max(0,Math.floor((t-infoStart)*40)),step=elapsed%span;
 if(!demo||demo.id!==id||demo.move!==moveIndex||demo.frame>step||demo.start!==infoStart||demo.rival!==rival){
  demo=prepareDemo(id,rival,key);
 }
 const g=demo.g,[a,b]=g.ps;
 while(demo.frame<step){
  g.tick(demoInputs(g,key,demo.frame++-10));
  // La fiche montre le geste : l'arrêt du temps y est abrégé.
  if(g.cine&&g.stop>6){g.stop=6;g.cine.t=superFreeze}else if(g.stop>8)g.stop=8;
  demo.fx=demo.fx.filter(e=>++e.age<=fxLife);
  for(const e of g.events){
   if(visualEvents.has(e.type))addEffect(e,0,demo.fx);
   if(elapsed<span&&step-demo.frame<=3&&e.type!=='dribble')playCue(g,e);
  }
 }
 // La même projection sert aux corps, aux projectiles et aux coups dessinés.
 clearWorld();
 const maxHeight=Math.max(a.y,b.y,(a.ball?.y||0)-2,(b.ball?.y||0)-2);
 const unit=Math.min(146,662/(Math.min(5.3,Math.abs(a.x-b.x))+3.3),467/(maxHeight+2.95));
 const mid=a.x+clamp((b.x-a.x)/2,-2.36,2.36);
 positionCamera(mid+399/unit,227/unit,1600/unit,0);
 for(const p of g.ps){
  const [x]=project(p.x,p.y);
  if(x>868||x< -102)continue;
  actor(p,g.clock/60,p.x,p.y,1,p.i===1&&id===b.id);
  if(p.y>=-.2){
   c.fillStyle='#69142960';c.beginPath();c.ellipse(x,677,unit*.68,unit*.085,0,0,Math.PI*2);c.fill();
  }
  drawBall(p,g.clock/60);drawShark(p);
 }
 vfx.draw(g,demo.fx,0,true);
 // Les effets restent dans la fenêtre de démonstration.
 const px=surface.width/1600;
 renderer.clear();renderer.setScissor(0,191*px,813*px,545*px);renderer.setScissorTest(true);
 present(world,cam);renderer.setScissorTest(false);
 const prevSpan=viewSpan,prevFx=fx;
 viewSpan=1600/unit;fx=demo.fx;c=ctx;c.save();
 c.beginPath();c.rect(0,164,813,545);c.clip();
 try{effects(g,true)}finally{c.restore();viewSpan=prevSpan;fx=prevFx}
}
