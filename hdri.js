'use strict';
// ENVIRONNEMENTS HDR, un par terrain. generer.mjs peint chacun dans un vrai fichier hdri/<nom>.hdr, que le jeu lit (hdri-data.js) ;
// si l'un d'eux manque ou est abîmé, le jeu le repeint lui-même avec la même fonction.
// top, mid, low : ciel du zénith à l'horizon. ground : sol vu par en dessous. [couleur, luminance], sans plafond à 1.
// lamps : [azimut, hauteur, largeur, épaisseur (degrés), luminance, couleur]. Azimut 0 : côté caméra ; 90 : à droite ; 180 : au fond.
const hdriSpecs={
 // Golden hour : soleil bas au fond à droite, ciel violet au-dessus, lumière dorée rasante.
 toit:{top:['#4a3c9c',.6],mid:['#a8609a',.6],low:['#ffc06a',1],ground:['#5a3c84',.45],lamps:[[152,18,16,12,18,'#ffb860'],[50,26,34,24,4,'#ffc890'],[-80,20,50,30,1,'#6a4ae0']]},
 // Cour : matin clair, lanternes chaudes.
 cour:{top:['#4a86c8',.7],mid:['#8ad0d8',.9],low:['#ffeec4',1.3],ground:['#c08a50',.5],lamps:[[-45,44,14,14,20,'#fff0c4'],[150,20,30,14,3,'#ffd9a0'],[75,14,30,20,1.6,'#ff7a4a']]},
 // Nuit suspendue : lune pêche, anneaux cyan.
 finale:{top:['#1a1658',.35],mid:['#6a3ac0',.7],low:['#f08a90',.9],ground:['#2a1f78',.5],lamps:[[140,34,18,18,14,'#ffc8a8'],[-140,14,60,6,7,'#62ecff'],[60,30,24,24,3,'#ff9ad0']]},
 // Stade de nuit : quatre mâts de projecteurs, pelouse qui renvoie du vert.
 stade:{top:['#0a1640',.18],mid:['#16306e',.35],low:['#2a5aa8',.5],ground:['#5aa862',.5],lamps:[[-38,46,11,6,46,'#f2f7ff'],[38,46,11,6,30,'#f2f7ff'],[-142,40,12,6,40,'#e4efff'],[142,40,12,6,40,'#e4efff']]},
 // Salle : rampes chaudes au plafond, parquet qui renvoie de l'orange.
 salle:{top:['#ffdca8',.5],mid:['#4a2080',.3],low:['#7a3ac0',.5],ground:['#ffbc80',.6],lamps:[[0,72,60,7,22,'#ffe6c0'],[180,64,60,6,20,'#ffd9a0'],[90,30,12,40,3.5,'#ff8a3a'],[-90,30,12,40,3.5,'#a25aff']]},
 // Chantier clandestin : tube blanc au plafond, néon rouge à gauche, bleu à droite.
 chantier:{top:['#1c2030',.2],mid:['#20243a',.2],low:['#3a3450',.3],ground:['#3a3040',.3],lamps:[[0,76,70,5,18,'#e6f0ff'],[-82,24,5,34,16,'#ff4a50'],[98,24,5,34,18,'#3a86ff'],[165,30,34,3,9,'#5ab8ff']]},
 // Ring : grille de projecteurs juste au-dessus, tout le reste dans le noir.
 ring:{top:['#fff2dc',.5],mid:['#0c0e20',.12],low:['#1a1c40',.18],ground:['#2a50d8',.45],lamps:[[0,80,80,9,34,'#fff4e2'],[-165,34,16,8,20,'#8ab4ff'],[165,34,16,8,20,'#8ab4ff']]},
 // Plage : grand soleil, océan turquoise d'un côté, sable clair en dessous.
 plage:{top:['#3a92e8',1],mid:['#7ac8f4',1.1],low:['#a8f0ec',1.2],ground:['#ffdf9a',1],lamps:[[-42,56,10,10,52,'#fff2cc'],[110,6,70,9,3.2,'#2fe0d8'],[-120,8,50,9,2.6,'#2fd0e0']]},
 // Tennis : après-midi d'été, soleil franc, court qui renvoie du vert et du bleu.
 tennis:{top:['#3a80d8',.75],mid:['#7ab8f0',.8],low:['#fff0d0',1],ground:['#4a9a72',.5],lamps:[[48,42,9,9,54,'#ffe6b4'],[-150,24,40,14,3,'#fff4dc']]},
 // Skatepark : néons roses au crépuscule.
 skate:{top:['#3a2a90',.45],mid:['#a05aa8',.6],low:['#ffb090',.9],ground:['#8a7a90',.4],lamps:[[58,18,18,12,16,'#ff9a68'],[-100,26,8,36,5,'#ff6ab8'],[150,20,40,8,8,'#7a6aff']]},
 // Patinoire : rampes froides, glace qui renvoie tout.
 glace:{top:['#c8e4ff',.45],mid:['#1c3468',.3],low:['#3a70b8',.5],ground:['#d4ecff',.95],lamps:[[0,70,70,6,24,'#f4faff'],[180,60,70,6,22,'#d8ecff'],[80,24,10,30,4,'#4a8cff']]},
 // Octogone : lumière haute et crue, éclats rouges autour.
 octogone:{top:['#fff4ea',.45],mid:['#160c14',.14],low:['#40121c',.25],ground:['#d8ccc0',.45],lamps:[[0,78,80,8,32,'#fff6ec'],[150,30,20,8,12,'#ff7a70'],[-150,30,20,8,14,'#ffe0c8']]},
 // Dojo : papier de riz éclairé, tatamis dorés.
 tatami:{top:['#5a3c24',.3],mid:['#c08a4a',.6],low:['#ffdca0',1],ground:['#c8b060',.55],lamps:[[-60,26,34,30,7,'#ffe4b4'],[130,24,30,26,7,'#ffc888'],[20,66,24,14,10,'#ffe0ac']]},
 // Roda : guirlandes chaudes dans la nuit bleue.
 roda:{top:['#122458',.3],mid:['#26468a',.4],low:['#e08a48',.7],ground:['#a07850',.45],lamps:[[-40,30,40,7,14,'#ffc06a'],[140,30,40,7,16,'#ffb050'],[95,20,10,24,5,'#4ae08a']]},
 // Piscine : verrière claire, caustiques cyan par en dessous.
 piscine:{top:['#d8f2ff',.8],mid:['#8ac8e4',.7],low:['#c8f0f8',.8],ground:['#7ae0f0',.8],lamps:[[-34,60,30,14,18,'#f6fdff'],[150,44,40,10,9,'#e0f8ff']]},
 // Parkour : soleil couché entre les tours.
 parkour:{top:['#2a2468',.4],mid:['#c05080',.6],low:['#ff8a70',1.1],ground:['#4a4060',.35],lamps:[[64,16,18,10,18,'#ff9066'],[-150,16,40,10,8,'#ffb498'],[-80,24,40,30,1,'#5a50d8']]},
 // Gymnase : verrières et lampes blanches, bois clair.
 trampo:{top:['#fff0d8',.6],mid:['#c8a888',.55],low:['#e8d0b0',.7],ground:['#d08a58',.55],lamps:[[-36,62,34,10,18,'#fff4e0'],[140,54,40,8,14,'#e4efff']]},
 // Laboratoire Omega : capsule turquoise au fond, plafonnier froid, gyrophares rouges sur les côtés.
 omega:{top:['#0c3038',.3],mid:['#0f4a50',.4],low:['#2ac8b8',.7],ground:['#0f4a52',.4],lamps:[[180,18,50,36,6,'#4affe4'],[-20,68,60,10,18,'#eafffb'],[-96,22,10,34,10,'#ff3a3a'],[96,22,10,34,7,'#ff4a3a']]},
 // Studio des menus, des portraits et des cinématiques : boîte claire devant, contre-jour orange, fond violet.
 studio:{top:['#6a5ab0',.45],mid:['#3a2a70',.4],low:['#8a5ac0',.55],ground:['#ff8a5a',.45],lamps:[[-42,44,30,24,11,'#fff0dc'],[140,30,16,30,18,'#ff9a50'],[80,10,30,40,1.8,'#5a6aff']]}};
