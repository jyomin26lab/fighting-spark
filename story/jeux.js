'use strict';
// HISTOIRE, LES PETITS JEUX DU RÉCIT. Ce que l'histoire fait jouer en dehors des duels : courir contre quelqu'un, le suivre sans se faire voir, viser, refaire un geste, relier des indices.
// En marchant (course, filature) : l'état vit ici, « pas » l'avance, et la suite est une scène. Sur place (viser, mimer, carnet, tableau, photo) : un écran qu'une scène ouvre, et qui lui rend un résultat.
// Perdre rend toujours un résultat, jamais un écran d'échec : la scène d'après existe. Rien n'est sauvegardé en cours de jeu, on recommence depuis celui qui l'a proposé.
const jeux=(()=>{
 const R=recit,{hypot,min,max,abs,sin,cos,floor,PI}=Math,H=()=>R.hero,txt=(k,o)=>R.txt(k,o);

 // ── En marchant.
 let V=null;
 const lancer=(type,o)=>{V={type,lieu:R.L.id,i:0,n:0,pause:0,perdu:0,...o}},arreter=()=>{V=null};
 const finir=res=>{const v=V;V=null;const h=R.who(v.qui);if(h){h.geste='attente';h.driven=false;h.moved=0}R.lancer(v.fin,res)};
 const reste=h=>{let s=0,x=h.x,z=h.z;for(const p of V.chemin.slice(V.i)){s+=hypot(p[0]-x,p[1]-z);[x,z]=p}return s};
 function avancer(h,v){
  const p=V.chemin[V.i],x=h.x,z=h.z,d=hypot(p[0]-x,p[1]-z);if(d<.7){V.i++;V.pause=p[2]||0;return}
  h.driven=true;h.path=null;h.geste='attente';h.face(p[0],p[1]);h.x+=(p[0]-x)*min(1,v/d);h.z+=(p[1]-z)*min(1,v/d);R.L.slide(h,.3,x,z);h.moved=hypot(h.x-x,h.z-z);if(h.moved<v*.2&&++V.bloque>40){V.bloque=0;h.x=p[0];h.z=p[1]}R.pas(h);
 }
 // Premier arrivé. L'autre ralentit un peu quand il a trop d'avance et pousse quand il en manque : on se voit toujours.
 function course(h,joueur){
  const [bx,bz,r=3]=V.but,a=hypot(bx-joueur.x,bz-joueur.z);if(a<r){finir('gagne');return}
  if(V.i>=V.chemin.length){finir('perdu');return}
  const e=a-reste(h);avancer(h,(V.v||.158)*Regles.allure(R.P)*(e>9?.8:e<-7?1.1:1));if(a>140)finir('perdu');
 }
 // Il s'arrête, tend l'oreille, se retourne. Assez loin, ou derrière quelque chose, on ne risque rien.
 function filature(h,joueur){
  const d=hypot(joueur.x-h.x,joueur.z-h.z);if(V.i>=V.chemin.length){finir('suivi');return}
  if(V.pause>0){const n=V.pause--;h.driven=true;h.moved=0;h.geste=n>70?'ecoute':'attente';if(n<70&&n>14){h.face(joueur.x,joueur.z);if(d<15&&joueur.moved>.01&&vie.libre(R.L,h.x,h.z,joueur.x,joueur.z)){finir('vu');return}}return}
  if(d<3.4&&joueur.moved>.07){finir('vu');return}
  V.perdu=d>34?V.perdu+1:0;if(V.perdu>300){finir('perdu');return}avancer(h,V.v||.07);
 }
 function pas(joueur){
  if(!V)return;if(V.lieu!==R.L.id){V=null;return}const h=R.who(V.qui);if(!h){V=null;return}V.n++;V.bloque|=0;(V.type==='course'?course:filature)(h,joueur);
 }
 // Où mène la boussole pendant ce temps.
 const but=()=>{if(!V)return null;if(V.type==='course')return {lieu:V.lieu,x:V.but[0],z:V.but[1]};const h=R.who(V.qui);return h&&{lieu:V.lieu,x:h.x,z:h.z}};

 // ── À l'écran, un point du monde.
 const v3=new THREE.Vector3(),ecran=(x,y,z)=>{v3.set(x,y,z).project(monde.lens);return [(v3.x+1)*800,(1-v3.y)*450]};
 const chevron=(x,y,cmd,r,col)=>{const a={right:0,down:PI/2,left:PI,up:-PI/2}[cmd];c.save();c.translate(x,y);c.rotate(a);poly([r,0,-r*.5,-r*.8,-r*.12,0,-r*.5,r*.8],ink);c.scale(.76,.76);poly([r,0,-r*.5,-r*.8,-r*.12,0,-r*.5,r*.8],col);c.restore()};

 // ── Viser. Des cibles dans le monde, une main qui tremble un peu, quelques essais. cibles : t => [x,y,z,rayon] ; rend le nombre de cibles touchées.
 function viser({cibles,tirs=5,temps=900,col='#ffd24a',tir}){
  let x=800,y=520,n=tirs,age=0,fin=0,vol=null;const eteintes=new Set(),pan={plein:true,
   // Pour l'essai automatique : met la main sur la cible suivante, là où elle sera quand le projectile arrivera.
   auto(){const i=cibles.findIndex((_,k)=>!eteintes.has(k));if(i<0||vol)return;const [a,b,d]=cibles[i](age+16);[x,y]=ecran(a,b,d);pan.nav('ok')},
   nav(cmd){if(cmd==='ok'&&!vol&&n>0&&!fin){n--;vol={x,y,k:0};sound('hist',0,.6,'passage');H().geste='tend'}else if(cmd==='back'&&!fin)fin=1},
   step(){
    age++;const u=story.entree||{};x=clamp(x+(u.x||0)*9,80,1520);y=clamp(y-(u.y||0)*9,80,820);
    if(vol&&(vol.k+=1/16)>=1){let ok=false;cibles.forEach((f,i)=>{if(eteintes.has(i)||ok)return;const [a,b,d,r]=f(age),[X,Y]=ecran(a,b,d),[,Y2]=ecran(a,b+r,d),R0=max(30,abs(Y2-Y));if(hypot(X-vol.x,Y-vol.y)<R0){eteintes.add(i);ok=true;tir?.(i)}});sound(ok?'ready':'juggle',0,1,ok?undefined:'rate');vol=null;H().geste='attente'}
    if(!fin&&(age>temps||eteintes.size===cibles.length||n===0&&!vol))fin=1;if(fin&&++fin>40)pan.close(eteintes.size)},
   draw(t){
    const s=8,X=x+s*sin(t*2.3),Y=y+s*cos(t*1.7);if(vol){const e=vol.k;disk(800+(vol.x-800)*e,860+(vol.y-860)*e-120*sin(PI*e),26*(1-.6*e)+4,ink);disk(800+(vol.x-800)*e,860+(vol.y-860)*e-120*sin(PI*e),26*(1-.6*e),col)}
    const sur=cibles.some((f,i)=>{if(eteintes.has(i))return false;const [a,b,d,r]=f(age),[X0,Y0]=ecran(a,b,d),[,Y2]=ecran(a,b+r,d);return hypot(X0-x,Y0-y)<max(30,abs(Y2-Y0))}),teinte=sur?'#ffd24a':col;for(const w of [ink,teinte]){c.strokeStyle=w;c.lineWidth=w===ink?11:5;c.beginPath();c.arc(X,Y,30,0,7);c.stroke()}disk(X,Y,4,'#fff');for(let i=0;i<tirs;i++)disk(800+(i-(tirs-1)/2)*38,846,11,i<n?col:'rgba(255,255,255,.22)');
    zones.push({x:0,y:0,w:1600,h:900,cmd:'ok'})}};
  return pan;
 }

 // ── Refaire un geste. Le modèle montre, le joueur répond avec les quatre directions : chaque geste part du côté de sa flèche, les deux corps face à la caméra. suites : longueurs. Rend le nombre d'erreurs.
 function mimer({qui,suites=[3,4,5],vite=54}){
  // tenu : la direction encore appuyée. Garder la pose ne la rejoue pas (la répétition des menus compterait une faute).
  const gestes=Object.fromEntries(['up','down','left','right'].map((d,k)=>[d,['haut','bas','gauche','droite'][k]+'@'+qui])),D=Object.keys(gestes);let tenu=null,tour=0,l=[],i=0,n=-24,phase='apprend',fautes=0,rate=0,allume=null,seed=R.P.temps|0;const hasard=()=>D[(seed=(seed*1103515245+12345)&0x7fffffff)>>8&3],nouvelle=()=>{l=[];while(l.length<suites[tour]){const d=hasard();if(d!==l.at(-1))l.push(d)}i=0;n=0;phase='montre'};
  const oeil=monde.shot.p;for(const h of [H(),R.who(qui)]){h.face(oeil.x,oeil.z);h.lx=h.lz=null}
  const ranger=sac.manier(qui),fini=()=>{ranger();pan.close(fautes)};
  const pan={plein:true,get attendu(){return phase==='joue'?l[i]:null},
   nav(cmd){if(phase==='apprend'&&cmd==='ok'){if(n>50)n=1e4;return}if(!gestes[cmd]||cmd===tenu)return;tenu=cmd;if(phase!=='joue')return;
    R.joue('hero',gestes[cmd]);allume={cmd,n:16};if(cmd===l[i]){sound('hist',0,.5,'spark');if(++i===l.length){phase='bien';n=0}}else{fautes++;rate=1;phase='non';n=0;sound('juggle',0,1,'rate')}},
   step(){
    n++;const u=story.entree;if(!u||hypot(u.x,u.y)<.3)tenu=null;if(allume&&--allume.n<=0)allume=null;const h=R.who(qui);
    if(phase==='apprend'){const k=floor(n/50);if(k>=4){R.joue('hero','attente');nouvelle();return}if(n%50===1){R.joue(qui,gestes[D[k]]);R.joue('hero',gestes[D[k]]);allume={cmd:D[k],n:44}}}
    else if(phase==='montre'){const k=floor((n-20)/vite);if(k>=l.length){R.joue(qui,'attente');phase='joue';n=0}else if(n>=20&&(n-20)%vite===0){R.joue(qui,gestes[l[k]]);sound('syllabe',0,h?.timbre||1)}else if(n>20&&(n-20)%vite===vite-7)R.joue(qui,'attente')}
    else if(phase==='bien'&&n>34){R.joue('hero','attente');if(++tour>=suites.length){fini();return}nouvelle()}
    else if(phase==='non'&&n>40){R.joue('hero','attente');if(fautes>=4){fini();return}i=0;n=0;phase='montre'}},
   draw(){
    // Entre les deux, à hauteur des mains levées du coach : la flèche ne les couvre jamais.
    if(phase==='apprend'&&allume){const h=H(),q=R.who(qui),[X,Y]=ecran((q.x+h.x)/2,q.y+3*(q.K||q.size||1),(q.z+h.z)/2);chevron(X,max(90,Y),allume.cmd,44,'#ffd24a')}
    if(phase!=='apprend'&&phase!=='montre'){for(const d of D){const [a,b]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];chevron(800+a*62,790+b*48,d,allume?.cmd===d?34:26,allume?.cmd===d?(phase==='non'?'#ff6a5a':'#ffd24a'):'#fdf6e6')}for(let k=0;k<l.length;k++)disk(800+(k-(l.length-1)/2)*30,690,8,k<i?'#ffd24a':'rgba(255,255,255,.3)')}
    for(const d of D){const [a,b]={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];zones.push({x:800+a*62-40,y:790+b*48-34,w:80,h:68,cmd:d})}}};
  return pan;
 }

 // ── Le carnet de Fiona : des croquis épinglés, à relier. cartes : [{id,dessin(x,y),lien}] ; il faut réunir tous ceux qui partagent « lien ». Rend le nombre d'erreurs.
 function carnet(cartes,lien){
  let i=0,age=0,fautes=0,fin=0,secoue=0;const pris=new Set(),bon=cartes.filter(q=>q.lien===lien).length,P=k=>[330+(k%3)*470,250+floor(k/3)*330],pan={
   nav(cmd){if(fin||age<20)return;if(cmd==='left'||cmd==='right')i=wrap(i+(cmd==='left'?-1:1),cartes.length);else if(cmd==='up'||cmd==='down')i=(i+3)%cartes.length;else if(cmd==='ok'){const q=cartes[i];if(pris.has(i))return;if(q.lien===lien){pris.add(i);sound('ready');if(pris.size===bon)fin=1}else{fautes++;secoue=24;sound('juggle',0,1,'rate')}return}else return;sound('menu')},
   hover(z){if(z.carte!=null)i=z.carte},
   step(){age++;if(secoue)secoue--;if(fin&&++fin>80)pan.close(fautes)},
   draw(t){
    box(0,0,1600,900,'rgba(8,5,20,.72)');c.save();c.translate(800,450);c.rotate(-.012);box(-760,-400,1520,800,'#f3e8c8',10);for(let y=-350;y<390;y+=38)box(-740,y,1480,2,'rgba(80,120,170,.22)');box(-700,-400,3,800,'rgba(220,80,80,.35)');c.restore();
    const l=[...pris];c.strokeStyle='#d8433a';c.lineWidth=6;c.beginPath();l.forEach((k,j)=>{const [x,y]=P(k);j?c.lineTo(x,y-96):c.moveTo(x,y-96)});c.stroke();
    cartes.forEach((q,k)=>{const [x,y]=P(k),s=k===i&&!fin?1.06:1,d=secoue&&k===i?8*sin(secoue):0;c.save();c.translate(x+d,y);c.rotate(.03*sin(k*7+1));c.scale(s,s);box(-168,-118,336,250,'rgba(40,30,20,.35)',6);box(-172,-124,336,250,'#fffaf0',6);if(k===i&&!fin){c.strokeStyle='#ef7a28';c.lineWidth=7;c.strokeRect(-172,-124,336,250)}q.dessin(t);menus.mot(txt(q.id),0,96,24,'#3a3048','center',310);disk(0,-112,9,pris.has(k)?'#d8433a':'#8a8094');c.restore();zones.push({x:x-172,y:y-124,w:344,h:256,cmd:'ok',carte:k})})}};
  return pan;
 }

 // ── Le tableau d'un tournoi : huit noms à gauche, un seul au bout. tours : [8 noms, 4, 2, 1], incomplets tant qu'ils ne sont pas joués. moi : le nom à suivre.
 function tableau({titre,tours,moi}){
  let age=0;const pan={nav(cmd){if(age>30&&(cmd==='ok'||cmd==='back'))pan.close()},step(){age++},draw(t){
   const k=menus.ease(age/20);c.globalAlpha=k;box(0,0,1600,900,'rgba(8,5,20,.62)');box(140,70,1320,760,'#22304e',14);box(156,86,1288,728,'#f6efdc',8);outlined(titre,800,150,46,'#ffd24a','center',1100);
   const X=[210,570,900,1210],W=280,pos=(r,j)=>250+(2**r*(j+.5)-.5)*70;
   for(let r=0;r<4;r++)for(let j=0;j<8>>r;j++){const y=pos(r,j),nom=tours[r]?.[j];if(r<3){c.strokeStyle='#8a7a68';c.lineWidth=4;const y2=pos(r+1,j>>1);c.beginPath();c.moveTo(X[r]+W-20,y);c.lineTo(X[r]+W+8,y);c.lineTo(X[r]+W+8,y2);c.lineTo(X[r+1]-10,y2);c.stroke()}
    box(X[r]-10,y-26,W-20,52,nom===moi&&nom?'#ef7a28':nom?'#fffaf0':'rgba(120,100,80,.16)',8);if(nom)menus.mot(nom,X[r]+6,y+1,27,nom===moi?'#fff':'#2a2440','left',W-44)}
   c.globalAlpha=1;zones.push({x:0,y:0,w:1600,h:900,cmd:'ok'})}};return pan;
 }

 // ── Une photo : l'image du monde à cet instant, en tout petit. Un éclair, un clic, et elle entre dans l'album.
 function* photo(id){
  sound('hist',0,.8,'photo');R.veil.c='#fff';R.veil.k=1;R.veil.to=0;R.veil.by=.05;
  try{R.mondeVu(monde.uT.value);const cv=document.createElement('canvas');cv.width=320;cv.height=200;cv.getContext('2d').drawImage(surface,(surface.width-surface.height*1.6)/2,0,surface.height*1.6,surface.height,0,0,320,200);Partie.photo(R.P,id,cv.toDataURL('image/jpeg',.7))}catch{}
  yield* R.wait(20);
 }
 // Une photo de l'album, tenue devant soi. L'image se charge une fois.
 const images=new Map(),image=p=>{let i=images.get(p.img);if(!i){i=new Image();i.src=p.img;images.set(p.img,i)}return i};
 function montrer(p){
  let age=0;const pan={nav(cmd){if(age>20&&(cmd==='ok'||cmd==='back'))pan.close()},step(){age++},draw(){tirage(p,800,440,1000,menus.ease(age/16));zones.push({x:0,y:0,w:1600,h:900,cmd:'ok'})}};return pan;
 }
 function tirage(p,x,y,w,k=1){c.save();c.translate(x,y);c.rotate(-.03);c.globalAlpha=k;box(-w/2-20,-w*.3125-20,w+40,w*.625+w*.12+20,'#fffaf0',4);const i=image(p);if(i.complete&&i.naturalWidth)c.drawImage(i,-w/2,-w*.3125,w,w*.625);menus.mot(txt('photo_'+p.id),0,w*.3125+w*.055,w*.036,'#3a3048','center',w);c.restore()}

 return {lancer,arreter,pas,but,viser,mimer,carnet,tableau,photo,montrer,tirage,ecran,chevron,get actif(){return V?.type}};
})();
