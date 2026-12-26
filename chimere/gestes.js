'use strict';
// CHIMÈRE-09, les gestes. Une pose est un petit jeu de cibles (bassin, buste, poings, pieds, bras spectraux) ; le squelette suit par cinématique inverse.
// Repère d'une pose : x vers l'adversaire, y depuis le sol, z vers la caméra. Les bras spectraux (S) sont dans le repère du buste.
//  h bassin · yaw/lean/roll buste (yaw 0 : de face, 1,57 : vers l'adversaire) · tilt/look/nod tête · R poing colossal (plant : phalanges au sol)
//  L main gauche (palm : paume vers le ciel) · F0 pied gauche, F1 pied droit [x,y,z,pointe] · b phalanges du poing · o doigts gauches repliés
//  spin/turn corps entier (salto, vrille) · amp : souffle et tics.
const chimeraRest={h:[-.05,1.72,0],yaw:.66,lean:.2,roll:.13,tilt:.17,look:.1,nod:.1,R:[-1.45,.47,.5],plant:1,L:[1.3,1.72,.42],palm:1,F0:[.92,0,-.3,0],F1:[-.72,0,.12,0],
 b:[.35,1.9],o:.3,S:[[-.62,1.5,-.1],[.8,1.3,-.05],[-1.3,1.45,-.3],[1.45,1.2,-.25],[-1.6,.8,-.2],[1.65,.55,-.15]],spin:0,turn:0,amp:1};
// Posture exacte de l'illustration.
const chimeraReference={...chimeraRest,h:[.0,1.86,0],yaw:.1,lean:.14,roll:.12,tilt:.16,look:.05,nod:.12,R:[-1.86,.47,.8],L:[1.62,2.2,.35],F0:[1.5,0,.4,0],F1:[-1.25,0,-.8,0],amp:.4};

