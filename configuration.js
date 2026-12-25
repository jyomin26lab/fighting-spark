'use strict';
// PREMIÈRE CONFIGURATION : la rencontre du joueur et de son Spark. Montrée au tout premier lancement, ou depuis Options › Jeu.
// Chaque réglage est celui des options (optionsRows, retro.apply) : rien n'est enregistré ailleurs. cfg.setup garde la prochaine étape à faire.

// Plein écran. Un navigateur ne l'accorde qu'après un geste : au lancement suivant, il revient au premier appui.
const fullscreen=(()=>{
 const root=document.documentElement,can=!!(document.fullscreenEnabled&&root.requestFullscreen);
 const ask=()=>root.requestFullscreen().catch(()=>{});
 if(can){
  for(const k of ['pointerup','keydown'])addEventListener(k,()=>{if(cfg.full&&!document.fullscreenElement)ask()});
  // Sortir avec Échap ou F11 compte comme un choix.
  document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;if(cfg.full!==on){cfg.full=on;save()}});
 }
 return {can,get on(){return !!document.fullscreenElement},set(on){cfg.full=on;if(on)ask();else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});save()}};
})();

// Aide aux couleurs : l'écart qu'une vision ne perçoit pas est reporté sur les couleurs qu'elle distingue (matrices de Machado, 2009), sur toute l'image.
function dressColors(){
 const main=document.querySelector('main');if(!cfg.hue){main.style.filter='';return}
 const blind=[[.152286,1.052583,-.204868,.114503,.786281,.099216,-.003882,-.048116,1.051998],[.367322,.860646,-.227968,.280085,.672501,.047413,-.01182,.04294,.968881],[1.255528,-.076749,-.178779,-.078411,.930809,.147602,.004733,.691367,.3039]][cfg.hue-1];
 const shift=cfg.hue<3?[0,0,0,.7,1,0,.7,0,1]:[1,0,.7,0,1,.7,0,0,0],I=(r,k)=>+(r===k),rows=[];
 for(let r=0;r<3;r++){for(let k=0;k<3;k++){let v=I(r,k);for(let j=0;j<3;j++)v+=shift[r*3+j]*(I(j,k)-blind[j*3+k]);rows.push(v.toFixed(4))}rows.push(0,0)}
 let svg=document.getElementById('couleurs');
 if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='couleurs';svg.setAttribute('width',0);svg.setAttribute('height',0);svg.style.position='absolute';svg.innerHTML='<filter id="aide"><feColorMatrix/></filter>';document.body.append(svg)}
 svg.querySelector('feColorMatrix').setAttribute('values',rows.join(' ')+' 0 0 0 1 0');main.style.filter='url(#aide)';
}
dressColors();

