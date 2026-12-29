'use strict';
const paper='#fff1d8',ink='#171821',fire='#ee2f7d',red='#ca2535',cyan='#79e5ee',colors=['#fa5530','#51cbd7'];
let c=ctx,zones=[];
function box(x,y,w,h,color,r=0){
 c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function poly(points,color){
 c.fillStyle=color;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill();
}
// Taille des textes choisie par le joueur : elle grossit ce qui est petit, les titres sont déjà lisibles.
const textScale=()=>1+.14*(cfg.text||0);
function label(s,x,y,size,color=paper,align='left',max=1500,font='bold'){
 if(/[\uE000-\uE01F]/.test(s))return iconLabel(s,x,y,size,color,align,max,font);
 if(size<34)size*=textScale();
 c.fillStyle=color;c.font=font==='big'?size+'px '+typeface('Impact, Haettenschweiler, sans-serif'):font+' '+size+'px '+typeface('"Bahnschrift", Arial');
 c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max);
}
// Texte mêlé d'icônes de boutons (tactile.js), chacune à la taille des lettres.
function iconLabel(s,x,y,size,color,align,max,font){
 label('',x,y,size,color,'left',max,font);const R=size*.68,parts=s.split(iconSplit).filter(Boolean),wide=p=>iconSplit.test(p)?R*2:c.measureText(p).width;
 const total=parts.reduce((n,p)=>n+wide(p),0),k=Math.min(1,max/total);
 c.save();c.translate(x-(align==='center'?total*k/2:align==='right'?total*k:0),y);c.scale(k,1);let at=0;
 for(const p of parts){const w=wide(p);if(iconSplit.test(p))drawIcon(c,iconNames[p.charCodeAt(0)-0xE000],at+R,0,R);else c.fillText(p,at,0);at+=w}
 c.restore();
}
function title(s,x,y,w,h,color=paper,skew=-.065){
 c.save();c.translate(x,y);c.transform(1,0,skew,1,0,0);c.font='200px '+typeface('Impact, Haettenschweiler, sans-serif');
 c.textAlign='left';c.textBaseline='alphabetic';const m=c.measureText(s);
 c.scale(w/m.width,h/(m.actualBoundingBoxAscent||158));c.fillStyle=color;c.fillText(s,0,m.actualBoundingBoxAscent);c.restore();
}
function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function border(x,y,w,h,line,col,r=0){c.strokeStyle=col;c.lineWidth=line;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()}
function track(x,y,w,h,col){
 c.save();c.translate(x,y);c.transform(1,0,-.25,1,0,0);box(0,0,w,h,col);c.restore()
}
function badge(x,y,size,col){
 for(let j=0;j<3;j++)poly([x+j*size*.4,y,x+j*size*.4+size*.26,y,x+j*size*.4-size*.05,y+size*.53,x+j*size*.4-size*.31,y+size*.53],col)
}
// Rappels de touches [touche, bouton, clé du texte] : seulement ce qu'on ne devine pas. Choisir et valider se passent d'explication.
// Une touche dessinée ; rend sa largeur.
function keycap(k,x,y){const w=Math.max(34,k.length*12+19);if(iconSplit.test(k))label(k,x+w/2,y,28,paper,'center');else{box(x,y-17,w,33,paper,8);label(k,x+w/2,y+1,19,ink,'center',w-6)}return w}
function directions(list,x=74){
 for(const [kb,pad,name] of list){
  const what=tr(name),w=keycap(lastDevice>=0?touch.menu(pad):keyName(kb),x,855);
  label(what,x+w+12,856,21,paper);
  const size=w+12+c.measureText(what).width;
  const cmd={Enter:'ok',Escape:'back',J:'info',R:'reset','← →':'right','↑ ↓':'down'}[kb];
  if(cmd)zones.push({x,y:825,w:size,h:58,cmd});
  x+=size+30;
 }
}
const backHelp=['Escape','B','menu.back'];
// NIVEAUX D'AFFICHAGE (Options › Image). Une mécanique se montre d'abord sur le corps, le terrain et par le son ; un texte de combat
// passe par rich() (DÉTAILLÉ) ou shown() (donnée technique, choisie une par une en entraînement ou au niveau ENTRAÎNEMENT).
const hudLevels=['hud.minimal','hud.standard','hud.detailed','hud.training'];
const infoNames=['data.move_name','data.frames','data.combo','data.hitboxes','data.hurtboxes','data.states','data.inputs','data.lab'];
let zonesOn=false; // zones forcées par l'accès de test du boss
const rich=()=>cfg.hud===2,shown=k=>(mode===2||cfg.hud===3)&&!drill&&!!(cfg.infos>>k&1)||zonesOn&&(k===3||k===4);
const toggleInfo=k=>{cfg.infos^=1<<k;if(k===7&&cfg.infos>>7)cfg.infos|=24;save()};
const who=i=>mode===1&&i?'CPU':tr('battle.player',{n:i+1});
// Texte cerné d'encre : lisible sur n'importe quel décor, sans cadre derrière.
function outlined(s,x,y,size,color=paper,align='left',max=1500){
 if(size<34)size*=textScale();
 c.font=size+'px '+typeface('Impact, Haettenschweiler, sans-serif');c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 c.lineWidth=size*.2;c.strokeStyle=ink;c.strokeText(s,x,y+size*.03,max);c.fillStyle=color;c.fillText(s,x,y,max);
}
// Grands moments du match (READY, GO!, GAME!…) : le mot claque, puis s'en va. À garder rare.
function moment(word,k,color,life,y=250,size=196){
 const s=(1+.9*Math.max(0,1-k/7)**2)*(1+k*.0015);
 c.save();c.translate(800,y);c.rotate(-.05);c.transform(1,0,-.12,1,0,0);c.scale(s,s);c.globalAlpha=clamp(Math.min((k+1)/3,(life-k)/9),0,1);
 outlined(word,0,0,size,color,'center',1300);c.restore();
}
const starPath=new Path2D('M0 -1 L.24 -.24 L1 0 L.24 .24 L0 1 L-.24 .24 L-1 0 L-.24 -.24 Z');
function star(x,y,r,col,turn=0){c.save();c.translate(x,y);c.rotate(turn);c.scale(r,r);c.fillStyle=ink;c.save();c.scale(1.45,1.45);c.fill(starPath);c.restore();c.fillStyle=col;c.fill(starPath);c.restore()}
// L'étincelle qui passe de la manette au film d'ouverture : un point de lumière, un halo, quatre rayons fins.
const emberSize=34;
function ember(x,y,r,a,col='#ffffff'){
 c.save();c.globalAlpha=a;c.globalCompositeOperation='lighter';c.translate(x,y);
 const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col+'aa');g.addColorStop(.3,'#ff8a4a44');g.addColorStop(1,'#ff681b00');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
 c.scale(r*.62,r*.62);c.fillStyle=col;c.fill(starPath);c.restore();
}
// Losange de ressource : trois au plus, sur le bord du portrait.
function gem(x,y,on,col){poly([x,y-12,x+11,y,x,y+12,x-11,y],ink);poly([x,y-8,x+7,y,x,y+8,x-7,y],on?col:'#4a4854');if(on)poly([x,y-4,x+3.5,y,x,y+4,x-3.5,y],'#ffffff')}
const modes=['menu.story','menu.arcade','menu.versus','menu.cpu','menu.training','menu.move_list','menu.options'];
const grain=document.createElement('canvas');grain.width=grain.height=240;
{const g=grain.getContext('2d');for(let i=0;i<14000;i++){g.fillStyle=i%2?'#ffffff13':'#43110314';g.fillRect(Math.random()*240,Math.random()*240,1.3,1.3)}}
// Fond de tous les menus : le ciel du film, peint. Le dégradé tient lieu d'image tant qu'elle n'est pas lue.
function printed(){
 const grad=c.createLinearGradient(0,0,1360,1120);grad.addColorStop(0,'#1a0f3a');grad.addColorStop(.52,'#150b2c');grad.addColorStop(1,'#2a0f3c');
 box(0,0,1600,900,grad);if(cosmos.naturalWidth)c.drawImage(cosmos,0,0,1600,900);
}
// Logo du jeu, dessiné une fois puis réutilisé. x, y : centre ; s : taille d'un point du dessin d'origine.
const logoSpot={x:424,y:282,s:.55};let logoArt=null;
function drawLogo(x,y,s){
 if(!logoArt){
  logoArt=document.createElement('canvas');logoArt.width=1708;logoArt.height=921;const g=logoArt.getContext('2d'),D=logoShapes;g.lineJoin='round';
  const trace=loops=>{const p=new Path2D();for(const L of loops){for(let i=0;i<L.length;i+=2)p.lineTo(L[i],L[i+1]);p.closePath()}return p};
  const faces=D.letters.map(([,...loops])=>trace(loops)),fill=(p,color)=>{g.fillStyle=color;g.fill(p,'evenodd')};
  fill(trace([D.star]),'#e40208');g.strokeStyle='#ff4f97';g.lineWidth=5;
  for(let k=22;k>=0;k--){g.save();g.translate(D.side[0]*k/22,D.side[1]*k/22);for(const p of faces){fill(p,'#ff4f97');g.stroke(p)}g.restore()}
  for(const p of faces)fill(p,'#ffffff');fill(trace([D.spark]),'#00ffff');
 }
 c.drawImage(logoArt,x-854*s,y-505*s,1708*s,921*s);
}
// ACCUEIL. Il prolonge le dernier plan du film : le logo glisse à sa place, puis les lignes arrivent
// une à une. À droite, les athlètes défilent (defile.js) et donnent leur couleur à la ligne choisie. En revenant d'un autre écran, tout se pose presque aussitôt.
const cosmos=new Image();cosmos.src=cosmosImage;
const settle=x=>1-(1-clamp(x,0,1))**3;
let homeAt=-9,homeFrom='',homeLast=0,sparkY=0,paradeAt=0,starring=0,screenAt=-9;const homeLit=modes.map(()=>0);
function arrive(from=''){homeFrom=from;homeAt=performance.now()/1000;paradeAt=0;sparkY=0;homeLit.fill(0)}
// Lettres penchées comme le logo ; k : 0 au repos, 1 choisie, avec le même flanc rose.
function logoText(s,x,y,size,k){
 c.save();c.translate(x,y);c.transform(1,-.035*k,-.2,1,0,0);c.font=size+'px '+typeface('Impact, Haettenschweiler, sans-serif');c.textAlign='left';c.textBaseline='middle';c.lineJoin='round';
 c.lineWidth=size*.16;c.strokeStyle='#0d0918';c.strokeText(s,0,0);
 if(k>.02){c.fillStyle=c.strokeStyle='#ff4f97';c.lineWidth=2;for(let i=7;i>0;i--){c.fillText(s,i*.9*k,i*k);c.strokeText(s,i*.9*k,i*k)}}
 c.fillStyle=k>.5?'#ffffff':'#e9dcf4';c.fillText(s,0,0);c.restore();
}
// Ligne de menu isolée, même allure que l'accueil.
function menuItem(text,i,x,y,w,h){
 const on=cursor===i;if(on){const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,fire+'d0');g.addColorStop(1,fire+'00');track(x,y+2,w,h-4,g)}
 logoText(tr(text).toUpperCase(),x+(on?26:14),y+h/2,on?46:40,on?1:0);zones.push({x,y,w,h,i});
}
function homeMenu(t,a){
 const film=!!homeFrom,dt=clamp(t-homeLast,0,.05);homeLast=t;
 const shade=c.createLinearGradient(0,0,900,0);shade.addColorStop(0,'rgba(8,5,20,'+.62*settle(a-(film?.4:0))+')');shade.addColorStop(1,'rgba(8,5,20,0)');c.fillStyle=shade;c.fillRect(0,0,900,900);
 // L'Histoire ouvre la liste, en plus grand ; les autres modes suivent.
 const x=126,step=47,rowY=v=>v<1?512+60*v:572+(v-1)*step,first=film?.8:.02;
 sparkY=sparkY?sparkY+(cursor-(sparkY-1))*(1-Math.exp(-dt*22)):cursor+1;
 for(let i=0;i<modes.length;i++){
  const k=settle((a-first-i*(film?.09:.035))/(film?.42:.22)),y=rowY(i),big=i?0:16,lit=homeLit[i]+=((cursor===i)-homeLit[i])*(1-Math.exp(-dt*18));
  if(k<=0)continue;
  c.globalAlpha=k;const at=x-150*(1-k)+30*lit;
  if(lit>.02){const col=vfx.palettes[starring][2],g=c.createLinearGradient(x-60,0,x+640,0);g.addColorStop(0,col+'c8');g.addColorStop(1,col+'00');track(x-70,y-24-big/2,560*lit,47+big,g)}
  logoText(tr(modes[i]).toUpperCase(),at,y,40+big+8*lit,lit);c.globalAlpha=1;
  if(k>.6)zones.push({x:x-60,y:y-step/2-big/2,w:620,h:step+big,i});
 }
 // Le curseur est l'étincelle du logo : elle vole d'une ligne à l'autre.
 const s=settle((a-first-.35)/.4);if(s>0)star(x-30,rowY(sparkY-1),(25+3*Math.sin(t*5))*s,'#00ffff',(1-s)*3+Math.sin(t*2)*.12);
 c.globalAlpha=settle((a-first-.5)/.4);if(c.globalAlpha)directions([['J','X','menu.guide']],108);c.globalAlpha=1;
}
function home(t){
 const a=Math.max(0,t-homeAt),k=homeFrom?settle((a-.05)/.95)**1.4:1,mix=(p,q)=>p+(q-p)*k,film=homeFrom==='film';
 // Le ciel du film se fond dans celui des menus pendant que le logo glisse.
 c.globalAlpha=opening.after(t)?settle(a/1.2):1;printed();c.globalAlpha=1;
 // Le défilé continue là où il en était quand on revient au menu.
 paradeAt||=t+(film?.75:homeFrom?.35:0);if(t>=paradeAt)starring=parade.draw(t-paradeAt);
 // Film passé en cours de route : on sort du noir au lieu de couper.
 const veil=homeFrom==='passe'?1-clamp(a/.5,0,1):0;if(veil){c.globalAlpha=veil;box(0,0,1600,900,'#000');c.globalAlpha=1}
 homeMenu(t,a);
 c.globalAlpha=1-veil;drawLogo(mix(800,logoSpot.x),mix(450,logoSpot.y),mix(opening.logoScale,logoSpot.s));c.globalAlpha=1;
}
// Un écran de menu glisse en place au lieu d'apparaître d'un coup. À fermer par c.restore().
function slideIn(t){const k=settle((t-screenAt)/.24);c.save();c.globalAlpha=k;c.translate(-90*(1-k),0)}
// PRESS A BUTTON en points, comme l'écran titre d'une console de 1995 : dégradé métallique, contour et ombre d'un point.
const pixelType={P:['######.','##...##','##...##','##...##','######.','##.....','##.....','##.....','##.....'],R:['######.','##...##','##...##','##...##','######.','##.##..','##..##.','##...##','##...##'],
 E:['#######','##.....','##.....','##.....','#####..','##.....','##.....','##.....','#######'],S:['.#####.','##...##','##.....','##.....','.#####.','.....##','.....##','##...##','.#####.'],
 A:['..###..','.##.##.','##...##','##...##','#######','##...##','##...##','##...##','##...##'],B:['######.','##...##','##...##','##...##','######.','##...##','##...##','##...##','######.'],
 U:['##...##','##...##','##...##','##...##','##...##','##...##','##...##','##...##','.#####.'],T:['########','...##...','...##...','...##...','...##...','...##...','...##...','...##...','...##...'],
 O:['.#####.','##...##','##...##','##...##','##...##','##...##','##...##','##...##','.#####.'],N:['##...##','###..##','####.##','#######','##.####','##..###','##...##','##...##','##...##'],' ':Array(9).fill('.....')};
