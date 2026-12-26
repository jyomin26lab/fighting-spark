'use strict';
// COLLISIONS DE COMBAT, dans le plan de jeu X/Y seulement : la profondeur (Z) n'entre jamais en compte, une rotation du corps ne
// peut donc pas faire manquer un coup. Quatre volumes indépendants :
//  frappe (hitVolumes), vulnérable (hurtVolumes), poussée (pushBox) et terrain (la capsule d'environment, dans duel.js).
// Tout est une capsule : un segment et un rayon. Les squelettes viennent de silhouettes-data.js, relevés une fois pour toutes sur les
// vrais modèles par silhouettes.cjs ; un athlète aux proportions modifiées est relevé de nouveau dans le navigateur.
// feel.volumes = 0 (préréglage ORIGINAL) garde les anciens rectangles.
const HEAD=0,PELVIS=1,SHOULDER=2,ELBOW=4,HAND=6,KNEE=8,ANKLE=10,TOE=12,TOOL=14,POINTS=15;
const digits='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
// Agrandissements modérés : seule la zone de frappe est franchement généreuse.
const hurtGrowth={head:1.08,torso:1.12,pelvis:1.1,arm:1.08,leg:1.1};
const reads=new WeakMap();
// Un athlète ajouté sans relevé emprunte la silhouette de Naël.
// p.body : silhouette d'un habitant de l'histoire, relevée sur son propre corps (story/combat.js) ; sinon celle de l'athlète.
const shapeOf=id=>silhouettes[id]||silhouettes[0];
function readSamples(s){
 let o=reads.get(s);if(o)return o;
 const v=new Float32Array(s.pts.length/2);
 for(let i=0;i<v.length;i++)v[i]=(digits.indexOf(s.pts[2*i])*64+digits.indexOf(s.pts[2*i+1])-2048)/100;
 reads.set(s,v);return v;
}
const NONE=-20;
// Squelette d'une posture à un instant du geste (0 à 1), dans le repère de l'athlète : x vers l'avant, y depuis les pieds.
function skeletonAt(id,key,f){
 const body=shapeOf(id).poses,s=body[key]||body.idle,v=readSamples(s),n=s.at.length,out=new Float32Array(POINTS*2);
 let i=0;while(i<n-2&&s.at[i+1]<=f)i++;
 const j=Math.min(n-1,i+1),k=j>i?clamp((f-s.at[i])/(s.at[j]-s.at[i]),0,1):0;
 for(let c=0;c<out.length;c++){const a=v[i*out.length+c],b=v[j*out.length+c];out[c]=a<NONE||b<NONE?-99:a+(b-a)*k}
 return out;
}
// Posture en cours, d'après l'état du moteur au moment du test. Le rendu lit la même (Duel.pose).
const animOf=p=>p.reborn?'rebirth':p.held?'held':p.hold?'throw':p.down?'lying':p.tumble&&!p.act?'tumble':p.stun?p.reaction&&p.ground?p.reaction:'hurt':p.deep?'deep':p.ledge?'ledge':p.act?p.act.key:p.guard?'guard':
 !p.ground?p.double&&p.double<doubleJump[p.id]&&!p.fast?'double':p.vy>0?'jump':'fall':Math.abs(p.vx)>.035&&!p.lag?'run':p.crouch?'crouch':'idle';
