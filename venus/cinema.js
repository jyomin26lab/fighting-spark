'use strict';
// VENUS, ses films : le Relooking divin (ultime, 4,5 s) et son entrée en scène. Même moteur que les autres (cinematiques.js, par film.kit).
// Le rival est maquillé pour de vrai : chaque touche se pose sur son visage (venus/fard.js), quels que soient sa peau, sa coiffure et ses traits.
{
 const K=film.kit,T=THREE,{PI,sin,cos,min,max,abs,floor}=Math,TAU=PI*2,{fx,cam,stand,act,view,burst,rush,hit,flash,black,mood,say,word,shade,span,io,out,into,mix,mix3,rand,me,foe,caught,prop,hand}=K;
 const F=()=>K.F,M=()=>K.M,PAL=9,OR=34,ROUGE=39,VIOLET=40,ROSE=43,CRAIE=35,V=(...a)=>new T.Vector3(...a);
 const corps=lui=>F().corps[lui?1-F().by:F().by],sq=new T.Quaternion();
 // La tête d'un corps : son centre et la direction du visage, relus sur le modèle après la pose.
 const tete=lui=>{const o=corps(lui).root.getObjectByName('visage');o.updateWorldMatrix(true,false);const p=V().setFromMatrixPosition(o.matrixWorld),n=V(0,0,1).applyQuaternion(o.getWorldQuaternion(sq)).normalize();return {p,n,k:(corps(lui).id===BOSS?1:corps(lui).morph.head)*corps(lui).root.scale.x}};
 // Portrait : la caméra se place devant le visage, d, dx et dy en tailles de tête.
 const portrait=(h,d,dx,dy,fov,roll=0,ox=0,oy=0)=>{const r=V(h.n.z,0,-h.n.x).normalize(),e=h.p.clone().addScaledVector(h.n,d*h.k).addScaledVector(r,dx*h.k),t=h.p.clone().addScaledVector(r,ox*h.k);view([e.x,e.y+dy*h.k,e.z],[t.x,t.y+oy*h.k,t.z],fov,roll)};
 // Un point du visage, en tailles de tête (x vers sa gauche, y vers le haut), un peu devant la peau.
 const point=(h,x,y,z=.3)=>{const r=V(h.n.z,0,-h.n.x).normalize();return h.p.clone().addScaledVector(r,x*h.k).addScaledVector(h.n,z*h.k).add(V(0,y*h.k,0)).toArray()};

 // ── La loge. L'image peinte (coiffeuse, trois miroirs) se tient derrière ; le ciel de decors.js donne rideaux, parquet et reflets.
 const HAUT=.83*683/1024;
 function loge(x=0,z=-3,l=8.6,k=1,y=0,ry=0){
  // Les bords de l'image, tirés, prolongent le rideau de chaque côté et vers le cintre.
  const o=prop('venus-loge',()=>{const g=new T.Group(),m=art.tableau('venus-loge',1,HAUT,[0,0,1,.83]),bord=(w,h,part,X,Y)=>{const q=art.tableau('venus-loge',w,h,part);q.material=m.material;q.position.set(X,Y,-.001);g.add(q)};g.add(m);for(let i=0;i<8;i++)bord(.25,HAUT*2,[i%2?.295:.335,.16,i%2?.04:-.04,.3],i<4?-.625-.25*i:-.375+.25*i,0);bord(1,HAUT,[0,.004,1,.004],0,HAUT);g.encre=m.material;return g});
  o.position.set(x,y,z);o.rotation.y=ry;o.scale.set(l,l,1);o.encre.color.setScalar(k)}
 // Derrière elle, vue d'une caméra placée à l'angle a (même mesure que cam).
 const fond=(a,d=3,l=8.6,k=1)=>loge(-cos(a)*d,-sin(a)*d,l,k,0,PI/2-a);
 // Derrière un portrait : le grand miroir encadre la tête.
 const aureole=h=>loge(h.p.x,h.p.z-1.6,4.4,1,h.p.y-1.38);
 const objet=(nom,cle,x,y,z,s=1,rx=0,ry=0,rz=0,ouvert)=>{const o=prop('venus-'+cle,()=>venusCorps.objet(nom));o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(rx,ry,rz,'YXZ');if(ouvert!=null)o.ouvre(ouvert);return o};
 // Cadre d'ampoules en volume : on regarde à travers, comme si l'on était le miroir.
 function cadre(x,y,z,s,k,ry=0){
  const o=prop('venus-cadre',()=>{
   const g=new T.Group(),or=new T.MeshStandardMaterial({color:0xe0a02c,roughness:.35,metalness:.35,flatShading:true}),lampe=new T.MeshBasicMaterial({color:0xfff0c0,toneMapped:false}),pts=[[-.86,-.8],[-.86,.35],[-.62,.74],[-.22,.93],[.22,.93],[.62,.74],[.86,.35],[.86,-.8],[-.86,-.8]];
   pts.slice(1).forEach((b,i)=>{const a=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=new T.Mesh(new T.BoxGeometry(l+.16,.2,.14),or);m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,0);m.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);g.add(m);if(i<7)for(let j=0;j<(l>.8?4:2);j++){const u=(j+.5)/(l>.8?4:2),q=new T.Mesh(new T.IcosahedronGeometry(.062,1),lampe);q.position.set(mix(a[0],b[0],u),mix(a[1],b[1],u),.09);g.add(q)}});g.lampe=lampe;return g});
  o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);o.lampe.color.setRGB(.35+.65*k,.2+.72*k,.16+.56*k);
 }
 // Une bande de soie entre des points du monde.
 function soie(nom,pts,large,plat=0){
  const N=26,W=3,o=prop('venus-soie-'+nom,()=>{const g=new T.BufferGeometry(),uv=[],ix=[];for(let j=0;j<=N;j++)for(let i=0;i<=W;i++){uv.push(j/N*3,i/W);if(i&&j){const a=j*(W+1)+i,c=a-W-1;ix.push(c-1,c,a,c-1,a,a-1)}}g.setAttribute('position',new T.BufferAttribute(new Float32Array((N+1)*(W+1)*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array((N+1)*(W+1)*3),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);const m=new T.Mesh(g,venusCorps.soie(null));m.frustumCulled=false;return m});
  const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),a=o.geometry.attributes.position,p=V(),t=V(),s=V();
  for(let j=0;j<=N;j++){const u=j/N;c.getPoint(u,p);c.getTangent(u,t);s.set(plat,1,.25*sin(u*9+F().T*.2)).addScaledVector(t,-t.y-plat*t.x).normalize().multiplyScalar(large*(.75+.25*sin(PI*u)));for(let i=0;i<=W;i++)a.setXYZ(j*(W+1)+i,p.x+s.x*(i/W-.5),p.y+s.y*(i/W-.5),p.z+s.z*(i/W-.5))}
  a.needsUpdate=true;o.geometry.computeVertexNormals();
 }
 const nuage=(p,s,q,pal=ROSE,n=5,seed=0)=>{if(q>0&&q<1)for(let i=0;i<n;i++){const a=TAU*rand(i+seed),d=s*.5*out(q)*(.4+rand(i+seed+3));fx(M().SMOKE,p[0]+cos(a)*d,p[1]+sin(a)*d+.2*q*s,p[2],s*(.5+.6*q),s*(.45+.55*q),pal,min(.97,.1+q*.88),{seed:i+seed,near:.15})}};
 const ting=(p,s,q)=>{if(q>=0&&q<1){const k=sin(PI*min(1,q*1.15));fx(M().STAR,...p,s*k,s*k,PAL,0,{near:.35,rot:q*.9,extra:1});fx(M().RING,...p,s*q*1.3,s*q*1.3,JAUNE,q,{near:.3})}},JAUNE=41;
 const paillettes=(p,r,n,t,s=.12)=>{for(let i=0;i<n;i++){const u=(t*.018+rand(i))%1,a=TAU*rand(i+4),k=sin(PI*u);if((floor(t/3)+i)%4)fx(M().STAR,p[0]+cos(a)*r*(.5+.6*rand(i+7)),p[1]+sin(a)*r*.8+.25*r*u,p[2]+(rand(i+9)-.5)*r*.5,s*k,s*k,[PAL,JAUNE,ROSE][i%3],0,{near:.2,extra:1,rot:i})}};

 // ── RELOOKING DIVIN. 1. Capture. 2. Maquillage express. 3. Éjection.
 const DROIT={s:[0,1.12,-.02,.1],look:[.05,.02],h:[[.27,.93,.05],[-.27,.93,.05]],f:[[.13,.119,.02],[-.13,.119,-.02]]};
 // CHIMÈRE-09 est deux fois plus grande : la caméra recule et vise plus haut, le rival s'écarte d'autant.
 const G=()=>game.ids[1-F().by]===BOSS?1:0,plan=(...k)=>cam(...k.map(([t,y,d,a,x,h,...o])=>[t,y+.3*G(),d*(1+.45*G()),a,x+.45*G(),h+.6*G(),...o]));
 // Le rival saucissonné, tourné vers l'objectif. CHIMÈRE-09 a sa propre pose (« liee », chimere/gestes.js).
 const ficele=(t,{lien=1,balance=.05,tour=0,...o}={})=>{
  if(game.ids[1-F().by]===BOSS)return foe({anim:'film',mix:['liee','liee',0],s:chimera.mods.size,face:1,turn:tour,roll:balance*sin(t*.55),chimera:{phase:1,arms:0,ball:0,flame:.6,smile:0,jaw:o.maquille?.ronds?.7:0,eye:o.maquille?.ronds?2:1},lien,...o});
  const p=foe({face:1,turn:tour,lien,play:act([0,stand({...DROIT,s:[0,1.12,balance*sin(t*.55),.1+balance*2*sin(t*.41)],look:[.05+balance*sin(t*.5),.02+balance*.6*sin(t*.7)]})]),...o});
  // Têtes rentrées dans les épaules (Malo, Lin) : le menton remonte au-dessus du col, sinon il n'y a plus rien à maquiller.
  const {parts:{visage,veste},morph:m}=corps(true),cou=veste.position.y+.72*m.torso-(visage.position.y-.2*m.head);if(cou>0)visage.position.y+=cou;return p};
 // Là où la soie déjà enroulée s'arrête sur lui, dans le monde.
 const boutLien=k=>{const l=corps(true).lien;l.updateWorldMatrix(true,false);return l.localToWorld(V().fromBufferAttribute(l.geometry.attributes.position,floor(k*l.userData.n)*4+1)).toArray()};
 const PINCEAU=['pinceau',1.25,.235],TRAIT=['pinceau',.8,.235],TUBE=['rouge',1.55,.145];
 const JOUES={joue0:1,joue1:1},FINI={...JOUES,yeux:1,liner:1,levres:1,etoile:1,paillettes:1},PEUR={ronds:1,bouche:1},CHOC={...FINI,ronds:1};
 // Venus à côté de lui (cote 1 : à gauche de l'image). La pointe de l'outil touche exactement le point visé ; la main suit le manche.
 const outille=(h,[nom,s,l],pointe,cote,pente=.35)=>{
  const r=V(h.n.z,0,-h.n.x).normalize(),d=r.clone().multiplyScalar(.78*cote).addScaledVector(h.n,-.5).add(V(0,pente,0)).normalize(),b=V(...pointe),o=objet(nom,'outil-'+nom,0,0,0,s);o.quaternion.setFromUnitVectors(V(1,0,0),d);o.position.copy(b).addScaledVector(d,-l*s);
  const m=b.addScaledVector(d,-(l+.17)*s),x=h.p.x-1.02*cote,z=h.p.z+.12,H=corps(false)?.morph?.height??1,g=cote>0?1:0,main=[(m.x-x)*cote/H,m.y/H,(m.z-z)*cote/H],l2=[.34,1.3,g?-.3:.3];
  me({x,z,turn:cote>0?0:PI,mine:'rire',play:act([0,stand({s:[-.05,1.13,.06,1.35],look:[1.3,.02],h:g?[l2,main]:[main,l2]})])})};
 const ultime={cues:[],shots:[
  // L'étoffe claque et part. Il n'a pas le temps de comprendre.
  [36,t=>{
   const u=out(span(t,9,20)),k=span(t,18,36),s=sin(t*.5);mood(.05);cam([0,1.9,5.4,.7,.1,1.55,0,62,.14],[12,1.75,5.1,.8,.1,1.6,0,60,.08],[36,1.25,4.3,1.35,.35,1.6,0,52,-.05]);
   const p=me({x:-1.75,mine:t<10?'':'rire',play:act([0,stand({s:[-.12,1.02,-.12,.2],look:[1.4,0],h:[[-.35,1.5,-.25],[-.55,1.25,.3]],f:[[.36,.119,-.2],[-.4,.119,.22]]})],[8,stand({s:[-.2,.98,-.2,-.2],look:[1.4,0],h:[[-.5,1.75,-.05],[-.75,1.4,.35]],f:[[.36,.119,-.2],[-.44,.119,.22]]})],[17,stand({s:[.22,.96,.2,1.5],look:[1.4,0],h:[[1.02,1.6,-.12],[.92,1.35,.18]],f:[[.6,.119,-.2],[-.5,.119,.22]]})],[36,stand({s:[.05,1.05,.0,1.2],look:[1.35,.05],h:[[.7,1.55,-.12],[.35,1.35,.3]],f:[[.45,.119,-.2],[-.45,.119,.22]]})]),glow:.25});
   foe({x:1.55,face:-1,stun:8,vx:.05,lien:into(k)*.5,maquille:t>13?PEUR:{}});shade(-1.75);shade(1.55);
   const a=hand(p,0),b=[mix(a[0]+.1,1.45,u),mix(a[1],1.5,u),.35*u];soie('lien',[a,[mix(a[0],b[0],.33),mix(a[1],b[1],.3)+.5*(1-u*.6)*sin(t*.35),.35*u+.1*s],[mix(a[0],b[0],.7),mix(a[1],b[1],.7)-.35*(1-u*.4)*sin(t*.35+.6),.4*u],b],.34);
   if(t>8&&t<24)rush([.2,1.6,0],[1,0,0],14,1.3,2.6,PAL,2);burst(1.45,1.5,.3,2.6,(t-19)/14,PAL);hit(19,.14,10)}
   ,[[0,'cine_entree',.7],[8,'venus_soie',1],[18,'saisie',.9],[22,'venus_soie',.6,1.35]]],
  // Les ampoules s'allument : ils sont dans sa loge. Le dernier tour serre les bras.
  [44,t=>{
   const on=t<5?.05:t<7?.6:t<9?.2:1,k=mix(.5,1,out(span(t,4,26)));mood(on);plan([0,1.42,5.4,1.5,.1,1.45,0,50,.03],[26,1.5,4.4,1.6,.15,1.55,0,47,-.02],[44,1.56,3.5,1.75,.35,1.7,0,44,-.05]);loge(.15,-2.7,8.6,.25+.75*on);
   const serre=t<26?0:out(span(t,26,31)),p=me({x:-.72,z:.55,mine:'rire',play:act([0,stand({s:[0,1.12,.02,.55],look:[.95,.03],h:[[.55,1.5,.1],[-.1,1.35,.45]]})],[24,stand({s:[.03,1.1,.05,.6],look:[1,.02],h:[[.62,1.45,.0],[.1,1.3,.42]]})],[30,stand({s:[-.12,1.12,-.1,.35],look:[.5,.1],h:[[.3,1.22,.2],[-.3,1.05,.5]]})],[44,stand({s:[-.1,1.12,-.08,.35],look:[.35,.12],h:[[.3,1.2,.2],[-.3,1.03,.5]]})])});
   ficele(t,{x:.95+1.1*G(),z:-.15,lien:k,balance:.09-.05*serre,maquille:PEUR});shade(-.72,.55);shade(.95+1.1*G(),-.15);
   const a=hand(p,0),b=boutLien(k);soie('lien',[a,[mix(a[0],b[0],.5),mix(a[1],b[1],.5)-.22*(1-serre),.5],b],.26);
   hit(26,.09,8);if(t>=7)paillettes([.1,2,-1.2],2.4,10,t,.2);if(t<9)flash(5,5,.35)}
   ,[[5,'venus_lampes',1],[8,'venus_soie',.7,1.2],[26,'venus_soie',.9,.85],[27,'saisie',.35,1.3]]],
  // Un coup de blush sur chaque joue.
  [38,t=>{
   mood(1);const a=t<9?io(t/9):1,b=t<19?0:io(span(t,19,25)),tap=q=>max(0,sin(PI*span(t,q-3,q+5))),r=tap(9)+tap(26);
   ficele(t,{balance:.018,maquille:{...PEUR,joue0:t>=10?1:0,joue1:t>=26?1:0}});const h=tete(true),x=h.p.x;aureole(h);portrait(h,mix(1.95,1.65,out(t/38)),mix(.18,-.12,t/38),.05,40,mix(-.05,.05,t/38));
   outille(h,PINCEAU,point(h,mix(-.75,mix(-.15,.15,b),a)-.05*(1-r)*(1-b),mix(-.35,-.1,a)+.16*sin(PI*b),.26+.12*(1-r)+.22*sin(PI*b)),1);
   nuage(point(h,-.24,-.13,.2),.26*h.k,(t-9)/12,ROSE,4);nuage(point(h,.24,-.13,.2),.26*h.k,(t-26)/12,ROSE,4,9);hit(9,.03,6);hit(26,.03,6)}
   ,[[2,'venus_pinceau',.7],[9,'venus_houppe',.55,1.5],[20,'venus_pinceau',.6,1.15],[26,'venus_houppe',.55,1.7]]],
  // Très près des yeux : la couleur, puis le trait. Il louche sur le pinceau.
  [28,t=>{
   mood(1);const q=io(span(t,0,13)),w=io(span(t,14,26));ficele(t,{balance:.008,maquille:{...JOUES,yeux:t>=7?1:0,liner:t>=20?1:0}});const h=tete(true),x=h.p.x;aureole(h);portrait(h,mix(1.05,.95,t/28),mix(-.1,.1,t/28),.06,36,mix(.05,-.04,t/28),0,-.0);
   outille(h,t<14?PINCEAU:TRAIT,point(h,t<14?mix(-.24,.24,q):mix(.22,-.22,w),.03+.03*sin(PI*(t<14?q:w)),.25),1,-.15);
   if(t>=20)for(const c of [-1,1])ting(point(h,c*.23,.05,.25),.2*h.k,(t-20-(c>0?2:0))/9)}
   ,[[1,'venus_pinceau',.8,1.2],[14,'venus_pinceau',.6,1.6],[20,'venus_ting',.6,1.3]]],
  // Le rouge, l'étoile, et le miroir tendu : il se découvre.
  [40,t=>{
   mood(1);const q=io(span(t,2,13)),fin=out(span(t,15,24)),pop=t>=22;ficele(t,{balance:t<24?.012:.02,maquille:{...FINI,levres:t>=9?1:0,etoile:pop?1:0,paillettes:pop?1:0,ronds:t>31?1:0}});const h=tete(true),x=h.p.x;aureole(h);portrait(h,mix(1.35,1.85,fin),mix(.12,-.06,fin),mix(-.12,.04,fin),40,mix(-.06,.02,fin),0,mix(-.08,0,fin));
   outille(h,TUBE,point(h,mix(.6,mix(.07,-.07,q),out(span(t,0,3)))+.9*fin,-.14-.2*fin,.25+.15*fin),-1,.1);
   ting(point(h,-.06,-.13,.25),.16*h.k,(t-11)/9);ting(point(h,.13,-.05,.25),.2*h.k,(t-22)/11);if(pop)paillettes(point(h,0,0,.3),.42*h.k,14,t,.1*h.k);flash(22,4,.3);hit(22,.04,8)}
   ,[[2,'venus_rouge',.9],[12,'venus_rouge',.5,1.4],[22,'venus_ting',1]]],
  // Le ruban se dénoue, la houppette arrive par-dessus son épaule.
  [44,t=>{
   const c=31,k=into(span(t,14,c)),serre=t>=c?1-.35*sin(PI*span(t,c,44)):1;mood(1);plan([0,1.9,4.9,.6,.1,1.6,0,56,.1],[20,1.72,4.5,.6,-.1,1.7,0,58,.05],[c,1.35,3.9,.9,.3,1.6,0,62,-.08],[44,1.3,3.7,.95,.4,1.6,0,60,-.11]);loge(.2,-2.9,8.6);
   const p=me({x:-1.05,mine:'rire',glow:.12*k,play:act([0,stand({s:[0,1.1,0,.8],look:[1.35,0],h:[[.5,1.5,-.2],[-.5,1.7,.4]],f:[[.4,.119,-.2],[-.4,.119,.22]]})],[18,stand({s:[-.24,.98,-.22,-.15],look:[1.35,.05],h:[[.5,1.75,-.3],[-.78,1.95,.35]],f:[[.45,.119,-.2],[-.55,.119,.22]]})],[c,stand({s:[.3,.9,.3,1.75],look:[1.4,0],h:[[-.5,1.3,-.35],[.98,1.7,.08]],f:[[.8,.119,-.18],[-.7,.119,.2]]})],[44,stand({s:[.33,.9,.32,1.8],look:[1.4,.03],h:[[-.55,1.35,-.35],[1.02,1.75,.06]],f:[[.8,.119,-.18],[-.7,.119,.2]]})])});
   ficele(t,{x:1.4+.9*G(),z:-.05,lien:1-out(span(t,3,15)),tour:-.5+TAU*out(span(t,3,17)),balance:.1,maquille:CHOC});shade(-1.05);shade(1.4+.9*G());
   const a=hand(p,1),d=t<18?[-.35,.75]:[mix(-.35,.72,k),mix(.75,.12,k)],s=1.75*out(span(t,2,12));objet('houppe','houppe-geante',a[0]+d[0]*s*.55,a[1]+d[1]*s*.55,a[2],s,0,.35,mix(.9,-1.35,k)).scale.set(s*(2-serre),s*(2-serre),s*(2-serre));prop('venus-houppe-geante').scale.y=s*serre;
   if(t>16&&t<c)rush([.2,1.8,.2],[1,0,0],22,1.8,3.4,PAL,2.4);hit(c,.4,13);flash(c,4,.8);burst(1.15,1.75,.35,3.4,(t-c)/16,PAL);if(t<16)soie('lien',[[1.4,1.9-t*.05,.5],[1.9+.05*t,1.6,.6],[2.2+.07*t,1.2-.03*t,.5]],.3)}
   ,[[3,'venus_soie',.8,1.1],[12,'souffle_lourd',.7,.8],[24,'swing',.8,.7],[31,'venus_houppe',1,.7],[31,'ko_choc',.8]]],
  // L'explosion de poudre l'emporte.
  [44,t=>{
   const u=out(t/44);mood(1);plan([0,1.5,4.6,.6,.7,1.8,0,64,-.1],[14,1.45,5.8,.75,1.1,2.2,0,62,-.04],[44,1.35,6.6,1,1.4,2.5,0,58,.04]);loge(.6,-3.2,9.6);
   const p=me({x:-1.05,mine:'rire',play:act([0,stand({s:[.33,.9,.32,1.8],look:[1.4,.06],h:[[-.55,1.35,-.35],[1.02,1.85,.06]],f:[[.8,.119,-.18],[-.7,.119,.2]]})],[44,stand({s:[.24,.94,.2,1.6],look:[1.2,.12],h:[[-.6,1.4,-.3],[.95,2,.1]],f:[[.8,.119,-.18],[-.7,.119,.2]]})])}),a=hand(p,1);
   objet('houppe','houppe-geante',a[0]+.62,a[1]+.3,a[2],1.75*(1+.12*sin(t*.9)*(1-u)),0,.35,-1.1);
   foe({x:1.5+.8*G()+t*.115,y:.4+t*.105-t*t*.0007,z:-.4,roll:-t*.21,stun:20,vx:.3,maquille:CHOC});shade(-1.05);
   nuage([1.3,1.9,-.2],4.6,span(t,0,42),ROSE,12);nuage([1.6,2.1,.4],3,span(t,3,34),PAL,7,20);burst(1.2,1.8,.2,5.4,t/22,PAL);paillettes([1.6,2.4,0],2.6,22,t,.32);for(let i=0;i<12;i++){const w=TAU*rand(i),d=.6+3.4*out(span(t,0,30))*(.4+rand(i+3));fx(M().SHARD,1.3+cos(w)*d,1.9+sin(w)*d*.8-t*t*.0006,.3,.34*(1-u*.6),.16,[PAL,ROSE,JAUNE][i%3],0,{rot:i+t*.13})}
   hit(0,.32,20);word(3,30,'ポフンッ!!',1120,250,150,-.1);say(16,28,'line.venus_ult')}
   ,[[0,'fard_ultime',1],[1,'ko_depart',.7],[8,'venus_ting',.5,.8]]]
 ]};

 // ── ENTRÉE, 9 s. Elle n'est jamais en retard : ce sont les autres qui sont en avance.
 const ASSISE={s:[0,1.12,.04,1.35],look:[1.5,-.02],h:[[.42,1.62,-.14],[.4,1.56,.16]],f:[[.1,.119,-.14],[-.06,.119,.16]]};
 // Le dessus de sa coiffeuse, en volume : ce qui servira dans la seconde.
 function table(ouvert){
  const o=prop('venus-table',()=>{const g=new T.Group(),mat=(c,r=.5,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,flatShading:true}),b=(w,h,d,x,y,z,c,...k)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,...k));q.position.set(x,y,z);g.add(q)};
   b(5,.12,1.4,0,-.06,0,0xf4e6cf,.35);b(5.04,.05,1.44,0,-.14,0,0xe0a02c,.3,.4);b(.62,.2,.3,-.95,.1,-.18,0xc98a2a,.35,.3);
   const pot=new T.Mesh(new T.CylinderGeometry(.17,.14,.36,8),mat(0xfaf0df));pot.position.set(.95,.18,-.22);g.add(pot);return g});
  o.position.set(0,0,0);[-.2,0,.2].forEach((x,i)=>objet('rouge','r'+i,-.95+x,.32+(i===1?.05:0),-.18,1.5,0,0,PI/2));[[-.1,.25],[.02,-.05],[.1,-.3]].forEach(([x,r],i)=>objet('pinceau','p'+i,.95+x,.62,-.22+.05*i,1.7,0,0,PI/2+r));
  objet('flacon','f0',-1.75,.3,-.3,1.5,0,.4);objet('poudrier','d0',-.2,.07,.12,1.35,0,.35,0,ouvert);objet('palette','q0',.42,.05,.3,1.25,0,-.25,0,ouvert);objet('flacon','f1',1.72,.2,-.25,1,0,-.5);
 }
 const paroi=(x,z,l,y)=>loge(x,z,l,1,y);
 const entree={shots:[
  // Tout est rangé au millimètre, sous les ampoules.
  [96,t=>{const u=io(t/96);mood(1);view(mix3([-2.5,.75,1.5],[.55,.62,1.25],u),mix3([-1.7,.25,-.25],[.35,.16,0],u),mix(38,33,u),mix(-.06,.05,u));table(1.75*io(span(t,30,58)));paroi(0,-1.1,5.2,-2.07);
   for(let i=0;i<7;i++){const v=(t*.006+rand(i))%1;fx(M().STAR,-2+4*rand(i+3)+.2*sin(v*6),.1+v*1.1,.1+.4*rand(i+5),.09*sin(PI*v),.09*sin(PI*v),[PAL,JAUNE][i%2],0,{extra:1,rot:i})}black(1-span(t,0,14))},[[0,'venus_lampes',.6],[6,'venus_ting',.35,.7],[34,'venus_poudrier',.7]]],
  // Le rouge s'ouvre. Vue du miroir : elle se penche, un trait, un regard sévère.
  [118,t=>{const u=t/118;mood(1);
   if(t<30){const q=out(span(t,6,16));view([.05,.42,1.15],[.03,.12,0],30,.04-.08*t/30);objet('rouge','r-main',.0,.12,0,2.1+.1*q,0,t*.012,.5);paroi(0,-1.6,5.2,-1.6);ting([.17,.32,.05],.5,(t-14)/14);return}
   const v=t-30,rouge=v<42,pose=(g,d)=>({mine:v<34?'oh':v<64?'':'rire',play:act([0,stand({s:[.05,1.1,.1,.2],look:[.05,-.03],h:[g,d]})],[34,stand({s:[.05,1.1,.12,.2],look:[-.04,-.02],h:[g,d]})],[46,stand({s:[.03,1.11,.06,.1],look:[-.22,.02],h:[g,d]})],[64,stand({s:[.03,1.11,.08,.12],look:[-.26,.05],h:[g,d]})],[88,stand({s:[0,1.12,0,.1],look:[.08,.08],h:[g,d]})])}),bas=[[.34,1.2,.34],[-.34,1.2,.34]];
   me(pose(...bas));const h=tete(false),fin=io(span(v,66,78)),va=rouge?out(span(v,0,8)):out(span(v,44,50)),but=rouge?point(h,mix(-.05,.05,io(span(v,10,32))),-.135-.3*(1-va),.24+.2*(1-va)):point(h,mix(-.08,-.2,io(span(v,50,62)))-.3*fin,.0+.03*io(span(v,50,62))-.3*(1-va)-.3*fin,.25+.2*(1-va));
   const [nom,q,l]=rouge?['rouge',1.35,.145]:['pinceau',.95,.235],d=V(rouge?-.8:.85,.3,-.3).normalize(),o=objet(nom,'sien-'+nom,0,0,0,q),m=V(...but).addScaledVector(d,-(l+.15)*q).toArray();o.quaternion.setFromUnitVectors(V(1,0,0),d);o.position.set(...but).addScaledVector(d,-l*q);me(pose(rouge?m:bas[0],rouge?bas[1]:m));
   loge(h.p.x+.1,-3.4,7,.8);portrait(h,mix(2.5,2.05,io(v/88)),mix(-.2,.12,v/88),.02,40,.02*sin(v*.05));const n=h.n,z=h.p.z+.62*h.k;cadre(h.p.x-.02,h.p.y-.02,z,.62*h.k,1);ting(point(h,-.2,.04,.3),.3,(v-66)/16)},[[8,'venus_rouge',.9],[14,'venus_ting',.4,1.4],[42,'venus_rouge',.35,.8],[76,'venus_pinceau',.4,1.4],[96,'venus_ting',.6,1.2]]],
  // Le poudrier claque : derrière lui, son visage.
  [62,t=>{const c=20,q=t<c?1.95*(1-into(span(t,10,c))):0,b=io(span(t,c+3,56));mood(1);const p=me({mine:t<c?'':t<40?'clin':'rire',tient:[['poudrier',1.35,.1,.03,.06,1.35,0,0,q],null],play:act([0,stand({s:[0,1.12,.02,.25],look:[.1,.02],h:[[.02,1.74,.6],[-.38,1.12,.3]]})],[c+3,stand({s:[0,1.12,.02,.25],look:[.1,.02],h:[[.02,1.72,.6],[-.38,1.12,.3]]})],[54,stand({s:[-.02,1.12,-.05,.35],look:[.12,.1],h:[[.45,1.25,.4],[-.42,1.1,.25]]})]) }),h=tete(false);
   loge(.2,-3.2,8);portrait(h,mix(2.1,2.6,b),mix(-.35,.45,b),mix(-.12,.02,b),mix(34,38,b),mix(-.06,.03,b));hit(c,.05,8);if(t>=c)nuage(point(h,.0,-.5,1),.36,(t-c)/20,ROSE,5);ting(point(h,.06,.02,.4),.6,(t-34)/14)},[[20,'venus_poudrier',1],[34,'venus_ting',.7]]],
  // Elle se retourne ; l'étoffe suit, une demi-mesure plus tard.
  [150,t=>{const a=io(span(t,6,34)),A=1.32;mood(1);cam([0,A+.25,3.9,1.35,0,1.45,0,50,.05],[40,A,3.4,1.5,0,1.55,0,47,-.03],[150,A-.12,2.75,1.6,.04,1.66,0,44,.02]);fond(A,2.6);
   const p=me({turn:PI*(1-a),mine:t<60?'':t<122?'rire':'clin',play:act([0,stand({s:[0,1.12,.02,.4],look:[.35,0],h:[[.35,1.35,.2],[-.35,1.15,.25]]})],[20,stand({s:[-.04,1.13,-.06,.2],look:[.6,.05],h:[[.75,1.75,.0],[-.75,1.5,.1]]})],[40,stand({s:[-.03,1.12,-.05,.3],look:[.22,.06],h:[[.66,2.0,.1],[-.36,1.14,.2]],f:[[.2,.119,.12],[-.2,.119,-.05]]})],[80,stand({s:[-.04,1.115,-.03,.35],look:[.25,.04],h:[[.58,1.62,.3],[-.36,1.14,.2]],f:[[.2,.119,.12],[-.2,.119,-.05]]})],[104,stand({s:[-.02,1.12,-.05,.25],look:[.2,.12],h:[[.5,1.4,.34],[-.36,1.14,.2]],f:[[.2,.119,.12],[-.2,.119,-.05]]})],[150,stand({s:[-.03,1.12,-.06,.28],look:[.22,.08],h:[[.56,1.55,.32],[-.36,1.14,.2]],f:[[.2,.119,.12],[-.2,.119,-.05]]})])});shade(0);
   if(t>8&&t<44){const w=TAU*(t-8)/30,h=hand(p,0);soie('voile',[h,[1*cos(w),1.75,.9*sin(w)+.2],[1.15*cos(w-.8),1.35,1*sin(w-.8)+.2],[1.1*cos(w-1.7),1.05,.95*sin(w-1.7)+.2]],.36)}
   paillettes([0,1.8,.2],1.3,8,t,.14);say(40,106,'line.venus_1')},[[34,'dit_venus',1],[8,'venus_soie',.9],[22,'venus_soie',.5,1.3]]],
  // Un nuage de poudre, et la voilà en garde.
  [116,t=>{const k=out(span(t,0,26));mood(1);hit(0,.16,14);cam([0,1.9,6.6,.5,0,1.35,0,68,.22],[30,1.05,4.7,.7,-.1,1.6,0,59,-.04],[116,.84,4.2,.95,-.1,1.6,0,56,.02]);fond(.9,3.2,9.6,.85);me({anim:'poster',glow:.35*(1-k),mine:t>20&&t<30?'clin':'rire'});shade(0,0,1.8);
   nuage([0,1.4,.6],4.4,span(t,0,26),ROSE,9);nuage([0,1.2,-.8],5.6,span(t,1,40),PAL,9,30);burst(0,1.5,-.2,6,t/24,PAL);const a=t*.03;for(let i=0;i<3;i++){const w=a+i*TAU/3;objet('pinceau','o'+i,1.3*cos(w),1.55+.3*sin(w*2),1.3*sin(w)-.1,1.35*k,0,-w+PI/2,.4)}
   fx(M().CIRCLE,0,.04,0,5.4*k,-5.4*k,PAL,0,{rot:t*.015,extra:1});paillettes([0,2,-.3],2.2,14,t,.26)},[[0,'fard_ultime',.7],[2,'venus_houppe',.8,.8],[12,'voix_venus',1],[20,'venus_ting',.5]]]
 ]};
 for(const e of [ultime,entree]){let n=0;e.cues=e.shots.flatMap(([l,,q])=>{const r=q.map(([at,...c])=>[at+n,...c]);n+=l;return r})}
 film.reels[9]=ultime;film.entrances[9]=entree;
}
