'use strict';
// MATCHS DE BALLON À L'ÉCRAN : ballon, ombre, point de chute, traînée, tableau, annonces et vue des collisions.
// Tout se lit dans g.match (sport.js) ; rien ici ne modifie la partie, le ralenti repasse donc par les mêmes fonctions.
const callText={match:'call.match_point',out:'call.out',fault:'call.fault'};
const kmh=v=>Math.round(v*200);
const matchView=(()=>{
 const T3=THREE,flat=o=>new T3.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,side:T3.DoubleSide,...o});
 const root=new T3.Group(),ballsOf={},Z=.25,trailN=10;root.name='Match';world.add(root);
 const add=(geo,opts)=>{const m=new T3.Mesh(geo,flat(opts));m.frustumCulled=false;root.add(m);return m};
 const floorDisc=(geo,opts)=>{const m=add(geo,opts);m.rotation.x=-Math.PI/2;return m};
 const shade=floorDisc(new T3.CircleGeometry(1,8),{color:0x1a0d20}),spot=floorDisc(new T3.RingGeometry(.86,1,16),{color:0xffffff}),timer=floorDisc(new T3.RingGeometry(.92,1,16),{color:0xffffff});
 // Barrière des camps : invisible au repos, une lueur monte quand un joueur la pousse.
 const wall=add(new T3.PlaneGeometry(.7,40),{color:0x9fe8ff,blending:T3.AdditiveBlending});wall.position.set(0,20,.1);let glow=0;
 const ribbon=new T3.BufferGeometry(),pos=new T3.BufferAttribute(new Float32Array(trailN*6),3),col=new T3.BufferAttribute(new Float32Array(trailN*6),3);
 ribbon.setAttribute('position',pos);ribbon.setAttribute('color',col);ribbon.setIndex(Array.from({length:trailN-1},(_,i)=>[2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2]).flat());
 const trail=add(ribbon,{vertexColors:true,blending:T3.AdditiveBlending});
 // Ballons facettés : la couleur de chaque facette vient de sa direction, les coutures rendent la rotation lisible.
 const skins={
  volley:d=>{const a=d.map(Math.abs),k=a.indexOf(Math.max(...a)),v=d[(k+1)%3];return Math.abs(v)<.16?0xf8f4e4:[0xffd23a,0x2f6fd8,0xf8f4e4][(k+(v>0?1:0))%3]},
  tennis:d=>Math.abs(d[1]-.55*Math.cos(2*Math.atan2(d[2],d[0])))<.15?0xffffff:0xd4f02a,
  basket:d=>Math.abs(d[1])<.09||Math.abs(d[0])<.09||Math.abs(Math.abs(d[0])-.62-.25*d[1]*d[1])<.07?0x2a1410:0xf56a1a,
  foot:d=>{const v=new T3.Vector3(...d),p=new T3.IcosahedronGeometry(1).attributes.position;for(let i=0;i<p.count;i++)if(v.dot(new T3.Vector3().fromBufferAttribute(p,i))>.92)return 0x1c1c28;return 0xf4f0e6}};
 function ballOf(kind){
  if(ballsOf[kind])return ballsOf[kind];
  const geo=new T3.IcosahedronGeometry(1,kind==='volley'?2:4),v=geo.attributes.position,rgb=[],c=new T3.Color();
  for(let i=0;i<v.count;i+=3){const d=new T3.Vector3();for(let k=0;k<3;k++)d.add(new T3.Vector3().fromBufferAttribute(v,i+k));d.normalize();c.set(skins[kind](d.toArray()));for(let k=0;k<3;k++)rgb.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new T3.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const mesh=new T3.Mesh(geo,new T3.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.48})),hull=new T3.Mesh(new T3.IcosahedronGeometry(1.1,2),new T3.MeshBasicMaterial({color:0x140c1c,side:T3.BackSide}));
  mesh.castShadow=mesh.receiveShadow=true;const o=new T3.Group();o.add(mesh,hull);root.add(o);o.visible=false;return ballsOf[kind]={o,mesh,hull};
 }
 const tint=b=>b.team<0?paper:colors[b.team];
 function draw(g){
  const m=g.match;root.visible=!!m;if(!m)return;
  const S=sports[m.kind],r=S.radius,b=m.ball,path=ballPath(g),live=m.state==='play'&&!m.wait;
  for(const k in ballsOf)ballsOf[k].o.visible=false;
  const {o,mesh,hull}=ballOf(m.kind),v=Math.hypot(b.vx,b.vy)*b.pace;
  o.visible=true;o.position.set(b.x,b.y,Z);
  // Écrasé à l'impact, étiré en vol : le volume reste le même.
  const s=clamp(1+(m.state==='serve'?0:v*.35)-b.squash*.5,.62,1.4);let flip=Math.atan2(b.vy,b.vx);
  // Contre une surface, il s'aplatit sur elle, puis reprend sa forme.
  const hit=m.camps&&fx.findLast?.(e=>e.age<9&&(e.type==='bank'||e.type==='ballbounce'));let S1=s;
  if(hit){const k=Math.min(1,.25+hit.power)*Math.cos(hit.age*.62)*(1-hit.age/9);S1=1-.42*k;flip=hit.nx?0:Math.PI/2}
  o.rotation.z=flip;o.scale.set(r*S1,r/Math.sqrt(S1),r/Math.sqrt(S1));mesh.rotation.set(.35,.5,0);mesh.rotation.z=0;mesh.rotateOnWorldAxis(new T3.Vector3(0,0,1),b.angle-flip);
  hull.material.color.set(b.team<0?0x140c1c:colors[b.team]);
  // Dernière touche, ou rebond permis déjà pris : le contour du ballon bat en blanc. Plus de droit à l'erreur.
  if(m.camps&&live&&(S.bounces?m.bounces===S.bounces:b.team>=0&&m.touches===S.touches-1)&&g.clock%14<7)hull.material.color.set(0xffffff);
  const hot=m.perfect!=null&&g.clock-m.perfect<40||b.charge>.5;mesh.material.emissive.set(hot?colors[b.team]||0:0).multiplyScalar(hot?.55:0);
  // Ombre : elle rétrécit et pâlit avec la hauteur. Point de chute : un anneau, et un second qui se referme jusqu'au contact.
  const floor=floorsOf(g.map).filter(([l,q,y])=>b.x>=l&&b.x<=q&&b.y>=y).reduce((a,f)=>Math.max(a,f[2]),-99),h=b.y-floor;
  shade.visible=floor>-90;shade.position.set(b.x,floor+.03,0);shade.scale.setScalar(r*(1.25-.45*Math.min(1,h/12)));shade.material.opacity=.55-.33*Math.min(1,h/12);
  const left=path.t-(m.n-path.at),aim=live&&path.marks.length&&left>3&&(!m.camps||cfg.aide>0);spot.visible=timer.visible=aim;
  if(aim){const y=.035;for(const q of [spot,timer]){q.position.set(path.x,y,0);q.material.color.set(tint(b))}spot.scale.setScalar(r*1.15);spot.material.opacity=.75;timer.scale.setScalar(r*(1.15+Math.min(left,90)/45));timer.material.opacity=.4*(1-Math.min(1,left/110))+.12}
  let push=0;if(m.camps)for(const p of g.ps)if(Math.abs(p.x)-bodyHalf(p)<.06)push=1;
  glow+=(push-glow)*.2;wall.visible=glow>.02;wall.material.opacity=.3*glow;
  ribbonOf(g,b,r,v);courtView.overlay(g);
 }
 function ribbonOf(g,b,r,v){
  const old=[b],c=new T3.Color(tint(b));
  for(let k=1;k<trailN;k++){const f=screenId==='replay'?tape.index>=k&&tape.at(tape.index-k):pastFrames.at(-1-k),q=f?.match?.ball;if(!q||Math.hypot(q.x-old.at(-1).x,q.y-old.at(-1).y)>2.5)break;old.push(q)}
  trail.visible=old.length>2&&v>.13;if(!trail.visible)return;
  for(let k=0;k<trailN;k++){
   const q=old[Math.min(k,old.length-1)],n=old[Math.min(k+1,old.length-1)],p=old[Math.max(0,Math.min(k,old.length-1)-1)],a=Math.atan2(p.y-n.y,p.x-n.x),w=r*.85*(1-k/trailN),f=(1-k/trailN)*clamp((v-.1)*2.4,.15,.9);
   pos.setXYZ(2*k,q.x-Math.sin(a)*w,q.y+Math.cos(a)*w,Z-.3);pos.setXYZ(2*k+1,q.x+Math.sin(a)*w,q.y-Math.cos(a)*w,Z-.3);
   for(const i of [0,1])col.setXYZ(2*k+i,c.r*f,c.g*f,c.b*f);
  }
  pos.needsUpdate=col.needsUpdate=true;
 }
 // Points que la caméra doit garder : le ballon, sa chute et le sommet de sa course. Le sommet ne change qu'à une frappe : aucun à-coup au rebond.
 function frame(g){
  const m=g.match,b=m.ball,L=g.map.edge,path=ballPath(g);if(Math.abs(b.x)>L+4)return [];
  let top=b.y;for(let i=2*Math.max(0,m.n-path.at)+1;i<path.pts.length;i+=2)top=Math.max(top,path.pts[i]);
  const roof=m.camps?m.roof-1.6:9;
  return [{x:clamp(b.x,-L,L),y:clamp(b.y,0,roof)},{x:clamp(m.camps&&!m.wait?path.x:b.x,-L,L),y:clamp(top-1,0,roof)}];
 }
 return {draw,frame,skins};
})();
// TABLEAU : score, serveur, échange, vitesse et format, en haut de l'écran.
function matchBoard(g,t){
 const m=g.match;
 for(const i of [0,1]){
  const s=i?1:-1;score2(g,i,t,800+s*74,58);
  // Serveur : le ballon est de son côté.
  if(m.server===i&&m.state!=='over'){const k=m.state==='serve'&&g.clock%40<20?11:9;disk(800+s*138,60,k+4,ink);disk(800+s*138,60,k,'#ffd23a')}
 }
 outlined('–',800,56,50,paper,'center');
 if(rich()){
  if(g.mode!==2)outlined(tr('hud.first_to',{n:g.rules.target})+(g.rules.two?'   '+tr('hud.win_by_two'):''),800,106,22,'#ffb56a','center');
  if(m.rally>1||m.speed)outlined(tr('hud.rally',{n:m.rally,v:kmh(m.speed)}),800,136,22,m.ball.team<0?paper:colors[m.ball.team],'center');
 }
}
// Touches restantes, ou rebond déjà pris : des ballons pleins sous le score du joueur.
function matchTouches(g,p,at,y){
 const m=g.match,S=sports[m.kind],mine=m.ball.x*courtSide(p)>0,left=m.ball.team===p.i?S.touches-m.touches:S.touches,col=colors[p.i],off='#5a5866';
 for(let i=0;i<S.touches;i++){disk(at(156+i*25),y,11,ink);disk(at(156+i*25),y,8,i<left?col:off)}
 // Le rebond permis : un chevron vers le sol, éteint une fois pris.
 if(S.bounces){const x=at(164+S.touches*25),v=k=>[x-12-k,y-9-k,x,y+1-k,x+12+k,y-9-k,x+12+k,y-1+k*.4,x,y+10+k,x-12-k,y-1+k*.4];poly(v(4),ink);poly(v(0),mine&&m.bounces?off:col)}
}
// Le score, le son et le ballon racontent le point. Ne s'écrit que ce que l'image ne dit pas : la balle de match et les fautes.
function matchCalls(g){
 const m=g.match,k=m.call,age=k?g.clock-k.at:999;
 const word=!k?'':tr(callText[k.kind]||(['point','game'].includes(k.kind)&&k.text!==pointNames.ground?k.text:'')).toUpperCase();
 // Au volley et au tennis, tout passe par l'image et le son : aucun mot, sauf avec l'affichage détaillé.
 if(word&&age<80&&(!m.camps||rich()))moment(word,age,k.by>=0?colors[k.by]:paper,80,220,word.length>7?92:120);
 if(rich()&&age<42&&['perfect','smash','block'].includes(k.kind)){const [x,y]=project(k.x,k.y);outlined(k.kind.toUpperCase(),clamp(x,150,1450),clamp(y-80,170,640),40,k.kind==='perfect'?'#ffe35a':colors[k.by],'center')}
 // Ballon hors du cadre : une flèche au bord.
 const [x,y]=project(m.ball.x,m.ball.y);
 if((x<20||x>1580||y<100||y>880)&&!m.wait){
  const sx=clamp(x,60,1540),sy=clamp(y,150,680),a=Math.atan2(y-sy,x-sx),col=m.ball.team<0?paper:colors[m.ball.team];
  if(Math.hypot(x-sx,y-sy)>24){disk(sx,sy,24,ink);disk(sx,sy,15,col);c.save();c.translate(sx,sy);c.rotate(a);poly([30,-12,50,0,30,12],col);c.restore()}
 }
}
// VUE DES COLLISIONS : cages, paniers, camps, filet, barrière, ballon, trajectoire prévue, rebonds et dernier touché.
function matchOverlay(g){
 const unit=1600/viewSpan,E=g.env,P=project;
 const seg=(a,b,d,e,col,w=4)=>{const [x,y]=P(a,b),[u,v]=P(d,e);c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 const zone=(l,b,r,t,col)=>{const [x,y]=P(l,t),[u,v]=P(r,b);c.globalAlpha=.2;box(x,y,u-x,v-y,col);c.globalAlpha=1;border(x,y,u-x,v-y,2,col)};
 c.save();
 for(const z of E.goals){const a=z.s*z.mouth,b=z.s*(z.mouth+z.depth);zone(Math.min(a,b),0,Math.max(a,b),z.height,tints.grab);seg(a,0,a,z.height,tints.hit,3)}
 for(const h of E.hoops){zone(h.x-h.r,h.y-.6,h.x+h.r,h.y,tints.grab);seg(h.x-h.r,h.y,h.x+h.r,h.y,tints.hit,3)}
 for(const o of E.posts){const [x,y]=P(o.x,o.y);c.strokeStyle=tints.multi;c.lineWidth=3;c.beginPath();c.arc(x,y,Math.max(4,o.r*unit),0,7);c.stroke()}
 for(const w of E.walls)if(!w.broken)seg(w.x,Math.max(w.bottom,g.map.blast.bottom),w.x,Math.min(w.top,40),tints.multi,3);
 for(const p of g.ps)if(p.ball){const [x,y]=P(p.ball.x,p.ball.y);label('FIGHTER_PROJECTILE',x,y-26,13,tints.hit,'center')}
 const m=g.match;
 if(m){
  const b=m.ball,r=sports[m.kind].radius,path=ballPath(g),[x,y]=P(b.x,b.y);
  if(m.camps){
   for(const s of [-1,1]){zone(Math.min(0,s*m.half),0,Math.max(0,s*m.half),.12,s<0?colors[0]:colors[1]);seg(s*m.edge,0,s*m.edge,40,tints.multi,3)}
   c.setLineDash([12,9]);seg(0,0,0,40,tints.push,4);c.setLineDash([]);zone(-.05,0,.05,m.net,tints.hit);
  }
  c.fillStyle=tints.sweet;for(let i=2*Math.max(0,m.n-path.at);i<path.pts.length;i+=8){const [u,v]=P(path.pts[i],path.pts[i+1]);c.fillRect(u-2,v-2,4,4)}
  for(const [q] of path.marks){const [u,v]=P(q,0);disk(u,v,7,tints.sweet)}
  for(const [q] of m.marks){const [u,v]=P(q,0);border(u-7,v-7,14,14,2,tints.ground,7)}
  c.strokeStyle=tints.hurt;c.lineWidth=3;c.beginPath();c.arc(x,y,(r+(sports[m.kind].reach||0))*unit,0,7);c.stroke();
  label('MATCH_BALL • '+b.state,x,y-r*unit-34,15,tints.sweet,'center');
  label(tr('data.ball',{who:b.team<0?'—':tr('battle.player',{n:b.team+1}),touches:m.touches,bounces:m.bounces,spin:b.w.toFixed(2),pace:b.pace.toFixed(2)}),x,y-r*unit-16,13,paper,'center');
 }
 c.restore();
}