const gestureOf=(p,t=p.act.t)=>{const a=p.act;return a.charging?.16:Duel.prototype.gesture(p,Duel.prototype.shown({t,m:a.m,key:a.key}))};
function bodyAt(p,f){
 const anim=p.reborn?'fall':animOf(p);
 if(anim==='lying')return skeletonAt(p.body??p.id,p.down.side,0);
 if(anim==='tumble')return spun(skeletonAt(p.body??p.id,'tumble',0),p.spin||0,1.152*shapeOf(p.body??p.id).h);
 if(p.act&&anim===p.act.key)return skeletonAt(p.body??p.id,anim==='dodge'&&!p.ground?'dodgeAir':anim+(p.act.back&&anim.endsWith('roll')?'B':'')+(p.act.side==='prone'&&['rise','riseroll','getup'].includes(anim)?'P':''),f??gestureOf(p));
 if(anim==='double')return skeletonAt(p.body??p.id,anim,p.double/doubleJump[p.id]);
 return skeletonAt(p.body??p.id,anim,anim==='idle'&&p.id===4?((p.now||0)/60*5.83+8)/(2*Math.PI)%1:0);
}
// La culbute tourne autour du bassin, comme à l'image.
function spun(s,angle,h){
 const c=Math.cos(angle),n=Math.sin(angle);
 for(let i=0;i<s.length;i+=2)if(s[i]>NONE){const x=s[i],y=s[i+1]-h;s[i]=x*c-y*n;s[i+1]=h+x*n+y*c}
 return s;
}
// Un corps asymétrique (CHIMÈRE-09) a un bras fin : thin remplace le rayon du côté 0.
const armOf=(R,o,k)=>!o&&R.thin?R.thin[k]:R[k];
const capsule=(x1,y1,x2,y2,r,tag)=>({x1,y1,x2,y2,r,tag});
// Un rectangle devient une capsule dans son grand axe.
function boxed({x,y,w,h},tag,pad=0){const r=Math.min(w,h)/2,dx=w/2-r,dy=h/2-r;return capsule(x-dx,y-dy,x+dx,y+dy,r+pad,tag)}
function hurtVolumes(p){
 if(p.deep)return [boxed({x:p.x,y:p.y-.1,w:1,h:.5},'aileron')];
 const s=bodyAt(p),R=shapeOf(p.body??p.id).r,k=feel.hurtScale,G=hurtGrowth,at=(i,o=0)=>[p.x+p.face*s[2*(i+o)],p.y+s[2*(i+o)+1]],out=[];
 const add=(a,b,r,tag,side)=>{const c=capsule(a[0],a[1],b[0],b[1],r*k,tag);if(side!=null)c.side=side;out.push(c)},mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const pelvis=at(PELVIS),neck=mid(at(SHOULDER),at(SHOULDER,1)),waist=mid(pelvis,neck),head=at(HEAD);
 add(head,mid(head,neck),R.head*G.head,'tête');add(neck,waist,R.torso*G.torso,'buste');add(waist,pelvis,R.torso*G.torso,'ventre');add(pelvis,pelvis,R.pelvis*G.pelvis,'bassin');
 for(const o of [0,1]){
  add(at(SHOULDER,o),at(ELBOW,o),armOf(R,o,'upper')*G.arm,'bras',o);add(at(ELBOW,o),at(HAND,o),armOf(R,o,'fore')*G.arm,'avant-bras',o);
  add(pelvis,at(KNEE,o),R.thigh*G.leg,'cuisse',o);add(at(KNEE,o),at(ANKLE,o),R.shin*G.leg,'jambe',o);add(at(ANKLE,o),at(TOE,o),R.shin*G.leg,'pied',o);
 }
 return sized(p.act?.m.hurt?sparkMods.hurt(p,out):out,p);
}
// Géant ou miniature : tout le corps grandit depuis ses pieds, comme à l'image.
function sized(list,p,x=p.x,y=p.y){
 const k=modOf(p,'size');if(k!==1)for(const v of list){v.x1=x+(v.x1-x)*k;v.x2=x+(v.x2-x)*k;v.y1=y+(v.y1-y)*k;v.y2=y+(v.y2-y)*k;v.r*=k}
 return list;
}
const growthOf=(key,m)=>feel[(m.kind==='grab'||m.kind==='capture'?'grab':m.impacts?'multi':familyOf(key)||'special')+'Z'];
const editOf=(id,key)=>({...(feel.smashEdit?smashEdits[id]?.[key]:null),...(feelName==='custom'?feelCustom.hits[id]?.[key]:null)});
// Volumes de frappe d'une attaque à un instant du geste. Étiquettes, de la plus forte priorité à la plus faible :
// coeur (la zone écrite pour le coup, limitée à ce que le geste montre), membre (avant-bras, tibia, cuisse, buste), pointe (main, pied, club).
function hitVolumes(p,f=gestureOf(p),x=p.x,y=p.y){
 if(p.act.m.boxes)return sized(sparkMods.hit(p,f,x,y),p,x,y); // zones dessinées dans SPARK STUDIO
 const {key,m}=p.act,s=skeletonAt(p.body??p.id,key,f),S=shapeOf(p.body??p.id),info=S.poses[key]||{},E=editOf(p.id,key),reach=feel.hitReach+(E.l??0),grow=growthOf(key,m)*feel.hitScale*(E.r??1),pad=feel.hitPad,out=[];
 const ex=(E.x??0)*p.face,ey=E.y??0,add=(a,b,r,tag)=>out.push(capsule(a[0]+ex,a[1]+ey,b[0]+ex,b[1]+ey,r*grow+pad,tag)),at=i=>s[2*i]<NONE?null:[x+p.face*s[2*i],y+s[2*i+1]];
 // Allonge : le membre frappe un peu plus loin que sa pointe, dans son propre axe.
 const longer=(a,b,by)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [b[0]+(b[0]-a[0])/d*by,b[1]+(b[1]-a[1])/d*by]};
 for(const l of info.limbs||''){
  if(l==='b'||l==='B'){const o=l==='B'?1:0,e=at(ELBOW+o),h=at(HAND+o),t=longer(e,h,reach);const r=Math.max(armOf(S.r,o,'fore'),.1);add(at(SHOULDER+o),e,Math.max(armOf(S.r,o,'upper'),.12),'membre');add(e,h,r,'membre');add(h,t,r*1.35,'pointe')}
  if(l==='j'||l==='J'){const o=l==='J'?1:0,k=at(KNEE+o),a=at(ANKLE+o),e=at(TOE+o);add(at(PELVIS),k,S.r.thigh*.8,'membre');const r=Math.max(S.r.shin,.12);add(k,a,r,'membre');add(a,longer(k,e,reach),r*1.25,'pointe')}
  if(l==='o'&&at(TOOL)){const t=at(TOOL),h=at(HAND);if(p.id===8)add(h,t,.09,'membre');add(t,longer(h,t,reach),.2,'pointe')}
  if(l==='t'){const a=at(SHOULDER),b=at(SHOULDER+1);add([Math.max(a[0]*p.face,b[0]*p.face)*p.face,(a[1]+b[1])/2],at(PELVIS),S.r.torso,'membre')}
 }
 const z=strikeBox({...p,x,y});let [l,r,b,t]=[z.x-z.w/2,z.x+z.w/2,z.y-z.h/2,z.y+z.h/2];
 if(info.cut&&!(p.id===7&&key==='ult')){
  const [cl,cr,cb,ct]=info.cut,a=x+p.face*cl,c=x+p.face*cr;
  l=Math.max(l,Math.min(a,c));r=Math.min(r,Math.max(a,c));b=Math.max(b,y+cb);t=Math.min(t,y+ct);
 }
 t+=E.up??0;
 if(r-l>.1&&t-b>.1)out.push(boxed({x:(l+r)/2+ex,y:(b+t)/2+ey,w:(r-l)*feel.hitX*(E.r??1),h:(t-b)*feel.hitY*(E.r??1)},'coeur',pad));
 // Le mégalodon jaillit où l'ombre s'est figée, à sa taille à lui.
 return p.id===7&&key==='ult'?out:sized(out,p,x,y);
}
const pointGap=(x,y,c)=>{const dx=c.x2-c.x1,dy=c.y2-c.y1,n=dx*dx+dy*dy,t=n?clamp(((x-c.x1)*dx+(y-c.y1)*dy)/n,0,1):0;return Math.hypot(x-c.x1-t*dx,y-c.y1-t*dy)};
// Distance entre deux segments du plan : nulle s'ils se croisent, sinon portée par l'une des quatre extrémités.
function gap(a,b){
 const side=(ax,ay,bx,by,x,y)=>(bx-ax)*(y-ay)-(by-ay)*(x-ax);
 if(side(a.x1,a.y1,a.x2,a.y2,b.x1,b.y1)*side(a.x1,a.y1,a.x2,a.y2,b.x2,b.y2)<0&&side(b.x1,b.y1,b.x2,b.y2,a.x1,a.y1)*side(b.x1,b.y1,b.x2,b.y2,a.x2,a.y2)<0)return 0;
 return Math.min(pointGap(a.x1,a.y1,b),pointGap(a.x2,a.y2,b),pointGap(b.x1,b.y1,a),pointGap(b.x2,b.y2,a));
}
const priority={coeur:3,membre:2,pointe:1};
// Un seul contact par test, quel que soit le nombre de volumes qui se croisent : l'étiquette la plus prioritaire l'emporte.
// Portée réelle du coup devant soi, membres compris. Le corps (bras tendus mis à part) au-delà des deux tiers : c'est la pointe.
const reachOf=p=>Math.max(0,...hitVolumes(p).map(v=>Math.max((v.x1-p.x)*p.face,(v.x2-p.x)*p.face)+v.r));
const atTip=(p,q)=>Math.min(...hurtVolumes(q).filter(v=>!v.tag.endsWith('bras')).map(v=>Math.min((v.x1-p.x)*p.face,(v.x2-p.x)*p.face)-v.r))>=reachOf(p)*2/3;
// Zone d'un smash touché : la pointe (dernier tiers, ou dessus de la tête pour un smash haut), le corps à corps, sinon la zone principale.
// Un seul verdict par impact, la pointe d'abord : jamais deux zones à la fois.
function smashZone(p,q){
 if(p.act.key==='heavyU'){const low=Math.min(...hurtVolumes(q).map(v=>Math.min(v.y1,v.y2)-v.r))-p.y,top=Math.max(...hitVolumes(p).map(v=>Math.max(v.y1,v.y2)+v.r))-p.y;if(low>=top*.6)return 'pointe'}
 else if(atTip(p,q))return 'pointe';
 return Math.abs(q.x-p.x)<=pushWidth(p)+pushWidth(q)&&Math.abs(q.y-p.y)<.6?'corps':'';
}
function touching(A,B,margin=feel.contactMargin){
 let best=null;
 for(const a of A)for(const b of B)if((!best||priority[a.tag]>priority[best.tag])&&gap(a,b)<=a.r+b.r+margin)best={tag:a.tag,on:b.tag,box:a.box,x:(b.x1+b.x2)/2,y:(b.y1+b.y2)/2};
 return best;
}
// Volume balayé depuis le pas précédent : positions de l'attaquant et geste sont repris à mi-chemin autant de fois que nécessaire,
// si bien qu'un pied qui tourne suit son arc. Jamais avant la première image active.
function sweptVolumes(p,q){
 const a=p.act,f=gestureOf(p),f0=a.t>a.m.prep?gestureOf(p,a.t-1):f,dx=p.x-(p.lastX??p.x),dy=p.y-(p.lastY??p.y),rx=dx-(q?q.x-(q.lastX??q.x):0),ry=dy-(q?q.y-(q.lastY??q.y):0);
 const now=hitVolumes(p,f);
 const was=hitVolumes(p,f0,p.x-rx,p.y-ry);let far=0;
 now.forEach((v,i)=>{const w=was[i];if(w)far=Math.max(far,Math.hypot(v.x2-w.x2,v.y2-w.y2),Math.hypot(v.x1-w.x1,v.y1-w.y1))});
 const n=clamp(Math.ceil(far/.22),1,10),out=[];
 for(let i=1;i<n;i++)out.push(hitVolumes(p,f0+(f-f0)*i/n,p.x-rx*(1-i/n),p.y-ry*(1-i/n)));
 out.push(now);return out;
}
function strikeContact(p,q){
 // Contre un corps allongé, seuls les membres d'un coup haut comptent : le poing passe au-dessus, un tibia bas le touche.
 const body=hurtVolumes(q),over=q.down&&p.act.m.zone.y>.9;let best=null;
 for(const v of sweptVolumes(p,q)){const c=touching(over?v.filter(c=>c.tag!=='coeur'):v,body);if(c&&(!best||priority[c.tag]>priority[best.tag]))best=c}
 return best;
}
// Une attaque touche-t-elle un objet (drapeau, bulle, ballon) ?
const strikes=(p,box)=>feel.volumes?!!touching(hitVolumes(p),[boxed(box)]):overlap(strikeBox(p),box);
// Un projectile touche-t-il un corps ? Il est balayé sur sa vitesse : même rapide, il ne traverse personne.
function reaches(box,q,vx=0,vy=0){
 if(!feel.volumes)return overlap(box,hurtbox(q));
 const c=boxed({...box,w:box.w*feel.ballZ,h:box.h*feel.ballZ}),n=Math.ceil(Math.hypot(vx,vy)/.2)||1;
 return !!touching([...Array(n)].map((_,i)=>({...c,x1:c.x1-vx*i/n,x2:c.x2-vx*i/n,y1:c.y1-vy*i/n,y2:c.y2-vy*i/n})),hurtVolumes(q));
}
// POUSSÉE DES CORPS. Deux athlètes au contact s'écartent en douceur. Celui qui attaque ne bouge pas : son coup garde sa portée.
const pushWidth=p=>(p.act?.m.pushK??1)*shapeOf(p.body??p.id).r.torso*.95*modOf(p,'size');
const solidBody=p=>!(p.reborn||p.held||p.hold||p.ledge||p.deep||p.down||p.bubbled||p.kod||p.tumble||p.act&&(['dodge','riseroll','techroll'].includes(p.act.key)||p.act.key==='ult'||active(p.act)&&movementOf(p.act.key)==='LUNGE'));
function pushApart(g){
 const [a,b]=g.ps;
 if(!feel.push||!solidBody(a)||!solidBody(b)||Math.abs(a.y-b.y)>1.3)return;
 const dx=b.x-a.x,over=pushWidth(a)+pushWidth(b)-Math.abs(dx);if(over<=0)return;
 // Une plus grande part au plus léger ; aucune à celui dont le coup est en cours.
 const n=Math.min(over*.35,feel.push),s=Math.sign(dx)||a.face,wa=a.act&&!b.act?0:b.act&&!a.act?1:fighters[b.id].weight/(fighters[a.id].weight+fighters[b.id].weight);
 const move=(p,d)=>{const x=p.x+d;if(p.ground&&!floorsOf(g.map).some(([l,r,h])=>x>=l&&x<=r&&Math.abs(h-p.y)<.05))return;p.x=x};
 move(a,-s*n*wa);move(b,s*n*(1-wa));
}
// RELEVÉ DES SILHOUETTES : pose le vrai modèle à chaque image utile et note ses articulations. Lent (un quart de seconde par
// athlète), donc jamais en combat. Sert à silhouettes.cjs et aux morphologies modifiées.
// Un athlète aux proportions personnalisées (éditeur #morpho) est touché et frappe là où on le voit : son relevé est refait.
const fitted=new Map();
function fitBody(id){
 const m=morphology.custom(id),own=globalThis.sparkMods?.key(id)||'',key=JSON.stringify(m)+own;if(fitted.get(id)?.key===key||!m&&!own&&!fitted.has(id))return;
 const was=fitted.get(id)?.was||silhouettes[id];
 silhouettes[id]=m||own?bakeBody(id,makeAthlete(id,false)):was;fitted.set(id,{key,was});
}
const meshBox=o=>o.userData.corps||o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox);
// Articulations d'un modèle posé, dans le plan de jeu : les mêmes points pour le relevé des silhouettes et pour SPARK STUDIO.
function jointsOf(rig){
 const P=rig.parts,v=new THREE.Vector3(),origin=o=>{v.setFromMatrixPosition(o.matrixWorld);return [v.x,v.y]},end=o=>{const b=meshBox(o);v.set(b.max.x*.85,(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2).applyMatrix4(o.matrixWorld);return [v.x,v.y]};
 const middle=o=>{meshBox(o).getCenter(v).applyMatrix4(o.matrixWorld);return [v.x,v.y]};
 rig.root.updateMatrixWorld(true);
 const a=origin(P['cuisse-1']),b=origin(P.cuisse1),tool=P.club||P.ballon;
 return [middle(P.visage),[(a[0]+b[0])/2,(a[1]+b[1])/2],...['bras','avant-bras'].flatMap(n=>[origin(P[n+'-1']),origin(P[n+'1'])]),end(P['main-1']),end(P.main1),
  ...['jambe','pied'].flatMap(n=>[origin(P[n+'-1']),origin(P[n+'1'])]),end(P['pied-1']),end(P.pied1),tool?.visible?P.club?origin(tool):middle(tool):[-20.48,-20.48]];
}
function bakeBody(id,rig){
 const P=rig.parts,g=Object.create(Duel.prototype),height=rig.morph.height;let clock=0;
 const points=(p,beat)=>{
  // Deux appels éloignés dans le temps : le second est la pose elle-même, sans transition depuis la précédente.
  clock+=10;if(beat!=null)clock+=((beat*2*Math.PI-id*2-clock*5.83)/5.83)%(2*Math.PI/5.83);
  rig.pose(p,clock-10);rig.pose(p,clock);return jointsOf(rig);
 };
 const write=l=>l.flat().map(n=>{const k=clamp(Math.round(n*100)+2048,0,4095);return digits[k>>6]+digits[k&63]}).join('');
 const base=(o={})=>({...player(id,0),x:0,y:0,face:1,clipAt:0,...o});
 // Rayons mesurés sur la géométrie au repos : demi-épaisseur moyenne de chaque pièce.
 points(base());
 const thick=(n,k=.5)=>{const o=P[n],b=meshBox(o),e=o.matrixWorld.elements,sx=Math.hypot(e[0],e[1],e[2]),sz=Math.hypot(e[8],e[9],e[10]);return +(k*((b.max.x-b.min.x)*sx+(b.max.z-b.min.z)*sz)/2).toFixed(3)};
 const r={head:thick('visage',.46),torso:thick('veste',.42),pelvis:+(thick('veste',.42)*.92).toFixed(3),upper:thick('bras1',.44),fore:thick('avant-bras1',.46),thigh:thick('cuisse1',.46),shin:thick('jambe1',.46)};
 if(id===BOSS)r.thin={upper:thick('bras-1',.44),fore:thick('avant-bras-1',.46)};
 const poses={},rest=points(base({anim:'idle'}));
 const still=(name,o,times=[0])=>{poses[name]={at:times,pts:times.map(f=>write(points(base(typeof o==='function'?o(f):{...o,phase:f,gesture:f})))).join('')}};
// La ginga de Yara la porte d'un pied sur l'autre : sa garde se relève sur tout le balancement.
 const sway=id===4?[0,.125,.25,.375,.5,.625,.75,.875,1]:[0];
 poses.idle={at:sway,pts:sway.map(b=>write(points(base({anim:'idle'}),id===4?b:null))).join('')};
 still('crouch',{anim:'crouch'});still('guard',{anim:'guard',guard:true});still('ledge',{anim:'ledge',ground:false});still('hurt',{anim:'hurt',stun:15,ground:false,vx:-.2,vy:.1});
 for(const k of ['flinch','stagger'])still(k,{anim:k,stun:12,reactMax:14});
 still('jump',{anim:'jump',ground:false,vy:.2});still('fall',{anim:'fall',ground:false,vy:-.2});still('held',{anim:'held',ground:false,heldPhase:.4});still('tumble',{anim:'tumble',ground:false,spin:0});
 for(const side of ['prone','supine'])still(side,{anim:'lying',down:{side,t:60,from:0}});
 // Course : la moyenne d'une foulée. Le corps vulnérable ne clignote pas avec les jambes.
 {const l=[...Array(8)].map((_,i)=>points(base({anim:'run',vx:.2,travelled:i*.42})));poses.run={at:[0],pts:write(l[0].map((_,i)=>[0,1].map(c=>l.reduce((s,f)=>s+f[i][c],0)/l.length)))}}
 for(const [key,m] of Object.entries(books[id])){
  const o=moveFrames[id][key];if(!o||['ball','bolt','well'].includes(key))continue;
  const total=o.prep+o.active+o.recovery,times=[],after=o.prep+o.active;
  for(let t=0;t<o.prep;t+=3)times.push(t);for(let t=o.prep;t<=after;t++)times.push(t);for(let t=after+5;t<total;t+=5)times.push(t);if(times.at(-1)<total)times.push(total);
  const wakes=['rise','riseroll','getup'].includes(key)?['supine','prone']:[null];
  for(const back of key.endsWith('roll')?[0,1]:[0])for(const side of wakes)for(const air of key==='dodge'?[false,true]:[key.startsWith('air')||key==='specialU'||key==='ult'&&id===0]){
   const all=times.map(t=>{
    const te=t<o.prep?t*m.prep/o.prep:t<=after?m.prep+(t-o.prep)*m.active/o.active:m.prep+m.active+(t-after)*m.recovery/o.recovery;
    return points(base({anim:key,ground:!air,act:{key,m,t:te,charge:0,loadAt:key.startsWith('heavy')?Math.round(m.prep*feel.chargeAt):0,x:1.5,y:0,side,dir:1,back},phase:te/(m.prep+m.active+m.recovery),gesture:t/total,contact:clamp(Math.min((te-m.prep+5)/5,(m.prep+m.active+8-te)/8),0,1)}));
   });
   const s=poses[key+(back?'B':'')+(key==='dodge'&&air?'Air':side==='prone'?'P':'')]={at:times.map(t=>+(t/total).toFixed(4)),pts:all.map(write).join('')};
   if(['strike','grab','capture'].includes(m.kind)&&m.zone.w)Object.assign(s,strikers(id,key,m,all.filter((_,i)=>times[i]>=o.prep&&times[i]<after),rest,r));
  }
 }
 // En dernier : l'horloge du relevé avance à chaque pose, un ajout au milieu décalerait la respiration de toutes les suivantes.
 still('double',{anim:'double',ground:false},[...Array(17)].map((_,i)=>i/16));
 return {h:height,r,poses};
}
// Membres qui frappent : ceux qui, pendant la phase active, sont tendus, ont quitté leur garde et passent près de la zone écrite pour le coup.
function strikers(id,key,m,frames,rest,r){
 // C'est le mégalodon qui mord, pas Mako.
 if(id===7&&key==='ult')return {limbs:''};
 const zones=[m.zone,...(m.impacts||[]).map(h=>h.zone).filter(Boolean)],near=(p,d)=>zones.some(z=>Math.abs(p[0]-z.x)<z.w/2+d&&Math.abs(p[1]-z.y)<z.h/2+d);
 const chains={b:[SHOULDER,ELBOW,HAND],B:[SHOULDER+1,ELBOW+1,HAND+1],j:[PELVIS,KNEE,TOE],J:[PELVIS,KNEE+1,TOE+1]},scores=[];let limbs='';
 const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(const [l,[a,b,c]] of Object.entries(chains)){
  let best=0;
  for(const f of frames){const whole=far(f[a],f[b])+far(f[b],f[c]),open=far(f[a],f[c])/whole,moved=Math.max(far(f[c],rest[c]),far(f[b],rest[b]));if(near(f[c],.4)||near(f[b],.05))best=Math.max(best,Math.min(1,moved/.35)*Math.max(open,near(f[b],0)&&moved>.5?.7:0))}
  scores.push([l,best]);if(best>.62)limbs+=l;
 }
 // Une jambe d'appui ne frappe pas : pied au sol pendant tout le contact, et moins loin que le membre qui porte le coup.
 const tips={b:HAND,B:HAND+1,j:TOE,J:TOE+1},reachBy=l=>Math.max(...frames.map(f=>Math.abs(f[tips[l]][0]))),plain=limbs;
 for(const l of 'jJ')if(plain.length>1&&frames.every(f=>f[tips[l]][1]<.3)&&Math.max(...frames.map(f=>f[tips[l]][0]))-Math.min(...frames.map(f=>f[tips[l]][0]))<.45&&[...plain].some(o=>o!==l&&reachBy(o)>reachBy(l)*1.25))limbs=limbs.replace(l,'');
 if(!limbs)limbs=scores.sort((a,b)=>b[1]-a[1])[0][0];
 if(id===8||id===0&&frames.some(f=>f[TOOL][0]>NONE&&near(f[TOOL],.3)&&far(f[TOOL],rest[TOOL])>.3))limbs+='o';
 // Bajiquan et rugby frappent aussi de l'épaule et du buste.
 if((id===3||id===5)&&['dash','heavy','side','specialF','ult','special'].includes(key))limbs+='t';
 // La zone écrite ne dépasse jamais de beaucoup ce que le geste montre. Les spéciaux et ultimes gardent la leur : leur effet la remplit.
 if(m.ghost||!/^(jab|side|up|down|dash|air|heavy|getup)/.test(key))return {limbs};
 const margin=key.startsWith('heavy')?.5:.35,pts=frames.flatMap(f=>[f[PELVIS],...[...limbs].flatMap(l=>l==='o'?[f[TOOL]]:l==='t'?[]:chains[l].map(i=>f[i]))]).filter(p=>p[0]>NONE);
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 return {limbs,cut:[Math.min(...xs)-margin,Math.max(...xs)+margin,Math.min(...ys)-margin,Math.max(...ys)+margin].map(n=>+n.toFixed(2))};
}