const chimeraMoves=rig=>{
 const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,PI,abs,max,min,sqrt,floor,exp}=Math,TAU=PI*2;
 const sat=x=>max(0,min(1,x)),mix=(a,b,k)=>a+(b-a)*k,smooth=x=>{x=sat(x);return x*x*(3-2*x)};
 const {pivot,body,trunk,head}=rig,UP=V(0,1,0);
 // Longueurs réelles : la même mesure sert au squelette et aux collisions.
 const LEN={R1:1.12,R2:1.12,L1:.78,L2:.76,K1:1.14,K2:1.06,S1:.66,S2:.72},ANKLE=.35,FIST=.62;
 const blend=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>blend(v,b[i]??v,k)):mix(a,b,k);
 const lay=(p,o)=>{const r={...p};for(const k in o)r[k]=o[k];return r};
 const M4=new T.Matrix4(),X=V(),Y=V(),Z=V(),Q=new T.Quaternion();
 // Oriente une pièce : axe +y (membre) ou +x (main, pied) dans la direction d, l'autre axe au plus près de side.
 const alongY=(o,a,b,side,len)=>{Y.copy(b).sub(a);const n=Y.length()||1e-4;Y.divideScalar(n);Z.copy(side).addScaledVector(Y,-side.dot(Y));if(Z.lengthSq()<1e-6)Z.set(0,0,1).addScaledVector(Y,-Y.z);Z.normalize();X.crossVectors(Y,Z);o.quaternion.setFromRotationMatrix(M4.makeBasis(X,Y,Z));o.position.copy(a);o.scale.set(1,len?n/1:n,1)};
 const alongX=(o,at,d,up)=>{X.copy(d).normalize();Y.copy(up).addScaledVector(X,-up.dot(X));if(Y.lengthSq()<1e-6)Y.set(0,1,0);Y.normalize();Z.crossVectors(X,Y);o.quaternion.setFromRotationMatrix(M4.makeBasis(X,Y,Z));o.position.copy(at)};
 // Deux segments : renvoie le coude. La cible est ramenée à portée, jamais les os étirés de plus de 4 %.
 const bend=(a,b,pole,l1,l2)=>{const d=b.clone().sub(a);let n=d.length()||1e-4;const far=(l1+l2)*1.04,near=abs(l1-l2)+.25;d.divideScalar(n);if(n>far||n<near){n=max(near,min(far,n));b.copy(a).addScaledVector(d,n)}
  const u=(l1*l1-l2*l2+n*n)/(2*n),q=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return a.clone().addScaledVector(d,u).addScaledVector(q,sqrt(max(.0004,l1*l1-u*u)))};

 // Cordes : ceinture et câble. Points libres dans le monde, ils gardent leur élan quand le corps part.
 const rope=(n,len,wind)=>{let pts=null,was=0;return (root,t,p,face,push)=>{
  const w=V(root.x*face+(p.x||0),root.y+(p.y||0),root.z),dt=t-was;was=t;
  if(!pts||dt<=0||dt>.25||pts[0].at.distanceTo(w)>3){if(!pts||pts[0].at.distanceTo(w)>.001||dt>.25)pts=Array.from({length:n+1},(_,i)=>{const at=w.clone().add(V(push*face*wind*i*len*.9,-i*len*(1-wind*.55),0));return {at,old:at.clone()}})}
  const steps=max(1,min(4,Math.round(dt*60)));
  for(let s=0;s<steps&&dt>0;s++){
   pts.forEach((q,i)=>{if(!i)return;const v=q.at.clone().sub(q.old).multiplyScalar(.93);q.old.copy(q.at);
    q.at.add(v).add(V(face*push*wind*(.011+.006*sin(t*3.1+i*1.3)),-.0105+wind*(.0095+.007*sin(t*4.3-i*1.1)),wind*.002*sin(t*2.7+i)));q.at.y=max(q.at.y,(p.ground?p.y||0:-99)+.06)});
   for(let k=0;k<5;k++){pts[0].at.copy(w);for(let i=1;i<=n;i++){const a=pts[i-1].at,b=pts[i].at,d=b.clone().sub(a),e=d.length()||1e-4,c=(e-len)/e;if(i>1){a.addScaledVector(d,c*.5);b.addScaledVector(d,-c*.5)}else b.addScaledVector(d,-c)}}
  }
  return pts.map(q=>V((q.at.x-(p.x||0))*face,q.at.y-(p.y||0),q.at.z));
 }};
 const ropes=[rope(6,.36,.86),rope(3,.27,.12),rope(6,.17,0)];

 let last=null,snap=null,glowK=0,racket;const tone=new T.Color(),RED=new T.Color(0xff3b2e),white=new T.Color(0xffffff);
 // Bruit lent et tics : deux instants identiques donnent la même pose.
 const tic=(t,seed,rate=1)=>{const n=floor(t*rate+seed*7.31),u=(t*rate+seed*7.31)%1,h=sin(n*91.7+seed*13.7)*43758.5;return (h-floor(h))>.62?exp(-u*7)*sin(u*42):0};

 function solve(p,t){
  const a=p.anim||'idle',S=p.chimera||{},k=chimeraTime(p),target=chimeraPose(p,t,k);
  // Fondu depuis la pose précédente : court pour un coup, plus long pour revenir au repos.
  const key=a+(p.act?p.act.serial||'':'');let pose=target;
  if(last&&last.key!==key){snap=last.pose;last.since=t}
  const since=last?.since??-9,span=/^(jab|side|up|down|dash|air|heavy|special|hurt|flinch|stagger)/.test(a)?.085:/^(kneel|rise|film)/.test(a)?.3:.16;
  if(snap&&t-since<span&&t>=since){const u=smooth((t-since)/span);pose={};for(const n in target)pose[n]=n==='spin'||n==='turn'?target[n]:blend(snap[n]??target[n],target[n],u)}
  last={key,pose,since};
  draw(p,t,pose,S,k);
 }
 function draw(p,t,q,S,k){
  const face=p.face<0?-1:1,amp=q.amp,hurt=sat(S.hurt||0),phase=S.phase||1,rage=phase>1?1:0;
  body.scale.set(face,1,1);
  // Souffle lourd et irrégulier : deux respirations désaccordées, plus un spasme de temps en temps.
  const air=amp*(.6*sin(t*1.9)+.4*sin(t*2.63+1)),jerk=amp*(1+rage+hurt)*tic(t,.3,.9);
  const h=V(q.h[0],q.h[1]+.022*air-.02*abs(jerk),q.h[2]);
  pivot.position.set(0,0,0);pivot.rotation.set(0,0,0);
  trunk.position.copy(h);trunk.rotation.set(q.lean+.025*air,q.yaw+.03*jerk,q.roll+.015*sin(t*.9)*amp+.04*jerk,'YXZ');trunk.scale.set(1+.012*air,1,1+.03*air);
  trunk.updateMatrix();const inTrunk=(x,y,z)=>V(x,y,z).applyMatrix4(trunk.matrix),turnT=v=>v.applyQuaternion(trunk.quaternion);
  rig.hips.position.copy(h);rig.hips.rotation.set(q.lean*.35,q.yaw*.8+.0,q.roll*.3,'YXZ');
  // Tête : enfoncée entre les épaules, elle penche toujours d'un côté et regarde l'adversaire.
  head.position.copy(inTrunk(0,1.17,.33));head.scale.setScalar(1.18);
  head.rotation.set(q.nod+.05*sin(t*.7)*amp,q.look+mix(q.yaw,.62,.35),q.tilt+q.roll*.4+amp*.075*sin(t*.53)+.12*jerk,'YXZ');
  const smile=S.smile??1,open=S.jaw??(.12*max(0,air)*amp);
  rig.grin.visible=smile>.5;rig.lips.visible=smile<=.5;rig.grin.scale.setScalar(1);rig.jaw.position.y=-.03*open;rig.jaw.rotation.x=.22*open;
  // ── Bras colossal.
  const sR=inTrunk(-1.1,.9,.0),R=V(...q.R);if(amp)R.y+=q.plant*0;
  const dirR=R.clone().sub(sR).normalize(),fistDir=dirR.clone().lerp(V(.06,-1,0),q.plant).normalize();
  const wristR=R.clone().addScaledVector(fistDir,-FIST*.5),poleR=turnT(V(-.85,.1,-.5)).add(V(-.25,.1*q.plant,0)),elbowR=bend(sR,wristR,poleR,LEN.R1,LEN.R2);
  const sideR=turnT(V(.12,0,1)); // les blocs gardent leur face avant du côté de la poitrine
  rig.shoulder.position.copy(sR).add(V(0,.03,0));rig.shoulder.quaternion.copy(trunk.quaternion).slerp(Q.setFromUnitVectors(V(0,-1,0),elbowR.clone().sub(sR).normalize()).multiply(trunk.quaternion),.45);
  alongY(rig.upperR,sR,elbowR,sideR);alongY(rig.foreR,elbowR,wristR,sideR);rig.upperR.scale.x=rig.foreR.scale.x=-1; // les grands blocs sont du côté extérieur
  // Dos de la main vers l'extérieur et l'avant : c'est la face des quatre doigts, comme sur l'image.
  const backR=turnT(V(-.2,.1,1)),palmR=q.plant>.5?backR.clone().negate():turnT(V(0,-.25,-1)).lerp(V(0,-1,0),.45);
  alongX(rig.fist,wristR,fistDir,palmR);
  const clench=amp*.12*max(0,sin(t*1.35)*sin(t*.47));
  rig.digitsR.forEach(([f,g],i)=>{const o=clench*sin(t*2.2+i*1.4);f.rotation.z=q.b[0]+o;g.rotation.z=q.b[1]-abs(o)*.5;f.rotation.y=(1-sat(q.b[1]/1.2))*(1.5-i)*-.12});
  rig.thumbR[0].rotation.set(0,-.35+.7*sat(q.b[1]/1.6)*.6,.35*sat(q.b[1]));rig.thumbR[1].rotation.set(0,.75*sat(q.b[1]/1.6),.2);
  // ── Bras gauche.
  const sL=inTrunk(.8,.88,.0),L=V(...q.L);if(amp)L.y+=.035*sin(t*1.3)*amp;
  const wristL=L.clone(),elbowL=bend(sL,wristL,turnT(V(.35,-1,-.35)),LEN.L1,LEN.L2),handDir=wristL.clone().sub(elbowL).normalize();
  alongY(rig.upperL,sL,elbowL,turnT(V(0,0,1)));alongY(rig.foreL,elbowL,wristL,turnT(V(0,0,1)));
  alongX(rig.palm,wristL,handDir.clone().add(V(.25*q.palm,-.05*q.palm,0)),V(0,1,.25).multiplyScalar(q.palm||.001).add(turnT(V(-.4,0,1)).multiplyScalar(1-q.palm)));
  rig.digitsL.forEach(([f,g],i)=>{const o=q.o+amp*.1*sin(t*1.7+i*.9)+.35*amp*max(0,tic(t,.9+i*.1,.8));f.rotation.z=.15+o;g.rotation.z=.25+o*1.2;f.rotation.y=(1.5-i)*-.09});
  rig.thumbL[0].rotation.set(0,-.95,.5+q.o*.6);rig.thumbL[1].rotation.set(0,.25,.3+q.o*.6);
  // ── Jambes.
  const legs=[q.F0,q.F1].map((f,i)=>{
   const s=i?1:-1,l=rig.limbs[i],hip=h.clone().add(V(-s*.26*cos(q.yaw*.8),-.12,s*.26*sin(q.yaw*.8)+.0)),foot=V(f[0],f[1]+ANKLE,f[2]);
   const toe=f[4]??(i?-.55:.35),fwd=V(cos(toe),0,-sin(toe)*-1),knee=bend(hip,foot,V(i?.35:.75,.55,.55*(i?.9:.35)),LEN.K1,LEN.K2);
   alongY(l.thigh,hip,knee,V(.35,.1,1));alongY(l.shin,knee,foot,V(.9,.1,.5));
   l.shoe.position.copy(foot);l.shoe.scale.setScalar(1.15);l.shoe.rotation.set(0,-toe,f[3]||0,'YXZ');return {hip,knee,foot};
  });
  // ── Bras spectraux : une paire, trois en surcharge. Ils respirent chacun à leur rythme.
  const count=S.spectral??(phase>1?6:2),lost=hurt*.35+(S.core||0)*.8;
  rig.spirits.forEach((seg,n)=>{
   const on=n<count,fade=sat((S.arms??1)*(1-.0*n)-(S.lost?.[n]||0));for(const o of seg)o.visible=on&&fade>.02;if(!on)return;
   const s=n%2?1:-1,row=n>>1,sh=inTrunk(s*(.5-.06*row),1.0-.2*row,-.28-.05*row),g=q.S[n];
   const w=amp*.11,off=(p.desync||0)+hurt,target=inTrunk(g[0]+w*sin(t*(1.7+n*.23)+n*2)+.3*off*tic(t,n*.37,2.3),g[1]+w*sin(t*(1.31+n*.17)+n)+.3*off*tic(t,n*.61,2.1),g[2]+w*sin(t*1.1+n*1.7));
   const straight=g[3]||0,el=bend(sh,target,turnT(V(s*(1-.6*straight),-.75,-.2)),LEN.S1*(1+.28*straight),LEN.S2*(1+.28*straight));
   alongY(seg[0],sh,el,turnT(V(0,0,1)));alongY(seg[1],el,target,turnT(V(0,0,1)));alongX(seg[2],target,target.clone().sub(el),turnT(V(-s*.6,.2,-1)));
   const big=(g[4]||1);seg[2].scale.setScalar(1.12*big);seg[2].geometry=q.grab?rig.openGeo:rig.fistGeo;
   rig.ghosts[n].opacity=.62*fade*(1-.75*lost*(.5+.5*sin(t*37+n*2)));
  });
  // ── Ceinture et câble.
  const knot=V(.08,.05,.4).applyQuaternion(rig.hips.quaternion).add(h),wristPort=V(-.1,-.1,.5).applyQuaternion(rig.fist.quaternion).add(wristR);
  const lines=[ropes[0](knot,t,p,face,.9),ropes[1](knot,t,p,face,.1),ropes[2](V(.3,.91*wristR.distanceTo(elbowR),.42).applyQuaternion(rig.foreR.quaternion).add(elbowR),t,p,face,0)];
  rig.tails.forEach((l,j)=>l.forEach((o,i)=>alongY(o,lines[j][i],lines[j][i+1],V(.15*sin(t*2+i),.25+.6*(j?0:1),1))));
  rig.cable.forEach((o,i)=>alongY(o,lines[2][i],lines[2][i+1],V(0,0,1)));alongY(rig.plug,lines[2][5],lines[2][6],V(0,0,1));rig.plug.scale.set(1.15,1.15,1.15);
  // ── Énergie. beat : le cœur artificiel, deux coups puis un silence ; il s'affole quand il souffre.
  const rate=(S.rate||1)*(1+.7*rage+hurt),u=(t*rate*.95+(rage?.14*sin(t*5.1):0))%1,beat=exp(-u*9)+.65*exp(-max(0,u-.24)*11)*(u>.24),multi=S.multi||0;
  tone.set(S.tint??0xff3b2e);const L0=rig.lights,open1=S.core||0;
  L0.seam.color.copy(RED).lerp(tone,S.tint!=null?.85:0).multiplyScalar((.85+.35*beat+1.1*hurt+.9*glowK)*(S.seams??1));
  L0.core.color.copy(L0.seam.color).lerp(white,.55*open1).multiplyScalar(1.05+.3*beat);
  L0.eye.color.set(rage?0xffffff:0xff2a20).multiplyScalar(S.eye??(1.15+.4*hurt));L0.cyan.color.set(0x35e6ff).lerp(tone,S.tint!=null?.5:0);
  L0.heart.color.set(0xffffff).multiplyScalar(.2+1.4*open1);
  for(const m of [L0.seam,L0.core])Object.assign(m.userData.multi,{value:multi});for(const m of Object.values(L0))m.userData.beat.value=t;
  rig.ghosts.forEach((m,n)=>{m.color.set(S.hands?.[n]??0x8f74ff).multiplyScalar(1+.25*hurt);m.userData.multi.value=0});
  rig.core.scale.setScalar((.94+.13*beat)*(1+.25*open1)*(S.star??1));rig.halo.material.color.copy(L0.core.color).multiplyScalar(.8);
  rig.heart.visible=open1>.02;rig.plates.forEach((m,i)=>m.rotation.set(0,(i?1:-1)*1.15*smooth(open1)+(open1?.06*sin(t*31+i):0),0));
  rig.flames.forEach((m,i)=>{m.rotation.y=-t*(1.6+.35*i)-i*2.1;const z=(S.flame??1)*(1+.12*sin(t*6+i*2));m.visible=z>.02;m.scale.set(z,z*(1+.12*sin(t*9+i)),z)});
  // ── Surcharge : des éclats quittent le bras et tournent autour de lui.
  const loose=S.loose??rage;rig.chips.forEach((o,i)=>{o.visible=loose>.02;if(!o.visible)return;const along=(i+.5)/9,c=sR.clone().lerp(wristR,along).add(along<.5?elbowR.clone().sub(sR.clone().lerp(wristR,.5)).multiplyScalar(along*2):elbowR.clone().sub(sR.clone().lerp(wristR,.5)).multiplyScalar(2-along*2)),r=(.55+.16*sin(i*3.1))*loose+.2,an=t*(.7+.1*(i%3))+i*2.4;
   o.position.copy(c).add(V(r*cos(an),.12*sin(t*1.7+i),r*sin(an)));o.rotation.set(t*.8+i,t*.6+i*2,0);o.scale.setScalar(min(1,loose)*(1.05+.4*sin(i*1.9)))});
  // ── Ballon universel.
  const b=S.ball??.0;rig.ball.visible=b>.02;if(rig.ball.visible){const at=S.ballAt?V(...S.ballAt):wristL.clone().addScaledVector(handDir,.22).add(V(0,.47+.05*sin(t*2.1),0));rig.ball.position.copy(at);rig.ball.scale.setScalar(b*(1+.03*sin(t*12)));rig.ball.rotation.set(.35,t*.9,.25);rig.ball.children[0].rotation.y=t*2.7}
  // Au tennis, la raquette prolonge la main gauche, tête haute au repos.
  if(p.racket&&!racket){racket=courtMoves.racket(p.i);racket.name='club-raquette';racket.castShadow=true;pivot.add(racket)}
  if(racket&&(racket.visible=!!p.racket)){const d=V(...(p.court9?.c||[.5,.85,.2])).normalize();racket.position.copy(wristL).addScaledVector(handDir,.12).addScaledVector(d,courtMoves.LONG*1.15);racket.scale.setScalar(1.2);racket.rotation.set(Math.asin(max(-1,min(1,-d.z))),.75,Math.atan2(d.x,-d.y),'ZXY')}
  // Corps entier : saltos, vrilles et culbute, autour du centre du buste.
  const spin=q.spin,turn=q.turn;
  if(spin||turn){const c=V(h.x,h.y+.35,0);pivot.rotation.set(0,turn,spin,'ZYX');pivot.position.copy(c).sub(c.clone().applyEuler(pivot.rotation))}
  // Au sol, aucune pièce portante ne passe sous le plancher.
  if(p.ground){pivot.updateMatrixWorld();pivot.updateMatrix();let low=0;for(const o of solid){o.updateMatrix();for(const c of corners(o.geometry)){const y=probe.copy(c).applyMatrix4(o.matrix).applyMatrix4(pivot.matrix).y;if(y<low)low=y}}pivot.position.y-=low}
  rig.at={sR,elbowR,wristR,fistDir,sL,elbowL,wristL,handDir,h,legs};
 }
 const solid=[rig.fist,rig.limbs[0].shoe,rig.limbs[1].shoe,trunk,rig.shoulder,rig.foreR,rig.limbs[0].shin,rig.limbs[1].shin],probe=V(),cornerMap=new WeakMap();
 const corners=g=>{if(!cornerMap.has(g)){const v=g.attributes.position,l=new Map();for(let i=0;i<v.count;i++){const q=V().fromBufferAttribute(v,i);l.set(q.toArray().map(n=>n.toFixed(2)).join(),q)}cornerMap.set(g,[...l.values()])}return cornerMap.get(g)};
 const pose=(p,t)=>solve(p,t);pose({face:1,ground:true},0);
 return {pose,glow:(color,k)=>{glowK=k||0}};
};
// Temps d'un geste : 0 à 1 pendant la préparation, 1 à 2 pendant la phase active, 2 à 3 pendant la récupération.
const chimeraTime=p=>{
 const m=p.act?.m;if(!m)return p.play?.v??p.phase??0;
 const n=(p.phase||0)*(m.prep+m.active+m.recovery);
 return n<m.prep?n/m.prep:n<m.prep+m.active?1+(n-m.prep)/m.active:2+Math.min(1,(n-m.prep-m.active)/m.recovery);
};

