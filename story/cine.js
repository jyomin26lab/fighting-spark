'use strict';
// HISTOIRE, LES IMAGES. Ce qui ne se joue pas dans un lieu : le passage depuis le menu, les vignettes du prologue, l'espace mental du test,
// et le choix de la discipline. Chaque décor est une fonction de temps que le récit pose à la place du monde (recit.decor).
const cine=(()=>{
 const T=THREE,V=T.Vector3,{Moule,Habitant,noise,shade,mix,ease,lens}=monde,{sin,cos,PI,min,max,abs,floor,hypot,atan2}=Math,TAU=PI*2,out=k=>1-(1-clamp(k,0,1))**3;
 // Un petit plateau : construit au premier besoin, caché le reste du temps.
 const plateaux=new Map();
 function plateau(name,make){if(!plateaux.has(name)){const root=new T.Group(),o={root,...make(root)};world.add(root);plateaux.set(name,o)}const p=plateaux.get(name);p.root.visible=true;return p}
 const bloc=(root,make,mat)=>{const g=new T.Group(),b=new Moule();make(b);b.mesh(g,mat);root.add(g);return g};
 function vue(p,l,f=36,roll=0){lens.fov=f;lens.position.set(...p);lens.lookAt(...l);if(roll)lens.rotateZ(roll);lens.updateProjectionMatrix();lens.updateMatrixWorld();lens.userData.focus={x:l[0],y:l[1],z:l[2],w:12}}
 // Fond peint derrière la 3D : deux tons, une lueur, des étoiles.
 function fond(haut,bas,lueur,x=800,y=430,r=700,etoiles=0,t=0){if(cuire)return;const c0=c;c=bg;retro.backdrop=true;const g=c.createLinearGradient(0,0,0,900);g.addColorStop(0,haut);g.addColorStop(1,bas);box(0,0,1600,900,g);if(lueur){const q=c.createRadialGradient(x,y,10,x,y,r);q.addColorStop(0,lueur);q.addColorStop(1,lueur.slice(0,7)+'00');box(0,0,1600,900,q)}
  for(let i=0;i<etoiles;i++){c.globalAlpha=.4+.6*noise(i+floor(t*3+i*.3));box(1600*noise(i*3.1),900*noise(i*5.7),i%9?3:5,i%9?3:5,'#fff')}c.globalAlpha=1;c=c0}
 const debut=()=>{clearWorld()},fin=(light)=>{retro.fog();lighting.place(light);montrer()};
 // cuire : la scène est composée sans être montrée, le temps que la carte graphique en prépare les matières (voir chauffer).
 let cuire=null;const montrer=()=>{if(!cuire)return present(world,lens);lighting.light(lens);renderer.setRenderTarget(retro.target());try{cuire(renderer.compileAsync(world,lens))}finally{renderer.setRenderTarget(null)}};
 const acteurs=new Map(),acteur=(name,o)=>{if(!acteurs.has(name))acteurs.set(name,new Habitant(o));return acteurs.get(name)};
 const eclair=(quad,M,a,b,w,pal,seed,n=5)=>{const P=[];for(let i=0;i<=n;i++){const k=i&&i<n?hypot(b[0]-a[0],b[1]-a[1])*.16:0;P.push(a.map((v,j)=>mix(v,b[j],i/n)+(j<2?(noise(seed*7+i*3+j)-.5)*2*k:0)))}for(const [layer,q] of [[0,2.6],[3,1.6],[2,.7]])for(let i=0;i<n;i++){const [x0,y0]=P[i],[x1,y1]=P[i+1];quad(M.SEG,(x0+x1)/2,(y0+y1)/2,P[i][2],hypot(x1-x0,y1-y0)+w*q,w*q,pal,0,{rot:atan2(y1-y0,x1-x0),extra:layer})}};

 // ── Les neuf passions, en volume. L'ordre est celui des athlètes.
 const formes=[
  b=>distribution.balle(b,0xf0802a,.5),
  b=>{b.ring(0,0,.34,.52,0,0xf4f6ff,18);for(let i=0;i<14;i++){const a=i/14*TAU,e=(i+1)/14*TAU;b.bar([.44*cos(a),.44*sin(a)*.5,.2*sin(a)],[.44*cos(e),.44*sin(e)*.5,.2*sin(e)],.17,i%7?0x2f74ff:0xffffff,.1)}b.box(0,-.3,.24,.2,.2,.14,0x1f54d0);for(const s of [-1,1])b.bar([s*.05,-.22,.28],[s*.24,-.72,.32],.15,0x2f74ff,.06)},
  b=>{b.blob(0,0,0,.5,.5,.5,0xffffff,3,.03);for(let i=0;i<12;i++){const y=1-2*(i+.5)/12,a=i*2.4,r=Math.sqrt(1-y*y);b.blob(.4*r*cos(a),.4*y,.4*r*sin(a),.15,.15,.15,0x26304a,i,.05)}},
  b=>{for(let i=0;i<7;i++){const a=i*2.4;b.blob(.3*cos(a),.28*(noise(i)-.5)*2,.3*sin(a),.3+.12*noise(i+2),.3,.28,mobilier.C.roc[i%3],i,.36)}b.lum(()=>{for(let i=0;i<4;i++)b.bar([.4*cos(i*1.6),-.3,.4*sin(i*1.6)],[.2*cos(i*1.6+1),.4,.45*sin(i*1.6)],.04,0xffa030)})},
  b=>b.lum(()=>{for(let i=0;i<7;i++){const a=i/7*TAU,h=.7+.5*noise(i+1);for(const [r,k,c] of [[.36,1,0xe8301a],[.26,.8,0xff8a1a],[.14,.6,0xffe04a]]){const x=r*cos(a),z=r*sin(a);b.cyl(x,-.5,z,.2*k,0,h*k+.3,4,c)}}b.cyl(0,-.5,0,.3,0,1.35,5,0xff6a1a)}),
  b=>b.lum(()=>{for(let j=0;j<3;j++)for(let i=0;i<14;i++){const f=u=>{const a=u*4.6+j*TAU/3,r=.16+.44*u;return [r*cos(a),-.5+1.05*u,r*sin(a)]};b.bar(f(i/14),f((i+1)/14),.05+.1*(i/14),j%2?0xe08aff:0x8a3df0,.03)}}),
  b=>{for(const s of [-1,1])b.at(s*.3,s*.06,0,s*.35,()=>{b.blob(0,.08,0,.27,.32,.27,0xf0305a,3,.08);b.blob(s*-.22,.02,.1,.11,.16,.12,0xf0305a,5,.08);b.cyl(0,-.5,0,.2,.22,.34,9,0xffd23a);b.cyl(0,-.2,0,.23,.23,.06,9,0xffffff)})},
  b=>{for(let i=0;i<9;i++){const x=-.6+i*.15,h=.24+.5*sin((i+1)/10*PI);b.quad([x,-.5,.3],[x+.15,-.5,.3],[x+.15+.1,h-.4,.1],[x+.1,h-.4,.1],i%2?0x2a9ae0:0x46c8f0);b.quad([x+.1,h-.4,.1],[x+.25,h-.4,.1],[x+.34,h-.16,.34],[x+.2,h-.16,.34],0xe8fbff);b.quad([x+.15,-.5,-.3],[x,-.5,-.3],[x+.1,h-.4,.1],[x+.25,h-.4,.1],0x1a6ab0)}},
  b=>{b.bar([-.34,-.56,0],[.3,.66,0],.07,0xd8dce8);b.bar([.2,.47,0],[.32,.7,0],.11,0x7a2fd0);b.blob(-.36,-.55,.1,.26,.17,.2,0xb07aff,2,.1);b.lum(()=>b.blob(.3,-.42,.16,.15,.15,.15,0xffffff,4,.04))}
 ];
 const nues=['#ff8a2a','#8ab8ff','#6af08a','#d8a45a','#ff6a2a','#b06aff','#ff5a9a','#46d8f0','#ffc85a'];
 const passions=()=>plateau('passions',root=>({l:formes.map(f=>bloc(root,f))}));
 const poser=(o,x,y,z,s,t,i=0)=>{o.visible=s>.001;o.position.set(x,y,z);o.scale.setScalar(max(.001,s));o.rotation.set(.25*sin(t*.9+i),t*.9+i,0)};

 // ── Prologue. Sept images : le docteur parle, le monde se montre.
 const vignettes={
  terre(t){debut();fond('#05060f','#0c1236','#2a5ad8a0',800,450,640,90,t);
   const p=plateau('terre',root=>({g:bloc(root,b=>{const f=Moule.ico;b.blob(0,0,0,2.05,2.05,2.05,0x2a7ad8,1,.01);f.f.forEach((q,i)=>{const [a,e,g]=q.map(j=>f.v[j]),m=noise(floor(a[0]*2+5)*3+floor(a[1]*2+5)*7+floor(a[2]*2+5)*11);if(m>.52)for(let n=0;n<1;n++)b.tri(a.map(v=>v*2.1),e.map(v=>v*2.1),g.map(v=>v*2.1),[0x5ab84a,0x86cc4a,0xe8d080][i%3])})})}));
   p.g.rotation.set(.35,t*.25,0);const u=(t%4)/4;vue([0,.4,7.4-.6*out(t/5)],[0,0,0],40,.04);
   vfx.film(t,(q,s,M)=>{q(M.GLOW,0,0,-1.4,7.4,7.4,1,0,{alpha:.8});q(M.STAR,-3.2+6.4*u,1.2*sin(PI*u),2.3,1.6,1.6,1,0,{rot:t});for(let i=0;i<14;i++){const k=clamp(u*1.3-i*.02,0,1),x=-3.2+6.4*k;q(M.STREAK,x-.3,1.2*sin(PI*k)+.24*sin(i*3+t*9),2.2,1.5,.1,i%2?1:0,.2,{seed:i,rot:.5*cos(PI*k)})}q(M.RING,0,0,.4,5+3*u,5+3*u,1,u,{alpha:1-u})});fin('mental')},
  ballon(t){debut();fond('#10204a','#ff9a4a','#ffd88ac0',800,560,620);const p=passions();poser(p.l[2],0,.1+.5*abs(sin(t*2.4)),0,1.7,t*1.6);vue([.6,.3,4.6],[0,.45,0],40,-.06);
   vfx.film(t,(q,s,M)=>{const y=.1+.5*abs(sin(t*2.4));q(M.GLOW,0,y,-.6,3.6,3.6,2,0);for(let i=0;i<7;i++){const f=floor(t*12)+i*5,a=TAU*noise(f);eclair(q,M,[.7*cos(a),y+.7*sin(a),.7],[(1.4+noise(f+2))*cos(a+.5),y+(1.4+noise(f+3))*sin(a+.5),.6],.035,0,f)}});fin('soir')},
  roche(t){debut();fond('#3a1a3a','#ff9a5a','#ffe0a0b0',560,520,560);const h=acteur('roche',{athlete:5,geste:'katas'}),n=t%3.4,hit=n>1.5?n-1.5:0;h.libre=null;h.geste=n<1.1?'garde':'tire';h.x=-.9;h.dir=h.turn=0;h.draw(t);
   const p=plateau('roche',root=>({g:bloc(root,b=>{for(let i=0;i<5;i++)b.blob(1.1+.5*noise(i),.5+i*.42,.2*(noise(i+4)-.5),.85-.08*i,.55,.8,mobilier.C.roc[i%3],i,.3);b.rect(-8,-8,8,5,0,0xa8745a)}),}));p.g.children[0].visible=true;p.g.scale.set(1,hit?max(.001,1-out(hit*3)):1,1);p.g.position.y=0;
   vue([1.2-.6*out(hit*2),1.1,5.2],[.3,1.15,0],42,hit&&hit<.4?.03*sin(hit*60):0);vfx.film(t,(q,s,M)=>{if(hit){q(M.BURST,.9,1.4,.6,5,5,5,min(.99,hit*1.4));q(M.RING,.9,1.4,.5,6,6,5,min(.99,hit*1.2));for(let i=0;i<26;i++){const a=noise(i)*TAU,d=hit*(2+4*noise(i+3));s(.9+cos(a)*d,1.3+sin(a)*d+1.4*hit-3.2*hit*hit,.4*(noise(i+8)-.5),.3+.25*noise(i+6),i+hit*6,i)}}});fin('soir')},
  danseuse(t){debut();fond('#2a0a2a','#c83a2a','#ffb04ac0',800,470,560);const h=acteur('danseuse',{athlete:4,geste:'danse'});h.x=0;h.dir=h.turn=-PI/2+.9*sin(t*1.96);h.draw(t);plateau('scene',root=>({g:bloc(root,b=>{b.disc(0,0,3.4,-.01,0x5a2a3a,26);b.ring(0,0,3.1,3.4,.0,0xffb04a,26)})}));
   vue([2.4*sin(t*.35),1.2,5.4],[0,1.3,0],38);vfx.film(t,(q,s,M)=>{for(let i=0;i<22;i++){const a=t*3.2+i*.29,r=1.35+.25*sin(i*2),y=.4+1.7*(i/22),z=sin(a)*r;q(M.AURA,cos(a)*r,y,z*.8,.75,1.05,4,0,{seed:i,alpha:.95})}q(M.GLOW,0,1.2,-1.2,5,4,4,0,{alpha:.7})});fin('soir')},
  vague(t){debut();fond('#0a3a8a','#8ae0f4','#ffffff90',980,380,520);const h=acteur('vague',{look:distribution.passant(41,{adulte:false,age:14,haut:'sport',bas:'short',palette:9,accessoire:4}),geste:'tire'}),n=t%2.8;h.x=-1.3;h.dir=h.turn=0;h.geste=n<.8?'garde':'tire';h.draw(t);plateau('plage',root=>({g:bloc(root,b=>{b.rect(-14,-10,14,5,0,0xf4dca4);b.rect(-30,-40,30,-6,.01,0x3ab8dc)})}));
   const u=clamp((n-.8)/1.8,0,1);vue([-.4+1.6*u,1.2,6],[.4+1.6*u,1.35,0],40,-.03);vfx.film(t,(q,s,M)=>{if(n>.8){const x=-.6+7*out(u);for(let i=0;i<5;i++)q(M.SLASH,x-.42*i,1.35,.2-.1*i,2.6-.2*i,3.4-.4*i,i%2?1:7,.2+.5*u,{seed:i,alpha:1-u*.8});for(let i=0;i<16;i++)q(M.STREAK,x-1.6-2*noise(i),1.35+(noise(i+4)-.5)*2.4,.3,1.8,.09,1,.3,{seed:i})}else q(M.ORB,-.6,1.4,.4,.5+n,.5+n,1,0)});fin('matin')},
  enfants(t){debut();fond('#4ab0f0','#fff0c8','#ffffffb0',800,300,560);plateau('cour',root=>({g:bloc(root,b=>{b.rect(-14,-12,14,6,0,0x8ac844);b.disc(0,0,2.6,.01,0xf0dcbc,20);for(let i=0;i<9;i++)b.blob(-9+i*2.3,.6,-6-noise(i),1.5,1.4,1,0x5a9c2e,i,.3,mobilier.C.feuille)})}));
   [['nana',-1.35,.3,'joie',.2],['jules',0,-.35,'enthousiaste',0],['nino',1.35,.3,'rit',-.2]].forEach(([id,x,z,g,a],i)=>{const h=acteur('enfant_'+id,{...distribution.un(id),geste:g,humeur:i===1?'surprise':'rire'});h.x=x;h.z=z;h.dir=h.turn=-PI/2+a;h.extra=distribution.spark.etincelles;h.draw(t)});
   vue([.8*sin(t*.4),1.15,5],[0,1.05,0],38);vfx.film(t,(q,s,M)=>{for(let i=0;i<18;i++){const u=(t*.3+noise(i))%1;q(i%3?M.SHARD:M.STAR,(noise(i+4)-.5)*5,.3+2.6*u,1.2*(noise(i+7)-.5),.14,.14,i%9,0,{rot:t+i,alpha:sin(PI*u)})}});fin('matin')},
  academie(t){const k=ease(min(1,t/9));ville(t,'academie','matin',[-6+34*k,9+26*k,170-26*k],[0,9-3*k,40],50)}
 };
 // Une vue d'une zone sans personne à suivre : les aperçus du menu, la dernière vignette du prologue. Ce qui manque encore se construit.
 function ville(t,id,heure,p,l,f=44,roll=0,gens=[]){
  const L=monde.open(id);debut();if(!hikari.avancer(id,8,l[0],l[2])){fond('#2a86e0','#bfe8fa');fin('matin');return}
  hikari.menage(id);hikari.suivre(L,l[0],l[2]);const D=L.def.heures[heure];L.root.visible=true;monde.uT.value=t;monde.coupe.value.set(0,0,0,0);
  for(const a of L.anims){a.o.visible=hypot(a.x-p[0],a.z-p[2])<a.far+60;if(a.o.visible)a.fn(a.o,t)}const s=monde.ciel(...D.ciel);s.visible=true;s.position.set(p[0],0,p[2]);hikari.horizon(id,heure).position.set(p[0],(L.def.base||0)-1,p[2]);
  for(const g of gens)g.draw(t);vue(p,l,f,roll);lens.userData.focus={x:p[0]+(l[0]-p[0])*.4,y:0,z:p[2]+(l[2]-p[2])*.4,w:46};retro.fog(D.fog);if(world.fog){world.fog.near=60;world.fog.far=380}lighting.place(D.light);montrer();
 }

 // ── Passage du menu : l'étincelle court sur l'écran d'accueil, s'ouvre, et la caméra passe à travers. 2,7 s.
 const DUREE=162;let P0=-1,trainee=[],eleves=null;
 const chemin=y=>[[96,y],[560,y+6],[620,470],[650,300],[610,150],[230,140],[190,330],[430,430],[980,520],[1240,250],[800,450]];
 function pointDe(P,k){const n=P.length-1,i=min(n-1,floor(k*n)),u=ease(k*n-i);return [mix(P[i][0],P[i+1][0],u),mix(P[i][1],P[i+1][1],u)]}
 const apercus=[
  t=>ville(t,'residentiel','aube',[-40+t*9,26,168],[-14+t*6,5,60],46),
  t=>{eleves??=[0,1,2,3].map(i=>new monde.Figurant(monde.open('academie'),{look:distribution.eleve(i+3),geste:['garde','katas','tir','joie'][i],x:-3+i*2.3,z:104+(i%2),dir:-PI/2+.3*(i-1.5)}));ville(t,'academie','matin',[3-t*4,1.7,111],[1,1.4,100],42,0,eleves)},
  t=>ville(t,'academie','matin',[-34+t*24,13,132],[0,12,24],50,-.06),
  t=>ville(t,'academie','matin',[-96+t*12,9,-84],[-122,1,-116],46,.05),
  t=>{debut();fond('#0a0416','#2a0f4a','#8a3df0a0',800,470,420);const h=acteur('ombre',{...distribution.un('null1'),geste:'bras_croises'});h.dir=h.turn=PI/2+.4;h.x=0;h.draw(t);vue([.5-t*1.2,1.5,4.4],[0,1.5,0],32);vfx.film(t,(q,s,M)=>{for(let i=0;i<9;i++)q(M.STREAK,(noise(i)-.5)*6,1.5+(noise(i+3)-.5)*3,-1.4,2.4,.07,5,.2,{seed:i})});fin('mental')},
  t=>{debut();fond('#0a0830','#3a1a6a','#ffffffc0',800,450,520,60,t);const p=plateau('etoile',root=>({g:bloc(root,b=>b.lum(()=>b.etoile(0,0,0,1.5,0xfff4c8,.5)))}));p.g.rotation.y=.5*sin(t*6);p.g.scale.setScalar(.7+t*5);vue([0,0,5],[0,0,0],44);vfx.film(t,(q,s,M)=>{q(M.BURST,0,0,-.6,6+t*18,6+t*18,1,min(.9,t*2.4),{seed:3})});fin('mental')}
 ];
 // Les deux zones aperçues se construisent pendant que l'étincelle court, et dès que le curseur s'attarde sur la ligne du menu.
 const vus=[['residentiel',-14,60],['academie',0,100],['academie',-122,-116]],faits=new Set();
 const pret=ms=>{const v=vus.find(v=>!faits.has(v));if(v&&hikari.avancer(v[0],ms,v[1],v[2])){faits.add(v);hikari.menage(v[0])}return !v};
 // Sans cela, le premier passage se figeait deux à trois secondes. Un aperçu par appel, une seule fois.
 let chauds=0,encours=0;
 function chauffer(){if(chauds<apercus.length&&!encours){cuire=p=>{encours++;p.catch(()=>{}).then(()=>encours--)};try{apercus[chauds++](.3)}finally{cuire=null;clearWorld()}}return chauds===apercus.length&&!encours}
 const passage={pret:ms=>pret(ms)&&chauffer(),
  lancer(y){P0=0;faits.clear();trainee=[];passage.y=y;passage.from=cursor;sound('hist',0,.9,'passage')},
  get on(){return P0>=0},
  pas(){if(P0<0)return false;if(!pret(10)||!chauffer())P0=min(P0,34);if(++P0>=DUREE){P0=-1;for(const f of eleves||[])if(f.o)f.o.visible=false}return true},
  passer(){P0=min(P0,DUREE-1);P0=DUREE-1},
  draw(t){
   const n=P0,A=50,E=18;
   if(n<A+8){home(t);c=ctx;const k=min(1,n/30);box(0,0,1600,900,'rgba(6,3,18,'+(.72*ease(k))+')');}
   if(n<A){
    const [x,y]=pointDe(chemin(passage.y),min(1,n/(A-6))**1.25);trainee.unshift([x,y]);trainee.length=min(trainee.length,16);
    c.lineCap='round';trainee.forEach(([a,b],i)=>{if(!i)return;const [p,q]=trainee[i-1];c.globalAlpha=1-i/16;c.strokeStyle=i%2?'#7affff':'#ffd23a';c.lineWidth=(16-i)*1.1;c.beginPath();c.moveTo(p,q);c.lineTo(a,b);c.stroke()});c.globalAlpha=1;
    // Ce qu'elle frôle s'allume.
    for(const z of zones)if(z.i!=null&&y>z.y&&y<z.y+z.h&&x<720){const g=c.createLinearGradient(z.x,0,z.x+z.w,0);g.addColorStop(0,'rgba(122,255,255,.4)');g.addColorStop(1,'rgba(122,255,255,0)');track(z.x,z.y+4,z.w,z.h-8,g)}
    star(x,y,34+10*sin(t*60),'#ffffff',t*12);zones=[];return;
   }
   zones=[];const m=n-A,i=min(apercus.length-1,floor(m/E)),u=(m-i*E)/E;
   apercus[i](m/60-i*E/60+.02);c=ctx;
   // L'étincelle, vue de l'intérieur : une fenêtre à quatre branches qui s'ouvre sur chaque image.
   const r=60+1700*u*u,edge=new Path2D();edge.rect(0,0,1600,900);for(let j=0;j<8;j++){const a=j*PI/4+i*.4+u*.3,q=j%2?r*.46:r*1.5;edge.lineTo(800+q*sin(a),450-q*cos(a));if(!j)edge.moveTo(800+q*sin(a),450-q*cos(a))}edge.closePath();
   c.fillStyle='#0a0620';c.fill(edge,'evenodd');c.strokeStyle=['#ffd98a','#7affff','#ffffff','#ff9a4a','#c06aff','#ffffff'][i];c.lineWidth=16*(1-u)+3;c.stroke(edge);
   for(let j=0;j<34;j++){const a=noise(j+i*40)*TAU,v=.3+noise(j+7),d=90+1100*((u*v+noise(j+2))%1),l=60+190*u*v;c.globalAlpha=.8*min(1,d/300);if(j%3){c.strokeStyle=j%2?'#7affff':'#ffe08a';c.lineWidth=2+4*noise(j+4);c.beginPath();c.moveTo(800+d*cos(a),450+d*sin(a));c.lineTo(800+(d+l)*cos(a),450+(d+l)*sin(a));c.stroke()}else{const s=10+26*u*noise(j+5)+8,x=800+d*cos(a),y=450+d*sin(a),w=t*6+j;poly([x+s*cos(w),y+s*sin(w),x+s*cos(w+2.2),y+s*sin(w+2.2),x+s*cos(w+4),y+s*sin(w+4)],j%2?'#ff4f97':'#7affff')}}c.globalAlpha=1;
   if(n>DUREE-14){c.globalAlpha=(n-DUREE+14)/14;box(0,0,1600,900,'#fff');c.globalAlpha=1}
  }
 };

 // ── Le test : dans la tête du protagoniste. e : {bat : rythme du cœur, seul, tous, mele, serre, blanc} de 0 à 1.
 const E={n:0,etincelle:0,ronde:0,tous:0,mele:0,serre:0};
 let coeurA=0;
 function mental(t){
  debut();fond('#000000','#05030c',E.mele>.1?'#ffffff22':'#1a144060',800,450,500+300*E.mele,24,t);const p=passions(),beat=max(0,1-(E.n-coeurA)/16);
  const R=mix(3.3,.15,ease(E.serre)),sp=.25+E.tous*.7+E.serre*5;
  p.l.forEach((o,i)=>{const k=clamp(E.ronde*9-i,0,1),a=t*sp*.5+i*TAU/9,z=sin(a)*R*.55;poser(o,cos(a)*R*1.45,.15*sin(t*1.3+i*2)+sin(a)*.65*(1-E.serre),z,ease(k)*(.75+.18*beat*E.tous)*(1-.8*E.serre),t*(1+3*E.tous),i)});
  vue([0,.5,8.4-1.4*E.serre],[0,0,0],38,.05*sin(t*.4)*(1+E.tous));
  vfx.film(t,(q,s,M)=>{
   const w=(.5+.35*beat)*E.etincelle*(1+1.6*E.mele);if(w>0){q(M.GLOW,0,0,-.5,4*w,4*w,1,0,{alpha:.9});q(M.STAR,0,0,.6,2.1*w,2.1*w,E.mele?floor(t*14)%9:1,0,{rot:t*.4});q(M.STAR,0,0,.8,1.1*w,1.1*w,7,0,{rot:-t*.7})}
   p.l.forEach((o,i)=>{const {x,y,z}=o.position,k=o.visible?o.scale.x:0;if(k<.02)return;const seul=E.tous?1:.35;q(M.GLOW,x,y,z-.4,1.9*k*(1+beat*E.tous),1.9*k*(1+beat*E.tous),i,0,{alpha:.5+.5*E.tous});if(E.tous>.02){q(M.RING,x,y,z,(1+1.6*(1-beat))*k,(1+1.6*(1-beat))*k,i,1-beat,{alpha:E.tous});if(noise(floor(t*13)+i*7)<E.tous*.75)eclair(q,M,[x,y,z],[x*.12,y*.12,.3],.03+.03*E.mele,i,floor(t*13)+i)}for(let j=0;j<3;j++){const u=(t*.6+j/3+i*.1)%1;q(M.SHARD,x+.5*cos(j*2+i+t),y-.4+u,z+.2,.09*seul,.16*seul,i,0,{alpha:sin(PI*u),rot:t+j})}});
   if(E.mele>.02)for(let i=0;i<46*E.mele;i++){const u=(t*(.5+.5*noise(i))+noise(i+3))%1,a=i*2.4+t*1.6,r=mix(5.2,.2,u);q(M.STREAK,cos(a)*r,sin(a)*r*.7,.2,1.1*(1-u)+.3,.09,i%9,.2,{rot:atan2(sin(a)*.7,cos(a)),seed:i})}
  });fin('mental');
 }
 // Un battement : le son, et l'image qui répond.
 const battre=()=>{coeurA=E.n;sound('hist',0,.9,'coeur')};

 // ── Choix de la discipline. Les neuf passions tournent autour du personnage ; celle de devant prend la parole par le geste.
 function choisir(fiche,depart=0){
  let i=depart,age=0,spin=0,pick=0;const corps=new Map(),essais=new Map();
  const corpsDe=n=>{if(!corps.has(n)){const r=wardrobe.person(fiche,n);world.add(r.root);corps.set(n,r)}return corps.get(n)};
  const fermer=v=>{for(const r of corps.values())world.remove(r.root);pan.close(v)};
  // Une démonstration est un vrai duel contre personne : mêmes coups, mêmes durées que dans le jeu.
  function demo(n){let d=essais.get(n);if(!d){const g=new Duel([n,n?0:1],2,0,1,{minutes:0,seed:5});g.ps[1].x=9;d={g,f:0};essais.set(n,d)}const {g}=d,f=d.f++%230,u=neutral();
   if(f===70)u.heavy=true;if(f===150){u.special=true;u.x=0}if(f>150&&f<166)u.special=true;g.ps[1].x=8.6;g.ps[1].y=0;g.ps[1].vx=0;g.tick([u,neutral()]);const p=g.ps[0];if(f===69||f===149||f===229){g.reset?.();Object.assign(g.ps[0],{x:0,y:0,vx:0,vy:0,face:1})}return p}
  const pan={
   nav(cmd){if(pick)return;if(cmd==='left'||cmd==='right'||cmd==='up'||cmd==='down'){i=(i+(cmd==="left"||cmd==="up"?8:1))%9;age=0;essais.delete(i);sound('menu');sound('hist',0,.35,'spark')}else if(cmd==='ok'){pick=1;sound('hist',0,.9,'choc')}},
   step(){age++;let d=-i*TAU/9-spin;d=atan2(sin(d),cos(d));spin+=d*.12;if(pick&&++pick>54)fermer(i)},
   decor(t){
    debut();fond('#04020c','#0c0722',nues[i]+'70',800,470,620,40,t);const p=passions(),k=pick?ease(min(1,pick/50)):0;
    p.l.forEach((o,n)=>{const a=n*TAU/9+spin+PI/2,x=cos(a)*4.6,z=sin(a)*2.4-1.6;poser(o,mix(x,n===i?0:x*2,k),mix(1.5+(n===i?.12*sin(t*2):0)+(1-sin(a))*.55,1.3,n===i?k:0),mix(z,.4,n===i?k:0),(n===i?1.05:.6)*(n===i?1-.6*k:1-k),t*(n===i?1.5:.5),n)});
    // Le personnage à gauche, dans la garde de la discipline choisie ; le symbole vient à sa rencontre.
    const r=corpsDe(i),q=demo(i);r.root.visible=true;r.pose(q,t);r.root.position.set(-1.9+1.9*k*.5+clamp(q.x,-.7,.9),q.y,.2);r.root.rotation.set(0,-.42,0);r.root.scale.setScalar(.9);r.mood?.(q.act?'effort':'decide',false,noise(floor(t*3))<.04);
    vue([0,1.35,8.6-1.2*k],[0,1.15,0],36);
    vfx.film(t,(quad,s,M)=>{const o=p.l[i].position;quad(M.CIRCLE,-1.9+.95*k,.03,.2,3.4,-1.5,i,(t*.5)%1);quad(M.GLOW,o.x,o.y,o.z-.5,3.2,3.2,i,0);quad(M.STAR,o.x,o.y,o.z-.3,2.6,2.6,i,0,{rot:t*.3,alpha:.5});for(let j=0;j<20;j++){const u=(t*(.3+.3*noise(j))+noise(j+2))%1,a=j*2.4+t;quad(j%4?M.SHARD:M.STAR,-1.9+cos(a)*(1.1+.5*noise(j)),.1+2.7*u,sin(a)*.8,.11,.18,i,0,{alpha:sin(PI*u),rot:t+j})}
     if([0,1].includes(i))for(let j=0;j<3;j++){const f=floor(t*11)+j*9;if(noise(f)<.6)eclair(quad,M,[o.x,o.y,o.z+.5],[o.x+1.3*(noise(f+1)-.5)*2,o.y+1.3*(noise(f+2)-.5)*2,o.z+.5],.03,i,f)}
     if(pick)quad(M.BURST,0,1.3,.8,9*k,9*k,i,min(.95,k))});fin('mental');
   },
   draw(t){
    const k=pick?1-min(1,pick/14):settle(age/16),col=nues[i];c.save();c.globalAlpha=k;
    logoText(tr(fighters[i].sport).toUpperCase(),848,236,88,1);police(29);c.fillStyle='#e8e2ff';c.textAlign='left';c.textBaseline='middle';
    lignesDe('style_'+distribution.COACHS[i],600).forEach((s,j)=>c.fillText(s,846,316+j*38));c.restore();
    for(let n=0;n<9;n++){const x=800+(n-4)*44;if(n===i)star(x,842,15,col,t*.6);else disk(x,842,5,'#8a84b0');zones.push({x:x-20,y:816,w:40,h:52,disc:n,cmd:'ok'})}
    for(const s of [-1,1])poly([800+s*236,828,800+s*236,856,800+s*258,842],'#f4f0ff');zones.push({x:0,y:200,w:260,h:560,cmd:'left'},{x:1340,y:200,w:260,h:560,cmd:'right'});
   },
   hover(z){if(z.disc!=null&&z.disc!==i){i=z.disc;age=0;essais.delete(i)}}
  };
  return pan;
 }
 const police=s=>recit.police(s),lignesDe=(k,w)=>recit.lignes([...recit.txt(k)],w,29);

 // ── L'écran du laboratoire : une vraie dalle du décor, sur laquelle la machine écrit.
 const dalle={m:null,mode:'veille',n:0};
 function ecran(t){
  const L=monde.open('labo');if(!L.built.size)L.load(0,0,1e9,true);
  if(!dalle.m){const cv=document.createElement('canvas');cv.width=520;cv.height=190;dalle.cv=cv;const tex=dalle.tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=tex.magFilter=T.LinearFilter;dalle.m=new T.Mesh(new T.PlaneGeometry(5.2,1.9),new T.MeshBasicMaterial({map:tex,toneMapped:false}));dalle.m.position.set(0,2.18,-8.74);L.root.add(dalle.m)}
  const f=floor(t*14);if(f===dalle.f&&dalle.mode===dalle.was)return;dalle.f=f;dalle.was=dalle.mode;const g=dalle.cv.getContext('2d'),X=dalle.mode,fou=X==='fou'||X==='multiple'||X==='inconnu';
  g.fillStyle=X==='eteint'?'#05070c':fou?'#2a0a16':'#062a36';g.fillRect(0,0,520,190);if(X!=='eteint'){
   g.strokeStyle=fou?'#6a1a34':'#0f5a6a';g.lineWidth=1;for(let i=1;i<13;i++){g.beginPath();g.moveTo(i*40,0);g.lineTo(i*40,190);g.stroke()}for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,i*38);g.lineTo(520,i*38);g.stroke()}
   const tr1=(col,a,s,y)=>{g.strokeStyle=col;g.lineWidth=3;g.beginPath();for(let x=0;x<=520;x+=6)g.lineTo(x,y+a*sin(x*.05*s+t*5)*(fou?noise(x+f)*2:Math.exp(-((((x+t*90)%260-130)/40)**2))));g.stroke()};
   if(X==='multiple'||X==='inconnu'){for(let i=0;i<9;i++)tr1(nues[i],34,.6+i*.2,95);const s=recit.txt(X==='multiple'?'ecran_multiple':'ecran_inconnu');g.fillStyle='#12040a';g.fillRect(18,62,484,66);g.strokeStyle='#ff4a5a';g.lineWidth=4;g.strokeRect(18,62,484,66);g.font='bold 30px Consolas, monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=f%2?'#ffe8e8':'#ff8a8a';g.fillText(s,260,96,460)}
   else if(X==='fou')for(let i=0;i<9;i++)tr1(nues[i],40,.6+i*.25,95);else if(X==='signatures')for(let i=0;i<9;i++){const h=30+90*noise(i+3);g.fillStyle=nues[i];g.fillRect(40+i*50,150-h,30,h)}
   else{tr1('#5af0f0',44,1,95);for(let i=0;i<5;i++){g.fillStyle='#2a9aa8';g.fillRect(24,16+i*9,40+60*noise(i+floor(t)),4)}}
  }
  dalle.tex.needsUpdate=true;
 }
 return {vignettes,ville,passage,mental,E,battre,choisir,ecran,dalle,passions,fond,vue,plateau,bloc,debut,fin,nues,eclair,acteur,out,
  quitter(){for(const h of acteurs.values())h.hide();for(const p of plateaux.values())p.root.visible=false}};
})();
