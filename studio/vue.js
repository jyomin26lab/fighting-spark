'use strict';
// SPARK STUDIO, vue 3D : caméra libre, sélection et manipulation directe du personnage, poignées, calques, trajectoires, références.
(S=>{
 const C=sparkClips,M=sparkMods,T=THREE,V=C.V,{min,max,abs,PI,sin,cos,tan,round,hypot,atan2}=Math,D=PI/180,clamp=S.clamp;
 const persp=new T.PerspectiveCamera(30,1,.05,300),ortho=new T.OrthographicCamera(-1,1,1,-1,.05,300),lamp=new T.PerspectiveCamera(30,1,.05,300);
 // yaw 0 : la caméra du combat, de profil. 90° : de face.
 const eye=S.eye={yaw:.62,pitch:.13,dist:6.4,x:0,y:1.15,z:0,ortho:false},goal={...eye};let camera=persp;
 const views=S.views=[['Face',90,0],['Profil',0,0],['Dos',-90,0],['Dessus',0,89.9],['Trois-quarts',38,9]];
 S.look=n=>{
  if(n===6){Object.assign(goal,{yaw:0,pitch:PI/20,x:0,y:1.95,z:0,dist:17.5*9/16/2/tan(15*D)});eye.ortho=true;S.dirty('view');return}
  if(n===7){eye.ortho=!eye.ortho;S.dirty('view');return}
  const [,yaw,pitch]=views[n-1];goal.yaw=yaw*D;goal.pitch=pitch*D;if(goal.dist>12)S.recentre();
  while(goal.yaw-eye.yaw>PI)goal.yaw-=2*PI;while(goal.yaw-eye.yaw<-PI)goal.yaw+=2*PI;
 };
 S.rightDir=()=>right;S.scaleAt=v=>1/pixel(v);
 S.recentre=()=>{const h=S.height();Object.assign(goal,{x:S.pose.move[0],y:1.12*h+S.pose.move[1],z:0,dist:7*h})};
 S.focus=()=>{if(!S.sel||S.sel==='body')return S.recentre();const p=S.gripAt(S.sel);Object.assign(goal,{x:p.x,y:p.y,z:p.z,dist:2.6})};
 const toGoal=()=>{for(const k of ['yaw','pitch','dist','x','y','z'])eye[k]+=(goal[k]-eye[k])*(S.quiet||abs(goal[k]-eye[k])<1e-4?1:.3)};
 let W=1,H=1;const right=V(),up=V(),front=V();
 function aim(){
  // Secousse placée sur la timeline : même calcul que la caméra du combat.
  const shake=trauma>.01?trauma*feel.camShake:0;trauma*=.76;
  const a=W/H,dir=V(sin(eye.yaw)*cos(eye.pitch),sin(eye.pitch),cos(eye.yaw)*cos(eye.pitch)),at=V(eye.x+cos(performance.now()*.145)*shake,eye.y+sin(performance.now()*.112)*shake,eye.z),h=eye.dist*tan(15*D);
  camera=eye.ortho?ortho:persp;
  if(eye.ortho){Object.assign(ortho,{left:-h*a,right:h*a,top:h,bottom:-h});ortho.position.copy(at).addScaledVector(dir,40)}else{persp.aspect=a;persp.position.copy(at).addScaledVector(dir,eye.dist)}
  camera.lookAt(at);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  lamp.position.copy(at).addScaledVector(dir,eye.dist);lamp.lookAt(at);lamp.updateMatrixWorld();
  camera.matrixWorld.extractBasis(right,up,front);
 }
 const project=S.project=v=>{const p=v.clone().project(camera);return [(p.x+1)*W/2,(1-p.y)*H/2,p.z]};
 const ray=new T.Raycaster(),cast=(x,y)=>{ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},camera);if(eye.ortho)ray.far=300;return ray.ray};
 const pixel=v=>eye.ortho?2*ortho.top/H:2*tan(15*D)*max(.05,v.clone().sub(persp.position).dot(front.clone().negate()))/H; // taille d'un pixel à cette profondeur
 // ── Passage du corps au monde, et retour.
 S.toWorld=v=>v.clone().multiplyScalar(S.height()).add(V(...S.pose.move,0));
 const unspin=(v,p)=>{const o=C.at(p.hips);return v.sub(o).applyQuaternion(C.spinOf(p).invert()).add(o)};
 S.toPose=(v,p=S.pose)=>unspin(v.clone().sub(V(...p.move,0)).divideScalar(S.height()),p);
 S.gripOf=sel=>{const [l,j]=sel.split('.');return j==='s'?l+'.k':j==='k'&&S.fk(l)?l+'.e':sel};
 const pointsNow=()=>C.points(S.pose,S.rig.dims);
 S.gripAt=(sel,P=pointsNow())=>S.toWorld(sel==='body'?P.hips:P[S.gripOf(sel)]||P.hips);
 const pivotAt=(sel,P)=>{const [l,j]=sel.split('.');return S.toWorld(sel==='body'||sel==='torso'?P.hips:sel==='head'?P.hips.clone().lerp(P.head,.72):P[sel]||P.hips)};
 // ── Modèle affiché.
 const meshSel={visage:'head',veste:'torso',ballon:'ball',club:'club'},limbSel={bras:'k','avant-bras':'e',main:'e',cuisse:'k',jambe:'e',pied:'e'},fkSel={bras:'s','avant-bras':'k',main:'e',cuisse:'s',jambe:'k',pied:'e'};
 S.partOf=o=>{const m=/^(bras|avant-bras|main|cuisse|jambe|pied)(-?1)$/.exec(o.name);if(m){const l=(['bras','avant-bras','main'].includes(m[1])?'arm':'leg')+(m[2]==='1'?'R':'L');return l+'.'+(S.fk(l)?fkSel:limbSel)[m[1]]}return meshSel[o.name]||'torso'};
 const build=id=>{const r=makeAthlete(id);r.pose({...M.stateAt(id,'idle',0,80),original:true},0);world.add(r.root);r.root.position.set(0,0,0);return r};
 let ghosts=[],dressed='';
 S.useRig=id=>{if(S.rig?.id!==id||S.rig.stale){if(S.rig)world.remove(S.rig.root);for(const g of ghosts)world.remove(g.root);ghosts=[];S.rig=build(id);dressed=''}};
 // La morphologie a changé : le corps est refait, la pose suit ses nouvelles longueurs.
 S.refit=()=>{for(const [k,o] of models)if(k.startsWith(S.doc.char+'/')){world.remove(o.root);models.delete(k)}portraits.length=closeUps.length=0;S.rig.stale=true;S.useRig(S.doc.char);const l=S.loose;S.loose=false;S.pose=S.sample(S.frame);S.loose=l};
 const looks={noir:new T.MeshBasicMaterial({color:0x050507}),fil:new T.MeshBasicMaterial({color:0xffa262,wireframe:true}),verre:new T.MeshStandardMaterial({vertexColors:true,flatShading:true,transparent:true,opacity:.4,depthWrite:false})};
 function dress(){
  const key=S.view.look;if(key===dressed)return;dressed=key;
  for(const o of Object.values(S.rig.parts)){o.userData.own??=o.material;o.material=looks[key]||o.userData.own}
 }
 const tint=[0x4f9dff,0xff9a3c].map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.3,depthWrite:false}));
 function onion(){
  const o=S.view.onion;let n=0;if(!o.on||S.play.on||S.mode==='model')return;
  const only=o.limb&&S.sel&&S.sel!=='body'?S.sel.split('.')[0]:null,names=C.limbs[only]||{head:['visage'],torso:['veste'],hips:['veste'],ball:['ballon'],club:['club']}[only];
  tint.forEach(m=>m.opacity=o.alpha);
  for(const [side,count] of [[-1,o.before],[1,o.after]])for(let i=1;i<=count;i++){
   let f=round(S.frame)+side*i*o.step;if(S.doc.loop)f=((f%S.doc.dur)+S.doc.dur)%S.doc.dur;if(f<0||f>S.doc.dur)continue;
   const g=ghosts[n]||=build(S.doc.char),p=S.sample(f);n++;C.apply(g,p);g.root.visible=true;g.root.position.set(p.move[0],p.move[1],-.01*i);
   for(const x of Object.values(g.parts)){x.material=tint[side>0?1:0];x.castShadow=false;x.userData.off=names&&!names.includes(x.name);x.scale.x=abs(x.scale.x)||1;if(x.userData.off)x.visible=false;else if(names||!['ballon','club'].includes(x.name))x.visible=true}
  }
 }
 // Comparaison : l'autre animation joue à gauche, calée sur la même proportion du temps.
 let twin=null;
 function compare(){
  const a=S.compare;if(!a||S.mode==='model')return;if(twin?.id!==a.char||twin.stale!==S.rig){if(twin)world.remove(twin.root);twin=build(a.char);twin.stale=S.rig}
  const q=C.adapt(C.sample(a,S.frame/S.doc.dur*a.dur),a.dims,twin.dims);C.apply(twin,q);twin.root.visible=true;twin.root.position.set(q.move[0]-1.9,q.move[1],0)}
 // ── Repères de l'espace : sol quadrillé, axes X rouge, Y vert, Z bleu.
 const lines=(pts,color,alpha)=>{const g=new T.BufferGeometry().setFromPoints(pts.map(p=>V(...p))),o=new T.LineSegments(g,new T.LineBasicMaterial({color,transparent:true,opacity:alpha}));o.visible=false;world.add(o);return o};
 let grid,axes,shade;S.gridStep=.5;
 S.buildGrid=()=>{if(grid)world.remove(grid);const l=[],n=6;for(let v=-n;v<=n+1e-6;v+=S.gridStep)l.push([v,0,-n],[v,0,n],[-n,0,v],[n,0,v]);grid=lines(l,0xffffff,.13)};
 // ── Références : des plans face à la caméra, attachés au personnage.
 S.refs=[];
 const placeRefs=()=>{for(const r of S.refs){const m=r.mesh;m.visible=r.on;if(!r.on)continue;const o=V(0,1.1,0).addScaledVector(right,r.x).addScaledVector(up,r.y).addScaledVector(front,r.above?2.2:-2.2);m.position.copy(o);m.quaternion.copy(camera.quaternion);m.rotateZ(r.rot*D);
  const [l,t,rr,b]=r.crop,w=max(.02,1-l-rr),h=max(.02,1-t-b);m.scale.set(r.size*r.ratio*w,r.size*h,1);m.material.opacity=r.alpha;m.material.depthTest=!r.above;m.renderOrder=r.above?50:-5;
  m.material.map.repeat.set(w,h);m.material.map.offset.set(l,b)}};
 // ── Dessin.
 let overlay,g,scale=1;S.cube=[];
 S.mount=(box,over)=>{overlay=over;g=over.getContext('2d');S.buildGrid();axes=[lines([[0,0,0],[1.2,0,0]],0xff4a4a,.9),lines([[0,0,0],[0,1.2,0]],0x5fd35f,.55),lines([[0,0,0],[0,0,1.2]],0x4f8dff,.9)];
  shade=new T.Mesh(shadowShapes[0],new T.MeshBasicMaterial({color:0,map:softDisc,transparent:true,opacity:.5,depthWrite:false}));shade.rotation.x=-PI/2;world.add(shade);listen(over)};
 S.render=time=>{
  const box=overlay.parentElement;W=max(80,box.clientWidth);H=max(80,box.clientHeight);const k=min(devicePixelRatio||1,1.5,1920/W),w=round(W*k),h=round(H*k);scale=k;
  if(surface.width!==w||surface.height!==h)renderer.setSize(w,h,false);
  if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
  toGoal();aim();clearWorld();surface.style.visibility='visible';
  const game=S.view.light==='jeu',p=S.pose,rig=S.rig;
  if(game||S.view.decor){positionCamera(0,1.95,17.5);stageFor(S.view.stage,time);const s=stages.find((s,i)=>i===S.view.stage)||Object.values(stages).find(s=>s.root.visible);if(s)s.root.visible=S.view.decor;if(!game)lighting.studio()}
  retro.fog(null);
  C.apply(rig,p);rig.root.visible=true;rig.root.position.set(p.move[0],p.move[1],0);dress();onion();compare();placeRefs();
  grid.visible=S.view.grid;for(const a of axes)a.visible=S.view.axes;shade.visible=!S.view.decor;shade.position.set(p.move[0]+p.hips[0]*S.height(),.004,p.hips[2]);shade.scale.set(.95,.7,1);
  if(S.doc.fx.length&&S.mode!=='model')vfx.film(S.frame/60,(quad,stone,K)=>{M.paintAnim(S.doc,S.frame,{id:S.doc.char,i:0,x:p.move[0],y:p.move[1],face:1},quad,K,S.hitFrame());return 0});
  const was=world.onBeforeRender;world.onBeforeRender=()=>{lighting.light(game?cam:lamp);if(!game)neutral0()};
  world.background=S.view.decor?null:background.set(S.view.back);renderer.setClearColor(0x15161a,1);
  try{renderer.render(world,camera)}finally{world.background=null;world.onBeforeRender=was;renderer.setClearColor(0,0)}
  g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,W,H);
  const P=pointsNow();trails();if(S.view.handles&&!S.play.on)handles(P);S.overlay?.(g,P);cube();axisMark();
 };
 const background=new T.Color();
 // Lumière neutre : les mêmes lampes, sans leurs teintes, pour juger les volumes et les couleurs.
 const neutral0=()=>{for(const l of world.children)if(l.isDirectionalLight)l.color.setScalar(1);sky.color.setScalar(.75);sky.groundColor.setScalar(.45);world.environmentIntensity*=.35;rim.intensity*=.5};
 // Premier contact supposé des effets « seulement si le coup touche » : la première image active.
 S.hitFrame=()=>S.doc.attack&&S.doc.boxes.length?min(...S.doc.boxes.filter(b=>b.kind==='hit').map(b=>b.from),S.doc.attack.prep+S.doc.attack.active):S.doc.attack?.prep??null;
 S.jointArray=()=>{const s=new Float32Array(POINTS*2);jointsOf(S.rig).forEach(([x,y],i)=>{s[2*i]=x-S.pose.move[0];s[2*i+1]=y-S.pose.move[1]});return s};
 const dot=(x,y,r,fill,line='#0e0f12',w=2)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=fill;g.fill();g.lineWidth=w;g.strokeStyle=line;g.stroke()};
 S.dot=dot;
 const colorOf=k=>k.includes('L.')?'#6fb7ff':k.includes('R.')?'#ff9d5c':'#f2ead9';
 const order=()=>['hips','torso','head',...Object.keys(C.limbs).flatMap(l=>[l+'.s',l+'.k',l+'.e']),...['ball','club'].filter(k=>S.pose[k]?.[7])];
 S.joints=order;
 let hover=null,shown=[],gizmo=[];
 function handles(P){
  shown=[];gizmo=[];
  if(S.mode==='model'){S.modelHandles?.(g,P);return}
  if(!['pose','animate'].includes(S.mode)){if(S.sel){const [x,y]=project(S.gripAt(S.sel,P));dot(x,y,7,'#ff6a1a','#fff',2.5)}return}
  if(!S.simple||S.view.bones){g.strokeStyle='#ffffff66';g.lineWidth=2;const line=(a,b)=>{const [x,y]=project(S.toWorld(P[a])),[u,v]=project(S.toWorld(P[b]));g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};line('hips','torso');line('torso','head');for(const l in C.limbs){line(l+'.s',l+'.k');line(l+'.k',l+'.e')}}
  for(const k of order()){
   const [x,y,z]=project(S.toWorld(P[k])),on=S.sel===k,small=k.endsWith('.s')||k.endsWith('.k'),l=k.split('.')[0],lock=k.endsWith('.e')&&S.locks[l];
   shown.push({k,x,y,z});dot(x,y,on?9:hover===k?8:small?4.5:6.5,on?'#ff6a1a':colorOf(k),on?'#fff':'#0e0f12',on?2.5:1.5);
   if(lock){g.fillStyle='#ffd23f';g.strokeStyle='#0e0f12';g.lineWidth=1.5;g.beginPath();g.roundRect(x+7,y+3,10,8,2);g.fill();g.stroke();g.beginPath();g.arc(x+12,y+3,3,PI,0);g.strokeStyle='#ffd23f';g.lineWidth=2;g.stroke()}
  }
  if(S.sel)drawGizmo(P);
 }
 const axisColor={x:'#ff5a5a',y:'#6bdc6b',z:'#5b98ff'},unit={x:V(1,0,0),y:V(0,1,0),z:V(0,0,1)};
 const frameOf=()=>{ // repère local de la partie choisie
  const s=S.sel,p=S.pose,q=C.spinOf(p);if(!s||s==='body')return new T.Quaternion();
  const [l]=s.split('.');return q.multiply(C.limbs[l]?C.quat(p[l],6):l==='hips'?C.quat(p.hips,3):l==='ball'||l==='club'?C.quat(p[l],3):C.quat(p[l]));
 };
 const axisDir=a=>S.space==='local'?unit[a].clone().applyQuaternion(frameOf()):unit[a].clone();
 function drawGizmo(P){
  const turn=S.tool==='rotate',c=turn?pivotAt(S.sel,P):S.gripAt(S.sel,P),px=pixel(c),[x,y]=project(c),size=turn?62:74;
  for(const a of ['x','y','z']){
   if(S.axis&&S.axis!==a)continue;const d=axisDir(a),facing=abs(d.dot(front));g.strokeStyle=g.fillStyle=axisColor[a];g.lineWidth=S.axis===a||drag?.axis===a?5:3;
   if(!turn){
    if(facing>.96)continue;const [u,v]=project(c.clone().addScaledVector(d,px*size)),n=hypot(u-x,v-y);if(n<8)continue;const i=(u-x)/n,j=(v-y)/n;
    g.beginPath();g.moveTo(x+i*13,y+j*13);g.lineTo(u,v);g.stroke();g.beginPath();g.moveTo(u+i*11,v+j*11);g.lineTo(u-j*6,v+i*6);g.lineTo(u+j*6,v-i*6);g.fill();gizmo.push({a,seg:[x+i*13,y+j*13,u+i*11,v+j*11]});
   }else{
    const e1=abs(d.y)<.9?V(0,1,0).cross(d).normalize():V(1,0,0).cross(d).normalize(),e2=d.clone().cross(e1),pts=[];
    for(let i=0;i<=48;i++){const t=i/48*2*PI,o=e1.clone().multiplyScalar(cos(t)).addScaledVector(e2,sin(t)),back=o.dot(front)<-.05&&facing<.97,[u,v]=project(c.clone().addScaledVector(o,px*size));pts.push([u,v,back])}
    for(let i=0;i<48;i++){const [u,v,b]=pts[i],[r,s]=pts[i+1];g.globalAlpha=b?.22:1;g.beginPath();g.moveTo(u,v);g.lineTo(r,s);g.stroke();if(!b)gizmo.push({a,seg:[u,v,r,s]})}g.globalAlpha=1;
   }
  }
 }
 // Trajectoires : une ligne par partie choisie, un point par image.
 function trails(){
  const t=S.view.trail;if(!t.on||S.mode==='model')return;const f0=max(0,round(S.frame)-t.span),f1=min(S.doc.dur,round(S.frame)+t.span),all=[];
  for(let f=f0;f<=f1;f++){const p=S.sample(f),P=C.points(p,S.rig.dims);all.push([f,P,p.move])}
  for(const k of t.points){
   const pts=all.map(([f,P,m])=>{const v=P[k==='tool'?(P.club?'club':'ball'):k];return v&&[f,...project(v.clone().multiplyScalar(S.height()).add(V(...m,0)))]}).filter(Boolean),keys=new Set(S.frames());
   g.lineWidth=2.5;for(let i=1;i<pts.length;i++){g.strokeStyle=pts[i][0]<=S.frame?'#5aa8ff':'#ffa04a';g.beginPath();g.moveTo(pts[i-1][1],pts[i-1][2]);g.lineTo(pts[i][1],pts[i][2]);g.stroke()}
   for(const [f,x,y] of pts)dot(x,y,f===round(S.frame)?6:keys.has(f)?4:2,f===round(S.frame)?'#fff':keys.has(f)?'#ffd23f':f<S.frame?'#5aa8ff':'#ffa04a','#0e0f12',1);
  }
 }
 // Cube d'orientation : chaque face est un bouton.
 const faces=[[V(1,0,0),V(0,0,-1),V(0,1,0),'studio.cube_front',1],[V(-1,0,0),V(0,0,1),V(0,1,0),'studio.cube_back',3],[V(0,0,1),V(1,0,0),V(0,1,0),'studio.cube_side',2],[V(0,0,-1),V(-1,0,0),V(0,1,0),'studio.cube_other',0],[V(0,1,0),V(1,0,0),V(0,0,-1),'studio.cube_top',4]];
 function cube(){
  S.cube=[];const cx=W-58,cy=62,s=30,flat=v=>[cx+v.dot(right)*s,cy-v.dot(up)*s];
  for(const [n,u,v,name,view] of faces.filter(f=>f[0].dot(front)>.02).sort((a,b)=>a[0].dot(front)-b[0].dot(front))){
   const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>flat(n.clone().addScaledVector(u,a).addScaledVector(v,b))),k=n.dot(front);
   g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle='rgba('+[58+60*k,60+60*k,70+62*k].map(round).join()+',.94)';g.fill();g.strokeStyle='#15161a';g.lineWidth=1.5;g.stroke();
   if(k>.35){const [x,y]=flat(n),[a,b]=flat(n.clone().add(u)),[c,d]=flat(n.clone().add(v));g.save();g.transform((a-x)/s,(b-y)/s,-(c-x)/s,-(d-y)/s,x,y);g.fillStyle='#fff';g.font='700 13px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(tr(name),0,0,54);g.restore()}
   S.cube.push({pts,view,yaw:name==='studio.cube_other'?PI:null});
  }
 }
 function axisMark(){const x=34,y=H-34;for(const a of ['x','y','z']){const d=unit[a],u=d.dot(right)*22,v=-d.dot(up)*22;if(hypot(u,v)<3)continue;g.strokeStyle=g.fillStyle=axisColor[a];g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+u,y+v);g.stroke();g.font='700 11px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(a.toUpperCase(),x+u*1.35,y+v*1.35)}}
 const inside=(pts,x,y)=>{let c=false;for(let i=0,j=3;i<4;j=i++){const [a,b]=pts[i],[u,v]=pts[j];if(b>y!==v>y&&x<(u-a)*(y-b)/(v-b)+a)c=!c}return c};
 const segGap=([a,b,c,d],x,y)=>{const u=c-a,v=d-b,t=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1);return hypot(x-a-u*t,y-b-v*t)};
 // ── Souris, stylet et doigt.
 let drag=null;S.dragging=()=>!!drag;
 const planeHit=(x,y,o,n)=>{const r=cast(x,y),k=r.direction.dot(n);if(abs(k)<1e-4)return null;return r.origin.clone().addScaledVector(r.direction,o.clone().sub(r.origin).dot(n)/k)};
 S.planeHit=planeHit;
 // Point du plan de combat sous la souris.
 S.combatHit=(x,y)=>planeHit(x,y,V(),abs(front.z)>.15?V(0,0,1):front.clone());
 function grab(x,y,sel,axis){
  S.sel=sel;S.dirty('right','left');const P=pointsNow(),turn=S.tool==='rotate',c=turn?pivotAt(sel,P):S.gripAt(sel,P),n=S.flat&&abs(front.z)>.15?V(0,0,1):front.clone();
  drag={kind:'pose',sel,axis:axis||S.axis,was:S.copy(S.pose),c,n,vx:x,vy:y,from:planeHit(x,y,c,n),angle:0,last:null,turn,moved:false,loose:S.loose};
 }
 function moveGrab(e,dx,dy){
  const d=drag,slow=e.shiftKey?.2:1;d.vx+=dx*slow;d.vy+=dy*slow;d.moved=true;
  if(d.turn){
   const [x,y]=project(d.c),dir=d.axis?axisDirFrom(d):front.clone(),a=atan2(-(d.vy-y),d.vx-x);if(d.last==null){d.last=atan2(-(d.vy-dy*slow-y),d.vx-dx*slow-x)}
   let da=a-d.last;if(da>PI)da-=2*PI;if(da<-PI)da+=2*PI;d.last=a;
   // Un anneau vu par la tranche se tourne en glissant le long de lui, les autres en tournant autour du centre.
   const k=dir.dot(front);if(abs(k)<.35){const t=dir.clone().cross(front);d.angle+=(dx*slow*t.dot(right)-dy*slow*t.dot(up))*.011}else d.angle+=da*Math.sign(k);
   const angle=e.ctrlKey?round(d.angle/(15*D))*15*D:d.angle;
   if(d.sel==='body'){const p=S.copy(d.was),i={x:0,y:1,z:2}[d.axis||'z'];p.spin[i]=d.was.spin[i]+angle/D;S.pose=p}
   else{const s=C.spinOf(d.was),q=s.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(dir,angle)).multiply(s);S.pose=S.turn(d.was,d.sel,q)}
  }else{
   const hit=planeHit(d.vx,d.vy,d.c,d.n);if(!hit||!d.from)return;let delta=hit.sub(d.from);
   if(d.axis){const a=axisDirFrom(d),[x,y]=project(d.c),[u,v]=project(d.c.clone().add(a)),n2=(u-x)**2+(v-y)**2;const [sx,sy]=[d.vx-project(d.from)[0],d.vy-project(d.from)[1]];delta=a.multiplyScalar(n2>1?(sx*(u-x)+sy*(v-y))/n2:0)}
   const target=d.c.clone().add(delta);if(e.ctrlKey)for(const k of 'xyz')target[k]=round(target[k]*20)/20;
   if(d.sel==='body'){const p=S.copy(d.was);p.move=[d.was.move[0]+target.x-d.c.x,d.was.move[1]+target.y-d.c.y].map(v=>+v.toFixed(4));S.pose=p}
   else S.pose=S.pull(d.was,d.sel,S.toPose(target,d.was));
  }
  S.dirty('pose');
 }
 const axisDirFrom=d=>d.dir||(d.dir=axisDir(d.axis));
 S.cancel=()=>{if(!drag)return false;drag.cancel?.();if(drag.kind==='pose'){S.pose=drag.was;S.loose=drag.loose}drag=null;S.dirty();return true};
 function pick(x,y){
  let best=null;for(const h of shown){const d=hypot(h.x-x,h.y-y);if(d<13&&(!best||d<best.d-3||abs(d-best.d)<=3&&h.z<best.h.z))best={d,h}}
  if(best)return best.h.k;cast(x,y);const hit=ray.intersectObjects(Object.values(S.rig.parts).filter(o=>o.visible),false)[0];if(!hit)return null;
  const s=S.partOf(hit.object);if(s!=='torso'||hit.object.name!=='veste')return s;const P=pointsNow();return hit.point.distanceTo(S.toWorld(P.hips))<hit.point.distanceTo(S.toWorld(P.torso))*.9?'hips':'torso';
 }
 S.pickAt=pick;
 function listen(el){
  const at=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  el.addEventListener('contextmenu',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{
   const [x,y]=at(e);document.activeElement?.blur?.();try{el.setPointerCapture(e.pointerId)}catch{}
   if(drag){S.cancel();return}
   if(e.button===2){drag={kind:'orbit'};return}if(e.button===1){e.preventDefault();drag={kind:'pan'};return}if(e.button)return;
   const face=S.cube.find(f=>inside(f.pts,x,y));if(face){if(face.view)S.look(face.view);else{S.look(2);goal.yaw=face.yaw}return}
   if(S.play.on&&S.mode!=='test')S.toggle(false);
   // Une autre articulation sous le curseur passe avant les flèches de la partie déjà choisie.
   const ring=!shown.some(h=>h.k!==S.sel&&hypot(h.x-x,h.y-y)<9)&&gizmo.map(o=>[segGap(o.seg,x,y),o.a]).filter(([d])=>d<8).sort((a,b)=>a[0]-b[0])[0];if(ring&&S.sel){grab(x,y,S.sel,ring[1]);return}
   const own=S.press?.(x,y,e);if(own){drag=own===true?{kind:'none'}:own;return}
   if(S.mode==='model'){drag={kind:'orbit',tap:true};return}
   const part=pick(x,y);if(part){if(['attack','vfx'].includes(S.mode)){S.sel=part;S.dirty('right','left');drag={kind:'none'}}else grab(x,y,part);return}
   drag={kind:'orbit',tap:true};
  });
  el.addEventListener('pointermove',e=>{
   const [x,y]=at(e),dx=e.movementX||0,dy=e.movementY||0,d=drag;
   if(!d){const k=S.mode==='model'?null:shown.find(h=>hypot(h.x-x,h.y-y)<13)?.k;hover=k;el.style.cursor=S.cube.some(f=>inside(f.pts,x,y))||gizmo.some(o=>segGap(o.seg,x,y)<8)||S.over?.(x,y)?'pointer':k||pick(x,y)?'grab':'default';return}
   const mx=x-(d.px??x-dx),my=y-(d.py??y-dy);d.px=x;d.py=y;if(!mx&&!my)return;d.far=(d.far||0)+hypot(mx,my);
   if(d.kind==='orbit'){if(d.tap&&d.far<4)return;eye.yaw=goal.yaw-=mx*.008;eye.pitch=goal.pitch=clamp(goal.pitch+my*.008,-89.9*D,89.9*D);S.dirty('view')}
   else if(d.kind==='pan'){const k=2*eye.dist*tan(15*D)/H;for(const [v,n] of [[right,-mx],[up,my]])for(const a of 'xyz'){goal[a]+=v[a]*n*k;eye[a]=goal[a]}}
   else if(d.kind==='pose'){if(d.far>2)moveGrab(e,mx,my)}
   else d.move?.(x,y,e);
  });
  const end=e=>{
   const d=drag;drag=null;if(!d)return;
   if(d.kind==='pose'){if(d.moved){const n=S.names[d.sel]||'studio.pose';S.posed((d.turn?'studio.rotation_of':'studio.move_of')+'|'+n,S.tracksOf(d.sel==='body'&&!d.turn?'move':d.sel))}S.dirty()}
   else if(d.kind==='orbit'){if(d.tap&&!(d.far>4)){S.sel=null;S.unpick?.();S.dirty()}}else d.end?.();
  };
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',()=>S.cancel());
  el.addEventListener('dblclick',e=>{const [x,y]=at(e);if(!S.cube.some(f=>inside(f.pts,x,y))&&!pick(x,y))S.recentre()});
  el.addEventListener('wheel',e=>{e.preventDefault();goal.dist=clamp(goal.dist*Math.exp(clamp(e.deltaY,-120,120)*.0016),.6,60);S.dirty('view')},{passive:false});
 }
 S.names={body:'studio.full_body',hips:'studio.hips',torso:'studio.torso',head:'studio.head','armL.s':'studio.left_shoulder','armL.k':'studio.left_elbow','armL.e':'studio.left_hand','armR.s':'studio.right_shoulder','armR.k':'studio.right_elbow','armR.e':'studio.right_hand',
  'legL.s':'studio.left_hip','legL.k':'studio.left_knee','legL.e':'studio.left_foot','legR.s':'studio.right_hip','legR.k':'studio.right_knee','legR.e':'studio.right_foot',ball:'studio.ball',club:'studio.club',tool:'studio.ball_club',move:'studio.overall_movement',spin:'studio.full_body',
  armL:'studio.left_arm',armR:'studio.right_arm',legL:'studio.left_leg',legR:'studio.right_leg'};
})(Studio);
