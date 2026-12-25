'use strict';
// IMAGES PEINTES. Tout vient de art-data.js, fabriqué par assets/atelier.py à partir des originaux de Codex ImageGen (assets/MANIFESTE.md).
// Une image n'est décodée qu'à la première demande ; en attendant, sa couleur moyenne. Sans art-data.js, le jeu garde ses décors d'origine.
const art=(()=>{
 const T=THREE,D=typeof artData==='object'?artData:{},textures=new Map(),encours=new Set();
 const image=nom=>{const p=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=D[nom].src});encours.add(p);p.then(()=>encours.delete(p));return p};
 // brut : valeurs lues telles quelles (masques, matières), jamais une couleur.
 function tex(nom,{brut}={}){
  if(textures.has(nom))return textures.get(nom);const c=document.createElement('canvas'),g=c.getContext('2d'),t=new T.Texture(c);c.width=c.height=1;g.fillStyle='#'+(brut?0:D[nom].c).toString(16).padStart(6,'0');g.fillRect(0,0,1,1);
  if(!brut)t.colorSpace=T.SRGBColorSpace;t.wrapS=T.MirroredRepeatWrapping;t.anisotropy=8;t.loin=true;t.needsUpdate=true;textures.set(nom,t);
  image(nom).then(i=>{if(!i)return;t.dispose();t.image=i;t.needsUpdate=true});return t;
 }
 // Toile de fond : l'image occupe l de large, sa ligne de sol (fraction de sa hauteur) posée à l'origine. Sur les côtés elle repart en miroir,
 // en haut et en bas son bord, uni, se prolonge : la caméra n'atteint jamais une limite. suit : part du mouvement de caméra (la parallaxe).
 function toile(nom,l,{sol=0,x=0,y=0,z=-16,suit=[.35,.2],haut}={}){
  const h=l*D[nom].h/D[nom].w,H=5,geo=new T.PlaneGeometry(l*5,h*H),uv=geo.attributes.uv;geo.translate(0,h*(.5-sol),0);
  for(let i=0;i<4;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*5,.5+(uv.getY(i)-.5)*H);
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex(nom),toneMapped:false,fog:false,transparent:!!D[nom].alpha,depthWrite:!D[nom].alpha}));m.name='Panorama';if(haut)prolonge(m.material,haut,h/l);Object.assign(m.userData,{x,y,suit});m.position.set(x,y,z);return m;
 }
 // Au-dessus de l'image : son bord, lissé, puis un ciel peint vers lequel il glisse, ou la charpente d'une salle dans la couleur du lieu.
 function prolonge(m,haut,k){
  if(!D[haut])return;const c=new T.Color(D[haut].c),ciel=haut.startsWith('ciel'),r=D[haut].h/D[haut].w,L=ciel?1.7:1.1,bas={'ciel-nuit':.45,'ciel-couchant':.5}[haut]||0;
  m.onBeforeCompile=s=>{s.uniforms.uHaut={value:tex(haut)};s.uniforms.uMoyen={value:c};
   s.fragmentShader='uniform sampler2D uHaut;uniform vec3 uMoyen;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    if(vMapUv.y>.9){float d=vMapUv.y-1.;vec3 bord=vec3(0.);for(int i=0;i<8;i++)bord+=textureLod(map,vec2((float(i)+.5)*.125,.985),4.).rgb*.125;vec2 q=vec2(vMapUv.x/${L.toFixed(2)}+.2,min(.995,${bas.toFixed(2)}+max(0.,d)*${(k/L/r).toFixed(4)}));vec3 h=textureGrad(uHaut,q,dFdx(vMapUv)*.6,dFdy(vMapUv)*.6).rgb;
     diffuseColor.rgb=mix(diffuseColor.rgb,bord,smoothstep(-.1,.0,d));diffuseColor.rgb=mix(diffuseColor.rgb,${ciel?'h':'bord*mix(vec3(1.),h/uMoyen,.75)'},smoothstep(${ciel?'.0,.42':'.0,.12'},d));}`)};
  m.customProgramCacheKey=()=>'haut'+haut+k;
 }
 // Un grand tableau hors planche (jardin, ville au loin). part : la portion montrée [gauche, haut, largeur, hauteur], en fractions.
 function tableau(nom,w,h,[a,b,c,d]=[0,0,1,1]){
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv;g.translate(0,h/2,0);for(let i=0;i<4;i++)uv.setXY(i,a+uv.getX(i)*c,1-b-(1-uv.getY(i))*d);
  return new T.Mesh(g,new T.MeshBasicMaterial({map:tex(nom),alphaTest:D[nom].alpha?.5:0,fog:false}));
 }
 // Une image de la planche sur son propre plan, posée sur son bas (ou accrochée par le haut).
 function decoupe(nom,h,{haut,miroir}={}){
  const [x,y,w,H]=D.planche.z[nom],{w:W,h:K}=D.planche,g=new T.PlaneGeometry(h*w/H,h),uv=g.attributes.uv;g.translate(0,haut?-h/2:h/2,0);
  for(let i=0;i<4;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,(x+(miroir?1-u:u)*w)/W,1-(y+(1-v)*H)/K)}
  return new T.Mesh(g,new T.MeshBasicMaterial({map:tex('planche'),alphaTest:.5,toneMapped:false}));
 }
 // Premier plan : deux branches qui entrent par les coins du haut. Elles glissent plus vite que le terrain et s'effacent dès qu'un combattant s'en approche.
 function branches(nom){
  const g=new T.Group();for(const c of [-1,1]){const m=decoupe(nom,1,{haut:1,miroir:c>0});Object.assign(m.material,{alphaTest:.04,transparent:true,depthWrite:false,opacity:0});m.material.color.setScalar(.82);m.renderOrder=6;m.userData.c=c;g.add(m)}
  return Object.assign(g,{place(cam,x,y,ps){
   const H=cam.top,W=cam.right,h=H*.62;g.visible=Math.abs(cam.quaternion.y)<.02;if(!g.visible)return; // pas pendant les plans de cinéma
   for(const m of g.children){const {c}=m.userData,w=h*m.geometry.parameters.width,X=x+c*(W-w*.36)-x*.5,Y=y+H*1.03+.8;m.position.set(X,Y,5);m.scale.setScalar(h);
    const pres=ps?.some(p=>Math.abs(p.x-X)<w*.5+2.4&&p.y+2.4>Y-h-1.2);m.material.opacity+=((pres?0:1)-m.material.opacity)*.12}}});
 }
 // Bandeau publicitaire : symbole de la marque et son nom, écrit par le moteur. Des noms propres, les mêmes dans toutes les langues.
 const MARQUES=[['volt','VOLT','#fff4dc','#f0641e'],['transit','HIKARI TRANSIT','#fff4dc','#1a7f78'],['kickoff','KICKOFF','#fff4dc','#1550a8'],['mart','HIKARI MART','#fff4dc','#1f7a3c'],['league','SPARK LEAGUE','#fff4dc','#2a2a68'],['pulse','PULSE','#fff4dc','#d62f5a']];
 function bandeau(){
  const c=document.createElement('canvas'),g=c.getContext('2d'),t=new T.CanvasTexture(c);c.width=2048;c.height=96;t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;const w=c.width/MARQUES.length;
  image('planche').then(i=>{MARQUES.forEach(([id,nom,fond,encre],k)=>{const [x,y,W,H]=D.planche.z['logo-'+id],X=k*w;g.fillStyle=k%2?encre:fond;g.fillRect(X,0,w+1,96);if(k%2){g.fillStyle=fond;g.beginPath();g.roundRect(X+14,8,80,80,10);g.fill()}if(i)g.drawImage(i,x+3,y+3,W-6,H-6,X+18,12,72,72);
   g.fillStyle=k%2?fond:encre;g.font='italic 900 46px Arial, sans-serif';g.textBaseline='middle';g.fillText(nom,X+104,51,w-122)});t.needsUpdate=true});return t;
 }
 return {D,tex,toile,tableau,decoupe,bandeau,branches,image,a:nom=>!!D[nom],zone:nom=>D.planche?.z[nom],
  // Attend toutes les images demandées : écran de chargement et voile entre deux lieux.
  get libre(){return !encours.size},pret:()=>Promise.all(encours)};
})();