// Poses tenues, par rapport au repos. Les cinématiques passent de l'une à l'autre (anim « film », p.mix=[de, vers, avancement]).
const chimeraPoses={
 rest:{},reference:chimeraReference,
 // Ligotée par l'étoffe de Venus : droite, face à l'objectif, bras plaqués.
 liee:{h:[0,1.9,0],yaw:0,lean:.02,roll:0,tilt:.05,look:-.217,nod:.02,R:[-1.05,.75,.35],plant:1,L:[.8,.95,.3],palm:0,F0:[.42,0,.1,0],F1:[-.42,0,0,0],amp:.5},
 // Dans la capsule : recroquevillé, il flotte.
 hang:{h:[0,2.1,0],yaw:.1,lean:.5,roll:.06,tilt:.3,look:0,nod:.55,R:[-.95,1.15,.75],plant:.5,L:[.75,1.6,.7],palm:0,F0:[.35,.42,-.1,-.7],F1:[-.45,.6,-.2,-.8],b:[.5,.9],o:1.1,amp:.7},
 arm:{h:[0,2.05,-.2],yaw:-.45,lean:.1,roll:-.05,tilt:.05,look:.3,nod:.1,R:[-1.75,2.7,-.5],plant:0,L:[.9,1.6,.7],palm:0,F0:[.5,.3,.1,-.5],F1:[-.6,.35,-.4,-.6],b:[.3,.4],o:1.2,amp:.4},
 slam:{h:[.1,2.0,.25],yaw:.5,lean:.3,roll:.05,tilt:.1,look:0,nod:0,R:[-.55,2.75,1.75],plant:0,L:[.95,1.5,.4],palm:0,F0:[.5,.25,.1,-.4],F1:[-.6,.2,-.5,-.5],b:[.05,.1],o:1.3,amp:.3},
 // Chute lourde sur le bras colossal, tête basse, puis il se redresse.
 fallen:{h:[-.25,1.12,0],yaw:.45,lean:.78,roll:.34,tilt:.05,look:0,nod:.75,R:[-1.0,.47,1.25],plant:1,L:[.75,.5,.75],palm:0,F0:[.75,0,-.35,0],F1:[-1.15,0,-.35,.3],b:[.35,1.9],o:1.2,amp:.35},
 rising:{h:[-.12,1.42,0],yaw:.55,lean:.45,roll:.24,tilt:.22,look:.05,nod:.1,R:[-1.3,.47,.85],plant:1,L:[1.05,1.1,.6],palm:.3,F0:[.85,0,-.32,0],F1:[-.9,0,-.1,.1],b:[.35,1.9],o:.7},
 // Surcharge : à genou, la main sur la poitrine, puis le corps s'ouvre.
 kneel:{h:[-.1,1.12,0],yaw:.5,lean:.55,roll:.2,tilt:.1,look:0,nod:.55,R:[-1.45,.47,.75],plant:1,L:[.95,.75,.75],palm:0,F0:[.8,0,-.3,0],F1:[-.95,.02,.15,-.95],o:.8,amp:.6},
 clutch:{h:[-.1,1.08,0],yaw:.42,lean:.72,roll:.24,tilt:.28,look:0,nod:.7,R:[-1.4,.47,.85],plant:1,L:[.34,1.12,1.04],palm:0,F0:[.8,0,-.3,0],F1:[-.95,.02,.15,-.95],o:1.1,amp:1},
 burst:{h:[0,1.95,0],yaw:.45,lean:-.28,roll:-.04,tilt:-.05,look:0,nod:-.35,R:[-1.9,1.9,.7],plant:0,L:[1.75,2.35,.5],palm:.6,F0:[.95,0,-.3,0],F1:[-.95,0,.1,0],b:[.3,.5],o:.1,S:[[-1.1,2.1,-.3,.6],[1.1,2.1,-.3,.6],[-1.75,1.6,-.4,.6],[1.75,1.6,-.4,.6],[-1.85,.9,-.3,.6],[1.85,.9,-.3,.6]],amp:1.6},
 // Fin : il essaie de se relever, regarde sa main, la tend.
 slump:{h:[-.15,.98,0],yaw:.5,lean:.95,roll:.3,tilt:.05,look:0,nod:.85,R:[-1.2,.47,1.0],plant:1,L:[.95,.42,.75],palm:0,F0:[.7,.02,-.3,-.9],F1:[-1.0,.02,.1,-.95],o:.9,amp:.5},
 strain:{h:[-.12,1.25,0],yaw:.5,lean:.62,roll:.3,tilt:.12,look:0,nod:.35,R:[-1.3,.47,.9],plant:1,L:[.95,.62,.75],palm:0,F0:[.8,0,-.3,0],F1:[-.95,.02,.1,-.9],o:.9,amp:.9},
 behold:{h:[-.15,1.08,0],yaw:.42,lean:.3,roll:.06,tilt:.2,look:.2,nod:.42,R:[-1.35,.6,.6],plant:.7,L:[.85,1.55,.95],palm:1,F0:[.7,.02,-.3,-.9],F1:[-.9,.02,.1,-.95],o:.35,amp:.25},
 reach:{h:[-.05,1.12,0],yaw:.5,lean:.12,roll:-.02,tilt:.14,look:.25,nod:-.28,R:[-1.3,.6,.6],plant:.7,L:[1.55,2.75,.6],palm:.7,F0:[.7,.02,-.3,-.9],F1:[-.9,.02,.1,-.95],o:.05,amp:.2},
 grip:{h:[-.05,1.7,0],yaw:.85,lean:.2,roll:.08,tilt:.12,look:0,R:[-1.5,.47,.55],plant:1,L:[.5,2.3,-.9],palm:0,b:[.4,1.7],o:.6,grab:1,S:[[-.45,.75,1.5,.6],[.5,.75,1.5,.6],[-.75,1.15,1.35,.6],[.8,1.15,1.35,.6],[-.75,.3,1.3,.6],[.8,.3,1.3,.6]]}
};
// Coups : [instant, écarts au repos, allure]. Instant 0 à 1 préparation, 1 à 2 phase active, 2 à 3 retour. Allure : a accélère, f freine.
const FIST=[1.45,1.5],PUNCH={plant:0,b:FIST},far=(s,y=.75,z=1.9,big=1.15)=>[s*.32,y,z,1,big],near=(s,y=1.15)=>[s*.75,y,.35,0,1];
// Appuis partagés : fente, grande fente, et le poing colossal qui part en arrière quand la main gauche frappe.
const FENTE={F0:[1.45,0,-.32,0],F1:[-1.1,.12,.12,-.35]},GRANDE={F0:[1.6,0,-.35,0],F1:[-1.3,.2,.2,-.5]},LEVE={R:[-1.85,.85,.35],plant:.35,b:FIST};
const guardS=[near(-1),near(1),[-1.2,1.3,0],[1.3,1.2,0],[-1.45,.7,0],[1.5,.6,0]];
const chimeraKeys={
 // Le double saut : la main colossale s'accroche au vide et hisse tout le corps, comme on monte un barreau. Aucun élan des jambes.
 double:[[.1,{...PUNCH,h:[0,1.75,0],yaw:.1,lean:.05,roll:.05,nod:-.2,R:[.3,1.9,1.9],b:[.6,.8],L:[.4,2,-.3],palm:0,F0:[.45,.1,-.25,-.7],F1:[-.5,0,.1,-1]}],
  [.26,{...PUNCH,h:[0,1.75,0],yaw:-.25,lean:-.05,roll:.2,nod:-.4,R:[.55,3.75,.55],b:[.35,.4],L:[-.9,1.5,-.6],palm:0,F0:[.35,.0,-.25,-.8],F1:[-.45,-.1,.1,-1]},'f'],
  [.36,{...PUNCH,h:[0,1.75,0],yaw:-.25,lean:-.05,roll:.2,nod:-.4,R:[.55,3.7,.55],L:[-.9,1.5,-.6],palm:0,F0:[.35,.0,-.25,-.8],F1:[-.45,-.1,.1,-1]},'a'],
  [.5,{...PUNCH,h:[.06,1.95,0],yaw:.15,lean:.12,roll:.04,nod:-.2,R:[1.1,2.4,1.7],L:[-.85,2,-.55],palm:0,F0:[.55,.4,-.28,-.5],F1:[-.5,.1,.12,-1]},'a'],
  [.66,{...PUNCH,h:[.12,2.1,0],yaw:.55,lean:.3,roll:-.12,nod:.05,R:[.75,1.15,.8],L:[-.75,2.5,-.5],palm:0,F0:[.7,.75,-.3,-.3],F1:[-.55,.3,.15,-1]},'f'],
  [.8,{...PUNCH,h:[.12,2.08,0],yaw:.6,lean:.32,roll:-.12,nod:.05,R:[.6,1.05,.85],L:[-.7,2.6,-.45],palm:0,F0:[.7,.7,-.3,-.3],F1:[-.55,.32,.15,-1]},'l'],
  [1,{h:[0,1.85,0],yaw:.6,lean:.18,roll:-.08,nod:-.1,R:[-1.1,1.5,.7],plant:.3,b:[.7,1.4],L:[1.2,2.5,.3],palm:0,F0:[.55,.3,-.25,-.5],F1:[-.6,.25,.1,-.8]}]],
 jab:[[.62,{yaw:1.15,lean:.12,h:[-.2,1.6,0],L:[.15,1.95,-.85],palm:0,o:1.3,F0:[.7,.32,-.3,-.15]}],[1,{...LEVE,yaw:-.12,lean:.2,h:[.42,1.45,0],L:[2.35,1.75,.1],palm:0,o:1.35,...FENTE},'a'],[1.8,{...LEVE,yaw:-.2,lean:.24,h:[.48,1.43,0],L:[2.32,1.72,.12],palm:0,o:1.35,...FENTE},'f']],
 jab2:[[.7,{yaw:.45,h:[.1,1.6,0],lean:.1,L:[.9,1.9,.5],palm:0,o:1.2,S:[[-.7,1.0,-.5],[.8,1.0,-.4],...guardS.slice(2)]}],[1,{...LEVE,yaw:1.35,lean:.28,h:[.4,1.48,0],L:[-.95,2.0,-.95],palm:0,o:1.2,...FENTE,S:[far(-1),near(1),...guardS.slice(2)]},'a'],[1.45,{...LEVE,yaw:1.05,lean:.22,h:[.4,1.5,0],L:[-.8,2.0,-.95],palm:0,o:1.2,...FENTE,S:[near(-1),near(1),...guardS.slice(2)]}],[1.65,{...LEVE,yaw:1.55,lean:.32,h:[.5,1.45,0],L:[-1.0,2.1,-.9],palm:0,o:1.2,...FENTE,S:[near(-1),far(1,.95),...guardS.slice(2)]},'a'],[2,{...LEVE,yaw:1.6,lean:.34,h:[.52,1.44,0],L:[-1.0,2.15,-.9],palm:0,o:1.2,...FENTE,S:[near(-1),far(1,.95),...guardS.slice(2)]},'f']],
 jab3:[[.72,{...PUNCH,h:[-.45,1.42,0],yaw:-.75,lean:.2,roll:.24,R:[-2.35,1.8,-.75],L:[1.55,2.05,.55],palm:0}],[.92,{...PUNCH,h:[-.5,1.4,0],yaw:-.85,lean:.18,roll:.26,R:[-2.45,1.9,-.85],L:[1.6,2.1,.5],palm:0,F0:[.8,.3,-.3,.15]}],[1,{...PUNCH,h:[.65,1.32,0],yaw:2.3,lean:.34,roll:0,R:[2.95,1.75,.35],L:[-1.0,1.95,-1.1],palm:0,...GRANDE},'a'],[1.7,{...PUNCH,h:[.75,1.3,0],yaw:2.95,lean:.38,roll:-.08,R:[2.1,2.35,-1.35],L:[-1.05,1.6,-.6],palm:0,...GRANDE},'f'],[2.3,{h:[.5,1.36,0],yaw:2.1,lean:.5,roll:.1,R:[1.5,.47,.6],plant:1,...GRANDE}]],
 side:[[.55,{...PUNCH,h:[-.35,1.45,0],yaw:2.5,lean:.38,roll:-.12,R:[.35,1.6,-1.35],L:[-1.15,2.0,-.5],palm:0}],[.88,{...PUNCH,h:[-.42,1.4,0],yaw:2.8,lean:.42,roll:-.15,R:[-.05,1.7,-1.6],L:[-1.2,2.05,-.35],palm:0,F0:[.65,.3,-.3,-.1]}],[1,{...PUNCH,h:[.45,1.4,0],yaw:1.55,lean:.12,roll:.06,R:[3.0,1.6,.9],L:[-1.0,2.0,-1.1],palm:0,...GRANDE},'a'],[2,{...PUNCH,h:[.42,1.42,0],yaw:.1,lean:-.06,roll:.22,R:[-1.1,2.35,1.95],L:[2.15,2.0,-.3],palm:0,o:.1,...GRANDE},'f'],[2.45,{h:[.15,1.52,0],yaw:.3,R:[-1.35,.47,1.05],F0:[1.35,0,-.35,0],F1:[-1.0,0,.12,0]}]],
 up:[[.7,{h:[-.05,1.2,0],yaw:.7,lean:.62,nod:-.5,L:[-.1,1.3,-.8],palm:0,S:[[-.5,.2,.8],[.6,.2,.8],[-1,.3,.6],[1,.3,.6],[-1.2,.1,.3],[1.2,.1,.3]]}]],
 down:[[.65,{h:[-.2,1.08,0],yaw:-.55,lean:.55,roll:.22,R:[-1.3,.47,.9],F0:[-.7,.3,-1.3,.2],L:[1.35,1.55,.6],palm:0,b:[.35,1.9]}],[1,{h:[0,.98,0],yaw:.9,lean:.55,roll:.28,R:[-.25,.47,1.25],F0:[2.15,.12,-.1,.35],F1:[-.55,0,.2,-.2],L:[-1.0,1.8,-1.1],palm:0,b:[.2,.6]},'a'],[2,{h:[.05,1.0,0],yaw:2.15,lean:.5,roll:.12,R:[1.5,.47,.95],F0:[1.25,.14,1.3,.1],L:[-1.25,1.75,-.3],palm:0,b:[.2,.6]},'f']],
 dash:[[.6,{...PUNCH,h:[-.5,1.15,0],yaw:1.9,lean:.75,R:[-.55,.95,1.15],L:[-1.25,1.5,-.8],palm:0,F0:[.7,0,-.4,0],F1:[-1.4,.16,.2,-.45]}],[1,{...PUNCH,h:[.35,1.25,0],yaw:2.6,lean:.8,roll:-.12,R:[.35,.95,.85],L:[-1.35,1.6,-.7],palm:0,F0:[-1.3,.3,-.4,-.7],F1:[1.25,0,.2,0]},'a'],[2,{...PUNCH,h:[.45,1.22,0],yaw:2.7,lean:.78,roll:-.12,R:[.4,.95,.85],L:[-1.4,1.75,-.6],palm:0,F0:[1.6,0,-.4,0],F1:[-1.35,.3,.2,-.7]}],[2.4,{h:[.65,1.12,0],yaw:1.7,lean:.9,roll:.22,R:[1.45,.47,.9],L:[-.5,1.4,-1.1],palm:0,...GRANDE}]],
 heavy:[[.4,{...PUNCH,h:[-.55,1.42,0],yaw:-.85,lean:.15,roll:.26,R:[-2.35,1.55,-1.15],L:[1.6,2.1,.55],palm:0,o:.1,F0:[.95,0,-.35,0],F1:[-1.2,0,.1,0]}],[.82,{...PUNCH,h:[-.72,1.34,0],yaw:-1.1,lean:.1,roll:.32,R:[-2.65,1.85,-1.3],L:[1.65,2.2,.5],palm:0,o:.1,F0:[.95,0,-.35,0],F1:[-1.2,0,.1,0]}],[.95,{...PUNCH,h:[-.7,1.42,0],yaw:-1.15,lean:.05,roll:.32,R:[-2.65,2.0,-1.3],L:[1.6,2.3,.5],palm:0,o:.1,F0:[.9,.5,-.35,.2],F1:[-1.2,0,.1,0]}],[1,{...PUNCH,h:[.9,1.24,0],yaw:2.3,lean:.4,roll:-.05,R:[3.65,1.65,.3],L:[-1.0,1.9,-1.25],palm:0,F0:[1.85,0,-.35,0],F1:[-1.15,.2,.2,-.5]},'a'],[2,{...PUNCH,h:[1.0,1.2,0],yaw:2.7,lean:.46,roll:-.06,R:[3.55,1.5,-.25],L:[-1.1,1.8,-.9],palm:0,F0:[1.85,0,-.35,0],F1:[-1.15,.24,.2,-.6]},'f'],[2.35,{h:[.85,1.18,0],yaw:2.1,lean:.68,roll:.1,R:[2.25,.47,.5],plant:1,L:[-.6,1.5,-1.1],palm:0,F0:[1.85,0,-.35,0],F1:[-1.1,.1,.2,-.3]}]],
 heavyU:[[.8,{h:[0,1.12,0],yaw:.4,lean:.62,nod:-.65,R:[-1.35,.47,.7],L:[1.0,1.0,.8],palm:1,S:[[-1.2,.5,.6],[1.2,.5,.6],[-1.4,.9,.2],[1.4,.9,.2],[-1.3,.2,.5],[1.3,.2,.5]],grab:1}],[1,{h:[0,2.12,0],yaw:.4,lean:-.28,nod:-.7,R:[-1.6,.85,.35],plant:.4,b:FIST,L:[.95,3.6,.4],palm:1,F0:[.6,.1,-.3,-.3],F1:[-.5,.1,.12,-.3],S:[[-.3,3.0,.3,1,1.7],[.3,2.4,.3,.5,1.3],[-.5,2.0,0],[.5,2.0,0],[-.8,1.6,0],[.8,1.6,0]]},'a'],[1.4,{h:[0,2.12,0],yaw:.5,lean:-.28,nod:-.7,R:[-1.6,.85,.35],plant:.4,b:FIST,L:[.95,3.6,.4],palm:1,F0:[.6,.1,-.3,-.3],F1:[-.5,.1,.12,-.3],S:[[-.3,2.0,.3,.4,1.2],[.3,3.1,.3,1,1.8],[-.5,2.6,0,1,1.2],[.5,2.0,0],[-.8,1.6,0],[.8,1.6,0]]}],[2,{h:[0,2.12,0],yaw:.4,lean:-.3,nod:-.7,R:[-1.6,.85,.35],plant:.4,b:FIST,L:[.95,3.6,.4],palm:1,F0:[.6,.1,-.3,-.3],F1:[-.5,.1,.12,-.3],S:[[-.2,3.2,.3,1,2.1],[.2,3.2,.3,1,2.1],[-.6,2.7,0,1],[.6,2.7,0,1],[-1,2.2,0,1],[1,2.2,0,1]]}]],
 heavyD:[[.45,{...PUNCH,h:[-.15,1.85,0],yaw:.15,lean:-.14,roll:-.16,R:[-1.3,3.5,.35],L:[1.6,2.2,.5],palm:0}],[.82,{...PUNCH,h:[-.2,1.95,0],yaw:0,lean:-.26,roll:-.2,R:[-1.1,3.85,.35],L:[1.7,2.4,.5],palm:0}],[.94,{...PUNCH,h:[-.1,2.1,0],yaw:0,lean:-.28,roll:-.2,R:[-1.0,4.0,.35],L:[1.7,2.5,.5],palm:0,F0:[.85,.6,-.35,-.3],F1:[-.55,0,.1,0]}],[1,{h:[.1,1.12,0],yaw:.6,lean:.86,roll:.28,R:[.05,.38,1.05],plant:1,b:FIST,L:[-.35,2.6,-1.2],palm:0,o:.1,F0:[1.15,0,-.35,0],F1:[-1.45,1.35,-.15,-1.25]},'a'],[2,{h:[.12,1.06,0],yaw:.65,lean:.9,roll:.3,R:[.05,.38,1.05],plant:1,b:FIST,L:[-.45,2.7,-1.1],palm:0,o:.1,F0:[1.15,0,-.35,0],F1:[-1.55,1.55,-.15,-1.35]},'f'],[2.35,{h:[.1,1.08,0],yaw:.6,lean:.74,roll:.28,R:[.05,.38,1.05],plant:1,b:FIST,L:[.6,1.9,-.9],palm:0,F0:[1.15,0,-.35,0],F1:[-1.25,0,-.1,0]}]],
 air:[[.8,{h:[0,1.7,0],yaw:0,turn:-.5,lean:.3,R:[-1.1,1.2,.3],plant:0,b:FIST,L:[.9,1.4,.3],palm:0,F0:[.4,.55,-.1,-.4],F1:[-.4,.45,0,-.5]}],[1,{yaw:.2,h:[0,1.75,0],turn:0,R:[-2.25,1.75,.1],plant:0,b:FIST,L:[2.05,1.9,.1],palm:0,o:.1,F0:[1.25,.2,-.1,-.4],F1:[-.55,.85,.1,-1.2],S:[[-1.75,1.2,0,1],[1.75,1.2,0,1],[-1.6,1.7,.2,1],[1.6,1.7,.2,1],[-1.6,.6,.2,1],[1.6,.6,.2,1]]}],[2,{yaw:.2,h:[0,1.75,0],turn:12.566,R:[-2.25,1.75,.1],plant:0,b:FIST,L:[2.05,1.9,.1],palm:0,o:.1,F0:[1.25,.2,-.1,-.4],F1:[-.55,.85,.1,-1.2],S:[[-1.75,1.2,0,1],[1.75,1.2,0,1],[-1.6,1.7,.2,1],[1.6,1.7,.2,1],[-1.6,.6,.2,1],[1.6,.6,.2,1]]},'l'],[3,{turn:12.566}]],
 airF:[[.8,{...PUNCH,h:[-.25,1.85,0],yaw:-.55,lean:-.42,roll:-.22,R:[-1.75,3.45,-.2],L:[1.7,2.4,.3],palm:0,F0:[.75,1.05,-.3,-.4],F1:[-1.2,.75,.2,-1.3]}],[1,{...PUNCH,h:[.35,1.75,0],yaw:2.0,lean:.5,R:[2.7,2.5,.4],L:[-1.2,2.3,-1.0],palm:0,F0:[.65,.85,-.3,-.5],F1:[-1.35,.6,.2,-1.2]},'a'],[1.7,{...PUNCH,h:[.4,1.7,0],yaw:2.45,lean:.9,R:[1.9,.45,.3],L:[-1.1,2.7,-.7],palm:0,F0:[.2,.7,-.3,-.7],F1:[-1.5,1.15,.2,-1.4]},'f']],
 airB:[[.8,{h:[.1,1.75,0],yaw:.7,lean:.45,F0:[.75,1.15,-.2,-.6],F1:[.1,.9,.2,-.8],R:[-.7,1.0,.9],plant:0,L:[.75,1.7,.6],palm:0,spin:.3}],[1,{h:[.1,1.75,0],yaw:.2,lean:.9,F0:[-2.05,1.7,-.1,-2.6],F1:[.35,.75,.2,-1.1],R:[1.0,.75,.95],plant:0,b:FIST,L:[1.95,1.75,-.4],palm:0,o:.1,spin:-.25},'a'],[2,{h:[.1,1.75,0],yaw:.05,lean:.95,F0:[-2.05,2.1,-.1,-2.6],F1:[.5,.8,.2,-1.2],R:[1.1,.8,.95],plant:0,b:FIST,L:[1.95,1.95,-.4],palm:0,o:.1,spin:-.48},'f']],
 airU:[[.75,{...PUNCH,h:[-.05,1.5,0],yaw:-.45,lean:.5,roll:.38,R:[-1.35,.55,.4],L:[1.3,2.2,.5],palm:0,F0:[.55,.75,-.3,-.4],F1:[-.55,.7,.2,-.9]}],[1,{...PUNCH,h:[.05,1.9,0],yaw:1.4,lean:-.28,roll:-.2,nod:-.4,R:[.55,4.1,.45],L:[-1.1,1.2,-.85],palm:0,F0:[.8,1.0,-.3,-.6],F1:[-.45,-.15,.2,-1.3],S:[[-.4,2.6,.5,1,1.9],[.5,1.8,.4],[-1.2,1.3,0],[1.3,1.2,0],[-1.4,.7,0],[1.5,.6,0]]},'a'],[2,{...PUNCH,h:[.05,1.92,0],yaw:1.85,lean:-.34,roll:-.2,nod:-.4,R:[.25,4.15,.35],L:[-1.2,1.05,-.6],palm:0,F0:[.65,.8,-.3,-.7],F1:[-.5,-.2,.2,-1.35],S:[[-.4,3.2,.5,1,2.2],[.5,1.8,.4],[-1.2,1.3,0],[1.3,1.2,0],[-1.4,.7,0],[1.5,.6,0]]},'f']],
 airD:[[.6,{h:[0,1.85,0],yaw:.4,lean:.75,nod:.6,R:[-.5,1.9,1.0],plant:0,b:FIST,L:[.6,1.7,.6],palm:0,o:1.2,F0:[.4,1.05,-.2,-.6],F1:[-.4,1.0,.1,-.8],S:[[-.4,.7,.7],[.4,.7,.7],[-.5,1.1,.5],[.5,1.1,.5],[-.5,.4,.6],[.5,.4,.6]]}],[.92,{h:[0,2.0,0],yaw:.4,lean:.2,R:[-.4,3.5,.7],plant:0,b:FIST,L:[1.0,2.2,.4],palm:0,F0:[.4,1.05,-.2,-.6],F1:[-.4,1.0,.1,-.8]}],[1,{h:[0,1.75,0],yaw:.8,lean:.9,R:[.15,.2,.6],plant:1,b:FIST,L:[-.1,3.0,-1.1],palm:0,o:.1,F0:[-.55,2.05,-.4,-1.6],F1:[-1.45,1.75,.1,-1.7]},'a'],[2,{h:[0,1.75,0],yaw:.8,lean:.9,R:[.15,.2,.6],plant:1,b:FIST,L:[-.1,3.0,-1.1],palm:0,o:.1,F0:[-.55,2.05,-.4,-1.6],F1:[-1.45,1.75,.1,-1.7]}],[2.12,{h:[0,1.0,0],yaw:.6,lean:.8,roll:.25,R:[.1,.38,1.0],plant:1,b:FIST,L:[.2,1.9,-1.1],palm:0,F0:[1.2,0,-.35,0],F1:[-1.5,.12,-.1,-.35]},'f'],[2.7,{h:[0,1.1,0],yaw:.6,lean:.7,roll:.25,R:[.1,.42,1.0],plant:1,L:[.8,1.3,-.6],palm:0,F0:[1.2,0,-.35,0],F1:[-1.2,0,-.1,0]}]],
 // Le ballon : une préparation différente pour chaque sort.
 special:[[1,{L:[1.05,2.25,.75],palm:1,o:.6,yaw:.5,lean:.12,nod:.25,S:[[-.2,.95,1.0,.3],[.45,.95,1.0,.3],...guardS.slice(2)],grab:1}],[2.2,{L:[1.3,1.95,.5],palm:1,o:.25}]],
 ballD:[[.7,{yaw:1.45,lean:.05,L:[-.45,2.55,-1.0],palm:1,o:.4,h:[-.35,1.6,0],roll:-.14}],[.9,{yaw:1.5,lean:0,L:[-.5,2.6,-1.0],palm:1,o:.4,h:[-.3,1.66,0],roll:-.14,F0:[.75,.5,-.3,.1]}],[1,{...LEVE,yaw:-.15,lean:.34,h:[.5,1.42,0],L:[2.35,1.95,.2],palm:0,o:.1,...FENTE},'a'],[2,{...LEVE,yaw:-.3,lean:.42,h:[.55,1.38,0],L:[2.2,1.45,.35],palm:0,o:.1,...FENTE},'f']],
 ballC:[[.75,{yaw:.3,L:[.9,.85,.9],palm:1,o:.4,h:[-.1,1.4,0],lean:.45,roll:-.15}],[1,{yaw:.35,lean:-.05,h:[.1,1.85,0],L:[1.45,3.35,.3],palm:0,o:.1,nod:-.3},'a'],[2,{yaw:.5,lean:-.05,h:[.1,1.85,0],L:[1.0,3.4,-.1],palm:0,o:.1,nod:-.3}]],
 ballK:[[.55,{yaw:.9,L:[1.2,2.7,.2],palm:1,h:[-.15,1.75,0]}],[.85,{yaw:-.35,lean:-.05,h:[-.05,1.72,0],F1:[-1.75,1.0,-.2,-1.1],L:[1.5,2.3,.4],palm:0,R:[-1.1,1.5,1.2],plant:0}],[1,{yaw:1.3,lean:-.3,h:[.15,1.75,0],F1:[2.1,1.45,.1,.6],L:[-.9,2.2,-.6],palm:0,R:[-1.2,1.2,1.2],plant:0},'a'],[2,{yaw:1.6,lean:-.3,h:[.15,1.75,0],F1:[1.9,2.1,-.1,.9],L:[-.9,2.2,-.6],palm:0,R:[-1.2,1.2,1.2],plant:0},'f']],
 ballO:[[1,{yaw:.4,L:[.7,3.35,.4],palm:1,o:.1,nod:-.3,lean:.02,h:[0,1.85,0]}],[2,{yaw:.45,L:[1.0,3.2,.5],palm:1,o:.1,nod:-.2,lean:.02,h:[0,1.85,0]}]],
 ballI:[[.8,{yaw:.3,L:[1.75,2.2,.5],palm:0,o:0,lean:.1}],[1,{yaw:.3,L:[1.8,2.2,.5],palm:0,o:1.6,lean:.22},'a'],[2,{yaw:.35,L:[1.5,2.0,.5],palm:0,o:1.6,lean:.25}]],
 blink:[[1,{h:[0,1.25,0],yaw:.5,lean:.65,R:[-.8,.6,.8],L:[.7,1.3,.8],palm:0,o:1.2,F0:[.6,0,-.3,0],F1:[-.6,0,.1,0]},'a'],[2,{}]],
 specialF:[[.8,{...PUNCH,h:[-.55,1.3,0],yaw:2.2,lean:.6,roll:-.05,R:[-1.0,1.35,.9],L:[.7,1.9,-.9],palm:0,F0:[.7,0,-.4,0],F1:[-1.5,.16,.2,-.45]}],[1,{...PUNCH,h:[.45,1.25,0],yaw:2.6,lean:.78,roll:-.12,R:[.75,1.5,.6],L:[-1.35,1.65,-.7],palm:0,F0:[-1.3,.35,-.4,-.7],F1:[1.35,0,.2,0]},'a'],[2,{...PUNCH,h:[.5,1.22,0],yaw:2.7,lean:.8,roll:-.12,R:[.8,1.5,.55],L:[-1.4,1.8,-.6],palm:0,F0:[1.65,0,-.4,0],F1:[-1.35,.35,.2,-.7]}],[2.25,{h:[.75,1.02,0],yaw:1.6,lean:1.0,roll:.25,nod:.5,R:[1.7,.47,.8],L:[-.2,1.5,-1.2],palm:0,F0:[1.6,0,-.4,0],F1:[-1.3,.1,.1,-.3]}],[2.75,{h:[.5,1.1,0],yaw:1.2,lean:.9,roll:.25,nod:.45,R:[1.2,.47,.9],L:[.8,.7,-.5],palm:0,F0:[1.4,0,-.4,0],F1:[-1.2,0,.1,0]}]],
 specialU:[[1,{h:[0,1.0,0],yaw:.3,lean:.75,R:[-.7,.47,.9],L:[.8,.6,.7],palm:0,F0:[.6,0,-.2,0],F1:[-.6,0,.1,0]}],[1.15,{h:[0,1.9,0],yaw:.3,lean:-.1,turn:1.5,R:[-.6,3.3,.3],plant:0,L:[.6,3.5,.2],palm:0,F0:[1.5,.7,-.1,-.3],F1:[-.3,.1,.1,-1.2]},'f'],[2,{h:[0,1.9,0],yaw:.3,lean:-.1,turn:18.85,R:[-.6,3.3,.3],plant:0,L:[.6,3.5,.2],palm:0,F0:[1.7,.9,-.1,-.3],F1:[-.3,.1,.1,-1.2]},'l'],[3,{turn:18.85}]],
 specialD:[[.8,{h:[-.15,1.55,0],yaw:1.35,lean:.12,nod:.1,tilt:.28,R:[-1.15,.9,1.0],plant:0,b:[.15,.3],L:[1.35,1.75,-.15],palm:0,o:0,S:[[-.55,.9,1.25,.3],[.6,.9,1.25,.3],[-.9,1.3,.9],[.95,1.3,.9],[-.9,.5,.9],[.95,.5,.9]],grab:1}],[2,{h:[-.15,1.5,0],yaw:1.35,lean:.14,nod:.1,tilt:.3,R:[-1.1,.9,1.05],plant:0,b:[.15,.3],L:[1.4,1.75,-.15],palm:0,o:0,S:[[-.55,.9,1.35,.3],[.6,.9,1.35,.3],[-.9,1.3,1.0],[.95,1.3,1.0],[-.9,.5,1.0],[.95,.5,1.0]],grab:1}]],
 grab:[[.75,{yaw:.35,h:[-.3,1.58,0],lean:.02,F0:[.75,.28,-.3,0],S:[[-1.2,.9,.3],[1.2,.9,.3],[-1.4,1.3,.2],[1.4,1.3,.2],[-1.4,.4,.2],[1.4,.4,.2]],grab:1}],[1,{...LEVE,yaw:1.4,h:[.5,1.42,0],lean:.35,L:[-.95,1.9,-.95],palm:0,...FENTE,S:[[-.3,.55,1.85,1],[.3,.55,1.85,1],[-.5,1.0,1.6,1],[.5,1.0,1.6,1],[-.5,.2,1.5,1],[.5,.2,1.5,1]],grab:1},'a'],[2,{...LEVE,yaw:1.4,h:[.5,1.42,0],lean:.35,L:[-.95,1.9,-.95],palm:0,...FENTE,S:[[-.3,.55,1.85,1],[.3,.55,1.85,1],[-.5,1.0,1.6,1],[.5,1.0,1.6,1],[-.5,.2,1.5,1],[.5,.2,1.5,1]],grab:1}]],
 ult:[[.8,{h:[-.3,1.75,0],yaw:.7,lean:-.12,tilt:.35,nod:.2,R:[-1.7,1.3,.4],plant:0,b:[.2,.4],L:[1.1,2.5,.4],palm:1,o:.1,S:[[-1.7,1.6,-.2,.5],[1.7,1.6,-.2,.5],[-1.9,1.1,-.2,.5],[1.9,1.1,-.2,.5],[-1.8,.5,-.2,.5],[1.8,.5,-.2,.5]],grab:1}],[1,{...chimeraPoses.grip,h:[.5,1.6,0]},'a'],[2,{...chimeraPoses.grip,h:[.5,1.6,0]}]],
 collapse:[[.85,{h:[0,1.9,0],yaw:.4,lean:-.15,nod:-.3,L:[1.2,3.4,.4],palm:1,o:.1,R:[-1.75,1.6,.6],plant:0,b:[.2,.4],S:[[-.9,2.2,0,.5],[.9,2.2,0,.5],[-1.6,1.8,0,.5],[1.6,1.8,0,.5],[-1.8,1.0,0,.5],[1.8,1.0,0,.5]]}],[1,{h:[0,1.5,0],yaw:.5,lean:.4,L:[1.4,1.5,.6],palm:0,o:1.5,R:[-1.3,.7,.9],plant:0,b:FIST},'a']],
 replica:[[.85,{...chimeraPoses.clutch,h:[0,1.45,0],lean:.6}],[1.2,{...chimeraPoses.burst},'f'],[2,{...chimeraPoses.burst}]],
 throw:[[1,{...chimeraPoses.grip}],[2.2,{yaw:.2,lean:.4,L:[1.6,1.5,.3],palm:0}]],
 dodge:[[.5,{h:[0,1.3,0],lean:.5}],[1.5,{h:[-.1,1.35,0],yaw:.2,lean:.3,roll:.3,R:[-1.2,.7,.9]}]],
 getup:[[0,{h:[-.1,.95,0],lean:.9,roll:.3,R:[-1.0,.47,1.0],L:[.8,.4,.6],palm:0}],[1,{h:[0,1.1,0],yaw:-.3,lean:.6,R:[-1.7,.6,.6],plant:0,b:FIST,L:[.9,1.0,.6],palm:0}],[2,{h:[0,1.2,0],yaw:2.2,lean:.6,R:[1.9,.6,.4],plant:0,b:FIST,L:[-.8,1.2,-.5],palm:0},'f']],
 rise:[[0,{h:[-.1,.95,0],lean:.9,roll:.3,R:[-1.0,.47,1.0],L:[.8,.4,.6],palm:0}],[1.5,{h:[-.1,1.3,0],lean:.5}]]
};
chimeraKeys.extinct=chimeraKeys.heavyD;chimeraKeys.geyser=chimeraKeys.collapse;
chimeraKeys.kneel=[[0,{h:[-.1,1.12,0],yaw:.5,lean:.5,roll:.24,tilt:.3,nod:.5,R:[-1.4,.47,.8],L:[.7,.62,.9],palm:0,F0:[.8,0,-.3,0],F1:[-.95,.02,.15,-.95],o:.9,amp:1.6}],[3,{h:[-.1,1.12,0],yaw:.5,lean:.5,roll:.24,tilt:.3,nod:.5,R:[-1.4,.47,.8],L:[.7,.62,.9],palm:0,F0:[.8,0,-.3,0],F1:[-.95,.02,.15,-.95],o:.9,amp:1.6}]];
chimeraKeys.glitch=[[1,{h:[-.15,1.5,0],yaw:.45,lean:-.12,roll:.2,tilt:.42,nod:-.2,R:[-1.5,.47,.5],L:[.75,2.05,.95],palm:0,o:1,amp:2.6}],[2,{h:[-.1,1.45,0],yaw:.5,lean:.12,roll:.28,tilt:-.15,nod:.25,R:[-1.45,.47,.6],L:[.7,1.9,1.0],palm:0,o:1.2,amp:2.6}]];chimeraKeys.riseroll=chimeraKeys.techroll=chimeraKeys.tech=chimeraKeys.rise;
{const w=(s,k)=>[s*.35,k?1.35:.2,k?.9:1.2,0,1];chimeraKeys.up.push(...[0,1,2,3].map(i=>{const last=i===3,S=[0,1,2,3,4,5].map(n=>{const hit=n%2===i%2||last;return hit?[(n%2?1:-1)*(.25+.2*(n>>1)),2.75-.35*(n>>1),.75,1,last?1.7:1.3]:w(n%2?1:-1)});return [1+i*.26,{h:[.05,1.75+.11*i,0],yaw:.7+.12*(i%2?1:-1),lean:.02-.05*i,nod:-.55,L:last?[1.0,3.3,.4]:[-.3+.25*i,1.5+.2*i,-.7+.3*i],palm:0,S},'a']}),[2,{h:[.05,2.12,0],yaw:.75,lean:-.2,nod:-.55,L:[1.0,3.4,.4],palm:0,S:[0,1,2,3,4,5].map(n=>[(n%2?1:-1)*(.2+.2*(n>>1)),2.9-.35*(n>>1),.7,1,1.8])}]);}
// Neuf coups : les six bras spectraux, la main gauche, puis le poing colossal deux fois.
chimeraKeys.nine=[[.85,{h:[-.3,1.6,0],yaw:.9,lean:.1,R:[-1.9,1.2,.2],plant:0,b:FIST,L:[.3,2.2,-.6],palm:0,o:1.3,S:[[-1.3,1.4,-.5],[1.3,1.4,-.5],[-1.7,1.0,-.5],[1.7,1.0,-.5],[-1.6,.4,-.4],[1.6,.4,-.4]]}],...Array.from({length:9},(_,i)=>{
  const S=[0,1,2,3,4,5].map(n=>n===i?[(n%2?1:-1)*.22,.45+.32*(n>>1),2.05,1,1.35]:[(n%2?1:-1)*(1-.1*(n>>1)),1.3-.35*(n>>1),.1,0,1]),o={...FENTE,h:[.3+.03*i,1.46,0],yaw:1.2+.28*(i%2?1:-1),lean:.3,R:[-1.6,1.3,.8],plant:0,b:FIST,L:[.4,2.0,-.9],palm:0,o:1.3,S};
  if(i===6)Object.assign(o,{yaw:.05,L:[2.4,1.7,.1]});if(i===7)Object.assign(o,{yaw:-.8,R:[-2.2,1.6,-.9],L:[1.3,1.9,.4]});if(i===8)Object.assign(o,{...GRANDE,yaw:2.35,h:[.85,1.26,0],R:[3.5,1.65,.3],L:[-1.0,1.9,-1.2]});
  return [1+i*.115,o,'a']}),[2,{...GRANDE,h:[.92,1.22,0],yaw:2.7,lean:.45,R:[3.5,1.55,-.15],plant:0,b:FIST,L:[-1.1,1.8,-.9],palm:0},'f']];
