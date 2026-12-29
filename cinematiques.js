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
 // Scènes propres au boss (chimere/cinema.js), déclenchées par un événement du duel et non par un ultime.
 let seq=null;const scenes={},reelOf=s=>s.reel||(s.enter?entrances:reels)[s.id];
 // ── Outils de mise en scène. Repère : l'attaquant regarde +x, le sol est en y = 0, la caméra vient plutôt de +z.
 const eye=new THREE.Vector3(),va=new THREE.Vector3(),vb=new THREE.Vector3(),used=new Set(),props=new Map();
 let quad,stone,M,F;
 function view(from,to,fov=55,roll=0){
  const k=cfg.shake?F.shake:0;
  // Plan du nom : l'athlète laisse la place au panneau, du côté opposé.
  lens.filmOffset=F.plate?(F.by?6.5:-6.5)*out(min(1,F.t/24)):0;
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
  const g=game,id=i===F.by?F.id:g.ids[i],p={...player(id,i),face:1,x,y,ground:!y,...more};
  if(key){const m=books[id][key];p.act={key,t,m,charge:0,...more.act}}
  if(hold!=null)p.hold={key:'ult',n:hold,m:books[id].ult,dir:0,x:0,y:0};
  Duel.prototype.pose.call({clock:F.T,shown:a=>a.t,gesture:Duel.prototype.gesture},p);
  // Les mains dirigées sont vides ; seul Téo garde son ballon, au pied.
  if(more.play){if(id!==2)p.ball??={};if(!key&&!anim)p.anim='idle'}
  if(anim)p.anim=anim;if(more.phase!=null)p.phase=p.gesture=more.phase;if(more.contact!=null)p.contact=more.contact;
  const o=actor(p,F.T/60,x,y,s,i===1&&g.ids[0]===id,turn),r=o.root,h=1.1*s;
  // Même ordre que l'orbite : on tourne d'abord sur soi (y), puis on bascule vers l'image.
  r.rotation.order='ZXY';r.rotation.set(pitch,turn,roll);r.position.set(x,y,z);
  if(roll||pitch){va.set(0,h,0).applyEuler(r.rotation);r.position.set(x-va.x,y+h-va.y,z-va.z)}
  o.glow(vfx.palettes[F.pal][2],glow);used.add(o);F.corps[i]=o;return p;
 }
 const me=o=>body(F.by,o),foe=o=>body(1-F.by,{face:-1,...o}),hurt=(o={})=>foe({stun:20,vx:.3,...o});
 // Cible tenue par la prise d'ultime de l'attaquant (mêmes poses que dans le duel).
 const caught=(s,o={})=>foe({held:true,heldBy:F.id,heldKey:'ult',heldPhase:s,...o});
 const contact=(id,key)=>books[id][key].prep+1;

 // Courbe lisse et sans dépassement à travers des clés [pas, ...nombres] : elle guide la caméra et les gestes.
 // free : la courbe arrive et repart en mouvement ; sinon elle s'amortit à ses deux bouts.
 function curve(t,keys,free){
  let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++;
  const a=keys[i],b=keys[i+1];if(!b)return a.slice(1);
  const d=b[0]-a[0],u=clamp((t-a[0])/d,0,1),v=u*u,w=v*u,slope=(p,q,n)=>(q[n]-p[n])/(q[0]-p[0]);
  const lead=(j,n)=>{const p=keys[j-1],q=keys[j],r=keys[j+1];if(!p||!r)return free?slope(p||q,r||q,n):0;const l=slope(p,q,n),m=slope(q,r,n);return l*m<=0?0:2*l*m/(l+m)};
  return a.slice(1).map((x,n)=>x*(2*w-3*v+1)+b[n+1]*(3*v-2*w)+d*(lead(i,n+1)*(w-2*v+u)+lead(i+1,n+1)*(w-v)));
 }
 // Caméra sur trajectoire. Clé : [pas, angle, rayon, hauteur, cible x, y, z, focale, roulis]. Angle 0 : face à l'athlète, PI/2 : de profil.
 function cam(...keys){
  const [a,r,h,x,y,z,fov,roll]=curve(F.t,keys,true),s=cfg.shake?.014:0;
  view([x+cos(a)*r+s*sin(F.T*.061),h+s*sin(F.T*.083+1),z+sin(a)*r],[x,y+s*sin(F.T*.047+2),z],fov,roll);
 }
 // Attitude dirigée, l'athlète tourné vers +x : s = bassin x, y, inclinaison, rotation du buste ; look = regard (1.57 devant, 0 vers +z), menton ;
 // h et f = mains et pieds [côté -z, côté +z] ; toe = pointes ; club = direction du club.
 const stand=({s=[0,1.13,.02,1.25],look=[1.4,0],h=[[.08,.93,-.42],[-.02,.93,.42]],f=[[.1,.119,-.17],[-.08,.119,.17]],toe=[0,0],club=[.1,-1,.06]}={})=>[...s,...look,...h[0],...h[1],...f[0],...f[1],...toe,...club];
 const act=(...keys)=>({v:curve(F.t,keys.map(([t,p])=>[t,...p]))});
 const seiza=stand({s:[0,.5,0,1.5],look:[1.5,-.2],h:[[.34,.66,-.16],[.34,.66,.16]],f:[[-.34,.12,-.15],[-.34,.12,.15]],toe:[-1.3,-1.3]});
 const wait=stand({s:[0,1.12,0,1.5],look:[1.5,0],h:[[-.3,1.05,-.1],[-.3,1.05,.1]]});
 const say=(from,n,text)=>{if(F.t>=from&&F.t<from+n)F.say=[text,min(1,(F.t-from)/5,(from+n-F.t)/5)]};
 // Position d'une main, pour y poser un objet.
 const hand=(p,i)=>{p.fingers[i].getWorldPosition(va);return [va.x,va.y,va.z]};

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
    rush([x+3,y+.4,0],[-1,0,0],30,3.2,10,2,2.4);for(let i=0;i<4;i++)fx(M.SMOKE,x-1.2-i*.9,.25,.3-i*.2,1.2+i*.5,.8+i*.3,encre.DUST,.2+i*.15,{seed:i+floor(t/3)})}],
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
    burst(1.05,1.45+lift,.5,2.6+n*.35,v/9,4);fx(M.SLASH,.6,1.4+lift*.7,.1,3.6+n*.25,3.6+n*.25,n>3?10:4,.2+v*.03,{rot:n*1.3,near:-.4,seed:n});
    for(let i=0;i<20;i++){const b=i*TAU/20;fx(M.AURA,cos(b)*4.4,1.2,sin(b)*4.4,1.7,3,n>3&&i%2?10:4,0,{seed:i})}
    word(n*8,7,['ダン','ダダン','バッ','ドッ','ダン','バァッ','ドン!'][n],n%2?1250:360,[230,640][n>>1&1],120+n*10,n%2?.12:-.12)}],
   [36,t=>{const u=t/36,y=out(u)*5.4,a=u*4.4;mood(1);view([sin(a)*4,mix(.4,2.6,u),cos(a)*4],[0,y+1.1,0],72,mix(-.1,.25,u));
    me({key:'specialU',t:contact(4,'specialU')+2,y,turn:t*.85,roll:.2*sin(t*.5),glow:.8});caught((t%30)/30,{x:cos(t*.6)*1.3,z:sin(t*.6)*1.3,y:y+.3,turn:t*.4});
    for(let i=0;i<4;i++)fx(M.TORNADO,0,1.6+i*2.3,0,3.4+i*1.3,4.6,i%2?10:4,.05,{near:-1.8+i*.1,seed:i});
    for(let i=0;i<26;i++){const b=t*.3+i*.9,q=1+i*.11,h=(i*.37+t*.13)%9;fx(M.AURA,cos(b)*q,h,sin(b)*q,.9,1.7,i%3?4:BOSS,0,{seed:i})}word(5,28,'轟',1220,320,300,.06)}],
   [34,t=>{const f=span(t,0,6),land=t>=6,q=(t-6)/26;mood(1);flash(6,7);hit(6,.45,22);view(mix3([-2.4,.35,3.7],[-3,.5,4.5],out(t/34)),[.8,1.7,0],72,mix(.25,.05,f));
    me({key:'heavy',t:contact(4,'heavy')+(land?2:-4+f*4),y:mix(3,0,into(f)),glow:.8});hurt({x:1.5,y:mix(2.6,.1,into(f)),roll:-.9*f,vx:.9});shade(0);shade(1.5);
    if(land){burst(1.4,1.3,.4,7.5,q,4);for(let s=-1;s<=1;s+=2)for(let i=0;i<9;i++){const b=.2+i*.17,r=1.4+i*.55*out(min(1,q*2.5));fx(M.AURA,.4+s*cos(b)*r*1.35,1.2+sin(b)*r*.95+q,-1.2,1.7,3.4*(1-q*.5),i%3===2?10:4,0,{rot:-s*(1.15-i*.12),seed:i,alpha:min(1,(1-q)*2)})}fx(M.RING,1,.05,0,15,-15,4,min(1,q))}
    word(7,26,'ドカァァン!!',1000,230,180,-.1)}]]},
 {// Lin : le coup a déjà porté. Silence, lune rouge ; il s'éloigne, et les cinq sceaux se ferment.
  duck:24,
  cues:[[0,'ko_crac',.9,.8],[4,'coeur',1],[52,'coeur',.8,.94],[62,'pas',.3,.7],[82,'sceau',.7,1.1],[88,'sceau',.75,1.05],[94,'sceau',.8,1],[100,'sceau',.85,.95],[106,'sceau',.95,.9],[122,'regard',1,.8],[132,'rupture',1],[132,'ko_choc',1,.7],[134,'ombre_ultime',.8]],
  shots:[
   [30,t=>{const u=t/30;flash(0,3,.9);view(mix3([1.5,1.75,1.75],[1.35,1.7,1.55],u),[.62,1.66,0],58,mix(.1,.06,u));
    me({key:'ult',t:contact(5,'ult')});hurt({x:1.12,vx:.1});shade(0);shade(1.1);if(t<10)fx(M.RING,.85,1.35,.3,1.2+t*.5,1.2+t*.5,5,.25+t*.07);
    fx(M.GLOW,.85,1.35,.3,1.6,1.6,5,0,{alpha:.6+.3*sin(t*.4)})}],
   [48,t=>{const u=t/48,x=mix(1.9,3.7,u);view(mix3([.6,.55,9.5],[1.5,.5,8.6],u),[1.1,2.25,0],50,0);
    me({anim:'run',travelled:u*2.6,x,vx:.04});hurt({x:-.7,vx:.1});shade(x,0,1.8);shade(-.7,0,1.8);fx(M.RING,x,.03,0,3,-1.6,5,.3+(t%24)/40,{alpha:.7});}],
   [36,t=>{const u=t/36;for(let i=0;i<5;i++)hit(4+i*6,.05,4);view(mix3([-2.9,1.5,2.3],[-2.2,1.55,1.9],out(u)),[-.4,1.3,0],58,mix(-.08,.08,u));
    hurt({x:-.7,vx:.1+.02*floor(t/6)});me({anim:'idle',x:2.8,z:-1.6});shade(-.7);shade(2.8,-1.6);
    [[-.7,1.95,.32],[-1.05,1.45,.4],[-.4,1.5,.45],[-.95,.85,.35],[-.45,.8,.4]].forEach(([x,y,z],i)=>{const a=t-4-i*6;if(a<0)return;const s=mix(2.4,.62,out(min(1,a/5)));fx(M.CIRCLE,x,y,z,s,s,5,0,{rot:a*.05*(i%2?1:-1),near:.35});if(a<8)fx(M.RING,x,y,z,1.8,1.8,5,a/8,{near:.3})});
    word(4+floor(max(0,t-4)/6)*6,6,['壱','弐','参','肆','伍'][min(4,floor(max(0,t-4)/6))],1290,300,240)}],
   [44,t=>{const cut=t>=18,q=(t-18)/26;mood(cut?out(min(1,q*6)):0);hit(18,.5,22);flash(18,4);view([mix(2.5,2.2,t/44),.75,mix(4.3,4,t/44)],[mix(1.4,.7,span(t,0,18)),1.62,-.3],58,cut?-.1:0);
    me({anim:cut?'win':'idle',x:2,z:.4});hurt({x:-1.1,z:-1,roll:cut?-.5*min(1,q*3):0,vx:cut?.9:.1,y:cut?.25:0});
    if(!cut){shade(2,.4);shade(-1.1,-1);fx(M.STAR,2.15,1.35,.8,1.6*span(t,8,17),1.6*span(t,8,17),5,0,{rot:t*.05,extra:1})}
    else{for(let i=0;i<9;i++){const a=i*2.4+.4,l=3+4*rand(i),g=out(min(1,q*5-i*.12));if(g>0)line(M.SEG,[-1.1-cos(a)*l,1.2-sin(a)*l,-.6],[-1.1-cos(a)*l+cos(a)*2*l*g,1.2-sin(a)*l+sin(a)*2*l*g,-.6],.16*(1-q*.7),5,0,{extra:i%3?2:0})}burst(-1.1,1.3,-.5,6.5,q,5)}
    word(2,14,'…破。',1240,640,130);word(19,25,'ドンッ!!',470,250,230,-.08)}]]},
 {// Arun : le mandala s'ouvre, les six bras frappent, le tigre achève.
  cues:[[0,'cine_entree',.8],[2,'esprit_appel',.9,.8],[17,'esprit_choc',.5,1.2],[22,'esprit_choc',.6,1.1],[27,'esprit_ultime',.9],[46,'rafale',1],[60,'rafale',1,1.1],[74,'rafale',1,1.2],[100,'tigre',1],[122,'genou',1,.8],[123,'final',1],[123,'esprit_ultime',.8,.8]],
  shots:[
   [46,t=>{const u=t/46;mood(out(span(t,0,40))*.95);hit(17,.08,6);hit(27,.1,6);view([mix(.6,.15,u),mix(.35,.75,out(u)),mix(3.4,4.9,out(u))],[0,1.75,0],66,mix(.12,0,out(u)));
    me({anim:'win',depuis:t/60,glow:.5});shade(0,0,2);for(const k of [17,22,27])if(t>=k&&t<k+14)fx(M.RING,0,1.7,0,7,7,6,(t-k)/14,{near:-.8});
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
 // ── Les neuf entrées en scène, seul face à l'objectif : même écriture que les ultimes. Le dernier plan porte le nom.
 const arrive=(id,key,o={})=>contact(id,key)+min(2,o.t||0);
 const entrances=[
 {// Naël : le frimeur. Il joue avec la foudre comme avec son ballon, et veut être sûr qu'on l'a vu.
  shots:[
   [84,t=>{mood(t>9&&t<14||t>50&&t<55?.9:0);cam([0,2.7,11,8.5,0,4,0,62,-.3],[46,1.5,5.2,1.5,0,1.5,0,58,.06],[84,.75,3.9,1.2,0,1.7,0,50,0]);me({glow:.2});shade(0);
    for(const [k,x] of [[10,-9],[51,6]])if(t>=k&&t<k+12)for(let i=0;i<2;i++)bolt([x+i*3,16,-9],[x+i*4-2,0,-9],.24,0,floor(t/3)+i*7,9)},
    [[0,'cine_entree',.6],[10,'eclair_ciel',.5],[32,'rebond',.8],[51,'eclair_ciel',.4,1.2],[64,'rebond',.8]]],
   [78,t=>{const p=me({ball:{},glow:.3,play:act([0,stand({s:[0,1.1,-.02,1.1],look:[1.2,.1],h:[[.02,1.1,-.5],[.2,1.4,.72]],f:[[.24,.119,-.2],[-.2,.119,.2]]})],[16,stand({s:[0,1.13,-.06,1.1],look:[1.05,.32],h:[[.02,1.12,-.5],[.12,2,.74]],f:[[.24,.119,-.2],[-.2,.119,.2]]})],[52,stand({s:[0,1.13,-.04,1.1],look:[1.05,.3],h:[[.02,1.12,-.5],[.12,2.02,.74]],f:[[.24,.119,-.2],[-.2,.119,.2]]})],[70,stand({s:[0,1.12,.05,1],look:[.75,-.04],h:[[.02,1.12,-.5],[.14,1.96,.74]],f:[[.24,.119,-.2],[-.2,.119,.2]]})])});
    const [x,y,z]=hand(p,1);mood(.1);cam([0,-.3,2.3,3.4,.1,2.6,.6,52,.22],[40,.75,2.5,2.3,.1,2.55,.45,54,-.08],[78,.4,3.5,1.8,0,2.3,.25,50,.04]);ball(0,x+.03,y+.34,z,1,t*.6);shade(0);
    for(let i=0;i<3;i++){const s=floor(t/3)*3+i,a=TAU*rand(s);bolt([x,y+.3,z],[x+cos(a)*.75,y+.4+sin(a)*.6,z+.1],.03,0,s,4)}fx(M.RING,x,y+.34,z,1+(t%16)*.07,.5+(t%16)*.03,0,(t%16)/16)},
    [[4,'souffle',.5,1.4],[18,'foudre_appel',.5,1.2],[44,'souffle',.5,1.6]]],
   [56,t=>{const at=[[-3.3,0,-.6],[3.1,0,-1.6],[-1.2,2.3,-.4],[.4,0,.6]],n=min(3,floor(t/14)),v=t-n*14,[x,y,z]=at[n],q=at[max(0,n-1)];mood(v<4?.7:0);hit(n*14,.12,6);
    cam([0,1.45,6.4,1.1,-3.3,1.5,0,60,.12],[13,1.45,6,1.1,-3.1,1.5,0,58,.1],[18,1.45,6.2,1.2,3,1.5,-1,60,-.14],[27,1.45,5.8,1.2,3,1.5,-1,58,-.12],[32,1.4,6,.9,-1.1,3,0,62,.16],[41,1.4,5.8,.9,-1.1,3.2,0,62,.14],[47,1.1,4.4,1.5,.4,1.7,.4,56,0],[56,1.05,3.7,1.7,.4,1.85,.4,50,0]);
    me([{anim:'guard',x,z},{anim:'poster',x,z},{key:'airF',t:8,x,y,z},{x,z}][n]);shade(x,z);if(v<9&&n){bolt([q[0],q[1]+1.1,q[2]],[x,y+1.1,z],.2*(1-v/9),0,floor(t/2),10);burst(x,y+1.1,z,3,v/9,0)}else if(v<9)burst(x,y+1.1,z,3,v/9,0)},
    [[0,'teleport',.8],[14,'teleport',.8,1.1],[14,'foudre_choc',.5],[28,'teleport',.8,1.2],[28,'foudre_choc',.5,1.1],[42,'teleport',.9,1.3]]],
   [184,t=>{const lean=stand({s:[.05,1,.44,1.15],look:[1.05,-.02],h:[[.4,.74,-.34],[-.1,1.12,.5]],f:[[.36,.119,-.24],[-.3,.119,.22]]}),p=me({ball:{},glow:.15,play:act([0,stand({s:[0,1.12,.1,1.1],look:[1,.02],h:[[.2,1,-.42],[-.1,1.12,.5]],f:[[.36,.119,-.24],[-.3,.119,.22]]})],[14,lean],[44,[...lean.slice(0,5),.16,...lean.slice(6)]],[78,lean],[104,[...lean.slice(0,5),-.12,...lean.slice(6)]],[132,lean],[150,stand({s:[-.06,1.13,-.1,1],look:[.85,.14],h:[[.5,1.34,-.62],[-.1,1.12,.5]],f:[[.36,.119,-.24],[-.3,.119,.22]]})],[184,stand({s:[-.06,1.13,-.12,1],look:[1.1,.2],h:[[.46,1.28,-.6],[-.1,1.12,.5]],f:[[.36,.119,-.24],[-.3,.119,.22]]})])});
    const [x,y,z]=hand(p,1);ball(0,x-.05,y-.02,z+.22,1,.4);cam([0,.95,3.9,1.6,0,1.9,0,48,.1],[66,.6,2.6,1.8,.25,2.1,0,46,-.09],[128,.35,2.2,1.8,.3,2.12,0,46,-.12],[150,.75,3.3,1.5,0,2,0,50,.05],[184,.95,3.7,1.4,0,1.95,0,52,.08]);shade(0);
    say(10,72,'line.nael_1');say(134,46,'line.nael_2')},[[6,'dit_nael',1]]],
   [66,t=>{const f=span(t,0,24),y=t<24?out(f)*2.3:2.3*(1-into(span(t,30,52))),q=(t-24)/20;hit(24,.3,12);flash(24,5,.8);mood(t>=24?max(0,1-q):.2);
    cam([0,1.9,5.6,.5,-1,1.6,0,72,-.24],[24,1.25,4.8,2,1.2,3.6,0,66,.02],[40,.95,4.9,1.9,1.2,3.3,0,62,.06],[66,.6,6.2,1,1,2.6,0,64,.14]);hoop(1.95,4.5,t,PI);me(t<52?{key:'ult',t:t<24?mix(8,20,f):24,x:mix(-1.4,1,f),y,glow:.6}:{anim:'crouch',x:1,ball:{},glow:.3});shade(mix(-1.4,1,f));
    if(q>=0){burst(1.9,4.4,.3,4.4,q,0);if(q<1)bolt([1.9,16,-.6],[1.9,4.4,-.6],.32*(1-q*.6),0,floor(t/3),9)}else rush([1,y,0],[0,-1,0],14,1.8,5,0,1.6);word(25,22,'ドガァン!!',470,240,150,-.1)},
    [[0,'saut',.9],[24,'panier',1],[24,'foudre_choc',.9],[52,'crisse',.5]]],
   [116,t=>{const u=out(t/60);mood(t>=4&&t<8?1:.1);hit(4,.16,10);cam([0,1.9,7,.35,0,1.1,0,72,-.28],[28,.95,5,.7,-.1,1.85,0,57,.03],[116,.7,4.6,1.1,-.1,1.85,0,55,0]);me({anim:'win',glow:.35});shade(0,0,2);
    for(const s of [-1,1])if(t>=4+s&&t<26)bolt([s*2.6,14,-2.2],[s*2.2,0,-2],.2*(1-t/34),0,floor(t/3)+s*9,9);if(t>=4)fx(M.RING,0,.05,0,13,-13,0,min(1,(t-4)/26));fx(M.CRACK,0,.03,0,7,-3,0,.25)},
    [[4,'foudre_ultime',.7],[10,'voix_nael',1]]]]},
 {// Aya : le calme et le respect. Tout est lent et juste, jusqu'à ce que la mer se lève.
  shots:[
   [124,t=>{cam([0,1.25,.7,9.5,0,.3,0,50,-.7],[78,1.05,2.6,3.2,0,.8,0,46,-.12],[124,.75,3,1.15,0,1,0,46,0]);me({play:{v:seiza}});shade(0);
    for(const k of [34,82]){const q=(t-k)/60;if(q>=0&&q<1)for(const s of [1,.6])fx(M.RING,.95,.04,.5,(9*q+.2)*s,-(9*q+.2)*s,1,q)}const d=t-14;if(d>0&&d<20)fx(M.ORB,.95,6*(1-(d/20)**2),.5,.14,.24,1);
    for(let i=0;i<10;i++){const c=(rand(i)+t*.004)%1;fx(M.ORB,(rand(i+3)-.5)*7,.2+c*3,(rand(i+6)-.5)*5,.07,.07,1,0,{alpha:.7*sin(PI*c)})}},[[34,'goutte',1],[60,'eau_appel',.3,.6],[82,'goutte',.7,.85]]],
   [100,t=>{const h=[[.3,.93,-.2],[.3,.93,.2]],f=[[.08,.119,-.13],[.06,.119,.13]],up=stand({s:[0,1.13,0,1.5],look:[1.5,0],h:[[.16,.95,-.3],[.16,.95,.3]],f}),bow=stand({s:[-.12,1.1,.92,1.5],look:[1.5,-.55],h,f});
    cam([0,2,4.4,.45,0,1.2,0,42,.04],[100,.95,3.1,1.35,.05,1.45,0,44,0]);me({play:act([0,up],[12,up],[44,bow],[60,bow],[94,up])});shade(0);word(22,56,'礼',1240,290,210)},[[14,'souffle',.35,.6]]],
   [74,t=>{const f=[[.3,.119,-.26],[-.24,.119,.26]],near=k=>stand({s:[0,1.06,.06,1.35],look:[1.35,-.3],h:[[.3,1.1,-.07-.4*k],[.3,1.1,.07+.4*k]],f}),on=(t-32)/26;
    cam([0,.2,2.3,1.1,.1,.95,0,50,.16],[30,.6,2,1,.1,1,0,46,-.04],[74,.95,2.5,1.5,0,1.45,0,46,0]);hit(32,.1,8);me({play:act([0,near(0)],[24,near(.12)],[32,near(1)],[44,near(1)],[74,stand({s:[0,1.09,.02,1.25],look:[1.15,.04],f})]),glow:.25});shade(0);
    if(on>=0&&on<1){fx(M.RING,.2,1.1,.2,1+on*4,1+on*4,1,on);for(let i=0;i<16;i++){const a=TAU*rand(i),d=.4+out(on)*(.8+rand(i+4));fx(M.ORB,cos(a)*d,1.1+sin(a)*d*.8,.3,.12*(1-on),.12*(1-on),1)}}},[[32,'ceinture',1],[33,'eau_choc',.35,1.3]]],
   [178,t=>{const k=io(span(t,104,172)),f=[[.3,.119,-.26],[-.24,.119,.26]],calm=stand({s:[0,1.09,.02,1.2],look:[.95,0],f}),a=.55;mood(k);hit(150,.1,28);
    cam([0,.42,6.4,1.5,0,1.62,0,24,0],[104,.55,5.2,1.5,0,1.62,0,28,0],[178,.6,2.1,1.35,0,1.7,0,70,.05]);me({play:act([0,calm],[100,calm],[132,stand({s:[0,1.02,.12,1.2],look:[.95,-.08],h:[[.3,1.1,-.5],[.2,1.1,.5]],f:[[.42,.119,-.28],[-.34,.119,.28]]})]),glow:.5*k});shade(0);
    // La vague monte dans son dos, dans l'axe de l'objectif.
    if(k>.08)for(let i=0;i<11;i++){const s=(i-5)*1.7,h=(8.5-abs(i-5)*.7)*k;fx(M.BEAM,-6*cos(a)-s*sin(a),h/2-.3,-6*sin(a)+s*cos(a),4.4,h,1,.06+.05*k,{seed:i})}
    say(10,88,'line.aya_1');say(108,66,'line.aya_2')},[[8,'dit_aya',1],[112,'eau_appel',.7,.7],[134,'seisme',.5,.7]]],
   [116,t=>{const u=out(t/60),q=out(span(t,2,28));mood(q);hit(2,.25,16);flash(2,5,.6);cam([0,2.1,6.4,4.6,0,2.2,0,74,.3],[30,1.05,4.7,.5,-.1,1.7,0,61,.04],[116,.82,4.1,.9,-.1,1.65,0,58,-.02]);me({glow:.3,play:act([0,seiza],[18,stand({s:[0,1,.14,1.15],look:[.95,-.04],h:[[.66,1.62,-.5],[.52,1.3,.5]],f:[[.46,.119,-.28],[-.42,.119,.28]]})])});shade(0,0,2);
    for(let i=0;i<8;i++){const s=i%2?1:-1,x=s*(1.7+floor(i/2)*1.1),h=(7.5-floor(i/2)*1.2)*sin(PI*min(.62,q*.62+.05));fx(M.BEAM,x,h/2-.2,-2-.3*i,3,h,1,.06+.1*u,{seed:i})}
    fx(M.RING,0,.05,0,15*q,-15*q,1,min(1,t/40));fx(M.SPIRAL,0,.04,0,5,-5,1,.2,{rot:-t*.04,alpha:.8});
    for(let i=0;i<20;i++){const c=(rand(i)+t*.018)%1;fx(M.ORB,(rand(i+3)-.5)*7,4.5*(1-c*c),(rand(i+6)-.5)*3-.4,.13,.18,1,0,{alpha:.9})}},[[0,'eau_ultime',.9],[4,'geyser',.7],[12,'voix_aya',1]]]]},
 {// Téo : le gamin des rues devenu chouchou du stade. Il joue avec la foule, puis avec toi.
  shots:[
   [88,t=>{const u=t/88,x=mix(-10,.2,u),w=.14*sin(t*.16);mood(.8);cam([0,.05,10,7.5,-9,1,0,66,.3],[44,.35,4.6,.8,-4.9,1.2,0,70,-.14],[88,1.25,3.5,.9,.2,1.5,0,60,.05]);
    me({anim:'run',travelled:x+20,x,vx:.2,ball:{},play:act([0,stand({s:[0,1,.2,1.5],look:[1.4,.12],h:[[0,1.75+w,-.86],[0,1.75-w,.86]]})]),legs:0});ball(2,x+.75,.24+.1*abs(sin(t*.2)),.1,1,t*.3);shade(x);confetti(30,t,x)},[[0,'foule',.8],[8,'frappe_ballon',.4,1.3],[40,'frappe_ballon',.4,1.4],[72,'frappe_ballon',.4,1.3]]],
   [96,t=>{const n=floor(t/12),v=t%12,z=n%2,b=v/12,last=n>6,h0=z?1.08:.62,h1=z?.62:1.08;mood(.7);cam([0,.35,3.2,.35,.3,1.2,0,58,.14],[60,1.75,2.8,.8,.3,1.2,0,56,-.06],[84,2.3,3.3,.5,.3,1.9,0,62,-.12],[96,2.5,3.6,.4,.3,2.6,0,64,-.16]);
    me({key:'specialD',t:min(5,v*.8),act:{hit:true,recvT:0,recv:z},ball:{},glow:.15});shade(0);ball(2,z?.42:.68,last?1.08+out(b)*4:mix(h0,h1,b)+1.7*sin(PI*b),.05,1.05,t*.35);if(v<5)fx(M.RING,z?.42:.68,h0,.2,.5+v*.25,.5+v*.25,2,v/5)},
    [0,12,24,36,48,60,72,84].map(k=>[k,'frappe_ballon',k===84?.8:.5,1.25+.05*(k%5)])],
   [84,t=>{const e=(a,b)=>stand({s:[0,1.1,-.05,a],look:[a,.12],h:b?[[.02,2.03,-.38],[-.1,1.3,.72]]:[[-.1,1.3,-.72],[.02,2.03,.38]]});mood(1);hit(44,.08,14);cam([0,-.7,3.5,.45,0,1.65,0,64,.16],[40,.9,3,.6,0,1.75,0,62,-.06],[84,2.3,3.2,.7,0,1.75,0,62,-.14]);
    me({play:act([0,stand({s:[0,1.1,0,1.2]})],[12,e(1.2,false)],[36,e(1,false)],[50,e(1.9,true)],[72,e(1.9,true)],[84,stand({s:[0,1.12,-.1,1.4],look:[1.4,.2],h:[[.2,2.2,-.6],[.2,2.2,.6]]})]),legs:0});shade(0);confetti(46,t);word(44,36,'ワァァァ!!',1190,220,140,.08)},[[0,'foule',.7],[42,'foule',1,1.1]]],
   [196,t=>{const f=span(t,118,190),a=.4+out(f)*13,r=1.15*sin(PI*min(1,f+.12)),play=act([0,stand({s:[0,1.1,.05,1.1],look:[.95,0],h:[[.2,1.12,-.5],[-.1,1.14,.46]]})],[16,stand({s:[.02,1.05,.24,1.1],look:[1.05,-.24],h:[[.66,1.1,-.12],[-.1,1.14,.46]]})],[84,stand({s:[.02,1.05,.22,1.1],look:[.9,-.05],h:[[.66,1.16,-.12],[-.1,1.14,.46]]})],[116,stand({s:[0,1.1,.02,1.1],look:[.85,.05],h:[[.24,1.12,-.5],[-.1,1.14,.46]]})],[142,stand({s:[-.04,1.13,-.1,1.1],look:[.85,.18],h:[[.42,1.5,-.66],[.36,1.5,.6]]})],[196,stand({s:[-.04,1.13,-.12,1.1],look:[.9,.2],h:[[.4,1.46,-.64],[.34,1.46,.58]]})]);mood(.8);
    cam([0,1,3.7,.8,.1,1.2,0,54,.08],[84,.62,2.5,1.4,.12,1.55,0,48,-.05],[118,.6,2.6,1.4,.05,1.55,0,48,-.04],[150,.3,3.7,.9,0,1.4,0,58,.1],[196,.75,3.4,1,0,1.45,0,56,.03]);me({play,legs:0,...(f?{ball:{}}:{})});shade(0);
    // Le ballon lui tourne autour, trop vite pour l'œil.
    if(f){const at=b=>[cos(b)*r+.3*(1-f),.35+1.3*sin(PI*f)+.25*sin(b*2),sin(b)*r];ball(2,...at(a),1,t*.7);for(let i=0;i<7;i++)line(M.SEG,at(a-i*.16-.16),at(a-i*.16),.13-.016*i,2,0,{extra:i<3?3:0})}
    say(10,84,'line.teo_1');say(130,62,'line.teo_2')},[[8,'dit_teo',1],[118,'frappe_ballon',.7,1.4],[122,'vent_appel',.5,1.3]]],
   [40,t=>{const f=span(t,18,27);mood(1);hit(18,.25,8);flash(27,9,1);view([4.7,1.35,mix(1.7,1.2,t/40)],[-.6,1.75,0],mix(66,58,t/40),mix(.12,-.12,t/40));
    me({key:'airF',t:t<18?mix(1,contact(2,'airF'),into(t/18)):contact(2,'airF')+min(2,(t-18)*.4),y:.75+.35*sin(PI*t/40),ball:{},glow:.45});shade(0);
    if(t<28)ball(2,t<18?.95:mix(1,4.3,into(f)),t<18?mix(4.4,1.75,t/18):mix(1.75,1.36,f),mix(.15,1.25,into(f)),1.15,t*.8);if(t>=18)burst(1,1.75,.2,3.4,(t-18)/14,2);
    fx(M.TORNADO,-.5,1.8,-1.6,4,5.6,2,.15,{alpha:.6});word(18,20,'ズバッ!!',470,250,160,-.1)},[[0,'saut',.7],[18,'volee',1],[27,'ko_choc',.6]]],
   [116,t=>{mood(1);cam([0,.1,6.6,3.4,0,1.2,0,70,.3],[28,1.05,4.6,.45,-.1,1.55,0,58,-.05],[116,.84,4.1,.85,-.1,1.55,0,55,.03]);me({anim:'win',glow:.25});shade(0,0,1.8);fx(M.TORNADO,-.1,2.4,-2.2,5.6,7.5,2,.1,{alpha:.75});fx(M.SPIRAL,0,.04,0,5.4,-5.4,2,.15);
    fx(M.RING,.6,.05,0,12,-12,2,min(1,t/22));confetti(40,t)},[[0,'vent_ultime',.8],[12,'voix_teo',1],[20,'foule',.6]]]]},
 {// Malo : le doux géant. Il frappe poliment avant d'entrer, et s'excuse après.
  shots:[
   [108,t=>{const u=t/108,x=mix(-6.6,-.35,min(1,u*1.12)),n=floor(t/24),v=t%24;mood(.3);if(t<96)hit(n*24,.07,8);cam([0,1.5,12,4,-3.4,2.2,0,52,.08],[60,1.75,7.4,1.3,-1.6,1.8,0,50,0],[108,2.35,4.4,.8,.1,2,0,56,-.08]);
    if(t<96)me({anim:'run',travelled:x+20,x,vx:.08,play:act([0,stand({s:[0,1,.1,1.4],look:[1.5,0],h:[[.12,.95,-.6],[0,.95,.6]]})]),legs:0});else me({x,play:act([96,stand({s:[0,1.1,.05,1.4],h:[[.1,.95,-.58],[0,.95,.58]]})],[108,stand({s:[-.03,1.1,-.05,1.4],look:[1.4,.4],h:[[.1,.95,-.58],[0,.95,.58]]})])});
    shade(x,0,2.4);paroi(1.4,-1,0);if(v<16&&t<96)for(let i=0;i<3;i++)fx(M.SMOKE,x+(i-1)*.5,.2,.3,.8+v*.05,.5+v*.03,3,.2+v/22,{seed:i+n})},[[0,'cine_entree',.4,.8],[0,'lourd',.5,.6],[24,'lourd',.5,.62],[48,'lourd',.55,.6],[72,'lourd',.6,.58]]],
   [96,t=>{const k=h=>stand({s:[-.2,1.08,.3,.75],look:[.95,.1],h:[[h,1.74,-.2],[-.5,.92,.4]]}),ear=stand({s:[-.1,1.05,.42,.7],look:[.45,.12],h:[[.62,1.5,-.2],[-.5,.92,.4]]});mood(.3);hit(24,.03,5);hit(36,.03,5);
    cam([0,2.1,4,2.6,.4,1.8,0,50,.12],[44,1.75,3.2,2,.35,1.8,0,48,0],[96,1.5,2.7,1.85,.15,1.85,0,45,-.07]);me({play:act([0,k(.3)],[16,k(.3)],[24,k(.62)],[30,k(.36)],[36,k(.62)],[46,k(.3)],[64,ear],[96,ear])});shade(0,0,2.4);paroi(1.4,-1,0);
    word(24,14,'トン',1150,230,110,-.08);word(36,16,'トン',1310,330,110,.08);word(68,26,'……',1210,240,130)},[[24,'toc',1],[36,'toc',1,.95]]],
   [52,t=>{const u=out(t/52);mood(.35+.3*u);cam([0,1.9,5,1.2,-.2,1.7,0,56,.02],[52,2.55,5.6,.45,-.7,1.6,0,64,.12]);me({x:-1.5*io(span(t,8,40)),play:act([0,stand({s:[0,1.1,.05,.6],look:[.5,0]})],[12,stand({s:[0,1.16,-.06,.4],look:[.3,.12],h:[[.72,1.3,-.1],[-.72,1.3,.3]]})],[24,stand({s:[0,1.1,.02,.9],look:[1.1,0]})],[52,stand({s:[.05,.86,.7,1.3],look:[1.45,.1],h:[[.5,.8,-.4],[.2,1.2,.55]],f:[[.5,.119,-.3],[-.6,.119,.3]]})]),glow:.3*u});shade(-1,0,2.4);paroi(1.4,-1,0);
    if(t>36)for(let i=0;i<5;i++)fx(M.SMOKE,-2-i*.4,.3,.3-i*.1,1.2+i*.2,.8+i*.1,3,.2+(t-36)/40,{seed:i})},[[34,'roche_appel',.7,.8],[36,'souffle_lourd',.6,.6]]],
   [46,t=>{const u=t/46,x=mix(-.4,7,u*.7+u*u*.3);mood(.55);hit(0,.42,20);flash(0,5,.7);cam([0,.35,3.5,.4,.4,1.7,0,60,-.16],[22,.55,4,.6,2.6,1.6,0,70,.06],[46,1.1,4.6,.9,7,1.6,0,74,.14]);
    me({key:'ult',t:contact(3,'ult')+t%9,x,vx:.3,glow:.3});shade(x,0,2.4);paroi(1.4,t,0);burst(1.4,1.7,.3,6,t/14,3);for(let i=0;i<6;i++)fx(M.SMOKE,x-.8-i*.7,.5,(i%2?1:-1)*(.5+i*.25),2.2+i*.4,1.7+i*.3,3,.2+.1*i,{seed:i+floor(t/4)});word(2,28,'ドゴォン!!',480,240,170,-.1)},
    [[0,'mur_brise',1],[0,'ko_choc',.6,.8],[4,'seisme',.7]]],
   [186,t=>{const h1=[-.02,.95,.58],back=stand({s:[0,1.1,0,1.4],look:[1.4,0],h:[[.1,.95,-.58],h1]}),sorry=l=>stand({s:[0,1.05,.34,1.05],look:[.8,.12+l],h:[[.2,.95,-.56],[.02,2,.6]]});mood(.35);hit(166,.05,6);
    cam([0,1.15,6.4,.9,-.6,1.6,0,50,.08],[74,.75,4.2,2.1,0,1.8,0,46,-.02],[186,.45,3.1,2.35,0,1.95,0,44,-.05]);me({turn:PI*.9*(1-io(span(t,30,68))),play:act([0,back],[30,stand({s:[0,1.1,.05,1.4],look:[1.4,.1],h:[[.1,.95,-.58],h1]})],[70,sorry(-.1)],[110,sorry(.08)],[150,sorry(-.14)],[166,sorry(-.14)],[170,sorry(-.42)],[186,sorry(-.05)])});shade(0,0,2.4);
    for(let i=0;i<26;i++){const a=rand(i)*TAU,r=2.6+3*rand(i+4);stone(-3.4+cos(a)*r*.7,.15+.3*rand(i+8),sin(a)*r*.6-.6,.2+.4*rand(i+2),i,i)}for(let i=0;i<3;i++)fx(M.SMOKE,-3+i,.6,-1.2,2.6,1.6,3,.35+t/320,{seed:i});
    // Un dernier caillou, pour la forme.
    const q=(t-166)/20;if(t>140)stone(q<0?.35:.35-q*.5,q<0?2.5+(166-t)**2*.012:2.5+q*.9-q*q*3.2,q<0?0:q*1.4,.13,t*.2,4);say(12,40,'line.malo_1');say(70,92,'line.malo_2')},[[10,'dit_malo',1],[166,'toc',.9,.8],[182,'roche_choc',.25,1.4]]],
   [116,t=>{mood(.7);hit(0,.5,22);flash(0,4,.5);cam([0,1.6,7.4,.3,0,1.4,0,72,-.24],[30,1.05,5.6,.5,-.1,1.75,0,61,.04],[116,.82,5,.85,-.1,1.75,0,58,0]);me({anim:t<9?'guard':'win',y:0,glow:.3});shade(0,0,2.8);
    fx(M.CRACK,0,.04,0,12,-5,3,min(.45,t/60));fx(M.RING,0,.05,0,16,-16,3,min(1,t/26));rubble(0,.1,16,t,7);for(let i=0;i<6;i++){const s=i%2?1:-1;stone(s*(2.4+.9*floor(i/2)),mix(-1.5,.6+.4*floor(i/2),out(span(t,2+i,12+i))),(s>0?-3:-1.5)-.5*i,.9+.25*rand(i),i,i)}
    for(let i=0;i<4;i++)fx(M.SMOKE,(i-1.5)*1.7,.45,-.6,2.4,1.5,3,.2+t/60,{seed:i})},[[0,'lourd',1,.6],[0,'roche_ultime',.8],[14,'voix_malo',1]]]]},
 {// Yara : la fête. Elle ne tient pas en place, la musique passe avant le combat.
  shots:[
   [100,t=>{const n=floor(t/32),v=t%32;mood(.45);cam([0,.25,2.4,.22,0,.32,0,60,.14],[56,1.3,2.3,.4,0,.6,0,58,-.1],[100,1.75,4.2,1.1,0,1.4,0,56,.04]);me({glow:.2});shade(0);
    fx(M.RING,n%2?-.4:.4,.05,0,.6+v*.12,-(.6+v*.12),4,v/32);for(let i=0;i<9;i++){const a=i*TAU/9+n*.35,k=sin(PI*v/32);fx(M.AURA,cos(a)*1.6,.45*k,sin(a)*1.6-.2,.5*k,.95*k,4,0,{seed:i,near:-.3})}},[[0,'berimbau',1],[32,'enchaine',.35],[64,'enchaine',.35,1.12]]],
   [58,t=>{const u=t/58,x=mix(-9.4,1.4,u);mood(.35+.5*u);cam([0,1.45,5,.5,-8.4,1.3,0,66,.35],[28,1.75,4.2,1.6,-3.6,1.3,0,64,-.3],[58,1.2,5.4,.7,1.2,1.3,0,60,.12]);me({key:'specialF',t:arrive(4,'specialF'),x,y:.12+.18*abs(sin(t*.15)),roll:-t*.29,glow:.35});shade(x);
    for(let i=0;i<30;i++){const p=-9.8+i*.38,on=span(x-p,.2,1.6);if(on)fx(M.AURA,p,.75*on,-.1,.95*on,1.7*on*(1-.35*span(x-p,4,9)),i%4?4:BOSS,0,{seed:i})}fx(M.SLASH,x,1.25,0,3.3,3.3,4,.2,{rot:-t*.29,near:-.4})},[[0,'souffle',.7],[16,'souffle',.7,1.1],[34,'souffle',.8,1.2],[50,'feu_choc',.4]]],
   [76,t=>{const u=t/76;mood(1);cam([0,.1,2.2,10,0,.4,0,58,.9],[40,1.8,4.6,5,0,.8,0,60,.2],[76,2.6,2.9,.9,0,1.3,0,66,-.08]);me({key:'specialD',t:5+t*.14,turn:t*.34,glow:.5});shade(0);
    for(let i=0;i<28;i++){const a=i*TAU/28,on=span(u*1.8-i/28,0,.3);if(on)fx(M.AURA,cos(a)*3.3,1.05*on,sin(a)*3.3,1.3*on,2.4*on,4,0,{seed:i})}fx(M.SPIRAL,0,.05,0,5.8,-5.8,4,.2,{rot:t*.1});word(6,40,'ボゥッ',360,250,150,-.12)},[[2,'feu_appel',.8],[30,'souffle',.6,1.2],[50,'berimbau',.7,1.12]]],
   [226,t=>{const clap=.06+.3*abs(sin(t*.098)),s=.13*sin(t*.098),k=[[.5,1.36,-clap],[.5,1.36,clap]],j=stand({s:[s,1.06-.05*abs(sin(t*.098)),.06+s*.5,1.15],look:[.95,s*.9],h:k}),inv=stand({s:[.06,1.04,.16,1.05],look:[.9,.05],h:[[.8,1.14+.05*sin(t*.2),-.34],[-.1,1.15,.52]]}),b=io(span(t,122,150));mood(.8);
    cam([0,1.05,3.7,1.1,0,1.5,0,54,.09],[34,.55,3.3,1.3,0,1.55,0,52,-.08],[68,1,3.3,1.5,0,1.75,0,50,.08],[104,.55,3.1,1.6,0,1.8,0,50,-.07],[150,.32,2.9,1.6,.1,1.82,0,56,.03],[226,.18,2.3,1.65,.2,1.85,0,64,.09]);
    me({play:{v:j.map((v,i)=>mix(v,inv[i],b))},legs:0,glow:.25});shade(0);for(let i=0;i<16;i++){const a=PI+(i-7.5)*.2,h=1.5+.8*abs(sin(t*.098+i*.5));fx(M.AURA,cos(a)*4,h*.42,sin(a)*4,1.3,h*1.3,i%4?4:BOSS,0,{seed:i})}
    say(12,86,'line.yara_1');say(130,88,'line.yara_2')},[[0,'berimbau',.35,1.12],[8,'dit_yara',1]]],
   [116,t=>{const u=out(t/60);mood(1);hit(0,.18,12);cam([0,2.6,6,1.8,0,1.6,0,70,.3],[30,1.05,4.6,.5,-.1,1.55,0,60,-.05],[116,.84,4.2,.8,-.1,1.55,0,57,.02]);me({anim:'win',glow:.35});shade(0,0,1.8);
    for(let i=0;i<12;i++){const s=i%2?1:-1,k=floor(i/2),h=mix(5.2,3.2,k/6)*out(span(t,k*1.5,8+k*1.5));if(h>.1)fx(M.AURA,s*(1.6+k*.75),h*.45,-1.2-k*.25,1.6,h,i%3?4:BOSS,0,{seed:i})}fx(M.RING,0,.05,0,12,-12,4,min(1,t/24));
    for(let i=0;i<20;i++){const c=(rand(i)+t*.016)%1;fx(M.SHARD,(rand(i+3)-.5)*7,c*5,(rand(i+6)-.5)*3,.12*(1-c)+.03,.06,4,0,{rot:i+t*.1})}},[[0,'feu_ultime',.8],[12,'voix_yara',1]]]]},
 {// Lin : l'économie. Presque rien ne bouge, et le seul geste qu'il fait fend le sol.
  shots:[
   [132,t=>{cam([0,1.6,10,.7,0,1.9,0,40,.05],[132,1.45,3.8,1.1,0,1.35,0,38,0]);me({turn:PI/2,play:act([0,wait])});shade(0,0,1.8);for(let i=0;i<14;i++){const c=(rand(i)+t*.0035)%1;fx(M.SHARD,(rand(i+3)-.5)*10+sin(t*.03+i)*.4,6*(1-c),(rand(i+5)-.5)*5+1,.14,.08,5,0,{rot:t*.03+i,extra:0})}word(28,80,'静',1260,280,190)},[[0,'profondeurs',.4],[40,'souffle_lourd',.3,.5]]],
   [154,t=>{const l=x=>[...wait.slice(0,4),x,...wait.slice(5)];mood(.12);cam([0,1.95,2.6,2.35,0,2.05,0,40,0],[64,1.45,2.2,2.4,0,2.12,0,38,-.04],[154,.95,2.3,2.1,0,2.1,0,40,.03]);
    me({turn:mix(PI/2,.1,io(span(t,58,92))),play:act([0,l(1.57)],[22,l(1.57)],[54,l(2.7)],[90,l(1.15)],[154,l(1.05)])});shade(0,0,1.8);fx(M.GLOW,0,1.3,-1.4,4,4,5,0,{alpha:.25*span(t,60,120)});say(14,60,'line.lin_1');say(104,44,'line.lin_2')},[[8,'dit_lin',1]]],
   [116,t=>{const up=stand({s:[-.06,1.13,-.02,1.1],look:[1.2,-.1],h:[[.3,1.25,-.4],[.1,1.2,.42]],f:[[.42,.8,-.2],[-.1,.119,.12]],toe:[.35,0]}),land=t>=70,q=(t-70)/46;mood(land?.7:0);hit(70,.55,22);flash(70,5,.6);
    cam([0,.55,3.6,.35,.2,1.35,0,56,.1],[68,.3,3.3,.4,.25,1.4,0,54,-.05],[78,.8,4.6,.9,.2,.9,0,78,.12],[116,1.15,6.2,2.6,.2,.8,0,66,0]);me(land?{key:'heavyD',t:contact(5,'heavyD')+min(2,q*6),glow:.4}:{play:act([0,stand({s:[0,1.12,0,1.1],look:[1.2,0]})],[44,up],[66,up])});shade(0,0,1.8);
    if(land){const k=out(min(1,q*2.4));fx(M.CRACK,.5,.03,0,15*k,-8*k,5,.1+q*.2);fx(M.RING,.5,.04,0,20*q+1,-(20*q+1),5,q);rubble(.5,.05,26,t-70,7)}word(70,34,'ズンッ!!',1130,230,210,.06)},[[8,'souffle',.25,.5],[70,'seisme',1],[70,'lourd',1,.6],[71,'fissure',.8,.8]]],
   [86,t=>{const fall=span(t,56,68),drop=t>=68,dust=stand({s:[0,1.12,.02,1.1],look:[.95,-.3],h:[[.46,1.3,-.02],[.42,1.42+.05*sin(t*.35),.16]]}),end=stand({s:[0,1.12,0,1.1],look:[.9,0],h:[[-.2,1.05,-.24],[-.2,1.05,.24]]});mood(.5);hit(67,.25,12);cam([0,.25,4.2,.5,0,1.35,0,58,.1],[86,1.4,3,.9,0,1.25,0,52,-.06]);me({play:act([0,dust],[44,dust],[58,end]),glow:.2});shade(0,0,1.8);fx(M.CRACK,0,.03,0,12,-7,5,.3);
    for(let i=0;i<24;i++){const a=TAU*rand(i),r=1.6+2.8*rand(i+4),h=(.8+2.8*rand(i+7))*out(min(1,(t+14)/40));stone(cos(a)*r,max(.12,h*(1-into(fall))+.05*sin(t*.08+i)),-abs(sin(a)*r)+.3,.12+.26*rand(i+2),i+(drop?0:t*.02),i)}},[[0,'ombre_appel',.6],[67,'roche_choc',.7,.8]]],
   [116,t=>{mood(.5);for(let i=0;i<5;i++)hit(4+i*5,.05,4);cam([0,-.2,6.4,2.8,0,1.4,0,66,-.22],[34,.72,4.2,1.1,-.1,1.3,0,54,.02],[116,.86,3.8,1.1,-.1,1.3,0,51,0]);
    const fist=y=>stand({s:[0,1.06,.04,1.1],look:[.95,-.05],h:[[.46,y,-.07],[.46,y,.07]],f:[[.3,.119,-.22],[-.26,.119,.22]]});me({glow:.3,play:act([0,wait],[16,fist(1.36)],[116,fist(1.32)])});shade(0,0,2.2);
    for(let i=0;i<5;i++){const a=PI/2+(i-2)*.72,k=out(span(t,4+i*5,13+i*5));if(k)fx(M.CIRCLE,cos(a)*2.15,1.15+sin(a)*1.55,-1.1,mix(3,1.15,k),mix(3,1.15,k),5,0,{rot:t*.03*(i%2?1:-1),extra:k})}fx(M.RING,0,.04,0,9,-4,5,.3+(t%30)/50,{alpha:.7});fx(M.GLOW,0,1.3,-1.4,5,5,5,0,{alpha:.45})},[...[0,1,2,3,4].map(i=>[4+i*5,'sceau',.6+.05*i,1.1-.05*i]),[34,'voix_lin',1]]]]},
 {// Arun : la gratitude d'abord, la bête ensuite.
  shots:[
   [116,t=>{const u=t/116;mood(.2+.2*u);cam([0,-1,7,5.6,0,1,0,52,.2],[116,.95,3.1,1,0,1.1,0,47,0]);me({anim:'crouch',arms:0,legs:0,play:act([0,stand({s:[0,0,.3,1.2],look:[1.05,-.35],h:[[.5,1.4,-.07],[.5,1.4,.07]]})],[80,stand({s:[0,0,.3,1.2],look:[1.05,-.35],h:[[.5,1.4,-.07],[.5,1.4,.07]]})],[108,stand({s:[0,0,.2,1.2],look:[1.05,0],h:[[.5,1.45,-.07],[.5,1.45,.07]]})])});shade(0,0,1.8);fx(M.CIRCLE,0,.04,0,5.4,-5.4,6,0,{rot:t*.008,extra:min(1,u*1.6)});
    for(let i=0;i<14;i++){const b=i*TAU/14,on=span(u*1.5-i/14,0,.25);if(on)fx(M.AURA,cos(b)*2.5,.45*on,sin(b)*2.5,.45*on,.95*on,6,0,{seed:i})}word(26,76,'祈',1250,290,210)},[[4,'gong',1],[40,'esprit_appel',.4,.8]]],
   [104,t=>{const w=sin(t*.09),g=k=>stand({s:[-.04,1.1,-.02,1.35],look:[1.35,.06],h:[[.12,1.6+.22*w,-1],[.12,1.6-.22*w,1]],f:[[.36,.62+.1*k,-.2],[-.06,.119,.06]],toe:[-.3,0]});mood(.35);cam([0,2,5.2,.45,0,1.5,0,54,-.1],[104,-.1,3.9,1.2,0,1.6,0,54,.08]);
    me({turn:-.5+t*.012,arms:0,play:act([0,g(0)],[26,g(1)],[52,g(0)],[78,g(1)],[104,g(0)])});shade(0,0,1.6);fx(M.CIRCLE,0,.04,0,5.4,-5.4,6,0,{rot:t*.02,extra:1});for(let i=0;i<14;i++){const b=i*TAU/14+t*.004;fx(M.AURA,cos(b)*2.7,.5,sin(b)*2.7,.45,1,6,0,{seed:i})}},[[0,'souffle',.35,.7],[52,'souffle',.35,.75],[78,'gong',.5,1.15]]],
   [236,t=>{const wai=(y,l,d)=>stand({s:[0,y,l,1.2],look:[1,d],h:[[.48,1.74-l*.3,-.07],[.48,1.74-l*.3,.07]]}),n=t<128?0:min(3,1+floor((t-128)/18)),k=span(t,122,190),v=(t-128)%18;mood(.2+.8*k);for(let i=0;i<3;i++)hit(128+i*18,.12+.04*i,8);hit(186,.22,20);
    cam([0,.85,3.6,1.6,0,1.95,0,44,.03],[96,.6,2.8,1.85,0,2.1,0,42,0],[122,.6,2.8,1.7,0,2.05,0,44,0],[184,.32,4,.6,0,1.75,0,62,.12],[204,.22,2.3,1.35,.1,1.95,0,68,.02],[236,.14,1.9,1.6,.2,2,0,70,-.06]);
    me({arms:n,glow:.4*k,play:act([0,wai(1.12,.02,0)],[24,wai(1.12,.02,0)],[52,wai(1.06,.42,-.35)],[80,wai(1.06,.42,-.35)],[112,wai(1.1,.12,-.3)],[136,stand({s:[0,1.02,.14,1.15],look:[1,-.12],h:[[.5,1.3,-.5],[.42,1.3,.5]],f:[[.36,.119,-.26],[-.36,.119,.26]]})],[182,stand({s:[0,.98,.2,1.15],look:[1,-.04],h:[[.56,1.5,-.46],[.5,1.5,.46]],f:[[.42,.119,-.28],[-.42,.119,.28]]})],[200,stand({s:[.1,.92,.42,1.15],look:[1.05,.02],h:[[.74,1.66,-.4],[.7,1.5,.42]],f:[[.46,.119,-.3],[-.46,.119,.3]]})])});shade(0,0,2);
    if(n&&t<182)fx(M.RING,0,1.6,0,1.5+v*.35,1.5+v*.35,6,v/18,{near:-.8});for(let i=0;i<14;i++){const b=i*TAU/14+t*.004,h=1+1.6*k;if(cos(b-.4)<.6)fx(M.AURA,cos(b)*2.9,h*.5,sin(b)*2.9,.45+.4*k,h,6,0,{seed:i})}
    const r=out(span(t,180,196));if(r)fx(M.TIGER,-2.6,2.5,-.9,7*r,7*r,6,0,{alpha:.95});say(10,82,'line.arun_1');say(110,60,'line.arun_2');say(182,50,'line.arun_3')},
    [[8,'dit_arun',1],[128,'esprit_choc',.5,1.1],[146,'esprit_choc',.6,1],[164,'esprit_choc',.7,.9],[196,'tigre',.55]]],
   [116,t=>{const k=out(span(t,0,14));mood(.3);hit(0,.3,22);flash(0,4,.5);cam([0,1.9,7.4,3.6,0,2.2,0,72,.26],[30,1.08,4.9,.5,-.1,1.9,0,60,-.04],[116,.88,4.3,.85,-.1,1.85,0,59,0]);me({anim:'win',arms:3,glow:.35});shade(0,0,2);fx(M.TIGER,F.by?-2.9:1.5,3.3,-1.6,mix(3.5,6.4,k),mix(3.5,6.4,k),6,0,{alpha:.95});
    fx(M.RING,0,.05,0,14,-14,6,min(1,t/26));for(let i=0;i<16;i++){const c=(rand(i)+t*.016)%1;fx(M.SHARD,(rand(i+3)-.5)*6,c*5,(rand(i+6)-.5)*3,.14*(1-c)+.03,.07,6,0,{rot:i+t*.1})}word(2,26,'ガオォォ!!',F.by?1180:420,220,150,-.08)},[[0,'tigre',1],[2,'esprit_ultime',.6],[24,'voix_arun',1]]]]},
 {// Mako : la chasse. Elle tourne, elle écoute, elle prend son temps.
  shots:[
   [124,t=>{const u=t/124,b=1.4-(u*.55+u*u*.45)*7.2,r=mix(8,2.3,u),x=cos(b)*r,z=sin(b)*r;mood(1);view([0,.5+.06*sin(t*.09),0],[cos(b+.12)*r,.45,sin(b+.12)*r],mix(46,62,u),.1*sin(t*.05));me({anim:'deep',x,z,turn:PI/2-b,s:1.5});
    for(let i=0;i<7;i++){const a=b+.1+i*.09;fx(M.RING,cos(a)*r,.03,sin(a)*r,.7+i*.3,-(.35+i*.14),7,.2+i*.1)}black(into(span(t,114,124)))},[[0,'profondeurs',.8],[24,'coeur',.8],[62,'coeur',.8],[94,'coeur',.9,1.1]]],
   [88,t=>{const u=t/88,x=mix(-9,6,u);mood(0);cam([0,2.7,7.5,3.3,-8.6,4.5,-.4,58,.2],[44,1.5,5.8,4.3,-1.5,4.6,-.4,58,-.03],[88,.4,5.6,5.6,6,4.6,-.4,64,-.16]);shark(x-1.2,3.7,-1.5,-PI/2+.05*sin(t*.2),.12+.2*span(t,50,80),1.5);me({key:'specialF',t:arrive(7,'specialF'),x:x+.2,y:5+.1*sin(t*.2),roll:.1*sin(t*.35),vx:.3,glow:.3});
    for(let i=0;i<24;i++){const c=(rand(i)+t*.03)%1;fx(M.BUBBLE,x+.5-c*7,4.7+(rand(i+3)-.4)*2.6+c,(rand(i+5)-.5)*2.4,.14+.2*rand(i),.14+.2*rand(i),7,0,{seed:i})}word(12,50,'ズズズ…',420,230,120,-.06)},[[0,'plongee',.5,.8],[2,'abysse_appel',.6,.8]]],
   [54,t=>{const u=t/54,y=mix(-2.4,3.4,out(min(1,u*1.7)))-3.4*into(span(t,30,54)),q=span(t,2,40);mood(1);hit(2,.3,16);flash(2,5,.6);cam([0,1.4,5.4,.25,0,.8,0,68,-.26],[28,.85,5.8,1.6,0,3.1,0,66,.04],[54,.4,6,3.2,0,1.8,0,62,.14]);me({key:'specialU',t:arrive(7,'specialU'),y:max(0,y),turn:t*.17,glow:.4});
    for(let i=0;i<7;i++){const h=(7-abs(i-3)*1.3)*sin(PI*min(1,q*.85+.1));if(h>0)fx(M.BEAM,(i-3)*.75,h/2-.3,-1.3,2.4,h,7,.05+q*.6,{seed:i})}fx(M.RING,0,.05,0,15*q+1,-(15*q+1),7,q);
    for(let i=0;i<26;i++){const a=PI*(.15+.7*rand(i)),v=9*(.5+rand(i+7)),h=v*sin(a)*q-9*q*q;if(h>-.2)fx(M.ORB,cos(a)*v*q,h,rand(i+4)*3-1.4,.3*(1-q*.4),.36*(1-q*.4),7)}word(3,34,'ザバァン!!',1130,250,160,-.06)},[[0,'geyser',.9],[2,'plongee',.8,1.2]]],
   [204,t=>{const beats=[6,46,82,110,132,150,164,176],pulse=beats.reduce((m,k)=>max(m,t>=k?1-(t-k)/9:0),0),f=[[.46,.119,-.34],[-.5,.119,.34]],low=(n,l,x=0)=>stand({s:[.04+x,.84,.62,1.15],look:[l,n],h:[[.62+x,.62,-.42],[.42+x,.66,.5]],f});mood(.55-.4*span(t,60,190));
    const w=curve(t,[[0,1.6,4.2,.5,0,1.05,0,52,-.12],[100,.5,3,1,.1,1.62,0,50,.08],[204,.12,1.7,1.6,.4,1.88,0,58,-.05]],true);cam([t,...w.slice(0,6),w[6]-3.5*pulse,w[7]],[t+1,...w.slice(0,6),w[6]-3.5*pulse,w[7]]);
    me({play:act([0,low(0,1.4)],[36,low(.26,1.1)],[70,low(-.2,1)],[106,low(.2,1.15,.04)],[150,low(-.05,1.1,.1)],[188,low(.08,1.15,.16)],[196,stand({s:[.3,.9,.6,1.15],look:[1.15,.1],h:[[1,1.7,-.16],[1,1.1,.16]],f})]),glow:.15+.35*pulse});shade(0,0,2);
    fx(M.RING,.2,.04,0,1+9*(1-pulse),-(1+9*(1-pulse)),7,pulse?1-pulse:1);say(10,92,'line.mako_1');say(128,52,'line.mako_2');F.jaws=out(span(t,190,202))},
    [[6,'coeur',.8],[8,'dit_mako',1],[46,'coeur',.6],[82,'coeur',.7,1.05],[110,'coeur',.8,1.1],[132,'coeur',.6,1.15],[150,'coeur',.7,1.2],[164,'coeur',.8,1.3],[176,'coeur',.9,1.4],[196,'morsure',1]]],
   [116,t=>{const r=out(span(t,2,26));F.jaws=1-out(span(t,0,9));mood(1);hit(0,.2,18);cam([0,1.8,7.4,.4,0,1.3,0,72,-.24],[32,1.1,5.2,.5,-.1,1.75,0,62,.04],[116,.9,4.7,.8,-.1,1.7,0,60,0]);me({anim:'win',glow:.3});shade(0,0,2);shark(F.by?-3.6:2.3,mix(-7,1.5,r),-3.4,(F.by?-.12:.12)+.04*sin(t*.15),.25+.65*abs(sin(t*.11)),1.5,.7);
    for(const s of [-1,1])for(let i=0;i<3;i++)fx(M.BEAM,s*(2+i*.9),1.6-i*.3,-2.6,2.2,(4.6-i)*sin(PI*min(.8,.2+t/60)),7,.1+t/90,{seed:i+s});fx(M.RING,0,.05,0,13,-13,7,min(1,t/28));
    for(let i=0;i<16;i++){const c=(rand(i)+t*.014)%1;fx(M.BUBBLE,(rand(i+3)-.5)*6,c*4.6,(rand(i+6)-.5)*2.4+.4,.16+.16*rand(i),.16+.16*rand(i),7,0,{seed:i})}},[[0,'abysse_ultime',.7],[14,'voix_mako',1]]]]},
 {// Ewan : le gentleman. L'univers entier peut bien attendre qu'il ait fini son coup.
  shots:[
   [108,t=>{const x=mix(-3.6,0,min(1,t/104));cam([0,1,24,13,0,6,0,72,.55],[58,.85,8,3,-1.5,1.7,0,58,-.12],[108,1.05,4.4,1.1,0,1.5,0,50,0]);const p=[.12+.1*sin(x*3.8),1.02,-.42];
    me({anim:'run',travelled:x+20,x,vx:.06,legs:0,play:act([0,stand({s:[0,1.12,.02,1.4],look:[1.35,.04],h:[p,[-.3,1.1,.16]],club:[.25*sin(x*3.8),-1,0]})])});shade(x);
    for(let i=0;i<30;i++){const a=.95+(rand(i)-.5)*1.1,r=5+20*rand(i+4);stone(cos(a)*r,2+9*rand(i+7),sin(a)*r,.2+.7*rand(i+2),t*.02+i,i)}},[[0,'cosmos',.7],[30,'pas',.4,.8],[62,'pas',.4,.8],[92,'pas',.4,.8]]],
   [92,t=>{const f=[[.2,.119,-.18],[-.16,.119,.18]],c=[.15,-1,.02],h0=[.42,1.02,-.3],p=me({play:act([0,stand({s:[0,1.13,.02,1.15],look:[1.1,0],h:[h0,[.1,1,.44]],f,club:c})],[26,stand({s:[0,1.13,-.02,1.1],look:[.9,.12],h:[h0,[.42,1.45,.78]],f,club:c})],[60,stand({s:[0,1.13,-.04,1.1],look:[.95,.34],h:[h0,[.42,1.5,.8]],f,club:c})],[92,stand({s:[0,1.13,0,1.1],look:[1,.1],h:[h0,[.4,1.4,.74]],f,club:c})])}),[x,y,z]=hand(p,1);
    cam([0,1.25,1.9,1.75,.4,1.8,.3,46,.08],[50,.75,1.9,1.9,.35,2,.25,46,-.04],[92,.45,2.7,1.5,.05,1.8,0,46,.02]);shade(0);
    // Il lâche une pincée d'herbe : elle monte.
    if(t>28)for(let i=0;i<20;i++){const q=(t-28-i*1.6)/40;if(q>0&&q<1.3)fx(M.SHARD,x+q*q*(1.2+rand(i))*.9+.1*sin(q*9+i),y+.1+q*1.1+.25*rand(i)*q,z+(rand(i+3)-.5)*q,.09,.035,i%3?2:8,0,{rot:i+t*.1})}word(44,40,'…風',1260,260,140)},[[28,'souffle',.3,.8],[32,'gravite_appel',.35,.9]]],
   [118,t=>{const s=min(t,58)*.06-(t<40?0:.03*(min(t,58)-40)**2/18),f=[[.2,.119,-.18],[-.16,.119,.18]],c=[.15,-1,.02],h0=[.42,1.02,-.3],q=y=>stand({s:[0,1.13,.04,1.1],look:[.95,y],h:[h0,[.2,2.1,.66]],f,club:c});
    cam([0,1,5.4,1.1,0,1.7,0,56,.12],[56,.6,2.9,1.7,.05,1.95,0,42,0],[118,.5,2.5,1.75,.05,1.98,0,40,0]);me({play:act([0,stand({s:[0,1.13,0,1.1],look:[1.2,.1],h:[h0,[.1,1,.44]],f,club:c})],[24,stand({s:[0,1.13,0,1.1],look:[1.3,.12],h:[h0,[.1,1,.44]],f,club:c})],[40,q(-.04)],[84,q(-.04)],[96,q(-.24)],[110,q(0)])});shade(0);
    // Le vacarme des astres s'arrête net quand il le demande.
    for(let i=0;i<34;i++){const a=i*TAU/34+s*(1+.6*rand(i)),r=2.4+2.6*rand(i+4);stone(cos(a)*r,.5+3.2*rand(i+7),sin(a)*r-.6,.12+.36*rand(i+2),s*3+i,i)}say(34,74,'line.ewan_1')},[[0,'grillage',.35,.6],[4,'seisme',.5,1.3],[32,'dit_ewan',1]]],
   [58,t=>{const at=32,on=t>=at,f=t-at;hit(at,.35,10);flash(at,5,.7);cam([0,2.1,4.2,.45,.2,1.2,0,58,-.1],[30,2.5,4.4,1,.3,1.3,0,58,0],[40,2.65,4.8,1.1,1.8,1.8,0,66,.06],[58,2.8,6,1.2,4.6,2.8,0,70,.14]);
    me(on?{key:'throw',t:min(12,f*.9),x:-.55,act:{releaseKey:'ult',releaseDirection:1},glow:.45}:{hold:t<16?mix(10,23,out(t/16)):mix(23,36,into(span(t,16,at))),x:-.55,glow:.3});shade(-.55);
    tee(1.1+(on?f*.26:0),.27+(on?f*.13:0),on?f*.06:0,-f*.8);if(on){burst(1.1,.4,.2,3.6,f/12,8);line(M.STREAK,[1.1,.3,0],[1.1+f*.26,.27+f*.13,f*.06],.3,8,.1)}word(at,24,'カキィン!!',440,240,150,-.12)},[[18,'souffle',.7,.6],[32,'swing',1],[32,'ko_depart',.6,1.1]]],
   [70,t=>{const u=t/70,x=mix(4,62,u),y=18+3*sin(u*PI),g=mix(4,34,into(u)),a=-1.2+3.6*u;view([x-2.3,y+sin(a)*.8,cos(a)*.9],[x+5,y+.1,0],mix(70,92,u),mix(-.6,.6,io(u)));flash(62,10,1);
    tee(x,y,0,t*.7,1.3);fx(M.HOLE,x+34-u*20,y+2,-3,g,g,8,0,{extra:2.2,rot:-.25,seed:2});for(let i=0;i<26;i++){const d=((rand(i)*60-u*110)%60+60)%60-6,b=TAU*rand(i+4),q=2.6+5*rand(i+2);stone(x+d,y+cos(b)*q,sin(b)*q,.25+.7*rand(i+7),t*.04+i,i)}
    line(M.STREAK,[x-7,y,0],[x-.1,y,0],.5,8,.05);rush([x+2,y,0],[-1,0,0],24,3.2,10,8,1.8)},[[0,'gravite_choc',.5],[4,'souffle_lourd',.8,.7],[60,'implosion',1]]],
   [116,t=>{const k=out(span(t,0,18)),hx=F.by?-2.4:2.4,s=mix(1,4.6,k)*(1+.25*sin(PI*span(t,0,10)));hit(0,.18,12);cam([0,1.7,6.6,3.2,0,1.8,0,68,.22],[32,1.02,4.7,.6,-.1,1.75,0,61,-.03],[116,.86,4.3,.95,-.1,1.75,0,58,0]);me({anim:'poster',glow:.25});shade(0,0,1.8);
    fx(M.HOLE,hx,3.9,-3,s,s,8,0,{extra:2.2,rot:-.3});fx(M.RING,hx,3.9,-2.8,3+t*.3,3+t*.3,8,min(1,t/24));
    fx(M.CIRCLE,0,.04,0,5,-5,8,0,{rot:t*.02,extra:1});for(let i=0;i<14;i++){const b=t*.02+i*TAU/14;stone(cos(b)*2.9,1.4+.7*sin(i*2.3)+.1*sin(t*.08+i),sin(b)*1.6-1.2,.08+.12*rand(i),t*.03+i,i)}},[[0,'gravite_ultime',.5],[12,'voix_ewan',1]]]]}
 ];
 // Sons d'une entrée : chaque plan porte les siens, comptés depuis son début.
 for(const e of entrances){let n=0;e.cues=e.shots.flatMap(([l,,q])=>{const r=q.map(([at,...cue])=>[at+n,...cue]);n+=l;return r})}
 function confetti(n,t,x=0){for(let i=0;i<n;i++){const c=(rand(i)+t*.01)%1;fx(M.SHARD,x+(rand(i+3)-.5)*10,6.5*(1-c),(rand(i+5)-.5)*7-.4,.26,.11,[2,0,10][i%3],0,{rot:t*.15+i})}}
 // Paroi de Malo : debout (a < 0, fissurée de k), puis en éclats.
 function paroi(w,a,k){for(let i=0;i<30;i++){const x=w+.3*(i%2)+k*rand(i),y=.5+floor(i/6)*.95,z=(i%6-2.5)*1.02;if(a<0)stone(x,y,z,.66,(i%5)*.06+k*rand(i+2),i);else{const v=1+2*rand(i);stone(x+a*.2*v,max(.2,y+a*.15*v-a*a*.011),z*(1+a*.08),.62*max(.1,1-a/50),a*.2+i,i)}}}
 function tee(x,y,z,spin,s=1){ball(8,x,y,z,s,spin)}
 function ball(id,x,y,z,s,spin){const o=prop('ballon'+id,()=>makeBall(id));o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(spin*.3,spin*.5,-spin)}
 function shark(x,y,z,roll,open,s,turn=0){
  const o=prop('requin',makeShark);o.set(0,0,-99,1,open);o.ink(0);
  o.root.rotation.order='ZXY';o.root.rotation.set(0,turn,roll);o.root.scale.setScalar(s);o.root.position.set(x,y,z);
 }
 function hoop(x,y,t,turn=0){
  const o=prop('anneau',()=>{
   const g=new THREE.Group(),mat=c=>new THREE.MeshStandardMaterial({color:c,flatShading:true,roughness:.6,emissive:c,emissiveIntensity:.45}),rim=new THREE.Mesh(new THREE.TorusGeometry(.95,.07,6,16),mat(0xff7a1a));
   rim.rotation.x=PI/2;const board=new THREE.Mesh(new THREE.BoxGeometry(.12,1.9,3),mat(0xe9f0ff)),square=new THREE.Mesh(new THREE.BoxGeometry(.14,.75,1),mat(0x2f6bff)),pole=new THREE.Mesh(new THREE.BoxGeometry(.3,5,.3),mat(0x12205e));
   board.position.set(-1.25,.75,0);square.position.set(-1.24,.5,0);pole.position.set(-1.6,-1.6,0);g.add(rim,board,square,pole);return g});
  o.position.set(x,y,0);o.rotation.y=turn;for(let i=0;i<10;i++){const a=i*TAU/10,b=a+TAU/10;for(const [p,q] of [[a,b],[b,a]])line(M.SEG,[x+cos(p)*.95,y,sin(p)*.95],[x+cos((p+q)/2)*.6,y-1.15,sin((p+q)/2)*.6],.035,0,0,{extra:2})}
 }
 // But : poteaux et mailles, le fond recule de b sous le choc.
 function goal(x,b){
  const at=(z,y)=>{const d=hypot(z,y-1.9)/2.6;return [x+1.2+b*2.1*max(0,1-d*d),y,z]};
  for(let i=-5;i<=5;i++)for(let j=0;j<6;j++){const z=i*.8,y=j*.6;line(M.SEG,at(z,y),at(z,y+.6),.03,2,0,{extra:2});if(i<5)line(M.SEG,at(z,y+.6),at(z+.8,y+.6),.03,2,0,{extra:2})}
  for(const [a,c] of [[[x,0,-4],[x,3.6,-4]],[[x,0,4],[x,3.6,4]],[[x,3.6,-4],[x,3.6,4]]])for(const [layer,w] of [[0,.34],[2,.2]])line(M.SEG,a,c,w,2,0,{extra:layer});
 }
 function rubble(x,y,count,age,force){for(let i=0;i<count;i++){const q=age/60*2,a=PI*(.12+.76*rand(i*3)),v=force*(.5+.7*rand(i+4)),h=v*sin(a)*q-7.4*q*q;if(h>-.4)stone(x+cos(a)*v*q,y+max(0,h),2*rand(i+9)-1,.12+.2*rand(i+6),i+age*.17,i)}}

 // ── Déroulement.
 const length=(id,list=reels)=>list[id].shots.reduce((n,[l])=>n+l,0);
 // Entrées : leur place se lit dans `intro` (main.js), le décompte du début de match. Rien à lancer, à arrêter ni à remettre à zéro.
 function entry(){
  const n=intro-countdown;if(n<=0)return null;
  const last=length(game.ids[1],entrances),by=+(n<=last),id=game.ids[by],end=length(id,entrances);
  return {by,id,end,t:end-n+(by?0:last),enter:true};
 }
 const opening=g=>cfg.films?length(g.ids[0],entrances)+length(g.ids[1],entrances):0;
 // Un pas d'entrée ; skip passe à la suivante. Rend le nouveau décompte.
 function enter(skip){
  const s=entry();if(skip)return countdown+(s.by?0:length(game.ids[1],entrances));
  for(const [at,...cue] of entrances[s.id].cues)if(at===s.t){sound('finFilm',s.id,1,cue);if(cue[0].startsWith('dit_'))duck(3.4,8)}
  return intro-1;
 }
 const trigger=e=>e.key==='ult'&&(e.type==='grip'||e.type==='finish');
 function start(g,by){
  const id=g.ps[by].id;seq={by,id,t:-1,end:length(id),last:null};
  duck(seq.end/60,reels[id].duck||9);
 }
 // Événements d'un pas de duel : vrai quand la cinématique les prend en charge (elle rendra le coup final à la fin).
 function take(g){
  if(seq?.last)return false;
  const scene=!seq&&cfg.films&&g.events.find(e=>scenes[e.type]);
  if(scene){const p=g.ps[scene.i],reel=scenes[scene.type];seq={by:scene.i,id:p.id,t:-1,reel,at:{x:clamp(p.x,-10,10),face:p.face},end:reel.shots.reduce((n,[l])=>n+l,0),last:g.events.slice()};duck(seq.end/60,9);return true}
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
  if(++seq.t<seq.end){for(const [at,...cue] of reelOf(seq).cues)if(at===seq.t)sound('finFilm',seq.id,1,cue);return seq.last?'wait':'run'}
  if(!seq.last){seq.t=seq.end-1;return 'run'}
  const last=seq.last;stop();return last;
 }
 function stop(){seq=null}
 // Un pas de film rendu seul : préparation avant le duel, captures.
 const voir=s=>{c=ctx;seq=s;try{draw()}finally{stop()}};
 // Un rendu de chaque plan avant le duel, un par étape : accessoires et matières sont prêts, le premier ultime ne saccade pas.
 function warm(g){
  const jobs=[];if(!cfg.films)return jobs;
  for(const enter of intro>countdown?[true,false]:[false])for(const [by,id] of [[0,g.ids[0]],[1,g.ids[1]],...(g.emprunts?.gestes[4]?[[0,g.emprunts.gestes[4].id]]:[])]){const list=enter?entrances:reels;let t=0;for(const [n] of list[id].shots){const s={by,id,t:t+n-6,end:length(id,list),enter};jobs.push(()=>voir(s));t+=n}}
  if(g.boss)for(const reel of Object.values(scenes)){let t=0;const end=reel.shots.reduce((n,[l])=>n+l,0);for(const [n] of reel.shots){const s={by:g.boss.i,id:BOSS,t:t+n-6,end,reel};jobs.push(()=>voir(s));t+=n}}
  return jobs;
 }
 function draw(){
  const s=seq||entry(),{id,by}=s,T=max(0,min(s.t,s.end-1)),{shots,lab}=reelOf(s);let t=T,k=0;
  while(t>=shots[k][0])t-=shots[k++][0];
  // Un film de laboratoire peut emprunter le ciel d'une discipline : troisième valeur du plan, quand c'est un nombre.
  const sky=lab?+(Number.isInteger(shots[k][2])?shots[k][2]:-1):id;
  F={T,t,id,by,at:s.at,lab,plate:s.enter&&!lab&&k===shots.length-1,enter:s.enter,pal:id,corps:[],e:0,shake:0,flash:0,black:0,jaws:0,words:[]};
  clearWorld();used.clear();retro.fog();
  vfx.film(T/60,(q,st,modes)=>{quad=q;stone=st;M=modes;shots[k][1](t);return F.e},sky);
  // Lumière principale du côté de l'objectif, contre-jour coloré en face.
  lighting.cinema({eye,tint:lab&&sky<0?'#58ffe6':vfx.palettes[sky<0?id:sky][2],dim:id===5||id===7?.62:lab&&sky<0?.8:.95});
  present(world,lens);
  for(const o of used){if(lab)o.skin.color.set(0xffffff);o.root.rotation.set(0,0,0);o.root.rotation.order='XYZ';o.glow(0,0)}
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
  if(T<8&&!F.lab)for(let i=0;i<9;i++){const w=210*(1-out(span(T,i*.35,5+i*.35)));if(w>0){c.save();c.translate(-60+i*215,450);c.rotate(.22);c.fillStyle=pal[i%4===3?3:i%3];c.fillRect(-w/2-6,-700,w+12,1400);c.restore()}}
  if(F.flash){c.globalAlpha=min(1,F.flash)*(cfg.flash?1:.35);c.fillStyle=cfg.flash?pal[3]:'#0b0710';c.fillRect(0,0,1600,900);c.globalAlpha=1}
  c.fillStyle='#07040b';c.fillRect(0,0,1600,bar);c.fillRect(0,900-bar,1600,bar);
  if(F.plate)plate(id,F.by,F.t-8);
  if(F.say&&cfg.subs){c.globalAlpha=F.say[1];label(subtitle(F.say[0]),800,867,36*textScale(),paper,'center',1500);c.globalAlpha=1}
  for(const [t,n,text,x,y,size,angle] of F.words)letters(text,x+(cfg.shake&&t<8?sin(t*9)*5:0),y,size*(t<4?1.7-.175*t:1+t*.0025),pal,angle,min(1,(n-t)/4));
 }
 // Le nom de l'athlète glisse depuis le côté de son joueur.
 function plate(id,by,t){
  if(t<0)return;const pal=vfx.palettes[id],k=out(min(1,t/9)),left=by?900:90,x=left+(by?1:-1)*900*(1-k)+(by?-1:1)*t*.5,name=nameOf({id,i:by}).toUpperCase(),sport=tr(fighters[id].sport).toUpperCase();
  track(x+26,772,500,12,colors[by]);title(name,x+58,622,Math.min(470,name.length*104),118,ink);title(name,x+52,616,Math.min(470,name.length*104),118,paper);
  outlined(sport,x+40,752,30,pal[2]);
 }
 function letters(text,x,y,size,pal,angle,alpha){
  c.save();c.translate(x,y);c.rotate(angle);c.transform(1,0,-.16,1,0,0);c.globalAlpha=alpha;
  c.font='900 '+size+'px "Yu Gothic UI","Yu Gothic",Meiryo,"MS PGothic",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.lineWidth=size*.3;c.strokeStyle='#0b0710';c.strokeText(text,size*.04,size*.05,1500);c.lineWidth=size*.13;c.strokeStyle=pal[3];c.strokeText(text,0,0,1500);c.fillStyle=pal[1];c.fillText(text,0,0,1500);c.restore();
 }
 // Outils prêtés à chimere/cinema.js et venus/cinema.js. lab : l'arène elle-même sert de décor, à l'horloge du film.
 const kit={view,fx,cam,stand,act,shade,mood,word,prop,hand,mix3,line,bolt,rush,burst,hit,flash,black,say,curve,span,io,out,into,mix,rand,me,foe,hurt,caught,rubble,ball,stone:(...a)=>stone(...a),lab:id=>{stageFor(id,F.T/60);return stages[id]},get F(){return F},get M(){return M}};
 return {kit,scenes,curve,voir,take,step,draw,stop,start,warm,length,reels,entrances,opening,enter,get on(){return !!(seq||entry())},get seq(){return seq}};
})();