let pressArt=null;
function pressStart(x,y,size=7){
 if(!pressArt){
  const word='PRESS A BUTTON',dots=[];let w=1;for(const l of word){pixelType[l].forEach((row,j)=>[...row].forEach((q,i)=>q==='#'&&dots.push([w+i,j+1])));w+=pixelType[l][0].length+1}
  pressArt=document.createElement('canvas');pressArt.width=w+1;pressArt.height=13;const g=pressArt.getContext('2d'),tones=['#ffffff','#fff6ff','#ffe3f3','#ffc2e2','#ff8fc4','#c9489a','#ff6fb3','#ffa9d3','#ffd9ec'];
  g.fillStyle='#3a1060';for(const [i,j] of dots)g.fillRect(i-1,j-1,3,4);
  for(const [i,j] of dots){g.fillStyle=tones[j-1];g.fillRect(i,j,1,1)}
 }
 const soft=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(pressArt,Math.round(x-pressArt.width*size/2),Math.round(y-pressArt.height*size/2),pressArt.width*size,pressArt.height*size);c.imageSmoothingEnabled=soft;
}
function portrait(id,x,y,w,flip=false){
 c.save();c.translate(x+(flip?w:0),y);if(flip)c.scale(-1,1);c.drawImage(getPortrait(id,+flip),0,0,w,w);c.restore();
}
// Trois colonnes : la grille accueille douze athlètes sans changer de taille.
// Une dernière ligne incomplète est centrée : monter ou descendre vise la case la plus proche.
// Le boss et son laboratoire rejoignent le Versus une fois battu en Arcade.
const cast=()=>arcade.boss&&!arcade.on?fighters:roster,stagesOpen=()=>stageDefs.findIndex(s=>s.recit)-!arcade.boss;
const gridCols=3,gridRows=()=>Math.ceil(cast().length/gridCols),gridRow=i=>Math.floor(i/gridCols);
const gridX=i=>i%gridCols+(gridRow(i)===gridRows()-1?(gridCols*gridRows()-cast().length)/2:0);
function gridStep(i,step){
 const row=(gridRow(i)+step+gridRows())%gridRows(),far=f=>Math.abs(gridX(f.id)-gridX(i));
 return cast().filter(f=>gridRow(f.id)===row).reduce((a,b)=>far(b)<far(a)?b:a).id;
}
function selectView(t){
 c=bg;printed();retro.backdrop=true;
 if(info){
  box(0,819,1600,81,ink);
  previewMove(t);c=ctx;moveSheet(ficheId);return;
 }
 // Chaque camp baigne dans son énergie ; une lame de lumière les sépare.
 for(const [x,col] of [[330,'#ff5a2a'],[1270,'#2aa8ff']]){const g=c.createRadialGradient(x,430,60,x,430,720);g.addColorStop(0,col+'b8');g.addColorStop(.55,col+'4a');g.addColorStop(1,col+'00');c.save();c.beginPath();for(const [a,b] of x<800?[[0,0],[934,0],[689,900],[0,900]]:[[934,0],[1600,0],[1600,900],[689,900]])c.lineTo(a,b);c.clip();c.fillStyle=g;c.fillRect(0,0,1600,900);c.restore()}
 {const g=c.createLinearGradient(0,560,0,810);g.addColorStop(0,'#ffe9f6');g.addColorStop(1,'#ffe9f600');poly([930,0,938,0,693,900,685,900],g)}
 for(const f of cast())getPortrait(f.id);
 if(arcade.on)displaySolo(ids[0],t);else displayAthletes(ids,t);
 c=ctx;
 for(let i=0;i<(arcade.on?1:2);i++){
  const f=fighters[ids[i]],name=tr(f.name).toUpperCase(),w=Math.min(430,name.length*92),x=i?1530-w:80,edge=i?1530:80,side=i?'right':'left';
  // Le nom, la discipline, le joueur : rien d'autre. Celui qui choisit a son étiquette qui bat, celui qui a choisi, une coche.
  const tag=(i&&mode===2?tr('select.dummy'):who(i))+(i<turn?'  ✓':''),beat=i===turn?1+.06*Math.sin(t*6):1;
  title(name,x+6,676,w,122,ink);title(name,x,670,w,122);
  if(!arcade.on){c.save();c.translate(edge,636);c.scale(beat,beat);outlined(tag,0,0,46,colors[i],side,330);c.restore()}
  label(tr(f.sport).toUpperCase()+(mode===0?'   ·   '+deviceLabel(devices[i]):i&&mode===1?'   ·   ‹  '+tr(levels[cfg.level])+'  ›':''),edge,822,24,paper,side,460);
 }
 const sel=ids[turn],S=128,X=arcade.on?1130:800;
 for(const f of cast()){
  const i=f.id,x=X-1.5*S+6+gridX(i)*S,y=(arcade.on?450:388)-gridRows()*68+gridRow(i)*136,on=i===sel;
  box(x,y,116,124,on?paper:'#26202c',8);portrait(i,x+1,y+7,114);
  if(on){border(x-2,y-2,120,128,8,ink,11);border(x-3,y-3,122,130,5,colors[turn],12)}
  if(arcade.on&&arcade.record(i))drawUpgrade(upgradeOrder.length,x+99,y+20,44);
  for(let j=0;j<(arcade.on?0:2);j++)if(ids[j]===i){box(x+(j?74:0),y+94,42,30,colors[j],4);label(who(j),x+(j?95:21),y+110,j&&mode===1?16:19,ink,'center')}
  zones.push({x,y,w:116,h:124,i});
 }
 directions([['J','X','select.sheet'],...(mode===1&&!arcade.on?[['R','Y','select.level']]:[]),backHelp],arcade.on?1010:mode===1?614:670);
}
function arenaView(t){
 clearWorld();positionCamera(0,2.4,26);{const id=rules?arena:cursor;stageFor(id,t,null,sportOn(cfg,id)?makeMap(id,2,true):maps[id])};present(world,cam);
 if(rules){
  panel('rules.title',ruleRows());
  techniqueText(arenaPitch(stageDefs[arena]),129,770,840,22,'#d9d2c8');
  return;
 }
 // L'arène remplit l'écran ; son nom et la bande de vignettes suffisent à choisir.
 const g=c.createLinearGradient(0,560,0,900);g.addColorStop(0,'#150d2800');g.addColorStop(.5,'#150d28d8');g.addColorStop(1,'#150d28');box(0,560,1600,340,g);
 const name=tr(maps[cursor].name).toUpperCase(),W=80,step=86,open=stagesOpen(),x0=800-(open*step-6)/2;
 outlined(name,x0,690,84,paper,'left',1000);
 if(mode!==2||sportOn(cfg,cursor))label(ruleSummary(),x0+open*step-6,700,28,paper,'right',480);
 maps.slice(0,open).forEach((m,i)=>{
  const on=i===cursor,k=on?1.32:1,w=W*k,h=50*k,x=x0+i*step+W/2-w/2,y=780-h/2;
  if(on)border(x-3,y-3,w+6,h+6,6,fire,6);
  if(thumbs[i]?.naturalWidth){c.globalAlpha=on?1:.72;c.drawImage(thumbs[i],x,y,w,h);c.globalAlpha=1}else box(x,y,w,h,'#4a4854');
  zones.push({x:x0+i*step-3,y:748,w:step,h:64,i});
 });
 // La vignette choisie passe devant ses voisines.
 {const x=x0+cursor*step+W/2-W*.66;if(thumbs[cursor]?.naturalWidth)c.drawImage(thumbs[cursor],x,747,W*1.32,66);border(x,747,W*1.32,66,6,fire,4)}
 directions([...(mode===2&&!stageDefs[cursor].match?[]:[['J','X','rules.title']]),backHelp],x0);
}
const thumbs=arenaThumbs.map(src=>Object.assign(new Image(),{src}));
// Pourcentage : du blanc au rouge sombre, comme la chaleur d'un métal.
const heat=hp=>['#fff1d8','#ffe08a','#ffb84a','#ff8a3a','#ff5a34','#e8303a'][Math.min(5,Math.floor(hp/28))];
const seen=[{},{}];
// Compteur d'enchaînement des affichages DÉTAILLÉ et ENTRAÎNEMENT : dégâts cumulés de la série en cours.
const combo={at:-1,sum:0};
function tallyCombo(g){const f=g.feedback;if(f?.at===g.clock&&combo.at!==f.at){combo.sum=f.count>1?combo.sum+f.damage:f.damage;combo.at=f.at}}
// Étincelles de Spark sur la jauge pleine : elles filent vers l'étoile, puis en jaillissent. x0, x1 : départ et étoile.
function sparkle(x0,x1,y,t,col){
 const n=Math.round(8*(cfg.vfx??10)/10),hash=i=>Math.abs(Math.sin(i*71.7+3.1)*43758.5)%1;
 for(let i=0;i<n;i++){
  const u=t*(.8+.5*hash(i))+hash(i+20),k=u%1,j=i+Math.floor(u)*7,r=(6+6*hash(j+60))*Math.sin(Math.PI*k),a=6.28*hash(j+40),run=i%2;
  const x=run?x0+(x1-x0)*(.8*hash(j+40)+.2*k):x1+Math.cos(a)*(14+40*k),py=run?y+(hash(j+80)-.5)*22*k:y+Math.sin(a)*(10+24*k);
  if(r>1.5)star(x,py,r,i%3?col:'#ffffff',k*2+i);
 }
}
function fighterPanel(g,p,t){
 const s=p.i?-1:1,X=p.i?1508:92,at=d=>X+s*d,side=p.i?'right':'left',col=colors[p.i],glow=vfx.palettes[p.id][2],full=p.meter>=100,camps=g.match?.camps,beat=.5+.5*Math.sin(t*5);
 const slab=(a,b,y,h,color)=>poly([at(a+h*.13),y,at(b+h*.13),y,at(b),y+h,at(a),y+h],color);
 const old=seen[p.i];
 // Touché ou sorti du cadre : le portrait encaisse, d'autant plus fort que le coup fait mal, et son fond rougit.
 if(p.hp>old.hp||p.lives<old.lives){old.jolt=t;old.force=p.hp>old.hp?clamp(.4+(p.hp-old.hp)/16,.45,1.5):1.5}old.lives=p.lives;
 const jolt=Math.max(0,1-(t-old.jolt)/(.22+.2*old.force))**2*old.force||0;
 c.save();if(cfg.shake){c.translate(at(55)+Math.sin(t*83)*13*jolt,803+Math.cos(t*67)*9*jolt);c.rotate(Math.sin(t*59)*.09*jolt);c.translate(-at(55),-803)}
 // Portrait : la tête dépasse du cadre. Ultime prêt : le cadre s'illumine et l'athlète respire.
 if(full)slab(-9-3*beat,118+3*beat,742-3*beat,122+6*beat,cfg.flash?glow:paper);
 slab(-4,113,747,112,ink);slab(0,109,751,104,col);if(jolt>.02){c.globalAlpha=Math.min(1,jolt)*(cfg.flash?1:.5);slab(0,109,751,104,red);c.globalAlpha=1}
 const w=full?128+4*beat:126;
 c.save();c.beginPath();for(const [d,y] of [[20,700],[129,700],[123,751],[109,855],[0,855],[14,751]])c.lineTo(at(d),y);c.clip();portrait(g.ids[p.i],at(62)-w/2,855-w*.985,w,!!p.i);c.restore();
 outlined(who(p.i),at(3),844,24,paper,side,60);
 // Ressource propre à l'athlète, sur le bord du portrait.
 const stock=[p.ball?p.bonus?3:2:p.bonus?3:1,p.flow,p.ball?.level||0,p.rocks,p.rhythm?(p.beatLinks?.length||0)+1:p.act?.links?.length||0,g.ps[1-p.i].mark?g.ps[1-p.i].seals:0,p.arms,p.air,p.hole?.n||0][p.id];
 if(cfg.hud&&p.id<9&&!camps)for(let i=0;i<3;i++)gem(at(119-i*4),770+i*29,i<stock,glow);
 c.restore();
 // Dégâts : l'information la plus grande. Le nombre sursaute quand il monte.
 if(p.hp!==old.hp){old.at=p.hp>old.hp?t:-9;old.hp=p.hp}
 if(camps)outlined(nameOf(p).toUpperCase(),at(146),794,58,paper,side,250);
 else{
  const k=Math.max(0,1-(t-old.at)*5),hot=heat(p.hp),size=94*(1+.15*k),y=779+(cfg.shake?Math.sin(t*90)*7*k:0);
  c.font=size+'px '+typeface('Impact, Haettenschweiler, sans-serif');const nw=c.measureText(p.hp).width,pw=size*.42;
  outlined(p.hp,p.i?at(146)-pw:at(146),y,size,hot,side);outlined('%',p.i?at(146):at(150)+nw,y+size*.2,size*.5,hot,side);
 }
 // Vies. Au volley et au tennis, le ballon lui-même dit s'il reste une chance (match.js). Aux points, le score est en haut de l'écran.
 if(camps){if(rich())matchTouches(g,p,at,838)}
 else if(g.mode!==2&&g.rules?.win!==1){
  // Une tête par vie, grise une fois perdue. Au-delà de trois, elles rapetissent et le nom se resserre.
  const n=g.sudden?1:g.stocks+modOf(p,'lives',0),[step,z]=n>3?[Math.min(27,108/(n-1)),38]:[37,50],tetes=getPortrait(g.ids[p.i],p.i).tetes;
  for(let i=n;i-->0;){c.save();c.translate(at((n>3?159:162)+i*step),834);c.scale(s,1);c.drawImage(tetes[i<p.lives?p.i:2],-z/2,-z/2,z,z);c.restore()}
 }
 if(cfg.hud&&!camps)outlined(nameOf(p).toUpperCase(),at(392),836,25,paper,p.i?'left':'right',g.stocks+modOf(p,'lives',0)>3?100:130);
 // Jauge Spark : l'étoile s'allume quand l'ultime est prêt.
 slab(141,406,856,13,ink);slab(144,403,859,7,'#5a5866');if(p.meter)slab(144,144+2.59*p.meter,859,7,full?glow:col);
 if(full){const k=t*.9%1;slab(144+225*k,178+225*k,859,7,'#ffffff');sparkle(at(150),at(416),862,t,glow)}
 star(at(420),862,full?17+3*beat:10,full?'#ffffff':'#5a5866',full?t*.8:0);
 if(rich()){
  // Dernière technique lancée.
  const call=p.callout,since=call?g.clock-call.at:99;
  if(since<52){c.save();c.globalAlpha*=clamp((52-since)/10,0,1);outlined(tr(call.name).toUpperCase(),at(0),648,28,glow,side,420);c.restore()}
 }
 const f=g.feedback;
 if((rich()||shown(2))&&f?.i===p.i&&g.clock-f.at<60)outlined((f.count>1?tr('hud.combo',{n:f.count})+'     ':'')+'+'+percent(combo.sum),at(0),684,30,paper,side,420);
}
// Au-dessus de chaque combattant : qui il est, et ce qui lui reste de temps quand cela compte.
function fighterTag(g,p){
 const phase=p.reborn&&rebirthPhase(p),[x,y]=project(p.x,p.y+(phase?3.55:(p.id===BOSS?4.5:2.94)*modOf(p,'size'))),col=colors[p.i];
 const other=g.ps[1-p.i],nearby=Math.abs(p.x-other.x)<1.02&&Math.abs(p.y-other.y)<.62;
 const offset=nearby?(p.x===other.x?(p.i?1:-1):Math.sign(p.x-other.x))*34:p.hold?-p.face*65:0;
 const sx=clamp(x+offset,53,1547),sy=clamp(y,45,696);
 if(phase?.name==='DISINTEGRATION'||g.cine||typeof courtView!=='undefined'&&courtView.film.on||(g.exit&&g.winner!==p.i||drill?.result==='drill.success'&&p.i===1)&&screenId!=='replay')return;
 if(cfg.hud)outlined(who(p.i),sx,sy-3,24,col,'center');
 // Ultime prêt : la flèche devient une étoile de Spark.
 if(p.meter>=100){const r=17+3*Math.sin(g.clock*.12);star(sx,sy+21,r,col,g.clock*.03);star(sx,sy+21,r*.55,'#ffffff',g.clock*.03)}
 else{poly([sx-13,sy+11,sx+13,sy+11,clamp(x,sx-20,sx+20),sy+(y<35?-35:27)],ink);poly([sx-8,sy+13,sx+8,sy+13,clamp(x,sx-20,sx+20),sy+(y<35?-29:22)],col);}
 if(y>710||y<0||x<0||x>1600){
  const a=Math.atan2(y-sy,x-sx);
  c.save();c.translate(sx,sy);c.rotate(a);poly([32,-13,56,0,32,13],ink);poly([35,-8,50,0,35,8],col);c.restore();
 }
 const gauge=(k,color)=>{box(sx-40,sy-30,80,8,ink,4);box(sx-38,sy-28,76*k,4,color,2)};
 // Suspension de Spark Rebirth : le temps qui reste avant la chute.
 if(phase?.name==='REBIRTH_HOVER')gauge(1-phase.k,col);
 if(p.bubbled){
  // Pris dans une bulle : un bouton martelé, et le temps qui fond.
  const by=sy<77?sy+58:sy-48,down=g.clock%14<7?4:0;disk(sx,by+5,17,ink);disk(sx,by+down,14,'#ff8f80');gauge(Math.min(1,p.bubbled/60),'#ff8f80');
 }
 if(rich()){
  if(p.protect)gauge(p.protect/p.protectMax,paper);
  if(p.guard||p.act?.charging)gauge(p.guard?p.shield/100:p.act.charge/60,col);
  if(!p.ground&&!p.ledge&&!p.held&&!phase)for(let j=0;j<2;j++)box(sx-20+j*22,sy+30,18,5,(j===0?p.jumps:!p.upUsed)?paper:'#17182172',2);
  if(p.mark||p.rhythm)outlined(p.mark?tr('hud.seals',{n:p.seals}):tr('hud.chain'),clamp(sx,70,1530),sy<77?sy+54:sy-46,21,p.mark?'#dca5ff':'#ffb56a','center');
  if(phase?.name==='REBIRTH_HOVER'&&(g.mode!==1||!p.i)&&screenId==='fight'){const [hx,hy]=project(p.x,p.y-.75);outlined(tr('hud.protection',{s:formatLocalizedNumber(protectionFor(p.reborn.wait)/60,1)}),hx,hy+16,20,paper,'center')}
 }
 if(p.ball){
  const b=p.ball,[bx,by]=project(b.x,b.y);
  if(!b.returning&&b.vy<0&&Math.abs(b.x)<g.map.edge){
   const landing=g.map.shelves.find(([l,r,y])=>b.x>=l&&b.x<=r&&b.y>=y+.2);
   const [,floor]=project(b.x,landing?.[2]||0);
   box(bx-19,floor-3,38,5,ink,3);box(bx-14,floor-2,28,3,paper,2)
  }
  if(g.ids[0]===g.ids[1]){disk(bx,by-32,9,ink);disk(bx,by-32,6,col)}
 }
}
// Volumes exacts du moteur : entraînement, atelier, ou niveau ENTRAÎNEMENT.
function debugZones(g,p){
 drawVolumes(g,p);
 if(g===game&&!shown(3))return;
 if(p.ball&&!p.ball.returning&&!p.ball.hit){
  const [bx,by]=project(p.ball.x,p.ball.y),size=.44*1600/viewSpan;
  border(bx-size/2,by-size/2,size,size,3,'#ff1231');
 }
 const blade=p.wave,f=p.quake,floor=f&&!f.hit&&{x:f.x,y:f.y+.475,w:f.r*2,h:.95};
 const trap=p.bubble&&{...p.bubble,w:1.35,h:1.35},burst=p.bolt?.m&&p.bolt.age>=0&&!p.bolt.hit&&{...p.bolt,y:p.bolt.y+p.bolt.h/2};
 for(const z of [blade,floor,trap,burst].filter(Boolean)){
  const [a,b]=project(z.x-z.w/2,z.y+z.h/2),[d,e]=project(z.x+z.w/2,z.y-z.h/2);
  border(a,b,d-a,e-b,3,'#ff1231');
 }
 // Attaque à plusieurs impacts : numéro de l'impact, étourdissement et gel de la cible, point visé par la liaison.
 const m=p.act?.m,o=g.ps[1-p.i];
 if(m?.impacts&&p.showZone){
  const [zx,zy]=project(p.showZone.x,p.showZone.y+p.showZone.h/2),i=impactAt(p.act);
  label((i<0?'—':i+1)+' / '+m.impacts.length+(i>=0&&m.impacts[i].fin?' '+tr('data.last_hit'):'')+'  · '+tr('data.landed',{n:p.act.got?.length||0}),zx,zy-8,15,'#ff1231','center');
 }
 if(p.linkTo&&g.clock<=p.linkTo.until){const [lx,ly]=project(p.linkTo.x,p.linkTo.y);disk(lx,ly,6,'#ffd400')}
 if(o.stun||o.hitlag){const [ox,oy]=project(o.x,o.y-.35);label(tr('data.stun',{n:o.stun})+(g.stop?' · '+tr('data.freeze',{n:g.stop}):''),ox,oy,14,cyan,'center')}
}
// Chimère-09 : une seule barre, en haut. L'étoile marque la moitié, là où il change de phase ; ensuite la jauge vire au blanc et se fissure.
const bossLife={game:null,lag:1,over:0};
function bossBar(g,t){
 const b=g.boss,L=bossLife,k=b.hp/b.max,x0=430,x1=1170,y=70,h=17,W=x1-x0;
 if(L.game!==g){L.game=g;L.lag=k;L.over=b.phase-1}
 L.lag=Math.max(k,L.lag-.004);L.over=clamp(L.over+(b.phase>1?.012:-1),0,1);
 const slab=(a,z,grow,col)=>poly([x0+a*W+9-grow,y-grow,x0+z*W+9+grow,y-grow,x0+z*W-9+grow,y+h+grow,x0+a*W-9-grow,y+h+grow],col),mix=(p,q)=>'#'+[1,3,5].map(i=>Math.round(parseInt(p.slice(i,i+2),16)*(1-L.over)+parseInt(q.slice(i,i+2),16)*L.over).toString(16).padStart(2,'0')).join('');
 slab(0,1,6,ink);slab(0,1,0,'#3a3547');if(L.lag>k)slab(0,L.lag,0,paper);
 if(k>0){
  slab(0,k,0,mix('#e01a2a','#f3e9ff'));poly([x0+9,y,x0+k*W+9,y,x0+k*W+6,y+5,x0+6,y+5],mix('#ff7a5c','#ffffff'));
  // Fissures : neuf couleurs qui courent dans ce qui reste.
  if(L.over){c.save();c.globalAlpha*=L.over;c.lineWidth=3;c.lineJoin='miter';for(let i=0;i<9;i++){const u=(i+.5)/18;if(u>k-.01)break;const x=x0+u*W,j=Math.floor(t*7+i*3)%3*2-2;c.strokeStyle='#'+chimeraNine[i].getHexString();c.beginPath();c.moveTo(x+6,y);c.lineTo(x-3+j,y+h*.4);c.lineTo(x+7,y+h*.55);c.lineTo(x-4,y+h);c.stroke()}c.restore()}
 }
 star((x0+x1)/2,y+h/2,14+(b.core>0?4+3*Math.sin(t*22):0),mix('#ff3b2e','#ffffff'),b.phase>1?t*.6:0);
 outlined(tr(fighters[BOSS].name).toUpperCase(),800,y-22,27,paper,'center');
}
function hud(g,t){
 if(typeof areneDebug!=='undefined'&&areneDebug&&g.env)areneOverlay(g);
 if(typeof feelDebug!=='undefined'&&feelDebug)feelOverlay(g);
 if(g.boxes&&(g!==game||shown(3))||typeof areneDebug!=='undefined'&&areneDebug&&g.match)matchOverlay(g);
 for(const p of g.ps){if(p.i!==g.boss?.i)fighterTag(g,p);if(g.boxes)debugZones(g,p)}
 if(screenId==='fight')viewerOverlay(g);
 if(screenId==='replay'){replayBar();return}
 // Pendant l'annonce d'un ultime, l'écran appartient à l'athlète.
 if(g.cine)return;
 for(const p of g.ps)if(p.i!==g.boss?.i)fighterPanel(g,p,t);
 if(g.boss)bossBar(g,t);
 if(g.match)matchCalls(g);
 techHud(g);
 if(g.match?.camps)matchBoard(g,t);
 else if(g.mode!==2){
  const secs=Math.max(0,Math.ceil(g.time/60)),last=secs<=10;
  if(g.limit&&!g.sudden)outlined(formatLocalizedTime(secs),800,52,last?60+10*(1-(g.time/60)%1):54,last?'#ff5a34':paper,'center');
  if(g.rules?.win===1)for(const i of [0,1])score2(g,i,t,800+(i?1:-1)*(g.limit&&!g.sudden?128:52),56);
  if(rich()&&g.rules?.win===1)outlined(tr('hud.first_to',{n:g.rules.target}),800,100,22,'#ffb56a','center');
 }
 if(intro>0&&intro<=105){const [word,k,col,life]=intro>62?['battle.ready',105-intro,paper,43]:intro>30?['battle.set',62-intro,'#ffd23f',32]:['battle.go',30-intro,fire,30];moment(tr(word),k,col,life)}
 const sudden=fx.find(e=>e.type==='sudden');if(sudden)moment(tr('battle.sudden_death'),sudden.age,'#ff5a34',fxLife);
 if(screenId==='end'&&!g.boss?.fallen)moment(tr(game.tech==='tech.time'?'battle.time':'battle.game'),50-outro,paper,50,300);
 // Échange de tennis en cours : sa longueur, donc la vitesse des projections.
 if(rich()&&g.rally>1&&g.clock-g.rallyAt<180)outlined(tr('hud.rally_bonus',{n:g.rally,p:Math.round(8*Math.min(g.rally,6))}),800,150,30,colors[g.rallyBy]||paper,'center',600);
 // Objectif réussi : BUT, DUNK ou sortie du ring, à la couleur de celui qui marque.
 const goal=g.goalBanner;
 if(goal&&g.clock-goal.at<70)moment(tr(goal.text),g.clock-goal.at,goal.by>=0?colors[goal.by]:paper,70);
 if(g.exit&&['left','right','top','bottom'].includes(g.exit.side)){
  const [px,py]=g.exit.screen??=project(g.exit.x,g.exit.y+1);
  const gap=clamp((50-outro)*.12,.15,1);
  const x=g.exit.side==='left'?16:g.exit.side==='right'?1584:clamp(px,24,1576),y=g.exit.side==='top'?16:g.exit.side==='bottom'?884:clamp(py,25,875);
  c.save();c.beginPath();c.rect(0,0,1600,900);
  if(['left','right'].includes(g.exit.side))c.rect(x-20,y-72*gap,40,144*gap);
  else c.rect(x-72*gap,y-20,144*gap,40);
  c.clip('evenodd');border(16,16,1568,868,13,paper,18);c.restore();
  c.save();c.translate(x,y);c.rotate({left:0,right:Math.PI,bottom:-Math.PI/2,top:Math.PI/2}[g.exit.side]);
  for(let i=-5;i<=5;i++){
   const h=i*19*gap,d=(1+Math.cos(i*33.1))*(50-outro)*2.4;
   poly([d-20,h*1.6,d+42+26*Math.sin(i),h*2,d-9,h*1.6+17],i%3?paper:ink);
  }
  c.restore();
 }
}
// Score d'un joueur : il grossit au moment où il marque, sans autre annonce.
function score2(g,i,t,x,y){
 const old=seen[i];if(g.points[i]!==old.pts){old.scored=g.points[i]>old.pts?t:-9;old.pts=g.points[i]}
 const k=Math.max(0,1-(t-old.scored)*1.4);outlined(g.points[i],x,y,66*(1+.7*k),k>0&&k*12%2<1&&cfg.flash?'#ffffff':colors[i],'center');
}
// Menus en liste : une dalle sombre à gauche, le jeu ou l'affiche restent visibles à droite.
function panel(name,rows){
 name=tr(name).toUpperCase();
 poly([0,0,1120,0,1003,900,0,900],'#150d28f0');title(name,126,82,Math.min(720,name.length*66),82);
 const h=Math.min(66,(screenId==='arena'?520:580)/rows.length);
 rows.forEach(([s,v,,hint=''],i)=>{
  const y=212+i*h;
  if(i===cursor)track(129,y,862,h-3,fire);
  label(tr(s)+hint,157,y+h/2,Math.min(31,h*.65),paper,'left',v==null?800:480);
  if(v!=null)label(screenId==='bind'&&i?v:'‹   '+v+'   ›',955,y+h/2,Math.min(28,h*.57),paper,'right',360);
  zones.push({x:125,y,w:866,h,i,adjustable:v!=null&&(screenId!=='bind'||!i),mid:800});
 });
 directions([...(rules?[['R','Y','rules.default']]:[]),backHelp],129);
 if(missing&&screenId==='pause')label(tr('battle.gamepad_lost'),129,800,25,'#ffb56a','left',850);
 if(capture){box(300,335,1000,220,ink,16);label(tr(capture.error||(capture.bank===2?'options.press_button':'options.press_key')),800,421,48,paper,'center');label(tr('options.cancel'),800,492,23,paper,'center')}
}
// Réglages graphiques : la scène reste visible à droite du panneau pour juger chaque changement en direct.
function gfxRows(){
 const S=retro.S,list=retro.FIELDS.filter(f=>f[2]===(screenId==='crt'?'c':'g')).map(([key,name,,range,unit])=>({key,name,
  value:typeof range[0]==='string'?tr(range[S[key]]):unit?percent(S[key]):S[key]}));
 if(screenId==='graphics')list.unshift({key:'preset',name:'options.preset',value:retro.PRESETS[S.preset]?.[0]??tr('preset.custom')});
 return [...list,{name:'options.defaults'},{name:'menu.back'}];
}
function gfxPanel(){
 const rows=gfxRows(),h=Math.min(44,640/rows.length);
 box(0,0,760,900,'#150d28ee');title(tr(screenId==='crt'?'options.crt':'options.graphics').toUpperCase(),60,70,screenId==='crt'?560:600,80);
 rows.forEach(({name,value},i)=>{
  const y=190+i*h;
  if(i===cursor)track(52,y,676,h-3,fire);
  label(tr(name),72,y+h/2,Math.min(24,h*.62),paper,'left',400);
  if(value!=null)label('‹  '+value+'  ›',712,y+h/2,Math.min(22,h*.58),paper,'right',260);
  zones.push({x:50,y,w:680,h,i,adjustable:value!=null,mid:580});
 });
 directions([backHelp],60);
}
function previewScene(t){
 clearWorld();positionCamera(.9,2.1,11);stageFor(arena,t);
 ids.forEach((id,i)=>{const p=player(id,i);p.anim='idle';p.face=i?-1:1;actor(p,t,i?2.6:-.8,0,1,i===1&&ids[0]===id)});
 present(world,cam);
}
function draw(t,advance){
 retro.begin();
 try{drawScreen(t,advance)}finally{retro.end(t)}
}
function drawScreen(t,advance){
 zones=[];c=ctx;c.clearRect(0,0,1600,900);bg.clearRect(0,0,1600,900);
 surface.style.visibility='visible';
 if(screenId==='setup')setup.render(t,advance);
 if(screenId==='intro'&&!opening.render(t))surface.style.visibility='hidden';
 if(screenId==='boot')boot.render(t);
 if(screenId==='home'){home(t);if(!cursor&&t-homeAt>1.2)cine.passage.pret(3)}
 if(screenId==='guide'){printed();slideIn(t);guide();c.restore()}
 if(screenId==='select'||screenId==='techniques')selectView(t);
 if(screenId==='arena')arenaView(t);
 if(screenId==='loading')loading.draw(t);
 if(['fight','pause','end','replay'].includes(screenId)){
  const g=screenId==='replay'?tape.at():game;
  const reel=film.on&&(screenId==='fight'||screenId==='pause');
  if(reel)film.draw();else fightScene(g,(g.clock-Math.max(0,intro-30))/60,screenId==='pause'?0:advance);
  // Pendant le fond du zoom de KO, l'affichage s'efface : seuls les combattants et l'impact restent.
  if(!reel&&screenId!=='pause'){effects(g);if(screenId==='replay'||ko.veil()<.5)hud(g,t);if(screenId!=='replay')ko.overlay()}
  if(screenId==='pause')panel('battle.pause',pauseRows());
 }
 if(screenId==='results')scoreboard(t);
 if(['options','bind','infos'].includes(screenId)){
  if(pausedOption&&game)fightScene(game,game.clock/60,0);else printed();
  slideIn(t);panel(...(screenId==='bind'?['options.bindings',bindRows()]:screenId==='infos'?['data.title',infoRows()]:[optionPage||'menu.options',optionsRows()]));c.restore();
 }
 if(screenId==='graphics'||screenId==='crt'){
  if(pausedOption&&game)fightScene(game,game.clock/60,0);else previewScene(t);
  gfxPanel();
 }
 if(arcade.handles(screenId))arcade.draw(t);
 // Sous-titre d'une réplique qui compte (début de match, victoire, défaite) : jamais pour un cri ni une attaque.
 const said=['fight','results','ranking'].includes(screenId)&&!film.on&&doublage.caption();
 if(said){c=ctx;c.globalAlpha=said[1];outlined(subtitle(said[0]),800,screenId==='fight'?690:850,34*textScale(),paper,'center',1100);c.globalAlpha=1}
 if(story.handles(screenId))story.draw(t);
 if(screenId==='fight'&&story.on)combat.draw(t);
 if(['fight','versus','aventure'].includes(screenId))loading.overlay();
}
