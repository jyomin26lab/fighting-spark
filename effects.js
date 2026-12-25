'use strict';
// Couche dessinée au-dessus de la scène : traits d'encre, lignes de vitesse,
// onomatopées et bandeau d'ultime. Les volumes d'énergie vivent dans vfx.js.
const effects=(()=>{
 const {sin,cos,PI,abs,min,max,atan2,hypot}=Math;
 const P=d=>new Path2D(d);
 const star=P('M-3 -12 L0 -36 L4 -7 L34 0 L6 5 L-1 35 L-5 7 L-29 1 Z');
 const foam=P('M-147 5 C-55 -13 -50 -103 33 -94 Q74 -90 81 -47 Q67 -66 44 -62 Q66 -54 60 -34 Q40 -52 28 -34 Q37 -37 39 -26 Q19 -33 17 -16 C14 10 57 13 83 11 Q23 38 -34 26 Q-4 23 0 16 Q-54 25 -90 12 Q-63 13 -56 6 Q-104 13 -147 5');
 const curl=P('M-125 2 C-76 -7 -53 -41 -23 -65 Q9 -95 52 -79 Q19 -85 -9 -43 Q-5 -54 -4 -58 Q-32 -11 -125 2');
 const blade=P('M-89 -95 Q100 0 -105 101 Q51 4 -89 -95');
 const seal=P('M0 -43 L33 -5 L21 -8 L0 -30 L-21 -8 L-33 -5 Z M0 43 L-33 5 L-21 8 L0 30 L21 8 L33 5 Z M-7 -14 L13 -6 L5 3 L10 8 L-5 14 L-15 0 L-3 3 L-12 -7 Z');
 const shard=P('M0 0 L8 -7 L118 0 L24 4 Z');
 const sockets=new WeakMap(),vec=new THREE.Vector3();
 const rnd=Float32Array.from({length:256},(_,i)=>abs(sin(i*42.97+16.523)*87658.903)%1);
 const rand=i=>rnd[i&255];
 // Une onomatopée par élément : coup lourd, puis coup final.
 const cries=[['バリッ','ドガァン!!'],['ザバッ','ザッパァン!!'],['ズバッ','ゴォォッ!!'],['ドゴッ','ズドォン!!'],['ボゥッ','ドカァン!!'],['ザンッ','…ドンッ!!'],['バキィッ','ドガガァッ!!'],['ガブッ','ザバァァン!!'],['ズンッ','ファーーッ!!'],['キラッ','キラァァン!!'],['ゴガッ','ドゴォォン!!']];
 let current;
 function place(x,y,angle=0,sx=1,sy=sx){c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(sx,sy)}
 function shape(path,col,x=0,y=0,angle=0,sx=1,sy=sx){place(x,y,angle,sx,sy);c.fillStyle=col;c.fill(path);c.restore()}
 // Les pointes suivent la main, la chaussure ou le ballon de la pose courante.
 function joint(p,part,x,y,unit){
  const rig=models.get(modelKey(p,p.i===1&&p.id===current.ps[0].id));
  if(!rig?.root.visible)return false;
  let joints=sockets.get(rig);
  if(!joints){
   joints={};
   for(const name of ['main1','main-1','pied-1','pied1','ballon','club'])joints[name]=rig.root.getObjectByName(name);
   sockets.set(rig,joints);
  }
  const obj=joints[part];if(!obj?.visible)return false;
  vec.setFromMatrixPosition(obj.matrixWorld).project(cam);
  vec.x=(800+800*vec.x-x)*100*p.face/unit;vec.y=(450-450*vec.y-y)*100/unit;
  return true;
 }
 function spark(x,y,r,pal,angle=0){
  shape(star,pal[0],x,y,angle,r*1.35,r*.98);
  shape(star,pal[2],x,y,angle,r*1.22,r*.91);
  shape(star,pal[3],x,y,angle,r*.78,r*.67);
 }
 function crest(pal){
  shape(foam,pal[0],0,1,0,1.07,1.08);shape(foam,pal[1]);
  shape(foam,pal[2],0,0,0,.94,.9);shape(foam,pal[1],-6,-1,0,.76,.67);
  shape(curl,pal[3],0,-2);shape(curl,pal[3],-3,0,-.55,.61,.41);
 }
 // Le centre du repère est à 1,1 unité au-dessus de la plante des pieds.
 function actorFx(p,unit,t){
  const [x,y]=project(p.x,p.y+1.1),id=p.id,pal=vfx.palettes[id],a=p.act,key=p.hold?.key||a?.key||'';
  place(x,y,0,p.face*unit*.01,unit*.01);
  if(p.mark>0){
   const shade=vfx.palettes[5],f=min(1,p.mark*.09);
   for(let i=0;i<p.seals;i++){
    const k=i-(p.seals-1)/2;
    place(k*44,-9-abs(k)*12,k*.2,(.86-.1*p.seals)*f*(1+.06*sin(t*.2+i)));
    shape(seal,shade[0],0,0,0,1.32);shape(seal,shade[2]);shape(seal,shade[3],0,0,0,.64);c.restore();
   }
  }
  const smash=!!a?.charging&&key.startsWith('heavy');  // la charge d'un smash se lit sur le corps (vfx.js), sans jauge
  if(p.guard||a?.charging&&!smash){
   const k=p.guard?p.shield/100:a.charge/60;
   c.save();c.lineCap='round';c.beginPath();c.arc(0,0,p.guard?106:99,-1.23,-1.23+2.46*k);
   c.lineWidth=10;c.strokeStyle=ink;c.stroke();c.lineWidth=5;c.strokeStyle=p.guard&&k<.25?red:paper;c.stroke();c.restore();
  }
  if(!choc.moderne&&cfg.trails&&(p.stun||key==='dodge')&&hypot(p.vx,p.vy)>.149){
   place(0,0,atan2(-p.vy,p.vx*p.face));c.globalAlpha*=.68;
   for(let j=-1;j<2;j++)shape(shard,j?paper:colors[p.i],-43,j*34,.09*j,-1.62-j*.38,j?.38:1.04);
   c.restore();
  }
  const special=key==='ult'||key.startsWith('special')||key==='follow';
  if(!choc.moderne&&a&&!smash&&(a.charging||a.t<=a.m.prep)&&(special||a.charging)){
   // L'énergie converge vers le membre qui va frapper.
   const h=a.charging?max(.15,a.charge/60):a.t/max(1,a.m.prep);
   const got=joint(p,id===2||id===4||id===6&&(key==='specialF'||key==='specialD')?'pied-1':id===0&&!p.ball?'ballon':id===5?'main-1':id===8?'club':'main1',x,y,unit);
   place(got?vec.x:52,got?vec.y:-24);
   if(cfg.trails)for(let i=0;i<11;i++){
    const r=(t*.068+rand(i+16))%1,theta=i*2.39+t*.031,d=10+120*(1-r);
    shape(shard,i%2?pal[2]:pal[3],cos(theta)*d,sin(theta)*d,theta,.36*r+.04,.6*r);
   }
   spark(0,0,.45+h*.75,pal,t*.049);c.restore();
  }
  if(!choc.moderne&&a&&p.showZone&&!special&&cfg.trails&&a.m.kind==='strike'&&!key.startsWith('heavy')){
   // Le trait du coup de base épouse la portée et l'angle réels de la frappe.
   const z=p.showZone,h=(a.t-a.m.prep-1)/a.m.active,bx=(z.x-p.x)*100*p.face,by=(p.y+1.1-z.y)*100;
   place(bx,by,atan2(by,bx)+.69-h*1.1,key==='jab3'?.92:.7);
   shape(blade,pal[0],14,2,0,.61,.8);shape(blade,pal[2],11,0,0,.54,.73);shape(blade,pal[3],7,0,0,.46,.59);c.restore();
  }
  if(p.hold&&id===1){
   const q=current.ps[1-p.i],dx=(q.x-p.x)*p.face*100,dy=(p.y-q.y)*100;
   place(dx,dy,0,dx<0?-1:1,1);crest(pal);c.restore();
  }
  c.restore();
  const b=p.ball;
  if(id===8&&key==='special'&&a?.charging){
   // Trajectoire du lob, jusqu'au niveau du sol.
   const v=p.face*lobSpeed(a.charge);
   for(let n=4;n<90;n+=4){
    const by=p.y+.5+.33*n-.0055*n*n;if(by<0&&n>30)break;
    const [dx,dy]=project(p.x+v*n,by);disk(dx,dy,6.5,ink);disk(dx,dy,4,n%8?paper:pal[2]);
   }
  }
  if(b?.returning&&!(id===8)&&cfg.trails){
   const [ax,ay]=project(b.x,b.y),[tx,ty]=project(p.x,p.y+1);
   c.save();c.setLineDash([6,8]);c.lineWidth=2;c.strokeStyle=paper;c.beginPath();c.moveTo(ax,ay);c.lineTo(tx,ty);c.stroke();c.restore();
  }
 }
 function shout(text,x,y,size,pal,e,angle){
  const pop=e.age<4?1.9-.225*e.age:1,fade=clamp((fxLife-2-e.age)/9,0,1),jitter=e.age<12&&cfg.shake?sin(e.age*9)*5:0;
  c.save();c.translate(x+jitter,y-e.age*.6);c.rotate(angle);c.transform(1,0,-.2,1,0,0);c.scale(pop,pop);c.globalAlpha*=fade*(.35+.065*(cfg.vfx??10));
  c.font='900 '+size+'px "Yu Gothic UI","Yu Gothic",Meiryo,"MS PGothic",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.lineWidth=size*.34;c.strokeStyle=pal[0];c.strokeText(text,size*.05,size*.06);
  c.lineWidth=size*.17;c.strokeStyle=pal[3];c.strokeText(text,0,0);c.fillStyle=pal[1];c.fillText(text,0,0);
  c.beginPath();c.rect(-900,-size,1800,size*.94);c.clip();c.fillStyle=pal[2];c.fillText(text,0,0);c.restore();
 }
 function eventFx(e,unit,preview){
  const r=clamp(e.age/17,0,1),k=e.type,target=k==='hit'||k==='finish'||k==='combo'||k==='ko';
  const id=e.source??(target?current.ps[1-e.i].id:e.id),pal=vfx.palettes[id],[x,y]=project(e.x,e.y),d=e.dir||1;
  if(!choc.moderne&&(k==='hit'||k==='finish'||k==='detonate'||k==='clash')&&r<.5){
   const s=(k==='hit'?1+1.6*e.intensite:4)*(1-r*2);
   place(x,y,.3,unit*.01);shape(star,'#fff',0,0,0,s*1.7,s*.7);shape(star,'#fff',0,0,.8,s*.8,s*.5);c.restore();
  }
  if(preview)return;
  if(k==='finish')shout(cries[id][1],clamp(x-d*unit*1.6,260,1340),clamp(y-unit*2.3,150,560),128,pal,e,-.14*d);
  // Plusieurs éclats en même temps, ou un coup fort au même instant : un seul mot à l'écran.
  else if(k==='detonate'){if(fx.find(o=>o.type==='detonate'&&abs(o.age-e.age)<6)===e&&!fx.some(o=>(o.type==='finish'||o.type==='hit'&&o.intensite>=.38)&&abs(o.age-e.age)<6))shout('パリィンッ!',clamp(x,230,1370),clamp(y-unit*1.9,130,560),66+12*e.power,pal,e,-.1)}
  else if(k==='hit'&&e.intensite>=.38&&!(id===7&&e.key==='follow')&&!fx.some(o=>o.type==='barrage'&&o.age===e.age))shout(cries[id][0],clamp(x-d*unit*.8,170,1430),clamp(y-unit*1.5,110,600),62+e.power*1.6,pal,e,-.18*d);
  else if(k==='barrage'&&!fx.some(o=>o.type==='finish'&&o.age===e.age))shout('ドドドドッ',clamp(x-d*unit*.6,240,1360),clamp(y-unit*1.9,130,560),56+12*e.power,pal,e,-.12*d);
  else if(k==='geyser'&&e.power>1&&e.power<5)shout('ザバァッ',clamp(x,200,1400),clamp(y-unit*3.4,130,560),48+11*e.power,pal,e,-.08);
  else if(k==='pot')shout('ギュオォッ',clamp(x,200,1400),clamp(y-unit*(2.9+.3*e.power),130,560),46+12*e.power,pal,e,.06);
  else if(k==='trap')shout('ゴポッ',clamp(x+unit*2.3,200,1400),clamp(y-unit*.7,130,600),62,pal,e,.08);
  else if(k==='quake')shout('ゴゴゴゴ',clamp(x,200,1400),clamp(y-unit*2.4,130,560),62+e.power*6,pal,e,.05);
 }
 // Les lignes convergent sur le choc et s'arrêtent aux bords de la zone de jeu.
 function focus(x,y,amount,pal){
  amount*=(cfg.vfx??10)/10;if(!cfg.trails||!cfg.flash||amount<=0)return;
  c.save();
  for(let i=0;i<88;i++){
   const j=i%4,dx=j===0?0:j===1?1600:rand(i)*1600,dy=j===2?0:j===3?900:900*rand(i);
   const a=atan2(y-dy,x-dx),len=min(460,hypot(x-dx,y-dy)*.45)*(.41+.59*rand(5+i));
   c.globalAlpha=amount*(.34+.42*rand(i+8));
   shape(shard,i%3===0?pal[2]:i%3===1?pal[0]:pal[3],dx,dy,a,len*.009,.15+rand(i+9)*.5);
  }
  c.restore();
 }
 // Annonce d'ultime, calée sur l'arrêt du temps de la simulation : le visage remplit la bande, l'emblème de l'athlète la signe. Aucun mot.
 function cutIn(g){
  const t=g.cine.t,p=g.ps[g.cine.i],pal=vfx.palettes[p.id],s=p.i?-1:1;
  const open=1-(1-min(1,t/6))**3,close=clamp((t-superFreeze+3)/8,0,1),h=520*open*(1-close);
  if(h<2)return;
  c.save();c.translate(800,318);c.rotate(-.045*s);
  c.fillStyle='#0b0710';c.fillRect(-900,-h/2-16,1800,h+32);c.fillStyle=pal[2];c.fillRect(-900,-h/2-9,1800,h+18);c.fillStyle=pal[3];c.fillRect(-900,-h/2-3,1800,h+6);
  c.beginPath();c.rect(-900,-h/2,1800,h);c.clip();
  const grad=c.createLinearGradient(-900*s,0,900*s,0);grad.addColorStop(0,pal[1]);grad.addColorStop(.55,pal[0]);grad.addColorStop(1,'#0b0710');
  c.fillStyle=grad;c.fillRect(-900,-300,1800,600);
  // Emblème : il s'abat à l'ouverture, puis grandit lentement.
  const stamp=clamp((t-5)/6,0,1);
  if(stamp>0){c.save();c.globalAlpha=.85*stamp;c.translate((500-t*.8)*s,0);c.rotate(-.12*s);const z=7+5*(1-stamp)**2+t*.02;c.scale(z,z);techniqueEmblem(p.id,0,0,pal[2]);c.restore()}
  for(let i=0;i<70;i++){
   const v=1500+1900*rand(i),px=900-((t*v/60+rand(i+60)*2200)%2200),py=(rand(i+20)-.5)*530;
   shape(shard,i%4===0?pal[3]:i%4===1?pal[2]:pal[1],px*s,py,0,(2+rand(i+9)*3.2)*s,.3+rand(i+3)*.95);
  }
  // Le visage entre de côté, puis la caméra se rapproche du regard.
  const face=getCloseUp(p.id,p.i),slide=(1-open)*900,w=1480*(1+t*.0022),hh=w*face.height/face.width;
  c.save();c.scale(s,1);c.drawImage(face,-350-.32*w-slide,-hh*.5,w,hh);c.restore();
  if(cfg.flash&&t>=5&&t<8){c.globalAlpha=(8-t)*.25;c.fillStyle='#ffffff';c.fillRect(-900,-300,1800,600);c.globalAlpha=1}
  c.restore();
 }
 return function effects(g,preview=false){
  current=g;
  const unit=1600/viewSpan,t=g.clock;
  if(!preview){
   let strength=0,peak;
   for(const e of fx){
    const force=e.type==='finish'||e.type==='detonate'||e.type==='barrage'?1:e.type==='hit'&&e.intensite>=.38?.4+.6*e.intensite:0,v=force*(1-e.age/20);
    if(v>strength){strength=v;peak=e}
   }
   const k=courtView.film.lines()||ko.focus();if(k&&k.k>=strength){strength=k.k;peak={x:k.x,y:k.y,source:k.pal}}
   if(peak){const [x,y]=project(peak.x,peak.y);focus(x,y,strength,vfx.palettes[peak.source??peak.id])}
  }
  for(const p of g.ps)if(!(g.exit&&g.winner!==p.i))actorFx(p,unit,t);
  for(const e of fx)eventFx(e,unit,preview);
  if(!preview&&g.cine)cutIn(g);
 };
})();
