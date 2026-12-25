'use strict';
// SÉQUENCE DE LANCEMENT, avant le film d'ouverture : message de développement, puis manette 3D et schéma des vraies commandes.
// Version finale du jeu : passer DEVELOPMENT_BUILD à false retire le message, rien d'autre ne change.
const DEVELOPMENT_BUILD=true;
const boot=(()=>{
 const T=THREE,{sin,cos,PI,min,max,hypot,exp}=Math,SPARK='#ff8a2a',GREY='#a9a6ad';
 const lerp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};

 // ── Manette et téléphone. Repère du modèle : x à droite, y vers les gâchettes, z vers le joueur.
 const CREAM=0xf3e6cc,DARK=0x2b2a33,INK=0x1b1a22,FIRE=0xff681b,FACE=[0x35b36a,0xe2413f,0x3478e0,0xf2b52c];
 const satin={facets:1,contrast:.55,surface:c=>c===FIRE?[.4,.1]:[.45,.02]};
 // Moitié droite du contour, du haut au bas de la poignée puis au milieu.
 const HALF=[[0,1.2],[.95,1.24],[1.5,1.5],[2.3,1.62],[3,1.36],[3.45,.75],[3.72,-.15],[3.88,-1.1],[3.8,-1.95],[3.4,-2.38],[2.9,-2.2],[2.4,-1.55],[1.8,-1.24],[.95,-1.22],[0,-1.14]];
 const LEFT={x:-2.35,y:.5},CROSS={x:-1.28,y:-.55},RIGHT={x:1.28,y:-.55},FACES={x:2.35,y:.5};
 const own=mesh=>{mesh.material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,emissive:0});return mesh};
 // Solide à tranches : le contour (sens direct) est rentré de d à chaque hauteur z, [d, z, couleur] du dos vers la face.
 function slab(tri,edge,levels,bend=()=>0){
  const n=edge.length,inward=edge.map((_,i)=>{const [a,b]=[edge[(i+n-1)%n],edge[(i+1)%n]],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);return [-dy/l,dx/l]});
  const rings=levels.map(([d,z])=>edge.map(([x,y],i)=>[x+inward[i][0]*d,y+inward[i][1]*d,z-bend(y)]));
  for(let k=1;k<rings.length;k++)for(let i=0;i<n;i++){const j=(i+1)%n,[a,b]=[rings[k-1],rings[k]];tri(a[i],a[j],b[j],levels[k][2]);tri(a[i],b[j],b[i],levels[k][2])}
  const caps=T.ShapeUtils.triangulateShape(edge.map(p=>new T.Vector2(...p)),[]),[back,front]=[rings[0],rings.at(-1)];
  for(const [a,b,c] of caps){tri(front[a],front[b],front[c],levels.at(-1)[2]);tri(back[c],back[b],back[a],levels[0][2])}
 }
 // Un contour écrit pour la main droite, dans le sens horaire, sert aux deux mains.
 const hand=(s,points)=>s>0?[...points].reverse():points.map(([x,y])=>[-x,y]);
 const emblem=()=>new T.Mesh(new T.ShapeGeometry(new T.Shape([[0,1],[.24,.24],[1,0],[.24,-.24],[0,-1],[-.24,-.24],[-1,0],[-.24,.24]].map(p=>new T.Vector2(...p)))),new T.MeshBasicMaterial({toneMapped:false,side:T.DoubleSide}));
 function gamepad(){
  const root=new T.Group(),parts={},marks={},glyphs=[];
  const put=(name,x,y,z,build,to=root)=>{const g=new T.Group(),m=own(sculpt('manette-'+name,build,satin));g.position.set(x,y,z);g.add(m);to.add(g);g.userData={m,z};return g};
  const mark=(b,to,x=0,y=0,z=0)=>{const o=marks[b]=new T.Object3D();o.position.set(x,y,z);to.add(o)};
  put('coque',0,0,0,(L,O,R,F)=>{
   // Face avant claire, tranche orange, dos anthracite ; les poignées partent vers l'arrière.
   slab(F,[...HALF,...HALF.slice(1,-1).reverse().map(([x,y])=>[-x,y])].reverse(),[[.5,-.62,DARK],[.18,-.46,DARK],[0,-.09,DARK],[0,.07,FIRE],[.09,.36,CREAM],[.24,.5,CREAM],[.36,.54,CREAM]],y=>.26*max(0,-.9-y)**1.4);
   // Socles ronds du stick et des boutons, filet orange, platine centrale du symbole.
   for(const [p,r] of [[LEFT,.8],[FACES,1.02]]){R(FIRE,[p.x,p.y,.44],[p.x,p.y,.57],r+.05,r+.02,16);R(0xe6d6b8,[p.x,p.y,.5],[p.x,p.y,.62],r-.04,r-.1,16)}
   R(0xd9c8a8,[RIGHT.x,RIGHT.y,.45],[RIGHT.x,RIGHT.y,.58],.66,.62,14);
  });
  put('platine',0,.32,.45,(L,O,R)=>R(DARK,[0,0,0],[0,0,.15],.52,.46,8));
  const stick=(name,p,b)=>{const g=parts[name]=put('stick',p.x,p.y,.55,(L,O,R)=>{R(INK,[0,0,-.02],[0,0,.1],.5,.42,12);R(DARK,[0,0,.05],[0,0,.36],.2,.17,8);R(DARK,[0,0,.34],[0,0,.46],.4,.44,12);R(FIRE,[0,0,.455],[0,0,.475],.37,.36,12);R(0x3a3944,[0,0,.46],[0,0,.485],.31,.27,12)});mark(name,g,0,0,.49);marks[b]=marks[name];return g};
  stick('left',LEFT,10);stick('right',RIGHT,11);
  const cross=parts.cross=new T.Group();cross.position.set(CROSS.x,CROSS.y,.52);root.add(cross);
  [[12,0,1],[13,0,-1],[14,-1,0],[15,1,0]].forEach(([b,x,y])=>{
   const arm=parts[b]=put('croix'+b,0,0,0,(L,O,R,F)=>{
    const w=.18,far=.55,z=.2,q=(x,y,z)=>[x,y,z],P=(u,v,h)=>q(...(y?[-v*y,u*y]:[u*x,v*x]),h),box=[P(0,-w,0),P(far,-w,0),P(far,w,0),P(0,w,0),P(0,-w,z),P(far-.04,-w+.03,z),P(far-.04,w-.03,z),P(0,w,z)];
    for(const [a,b,c,d] of [[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6]]){F(box[a],box[b],box[c],DARK);F(box[a],box[c],box[d],DARK)}
    F(P(.32,-.08,z+.005),P(.46,0,z+.005),P(.32,.08,z+.005),0x8c8892);
   },cross);mark(b,arm,x*.38,y*.38,.2);
  });
  mark('cross',cross,0,0,.2);
  [[0,0,-1],[1,1,0],[2,-1,0],[3,0,1]].forEach(([b,x,y])=>{
   const g=parts[b]=put('bouton'+b,FACES.x+x*.55,FACES.y+y*.55,.6,(L,O,R)=>{R(FACE[b],[0,0,0],[0,0,.17],.25,.245,12);R(FACE[b],[0,0,.17],[0,0,.22],.245,.19,12)});mark(b,g,0,0,.22);
   const canvas=document.createElement('canvas');canvas.width=canvas.height=96;const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
   const face=new T.Mesh(new T.PlaneGeometry(.34,.34),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));face.position.z=.23;g.add(face);glyphs[b]={canvas,map,face};
  });
  for(const [b,s] of [[8,-1],[9,1]]){const g=parts[b]=put('menu'+b,s*.84,.62,.52,(L,O,R)=>{R(DARK,[-.17,-.05*s,0],[.17,.05*s,0],.12,.12,8)});mark(b,g,0,0,.1)}
  for(const [b,s] of [[4,-1],[5,1]]){const g=parts[b]=put('bord'+b,0,0,0,(L,O,R,F)=>slab(F,hand(s,[[1.3,1.3],[1.42,1.6],[2.3,1.8],[3.05,1.52],[3.34,1.1],[2.9,1.2],[2.3,1.4]]),[[.06,-.2,DARK],[0,-.1,DARK],[0,.14,DARK],[.08,.26,0x3a3944]]));mark(b,g,s*2.55,1.62,.24)}
  for(const [b,s] of [[6,-1],[7,1]]){const g=parts[b]=put('gachette'+b,0,1.45,-.35,(L,O,R,F)=>slab(F,hand(s,[[1.62,-.1],[1.7,.62],[2.02,.86],[2.5,.84],[2.86,.56],[3,-.1]]),[[.1,-.5,DARK],[0,-.36,DARK],[0,-.06,0x3a3944],[.05,.02,FIRE],[.13,.08,0x3a3944]]));mark(b,g,s*2.4,.6,.1)}
  // La face regarde un peu vers le bas : sans cet appoint, le rebond rose l'emporterait sur le crème.
  root.children[0].children[0].material.emissive.set(0x4c4c2c);
  // Symbole Spark : l'étoile à quatre branches du logo, qui éclaire toute seule.
  const gem=parts.gem=emblem();
  gem.position.set(0,.32,.625);root.add(gem);
  return {root,parts,marks,glyphs,family:''};
 }
 // Sur téléphone : le même schéma, posé sur l'écran tactile du jeu. Les places viennent de tactile.js.
 function telephone(){
  const root=new T.Group(),parts={},marks={},U=.44,W=16*U,H=7.4*U,canvas=document.createElement('canvas');canvas.width=1280;canvas.height=592;
  root.add(own(sculpt('telephone',(L,O,R,F)=>{
   const x=W/2,y=H/2,edge=[[-x-.42,-y+.3],[-x-.12,-y-.14],[x+.12,-y-.14],[x+.42,-y+.3],[x+.42,y-.3],[x+.12,y+.14],[-x-.12,y+.14],[-x-.42,y-.3]],at=(z,k)=>edge.map(([x,y])=>[x-Math.sign(x)*k,y-Math.sign(y)*k,z]);
   const rings=[at(-.24,.08),at(-.14,0),at(-.03,0),at(.08,.07)],tones=[0,CREAM,FIRE,CREAM];
   for(let k=1;k<4;k++)for(let i=0;i<8;i++){const j=(i+1)%8,[a,b]=[rings[k-1],rings[k]];F(a[i],a[j],b[j],tones[k]);F(a[i],b[j],b[i],tones[k])}
   for(let i=1;i<7;i++){F(rings[3][0],rings[3][i],rings[3][i+1],INK);F(rings[0][0],rings[0][i+1],rings[0][i],INK)}
  },satin)));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;const screen=parts.screen=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map,toneMapped:false}));screen.position.z=.09;root.add(screen);
  const spot=(name,x,y)=>{const o=marks[name]=new T.Object3D();o.position.set(x*U-W/2,y*U-H/2,.1);root.add(o)};
  spot('left',1.7,2.95);for(const [field,,x,y] of touch.layout)spot(field,16-x,y+1.25);
  const paint=()=>{
   const g=canvas.getContext('2d'),k=80,sky=g.createLinearGradient(0,0,1280,592);sky.addColorStop(0,'#1a1030');sky.addColorStop(1,'#2a1230');g.fillStyle=sky;g.fillRect(0,0,1280,592);
   g.strokeStyle='#f6ead288';g.lineWidth=4;g.beginPath();g.arc(1.7*k,592-2.95*k,1.05*k,0,7);g.stroke();g.fillStyle='#f6ead2aa';g.beginPath();g.arc(1.7*k,592-2.95*k,.5*k,0,7);g.fill();
   for(const [field,,x,y,small] of touch.layout)drawIcon(g,field,1280-x*k,592-(y+1.25)*k,k*(small?.42:.5));map.needsUpdate=true;
  };
  const gem=parts.gem=emblem();gem.position.set(0,0,.12);root.add(gem);
  return {root,parts,marks,glyphs:[],paint,family:''};
 }

 // ── Type de manette, d'après le nom que donne le navigateur. Les noms suivent la POSITION du bouton : 0 est toujours celui du bas.
 // shortcut: une manette sans agencement standard reste neutre et peut répondre sur un autre bouton du dessin, ajouter son tableau si un joueur en a une.
 const NAMES={xbox:['A','B','X','Y','LB','RB','LT','RT','','','L3','R3'],ps:['✕','○','□','△','L1','R1','L2','R2','','','L3','R3'],nintendo:['B','A','Y','X','L','R','ZL','ZR','−','+','L3','R3'],generic:[]};
 function familyOf(pad){
  if(!pad)return 'xbox';const id=pad.id||'';
  return pad.mapping!=='standard'?'generic':/xbox|xinput|045e|microsoft/i.test(id)?'xbox':/054c|sony|playstation|dual ?(shock|sense)|^wireless controller/i.test(id)?'ps':/057e|nintendo|switch|pro controller|joy-?con/i.test(id)?'nintendo':'generic';
 }
 function engrave(view,family){
  view.family=family;
  // Les manettes PlayStation portent la croix en haut et le stick en bas.
  const [stick,cross]=family==='ps'?[CROSS,LEFT]:[LEFT,CROSS];view.parts.left.position.set(stick.x,stick.y,.55);view.parts.cross.position.set(cross.x,cross.y,.52);
  view.glyphs.forEach(({canvas,map},b)=>{
   const g=canvas.getContext('2d'),name=NAMES[family][b];g.clearRect(0,0,96,96);g.strokeStyle=g.fillStyle='#fffbea';g.lineWidth=11;g.lineJoin='round';g.lineCap='round';g.beginPath();
   if(family==='ps'){
    if(b===0){g.moveTo(24,24);g.lineTo(72,72);g.moveTo(72,24);g.lineTo(24,72)}else if(b===1)g.arc(48,48,27,0,7);else if(b===2)g.rect(23,23,50,50);else{g.moveTo(48,19);g.lineTo(77,69);g.lineTo(19,69);g.closePath()}
    g.stroke();
   }else if(name){g.font='bold 74px "Bahnschrift", Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(name,48,52)}
   else{g.arc(48,48,9,0,7);g.fill()}
   map.needsUpdate=true;
  });
 }

 // ── Ce que le joueur presse, en direct. La manette suit aussi le clavier : chaque touche enfonce le bouton de la même action.
 const press=Array(16).fill(0),glow=Array(16).fill(0),was=Array(16).fill(false),tilt={left:[0,0],right:[0,0]};
 const real=()=>pads().filter(p=>!extraPads.includes(p));
 const active=()=>{const all=real();return all.find(p=>p.index===lastDevice)||all[0]};
 const onPhone=()=>!real().length&&!typing&&(touch.device>=0||matchMedia('(pointer:coarse)').matches);
 let typing=false;
 function follow(dt){
  const pad=active(),st=pad&&oldPads.get(pad.index),keyed=cfg.binds[0].map(k=>keys.has(k)),ease=(now,to,up=45,down=15)=>now+(to-now)*(1-exp(-dt*(to>now?up:down)));
  for(let b=0;b<16;b++){
   const on=!!st?.down[b]||keyed.some((v,i)=>v&&cfg.binds[2][i]===b),deep=on&&b>5&&b<8&&st?.down[b]?max(.35,pad.buttons[b].value||1):+on;
   if(on&&!was[b])glow[b]=1;was[b]=on;press[b]=ease(press[b],deep);glow[b]=on?max(glow[b],.55):glow[b]*exp(-dt*5);
  }
  for(const [name,x,y] of [['left',st?.x||keyed[1]-keyed[0],st?.y||keyed[2]-keyed[3]],['right',st?.rx||0,st?.ry||0]])tilt[name]=[x,y].map((v,i)=>ease(tilt[name][i],v,40,40));
 }

 // ── Schéma : une ligne par bouton du modèle, toujours à la même hauteur. Le nom écrit au bout est celui de l'action qui y est réglée.
 const ROWS={6:[-1,190],4:[-1,258],left:[-1,392],10:[-1,452],12:[-1,512],14:[-1,566],15:[-1,620],13:[-1,674],7:[1,172],5:[1,232],3:[1,292],2:[1,352],1:[1,430],0:[1,506],right:[1,616],11:[1,700],8:[0,176,640],9:[0,176,960]};
 // Sur le téléphone, les boutons se touchent : les noms se répartissent tout autour.
 const AROUND={left:[-1,392],heavy:[1,330],special:[1,430],jump:[1,540],grab:[0,206,880],ult:[0,206,1090],guard:[0,714,860],light:[0,714,1110]};
 const actionName=i=>({7:'boot.smash',8:'boot.shield'})[i]||bindNames[i];
 function calls(phone){
  const B=cfg.binds[2],list=[],moving=hypot(...tilt.left)>.12||was.slice(12).some((v,i)=>v&&B.indexOf(12+i)<4);
  const kb=!phone&&!real().length,names=NAMES[familyOf(active())];
  if(phone){list.push({key:'boot.move',at:AROUND.left,to:['left']});for(let i=4;i<11;i++)list.push({key:actionName(i),at:AROUND[fields[i]],to:[fields[i]]});return list}
  const arms=B.slice(0,4).filter(b=>b>11&&b<16);
  list.push({key:'boot.move',at:ROWS.left,to:arms.length<4?['left',...arms]:familyOf(active())==='ps'?['cross','left']:['left','cross'],lit:moving,cap:kb&&[2,0,3,1].map(i=>keyName(cfg.binds[0][i])).join(' ')});
  let lost=0;
  for(let i=0;i<11;i++){
   const b=B[i];if(i<4&&b>11&&b<16)continue;
   list.push({b,key:actionName(i),at:ROWS[b]||[-1,742+40*lost++],to:ROWS[b]?[b]:[],lit:was[b],cap:kb&&keyName(cfg.binds[0][i]),name:ROWS[b]?names[b]:padNames[b]||'B'+b});
  }
  list.push({key:cfg.cstick?'options.tilts':'boot.smash',at:ROWS.right,to:['right'],lit:hypot(...tilt.right)>.12});
  return list;
 }
 const spot3=new T.Vector3(),screenOf=o=>{o.getWorldPosition(spot3).project(eye);return [800+800*spot3.x,450-450*spot3.y]};
 // grow(i) : de 0 (rétractée dans le bouton) à 1 (tracée, nom compris).
 function diagram(view,phone,grow){
  calls(phone).forEach(({b,key,at:[side,y,x0],to,lit,cap,name},i)=>{
   const k=grow(i),reach=sm(0,.75,k),ink=lit?SPARK:paper,x=side?800+side*418:x0,knee=side?[800+side*380,y]:[x,y+(y<450?24:-24)];if(k<=0)return;
   c.lineWidth=lit?2.6:1.6;c.strokeStyle=c.fillStyle=lit?SPARK:'#e9c9a2';c.lineJoin='round';
   // Le second point d'une même action rejoint la première ligne par le côté, sans couper le premier bouton.
   for(const [j,n] of to.entries()){
    const a=screenOf(view.marks[n]),path=[a,...j?[[knee[0],a[1]+14]]:[],knee,...side?[[x,y]]:[]],legs=path.slice(1).map((p,j)=>hypot(p[0]-path[j][0],p[1]-path[j][1]));let left=reach*legs.reduce((s,l)=>s+l,0);
    c.globalAlpha=.8*min(1,k*4);c.beginPath();c.moveTo(...a);path.slice(1).forEach((p,j)=>{const q=clamp(left/legs[j],0,1);if(q>0)c.lineTo(lerp(path[j][0],p[0],q),lerp(path[j][1],p[1],q));left-=legs[j]});c.stroke();
    disk(...a,lit?6:4,c.fillStyle);if(reach===1&&side)disk(x,y,3,c.fillStyle);
   }
   c.globalAlpha=sm(.6,1,k);const tx=side?x+side*16:x,align=side>0?'left':side?'right':'center';c.letterSpacing='1px';label(tr(key).toUpperCase(),tx,y,27,ink,align,300);
   const w=c.measureText(tr(key).toUpperCase()).width,sub=cap||name;c.letterSpacing='0px';
   if(sub&&side){const wide=(c.font='bold 18px "Bahnschrift", Arial',c.measureText(sub).width)+18,sx=tx+side*(min(w,300)+16+wide/2);if(cap)border(sx-wide/2,y-15,wide,29,1.5,'#8d8a92',6);
    // Les quatre symboles PlayStation reprennent le dessin gravé sur le bouton : aucune police ne les a tous à la même taille.
    if(!cap&&b<4&&view.family==='ps'){c.globalAlpha*=lit?1:.7;c.drawImage(view.glyphs[b].canvas,sx-15,y-15,30,30)}else label(sub,sx,y+1,18,lit?SPARK:GREY,'center')}
  });
  c.globalAlpha=1;
 }

 // ── Image de la manette. on : lumière (0 noir, 1 plein) ; go : route vers le centre de l'écran ; heat : éclat du symbole.
 const eye=new T.PerspectiveCamera(40,16/9,.1,60);eye.position.z=9;eye.updateMatrixWorld();
 let pad=null,phone=null;
 const make=()=>{pad=gamepad();pad.root.visible=false;world.add(pad.root)};
 function scene(u,on,go,heat,mobile){
  if(!pad)make();if(mobile&&!phone){phone=telephone();world.add(phone.root)}
  const view=mobile?phone:pad,{root,parts}=view,fam=familyOf(active());
  clearWorld();root.visible=true;retro.fog();
  if(mobile){if(!view.inked&&iconSheet.naturalWidth){view.paint();view.inked=true}}
  else{
   if(view.family!==fam)engrave(view,fam);
   for(const [name,b] of [['left',10],['right',11]]){const [x,y]=tilt[name];parts[name].rotation.set(-y*.42,x*.42,0);parts[name].position.z=.55-.08*press[b];parts[name].children[0].material.emissive.set(SPARK).multiplyScalar(.3*max(glow[b],hypot(x,y)*.6))}
   for(const b of [0,1,2,3,8,9,12,13,14,15])parts[b].position.z=parts[b].userData.z-(b<4?.14:.07)*press[b];
   for(const [b,s] of [[4,1],[5,-1]]){parts[b].position.y=-.09*press[b];parts[b].rotation.z=.02*s*press[b]}
   for(const b of [6,7])parts[b].rotation.x=-.5*press[b];
   for(let b=0;b<16;b++)if(parts[b]){const m=parts[b].children[0].material;m.emissive.set(b<4?FACE[b]:SPARK).multiplyScalar((b<4?1.1:.55)*(b===9?max(glow[9],.4+.25*sin(u*2.6)):glow[b]))}
  }
  root.scale.setScalar(mobile?.68:.7);root.rotation.set((mobile?.16:.4)+.035*sin(u*.8),.15*sin(u*.55),.012*sin(u*.7));
  parts.gem.scale.setScalar((mobile?.2:.36)*(1+.05*sin(u*2.4))*lerp(1,.5,go));parts.gem.material.color.set('#ff7a1a').lerp(new T.Color(1,1,1),clamp(heat,0,1)).multiplyScalar(1+.6*heat);
  // L'étoile centrale finit au milieu exact de l'image, là où naît le Spark du film.
  root.position.set(0,0,0);root.updateMatrixWorld(true);parts.gem.getWorldPosition(spot3);root.position.set(-spot3.x*go,lerp(.02+.06*sin(u*1.3),-spot3.y,go),0);root.updateMatrixWorld(true);
  lighting.cinema({dim:on*1.05,tint:new T.Color('#ff8436').multiplyScalar(1.5*on),eye:eye.position,grade:{...lighting.profile('studio'),vig:0,bloom:.55}});
  // Un peu de lumière au sol et l'ombre de la manette : sans elles, elle serait collée sur le noir.
  retro.backdrop=true;bg.fillStyle='#000';bg.fillRect(0,0,1600,900);
  if(on>.01)for(const [r,w,h,tone,a] of [[1,680,110,'150,108,84',.42],[1,440,46,'0,0,0',.9]]){bg.save();bg.translate(800,mobile?700:716);bg.scale(w,h);const g=bg.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${tone},${a*on})`);g.addColorStop(.45,`rgba(${tone},${a*on*.42})`);g.addColorStop(1,`rgba(${tone},0)`);bg.fillStyle=g;bg.fillRect(-1,-1,2,2);bg.restore()}
  present(world,eye);
  return view;
 }
 // Grain léger, toujours présent, même sans filtre CRT.
 function dust(){const s=240,x=Math.random()*s|0,y=Math.random()*s|0;c.globalAlpha=.5;for(let i=-x;i<1600;i+=s)for(let j=-y;j<900;j+=s)c.drawImage(grain,i,j);c.globalAlpha=1}
 const spaced=(text,x,y,size,color,gap)=>{c.letterSpacing=gap+'px';label(text,x+gap/2,y,size,color,'center',1480);c.letterSpacing='0px'};

 // ── Déroulé. Chaque écran a son horloge ; une image longue à préparer ne le raccourcit pas.
 const DEV={in:.35,out:3.6,end:4.2},PAD={lines:1,idle:7,wake:2.1};
 let steps=[],stage='',t=0,last=0,idle=0,leaving=-1,review=false,touched=false,from=0,mobile=false,origin='';
 const preparing=()=>cfg.opening?opening.warm():false;
 function next(){
  stage=steps.shift()||'';t=0;idle=0;leaving=-1;from=performance.now();
  // Tout premier lancement : la configuration, qui montre déjà la manette et mène elle-même au film.
  if(stage==='setup')setup.begin();
  if(stage)return;
  if(review){review=false;optionAt('options.pad_guide');return}
  // Le navigateur n'ouvre le son qu'après un geste : sans aucun geste pendant la séquence, l'étincelle attend sur PRESS A BUTTON.
  film(touched||ac?.state==='running');
 }
 // known : un geste a déjà eu lieu.
 const film=known=>{if(cfg.opening){screenId='intro';opening.wake(known)}else{screenId='home';cursor=0;arrive('passe')}};
 function begin(){
  const fresh=cfg.setup<setupDone;steps=[DEVELOPMENT_BUILD&&'dev',fresh?'setup':cfg.guide&&'pad'].filter(Boolean);typing=touched=false;screenId='boot';
  const first=fresh?setup.jobs():[];
  if(cfg.opening||fresh)opening.begin([...first,()=>{if(cfg.guide||fresh)retro.hidden(()=>scene(0,1,0,0,onPhone()))}]);else compileShaders();
  audioOn();next();
 }
 function open(){review=true;steps=['pad'];screenId='boot';next()}
 // Continuer. Un appui qui suit de trop près le précédent, ou une touche restée enfoncée, ne passe rien.
 function press_(){
  touched=true;if(performance.now()-from<350)return;
  if(stage==='dev')t=max(t,DEV.out);else if(leaving<0&&t>.4)leaving=0;
 }
 // typed : touches frappées depuis le dernier pas. Les boutons ne servent ici qu'à essayer la manette : aucun ne part dans les menus.
 function step(typed){
  const all=pads(),edge=k=>all.some(p=>k==null?oldPads.get(p.index)?.buttons.some(Boolean):oldPads.get(p.index)?.buttons[k]);
  if(typed.length){typing=true;touched=true}else if(edge()){typing=false;touched=true}
  if(stage==='dev'?typed.length||edge():typed.some(k=>['Enter','NumpadEnter','Escape'].includes(k))||edge(9)){press_();return}
  if(typed.length||keys.size||all.some(p=>{const s=oldPads.get(p.index);return s&&(s.down.some(Boolean)||s.direction||s.stick)}))idle=0;
 }
 function render(now){
  const dt=clamp(now-last,0,.05);last=now;t+=dt;front.style.cursor='default';
  // La préparation du jeu avance une étape par image, pendant que le message est immobile.
  const busy=!review&&(stage!=='dev'||t>1.2)&&preparing();
  if(stage==='dev'){
   if(busy&&t>DEV.out)t=DEV.out;
   const k=sm(DEV.in,DEV.in+.7,t)*(1-sm(DEV.out,DEV.end-.1,t));box(0,0,1600,900,'#000');
   c.globalAlpha=k;ember(800,268,30+1.5*sin(t*1.8),k*(.92+.08*sin(t*1.8)),'#ff7a1a');
   c.globalAlpha=k;spaced(tr('boot.dev_title'),800,372,46,paper,3);
   tr('boot.dev_body').split('\n').forEach((s,i)=>spaced(s,800,462+i*40,26,'#c4c1c7',.5));
   if(k)dust();c.globalAlpha=1;
   if(t>=DEV.end)next();
   return;
  }
  // Guide sans message de développement : le noir attend la fin de la préparation.
  if(busy){t=0;box(0,0,1600,900,'#000');return}
  follow(dt);idle+=dt;if(leaving<0)mobile=onPhone();
  if(leaving<0&&!review&&idle>=PAD.idle)leaving=0;
  if(leaving>=0)leaving+=dt;
  const v=max(0,leaving),out=x=>1-x;
  const on=sm(.1,1,t)*out(sm(.45,1.35,v)),go=sm(.4,1.5,v),heat=max(.25*max(...glow),sm(.1,.5,v));
  const view=scene(t,review?1:on,review?0:go,review?0:heat,mobile);
  const n=11,grow=i=>sm(PAD.lines+i*.07,PAD.lines+.5+i*.07,t)*out(sm(.05+.02*(n-i),.45+.02*(n-i),v));
  const dark=1-(review?sm(0,.4,t)*out(sm(.05,.35,v)):on);if(dark>0)box(0,0,1600,900,`rgba(0,0,0,${dark})`);
  // L'obscurité recouvre la manette, pas son symbole : il blanchit, se resserre et devient l'étincelle du film.
  if(v&&!review){const k=sm(.6,1.6,v),[x,y]=screenOf(view.parts.gem);ember(x,y,lerp(56,emberSize,k),sm(.1,.4,v))}
  diagram(view,mobile,grow);
  const words=sm(.4,1.1,t)*out(sm(0,.35,v));c.globalAlpha=words;spaced(tr('boot.pad_title'),800,92,44,paper,3);
  c.globalAlpha=words*sm(1.9,2.5,t)*(.72+.18*sin(t*2.6));spaced(tr(mobile?'boot.tap':active()&&!typing?'boot.start':'boot.enter'),800,832,20,GREY,3);c.globalAlpha=1;
  if(words)dust();
  if(v>=(review?.4:PAD.wake))next();
 }
 // La même manette, en direct, posée sur le fond de la première configuration.
 function show(now,on,fond){
  const dt=clamp(now-last,0,.05);last=now;t=now;follow(dt);mobile=onPhone();const view=scene(now,on,0,.25*max(...glow),mobile);fond();diagram(view,mobile,()=>on);
 }
 return {begin,open,show,film,onPhone,active,press:press_,step,render,familyOf,calls,NAMES,get stage(){return stage},get waking(){return leaving>=0},get view(){return mobile?phone:pad},get state(){return {press,glow,tilt,mobile}},screenOf};
})();
