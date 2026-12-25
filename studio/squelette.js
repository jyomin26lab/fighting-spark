'use strict';
// SPARK STUDIO, couche d'animation. Elle se pose par-dessus l'animation procédurale d'athletes.js sans la modifier : une animation du
// studio remplace la pose finale du vrai modèle, juste avant le contact au sol. Sans animation du studio, rien ne s'exécute.
// Une pose est écrite dans le repère du corps : x vers l'avant, y depuis le sol, z vers la droite de l'athlète, avant la mise à sa taille.
//  hips [x,y,z,q4]  torso [q4]  head [q4]  spin [x,y,z] rotation du corps entier en degrés, sans borne (un tour complet = 360)
//  armL armR legL legR [bout x,y,z · coude ou genou x,y,z · q4 de la main ou du pied]   ball club [x,y,z,q4,visible]   move [x,y]
window.sparkClips=(()=>{
 const T=THREE,{min,max,abs,sqrt,cos,PI,round,floor,hypot}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),D=PI/180;
 const UP=V(0,1,0),ANKLE=.119,MID=1.152,clamp=(v,a,b)=>max(a,min(b,v));
 const limbs={armL:['bras-1','avant-bras-1','main-1'],armR:['bras1','avant-bras1','main1'],legL:['cuisse-1','jambe-1','pied-1'],legR:['cuisse1','jambe1','pied1']};
 const sideOf=l=>l.endsWith('R')?1:0,isArm=l=>l.startsWith('arm'),other={armL:'armR',armR:'armL',legL:'legR',legR:'legL'};
 // Forme de chaque piste : nombres interpolés en ligne droite, puis une rotation, puis un interrupteur.
 const layout={hips:[3,1],torso:[0,1],head:[0,1],spin:[3,0],armL:[6,1],armR:[6,1],legL:[6,1],legR:[6,1],ball:[3,1,1],club:[3,1,1],move:[2,0]};
 const names=Object.keys(layout);
 // Mesures d'un corps : longueurs des segments (gauche, droite) et départs des membres.
 const dimsOf=M=>{const two=(v,k)=>[v*(M[k]?.[0]??1),v*(M[k]?.[1]??1)].map(n=>+n.toFixed(5)),n=v=>+v.toFixed(5);
  return {L1:two(.426*M.upper,'armSide'),L2:two(.426*M.fore,'armSide'),K1:two(.561*M.thigh,'legSide'),K2:two(.561*M.calf,'legSide'),
   hip:[n(.094*M.pelvis),.002,n(.137*M.width*M.pelvis)],sho:[n(.314*M.width*M.shoulders),n(.564*M.torso),.015],head:n(.62*M.torso+.207*M.neck+.223*M.head-.123),height:M.height}};
 const quat=(a,i=0)=>new T.Quaternion(a[i],a[i+1],a[i+2],a[i+3]),at=(a,i=0)=>V(a[i],a[i+1],a[i+2]);
 const flat=(...l)=>l.flatMap(o=>o.isQuaternion?[o.x,o.y,o.z,o.w]:o.isVector3?[o.x,o.y,o.z]:o).map(n=>+n.toFixed(5));
 const spinOf=p=>new T.Quaternion().setFromEuler(new T.Euler(p.spin[0]*D,p.spin[1]*D,p.spin[2]*D,'YXZ'));
 const lengths=(d,l)=>{const s=sideOf(l);return isArm(l)?[d.L1[s],d.L2[s]]:[d.K1[s],d.K2[s]]};
 // Départ d'un membre : l'épaule suit le torse, la hanche suit le bassin.
 function startOf(p,d,l){
  const s=sideOf(l)?1:-1,o=isArm(l)?V(-s*d.sho[0],d.sho[1],d.sho[2]).applyQuaternion(quat(p.torso)):V(-s*d.hip[0],d.hip[1],s*d.hip[2]).applyQuaternion(quat(p.hips,3));
  return o.add(at(p.hips));
 }
 const fold=(a,b,deg=30)=>sqrt(a*a+b*b-2*a*b*cos(deg*D));
 // Cinématique inverse à deux segments : le bout glisse sur son axe s'il est hors de portée, le pli reste du côté de `hint`.
 // Mêmes formules que chain() d'athletes.js : une pose relevée sur le jeu est rejouée à l'identique.
 function solve(start,end,hint,l1,l2,far=1.15,near=30){
  const d=end.clone().sub(start);let n=d.length();if(n<1e-5){d.copy(UP).negate();n=1}
  const r=clamp(n,fold(l1,l2,near),far*(l1+l2));d.divideScalar(n);end=start.clone().addScaledVector(d,r);
  const x=r>=l1+l2?r*l1/(l1+l2):(r*r+l1*l1-l2*l2)/(2*r),b=hint.clone().sub(start);b.addScaledVector(d,-b.dot(d));
  if(b.lengthSq()<1e-8){b.set(1,0,0).addScaledVector(d,-d.x);if(b.lengthSq()<1e-4)b.set(0,0,1)}
  return {end,knee:start.clone().addScaledVector(d,x).addScaledVector(b.normalize(),sqrt(max(.002,l1*l1-x*x)))};
 }
 // Lit la pose affichée par le jeu.
 function read(rig){
  const {parts:P,pivot}=rig;pivot.updateMatrix();
  const h=P.veste.position.clone(),H=h.clone().applyMatrix4(pivot.matrix),free=v=>v.clone().sub(h).add(H);
  const e=new T.Euler().setFromQuaternion(pivot.quaternion,'YXZ'),demi=(pivot.userData.bassin||0)/2,out={hips:flat(H,[0,Math.sin(demi),0,Math.cos(demi)]),torso:flat(P.veste.quaternion),head:flat(P.visage.quaternion),spin:[e.x/D,e.y/D,pivot.rotation.z/D].map(n=>+n.toFixed(3))};
  for(const [l,[,low,end]] of Object.entries(limbs))out[l]=flat(free(P[end].position),free(P[low].position),P[end].quaternion);
  if(P.ballon)out.ball=flat(free(P.ballon.position),P.ballon.quaternion,[+P.ballon.visible]);
  if(P.club)out.club=flat(free(P.club.position),P.club.quaternion,[+P.club.visible]);
  out.move=[0,0];return out;
 }
 const tmp=V(),turnBy=new T.Quaternion();
 function link(o,a,b){tmp.subVectors(b,a);o.scale.y=tmp.length();o.position.copy(a);o.position.y-=MID;o.quaternion.setFromUnitVectors(UP,tmp.normalize())}
 // Pose le vrai modèle. Ceintures, tresses et bras d'esprit gardent leur place par rapport au buste.
 function apply(rig,p){
  const {parts:P,pivot,dims:d,extras}=rig,H=at(p.hips),q=quat(p.torso),was=P.veste.quaternion.clone().invert(),from=P.veste.position.clone();
  const low=v=>{v.y-=MID;return v},S=spinOf(p),h=low(H.clone());
  pivot.quaternion.copy(S);pivot.position.copy(H).sub(h.clone().applyQuaternion(S));
  turnBy.copy(q).multiply(was);
  for(const o of extras){o.position.sub(from).applyQuaternion(turnBy).add(h);o.quaternion.premultiply(turnBy)}
  P.veste.position.copy(h);P.veste.quaternion.copy(q);
  P.visage.position.set(0,d.head,.027).applyQuaternion(q).add(h);P.visage.quaternion.copy(quat(p.head));
  for(const [l,[a,b,c]] of Object.entries(limbs)){
   const s=startOf(p,d,l),r=solve(s,at(p[l]),at(p[l],3),...lengths(d,l));
   link(P[a],s,r.knee);link(P[b],r.knee,r.end);P[c].position.copy(low(r.end));P[c].quaternion.copy(quat(p[l],6));
  }
  for(const [k,n] of [['ball','ballon'],['club','club']])if(P[n]&&p[k]){P[n].position.copy(low(at(p[k])));P[n].quaternion.copy(quat(p[k],3));P[n].visible=!!p[k][7]}
 }
 // Points du corps dans le repère de l'athlète, rotation du corps entier comprise. Servent aux poignées, aux zones, aux traînées et aux calques.
 function points(p,d){
  const H=at(p.hips),S=spinOf(p),q=quat(p.torso),out={},put=(k,v)=>out[k]=v.sub(H).applyQuaternion(S).add(H);
  put('hips',H.clone());put('torso',V(0,.42*d.sho[1]/.564,0).applyQuaternion(q).add(H));put('head',V(0,d.head,.027).applyQuaternion(q).add(H));
  for(const l in limbs){const s=startOf(p,d,l),r=solve(s,at(p[l]),at(p[l],3),...lengths(d,l));put(l+'.s',s);put(l+'.k',r.knee);put(l+'.e',r.end)}
  for(const k of ['ball','club'])if(p[k]?.[7])put(k,at(p[k]));
  return out;
 }
 // ── Courbes. Une courbe est un nom, ou les deux poignées [x1,y1,x2,y2] d'une courbe de Bézier.
 const eases={lin:null,step:null,in:[.42,0,1,1],out:[0,0,.58,1],io:[.42,0,.58,1],naturel:[.4,0,.2,1],anticipation:[.5,-.4,.55,1],explosion:[.85,0,.95,.35],impact:[.05,.9,.15,1],
  garde:[.3,0,.1,1],lourd:[.75,0,.6,1],rapide:[.1,.6,.3,1],aerien:[.25,.45,.75,.55],rotation:null};
 function ease(c,t){
  if(c==='step')return 0;
  const b=Array.isArray(c)?c:eases[c];if(!b||t<=0||t>=1)return t;
  const f=(a,b,u)=>3*a*u*(1-u)**2+3*b*u*u*(1-u)+u**3;let lo=0,hi=1;
  for(let i=0;i<22;i++){const u=(lo+hi)/2;f(b[0],b[2],u)<t?lo=u:hi=u}
  return f(b[1],b[3],(lo+hi)/2);
 }
 function mix(k,a,b,u){
  const [n,rot,flag]=layout[k],out=[];for(let i=0;i<n;i++)out.push(a[i]+(b[i]-a[i])*u);
  if(rot)out.push(...quat(a,n).slerp(quat(b,n),u).toArray());
  if(flag)out.push(u<1?a[n+4]:b[n+4]);return out;
 }
 const blend=(a,b,u)=>{const out={};for(const k of names)if(a[k]&&b[k]){let from=a[k];if(k==='spin')from=from.map((v,i)=>v+360*round((b.spin[i]-v)/360));out[k]=mix(k,from,b[k],u)}return out};
 // Clés qui encadrent une image, en repassant par le début si l'animation boucle.
 function around(list,f,anim){
  let i=-1;while(i+1<list.length&&list[i+1].f<=f)i++;
  let a=list[i],b=list[i+1],fa=a?.f,fb=b?.f;
  if(anim.loop&&list.length>1){if(!a){a=list.at(-1);fa=a.f-anim.dur}if(!b){b=list[0];fb=b.f+anim.dur}}
  return a&&b?[a,b,ease(a.c,clamp((f-fa)/max(1e-6,fb-fa),0,1)),fa,fb]:[a||b,null,0,fa??fb,0];
 }
 function track(anim,k,f){
  const l=anim.tracks[k];if(!l?.length)return anim.base[k];
  const [a,b,u]=around(l,f,anim);if(!b||!u)return a.v;
  return k==='spin'&&anim.loop&&b.f<=a.f?mix(k,a.v,b.v.map((v,i)=>v+360*round((a.v[i]-v)/360)),u):mix(k,a.v,b.v,u);
 }
 // Pose d'une animation à une image, au 60e de seconde. Un membre en rotation libre (FK) décrit un arc dans le repère de son parent.
 function sample(anim,f){
  const p={};for(const k of names)if(anim.base[k])p[k]=track(anim,k,f);
  for(const l in limbs){
   if(!anim.fk?.[l]||!(anim.tracks[l]?.length>1))continue;
   const [a,b,u,fa,fb]=around(anim.tracks[l],f,anim);if(!b)continue;
   const d=anim.dims,root=isArm(l)?p=>quat(p.torso):p=>quat(p.hips,3);
   const [A,B]=[[a,fa],[b,fb]].map(([k,g])=>{
    const w=((g%anim.dur)+anim.dur)%anim.dur||(g?anim.dur:0),pose={hips:track(anim,'hips',w),torso:track(anim,'torso',w)},s=startOf(pose,d,l),r=solve(s,at(k.v),at(k.v,3),...lengths(d,l)),un=root(pose).invert();
    return [r.knee.clone().sub(s),r.end.clone().sub(r.knee)].map(v=>v.applyQuaternion(un)).concat(un.multiply(quat(k.v,6)));
   });
   const q=root(p),arc=(x,y)=>{const X=x.clone().normalize(),turn=new T.Quaternion().setFromUnitVectors(X,y.clone().normalize());return X.applyQuaternion(new T.Quaternion().slerp(turn,u)).applyQuaternion(q).multiplyScalar(x.length()+(y.length()-x.length())*u)};
   const s=startOf(p,d,l),k=s.clone().add(arc(A[0],B[0]));
   p[l]=flat(k.clone().add(arc(A[1],B[1])),k,q.clone().multiply(A[2].slerp(B[2],u)));
  }
  return p;
 }
 // Transporte une pose sur un autre corps : mêmes angles, jambes à l'échelle depuis le sol (un pied posé reste posé), bras à l'échelle depuis l'épaule.
 const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
 function adapt(p,from,to){
  if(same(from,to))return p;
  const sum=(d,l)=>lengths(d,l).reduce((a,b)=>a+b),leg=(sum(to,'legL')+sum(to,'legR'))/(sum(from,'legL')+sum(from,'legR')),up=v=>ANKLE+(v-ANKLE)*leg;
  const out={...p};out.hips=[p.hips[0]*leg,up(p.hips[1]),p.hips[2],...p.hips.slice(3)];
  for(const l in limbs){
   const k=sum(to,l)/sum(from,l),a=startOf(p,from,l),b=startOf(out,to,l),arm=isArm(l);
   const carry=i=>{const v=at(p[l],i).sub(a).multiplyScalar(k).add(b);if(!arm){v.x=p[l][i]*leg;v.y=up(p[l][i+1])}return v};
   const e=carry(0);if(arm&&p[l][1]<.2)e.y=p[l][1];out[l]=flat(e,carry(3),p[l].slice(6));
  }
  for(const k of ['ball','club'])if(p[k]){
   const near=['armR','armL'].map(l=>[l,at(p[k]).distanceTo(at(p[l]))]).sort((a,b)=>a[1]-b[1])[0];
   out[k]=near[1]<(k==='club'?1.3:.42)?flat(at(p[k]).sub(at(p[near[0]])).add(at(out[near[0]])),p[k].slice(3)):[p[k][0]*leg,up(p[k][1]),p[k][2],...p[k].slice(3)];
  }
  return out;
 }
 // Pose en miroir : la gauche devient la droite, vu de profil le geste reste vers l'avant.
 function mirror(p){
  const flip=(a,i=0)=>[a[i],a[i+1],-a[i+2]],turn=(a,i=0)=>[-a[i],-a[i+1],a[i+2],a[i+3]],half=new T.Quaternion().setFromAxisAngle(UP,PI),out={...p};
  // Le buste et la tête regardent +z dans leur propre repère : leur symétrie passe aussi par un demi-tour.
  const core=a=>quat(turn(a)).multiply(half).normalize().toArray();
  out.hips=[...flip(p.hips),...turn(p.hips,3)];out.torso=core(p.torso);out.head=core(p.head);out.spin=[-p.spin[0],-p.spin[1],p.spin[2]];
  for(const l in limbs){const q=p[other[l]];out[l]=[...flip(q),...flip(q,3),...turn(q,6)]}
  for(const k of ['ball','club'])if(p[k])out[k]=[...flip(p[k]),...turn(p[k],3),p[k][7]];
  return out;
 }
 // ── Relevé (baking). De vraies poses image par image, réduites aux poses qui comptent : on coupe là où l'interpolation s'écarte le plus.
 // Le coude et le genou comptent moins que la main et le pied : ils ne font que choisir le sens du pli.
 const gapOf=(a,b)=>{let e=0;for(const k of names){if(!a[k]||k==='move')continue;const [n,rot]=layout[k],s=k==='spin'?.004:1;for(let i=0;i<n;i+=3)e=max(e,hypot(a[k][i]-b[k][i],a[k][i+1]-b[k][i+1],(a[k][i+2]??0)-(b[k][i+2]??0))*(i&&limbs[k]?.3:s));if(rot&&k!=='ball')e=max(e,quat(a[k],n).angleTo(quat(b[k],n))*(limbs[k]?.09:.22))}return e};
 function reduce(poses,tolerance=.03,forced=[]){
  const keep=new Set([0,poses.length-1,...forced.filter(f=>f>=0&&f<poses.length)]),split=(a,b)=>{
   let worst=tolerance,at=-1;for(let i=a+1;i<b;i++){const e=gapOf(poses[i],blendRaw(poses[a],poses[b],(i-a)/(b-a)));if(e>worst){worst=e;at=i}}
   if(at>0){keep.add(at);split(a,at);split(at,b)}
  },marks=[...keep].sort((a,b)=>a-b);
  marks.slice(1).forEach((b,i)=>split(marks[i],b));return [...keep].sort((a,b)=>a-b);
 }
 const blendRaw=(a,b,u)=>{const out={};for(const k of names)if(a[k])out[k]=mix(k,a[k],b[k],u);return out};
 function fromPoses(poses,frames,dims,c='lin'){
  const tracks={};for(const k of names)if(poses[0][k]&&k!=='move')tracks[k]=frames.map(f=>({f,v:poses[f][k],c}));
  tracks.move=[];return {base:poses[0],tracks,dims};
 }
 // ── Lecture en jeu. `pick` (moteur.js) dit quelle animation remplace la posture en cours, et à quelle image.
 // Le passage entre une animation du studio et une posture du jeu est fondu, sauf si le rendu saute dans le temps.
 function hook(rig,p,t){
  const mods=window.sparkMods;if(!mods?.has(rig.id)||p.original)return;
  const m=rig.memo||(rig.memo={}),next=t>=m.t&&t-m.t<=.16&&m.player===p,changed=m.anim!==p.anim||!next;
  if(changed)m.at=t;
  const found=mods.pick(rig.id,p,t,m.at);
  if(changed)m.from=next&&(found||m.mine)?m.pose:null;
  let pose=found?adapt(sample(found.anim,found.f),found.anim.dims,rig.dims):m.from?read(rig):null;
  if(pose&&m.from){const u=(t-m.at)*60/(p.act?2:5);if(u>=1)m.from=null;else pose=blend(m.from,pose,.5-.5*cos(PI*u))}
  if(pose)apply(rig,pose);
  Object.assign(m,{anim:p.anim,t,player:p,pose:pose||read(rig),mine:!!(found||m.from)});
 }
 return {V,limbs,layout,names,dimsOf,quat,at,flat,spinOf,startOf,lengths,solve,fold,read,apply,points,eases,ease,mix,blend,around,track,sample,adapt,mirror,reduce,fromPoses,gapOf,hook,isArm,sideOf,other,ANKLE,MID};
})();