const chimeraGarde={ferme:{h:[-.1,1.48,0],yaw:1.7,lean:.3,roll:0,nod:.15,R:[1.05,1.9,.75],plant:0,b:FIST,L:[1.0,2.0,-.35],palm:0,o:1.3,S:[[-.6,.9,1.2],[.6,.9,1.2],[-.9,1.3,.9],[.9,1.3,.9],[-.9,.5,.9],[.9,.5,.9]]},
 ouvre:{h:[-.08,1.52,0],yaw:1.6,lean:.26,roll:0,nod:.05,R:[1.05,1.98,.75],plant:0,b:FIST,L:[1.0,2.1,-.35],palm:0,o:1.3,S:[[-1.1,1.3,.8],[1.1,1.3,.8],[-1.5,1.5,.4],[1.5,1.5,.4],[-1.4,.2,.5],[1.4,.2,.5]]},
 choc:{h:[-.3,1.34,0],yaw:1.85,lean:.42,roll:0,nod:.3,R:[.85,1.72,.75],plant:0,b:FIST,L:[.85,1.85,-.35],palm:0,o:1.3,S:[[-.25,.8,1.35],[.25,.8,1.35],[-.4,1.15,1.2],[.4,1.15,1.2],[-.4,.45,1.2],[.4,.45,1.2]]}};
