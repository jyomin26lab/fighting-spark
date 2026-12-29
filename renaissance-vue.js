'use strict';
// SPARK REBIRTH À L'ÉCRAN : le corps perdu se brise, le Spark se rassemble, le corps se recompose fragment par fragment.
// Tout se déduit de p.reborn et de l'heure affichée : le ralenti et la pause rejouent la même image, et rien ici ne touche au duel.
const rebirthView=(()=>{
 const T=THREE,{sin,cos,PI,min,max,abs,hypot,sqrt}=Math,TAU=PI*2,saturate=x=>max(0,min(1,x)),ease=x=>1-(1-saturate(x))**3,smooth=x=>(x=saturate(x))*x*(3-2*x);
 const hash=i=>abs(sin(i*127.1+11.7)*43758.5453)%1;
 // Couleurs de chaque discipline : enveloppe, anneaux. Le cœur est toujours blanc.
 const hues=[['#ff7a1a','#9a4dff'],['#3f8dff','#e8f6ff'],['#2f7bff','#7fe4ff'],['#c2491c','#ffb24a'],['#12c46a','#ffe03a'],['#e0301a','#ffc23a'],['#ff2a12','#ffc02a'],['#128fd0','#46e0ff'],['#6a3fe0','#ffb84a'],['#d60070','#f4b52e'],['#16c79a','#ffd67a'],['#c0142a','#8ff6ff']];
 const divergent=p=>!!morphology.custom(p.id);
 const chest=1.15,sway=(p,t)=>feel.hoverSway*sin(t*feel.hoverRate+p.i*2);
 // ── Corps en fragments. Chaque géométrie reçoit deux attributs de plus (les siens ne changent pas) : le centre et le tirage du
 // fragment auquel appartient la face, et son rang d'arrivée. Bassin, torse, épaules, bras, jambes, mains, pieds, tête, puis accessoires.
 const ranks={bras:.24,'avant-bras':.31,cuisse:.36,jambe:.43,main:.5,pied:.52,visage:.58,ceinture:.68,ballon:.72,club:.7};
 function chip(mesh){
  const g=mesh.geometry;if(g.attributes.shard)return;
  const P=g.attributes.position,n=P.count,cells=new Map(),of=[],shard=new Float32Array(n*4),rank=new Float32Array(n),base=mesh.name.replace(/-?\d+$/,'');
  for(let i=0;i<n;i+=3){
   const c=[0,1,2].map(a=>(P.array[i*3+a]+P.array[i*3+3+a]+P.array[i*3+6+a])/3),key=c.map(v=>Math.floor(v/.17)).join();
   if(!cells.has(key))cells.set(key,{c:[0,0,0],n:0,s:hash(cells.size+n)});
   const o=cells.get(key);o.n++;c.forEach((v,a)=>o.c[a]+=v);of.push(o);
  }
  for(let i=0;i<n;i++){const o=of[i/3|0],y=o.c[1]/o.n;shard.set([o.c[0]/o.n,y,o.c[2]/o.n,o.s],i*4);rank[i]=(ranks[base]??.2*saturate((y+.15)/.75))+.08*o.s}
  g.setAttribute('shard',new T.BufferAttribute(shard,4));g.setAttribute('rank',new T.BufferAttribute(rank,1));
 }
 const head=`attribute vec4 shard;attribute float rank;uniform float uK,uBreak,uMany;uniform vec3 uCore,uPush,uTint;varying float vHeat;varying vec3 vTint;
vec3 turned(vec3 v,vec3 a,float w){return mix(dot(a,v)*a,v,cos(w))+cross(a,v)*sin(w);}
float dice(float n){return fract(sin(n*91.7+shard.w*417.3)*4373.7);}
`;
 // Le déplacement se fait dans le monde, après la pose : la place finale est celle de la face sur le corps, au point près.
 const move=`vec4 flying=modelMatrix*vec4(transformed,1.);{
 vec3 H=(modelMatrix*vec4(shard.xyz,1.)).xyz,R=flying.xyz-H,A=normalize(vec3(dice(1.),dice(2.),dice(3.))-.5+vec3(.001,0.,0.));
 vec3 D=normalize(vec3(dice(4.),dice(5.),dice(6.))-.5+vec3(0.,.001,0.));
 if(uBreak>.5){
  float e=clamp((uK-.4*dice(7.))/.6,0.,1.);
  H+=(uPush*(.5+dice(8.))+D*(1.1+1.5*dice(9.)))*(1.-(1.-e)*(1.-e))+vec3(0.,.5*e*e,0.);
  R=turned(R,A,e*(5.+8.*dice(10.)))*(1.+.6*e)*(1.-e*e);vHeat=min(1.,e*1.8);
 }else{
  float e=clamp((uK-rank)/.2,0.,1.),c=1.-pow(1.-e,3.),far=1.-c;
  vec3 S=uCore+D*vec3(1.2+1.3*dice(8.),1.+dice(9.),.9);
  H=uCore+turned(mix(S,H,c)-uCore,normalize(vec3(.25*(dice(11.)-.5),1.,.35*(dice(12.)-.5))),far*(3.+2.5*dice(10.)+uK*4.));
  R=turned(R,A,far*(6.+6.*dice(10.)))*mix(.75*smoothstep(rank-.3,rank,uK),1.,c);vHeat=max(far,.55*(1.-smoothstep(.86,1.,uK))+.45*(1.-smoothstep(rank+.2,rank+.34,uK)));
 }
 // Athlète personnalisé : chaque fragment a sa couleur.
 flying.xyz=H+R;vTint=mix(uTint,.55+.45*cos(6.283*(dice(13.)+vec3(0.,.33,.67))),uMany);}
vec4 mvPosition=viewMatrix*flying;gl_Position=projectionMatrix*mvPosition;`;
 const crews=new WeakMap();
 function broken(obj,k,breaking,core,push,tint,many){
  let m=crews.get(obj);
  if(!m){
   const U={uK:{value:0},uBreak:{value:0},uCore:{value:new T.Vector3()},uPush:{value:new T.Vector3()},uTint:{value:new T.Color()},uMany:{value:0}};
   m=obj.skin.clone();m.side=T.DoubleSide;m.userData={U};crews.set(obj,m);
   m.onBeforeCompile=function(s){
    T.Material.prototype.onBeforeCompile.call(this,s);Object.assign(s.uniforms,U);
    s.vertexShader=head+s.vertexShader.replace('#include <project_vertex>',move);
    s.fragmentShader='varying float vHeat;varying vec3 vTint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
     'float lit=dot(outgoingLight,vec3(.35)),edge=1.-abs(normal.z);outgoingLight=mix(outgoingLight,vTint*(.45+lit)+vec3(.7*vHeat*vHeat*vHeat*edge),vHeat);\n#include <opaque_fragment>');
   };
  }
  const U=m.userData.U;U.uK.value=k;U.uBreak.value=+breaking;U.uCore.value.copy(core);U.uPush.value.copy(push);U.uTint.value.set(tint);U.uMany.value=+many;
  m.color.copy(obj.skin.color);m.emissive.copy(obj.skin.emissive);
  obj.glow(0,0);obj.root.traverse(o=>{if(o.material===obj.skin){chip(o);o.frustumCulled=o.castShadow=false;o.material=m}});
 }
 // Appelé par actor() avant chaque dessin : la matière d'origine revient toujours, quelle que soit la façon dont la renaissance s'arrête.
 function whole(obj){const m=crews.get(obj);if(m)obj.root.traverse(o=>{if(o.material===m){o.material=obj.skin;o.castShadow=true}})}

 // ── Noyau : un jeu de volumes par combattant, construit une fois et réutilisé.
 const seats=[null,null],at=new T.Vector3(),q0=new T.Quaternion(),e0=new T.Euler(),s0=new T.Vector3(),mx=new T.Matrix4(),col=new T.Color(),col2=new T.Color(),V=(x,y,z=0)=>new T.Vector3(x,y,z);
 function seat(i){
  if(seats[i])return seats[i];
  const light={transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending},root=new T.Group();
  const core=new T.Mesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.75,flatShading:true}));
  const shell=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({...light,flatShading:true,emissive:0xffffff}));
  shell.material.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float edge=1.-abs(normal.z);diffuseColor.a*=.25+.9*edge*edge;outgoingLight*=.5+1.4*edge;\n#include <opaque_fragment>')};
  const ball=makeBall(2);ball.material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,emissive:0x5fb4ff,emissiveIntensity:.45});
  // Anneaux tracés d'un geste : ouverts, pleins au milieu, effilés aux deux bouts.
  const trait=i=>{const o=TAU*(.66+.06*(i%4)),g=new T.TorusGeometry(1,.055,3,44,o),a=g.attributes.position;for(let j=0;j<a.count;j++){const x=a.getX(j),y=a.getY(j),u=(j%45)/44,k=sin(PI*u)**.6,q=o*u;a.setXYZ(j,cos(q)+(x-cos(q))*k,sin(q)+(y-sin(q))*k,a.getZ(j)*k)}return g};
  const rings=Array.from({length:5},(_,i)=>new T.Mesh(trait(i),new T.MeshBasicMaterial({...light})));
  const bits=[new T.TetrahedronGeometry(1),new T.OctahedronGeometry(1)].map(geo=>{const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true,emissive:0x9a9a9a}),130);m.setColorAt(0,col);m.frustumCulled=false;return m});
  root.add(core,shell,ball,...rings,...bits);root.traverse(o=>{if(o.isMesh)o.renderOrder=4});world.add(root);
  return seats[i]={root,core,shell,ball,rings,bits,n:[0,0]};
 }
 function bit(S,i,x,y,z,size,spin,color){
  const k=i&1,m=S.bits[k];if(size<=.004||S.n[k]>=130)return;
  mx.compose(at.set(x,y,z),q0.setFromEuler(e0.set(spin,spin*1.6+i,spin*.7)),s0.set(size,size*(.6+.8*hash(i+3)),size));
  m.setMatrixAt(S.n[k],mx);m.setColorAt(S.n[k]++,color);
 }
 // Bord visible le plus proche du point de sortie : un corps perdu hors champ se brise là où l'œil l'a quitté.
 function exit(p){
  const f=p.reborn.fall,w=max(2,viewSpan/2-2),h=max(1.5,viewSpan*9/32-1.9),X=cam.userData.lookX??0,Y=cam.userData.lookY??2.5;
  return [clamp(f.x,X-w,X+w),clamp(f.y,Y-h+.9,Y+h-1.2)];
 }
 // Point que la caméra regarde pour ce joueur : l'adversaire d'abord, puis peu à peu le Spark. Le corps projeté ne compte plus.
 function focus(p,q){
  const total=feel.breakTime+feel.orbWait+feel.orbTime,k=smooth(p.reborn.t/max(1,total));
  return {x:q.reborn?p.x:q.x+(p.x-q.x)*k,y:(q.reborn?0:q.y)*(1-k)+p.y*k};
 }
 const tintOf=(p,t)=>divergent(p)?'#'+col.setHSL((t*.13+p.i*.5)%1,.75,.72).getHexString():hues[p.id][0];

 function body(p,t,alt){
  const {name,k}=rebirthPhase(p),s=p.reborn,S=seat(p.i),id=p.id,tint=tintOf(p,t),own=morphology.custom(id)?.colors,ring=own?.edge||hues[id][1],glow=feel.orbGlow;
  const y=p.y+sway(p,t),core=V(p.x,y+chest,0),[ex,ey]=exit(p),many=divergent(p);
  const mix=(i,w)=>{many?col2.setHSL((hash(i)+t*.1)%1,.85,.62):col2.set(i%3?tint:ring);return col2.lerp(col.set('#ffffff'),w)};
  S.n[0]=S.n[1]=0;S.root.visible=true;
  const show=(o,size)=>{o.visible=size>.01;o.scale.setScalar(max(.01,size));o.position.copy(core)};
  let orb=0,held=0,turn=0;
  if(name==='DISINTEGRATION'){
   const f=s.fall,v=hypot(f.vx,f.vy)||1,push=V(f.vx/v*min(2.4,v*5),f.vy/v*min(2.4,v*5)),o=actor(f,t,ex,ey,1,alt);
   broken(o,k,true,core,push,tint,many);
   for(let i=0,l=feel.shards;i<l;i++){
    const u=saturate((k-.35*hash(i+5))/.65),a=TAU*hash(i),r=ease(u)*(1.2+2.1*hash(i+9));
    if(u)bit(S,i,ex+cos(a)*r+push.x*u,ey+1.1+sin(a)*r*.8+push.y*u,(hash(i+2)-.5)*2,(.05+.1*hash(i+4))*(1-u*u),t*6+i,mix(i,u));
   }
  }else if(name==='SPARK_FORMATION'){
   orb=ease(k*1.15);turn=1-k;
   // Les éclats du corps traversent l'arène en arc et tombent dans le noyau : l'œil suit le joueur jusqu'à son point de retour.
   for(let i=0,l=feel.shards;i<l;i++){
    const u=saturate((k-.4*hash(i+5))/.6),c=u*u*(3-2*u),bend=sin(PI*c)*(1.2+2.4*hash(i+6))*(i%2?1:-1),dx=core.x-ex,dy=core.y-ey-1,d=hypot(dx,dy)||1;
    const a=TAU*hash(i),r=(1.3+2*hash(i+9))*(1-c);
    if(u<1)bit(S,i,ex+cos(a)*r+dx*c-dy/d*bend,ey+1+sin(a)*r*.8+dy*c+dx/d*bend,(hash(i+2)-.5)*2*(1-c),(.035+.06*hash(i+4))*min(1,.25+k*4),t*7+i,mix(i,.35+.5*c));
   }
  }else if(name==='BODY_RECONSTRUCTION'){
   orb=1-smooth(k*1.1)*.72;held=k;
   const holo=ghostModel(0,p.i,id),m=holo.flat;
   holo.root.visible=true;holo.root.position.set(p.x,y,-.02);holo.pose(p,t);m.color.set(tint);m.opacity=.3*min(1,k*7)*(1-smooth((k-.55)/.4));
   const o=actor(p,t,p.x,y,modOf(p,'size'),alt);broken(o,k,false,core,V(0,0),tint,many);
   for(let i=0,l=feel.shards*.6;i<l;i++){
    const u=saturate((k-.75*hash(i+5))/.25),a=TAU*hash(i)+t*(2+2*hash(i+7))*(i%2?1:-1),r=(.7+1.5*hash(i+9))*(1-ease(u));
    if(u<1)bit(S,i,core.x+cos(a)*r,core.y+(hash(i+1)-.5)*2.2*(1-u*.6),sin(a)*r,(.03+.055*hash(i+4))*min(1,k*8),t*6+i,mix(i,.3));
   }
  }else{
   held=1;const o=actor(p,t,p.x,y,modOf(p,'size'),alt);o.glow(...vfx.glow(p));
  }
  // Cœur : lent, il bat. Enveloppe : rotation propre. Chez Téo, le cœur prend un instant la forme de son ballon.
  const beat=1+.12*sin(t*7),sport=id===2;
  show(S.core,sport?0:.17*orb*beat);S.core.rotation.set(t*.7,t*.9,0);show(S.ball,sport?1.15*orb*beat:0);S.ball.rotation.set(t,t*1.7,0);
  show(S.shell,.44*orb*(1+.05*sin(t*5+1)));S.shell.rotation.set(-t*.8,t*1.3,t*.4);S.shell.material.color.set(tint);S.shell.material.emissive.set(tint);S.shell.material.emissiveIntensity=.45*glow;S.shell.material.opacity=.8;
  // Jamais vus par la tranche : un anneau de profil se lit comme un trait.
  // Anneaux : orientations différentes, ils se resserrent sur le noyau, puis veillent sur le corps suspendu.
  S.rings.forEach((r,i)=>{
   const on=i<feel.orbRings&&(orb||held),size=held?1.02+.1*i:(.62+.24*i)+turn*(1.6+.7*i);
   show(r,on?size*min(1,orb*3+held*3):0);r.material.color.set(i%2?tint:ring);r.material.opacity=min(1,(held===1?.3:.75)*glow/1.5);
   held===1?r.rotation.set(PI/2+.18*sin(t*1.1+i*2),.18*cos(t*.9+i*2),0):r.rotation.set((i%2?-1:1)*(.75+.35*sin(t*1.7+i)),(i%3-1)*.7+.35*cos(t*1.3+i*2),t*(1+i));
   if(held===1){r.position.y=core.y-chest+.12+.62*i;r.visible=on&&i<2}
  });
  // Fragments en orbite : vitesses et distances variées, attirés peu à peu.
  if(orb||held)for(let i=0;i<feel.orbiters;i++){
   if(held===1&&i%3)continue;
   const a=t*(1.4+2.6*hash(i+30))*(i%2?1:-1)+TAU*hash(i+20),r=(held?.8+.45*hash(i+40):(.62+.7*hash(i+40))+1.5*turn*hash(i+41)),tip=(hash(i+50)-.5)*2.2;
   bit(S,i,core.x+cos(a)*r,core.y+sin(a)*r*sin(tip)+(held?(hash(i+60)-.5)*1.7:0),sin(a)*r*cos(tip),(.03+.04*hash(i+70))*min(1,orb*2+held),t*4+i,mix(i,.25));
  }
  S.bits.forEach((m,i)=>{m.count=S.n[i];m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true});
 }

 // ── Halos et signature de la discipline, dessinés avec les outils de vfx.js.
 function draw(g,p,{quad,gather,arc,stone,part,pal,floor},M){
  const t=g.clock,i=p.i,id=p.id,glow=feel.orbGlow/1.5,build=clamp(morphology.get(id).height,.75,1.2);
  if(!p.reborn){
   // Protection : résidus de Spark autour du corps, de moins en moins nombreux.
   const k=p.protect/p.protectMax,y=p.y+1.1;
   quad(M.GLOW,p.x,y,-.72,3.4*build,4*build,pal,0,{alpha:(.12+.4*k)*glow});
   for(let j=0,l=Math.ceil(9*k);j<l;j++){const c=(t*(.014+.01*hash(j))+hash(j+4))%1,a=TAU*hash(j+8)+c*2.5,d=.75+.35*hash(j+2);quad(j%3?M.SHARD:M.ORB,p.x+cos(a)*d*(1-.3*c),p.y+.1+c*2.4,sin(a)>0?1.2:-.8,.34*(1-c),j%3?.1*(1-c):.34*(1-c),pal,0,{rot:PI/2+a*.2,seed:j,alpha:min(1,c*6)*.9})}
   return;
  }
  const {name,k}=rebirthPhase(p),[ex,ey]=exit(p),x=p.x,y=p.y+sway(p,t/60)+chest;
  if(name==='RESPAWN_DELAY')return;
  if(name==='DISINTEGRATION'){
   quad(M.GLOW,ex,ey+1.1,-.7,6*k+1,6*k+1,pal,0,{alpha:(1-k)*.7*glow});
   for(let j=0;j<16;j++){const u=saturate((k-.4*hash(j))/.6),a=TAU*hash(j+7),d=ease(u)*(1.4+2.4*hash(j+3));if(u&&u<1)quad(M.STREAK,ex+cos(a)*d,ey+1.1+sin(a)*d*.8,1.3,(.5+.8*hash(j+1))*(1-u),.1,pal,u*.5,{rot:a,seed:j})}
   return;
  }
  const forming=name==='SPARK_FORMATION',hover=name==='REBIRTH_HOVER',e=forming?k:1,calm=hover?.45:1;
  quad(M.GLOW,x,y,-.74,(hover?3.6:2+2.2*e),(hover?4.4:2+2.2*e),pal,0,{alpha:.55*e*calm*glow});
  if(forming){
   gather(x,y,18,3.4,pal,t,.022,.75,i*50);
   for(let j=0;j<7;j++){const u=(k*1.25-.25*hash(j+9))%1,a=TAU*hash(j)+u*2.6;if(u>0)quad(M.STREAK,x+cos(a)*3.6*(1-u),y+sin(a)*2.8*(1-u),1.2,1*(1-u)+.2,.12,pal,.1,{rot:a+PI*.65,seed:j,alpha:min(1,u*6)})}
   quad(M.STAR,x,y,-.6,2+1.6*k,2+1.6*k,pal,0,{rot:t*.03,extra:.5+.5*k,alpha:k*glow});
  }else if(!hover){
   gather(x,y,10,2.2,pal,t,.03,.5,i*50);quad(M.STAR,x,y,-.6,3.4*(1-k*.6),3.4*(1-k*.6),pal,0,{rot:-t*.03,extra:.7,alpha:(1-k)*glow});
  }
  // Signature. w : force, z : hauteur du corps suspendu.
  // Le corps passe avant sa signature : elle s'efface à moitié pendant qu'il se recompose.
  const veil=forming||hover?.8:.42,w=e*calm,feet=y-chest,ground=floor(x,feet);
  if(divergent(p))for(let j=0;j<6;j++){const a=t*.05+j*TAU/6;quad(M.ORB,x+cos(a)*1.35,y+sin(a)*.5,sin(a)>0?1.2:-.8,.3*w,.3*w,11+j*3%9)}
  if(id===0){ // un panneau de lumière : cerceau sous le noyau, lattes de parquet qui montent
   quad(M.RING,x,feet-.05,.5,2.9*w,.8*w,pal,.3,{seed:3});quad(M.RING,x,feet-.45,.5,2.1*w,.55*w,pal,.38,{seed:4,alpha:.7});
   if(!hover)for(let j=0;j<7;j++){const c=(t*.02+hash(j))%1,a=TAU*hash(j+3)+c*3;stone(x+cos(a)*1.5*(1-c*.5),feet-.7+c*2.6,sin(a),.12*sin(PI*c),t*.05+j,3)}
  }else if(id===1){ // courants d'eau en spirale
   quad(M.SPIRAL,x,y,-.6,3.4*w,3.4*w,pal,.08,{seed:2,alpha:veil});quad(M.SPIRAL,x,feet+.05,.45,2.8*w,.7*w,pal,.05,{seed:5});
   for(let j=0;j<4;j++){const a=-t*.06+j*TAU/4;quad(M.ORB,x+cos(a)*1.25,y+.4*sin(a*2),sin(a)>0?1.2:-.9,.24*w,.3*w,pal)}
  }else if(id===2){ // électricité bleue
   for(let j=0,s=(t/6|0)*7;j<(hover?1:4);j++){const a=TAU*hash(s+j*5),r=.35,d=.95+.6*hash(s+j);arc(x+cos(a)*r,y+sin(a)*r,x+cos(a+.8)*d,y+sin(a+.8)*d,.05,pal,s+j*11)}
   for(let j=0;j<3;j++){const a=t*.09+j*TAU/3;quad(M.STREAK,x+cos(a)*1.3,y+sin(a)*1.3*.45,sin(a)>0?1.2:-.8,.9*w,.13,pal,.1,{rot:atan(a),seed:j})}
  }else if(id===3){ // la terre remonte vers lui
   for(let j=0;j<8;j++){const c=(t*.012+hash(j))%1,a=TAU*hash(j+5)+c*2;stone(x+cos(a)*(1.7-.7*c),feet-.6+c*2.3,sin(a)*.9,.17*sin(PI*c)*w,t*.04+j,j)}
   quad(M.RING,x,feet,.45,2.6*w,.65*w,pal,.35,{seed:3});
  }else if(id===4){ // vent tournant
   quad(M.SPIRAL,x,feet+.1,.45,3.2*w,.8*w,pal,.05,{seed:2});
   for(let j=0;j<3;j++)quad(M.SLASH,x,y-.5+.5*j,j%2?-.7:1.2,2.9*w*p.face,.75*w,pal,.32+.05*j,{rot:-t*.075+j*2.1,seed:j,alpha:.8});
  }else if(id===5){ // blocs massifs qui gravitent, force dans les épaules
   for(let j=0;j<7;j++){const a=t*.028+j*TAU/7;stone(x+cos(a)*1.45,y-.5+.75*sin(j*2.1)+.05*sin(t*.1+j),sin(a),(.14+.12*hash(j))*w,a+j,j)}
   for(const n of ['bras-1','bras1']){const h=part(n);if(h)quad(M.STAR,h[0],h[1],1.3,1.3*w,1.3*w,pal,0,{rot:-t*.02,extra:.5})}
  }else if(id===6){ // couronne de flammes
   quad(M.AURA,x,feet+1.5,-.78,2.7*w,3.7*w,pal,0,{seed:i+1,alpha:veil});
   for(let j=0;j<6;j++){const a=t*.05+j*TAU/6;quad(M.AURA,x+cos(a)*1.25,feet+.25+.12*sin(a),sin(a)>0?1.2:-.6,.5*w,.8*w,pal,0,{seed:j+3})}
  }else if(id===7){ // remontée des abysses
   if(!hover)quad(M.TORNADO,x,y+.1,-.76,2.6*w,3.6*w,pal,.12,{seed:2,alpha:veil});
   for(let j=0;j<8;j++){const c=(t*.016+hash(j))%1,z=(.16+.2*hash(j+1))*(1-c*.4)*w;quad(M.BUBBLE,x+(hash(j+2)-.5)*2.4*(1-c*.4),feet-.3+c*2.8,1.3,z,z,pal,0,{seed:j})}
  }else if(id===9){ // un lotus de cristal s'ouvre sous elle, la poudre retombe
   for(let j=0;j<7;j++){const a=PI*(.08+.84*j/6);quad(M.AURA,x+cos(a)*.95*w,feet+.15+sin(a)*.55*w,-.7,.55*w,1.25*w,pal,0,{rot:a-PI/2,seed:j+3,alpha:veil})}
   for(let j=0;j<8;j++){const c=(t*.013+hash(j))%1,a=TAU*hash(j+5)+c*2.4;quad(j%2?M.STAR:M.SHARD,x+cos(a)*1.3*(1-.4*c),feet-.2+c*2.7,sin(a)>0?1.2:-.8,(j%2?.34:.3)*sin(PI*c)*w,(j%2?.34:.1)*sin(PI*c)*w,j%3?pal:34,0,{rot:a,seed:j,extra:.6})}
  }else if(id===10){ // la peinture monte autour d'elle, par larges traits
   for(let j=0;j<3;j++){const c=(t*.011+j/3)%1;alessiaView.anneau(x,feet+.1+2.6*c,(1.35-.35*c)*w,.34*w,t*.07+j*2.1,TAU*.72,.2*sin(PI*c)*w)}
  }else{ // orbites de visée et gravité
   quad(M.CIRCLE,x,y,-.6,3.1*w,3.1*w,pal,0,{rot:t*.02,extra:e,alpha:veil});quad(M.CIRCLE,x,feet+.02,.45,2.6*w,.6*w,pal,0,{extra:1,alpha:veil});
  }
  // Repère au sol de l'endroit où il va tomber.
  if(hover&&ground!=null)quad(M.RING,x,ground+.05,.4,1.9,.42,pal,.45,{seed:6,alpha:.45});
 }
 const atan=a=>Math.atan2(cos(a)*.45,-sin(a));

 // Instants : corps retrouvé, départ, fin de la protection.
 function event(g,e,{quad,sparks,debris,floor,pal},M){
  const u=e.age/(e.key==='end'?18:24),{x,y}=e;if(u>=1||e.key==='break'||e.key==='form'||e.key==='build')return;
  const flash=cfg.flash?1:.45,seed=e.i*7+3;
  if(e.key==='end'){quad(M.RING,x,y,-.6,3.4*(1-u*.5),3.8*(1-u*.5),pal,.45+.5*u,{seed,alpha:.6*(1-u)});sparks(x,y,7,u,1.7,pal,seed,.5);return}
  quad(M.RING,x,y,-.6,2+5*u,2+5*u,pal,u,{seed});quad(M.GLOW,x,y,-.65,6,6,pal,0,{alpha:(1-u)*.8*flash});
  if(e.key==='ready'){quad(M.STAR,x,y,1.5,4.2*(1-u),4.2*(1-u),pal,0,{rot:.785,extra:1,alpha:(1-u)*flash});return}
  quad(M.RING,x,y-1,.5,2+5*u,.5+1.1*u,pal,u,{seed:seed+1});sparks(x,y,14,u,3.4,pal,seed,1.1);
  // L'onde de Lin est purement visuelle : elle ne touche personne.
  if(e.id===5){const f=floor(x,y);if(f!=null){quad(M.RING,x,f+.08,.5,3+7*u,.8+1.3*u,pal,u,{seed:4});debris(x,f,9,e.age,2.8,seed,.14)}}
 }
 // Lueur du corps : franche en suspension, puis à la mesure de la protection qui reste. Flashs réduits : elle ne bat plus, mais reste visible.
 function glow(p,clock,palette){
  const beat=cfg.flash?.75+.25*sin(clock/60*10):.7;
  return [palette[3],p.reborn?(cfg.flash?.42+.1*sin(clock/60*3):.42):max(.22,p.protect/p.protectMax)*beat];
 }
 return {body,draw,event,glow,whole,focus,seat};
})();