const setup=(()=>{
 const {sin,cos,PI,min,max,hypot,exp,floor,abs}=Math,SPARK='#ff8a2a',ICE='#79e5ee';
 const lerp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};
 const PAGES=['lang','image','look','audio','pad','access','ready'],LAST=PAGES.length-1,LIVE=['image','look','audio','access'];

 // ── Niveaux d'image, du plus léger au plus beau. ENHANCED est le réglage d'origine du jeu.
 const base={scale:100,pixel:1,texture:0,fog:3,light:100};
 const IMAGES=[
  ['RETRO','setup.retro',{...base,res:2,snap:4,depth:0,dither:6,shadow:2,quality:0}],
  ['CLASSIC','setup.classic',{...base,res:3,snap:1,depth:1,dither:3,shadow:1,quality:1}],
  ['ENHANCED','setup.enhanced',{...base,res:4,snap:1,depth:1,dither:3,shadow:2,quality:2}],
  ['ULTRA','setup.ultra',{...base,res:5,snap:0,texture:1,depth:3,dither:0,shadow:1,quality:3}]
 ];
 // Les trois téléviseurs : réglages CRT de préréglages existants. L'interface garde son propre choix.
 const tube=n=>Object.fromEntries(retro.FIELDS.filter(([k,,g])=>g==='c'&&k!=='ui').map(([k])=>[k,retro.PRESETS[n][1][k]]));
 const LOOKS=[['setup.crt_retro',tube(5)],['setup.crt_light',tube(4)],['setup.crt_none',tube(0)]];
 const look=()=>!retro.S.crt?2:retro.S.power>=5?0:1;

 let on=false,first=true,page=0,at=0,now=0,last=0,since=0,swap=null,leave=-1,rush=false,grab=null,best=-1,bench=null,test=null,stored=true,finger=false,lit=[],split=1500,held=false;

 // ── Lignes. group : des choix côte à côte, gauche et droite passent de l'un à l'autre ; bar : une jauge ; turn : une valeur qui tourne ; run : une action.
 const option=(p,name)=>{const [,value,turn]=optionsRows('options.'+p).find(r=>r[0]==='options.'+name);return {name:'options.'+name,value,turn}};
 const bar=(name,get,set,lo=0,hi=10,run)=>({name,get,set,lo,hi,run});
 const volume=(name,key,run)=>bar(name,()=>cfg[key],v=>{cfg[key]=v},0,10,run),field=(name,key)=>bar(name,()=>retro.S[key],v=>retro.apply({[key]:v}));
 const next={name:'setup.next',run:()=>validate(),next:true};
 const rowsOf={
  lang:()=>[{group:Object.keys(languages).map(l=>({word:languages[l].name,on:language()===l,pick:()=>setLanguage(l)}))},{...option('audio','voice_language'),heard:true,best:cfg.voice==='vo'},option('language','subtitle_language'),next],
  image:()=>[{group:IMAGES.map(([word,,set],i)=>({word,on:retro.S.quality===i,pick:()=>retro.apply(set)}))},{name:'setup.detect',run:()=>{bench=probe(3)}},next],
  look:()=>{
   const S=retro.S,res=retro.FIELDS[0][3];
   return [{group:LOOKS.map(([word,set],i)=>({word:tr(word),on:look()===i,pick:()=>retro.apply(set)}))},{name:'gfx.internal_resolution',value:tr(res[S.res]),turn:s=>retro.apply({res:wrap(S.res+s,res.length)})},
    ...(fullscreen.can?[option('video','fullscreen')]:[]),...(S.crt?[field('gfx.scanlines','scan'),field('gfx.screen_curvature','curve')]:[]),...(S.quality>1||S.crt?[field('gfx.light_effects','beam')]:[]),next]},
  audio:()=>[volume('options.master','master',()=>play('hit')),volume('options.music','music'),volume('options.effects','fx',()=>play('hit')),volume('options.speech','speech',()=>play('dit_nael')),volume('options.announcer','calls',()=>play('annonce_bravo')),next],
  pad:()=>[{name:'setup.try',run:tryOut},...(finger?[]:[{name:'setup.customize',run:()=>{bank=bindingBank(lastDevice);go('bind')}}]),next],
  access:()=>[option('language','subtitles'),option('accessibility','reduced_flashes'),option('accessibility','shake'),option('accessibility','calm'),bar('options.vfx',()=>cfg.vfx,v=>{cfg.vfx=v},3,10),option('accessibility','text_size'),option('accessibility','color_aid'),next],
  ready:()=>[{name:'setup.start',run:()=>validate(),next:true}]
 };
 const rows=()=>rowsOf[PAGES[page]]();

 // ── Le terrain d'aperçu : un vrai duel, isolé, dans le parc de Hikari. Aucune partie n'y est enregistrée.
 const HOME=.2,ARENA=stageDefs.findIndex(s=>s.look==='parc');
 let G=null,beat=0,beatAt=0,script=[],cheer=0,said='',saidAt=-9;
 function open3d(){
  G=new Duel([0,1],ARENA,2);G.map={...G.map,view:{...G.map.view,min:10.5,max:14}};Object.assign(G.ps[0],{x:-2.3,face:1});Object.assign(G.ps[1],{x:HOME,face:-1});
  resetCamera();span=13;cameraY=aimY=2.2;script=[];beat=beatAt=0;cheer=0;
 }
 // Tout ce que l'aperçu a créé quitte la mémoire graphique. Les combattants restent : le jeu s'en sert.
 function close3d(){
  G=null;fx=[];pastFrames.length=0;orbit.yaw=orbit.tilt=0;cam.clearViewOffset();const s=stages[ARENA];if(!s)return;
  world.remove(s.root);s.root.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())if(m){m.map?.dispose();m.dispose()}});for(const [,basic,lit] of s.lit||[]){basic.dispose();lit.dispose()}delete stages[ARENA];
 }
 // Une étape de la démonstration rend des commandes, ou null quand elle est finie. Mêmes commandes qu'un joueur : la course, l'élan et les chocs sont ceux du jeu.
 const go_=x=>(a)=>abs(a.x-x)>.3?{x:Math.sign(x-a.x)}:null,wait=n=>(_,__,t)=>t<n?{}:null;
 const near=(a,b)=>b.x-a.x>1.25&&!b.stun?{x:1}:null,tap=(k,n=20,more={})=>(_,__,t)=>t<n?{[k]:t===0,...more}:null,load=(n,x=0)=>(_,__,t)=>t<n+34?{heavy:t<n,x:t<3?x:0}:null;
 const SHOW=[wait(24),near,tap('light',13),tap('light',13),tap('light',34),near,load(46,1),wait(26),go_(-2.3),(a,b,t)=>t<3?{x:1}:null,tap('special',44),(a,b,t)=>t<30?{jump:t===0,x:1}:null,wait(16),go_(-2.3)];
 const HIT=[near,tap('light',12),load(26,1),wait(10),go_(-1.4)];
 function direct(){
  const [a,b]=G.ps;if(!script.length){if(PAGES[page]==='audio')return [{},home_(b,HOME)];script=[...SHOW];beat=beatAt=0;a.hp=b.hp=0;a.meter=b.meter=0}
  let u=null;for(let k=0;k<4&&!u;k++){u=script[beat]?.(a,b,beatAt++);if(!u||beatAt>150){u=null;beat++;beatAt=0;if(beat>=script.length){script=[];break}}}
  return [u||{},home_(b,HOME)];
 }
 // L'adversaire revient à sa place après chaque coup.
 const home_=(b,x)=>!b.ground&&b.y<-.4?{x:b.x>0?-1:1,y:1,special:!b.prev?.special}:!b.stun&&abs(b.x-x)>.35?{x:Math.sign(x-b.x)}:b.face>0&&!b.stun?{x:-1}:{};
 const full=u=>({x:0,y:0,...u});
 function advance(u,heard){
  // Sortie du terrain : la scène repart, sans élimination.
  if(G.ps.some(p=>p.reborn||p.lives<G.stocks)||G.winner>=0){const keep=test;open3d();test=keep;if(keep)wide()}
  if(cheer){cheer--;G.ps[0].anim='win';fx=fx.filter(e=>++e.age<=fxLife);return}
  const [v,w]=u?[u,{}]:direct();G.tick([full(v),full(w)]);fx=fx.filter(e=>++e.age<=fxLife);
  for(const e of G.events){
   if(heard){game=G;playCue(G,e)}
   if(visualEvents.has(e.type))addEffect(e);
   if(e.type==='hit'){const [shake,ms,force]=feelings[e.famille],k=e.intensite;trauma=max(trauma,.3*shake*k*k);if(u)vibrate(0,22*force*k,ms*(.5+k))}
   else if(e.type==='release')trauma=max(trauma,.03+.09*e.power);
  }
 }
 const wide=()=>{G.map={...G.map,view:{...G.map.view,min:13.5,max:19}};span=17;G.ps[1].x=3};
 // Écoute : le combattant joue le geste du son essayé.
 function play(what){
  if(!G)return;if(what==='hit'){cheer=0;if(!script.length){script=[...HIT];beat=beatAt=0}return}
  script=[];cheer=110;said=what;saidAt=now;sound('studio',0,1,what);spark.heat=1;
 }

 // ── Mesure : quelques images réelles à chaque niveau, du plus beau au plus léger. Lire un point oblige la carte graphique à finir l'image.
 // shortcut: la scène d'essai sert d'étalon ; une grosse arène coûte un peu plus, la marge (10 ms sur 16,7) l'absorbe. À resserrer si des joueurs voient des saccades avec le niveau conseillé.
 const BUDGET=10,WARM=5,SHOTS=9,pixel=new Uint8Array(4);
 const probe=(i=parallel?3:2)=>({i,n:0,costs:[]});
 function measured(paint){
  if(!bench.n)retro.apply(IMAGES[bench.i][2],false),retro.begin();
  // Le simple aller-retour vers la carte graphique, long sous Firefox, n'est pas le prix de l'image : il est mesuré à vide et retiré.
  const gl=renderer.getContext(),read=()=>{gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);return performance.now()};
  read();const idle=read(),from=read();paint();retro.end(now);const cost=read()-from-(from-idle);if(++bench.n>WARM)bench.costs.push(cost);
  // Un appareil à la peine n'attend pas la fin de l'essai.
  if(bench.costs.length<(cost>60?2:SHOTS))return;
  const mid=bench.costs.sort((a,b)=>a-b)[bench.costs.length>>1];
  if(mid<=BUDGET||!bench.i)judge(bench.i);else{bench.i--;bench.n=0;bench.costs=[]}
 }
 function judge(i){best=i;bench=null;retro.apply(IMAGES[i][2]);spark.heat=1;sound('ready');if(rush){rush=false;turn(LAST)}}

 // ── Déroulé
 // Préparé pendant le message de lancement : le terrain et ses matières, puis celles du plus beau niveau, demandées à la carte graphique sans l'attendre. Sinon l'essai commençait par deux secondes d'image figée.
 // Firefox ne sait pas compiler sans tout figer : là, l'essai part du réglage d'origine du jeu, déjà prêt. ULTRA y reste au choix, au prix de quelques secondes la première fois.
 const parallel=renderer.extensions.has('KHR_parallel_shader_compile');
 const jobs=()=>[open3d,()=>retro.hidden(()=>{advance();fightScene(G,0,1)}),()=>{
  if(!parallel)return;
  const ask=to=>{lighting.light(cam);renderer.setRenderTarget(to);renderer.compileAsync(world,cam).catch(()=>{});renderer.setRenderTarget(null)},before=Object.fromEntries(Object.keys(IMAGES[3][2]).map(k=>[k,retro.S[k]]));
  retro.apply(IMAGES[3][2],false);ask(retro.target());clearWorld();actor(player(0,0),0,0,0);ask(null);retro.apply(before,false);
 }];
 function start(){on=true;page=cfg.setup<LAST+1&&first?cfg.setup:0;leave=-1;rush=false;best=-1;bench=test=swap=grab=null;stored=true;spark.x=800;spark.y=450;if(!G)open3d();screenId='setup';enter()}
 const begin=()=>{first=true;start();stored=save()};
 function open(){first=false;go('setup');start()}
 function enter(){
  // Fixé à l'arrivée : la ligne « Personnaliser » ne disparaît pas sous le doigt qui se pose.
  finger=lastDevice===9;const key=PAGES[page],list=rows();since=now;lit=[];at=list[0].group?0:list.length-1;split=1500;orbit.yaw=orbit.tilt=0;fx=[];script=[];cheer=0;grab=null;if(G){G.ps[0].hp=G.ps[1].hp=0}
  if(key==='image'&&first&&best<0)bench=probe();
  if(key==='ready'){opening.again()}
 }
 // Passage d'un écran à l'autre : une lame penchée traverse l'image, la page change quand elle la couvre.
 function turn(to){if(swap||to<0)return;swap={to,from:now,dir:to>page?1:-1};spark.heat=1;sound('go')}
 function validate(){
  if(swap||leave>=0)return;
  if(page===LAST){leave=0;cfg.setup=setupDone;save();sound('hist',0,.8,'spark');sound('go');return}
  if(first)cfg.setup=page+1;stored=save();turn(page+1);
 }
 function back(){
  if(screenId!=='setup'){screenId='setup';at=1;spark.heat=1;return}
  if(page)turn(page-1);else if(!first)quit();
 }
 function quit(){on=false;close3d();retro.cut=0;front.style.cursor='default';optionAt('options.setup')}
 // Fin : au premier lancement, l'étincelle est déjà là où naît le Spark du film. Depuis les options, on y retourne.
 function finish(){on=false;close3d();retro.cut=0;if(first)boot.film(true);else quit()}
 function skip(){
  if(page===LAST){validate();return}
  // Les réglages conseillés demandent d'avoir essayé l'appareil : l'essai passe à l'écran, puis la fin.
  if(first&&best<0){rush=true;if(PAGES[page]==='image')bench??=probe();else turn(1)}else turn(LAST);
  if(first){cfg.setup=LAST;stored=save()}
 }
 function tryOut(){test={done:{},at:now};open3d();wide();if(devices[0]!==lastDevice)assign(1,lastDevice);lockMenuButtons();held=true;sound('go')}
 function leaveTest(){test=null;open3d();at=2;spark.heat=1;sound('go')}

 // ── Commandes
 function change(row,s){if(row.set){const v=clamp(row.get()+s,row.lo,row.hi);if(v===row.get())return;row.set(v);save();if(row.run)row.run();else sound('menu')}else if(row.turn){row.turn(s);save();sound('menu');spark.heat=max(spark.heat,.5);if(row.heard)hear()}}
 // Une langue de voix choisie s'entend : à chaque essai, un autre combattant se présente.
 let turnOf=0;const hear=()=>doublage.alone(0,turnOf++%BOSS,'choix');
 const pick=(row,k)=>{const l=row.group,n=wrap(k,l.length);if(l[n].on)return;l[n].pick();sound('menu');spark.heat=max(spark.heat,.7)};
 function nav(cmd){
  if(!on||swap||leave>=0||test)return;
  if(bench&&!rush){judge(max(0,bench.i));if(cmd!=='pause')return}
  if(rush)return;
  const list=rows(),row=list[at=min(at,list.length-1)],flat=PAGES[page]==='pad',vertical=cmd==='up'||cmd==='down',s=cmd==='left'||cmd==='up'?-1:1;
  if(cmd==='pause')skip();
  else if(cmd==='back')back();
  else if(vertical||flat&&(cmd==='left'||cmd==='right')){if(list.length>1){at=wrap(at+s,list.length);sound('menu')}}
  else if(cmd==='left'||cmd==='right'){if(row.group)pick(row,row.group.findIndex(g=>g.on)+s);else change(row,s)}
  else if(cmd==='ok'){if(row.group)validate();else if(row.run)row.run();else if(row.set)change(row,1);else change(row,1)}
 }
 const zoneAt=(x,y)=>zones.find(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<z.y+z.h);
 const slide=(z,x)=>{const v=Math.round(lerp(z.row.lo,z.row.hi,clamp((x-z.x0)/(z.x1-z.x0),0,1)));if(v!==z.row.get()){z.row.set(v);if(!z.row.run)sound('menu')}};
 function pointer(kind,x,y,e){
  if(!on||leave>=0)return;const z=zoneAt(x,y);
  if(kind==='move'){
   if(grab?.row){slide(grab,x);return}
   if(grab){grab.moved||=hypot(x-grab.x,y-grab.y)>8;if(PAGES[page]==='look'&&retro.S.crt)split=clamp(x,700,1590);else{orbit.yaw=clamp(grab.yaw-(x-grab.x)*.0011,-.42,.42);orbit.tilt=clamp(grab.tilt+(y-grab.y)*.0006,-.09,.2)}return}
   front.style.cursor=z?'pointer':G&&LIVE.includes(PAGES[page])?'grab':'default';if(z?.i!=null&&e.pointerType!=='touch'&&!bench)at=z.i;
  }else if(kind==='down'){
   if(z?.row){at=z.i;grab=z;slide(z,x)}else if(!z&&LIVE.includes(PAGES[page]))grab={x,y,yaw:orbit.yaw,tilt:orbit.tilt};
   if(grab)front.setPointerCapture(e.pointerId);
  }else if(kind==='up'){if(grab?.row){save();grab.row.run?.()}if(grab)grab.ended=now}
  else{
   if(grab){grab=null;return}audioOn();
   if(test){if(z?.cmd==='quit')leaveTest();return}if(!z||swap)return;
   if(z.cmd){nav(z.cmd);return}
   const row=rows()[z.i];at=z.i;if(bench){nav('ok');return}
   if(z.k!=null){if(row.group[z.k].on)validate();else pick(row,z.k)}else if(row.run)row.run();else change(row,z.less&&x>z.less[0]&&x<z.less[1]?-1:1);
  }
 }
 function step(u,typed){
  if(!on)return;
  if(typed.includes('Tab'))nav('pause');
  if(test){
   if(devices[0]!==lastDevice)assign(1,lastDevice);
   const D=test.done,was=Object.keys(D).length;if(u){if(hypot(u.x,u.y)>.5)D.move??=now;if(u.pressed.jump)D.jump??=now;if(u.pressed.light||u.pressed.heavy||u.pressed.special)D.light??=now;if(u.pressed.guard)D.guard??=now}
   if(Object.keys(D).length>was){spark.heat=1;sound('hist',0,.45,'spark')}
   if(!u?.pause)held=false;else if(!held){leaveTest();return}
   advance(u||{},true);return;
  }
  // Le stick droit tourne autour de la scène, ou promène la ligne de comparaison.
  const pad=oldPads.get(lastDevice),live=LIVE.includes(PAGES[page]);
  if(live&&pad&&hypot(pad.rx,pad.ry)>.2){if(PAGES[page]==='look'&&retro.S.crt){grab??={pad:true};split=clamp(split+pad.rx*12,700,1590)}else{orbit.yaw=clamp(orbit.yaw+pad.rx*.012,-.42,.42);orbit.tilt=clamp(orbit.tilt-pad.ry*.006,-.09,.2)}}
  if(live&&G)advance(null,PAGES[page]==='audio');
 }

 // ── L'étincelle compagnon. Elle vole vers ce que le joueur regarde, s'échauffe quand il choisit, et ne s'arrête jamais tout à fait.
 const spark={x:800,y:450,vx:0,vy:0,tx:800,ty:450,heat:0,trail:[]},motes=Array.from({length:54},(_,i)=>({x:Math.random()*1600,y:Math.random()*900,s:.5+Math.random(),p:i*1.7}));
 function follow(dt){
  // Un ressort : elle dépasse un peu sa cible avant de s'y poser.
  for(let left=dt;left>0;left-=1/120){const h=min(left,1/120);for(const k of ['x','y']){const v='v'+k;spark[v]+=((spark['t'+k]-spark[k])*150-spark[v]*17)*h;spark[k]+=spark[v]*h}}
  spark.heat*=exp(-dt*2.6);spark.trail.unshift([spark.x,spark.y]);spark.trail.length=min(spark.trail.length,16);
 }
 // Deux battements puis un silence, comme un cœur.
 const pulse=()=>{const t=now%1.5;return exp(-(((t-.2)/.09)**2))+.6*exp(-(((t-.52)/.1)**2))};
 function drawSpark(k=1,r=0){
  const speed=min(1,hypot(spark.vx,spark.vy)/1800),beat_=cfg.flash?.06*sin(now*5.1)+.03*sin(now*12.7):.03*sin(now*2),R=(r||(PAGES[page]==='ready'?48+9*pulse():30)+16*spark.heat)*(1+beat_);
  if(speed>.05)spark.trail.forEach(([x,y],i)=>{if(i)ember(x,y,R*(1-i/18)*.8,k*.34*(1-i/16)*min(1,speed*3),'#ffb060')});
  ember(spark.x,spark.y,R*2.1,k*.55,'#ff7a1a');ember(spark.x,spark.y,R,k);
  c.save();c.globalAlpha=k*min(1,.75+.25*spark.heat);c.translate(spark.x,spark.y);c.rotate(sin(now*1.3)*.12+spark.vx*.0002);c.scale(R*.44,R*.44);c.fillStyle='#fff6e6';c.fill(starPath);c.restore();
  // Des éclats partent quand elle s'échauffe.
  if(spark.heat>.12&&cfg.vfx>3)for(let i=0;i<9;i++){const a=i*.698+now*.7,d=(1-spark.heat)*(70+14*(i%3))+R*.5;c.save();c.globalAlpha=k*spark.heat*.9;c.translate(spark.x+cos(a)*d,spark.y+sin(a)*d);c.scale(3+4*spark.heat,3+4*spark.heat);c.fillStyle=i%3?'#ffc27a':'#fff';c.fill(starPath);c.restore()}
 }
 // Poussières de Spark. pull : à la fin, l'étincelle les avale toutes.
 function dust(dt,k,pull=0){
  c.save();c.globalCompositeOperation='lighter';
  for(const m of motes){
   if(pull){const dx=spark.x-m.x,dy=spark.y-m.y,d=hypot(dx,dy)+1,v=pull*dt*(500+90000/(d+60));m.x+=dx/d*min(d,v)-dy/d*min(d*.3,v*.35);m.y+=dy/d*min(d,v)+dx/d*min(d*.3,v*.35);if(d<26)m.gone=true}
   else{m.y-=dt*(9+16*m.s);m.x+=dt*10*sin(now*.5+m.p);if(m.y<-10){m.y=910;m.x=Math.random()*1600}m.gone=false}
   if(m.gone)continue;const a=k*(.2+.3*(.5+.5*sin(now*1.4+m.p)))*(pull?1.8:1),r=(3+4*m.s)*(pull?1.3:1);
   const g=c.createRadialGradient(m.x,m.y,0,m.x,m.y,r*2.2);g.addColorStop(0,`rgba(255,190,110,${min(1,a*1.6)})`);g.addColorStop(1,'rgba(255,110,30,0)');c.fillStyle=g;c.fillRect(m.x-r*2.2,m.y-r*2.2,r*4.4,r*4.4);
  }
  c.restore();
 }
 // Le lieu des écrans sans scène : six passions dorment dans le cristal. Chaque étape faite en éveille une.
 let night=null,awake=[];const SLEEPERS=[[360,492,190],[1360,470,200],[176,730,200],[1416,700,200],[192,240,210],[1416,160,190]];
 // Chaque dormeur, une fois éveillé : le même cristal teinté de braise, préparé une fois pour ne coûter ensuite qu'une image à poser.
 function wakeUp([x,y,r]){
  const v=document.createElement('canvas');v.width=v.height=2*r;const g=v.getContext('2d');g.drawImage(night,r-x,r-y,1600,900);
  g.globalCompositeOperation='color';g.fillStyle='#ff7a1c';g.fillRect(0,0,2*r,2*r);g.globalCompositeOperation='color-dodge';g.fillStyle='#8c7a62';g.fillRect(0,0,2*r,2*r);
  g.globalCompositeOperation='destination-in';const f=g.createRadialGradient(r,r,0,r,r,r);f.addColorStop(0,'#000');f.addColorStop(.55,'#000d');f.addColorStop(1,'#0000');g.fillStyle=f;g.fillRect(0,0,2*r,2*r);return v;
 }
 function cavern(g,zoom=1,drain=0){
  if(!night&&art.a('sommeil')){night=new Image();night.onload=()=>{awake=SLEEPERS.map(wakeUp)};night.src=art.D.sommeil.src}
  const mx=cfg.calm?0:9*sin(now*.23)-(spark.x-800)*.012,my=cfg.calm?0:5*sin(now*.31)-(spark.y-450)*.01,z=1.035*zoom;
  g.fillStyle='#0d081c';g.fillRect(0,0,1600,900);g.save();g.translate(800+mx,450+my);g.scale(z,z);g.translate(-800,-450);if(night?.naturalWidth)g.drawImage(night,0,0,1600,900);
  SLEEPERS.forEach(([x,y,r],i)=>{if(i>=page||!awake[i])return;g.globalAlpha=(1-drain)*(.84+.16*sin(now*1.2+i*2));g.drawImage(awake[i],x-r,y-r)});
  g.restore();
 }

 // ── Dessin
 const wideOf=(s,size)=>{c.font=size+'px '+typeface('Impact, Haettenschweiler, sans-serif');return c.measureText(s).width};
 // Lettres du menu d'accueil, calées à gauche, au centre ou à droite, et resserrées si une langue déborde.
 function word(s,x,y,size,k,align='left',room=1500){size*=min(1,room/wideOf(s,size));const w=wideOf(s,size);logoText(s,x-(align==='center'?w/2:align==='right'?w:0),y,size,k);return w}
 // Le nom d'une action qui avance finit par un chevron.
 const chevron=(x,y,s,on_)=>{const p=(d,col)=>poly([x+d,y-s,x+s*.42+d,y-s,x+s+d,y,x+s*.42+d,y+s,x+d,y+s,x+s*.58+d,y],col);p(3,on_>.5?'#ff4f97':'#120a1e');p(0,on_>.5?'#fff':'#e9ddf5')};
 const edge=y=>770-y*.21;
 function slab(k){
  const x=-820*(1-sm(0,.34,k)),g=c.createLinearGradient(0,0,edge(0),0);g.addColorStop(0,'#0f0920f6');g.addColorStop(.72,'#150c2cee');g.addColorStop(1,'#1c0f36d8');
  poly([x,0,x+edge(0),0,x+edge(900),900,x,900],g);
  const e=c.createLinearGradient(0,0,0,900);e.addColorStop(0,'#ff8a2a00');e.addColorStop(clamp(spark.y/900,.05,.95),SPARK);e.addColorStop(1,'#ff8a2a00');poly([x+edge(0),0,x+edge(0)+5,0,x+edge(900)+5,900,x+edge(900),900],e);poly([x+edge(0)+16,0,x+edge(0)+18,0,x+edge(900)+18,900,x+edge(900)+16,900],'#79e5ee38');
 }
 const heading=(s,y=92,x=84)=>{const t=s.toUpperCase();title(t,x+4,y-36,min(560,wideOf(t,84)),76,'#ff4f97');title(t,x,y-40,min(560,wideOf(t,84)),76)};
 // Six étoiles : une par étape.
 function progress(x,y,k){
  for(let i=0;i<LAST;i++){const done=i<page,here=i===page;c.save();c.globalAlpha*=k;c.translate(x+i*34,y);const r=here?13+1.5*sin(now*4):done?9:6;c.scale(r,r);c.fillStyle=here?'#fff6e6':done?SPARK:'#6d6285';c.fill(starPath);c.restore()}
 }
 function gauge(row,x,y,i,k){
  const n=row.hi-row.lo||1,w=23,gap=5,v=row.get()-row.lo,X=x-n*(w+gap);
  for(let j=0;j<n;j++){const on_=j<v,h=20+j*1.1,X0=X+j*(w+gap);poly([X0+6,y-h/2,X0+6+w,y-h/2,X0+w-1,y+h/2,X0-1,y+h/2],on_?j===v-1?'#fff1d8':k>.5?SPARK:'#d8742c':'#3b3056')}
  zones.unshift({x:X-14,y:y-31,w:n*(w+gap)+30,h:62,i,row,x0:X,x1:X+n*(w+gap)});
 }
 // Liste d'une page : les noms à gauche, les valeurs contre le bord penché.
 function listing(list,y0,h,k,from=0){
  // Une seule taille par page : celle du nom le plus long.
  const room=(row,y)=>row.set?edge(y)-84-52-(row.hi-row.lo)*28-34:row.turn?edge(y)-84-52-26-min(230,wideOf(row.value,31)+64):600;let common=min(35,h*.68)*(1+.05*(cfg.text||0));
  list.forEach((row,i)=>{if(i>=from&&!row.next)common=min(common,common*room(row,y0+(i-from)*h)/wideOf(tr(row.name).toUpperCase(),common))});
  list.forEach((row,i)=>{
   if(i<from)return;const y=y0+(i-from)*h+(row.next?14:0),on_=at===i&&!bench,q=lit[i]=(lit[i]||0)+(+on_-(lit[i]||0))*(1-exp(-dt_*20)),x=84-46*(1-sm(.03*i,.3+.03*i,k)),right=edge(y)-52;
   c.save();c.globalAlpha*=sm(.03*i,.3+.03*i,k);
   if(q>.02){const g=c.createLinearGradient(30,0,right+40,0);g.addColorStop(0,SPARK+'d0');g.addColorStop(1,SPARK+'00');track(40,y-h*.44,(right+20)*q,h*.88,g)}
   const text=tr(row.name).toUpperCase(),size=row.next?46:common;
   zones.push({x:20,y:y-h/2,w:right+20,h,i,less:row.turn&&[right-260,right-115]});
   if(row.set){word(text,x+16*q,y,size,q);gauge(row,right,y,i,q)}
   else if(row.turn){word(text,x+16*q,y,size,q);label('‹   '+row.value+'   ›',right,y,29,q>.5?'#ffffff':'#d8cbe8','right',300)}
   else{const w=word(text,x+16*q,y,size,q,'left',right-x-40);if(row.next)chevron(x+16*q+w+22,y,13,q)}
   c.restore();if(on_){spark.tx=x-22;spark.ty=y}
  });
 }
 // Rappel d'une touche, calé à droite, avec sa zone pour la souris et le doigt.
 function hint(kb,pad,name,x,y,cmd,plate){
  const what=tr(name),key=lastDevice===9?'':lastDevice>=0?pad:kb;label(what,x,y,23,'#d8cbe8','right',520);const w=c.measureText(what).width;let left=x-min(w,520);
  const b=key?max(34,key.length*12+19):0;if(key)left-=b+12;
  // Sur la scène, une plaque sombre garde le mot lisible quel que soit le décor.
  if(plate){poly([left-12,y-27,x+26,y-27,x+12,y+27,left-26,y+27],'#0f0920c8');label(what,x,y,23,'#f1e6fb','right',520)}
  if(key){box(left,y-17,b,33,paper,8);label(key,left+b/2,y+1,19,ink,'center',b-6)}
  zones.push({x:left-14,y:y-30,w:x-left+28,h:60,cmd});
 }
 let dt_=0;
 // La scène 3D des pages d'aperçu, décalée vers la droite quand une dalle occupe la gauche.
 function scene(shift,steps,lift=0){
  if(!G)open3d();cam.setViewOffset(1600,900,-shift,lift,1600,900);
  const paint=()=>{fightScene(G,G.clock/60,steps)};
  if(bench&&!swap)measured(paint);else paint();
  if(!cheer)effects(G);
  if(page===PAGES.indexOf('access'))for(const p of G.ps)fighterTag(G,p);
  cam.clearViewOffset();cam.updateProjectionMatrix();
 }
 const DRAW={
  lang(list,k){
   cavern(c);dust(dt_,1);
   const g=list[0].group,n=g.length,size=min(150,1500/n/4.4);word(tr('setup.language').toUpperCase(),800,176,40,0,'center');
   const total=g.reduce((s,l)=>s+wideOf(l.word.toUpperCase(),size),0)+(n-1)*110;let x=800-total/2;
   g.forEach((l,i)=>{const s=l.word.toUpperCase(),w=wideOf(s,size),q=lit['g'+i]=(lit['g'+i]||0)+(+l.on-(lit['g'+i]||0))*(1-exp(-dt_*14)),y=352-10*q;
    c.save();c.globalAlpha*=.42+.58*q;logoText(s,x,y,size,q);c.restore();zones.push({x:x-40,y:270,w:w+80,h:160,i:0,k:i});if(l.on&&at===0){spark.tx=x+w/2;spark.ty=y+size*.72}x+=w+110});
   list.forEach((row,i)=>{if(!i)return;const y=[0,556,626,728][i]??556+70*i,on_=at===i,q=lit[i]=(lit[i]||0)+(+on_-(lit[i]||0))*(1-exp(-dt_*20));
    if(q>.02){const G_=c.createLinearGradient(430,0,1170,0);G_.addColorStop(0,SPARK+'00');G_.addColorStop(.5,SPARK+'c0');G_.addColorStop(1,SPARK+'00');track(800-380*q,y-30,760*q,60,G_)}
    zones.push({x:430,y:y-35,w:740,h:70,i,less:row.turn&&[880,1045]});
    if(row.turn){word(tr(row.name).toUpperCase(),460,y,34,q,'left',400);label('‹   '+row.value+'   ›',1140,y,30,q>.5?'#ffffff':'#d8cbe8','right',280);if(row.best){c.save();c.translate(1166,y);c.scale(13,13);c.fillStyle=ICE;c.fill(starPath);c.restore()}}else{const w=word(tr(row.name).toUpperCase(),790,y,50,q,'center');chevron(790+w/2+22,y,14,q)}
    if(on_){spark.tx=row.turn?424:640;spark.ty=y}});
   progress(800-85,846,1);
  },
  image(list,k){
   scene(0,dt_*60,92);const g=c.createLinearGradient(0,470,0,900);g.addColorStop(0,'#0f092000');g.addColorStop(.42,'#0f0920d8');g.addColorStop(1,'#0f0920f8');c.fillStyle=g;c.fillRect(0,470,1600,430);
   const h=c.createLinearGradient(0,0,0,190);h.addColorStop(0,'#0f0920c0');h.addColorStop(1,'#0f092000');c.fillStyle=h;c.fillRect(0,0,1600,190);dust(dt_,.6);heading(tr('options.graphics'));
   const shown=bench?bench.i:list[0].group.findIndex(l=>l.on),W=356;
   list[0].group.forEach((l,i)=>{
    const q=lit['g'+i]=(lit['g'+i]||0)+(+(i===shown)-(lit['g'+i]||0))*(1-exp(-dt_*16)),x=98+i*W-60*(1-sm(.04*i,.35+.04*i,k)),y=638-12*q,H=96+10*q;
    c.save();c.globalAlpha*=sm(.04*i,.35+.04*i,k);const s=22;poly([x+s,y,x+W-22+s,y,x+W-22-s,y+H,x-s,y+H],'#0c0718');
    const f=c.createLinearGradient(0,y,0,y+H);f.addColorStop(0,q>.5?'#ff9a3c':'#372a5c');f.addColorStop(1,q>.5?'#e8431c':'#241a42');poly([x+s-3,y+5,x+W-28+s,y+5,x+W-28-s+3,y+H-5,x-s+6,y+H-5],f);
    word(l.word,x+(W-26)/2,y+H/2+2,50+8*q,q,'center',W-90);
    if(best===i){c.save();c.translate(x+W-24+s-20,y+6);c.scale(17,17);c.fillStyle=ink;c.fill(starPath);c.scale(.72,.72);c.fillStyle=ICE;c.fill(starPath);c.restore()}
    c.restore();zones.push({x:x-10,y:620,w:W-10,h:130,i:0,k:i});if(i===shown&&(at===0||bench)){spark.tx=x+18;spark.ty=y-4}});
   label(tr(bench?'setup.testing':IMAGES[shown][1])+(!bench&&best===shown?'   ':''),102,778,28,paper,'left',900);
   if(!bench&&best===shown){const w=c.measureText(tr(IMAGES[shown][1])).width;label(tr('setup.best'),102+min(900,w)+26,778,28,ICE,'left',260)}
   let x=1500;for(const i of [2,1]){const row=list[i],s=tr(row.name).toUpperCase(),q=lit[i]=(lit[i]||0)+(+(at===i&&!bench)-(lit[i]||0))*(1-exp(-dt_*20)),size=row.next?46:34,w=min(420,wideOf(s,size));
    if(q>.02){const f=c.createLinearGradient(x-w-60,0,x+40,0);f.addColorStop(0,SPARK+'d0');f.addColorStop(1,SPARK+'10');track(x-w-34,810,(w+70)*q,58,f)}
    word(s,x-w,840,size,q,'left',420);if(row.next)chevron(x+18,840,13,q);zones.push({x:x-w-44,y:806,w:w+76,h:70,i});if(at===i&&!bench){spark.tx=x-w-46;spark.ty=840}x-=w+96}
   progress(100,844,1);
  },
  look(list,k){
   scene(300,dt_*60);
   if(retro.S.crt){
    // La ligne de comparaison va et vient d'elle-même ; dès qu'on la prend, elle reste où on la laisse.
    if(!grab)split=lerp(split,1235+345*cos(now*.5),1-exp(-dt_*3));retro.cut=split;const x=y=>split-(y-450)*.2222;
    c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,'#ff8a2a00');g.addColorStop(.5,'#ffd8a8');g.addColorStop(1,'#ff8a2a00');poly([x(0)-2,0,x(0)+2,0,x(900)+2,900,x(900)-2,900],g);c.restore();ember(split,450,26+3*sin(now*4),.9,'#ffb060');
   }else retro.cut=0;
   slab(k);dust(dt_,.6);heading(tr('setup.look'));
   const g=list[0].group;let x=84;const size=min(40,40*560/(g.reduce((s,l)=>s+wideOf(l.word.toUpperCase(),40),0)+76));
   if(at===0){const f=c.createLinearGradient(30,0,680,0);f.addColorStop(0,SPARK+'70');f.addColorStop(1,SPARK+'00');track(40,196,600,72,f)}
   g.forEach((l,i)=>{const s=l.word.toUpperCase(),w=wideOf(s,size),q=lit['g'+i]=(lit['g'+i]||0)+(+l.on-(lit['g'+i]||0))*(1-exp(-dt_*16));c.save();c.globalAlpha*=.5+.5*q;logoText(s,x,232,size,q);c.restore();if(q>.02)track(x-4,262,w*q,6,SPARK);zones.push({x:x-14,y:192,w:w+30,h:82,i:0,k:i});if(l.on&&at===0){spark.tx=x+w/2;spark.ty=196}x+=w+38});
   listing(list,336,72,k,1);const f=list.find(r=>r.name==='options.fullscreen');if(f&&cfg.full&&!fullscreen.on)label(tr('setup.full_wait'),84,336+72*(list.indexOf(f)-1)+33,20,ICE,'left',540);
   progress(100,844,1);
  },
  audio(list,k){
   scene(300,dt_*60);slab(k);dust(dt_,.6);heading(tr('options.audio'));listing(list,250,84,k);progress(100,844,1);
   // La réplique essayée a son sous-titre, comme dans le jeu.
   if(said==='dit_nael'&&now-saidAt<2.6&&cfg.subs)label(subtitle(now-saidAt<1.5?'line.nael_1':'line.nael_2'),1120,846,36*textScale(),paper,'center',860);
  },
  pad(list,k){
   if(test){trial();return}
   boot.show(now,1,()=>{cavern(bg);const g=bg.createRadialGradient(800,440,80,800,440,760);g.addColorStop(0,'#1a1030e0');g.addColorStop(.6,'#120a24c0');g.addColorStop(1,'#120a2400');bg.fillStyle=g;bg.fillRect(0,0,1600,900)});
   dust(dt_,.8);word(tr(boot.active()?'options.controls':'boot.pad_title').toUpperCase(),800,78,boot.active()?58:38,0,'center');
   const names=list.map(r=>tr(r.name).toUpperCase()),sizes=list.map(r=>r.next?50:42),W=names.map((s,i)=>wideOf(s,sizes[i])),total=W.reduce((a,b)=>a+b,0)+2*120;let x=800-total/2;
   names.forEach((s,i)=>{const q=lit[i]=(lit[i]||0)+(+(at===i)-(lit[i]||0))*(1-exp(-dt_*20)),w=W[i];if(q>.02){const f=c.createLinearGradient(x-50,0,x+w+50,0);f.addColorStop(0,SPARK+'00');f.addColorStop(.5,SPARK+'c0');f.addColorStop(1,SPARK+'00');track(x-40,754,(w+80)*q,62,f)}
    logoText(s,x,785,sizes[i],q);if(list[i].next)chevron(x+w+22,785,14,q);zones.push({x:x-50,y:748,w:w+100,h:76,i});if(at===i){spark.tx=x-34;spark.ty=785}x+=w+120});
   progress(800-85,846,1);
  },
  access(list,k){
   scene(300,dt_*60);slab(k);dust(dt_,.6);heading(tr('options.accessibility'));listing(list,232,69,k);progress(100,844,1);
   if(cfg.subs)label(subtitle(now%6<3?'line.teo_1':'line.teo_2'),1120,846,36*textScale(),paper,'center',860);
  },
  ready(list,k){
   cavern(c);dust(dt_,1);spark.tx=800;spark.ty=450;word(tr('setup.ready').toUpperCase(),800,214,96,0,'center');
   word(tr(list[0].name).toUpperCase(),800,690,74+3*sin(now*3.2),1,'center');zones.push({x:480,y:300,w:640,h:460,i:0});if(!stored)label(tr('setup.no_storage'),800,790,24,'#ffb56a','center',1300);
   progress(800-85,846,1);
  }
 };
 // Essai des commandes : quatre gestes, quatre lumières.
 function trial(){
  if(!G)return;fightScene(G,G.clock/60,dt_*60);effects(G);const b=bindingBank(lastDevice),key=i=>lastDevice===9?'':b===2?(boot.NAMES[boot.familyOf(boot.active())]?.[cfg.binds[2][i]]||keyName(cfg.binds[2][i])):keyName(cfg.binds[0][i]);
  const g=c.createLinearGradient(0,0,0,250);g.addColorStop(0,'#0f0920f4');g.addColorStop(.66,'#0f0920d0');g.addColorStop(1,'#0f092000');c.fillStyle=g;c.fillRect(0,0,1600,250);
  [['move','boot.move',b===2?'':[2,0,3,1].map(key).join(' ')],['jump','bind.jump',key(4)],['light','bind.attack',key(5)],['guard','bind.shield',key(8)]].forEach(([f,name,k],i)=>{
   const x=350+i*300,done=test.done[f],q=done?1-exp(-(now-done)*9):0,pop=done?1+.5*max(0,1-(now-done)*4):1;c.save();c.globalAlpha=.45+.55*q;c.translate(x,66);c.scale(pop,pop);
   if(f==='move'){disk(0,0,34,'#151520');border(-34,-34,68,68,3,'#f6ead2',34);disk(9*sin(now*2.4)*(1-q),0,16,'#f6ead2')}else drawIcon(c,f,0,0,36);c.restore();
   label(tr(name).toUpperCase(),x,124,25,done?'#ffffff':'#d8cbe8','center',280);if(k)label(k,x,156,22,done?'#ffc48a':'#cbbfe0','center',260);if(done){c.save();c.translate(x+34,38);c.scale(15*q,15*q);c.fillStyle=SPARK;c.fill(starPath);c.restore()}});
  const p=project(G.ps[0].x-G.ps[0].face*.9,G.ps[0].y+2.6);spark.tx=clamp(p[0],40,1560);spark.ty=clamp(p[1],40,860);
  const all=Object.keys(test.done).length>3;c.save();c.globalAlpha=all?.75+.25*sin(now*5):.8;hint(keyName(cfg.binds[0][11]),boot.NAMES[boot.familyOf(boot.active())]?.[9]||keyName(cfg.binds[2][11]),'setup.done',1540,lastDevice===9?230:850,'quit',true);c.restore();
 }
 // Une lame sombre au bord incandescent.
 function blade(k,dir){
  if(cfg.calm){box(0,0,1600,900,`rgba(12,7,24,${1-abs(k*2-1)})`);return}
  const a=lerp(-420,2060,sm(0,.62,k)),b=lerp(-420,2060,sm(.38,1,k)),X=v=>dir>0?1600-v:v,s=130;
  const cut=(l,r,col)=>poly([X(l)+s,0,X(r)+s,0,X(r)-s,900,X(l)-s,900],col);cut(b,a,'#0c0718');for(const [u,w] of [[a,22],[b,22]])cut(u-w/2,u+w/2,SPARK);cut(a+26,a+34,ICE);cut(b-34,b-26,'#ff4f97');
 }
 function render(t,steps){
  dt_=clamp(t-last,0,.05);last=now=t;retro.cut=0;if(!since)since=now;
  if(swap&&now-swap.from>.24&&!swap.done){swap.done=true;page=swap.to;enter();swap.from=now-.24}
  const key=PAGES[page],k=clamp((now-since)/.55,0,1),list=rows();at=min(at,list.length-1);follow(dt_);
  if(key==='ready'&&!swap)opening.warm();
  if(leave>=0){farewell();return}
  DRAW[key](list,k);
  if(!test&&page<LAST&&!rush){const live=LIVE.includes(key),y=live&&key!=='image'?56:key==='image'?92:56;if(first&&!bench)hint('Tab',boot.NAMES[boot.familyOf(boot.active())]?.[9]||'Menu','setup.keep',1540,y,'pause',live)}
  if(!test&&(page||!first)&&!rush&&!bench&&key!=='ready'||key==='ready')backHint(key);
  drawSpark();
  if(swap){blade((now-swap.from)/.48,swap.dir);drawSpark();if(now-swap.from>=.48)swap=null}
 }
 function backHint(key){
  const live=LIVE.includes(key)&&key!=='image',x=key==='image'?1540:live?edge(844)-40:190,y=key==='image'?150:844;hint(keyName('Escape'),boot.NAMES[boot.familyOf(boot.active())]?.[1]||'B','menu.back',x,y,'back',key==='image');
 }
 // Les six passions rendent leur lumière, l'étincelle avale les poussières, la caméra avance vers elle, puis il ne reste qu'elle : le film la reprend au même endroit.
 const END=2.35;
 function farewell(){
  leave+=dt_;const v=leave,gone=sm(0,.35,v),dark=sm(.95,1.95,v);spark.tx=800;spark.ty=450;spark.heat=0;
  cavern(c,1+.42*sm(.1,2,v)**2,sm(.2,1,v));box(0,0,1600,900,`rgba(0,0,0,${dark})`);dust(dt_,1-sm(1.3,1.8,v),max(.001,sm(.1,.8,v)*1.5));
  if(gone<1){c.globalAlpha=1-gone;word(tr('setup.ready').toUpperCase(),800,214-20*gone,96,0,'center');word(tr('setup.start').toUpperCase(),800,690+20*gone,74,1,'center');c.globalAlpha=1}
  const swell=sm(.2,1.35,v)*(1-sm(1.5,END,v)),calm=sm(1.35,END,v);
  if(swell>0)ember(800,450,150+260*swell,swell*(cfg.flash?.75:.4),'#ff9a4a');
  c.globalAlpha=1;if(calm<1)drawSpark(1-calm,lerp(34,74,swell));ember(800,450,lerp(74,emberSize,calm),calm);
  if(opening.warm()&&leave>=END)leave=END;else if(leave>=END)finish();
 }
 return {begin,open,back,nav,step,render,pointer,jobs,get on(){return on},get leaving(){return leave>=0},get trying(){return !!test},
  get state(){return {page:PAGES[page],at,best,bench,test,first,swap:!!swap,G,spark,stored}},IMAGES,LOOKS};
})();
