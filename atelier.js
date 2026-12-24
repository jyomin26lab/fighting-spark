'use strict';
// Atelier d'animation : ouvrir le jeu avec #atelier à la fin de l'adresse. Rien ici ne touche au jeu normal.
// Chaque coup est rejoué dans un vrai duel (même moteur, mêmes poses, mêmes effets) contre une cible immobile,
// pour comparer image par image avec la fiche de référence de l'athlète (references/<prénom>.jpg).
function atelier(){
 const {sin,cos,PI,floor,max,min}=Math;
 // Référence, coup, entrées de l'athlète par pas (n=0 : premier pas du coup), entrées de la cible, distance, mise en place.
 // Les cadres de la fiche sont en pixels d'une image de 2000 × 1125.
 const on=(...steps)=>n=>steps.includes(n);
 const sheets={6:[
  ['01','Flash Combination','jab',n=>[0,14,30].includes(n)&&{light:true},[180,80,460,245]],
  ['02','Pushing Teep','side',n=>!n&&{light:true,x:1},[640,80,320,245]],
  ['03','Rising Elbow','up',n=>!n&&{light:true,y:1},[960,80,290,245]],
  ['04','Low Kick','down',n=>!n&&{light:true,y:-1},[1250,80,365,245]],
  ['05','Charging Knee','dash',n=>n<0?{x:1}:!n&&{light:true,x:1},[1615,80,385,245],{x:-3.2}],
  ['06','Tiger Roundhouse','heavy',n=>n>=0&&n<=18&&{heavy:true,x:1},[180,330,570,245]],
  ['07','Ascending Tiger Knee','heavyU',n=>n>=0&&n<=10&&{heavy:true,y:1},[750,330,490,245]],
  ['08','Sweeping Storm','heavyD',n=>n>=0&&n<=10&&{heavy:true,y:-1},[1240,330,760,245]],
  ['09','Rotating Elbows','air',n=>n===-8?{jump:true}:!n&&{light:true},[180,580,355,245]],
  ['10','Flying Knee','airF',n=>n===-8?{jump:true}:!n&&{light:true,x:1},[535,580,360,245]],
  ['11','Reverse Heel','airB',n=>n===-8?{jump:true}:!n&&{light:true,x:-1},[895,580,360,245],{x:2.6}],
  ['12','Sky Kick','airU',n=>n===-8?{jump:true}:!n&&{light:true,y:1},[1255,580,360,245]],
  ['13','Meteor Elbow','airD',n=>n===-8||n===0?{jump:true}:n===6&&{light:true,y:-1},[1615,580,385,245],{d:1.4}],
  ['14','Tiger\'s Breath','special',n=>n>=0&&n<=36&&{special:true},[180,830,520,245],{d:4.2}],
  ['15','Blazing Rush','specialF',n=>!n&&{special:true,x:1},[700,830,540,245],{d:2.6}],
  ['16','Heaven\'s Knee','specialU',n=>!n&&{special:true,y:1},[1240,830,305,245]],
  ['17','Iron Guard','specialD',n=>!n&&{special:true,y:-1},[1545,830,455,245],{rival:on(2)}],
  ['—','Ultime','ult',n=>!n&&{ult:true},null]
 ],2:[
  // Téo : fiche references/teo.jpg. Le tir à effet a une entrée par direction du stick.
  ['01','Street Juggling','jab',n=>[0,14,30].includes(n)&&{light:true},[440,30,410,180]],
  ['02','Outside Touch','side',n=>!n&&{light:true,x:1},[850,30,280,180]],
  ['03','Sombrero Flick','up',n=>!n&&{light:true,y:1},[1130,30,285,180]],
  ['04','Sliding Tackle','down',n=>!n&&{light:true,y:-1},[1415,30,285,180],{d:1.6}],
  ['05','Body Feint Rush','dash',n=>n<0?{x:1}:!n&&{light:true,x:1},[1700,30,300,180],{x:-3.2}],
  ['06','Thunder Shot','heavy',n=>n>=0&&n<=18&&{heavy:true,x:1},[440,228,555,175]],
  ['07','Sky Rocket Volley','heavyU',n=>n>=0&&n<=10&&{heavy:true,y:1},[995,228,500,175]],
  ['08','Double Spin Tackle','heavyD',n=>n>=0&&n<=10&&{heavy:true,y:-1},[1495,228,505,175]],
  ['09','Around the World','air',n=>n===-8?{jump:true}:!n&&{light:true},[440,425,310,175]],
  ['10','Flying Volley','airF',n=>n===-8?{jump:true}:!n&&{light:true,x:1},[750,425,310,175]],
  ['11','Scorpion Kick','airB',n=>n===-8?{jump:true}:!n&&{light:true,x:-1},[1060,425,310,175],{x:2.6}],
  ['12','Power Header','airU',n=>n===-8?{jump:true}:!n&&{light:true,y:1},[1370,425,305,175]],
  ['13','Meteor Bicycle Kick','airD',n=>n===-8||n===0?{jump:true}:n===10&&{light:true,y:-1},[1675,425,325,175],{d:.5}],
  ...[['normal',0,0],['curve shot',0,1],['trivela',0,-1],['knuckleball',-1,0]].map(([v,x,y])=>
   ['14','Curve Master · '+v,'special',n=>n<0?null:!n?{special:true}:n<=20?{special:true,x,y}:n<=44&&{x,y},[15,625,555,185],{d:4.2}]),
  ['15','Elastico Rush','specialF',n=>!n&&{special:true,x:1},[570,625,485,185],{d:1.6}],
  ['16','Rainbow Ascension','specialU',n=>!n&&{special:true,y:1},[1055,625,470,185]],
  ['17','Perfect Control','specialD',n=>!n&&{special:true,y:-1},[1525,625,475,185],{rival:on(2)}],
  ['18','Penalty Shot','grab',n=>!n?{grab:true}:n>=3&&n<=24&&{x:1},[15,833,285,145]],
  ['19','Roulette Reversal','grab',n=>!n?{grab:true}:n>=3&&n<=24&&{x:-1},[295,833,285,145]],
  ['20','Sombrero Launch','grab',n=>!n?{grab:true}:n>=3&&n<=24&&{y:1},[575,833,285,145]],
  ['21','Ball Bounce','grab',n=>!n?{grab:true}:n>=3&&n<=24&&{y:-1},[855,833,295,145]],
  ['—','Ultime','ult',n=>!n&&{ult:true},null]
 ]};
 for(const k in sheets)sheets[k]=sheets[k].map(([ref,name,key,input,crop,o={}])=>({ref,name,key,input,crop,...o}));
 let entries=sheets[2];
 const speeds=[.1,.25,.5,1,2],cams=[['Jeu',PI/20,0],['Profil, comme la fiche',0,0],['Trois-quarts',PI/14,.55],['Plongée',PI/5,0],['Contre-plongée',-PI/16,0]];
 const S={id:2,e:0,frame:0,play:true,speed:3,cam:1,zoom:150,fx:true,rival:true,boxes:false,bones:false,paths:true,ref:1,alpha:.5,sim:null,info:null,
  turn:0,spin:false,look:0,compare:0};
 // Rendus de contrôle de l'éditeur de morphologie : silhouette noire (test de lisibilité) et fil de fer (triangles).
 const black=new THREE.MeshBasicMaterial({color:0x000000}),wire=new THREE.MeshBasicMaterial({color:0x1b1b2a,wireframe:true});
 const accessory=/^(ballon|club|esprit|aileron)/;
 const lineupOrder=[3,5,1,6,2,8,7,4,0];
 const refs=new Map();window.atelierState=S;
 function image(id){
  // La fiche est cherchée à côté de la page, puis un dossier au-dessus (dist/).
  if(!refs.has(id)){const img=new Image(),file='references/'+roster[id].name.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'')+'.jpg';
   img.onerror=()=>{if(!img.src.includes('../'))img.src='../'+file};img.src=file;refs.set(id,img)}
  const img=refs.get(id);return img.complete&&img.naturalWidth?img:null;
 }
 function prepare(){
  const e=entries[S.e],rival=S.id===1?0:1,g=new Duel([S.id,rival],0,0),[a,b]=g.ps;
  g.map={...g.map,edge:12,shelves:[],ground:[]};a.meter=100;a.x=e.x??-.8;b.x=a.x+(e.d??1.25);
  return {g,n:0,list:[]};
 }
 function step(s){
  const e=entries[S.e],n=s.n++-10,[a]=s.g.ps;
  const u={...neutral(),...(e.input(n)||{})},v={...neutral(),...(e.rival?.(n)?{light:true}:{})};
  s.g.tick([u,v]);
  s.list=s.list.filter(f=>++f.age<=fxLife);
  for(const f of s.g.events)if(visualEvents.has(f.type))addEffect(f,0,s.list);
  return a;
 }
 // Un passage complet pour connaître la durée de la boucle, l'image d'impact et les trajectoires.
 function survey(){
  const s=prepare(),[a,b]=s.g.ps,body=[],zone=[],shot=[];let impact=-1,first=-1,end=180;
  for(let i=0;i<180;i++){
   step(s);
   if(first<0&&s.n>10&&active(a.act))first=i;
   // L'impact : la première touche pendant que le coup est actif (pas celle d'un projectile parti plus tôt).
   if(impact<0&&active(a.act)&&s.g.events.some(f=>['hit','combo','block','finish'].includes(f.type)))impact=i;
   body.push([a.x,a.y+1.05]);if(a.showZone)zone.push([a.showZone.x,a.showZone.y+a.showZone.h/2]);else zone.push(null);
   const w=a.wave||a.ball;shot.push(w?[w.x,w.y]:null);
   if(i>14&&!a.act&&!a.hold&&!a.wave&&!b.stun&&a.ground&&end===180)end=min(180,i+14);
  }
  return {span:end,impact:impact>=0?impact:first,body,zone,shot};
 }
 function select(){S.sim=null;S.info=survey();S.frame=0}
 function seek(frame){
  frame=(floor(frame)%S.info.span+S.info.span)%S.info.span;
  if(!S.sim||S.sim.n>frame+1)S.sim=prepare();
  while(S.sim.n<=frame)step(S.sim);
 }
 function bones(obj){
  // Les segments des membres partent d'une articulation, orientés selon Y et étirés à leur longueur.
  obj.root.updateMatrixWorld(true);const out=[],o=new THREE.Vector3(),y=new THREE.Vector3();
  obj.root.traverseVisible(m=>{if(!m.userData.bone)return;o.set(0,0,0).applyMatrix4(m.matrixWorld);y.set(0,1,0).applyMatrix4(m.matrixWorld);out.push([o.clone(),y.clone()])});
  return out;
 }
 const screen=v=>{const p=v.clone().project(cam);return [800+800*p.x,450-450*p.y]};
 function line(points,color,width=3,dash=[]){
  c.save();c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath();let up=true;
  for(const p of points){if(!p){up=true;continue}const [x,y]=project(p[0],p[1]);up?c.moveTo(x,y):c.lineTo(x,y);up=false}
  c.stroke();c.restore();
 }
 window.draw=function(t,advance){
  zones=[];c=ctx;c.clearRect(0,0,1600,900);bg.clearRect(0,0,1600,900);surface.style.visibility='visible';
  bg.fillStyle=S.look===1?'#ffffff':'#efe7d8';bg.fillRect(0,0,1600,900);
  if(S.spin)S.turn=(S.turn+advance*.025)%(2*PI);
  if(!S.info)select();
  if(S.play)S.frame+=advance*speeds[S.speed];
  seek(S.frame);
  const e=entries[S.e],g=S.sim.g,[a,b]=g.ps,unit=S.zoom,span=1600/unit,mid=a.x+Math.max(-2.4,Math.min(2.4,(b.x-a.x)/2));
  clearWorld();
  const [name,tilt,yaw0]=cams[S.cam],yaw=yaw0+S.turn,cy=1.5+max(0,a.y)*.5;
  positionCamera(mid,cy,span,tilt);
  cam.position.set(mid+35*sin(yaw),cam.position.y,35*cos(yaw));cam.lookAt(mid,cy,0);cam.updateMatrixWorld();
  let model=null;const shown=[];
  if(S.compare===2){
   // Planche du roster : les neuf athlètes au repos, même sol, même échelle, même angle.
   positionCamera(0,1.45,17.5,tilt);cam.position.set(35*sin(yaw),cam.position.y,35*cos(yaw));cam.lookAt(0,1.45,0);cam.updateMatrixWorld();
   lineupOrder.forEach((id,j)=>{const p=player(id,0);p.anim='idle';p.face=1;shown.push(actor(p,0,(j-4)*1.85,0,1,false,.5))});
  }else{
   for(const p of g.ps){if(p.i&&!S.rival)continue;const m=actor(p,g.clock/60,p.x,p.y,1,p.i===1&&a.id===b.id);shown.push(m);if(!p.i)model=m;if(S.look!==1){drawBall(p,g.clock/60);drawShark(p)}}
   if(S.compare===1){
    // Comparaison : le gabarit d'origine (sans les retouches enregistrées) posé à côté, dans la même pose.
    const key=S.id+JSON.stringify(morphology.MORPHS[S.id]);
    if(S.original?.key!==key){if(S.original)world.remove(S.original.obj.root);const obj=makeAthlete(S.id,false,{...morphology.BASE,...morphology.MORPHS[S.id]});world.add(obj.root);S.original={key,obj}}
    const o=S.original.obj;o.root.visible=true;o.root.position.set(a.x-2.4,a.y,-.4);o.pose(a,g.clock/60);shown.push(o);
   }
  }
  if(S.look===1)for(const m of shown)m.root.traverse(o=>{if(accessory.test(o.name))o.visible=false});
  if(S.fx&&!S.look&&S.compare!==2)vfx.draw(g,S.sim.list,0,true);
  world.overrideMaterial=[null,black,wire][S.look];
  renderer.render(world,cam);world.overrideMaterial=null;
  S.triangles=model?triangles(model.root):0;
  viewSpan=span;fx=S.sim.list;
  line([[-12,0],[12,0]],'#8a7a6a',2);
  if(S.fx)effects(g,true);
  c=ctx;
  if(S.paths){line(S.info.body,'#2f6bff',2,[6,5]);line(S.info.zone,'#e0261b',3);line(S.info.shot,'#ff9526',3,[3,4])}
  if(S.boxes){g.boxes=true;hud(g,t);c=ctx}else g.boxes=false;
  if(S.bones&&model){
   const list=bones(model);c.lineWidth=4;c.strokeStyle='#00c2a8';c.fillStyle='#0b3d36';
   for(const [o,y] of list){const [x0,y0]=screen(o),[x1,y1]=screen(y);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
    c.beginPath();c.arc(x0,y0,5,0,PI*2);c.fill();c.beginPath();c.arc(x1,y1,5,0,PI*2);c.fill()}
   // Bassin, épaules et colonne : les racines des chaînes (aucun segment ne s'y termine). Les deux plus longues sont les cuisses.
   const near=(p,q)=>p.distanceTo(q)<1e-3,roots=list.filter(([o])=>!list.some(([,y])=>near(o,y))).sort((p,q)=>q[0].distanceTo(q[1])-p[0].distanceTo(p[1])).map(([o])=>o);
   const head=model.root.getObjectByName('visage');
   if(roots.length>=4){
    const mid=(p,q)=>p.clone().add(q).multiplyScalar(.5),hip=mid(roots[0],roots[1]),top=mid(roots[2],roots[3]);
    const segs=[[roots[0],roots[1]],[roots[2],roots[3]],[hip,top]];
    if(head)segs.push([top,new THREE.Vector3().setFromMatrixPosition(head.matrixWorld)]);
    for(const [p,q] of segs){const [x0,y0]=screen(p),[x1,y1]=screen(q);c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
   }
  }
  const img=e.crop&&image(S.id);
  if(img&&S.ref){
   const k=img.naturalWidth/2000,[cx,cyr,cw,ch]=e.crop.map(v=>v*k);
   if(S.ref===1){const h=300,w=cw/ch*h;box(1590-w-8,52,w+16,h+16,ink,8);ctx.drawImage(img,cx,cyr,cw,ch,1590-w,60,w,h)}
   else{
    // Superposition : la vignette est centrée sur l'athlète, à la hauteur d'un corps (environ 2,3 unités pour 200 px de fiche).
    const [ax,ay]=project(a.x,a.y+1.1),h=ch/200*2.3*unit,w=cw/ch*h;
    ctx.save();ctx.globalAlpha=S.alpha;ctx.drawImage(img,cx,cyr,cw,ch,ax-w/2,ay-h/2,w,h);ctx.restore();
   }
  }
  // Panneau : coup, phase, image, réglages et touches.
  const act=a.act,m=act?.m,i=act&&m?.impacts?impactAt(act):-1;
  const phase=a.hold?'Prise':!act?'Repos':act.charging?'Charge '+act.charge:act.t<m.prep?'Armé '+act.t+'/'+m.prep:active(act)?'ACTIF'+(i>=0?' · impact '+(i+1)+'/'+m.impacts.length:''):'Récupération';
  box(10,10,560,150,ink,10);
  label(e.ref+'  '+e.name.toUpperCase(),26,44,30,paper,'left',530,'big');
  label(roster[S.id].name+' · '+tr(books[S.id][act?.key||e.key]?.name||'')+' · '+phase,26,76,20,'#ffd28a','left',530);
  label('Image '+floor(S.frame)%S.info.span+' / '+S.info.span+'   Vitesse × '+speeds[S.speed]+(S.play?'':'   ⏸ PAUSE')+'   Caméra : '+name,26,104,18,paper,'left',530);
  label('Effets '+(S.fx?'oui':'non')+' · Zones '+(S.boxes?'oui':'non')+' · Squelette '+(S.bones?'oui':'non')+' · Trajets '+(S.paths?'oui':'non')+' · Cible '+(S.rival?'oui':'non')+' · Fiche '+['non','à côté','superposée '+Math.round(S.alpha*100)+' %'][S.ref],26,130,16,paper,'left',530);
  if(S.compare===2){c=ctx;S.info&&lineupOrder.forEach((id,j)=>{const [x]=project((j-4)*1.85,0);label(roster[id].name.toUpperCase(),x,870,20,S.look===1?'#111':ink,'center',170,'big')});return}
  const keysHelp=[['↑ ↓','Coup'],['← →','Athlète'],['Espace','Lecture / pause'],['B  N','Image − / +'],['−  +','Vitesse'],['I','Pose d\'impact'],
   ['E','Effets'],['Z','Zones'],['S','Squelette'],['T','Trajets'],['C','Caméra'],['Molette','Zoom'],['R','Fiche'],['O  P','Opacité'],['A','Cible'],
   ['Y','Rotation 360°'],['K','Silhouette'],['W','Fil de fer'],['L','Comparer']];
  box(10,772,1580,118,'#171821e6',8);
  keysHelp.forEach(([k,s],j)=>{const x=26+(j%7)*224,y=800+floor(j/7)*32;label(k,x,y,16,"#ffd28a","left",64);label(s,x+70,y,15,paper,"left",120)});
 };
 window.tick=function(){};
 function triangles(root){let n=0;root.traverseVisible(o=>{const g=o.geometry;if(o.isMesh&&g)n+=(g.index?g.index.count:g.attributes.position.count)/3});return n}
 addEventListener('keydown',ev=>{
  if(ev.target.closest?.('#morpho'))return;
  const k=ev.key.toLowerCase(),n=entries.length;
  if(k==='arrowdown'||k==='arrowup'){S.e=(S.e+(k==='arrowdown'?1:n-1))%n;select()}
  else if(k==='arrowright'||k==='arrowleft'){S.id=(S.id+(k==='arrowright'?1:roster.length-1))%roster.length;entries=sheets[S.id]||sheets[6];S.e=Math.min(S.e,entries.length-1);select()}
  else if(k===' ')S.play=!S.play;
  else if(k==='b'||k==='n'){S.play=false;S.frame=floor(S.frame)+(k==='n'?1:-1)}
  else if(k==='-')S.speed=max(0,S.speed-1);
  else if(k==='+'||k==='=')S.speed=min(speeds.length-1,S.speed+1);
  else if(k==='i'){S.play=false;S.frame=S.info.impact+.5}
  else if(k==='e')S.fx=!S.fx;
  else if(k==='a')S.rival=!S.rival;
  else if(k==='z')S.boxes=!S.boxes;
  else if(k==='s')S.bones=!S.bones;
  else if(k==='t')S.paths=!S.paths;
  else if(k==='c')S.cam=(S.cam+1)%cams.length;
  else if(k==='r')S.ref=(S.ref+1)%3;
  else if(k==='y')S.spin=!S.spin;
  else if(k==='k')S.look=S.look===1?0:1;
  else if(k==='w')S.look=S.look===2?0:2;
  else if(k==='l')S.compare=(S.compare+1)%3;
  else if(k==='o'||k==='p')S.alpha=Math.round(max(.1,min(1,S.alpha+(k==='p'?.1:-.1)))*10)/10;
 });
 addEventListener('wheel',ev=>{S.zoom=max(60,min(420,S.zoom*(ev.deltaY<0?1.1:1/1.1)))},{passive:true});
}
if(location.hash==='#atelier'||location.hash==='#morpho')atelier();
