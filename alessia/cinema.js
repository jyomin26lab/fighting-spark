'use strict';
// ALESSIA, ses films : « Le Chef-d'œuvre » (ultime), les huit images du guide d'Alexandre dans l'ordre, et son entrée en scène. Même moteur que les autres (cinematiques.js, par film.kit).
{
 const K=film.kit,T=THREE,{PI,sin,cos,min,max,abs,floor,hypot}=Math,TAU=PI*2,{fx,cam,stand,act,view,burst,rush,hit,flash,black,mood,say,word,shade,span,io,out,into,mix,mix3,rand,me,foe,prop}=K;
 const F=()=>K.F,M=()=>K.M,JADE=10,V=(...a)=>new T.Vector3(...a),corps=()=>F().corps[F().by];
 // Le bout des poils, dans le monde, une fois son corps posé.
 const poils=()=>{const c=corps().parts.club;c.updateWorldMatrix(true,false);return c.localToWorld(V(.03,.05,0)).toArray()};
 // Portrait : la caméra tourne autour de sa tête, à l'angle a (même mesure que cam) ; dx, dy décalent le cadre, vers la droite et vers le haut de l'image.
 const portrait=(a,d,dx,dy,h,fov,roll)=>{const o=corps().root.getObjectByName('visage');o.updateWorldMatrix(true,false);const p=V().setFromMatrixPosition(o.matrixWorld),X=p.x+dx*sin(a),Z=p.z-dx*cos(a);view([X+cos(a)*d,p.y+dy+h,Z+sin(a)*d],[X,p.y+dy,Z],fov,roll)};
 // CHIMÈRE-09 est deux fois plus grande : la caméra recule d'autant.
 const G=()=>game.ids[1-F().by]===BOSS?1:0;

 // ── L'église. Le grand mur nu de l'image reçoit les fresques : l'arche, en fractions de sa largeur.
 const HAUT=.793,ARC={x0:-.156,x1:.153,bas:.008,naissance:.2,haut:.358};
 // Une fresque se peint sous nos yeux : montre, de 0 à 1, balaie le mur de gauche à droite, ou s'étend depuis un point (rond).
 function fresque(nom,rond){
  const s=new T.Shape(),r=(ARC.x1-ARC.x0)/2,cx=(ARC.x0+ARC.x1)/2;s.moveTo(ARC.x0,ARC.bas);s.lineTo(ARC.x1,ARC.bas);s.lineTo(ARC.x1,ARC.naissance);s.absellipse(cx,ARC.naissance,r,ARC.haut-ARC.naissance,0,PI,false,0);
  const g=new T.ShapeGeometry(s,20),p=g.attributes.position,u=g.attributes.uv,L=ARC.x1-ARC.x0,H=ARC.haut-ARC.bas,k=max(L,H);for(let i=0;i<p.count;i++)u.setXY(i,.5+(p.getX(i)-cx)/k,.5+(p.getY(i)-(ARC.bas+ARC.haut)/2)/k);
  const m=new T.MeshBasicMaterial({map:art.tex(nom),fog:false}),U={montre:{value:1}};
  m.onBeforeCompile=q=>{q.uniforms.montre=U.montre;q.fragmentShader='uniform float montre;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {float bande=floor(vMapUv.y*19.),poil=fract(sin(bande*91.7)*437.)*.5+.5*fract(sin(floor(vMapUv.y*83.)*17.3)*971.);
    float avance=${rond?'distance(vMapUv,vec2(.5,.56))*1.35+.1*fract(sin(floor(atan(vMapUv.y-.56,vMapUv.x-.5)*15.)*31.7)*611.)':'vMapUv.x*.86+.14*poil'};if(avance>montre)discard;}`)};
  m.customProgramCacheKey=()=>'fresque'+(rond?1:0);const o=new T.Mesh(g,m);o.position.z=.004;o.U=U;return o;
 }
 // L'image debout à (x, z), large de l ; ses deux côtés se prolongent en miroir. lion, ornement : part peinte de chaque fresque.
 function nef(x,z,l,{ry=0,y=0,lion=0,ornement=0,k=1}={}){
  const o=prop('alessia-nef',()=>{const g=new T.Group(),m=art.tableau('alessia-nef',1,HAUT,[0,0,1,HAUT]);g.add(m);for(const s of [-1,1]){const q=art.tableau('alessia-nef',1,HAUT,[1,0,-1,HAUT]);q.material=m.material;q.position.x=s;g.add(q)}
   g.lion=fresque('alessia-lion');g.ornement=fresque('alessia-ornement',true);g.add(g.lion,g.ornement);g.encre=m.material;return g});
  o.position.set(x,y,z);o.rotation.y=ry;o.scale.set(l,l,1);o.encre.color.setScalar(k);for(const [n,v] of [['lion',lion],['ornement',ornement]]){o[n].visible=v>0;o[n].U.montre.value=v*1.02;o[n].material.color.setScalar(k)}
 }
 // Derrière elle, vue d'une caméra placée à l'angle a (même mesure que cam).
 const fond=(a,d,l,o)=>nef(-cos(a)*d,-sin(a)*d,l,{ry:PI/2-a,...o});

 // ── La peinture en volume : une nappe de mèches, chacune de sa couleur, aux bouts déchirés. pts : points du monde ; de, a : part visible ; face : vers où elle se montre.
 const TONS=[0x067552,0x0fae7e,0x1fcb98,0x0a9068,0x8cf4d2,0x16b888,0x067552,0x35d6a6];
 function coulee(nom,pts,large,{de=0,a=1,face=[0,.12,1],seed=0}={}){
  const N=34,W=TONS.length,o=prop('alessia-coulee-'+nom,()=>{const g=new T.BufferGeometry(),n=W*(N+1)*2,col=new Float32Array(n*3),ix=[],c=new T.Color();
   for(let w=0;w<W;w++)for(let j=0;j<=N;j++)for(let e=0;e<2;e++){const i=(w*(N+1)+j)*2+e;c.set(TONS[w]).toArray(col,i*3);if(j&&e)ix.push(i-3,i-2,i,i-3,i,i-1)}
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,fog:false}));m.frustumCulled=false;return m});
  o.visible=a>de+.01;if(!o.visible)return;const c=new T.CatmullRomCurve3(pts.map(p=>V(...p))),P=o.geometry.attributes.position,p=V(),t=V(),s=V(),n=V(...face).normalize(),A=[];
  for(let j=0;j<=N;j++){const u=mix(de,a,j/N);c.getPoint(u,p);c.getTangent(u,t);s.crossVectors(t,n).normalize();A.push([p.clone(),s.clone(),u])}
  for(let w=0;w<W;w++){const r0=.22*rand(w+seed),r1=.16*rand(w*3+seed+1);for(let j=0;j<=N;j++){const [q,s,u]=A[j],k=(u-de)/(a-de),b=min(1,max(0,(k-r0*.8)*7))*min(1,max(0,(1-r1-k)*9)),L=large(u),y0=(w/W-.5)*1.08,y1=((w+1.12)/W-.5)*1.08,m=(y0+y1)/2;
   for(const [i,y] of [[0,mix(m,y0,b)],[1,mix(m,y1,b)]])P.setXYZ((w*(N+1)+j)*2+i,q.x+s.x*L*y+n.x*.02*(w%3),q.y+s.y*L*y+n.y*.02*(w%3),q.z+s.z*L*y+n.z*.02*(w%3))}}
  P.needsUpdate=true;
 }
 // Des gouttes et des éclats de plâtre, par lots. liste : [x, y, z, taille, rotation].
 function lot(nom,geo,mat,liste,etire){const o=prop('alessia-lot-'+nom,()=>{const m=new T.InstancedMesh(geo(),mat(),140);m.frustumCulled=false;return m}),m=o.d??=new T.Object3D();liste=liste.slice(0,140);o.count=liste.length;liste.forEach(([x,y,z,s,r,a],i)=>{m.position.set(x,y,z);m.rotation.set(etire?0:r*1.3,etire?0:r*.7,a??r);m.scale.set(s*(etire||1),s,s);m.updateMatrix();o.setMatrixAt(i,m.matrix)});o.instanceMatrix.needsUpdate=true}
 const gouttes=l=>lot('gouttes',()=>new T.IcosahedronGeometry(1,1),()=>new T.MeshBasicMaterial({color:0x16b888,toneMapped:false,fog:false}),l,1.5);
 const eclats=l=>lot('eclats',()=>alessiaColosse.piece('eclat').geometry,()=>alessiaColosse.piece('eclat').material,l);
 // n éclats partis d'un point, l'âge u en pas. dir : le sens où ils volent.
 const volee=(c,u,n,v,s,dir=[0,.3,.6],g=.0016,seed=0)=>u<=0?[]:Array.from({length:n},(_,i)=>{const a=TAU*rand(i+seed),e=.35+.9*rand(i*3+seed),q=v*e*u*(1-u*.004);return [c[0]+(cos(a)*.8+dir[0]*1.2)*q+cos(a)*.5,max(s*.3,c[1]+(sin(a)*.8+dir[1]*1.2)*q-g*u*u+sin(a)*.5),c[2]+((rand(i+9+seed)-.4)*.9+dir[2]*1.2)*q,s*(.35+.9*rand(i+5+seed)),i+u*.09*(rand(i+2)-.5)*3]});

 // L'échafaudage : un long plancher à la hauteur y, ses poteaux et ses croix.
 function echafaudage(x,y,z){
  const o=prop('alessia-echafaudage',()=>{const g=new T.Group(),mat=[0x7a4522,0x9a5c2e,0xb87640].map(c=>new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.9})),b=(a,c,e,m)=>{const d=V(...c).sub(V(...a)),q=new T.Mesh(new T.BoxGeometry(d.length(),e,e),mat[m]);q.position.set(...a).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(V(1,0,0),d.normalize());g.add(q)};
   for(let i=0;i<4;i++)b([-9,-.06,-.45+i*.3],[9,-.06+.015*(i%2),-.45+i*.3],.13,i%3);
   for(let i=0;i<=6;i++){const X=-9+i*3;for(const Z of [-.55,.55]){b([X,-6,Z],[X,Z<0?1.05:.12,Z],.15,i%2);if(i<6){b([X,-2.4,Z],[X+3,-.2,Z],.09,2);b([X,-.2,Z],[X+3,-2.4,Z],.09,1);b([X,-2.5,Z],[X+3,-2.5,Z],.11,0)}}b([X,-.2,-.6],[X,-.2,.6],.12,1)}
   b([-9,.95,-.55],[9,.95,-.55],.08,2);return g});o.position.set(x,y,z)}
 function colosse(x,y,z,s,ry,rx=0,rz=0,k={}){const o=prop('alessia-colosse',()=>alessiaColosse.lion());o.root.position.set(x,y,z);o.root.scale.setScalar(s);o.root.rotation.set(rx,ry,rz,'YXZ');o.pose(k);return o}
 // Fissures : des traits sombres qui partent d'un point du mur et s'ouvrent (k de 0 à 1).
 function fissures(x,y,z,s,k){const o=prop('alessia-fissures',()=>{const g=new T.Group(),m=new T.MeshBasicMaterial({color:0x6d4a34,fog:false});for(let i=0;i<13;i++){let a=i*TAU/13+rand(i)*.3,X=(rand(i+31)-.5)*.5,Y=(rand(i+47)-.5)*.5;for(let j=0;j<5;j++){const l=.1+.12*rand(i*5+j),A=a+(rand(i*7+j)-.5)*1.3,q=new T.Mesh(new T.PlaneGeometry(l*1.08,.02*(1.1-j*.19)),m);q.position.set(X+cos(A)*l/2,Y+sin(A)*l/2,0);q.rotation.z=A;q.seuil=(j+.2+rand(i))/6;g.add(q);X+=cos(A)*l;Y+=sin(A)*l}}return g});o.position.set(x,y,z);o.scale.setScalar(s);for(const q of o.children)q.visible=q.seuil<k}

 // ── LE CHEF-D'ŒUVRE.
 const ETALE={s:[0,1.12,.0,.05],look:[.02,.18],h:[[.92,1.92,.05],[-.92,1.92,.05]],f:[[.55,.2,.02],[-.55,.2,.02]]};
 const ultime={cues:[],shots:[
  // 1. Elle trempe le pinceau dans le pot, un sourire en coin.
  [36,t=>{
   const u=t/36,a=.62,h=(d)=>({s:[0,1.12,.06,.5],look:[.6,-.03],h:[[.12,2.16+d,-.5],[.42,1.84+d,.02]],club:[.4,-.6,.66]}),q=io(span(t,2,14))-io(span(t,25,36));mood(1);fond(a,3.4,13,{k:.92,y:-1.2});
   me({mine:t>12?'joie':'calme',lion:false,play:{v:stand(h(.24-.24*q)),joint:2}});const p=poils();
   const pot=prop('alessia-pot',()=>{const g=new T.Group(),A=[[.0,-.7],[.42,-.68],[.62,-.45],[.7,-.15],[.6,.06],[.52,.12],[.66,.2],[.66,.28],[.54,.28],[.52,.18]],m=new T.Mesh(new T.LatheGeometry(A.map(([x,y])=>new T.Vector2(x,y)),12),new T.MeshStandardMaterial({color:0xe9d3ab,flatShading:true,roughness:.8,side:T.DoubleSide})),e=new T.Mesh(new T.CircleGeometry(.54,12),new T.MeshBasicMaterial({color:0x16b888,toneMapped:false}));e.rotation.x=-PI/2;e.position.y=.2;g.add(m,e);for(const [b,l] of [[.5,.3],[.8,.42],[1.6,.22]]){const d=new T.Mesh(new T.CapsuleGeometry(.05,l,2,6),new T.MeshBasicMaterial({color:0x0fae7e,toneMapped:false}));d.position.set(.68*sin(b),.24-l/2,.68*cos(b));g.add(d)}return g}),X=.74,Y=1.94,Z=1.02;
   pot.position.set(X,Y-.12,Z);pot.scale.setScalar(.62);
   gouttes(Array.from({length:7},(_,i)=>{const c=(t-13-i*.6)/16;return c>0&&c<1?[X+cos(i*2.4)*c*.45,Y+.45*sin(PI*c),Z+sin(i*2.4)*c*.4,.03*(1-c*.5),0,PI/2]:[0,-9,0,.01,0]}).concat(t>25?Array.from({length:4},(_,i)=>{const c=((t-25)*.07+i/4)%1;return [p[0],p[1]-c*.5,p[2],.026*(1-c*.4),0,PI/2]}):[]));
   portrait(a,mix(2.6,2.35,u),mix(-.08,-.12,u),mix(-.4,-.34,u),mix(.62,.5,u),46,mix(.08,-.03,u))}
   ,[[2,'alessia_trempe',1],[24,'alessia_goutte',.6]]],
  // 2. Le coup de pinceau : la vague le cueille et l'emporte.
  [38,t=>{
   const u=out(span(t,9,26)),g=G();mood(1);nef(1.5,-7,26);const p=me({x:-2.4,mine:'hargne',lion:false,glow:.15,play:act([0,stand({s:[-.2,.98,-.15,.2],look:[1.4,0],h:[[-.35,1.2,-.3],[-.75,1.55,.35]],f:[[.42,.119,-.2],[-.5,.119,.22]],club:[-.9,.1,-.2]})],[7,stand({s:[-.24,.94,-.2,-.1],look:[1.4,0],h:[[-.4,1.0,-.3],[-.75,1.4,.35]],f:[[.45,.119,-.2],[-.55,.119,.22]],club:[-.9,-.25,-.2]})],[14,stand({s:[.24,.9,.2,1.5],look:[1.4,.05],h:[[.86,1.5,-.05],[-.02,1.1,.16]],f:[[.75,.119,-.18],[-.7,.119,.2]],club:[.93,.36,0]})],[38,stand({s:[.26,.9,.16,1.5],look:[1.4,.1],h:[[.88,1.62,-.05],[.0,1.16,.16]],f:[[.75,.119,-.18],[-.7,.119,.2]],club:[.9,.45,0]})])}),b=poils();
   const X=3.2+.5*g,pts=[[b[0]-.2,b[1],b[2]],[1.2,.9,.5],[3.2,.7,.7],[4.9,2.1,.3],[4.6,4.1,-.2],[2.9,4.7,-.4],[1.7,3.9,-.2]];
   if(t>8){coulee('vague',pts,q=>.5+1.5*sin(PI*min(1,q*1.05))**.8,{de:into(span(t,26,40))*.2,a:max(.05,u)});coulee('vague2',pts.map(([x,y,z],i)=>[x+.25,y-.35*(i>0),z+.5]),q=>.2+.55*sin(PI*q),{a:max(.04,out(span(t,12,30))*.8),seed:5})}
   const k=span(t,13,38);foe({x:mix(1.6,X,out(k))+.2*sin(t*.2),y:.0+2.3*out(k),z:.1,face:-1,roll:-t*.13*(t>13),stun:20,vx:.2});shade(-2.4);if(t<13)shade(1.6);
   gouttes(Array.from({length:44},(_,i)=>{const c=span(t,9+rand(i)*14,30+rand(i)*14),q=c3(pts,.15+.8*rand(i+3)),a=TAU*rand(i+5);return c>0&&c<1?[q[0]+cos(a)*c*2,q[1]+sin(a)*c*1.6-c*c*1.2,q[2]+(rand(i+8)-.3)*1.5,.05+.09*rand(i+1)*(1-c),0,a]:[0,-9,0,.01,0]}));
   if(t>7&&t<22)rush([.6,1.6,0],[1,.1,0],16,1.6,3,JADE,2.4);hit(13,.2,14);burst(1.5,1.3,.2,2.6,(t-13)/14,JADE);
   cam([0,1.45,5.2,1.1,-1.3,1.5,0,56,.1],[10,1.5,5.4,1,-.8,1.5,0,58,.04],[26,1.55,7.4+2*g,1.1,1.1,2.2,0,60,-.05],[38,1.5,8+2*g,1,1.5,2.4,0,60,-.08])}
   ,[[6,'swing',.8,.7],[9,'alessia_vague',1],[13,'saisie',.7]]],
  // 3. La coupole : il est pris dans la fresque, bras et jambes écartés.
  [36,t=>{
   const u=t/36,l=30,z=-8,cx=-.0015*l,y=3.1,imp=6,g=G();mood(1);nef(0,z,l,{ornement:out(span(t,imp,24))});
   const k=min(1,t/imp);foe({x:mix(-5,cx,k),y:mix(1.4,y,out(k)),z:z+.5,face:1,s:1.5,turn:t<imp?t*.8:0,roll:t<imp?-t*.5:0,stun:t<imp?20:0,play:act([0,stand(ETALE)]),glow:t<imp?0:.34});
   me({turn:PI,x:-.05,z:-3.6,lion:false,play:act([0,stand({s:[0,1.13,0,.1],look:[.1,.18],h:[[.42,1.45,.18],[-.42,.98,.2]],f:[[.24,.119,.02],[-.24,.119,-.04]],club:[.05,1,.02]})])});shade(-.05,-3.6);
   if(t>=imp){const q=span(t,imp,30);gouttes(Array.from({length:60},(_,i)=>{const a=TAU*rand(i),r=(.8+4.6*rand(i+4))*out(q);return [cx+cos(a)*r,y+1.6+sin(a)*r-2.4*q*q,z+.6+2.4*q*rand(i+2),(.06+.16*rand(i+7))*(1-q),0,a]}))}
   burst(cx,y+1.6,z+.6,7,(t-imp)/16,JADE);hit(imp,.28,14);flash(imp,4,.45);
   cam([0,1.5,10,1.0,.0,4.1,-3,62,.05],[36,1.62,8.8,.8,.0,4.4,-3,60,-.02])}
   ,[[4,'alessia_vague',.8,.8],[6,'alessia_tache',1],[7,'final',.55]]],
  // 4. L'échafaudage : elle court, et le lion se peint derrière elle.
  [44,t=>{
   const u=t/44,x=mix(-3.6,4.4,u),y=3.2,z=-2.4,l=28,pas=x/1.05;mood(1);nef(0,z-1.6,l,{lion:.06+.98*span(x+1.4,-4.6,4.4)});echafaudage(0,y,z);
   me({x,y,z,anim:'run',travelled:x*1.6+30,vx:.24,legs:0,ground:true,mine:'joie',lion:{x:-1.35,y:0,z:-.1,mode:'galop',k:1,net:true},play:act([0,stand({s:[0,1.1,.2,.9],look:[1.3,.12],h:[[.74,1.78+.05*sin(pas*6),-.22],[.1,1.42,.2]],club:[.66,.62,-.36]})])});
   const b=poils(),pts=[[b[0]-7.5,1.4,z-1.4],[b[0]-5.6,3.2,z-1.38],[b[0]-3.4,5.4,z-1.36],[b[0]-1.4,5.9,z-1.3],[b[0]-.1,b[1]+.05,b[2]]];coulee('fresque',pts,q=>.5+1.7*sin(PI*min(1,q*.96+.06))**.7*(q>.8?1-.8*((q-.8)/.2):1),{de:0});
   gouttes(Array.from({length:26},(_,i)=>{const c=(t*.04+rand(i))%1;return [b[0]-c*3*rand(i+2)-.1,b[1]+.4*rand(i+4)-c*c*3.4,b[2]+.4*rand(i+6),.035+.05*rand(i+8),0,PI*.6]}));
   cam([0,1.75,6.2,2.2,-2.6,4.1,z,60,.12],[22,1.6,6.6,2.6,.3,4.5,z,62,.03],[44,1.4,6.4,2.9,3.3,4.9,z,62,-.07])}
   ,[[0,'alessia_ruban',.9],[4,'pas',.35,1.2],[12,'pas',.35,1.25],[20,'pas',.35,1.2],[22,'alessia_ruban',.8,1.15],[28,'pas',.35,1.25],[36,'pas',.35,1.2]]],
  // 5. Le lion de la fresque, entier. Le petit lève la tête. Le plâtre se fend.
  [34,t=>{
   const u=io(t/34),l=28,z=-4,k=span(t,14,33);mood(1);nef(0,z,l,{lion:1});echafaudage(-1,.95,1.7);const s=k*.05*sin(t*2.1);
   me({x:-7,y:.95,z:1.7,lion:{x:5.1,y:0,z:.1,mode:'assis',k:1,net:true},play:act([0,stand({s:[0,1.12,-.05,1.9],look:[1.7,.3],h:[[.3,1.4,-.2],[-.3,1.2,.2]],club:[.1,1,-.1]})])});
   fissures(1.1,6.2,z+.03,4.2,k);eclats(Array.from({length:16},(_,i)=>{const c=(t-16-i)/22;return c>0?[(rand(i)-.3)*5,7.5-7*c*c-rand(i+3)*2,z+.4+c,.1+.2*rand(i+5),i+t*.15]:[0,-9,0,.01,0]}));hit(16,.08,20);hit(26,.14,10);
   if(t>14)fx(M().GLOW,1.9,7.3,z+.1,.5+k,.35+k*.6,JADE,0,{extra:1,alpha:.7*k});
   cam([0,1.62,10.4,1.3,-.3,3.9,z,58,.05],[34,1.5,9.7,1.15,.1,4.4,z,60,-.03+s])}
   ,[[0,'souffle',.4,.7],[14,'alessia_fissure',1],[24,'alessia_fissure',.7,1.3]]],
  // 6. Il sort du mur.
  [36,t=>{
   const u=out(span(t,0,14)),z=-4,r=span(t,4,14),gro=t>=12&&t<34?1:0;mood(1);nef(0,z,28,{lion:1,k:.94});
   const trou=prop('alessia-trou',()=>{const s=new T.Shape();for(let i=0;i<22;i++){const a=i*TAU/22,q=1+.2*(rand(i)-.5)*2;s[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}return new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:0x0b5a45,fog:false}))});trou.position.set(.2,4.6,z+.05);trou.scale.setScalar(3.3*u+.01);
   colosse(.2,4.0,mix(z-3.4,z+.2,u)+.4*span(t,14,36),2.05,.12*sin(t*.09),mix(.25,.02,u),.02*sin(t*1.7)*gro,{gueule:mix(.05,1,io(r))+.05*sin(t*1.9)*gro,ailes:mix(-.1,.62,out(span(t,4,20)))+.06*sin(t*.3),cou:[.16*r,.1*sin(t*.12),.05*sin(t*1.4)*gro],pattes:[mix(1.2,-.2,out(span(t,2,12)))+.06*sin(t*.3),mix(1.3,.12,out(span(t,5,16))),1.4,1.4],ecarte:.32});
   eclats(volee([.2,4.4,z+.4],t,90,.15,.42,[0,.15,.9],.0024));gouttes(volee([.2,4.6,z+.6],t-2,40,.2,.12,[0,.3,.8],.002,30));
   burst(.2,4.6,z+.5,8,t/16,JADE);hit(0,.4,16);hit(12,.22,22);flash(0,4,.6);word(12,24,'ガオォォッ!!',1130,700,140,-.08);
   cam([0,1.5,8.6,2.8,.2,4.2,z,62,.08],[14,1.62,8.1,2.6,.2,4.35,z,60,.02],[36,1.72,7.5,2.5,.2,4.4,z,58,-.05])}
   ,[[0,'alessia_brise',1],[0,'ko_choc',.6],[10,'alessia_rugit',1]]],
  // 7. Il bondit sur lui, dans les éclats.
  [46,t=>{
   const c=18,q=span(t,0,c),e=span(t,c,46),g=G();mood(1);nef(0,-7,28,{k:.96});const X=mix(-6.5,.1,q),Y=mix(4.6,2.3,q)+2.2*sin(PI*q)*.7;
   colosse(t<c?X:.1+.12*out(e),t<c?Y:2.35-.3*sin(PI*span(t,c,c+9)),-.6,1.45,1.18,t<c?mix(-.25,.42,q):mix(.42,.1,out(e)),0,{gueule:t<c?.7:1-.35*e,ailes:t<c?mix(.75,.2,q):.2+.35*out(e),cou:[t<c?-.2:.2+.05*sin(t*1.6)*(1-e),0,0],pattes:t<c?[mix(-.4,.5,q),mix(-.1,.75,q),mix(2,2.3,q),mix(2.2,2.5,q)]:[1.02,1.3,1.5,1.65],ecarte:.1});
   const f=t-c;foe(t<c?{x:2.6+.6*g,y:max(0,2.4-t*.2),face:-1,stun:20,vx:.05,glow:.3*(1-t/c)}:{x:2.6+.6*g+2.3*out(e),y:max(0,1.25*sin(PI*span(f,0,16))),z:.35,face:-1,stun:20,vx:.2,roll:f<16?-f*.1:0,...(f<16?{}:{anim:'lying',ground:true,down:{side:'back',t:40}})});
   shade(t<c?X:.6,-.4,3.4);shade(2.8+2*out(e)*(t>c));eclats(volee([1.4,.3,.2],f,90,.17,.36,[.1,.75,.2],.0052).concat(t<c?volee([-6,4.6,-2],t+6,40,.14,.34,[.9,0,.3],.002,60):[]));
   gouttes(volee([1.6,.4,.3],f,46,.2,.12,[.1,.9,.2],.006,90));if(f>=0)for(const s of [-1,1])coulee('gerbe'+s,[[1.6,.1,.2],[1.6+s*1.6,1.7,.4],[1.6+s*(2.6+f*.03),2.7+.02*f,.3],[1.6+s*(4.1+f*.05),1.7,.5]],r=>.25+.9*sin(PI*r),{de:into(span(f,6,28)),a:out(span(f,0,12)),seed:s+4});
   hit(c,.55,18);flash(c,5,.75);burst(1.6,.9,.3,7,f/20,JADE);fx(M().RING,1.4,.06,.1,9*out(span(f,0,20)),-9*out(span(f,0,20)),JADE,span(f,0,22));if(t<c)rush([-1,3,0],[1,-.35,0],20,3,4,JADE,2.6);
   cam([0,1.1,7.6,1.1,-1.6,2.6,0,66,.12],[c,1.35,6.6,.9,.7,1.9,0,64,-.06],[46,1.5,7.6,1.1,1.6,1.8,0,60,.02])}
   ,[[0,'souffle_lourd',.8,.7],[18,'final',1],[18,'alessia_brise',.9,.85],[20,'alessia_vague',.7]]],
  // 8. Elle signe dans le vide, le petit lion sur l'épaule.
  [54,t=>{
   const A=.98,k=io(span(t,6,34)),w=PI*(1-k),D=[sin(A),-cos(A)],place=(d,y,p=0)=>[D[0]*d+cos(A)*p,y,D[1]*d+sin(A)*p],m=place(.52+.12*cos(w),1.86+.12*sin(w),.12);mood(1);fond(A,7,22);
   me({mine:t<38?'ferme':'joie',lion:{...(([x,,z])=>({x,z}))(place(-.42,0,.05)),y:1.7,s:.74,mode:'assis',k:1,net:true},play:{v:stand({s:[-.02,1.12,-.05,.75],look:[1.1,.14],h:[m,place(-.3,1.1,.4)],f:[[.2,.119,-.14],[-.18,.119,.16]],club:[D[0]*(.55+.12*cos(w)),.8+.12*sin(w),D[1]*(.55+.12*cos(w))]})}});
   const b=poils(),L=Array.from({length:15},(_,i)=>{const q=i/14,r=(-2.3*(1-q)+.7*sin(PI*q))*k,y=(.95*sin(PI*min(1,q*1.12))**.9+.35*(1-q))*k;return [b[0]+D[0]*r,b[1]+y,b[2]+D[1]*r]});
   coulee('signature',L,q=>.05+.24*sin(PI*min(1,q*1.02))**.8,{de:into(span(t,40,54)),a:max(.03,span(t,6,12)),face:[cos(A),.1,sin(A)]});gouttes(Array.from({length:9},(_,i)=>{const c=((t-8)*.035+i/9)%1;return t>8?[b[0]+(rand(i)-.5)*.4-c*.3,b[1]-c*c*1.8,b[2],.03*(1-c*.5),0,PI/2]:[0,-9,0,.01,0]}));
   const [X,,Z]=place(3.1+.8*G(),0,-3.6);foe({x:X,z:Z,anim:'lying',ground:true,down:{side:'back',t:60}});shade(X,Z);shade(0);
   say(10,42,'line.alessia_ult');portrait(A,mix(3.7,3.2,io(t/54)),mix(.75,.62,t/54),-.12,mix(-.35,-.25,t/54),46,mix(-.04,.03,t/54))}
   ,[[6,'alessia_ruban',.8,1.2],[10,'dit_alessia_ult',1],[34,'alessia_goutte',.6]]]
 ]};
 // Un point d'un chemin, sans passer par une courbe : les gouttes n'ont pas besoin de mieux.
 function c3(p,u){const k=u*(p.length-1),i=min(p.length-2,floor(k));return mix3(p[i],p[i+1],k-i)}


 // ── ENTRÉE. Elle finit une voûte, juge son modèle, puis descend.
 const entree={shots:[
  // Le lion attend au pied de l'échafaudage. Une goutte lui tombe sur le nez.
  [100,t=>{const c=52,k=span(t,34,c),n=span(t,c,c+16);mood(1);nef(0,-7,28,{lion:.52});echafaudage(1.5,5.2,-2.6);
   me({x:-7,z:0,lion:{x:mix(4.2,6.9,min(1,t/40)),y:0,z:0,mode:t<40?'galop':'assis',k:1,net:true},anim:'idle'});shade(mix(-2.8,-.1,min(1,t/40)),0,.8);
   gouttes(k>0&&k<1?[[.18,mix(6.4,.86,into(k)),0,.055,0,PI/2]]:Array.from({length:9},(_,i)=>{const a=PI*(i+.5)/9,q=n*1.2;return n>0&&n<1?[.18+cos(a)*q,.86+sin(a)*q*(.5+.5*rand(i))-1.3*n*n,.1+.2*(rand(i)-.5),.03*(1-n),0,a]:[0,-9,0,.01,0]}));
   cam([0,1.35,6.4,.9,.6,2.7,-1,58,.06],[40,1.4,4.2,.75,.3,1.6,-.5,52,.02],[c,1.42,2.5,.7,.1,.72,0,40,-.03],[100,1.45,2.3,.7,.1,.75,0,38,.02]);black(1-span(t,0,14))}
   ,[[0,'alessia_nef',.7],[40,'alessia_lion',.5],[52,'alessia_goutte',1],[62,'alessia_lion',.6,1.15]]],
  // Là-haut, le dernier trait, d'un seul geste.
  [96,t=>{const z=-1.4,y=5.2,k=io(span(t,16,60)),w=mix(-1.1,1.35,k);mood(1);nef(0,z-1.2,28,{lion:mix(.5,1,k)});echafaudage(1.5,y,z);
   me({x:0,y,z,ground:true,mine:t<64?'ferme':'calme',lion:false,play:act([0,stand({s:[0,1.02,.12,2.4],look:[2.1,.02],h:[[.35,1.3,-.3],[-.3,1.5,.1]],f:[[.36,.119,-.1],[-.36,.119,.16]],club:[-.5,.75,-.4]})],[16,stand({s:[-.1,1.0,.1,2.6],look:[2.4,.02],h:[[.3,1.3,-.3],[-.5,1.45,.1]],f:[[.36,.119,-.1],[-.36,.119,.16]],club:[-.7,.6,-.4]})],[60,stand({s:[.12,1.12,-.1,1.5],look:[1.7,.3],h:[[-.2,1.3,-.35],[.62,1.95,-.05]],f:[[.36,.119,-.1],[-.36,.119,.16]],club:[.6,.75,-.25]})],[96,stand({s:[.0,1.12,-.02,1],look:[1.1,.12],h:[[-.2,1.15,-.3],[.45,1.45,.3]],f:[[.26,.119,-.1],[-.26,.119,.16]],club:[.4,.9,.1]})])});
   const b=poils(),pts=Array.from({length:8},(_,i)=>{const q=i/7;return [b[0]-3.6*(1-q)*k,b[1]+.9*sin(PI*q)*k-1.1*(1-q)*k,b[2]-.12]});if(k>.02)coulee('voute',pts,q=>.16+.7*sin(PI*min(1,q*.97+.03))**.7,{de:into(span(t,70,96))*.4});
   gouttes(Array.from({length:12},(_,i)=>{const c=(t*.03+rand(i))%1;return t>16&&t<72?[b[0]-c*.5*rand(i+2),b[1]-c*c*2.6,b[2]+.2,.026+.03*rand(i+8),0,PI/2]:[0,-9,0,.01,0]}));
   cam([0,1.2,4.4,y+.9,-.6,y+1.7,z,50,-.06],[60,1.45,4,y+1.1,.2,y+1.9,z,50,.03],[96,1.35,3.5,y+1.2,.2,y+1.8,z,47,.0])}
   ,[[10,'souffle',.3,.8],[18,'alessia_ruban',.9],[66,'alessia_goutte',.5]]],
  // Elle tend le bras et prend la mesure de l'adversaire.
  [128,t=>{const A=.72,y=5.2,q=io(span(t,10,30))-io(span(t,96,116));mood(1);fond(A,4,15,{y:y-2.4});
   me({y,ground:true,mine:t<84?'ferme':t<104?'calme':'joie',lion:false,play:act([0,stand({s:[0,1.12,-.02,.9],look:[.9,.05],h:[[.2,1.1,-.42],[-.12,1.3,.6]],club:[-.12,.99,.1]})],[30,stand({s:[-.05,1.12,-.06,.7],look:[.74,.04],h:[[.84,1.86,.22],[-.12,1.3,.6]],club:[-.12,.99,.1]})],[96,stand({s:[-.03,1.12,-.05,.72],look:[.7,.02],h:[[.86,1.84,.24],[-.12,1.3,.6]],club:[-.12,.99,.1]})],[128,stand({s:[.03,1.12,.05,.8],look:[.72,-.02],h:[[.2,1.1,-.42],[-.12,1.28,.6]],club:[-.12,.99,.1]})])});
   portrait(A,mix(2.6,2.0,io(t/128)),mix(.22,.04,t/128),mix(-.24,-.14,t/128),.05,42,mix(.05,-.03,t/128)-.02*q);say(30,92,'line.alessia_1')}
   ,[[30,'dit_alessia',1]]],
  // Le ruban la descend : une boucle, et la voilà en bas.
  [58,t=>{const c=34,k=into(span(t,3,c)),x=mix(-4.6,0,out(span(t,3,c))),y=t<c?5.2*(1-k)+.7*sin(PI*span(t,0,c)):0;mood(1);nef(0,-7,28,{lion:1});echafaudage(-7.5,5.2,-2.6);
   me({x,y,vy:t<14?.2:-.2,ground:t>=c,mine:'joie',lion:{x:-1.1,y:t<c?.9:.9*(1-span(t,c,c+14)),z:.1,mode:t<c+12?'vol':'garde',k:1,net:true},play:act([0,stand({s:[0,1.1,.1,1],look:[1.3,-.1],h:[[.35,2.1,-.1],[-.3,1.3,.3]],f:[[.3,.5,-.16],[-.3,.35,.18]],club:[.1,1,0]})],[c-4,stand({s:[0,1.1,.12,1],look:[1.35,-.12],h:[[.4,2.1,-.1],[-.45,1.5,.35]],f:[[.34,.6,-.16],[-.36,.4,.2]],club:[.25,.96,0]})],[c+4,stand({s:[0,.62,.25,1],look:[1.4,.0],h:[[.6,1.05,-.2],[-.6,1.0,.4]],f:[[.44,.119,-.2],[-.46,.119,.22]],club:[.55,-.35,-.1]})],[58,stand({s:[0,.98,.04,1.1],look:[1.4,.02],h:[[.5,1.2,-.2],[-.45,1.1,.35]],f:[[.4,.119,-.2],[-.42,.119,.22]],club:[.6,-.3,-.1]})])});
   const b=poils();if(t<c+8)coulee('descente',[[-4.6,8.6,-1.2],[-4.4,7,-1],[mix(-4.6,b[0],.4),mix(8,b[1],.5)+.4,-.4],[mix(-4.6,b[0],.8),mix(8,b[1],.85),-.1],b],q=>.1+.4*sin(PI*q),{de:into(span(t,c-6,c+8))});
   if(t>=c)gouttes(volee([0,.1,.2],t-c,26,.1,.07,[0,.6,.2],.006));hit(c,.16,12);shade(x);burst(0,.1,.2,1.3,(t-c)/14,JADE);if(t<c)rush([x,y+1,0],[.4,-1,0],14,2,3,JADE,1.6);
   cam([0,1.2,6.8,3.2,-3.2,5.6,0,62,-.12],[c,1.4,5.8,.8,-.3,1.6,0,60,.05],[58,1.45,5,.9,0,1.4,0,56,0])}
   ,[[2,'souffle_lourd',.7,1.1],[4,'alessia_ruban',.8,.85],[34,'reception',.9],[35,'alessia_tache',.5]]],
  // Un grand trait derrière elle : prête.
  [116,t=>{const k=out(span(t,0,24));mood(1);hit(0,.16,14);nef(0,-6,24,{lion:1});me({anim:'poster',mine:t>30?'joie':'calme',glow:.25*(1-k)});shade(0,0,1.9);
   coulee('affiche',Array.from({length:12},(_,i)=>{const a=mix(-2.6,2.7,i/11);return [2.3*sin(a),1.65-1.75*cos(a),-.7]}),q=>.35+.75*sin(PI*q),{a:max(.05,k),seed:3});
   gouttes(volee([0,1.5,-.3],t,34,.13,.09,[0,.4,.4],.003,5));burst(0,1.5,-.4,6,t/24,JADE);
   cam([0,1.95,6.8,.5,0,1.4,0,68,.2],[30,1.35,4.9,.7,-.1,1.65,0,60,-.03],[116,1.12,4.4,.95,-.1,1.65,0,57,.02])}
   ,[[0,'alessia_vague',.8],[12,'voix_alessia',1],[16,'alessia_lion',.6]]]
 ]};
 // Les huit cases du guide tiennent dans la durée des autres ultimes : tout joue un peu plus vite que réglé ci-dessus.
 const VITE=280/324,{round}=Math;ultime.shots=ultime.shots.map(([l,f,q])=>[round(l*VITE),t=>f(t/VITE),q.map(([at,...c])=>[round(at*VITE),...c])]);
 for(const e of [ultime,entree]){let n=0;e.cues=e.shots.flatMap(([l,,q])=>{const r=q.map(([at,...c])=>[at+n,...c]);n+=l;return r})}
 film.reels[10]=ultime;film.entrances[10]=entree;
}