// Lumière venue de la direction unitaire (x, y, z), en linéaire. Écrit dans out.
const hdriLight=(()=>{
 const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,ready=new WeakMap(),smooth=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
 const rgb=([hex,k])=>[1,3,5].map(i=>lin(parseInt(hex.slice(i,i+2),16)/255)*k),deg=180/Math.PI;
 return (spec,x,y,z,out)=>{
  let s=ready.get(spec);
  if(!s)ready.set(spec,s={...Object.fromEntries(['top','mid','low','ground'].map(k=>[k,rgb(spec[k])])),lamps:spec.lamps.map(([az,el,w,h,k,c])=>[az,el,w,h,rgb([c,k])])});
  const a=smooth(0,.38,y),b=smooth(.3,1,y),g=smooth(0,.3,-y),el=Math.asin(Math.max(-1,Math.min(1,y)))*deg,az=Math.atan2(x,z)*deg,flat=Math.cos(el/deg);
  for(let i=0;i<3;i++){const sky=s.low[i]+(s.mid[i]-s.low[i])*a;out[i]=y<0?s.low[i]*.6*(1-g)+s.ground[i]*g+s.low[i]*.4*(1-g)*(1-g):sky+(s.top[i]-sky)*b}
  for(const [la,le,w,h,c] of s.lamps){
   const da=((az-la+540)%360-180)*flat/w,de=(el-le)/h,q=(da*da+de*de)**2;if(q>7)continue;
   const k=Math.exp(-q);for(let i=0;i<3;i++)out[i]+=c[i]*k;
  }
  return out;
 };
})();
// Image équirectangulaire, première ligne en haut, dans le repère de Three.js.
function paintHdri(spec,w,h,put){
 const out=[0,0,0];
 for(let j=0;j<h;j++){const t=(.5-(j+.5)/h)*Math.PI,y=Math.sin(t),r=Math.cos(t);for(let i=0;i<w;i++){const p=((i+.5)/w-.5)*2*Math.PI;put((j*w+i),hdriLight(spec,Math.cos(p)*r,y,Math.sin(p)*r,out))}}
}
// Lumière reçue par une facette de normale n : moyenne pondérée de tout l'environnement, tourné de rot degrés.
function hdriOn(spec,n,rot=0){
 const sum=[0,0,0];let total=0;const c=Math.cos(rot*Math.PI/180),s=Math.sin(rot*Math.PI/180);
 for(let j=0;j<18;j++){const t=((j+.5)/18-.5)*Math.PI,y=Math.sin(t),r=Math.cos(t);for(let i=0;i<36;i++){
  const p=(i+.5)/36*2*Math.PI,x=Math.cos(p)*r,z=Math.sin(p)*r,k=Math.max(0,x*n[0]+y*n[1]+z*n[2])*r;if(!k)continue;
  const l=hdriLight(spec,x*c-z*s,y,x*s+z*c,[0,0,0]);total+=k;for(let q=0;q<3;q++)sum[q]+=l[q]*k;
 }}
 return sum.map(v=>v/total);
}