const {FOUET,SUITE,CORPS}=attaques,chimeraEase={a:FOUET,f:SUITE,l:x=>x,s:CORPS};
const chimeraBlend=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>chimeraBlend(v,b[i]??v,k)):typeof a==='number'?a+((b??a)-a)*k:k<.5?a:b;
function chimeraMix(a,b,k){const o={};for(const n in chimeraRest)o[n]=chimeraBlend(a[n]??chimeraRest[n],b[n]??chimeraRest[n],k);o.grab=(k<.5?a:b).grab;return o}
// Un pied qui change d'appui se lève ; si les deux changent, l'un après l'autre.
function chimeraSteps(a,b,k,o){
 const at=(e,n)=>e[n]??chimeraRest[n],moves=['F0','F1'].filter(n=>{const p=at(a,n),q=at(b,n);return Math.max(p[1],q[1])<.4&&Math.hypot(q[0]-p[0],q[2]-p[2])>.12});
 moves.forEach((n,i)=>{const u=Math.min(1,Math.max(0,k*moves.length-i));o[n]=chimeraBlend(at(a,n),at(b,n),u);o[n][1]+=.22*Math.sin(Math.PI*u)});
 return o;
}
function chimeraPlay(key,k){
 const l=chimeraKeys[key];let a=[0,{}],b=[3,{}];
 for(const e of l){if(e[0]<=k)a=e;else{b=e;break}}
 const u=chimeraEase[b[2]||'s'](Math.max(0,Math.min(1,(k-a[0])/Math.max(.001,b[0]-a[0]))));
 return chimeraSteps(a[1],b[1],u,chimeraMix(a[1],b[1],u));
}
function chimeraPose(p,t,k){
 const a=p.anim||'idle',{sin,cos,PI,max,min,abs}=Math,R=chimeraRest,S=p.chimera||{},make=o=>({...R,...o});
 if(p.court9)return make(p.court9); // volley et tennis (gestes-sport.js)
 if(p.mix)return chimeraMix({...chimeraPoses[p.mix[0]]},{...chimeraPoses[p.mix[1]]},p.mix[2]);
 if(chimeraPoses[a])return make(chimeraPoses[a]);
 if(a==='throw'&&p.hold||a==='held9')return make(chimeraPoses.grip);
 if(chimeraKeys[a]){
  const o=chimeraPlay(a,k);
  if(p.act?.charging){o.R=o.R.slice();o.R[1]+=.03*sin(t*47);o.h=[o.h[0],o.h[1]+.015*sin(t*39),o.h[2]]}
  return o;
 }
 if(a==='run'){
  // Pas lourds et boiteux ; lancé, le bras géant devient un troisième appui.
  const v=min(1,max(0,(abs(p.vx||0)-.085)/.07)),C=3.1+1.2*v,f=(p.travelled||0)/C*2*PI,D=.56-.17*v,g=f+1.1,
   // Un appui recule exactement au rythme du sol (rien ne patine), puis revient en l'air : [avancée, hauteur 0 à 1].
   pas=(u,D)=>{const s=u/2/PI-Math.floor(u/2/PI),A=D*C/2;if(s<D)return [A*(1-2*s/D),0];const k=(s-D)/(1-D),q=k*k,c=q*k,m=-1.5*A;return [(2*c-3*q+1)*-A+(c-2*q+k)*m+(3*q-2*c)*A+(c-q)*m,sin(PI*k)]},
   foot=(i,w)=>{const [x,y]=pas(f+w,D);return [x+(i?-.05:.1),y*(.32+.36*v),i?.15:-.3,-.55*y]},bras=pas(g,D);
  const down=max(0,sin(g)),walk=make({h:[.05,1.6+.07*cos(2*f),0],yaw:.75+.16*sin(f),lean:.3,roll:.16+.09*sin(f),R:[-.75+.6*cos(f+PI),.5+.1*max(0,sin(f)),.85],plant:.85,b:[.4,1.7],L:[1.1-.35*cos(f+PI),1.5,.35],palm:.5,F0:foot(0,0),F1:foot(1,PI)});
  const gallop=make({h:[.05,1.36+.13*cos(2*f+.6),0],yaw:.95+.3*sin(f),lean:.78,roll:.16*sin(f),nod:-.45,R:[.55+bras[0],.47+.75*bras[1],.9],plant:.55+.45*down,L:[.55-.8*cos(f),1.15,-.45],palm:0,o:1,F0:foot(0,0),F1:foot(1,PI)});
  return chimeraMix(walk,gallop,v);
 }
 if(a==='jump')return make({h:[0,1.9,0],yaw:.6,lean:.05,roll:-.1,nod:-.25,R:[-.85,.75,.7],plant:.8,L:[1.15,2.5,.3],palm:0,F0:[.5,.2,-.25,-.7],F1:[-.55,.05,.1,-1]});
 if(a==='fall')return make({h:[0,1.75,0],yaw:.6,lean:.28,roll:-.05,R:[-1.55,2.5,.6],plant:0,b:[.9,1.2],L:[1.35,2.5,.3],palm:0,F0:[.65,.35,-.25,-.25],F1:[-.65,.45,.1,-.5]});
 // La garde : l'avant-bras colossal fait un mur, et les six bras spectraux se referment dessus comme des paupières. Un coup encaissé les plaque d'un seul geste.
 if(a==='guard')return chimeraMix(chimeraMix(chimeraGarde.ferme,chimeraGarde.ouvre,.5-.5*cos(2*PI*(p.garde||0)/gardes.DUREE[BOSS])),chimeraGarde.choc,gardes.encaisse(p.block));
 if(a==='crouch')return make({h:[-.05,1.2,0],lean:.5,nod:-.1,R:[-1.3,.47,.85],L:[1.0,1.0,.6]});
 if(a==='hurt'||a==='flinch')return make({h:[-.15,1.58,0],yaw:.4,lean:-.28,roll:-.12,tilt:-.25,nod:-.35,R:[-1.5,1.2,.3],plant:0,b:[.6,.8],L:[.9,1.6,.7],palm:0,o:.2,F0:a==='hurt'?[.75,.25,-.3,-.3]:R.F0,F1:a==='hurt'?[-.4,.3,.1,-.5]:R.F1,amp:1.8});
 if(a==='stagger')return make({h:[-.2,1.35,0],yaw:.8,lean:.4,roll:.34,tilt:.4,nod:.4,R:[-1.1,.47,1.0],L:[.6,1.2,.7],palm:0,amp:2});
 if(a==='tumble'||a==='held')return make({h:[0,1.6,0],yaw:.5,lean:.3,roll:.1,nod:.4,R:[-1.2,1.0,.7],plant:0,b:[.6,.9],L:[1.0,1.0,.5],palm:0,F0:[.6,.6,-.3,-.5],F1:[-.5,.7,.1,-.7],spin:a==='tumble'?-(p.spin||0):.25,amp:1.5});
 if(a==='lying'){const face=p.down?.side==='prone';return make({h:[0,.62,0],yaw:face?.35:.35,lean:0,roll:0,nod:0,R:[-1.6,1.3,.5],plant:0,b:[.4,.7],L:[1.3,1.0,.4],palm:0,F0:[.35,-.9,-.25,-.6],F1:[-.3,-.95,.2,-.8],spin:face?-1.4:1.4,amp:.5})}
 if(a==='ledge')return make({h:[-.3,.5,0],yaw:1.2,lean:0,nod:-.4,R:[.55,2.35,.5],plant:0,b:[1.2,1.2],L:[.5,2.3,-.4],palm:0,F0:[-.2,-1.2,-.3,-.9],F1:[-.4,-1.25,.2,-1]});
 if(a==='win'||a==='poster')return make({...chimeraPoses.reference,yaw:.3});
 // Repos : ramassé avant un saut, écrasé à la réception.
 const land=p.land?p.land/(p.landMax||7):0,low=max(p.squat?1:0,sin(PI*min(1,land))*.9);
 return low?chimeraMix(R,make({h:[-.05,1.12,0],lean:.6,nod:.1,R:[-1.0,.44,.95],L:[1.0,.95,.6],palm:0,F0:[.9,0,-.32,0],F1:[-.85,0,.1,.1]}),low):R;
}
