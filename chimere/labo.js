'use strict';
// LABORATOIRE OMEGA. Une salle souterraine en volume : le combat la voit de face, les cinématiques la traversent.
// La grande capsule brisée est derrière la plateforme ; neuf réservoirs gardent les neuf Sparks extraits, le dixième est vide : le sien.
// heat : 0 en temps normal, 1 en surcharge (phase 2). cap : état de la capsule imposé par la cinématique d'introduction.
(()=>{
 const T=THREE,{sin,cos,PI,min,max,abs,floor,hypot}=Math,TAU=PI*2,arena=window.makeArena,{mesher,lines}=window.arenaKit;
 const rand=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)},mix=(a,b,k)=>a+(b-a)*k;
 const DEEP='#06151b',DARK='#0b2730',MID='#113b45',PALE='#1d5f68',STEEL='#25404e',GLASS='#35dcc6',BRIGHT='#a8fff0',RED='#ff3a34';
 const CX=0,CZ=-7.4,R=3.3,LOW=.75,HIGH=8.2;
 function hall(){
  const can=document.createElement('canvas');can.width=960;can.height=600;const g=can.getContext('2d'),X=x=>480+x*15,Y=y=>300-y*15,poly=(col,...p)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(X(p[i]),Y(p[i+1]));g.fill()};
  g.fillStyle='#071a21';g.fillRect(0,0,960,600);
  const r=g.createRadialGradient(480,300,20,480,300,430);r.addColorStop(0,'#1f8f8c');r.addColorStop(.4,'#0f4a52');r.addColorStop(1,'#071a21');g.fillStyle=r;g.fillRect(0,0,960,600);
  // Travées : piliers, poutres en croix, passerelles lointaines.
  for(let i=-5;i<=5;i++){const x=i*6.4+.8*sin(i*3);poly(i%2?'#0b2f38':'#0d3640',x-.9,-20,x+.9,-20,x+.7,20,x-.7,20);poly('#114651',x+.45,-20,x+.9,-20,x+.7,20,x+.35,20)}
  for(let i=-5;i<5;i++){const a=i*6.4,b=a+6.4;for(const y of [10.5,14.5])poly('#0c323b',a,y,a,y+.5,b,y+4.4,b,y+3.9)}
  for(const [y,k] of [[7.2,'#134f58'],[1.4,'#103f49']]){poly(k,-32,y,32,y,32,y-.7,-32,y-.7);for(let x=-32;x<32;x+=1.6)poly(k,x,y,x+.12,y,x+.12,y+1.5,x,y+1.5);poly(k,-32,y+1.5,32,y+1.5,32,y+1.32,-32,y+1.32)}
  for(let i=0;i<70;i++){const x=rand(i)*60-30,y=rand(i+9)*17-3;g.fillStyle=rand(i+3)<.16?'#d8403a':'#2f9f98';g.globalAlpha=.35+.5*rand(i+5);g.fillRect(X(x),Y(y),2+3*rand(i+1),2)}g.globalAlpha=1;
  const f=g.createLinearGradient(0,330,0,600);f.addColorStop(0,'#1a7a7800');f.addColorStop(1,'#1c7f7ccc');g.fillStyle=f;g.fillRect(0,330,960,270);
  const t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;return t;
 }
 const soft=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),r=g.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'#fff');r.addColorStop(.35,'#ffffff90');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(cv)})();
 const see=(color,opacity,o={})=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,toneMapped:false,side:T.DoubleSide,...o});
 const glowing=(color,o={})=>see(color,1,{map:soft,blending:T.AdditiveBlending,fog:false,...o});
 // Triangles bruts d'une couleur unie : verre, éclats, étoile.
 function sheet(list,mat,name){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list.flat(2),3));const m=new T.Mesh(g,mat);m.name=name;return m}
 const starShape=(s,w=.16)=>{const p=[];for(let i=0;i<8;i++){const a=i*PI/4+PI/2,r=i%2?s*w*1.42:s*(i%4?.8:1);p.push([cos(a)*r,sin(a)*r,0])}return p.map((v,i)=>[[0,0,.12],v,p[(i+1)%8]])};
 function lab(map){
  const root=new T.Group(),M=mesher(),edge=map.edge,add=(o,x=0,y=0,z=0)=>{o.position.set(x,y,z);root.add(o);return o};root.name=map.name;
  const pano=add(new T.Mesh(new T.PlaneGeometry(64,40),new T.MeshBasicMaterial({map:hall(),toneMapped:false})),0,4-16*Math.tan(PI/20),-16);
  // Tronc de cône à n pans, ouvert ou plein.
  const drum=(col,x,z,y0,y1,r0,r1=r0,n=12,cap)=>{for(let i=0;i<n;i++){const a=i*TAU/n,b=a+TAU/n,p=(r,q,y)=>[x+cos(q)*r,y,z+sin(q)*r],c=typeof col==='function'?col(i):col;M.face(c,p(r0,a,y0),p(r0,b,y0),p(r1,b,y1),p(r1,a,y1));if(cap)M.face(cap,p(r1,a,y1),p(r1,b,y1),[x,y1,z],[x,y1,z])}};
  // ── Plateforme : dalles d'acier, liseré d'éclairage, bande de danger aux deux bords. Le sol continue au fond, jusqu'aux réservoirs.
  const tone=i=>['#123039','#153742','#10303a','#173c46'][floor(rand(i)*4)];
  for(let x=-edge;x<edge;x+=2)for(let j=0;j<7;j++){const z=1.45-j*2,w=min(2,edge-x);M.face(tone(x*7+j*13),[x+.03,0,z-1.97],[x+w-.03,0,z-1.97],[x+w-.03,0,z],[x+.03,0,z])}
  M.block(DEEP,0,-.012,1.44,2*edge,1.3,13.9,'#081d24',DEEP);M.block(STEEL,0,-.02,1.47,2*edge,.34,.05);M.block(GLASS,0,-.46,1.46,2*edge-1.2,.07,.03);
  for(const s of [-1,1]){M.block(RED,s*(edge-.08),0,1.48,.16,.34,.06);for(let i=0;i<5;i++)M.block(i%2?'#e8b53a':'#1a1a20',s*(edge-.45-i*.5),-.05,1.49,.42,.24,.04)}
  // Dessous : la plateforme tient sur un pylône ; le puits se perd dans la brume.
  M.block('#071920',0,-1.3,.4,2*edge-5,1.5,10,DARK);M.block('#05141a',0,-2.8,-1,edge*.9,30,7);for(const s of [-1,1])for(let i=0;i<5;i++)M.block(DARK,s*edge*.45,-4-i*3.2,.02,.5,1.9,.3);
  // ── La salle : piliers, plafond, passerelles.
  for(const s of [-1,1]){
   M.block(MID,s*(edge+8.4),20,-7,2.4,44,2.6,PALE,DARK);M.block(PALE,s*(edge+8.4)-s*1.1,20,-6.9,.3,44,.2);
   const x0=s*9.4,x1=s*(edge+7),mid=(x0+x1)/2,w=abs(x1-x0);M.block(MID,mid,6.3,-9.6,w,.34,2.6,PALE,DARK);
   for(const y of [7.35,6.85])M.block(PALE,mid,y,-9.55,w,.08,.08);for(let i=0;i<=8;i++)M.block(PALE,x0+(x1-x0)*i/8,7.35,-9.54,.1,1.1,.08);
   for(const k of [.12,.88])M.block(DARK,x0+(x1-x0)*k,6,-10.4,.5,6,.5,DARK,DEEP);
   // Pupitres : bas, loin derrière les combattants.
   for(const [x,h] of [[6.9,1],[11.6,1.25]]){M.block(STEEL,s*x,h,-5.4,1.9,h,1.1,'#2f5262',DARK);M.face('#0c4a50',[s*x-.8,h+.02,-6.3],[s*x+.8,h+.02,-6.3],[s*x+.8,h+.02,-5.6],[s*x-.8,h+.02,-5.6])}
  }
  M.block(DEEP,0,19.4,-2,2*edge+22,1,14,DEEP);for(let i=-3;i<=3;i++){M.block(DARK,i*6.2,18.5,-3,.8,.9,12,MID,DEEP);M.block(MID,i*6.2+3,17.6,-8,.35,7,.35)}
  // ── La capsule : socle à gradins, coiffe et tuyaux. Le verre est à part, il change d'état.
  drum(i=>i%2?STEEL:'#2c4b5a',CX,CZ,0,LOW,R+.9,R+.55,12,'#1a3a46');drum(()=>GLASS,CX,CZ,LOW,LOW+.12,R+.2,R+.2);
  drum(i=>i%2?STEEL:'#2c4b5a',CX,CZ,HIGH+.5,HIGH,R+.75,R+.35);drum(i=>i%3?DARK:MID,CX,CZ,HIGH+.5,HIGH+3.4,R+.75,R+.2);drum(MID,CX,CZ,HIGH+3.4,20,1.5,1.7,8);
  for(const s of [-1,1])for(const [d,r] of [[2.6,.28],[3.3,.18]])drum(DARK,CX+s*d,CZ-.6,HIGH+2,20,r,r,6);
  for(let i=0;i<12;i++){const a=i*TAU/12+.26;if(sin(a)<.2)drum(MID,CX+cos(a)*(R+.12),CZ+sin(a)*(R+.12),LOW,HIGH,.09,.09,4)}
  root.add(M.mesh('Laboratoire'));
  // Lumière au fond du verre : le grand aplat turquoise sur lequel le boss se découpe.
  const bath=[];for(let i=0;i<9;i++){const a=PI+PI*i/9,b=a+PI/9,p=(q,y)=>[CX+cos(q)*(R-.1),y,CZ+sin(q)*(R-.1)];bath.push([p(a,LOW),p(b,LOW),p(b,HIGH)],[p(b,HIGH),p(a,HIGH),p(a,LOW)])}
  const bathMat=new T.MeshBasicMaterial({color:'#1fb3a6',toneMapped:false,side:T.DoubleSide});root.add(sheet(bath,bathMat,'Bain'));
  const shine=add(new T.Mesh(new T.PlaneGeometry(9.5,10.5),glowing('#1c8f86',{opacity:.6})),CX,4.4,CZ-1.2);
  // Verre brisé : dents au ras du socle et sous la coiffe, éclats plantés autour.
  const front=(a,y,r=R)=>[CX+cos(a)*r,y,CZ+sin(a)*r],teeth=[],lit=[];
  // Largeurs et hauteurs très inégales : du verre cassé, pas une scie.
  const cuts=Array.from({length:14},(_,i)=>(i+.85*rand(i+20))*TAU/14);
  for(let i=0;i<14;i++){const a=cuts[i],b=i<13?cuts[i+1]:cuts[0]+TAU,near=sin(a+.2)>-.15,m=mix(a,b,.08+.84*rand(i));
   teeth.push([front(a,LOW),front(b,LOW),front(m,LOW+(near?.15+2*rand(i+3)**2:1+4.6*rand(i+3)**1.5))]);teeth.push([front(a,HIGH),front(b,HIGH),front(m,HIGH-(near?.2+2.6*rand(i+7)**2:.6+3*rand(i+7)**1.5))])}
  for(let i=0;i<34;i++){
   const a=TAU*rand(i+50),d=R+1.1+3.6*rand(i+51),x=CX+cos(a)*d*(1.5),z=min(-2.7,CZ+sin(a)*d*.8),s=.35+1.15*rand(i+52)*(z<-4?1.2:.6),t=(rand(i+53)-.5)*1.3;
   const p=[[x-s*.45,0,z],[x+s*.5,0,z+.1*s],[x+t*s,s*(1+rand(i+54)),z-.15*s]];(i%3?teeth:lit).push(p);lit.push([p[1],p[2],[p[2][0]+.09*s,p[2][1]-.35*s,z]])}
  const shards=new T.Group();shards.add(sheet(teeth,see('#2bc4b2',.66),'Verre brisé'),sheet(lit,see(BRIGHT,.6),'Arêtes'));root.add(shards);
  // Verre entier et ses fissures : seulement pendant l'introduction.
  const whole=new T.Group(),pane=[];for(let i=0;i<14;i++){const a=PI*i/14,b=a+PI/14;pane.push([front(a,LOW),front(b,LOW),front(b,HIGH)],[front(b,HIGH),front(a,HIGH),front(a,LOW)])}
  const water=see('#1fb8a8',.42);whole.add(sheet(pane,water,'Vitre'));
  const glint=[];for(const [a,w] of [[2.2,.05],[2.34,.02],[.72,.03]])glint.push([front(a,LOW+.2,R+.02),front(a+w,LOW+.2,R+.02),front(a+w,HIGH-.2,R+.02)],[front(a+w,HIGH-.2,R+.02),front(a,HIGH-.2,R+.02),front(a,LOW+.2,R+.02)]);
  whole.add(sheet(glint,see(BRIGHT,.35),'Reflets'));
  const cracks=lines(220,'#eafffb');whole.add(cracks.m);root.add(whole);
  const veins=[];for(let i=0;i<13;i++){let a=1.43,y=4.1,h=TAU*rand(i+70);for(let j=0;j<8;j++){const l=.22+.42*rand(i*9+j),na=a-cos(h)*l/R,ny=y+sin(h)*l;veins.push([j/8,a,y,na,ny]);if(rand(i*5+j)<.4){const v=h+(rand(i+j)-.5)*2.4;veins.push([(j+1)/8,na,ny,na-cos(v)*.3/R,ny+sin(v)*.3])}a=na;y=ny;h+=(rand(i*7+j*3)-.5)*1.5}}
  // ── Réservoirs : un par athlète, un vide et brisé.
  const tanks=[],spots=[-17,-14.2,-11.4,-8.6,-5.8,5.8,8.6,11.4,14.2,17];
  const TM=mesher();
  spots.forEach((x,i)=>{
   const z=-11.6+.5*(i%2),n=i<1?-1:i-1,h=3.5;for(const [y,k,r] of [[0,.7,1.02],[h,.6,1]]){for(let j=0;j<8;j++){const a=j*TAU/8,b=a+TAU/8,p=(q,v)=>[x+cos(q)*r,v,z+sin(q)*r];TM.face(j%2?STEEL:'#2c4b5a',p(a,y),p(b,y),p(b,y+k),p(a,y+k));TM.face('#33586a',p(a,y+k),p(b,y+k),[x,y+k,z],[x,y+k,z])}}
   const color=n<0?new T.Color('#24505a'):chimeraNine[n].clone(),wall=[];for(let j=0;j<10;j++){const a=PI*j/10,b=a+PI/10,p=(q,y)=>[x+cos(q)*.86,y,z+sin(q)*.86],top=n<0?1+1.4*rand(j+5):h;wall.push([p(a,.7),p(b,.7),p(b,top)],[p(b,top),p(a,n<0?top*.7:top),p(a,.7)])}
   const glass=see(color,n<0?.3:.24);root.add(sheet(wall,glass,'Réservoir'));if(n<0)return;
   const spark=add(sheet(starShape(.62),new T.MeshBasicMaterial({color:color.clone().lerp(new T.Color('#fff'),.35),toneMapped:false,side:T.DoubleSide}),'Spark '+n),x,2.1,z+.1),halo=add(new T.Mesh(new T.PlaneGeometry(3.4,4.6),glowing(color,{opacity:.55})),x,2.1,z-.3),split=lines(9,'#f4fffd');
   split.m.position.set(x,0,z);root.add(split.m);let a=PI*.5,y=2.6;for(let j=0;j<9;j++){const na=a+(rand(n*11+j)-.5)*.9,ny=y+(rand(n*7+j)-.62)*.7;split.seg(cos(a)*.88,y,sin(a)*.88,cos(na)*.88,clamp(ny,.8,3.4),sin(na)*.88);if(j===4){a=PI*.5;y=2.6}else{a=na;y=clamp(ny,.8,3.4)}}split.done();split.m.visible=false;
   tanks.push({spark,halo,glass,split,x,z,n});
  });
  root.add(TM.mesh('Socles'));
  // ── Écrans : une même image défaillante, un tracé cardiaque qui s'emballe.
  const cv=document.createElement('canvas');cv.width=128;cv.height=72;const pen=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=tex.magFilter=T.NearestFilter;
  const SM=mesher(),screens=[[-6.6,8.3,-9,3,-.06],[7.1,9,-9.2,2.6,.08],[-16.4,9.6,-9.4,2.8,.05],[15.6,9.4,-9.3,3.2,-.04]].map(([x,y,z,w,tilt])=>{
   SM.block(DEEP,x,y+w*.31,z-.06,w+.3,w*.6+.12,.3,STEEL,DARK);SM.block(DARK,x,20,z-.3,.14,20-y-w*.3,.14);const m=add(new T.Mesh(new T.PlaneGeometry(w,w*.56),new T.MeshBasicMaterial({map:tex,toneMapped:false})),x,y,z);m.rotation.z=tilt*.4;return m});
  root.add(SM.mesh('Bras des écrans'));
  // ── Câbles arrachés, gyrophares, vapeur.
  const cables=[[-5.4,-4.6,7.2],[5.9,-4.4,6.9],[-9.7,-5.6,8.2],[10.6,-5.2,8.8],[-2.6,-10,9.3],[14.4,-6,7.6],[-14.8,-6,7]].map(([x,z,y],i)=>{
   const g=new T.Group(),K=mesher(),n=9,L=19-y;let px=0,py=0;for(let j=1;j<=n;j++){const u=j/n,qx=.9*sin(u*3+i*2)*u,qy=-L*u;for(const [a,b] of [[-.07,.07]])K.face(j%2?'#1c1020':'#2c1626',[px+a,py,0],[px+b,py,0],[qx+b,qy,0],[qx+a,qy,0]);px=qx;py=qy}
   K.block('#3a4c5a',px,py,.12,.42,.62,.24,'#4c6272','#22323e');g.add(K.mesh('Câble'));const tip=sheet([[[px-.21,py-.44,.14],[px+.21,py-.44,.14],[px+.21,py-.34,.14]],[[px+.21,py-.34,.14],[px-.21,py-.34,.14],[px-.21,py-.44,.14]]],new T.MeshBasicMaterial({color:RED,toneMapped:false}),'Prise');g.add(tip);return add(g,x,19,z)});
  const lamps=[[-8.4,11.4,-8.6],[8.4,11.4,-8.6],[-edge-5.6,10.2,-8],[edge+5.6,10.2,-8]].map(([x,y,z],i)=>{const m=add(new T.Mesh(new T.PlaneGeometry(4.6,4.6),glowing('#ff2a24')),x,y,z+.3),b=add(new T.Mesh(new T.OctahedronGeometry(.3,0),new T.MeshBasicMaterial({color:RED,toneMapped:false})),x,y,z);
   const ray=add(sheet([[[0,0,0],[7,-1.6,0],[7,1.6,0]],[[0,0,0],[-7,1.6,0],[-7,-1.6,0]]],see('#ff3a2a',.1,{blending:T.AdditiveBlending,fog:false}),'Faisceau'),x,y,z);return {m,b,ray,i}});
  const steam=Array.from({length:14},(_,i)=>{const back=i%3,m=add(new T.Mesh(new T.PlaneGeometry(9+4*rand(i),2.6+1.6*rand(i+2)),see(i%4?'#3f9f9a':'#7ad8d0',.2,{map:soft,fog:false})),0,back?.7:-1.7,back?-4.4-1.6*(i%4):2.2);m.userData={x:(rand(i+4)-.5)*2*(edge+7),v:.25+.4*rand(i+6),y:m.position.y};return m});
  // ── Noyau du laboratoire, sur la coiffe : il bat avec lui.
  const heart=add(sheet(starShape(1.25),new T.MeshBasicMaterial({color:GLASS,toneMapped:false,side:T.DoubleSide}),'Noyau du laboratoire'),CX,HIGH+2,CZ+R+.72),halo=add(new T.Mesh(new T.PlaneGeometry(6,6),glowing(GLASS,{opacity:.7})),CX,HIGH+2,CZ+R+.7);
  // ── Surcharge : fragments qui flottent, éclairs au fond.
  const bits=new T.InstancedMesh(new T.TetrahedronGeometry(.3,0),new T.MeshBasicMaterial({color:'#4fd8c8',toneMapped:false}),46);bits.name='Fragments';bits.frustumCulled=false;root.add(bits);
  const storm=lines(48,'#ffd0dc'),m4=new T.Matrix4(),q4=new T.Quaternion(),e4=new T.Euler(),v4=new T.Vector3(),s4=new T.Vector3(),cool=new T.Color(GLASS),hotC=new T.Color('#ff2a34'),tmp=new T.Color();storm.m.renderOrder=-1;root.add(storm.m);
  let drawn=-1;
  const stage={root,pano,fog:0x0f3f45,sky:['#04121a','#0a2c33'],flick:1,heat:0,cap:null,update(t,g){
   const p=g?.ps.find(p=>p.id===BOSS),want=stage.force??((g?.boss?.phase||p?.chimera?.phase)>1?1:0);stage.heat+=(want-stage.heat)*(stage.force!=null?1:.035);if(want===0&&!g?.boss)stage.heat=want;
   const h=stage.heat,cap=stage.cap,beat=max(0,sin(t*(2.2+3.4*h)))**6+.6*max(0,sin(t*(2.2+3.4*h)-.7))**8,n=floor(t*11);
   // L'éclairage vacille par à-coups, jamais jusqu'au noir : les combattants restent lisibles.
   stage.flick=h>.3&&rand(n)<.16?mix(1,.7,h):1;stage.cap=null;
   whole.visible=!!cap;shards.visible=!cap;
   if(cap){water.opacity=.2+.06*beat;cracks.n=0;for(const [at,a,y,b,z] of veins)if(at<cap.crack)cracks.seg(...front(a,y,R+.03),...front(b,z,R+.03));cracks.done()}
   bathMat.color.set(cap?'#1a9c92':'#1b9a90').lerp(hotC,.42*h).multiplyScalar((cap?.42:.36)+.08*beat);shine.material.color.set('#1c8f86').lerp(hotC,.6*h);shine.material.opacity=(cap?.22:.34)+.14*beat;
   tmp.copy(cool).lerp(hotC,h);heart.material.color.copy(tmp).lerp(new T.Color('#fff'),.25+.4*beat);halo.material.color.copy(tmp);halo.material.opacity=.4+.5*beat;heart.scale.setScalar(1+.12*beat+(h>.5&&rand(n+3)<.2?.15:0));
   for(const o of tanks){const j=h>.4&&rand(n+o.n*7)<.3?.45:1;o.spark.position.y=2.1+.16*sin(t*1.3+o.n)+h*.25*sin(t*9+o.n*2);o.spark.rotation.z=.25*sin(t*.7+o.n*2)+h*t*2;o.spark.scale.setScalar((.85+.15*beat+.35*h)*j);o.halo.material.opacity=(.24+.08*sin(t*2+o.n)+.3*h)*j;o.split.m.visible=h>.25}
   for(const [i,s] of screens.entries())s.visible=rand(floor(t*(3+4*h))+i*17)>.1+.12*h;
   if(n!==drawn){drawn=n;const red=h>.5;pen.fillStyle=red?'#2a0710':'#04211f';pen.fillRect(0,0,128,72);pen.strokeStyle=pen.fillStyle=red?'#ff4a50':'#4affe0';pen.lineWidth=2;pen.beginPath();for(let x=0;x<=128;x+=4){const u=(x/128*3+n*.04*(1+h))%1,y=38-(u>.4&&u<.46?26:u>=.46&&u<.52?-14:0)*(1-.3*rand(x+n))-h*8*(rand(x*3+n)-.5);pen.lineTo(x,y)}pen.stroke();
    for(let i=0;i<5;i++)pen.fillRect(6,6+i*4,10+30*rand(i+floor(n/6)),2);if(rand(n+1)<.3+.3*h){const y=floor(rand(n+2)*60);pen.drawImage(cv,0,y,128,9,(rand(n)-.5)*40,y,128,9)}tex.needsUpdate=true}
   cables.forEach((o,i)=>{o.rotation.z=(.02+.03*h)*sin(t*(.8+.1*i)+i*2)});
   for(const o of lamps){const a=t*2.1+o.i*1.7,k=.5+.5*sin(a);o.m.material.opacity=.22+.45*k*(.7+.5*h);o.ray.rotation.y=a;o.ray.material.opacity=.05+.09*k+.05*h}
   for(const [i,o] of steam.entries()){const D=o.userData,w=edge+10;o.position.x=((D.x+t*D.v+w)%(2*w)+2*w)%(2*w)-w;o.position.y=D.y+.15*sin(t*.5+i);o.material.opacity=(.13+.07*sin(t*.4+i*2))*clamp((w-abs(o.position.x))/4,0,1)}
   bits.visible=h>.05;if(bits.visible){for(let i=0;i<46;i++){const u=(rand(i)+t*(.03+.04*rand(i+2)))%1,z=-3.2-6*rand(i+5);v4.set((rand(i+7)-.5)*2*(edge+4),mix(-.4,11,u),z);e4.set(t*rand(i)+i,t*.8*rand(i+3),i);q4.setFromEuler(e4);const s=(.35+1.1*rand(i+9))*h*sin(PI*min(1,u*1.05));s4.set(s,s,s);bits.setMatrixAt(i,m4.compose(v4,q4,s4))}bits.instanceMatrix.needsUpdate=true}
   storm.n=0;storm.m.visible=h>.5&&rand(n+5)<.42;if(storm.m.visible)for(let k=0;k<3;k++){let x=(rand(n+k*3)-.5)*30,y=17;for(let j=0;j<14;j++){const nx=x+(rand(n*3+k*17+j)-.5)*1.7,ny=y-1.1;storm.seg(x,y,-12.6,nx,ny,-12.6);x=nx;y=ny}}storm.done();
  }};
  return stage;
 }
 window.makeArena=(id,map)=>stageDefs[id].look==='omega'?lab(makeMap(id,map.size)):arena(id,map);
})();
