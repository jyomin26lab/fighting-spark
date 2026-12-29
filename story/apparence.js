'use strict';
// HISTOIRE, L'APPARENCE. Un habitant est un athlète du jeu (même squelette, mêmes gestes, mêmes effets) dont chaque pièce est retaillée d'après
// une fiche courte : visage, coiffure, vêtements, couleurs. La fiche passe par la morphologie (M.look), donc le même corps sert partout :
// éditeur, exploration, dialogues, cinématiques et duels. Une fiche ne contient que des nombres : c'est elle qu'une sauvegarde garde.
const wardrobe=(()=>{
 const T=THREE,{sin,cos,PI,min,max,abs,round,floor,sign,hypot}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k;
 const INK=0x191726,WHITE=0xfffbea,CREAM=0xffefd7;
 // ── Choix offerts par l'éditeur. L'ordre est enregistré dans les sauvegardes : on ajoute à la fin, on ne déplace rien.
 const SKINS=['#ffd9b8','#f7c09a','#eaa878','#d58a5a','#b8683b','#96502c','#74391f','#52281a'];
 const HAIRS=['#1a1722','#3a2320','#6b3a22','#a8602c','#e0a24a','#f6dc8c','#c8401f','#8a8fa0','#f1f1f4','#2a58c8','#23a08c','#e0508c','#7a46c8'];
 const EYES=['#5a3420','#2a1a16','#8a6a28','#2f8a4a','#2a7ad8','#5a5f78','#8a4ad0','#d0483a'];
 // Haut, accent, bas, chaussures.
 const PALETTES=[['#f4f1e6','#2a6fd8','#2b3350','#f4f1e6'],['#e8503a','#fff1d8','#2b3350','#f4f1e6'],['#2f9a6a','#ffd84a','#4a4238','#f4f1e6'],['#ffc23a','#26304a','#3a5a8c','#e8503a'],
  ['#5ab8e8','#fff6e0','#f0e2c4','#26304a'],['#8a5ad0','#f6d0ff','#2a2440','#f4f1e6'],['#f28ab0','#fff1f4','#5a6a8c','#fff1f4'],['#26304a','#ff8a2a','#1c2030','#ff8a2a'],
  ['#d8d2c4','#8a3a2a','#6a5640','#4a3426'],['#30b8a8','#ffe8a0','#20405a','#f4f1e6'],['#c8283a','#1a1a22','#1a1a22','#c8283a'],['#a8c840','#2a3a20','#3a4a5a','#f4f1e6'],
  // Celles des coachs : Aya, Téo, Yara, Lin, Arun.
  ['#f6f2ea','#d8344a','#f6f2ea','#2b2436'],['#1f7a3e','#ffe04a','#f4f1e6','#1c2430'],['#ffd23a','#2fa85a','#f4f1e6','#ffd23a'],['#b3202c','#ffc23a','#1c1a24','#1c1a24'],['#e86a1f','#1a1a22','#c8283a','#1a1a22'],
  // Celle du champion du quartier : le rose du cerisier, la confiture du registre.
  ['#b83a4a','#ffe8c0','#3a2438','#ffb0c8'],
  // Celle de Venus.
  ['#ff3d9a','#ffc83a','#3c1466','#f4f1e6'],
  // Celle du héros sur sa planche : crème, bleu ciel, denim.
  ['#fbe3d0','#a9c9f2','#6676b2','#fbe3d0'],
  // Celle de la seconde silhouette : nuit brune, corail, olive.
  ['#4a4038','#dc7462','#6c6e40','#fbe3c8']];
 // Les sacs du joueur : sa forme (story/heros.js) et sa couleur. Le premier est celui que maman lui donne.
 const SACS=[['besace',0x52629b],['dos',0xd8402f],['dos',0x1f8f6c],['dos',0x2b2636],['dos',0xf0a21c],['besace',0x5a6b3a],['besace',0xd8604a],['cordon',0xf2dcc0],['cordon',0x2f8f9a],['cordon',0x8a5ad0]].map(([forme,teinte])=>({forme,teinte}));
 // Tenues de personnages (non proposées telles quelles) : une fiche peut porter ses propres couleurs dans « teintes ».
 const {TOPS,LOWS,SHOES,EXTRAS}=corps;
 const STYLES=['court','epis','ebouriffe','carre','long','queue','couettes','afro','boucle','tresses','chignon','rase','meche','macarons'];
 const BUILDS=['fin','moyen','costaud','rond','elance'];
 // Champs d'une fiche de joueur : [nom, nombre de choix]. L'éditeur, la vérification d'une sauvegarde et le sac lisent cette liste. heros : la silhouette, 1 ou 2 (story/heros.js) ; les habitants n'ont pas ce champ.
 const FIELDS=[['peau',SKINS.length],['coiffure',STYLES.length],['cheveux',HAIRS.length],['haut',TOPS.length],['bas',LOWS.length],['chaussures',SHOES.length],['accessoire',EXTRAS.length],['palette',PALETTES.length],['voix',4],['sac',SACS.length]];
 // L'allure de départ de chaque silhouette : celle de sa planche.
 const ALLURES={1:{peau:2,coiffure:2,cheveux:2,haut:1,bas:1,chaussures:0,accessoire:0,palette:19,voix:0,sac:0},2:{peau:3,coiffure:13,cheveux:1,haut:13,bas:5,chaussures:1,accessoire:0,palette:20,voix:1,sac:0}};
 const fresh=(heros=1)=>({heros,...ALLURES[heros],age:12});
 // Lecture d'une fiche venue d'un fichier : hors bornes ou d'un mauvais type, une valeur reprend celle de départ. Une fiche d'avant les silhouettes garde ses cheveux et ses habits sur la première.
 function clean(d){const o=fresh(d?.heros===2?2:1);for(const [k,n] of FIELDS)if(Number.isInteger(d?.[k])&&d[k]>=0&&d[k]<n)o[k]=d[k];if([11,12,13,14].includes(d?.age))o.age=d.age;if([1,2,3].includes(d?.peint))o.peint=d.peint;return o}

 // ── De la fiche à la morphologie du moteur.
 const FRAMES={fin:{chest:.72,shoulders:.7,waist:.75,pelvis:.79,depth:.76,limb:.72},moyen:{chest:.8,shoulders:.78,waist:.82,pelvis:.86,depth:.84,limb:.8},costaud:{chest:.95,shoulders:.96,waist:.94,pelvis:.94,depth:1,limb:1},
  rond:{chest:.96,shoulders:.84,waist:1.1,pelvis:1.06,depth:1.12,limb:.96},elance:{chest:.74,shoulders:.76,waist:.73,pelvis:.79,depth:.76,limb:.7}};
 // Un corps peint d'après une planche : le héros, ou un personnage de story/modeles/. Les autres sont taillés ici.
 const peinte=d=>d.heros?heros:d.modele?modeles[d.modele]:null;
 function shape(d){
  if(d.M)return d.M;const p=peinte(d);if(p)return p.forme(d);
  const kid=!d.adulte,f=FRAMES[BUILDS[d.corps]||'moyen'],grow=kid?(d.age-11)/3:1,leg=(d.jambes??2)-2,sh=(d.epaules??2)-2,size=(d.taille??2)-2,long=d.corps===4?.05:0;
  const pal=PALETTES[d.palette||0],hue=d.teintes||{},t=f.limb;
  return {...morphology.BASE,look:d,belt:0,facets:.76,contrast:.7,parts:{},
   height:(kid?mix(.95,1.02,grow):1.02)*(1+size*.022),head:kid?mix(1.52,1.38,grow):1.14,neck:kid?mix(.55,.8,grow):.9,neckW:kid?.72:.9,
   torso:kid?mix(.88,.94,grow):1,shoulders:f.shoulders*(1+sh*.055)*(kid?mix(.9,.98,grow):1.04),shoulderVolume:kid?.82:.95,chest:f.chest,depth:f.depth,waist:f.waist,pelvis:f.pelvis,
   upper:kid?.93:1,fore:kid?.93:1,thigh:(kid?mix(.84,.95,grow):1)+leg*.03+long,calf:(kid?mix(.84,.95,grow):1)+leg*.03+long,
   upperT:[t,t],foreT:[t,t],thighT:[t*1.06,t*1.04],calfT:[t*1.06,t*1.04],hand:kid?1.02:1,foot:kid?1.08:1.04,
   colors:{skin:hue.peau||SKINS[d.peau],hair:hue.cheveux||HAIRS[d.cheveux],kit:hue.haut||pal[0],edge:hue.accent||pal[1],pants:hue.bas||pal[2]}};
 }
 const shapes=new WeakMap(),morphOf=d=>{if(!shapes.has(d))shapes.set(d,shape(d));return shapes.get(d)};
 const hex=v=>parseInt(String(v).replace('#',''),16),dark=(v,k=.7)=>new T.Color(v).multiplyScalar(k).getHex(),light=(v,k=.4)=>new T.Color(v).lerp(new T.Color(0xffffff),k).getHex();
 function tones(d){
  const pal=PALETTES[d.palette||0],h=d.teintes||{};
  return {skin:hex(h.peau||SKINS[d.peau]),hair:hex(h.cheveux||HAIRS[d.cheveux]),iris:hex(h.iris||EYES[d.iris||0]),top:hex(h.haut||pal[0]),edge:hex(h.accent||pal[1]),low:hex(h.bas||pal[2]),shoe:hex(h.chaussures||pal[3])};
 }

 // ── Le crâne : des anneaux à façade aplatie. Le visage se dessine dessus en petites plaques posées sur la vraie surface.
 const JAWS=[[.6,.86,1],[.5,.8,.98],[.82,.98,1.02],[.4,.74,.97]]; // rond, ovale, carré, pointu : menton, joues, pommettes
 const RING=14,power=(v,k)=>sign(v)*abs(v)**k;
 function skull(d){
  const [a,b,e]=JAWS[d.tete||0],full=d.corps===3?1.06:1;
  return [[-.226,.1*a*full,.128,-.02],[-.19,.165*a*full,.17,-.06],[-.12,.203*b*full,.189,-.12],[-.03,.216*e*full,.196,-.16],[.07,.216*e,.2,-.182],[.16,.203,.19,-.186],[.235,.15,.137,-.146],[.272,.05,.05,-.06]];
 }
 const onRing=([y,w,zf,zb],a,k=1)=>[w*k*power(sin(a),.86),y,(cos(a)>0?zf*power(cos(a),.72):-zb*power(cos(a),.82))*k];
 // Point du crâne à une altitude donnée, écarté de grow : les cheveux et les chapeaux l'épousent.
 function around(S,y,a,grow){
  let i=0;while(i<S.length-2&&S[i+1][0]<y)i++;const p=S[i],q=S[i+1],k=clamp((y-p[0])/(q[0]-p[0]),0,1),r=p.map((v,n)=>mix(v,q[n],k)),o=onRing(r,a),n=hypot(o[0],o[2])||1;
  return [o[0]*(1+grow/n),y,o[2]*(1+grow/n)];
 }
 // Un visage interroge son crâne des centaines de fois : ses faces ne se calculent qu'une fois, sinon chaque passant qui approche fige l'image.
 const FACETTES=new WeakMap();
 function facettes(S){
  let l=FACETTES.get(S);if(!l){l=[];for(let j=1;j<S.length;j++)for(let i=0;i<RING;i++){const a0=(i+.5)*TAU/RING,a1=(i+1.5)*TAU/RING,P=[onRing(S[j-1],a0),onRing(S[j-1],a1),onRing(S[j],a0),onRing(S[j],a1)];l.push([P[0],P[1],P[2]],[P[2],P[1],P[3]])}FACETTES.set(S,l)}return l}
 function frontZ(S,x,y){
  let best=0;for(const [a,b,e] of facettes(S)){
    const D=(b[1]-e[1])*(a[0]-e[0])+(e[0]-b[0])*(a[1]-e[1]);if(abs(D)<1e-9)continue;
    const u=((b[1]-e[1])*(x-e[0])+(e[0]-b[0])*(y-e[1]))/D,v=((e[1]-a[1])*(x-e[0])+(a[0]-e[0])*(y-e[1]))/D,w=1-u-v;
    if(u>=-1e-4&&v>=-1e-4&&w>=-1e-4)best=max(best,u*a[2]+v*b[2]+w*e[2]);
  }
  return best;
 }
 const ovalPts=(x,y,w,h,n=9,turn=0)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n+turn;return [x+w*cos(a),y+h*sin(a)]});
 // Plaque : un polygone du visage, posé à lift de la peau. Ruban : un trait épais.
 function painter(S,F){
  const at=([x,y],l)=>[x,y,frontZ(S,x,y)+l];
  const plate=(pts,col,lift)=>{const m=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]);let area=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];area+=p[0]*q[1]-q[0]*p[1]});const l=area<0?pts.slice().reverse():pts;l.forEach((p,i)=>F(at(m,lift),at(p,lift),at(l[(i+1)%l.length],lift),col))};
  const ribbon=(pts,w,col,lift)=>{const W=i=>Array.isArray(w)?mix(w[0],w[1],i/(pts.length-1)):w;for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],n=hypot(b[0]-a[0],b[1]-a[1])||1,X=-(b[1]-a[1])/n,Y=(b[0]-a[0])/n;plate([[a[0]+X*W(i),a[1]+Y*W(i)],[a[0]-X*W(i),a[1]-Y*W(i)],[b[0]-X*W(i+1),b[1]-Y*W(i+1)],[b[0]+X*W(i+1),b[1]+Y*W(i+1)]],col,lift)}};
  return {plate,ribbon};
 }
 // Le maquillage de fête de Venus : un éclair sur une joue, des rayures de tigre, ou une fleur. Il tient jusqu'à la nuit.
 function maquillage(n,{plate,ribbon}){
  if(n===1){for(const [w,c,l] of [[.019,0x26346a,.007],[.012,0xffd23a,.01]])ribbon([[.155,.012],[.112,-.052],[.15,-.058],[.1,-.13]],w,c,l)}
  else if(n===2){plate(ovalPts(0,-.085,.026,.016,7),0x3a2a2a,.04);for(const s of [-1,1])for(const [y,w] of [[-.052,.07],[-.086,.078],[-.12,.06]])ribbon([[s*.182,y+.012],[s*(.182-w),y]],[.012,.003],0xf08a2a,.007)}
  else{for(let i=0;i<5;i++){const a=i*TAU/5+.3;plate(ovalPts(.134+.026*cos(a),-.07+.026*sin(a),.019,.013,7,a),0xf06aa8,.007)}plate(ovalPts(.134,-.07,.013,.013,7),0xffe28a,.012);for(const [x,y] of [[.17,-.005],[.08,-.115]])plate(ovalPts(x,y,.008,.008,6),0xf8b8d8,.007)}
 }
 // ── Regards et bouches. [ouverture, inclinaison du haut de la paupière, hauteur des sourcils, inclinaison des sourcils, taille de l'iris]
 const LOOKS={calme:[1,0,0,0,1],joie:['arc',0,.012,.1,1],rire:['arc',0,.022,.18,1],surprise:[1.18,0,.036,.1,.8],colere:[.78,-.5,-.022,-.42,.95],decide:[.88,-.26,-.01,-.26,1],triste:[.82,.3,.012,.4,1],inquiet:[1.05,.14,.018,.42,.88],
  ferme:['trait',0,-.006,0,1],plisse:[.5,0,-.012,-.12,1],malin:[.76,-.1,.008,-.14,1],doux:[.86,.1,.006,.12,1.05],cote:[.9,0,0,0,1,.022],bas:[.6,.1,-.004,.1,1,0,-.02]};
 const MOUTHS=['neutre','coin','sourire','ouvert','cri','moue','o','malin','dents','petit'];
 // Une expression : un regard, une bouche.
 const MOODS={calme:['calme','neutre'],joie:['calme','sourire'],content:['joie','sourire'],rire:['rire','cri'],surprise:['surprise','o'],colere:['colere','moue'],decide:['decide','neutre'],triste:['triste','moue'],inquiet:['inquiet','moue'],
  ferme:['ferme','neutre'],dort:['ferme','petit'],plisse:['plisse','neutre'],malin:['malin','malin'],doux:['doux','sourire'],fier:['decide','malin'],effort:['colere','dents'],cote:['cote','petit'],bas:['bas','petit'],peur:['surprise','dents'],fatigue:['bas','moue']};
 const EYE_SHAPES=[[.05,.064,0],[.056,.05,.1],[.052,.055,-.16],[.056,.046,.24],[.056,.076,0]]; // largeur, hauteur, inclinaison
 function eyes(d,state,g=0,mi=0,haut=0){
  // g : l'œil tourné d'un côté ; mi : paupière à mi-course ; haut : sourcils levés, regard en l'air.
  const S=skull(d),C=tones(d);let [open,slant,lift,tilt,iris,shift=0,drop=0]=LOOKS[state];shift+=g*.02;if(haut){lift+=.01;drop+=.014}if(mi&&typeof open==='number')open*=.42;const adult=d.adulte?.78:1,E=EYE_SHAPES[d.yeux||0],w=E[0]*(d.adulte?.88:1),h=E[1]*adult,X=.09,Y=-.03;
  return (L,O,R,F)=>{
   const P=painter(S,F);
   for(const s of [-1,1]){
    const m=(x,y)=>[s*(X+x),Y+y];
    if(typeof open==='string'){
     const n=5,arc=Array.from({length:n},(_,i)=>{const u=i/(n-1)*2-1;return m(u*w,open==='arc'?h*.55*(1-u*u)-h*.15:-h*.32*(1-u*u)-h*.05)});P.ribbon(arc,[.0095,.0095],INK,.007);
     if(open==='trait')P.ribbon([m(w,-h*.05),m(w*1.3,-h*.22)],.006,INK,.007);
    }else{
     // Blanc : un ovale coupé en haut par la paupière, qui s'incline selon l'humeur et la forme choisie.
     const H=h*open,lid=(x)=>min(h*open,H*.98+(slant+E[2]*.5)*x*s*0+0),top=u=>h*open*sqrtArc(u)-(1-min(1,open))*h*.7+slant*h*u*1.1+E[2]*w*u*.9,low=u=>-h*sqrtArc(u)*.92+E[2]*w*u*.35;
     const us=[-1,-.7,-.25,.25,.7,1],white=[...us.map(u=>m(u*w,max(low(u),min(top(u),h*1.2)))),...us.slice(1,-1).reverse().map(u=>m(u*w,low(u)))];
     P.plate(white,WHITE,.004);
     const clip=([x,y])=>{const u=clamp((s*x-X)/w,-1,1);return [x,clamp(y,Y+low(u),max(Y+low(u),Y+top(u)))]};
     const ix=s*X+shift,iy=Y-.002+drop,r=w*.68*iris;
     P.plate(ovalPts(ix,iy,r,h*.8*iris,9,.2).map(clip),dark(C.iris,.62),.006);P.plate(ovalPts(ix,iy-h*.14,r*.78,h*.56*iris,8).map(clip),C.iris,.0075);P.plate(ovalPts(ix,iy,r*.44,h*.4*iris,7).map(clip),0x0d0b14,.009);
     P.plate(ovalPts(ix+.013,iy+h*.36,.0105,.0125,6).map(clip),0xffffff,.011);if(!d.adulte)P.plate(ovalPts(ix-.013,iy-h*.32,.006,.007,5).map(clip),light(C.iris,.6),.0105);
     P.ribbon(us.map(u=>m(u*w*1.05,max(low(u),min(top(u),h*1.2))+.004)),[.0075,.0105],INK,.0085);
     if(d.cils)P.ribbon([m(w*.95,top(1)+.004),m(w*1.42,top(1)+h*.34)],[.008,.003],INK,.0085);
    }
    const B=[[.0105,.0075,.02],[.017,.011,.018],[.008,.004,.03],[.02,.017,.006]][d.sourcils||0],by=Y+h*1.14+.018+lift;
    P.ribbon([[s*(X-w*.95),by-tilt*-.05*1.2-abs(tilt)*0+(tilt*.05)],[s*(X+w*.1),by+B[2]*.8],[s*(X+w*1.15),by-tilt*.05-.004]],[B[0],B[1]],dark(C.hair,.9),.007);
   }
  };
 }
 const sqrtArc=u=>Math.sqrt(max(0,1-u*u*.98));
 function mouth(d,state){
  const S=skull(d),C=tones(d),lip=dark(C.skin,.55),y=-.128,k=d.adulte?1.06:1;
  return (L,O,R,F)=>{
   const P=painter(S,F),line=(pts,w=[.0065,.0065])=>P.ribbon(pts.map(([a,b])=>[a*k,y+b]),w,lip,.006),bowl=(w,h,up=0)=>[...[-1,-.5,0,.5,1].map(u=>[u*w*k,y+up*(1-u*u)*-.01+.012]),...[.72,.25,-.25,-.72].map(u=>[u*w*k,y+.012-h*Math.sqrt(1-u*u)])];
   if(state==='neutre')line([[-.034,0],[0,-.003],[.034,0]]);
   else if(state==='coin')line([[-.04,-.004],[-.012,-.007],[.024,-.001],[.054,.019]]);
   else if(state==='petit')line([[-.017,0],[.017,0]]);
   else if(state==='sourire')line([[-.056,.014],[-.026,-.006],[.026,-.006],[.056,.014]]);
   else if(state==='malin')line([[-.034,-.002],[.01,-.006],[.05,.018]]);
   else if(state==='moue')line([[-.036,-.012],[0,.004],[.036,-.012]]);
   else if(state==='o'){P.plate(ovalPts(0,y-.008,.021,.027,8),0x4a1420,.006)}
   else if(state==='dents'){P.plate([[-.05,y+.016],[.05,y+.016],[.044,y-.022],[-.044,y-.022]],WHITE,.006);line([[-.05,.016],[.05,.016]]);line([[-.044,-.022],[.044,-.022]]);line([[0,.016],[0,-.022]],[.003,.003])}
   else{const big=state==='cri',b=bowl(big?.062:.04,big?.068:.036);P.plate(b,0x5a1622,.006);P.plate(ovalPts(0,y-(big?.036:.014),(big?.034:.022)*k,big?.018:.009,7),0xe86a6a,.0075);P.plate([[-(big?.048:.03)*k,y+.012],[(big?.048:.03)*k,y+.012],[(big?.042:.026)*k,y-.002],[-(big?.042:.026)*k,y-.002]],WHITE,.008)}
  };
 }

 // ── Coiffures : voir story/coiffures.js.
 const nomDe=(l,v)=>typeof v==='number'?l[v]:v;
 const hair=(d,S,C,{F})=>coiffures.tailler(nomDe(STYLES,d.coiffure),nomDe(EXTRAS,d.accessoire),{S,around,F,col:C.hair,ombre:dark(C.hair,.72),clair:light(C.hair,.035),lien:C.edge});
 function headwear(d,S,C,{L,O,R,F}){
  const kind=typeof d.accessoire==='number'?EXTRAS[d.accessoire]:d.accessoire,N=14,ring=(y0,y1,g,c,from=0,to=TAU)=>{for(let i=0;i<N;i++){const a=(i+.5)*TAU/N,b=(i+1.5)*TAU/N,m=(a+b)/2%TAU,n=m>PI?TAU-m:m;if(n<from||n>to)continue;const w=x=>x>PI?x-TAU:x,p=around(S,y0,w(a),g),q=around(S,y0,w(b),g),r=around(S,y1,w(a),g),s=around(S,y1,w(b),g);F(p,q,r,c);F(r,q,s,c);F(q,p,r,c);F(q,r,s,c)}};
  // Sous un afro, des boucles ou des cheveux lâchés, un bandeau ne se voit que sur le front.
  const dessus=coiffures.DESSUS.has(nomDe(STYLES,d.coiffure)),face=dessus?1.35:TAU;
  if(kind==='lunettes'||kind==='rondes'){
   const c=d.monture??(kind==='rondes'?0x8a4a26:0x20222e);for(const s of [-1,1]){const n=kind==='rondes'?9:6,p=ovalPts(s*.09,-.03,kind==='rondes'?.072:.076,kind==='rondes'?.072:.056,n,kind==='rondes'?0:.52);
    p.forEach((a,i)=>{const b=p[(i+1)%n],z=q=>frontZ(S,clamp(q[0],-.19,.19),q[1])*.5+.128;R(c,[...a,z(a)],[...b,z(b)],.0095,.0095,4)});R(c,[s*.165,-.02,.2],[s*.225,-.005,.0],.009,.009,4)}R(c,[-.02,-.02,.226],[.02,-.02,.226],.009,.009,4);
  }
  // La visière d'Ewan laisse les cheveux dehors ; le bonnet de bain de Mako porte ses lunettes au front.
  if(kind==='visiere')ring(.085,.15,.05,C.edge,0,face);
  if(kind==='nageur'){L(C.edge,[[.07,.258,.246,0,-.004],[.17,.254,.244,0,-.006],[.27,.19,.188,0,-.01],[.32,.07,.07,0,-.01]],12);L(WHITE,[[.115,.262,.25,0,-.004],[.14,.262,.25,0,-.004]],12);for(const s of [-1,1]){O(INK,s*.085,.16,.225,.066,.044,.036);O(0x4ad8f0,s*.085,.16,.242,.05,.032,.03)}}
  if(kind==='casquette'||kind==='visiere'){if(kind==='casquette'){const k=C.edge;L(k,[[.095,.262,.25,0,.004],[.19,.256,.244],[.28,.19,.185],[.325,.06,.06]],12);O(C.top,0,.328,0,.025)}for(let i=0;i<6;i++){const at=(q,r,y)=>{const a=-.95+q*.316;return [r*sin(a),y,r*cos(a)]},a=at(i,.25,.112),b=at(i+1,.25,.112),e=at(i,.43,.08),f=at(i+1,.43,.08);F(a,e,b,C.top);F(b,e,f,C.top);F(a,b,e,INK);F(b,f,e,INK)}}
  if(kind==='bandeau'){ring(.085,.145,dessus||nomDe(STYLES,d.coiffure)==='rase'?.024:.05,C.edge,0,face);if(!dessus){R(C.edge,[0,.11,-.22],[.06,.02,-.33],.026,.02,4);R(C.edge,[0,.11,-.22],[-.03,-.02,-.32],.026,.02,4)}}
  if(kind==='bonnet'){L(C.edge,[[.09,.262,.252,0,-.002],[.16,.262,.254,0,-.005],[.27,.21,.21,0,-.01],[.34,.09,.09,0,-.01]],12);L(light(C.edge,.35),[[.075,.268,.258,0,-.002],[.135,.272,.262,0,-.002]],12);O(WHITE,0,.37,-.01,.055)}
  if(kind==='casque'){for(const s of [-1,1]){O(INK,s*.235,-.02,-.02,.04,.075,.075);O(C.edge,s*.262,-.02,-.02,.024,.052,.052)}const p=[[-.245,.04],[-.265,.2],[-.2,.32],[-.08,.392],[.08,.392],[.2,.32],[.265,.2],[.245,.04]];p.slice(1).forEach((b,i)=>R(INK,[...p[i],-.02],[...b,-.02],.024,.024,4))}
  if(kind==='barrettes')for(const y of [.1,.045])R(C.edge,around(S,y+.02,.82,.072),around(S,y-.012,1.2,.078),.017,.017,4);
  if(kind==='masque'){
   // NULL : un masque à grandes facettes, sans visage.
   const g=.03,rows=[-.2,-.11,-.02,.08,.17],pt=(y,a)=>around(S,y,a,g),tone=[0x23232e,0x2d2d3a,0x1a1a24,0x343444];
   for(let j=0;j<4;j++)for(let i=-4;i<4;i++){const a=i*.36,b=a+.36,p=pt(rows[j],a),q=pt(rows[j],b),r=pt(rows[j+1],a),s=pt(rows[j+1],b),t=tone[abs(i*3+j*5)%4];F(p,q,r,t);F(r,q,s,t)}
   // Les fentes du regard sont celles de chacun : story/costumes.js.
   F([-.05,-.14,.232],[.05,-.14,.232],[0,-.215,.26],0x3c3c4e);F([-.05,-.14,.232],[0,-.215,.26],[0,-.1,.27],0x2a2a38);F([.05,-.14,.232],[0,-.1,.27],[0,-.215,.26],0x1e1e2a);
  }
 }
 // Ce qui balance : les mèches et les nœuds, la capuche tombée dans le dos. Poids de 0 à 1.
 function mou(base,d){
  const C=tones(d),extra=typeof d.accessoire==='number'?EXTRAS[d.accessoire]:d.accessoire,top=typeof d.haut==='number'?TOPS[d.haut]:d.haut,pli=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
  if(base==='visage')return (c,p)=>p.brin?1:p.libre??(extra==='bandeau'&&c===C.edge?pli((Math.hypot(p[0]/.24,(p[1]-.02)/.28,p[2]/.25)-1.04)/.85):0);
  if(base==='veste'&&top==='capuche')return (c,[x,y,z])=>y>.45&&z<-.14?pli((-z-.14)/.22):0;
  return null;
 }
 // ── Une pièce du corps. La tête est ici, face à +z ; tout le reste est taillé dans story/corps.js.
 function piece(name,M){
  const d=M.look,C=tones(d),base=name.replace(/-?1$/,''),s=name.endsWith('-1')?-1:1;if(base!=='visage')return corps.piece(base,s,d,C);
  return (L,O,R,F)=>{
   const S=skull(d),kit={L,O,R,F};
   for(let j=1;j<S.length;j++)for(let i=0;i<RING;i++){const a=(i+.5)*TAU/RING,b=(i+1.5)*TAU/RING,p=onRing(S[j-1],a),q=onRing(S[j-1],b),r=onRing(S[j],a),t=onRing(S[j],b);F(p,q,r,C.skin);F(r,q,t,C.skin)}
   for(let i=0;i<RING;i++)F(onRing(S[0],(i+1.5)*TAU/RING),onRing(S[0],(i+.5)*TAU/RING),[0,-.235,.05],C.skin);
   for(const s of [-1,1]){O(C.skin,s*.218,-.03,-.01,.03,.058,.038);O(dark(C.skin,.8),s*.234,-.03,-.004,.014,.032,.02)}
   const n=d.adulte?1.35:1,z=frontZ(S,0,-.075);F([-.018*n,-.092,z],[.018*n,-.092,z],[0,-.082,z+.034*n],dark(C.skin,.86));F([-.018*n,-.092,z],[0,-.082,z+.034*n],[0,-.045,z+.004],C.skin);F([0,-.082,z+.034*n],[.018*n,-.092,z],[0,-.045,z+.004],light(C.skin,.12));
   if(!d.adulte)for(const s of [-1,1])painter(S,F).plate(ovalPts(s*.142,-.092,.026,.013,7),new T.Color(C.skin).lerp(new T.Color(0xff6a5a),.32).getHex(),.004);
   if(d.peint)maquillage(d.peint,painter(S,F));
   if(d.barbe){for(const s of [-1,1]){R(dark(C.hair,1),[s*.2,-.03,.04],[s*.185,-.14,.075],.026,.03,5);R(C.hair,[s*.185,-.13,.075],[s*.085,-.222,.13],.03,.036,5)}R(C.hair,[-.085,-.222,.13],[.085,-.222,.13],.036,.036,5);R(C.hair,[-.045,-.1,.2],[.045,-.1,.2],.011,.011,4)}
   hair(d,S,C,kit);headwear(d,S,C,kit);corps.COSTUMES[d.haut]?.tete?.({...kit,S,C,around});
  };
 }
 // ── Le visage mobile : regard et bouche, deux petites pièces accrochées à la tête, changées d'un bloc selon l'humeur.
 const faces=new Map(),skullWarp=M=>([x,y,z])=>[x*M.head,y*M.head,z*M.head];
 function faceGeo(M,key,fn){
  let all=faces.get(M);if(!all)faces.set(M,all=new Map());
  if(!all.has(key))all.set(key,sculpt('visage-'+faceId(M)+'-'+key,fn,{warp:skullWarp(M),facets:1,contrast:0,surface:()=>[.6,0]}).geometry);return all.get(key);
 }
 const ids=new WeakMap();let next=0;const faceId=M=>{if(!ids.has(M))ids.set(M,++next);return ids.get(M)};
 function addFace(rig,M){
  // La zone de touche (collisions.js) est celle du crâne, la même pour tous : une coiffure plus grande n'est pas plus facile à frapper.
  const k=M.head;rig.parts.visage.geometry.boundingBox=new T.Box3(new T.Vector3(-.25*k,-.235*k,-.22*k),new T.Vector3(.25*k,.3*k,.22*k));
  // Les mains contournent le corps, pas le vêtement : une poche, une capuche ou un manteau ne les repousse pas.
  const l=.32*M.shoulders*M.width;rig.parts.veste.geometry.boundingBox=new T.Box3(new T.Vector3(-l,-.2*M.torso,-.2*M.depth),new T.Vector3(l,.62*M.torso+.2*M.neck,.235*M.depth));
  if(M.look.accessoire==='masque'){rig.mood=()=>{};return rig}
  const d=M.look,look=new T.Mesh(faceGeo(M,'calme',eyes(d,'calme')),rig.skin),lips=new T.Mesh(faceGeo(M,'b-neutre',mouth(d,'neutre')),rig.skin);look.name='regard';lips.name='bouche';rig.parts.visage.add(look,lips);
  // mood(humeur, parle, cligne) : parler ouvre la bouche sans changer le regard.
  rig.mood=(m='calme',talk=false,blink=false,g=0,haut=0,coin=false)=>{const [e,b]=MOODS[m]||MOODS.calme,fixe=['joie','rire','ferme'].includes(e),E=(blink===true||blink===2)&&!fixe?'ferme':e,mi=blink===1&&!fixe?1:0,B=talk?(b==='cri'||m==='colere'?(talk==='petit'?'dents':'cri'):talk===true?'ouvert':talk):coin&&b==='sourire'?'coin':b,K=fixe||E==='ferme'?E:[E,g,mi,haut].join('/');
   if(rig.eyes!==K){rig.eyes=K;look.geometry=faceGeo(M,K,eyes(d,E,g,mi,haut))}if(rig.lips!==B){rig.lips=B;lips.geometry=faceGeo(M,'b-'+B,mouth(d,B))}};
  return rig;
 }
 const build=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{const rig=build(id,alt,M);return !M?.look?rig:(peinte(M.look)?.habille||addFace)(rig,M)};
 const signe=M=>{if(peinte(M.look))return null;const h=M.look.haut;return {uniforme:'seicho',sport:'course',capuche:'etoile'}[typeof h==='number'?TOPS[h]:h]};
 return {signe,peinte,around,surface:corps.surface,SACS,FIELDS,MOODS,LOOKS,TOPS,LOWS,SHOES,STYLES,EXTRAS,SKINS,HAIRS,EYES,PALETTES,ALLURES,fresh,clean,headwear,morphOf,tones,piece,mou,hex,dark,light,
  // Un fighter habillé : son numéro donne les gestes et les coups, la fiche donne le corps.
  person:(d,id=5)=>makeAthlete(id,false,morphOf(d))};
})();
