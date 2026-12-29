'use strict';
// MODE ARCADE, présentation : les écrans du parcours et leur enchaînement. Les règles sont dans arcade/regles.js.
// L'intensité est un nombre continu : couleurs, flammes, cadrage, lumière et musique en découlent, sans palier visible.
const upgradeArt=Object.assign(new Image(),{src:upgradeImage}),upgradeOrder=Object.keys(arcadeUpgrades);
// Icône d'une amélioration ; après la dernière, la médaille des parcours terminés.
function drawUpgrade(i,x,y,size){if(upgradeArt.naturalWidth)c.drawImage(upgradeArt,i%9*160,Math.floor(i/9)*160,160,160,x-size/2,y-size/2,size,size)}
const arcade=(()=>{
 const {sin,cos,min,max,abs,floor,PI,sqrt}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,out=k=>1-(1-clamp(k,0,1))**3,back=k=>{k=clamp(k,0,1)-1;return 1+2.4*k*k*k+1.4*k*k},rand=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)};
 const lens=new THREE.PerspectiveCamera(34,16/9,.1,200),HUE=22,ACCENT=23,screens=['arcade','intensity','rivals','reward','versus','continue','ranking'];
 let data=ArcadeSave.read(),run=null,on=false,D=null,age=0,S={},hue=[],last=0;

 // ── Couleur de l'intensité : quatre tons par palier, fondus de l'un à l'autre.
 const ramp=[[0,['#0b3a66','#3fa9dc','#a9f3ff','#ffffff'],['#0b3a66','#58c8f0','#d4fbff','#ffffff']],[.3,['#04433f','#12b58a','#7dffc8','#f4fff8'],['#063a5a','#1fc4e8','#9df6ff','#ffffff']],
  [.5,['#6a3504','#f0a012','#ffe25a','#fffbe0'],['#5a4a10','#ffd23f','#fff3a0','#ffffff']],[.7,['#5e0a12','#f0431a','#ffae2a','#fff4c0'],['#6a1408','#ff7a1a','#ffe070','#ffffff']],
  [.9,['#3a0638','#e0124a','#ff6a3a','#ffe6c8'],['#1a0440','#8a1cf0','#e08aff','#ffffff']],[1,['#3a2c6a','#a68cff','#fff0ff','#ffffff'],['#2a0a5a','#ff4fb0','#ffe25a','#ffffff']]];
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=v=>'#'+v.map(n=>Math.round(clamp(n,0,255)).toString(16).padStart(2,'0')).join('');
 const blend=(a,b,k)=>{const x=rgb(a),y=rgb(b);return hex(x.map((v,i)=>mix(v,y[i],k)))};
 function tones(heat,set=1){const i=max(0,ramp.findLastIndex(r=>heat>=r[0])),j=min(ramp.length-1,i+1),k=i===j?0:smooth((heat-ramp[i][0])/(ramp[j][0]-ramp[i][0]));return ramp[i][set].map((x,n)=>blend(x,ramp[j][set][n],k))}
 // Fond : la couleur du moment, des rayons qui tournent, et le noir qui gagne les bords avec l'intensité.
 function tint(heat){hue=tones(heat);vfx.dye(HUE,hue);vfx.dye(ACCENT,tones(heat,2))}
 function backdrop(heat,time,x=800,y=430){
  c=bg;retro.backdrop=true;tint(heat);
  const g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,blend(hue[0],'#05030c',.35+.3*heat));g.addColorStop(1,blend(hue[0],'#05030c',.72));box(0,0,1600,900,g);
  c.save();c.translate(x,y);c.fillStyle=hue[1];for(let i=0;i<14;i++){const a=time*.05+i*TAU/14;c.globalAlpha=.05+.1*heat*(.6+.4*sin(time*2+i));c.beginPath();c.moveTo(0,0);c.lineTo(cos(a)*1400,sin(a)*1400);c.lineTo(cos(a+.2)*1400,sin(a+.2)*1400);c.fill()}c.restore();c.globalAlpha=1;
  const r=c.createRadialGradient(x,y,30,x,y,760);r.addColorStop(0,hue[1]+'b0');r.addColorStop(.45,hue[1]+'38');r.addColorStop(1,'#05030c'+(heat>.6?'c0':'60'));box(0,0,1600,900,r);
 }

 // ── Le brasier autour d'un athlète. squeeze : 1 au repos, 0 quand toute l'énergie se contracte ; boom : 0 à 1 pendant l'explosion.
 let rock=null;
 function blaze(quad,stone,M,heat,flow,time,{x=0,kick=0,squeeze=1,boom=-1,over=false,floor:ground=true,front=true}={}){
  const pal=i=>over&&i%3===0?i%9:i%5===0?ACCENT:HUE,q=squeeze,beat=(time*(.7+heat))%1;
  quad(M.GLOW,x,1.3,-2.6,(5+4*heat)*q+.6,(5+3*heat)*q+.6,HUE,0,{alpha:.5+.4*heat});
  quad(M.STAR,x,1.4,-1.5,(2.1+3.6*heat)*(1+.07*sin(time*6)+.2*kick)*mix(.5,1,q),(2.1+3.6*heat)*(1+.07*sin(time*6)+.2*kick)*mix(.5,1,q),HUE,0,{extra:heat,rot:time*.1});
  // Flammes hautes au fond, puis une couronne ; devant, elles restent basses pour ne jamais cacher l'athlète.
  for(let i=0;i<9;i++){const k=smooth((heat-.66-.12*rand(i))/.26);if(k)quad(M.AURA,x+(i-4)*.95*q,(2.1*k+.3)*q,-3.4,2.1*q+.2,(4.6*k+.6)*q,pal(i+1),0,{seed:i+40,alpha:.8})}
  for(let i=0;i<32;i++){
   const k=smooth((heat-.34-.24*rand(i))/.24);if(!k)continue;
   const a=TAU*i/32,r=(1+rand(i+9)*.9)*mix(.12,1,q),z=sin(a)*r*.75-.2,near=z>.15;if(near&&!front)continue;
   const h=(.45+2.5*heat**1.6)*(.55+.8*rand(i+3))*k*(1+.3*kick)*(near?.38:1)*q,w=.5+.5*rand(i+5)+.45*heat;quad(M.AURA,x+cos(a)*r*1.3,h*.46,z,w,h,pal(i),0,{seed:i,alpha:near?.85:.95});
  }
  if(heat>.3)quad(M.AURA,x,1.45,-.45,(1.9+.5*heat)*q,(2.9+heat)*q,HUE,0,{seed:77,alpha:.75*smooth((heat-.3)/.25)});
  // Étincelles : quelques-unes flottent, puis une pluie qui monte.
  const n=floor(14+86*heat);
  for(let i=0;i<n;i++){const u=(rand(i+.5)+flow*(.4+rand(i+7)))%1,r=mix(.2,1,q),px=x+(rand(i+11)-.5)*7*r+.25*sin(time*1.7+i),s=(.05+.1*rand(i+13))*(1+.6*heat);
   quad(i%4?M.SHARD:M.STAR,px,mix(1.3,u*4.8-.2,q),(rand(i+17)-.62)*4*r,i%4?s:s*3.4,i%4?s*2.2:s*3.4,pal(i),0,{seed:i,alpha:sin(PI*u)*(i%4?1:.9),extra:.6})}
  // Arcs électriques : ils sautent dix fois par seconde.
  const jump=floor(time*11);
  for(let i=0,m=Math.round(1+8*smooth((heat-.16)/.7))*(heat>.14);i<m;i++){
   if(rand(jump*3+i)>.35+.5*heat)continue;let a=TAU*rand(jump+i*5),y=.3+2.2*rand(jump*2+i),r=(1.1+1.1*rand(jump+i*9))*q,px=x+cos(a)*r,pz=-.7-.5*rand(i);
   for(let j=0;j<4;j++){const nx=px+(rand(jump+i*31+j)-.5)*.85*(1+heat),ny=y+(rand(jump+i*17+j*3)-.4)*.8,l=Math.hypot(nx-px,ny-y),t=(.035+.03*heat)*(1-j*.18);for(const [layer,wide] of [[3,1.9],[2,.8]])quad(M.SEG,(px+nx)/2,(y+ny)/2,pz,l+t,t*wide,ACCENT,0,{rot:Math.atan2(ny-y,nx-px),extra:layer});px=nx;y=ny}
  }
  for(let i=0;i<3;i++){const f=floor(time*6)+i*7;if(rand(f)<(heat-.68)*1.5*q)quad(M.BOLT,x+(rand(f+1)-.5)*8,2.2,-2.8,1.8,5.4,ACCENT,(time*6)%1*.7,{seed:f%19})}
  // Roches et éclats arrachés au sol.
  for(let i=0,m=floor(30*smooth((heat-.38)/.55));i<m;i++){const a=TAU*rand(i+60)+time*(.12+.1*rand(i)),r=(1.5+2.1*rand(i+61))*mix(.25,1,q),big=i%6===0;stone(x+cos(a)*r,.25+2.7*rand(i+62)+.16*sin(time*1.4+i)+(over?.5:0),(big?-1.6:sin(a)*r*.6-.7),(big?.22:.05+.09*rand(i+63))*(1+.3*heat),time*.7+i,i)}
  if(ground){
   const k=smooth((heat-.55)/.3);if(k)for(let i=0;i<9;i++){const a=TAU*i/9+.3;quad(M.CRACK,x+cos(a)*1.05,.03,sin(a)*.95,2.3,-.62*k,over?ACCENT:HUE,.1,{rot:a,seed:i+3})}
   quad(M.RING,x,.04,0,5.2*q,-5.2*q,HUE,beat,{alpha:.25+.6*heat});
  }
  if(boom>=0&&boom<1){
   quad(M.BURST,x,1.3,-1.2,9,9,HUE,boom,{seed:3});quad(M.RING,x,1.3,-.9,11,11,ACCENT,boom);quad(M.RING,x,.05,0,12,-12,HUE,boom);
   for(let i=0;i<36;i++){const a=TAU*rand(i+20),d=(.6+out(boom)*(2.4+3.4*rand(i)));quad(M.SHARD,x+cos(a)*d,1.3+sin(a)*d,.3,.9*(1-boom)+.05,.22*(1-boom)+.02,i%9,0,{rot:a,seed:i})}
  }
 }
 // Le socle : un éclat de roche à facettes.
 function pedestal(x,y=0){
  if(!rock){rock=new THREE.Mesh(new THREE.CylinderGeometry(2.15,1.5,.7,9),new THREE.MeshStandardMaterial({color:'#4a3a5e',flatShading:true,roughness:.9}));world.add(rock)}
  rock.visible=true;rock.position.set(x,y-.36,0);
 }
 // Attitude de l'athlète selon l'intensité. L'objet p est gardé d'une image à l'autre : le modèle glisse d'une pose à la suivante.
 function attitude(p,heat,over=-1){
  p.act=null;p.anim='idle';p.guard=false;
  const load=(key,charge)=>{const m=books[p.id][key],at=Math.round(m.prep*.6);p.act={key,m,t:at,loadAt:at,charging:true,charge,held:charge};p.anim=key;p.phase=p.gesture=.16};
  if(over>=0)over<17?p.anim='crouch':p.anim='win';
  else if(heat>=.8)load('heavyU',60*heat);else if(heat>=.6)load('heavy',60*heat);else if(heat>=.4){p.anim='guard';p.guard=true}else if(heat>=.2)p.anim='poster';
 }
 function body(p,t,x,y,scale,turn,heat=0){
  // Transition plus posée qu'en combat, où une pose doit claquer.
  const was=feel.blend;feel.blend=was*3.5;const rig=actor(p,t,x,y,scale,p.i===1&&p.twin,turn);feel.blend=was;rig.glow(hue[2]||'#ffffff',heat);S.lit=S.lit||[];if(!S.lit.includes(rig))S.lit.push(rig);return rig;
 }
 const flash=k=>{if(k<=0)return;c.globalAlpha=min(1,k)*(cfg.flash?1:.3);box(0,0,1600,900,cfg.flash?'#ffffff':'#0b0710');c.globalAlpha=1};

 // ── INTENSITÉ. v : la valeur choisie, au dixième ; heat : ce que l'écran montre, qui la suit avec de l'inertie.
 const G={x:330,w:940,y:786};
 const fresh=()=>({v:ArcadeDifficulty.start,heat:0,held:0,kick:0,dir:0,over:-1,flow:0,pulse:[],locked:false,p:player(ids[0],0),beat:0,shake:0});
 function turn(n){
  const was=D.v;D.dir=Math.sign(n);D.v=ArcadeDifficulty.snap(was+n*.1);D.kick=min(1.5,D.kick+(D.v===was?.12:.3));if(D.v===was)return;
  sound('dial',0,D.v/10);vibrate(0,2+9*D.v/10,30+30*D.v/10);
  if(ArcadeDifficulty.tier(D.v)!==ArcadeDifficulty.tier(was)){D.pulse.push(0);D.kick=1.2}
  if(D.v===10){D.over=0;duck(.45,60);sound('overspark')}else D.over=-1;
 }
 // Direction tenue sur n'importe quel appareil ; le stick à peine poussé avance moins vite.
 function held(){
  for(const p of pads()){const s=oldPads.get(p.index);if(!s)continue;if(s.down[15])return 1;if(s.down[14])return -1;if(abs(s.x)>.3&&abs(s.x)>abs(s.y))return s.x}
  return keys.has('ArrowRight')||keys.has('KeyD')?1:keys.has('ArrowLeft')||keys.has('KeyA')?-1:0;
 }
 function dialStep(){
  const d=held();if(!d)D.held=0;else if(++D.held>15&&(abs(d)>.75||age%2)){const n=ArcadeDifficulty.pace(D.held);if(n)turn(n*Math.sign(d))}
  const goal=D.v/10;D.heat+=(goal-D.heat)*(goal>D.heat?.085:.032);if(abs(goal-D.heat)<.0015)D.heat=goal;
  D.kick*=.9;D.shake*=.93;D.flow+=(.05+.2*D.heat)/60*2;D.pulse=D.pulse.map(k=>k+1/40).filter(k=>k<1);
  if(D.over>=0&&++D.over===17){D.shake=1;vibrate(0,25,420)}
 }
 function intensityView(t){
  const over=D.v===10&&D.over>=17,heat=D.heat,time=t,squeeze=D.over>=0&&D.over<17?1-out(D.over/17):1,boom=D.over>=17?(D.over-17)/55:-1,far=mix(10.6,9.3,smooth(heat))+(over?1.1*out((D.over-17)/40):0);
  backdrop(heat,time);clearWorld();retro.fog();pedestal(0);
  const k=cfg.shake?.012*max(0,heat-.7)/.3+.16*D.shake:0;
  lens.fov=34;lens.position.set(.5*sin(time*.35)+k*sin(time*61),1.35+.3*heat+k*sin(time*73),far);lens.lookAt(0,.92+.12*heat,0);lens.updateProjectionMatrix();lens.updateMatrixWorld();
  D.beat+=(.5+1.5*heat)/60;attitude(D.p,heat,over||D.over>=0?D.over:-1);
  const lift=over?.24*back((D.over-17)/30)+.07*sin(time*2.2):0,rig=body(D.p,D.beat,0,lift,1+.02*D.kick,-.42,over?.3:max(0,heat-.28)*.8);rig.root.scale.y*=1-.05*D.kick*sin(time*30);
  vfx.film(time,(q,s,M)=>{blaze(q,s,M,heat,D.flow,time,{kick:D.kick,squeeze,boom,over});for(const a of D.pulse){q(M.RING,0,1.2,-1,8,8,HUE,a);q(M.RING,0,.05,0,8,-8,ACCENT,a)}});
  lighting.cinema({eye:lens.position,tint:hue[2],dim:(over?1.25:mix(1.05,.78,heat))*(1+.08*heat*sin(time*17)*sin(time*7))});present(world,lens);
  c=ctx;const name=tr('arcade.intensity');title(name,624,33,360,52,ink);title(name,620,28,360,52);
  dial(t,heat,over);if(boom>=0&&boom<.2)flash(.9*(1-boom/.2));
  directions([['Enter','A','menu.confirm'],['J','X',D.locked?'arcade.unlock':'arcade.lock'],backHelp],560);
 }
 // La jauge : dix lames. Elles brûlent avec l'intensité ; au sommet, elles se détachent et passent par toutes les couleurs.
 function dial(t,heat,over){
  const {x,w,y}=G,v=D.v/10,size=(150+26*heat)*(1+.13*D.kick),jit=cfg.shake?5*max(0,heat-.55)+9*D.kick*heat:0,text=formatLocalizedNumber(D.v,1);
  c.save();c.translate(800+jit*sin(t*83),676+jit*sin(t*97));c.transform(1,0,-.12,1,0,0);c.scale(size/150,size/150);
  outlined(text,7,8,150,hue[1],'center');outlined(text,0,0,150,over?`hsl(${t*160%360} 100% 82%)`:blend('#ffffff',hue[2],.35+.5*heat),'center');c.restore();
  const n=10,step=w/n;
  for(let i=0;i<n;i++){
   const float=over?6*sin(t*5+i*.8):0,gap=over?7:2.5,a=i/n,full=clamp((v-a)*n,0,1),X=x+i*step+gap/2,W=step-gap,sl=9;
   const blade=(from,to,top,bot,col)=>poly([X+from*W+sl,y-top+float,X+to*W+sl,y-top+float,X+to*W-sl,y+bot+float,X+from*W-sl,y+bot+float],col);
   blade(-.05,1.05,21,21,ink);blade(0,1,15,15,'#3a3348');if(!full)continue;
   const col=over?`hsl(${(i*36+t*140)%360} 100% 66%)`:tones(max(.02,a+.05))[1],lit=over?'#ffffff':tones(a+.05)[2];blade(0,full,15,15,col);blade(0,full,15,-6,lit);
   // Langues de feu au-dessus des lames pleines, dès que la chaleur le permet.
   if(heat>.4)for(let j=0;j<4;j++){const u=(j+.5)/4;if(u>full)break;const h=(8+46*(heat-.4))*(.45+.55*sin(t*(9+j)+i*2.1+j*1.7)**2);poly([X+u*W-9,y-14+float,X+u*W+3*sin(t*11+i+j),y-14-h+float,X+u*W+11,y-14+float],j%2?lit:col)}
  }
  const px=x+w*v;star(px,y,(27+9*heat)*(1+.35*D.kick),'#ffffff',t*(.4+2*heat));
  label(formatLocalizedNumber(0,1),x-46,y,30,paper,'right');label(formatLocalizedNumber(10,1),x+w+46,y,30,paper);
  for(const s of [-1,1]){const X=s<0?x-140:x+w+158,push=D.dir===s?9*min(1,D.kick):0;poly([X+s*(17+push),y,X-s*(13-push),y-21,X-s*(13-push),y+21],ink);poly([X+s*(11+push),y,X-s*(9-push),y-14,X-s*(9-push),y+14],hue[2]);zones.push({x:X-44,y:y-44,w:88,h:88,cmd:s<0?'left':'right'})}
  // Verrou : l'intensité ne bougera plus pendant le parcours.
  if(D.locked){const X=800+c.measureText('').width+190;box(X-17,676,34,28,ink,6);border(X-10,656,20,30,6,ink,10);box(X-13,680,26,20,'#ffd23f',4);border(X-10,656,20,24,4,'#ffd23f',10)}
  zones.push({x:x-20,y:y-46,w:w+40,h:78,cmd:'dial'});
 }
 function drag(x,y,first){
  if(screenId!=='intensity'||!first&&!D.drag)return;if(first){D.drag=y>G.y-60&&y<G.y+46&&x>G.x-30&&x<G.x+G.w+30;if(!D.drag)return false}
  const n=Math.round((ArcadeDifficulty.snap((x-G.x)/G.w*10)-D.v)*10);if(n)turn(n);return true;
 }

 // ── ADVERSAIRES : trois lames, une par proposition. Le terrain est derrière, le modèle devant.
 const reward=(n,x,y,k=1)=>{for(let i=0;i<n;i++){const X=x+(i-(n-1)/2)*30*k;poly([X,y-17*k,X+13*k,y,X,y+17*k,X-13*k,y],ink);poly([X,y-11*k,X+8*k,y,X,y+11*k,X-8*k,y],['#8fe8ff','#ffd23f','#ff6ad0'][n-1])}};
 function rivalsView(t){
  const L=S.offers,n=L.length,W=1600/n,sl=70,k0=out(age/22);c=bg;box(0,0,1600,900,'#0b0718');retro.backdrop=true;S.heat=mix(S.heat??run.currentIntensity/10,(L[cursor]||L[0]).intensity/10,.12);tint(S.heat);
  const side=(i,dx=0)=>[i*W+sl+dx,0,(i+1)*W+sl+dx,0,(i+1)*W-sl+dx,900,i*W-sl+dx,900];
  L.forEach((o,i)=>{
   const im=thumbs[o.stage],pal=vfx.palettes[o.id],chosen=cursor===i,rise=(1-out((age-4*i)/20))*(i%2?900:-900);c.save();c.translate(0,rise);c.beginPath();const P=side(i);for(let j=0;j<8;j+=2)c.lineTo(P[j],P[j+1]);c.clip();
   if(im?.naturalWidth){const h=900*(chosen?1.06:1),w=h*im.naturalWidth/im.naturalHeight;c.drawImage(im,(i+.5)*W-w/2,450-h/2,w,h)}
   const g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,pal[1]+(chosen?'30':'90'));g.addColorStop(.55,pal[0]+(chosen?'28':'b0'));g.addColorStop(1,'#0b0718f4');c.fillStyle=g;c.fillRect(i*W-sl,0,W+2*sl,900);c.restore();
  });
  clearWorld();const V=11.4;positionCamera(0,1.62,V,0);
  L.forEach((o,i)=>{
   const p=S.ps[i],chosen=cursor===i,z=arcadeSpecials[o.special]?.mods?.size||1;p.anim=S.pick>0&&chosen?'win':chosen?stance(o.id):'idle';
   const come=(1-k0)*(i%2?-7:7),float=o.special==='gravite'?.35+.16*sin(t*1.6):0;body(p,t,(i-(n-1)/2)*V/n,float+come,(chosen?1.2:.98)*(z>1?1.3:z),-.3,chosen?.18:0);
  });
  vfx.film(t,(q,s,M)=>{
   const o=L[cursor];if(!o)return;const x=(cursor-(n-1)/2)*V/n,h=S.heat;blaze(q,s,M,h,t*.12,t,{x,squeeze:.72,floor:false,front:false,boom:S.pick>0?S.pick/34:-1});
   if(o.special==='gravite')for(let i=0;i<9;i++)s(x+(rand(i)-.5)*2.6,(rand(i+4)*3+t*.35)%3.4,.6*(rand(i+8)-.3),.05+.08*rand(i+2),t+i,i);
  });
  present(world,cam);c=ctx;
  L.forEach((o,i)=>{
   const x=(i+.5)*W,chosen=cursor===i;if(!chosen){c.globalAlpha=.5;poly(side(i),'#0b0718');c.globalAlpha=1}
   const f=roster[o.id],X=x-sl*.62,up=out((age-14-3*i)/14);c.save();c.globalAlpha=up;c.translate(0,60*(1-up));
   outlined(tr(f.name).toUpperCase(),X,720,chosen?96:72,paper,'center',W-90);
   star(X-88,798,chosen?17:13,tones(o.intensity/10)[2],t);outlined(formatLocalizedNumber(o.intensity,1),X-62,800,chosen?54:44,tones(o.intensity/10)[2],'left');reward(o.reward,X+78,798,chosen?1.15:.95);c.restore();
   zones.push({x:i*W,y:0,w:W,h:830,i});
  });
  for(let i=1;i<n;i++){const P=side(i);poly([P[0]-5,0,P[0]+5,0,P[6]+5,900,P[6]-5,900],paper)}
  if(S.pick>0)flash(.8*(1-S.pick/12));
 }

 // ── AMÉLIORATIONS. La jauge rappelle d'abord ce que le combat a changé, puis trois cartes ; seule la carte choisie s'explique.
 const rarity=['#9fb6c8','#46b4ff','#c46aff','#ffb42a'];
 function rewardView(t){
  const from=run.before??run.currentIntensity,to=run.currentIntensity,k=smooth((age-16)/46),v=mix(from,to,k)/10,L=S.cards;
  backdrop(v,t,800,430);clearWorld();retro.fog();positionCamera(0,1.55,7.4,0);vfx.film(t,(q,s,M)=>blaze(q,s,M,v*.7,t*.14,t,{floor:false,front:false,boom:S.pick>0?S.pick/40:-1}));present(world,cam);c=ctx;
  const y=92,x=520,w=560;track(x-6,y-14,w+12,28,ink);track(x,y-8,w,16,'#3a3348');track(x,y-8,w*v,16,hue[1]);if(k<1&&to>from)track(x+w*from/10,y-8,w*(v-from/10),16,'#ffffff');
  star(x+w*v,y,24*(1+(k>0&&k<1?.5:0)),'#ffffff',t*2);outlined(formatLocalizedNumber(v*10,1),x+w+44,y+1,54,hue[2]);
  L.forEach((key,i)=>{
   const [name,,,r]=arcadeUpgrades[key],chosen=cursor===i,gone=S.pick>0&&!chosen,up=back((age-20-6*i)/20)-(gone?out(S.pick/14)*1.6:0),s=chosen?1.12+(S.pick>0?.25*out(S.pick/10):0):.94,X=800+(i-(L.length-1)/2)*340,Y=436+(1-up)*620-(chosen?14:0),col=rarity[r];
   c.save();c.translate(X,Y);c.rotate((i-1)*.02+(chosen?.012*sin(t*3):0));c.scale(s,s);c.transform(1,0,-.05,1,0,0);
   if(chosen){const g=c.createRadialGradient(0,0,60,0,0,290);g.addColorStop(0,col+'b0');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-300,-300,600,600)}
   poly([-132,-196,146,-196,132,196,-146,196],ink);const g=c.createLinearGradient(0,-190,0,190);g.addColorStop(0,blend(col,'#1a1030',.45));g.addColorStop(1,'#1a1030');poly([-125,-189,138,-189,125,189,-138,189],g);poly([-125,-189,138,-189,137,-179,-126,-179],col);
   for(let j=0;j<=r;j++)poly([-108+j*22,-166,-99+j*22,-155,-108+j*22,-144,-117+j*22,-155],col);
   drawUpgrade(upgradeOrder.indexOf(key),2,-18,226+(chosen?8*sin(t*4):0));outlined(tr(name).toUpperCase(),0,142,38,paper,'center',238);c.restore();
   if(up>.8)zones.push({x:X-150,y:230,w:300,h:420,i});
  });
  if(!S.pick&&L[cursor]){c.globalAlpha=out((age-44)/14);outlined(tr(arcadeUpgrades[L[cursor]][1]),800,724,42,paper,'center',1200);c.globalAlpha=1}
  if(S.pick>0)flash(.7*(1-S.pick/10));
 }

 // ── VS : les deux athlètes entrent, leurs énergies se heurtent, la caméra plonge vers le terrain.
 const clash=30;
 function versusView(t){
  const e=run.currentEncounter,last=e.type==='final',a=age,end=S.end,hit=a-clash,slide=1-back(a/20),zoom=out((a-end+14)/14)*(a>end-14),sl=150;
  c=bg;retro.backdrop=true;box(0,0,1600,900,'#05030c');tint(e.intensity/10);
  const near2=([a,b])=>{const [x,y]=[a,b].map(p=>rgb(vfx.palettes[p.id][1]));return x.reduce((n,v,i)=>n+abs(v-y[i]),0)<170},twin=near2(S.ps);
  for(const i of [0,1]){
   const pal=vfx.palettes[S.ps[i].id],dir=i?1:-1,main=i&&twin?blend(pal[2],pal[0],.3):pal[1];c.save();c.translate(dir*1000*slide,0);c.beginPath();for(const [x,y] of i?[[800+sl,0],[1700,0],[1700,900],[800-sl,900]]:[[-100,0],[800+sl,0],[800-sl,900],[-100,900]])c.lineTo(x,y);c.clip();
   const g=c.createLinearGradient(i?1600:0,0,800,900);g.addColorStop(0,main);g.addColorStop(1,pal[0]);c.fillStyle=last&&i?'#12030f':g;c.fillRect(-100,0,1900,900);
   // Lignes de vitesse vers le centre.
   for(let j=0;j<22;j++){const y=rand(j+i*40)*900,len=180+420*rand(j+5),x=((rand(j+9)+t*(.9+rand(j+2)))%1)*1300-250,X=i?1600-x:x;c.globalAlpha=.1+.22*rand(j+3);track(X-len/2,y,len,3+12*rand(j+7),pal[2])}
   c.globalAlpha=1;c.restore();
  }
  if(hit>=0){const m=floor(t*16),k=min(1,hit/7),pts=[];for(let j=0;j<=12;j++){const u=j/12,x=800+sl*(1-2*u)+(j%12?(rand(m+j)-.5)*90:0),y=450+(u*900-450)*k*1.05;pts.push([x,y])}
   c.lineJoin='miter';for(const [w,col] of [[34,ink],[24,hue[1]],[14,hue[2]],[6,'#ffffff']]){c.strokeStyle=col;c.lineWidth=w*(1+.8*Math.exp(-hit/8));c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke()}}
  clearWorld();const near=mix(7.4,5.4,zoom)-.12*max(0,min(1,hit/70));positionCamera(0,1.42,near,0,0,cfg.shake&&hit>0&&hit<14?.02*sin(hit*2)*(1-hit/14):0);
  for(const [i,p] of S.ps.entries()){
   const dir=i?1:-1,z=arcadeSpecials[e.special]?.mods?.size||1,s=i?z>1?1.28:z<1?.7:1:1,lunge=hit>0?.16*Math.exp(-hit/9):0;p.anim=hit>=0?stance(p.id):'guard';p.guard=hit<0;p.garde=t*60;p.face=-dir;
   body(p,t,dir*(1.95-.5*lunge+4.4*max(0,slide)+(hit>0?.06*sin(hit*.5)*Math.exp(-hit/12):0)),.05,1.12*s,dir*.24,hit>0?.5*Math.exp(-hit/16):last&&i?.3:0);
  }
  vfx.film(t,(q,s,M)=>{
   for(const i of [0,1]){const x=(i?1:-1)*1.95,h=last&&i?.95:.25+.05*e.intensity;for(let j=0;j<8;j++)q(M.AURA,x+(j-3.5)*.3,.7*h+.2,-.8,.8,(1.2+2.2*h)*(.6+.6*rand(j+i*9)),S.ps[i].id,0,{seed:j+i*20,alpha:.8*out(a/24)})}
   if(hit<0)return;
   // La couture des deux camps est devenue un éclair ; l'étincelle du logo éclate au milieu.
   const kk=min(1,hit/9);
   q(M.STAR,0,1.42,1.3,(2.3+1.6*(1-kk))*out(kk),(2.3+1.6*(1-kk))*out(kk),HUE,0,{extra:1,rot:.3*(1-kk)});if(hit<30){q(M.BURST,0,1.42,1.1,3.9,3.9,HUE,hit/30,{seed:5});if(hit<24)q(M.RING,0,1.42,1.1,7,7,ACCENT,hit/24)}
  });
  if(last)lighting.cinema({eye:cam.position,tint:hue[2],dim:.8});present(world,cam);c=ctx;
  if(last){const g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,'#000000d0');g.addColorStop(.2,'#00000000');g.addColorStop(.8,'#00000000');g.addColorStop(1,'#000000e0');box(0,0,1600,900,g)}
  for(const i of [0,1]){const f=tr(roster[S.ps[i].id].name).toUpperCase(),w=min(520,f.length*112),k=out((a-10)/16),x=(i?1530-w:70)+(i?1:-1)*700*(1-k);title(f,x+7,729,w,128,ink);title(f,x,721,w,128,paper)}
  if(hit>=0&&hit<10)flash(.75*(1-hit/10));if(zoom>0)flash(zoom);
 }

 // ── CONTINUE : le compte à rebours des bornes d'arcade. Chaque étoile est un essai restant.
 function continueView(t){
  const n=S.left,k=(age%60)/60,h=.12+.05*sin(t*2);backdrop(h,t,1080,500);clearWorld();retro.fog();pedestal(1.5);
  lens.fov=34;lens.position.set(.4,2.3,7.4);lens.lookAt(0,.75,0);lens.updateProjectionMatrix();lens.updateMatrixWorld();
  const p=S.ps[0];if(S.pick>0){p.down=null;p.anim='win'}else{p.down={side:'prone',t:60,from:0};p.anim='lying'}body(p,t,1.5,0,1.05,-.5,S.pick>0?.6:0);
  vfx.film(t,(q,s,M)=>{q(M.STAR,1.5,1.5,-1,1.1+(S.pick>0?3*out(S.pick/20):.25*(1-k)),1.1+(S.pick>0?3*out(S.pick/20):.25*(1-k)),HUE,0,{extra:.4});if(S.pick>0)blaze(q,s,M,.75,t*.2,t,{x:1.5,boom:S.pick/40})});
  lighting.cinema({eye:lens.position,tint:hue[2],dim:S.pick>0?1:.45});present(world,lens);c=ctx;
  const ask=tr('arcade.continue');title(ask,126,150,640,130,ink);title(ask,118,142,640,130);
  c.save();c.translate(430,510);const s=1+.5*(1-out(k*4));c.scale(s,s);c.globalAlpha=1-.35*k;outlined(n,0,0,330,n<4?'#ff5a34':paper,'center');c.restore();c.globalAlpha=1;
  for(let i=0;i<run.continuesRemaining;i++)star(430+(i-(run.continuesRemaining-1)/2)*64,730,24,'#ffd23f',t+i);
  directions([['Enter','A','arcade.go_on'],['Escape','B','arcade.skip']],126);
 }

 // ── RÉSULTAT : le rang claque, le score défile.
 const rankCol={D:'#9aa3b5',C:'#8fd0a0',B:'#5ac8ff',A:'#ffd23f',S:'#ff8a2a','S+':'#ff4f6a',SPARK:'#ffffff'},clockText=s=>floor(s/60)+':'+String(floor(s%60)).padStart(2,'0');
 function rankingView(t){
  const won=run.won,heat=won?max(.35,run.highestIntensity/10):.08;backdrop(heat,t,1130,470);clearWorld();retro.fog();pedestal(1.75);
  lens.fov=34;lens.position.set(.2+.3*sin(t*.4),1.6,7.6);lens.lookAt(0,1.05,0);lens.updateProjectionMatrix();lens.updateMatrixWorld();
  const p=S.ps[0];p.anim=won?'win':p.id===9||p.id===10?'defaite':'crouch';p.depuis=age/60;p.fin=run.seed%3;body(p,t,1.75,0,1.08,-.4,won?.25:0);vfx.film(t,(q,s,M)=>{if(won)blaze(q,s,M,heat,t*.2,t,{x:1.75,over:S.rank==='SPARK',boom:age>50&&age<100?(age-50)/50:-1})});
  lighting.cinema({eye:lens.position,tint:hue[2],dim:won?.95:.5});present(world,lens);c=ctx;
  {const g=c.createLinearGradient(0,0,900,0);g.addColorStop(0,'#07040fe8');g.addColorStop(.62,'#07040fb8');g.addColorStop(1,'#07040f00');box(0,0,900,900,g)}
  const word=tr(won?'results.victory':'arcade.game_over');title(word,96,66,won?560:600,108,ink);title(word,90,60,won?560:600,108);
  const k=clamp((age-50)/7,0,1);if(k>0){c.save();c.translate(270,300);c.rotate(-.09);const s=1+2.2*(1-k)**2;c.scale(s,s);c.globalAlpha=k;const wide=S.rank==='SPARK';outlined(S.rank,8,10,wide?150:230,ink,'center',420);outlined(S.rank,0,0,wide?150:230,wide?`hsl(${t*140%360} 100% 80%)`:rankCol[S.rank],'center',420);c.restore()}
  outlined(formatLocalizedNumber(Math.round(run.totalScore*out((age-10)/60))),510,268,84,paper,'left',420);if(S.best&&age>75)star(484,268,18+3*sin(t*6),'#ffd23f',t);
  // Intensité atteinte, durée, Continues utilisés : une icône, un nombre.
  const row=(x,draw,text)=>{draw(x,352);outlined(text,x+28,353,40,paper)};row(526,(x,y)=>star(x,y,16,hue[2],0),formatLocalizedNumber(run.highestIntensity,1));
  row(650,(x,y)=>{disk(x,y,16,ink);disk(x,y,12,paper);poly([x-2,y-9,x+2,y-9,x+2,y,x+8,y+4,x+6,y+7,x-2,y+2],ink)},clockText(run.totalTime));row(808,(x,y)=>{for(let i=0;i<2;i++)poly([x-14+i*13,y-12,x+i*13,y,x-14+i*13,y+12],i?'#ff8a2a':ink)},'× '+run.continuesUsed);
  if(age>70)['arcade.play_again','battle.change_fighter','menu.home'].forEach((s,i)=>menuItem(s,i,84,470+i*72,620,66));
  if(k>0&&age<58)flash(.6*(1-(age-50)/8));
 }
 // ── Un parcours attend : le reprendre, ou en commencer un autre.
 function arcadeView(t){
  const r=data.run,h=r.currentIntensity/10;backdrop(h,t,1130,440);clearWorld();retro.fog();pedestal(1.75);lens.fov=34;lens.position.set(.2,1.5,7.6);lens.lookAt(0,1,0);lens.updateProjectionMatrix();lens.updateMatrixWorld();
  const p=S.ps[0];attitude(p,h);body(p,t,1.75,0,1.08,-.4,max(0,h-.3)*.6);vfx.film(t,(q,s,M)=>blaze(q,s,M,h,t*.14,t,{x:1.75}));lighting.cinema({eye:lens.position,tint:hue[2],dim:mix(1,.7,h)});present(world,lens);
  c=ctx;const name=tr('menu.arcade').toUpperCase();title(name,126,120,560,170,ink);title(name,118,112,560,170);
  ['battle.resume','arcade.new_run'].forEach((s,i)=>menuItem(s,i,104,400+i*78,640,70));
  // Les adversaires déjà battus, puis ceux qui restent.
  [...r.defeatedOpponents,...r.remainingOpponents].forEach((id,i)=>{const done=i<r.defeatedOpponents.length,x=130+i*70;box(x,620,64,64,done?'#2b2236':ink,6);c.globalAlpha=done?.35:1;portrait(id,x+1,622,62);c.globalAlpha=1});
  directions([backHelp],126);
 }

 // ── Enchaînement. Le parcours est enregistré à chaque étape : il se reprend au même endroit, avec les mêmes propositions.
 const keep=()=>{data.run=run&&run.phase!=='fin'?run:null;ArcadeSave.write(data)};
 const seat=(...l)=>l.map((id,i)=>Object.assign(player(id,i),{twin:i&&l[0]===id}));
 function show(s,i=0,state={}){dim();S=state;age=0;go(s,i)}
 const dim=()=>{for(const rig of S.lit||[])rig.glow(0,0);S.lit=[]};
 function next(){
  keep();const p=run.phase;
  if(p==='choix'){const offers=ArcadeOpponentPool.offers(run);show('rivals',floor(offers.length/2),{offers,ps:seat(...offers.map(()=>0)).map((_,i)=>player(offers[i].id,0)),pick:0})}
  else if(p==='combat')fight();
  else if(p==='prime')show('reward',1,{cards:ArcadeRewards.draw(run),pick:0}),cursor=min(1,S.cards.length-1),S.cards.length||(ArcadeRun.take(run),next());
  else if(p==='continue'){show('continue',0,{left:10,ps:seat(run.playerId),pick:0});sound('announce',0,.2,'continuer')}
  else{
   const rank=ArcadeScore.rank(run),best=run.won&&ArcadeSave.record(data.records,run,rank);keep();show('ranking',0,{rank,best,ps:seat(run.playerId)});if(run.won)sound('win');sound('announce',0,run.won?.8:.3,run.won?'bravo':'perdu');
   doublage.alone(0,run.playerId,run.won?'victoire':'defaite',{delay:run.won?2.4:2,caption:'voice.'+voiceNames[run.playerId]+(run.won?'_victoire':'_defaite')});
  }
 }
 function fight(direct){const e=run.currentEncounter;dim();ids=[run.playerId,e.id];arena=e.stage;score=[0,0];mode=1;S={direct};launch()}
 // Le chargement est fini : présentation, puis combat. Un Continue y retourne tout droit.
 function enter(){
  const e=run.currentEncounter;
  // Le boss n'est pas annoncé : le laboratoire s'ouvre tout droit.
  if(S.direct||e.type==='boss'){go('fight');return}
  show('versus',0,{ps:seat(run.playerId,e.id),end:e.type==='final'?190:140});
 }
 function ended(){
  const g=game,[me]=g.ps,had=g.stocks+modOf(me,'lives',0),won=g.winner===0;
  if(won&&g.boss)data.boss=true;
  ArcadeRun.finish(run,{won,lives:won?max(1,min(3,me.lives)):0,lost:had-me.lives,damage:Math.round(g.stats[1].damage),seconds:Math.round(g.frame/60),points:g.points.slice()});next();
 }
 function restart(id,v,locked){run=ArcadeRun.create(id,v,locked);next()}
 function pick(){if(S.pick)return;S.pick=1;sound(screenId==='reward'?'upgrade':'dialGo');vibrate(0,16,140)}
 function nav(cmd){
  const h=cmd==='left'||cmd==='right',v=cmd==='up'||cmd==='down',step=cmd==='left'||cmd==='up'?-1:1,ok=cmd==='ok',esc=cmd==='back',move=n=>{cursor=wrap(cursor+step,n);sound('menu')};
  if(screenId==='intensity'){
   if(h&&!D.held)turn(step);if(cmd==='info'){D.locked=!D.locked;sound('menu')}
   if(ok){dim();restart(ids[0],D.v,D.locked)}else if(esc){dim();go('select')}
  }else if(screenId==='rivals'){if(S.pick)return;if(h||v)move(S.offers.length);else if(ok)pick();else if(esc)go('home',1)}
  else if(screenId==='reward'){if(S.pick||age<30)return;if(h||v)move(S.cards.length);else if(ok)pick();else if(esc)go('home',1)}
  else if(screenId==='versus'){if(age>6&&(ok||esc))age=max(age,S.end-14)}
  else if(screenId==='continue'){if(S.pick)return;if(ok)pick();else if(esc)age+=60-age%60}
  else if(screenId==='ranking'){
   if(age<70){if(ok||esc)age=70;return}if(v||h)move(3);
   else if(esc||ok&&cursor===2)go('home',1);else if(ok){dim();if(cursor)choose();else restart(run.playerId,run.initialIntensity,run.locked)}
  }else if(screenId==='arcade'){if(v||h)move(2);else if(esc)go('home',1);else if(ok){dim();if(cursor)choose();else{run=data.run;next()}}}
 }
 // Un pas de 1/60 s des écrans du parcours.
 function step(){
  age++;if(S.pick)S.pick++;
  if(screenId==='intensity')dialStep();
  else if(screenId==='rivals'&&S.pick>34){ArcadeRun.choose(run,cursor);next()}
  else if(screenId==='reward'){if(age===18&&run.currentIntensity>(run.before??99))sound('surgeUp');if(S.pick>30){ArcadeRun.take(run,S.cards[cursor]);next()}}
  else if(screenId==='versus'){loading.curtain();if(age===clash){sound('versus',0,1,run.currentEncounter.type==='final'?'finale':'adversaire');vibrate(0,22,240)}if(age>=S.end){dim();go('fight')}}
  else if(screenId==='continue'){
   if(S.pick>40){ArcadeRun.retry(run);keep();fight(true)}
   else if(!S.pick&&age>=60){age-=60;if(--S.left<0){ArcadeRun.quit(run);next()}else sound('seconds')}
  }else if(screenId==='ranking'&&age===50){sound('stamp');vibrate(0,22,200)}
 }
 const views={arcade:arcadeView,intensity:intensityView,rivals:rivalsView,reward:rewardView,versus:versusView,continue:continueView,ranking:rankingView};
 return {screens,nav,step,drag,enter,ended,draw:t=>views[screenId](t),handles:s=>screens.includes(s),
  get busy(){return !!S.pick},
  // L'entrée de l'adversaire présente celui qu'on découvre ; la sienne, on la connaît : elle ne revient qu'au dernier combat.
  overture:g=>S.direct||!cfg.films||g.match||run.currentEncounter.type==='miroir'?0:run.currentEncounter.type==='final'?film.opening(g):film.length(g.ids[1],film.entrances),
  // Depuis l'accueil : reprendre s'il y a de quoi, sinon choisir son athlète.
  open(d){mode=1;assign(1,d);on=true;if(data.run)show('arcade',0,{ps:seat(data.run.playerId)});else choose()},
  dial(){D=fresh();show('intensity',0,{})},
  abandon(){ArcadeRun.quit(run);next()},
  leave(){dim();on=false;run=null},
  get on(){return on},get run(){return run},get state(){return {D,S,age,data}},record:id=>data.records[id],
  // Pour la musique et le souffle des flammes (sound.js).
  get heat(){return screenId==='intensity'?D.v===10&&D.over<17?0:D.heat:run?run.currentIntensity/10:.3},get final(){return ['final','boss'].includes(run?.currentEncounter?.type)},
  // Vaincu une fois : Chimère-09 et son laboratoire s'ouvrent au Versus.
  get boss(){return data.boss}};
})();
