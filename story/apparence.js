'use strict';
// HISTOIRE, L'APPARENCE. Un habitant est un athlète du jeu (même squelette, mêmes gestes, mêmes effets) dont chaque pièce est peinte d'après
// une fiche courte : visage, coiffure, vêtements, couleurs. La fiche passe par la morphologie (M.look), donc le même corps sert partout :
// éditeur, exploration, dialogues, cinématiques et duels. Une fiche ne contient que des nombres : c'est elle qu'une sauvegarde garde.
const wardrobe=(()=>{
 const T=THREE,{sin,cos,PI,max,abs,sign,hypot}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k;
 const INK=0x191726,WHITE=0xfffbea;
 // ── Choix offerts par l'éditeur. L'ordre est enregistré dans les sauvegardes : on ajoute à la fin, on ne déplace rien.
 const SKINS=['#ffd9b8','#f7c09a','#eaa878','#d58a5a','#b8683b','#96502c','#74391f','#52281a'];
 const HAIRS=['#1a1722','#3a2320','#6b3a22','#a8602c','#e0a24a','#f6dc8c','#c8401f','#8a8fa0','#f1f1f4','#2a58c8','#23a08c','#e0508c','#7a46c8'];
 const EYES=['#5a3420','#2a1a16','#8a6a28','#2f8a4a','#2a7ad8','#5a5f78','#8a4ad0','#d0483a','#2f9c98','#c07a24','#8c9cb4','#86a83c','#2c4aa0','#a85a34'];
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
  ['#4a4038','#dc7462','#6c6e40','#fbe3c8'],
  // Celle d'Alessia : le jade, l'or et le plâtre.
  ['#0ea366','#ffbd28','#5a2a1c','#f4e6cc']];
 // Les sacs du joueur : sa forme (story/heros.js) et sa couleur. Le premier est celui que maman lui donne.
 const SACS=[['besace',0x52629b],['dos',0xd8402f],['dos',0x1f8f6c],['dos',0x2b2636],['dos',0xf0a21c],['besace',0x5a6b3a],['besace',0xd8604a],['cordon',0xf2dcc0],['cordon',0x2f8f9a],['cordon',0x8a5ad0]].map(([forme,teinte])=>({forme,teinte}));
 // Tenues de personnages (non proposées telles quelles) : une fiche peut porter ses propres couleurs dans « teintes ».
 const {TOPS,LOWS,SHOES,EXTRAS,nom}=corps;
 const STYLES=['court','epis','ebouriffe','carre','long','queue','couettes','afro','boucle','tresses','chignon','rase','meche','macarons'];
 const BUILDS=['fin','moyen','costaud','rond','elance'];
 // Champs d'une fiche de joueur : [nom, nombre de choix]. L'éditeur, la vérification d'une sauvegarde et le sac lisent cette liste. heros : la silhouette, 1 ou 2 (story/heros.js) ; les habitants n'ont pas ce champ.
 const FIELDS=[['peau',SKINS.length],['coiffure',STYLES.length],['cheveux',HAIRS.length],['haut',TOPS.length],['bas',LOWS.length],['chaussures',SHOES.length],['accessoire',EXTRAS.length],['palette',PALETTES.length],['voix',4],['sac',SACS.length]];
 // L'allure de départ de chaque silhouette : celle de sa planche.
 const ALLURES={1:{peau:2,coiffure:2,cheveux:2,haut:1,bas:1,chaussures:0,accessoire:0,palette:19,voix:0,sac:0},2:{peau:3,coiffure:13,cheveux:1,haut:13,bas:5,chaussures:1,accessoire:0,palette:20,voix:1,sac:0}};
 const fresh=(heros=1)=>({heros,...ALLURES[heros],age:12});
 // Lecture d'une fiche venue d'un fichier : hors bornes ou d'un mauvais type, une valeur reprend celle de départ. Une fiche d'avant les silhouettes garde ses cheveux et ses habits sur la première.
 function clean(d){const o=fresh(d?.heros===2?2:1);for(const [k,n] of FIELDS)if(Number.isInteger(d?.[k])&&d[k]>=0&&d[k]<n)o[k]=d[k];if([11,12,13,14].includes(d?.age))o.age=d.age;if([1,2,3].includes(d?.peint))o.peint=d.peint;return o}

 // ── De la fiche à la morphologie du moteur. Un corps est peint d'après une planche (story/modeles/) ou taillé dans la garde-robe commune (story/heros.js, story/tenues.js).
 const peinte=d=>d.modele?modeles[d.modele]:heros;
 const shapes=new WeakMap(),morphOf=d=>{if(!shapes.has(d))shapes.set(d,peinte(d).forme(d));return shapes.get(d)};
 const hex=v=>parseInt(String(v).replace('#',''),16),dark=(v,k=.7)=>new T.Color(v).multiplyScalar(k).getHex(),light=(v,k=.4)=>new T.Color(v).lerp(new T.Color(0xffffff),k).getHex();
 function tones(d){
  const pal=PALETTES[d.palette||0],h=d.teintes||{};
  return {skin:hex(h.peau||SKINS[d.peau]),hair:hex(h.cheveux||HAIRS[d.cheveux]),iris:hex(h.iris||EYES[d.iris||0]),top:hex(h.haut||pal[0]),edge:hex(h.accent||pal[1]),low:hex(h.bas||pal[2]),shoe:hex(h.chaussures||pal[3])};
 }

 // ── Les anneaux d'un crâne, à façade aplatie : [hauteur, demi-largeur, avant, arrière].
 const RING=14,power=(v,k)=>sign(v)*abs(v)**k;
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
 // Une expression : un regard, une bouche.
 const MOODS={calme:['calme','neutre'],joie:['calme','sourire'],content:['joie','sourire'],rire:['rire','cri'],surprise:['surprise','o'],colere:['colere','moue'],decide:['decide','neutre'],triste:['triste','moue'],inquiet:['inquiet','moue'],
  ferme:['ferme','neutre'],dort:['ferme','petit'],plisse:['plisse','neutre'],malin:['malin','malin'],doux:['doux','sourire'],fier:['decide','malin'],effort:['colere','dents'],cote:['cote','petit'],bas:['bas','petit'],peur:['surprise','dents'],fatigue:['bas','moue']};
 // ── Ce qui se porte sur la tête : lunettes, casquettes, bonnets. Les cheveux sont dans story/coiffures.js.
 function headwear(d,S,C,{L,O,R,F}){
  const kind=nom(EXTRAS,d.accessoire),N=14,ring=(y0,y1,g,c,from=0,to=TAU)=>{for(let i=0;i<N;i++){const a=(i+.5)*TAU/N,b=(i+1.5)*TAU/N,m=(a+b)/2%TAU,n=m>PI?TAU-m:m;if(n<from||n>to)continue;const w=x=>x>PI?x-TAU:x,p=around(S,y0,w(a),g),q=around(S,y0,w(b),g),r=around(S,y1,w(a),g),s=around(S,y1,w(b),g);F(p,q,r,c);F(r,q,s,c);F(q,p,r,c);F(q,r,s,c)}};
  // Sous un afro, des boucles ou des cheveux lâchés, un bandeau ne se voit que sur le front.
  const dessus=coiffures.DESSUS.has(nom(STYLES,d.coiffure)),face=dessus?1.35:TAU;
  if(kind==='lunettes'||kind==='rondes'){
   const c=d.monture??(kind==='rondes'?0x8a4a26:0x20222e);for(const s of [-1,1]){const n=kind==='rondes'?9:6,p=ovalPts(s*.09,-.03,kind==='rondes'?.072:.076,kind==='rondes'?.072:.056,n,kind==='rondes'?0:.52);
    p.forEach((a,i)=>{const b=p[(i+1)%n],z=q=>frontZ(S,clamp(q[0],-.19,.19),q[1])*.5+.128;R(c,[...a,z(a)],[...b,z(b)],.0095,.0095,4)});R(c,[s*.165,-.02,.2],[s*.225,-.005,.0],.009,.009,4)}R(c,[-.02,-.02,.226],[.02,-.02,.226],.009,.009,4);
  }
  // La visière d'Ewan laisse les cheveux dehors ; le bonnet de bain de Mako porte ses lunettes au front.
  if(kind==='visiere')ring(.085,.15,.05,C.edge,0,face);
  if(kind==='nageur'){L(C.edge,[[.07,.258,.246,0,-.004],[.17,.254,.244,0,-.006],[.27,.19,.188,0,-.01],[.32,.07,.07,0,-.01]],12);L(WHITE,[[.115,.262,.25,0,-.004],[.14,.262,.25,0,-.004]],12);for(const s of [-1,1]){O(INK,s*.085,.16,.225,.066,.044,.036);O(0x4ad8f0,s*.085,.16,.242,.05,.032,.03)}}
  if(kind==='casquette'||kind==='visiere'){if(kind==='casquette'){const k=C.edge;L(k,[[.095,.262,.25,0,.004],[.19,.256,.244],[.28,.19,.185],[.325,.06,.06]],12);O(C.top,0,.328,0,.025)}for(let i=0;i<6;i++){const at=(q,r,y)=>{const a=-.95+q*.316;return [r*sin(a),y,r*cos(a)]},a=at(i,.25,.112),b=at(i+1,.25,.112),e=at(i,.43,.08),f=at(i+1,.43,.08);F(a,e,b,C.top);F(b,e,f,C.top);F(a,b,e,INK);F(b,f,e,INK)}}
  if(kind==='bandeau'){ring(.085,.145,dessus||nom(STYLES,d.coiffure)==='rase'?.024:.05,C.edge,0,face);if(!dessus){R(C.edge,[0,.11,-.22],[.06,.02,-.33],.026,.02,4);R(C.edge,[0,.11,-.22],[-.03,-.02,-.32],.026,.02,4)}}
  if(kind==='bonnet'){L(C.edge,[[.09,.262,.252,0,-.002],[.16,.262,.254,0,-.005],[.27,.21,.21,0,-.01],[.34,.09,.09,0,-.01]],12);L(light(C.edge,.35),[[.075,.268,.258,0,-.002],[.135,.272,.262,0,-.002]],12);O(WHITE,0,.37,-.01,.055)}
  if(kind==='casque'){for(const s of [-1,1]){O(INK,s*.235,-.02,-.02,.04,.075,.075);O(C.edge,s*.262,-.02,-.02,.024,.052,.052)}const p=[[-.245,.04],[-.265,.2],[-.2,.32],[-.08,.392],[.08,.392],[.2,.32],[.265,.2],[.245,.04]];p.slice(1).forEach((b,i)=>R(INK,[...p[i],-.02],[...b,-.02],.024,.024,4))}
  if(kind==='barrettes')for(const y of [.1,.045])R(C.edge,around(S,y+.02,.82,.072),around(S,y-.012,1.2,.078),.017,.017,4);
 }
 const build=window.makeAthlete;
 window.makeAthlete=(id,alt,M)=>{const rig=build(id,alt,M);return M?.look?peinte(M.look).habille(rig,M):rig};
 return {peinte,around,SACS,FIELDS,MOODS,TOPS,LOWS,SHOES,STYLES,EXTRAS,SKINS,HAIRS,EYES,PALETTES,ALLURES,fresh,clean,headwear,morphOf,tones,hex,
  // Un fighter habillé : son numéro donne les gestes et les coups, la fiche donne le corps.
  person:(d,id=5)=>makeAthlete(id,false,morphOf(d))};
})();
