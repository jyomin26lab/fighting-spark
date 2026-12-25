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
  ['#ff3d9a','#ffc83a','#3c1466','#f4f1e6']];
 // Sac à dos : marine de maman, puis les couleurs de la boutique.
 const SACS=[0x26346a,0xd8402f,0x1f8f6c,0x2b2636,0xf0a21c];
 // Tenues de personnages (non proposées telles quelles) : une fiche peut porter ses propres couleurs dans « teintes ».
 const TOPS=['tee','capuche','sport','chemise','debardeur','raye','bombers','uniforme','kimono','technique','teddy','basket','rugby'];
 const LOWS=['short','pantalon','jogging','jupe','bermuda'];
 const SHOES=['basses','montantes','bottines','course','sandales'];
 const STYLES=['court','epis','ebouriffe','carre','long','queue','couettes','afro','boucle','tresses','chignon','rase','meche'];
 const EXTRAS=['rien','lunettes','rondes','casquette','bandeau','casque','barrettes','echarpe','bonnet','visiere','nageur'];
 const BUILDS=['fin','moyen','costaud','rond','elance'];
 // Champs d'une fiche de joueur : [nom, nombre de choix, valeur de départ]. L'éditeur, la vérification d'une sauvegarde et le hasard lisent cette liste.
 const FIELDS=[['corps',BUILDS.length,1],['tete',4,0],['peau',SKINS.length,1],['coiffure',STYLES.length,2],['cheveux',HAIRS.length,1],['yeux',5,0],['iris',EYES.length,0],['sourcils',4,0],
  ['taille',5,2],['jambes',5,2],['epaules',5,2],['haut',TOPS.length,1],['bas',LOWS.length,1],['chaussures',SHOES.length,0],['accessoire',EXTRAS.length,0],['palette',PALETTES.length,0],['voix',4,0],['sac',SACS.length,0]];
 const fresh=()=>Object.fromEntries([...FIELDS.map(([k,,v])=>[k,v]),['age',12]]);
 // Lecture d'une fiche venue d'un fichier : hors bornes ou d'un mauvais type, une valeur reprend celle de départ.
 function clean(d){const o=fresh();for(const [k,n] of FIELDS)if(Number.isInteger(d?.[k])&&d[k]>=0&&d[k]<n)o[k]=d[k];if([11,12,13,14].includes(d?.age))o.age=d.age;return o}

 // ── De la fiche à la morphologie du moteur.
 const FRAMES={fin:{chest:.72,shoulders:.7,waist:.75,pelvis:.79,depth:.76,limb:.72},moyen:{chest:.8,shoulders:.78,waist:.82,pelvis:.86,depth:.84,limb:.8},costaud:{chest:.95,shoulders:.96,waist:.94,pelvis:.94,depth:1,limb:1},
  rond:{chest:.96,shoulders:.84,waist:1.1,pelvis:1.06,depth:1.12,limb:.96},elance:{chest:.74,shoulders:.76,waist:.73,pelvis:.79,depth:.76,limb:.7}};
 function shape(d){
  if(d.M)return d.M;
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
  return {skin:hex(h.peau||SKINS[d.peau]),hair:hex(h.cheveux||HAIRS[d.cheveux]),iris:hex(h.iris||EYES[d.iris]),top:hex(h.haut||pal[0]),edge:hex(h.accent||pal[1]),low:hex(h.bas||pal[2]),shoe:hex(h.chaussures||pal[3])};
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
 function frontZ(S,x,y){
  let best=0;for(let j=1;j<S.length;j++)for(let i=0;i<RING;i++){
   const a0=(i+.5)*TAU/RING,a1=(i+1.5)*TAU/RING,P=[onRing(S[j-1],a0),onRing(S[j-1],a1),onRing(S[j],a0),onRing(S[j],a1)];
   for(const [a,b,e] of [[P[0],P[1],P[2]],[P[2],P[1],P[3]]]){
    const D=(b[1]-e[1])*(a[0]-e[0])+(e[0]-b[0])*(a[1]-e[1]);if(abs(D)<1e-9)continue;
    const u=((b[1]-e[1])*(x-e[0])+(e[0]-b[0])*(y-e[1]))/D,v=((e[1]-a[1])*(x-e[0])+(a[0]-e[0])*(y-e[1]))/D,w=1-u-v;
    if(u>=-1e-4&&v>=-1e-4&&w>=-1e-4)best=max(best,u*a[2]+v*b[2]+w*e[2]);
   }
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

 // ── Coiffures. line(a) : naissance des cheveux selon l'angle (0 devant, PI derrière).
 function hair(d,S,C,{L,O,R,F}){
  const hat=['casquette','bonnet','nageur'].includes(typeof d.accessoire==='number'?EXTRAS[d.accessoire]:d.accessoire),wanted=typeof d.coiffure==='number'?STYLES[d.coiffure]:d.coiffure;
  // Sous une casquette, le volume du dessus disparaît : la coiffure garde ses côtés, sa longueur et ses mèches.
  const style=hat?({epis:'court',ebouriffe:'court',meche:'court',afro:'boucle',chignon:'queue'})[wanted]||wanted:wanted,col=C.hair,shade=dark(col,.82),N=16;
  const cap=(line,grow=.026,top=.03,c=col)=>{
   if(hat){grow=min(grow,.02);top=0}
   const rings=[0,.34,.68,1].map((q,j)=>Array.from({length:N},(_,i)=>{const a=(i+.5)*TAU/N,y0=line(a>PI?TAU-a:a),y=mix(y0,.25,q);const p=around(S,y,a,j===0?grow*.5:grow+top*.3*q);return [p[0],y+(q===1?top:top*q*.4),p[2]]}));
   for(let j=1;j<4;j++)for(let i=0;i<N;i++){const l=(i+1)%N,k=(i+j)%3?c:shade;F(rings[j-1][i],rings[j-1][l],rings[j][i],k);F(rings[j][i],rings[j-1][l],rings[j][l],k)}
   const m=[0,.29+top,-.01];for(let i=0;i<N;i++)F(rings[3][i],rings[3][(i+1)%N],m,c);
  };
  const lock=(a,b,r=.04,s=.004,c=col)=>R(c,a,b,r,s,5),bend=(a,b,e,r=.05,s=.03,c=col)=>{R(c,a,b,r,mix(r,s,.4),5);R(c,b,e,mix(r,s,.4),s*.3,5)};
  const line=(front,side,back,ear=.95)=>a=>a<ear?front:a<1.9?mix(front,side,min(1,(a-ear)/.35)):mix(side,back,(a-1.9)/1.24);
  const at=(a,y,g=.02)=>around(S,y,a,g);
  // Mèches du front : [départ, pointe] en x, hauteurs et largeur.
  const bangs=list=>{for(const [x0,x1,y1,w=.038] of list){const z0=frontZ(S,x0,.17)+.012,z1=frontZ(S,clamp(x1,-.19,.19),y1)+.026;lock([x0,hat?.12:.225,z0*(hat?.96:.86)],[mix(x0,x1,.5),mix(.2,y1,.45),max(z0,z1)+.012],w*1.1,w);lock([mix(x0,x1,.5),mix(.2,y1,.45),max(z0,z1)+.012],[x1,y1,z1],w,.004)}};
  if(style==='rase'){cap(line(.15,.03,-.1),.008,.004);return}
  if(style==='court'){cap(line(.13,.0,-.12),.03,.035);bangs([[-.12,-.15,.07],[-.05,-.075,.055],[.03,.0,.07],[.1,.09,.055],[.15,.17,.075]]);for(const s of [-1,1])lock(at(s*1.45,.1,.02),[s*.232,-.06,.05],.034)}
  else if(style==='epis'){cap(line(.12,0,-.13),.026,.03);for(let i=0;i<17;i++){const a=i*2.4,r=.2*Math.sqrt(i/17),p=[r*sin(a),.27-r*.5,r*cos(a)-.02],k=1+.5*sin(i*3.1);lock(p,[p[0]*2.1,p[1]+.17-r*.32*k,p[2]*1.75-.05],.07,.004,i%3?col:shade)}for(const s of [-1,1])for(let i=0;i<3;i++)lock(at(s*(1.6+i*.5),.06-.04*i,.0),at(s*(1.75+i*.5),-.05-.05*i,.1),.055);bangs([[-.1,-.16,.075,.045],[-.02,-.05,.05,.045],[.06,.07,.075,.045],[.13,.175,.06,.04]])}
  else if(style==='ebouriffe'){cap(line(.12,-.03,-.16),.034,.04);for(let i=0;i<13;i++){const a=i*2.4+.4,r=.21*Math.sqrt((i+1)/13),p=[r*sin(a),.28-r*.55,r*cos(a)-.02];bend(p,[p[0]*1.35,p[1]+.045,p[2]*1.3],[p[0]*1.75+.03*sin(i*5),p[1]-.02+.04*cos(i*3),p[2]*1.6],.066,.034,i%4?col:shade)}for(const s of [-1,1])for(let i=0;i<3;i++)lock(at(s*(1.35+i*.6),.02,.02),at(s*(1.45+i*.6),-.13-.02*i,.055),.052);bangs([[-.13,-.185,.03,.046],[-.07,-.1,.045,.044],[0,-.02,.028,.046],[.07,.06,.05,.044],[.13,.18,.02,.046]])}
  else if(style==='carre'||style==='long'){
   cap(line(.12,-.05,-.2,1.2),.042,.034);
   for(let i=0;i<9;i++){const a=1.28+i*(TAU-2.56)/8,p=at(a>PI?a-TAU:a,.02,.03),e=at(a>PI?a-TAU:a,-.2,.05);if(style==='carre')bend(p,[e[0],-.12,e[2]],[e[0]*.94,-.27,e[2]*.94],.062,.06,i%3?col:shade);else{const b=abs(i-4)<3;bend(p,[e[0],-.2,e[2]],[e[0]*(b?.85:1.02),b?-.66+.05*sin(i*3):-.36,e[2]*(b?1.05:1)-(b?.03:0)],.066,.05,i%3?col:shade)}}
   bangs([[-.13,-.165,.015,.046],[-.075,-.09,.02,.044],[-.02,-.025,.026,.044],[.035,.035,.02,.044],[.09,.1,.026,.044],[.14,.17,.012,.046]]);
  }else if(style==='queue'||style==='couettes'||style==='tresses'||style==='chignon'){
   cap(line(.125,-.02,-.13),.026,.028);bangs(style==='chignon'?[[-.02,-.12,.05,.04],[.02,.14,.035,.05],[.08,.18,.02,.04]]:[[-.12,-.17,.02,.042],[-.05,-.08,.05,.042],[.03,.01,.04,.042],[.1,.09,.055,.042],[.14,.18,.01,.042]]);
   for(const s of [-1,1])lock(at(s*1.3,.06,.02),[s*.222,-.15,.075],.032);
   if(style==='queue'){R(C.edge,[0,.16,-.2],[0,.18,-.26],.062,.062,6);bend([0,.18,-.25],[.03,.13,-.42],[.05,-.24,-.4],.085,.07);lock([.0,.1,-.4],[-.04,-.32,-.33],.07,.006,shade)}
   if(style==='chignon'){O(col,0,.3,-.12,.115,.1,.11);R(C.edge,[0,.215,-.1],[0,.24,-.11],.085,.085,8)}
   if(style==='couettes')for(const s of [-1,1]){R(C.edge,[s*.19,.12,-.1],[s*.235,.13,-.115],.052,.052,6);bend([s*.23,.13,-.11],[s*.36,.06,-.12],[s*.35,-.28,-.07],.072,.066);lock([s*.33,.03,-.13],[s*.4,-.2,-.16],.05,.004,shade)}
   if(style==='tresses')for(const s of [-1,1])for(let i=0;i<6;i++)O(i%2?col:shade,s*(.2+.012*i),-.1-i*.085,-.06+.035*i,.05-.003*i,.056,.05);
  }else if(style==='afro'){O(col,0,.15,-.03,.33,.3,.31);cap(line(.13,-.02,-.12),.05,.05);for(let i=0;i<16;i++){const a=i*2.4,r=.3*Math.sqrt((i+2)/18);O(i%3?col:shade,r*sin(a)*1.05,.33-r*.75,r*cos(a)-.03,.115)}}
  else if(style==='boucle'){cap(line(.13,-.05,-.17),.03,.03);for(let i=hat?14:0;i<30;i++){const a=i*2.4,q=i/30,y=mix(.3,-.14,q),p=around(S,min(.24,y),((a+PI)%TAU)-PI,.05);if(p[2]>.09&&y<.07)continue;O(i%3?col:shade,p[0]*(y>.24?.6:1.03),y,p[2]*(y>.24?.6:1.03),.082)}}
  else if(style==='meche'){cap(line(.13,.03,-.09),.012,.01,shade);cap(a=>a<1.2?.13:.12,.032,.06);bangs([[-.06,-.1,.075,.05],[-.02,-.17,.02,.055],[.03,-.12,-.0,.055],[.09,.04,.06,.05],[.14,.16,.08,.04]]);for(let i=0;i<5;i++)lock([-.1+i*.05,.29,.05],[-.2+i*.055,.31+.03*sin(i*2),-.14],.06)}
 }
 function headwear(d,S,C,{L,O,R,F}){
  const kind=typeof d.accessoire==='number'?EXTRAS[d.accessoire]:d.accessoire,N=14,ring=(y0,y1,g,c,from=0,to=TAU)=>{for(let i=0;i<N;i++){const a=(i+.5)*TAU/N,b=(i+1.5)*TAU/N,m=(a+b)/2%TAU,n=m>PI?TAU-m:m;if(n<from||n>to)continue;const w=x=>x>PI?x-TAU:x,p=around(S,y0,w(a),g),q=around(S,y0,w(b),g),r=around(S,y1,w(a),g),s=around(S,y1,w(b),g);F(p,q,r,c);F(r,q,s,c);F(q,p,r,c);F(q,r,s,c)}};
  if(kind==='lunettes'||kind==='rondes'){
   const c=d.monture??(kind==='rondes'?0x8a4a26:0x20222e);for(const s of [-1,1]){const n=kind==='rondes'?9:6,p=ovalPts(s*.09,-.03,kind==='rondes'?.072:.076,kind==='rondes'?.072:.056,n,kind==='rondes'?0:.52);
    p.forEach((a,i)=>{const b=p[(i+1)%n],z=q=>frontZ(S,clamp(q[0],-.19,.19),q[1])*.5+.128;R(c,[...a,z(a)],[...b,z(b)],.0095,.0095,4)});R(c,[s*.165,-.02,.2],[s*.225,-.005,.0],.009,.009,4)}R(c,[-.02,-.02,.226],[.02,-.02,.226],.009,.009,4);
  }
  // La visière d'Ewan laisse les cheveux dehors ; le bonnet de bain de Mako porte ses lunettes au front.
  if(kind==='visiere')ring(.085,.15,.05,C.edge);
  if(kind==='nageur'){L(C.edge,[[.07,.258,.246,0,-.004],[.17,.254,.244,0,-.006],[.27,.19,.188,0,-.01],[.32,.07,.07,0,-.01]],12);L(WHITE,[[.115,.262,.25,0,-.004],[.14,.262,.25,0,-.004]],12);for(const s of [-1,1]){O(INK,s*.085,.16,.225,.066,.044,.036);O(0x4ad8f0,s*.085,.16,.242,.05,.032,.03)}}
  if(kind==='casquette'||kind==='visiere'){if(kind==='casquette'){const k=C.edge;L(k,[[.095,.262,.25,0,.004],[.19,.256,.244],[.28,.19,.185],[.325,.06,.06]],12);O(C.top,0,.328,0,.025)}for(let i=0;i<6;i++){const at=(q,r,y)=>{const a=-.95+q*.316;return [r*sin(a),y,r*cos(a)]},a=at(i,.25,.112),b=at(i+1,.25,.112),e=at(i,.43,.08),f=at(i+1,.43,.08);F(a,e,b,C.top);F(b,e,f,C.top);F(a,b,e,INK);F(b,f,e,INK)}}
  if(kind==='bandeau'){ring(.085,.145,.045,C.edge);R(C.edge,[0,.11,-.22],[.06,.02,-.33],.026,.02,4);R(C.edge,[0,.11,-.22],[-.03,-.02,-.32],.026,.02,4)}
  if(kind==='bonnet'){L(C.edge,[[.09,.262,.252,0,-.002],[.16,.262,.254,0,-.005],[.27,.21,.21,0,-.01],[.34,.09,.09,0,-.01]],12);L(light(C.edge,.35),[[.075,.268,.258,0,-.002],[.135,.272,.262,0,-.002]],12);O(WHITE,0,.37,-.01,.055)}
  if(kind==='casque'){for(const s of [-1,1]){O(INK,s*.235,-.02,-.02,.04,.075,.075);O(C.edge,s*.262,-.02,-.02,.024,.052,.052)}const p=[[-.235,.04],[-.2,.24],[-.08,.335],[.08,.335],[.2,.24],[.235,.04]];p.slice(1).forEach((b,i)=>R(INK,[...p[i],-.02],[...b,-.02],.024,.024,4))}
  if(kind==='barrettes')for(const [s,y] of [[1,.12],[1,.075]])R(C.edge,[s*.15,y+.01,.185],[s*.215,y-.015,.1],.016,.016,4);
  if(kind==='masque'){
   // NULL : un masque à grandes facettes, fendu d'une lueur violette.
   const g=.03,rows=[-.2,-.11,-.02,.08,.17],pt=(y,a)=>around(S,y,a,g),tone=[0x23232e,0x2d2d3a,0x1a1a24,0x343444];
   for(let j=0;j<4;j++)for(let i=-4;i<4;i++){const a=i*.36,b=a+.36,p=pt(rows[j],a),q=pt(rows[j],b),r=pt(rows[j+1],a),s=pt(rows[j+1],b),t=tone[abs(i*3+j*5)%4];F(p,q,r,t);F(r,q,s,t)}
   for(const s of [-1,1]){const y=-.01;R(0xb04aff,[s*.03,y-.012,.235],[s*.16,y+.03,.17],.014,.008,4)}R(0xb04aff,[.03,-.05,.236],[-.035,-.16,.215],.007,.004,4);
   F([-.05,-.14,.232],[.05,-.14,.232],[0,-.215,.26],0x3c3c4e);F([-.05,-.14,.232],[0,-.215,.26],[0,-.1,.27],0x2a2a38);F([.05,-.14,.232],[0,-.1,.27],[0,-.215,.26],0x1e1e2a);
  }
 }
 // Ce qui balance : les mèches et les nœuds, la capuche tombée dans le dos, les pans de la ceinture. Poids de 0 à 1.
 function mou(base,d){
  const C=tones(d),extra=typeof d.accessoire==='number'?EXTRAS[d.accessoire]:d.accessoire,top=typeof d.haut==='number'?TOPS[d.haut]:d.haut,doux=new Set([C.hair,dark(C.hair,.82),...extra==='bandeau'?[C.edge]:[]]),pli=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
  if(base==='visage')return (c,[x,y,z])=>doux.has(c)?pli((Math.hypot(x/.24,(y-.02)/.28,z/.25)-1.04)/.85):0;
  if(base==='veste'&&top==='capuche')return (c,[x,y,z])=>y>.45&&z<-.14?pli((-z-.14)/.22):0;
  if(base==='veste'&&top==='kimono')return (c,[x,y,z])=>c===INK&&z>.19&&y<.06?pli((.06-y)/.2):0;
  return null;
 }
 // ── Une pièce du corps. Mêmes repères que dans athletes.js : tête face à +z, membres le long de +y, main et pied vers +x.
 function piece(name,M){
  const d=M.look,C=tones(d),base=name.replace(/-?1$/,''),s=name.endsWith('-1')?-1:1,top=typeof d.haut==='number'?TOPS[d.haut]:d.haut,low=typeof d.bas==='number'?LOWS[d.bas]:d.bas,shoe=typeof d.chaussures==='number'?SHOES[d.chaussures]:d.chaussures;
  const extra=typeof d.accessoire==='number'?EXTRAS[d.accessoire]:d.accessoire,long=!['tee','debardeur','raye','basket','rugby'].includes(top),puff=['capuche','bombers','teddy','sport','blouse','technique'].includes(top),manche=top==='teddy'?CREAM:C.top;
  if(base==='visage')return (L,O,R,F)=>{
   const S=skull(d),kit={L,O,R,F};
   for(let j=1;j<S.length;j++)for(let i=0;i<RING;i++){const a=(i+.5)*TAU/RING,b=(i+1.5)*TAU/RING,p=onRing(S[j-1],a),q=onRing(S[j-1],b),r=onRing(S[j],a),t=onRing(S[j],b);F(p,q,r,C.skin);F(r,q,t,C.skin)}
   for(let i=0;i<RING;i++)F(onRing(S[0],(i+1.5)*TAU/RING),onRing(S[0],(i+.5)*TAU/RING),[0,-.235,.05],C.skin);
   for(const s of [-1,1]){O(C.skin,s*.218,-.03,-.01,.03,.058,.038);O(dark(C.skin,.8),s*.234,-.03,-.004,.014,.032,.02)}
   const n=d.adulte?1.35:1,z=frontZ(S,0,-.075);F([-.018*n,-.092,z],[.018*n,-.092,z],[0,-.082,z+.034*n],dark(C.skin,.86));F([-.018*n,-.092,z],[0,-.082,z+.034*n],[0,-.045,z+.004],C.skin);F([0,-.082,z+.034*n],[.018*n,-.092,z],[0,-.045,z+.004],light(C.skin,.12));
   if(!d.adulte)for(const s of [-1,1])painter(S,F).plate(ovalPts(s*.142,-.092,.026,.013,7),new T.Color(C.skin).lerp(new T.Color(0xff6a5a),.32).getHex(),.004);
   if(d.barbe){for(const s of [-1,1]){R(dark(C.hair,1),[s*.2,-.03,.04],[s*.185,-.14,.075],.026,.03,5);R(C.hair,[s*.185,-.13,.075],[s*.085,-.222,.13],.03,.036,5)}R(C.hair,[-.085,-.222,.13],[.085,-.222,.13],.036,.036,5);R(C.hair,[-.045,-.1,.2],[.045,-.1,.2],.011,.011,4)}
   hair(d,S,C,kit);headwear(d,S,C,kit);
  };
  if(base==='veste')return (L,O,R,F)=>{
   const t=C.top,e=C.edge,body=(c,k=1,lowY=-.035)=>L(c,[[lowY,.268*k,.204*k],[.054,.232*k,.18*k],[.194,.23*k,.18*k],[.381,.288*k,.202*k,0,.014],[.507,.325*k,.203*k,0,.018],[.62,.335,.185],[.694,.16,.142]],12);
   L(C.skin,[[.574,.13],[.827,.108,.11,0,.02]]);L(C.low,[[-.215,.17,.14],[-.15,.262,.198],[-.02,.262,.198],[.06,.23,.17]],12);
   const strip=(c,pts,w=.012)=>pts.slice(1).forEach((p,i)=>R(c,pts[i],p,w,w,4));
   if(top==='tee'||top==='raye'){body(t);if(top==='raye')for(const [y,w,z] of [[.09,.242,.19],[.24,.246,.192],[.4,.302,.214]])L(e,[[y,w,z,0,.01],[y+.055,w+.012,z+.004,0,.012]],12);L(e,[[.655,.165,.146],[.7,.15,.135]],10)}
   else if(top==='debardeur'){body(t);for(const s of [-1,1])strip(e,[[s*.2,.63,.1],[s*.22,.3,.2],[s*.25,-.09,.14]],.02);L(e,[[.655,.165,.146],[.69,.152,.137]],10)}
   else if(top==='capuche'){
    body(t,1.07);L(dark(t,.82),[[-.075,.278,.212],[-.01,.288,.22]],12);
    // Capuche tombée dans le dos, poche ventrale, cordons.
    L(t,[[.62,.2,.17,0,-.03],[.7,.215,.2,0,-.05],[.76,.17,.17,0,-.06]],10);O(t,0,.62,-.2,.2,.13,.11);O(dark(t,.7),0,.7,-.13,.13,.06,.09);
    F([-.13,.02,.21],[.13,.02,.21],[.1,.19,.215],dark(t,.86));F([-.13,.02,.21],[.1,.19,.215],[-.1,.19,.215],dark(t,.86));for(const s of [-1,1])R(e,[s*.05,.66,.155],[s*.062,.44,.235],.011,.011,4);
   }else if(top==='sport'){body(t,1.05);L(dark(t,.8),[[-.075,.275,.21],[-.01,.284,.217]],12);strip(WHITE,[[0,.67,.15],[0,.45,.232],[0,.2,.2],[0,-.1,.205]],.009);for(const s of [-1,1])strip(e,[[s*.2,.655,.12],[s*.255,.45,.17],[s*.24,.2,.13]],.022);L(e,[[.64,.18,.155],[.76,.165,.15]],10)}
   else if(top==='chemise'){body(t);F([-.1,.66,.13],[0,.5,.228],[.1,.66,.13],C.skin);for(const s of [-1,1]){R(light(t,.5),[s*.03,.71,.13],[s*.12,.6,.195],.03,.02,4);R(light(t,.5),[s*.04,.72,.11],[s*.15,.7,-.05],.034,.034,4)}strip(e,[[0,.5,.225],[0,.2,.196],[0,-.09,.2]],.008)}
   else if(top==='bombers'){body(t,1.1);L(e,[[-.08,.276,.212],[0,.29,.224]],12);L(e,[[.64,.18,.155],[.73,.17,.15]],10);F([-.05,.66,.15],[0,-.07,.22],[.05,.66,.15],WHITE);strip(e,[[-.05,.66,.155],[-.012,-.08,.226]],.011);strip(e,[[.05,.66,.155],[.012,-.08,.226]],.011)}
   else if(top==='teddy'){
    // Le blouson d'université : manches claires, bord-côtes rayés, boutons, une étoile brodée sur le cœur.
    body(t,1.1);L(e,[[-.09,.278,.214],[.01,.292,.226]],12);L(CREAM,[[-.055,.284,.219],[-.03,.288,.222]],12);L(e,[[.64,.182,.157],[.74,.17,.15]],10);L(CREAM,[[.675,.18,.157],[.7,.177,.155]],10);strip(dark(t,.7),[[0,.66,.158],[0,.4,.226],[0,-.08,.226]],.008);for(let i=0;i<4;i++)O(CREAM,.0,.56-i*.15,.218+(i&&i<3?.004:0),.017);
    const x=.14,y=.44,z=.236;for(let i=0;i<5;i++){const p=q=>[x+(q%2?.028:.062)*sin(q*PI/5),y+(q%2?.028:.062)*cos(q*PI/5),z-.02*abs(sin(q*PI/5))];F([x,y,z+.012],p(2*i),p(2*i-1),CREAM);F([x,y,z+.012],p(2*i+1),p(2*i),CREAM)}
   }
   else if(top==='basket'){
    // Le maillot de Naël : large, long, sans manches, deux bandes sur les flancs et un numéro.
    body(t,1.07,-.13);for(const s of [-1,1]){strip(e,[[s*.26,.44,.09],[s*.245,.2,.07],[s*.285,-.12,.07]],.036);strip(e,[[s*.19,.655,.1],[s*.225,.52,.18],[s*.27,.42,.12]],.016)}L(e,[[.64,.175,.15],[.68,.158,.142]],10);strip(e,[[.035,.44,.236],[.035,.2,.212]],.02);strip(e,[[.035,.44,.236],[-.045,.38,.228]],.02);
   }
   else if(top==='rugby'){
    // Le maillot de Malo : épaisses rayures cousues, col blanc boutonné.
    body(t,1.05);for(const [y,w,z] of [[-.03,.284,.217],[.17,.248,.194],[.37,.308,.222]])L(e,[[y,w,z,0,.008],[y+.095,w+(y>.1?.026:-.024),z+(y>.1?.006:-.012),0,.012]],12);F([-.06,.68,.145],[0,.46,.232],[.06,.68,.145],WHITE);for(const s of [-1,1])R(WHITE,[s*.03,.72,.13],[s*.12,.62,.185],.032,.02,4);L(WHITE,[[.65,.17,.15],[.73,.155,.14]],10);for(let i=0;i<2;i++)O(INK,0,.6-i*.07,.2+i*.018,.01);
   }
   else if(top==='uniforme'){
    // Seichō : blazer marine à passepoil, chemise claire, cravate, écusson à l'étincelle.
    body(t,1.04,-.17);F([-.075,.67,.145],[0,.32,.225],[.075,.67,.145],WHITE);F([-.022,.6,.19],[0,.34,.238],[.022,.6,.19],e);O(e,0,.6,.185,.026);
    for(const s of [-1,1]){strip(light(t,.22),[[s*.09,.68,.13],[s*.06,.5,.222],[0,.3,.226]],.021);R(WHITE,[s*.03,.72,.12],[s*.1,.65,.15],.026,.02,4)}strip(e,[[0,.3,.228],[0,-.16,.205]],.007);
    const x=.16,y=.45,z=.222;for(const [a,b] of [[0,.034],[PI/2,.026],[PI,.034],[PI*1.5,.026]]){const p=[x+sin(a)*b,y+cos(a)*b,z+.012],q=[x+sin(a+PI/4)*.009,y+cos(a+PI/4)*.009,z+.012],r=[x+sin(a-PI/4)*.009,y+cos(a-PI/4)*.009,z+.012];F([x,y,z+.02],q,p,0xffd84a);F([x,y,z+.02],p,r,0xffd84a)}
   }else if(top==='kimono'){body(t,1.05,-.2);strip(e,[[-.12,.68,.12],[.0,.46,.23],[.13,.14,.18]],.03);strip(e,[[.12,.68,.12],[0,.46,.236]],.03);L(INK,[[.0,.245,.194],[.1,.242,.192]],12);R(INK,[0,.05,.2],[-.06,-.12,.22],.026,.02,4);R(INK,[0,.05,.2],[.07,-.1,.22],.026,.02,4)}
   else if(top==='technique'){body(t,1.08,-.16);L(dark(t,.7),[[.62,.215,.19],[.74,.21,.19],[.8,.18,.17]],10);strip(e,[[-.05,.74,.18],[-.05,.45,.238],[.08,.25,.215],[.08,-.14,.206]],.01);for(const s of [-1,1])strip(e,[[s*.29,.56,.09],[s*.27,.3,.1]],.012);L(dark(t,.6),[[.1,.25,.196],[.17,.25,.196]],12)}
   else if(top==='blouse'){
    // Docteur Kanda : chemise colorée et blouse ouverte qui tombe aux genoux (bas de blouse dans les cuisses).
    body(e,.98);for(const [y,w,z] of [[.1,.236,.186],[.3,.262,.2],[.46,.315,.208]])L(0xffc23a,[[y,w,z,0,.012],[y+.05,w+.01,z+.003,0,.014]],12);
    const W=[[-.2,.29,.2],[.1,.262,.196],[.38,.31,.212],[.55,.35,.212],[.64,.34,.19],[.7,.17,.15]];
    for(let j=1;j<W.length;j++)for(let i=0;i<12;i++){const a=(i+.5)*TAU/12,b=(i+1.5)*TAU/12,m=(a+b)/2,n=min(m,TAU-m);if(n<.5)continue;const p=(r,q)=>[r[1]*sin(q),r[0],r[2]*cos(q)],A=p(W[j-1],a),B=p(W[j-1],b),D=p(W[j],a),E=p(W[j],b);F(A,B,D,t);F(D,B,E,t);F(B,A,D,dark(t,.8));F(B,D,E,dark(t,.8))}
    for(const s of [-1,1]){strip(light(t,.5),[[s*.07,.7,.15],[s*.14,.5,.22],[s*.12,.2,.2]],.024);R(0x2a6fd8,[s*.17,.44,.222],[s*.17,.51,.22],.011,.011,4)}
   }else if(top==='tablier'){body(t);L(light(t,.4),[[.655,.165,.146],[.7,.15,.135]],10);F([-.15,-.16,.215],[.15,-.16,.215],[.13,.46,.232],e);F([-.15,-.16,.215],[.13,.46,.232],[-.13,.46,.232],e);for(const s of [-1,1])strip(e,[[s*.12,.45,.23],[s*.1,.69,.1]],.014);O(0xff8a5c,0,.3,.236,.04,.036,.012)}
   if(extra==='echarpe'){L(e,[[.62,.2,.19,0,.01],[.7,.215,.21,0,.01],[.78,.17,.17,0,.01]],10);R(e,[.08,.66,.18],[.12,.3,.25],.05,.055,4)}
  };
  if(base==='bras')return (L,O,R)=>{
   L(C.skin,[[-.21,.059],[-.073,.13],[.121,.142],[.30,.134],[.654,.115],[1.067,.088]]);
   if(top==='debardeur'||top==='basket'){L(C.top,[[-.211,.064],[-.122,.137],[-.03,.146]]);return}
   if(!long){L(C.top,[[-.25,.065],[-.16,.138],[.03,.168],[.25,.168],[.44,.165],[.47,.165,.165,0,0,C.edge],[.51,.163]]);if(top==='rugby')L(C.edge,[[.12,.172],[.26,.172]]);return}
   const k=puff?1.12:1;L(manche,[[-.262,.065],[-.169,.14*k],[.03,.168*k],[.25,.162*k],[.5,.152*k],[.8,.15*k],[1.06,.142*k],[1.12,.1]]);
   if(top==='sport'||top==='technique')R(C.edge,[0,-.1,.165],[0,1.02,.152],.02,.02,4);
  };
  if(base==='avant-bras')return (L)=>{
   L(C.skin,[[-.108,.066],[.093,.1],[.332,.108,.1],[.843,.074],[1.02,.068]]);
   if(!long)return;const k=puff?1.12:1,cuff=['capuche','bombers','teddy','sport'].includes(top)?(top==='capuche'?dark(C.top,.82):C.edge):top==='chemise'||top==='uniforme'?WHITE:top==='technique'?C.edge:C.top;
   L(manche,[[-.09,.1],[-.02,.142*k],[.3,.138*k],[.62,.118*k],[.82,.108*k],[.84,.1]]);L(cuff,[[.82,.098],[.93,.096],[.95,.08]]);
  };
  if(base==='main')return (L,O,R,F)=>{
   const c=top==='technique'?0x23232e:C.skin,block=(c,x0,x1,hy,hz,taper,oy=0,oz=0)=>{
    const k=1-taper,P=(i,j,l)=>[i?x1:x0,oy+j*hy*(i?k:1),oz+l*hz*(i?k:1)],mid=[(x0+x1)/2,oy,oz],quad=(a,b,e,g)=>{const u=b.map((v,i)=>v-a[i]),w=e.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(n[0]*(a[0]-mid[0])+n[1]*(a[1]-mid[1])+n[2]*(a[2]-mid[2])<0){F(a,e,b,c);F(a,g,e,c)}else{F(a,b,e,c);F(a,e,g,c)}};
    quad(P(0,-1,-1),P(0,1,-1),P(0,1,1),P(0,-1,1));quad(P(1,-1,-1),P(1,1,-1),P(1,1,1),P(1,-1,1));quad(P(0,-1,-1),P(1,-1,-1),P(1,1,-1),P(0,1,-1));quad(P(0,-1,1),P(1,-1,1),P(1,1,1),P(0,1,1));quad(P(0,-1,-1),P(1,-1,-1),P(1,-1,1),P(0,-1,1));quad(P(0,1,-1),P(1,1,-1),P(1,1,1),P(0,1,1));
   };
   block(c,-.05,.1,.082,.06,0);block(c,.1,.21,.078,.055,.25);block(c,.0,.12,.03,.028,.3,.1,-.02);
  };
  if(base==='cuisse')return (L,O,R)=>{
   L(low==='jupe'?dark(C.low,.7):C.skin,[[.1,.16],[.358,.168],[.633,.152],[.832,.124],[1.003,.114],[1.149,.066]]);
   if(low==='short'||low==='bermuda'){const f=low==='short'?.5:.78;L(C.low,[[-.124,.142],[.12,.19],[.36,.206],[f-.05,.208],[f-.03,.212,.212,0,0,C.edge],[f,.21]]);if(low==='bermuda')for(const z of [-1,1])R(dark(C.low,.85),[0,.4,z*.2],[0,.56,z*.2],.07,.07,4)}
   else if(low==='jupe')L(C.low,[[-.13,.16],[.1,.22],[.34,.27],[.37,.274,.274,0,0,C.edge],[.42,.276]]);
   else{const k=low==='jogging'?1.08:1;L(C.low,[[-.124,.142],[.12,.184*k],[.358,.186*k],[.633,.17*k],[.9,.15*k],[1.06,.138*k],[1.1,.1]]);if(low==='jogging')R(C.edge,[0,.02,.186],[0,1.02,.15],.018,.018,4)}
   if(top==='blouse')for(const z of [1])L(C.top,[[-.1,.2,.21],[.2,.235,.24],[.62,.25,.25],[.7,.25,.25]],8);
  };
  if(base==='jambe')return (L,O,R)=>{
   const bare=low==='short'||low==='bermuda';L(bare?C.skin:low==='jupe'?dark(C.low,.7):C.low,[[-.15,.06],[-.06,.112],[.1,.124],[.311,.128,.124,-.014],[.524,.108,.108,-.014],[.846,.074],[1.02,.068]]);
   if(low==='pantalon')L(C.low,[[-.06,.126],[.2,.144],[.5,.136],[.8,.124],[.94,.126],[.95,.1]]);
   if(low==='jogging'){L(C.low,[[-.06,.134],[.2,.156],[.5,.15],[.74,.13],[.8,.1]]);L(C.edge,[[.78,.092],[.87,.09]]);R(C.edge,[0,0,.145],[0,.72,.13],.018,.018,4)}
   if(bare)L(WHITE,[[shoe==='sandales'?2:.72,.088],[.78,.09,.09,0,0,C.edge],[.82,.088],[1.03,.08]].filter(r=>r[0]<2));
   if(shoe==='montantes')L(C.shoe,[[.84,.1],[.88,.112],[1.04,.112]]);if(shoe==='bottines')L(C.shoe,[[.74,.112],[.78,.126],[1.04,.12]]);
  };
  if(base==='pied')return (L,O,R)=>{
   const c=C.shoe,sole=shoe==='course'?C.edge:shoe==='bottines'?0x3a2a22:WHITE,strap=c===WHITE?C.edge:dark(c,.7);
   if(shoe==='sandales'){L(0x8a5a34,[[-.119,.18,.1,.072],[-.085,.19,.106,.072]],10);L(C.skin,[[-.085,.165,.084,.072],[-.045,.168,.088,.07],[.03,.095,.076,0],[.104,.068,.07]]);R(c,[.12,-.03,-.09],[.12,-.03,.09],.026,.026,4);R(c,[.02,.03,-.085],[.02,.03,.085],.024,.024,4);return}
   L(sole,[[-.119,.188,.104,.074],[-.085,.212,.116,.074],[-.05,.208,.116,.074]],12);L(c,[[-.052,.2,.112,.07],[-.015,.196,.11,.068],[.025,.152,.104,.034],[.09,.108,.098],[.13,.1,.1,0,0,shoe==='basses'?C.edge:c]],12);
   if(shoe!=='bottines')for(let i=0;i<3;i++)R(strap,[.074+i*.04,.098-i*.03,-.06],[.074+i*.04,.098-i*.03,.06],.011,.011,4);
   for(const z of [-1,1])R(shoe==='course'?C.edge:strap,[-.08,.03,z*.098],[.09,-.035,z*.112],.018,.01,4);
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
  if(M.look.accessoire==='masque'){rig.mood=()=>{};return rig}
  const d=M.look,look=new T.Mesh(faceGeo(M,'calme',eyes(d,'calme')),rig.skin),lips=new T.Mesh(faceGeo(M,'b-neutre',mouth(d,'neutre')),rig.skin);look.name='regard';lips.name='bouche';rig.parts.visage.add(look,lips);
  // mood(humeur, parle, cligne) : parler ouvre la bouche sans changer le regard.
  rig.mood=(m='calme',talk=false,blink=false,g=0,haut=0,coin=false)=>{const [e,b]=MOODS[m]||MOODS.calme,fixe=['joie','rire','ferme'].includes(e),E=(blink===true||blink===2)&&!fixe?'ferme':e,mi=blink===1&&!fixe?1:0,B=talk?(b==='cri'||m==='colere'?(talk==='petit'?'dents':'cri'):talk===true?'ouvert':talk):coin&&b==='sourire'?'coin':b,K=fixe||E==='ferme'?E:[E,g,mi,haut].join('/');
   if(rig.eyes!==K){rig.eyes=K;look.geometry=faceGeo(M,K,eyes(d,E,g,mi,haut))}if(rig.lips!==B){rig.lips=B;lips.geometry=faceGeo(M,'b-'+B,mouth(d,B))}};
  return rig;
 }
 const build=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{const rig=build(id,alt,M);return M?.look?addFace(rig,M):rig};
 const signe=M=>{const h=M.look.haut;return {uniforme:'seicho',sport:'course',capuche:'etoile'}[typeof h==='number'?TOPS[h]:h]};
 return {signe,SACS,FIELDS,MOODS,LOOKS,TOPS,LOWS,SHOES,STYLES,EXTRAS,SKINS,HAIRS,EYES,PALETTES,fresh,clean,morphOf,tones,piece,mou,hex,dark,light,
  // Un fighter habillé : son numéro donne les gestes et les coups, la fiche donne le corps.
  person:(d,id=5)=>makeAthlete(id,false,morphOf(d))};
})();
