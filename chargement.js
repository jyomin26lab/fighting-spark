'use strict';
// ÉCRAN DE CHARGEMENT ET SPARK JUGGLE. Le match se prépare par petites étapes pendant qu'on garde un objet en l'air avec un seul bouton.
// La simulation du jongle ne connaît ni le duel, ni l'écran : elle avance au pas fixe de 60 Hz comme le reste du jeu.
// r : rayon, g : gravité, spin : rotation, wild : écart latéral, bounce : rebond quand il tombe, son : prise jouée à la frappe (sound.js).
const juggleKinds={
 foot:{r:.8,g:1,spin:1,wild:1,bounce:.5,son:'foot',color:'#fff1d8'},
 basket:{r:.84,g:1.06,spin:.7,wild:.6,bounce:.66,son:'basket',color:'#f56a1a'},
 volley:{r:.8,g:.8,spin:.5,wild:1.3,bounce:.45,son:'volley',color:'#ffd23a'},
 tennis:{r:.52,g:1.12,spin:2.2,wild:1.2,bounce:.72,son:'tennis',color:'#d4f02a'},
 rugby:{r:1.02,g:1,spin:1.7,wild:2.2,bounce:.55,son:'rugby',color:'#8a4a2a'},
 medecine:{r:.9,g:1.3,spin:.3,wild:.3,bounce:.16,son:'medecine',color:'#a8432a'},
 spark:{r:.76,g:.7,spin:1.4,wild:.8,bounce:.6,son:'spark',color:'#ffb23e'},
 pasteque:{r:.98,g:1.12,spin:.6,wild:.7,bounce:.2,son:'pasteque',color:'#2fa45a',rare:'UNE PASTÈQUE ?!'},
 bombe:{r:.86,g:1.05,spin:.8,wild:.9,bounce:.35,son:'bombe',color:'#2a2a3a',rare:'NE LA LÂCHE PAS !'},
 haltere:{r:1.12,g:1.35,spin:.35,wild:.2,bounce:.12,son:'haltere',color:'#ca2535',rare:'120 KG, FACILE'},
 poulet:{r:1.05,g:.9,spin:2.4,wild:2.4,bounce:.6,son:'poulet',color:'#ffd23a',rare:'COT ?'},
 tete:{r:1.12,g:.95,spin:.55,wild:.8,bounce:.5,son:'tete',color:'#ffb48a',rare:'ÇA VA, LÀ-HAUT ?'}
};
// top : plafond de l'image ; lock : pas de repos entre deux pressions ; perfect : fenêtre avant le sol ; late : pressions encore bonnes, objet écrasé ;
// reach : au-delà, l'objet est trop haut. Une chute complète dure environ 35 pas.
const juggleRules={G:.0058,top:5.15,lock:14,perfect:5,late:5,reach:24};
const juggleTiers=[5,10,15,20,30,50,100],rareOdds=.1;
function pickJuggle(random=Math.random){
 const rare=random()<rareOdds,names=Object.keys(juggleKinds).filter(k=>!!juggleKinds[k].rare===rare);
 return names[Math.floor(random()*names.length)];
}
function newJuggle(kind,random=Math.random){
 return {kind,r:juggleKinds[kind].r,random,x:0,y:2.4,vx:0,vy:0,angle:0,turn:.02,squash:0,sv:0,count:0,streak:0,best:0,lock:0,down:0,n:0,events:[]};
}
const juggleGravity=s=>juggleRules.G*juggleKinds[s.kind].g;
// Pas restants avant le sol.
const juggleFall=s=>{const g=juggleGravity(s);return s.down?0:(s.vy+Math.sqrt(s.vy*s.vy+2*g*s.y))/g};
// Une pression. Plus l'objet est près du sol, plus il repart haut. Toute pression relance le repos : marteler le bouton le laisse tomber.
function juggle(s){
 const R=juggleRules,k=juggleKinds[s.kind],free=!s.lock,left=juggleFall(s),g=juggleGravity(s);s.lock=R.lock;
 if(!free||s.count&&(s.vy>0||left>R.reach)){s.events.push({type:'whiff'});return false}
 const moving=s.down||Math.sqrt(s.vy*s.vy+2*g*s.y)>.12,perfect=!!moving&&s.vy<=0&&left<=R.perfect;
 const q=clamp(1-(left-R.perfect)/(R.reach-R.perfect),0,1),high=Math.max(.5,R.top-2*s.r),peak=Math.min(high,Math.max(s.y+.3+.3*q,high*(.45+.55*q)));
 s.vy=Math.sqrt(2*g*Math.max(.05,peak-s.y));s.down=0;s.squash=-.16-.2*q;s.sv=0;s.streak=perfect?s.streak+1:0;s.count++;s.best=Math.max(s.best,s.count);
 s.vx=(s.random()-.5)*.055*k.wild;s.turn=(s.random()<.5?-1:1)*(.03+.05*q)*k.spin;
 s.events.push({type:'touch',power:perfect?1:.35+.5*q,perfect,streak:s.streak});
 if(juggleTiers.includes(s.count))s.events.push({type:'tier',tier:s.count});
 return true;
}
function stepJuggle(s){
 const k=juggleKinds[s.kind];s.n++;if(s.lock)s.lock--;
 // Écrasement élastique autour de la forme au repos.
 s.sv=(s.sv-s.squash*.2)*.8;s.squash+=s.sv;
 if(s.down){if(++s.down<=juggleRules.late)return;s.down=0;s.count=s.streak=0;s.vy=-s.vy*k.bounce;s.turn*=.6;s.events.push({type:'fall'})}
 else{
  s.vy-=juggleGravity(s);s.y+=s.vy;
  if(s.y<=0&&s.vy<0){
   s.y=0;const v=-s.vy;
   if(v>.03)s.squash=-Math.min(.36,v*1.7);
   // En série, l'objet reste un instant écrasé au sol : la dernière chance de le relancer.
   if(s.count)s.down=1;
   else{if(v>.05)s.events.push({type:'bounce',power:Math.min(1,v*4)});s.vy=v>.03?v*k.bounce:0;s.turn*=v>.03?.7:.9}
  }
 }
 s.angle+=s.turn;s.turn*=.997;s.vx=(s.vx-s.x*.004)*.985;s.x+=s.vx;
}
const loading=(()=>{
 const KEY='hors-cadre-jongle',G=688,U=125,limits=[0,10,20,Infinity],waitMax=30*60;
 const lines={5:'NICE !',10:'ÇA CHAUFFE !',15:'SPARK !',20:'ON FIRE !',30:'INCROYABLE !',40:'TU COMPTES JOUER AU COMBAT ?',50:'SPARK BALL !!!',60:'LE MATCH PEUT ATTENDRE...',75:'IL EST ENCORE LÀ ?!',90:'L’ARBITRE S’EST ENDORMI',100:'LE MATCH EST ANNULÉ !!!',101:'NON, JE PLAISANTE',125:'VRAIMENT ?',150:'TU AS UNE VIE ?',200:'OK, TU AS GAGNÉ LE JEU'};
 // Sur PlayStation, le bouton du bas porte une croix.
 const padName=()=>/054c|dualsense|dualshock|playstation|^wireless controller/i.test(pads().find(p=>p.index===lastDevice)?.id||'')?'✕':'A';
 function readRecord(){try{const n=+localStorage.getItem(KEY);return Number.isInteger(n)&&n>0&&n<1e6?n:0}catch{return 0}}
 let L=null,veil=null;
 // ── Étapes : [nom, fonction, promesse attendue]. Une étape qui échoue ou qui n'aboutit pas n'arrête jamais le chargement.
 function init(jobs,done){
  dispose();veil=null;
  L={jobs,done,at:0,wait:0,spent:0,age:0,ready:0,grace:0,burst:-1,juggle:newJuggle(pickJuggle()),record:readRecord(),beaten:false,mouse:false,key:0,pop:0,say:null,party:0,bits:[],past:[],shift:0,size:1};
  if(juggleKinds[L.juggle.kind].rare)say(juggleKinds[L.juggle.kind].rare,ink);
  L.view=build(L.juggle.kind);
 }
 const progress=()=>L.jobs.length?L.at/L.jobs.length:1;
 // Quelques étapes par image affichée, jamais plus de huit millisecondes à la suite : le jongle reste fluide.
 function work(){
  if(L.spent===frames)return;L.spent=frames;
  const from=performance.now();
  while(L.at<L.jobs.length&&performance.now()-from<8){
   const job=L.jobs[L.at];
   try{
    if(job[2]){
     if(!L.wait){L.wait=1;L.over=false;const mine=L,at=L.at,end=()=>{if(mine.at===at)mine.over=true};Promise.resolve(job[1]()).then(end,end)}
     if(!L.over&&++L.wait<waitMax)return;
     L.wait=0;
    }else job[1]();
   }catch(e){console.warn('Chargement, '+job[0]+' :',e)}
   L.at++;
  }
 }
 // ── Une pression du bouton unique, et l'entrée directe dans le combat.
 function press(){if(!L||L.burst>=0)return;audioOn();L.key=6;juggle(L.juggle);cues()}
 function join(){if(L?.ready&&L.burst<0)L.burst=0}
 function step(){
  const s=L.juggle;L.age++;L.key=Math.max(0,L.key-1);L.pop*=.84;if(L.say&&++L.say.age>85)L.say=null;if(L.party)L.party--;
  work();
  if(L.at===L.jobs.length&&!L.ready){L.ready=1;L.mid=s.count>0;sound('juggle',0,1,'pret')}
  if(L.ready&&L.burst<0){
   L.ready++;const limit=limits[cfg.juggle]*60;
   // Une série en cours se termine, dans la limite choisie. Sans série, une seconde suffit pour lire l'annonce.
   if(s.count)L.grace++;
   if(limit!==Infinity&&(s.count?L.grace>=limit&&L.ready>45:L.ready>(L.age<90?45:75)))L.burst=0;
  }
  if(L.burst>=0)rush(s);else{stepJuggle(s);cues()}
  s.r+=(juggleKinds[s.kind].r*(L.party?1.25:1)-s.r)*.12;
  L.past.unshift([s.x,s.y+s.r]);L.past.length=Math.min(L.past.length,14);
  ambient(s);
  L.bits=L.bits.filter(b=>{b.vy-=b.g;b.x+=b.vx;b.y+=b.vy;b.z+=b.vz;b.rot+=b.spin;return ++b.age<b.life});
  if(L.burst>=25){const {done}=L,color=coat(s.kind);dispose();veil={age:0,color};done()}
 }
 function say(text,color=paper){L.say={text,color,age:0}}
 function cues(){
  const s=L.juggle,kind=juggleKinds[s.kind];
  for(const e of s.events){
   if(e.type==='touch'){
    L.pop=1;sound('juggle',0,e.power,kind.son);vibrate(0,e.perfect?12:4,e.perfect?90:45);
    if(e.perfect){sound('juggle',0,e.streak,'perfect');burst(14,s.x,.1,.16,['#ffffff','#ffe66a','#ffb42a']);say(e.streak>2?'PERFECT ×'+e.streak:'PERFECT !','#ffe66a')}
    else if(s.count>=5)burst(7,s.x,.1,.11,['#ffe66a','#fff1d8']);
    if(lines[s.count])say(lines[s.count],s.count>=20?'#ffe66a':paper);
    if(s.count>L.record){if(L.record&&!L.beaten&&!lines[s.count])say('NOUVEAU RECORD !','#ffe66a');L.beaten=true;L.record=s.count;try{localStorage.setItem(KEY,L.record)}catch{}}
   }else if(e.type==='tier'){
    sound('juggle',0,juggleTiers.indexOf(e.tier),e.tier===100?'fete':e.tier===20?'feu':'palier');burst(26,s.x,s.y+s.r,.2,['#fff1d8','#ffb42a','#ff6a2a']);
    if(e.tier===50)swap('spark');
    if(e.tier===100){swap('tete');L.party=420}
   }else if(e.type==='fall'){sound('juggle',0,1,'rate');L.grace=0;L.party=0;if(s.kind!==L.view.first)swap(L.view.first)}
   else if(e.type==='bounce')sound('juggle',0,.3*e.power,kind.son);
   else sound('juggle',0,1,'vide');
  }
  s.events.length=0;
 }
 function burst(n,x,y,v,colors){for(let i=0;i<n;i++){const a=Math.PI*(i+.5)/n,q=v*(.5+.7*Math.random());bit(x,y,Math.cos(a)*q,Math.sin(a)*q,.006,22+14*Math.random(),.14,colors[i%colors.length])}}
 function bit(x,y,vx,vy,g,life,size,color){if(L.bits.length<170)L.bits.push({x,y,z:g<0?-1.4:1.2*Math.random(),vx,vy,vz:0,g,life,size,color,age:0,rot:9*Math.random(),spin:.3*(Math.random()-.5)})}
 // Ce que la série ajoute autour de l'objet, palier après palier.
 function ambient(s){
  const n=s.count,y=s.y+s.r;
  if(n>=20&&n<50||L.party)for(let i=0;i<2;i++){const a=7*Math.random();bit(s.x+Math.cos(a)*s.r*.8,y+Math.sin(a)*s.r*.7,-s.vx*.3,.035+.03*Math.random()-s.vy*.12,-.0012,16+10*Math.random(),.34,['#ffe66a','#ffb42a','#ff6a2a','#ca2535'][Math.floor(4*Math.random())])}
  if(L.party>60&&L.party%6===0)bit(12*Math.random()-6,5.6,.02*(Math.random()-.5),-.03,.0012,110,.16,['#ffe66a','#79e5ee','#fff1d8','#ff7aa8'][L.party/6%4]);
 }
 // Transition : l'objet rassemble son énergie, rebondit une dernière fois et fonce sur l'objectif.
 function rush(s){
  const b=L.burst++;s.count=Math.max(s.count,L.shown||0);L.shown=s.count;s.turn=.05+b*.012;s.angle+=s.turn;s.x*=.75;
  if(b===0){sound('juggle',0,1,'depart');s.vy=0;s.down=0}
  if(b<9){s.y*=.6;s.squash=-.045*b;const a=b*2.4;bit(s.x+3*Math.cos(a),s.y+s.r+3*Math.abs(Math.sin(a)),-.27*Math.cos(a),-.27*Math.abs(Math.sin(a)),0,11,.3,'#ffe66a')}
  else{s.squash=b<14?.3:0;const k=(b-9)/16;s.y+=((5.15/2-.7)-s.y-s.r+.8)*.3;L.size=1+13*k**2.6;if(b===9){burst(22,s.x,0,.24,['#ffffff','#ffe66a','#ff6a2a']);vibrate(0,20,140)}}
 }
 // ── Objets : facettes colorées, contour noir derrière. Tout ce qui est créé ici est rendu à la fin (dispose).
 const ico=(tri,detail,skin)=>{
  const g=new THREE.IcosahedronGeometry(1,detail),v=g.attributes.position,at=i=>[v.getX(i),v.getY(i),v.getZ(i)];
  for(let i=0;i<v.count;i+=3){const p=[at(i),at(i+1),at(i+2)],d=[0,1,2].map(k=>p[0][k]+p[1][k]+p[2][k]),l=Math.hypot(...d);tri(...p,skin(d.map(x=>x/l)))}
  g.dispose();
 };
 const forms={
  medecine:(L,O,R,F)=>ico(F,3,d=>Math.abs(d[1])<.2?0xfff1d8:Math.abs(d[0])<.09||Math.abs(d[2])<.09?0x2a1410:0xa8432a),
  spark:(L,O,R,F)=>ico(F,1,d=>[0xffb23e,0xff681b,0xfff1d8][Math.floor(Math.abs(d[0]*7+d[1]*5+d[2]*3))%3]),
  pasteque:(L,O,R,F)=>ico(F,3,d=>Math.sin(6*Math.atan2(d[2],d[0])+1.4*Math.sin(d[1]*6))>.15?0x1c6b38:0x63c25a),
  bombe:(L,O,R,F)=>{ico(F,2,d=>d[0]<-.35&&d[1]>.35&&d[2]>.35?0xfff1d8:0x34344a);R(0x8a8a9c,[0,.9,0],[0,1.18,0],.3,.3,10);R(0xc07a4f,[0,1.15,0],[.2,1.45,0],.07,.07,6);R(0xc07a4f,[.2,1.45,0],[.48,1.55,0],.07,.05,6);O(0xffe66a,.56,1.6,0,.17);O(0xff6a2a,.56,1.6,0,.1,.3,.1)},
  haltere:(L,O,R)=>{R(0xc9ccd8,[-1.05,0,0],[1.05,0,0],.13,.13,12);for(const s of [-1,1]){R(0xca2535,[s*.62,0,0],[s*.9,0,0],.82,.82,20);R(0x2a2a3a,[s*.9,0,0],[s*1.12,0,0],.58,.58,20);R(0xfff1d8,[s*1.12,0,0],[s*1.2,0,0],.2,.2,12)}},
  poulet:(L,O,R)=>{
   O(0xffd23a,-.05,-.15,0,.6,.56,.46,14);R(0xffd23a,[.2,.15,0],[.42,.95,0],.27,.19,10);O(0xffd23a,.45,1.05,0,.27,.27,.24,12);
   for(const [x,y] of [[.3,1.33],[.45,1.4],[.6,1.34]])O(0xca2535,x,y,0,.11,.15,.07);O(0xca2535,.7,.86,0,.08,.15,.07);
   R(0xff6a2a,[.62,1.08,0],[1.02,1.02,0],.14,.02,8);for(const s of [-1,1]){O(0xfffbea,.55,1.13,s*.2,.1,.12,.06);O(0x171821,.59,1.13,s*.25,.045,.06,.03);O(0xf0b020,-.15,-.05,s*.45,.36,.24,.1);R(0xff6a2a,[-.05,-.6,s*.2],[-.02,-1.15,s*.24],.07,.05,6);R(0xff6a2a,[-.02,-1.15,s*.24],[.3,-1.2,s*.24],.09,.04,6)}
   R(0xf0b020,[-.5,0,0],[-1,.42,0],.24,.05,8)},
  couronne:(L,O,R)=>{R(0xffc22a,[0,0,0],[0,.3,0],.6,.64,16);for(let i=0;i<6;i++){const a=i*Math.PI/3;R(0xffc22a,[.6*Math.cos(a),.28,.6*Math.sin(a)],[.68*Math.cos(a),.72,.68*Math.sin(a)],.2,.03,6);O(0xca2535,.69*Math.cos(a),.74,.69*Math.sin(a),.08)}}
 };
 // Le basket et le rugby sont les ballons de Naël et de Malo.
 const owned={basket:0,rugby:3};
 const shape=kind=>
  kind==='tete'?(getPortrait(ids[1]),models.get(ids[1]+'/0/false').root.getObjectByName('visage').geometry):
  owned[kind]!=null?makeBall(owned[kind]).geometry:
  sculpt('jongle-'+kind,forms[kind]||((L,O,R,F)=>ico(F,3,matchView.skins[kind])),{facets:1,contrast:1.5}).geometry;
 // Chaque forme est ramenée à une sphère de rayon 1 : la simulation ne connaît que ce rayon.
 function solid(kind,material,hull){
  const geo=shape(kind);geo.computeBoundingSphere();const {center,radius}=geo.boundingSphere,o=new THREE.Group();
  for(const [m,k] of [[material,1],[hull,1.07]]){const mesh=new THREE.Mesh(geo,m);mesh.scale.setScalar(k/radius);mesh.position.copy(center).multiplyScalar(-k/radius);o.add(mesh)}
  return o;
 }
 function build(kind){
  const root=new THREE.Group(),ball=new THREE.Group(),mat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true}),hull=new THREE.MeshBasicMaterial({color:0x140c1c,side:THREE.BackSide,toneMapped:false});
  const aura=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshBasicMaterial({color:0xff9a2a,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  const shards=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1),new THREE.MeshBasicMaterial({toneMapped:false}),260);shards.frustumCulled=false;shards.setColorAt(0,new THREE.Color());
  root.name='Jongle';root.add(ball,aura,shards);world.add(root);
  const view={root,ball,mat,hull,aura,shards,solids:{},first:kind,flock:[]};view.show=k=>{for(const o of ball.children)o.visible=false;const o=view.solids[k]??=solid(k,mat,hull);ball.add(o);o.visible=true;view.now=o};
  view.show(kind);return view;
 }
 function swap(kind){
  const s=L.juggle,V=L.view;s.kind=kind;V.show(kind);if(V.crown)V.crown.visible=kind==='tete'&&s.count>=100;
  burst(34,s.x,s.y+s.r,.26,['#ffffff','#ffe66a','#ff6a2a','#ca2535']);
  if(kind==='tete'&&s.count>=100&&!V.crown){
   V.crown=solid('couronne',V.mat,V.hull);V.crown.scale.setScalar(.5);V.crown.position.set(0,.92,-.1);V.now.add(V.crown);
   for(let i=0;i<9;i++){const o=solid('poulet',V.mat,V.hull);V.root.add(o);V.flock.push(o)}
  }
 }
 function dispose(){
  if(!L)return;const {root,mat,hull,aura,shards}=L.view;world.remove(root);
  // La tête et les ballons des athlètes appartiennent au jeu ; les autres formes seront renvoyées à la carte graphique au besoin.
  const shared=new Set([...models.values()].flatMap(m=>{const h=m.root.getObjectByName('visage');return h?[h.geometry]:[]}));for(const k in owned)if(L.view.solids[k])shared.add(shape(k));
  root.traverse(o=>{if(o.isMesh&&!shared.has(o.geometry))o.geometry.dispose()});for(const m of [mat,hull,aura.material,shards.material])m.dispose();shards.dispose();L=null;
 }
 // ── Image.
 const dummy=new THREE.Object3D(),tint=new THREE.Color();
 function shard(x,y,z,l,w,rot,color){
  const m=L.view.shards;if(m.count>=260)return;dummy.position.set(x,y,z);dummy.rotation.set(.6,.5,rot);dummy.scale.set(l,w,w);dummy.updateMatrix();
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,tint.set(color));
 }
 function bolt(x,y,a,len,seed){
  let px=x,py=y;for(let i=1;i<=4;i++){const j=Math.sin(seed*12.9+i*78.2)*.9,qx=px+Math.cos(a+j)*len/4,qy=py+Math.sin(a+j)*len/4;shard((px+qx)/2,(py+qy)/2,1.5,len/5.4,.055,Math.atan2(qy-py,qx-px),i%2?'#ffffff':'#79e5ee');px=qx;py=qy}
 }
 function scene(t){
  const s=L.juggle,V=L.view,n=s.count,hot=n>=20&&n<50,big=L.size,shake=cfg.shake&&L.burst>13?.05*(L.burst-13)/12:0;
  clearWorld();V.root.visible=true;world.fog=null;positionCamera(Math.cos(t*145)*shake,(G-450)/U+Math.sin(t*112)*shake,1600/U,0);
  // Étirement en vol, écrasement au choc, volume constant. L'objet s'écrase sur son point d'appui.
  const k=clamp(1+s.squash+Math.min(.16,Math.abs(s.vy)*.6),.55,1.4),r=s.r*big;
  V.ball.position.set(s.x,s.y+s.r*k,0);V.ball.scale.set(r/Math.sqrt(k),r*k,r/Math.sqrt(k));
  V.now.rotation.set(.32,.45,0);V.now.rotateOnWorldAxis(new THREE.Vector3(0,0,1),s.angle);
  const pulse=.5+.5*Math.sin(t*9);V.mat.emissive.set(L.burst>=0?0xff8a2a:s.kind==='tete'?0:s.kind==='spark'?0xff7a1a:hot?0xd8380c:0).multiplyScalar(L.burst>=0?.6:s.kind==='spark'?.5+.25*pulse:.18+.14*pulse);
  V.hull.color.set(n>=50&&s.kind!=='tete'?0xfff1d8:0x140c1c);
  V.aura.visible=n>=15||L.burst>=0||s.kind==='spark';V.aura.position.copy(V.ball.position);V.aura.rotation.set(t*.7,t*1.1,0);V.aura.scale.setScalar(r*(1.28+.08*pulse+(n>=50?.16:0)));V.aura.material.opacity=.2+.12*pulse;
  const m=V.shards;m.count=0;const cy=s.y+s.r*k;
  if(n>=10&&L.burst<0)L.past.forEach(([x,y],i)=>{if(i>1)shard(x,y,-1.2,s.r*.62*(1-i/14),s.r*.62*(1-i/14),i+L.age*.1,n>=50?'#79e5ee':n>=20?'#ff6a2a':'#ffe66a')});
  if(n>=15)for(let i=0;i<8;i++){const a=t*2.6+i*Math.PI/4,d=s.r*1.5;shard(s.x+Math.cos(a)*d,cy+Math.sin(a)*d*.42,Math.sin(a)*-2,.12,.12,t*5+i,i%2?'#ffe66a':'#79e5ee')}
  if(n>=30&&L.burst<0){const seed=Math.floor(L.age/(cfg.flash?4:16));for(let i=0;i<(n>=50?5:3);i++){const a=seed*2.4+i*Math.PI*2/(n>=50?5:3);bolt(s.x+Math.cos(a)*s.r*.9,cy+Math.sin(a)*s.r*.9,a,s.r*1.25,seed+i)}}
  for(const b of L.bits){const q=b.size*(1-b.age/b.life);shard(b.x,b.y,b.z,q,q,b.rot,b.color)}
  m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  // Le secret du centième : une pluie de poulets.
  V.flock.forEach((o,i)=>{const c=(L.age*.0085+i*.37)%1;o.visible=L.party>0;o.position.set(-5.6+i*1.4,6.6-9*c,-2.5);o.rotation.set(.3,.5,L.age*.09*(i%2?1:-1)+i);o.scale.setScalar(.5)});
  present(world,cam);
 }
 function octagon(x,y,w,h,color){const p=[];for(let i=0;i<10;i++)p.push(x+w*Math.cos((i+.5)*Math.PI/5),y+h*Math.sin((i+.5)*Math.PI/5));poly(p,color)}
 function rays(t,color,n=12){for(let i=0;i<n;i++){const a=t*.25+i*2*Math.PI/n,b=a+Math.PI/n;poly([800,420,800+1200*Math.cos(a),420+1200*Math.sin(a),800+1200*Math.cos(b),420+1200*Math.sin(b)],color)}}
 function big(text,x,y,size,color,shadow){label(text,x+size*.035,y+size*.04,size,shadow,'center',1500,'big');label(text,x,y,size,color,'center',1500,'big')}
 function draw(t){
  const s=L.juggle,n=s.count,r=L.party,dark=n>=30;
  // Décor et compteur passent derrière l'objet et dans le même téléviseur que lui.
  c=bg;retro.backdrop=true;printed();
  if(dark)box(0,0,1600,900,r?'#2e2250':'#1b1530');
  if(n>=15)rays(t,r?['#e03a7a','#1e6ab0','#ff6a2a'][Math.floor(L.age/(cfg.flash?12:60))%3]:dark?'#4a2f7a66':'#c4282855',n>=50?18:12);
  else{c.save();c.translate(800,420);c.rotate(-.35);for(const q of [330,372,470,512]){c.lineWidth=q===372?46:3;c.strokeStyle='#c4282855';c.beginPath();c.ellipse(0,0,q*1.4,q,0,0,7);c.stroke()}c.restore()}
  box(0,646,1600,96,dark?'#4a1420':red);for(let i=-2;i<14;i++)poly([i*140+60,742,i*140+90,742,i*118+190,646,i*118+168,646],'#00000022');
  box(0,640,1600,7,paper);box(0,738,1600,162,ink);
  const high=clamp(s.y/4,0,1);octagon(800+s.x*U,G+7,s.r*U*(1.1-.62*high)*Math.min(3,L.size),15*(1.1-.62*high),'rgba(20,8,20,'+(.62-.34*high)+')');
  const size=290*(1+.16*L.pop);big(String(n).padStart(3,'0'),800,378,size,dark?'#ffb42a':paper,dark?red:'#b3201c');
  c=ctx;scene(t);
  title('FIGHTING SPARK',62,44,330,44,paper);const record='RECORD : '+String(L.record).padStart(3,'0');track(1250,40,306,54,ink);label(record,1390,69,34,L.beaten?'#ffe66a':paper,'center',270,'big');
  reaction();prompt(t,s);bar(t);
  // Les facettes de l'objet couvrent l'écran dans les dernières images ; elles se briseront sur la première du match.
  if(L.burst>=19){const d=(L.burst-18)*165;c.save();c.beginPath();for(let i=0;i<10;i++)c.lineTo(800+d*Math.cos((i+.5)*Math.PI/5),430+d*Math.sin((i+.5)*Math.PI/5));c.clip();for(const q of cells)facet(q,q.p,0,coat(s.kind));c.restore()}
 }
 // Mots d'arcade à droite de l'objet, sur deux ou trois lignes, qui claquent puis se posent.
 function reaction(){
  const m=L.say;if(!m)return;
  const rows=[''];for(const w of m.text.split(' '))rows.at(-1)&&(rows.at(-1)+' '+w).length>13?rows.push(w):rows[rows.length-1]=(rows.at(-1)+' '+w).trim();
  const k=m.age<6?1.7-.7*m.age/6:m.age>77?(85-m.age)/8:1,size=Math.min(92,900/Math.max(...rows.map(w=>w.length)));
  c.save();c.translate(1278,300);c.rotate(-.09);c.scale(k,k);c.lineJoin='round';
  rows.forEach((w,i)=>{const y=(i-(rows.length-1)/2)*size*1.02;c.font=size+'px Impact, Haettenschweiler, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=size*.24;c.strokeStyle=ink;c.strokeText(w,0,y,560);c.fillStyle=m.color===ink?paper:m.color;c.fillText(w,0,y,560)});
  c.restore();
 }
 function prompt(t,s){
  // La touche s'allume au bon moment : c'est tout le mode d'emploi.
  const pad=lastDevice>=0,name=pad?padName():L.mouse?'CLIC':'ESPACE',w=pad?62:60+name.length*19,now=L.burst<0&&juggleFall(s)<=9&&s.vy<=0,down=L.key>0?5:0,x=800-(w+176)/2,y=757;
  box(x,y+7,w,54,'#0a0a10',pad?31:12);box(x,y+down,w,54,now?'#ffe66a':paper,pad?31:12);label(name,x+w/2,y+down+29,34,ink,'center',w-14,'big');label('JONGLER',x+w+22,y+32,40,paper,'left',300,'big');
  if(L.ready&&L.burst<0){const go=pad?'START':'ENTRÉE',gw=go.length*17+28;box(1530-gw,836,gw,38,paper,8);label(go,1530-gw/2,856,22,ink,'center');label('COMBATTRE',1512-gw,856,26,paper,'right',300,'big')}
 }
 function bar(t){
  const k=progress(),done=L.ready>0,left=limits[cfg.juggle]*60-L.grace;
  if(done){
   const on=Math.min(1,L.ready/7);c.save();c.translate(70-(1-on)*500,0);track(0,832,330,46,fire);label('MATCH PRÊT !',160,856,36,paper,'center',300,'big');c.restore();
   // Temps qu'il reste pour finir la série.
   if(L.juggle.count&&left<Infinity){label('FINIS TA SÉRIE',440,856,22,paper);box(610,851,380,10,'#ffffff30');box(610,851,380*clamp(left/(limits[cfg.juggle]*60),0,1),10,'#ffe66a')}
   return;
  }
  label('CHARGEMENT'+'.'.repeat(1+Math.floor(t*3)%3),70,856,32,paper,'left',260,'big');
  for(let i=0;i<20;i++){const full=(i+1)/20<=k,next=!full&&i/20<=k;track(312+i*27,842,20,28,full?fire:next&&Math.floor(t*4)%2?'#ffb42a':'#ffffff26')}
  label(Math.floor(k*100)+' %',880,856,32,paper,'left',110,'big');label(L.jobs[L.at]?.[0]||'',1530,856,22,'#fff1d8aa','right',560);
 }
 // Éclats qui s'écartent sur la première image du match.
 const cells=(()=>{const list=[],nx=9,ny=5,at=(i,j)=>[i*1600/nx+(i%nx?Math.sin(i*9.1+j*5.3)*46:0),j*900/ny+(j%ny?Math.sin(i*3.7+j*8.9)*46:0)];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=at(i,j),b=at(i+1,j),d=at(i,j+1),e=at(i+1,j+1);list.push([a,b,d],[b,e,d])}
  return list.map((p,i)=>{const x=(p[0][0]+p[1][0]+p[2][0])/3,y=(p[0][1]+p[1][1]+p[2][1])/3;return {p,x,y,i,late:Math.hypot(x-800,y-450)/918}})})();
 // Flashs réduits : la couverture reste sombre.
 const coat=kind=>cfg.flash?juggleKinds[kind].color:'#4a1420';
 const facet=({i},p,k,color)=>{poly(p.flat(),k?[color,fire,paper,red][i%4]:color);if(!k){poly(p.flat(),'rgba(120,30,10,'+(i*7%5)*.055+')')}};
 function overlay(){
  if(!veil)return;c=ctx;
  for(const cell of cells){const {p,x,y,i,late}=cell;
   const k=clamp((veil.age-late*7)/10,0,1);if(k>=1)continue;
   const e=k*k,a=e*(i%2?1.6:-1.6),z=1.03-k,dx=(x-800)*e*.7,dy=(y-450)*e*.7+e*90;
   facet(cell,p.map(([u,v])=>{const q=(u-x)*z,w=(v-y)*z;return [x+dx+q*Math.cos(a)-w*Math.sin(a),y+dy+q*Math.sin(a)+w*Math.cos(a)]}),k,veil.color);
  }
 }
 return {init,step,draw,press,join,overlay,dispose,progress,
  click(){if(L)L.mouse=true;press()},key(){if(L)L.mouse=false;press()},
  // Pas du match : le rideau d'éclats s'ouvre, et une dernière pression du jongle ne passe pas l'entrée.
  curtain(){if(veil&&++veil.age>18)veil=null;return !!veil},
  get state(){return L}};
})();
