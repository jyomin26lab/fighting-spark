'use strict';
// Cinématiques d'ultime. Quand un ultime touche, le duel passe hors champ : la prise s'achève en coulisse (mêmes pas, mêmes commandes),
// le coup final est mis de côté, et la cinématique joue sur sa propre horloge avec une caméra en perspective libre.
// À la fin, le coup final est rendu au jeu tel quel : ni les dégâts, ni la trajectoire, ni le ralenti n'en dépendent.
const film=(()=>{
 const {PI,sin,cos,min,max,abs,floor,hypot,atan2}=Math,TAU=PI*2;
 const lens=new THREE.PerspectiveCamera(50,16/9,.1,400);
 const mix=(a,b,u)=>a+(b-a)*u,mix3=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
 const io=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2,out=u=>1-(1-u)**3,into=u=>u*u*u,span=(t,a,b)=>clamp((t-a)/(b-a),0,1);
 const rand=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)};
 let seq=null;
 // ── Outils de mise en scène. Repère : l'attaquant regarde +x, le sol est en y = 0, la caméra vient plutôt de +z.
 const eye=new THREE.Vector3(),va=new THREE.Vector3(),vb=new THREE.Vector3(),used=new Set(),props=new Map();
 let quad,stone,M,F;
 function view(from,to,fov=55,roll=0){
  const k=cfg.shake?F.shake:0;
  lens.fov=fov;lens.position.set(from[0]+sin(F.T*2.9)*k,from[1]+sin(F.T*3.7+1)*k,from[2]);lens.lookAt(to[0]+sin(F.T*2.9)*k*.6,to[1],to[2]);
  if(roll)lens.rotateZ(roll);lens.updateProjectionMatrix();lens.updateMatrixWorld();eye.copy(lens.position);
 }
 // near : décale l'effet vers l'objectif (ou derrière sa cible si négatif).
 function fx(mode,x,y,z,w,h,pal,t=0,o={}){
  const n=o.near||0,d=n?hypot(eye.x-x,eye.y-y,eye.z-z)||1:1;
  quad(mode,x+(eye.x-x)/d*n,y+(eye.y-y)/d*n,z+(eye.z-z)/d*n,w,h,pal,t,o);
 }
 // Trait entre deux points de l'espace : ramené à une même profondeur, il relie exactement leurs positions à l'image.
 function line(mode,a,b,w,pal,t=0,o={}){
  va.set(...a).applyMatrix4(lens.matrixWorldInverse);vb.set(...b).applyMatrix4(lens.matrixWorldInverse);
  if(va.z>-.2||vb.z>-.2)return;
  const z=(va.z+vb.z)/2;va.multiplyScalar(z/va.z);vb.multiplyScalar(z/vb.z);
  const dx=vb.x-va.x,dy=vb.y-va.y,d=hypot(dx,dy);va.add(vb).multiplyScalar(.5).applyMatrix4(lens.matrixWorld);
  quad(mode,va.x,va.y,va.z,d+(mode===M.SEG?w:0),w,pal,t,{rot:atan2(dy,dx),...o});
 }
 function bolt(a,b,w,pal,seed,n=6){
  const pts=[];for(let i=0;i<=n;i++){const k=i&&i<n?hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*.13:0;pts.push(a.map((v,j)=>mix(v,b[j],i/n)+(j<2?(rand(seed*7+i*3+j)-.5)*2*k:0)))}
  for(const [layer,k] of [[0,2.8],[3,1.7],[2,.7]])for(let i=0;i<n;i++)line(M.SEG,pts[i],pts[i+1],w*k*(1-.5*i/n),pal,0,{extra:layer});
 }
 // Lignes de vitesse en volume autour d'un point, dans la direction (dx,dy,dz).
 function rush(c,dir,count,r,len,pal,speed=1){
  for(let i=0;i<count;i++){
   const a=TAU*rand(i),q=r*(.55+rand(i+50)),u=((rand(i+90)+F.T*.045*speed)%1-.5)*len*2,side=abs(dir[1])>.7?[cos(a)*q,0,sin(a)*q]:[0,cos(a)*q,sin(a)*q],p=c.map((v,j)=>v+side[j]+dir[j]*u);
   line(M.STREAK,p,p.map((v,j)=>v+dir[j]*len*(.25+.3*rand(i+7))),.05+.1*rand(i+3),pal,.1,{seed:i});
  }
 }
 function burst(x,y,z,s,q,pal,o={}){
  if(q<0||q>=1)return;
  // L'explosion se dessine derrière les corps, seul son cœur passe devant : les silhouettes restent lisibles.
  fx(M.BURST,x,y,z,s*1.25,s*1.25,pal,q,{seed:3,near:-1.1,...o});fx(M.RING,x,y,z,s*1.7,s*1.7,pal,q,{near:-.9,...o});fx(M.BURST,x,y,z,s*.36,s*.36,pal,q,{seed:5,near:.5,...o});
  for(let i=0;i<14;i++){const a=TAU*rand(i+20),d=s*(.3+out(q)*(.4+.7*rand(i)));fx(M.SHARD,x+cos(a)*d,y+sin(a)*d,z,s*.34*(1-q),s*.09*(1-q),pal,0,{rot:a,near:.4,...o})}
 }
 const shade=(x,z=0,s=1.5)=>fx(M.GLOW,x,.02,z,s,-s,F.pal,0,{extra:2,alpha:.95});
 const word=(from,n,text,x,y,size,angle=0)=>{if(F.t>=from&&F.t<from+n)F.words.push([F.t-from,n,text,x,y,size,angle])};
 const hit=(at,amp,n=12)=>{if(F.t>=at&&F.t<at+n)F.shake=max(F.shake,amp*(1-(F.t-at)/n))};
 // Voile plein écran : éclat clair, ou fondu sombre si « Flashs réduits ».
 const flash=(at,n=5,k=1)=>{if(F.t>=at&&F.t<at+n)F.flash=max(F.flash,k*(1-(F.t-at)/n))};
 const black=k=>{F.black=max(F.black,k)};
 const mood=e=>{F.e=e};
 function prop(name,make){if(!props.has(name)){const o=make();world.add(o.root||o);props.set(name,o)}const o=props.get(name);(o.root||o).visible=true;return o}
 // Un corps : key + t rejouent un coup du jeu au pas voulu, hold une prise, anim une attitude. Les rotations tournent autour du bassin.
 function body(i,{key,t=0,hold,anim,x=0,y=0,z=0,s=1,turn=0,roll=0,pitch=0,glow=0,...more}={}){
  const g=game,id=g.ids[i],p={...player(id,i),face:1,x,y,ground:!y,...more};
  if(key){const m=books[id][key];p.act={key,t,m,charge:0,...more.act}}
  if(hold!=null)p.hold={key:'ult',n:hold,m:books[id].ult,dir:0,x:0,y:0};
  Duel.prototype.pose.call({clock:F.T,shown:a=>a.t,gesture:Duel.prototype.gesture},p);
  if(anim)p.anim=anim;if(more.phase!=null)p.phase=p.gesture=more.phase;if(more.contact!=null)p.contact=more.contact;
  const o=actor(p,F.T/60,x,y,s,i===1&&g.ids[0]===id,turn),r=o.root,h=1.1*s;
  // Même ordre que l'orbite : on tourne d'abord sur soi (y), puis on bascule vers l'image.
  r.rotation.order='ZXY';r.rotation.set(pitch,turn,roll);r.position.set(x,y,z);
  if(roll||pitch){va.set(0,h,0).applyEuler(r.rotation);r.position.set(x-va.x,y+h-va.y,z-va.z)}
  o.glow(vfx.palettes[F.pal][2],glow);used.add(o);return p;
 }
 const me=o=>body(F.by,o),foe=o=>body(1-F.by,{face:-1,...o}),hurt=(o={})=>foe({stun:20,vx:.3,...o});
 // Cible tenue par la prise d'ultime de l'attaquant (mêmes poses que dans le duel).
 const caught=(s,o={})=>foe({held:true,heldBy:F.id,heldKey:'ult',heldPhase:s,...o});
 const contact=(id,key)=>books[id][key].prep+1;

 // ── Les neuf cinématiques : plans [durée en pas, fonction], et sons [pas, prise ElevenLabs, volume, vitesse].
 const reels=[
 {// Naël : il décolle d'un terrain suspendu dans l'orage et dunke l'adversaire à travers l'anneau.
  cues:[[0,'cine_entree',.8],[6,'foudre_appel',.6,.8],[34,'saut',.9,.7],[36,'ko_depart',.9],[60,'eclair_ciel',.6],[82,'regard',.9],[108,'souffle_lourd',.9,.6],[126,'panier',1],[126,'foudre_ultime',1],[127,'ko_choc',.9]],
  shots:[
   [36,t=>{const u=out(t/36);mood(rand(floor(t/5))*.5);view(mix3([5.2,.55,2.5],[4.1,.4,2],u),[.4,1.5,0],mix(60,46,u),-.06);
    me({key:'heavyU',t:4,act:{charging:true,charge:t*1.6},glow:.6,x:-.4});hurt({x:2.9,z:.4,vx:.1});shade(-.4);shade(2.9,.4);
    fx(M.AURA,-.4,1.7,0,3,4.4,0,0,{near:-.8});for(let i=0;i<4;i++){const s=floor(t/4)*9+i,a=TAU*rand(s);bolt([-.4+cos(a)*.4,1.1+sin(a)*.6,.3],[-.4+cos(a)*1.9,1.2+sin(a)*1.6,.6],.035,0,s,4)}
    word(6,28,'バリバリバリ',420,230,84,-.12)}],
   [46,t=>{const u=t/46,y=mix(0,13,out(u));mood(t%16<3?.8:0);view([1.9+cos(u*2.4)*1.6,y-1.3,2.9+sin(u*2.4)*.7],[.35,y+1.5,0],74,mix(-.32,.22,u));
    me({key:'ult',t:mix(8,19,u),y,glow:.7});caught(.1,{x:1.25,y:y-.55,z:-.35,roll:mix(-.3,.5,u)});rush([0,y+1,0],[0,-1,0],34,3.6,9,0,1.6);
    for(let i=0;i<3;i++){const s=floor((t+i*5)/14)*3+i;if((t+i*5)%14<9)bolt([-9+rand(s)*18,y+13,-8],[-7+rand(s+3)*14,y-9,-8],.2,0,s,9)}
    if(t<14){fx(M.RING,0,.1,0,9,-9,0,t/14);burst(0,.6,0,5,t/14,0)}}],
   [26,t=>{const u=t/26,y=13.2+.25*sin(u*PI);mood(.15);view(mix3([3.6,18.4,3.3],[2.9,17.7,2.7],out(u)),[.35,14.3,0],64,mix(.42,.25,u));
    me({key:'ult',t:20,y,glow:.8});caught(.2,{x:1.1,y:y-1.7,z:-.2,roll:-.7});fx(M.STAR,-.1,y+2.75,0,3.4*out(u),3.4*out(u),0,0,{near:-.7,rot:t*.03,extra:1});
    word(4,24,'雷',1210,300,300,.08)}],
   [40,t=>{const f=into(span(t,0,18)),y=mix(8.5,.1,f),land=t>=18;hit(18,.35,18);flash(18,7);mood(land?1-span(t,18,34):.2);
    view([mix(3.4,2.7,f),mix(.25,.5,f),mix(4.8,3.9,f)],[.4,mix(5.4,1.6,f),0],mix(84,70,f),mix(.12,-.05,f));
    hoop(.7,3.2,t);me({hold:land?27:9+t,y,glow:.8});caught(land?1:.6,{x:.85,y:max(.05,y-.3),z:.1});shade(.5,0,2.4*f);
    if(!land)rush([.4,y+3,0],[0,1,0],16,1.6,5,0,2);
    else{const q=(t-18)/20;bolt([.6,17,-.4],[.6,0,-.4],.5*(1-q*.7),0,floor(t/3),11);bolt([-3,15,-3],[.4,.2,-.6],.2,0,floor(t/3)+20,10);burst(.8,.7,.2,6,q,0);fx(M.CRACK,.6,.04,0,9,-3,0,q*.6);fx(M.RING,.6,.05,0,16,-16,0,q);rubble(.6,.2,7,t-18,7)}
    word(19,21,'ドガァン!!',1090,250,170,-.1)}]]},
 {// Aya : l'estampe s'anime. Le tourbillon ramène la cible, la grande vague se lève, la projection la fait retomber.
  cues:[[0,'cine_entree',.8],[2,'eau_appel',.8,.7],[14,'profondeurs',.5],[44,'saisie',1],[46,'eau_choc',.6,.7],[84,'souffle_lourd',1,.6],[88,'eau_appel',.9,1.1],[118,'eau_ultime',1],[119,'lourd',1,.7],[120,'geyser',.8]],
  shots:[
   [44,t=>{const u=t/44,a=-1.1+u*u*8.4,r=mix(5,1.25,io(u));view([.01,mix(12.5,7.5,out(u)),mix(3.6,2.2,u)],[0,.4,0],58,mix(-.5,.45,io(u)));
    me({key:'specialD',t:5,turn:-a*.35,glow:.3});hurt({x:cos(a)*r,z:sin(a)*r,y:.05,turn:-a,vx:.4});shade(0);shade(cos(a)*r,sin(a)*r);
    fx(M.SPIRAL,0,.06,0,r*2.6+3,-(r*2.6+3),1,.1,{rot:-t*.05,alpha:.9});for(let i=0;i<9;i++){const b=a-.16-i*.12,q=r+.15*sin(i*3+t);fx(M.ORB,cos(b)*q,.25+.3*rand(i+t),sin(b)*q,.34-i*.025,.34-i*.025,1)}
    word(8,34,'渦',1270,650,260,.1)}],
   [40,t=>{const u=t/40,e=out(u);mood(e);view(mix3([1.9,.45,4.6],[1.3,.35,3.7],e),[.35,1.75,0],mix(62,74,e),mix(0,.07,e));hit(2,.1);
    me({hold:3+u*5,glow:.35});caught(.06+.12*u,{x:.96,y:.12*u});shade(0);shade(1);burst(.7,1.3,.4,2.4,t/12,1);
    for(let i=0;i<16;i++){const c=(rand(i)+t*.02)%1;fx(M.ORB,-6+rand(i+9)*11,c*6,-3+rand(i+5)*4,.16+.16*rand(i),.2,1,0,{alpha:.9})}
    word(4,34,'ザザァァ…',1180,190,110,.06)}],
   [36,t=>{const u=io(t/36),s=mix(.2,.98,u),a=mix(.95,-.85,u);mood(1);view([.2+sin(a)*4.1,mix(.5,2.1,u),cos(a)*4.1],[.1,1.65,0],66,mix(.16,-.2,u));
    const side=mix(.96,-.96,s);me({hold:s*30,dir:-1,glow:.4});caught(s,{x:side,y:sin(PI*s)*1.45,heldDirection:-1});shade(0,0,2);
    for(let i=0;i<3;i++)fx(M.SLASH,0,1.5,0,4.4+i*.8,4.4+i*.8,1,.12+.3*u,{rot:PI*(.1-u)+i*.12,near:i-1.2,seed:i});
    for(let i=0;i<14;i++){const b=PI*(1-s)+.4-i*.12,q=2.1+.3*rand(i);fx(M.ORB,cos(b)*q*-1,1.2+sin(b)*q,.3-rand(i),.3-i*.016,.3-i*.016,1)}}],
   [38,t=>{const u=t/38,q=span(t,0,30);mood(1-into(u));flash(0,6);hit(0,.4,20);view(mix3([-3.6,.6,4.4],[-4.2,1.1,5.6],out(u)),[-.7,1.9,0],70,mix(-.12,0,out(u)));
    me({key:'throw',t:0,hold:29,face:1,x:.4});caught(1,{x:-1.3,y:.05+out(q)*.5,roll:2.2+q*2,heldDirection:-1});
    for(let i=0;i<7;i++){const x=-1.3+(i-3)*1.15,h=(10-abs(i-3)*1.6)*sin(min(1,q*1.6+.12)*PI*.6);if(h>0)fx(M.BEAM,x,h/2-.2,-1.3-.2*abs(i-3),3.6,h,1,.05+q*.55,{seed:i})}
    fx(M.RING,-1.3,.08,0,18,-18,1,q);fx(M.RING,-1.3,.08,0,11,-11,1,min(1,q*1.3),{seed:2});burst(-1.3,1,.6,6,q,1);
    for(let i=0;i<30;i++){const a=PI*(.1+.8*rand(i)),v=9*(.5+rand(i+7)),y=v*sin(a)*q-11*q*q;if(y>-.2)fx(M.ORB,-1.3+cos(a)*v*q,y,rand(i+4)*3-1.2,.45*(1-q*.5),.5*(1-q*.5),1)}
    word(1,36,'ザッパァン!!',980,220,180,-.08)}]]},
 {// Téo : retourné sous les projecteurs, la caméra court avec le ballon-cyclone jusqu'au fond des filets.
  cues:[[0,'cine_entree',.8],[2,'foule',.5],[10,'vent_appel',.7,.8],[28,'saut',.9,.9],[52,'volee',1],[52,'ko_crac',.6],[54,'vent_ultime',1],[110,'lourd',1,.8],[111,'ko_choc',.8],[122,'but',1],[122,'filet',.9]],
  shots:[
   [30,t=>{const u=t/30,x=mix(-7.5,-1.3,u);mood(1);view(mix3([1.7,.2,1.6],[1.25,.16,1.3],out(u)),[-.25,.62,0],80,.05);
    ball(2,0,.23+.12*u,0,1.25,t*.5);me({anim:'run',travelled:t*.24,x,vx:.3,glow:.3,ball:{}});shade(x);shade(0,0,.8);
    for(let i=0;i<12;i++){const c=(t*.04+rand(i))%1,a=TAU*rand(i+4)+c*3,d=1.7*(1-c);fx(M.SHARD,cos(a)*d,.35+abs(sin(a))*d,.2,.4,.1,2,0,{rot:a+PI,alpha:min(1,c*5)})}fx(M.SPIRAL,0,.04,0,2.6,-2.6,2,.15);
    word(8,22,'ゴゴゴ',1230,240,120,.1)}],
   [36,t=>{const u=t/36,k=span(t,0,22),y=mix(.6,2.9,out(k)),n=mix(2,contact(2,'airB')+3,t<22?into(k):1);mood(1);hit(22,.3);flash(22,4,.8);
    view([mix(2.2,1.5,u),mix(.35,1.5,out(k)),mix(3.7,2.9,out(u))],[.45,y+1.15,0],72,mix(-.5,.18,io(u)));
    me({key:'airB',t:n,face:-1,y,roll:mix(-.4,1.15,out(k)),glow:.6,ball:{}});ball(2,t<22?.5+1.1*k:1.6+(t-22)*1.1,t<22?y+mix(3.4,1.75,k):y+1.75,.15,1.4,t*.4);
    fx(M.TORNADO,.2,y+1,0,4,6.5,2,.12,{near:-1.6,alpha:.7});if(t>=22){burst(1.5,y+1.7,.3,4.6,(t-22)/14,2);rush([4,y+1.7,0],[1,0,0],18,1.4,7,2,2)}
    word(22,14,'ズバァッ!!',480,240,170,-.1)}],
   [44,t=>{const u=t/44,x=mix(2,37,u*u*.35+u*.65),y=2.1-.7*u;mood(1);view([x-mix(3.1,2.2,u),y+.75+.2*sin(t*.5),mix(1.5,.7,u)],[x+5,y-.1,0],88,.16*sin(t*.16));
    ball(2,x,y,0,1.7,t*.9);hurt({x:40,y:0,guard:false,vx:.1});shade(x,0,1.4);shade(40);
    for(let i=0;i<5;i++){const a=t*.55+i*TAU/5;for(let j=0;j<7;j++){const b=a-j*.42,q=.55+j*.16,p=[x-.25-j*.42,y+cos(b)*q,sin(b)*q],c=b-.42,q2=q+.16;line(M.SEG,[x-.67-j*.42,y+cos(c)*q2,sin(c)*q2],p,.15-j*.017,2,0,{extra:j<3?3:0});line(M.SEG,[x-.67-j*.42,y+cos(c)*q2,sin(c)*q2],p,.06-j*.007,2,0,{extra:2})}}fx(M.RING,x-.4,y,0,2.6,2.6,2,.3+(t%8)/16);
    rush([x+3,y+.4,0],[-1,0,0],30,3.2,10,2,2.4);for(let i=0;i<4;i++)fx(M.SMOKE,x-1.2-i*.9,.25,.3-i*.2,1.2+i*.5,.8+i*.3,10,.2+i*.15,{seed:i+floor(t/3)})}],
   [40,t=>{const u=t/40,q=span(t,0,12),x=mix(40,46.6,out(q)),bulge=out(span(t,9,16))*(1-.35*span(t,16,40));mood(1);hit(0,.3,8);hit(12,.45,18);flash(12,6);
    view(mix3([40.2,1.1,6.2],[41.3,.9,7],out(u)),[mix(41,45,out(q)),1.8,0],66,mix(.1,-.06,u));
    hurt({x,y:.7,roll:-.7,vx:.8});ball(2,x-.55,1.85,.1,1.7,t*.6);goal(47,bulge);if(t<12)rush([42,1.6,0],[1,0,0],20,1.6,6,2,3);burst(x-.3,1.8,.4,5,t/10,2);if(t>=12){burst(46.8,1.9,.2,7.5,(t-12)/22,2);for(let i=0;i<34;i++){const c=(t-12)/28,a=TAU*rand(i);fx(M.SHARD,46+cos(a)*7*c*rand(i+3),2+sin(a)*5*c+2*c-5*c*c,2*rand(i+9)-1,.34,.13,i%2?2:0,0,{rot:t*.2+i})}}
    word(13,26,'ゴォォル!!',560,230,190,-.08)}]]},
 {// Malo : charge de face avec la montagne aux trousses, trois murs, puis l'avalanche.
  cues:[[0,'cine_entree',.8],[0,'roche_appel',.9,.7],[4,'seisme',.7,.8],[40,'saisie',.8,.7],[52,'mur_brise',.8,1.1],[64,'mur_brise',.9,1],[76,'mur_brise',1,.85],[90,'souffle_lourd',1,.5],[106,'lourd',1,.6],[107,'roche_ultime',1],[108,'ko_choc',1,.8]],
  shots:[
   [40,t=>{const u=t/40,x=mix(-13,.2,u*u*.4+u*.6);mood(.35+.3*u);hit(0,.05+.1*u,99);view([3.7,.45,.9],[mix(-6,0,u),1.5,-.25],mix(40,68,u),-.09);
    me({key:'ult',t:contact(3,'ult')+t%9,x,glow:.35,vx:.3});hurt({x:1.5,z:-1.15,vx:0});shade(x,0,2.4);
    for(let i=0;i<42;i++){const z=(rand(i)-.5)*13,d=2.4+rand(i+5)*7,r=.35+rand(i+8)*1.5;stone(x-d,abs(sin(t*.16+i*2))*(1+r)+r*.4,z,r,t*.13+i,i)}
    for(let i=0;i<6;i++)fx(M.SMOKE,x-.6-i*.7,.5,(i%2?1:-1)*(.8+i*.3),2.4+i*.5,1.9+i*.4,3,.25+.08*i,{seed:i+floor(t/4)});
    word(5,34,'ドドドドド',420,210,130,-.1)}],
   [50,t=>{const x=mix(0,25,t/50),walls=[6.2,12.4,18.6];mood(.55);for(const w of walls)hit(floor((w-1.6)*2),.3,9);view([x+2.4,.8,mix(5.2,4.1,t/50)],[x+.9,1.5,0],70,.05*sin(t*.2));
    me({hold:4+t*.4,x,glow:.4});caught(.12+t*.012,{x:x+1.05,y:.2});shade(x,0,2.4);
    walls.forEach((w,j)=>{const a=(x+1.6-w)/.5;for(let i=0;i<24;i++){const gx=w+.5*(i%2),gy=.45+floor(i/6)*1.02,gz=(i%6-2.5)*1.02;if(a<0)stone(gx,gy,gz,.66,j+(i%4)*.05,i+j);else if(a<26){const v=1+2*rand(i+j);stone(gx+a*.24*v,max(.2,gy+a*.17*v-a*a*.012),gz*(1+a*.09),.62*(1-a/40),a*.2+i,i+j)}}
     if(a>=0&&a<12)burst(w,1.5,.6,5.5,a/12,3)});
    for(let i=0;i<5;i++)fx(M.SMOKE,x-1-i*.9,.4,.4-i*.2,1.6+i*.5,1.2+i*.3,3,.2+i*.13,{seed:i+floor(t/3)});rush([x,1.8,0],[-1,0,0],18,3.4,9,3,1.6)}],
   [50,t=>{const f=span(t,2,18),land=t>=18,y=sin(PI*min(1,.12+f*.88))*3.4*(1-into(f)*.2);mood(mix(.6,1.25,into(span(t,14,50))));hit(18,.55,24);flash(18,6);
    view([mix(3.6,4.4,f),.4,mix(5.6,4.6,f)],[.6,mix(3,1.4,f),0],72,mix(-.14,.08,f));
    me(land?{key:'throw',t:3,act:{releaseKey:'ult',releaseDirection:1},glow:.4}:{hold:14+f*14,y,glow:.5});caught(land?1:f,{x:1.25,y:land?.02:y+.5,roll:land?-1.35:-.4});shade(.6,0,2.8);
    if(land){const q=(t-18)/26;burst(1.3,.5,.4,7,q,3);fx(M.CRACK,1.1,.04,0,13,-5,3,q*.5);fx(M.RING,1.1,.05,0,17,-17,3,min(1,q));}
    // La montagne descend sur eux et finit par couvrir l'objectif.
    for(let i=0;i<54;i++){const a=t-14-rand(i)*16;if(a<0)continue;const x=-13+a*(.42+.3*rand(i+2)),r=.6+1.3*rand(i+6);stone(x,max(r*.6,9-a*.42+rand(i+4)*3)+abs(sin(a*.2+i))*.8,-5+rand(i+3)*8.5,r,a*.12+i,i)}
    word(19,30,'ズドォォン!!',960,220,190,-.07);black(into(span(t,43,50)))}]]},
 {// Yara : la roda s'enflamme, sept coups sous sept angles, puis la tornade.
  cues:[[0,'cine_entree',.8],[2,'berimbau',1],[8,'feu_appel',.9,.8],...[0,1,2,3,4,5,6].flatMap(i=>[[30+i*8,'enchaine',.8,1+i*.07],[30+i*8,'lourd',.6,1.2-i*.04],[31+i*8,'feu_choc',.45,1+.05*i]]),[86,'feu_ultime',.9,1.1],[122,'souffle_lourd',1,.7],[128,'final',1],[128,'feu_ultime',1,.8]],
  shots:[
   [30,t=>{const u=t/30;mood(out(u)*1.1);view([sin(u)*2,mix(10.5,7.2,out(u)),mix(5.5,4.4,u)],[0,.7,0],60,mix(.35,-.1,u));
    me({key:'specialD',t:6+t*.5,turn:t*.42,glow:.5});hurt({x:2.3,turn:.3});shade(0);shade(2.3);
    for(let i=0;i<26;i++){const a=i*TAU/26,on=span(u*1.6-i/26,0,.35);if(on)fx(M.AURA,cos(a)*4,1.1*on,sin(a)*4,1.5*on,2.6*on,4,0,{seed:i})}fx(M.SPIRAL,0,.05,0,6,-6,4,.2);word(6,24,'ボゥッ',330,250,150,-.12)}],
   [56,t=>{const n=min(6,floor(t/8)),v=t%8,key=['side','up','specialF','heavy','airF','heavyU','heavyD'][n],a=[.2,-1.05,.95,-.35,1.25,-.8,.1][n],low=[.5,.3,2.6,.4,1.4,.25,3.2][n];
    mood(1);hit(n*8,.16+.02*n,7);const d=mix(3.5,3,out(v/8)),lift=n>3&&n<6?.9:0;view([.6+sin(a)*d,low+lift*.6,cos(a)*d],[.65,1.35+lift*.8,0],64+n*2,[.1,-.2,.24,-.12,.3,-.28,.12][n]);
    me({key,t:contact(4,key)+min(2,v*.5),y:key==='airF'?lift:0,glow:.6});hurt({x:1.45,y:lift,roll:(n%2?.5:-.45)*(.5+v/16),z:.05});shade(0);shade(1.45);
    burst(1.05,1.45+lift,.5,2.6+n*.35,v/9,4);fx(M.SLASH,.6,1.4+lift*.7,.1,3.6+n*.25,3.6+n*.25,n>3?9:4,.2+v*.03,{rot:n*1.3,near:-.4,seed:n});
    for(let i=0;i<20;i++){const b=i*TAU/20;fx(M.AURA,cos(b)*4.4,1.2,sin(b)*4.4,1.7,3,n>3&&i%2?9:4,0,{seed:i})}
    word(n*8,7,['ダン','ダダン','バッ','ドッ','ダン','バァッ','ドン!'][n],n%2?1250:360,[230,640][n>>1&1],120+n*10,n%2?.12:-.12)}],
   [36,t=>{const u=t/36,y=out(u)*5.4,a=u*4.4;mood(1);view([sin(a)*4,mix(.4,2.6,u),cos(a)*4],[0,y+1.1,0],72,mix(-.1,.25,u));
    me({key:'specialU',t:contact(4,'specialU')+2,y,turn:t*.85,roll:.2*sin(t*.5),glow:.8});caught((t%30)/30,{x:cos(t*.6)*1.3,z:sin(t*.6)*1.3,y:y+.3,turn:t*.4});
    for(let i=0;i<4;i++)fx(M.TORNADO,0,1.6+i*2.3,0,3.4+i*1.3,4.6,i%2?9:4,.05,{near:-1.8+i*.1,seed:i});
    for(let i=0;i<26;i++){const b=t*.3+i*.9,q=1+i*.11,h=(i*.37+t*.13)%9;fx(M.AURA,cos(b)*q,h,sin(b)*q,.9,1.7,i%3?4:9,0,{seed:i})}word(5,28,'轟',1220,320,300,.06)}],
   [34,t=>{const f=span(t,0,6),land=t>=6,q=(t-6)/26;mood(1);flash(6,7);hit(6,.45,22);view(mix3([-2.4,.35,3.7],[-3,.5,4.5],out(t/34)),[.8,1.7,0],72,mix(.25,.05,f));
    me({key:'heavy',t:contact(4,'heavy')+(land?2:-4+f*4),y:mix(3,0,into(f)),glow:.8});hurt({x:1.5,y:mix(2.6,.1,into(f)),roll:-.9*f,vx:.9});shade(0);shade(1.5);
    if(land){burst(1.4,1.3,.4,7.5,q,4);for(let s=-1;s<=1;s+=2)for(let i=0;i<9;i++){const b=.2+i*.17,r=1.4+i*.55*out(min(1,q*2.5));fx(M.AURA,.4+s*cos(b)*r*1.35,1.2+sin(b)*r*.95+q,-1.2,1.7,3.4*(1-q*.5),i%3===2?9:4,0,{rot:-s*(1.15-i*.12),seed:i,alpha:min(1,(1-q)*2)})}fx(M.RING,1,.05,0,15,-15,4,min(1,q))}
    word(7,26,'ドカァァン!!',1000,230,180,-.1)}]]},
 {// Lin : le coup a déjà porté. Silence, lune rouge ; il s'éloigne, et les cinq sceaux se ferment.
  duck:24,
  cues:[[0,'ko_crac',.9,.8],[4,'coeur',1],[52,'coeur',.8,.94],[62,'pas',.3,.7],[82,'sceau',.7,1.1],[88,'sceau',.75,1.05],[94,'sceau',.8,1],[100,'sceau',.85,.95],[106,'sceau',.95,.9],[122,'regard',1,.8],[132,'rupture',1],[132,'ko_choc',1,.7],[134,'ombre_ultime',.8]],
  shots:[
   [30,t=>{const u=t/30;flash(0,3,.9);view(mix3([1.5,1.75,1.75],[1.35,1.7,1.55],u),[.62,1.42,0],52,mix(.1,.06,u));
    me({key:'ult',t:contact(5,'ult')});hurt({x:1.12,vx:.1});shade(0);shade(1.1);if(t<10)fx(M.RING,.85,1.35,.3,1.2+t*.5,1.2+t*.5,5,.25+t*.07);
    fx(M.GLOW,.85,1.35,.3,1.6,1.6,5,0,{alpha:.6+.3*sin(t*.4)})}],
   [48,t=>{const u=t/48,x=mix(1.9,3.7,u);view(mix3([.6,.55,9.5],[1.5,.5,8.6],u),[1.1,2.25,0],50,0);
    me({anim:'run',travelled:u*2.6,x,vx:.04});hurt({x:-.7,vx:.1});shade(x,0,1.8);shade(-.7,0,1.8);fx(M.RING,x,.03,0,3,-1.6,5,.3+(t%24)/40,{alpha:.7});}],
   [36,t=>{const u=t/36;for(let i=0;i<5;i++)hit(4+i*6,.05,4);view(mix3([-2.9,1.5,2.3],[-2.2,1.55,1.9],out(u)),[-.4,1.3,0],58,mix(-.08,.08,u));
    hurt({x:-.7,vx:.1+.02*floor(t/6)});me({anim:'idle',x:2.8,z:-1.6});shade(-.7);shade(2.8,-1.6);
    [[-.7,1.95,.32],[-1.05,1.45,.4],[-.4,1.5,.45],[-.95,.85,.35],[-.45,.8,.4]].forEach(([x,y,z],i)=>{const a=t-4-i*6;if(a<0)return;const s=mix(2.4,.62,out(min(1,a/5)));fx(M.CIRCLE,x,y,z,s,s,5,0,{rot:a*.05*(i%2?1:-1),near:.35});if(a<8)fx(M.RING,x,y,z,1.8,1.8,5,a/8,{near:.3})});
    word(4+floor(max(0,t-4)/6)*6,6,['壱','弐','参','肆','伍'][min(4,floor(max(0,t-4)/6))],1290,300,240)}],
   [44,t=>{const cut=t>=18,q=(t-18)/26;mood(cut?out(min(1,q*6)):0);hit(18,.5,22);flash(18,4);view([mix(2.5,2.2,t/44),.75,mix(3.8,3.3,t/44)],[mix(1.4,.7,span(t,0,18)),1.5,-.3],56,cut?-.1:0);
    me({anim:cut?'win':'idle',x:2,z:.4});hurt({x:-1.1,z:-1,roll:cut?-.5*min(1,q*3):0,vx:cut?.9:.1,y:cut?.25:0});
    if(!cut){shade(2,.4);shade(-1.1,-1);fx(M.STAR,2.15,1.35,.8,1.6*span(t,8,17),1.6*span(t,8,17),5,0,{rot:t*.05,extra:1})}
    else{for(let i=0;i<9;i++){const a=i*2.4+.4,l=3+4*rand(i),g=out(min(1,q*5-i*.12));if(g>0)line(M.SEG,[-1.1-cos(a)*l,1.2-sin(a)*l,-.6],[-1.1-cos(a)*l+cos(a)*2*l*g,1.2-sin(a)*l+sin(a)*2*l*g,-.6],.16*(1-q*.7),5,0,{extra:i%3?2:0})}burst(-1.1,1.3,-.5,6.5,q,5)}
    word(2,14,'…破。',1240,640,130);word(19,25,'ドンッ!!',470,250,230,-.08)}]]},
 {// Arun : le mandala s'ouvre, les six bras frappent, le tigre achève.
  cues:[[0,'cine_entree',.8],[2,'esprit_appel',.9,.8],[12,'esprit_choc',.5,1.2],[22,'esprit_choc',.6,1.1],[32,'esprit_ultime',.9],[46,'rafale',1],[60,'rafale',1,1.1],[74,'rafale',1,1.2],[100,'tigre',1],[122,'genou',1,.8],[123,'final',1],[123,'esprit_ultime',.8,.8]],
  shots:[
   [46,t=>{const u=t/46,arms=1+min(2,floor(t/12));mood(out(span(t,0,40))*.95);hit(12,.08,6);hit(24,.1,6);view([mix(.6,.15,u),mix(.35,.75,out(u)),mix(3.4,4.9,out(u))],[0,1.75,0],66,mix(.12,0,out(u)));
    me({anim:'poster',arms,turn:-1.2,glow:.5});shade(0,0,2);for(const k of [0,12,24])if(t>=k&&t<k+14)fx(M.RING,0,1.7,0,7,7,6,(t-k)/14,{near:-.8});
    for(let i=0;i<12;i++){const a=i*TAU/12+t*.02;fx(M.AURA,cos(a)*2.9,1.6+sin(a)*2.2,-.8,.8,1.7*out(u),6,0,{seed:i,alpha:.9})}word(28,18,'阿修羅',330,290,190,-.06)}],
   [50,t=>{const pov=t>=22&&t<36,u=t/50,punch=t%4;mood(.85);hit(floor(t/4)*4,.13,4);
    if(pov)view([2.05,1.6,.25],[0,1.55,0],92,.08*sin(t));else{const a=t<22?mix(.7,.25,t/22):mix(-.85,-.5,(t-36)/14);view([.6+sin(a)*3.3,1.1,cos(a)*3.3],[.65,1.5,0],66,t<22?-.1:.14)}
    me({hold:6+t,glow:.5});if(!pov){caught((t*.07)%1,{x:1.3+.08*rand(t),y:.15+.1*rand(t+4)});shade(1.3)}shade(0);
    for(let i=0;i<(pov?7:10);i++){const c=((t+i*2.3)%7)/7,s=i+floor((t+i*2.3)/7)*11,ty=1.5+(rand(s)-.5)*1.5,tz=(rand(s+2)-.5)*(pov?1.2:.9),sy=1.7+(rand(s+4)-.5)*3,sz=(rand(s+5)-.5)*2.4,to=pov?1.25:1.25,a=[mix(-1.1,to,c*.45),mix(sy,ty,c*.45),mix(sz,tz,c*.45)],b=[mix(-1.1,to,c),mix(sy,ty,c),mix(sz,tz,c)];
     line(M.STREAK,a,b,.42,6,c*.4,{seed:i});fx(M.ORB,...b,.42,.42,6);if(c>.8&&!pov)fx(M.BURST,to,ty,tz,1.5,1.5,6,.3+(c-.8)*2,{seed:s,near:.5})}
    word(0,22,'オラオラ',400,200,130,-.1);word(22,14,'ドドドド',800,190,170,.03);word(36,14,'ドガガガ',1190,220,150,.1)}],
   [48,t=>{const f=into(span(t,6,27)),land=t>=27,q=(t-27)/21,x=mix(-3.4,1.1,f);mood(land?1.05*out(min(1,q*4)):.34);hit(27,.5,20);hit(4,.12,10);flash(27,6);view(mix3([3.1,.5,5.2],[2.4,.7,4.6],f),[mix(-.6,1.6,f),1.75,0],70,mix(-.12,.1,f));
    me({key:'specialF',t:t<6?3:contact(6,'specialF')+min(2,f*2),arms:3,x,y:sin(PI*min(1,f))*.8+(land?.25:0),glow:.7});hurt({x:2.15,y:land?.4:0,roll:land?-.75*min(1,q*4):0,vx:land?1:.1});shade(x);shade(2.15);
    const s=mix(4.2,9.6,out(span(t,0,24)))*(land?1+q*.5:1);fx(M.TIGER,x+(land?1:.7),3,0,s,s,6,land?q*.9:0,{near:-1.6,alpha:land?1-q:1});
    if(land){burst(1.95,1.5,.4,7,q,6);for(let i=0;i<12;i++){const a=i*TAU/12,d=5.4*out(min(1,q*1.6));fx(M.AURA,1.9+cos(a)*d*.6,1.5+sin(a)*d*.6,.1,1.5,3*(1-q*.5),6,0,{rot:a-PI/2,seed:i,alpha:min(1,(1-q)*2)})}}else rush([x-1,1.7,0],[-1,0,0],16,2,6,6,2);
    word(2,22,'ガオォォ!!',1130,210,170,.08);word(28,20,'バキィィッ!!',930,230,180,-.08)}]]},
 {// Mako : une ombre immense passe, revient, et remonte.
  cues:[[0,'plongee',.9,.7],[0,'profondeurs',1],[20,'abysse_appel',.9,.8],[46,'abysse_appel',1,1.1],[60,'ko_depart',.7,.7],[96,'morsure',1],[97,'ko_choc',.8,.8],[106,'geyser',1,.8],[108,'abysse_ultime',1]],
  shots:[
   [46,t=>{const u=t/46;view(mix3([0,5.4,10.5],[.6,5.2,8.6],u),[0,mix(5.9,5.5,u),0],52,mix(-.05,.05,u));
    hurt({y:mix(6.4,4.4,u),roll:.5*sin(t*.06),pitch:.2,vx:.1});const o=prop('requin',makeShark);o.set(0,0,-99,1,.12);o.root.scale.setScalar(2.1);o.root.rotation.set(0,PI/2,0);o.root.rotation.order='ZXY';o.root.rotation.z=-PI/2;o.root.position.set(mix(-10,24,u),mix(4.6,6.2,u),-9);o.ink(1);
    for(let i=0;i<22;i++){const c=(rand(i)+t*.008*(1+rand(i+4)))%1,s=.1+.28*rand(i+2);fx(M.BUBBLE,(rand(i+6)-.5)*(i<8?1.6:13),2+c*8,(rand(i+8)-.5)*4,s,s,7,0,{seed:i})}word(14,30,'……ズズズ',1130,680,110,.04)}],
   [34,t=>{const u=t/34,f=into(u),x=mix(-20,-.9,f*.75+u*.25);hit(0,.03+.1*f,99);view([3.3,4.7,2.2],[mix(-9,-1,u),5.2,-.2],mix(46,74,f),mix(.1,-.12,u));
    shark(x,5,0,-PI/2,.18+.82*span(t,18,32),1.7);me({anim:'jump',x:x-4.4,y:6.6,roll:-.5,vx:.2,glow:.5});
    rush([x+2,5.2,0],[-1,0,0],22,3.2,12,7,1.4);for(let i=0;i<16;i++){const c=(rand(i)+t*.05)%1;fx(M.BUBBLE,x+2-c*9,5+(rand(i+3)-.5)*4,(rand(i+5)-.5)*4,.25+.3*rand(i),.25+.3*rand(i),7,0,{seed:i})}word(6,26,'ゴォォォ',400,210,140,-.08)}],
   [26,t=>{const u=t/26,f=into(span(t,0,17)),shut=span(t,15,18);hit(16,.4,10);view([.3,mix(-3,-1.6,u),2.1],[0,6,0],66,mix(.35,-.15,u));
    hurt({y:6.6,roll:1.5,pitch:1.1,vx:.2});shark(.1,mix(-8,5.4,f),.1,0,1-shut*.85,1.35);
    for(let i=0;i<18;i++){const c=(rand(i)+t*.04)%1;fx(M.BUBBLE,(rand(i+3)-.5)*5,c*11,(rand(i+5)-.5)*4,.3,.3,7,0,{seed:i})}F.jaws=t<11?0:out(span(t,11,16));black(span(t,17,19));word(16,10,'ガブゥッ!!',800,450,260,-.06)}],
   [44,t=>{const u=t/44,y=mix(-7,4.6,out(span(t,0,26)))-6*into(span(t,30,44))*.5,q=span(t,0,34);mood(1);hit(2,.35,24);view(mix3([3.4,.5,6.2],[4,.7,7.2],out(u)),[.2,mix(2.4,4,out(u)),0],72,mix(-.14,.04,out(u)));
    shark(0,y,0,.08*sin(t*.3)-.1,.32+.3*abs(sin(t*.45)),1.15,0);caught((t*.05)%1,{x:.1,y:y+.4,roll:1.4});me({hold:14,x:-1.6,y:y-1.9,glow:.4});
    for(let i=0;i<9;i++){const x=(i-4)*.95,h=(9-abs(i-4)*1.4)*sin(PI*min(1,q*.8+.14));if(h>0)fx(M.BEAM,x*1.3,h/2-.3,-1.9+.3*(i%3),3.4,h,7,.05+q*.6,{seed:i,near:-1})}
    fx(M.RING,0,.06,0,20,-20,7,q);fx(M.RING,0,.06,0,12,-12,7,min(1,q*1.3),{seed:4});
    for(let i=0;i<34;i++){const a=PI*(.08+.84*rand(i)),v=12*(.45+rand(i+7)),h=v*sin(a)*q-10*q*q;if(h>-.2)fx(M.ORB,cos(a)*v*q,h,rand(i+4)*5-2,.5*(1-q*.4),.56*(1-q*.4),7)}word(3,34,'ザバァァン!!',1010,700,170,-.06)}]]},
 {// Ewan : la cible sur le tee, un swing, et la balle traverse l'espace jusqu'au trou noir.
  cues:[[0,'cine_entree',.8],[0,'cosmos',.9],[6,'gravite_appel',.8,.8],[44,'souffle',.8,.6],[66,'swing',1],[66,'ko_crac',.7],[68,'ko_depart',1,.9],[92,'cosmos',.6,1.2],[126,'gravite_ultime',.9],[146,'implosion',1]],
  shots:[
   [42,t=>{const u=t/42;view(mix3([2.5,.42,1.9],[2.15,.36,1.6],out(u)),[.55,1.02,0],70,mix(.1,.03,u));
    me({hold:10+u*4,x:-.7,glow:.3});caught(.35,{x:1.15,y:.42+.03*sin(t*.2),s:.42,roll:t*.02});shade(-.7);shade(1.15,0,.9);line(M.SEG,[1.15,0,0],[1.15,.42,0],.07,8,0,{extra:2});
    fx(M.CIRCLE,1.15,.05,0,2.4,-2.4,8,0,{rot:t*.03,extra:min(1,u*2)});fx(M.CIRCLE,1.15,.85,0,1.7,1.7,8,0,{rot:-t*.03,near:-.4,extra:min(1,u*1.6)});
    for(let i=0;i<14;i++){const c=(rand(i)+t*.012)%1;stone((rand(i+3)-.4)*6,c*3.4,-.9-rand(i+5)*3,.05+.1*rand(i+8),t*.03+i,i)}word(8,32,'…静',1270,260,190)}],
   [38,t=>{const c=24,on=t>=c,n=t<14?mix(13,23,out(t/14)):mix(23,36,into(span(t,14,c)));hit(c,.4,12);flash(c,5);view(mix3([-3,.8,3.3],[-2.1,.6,2.9],out(t/38)),[mix(2.4,5,span(t,14,30)),mix(1.4,2.6,span(t,20,36)),-.3],mix(58,78,span(t,16,28)),mix(-.06,.12,span(t,14,28)));
    me(on?{key:'throw',t:min(12,(t-c)*.9),act:{releaseKey:'ult',releaseDirection:1},glow:.5}:{hold:min(35,n),glow:.4});const f=max(0,t-c);caught(.35,{x:1.15+f*1.5,y:.42+f*.42,s:.42,roll:-f*.7});shade(0);
    fx(M.HOLE,46,17,-6,9,9,8,0,{extra:2.4,rot:-.3});if(on){burst(1.2,.8,.2,4.6,(t-c)/13,8);line(M.STREAK,[1.2,.8,0],[1.15+f*1.5,.9+f*.42,0],.6,8,.1);fx(M.RING,1.2,.05,0,8,-8,8,min(1,f/12))}
    word(c,14,'カキィィン!!',440,220,170,-.12)}],
   [46,t=>{const u=t/46,x=mix(6,70,u),y=20+4*sin(u*PI),g=mix(4,30,into(u));mood(0);view([x-mix(2.7,2,u),y+mix(1.2,.2,u),mix(2.1,1.6,u)],[x+5,y+.8,-.4],80,mix(-.4,.5,io(u)));
    caught(.4,{x,y,roll:-t*.36,pitch:t*.13,s:.9});fx(M.HOLE,x+40,y+4,-8,g,g,8,0,{extra:2.2,rot:-.25,seed:2});
    for(let i=0;i<26;i++){const d=((rand(i)*60-u*110)%60+60)%60-6,a=TAU*rand(i+4),q=2.6+5*rand(i+2);stone(x+d,y+cos(a)*q,sin(a)*q,.25+.7*rand(i+7),t*.04+i,i)}
    fx(M.ORB,x+34-u*52,y+7,-14,9,9,1);fx(M.RING,x+34-u*52,y+7,-14,16,4,8,.35,{rot:.4,near:1});
    line(M.STREAK,[x-9,y-.3,0],[x-.2,y+1,0],1.7,8,.05);for(let i=0;i<4;i++)line(M.STREAK,[x-7,y+rand(i)*2,rand(i+2)*2-1],[x-.6,y+.4+rand(i+5),rand(i+6)-.5],.3,8,.1,{seed:i});rush([x+2,y+1,0],[-1,0,0],22,3.6,10,8,1.7)}],
   [42,t=>{const u=t/42,f=into(span(t,0,20)),a=u*9,r=mix(4.6,.1,f),gone=t>=21,q=(t-21)/24;mood(0);hit(21,.5,18);flash(21,7);view([mix(1.5,.6,u),21.4,mix(9.6,8.2,out(u))],[0,21.2,0],58,mix(.2,-.1,u));
    const s=gone?mix(8.4,.4,out(min(1,q*2.6))):8.4;fx(M.HOLE,0,21.2,0,s,s,8,gone?min(.9,q):0,{extra:2.1,rot:-.3,near:-1});
    if(!gone){caught(.4,{x:cos(a)*r,y:20.4+sin(a)*r*.55,z:.8,roll:-t*.5,s:mix(.95,.16,f)});for(let i=0;i<16;i++){const c=(rand(i)+t*.05)%1,b=TAU*rand(i+3)+c*4,d=8*(1-c);line(M.STREAK,[cos(b)*d,21.2+sin(b)*d*.7,.3],[cos(b+.18)*d*.84,21.2+sin(b+.18)*d*.6,.3],.18,8,0,{seed:i})}}
    else{burst(0,21.2,.5,11,q,8);for(let i=0;i<3;i++)fx(M.RING,0,21.2,0,9+i*7,(9+i*7)*(i===1?.3:1),8,min(1,q*(1.3-i*.2)),{seed:i,rot:i*.5})}
    word(22,20,'ギュオォォン!!',800,250,180,-.05)}]]}
 ];
 function ball(id,x,y,z,s,spin){const o=prop('ballon'+id,()=>makeBall(id));o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(spin*.3,spin*.5,-spin)}
 function shark(x,y,z,roll,open,s,turn=0){
  const o=prop('requin',makeShark);o.set(0,0,-99,1,open);o.ink(0);
  o.root.rotation.order='ZXY';o.root.rotation.set(0,turn,roll);o.root.scale.setScalar(s);o.root.position.set(x,y,z);
 }
 function hoop(x,y,t){
  const o=prop('anneau',()=>{
   const g=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.6,emissive:c,emissiveIntensity:.45}),rim=new THREE.Mesh(new THREE.TorusGeometry(.95,.07,6,16),mat(0xff7a1a));
   rim.rotation.x=PI/2;const board=new THREE.Mesh(new THREE.BoxGeometry(.12,1.9,3),mat(0xe9f0ff)),square=new THREE.Mesh(new THREE.BoxGeometry(.14,.75,1),mat(0x2f6bff)),pole=new THREE.Mesh(new THREE.BoxGeometry(.3,5,.3),mat(0x12205e));
   board.position.set(-1.25,.75,0);square.position.set(-1.24,.5,0);pole.position.set(-1.6,-1.6,0);g.add(rim,board,square,pole);return g});
  o.position.set(x,y,0);for(let i=0;i<10;i++){const a=i*TAU/10,b=a+TAU/10;for(const [p,q] of [[a,b],[b,a]])line(M.SEG,[x+cos(p)*.95,y,sin(p)*.95],[x+cos((p+q)/2)*.6,y-1.15,sin((p+q)/2)*.6],.035,0,0,{extra:2})}
 }
 // But : poteaux et mailles, le fond recule de b sous le choc.
 function goal(x,b){
  const at=(z,y)=>{const d=hypot(z,y-1.9)/2.6;return [x+1.2+b*2.1*max(0,1-d*d),y,z]};
  for(let i=-5;i<=5;i++)for(let j=0;j<6;j++){const z=i*.8,y=j*.6;line(M.SEG,at(z,y),at(z,y+.6),.03,2,0,{extra:2});if(i<5)line(M.SEG,at(z,y+.6),at(z+.8,y+.6),.03,2,0,{extra:2})}
  for(const [a,c] of [[[x,0,-4],[x,3.6,-4]],[[x,0,4],[x,3.6,4]],[[x,3.6,-4],[x,3.6,4]]])for(const [layer,w] of [[0,.34],[2,.2]])line(M.SEG,a,c,w,2,0,{extra:layer});
 }
 function rubble(x,y,count,age,force){for(let i=0;i<count;i++){const q=age/60*2,a=PI*(.12+.76*rand(i*3)),v=force*(.5+.7*rand(i+4)),h=v*sin(a)*q-7.4*q*q;if(h>-.4)stone(x+cos(a)*v*q,y+max(0,h),2*rand(i+9)-1,.12+.2*rand(i+6),i+age*.17,i)}}

 // ── Déroulement.
 const length=id=>reels[id].shots.reduce((n,[l])=>n+l,0);
 const trigger=e=>e.key==='ult'&&(e.type==='grip'||e.type==='finish');
 function start(g,by){
  const id=g.ids[by];seq={by,id,t:-1,end:length(id),last:null};
  duck(seq.end/60,reels[id].duck||9);
 }
 // Événements d'un pas de duel : vrai quand la cinématique les prend en charge (elle rendra le coup final à la fin).
 function take(g){
  if(seq?.last)return false;
  const e=g.events.find(trigger);
  if(!seq){if(!cfg.films||!e||g.winner>=0)return false;start(g,e.type==='grip'?e.i:1-e.i)}
  if(e?.type==='finish'&&g.winner<0){seq.last=g.events.slice();return true}
  // La prise a été rompue (balle perdue, sortie du cadre, fin du temps) : retour immédiat au duel, sans rien cacher.
  if(!g.ps[seq.by].hold||g.winner>=0){stop();return false}
  return true;
 }
 // Un pas de présentation. 'run' : le duel termine la prise hors champ ; 'wait' : il attend ; un tableau : le coup final à jouer.
 function step(){
  if(!seq)return null;
  if(++seq.t<seq.end){for(const [at,...cue] of reels[seq.id].cues)if(at===seq.t)sound('finFilm',seq.id,1,cue);return seq.last?'wait':'run'}
  if(!seq.last){seq.t=seq.end-1;return 'run'}
  const last=seq.last;stop();return last;
 }
 function stop(){seq=null}
 // Un rendu de chaque plan au lancement du duel : accessoires et matières sont prêts, le premier ultime ne saccade pas.
 function warm(g){
  if(!cfg.films)return;
  c=ctx;for(const by of [0,1]){let t=0;for(const [n] of reels[g.ids[by]].shots){seq={by,id:g.ids[by],t:t+n-6,end:length(g.ids[by])};draw();t+=n}}
  stop();
 }
 function draw(){
  const {id,by}=seq,T=max(0,min(seq.t,seq.end-1));let t=T,k=0;
  while(t>=reels[id].shots[k][0])t-=reels[id].shots[k++][0];
  F={T,t,id,by,pal:id,e:0,shake:0,flash:0,black:0,jaws:0,words:[]};
  const saved=[sun,rim].map(l=>[l,l.intensity,l.color.getHex(),l.position.clone()]);
  clearWorld();used.clear();const fog=world.fog;world.fog=null;
  vfx.film(T/60,(q,st,modes)=>{quad=q;stone=st;M=modes;q(M.SCENE,0,0,0,1,1,id,T/60);reels[id].shots[k][1](t);return F.e});
  // Lumière principale du côté de l'objectif, contre-jour coloré en face.
  sun.position.copy(eye).add(va.set(-3,6,2));rim.position.set(-eye.x*.6,5,-eye.z-4);rim.intensity=3.4;rim.color.set(vfx.palettes[id][2]);sun.intensity*=id===5||id===7?.62:.95;
  present(world,lens);
  for(const [l,i,c,p] of saved){l.intensity=i;l.color.setHex(c);l.position.copy(p)}
  world.fog=fog;for(const o of used){o.root.rotation.set(0,0,0);o.root.rotation.order='XYZ';o.glow(0,0)}
  overlay(T);
 }
 // Calque 2D : bandes de cinéma, mâchoires, éclat, onomatopées.
 function overlay(T){
  const {id}=F,pal=vfx.palettes[id],open=min(1,(T+1)/6),bar=62*open;
  if(F.jaws)for(const s of [-1,1]){
   c.save();c.translate(800,450);c.scale(1,s);const y=-mix(620,20,F.jaws);
   c.fillStyle='#5d1420';c.fillRect(-820,y-760,1640,760);c.fillStyle='#fff8ee';c.strokeStyle='#0b0710';c.lineWidth=7;
   for(let i=0;i<9;i++){const x=-880+i*200+(s>0?100:0);c.beginPath();c.moveTo(x,y-30);c.lineTo(x+100,y+170);c.lineTo(x+200,y-30);c.closePath();c.fill();c.stroke()}
   c.restore();
  }
  if(F.black){c.fillStyle=`rgba(8,5,12,${F.black})`;c.fillRect(0,0,1600,900)}
  // Volet d'entrée : des lames aux couleurs de l'élément s'ouvrent sur le premier plan.
  if(T<8)for(let i=0;i<9;i++){const w=210*(1-out(span(T,i*.35,5+i*.35)));if(w>0){c.save();c.translate(-60+i*215,450);c.rotate(.22);c.fillStyle=pal[i%4===3?3:i%3];c.fillRect(-w/2-6,-700,w+12,1400);c.restore()}}
  if(F.flash){c.globalAlpha=min(1,F.flash)*(cfg.flash?1:.35);c.fillStyle=cfg.flash?pal[3]:'#0b0710';c.fillRect(0,0,1600,900);c.globalAlpha=1}
  c.fillStyle='#07040b';c.fillRect(0,0,1600,bar);c.fillRect(0,900-bar,1600,bar);
  for(const [t,n,text,x,y,size,angle] of F.words)letters(text,x+(cfg.shake&&t<8?sin(t*9)*5:0),y,size*(t<4?1.7-.175*t:1+t*.0025),pal,angle,min(1,(n-t)/4));
 }
 function letters(text,x,y,size,pal,angle,alpha){
  c.save();c.translate(x,y);c.rotate(angle);c.transform(1,0,-.16,1,0,0);c.globalAlpha=alpha;
  c.font='900 '+size+'px "Yu Gothic UI","Yu Gothic",Meiryo,"MS PGothic",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.lineWidth=size*.3;c.strokeStyle='#0b0710';c.strokeText(text,size*.04,size*.05,1500);c.lineWidth=size*.13;c.strokeStyle=pal[3];c.strokeText(text,0,0,1500);c.fillStyle=pal[1];c.fillText(text,0,0,1500);c.restore();
 }
 return {take,step,draw,stop,start,warm,length,reels,get on(){return !!seq},get seq(){return seq}};
})();
