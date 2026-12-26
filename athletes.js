// Pose d'armé, prise vite puis tenue jusqu'à la détente : celle de chaque smash, et celle des coups lents dont l'ombre ne disait rien
// (tests/lisibilite.cjs). Elle s'oppose au coup, écarte un membre du corps et ne ressemble à aucune autre du même athlète. s : bassin (avant, hauteur), inclinaison du buste, orientation ; h : mains ; f : pieds (0 le plus loin, 1 le plus
// proche de la caméra) ; leg : pied qui frappera, pointé de toe ; club : direction du club ; part : pièce où l'énergie se concentre (vfx.js).
const chargePoses=[
 {heavy:{s:[-.18,.9,.08,.55],h:[[.66,1.5,-.25],[-.66,1.3,.35]],f:[[.55,.119,-.2],[-.52,.119,.22]],part:'ballon'},      // Naël : le ballon armé loin derrière l'épaule
  heavyU:{s:[-.02,.72,.5,1.2],h:[[.52,.78,-.12],[.42,.62,.24]],f:[[.42,.119,-.2],[-.42,.119,.22]],part:'ballon'},      // accroupi, le ballon entre les genoux
  heavyD:{s:[-.05,1,-.16,1.1],h:[[.12,2.1,-.18],[-.12,2.34,.16]],f:[[.4,.119,-.2],[-.4,.119,.22]],part:'ballon'},      // le ballon tenu au-dessus de la tête
  special:{s:[-.24,1,-.24,.5],h:[[.7,1.7,-.25],[-.62,1.95,.36]],f:[[.55,.4,-.2],[-.42,.119,.22]]}},                   // le lancer : le pied avant levé, le ballon derrière l'oreille
 {heavy:{s:[-.2,.84,.12,.5],h:[[.12,1.2,-.14],[-.42,1.12,.36]],f:[[.55,.119,-.2],[-.55,.119,.24]],part:'main1'},       // Aya : la prise ramenée à la hanche arrière
  heavyU:{s:[0,.7,.45,1.3],h:[[.52,.62,-.2],[.44,.55,.26]],f:[[.4,.119,-.24],[-.42,.119,.24]],part:'main1'},           // les mains sous le centre de gravité adverse
  heavyD:{s:[-.08,.96,-.06,1.1],h:[[.6,1.5,-.2],[-.35,1.55,.36]],f:[[-.52,.6,-.24],[-.05,.119,.15]],leg:0,toe:.5,part:'pied-1'}, // la jambe de fauche levée derrière
  side:{s:[-.2,.98,-.18,.5],h:[[-.12,1.2,-.3],[-.72,1.15,.4]],f:[[.5,.119,-.2],[-.5,.119,.22]]},                       // les deux mains tirées à la hanche arrière
  specialF:{s:[-.34,.74,.1,.35],h:[[-.45,.72,-.3],[-1.05,.8,.4]],f:[[.78,.119,-.2],[-.5,.119,.24]]},                   // la vague : les mains traînent loin derrière, au ras du sol
  ult:{s:[-.1,1.06,-.24,1],h:[[.66,2.3,-.3],[-.72,2.15,.4]],f:[[.42,.119,-.2],[-.42,.119,.22]]}},                      // les bras ouverts vers le ciel
 {heavy:{s:[-.05,1.05,.18,1.5],h:[[.7,1.85,-.217],[-.75,1.35,.297]],f:[[.25,.119,-.142],[-.95,1,.184]],leg:1,toe:1.1,part:'pied1'},    // Téo : la jambe tirée loin derrière
  heavyU:{s:[.02,.84,.34,1.15],h:[[.55,1.3,-.217],[-.62,1.45,.297]],f:[[.12,.119,-.142],[-.66,.36,.184]],leg:1,toe:.8,part:'pied1'},   // la jambe ramassée sous le corps
  heavyD:{s:[0,.66,.4,1.2],h:[[-.4,.14,-.2],[.3,1.25,.3]],f:[[.9,.22,-.142],[-.05,.119,.184]],leg:0,toe:.2,part:'pied-1'},             // une main au sol, la jambe tendue
  ult:{s:[-.12,1.02,-.3,1.3],h:[[1.05,2.05,-.25],[-1.05,1.95,.38]],f:[[-.7,1.05,-.142],[.12,.119,.184]],leg:0,toe:1.2}},          // la volée : les bras en croix, le talon à la fesse
 {heavy:{s:[-.26,.78,.5,1.75],h:[[.05,1.05,-.4],[-.5,1.1,.4]],f:[[.58,.119,-.24],[-.72,.119,.26]],part:'bras1'},     // Malo : l'épaule en bélier, bas sur ses appuis
  heavyU:{s:[0,.7,.55,1.25],h:[[.62,.5,-.3],[.24,.46,.44]],f:[[.42,.119,-.28],[-.45,.119,.28]],part:'main1'},          // les deux bras sous la charge à soulever
  heavyD:{s:[-.05,1,-.2,1.2],h:[[.18,2.36,-.26],[-.16,2.4,.3]],f:[[.45,.119,-.24],[-.45,.119,.26]],part:'main1'},      // les deux poings levés
  special:{s:[-.16,.78,-.1,.8],h:[[.72,1.72,-.3],[.75,1.05,.42]],f:[[.8,.119,-.26],[-.8,.119,.28]]},                      // le roc : campé très bas, les avant-bras en bouclier
  specialF:{s:[-.28,.92,-.12,.9],h:[[1.15,1.5,-.35],[-1.3,1.62,.4]],f:[[.5,.119,-.24],[-.62,.119,.26]]},               // le plaquage : les bras grands ouverts
  ult:{s:[-.12,.82,.98,1.4],h:[[.85,.2,-.25],[-1.05,1.45,.4]],f:[[.28,.119,-.24],[-.95,.2,.26]]}},                     // l'avalanche : un poing au sol, prêt à démarrer
 {heavy:{s:[-.05,.82,-.1,1.75],h:[[.62,1.35,-.3],[-.72,1,.4]],f:[[.28,.119,-.12],[-.85,.62,.3]],leg:1,toe:.9,part:'pied1'},   // Yara : fente basse, la jambe enroulée derrière
  heavyU:{s:[-.04,.76,.35,.9],h:[[.52,1.3,-.25],[-.62,.5,.38]],f:[[-.68,.32,-.22],[.1,.119,.15]],leg:0,toe:.7,part:'pied-1'},
  heavyD:{s:[-.1,.64,.2,1.3],h:[[.5,1.25,-.2],[-.35,.16,.42]],f:[[-.85,.24,-.3],[.16,.119,.16]],leg:0,toe:.2,part:'pied-1'}},  // une main au sol, la jambe derrière
 {heavy:{s:[-.5,.7,-.32,.7],h:[[.85,1.3,-.2],[-.95,1.85,.36]],f:[[.95,.119,-.22],[-.62,.119,.24]],part:'bras-1'},      // Lin : assis sur la jambe arrière, l'autre tendue devant, les bras en archer
  heavyU:{s:[-.05,.6,.6,1.4],h:[[.7,.35,-.2],[-.75,1.5,.4]],f:[[.45,.119,-.22],[-.55,.119,.22]],part:'main-1'},        // accroupi, le poing au sol
  heavyD:{s:[-.02,1.08,-.1,1.2],h:[[.95,1.95,-.25],[-.95,1.95,.35]],f:[[.42,.95,-.16],[-.12,.119,.1]],leg:0,toe:-.4,part:'pied-1'}, // la grue : le genou haut, les bras écartés
  specialF:{s:[-.2,.74,.72,1.2],h:[[-.62,1.05,-.3],[-1,1.35,.4]],f:[[.4,.119,-.22],[-.9,.16,.24]]},                    // le départ : penché en avant, les bras rejetés derrière
  ult:{s:[-.22,1.08,-.2,.6],h:[[.98,1.62,-.2],[-.8,1.02,.36]],f:[[.16,.119,-.2],[-.24,.119,.22]]}},                    // le silence : debout, pieds joints, la paume tendue, le poing à la hanche
 {heavy:{s:[-.1,1,-.05,2.3],h:[[.5,1.82,-.217],[-.6,1.45,.297]],f:[[.12,.119,-.142],[-.62,.72,.24]],leg:1,toe:-.6,part:'pied1'},   // Arun : hanche ouverte, le tibia armé
  heavyU:{s:[-.02,.76,.25,1],h:[[.5,1.55,-.2],[.2,1.5,.3]],f:[[-.5,.3,-.18],[.08,.119,.15]],leg:0,toe:.5,part:'pied-1'},           // le genou ramené sous le bassin
  heavyD:{s:[-.05,.66,.3,1.2],h:[[.5,1.2,-.22],[-.4,.18,.36]],f:[[-.8,.26,-.26],[.12,.119,.15]],leg:0,toe:.1,part:'pied-1'},
  specialF:{s:[-.2,.74,.5,1.2],h:[[.62,1.7,-.25],[-.85,1.5,.38]],f:[[.45,.119,-.2],[-.7,.13,.22]]}},                     // le départ du genou : ramassé, un bras devant, l'autre tiré
 {heavy:{s:[-.24,.88,.1,1.25],h:[[.2,2.12,-.12],[-.12,.86,.32]],f:[[.55,.119,-.2],[-.55,.119,.24]],part:'main-1'},     // Mako : la mâchoire grande ouverte
  heavyU:{s:[0,.66,.5,1.25],h:[[.4,.5,-.06],[.36,.42,.1]],f:[[.36,.119,-.2],[-.36,.119,.22]],part:'main1'},            // plié comme avant un plongeon
  heavyD:{s:[-.05,.7,.3,1.2],h:[[.55,1.2,-.22],[-.5,1.2,.34]],f:[[-.8,.28,-.28],[.12,.119,.15]],leg:0,toe:.2,part:'pied-1'}},
 {heavy:{s:[-.16,1.06,-.2,.5],h:[[-.66,1.72,.05],[-.6,1.6,.15]],f:[[.5,.52,-.19],[-.32,.119,.19]],leg:0,toe:-.3,club:[-.35,.93,-.05],part:'club'}, // Ewan : le genou avant levé, le club haut derrière
  heavyU:{s:[-.12,.76,.3,.6],h:[[-.36,.95,.1],[-.24,1,.22]],f:[[.5,.119,-.19],[-.46,.119,.19]],club:[-.92,-.4,0],part:'club'},      // le club traîne derrière lui, au ras du sol
  heavyD:{s:[-.04,.8,.1,.9],h:[[.62,2.1,-.05],[.62,1.94,.3]],f:[[.56,.119,-.19],[-.52,.119,.19]],club:[-.12,1,0],part:'club'},       // le club droit au-dessus de la tête
  specialF:{s:[-.1,1,.12,.5],h:[[-.62,1.38,0],[-.48,1.36,.12]],f:[[.42,.119,-.19],[-.38,.119,.19]],club:[-1,.12,0]},                // le drive : le club à l'horizontale, loin derrière
  ult:{s:[-.16,1.05,-.22,.4],h:[[-.5,1.72,-.1],[1,2.05,.2]],f:[[.34,.119,-.19],[-.4,.119,.19]],club:[-.8,.6,0]},                    // il montre du doigt où partira la balle
  side:{s:[-.18,1.04,-.1,.4],h:[[-.5,1.62,-.05],[-.4,1.5,.1]],f:[[.46,.119,-.19],[-.36,.119,.19]],club:[-.95,.3,0]},
  up:{s:[-.08,.74,.42,.8],h:[[-.3,.92,.05],[-.2,.95,.2]],f:[[.46,.119,-.19],[-.44,.119,.19]],club:[-.95,-.3,0]},
  down:{s:[-.04,1.1,-.1,.9],h:[[-.22,2.12,-.05],[-.15,1.98,.12]],f:[[.4,.4,-.19],[-.2,.119,.19]],club:[-.5,.86,0]},
  dash:{s:[.05,.84,.62,1.2],h:[[-.5,1.12,.05],[-.4,1.1,.2]],f:[[.42,.119,-.19],[-.7,.14,.19]],club:[-1,.1,0]},
  air:{s:[0,.96,.45,1],h:[[-.3,1.2,.05],[-.2,1.15,.2]],f:[[.36,.7,-.19],[.06,.6,.19]],club:[-.9,.45,0]},
  airF:{s:[-.12,1.06,-.35,.6],h:[[.1,2.25,.05],[.1,2.1,.2]],f:[[0,.4,-.19],[-.66,.5,.19]],club:[-.6,.8,0]},
  airB:{s:[.1,1.02,.5,.9],h:[[.7,1.3,0],[.6,1.2,.15]],f:[[.55,.8,-.19],[.25,.6,.19]],club:[.95,.3,0]},
  airU:{s:[0,.88,.35,1],h:[[-.3,.85,.05],[-.2,.85,.2]],f:[[.4,.5,-.19],[-.36,.42,.19]],club:[-.85,-.5,0]}},
 {heavy:{s:[-.14,1.05,-.3,.5],h:[[.98,2,-.2],[.2,1.74,.42]],f:[[.2,.119,-.18],[-.62,.72,.24]],leg:1,toe:.9,part:'main-1'},  // Venus : le rouge aux lèvres, le miroir tendu loin devant, un talon levé
  heavyU:{s:[0,.72,.3,1],h:[[.42,.92,-.06],[.18,.84,.32]],f:[[.5,.119,-.22],[-.5,.119,.24]],part:'main-1'},            // le poudrier fermé, tout près du sol
  heavyD:{s:[-.04,.98,-.16,1.3],h:[[.22,2.3,-.22],[-.02,2.3,.26]],f:[[.58,.119,-.24],[-.56,.119,.28]],part:'main1'},   // la houppette géante soulevée à deux mains
  side:{s:[-.3,.92,-.18,.45],h:[[.55,1.6,-.25],[-1,1.25,.42]],f:[[.72,.119,-.22],[-.5,.119,.24]]},                      // le trait de rouge : le pinceau tiré loin derrière la hanche
  ult:{s:[-.05,1.1,-.22,1.1],h:[[.45,2.42,-.2],[-.95,1.72,.42]],f:[[.5,.119,-.22],[-.3,.119,.24]]}},                    // le relooking : un bras au ciel, l'autre grand ouvert
 {heavy:{part:'main1'},heavyU:{part:'main-1'},heavyD:{part:'main1'}} // Chimère-09 : ses poses sont dans chimere/gestes.js
];
// Élan des coups plus vifs, le même langage pour tous : le corps part à l'opposé du coup. Bas, il va frapper en haut ; grand, en bas ;
// tiré en arrière, devant lui ; penché, il fonce. Une entrée de chargePoses passe avant. Venus garde les siens (venus/gestes.js).
const elan={
  side:{s:[-.3,.96,-.26,.4],h:[[.12,1.5,-.25],[-.85,1.5,.4]],f:[[.62,.119,-.2],[-.42,.119,.22]]},
  up:{s:[-.04,.7,.5,1.15],h:[[.5,.5,-.22],[-.3,.45,.34]],f:[[.42,.119,-.2],[-.44,.119,.22]]},
  down:{s:[-.05,1.12,-.16,1.1],h:[[.5,2.1,-.24],[-.4,2.05,.34]],f:[[.36,.42,-.18],[-.16,.119,.18]]},
  dash:{s:[.06,.8,.72,1.3],h:[[-.45,1.05,-.32],[-.95,1.3,.42]],f:[[.42,.119,-.2],[-.72,.14,.22]]},
  air:{s:[0,.95,.55,1.2],h:[[.5,.95,-.2],[.42,.85,.28]],f:[[.36,.72,-.18],[.08,.62,.2]]},
  airF:{s:[-.12,1.05,-.42,.6],h:[[.1,2.15,-.25],[-.7,1.85,.4]],f:[[-.05,.4,-.18],[-.72,.5,.22]]},
  airB:{s:[.12,1.02,.62,.9],h:[[.85,1.2,-.22],[.7,1.05,.32]],f:[[.62,.85,-.2],[.3,.62,.2]]},
  airU:{s:[0,.86,.4,1.1],h:[[.62,.62,-.24],[-.58,.6,.36]],f:[[.4,.5,-.2],[-.36,.42,.22]]}
};
// Anatomie en facettes. Une géométrie colorée par segment mobile.
(() => {
  'use strict';
  if(typeof require==='function'&&typeof module==='object'){require('./locomotion.js');require('./attaques.js')}
  const T=THREE, V=(...xyz)=>new T.Vector3(...xyz);
  const {sin,cos,PI,max,min,abs,sqrt,round,sign}=Math, TAU=2*PI;
  const saturate=x=>max(0,min(1,x));
  const smooth=x=>{x=saturate(x);return x*x*(3-2*x)};
  const mix=(a,b,q)=>a+(b-a)*q;
  const ivory=0xffefd7, ink=0x191726, white=0xfffbea, ochre=0xff681b;
  // Une face, une valeur : couleurs de sommets, facettes franches. Rugosité et métal viennent de chaque facette (attribut surf, lumiere.js).
  const mat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true});
  // Les bras d'esprit d'Arun : lumineux, translucides, à facettes comme le corps.
  const spirit=new T.MeshStandardMaterial({color:0xff8ccb,emissive:0xd81f84,emissiveIntensity:.85,roughness:.5,flatShading:true,transparent:true,opacity:.8});
  // Le corps marque au pochoir les points où il est visible : 1 pendant qu'il frappe, 0 sinon. Les effets (encre.js, vfx.js) sautent les points à 1 :
  // celui qui frappe se découpe toujours sur son propre impact, l'adversaire reste sous l'éclat.
  const pochoir={stencilWrite:true,stencilZPass:T.ReplaceStencilOp};mat.setValues(pochoir);spirit.setValues(pochoir);
  const cache=new Map();
  // Facettes : chaque section garde au plus `facets` de ses côtés (4 = boîte, 3 = prisme). Les rayons sont agrandis
  // à mi-chemin entre polygone inscrit et circonscrit, pour garder la largeur de la silhouette.
  // Écusson brodé sur le cœur, le grand emblème du dojo dans le dos. Une grille projetée sur la veste : il en suit les facettes, le corps qui plie et les morphologies.
  // Ajouté après le relevé des pièces : ni le contact au sol, ni les gestes, ni la charge ne le connaissent.
  const SIGNES=['basket','vague','comete','sanglier','soleil','dragon','tigre','requin','lune'],DOS=new Set([1,5]);let brode;
  function ecusson(trunk,signe,M){
    const Z=signe&&typeof art==='object'&&art.zone('ecusson-'+signe);if(!Z)return;const {w:W,h:H}=art.D.planche,N=4,ray=new T.Raycaster(),pos=[],uv=[],index=[];
    const pose=(cx,cy,l,d)=>{const h=l*Z[3]/Z[2],o=pos.length/3;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
      const x=cx+d*(i/N-.5)*l,y=cy+(j/N-.5)*h;ray.set(new T.Vector3(x,y,d*2),new T.Vector3(0,0,-d));const t=ray.intersectObject(trunk)[0];if(!t){pos.length=o*3;uv.length=o*2;index.length=0;return}
      pos.push(x,y,t.point.z+d*.012);uv.push((Z[0]+Z[2]*i/N)/W,1-(Z[1]+Z[3]*(1-j/N))/H);if(i&&j){const a=o+j*(N+1)+i,b=a-1,c=a-N-1;index.push(c-1,c,a,c-1,a,b)}}};
    trunk.updateMatrixWorld();const k=M.width*M.chest;for(const x of [.13,.1,.07,.04]){pose(-x*k,.45*M.torso,.24*min(1.15,k),1);if(index.length)break}if(DOS.has(M.look?-1:SIGNES.indexOf(signe)))pose(0,.36*M.torso,.36*k,-1);if(!index.length)return;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
    const m=new T.Mesh(g,brode??=new T.MeshStandardMaterial({map:art.tex('planche'),alphaTest:.5,roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...pochoir}));m.name='ecusson';m.receiveShadow=true;trunk.add(m);
  }
  function sculpt(key,build,{warp=null,facets=.5,sides=0,contrast=1,surface=()=>[.8,0],mou=null}={}){
    if (!cache.has(key)){
      const pos=[],rgb=[],surf=[],souples=[],tint=new T.Color();
      const count=(n,low=4)=>sides||max(low,2*round(n*facets/2));
      function tri(a,b,c,col){
        // Sommets souples (mèches, capuche) : leur poids est retenu, rig.suivre les fera balancer.
        if(mou)[a,b,c].forEach((p,i)=>{const w=mou(col,p);if(w>.02)souples.push([pos.length+i*3,w])});
        if(warp){a=warp(a);b=warp(b);c=warp(c)}
        pos.push(...a,...b,...c);
        tint.set(col);
        // Décalage d'une facette à l'autre, constant d'une image à l'autre : chaque face lit sa propre valeur.
        tint.multiplyScalar(1+contrast*(.055*sin(pos.length*3.13)-.024));
        const [r,m]=surface(col);
        for(let i=0;i<3;i++){rgb.push(tint.r,tint.g,tint.b);surf.push(r,m)}
      }
      // Sections de bas en haut : altitude, rayons, décalage, couleur facultative.
      function loft(col,rows,n=10){
        let last;n=count(n);
        const k=(1+1/cos(PI/n))/2;
        rows.forEach(([y,x,z=x,cx=0,cz=0,c=col],j)=>{
          const r=Array.from({length:n},(_,i)=>[cx+k*x*sin((i+.5)*TAU/n),y,cz+k*z*cos((i+.5)*TAU/n)]);
          for(let i=0;i<n;i++){
            const l=(i+1)%n;
            if(last){
              tri(last[i],last[l],r[i],c);
              tri(r[i],last[l],r[l],c);
            } else tri([cx,y,cz],r[l],r[i],col);
            if(j===rows.length-1)tri([cx,y,cz],r[i],r[l],c);
          }
          last=r;
        });
      }
      // Peu de facettes : l'ovale devient une double pyramide (octaèdre à 4 côtés).
      function oval(c,x,y,z,w,h=w,d=w,n=9){
        loft(c,(facets<.75||sides?[-1,0,1]:[-1,-.65,0,.68,1]).map(q=>[y+q*h,w*sqrt(1-q*q),d*sqrt(1-q*q),x,z]),n);
      }
      function rod(c,a,b,r,s=r,n=6){
        n=sides||max(3,round(n*facets));
        const A=V(...a),B=V(...b),dir=B.clone().sub(A).normalize();
        const u=V(0,0,1);
        if(abs(dir.z)>.95)u.set(0,1,0);
        const v=dir.clone().cross(u).normalize();
        u.crossVectors(v,dir);
        const pt=(o,k,i)=>o.clone().addScaledVector(u,k*cos(i*TAU/n)).addScaledVector(v,k*sin(i*TAU/n)).toArray();
        for(let i=0;i<n;i++){
          const p=pt(A,r,i),q=pt(A,r,i+1),f=pt(B,s,i),g=pt(B,s,i+1);
          tri(p,q,f,c); tri(f,q,g,c); tri(a,q,p,c); tri(b,f,g,c);
        }
      }
      build(loft,oval,rod,tri,facets);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setAttribute('surf',new T.Float32BufferAttribute(surf,2));
      g.computeVertexNormals();
      if(souples.length)g.userData.souples=souples;
      cache.set(key,g);
    }
    return Object.assign(new T.Mesh(cache.get(key),mat),{castShadow:true,receiveShadow:true});
  }
  window.sculpt=sculpt;
  // Boîte à outils des corps taillés à la main (CHIMÈRE-09, Venus) : anneaux de points reliés par de grands plans. Un anneau tourne de +z vers +x, comme dans sculpt.
  window.facettes=tri=>{
   const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
   const both=(a,b,c,col,back=col)=>{tri(a,b,c,col);tri(c,b,a,back)};
   const hull=(rings,col,{cap0=true,cap1=true}={})=>{
    const at=typeof col==='function'?col:()=>col,mid=r=>r.reduce((s,p)=>s.map((v,i)=>v+p[i]/r.length),[0,0,0]);
    rings.forEach((r,j)=>{const n=r.length,q=rings[j-1];if(q)for(let i=0;i<n;i++){const l=(i+1)%n,c=at(i,j);tri(q[i],q[l],r[i],c);tri(r[i],q[l],r[l],c)}});
    if(cap0){const r=rings[0],m=mid(r);r.forEach((p,i)=>tri(m,r[(i+1)%r.length],p,at(i,0)))}
    if(cap1){const r=rings.at(-1),m=mid(r);r.forEach((p,i)=>tri(m,p,r[(i+1)%r.length],at(i,rings.length)))}
   };
   // Rectangle aux coins coupés : c de 0 (boîte) à 1 (losange).
   const plate=(y,rx,rz,cx=0,cz=0,c=.45)=>{const a=1-c;return [[-a*rx,rz],[a*rx,rz],[rx,a*rz],[rx,-a*rz],[a*rx,-rz],[-a*rx,-rz],[-rx,-a*rz],[-rx,a*rz]].map(([x,z])=>[cx+x,y,cz+z])};
   const box=(col,x,y,z,w,h,d,c=.3,top=1)=>hull([plate(y-h/2,w/2,d/2,x,z,c),plate(y+h/2,w/2*top,d/2*top,x,z,c)],col);
   // Bloc rocheux : plate-forme irrégulière, toujours la même d'une image à l'autre.
   const rock=(tone,seed,rows,c=.42)=>{
    const j=(i,k)=>.06*sin(seed*7.3+i*2.1+k*4.7);
    hull(rows.map(([y,rx,rz,cx=0,cz=0],k)=>plate(y,rx,rz,cx,cz,c).map(([x,h,z],i)=>[x+rx*j(i,k),h+(k%(rows.length-1)?.25*rx*j(i+3,k):0),z+rz*j(i+5,k)])),(i,k)=>tone[(i*3+k*5+seed)%3]);
   };
   // Trait lumineux ou filet : un prisme fin entre deux points.
   const bar=(col,a,b,r=.02,s=r)=>{
    const A=V(...a),B=V(...b),d=B.clone().sub(A).normalize(),u=abs(d.y)>.9?V(1,0,0):V(0,1,0),v=u.clone().cross(d).normalize();u.copy(d).cross(v);
    const ring=(o,k)=>[0,1,2].map(i=>o.clone().addScaledVector(v,k*cos(i*PI*2/3)).addScaledVector(u,k*sin(i*PI*2/3)).toArray());
    const p=ring(A,r),q=ring(B,s);for(let i=0;i<3;i++){const l=(i+1)%3;tri(p[i],p[l],q[i],col);tri(q[i],p[l],q[l],col)}
   };
   const path=(col,pts,r)=>pts.slice(1).forEach((p,i)=>bar(col,pts[i],p,r));
   // Éclat ou lambeau : un triangle plié, visible des deux côtés.
   const shred=(a,b,tip,col,back,fold=[0,0,.05])=>{const m=a.map((v,i)=>(v+b[i])/2+fold[i]);both(a,m,tip,col,back);both(m,b,tip,col,back)};
   // Étoile du Spark à quatre branches, bombée vers +z. s : haut, droite, bas, gauche.
   const star=(x,y,z,s,col,hot,w=.2,thick=.05)=>{
    const tip=[[0,s[0]],[s[1],0],[0,-s[2]],[-s[3],0]],k=w*min(...s),core=[x,y,z+thick];
    tip.forEach(([a,b],i)=>{const n=tip[(i+1)%4],e=[x+k*sign(a+n[0]),y+k*sign(b+n[1]),z],p=[x+a,y+b,z],q=[x+n[0],y+n[1],z];
     // Le cœur est plus clair que les pointes : chaque branche se partage à mi-longueur.
     for(const [u,v] of [[p,e],[e,q]]){const t=u===e?v:u,h=[x+(t[0]-x)*.42,y+(t[1]-y)*.42,z+thick*.7];
      const f=(a,b,c,o)=>{const nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);nz>0?tri(a,b,c,o):tri(a,c,b,o)};f(core,h,e,hot);f(h,t,e,col)}
    });
   };
   return {tri,quad,both,hull,plate,box,rock,bar,path,shred,star};
  };
  window.makeBall=id=>sculpt('ball'+id,(loft,oval,rod,tri)=>{
    if(id===8){
      // Balle alvéolée : une facette sur deux est en creux.
      const geo=new T.IcosahedronGeometry(.145,2),v=geo.attributes.position;
      for(let i=0;i<v.count;i+=3)tri(...[0,1,2].map(k=>[v.getX(i+k),v.getY(i+k),v.getZ(i+k)]),i/3%4?white:0xcfc8de);
      geo.dispose();
    }else if(id===2){
      const geo=new T.IcosahedronGeometry(.21,3),v=geo.attributes.position;
      const vertices=new T.IcosahedronGeometry(1).attributes.position;
      for(let i=0;i<v.count;i+=3){
        const pts=[0,1,2].map(k=>V().fromBufferAttribute(v,i+k));
        const mid=pts[0].clone().add(pts[1]).add(pts[2]).normalize();
        let dark=false;
        for(let j=0;j<vertices.count;j++)if(mid.dot(V().fromBufferAttribute(vertices,j))>.925)dark=true;
        tri(...pts.map(p=>p.toArray()),dark?ink:ivory);
      }
      geo.dispose();
    }else if(id===3){
      oval(ivory,0,0,0,.30,.156,.156,12);
      for(const s of [-1,1]){
        rod(0x743f26,[.15*s,0,0],[.19*s,0,0],.136,.119,12);
        rod(ink,[.12*s,0,0],[.14*s,0,0],.144,.14,12);
      }
      for(let i=-3;i<=3;i++)rod(ink,[i*.024,-.023,.149],[i*.024,.023,.149],.005);
    }else{
      loft(0xf96515,Array.from({length:15},(_,i)=>[-.21*cos(i*PI/14),.21*sin(i*PI/14)]),20);
      for(let j=0;j<4;j++){
        function at(a){
          const p=V(.209*cos(a),.209*sin(a),0);
          if(j===1)p.set(p.x,0,p.y);
          if(j>=2){
            p.z=(j===2?1:-1)*(.076+.067*sin(a)**2);
            p.normalize().multiplyScalar(.209);
          }
          return p.toArray();
        }
        for(let i=0;i<32;i+=2)rod(0x331b23,at(i*PI/16),at((i+2)*PI/16),.008,.008,5);
      }
    }
  },{surface:()=>[id===2||id===8?.42:.62,0]}); // cuir verni et balle lisse, caoutchouc grenu
  // Drapeau du trou : le fanion ondule, le mât reste planté.
  window.makeFlag=()=>{
    const root=new T.Group(),pole=sculpt('mat',(L,O,R)=>{
      R(ivory,[0,0,0],[0,2.05,0],.032,.026);O(0xffc46b,0,2.08,0,.065);
      for(let i=0;i<3;i++)R(0x2a1d52,[0,.35+i*.5,0],[0,.5+i*.5,0],.037,.037);
    });
    const cloth=sculpt('fanion',(L,O,R,F)=>{
      const at=(i,s)=>[i*.23,1.72+s*.26*(1-i/4),0];
      for(let i=0;i<4;i++)for(const [a,b,c] of [[at(i,-1),at(i+1,-1),at(i,1)],[at(i,1),at(i+1,-1),at(i+1,1)]]){const col=i===1?0x2a1d52:0xffb23e;F(a,b,c,col);F(b,a,c,col)}
    });
    root.add(pole,cloth);
    return {root,set(x,y,t,face){root.position.set(x,y,-.12);cloth.rotation.y=(face<0?PI:0)+.5*sin(t*5);cloth.scale.y=1+.06*sin(t*9)}};
  };
  // Le mégalodon se dresse à la verticale, museau en haut. L'origine est entre ses mâchoires.
  window.makeShark=()=>{
    const back=0x17315c,side=0x24508c,belly=0xf2f5ee,gum=0xff5f52,root=new T.Group();
    const add=(name,fn)=>{const m=sculpt('requin-'+name,fn,{surface:()=>[.34,0]});m.material=m.material.clone();root.add(m);return m};
    const trunk=add('corps',(L,O,R,F)=>{
      L(side,[[-8.6,.16,.2],[-7.4,.34,.42],[-5.6,.78,.86],[-3.7,1.14,1.16],[-2.2,1.25,1.2],[-1.05,1.14,1.08],[-.5,1.0,.95]],14);
      // Ventre pâle du côté de la cible, dos sombre du côté de Mako.
      L(belly,[[-6.4,.36,.5,.3],[-4.6,.74,.82,.4],[-2.6,.95,.95,.42],[-1.1,.88,.88,.36],[-.55,.8,.8,.3]],14);
      L(back,[[-7.2,.24,.34,-.16],[-4.9,.72,.72,-.34],[-2.4,.92,.86,-.46],[-.8,.82,.76,-.36]],14);
      O(gum,0,-.5,0,.86,.2,.82,12);O(ink,0,-.42,0,.62,.18,.6,10);
      const fin=(a,b,c,w,col)=>{
        const m=a.map((v,i)=>(v+b[i]+c[i])/3),o=[m[0],m[1],m[2]+w],p=[m[0],m[1],m[2]-w];
        F(a,b,o,col);F(b,c,o,col);F(c,a,o,col);F(b,a,p,col);F(c,b,p,col);F(a,c,p,col);
      };
      fin([-1.02,-1.9,0],[-2.55,-3.9,0],[-.95,-3.9,0],.2,back);
      fin([-.5,-7.5,0],[-1.9,-9.9,0],[0,-8.8,0],.16,back);fin([.2,-7.8,0],[1.2,-9.3,0],[0,-8.8,0],.14,back);
      for(const s of [-1,1]){
        fin([.35,-2.2,s*1.0],[-.1,-4.5,s*2.5],[.2,-3.4,s*.95],.2,side);
        for(let i=0;i<4;i++)R(ink,[-.35,-1.55-i*.25,s*(1.1+i*.02)],[.42,-1.65-i*.25,s*(1.05+i*.02)],.035);
      }
    });
    // Deux mâchoires articulées : museau côté dos, menton côté ventre.
    const jaw=(name,s)=>add(name,(L,O,R,F)=>{
      const col=s<0?side:belly;
      L(col,s<0?[[-.75,.6,.98,-.42],[0,.62,.94,-.5],[.75,.52,.76,-.42],[1.45,.34,.48,-.24],[1.95,.12,.16,-.1]]:
        [[-.75,.5,.9,.44],[0,.46,.8,.5],[.6,.36,.6,.46],[1.1,.14,.24,.4]],12);
      L(gum,s<0?[[-.6,.28,.8,-.12],[.3,.26,.72,-.16],[1.2,.14,.36,-.1]]:[[-.6,.26,.74,.16],[.2,.22,.6,.2],[.8,.1,.26,.28]],10);
      if(s<0)for(const k of [-1,1]){O(0x0a0f1c,-.5,.12,k*.86,.15,.17,.12);O(white,-.52,.19,k*.97,.045)}
      for(let i=0;i<9;i++){
        const a=(i-4)/4,z=a*(s<0?.72:.62),y=(s<0?1.28:.86)-a*a*(s<0?1.05:.9),x=s<0?.02:.1;
        F([x,y+.14,z-.1],[x,y+.14,z+.1],[x-s*.34,y+.02,z],white);F([x,y+.14,z+.1],[x,y-.1,z],[x-s*.34,y+.02,z],white);
        F([x,y-.1,z],[x,y+.14,z-.1],[x-s*.34,y+.02,z],white);
      }
    });
    const top=jaw('museau',-1),chin=jaw('menton',1);
    // La partie encore sous le sol ne s'affiche pas, même sous une plateforme fine.
    const cut=new T.Plane(new T.Vector3(0,1,0),0);
    for(const m of [trunk,top,chin]){m.material.clippingPlanes=[cut];m.material.side=T.DoubleSide}
    return {root,set(x,y,floor,face,open){
      cut.constant=-floor;root.position.set(x,y,-.1);root.scale.set(face,1,1);
      top.rotation.z=.75*open;chin.rotation.z=-.62*open;
    },ink(level){for(const m of [trunk,top,chin]){m.material.color.set(level?0:0xffffff);m.material.emissive.set(level===2?0xffffff:0)}}};
  };
  // ── Morphologie ─────────────────────────────────────────────────────────────────────────────────────────────
  // Multiplicateurs du gabarit d'origine (1 = inchangé). Longueurs : bras, avant-bras, cuisse, jambe, buste, cou.
  // Volumes : [proximal, distal] de chaque segment. Buste : bassin, taille, poitrine, épaules (largeur) et profondeur.
  // facets : part des côtés gardés (.34 ≈ boîtes), parts : primitive imposée à un segment (sides 3 = prisme, 4 = boîte).
  const BASE={height:1,width:1,head:1,neck:1,neckW:1,torso:1,shoulders:1,shoulderVolume:1,chest:1,depth:1,waist:1,pelvis:1,
    upper:1,fore:1,thigh:1,calf:1,upperT:[1,1],foreT:[1,1],thighT:[1,1],calfT:[1,1],hand:1,foot:1,
    // Par côté [gauche, droite] : longueur et épaisseur des bras et des jambes. Tenue : brillance. Accessoires : ballon, ceinture (0 : sans).
    armSide:[1,1],legSide:[1,1],armTSide:[1,1],legTSide:[1,1],gloss:0,ballSize:1,belt:1,
    facets:.42,contrast:1.4,asymmetry:0,lean:0,cog:0,parts:{},colors:{}};
  // Les dix familles de silhouettes, combinables entre elles puis ajustées athlète par athlète.
  const ARCHETYPES={
    balanced:{shoulders:1.08,chest:1.04,waist:.92},
    heavyweight:{height:.97,shoulders:1.35,chest:1.35,depth:1.3,waist:1.2,pelvis:1.15,neck:.45,neckW:1.4,head:.86,foreT:[1.35,1.4],upperT:[1.3,1.25],thighT:[1.35,1.25],calfT:[1.25,1.15],cog:-.05},
    giant:{height:1.12,torso:1.12,shoulders:1.3,chest:1.3,upper:1.1,fore:1.12,hand:1.45,thighT:[1.3,1.2],calfT:[1.2,1.1]},
    speedster:{chest:.86,waist:.74,depth:.85,thigh:1.08,calf:1.1,upperT:[.82,.78],foreT:[.85,.8],thighT:[1.05,.85],calfT:[1,.72],lean:.08},
    longLimbs:{torso:.94,upper:1.15,fore:1.18,thigh:1.1,calf:1.14,upperT:[.8,.75],foreT:[.82,.75],thighT:[.85,.75],calfT:[.85,.7],hand:1.2},
    compact:{height:.88,head:1.15,upper:.88,fore:.9,thigh:.84,calf:.82,hand:1.3,foot:1.25,chest:1.15,depth:1.15},
    powerArms:{shoulders:1.45,shoulderVolume:1.35,upperT:[1.35,1.3],foreT:[1.55,1.7],hand:1.45,pelvis:.85,waist:.85,thighT:[.85,.8],calfT:[.85,.75]},
    powerLegs:{chest:.86,shoulders:.92,thigh:1.06,calf:1.06,thighT:[1.4,1.2],calfT:[1.4,.9],foot:1.3,pelvis:1.05},
    acrobatic:{waist:.66,chest:.84,depth:.8,thigh:1.1,calf:1.12,upper:1.08,fore:1.1,upperT:[.78,.72],foreT:[.8,.72],thighT:[.85,.74],calfT:[.8,.66],asymmetry:.08},
    abstract:{facets:.2,shoulderVolume:1.5,head:1.1,parts:{visage:{sides:4},jambe:{sides:3},'avant-bras':{sides:3}}}
  };
  const mix2=(...list)=>Object.assign({},...list.map(k=>typeof k==='string'?ARCHETYPES[k]:k));
  // Chaque athlète : familles de départ, puis ce que son sport lui donne en propre.
  const MORPHS=[
    // Naël, basket : le plus grand du roster, envergure immense, grandes mains, buste fin, épaules hautes.
    mix2('longLimbs',{height:1.12,torso:1.06,neck:1.45,neckW:.8,head:.86,shoulders:1.12,chest:.82,depth:.74,waist:.68,pelvis:.8,hand:1.3,foot:1.25,
      upper:1.32,fore:1.36,thigh:1.24,calf:1.3,upperT:[.78,.72],foreT:[.8,.7],thighT:[.8,.72],calfT:[.8,.62]}),
    // Aya, judo : poire large et dense, dos épais, cou absent, grandes mains, bassin très large, jambes épaisses.
    mix2('heavyweight',{height:.98,head:1,neck:.3,shoulders:1.12,shoulderVolume:1,chest:1.2,depth:1.5,waist:1.4,pelvis:1.75,upperT:[1.3,1.25],foreT:[1.3,1.35],hand:1.6,
      thighT:[1.95,1.55],calfT:[1.55,1.3],thigh:.94,calf:.9,foot:1.3,cog:-.08}),
    // Téo, foot : buste léger et étroit, cuisses et mollets énormes, longues jambes, pieds trop grands.
    mix2('powerLegs','speedster',{height:1,torso:.9,chest:.74,shoulders:.84,depth:.78,waist:.66,pelvis:1.1,upperT:[.75,.7],foreT:[.75,.68],
      thigh:1.18,calf:1.2,thighT:[2,1.45],calfT:[2.1,.85],foot:1.8,head:1.08,lean:.12}),
    // Malo, rugby : bloc géant, tête petite enfoncée dans les épaules, avant-bras de pilier.
    mix2('heavyweight','giant',{height:1.2,head:.74,neck:.2,neckW:1.9,torso:1.08,shoulders:1.8,shoulderVolume:1.45,chest:1.75,depth:1.6,waist:1.55,pelvis:1.35,
      upperT:[1.8,1.7],foreT:[1.85,2],hand:1.8,thighT:[1.7,1.55],calfT:[1.6,1.35],thigh:1,calf:.98,foot:1.3,facets:.34,parts:{visage:{sides:4}}}),
    // Yara, capoeira : liane. Taille de guêpe, jambes et bras très longs et effilés, posture asymétrique.
    mix2('acrobatic',{height:1.06,neck:1.2,neckW:.75,head:.88,shoulders:.86,chest:.72,depth:.68,waist:.48,pelvis:1.02,thigh:1.28,calf:1.32,upper:1.18,fore:1.22,
      upperT:[.68,.6],foreT:[.7,.58],thighT:[.8,.62],calfT:[.75,.55],hand:1.05,foot:.95,asymmetry:.15,facets:.5}),
    // Lin, Baji quan : la montagne. Petit, torse massif, épaules énormes, avant-bras épais, jambes courtes, centre très bas.
    mix2('compact','powerArms',{height:.8,head:.95,neck:.25,neckW:1.7,torso:1.06,shoulders:2,shoulderVolume:1.7,chest:1.85,depth:1.45,waist:1.4,pelvis:1.3,
      upper:.92,fore:.96,upperT:[1.75,1.6],foreT:[2.1,2.3],hand:1.75,thigh:.72,calf:.7,thighT:[1.7,1.5],calfT:[1.55,1.35],foot:1.4,cog:-.14,facets:.3}),
    // Arun, muay-thaï : sec et anguleux, épaules développées, coudes en pointe, tibias-lames, posture haute.
    mix2('balanced','abstract',{height:1.02,shoulders:1.3,shoulderVolume:1.6,chest:1.05,depth:.8,waist:.64,pelvis:.82,upperT:[1.15,.9],foreT:[1.3,.85],
      thighT:[1.1,.9],calfT:[1.75,1.05],thigh:1.04,calf:1.1,foot:1.05,head:.92,lean:-.06,facets:.26,parts:{jambe:{sides:3},'avant-bras':{sides:3}}}),
    // Mako, nageuse : triangle inversé extrême, épaules immenses, longs bras, taille et jambes fines, grands pieds-palmes.
    mix2('speedster',{height:1.03,shoulders:1.75,shoulderVolume:1.35,chest:1.4,depth:.9,waist:.58,pelvis:.72,upper:1.2,fore:1.2,upperT:[1.2,1],foreT:[1,.85],
      thighT:[.78,.66],calfT:[.7,.52],foot:1.85,hand:1.45,head:1.02,neck:.85}),
    // Ewan, golfeur : pyramide. Petites épaules tombantes, gros ventre et bassin, jambes fines, grosse tête.
    mix2({height:1,head:1.3,neck:.6,shoulders:.85,shoulderVolume:.75,chest:.98,depth:1.4,waist:1.15,pelvis:1.3,torso:1.08,upperT:[.8,.8],foreT:[.8,.75],
      thighT:[1.55,1.05],calfT:[.85,.7],thigh:.92,calf:.96,foot:1.35,facets:.38}),
    // Venus, cosmétique : longues jambes sous un pantalon ample, taille marquée, port de tête haut. Aucune autre silhouette n'a cette traîne.
    mix2('balanced',{height:1.06,head:.94,neck:1.3,neckW:.78,torso:.98,shoulders:.92,shoulderVolume:.9,chest:.86,depth:.82,waist:.78,pelvis:.92,thigh:1.17,calf:1.17,upper:1.08,fore:1.08,
      upperT:[.78,.7],foreT:[.78,.7],thighT:[.86,.86],calfT:[.84,.95],hand:.98,foot:1.08,facets:.55,contrast:1.1,lean:-.02})
  ];
  let overrides={};const lent={}; // lent : gabarits livrés avec le jeu par SPARK STUDIO
  const stored=()=>{try{return JSON.parse(localStorage.getItem('hors-cadre-morph'))||{}}catch{return {}}};
  if(typeof document!=='undefined')overrides=stored();
  window.morphology={BASE,ARCHETYPES,MORPHS,
    get(id){return {...BASE,...MORPHS[id],...this.custom(id)}},
    lend(id,m){lent[id]=m},
    custom:id=>overrides[id]??lent[id],
    // L'éditeur enregistre ici ; null rend son gabarit d'origine à l'athlète.
    set(id,m){this.try(id,m);const all=stored();if(m)all[id]=m;else delete all[id];try{localStorage.setItem('hors-cadre-morph',JSON.stringify(all))}catch{}},
    // Essai sans enregistrer (brouillon de SPARK STUDIO).
    try(id,m){if(m)overrides[id]=m;else delete overrides[id]},stored,
    // Points du buste : bas du bassin, taille, poitrine, ligne d'épaules. Interpolation linéaire entre eux.
    girth(M,y){
      const k=[[-.2,M.pelvis],[.1,M.waist],[.42,M.chest],[.62,M.shoulders]];
      if(y<=k[0][0])return k[0][1];
      for(let i=1;i<k.length;i++)if(y<=k[i][0])return mix(k[i-1][1],k[i][1],(y-k[i-1][0])/(k[i][0]-k[i-1][0]));
      return y<=.7?mix(M.shoulders,M.neckW,(y-.62)/.08):M.neckW;
    }};
  // Sommets distincts de chaque géométrie (quelques dizaines en low poly) : le point le plus bas d'un segment est exact.
  const supports=new WeakMap();
  function supportOf(g){
    if(!supports.has(g)){
      const v=g.attributes.position,seen=new Map();
      for(let i=0;i<v.count;i++){const p=V().fromBufferAttribute(v,i);seen.set(p.toArray().map(q=>q.toFixed(3)).join(),p)}
      supports.set(g,[...seen.values()]);
    }
    return supports.get(g);
  }
  const hash=o=>{let h=0;for(const ch of JSON.stringify(o))h=Math.imul(h,31)+ch.charCodeAt(0)|0;return (h>>>0).toString(36)};
  window.makeAthlete=(id,alt=false,M=morphology.get(id))=>{
    const V9=id===9&&!M.look&&window.venusCorps,c9=V9?V9.tons(alt):null;
    // Sa discipline sur un autre corps (Histoire) : ses gestes et ses objets, sans sa coiffure ni son étoffe.
    const G9=id===9&&window.venusCorps,mains9=G9&&!V9?{objets:{}}:null;
    const basket=id===0,judo=id===1,foot=id===2,rugby=id===3,roda=id===4,lin=id===5,muay=id===6,nage=id===7,golf=id===8;
    let skin=[0xb8683b,0xf5b183,0xd58455,0xbb6a45,0x90412f,0xf2bc93,0xc77d4b,0xb87650,0xf3b48f][id];
    let hair=[0x221926,0x231b34,0x16131c,0x422329,0x3a1c24,0x12162a,0x1c1420,0x141a2c,0xc04a19][id];
    let kit=(alt?[0xffe6c6,0x2a449b,0xeef1f6,0xb52337,0x512558,0xf6d8bc,skin,0xe9eef2,0xb53a2c]:
      [0x303172,ivory,0x2147d6,0x115337,0xf5ebca,0x056378,0x1c1b22,0x1f4080,0x7a62ad])[id];
    let pants=alt?[0xaf282c,0x273375,0x1b2f8f,0x562436,0xa12348,0x173b4c,0x20308c,0x2d6fa8,0xeadbbd][id]:
      [0x28275b,0xf7dfbf,0x15151c,0x15402e,0xffad23,0x113046,0xb8121e,0x1a3468,0x41364c][id];
    let edge=[ochre,0xe51e33,alt?0x2147d6:0xc6f21a,ivory,0x10aa99,0xf7bf50,0xffc02e,0xff6657,alt?0x2b2340:0xffc46b][id];
    if(c9)({skin,hair,kit,pants,edge}=c9);
    // Couleurs choisies dans l'éditeur de morphologie (tenue principale seulement).
    const C=alt&&!M.look?{}:M.colors||{},hex=v=>parseInt(String(v).replace('#',''),16);
    if(C.skin)skin=hex(C.skin);if(C.hair)hair=hex(C.hair);if(C.kit)kit=hex(C.kit);if(C.pants)pants=hex(C.pants);if(C.edge)edge=hex(C.edge);
    if(c9)Object.assign(c9,{skin,hair,kit,pants});
    const collar=alt||judo?ink:ivory, width=M.width;
    const legK=(M.thigh+M.calf)/2,armK=(M.upper+M.fore)/2,key=hash(M);
    // Longueurs réelles des quatre segments, et limites d'un pli à 30° et d'un étirement à 3 %.
    const L1=.426*M.upper,L2=.426*M.fore,K1=.561*M.thigh,K2=.561*M.calf;
    const fold=(a,b)=>sqrt(a*a+b*b-2*a*b*cos(PI/6));
    // Les mêmes mesures pour chaque côté : un athlète peut avoir un bras ou une jambe plus longs que l'autre.
    const own=[0,1].map(i=>{const a=M.armSide[i],l=M.legSide[i];return {L1:L1*a,L2:L2*a,K1:K1*l,K2:K2*l,armK:armK*a,legK:legK*l}});
    const root=new T.Group(),body=new T.Group(),pivot=new T.Group();
    root.add(body); body.add(pivot);
    // Chaque segment passe par sa déformation : épaisseur proximale et distale, silhouette du buste, taille de la tête.
    const shape=name=>{
      const base=name.replace(/-?1$/,''),s=name.endsWith('-1')?-1:1,side=(1+M.asymmetry*s)*(/bras/.test(base)?M.armTSide:/cuisse|jambe/.test(base)?M.legTSide:[1,1])[s>0?1:0];
      // La cheville garde sa finesse (cap) : un mollet épais ne doit pas faire entrer le bas de jambe dans le sol.
      const radial=([p,d],shoulder=1,cap=9)=>([x,y,z])=>{let r=mix(p,d,saturate(y))*side*(y<0?mix(shoulder,1,smooth((y+.27)/.27)):1);r=mix(r,min(r,cap),smooth((y-.72)/.2));return [x*r,y,z*r]};
      const warp=base==='visage'?([x,y,z])=>[x*M.head,y*M.head,z*M.head]:
        base==='veste'?([x,y,z])=>{const w=morphology.girth(M,y);return [x*w*width,y<=.62?y*M.torso:.62*M.torso+(y-.62)*M.neck,z*(y>.3?M.depth:mix(M.pelvis,M.depth,saturate((y+.2)/.5)))]}:
        base==='bras'?radial(M.upperT,M.shoulderVolume):base==='avant-bras'?radial(M.foreT):
        base==='cuisse'?radial(M.thighT):base==='jambe'?radial(M.calfT,1,1):null;
      // Peau satinée, tissu mat, chaussures plus lisses, club en métal et bois verni.
      const surface=V9?V9.surface(skin):base==='club'?col=>col===0xd9d3e6||col===0xffc46b?[.28,.85]:col===ink?[.8,0]:[.36,0]:col=>[max(.12,(col===skin?.7:base==='pied'?.48:col===hair?.62:.86)-(col===skin?0:M.gloss)),0];
      // Ce qui dépasse du crâne flotte, d'autant plus que c'est loin ; la capuche et les pans de ceinture aussi. Un casque ou un bonnet, non.
      const mou=M.look?wardrobe.mou(base,M.look):base==='visage'?(c,[x,y,z])=>c===hair||c===edge&&!rugby&&!nage&&!golf?smooth((Math.hypot(x/.24,(y-.02)/.28,z/.25)-1.02)/.9):0:null;
      return {warp,surface,mou,facets:M.facets,contrast:M.contrast,sides:M.parts[base]?.sides||0};
    };
    // Un habitant de l'histoire garde le squelette et les gestes, mais chaque pièce est taillée d'après sa fiche (story/apparence.js).
    const part=(name,fn)=>{
      if(M.look)fn=wardrobe.piece(name,M)||fn;else if(V9)fn=V9.piece(name,c9);
      const m=sculpt(id+'-'+Number(alt)+'-'+name+'-'+key,fn,shape(name));
      m.name=name; pivot.add(m); return m;
    };
    const head=part('visage',(L,O,R,F,facets)=>{
      // En basse définition, les détails plus fins qu'un pixel (coutures) disparaissent et les mèches grossissent.
      const lo=facets<.6;
      const soft=judo||lin||roda||nage;
      L(skin,[[-.223,rugby?.12:soft?.058:.075,.09,0,.072],[-.153,rugby?.188:soft?.138:.163,.167,0,.028],[-.034,.215,.21],[.103,.215,.214],[.208,.16,.17],[.24,.05]],12);
      for(const s of [-1,1]){
        O(skin,s*.204,-.046,-.005,.046,.069,.043);
        if(judo||roda||lin)O(edge,s*.225,-.10,.01,.023);
        // Arcades, iris, reflets, liner.
        const arc=(c,ax,ay,az,bx,by,bz,r,k)=>R(c,[s*ax,ay,az],[s*bx,by,bz],r,k);
        arc(ink,.031,-.04,.205,.157,-.012,.151,.009,.021);
        arc(white,.038,-.039,.213,.149,-.021,.161,.013,.024);
        O(ink,s*.085,-.032,.201,.023,.026,.016);
        O(white,s*.088,-.025,.217,.006);
        const brow=lin?.025:foot?.024:.037;
        arc(hair,.017,-.004,.219,.128,brow,.184,soft?.016:.023,.017);
        arc(hair,.128,brow,.184,.182,.033,.125,.017,.004);
        if(soft)arc(ink,.133,-.006,.178,.174,.017,.143,.009,.001);
        arc(hair,.175,.094,.111,.193,-.014,.077,.034,.013);
      }
      R(skin,[0,.005,.191],[0,-.091,.232],.013,.032,5);
      R(0x55272a,[-.052,-.143,.19],[.051,foot||roda?-.12:-.137,.194],.008,.009);
      O(hair,0,.099,-.063,.239,.203,.224);
      L(hair,[[.031,.221,.214],[.155,.241,.234],[.22,.19,.211],[.258,.11,.162]]);
      if(basket){
        L(ivory,[[.05,.233,.231],[.074,.243,.233],[.131,.242,.232]],14);
        for(let i=0;i<16;i++){
          const a=i*2.399,l=.12+.08*sin(i);
          const A=[.1*sin(a),.178,.111*cos(a)],B=[.226*sin(a),.22+.073*cos(i*7),.232*cos(a)];
          const C=[.28*sin(a+.18),B[1]-l,.286*cos(a+.18)];
          R(hair,A,B,.061,.049);R(hair,B,C,.05,.031);
          if(i%5===0)R(edge,C,[C[0],C[1]-.02,C[2]],.033);
        }
      } else if(judo||lin){
        const h=lin?.19:.29;
        O(hair,-.021,h,-.153,.164,.153,.158);
        R(edge,[0,h-.107,-.121],[0,h-.071,-.149],.153);
        for(const s of [-1,1]){
          R(hair,[-.074,.193,.165],[s*.188,.084,.144],.094,.056);
          R(hair,[s*.188,.084,.144],[s*.209,lin?-.21:-.122,.087],.056,.004);
        }
      }else if(rugby){
        L(kit,[[.048,.233,.234],[.129,.239,.237],[.214,.228,.209]],14);
        for(let i=-3;i<=3;i++){
          const x=i*.071,y=.279-1.6*x*x;
          R(kit,[x,y-.04,-.191],[x,y,.109],.062);
          R(kit,[x,y,.109],[x,.066,.235-2*x*x],.062,.049);
          if(!lo)for(let j=0;j<3;j++)
            R(0xd9bb88,[x-.008,.079+j*.012,.282-j*.006-2*x*x],[x+.009,.071+j*.012,.282-j*.006-2*x*x],.0035);
        }
        for(const s of [-1,1]){
          O(kit,s*.215,.018,-.04,.081,.217,.189);
          O(0x0b382d,s*.276,-.004,-.042,.031,.087,.074);
          for(let j=-1;j<2;j++)O(ink,s*.305,-.011+j*.034,-.047,.008,.011,.014);
          R(kit,[s*.223,-.04,.043],[s*.052,-.209,.151],.036);
        }
      }else if(nage){
        // Bonnet de course : arête de requin, lunettes relevées, rayures d'ouïes.
        L(kit,[[.045,.236,.236],[.13,.246,.244],[.215,.215,.222],[.285,.14,.16],[.315,.03,.04]],14);
        L(edge,[[.04,.239,.239],[.07,.243,.242]],14);
        // L'arête part du front et se recourbe derrière la nuque.
        const crest=[[0,.28,.19],[0,.4,.02],[0,.5,-.2],[0,.52,-.36],[0,.36,-.27],[0,.12,-.25]],steel=alt?0x2d6fa8:0x3a6fb8;
        for(const s of [-1,1])crest.forEach((p,i)=>{const q=crest[(i+1)%6],m=[s*.075,.27,-.06];F(p,q,m,i>2&&i<5?edge:steel);F(q,p,m,i>2&&i<5?edge:steel)});
        for(const s of [-1,1]){
          O(ink,s*.094,.165,.213,.078,.052,.036);O(0xff8a5c,s*.096,.168,.237,.056,.034,.022);O(white,s*.076,.18,.257,.013,.009,.006);
          R(ink,[s*.16,.16,.185],[s*.243,.13,-.02],.02,.016);
          for(let i=0;i<3;i++)R(edge,[s*(.236-i*.002),.1+i*.045,-.06-i*.03],[s*(.226-i*.01),.15+i*.04,-.12-i*.03],.011);
        }
        R(ink,[-.03,.165,.235],[.03,.165,.235],.012);
        // Une canine dépasse du sourire.
        F([.026,-.137,.206],[.05,-.133,.2],[.04,-.166,.207],white);
      }else if(golf){
        // Casquette plate, rouflaquettes et barbe courte.
        for(const s of [-1,1]){
          R(hair,[s*.2,.07,.05],[s*.196,-.11,.07],.044,.05);R(hair,[s*.196,-.1,.07],[s*.1,-.215,.135],.052,.062);
          R(hair,[s*.012,-.098,.218],[s*.1,-.128,.188],.02,.013);
        }
        R(hair,[-.09,-.215,.14],[.09,-.215,.14],.062,.062);F([-.1,-.2,.19],[.1,-.2,.19],[0,-.335,.15],hair);F([.1,-.2,.19],[-.1,-.2,.1],[0,-.335,.15],hair);F([-.1,-.2,.1],[-.1,-.2,.19],[0,-.335,.15],hair);
        L(pants,[[.075,.226,.222],[.12,.262,.268,0,-.012],[.19,.275,.29,0,-.01],[.262,.2,.225,0,-.02],[.285,.06,.07,0,-.02]],12);
        L(edge,[[.062,.235,.232],[.092,.24,.237]],12);
        // Visière courte, penchée sur le regard.
        for(let i=0;i<6;i++){
          const at=(k,r,y)=>{const a=-1.02+k*.34;return [r*sin(a),y,r*cos(a)+.012]};
          const a=at(i,.232,.115),b=at(i+1,.232,.115),c=at(i,.375,.065),d=at(i+1,.375,.065);
          F(a,c,b,pants);F(b,c,d,pants);F(a,b,c,ink);F(b,d,c,ink);
        }
        for(let i=0;i<4;i++){const a=i*PI/2+.4;R(edge,[0,.29,-.02],[.17*sin(a),.258,.19*cos(a)-.02],.009)}
        O(edge,0,.293,-.02,.034);
      }else{
        if(muay){
          // Cheveux ras sur les côtés, mèches courtes ramenées vers l'avant.
          for(let i=0;i<22;i++){
            const at=i*2.4,r=.19*sqrt(i/22),X=r*sin(at),Z=r*cos(at)-.03;
            R(hair,[X,.235-r*.35,Z],[X*1.42,.375-r*.5+.02*cos(i*5),Z*1.3+.075],.062,.004,5);
          }
        }else for(let i=0;i<(roda?37:16);i+=lo?2:1){
          const a=i*2.4,r=.232*sqrt(i/37);
          O(foot&&i%3===0?0x2a3550:hair,r*sin(a),.236+.068*cos(7*i),r*cos(a)-(roda?.114:0),(roda?.142:.087)*(lo?1.3:1));
        }
        if(roda)L(edge,[[.034,.229,.226],[.117,.236,.234]]);
        if(muay){
          // Mongkhon : couronne tressée, nouée derrière la nuque.
          for(let i=0;i<14;i++){
            const at=j=>[.246*sin(j*TAU/14),.094+.012*(j%2),.244*cos(j*TAU/14)];
            R(i%2?edge:ivory,at(i),at(i+1),.036,.036);
          }
          R(edge,[0,.1,-.23],[-.04,.03,-.41],.046,.04);
          R(ivory,[-.04,.03,-.41],[-.02,-.13,-.47],.03,.044);
        }
      }
    });
    const trunk=part('veste',(L,O,R,F)=>{
      L(skin,[[.574,.154],[.827,.123,.127,0,.023]]);
      // Le volume du bassin garde les cuisses reliées pendant les grands écarts de garde.
      L(pants,[[-.202,.154,.128],[-.103,.247,.184],[.034,.213,.16]]);
      L(kit,[[-.151,.293,.202],[.054,.214,.171],[.194,.217,.17],[.381,.289,.20,0,.016],
        [.507,.333,.207,0,.022,rugby?ivory:kit],[.62,.345,.185],[.694,.155,.14,0,0,rugby?ivory:kit]],12);
      if(!rugby&&!muay&&!nage&&!golf){
        const ribbon=(c,a,b,d,r)=>{R(c,a,b,r);R(c,b,d,r)};
        ribbon(foot?edge:collar,[-.147,.668,.085],[-.115,.553,.207],[.074,.392,.216],.037);
        ribbon(foot?edge:collar,[.158,.659,.093],[.129,.54,.204],foot?[0,.452,.22]:[-.145,.256,.153],.044);
        if(basket||judo)R(edge,[-.12,.256,.173],[.157,.54,.208],.012);
        if(lin){
          ribbon(pants,[-.143,.669,.127],[.176,.471,.185],[.193,.134,.093],.044);
          for(let i=0;i<4;i++){
            const y=.245+i*.065,z=.137+i*.025;
            R(edge,[.105,y,z+.04],[.213,y,z-.035],.011);
            O(edge,.119,y,z+.035,.018);
          }
        }
        if((basket||judo)&&M.facets>=.6){
          for(let i=0;i<9;i++){
            const x=-.145+i*.033,y=.247+i*.035,z=.199+i*.006;
            R(0xc89361,[x,y,z],[x+.014,y+.016,z+.003],.0035);
          }
        }
        if(foot){
          // Empiècements croisés et écusson cousu.
          for(const s of [-1,1])R(edge,[s*.113,.677,.106],[s*.308,.612,.092],.017);
          R(edge,[.173,.485,.19],[.174,.392,.179],.047,.026,5);
          R(ivory,[.151,.452,.227],[.186,.451,.224],.009);
        }
        if(!foot){
          L(basket?ink:edge,[[-.011,.252,.203],[.114,.246,.199]]);
          O(basket?ink:edge,0,.053,.206,.063);
        }
      }
      if(muay){
        // Débardeur noir (tenue principale) ou torse nu (tenue alternative) : pectoraux et abdominaux seulement à nu.
        const shade=0x8f5230;
        if(kit===skin)for(const s of [-1,1]){
          O(skin,s*.142,.535,.139,.142,.082,.077);
          O(skin,s*.21,.66,-.02,.12,.06,.1);
          for(let i=0;i<3;i++)O(skin,s*.062,.2+i*.082,.164+i*.012,.058,.038,.026);
          R(shade,[s*.03,.447,.213],[s*.25,.487,.152],.008);
        }
        if(kit===skin)R(shade,[0,.15,.188],[0,.62,.2],.008);
        L(pants,[[-.215,.262,.196],[-.1,.274,.213],[.03,.262,.207]],12);
        L(edge,[[.0,.27,.213],[.05,.265,.21,0,0,ivory],[.075,.262,.207,0,0,edge],[.137,.246,.195]],12);
        return;
      }
      if(nage){
        // Combinaison intégrale à contre-ombre : dos marine, plastron pâle, trois ouïes corail.
        const pale=alt?0x2d6fa8:0xdfe8ec;
        L(pale,[[-.12,.17,.13,0,.085],[.06,.15,.12,0,.065],[.2,.155,.12,0,.066],[.39,.215,.125,0,.092],[.53,.205,.115,0,.098],[.61,.12,.07,0,.09]],12);
        for(const s of [-1,1]){
          for(let i=0;i<3;i++)R(edge,[s*(.255+i*.02),.25+i*.075,.12],[s*(.272+i*.024),.31+i*.075,-.06],.0135);
          R(edge,[s*.12,.69,.12],[s*.2,.45,.2],.011);R(edge,[s*.2,.45,.2],[s*.165,-.1,.2],.011);
        }
        return;
      }
      if(golf){
        // Gilet à losanges, col de chemise ouvert et ceinture.
        const rows=[[.054,.214,.171,0],[.194,.217,.17,0],[.381,.289,.2,.016],[.507,.333,.207,.022],[.62,.345,.185,0]];
        const skinOf=(x,y,s)=>{
          const i=max(0,min(3,rows.findIndex(r=>r[0]>y)-1)),a=rows[i],b=rows[i+1],q=(y-a[0])/(b[0]-a[0]);
          return [x,y,mix(a[3],b[3],q)+s*(mix(a[2],b[2],q)*sqrt(max(.05,1-(x/mix(a[1],b[1],q))**2))+.008)];
        };
        for(const s of [-1,1])for(let row=0;row<3;row++)for(let col=-1;col<2;col++){
          const w=.062+.008*row,X=col*(.105+.018*row),Y=.15+row*.155,c=(row+col)%2?edge:ivory;
          if(s>0&&row===2&&!col)continue;
          const [a,b,d,e]=[[X,Y+.085],[X+w,Y],[X,Y-.085],[X-w,Y]].map(([x,y])=>skinOf(x,y,s)),m=skinOf(X,Y,s);m[2]+=s*.012;
          for(const [p,q] of [[a,b],[b,d],[d,e],[e,a]])s>0?F(q,p,m,c):F(p,q,m,c);
        }
        F([-.1,.665,.11],[0,.44,.244],[.1,.665,.11],ivory);F([-.04,.69,.13],[0,.53,.245],[.04,.69,.13],skin);
        for(const s of [-1,1]){
          const a=[s*.03,.715,.13],b=[s*.17,.675,.09],c=[s*.1,.565,.225];s>0?F(a,c,b,white):F(a,b,c,white);
          R(white,[s*.02,.72,.12],[s*.15,.715,-.04],.036,.04);R(edge,[s*.105,.655,.115],[0,.43,.25],.014);
        }
        L(ink,[[-.015,.232,.188],[.045,.228,.184]],12);O(edge,0,.015,.19,.045,.036,.02);
        return;
      }
      for(const s of [-1,1])R(edge,[s*.223,.114,0],[s*.287,.44,.014],.014);
    });
    const tails=[0,1].map(i=>part('ceinture'+i,(L,O,R)=>{
      if(foot||rugby||lin||muay||nage||golf)return;
      const c=basket?kit:edge;
      R(c,[0,0,0],[-.249,-.063,0],.046,.04,4);
      R(c,[-.249,-.063,0],[-.411,-.18,.042],.04,.032,4);
      R(basket?ochre:ivory,[-.398,-.17,.041],[-.418,-.184,.044],.033,.033,4);
    }));

    const sides=[-1,1].map(s=>{
      const covered=judo||lin||roda||nage, cuff=basket&&s<0;
      const armCol=(judo||lin)?kit:cuff?pants:skin;
      // Les segments sont modelés du proximal (y=0) au distal (y=1).
      const upper=part('bras'+s,(L,O,R)=>{
        L(armCol,[[-.21,.059],[-.073,.134],[.121,.151],[.30,.142],[.46,.112],[.654,.123],[.845,.092],[1.067,.084]]);
        if(nage){
          // Épaules de nageuse, bras nus.
          L(skin,[[-.2,.08],[-.05,.158],[.14,.172],[.32,.152],[.48,.118]]);
          L(kit,[[-.235,.07],[-.13,.158],[-.02,.176],[.05,.176,.176,0,0,edge],[.075,.17]]);
        }else if(golf){
          // Chemise aux manches retroussées.
          L(ivory,[[-.25,.07],[-.15,.142],[.03,.168],[.3,.165],[.62,.158],[.8,.168],[.9,.17,.17,0,0,white],[.98,.16]]);
        }else if(!basket&&!roda&&!muay){
          L(kit,[[-.268,.065],[-.169,.138],[.015,.17],[.209,.177],[.452,.169],[.505,.174,.174,0,0,edge],
            ...((judo||lin)?[[.746,.164],[.976,.179],[1.067,.171],[1.102,.165,.165,0,0,lin?edge:kit]]:[])]);
          if(foot||rugby)R(edge,[0,-.077,.147],[0,.452,.155],.022);
        } else if(basket){
          L(kit,[[-.211,.064],[-.122,.141],[-.021,.151],[.029,.154,.154,0,0,edge]]);
        } else{
          L(edge,[[.254,.147],[.333,.147]]);
          // Prajioud : le brassard et son pan de tissu.
          if(muay){R(ivory,[0,.3,.142],[.02,.47,.17],.03,.034);R(edge,[0,.3,-.142],[-.02,.47,-.17],.03,.034)}
        }
      });
      const lower=part('avant-bras'+s,(L,O,R)=>{
        L(armCol,[[-.108,.066],[.093,.101],[.332,.115,.104],[.491,.096],[.843,.071],[1.02,.067]]);
        if(judo||lin)L(kit,[[-.034,.169],[.216,.164],[.568,.141],[.69,.154],
          [.729,.158,.158,0,0,lin?edge:kit],[.788,.146]]);
        if(muay)L(ivory,[[.46,.104],[.53,.102,.102,0,0,edge],[.58,.1],[.66,.095,.095,0,0,edge],[.71,.092],[.97,.088]]);
        else if(golf)L(s<0?white:edge,[[.84,.085],[.87,.09],[.95,.084]]);
        else if(!judo&&!nage)L(cuff?edge:ivory,[[.75,.082],[.859,.083],[.893,.085,.085,0,0,edge],[.96,.081]]);
      });
      const fingers=part('main'+s,(L,O,R,F)=>{
        // La paume s'ouvre selon la discipline.
        const open=judo||basket||roda||nage||lin&&s<0;
        // Arun frappe poings bandés : la corde couvre la paume et les phalanges.
        const wrap=muay?ivory:golf&&s<0?white:skin;
        // Main en bloc, comme sur les références : un pavé biseauté vers les doigts, un autre pour le pouce.
        // Les faces sont orientées vers l'extérieur d'après le centre du pavé.
        const block=(c,x0,x1,hy,hz,taper,oy=0,oz=0)=>{
          const k=1-taper,P=(i,j,l)=>[i?x1:x0,oy+j*hy*(i?k:1),oz+l*hz*(i?k:1)],mid=[(x0+x1)/2,oy,oz];
          const quad=(a,b,c2,d)=>{
            const u=b.map((v,i)=>v-a[i]),w=c2.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
            if(n[0]*(a[0]-mid[0])+n[1]*(a[1]-mid[1])+n[2]*(a[2]-mid[2])<0){F(a,c2,b,c);F(a,d,c2,c)}else{F(a,b,c2,c);F(a,c2,d,c)}
          };
          quad(P(0,-1,-1),P(0,1,-1),P(0,1,1),P(0,-1,1));quad(P(1,-1,-1),P(1,1,-1),P(1,1,1),P(1,-1,1));
          quad(P(0,-1,-1),P(1,-1,-1),P(1,1,-1),P(0,1,-1));quad(P(0,-1,1),P(1,-1,1),P(1,1,1),P(0,1,1));
          quad(P(0,-1,-1),P(1,-1,-1),P(1,-1,1),P(0,-1,1));quad(P(0,1,-1),P(1,1,-1),P(1,1,1),P(0,1,1));
        };
        if(open)block(wrap,-.05,.27,.1,.038,.22,0,-.01);
        else block(wrap,-.05,.19,.1,.075,.12);
        if(muay)block(edge,.1,.16,.104,.079,0);
        block(golf&&s<0?white:skin,.0,.13,.032,.03,.3,.115,open?.01:-.03);
      });
      const thigh=part('cuisse'+s,(L,O,R)=>{
        L(covered||golf?pants:skin,[[.281,.119],[.358,.179],[.633,.163],[.832,.126],[1.003,.114],[1.149,.066]]);
        const f=roda?1.18:(covered?1.046:basket?.81:.579);
        // Le short de muay-thaï s'évase pour libérer la cuisse.
        if(golf){L(pants,[[-.124,.142],[.12,.186],[.4,.214],[.75,.215],[1.03,.205]]);return}
        if(muay)L(pants,[[-.124,.146],[.12,.2],[.358,.236],[.478,.259],[.512,.268,.268,0,0,edge],[.579,.27]]);
        else if(nage){L(pants,[[-.124,.142],[.12,.18],[.358,.19],[.633,.17],[.832,.133],[1.02,.12]]);R(edge,[0,.05,.176],[-.02,.98,.12],.014);return}
        else L(pants,[[-.124,.142],[.12,.185],[.358,.204],[f-.092,.204],[f-.063,.212,.212,0,0,edge],[f,.211]]);
        R(edge,[-.043,.08,.173],[-.079,f-.02,.193],.019);
        if(basket||foot||rugby)R(ivory,[0,.113,.182],[-.041,f-.141,.207],.011);
      });
      const shin=part('jambe'+s,(L,O,R,F)=>{
        L(covered||golf?pants:skin,[[-.176,.059],[-.091,.108],[.017,.124],[.136,.129],[.311,.135,.13,-.018],[.524,.11,.11,-.018],[.846,.071],[1.02,.065]]);
        if(golf){
          // Knickers bouffants, puis chaussettes à losanges.
          L(pants,[[-.12,.17],[.02,.212],[.2,.215],[.31,.16]]);L(edge,[[.29,.15],[.33,.15]]);
          L(ivory,[[.33,.136,.134,-.012],[.46,.126,.126,-.018],[.62,.1,.1,-.012],[.82,.08],[1.02,.074]],12);
          for(const z of [-1,1])for(let i=0;i<3;i++){
            const y=.44+i*.17,r=.128-i*.019,h=.085,m=[0,y,z*(r+.02)];
            const pts=[[0,y-h],[r*.75,y],[0,y+h],[-r*.75,y]].map(([X,Y])=>[X-.012,Y,z*(r*(X?.72:1)+.012)]);
            pts.forEach((a,j)=>{const b=pts[(j+1)%4];z>0?F(b,a,m,i%2?edge:kit):F(a,b,m,i%2?edge:kit)});
          }
        }else if(nage){
          L(pants,[[-.03,.126],[.14,.138],[.311,.143,.138,-.018],[.524,.118,.118,-.018],[.8,.083],[.86,.083,.083,0,0,edge],[.9,.08]]);
        }else if(covered){
          L(pants,[[-.022,.181],[.244,.191],[.439,roda?.209:.179],[.638,.164],[.782,.161],[.824,.14],[.891,.126,.126,0,0,lin?edge:pants]]);
        }else if(muay)L(ivory,[[.74,.089],[.79,.087,.087,0,0,edge],[.83,.085],[1.02,.08]]);
        else{
          const h=basket?.604:.149,c=basket?ivory:foot?kit:pants;
          L(c,[[h,basket?.116:.14],[h+.052,basket?.117:.146],[h+.105,basket?.111:.146,.142,0,0,basket?kit:foot?edge:ivory],
            [h+.144,basket?.109:.146],[.803,.092],[1.045,.084]]);
        }
      });
      const shoe=part('pied'+s,(L,O,R)=>{
        if(judo||roda||muay||nage){
          L(skin,[[-.109,.164,.081,.072],[-.05,.173,.088,.072],[.032,.095,.074,0],[.104,.065,.067]]);
          for(let i=0;i<4;i++)O(skin,.229-i*.009,-.073,-.049+i*.034,.044,.036,.023);
          if(roda||muay)L(edge,[[.035,.085],[.137,.083]]);
        } else{
          const sole=rugby?0x794329:basket?ochre:ink,leather=golf?0x83432a:foot?0xd2f20f:rugby?0x352432:lin?ink:ivory;
          L(sole,[[-.119,.184,.103,.074],[-.089,.215,.119,.074],[-.047,.212,.122,.074,.0,ivory],
            [-.017,.211,.12,.074,0,leather],[.023,.163,.114,.036,0,leather],[.09,.113,.102,0,0,leather],
            [.13,.103,.106,0,0,basket?kit:leather]],12);
          for(let i=0;i<3;i++)R(rugby||foot?ivory:kit,[.076+i*.043,.106-i*.032,-.082],[.082+i*.043,.106-i*.032,.088],.012);
          R(basket?kit:edge,[-.099,.044,.084],[.074,-.039,.116],.029,.019);
          R(edge,[.074,-.039,.116],[.149,.017,.106],.021,.01);
          if(foot||rugby)for(let i=0;i<4;i++)R(ink,[-.069+i*.091,-.093,.062],[-.06+i*.091,-.12,.066],.024);
        }
      });
      fingers.scale.setScalar(M.hand);
      // Le pied grandit avec la jambe en hauteur (cheville au même niveau) et selon sa pointure en longueur.
      shoe.scale.set(M.foot,legK,M.foot);
      return {upper,lower,fingers,thigh,shin,shoe};
    });
    let ball;
    if(basket||foot||rugby){
      // Le ballon garde sa taille réelle, quelle que soit la stature de l'athlète (le corps est mis à l'échelle).
      ball=makeBall(id); ball.name='ballon'; pivot.add(ball); ball.scale.setScalar(M.ballSize/M.height);
    }
    // Club : origine dans la tête, manche vers le haut.
    const CLUB=1.06,racketRest=V(.62,.74,.26).normalize();let racket;
    let stick;
    if(golf){
      stick=part('club',(L,O,R)=>{
        R(0xd9d3e6,[0,.05,0],[0,.8,0],.021,.025,6);R(ink,[0,.76,0],[0,1.22,0],.034,.042,6);R(edge,[0,.74,0],[0,.79,0],.035,.035,6);
        R(ink,[0,.03,0],[0,.2,0],.037,.027,6);
        // Tête coudée vers la cible : bois sombre, semelle et face dorées.
        L(0x7d2f4c,[[-.085,.2,.095,.11,0,0xffc46b],[-.05,.235,.12,.12,0,0xffc46b],[.0,.23,.12,.115],[.055,.17,.095,.08],[.085,.07,.05,.02]],8);
        R(0xffc46b,[.2,-.05,.108],[.12,.045,.1],.02);R(0xffc46b,[.2,-.05,-.108],[.12,.045,-.1],.02);
      });
    }
    // Le manche passe au creux du poing, pas au poignet.
    const poing=(p,main)=>p.set(.07,.01,0).applyQuaternion(main.quaternion).add(main.position);
    // Le corps que le club doit contourner, en capsules : pièce, axe dans son repère, rayon.
    const corps=[[trunk,[0,.02,.02],[0,.6,.02],.32],[head,[0,-.2,.04],[0,.05,.04],.31],[head,[0,.27,-.02],[0,.27,.13],.41],[head,[-.18,.2,.32],[.18,.2,.32],.17],
      ...sides.flatMap(l=>[[l.thigh,[0,.1,0],[0,.95,0],.24],[l.shin,[0,0,0],[0,1,0],.15],[l.shoe,[-.02,-.02,.01],[.18,-.05,.01],.14*M.foot],[l.upper,[0,0,0],[0,1,0],.13],[l.lower,[0,0,0],[0,.8,0],.09]])]
      .map(([o,a,b,r])=>({o,a:V(...a),b:V(...b),r}));
    // Tourne le club autour de la main du plus petit angle qui le sort du corps, surtout en profondeur : vu de côté, le geste garde son dessin.
    function contourner(from,dir,sauf){
      const caps=corps.filter(c=>!sauf.includes(c.o)).map(({o,a,b,r})=>{const at=v=>v.clone().multiply(o.scale).applyQuaternion(o.quaternion).add(o.position);return {a:at(a),b:at(b),r}});
      const q=V(),axis=V(),n=V();
      for(let i=0;i<14;i++){
        let worst=.004,push=null;
        for(const c of caps)for(let s=.16;s<=CLUB+.01;s+=.075){
          q.copy(from).addScaledVector(dir,s);axis.subVectors(c.b,c.a);
          axis.multiplyScalar(saturate(n.subVectors(q,c.a).dot(axis)/axis.lengthSq())).add(c.a);n.subVectors(q,axis);
          const far=n.length(),miss=c.r+(s>.9?.14:.045)-far;
          if(miss>worst){worst=miss;const out=n.clone().multiplyScalar(1/max(far,.001)),way=V(out.x*.35,out.y*.35,abs(out.z)<.15?(out.z<0?-.15:.15):out.z).normalize();push=way.multiplyScalar(miss/max(.3,way.dot(out))/s)}
        }
        if(!push)return;
        dir.add(push).normalize();
      }
    }
    // Trois paires de bras de plus, sur les mêmes segments que les siens.
    const spirits=Array.from({length:muay?6:0},(_,n)=>{
      const limb=sides[n%2];
      return [limb.upper,limb.lower,limb.fingers].map((m,j)=>{
        const o=new T.Mesh(m.geometry,spirit);
        o.name='esprit'+n+'-'+j;o.renderOrder=3;pivot.add(o);return o;
      });
    });
    // Seul l'aileron dépasse quand elle nage sous le sol.
    let fin;
    if(nage){
      fin=sculpt('aileron-'+Number(alt),(L,O,R,F)=>{
        const solid=(pts,w,col)=>{
          const m=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]);
          pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];F([...p,0],[...q,0],[...m,w],col);F([...q,0],[...p,0],[...m,-w],col)});
        };
        solid([[.62,-.1],[.3,.42],[-.16,.93],[-.4,1.04],[-.36,.62],[-.5,.22],[-.66,-.1]],.16,alt?0x2d6fa8:0x3a6fb8);
        solid([[-1.3,-.1],[-1.5,.22],[-1.86,.5],[-1.78,.16],[-1.82,-.1]],.08,alt?0x2d6fa8:0x3a6fb8);
        for(let i=0;i<3;i++)R(edge,[.22-i*.2,.06+i*.02,.13],[.1-i*.2,.34+i*.05,.1],.022);
      });
      fin.name='aileron';fin.visible=false;root.add(fin);
    }
    const Y=V(0,1,0),tmp=V(),diff=V(),knee=V(),bend=V();
    // Cinématique inverse à deux os avec cible de coude/genou et plante du pied verrouillée.
    function link(segment,start,end){
      segment.userData.bone=1; // repère pour le squelette de l'atelier
      tmp.subVectors(end,start);
      segment.scale.y=tmp.length();
      segment.position.copy(start);
      segment.quaternion.setFromUnitVectors(Y,tmp.normalize());
    }
    // Avant anatomique d'un membre : bras ou jambe pendant le long du corps, l'avant est +x ; on fait pivoter ce repère
    // jusqu'à la direction du membre. Le genou pointe vers cet avant, le coude à l'opposé.
    const DOWN=new THREE.Vector3(0,-1,0),UP=new THREE.Vector3(0,1,0),turnLimb=new THREE.Quaternion();
    function front(end,start){
      const d=end.clone().sub(start).normalize();
      if(d.y>.985)return V(-1,0,0); // membre tendu vers le haut : demi-tour autour de l'axe latéral
      return V(1,0,0).applyQuaternion(turnLimb.setFromUnitVectors(DOWN,d));
    }
    function reach(end,start,near,far){
      const d=end.distanceTo(start);
      if(d<near||d>far)end.sub(start).setLength(d<near?near:far).add(start);
    }
    // Deux os de longueurs l1, l2 : le pli tombe à la distance x du départ sur l'axe (loi des cosinus).
    const along=(d,l1,l2)=>d>=l1+l2?d*l1/(l1+l2):(d*d+l1*l1-l2*l2)/(2*d);
    function chain(a,b,start,end,direction,l1,l2=l1){
      diff.subVectors(end,start);
      const dist=diff.length(),x=along(dist,l1,l2);
      diff.normalize();
      bend.copy(direction).addScaledVector(diff,-direction.dot(diff)).normalize();
      knee.copy(start).addScaledVector(diff,x).addScaledVector(bend,sqrt(max(.002,l1*l1-x*x)));
      link(a,start,knee);
      link(b,knee,end);
    }
    const height=M.height,gait=height*legK;
    // L'historique du rendu reste local au rig. Au changement de vie, le jeu fournit
    // un nouvel objet joueur et ne récupère donc ni appui ni transition d'avant le KO.
    let last=null,source=null,transitionAt=0;const repos={a:'',t:0};
    let pose=function(p,t){
      const a=p.anim||'idle', f=p.gesture??p.phase??0;
      if(fin){
        const under=a==='deep'||a==='ult'&&p.act?.t>=10&&p.act.t<p.act.m.prep;
        body.visible=!under;fin.visible=a==='deep';
        if(under){
          fin.scale.set(1.3*p.face,1.3,1.3);fin.position.set(0,-.06+.05*sin(t*9),.12);fin.rotation.set(.12*sin(t*13),0,-(p.vx||0)*p.face*.5);
          last=null;return;
        }
      }
      const same=last?.player===p&&t>=last.t&&t-last.t<=.16;
      const m=p.act?.m;
      const frame=m?(p.phase||0)*(m.prep+m.active+m.recovery):0;
      const striking=m?frame-m.prep:0;
      const sweepPhase=m?saturate(striking/max(1,m.active-1)):f;
      // Signature gestuelle : armé = amplitude du contre-mouvement, détente = images pour atteindre la pose de contact,
      // dépassement = la pose d'impact va au-delà de sa cible puis se pose, inertie = images de retour après la phase active.
      const sig=[
        {coil:.75,snap:2,over:.16,inertia:7},  // Naël : contraction électrique, détente instantanée, retour vif
        {coil:.5,snap:5,over:.05,inertia:13},  // Aya : geste coulé sans à-coup, longue traction après la prise
        {coil:.6,snap:3,over:.13,inertia:10},  // Téo : fouetté de la jambe, la rotation continue après l'impact
        {coil:1.1,snap:5,over:.1,inertia:15},  // Malo : gros armé tassé, inertie de rocher
        {coil:.6,snap:3,over:.14,inertia:9},   // Yara : la ginga ne s'arrête jamais, pas de pose figée
        {coil:.25,snap:2,over:.22,inertia:6},  // Lin : presque pas d'armé visible, fajin sec et court
        {coil:.55,snap:3,over:.12,inertia:8},  // Arun : frappe en rythme, retour immédiat en garde haute
        {coil:.7,snap:4,over:.1,inertia:10},   // Mako : ondulation de prédatrice, la gueule se referme
        {coil:.5,snap:4,over:.05,inertia:16},  // Ewan : calme, le geste reste suspendu par sa gravité
        {coil:.8,snap:3,over:.12,inertia:11}   // Venus : un geste large qui s'arrondit, puis la pose tenue
      ][id];
      const armPose=m&&(chargePoses[id]?.[a]??(G9?null:elan[a]));
      // Une pose d'armé se tient plus longtemps : la détente part plus tard et plus sec.
      if(armPose)sig.snap=min(sig.snap,3);
      // Courbe de frappe : nulle pendant l'armé, détente en accélération (sortie rapide, pas linéaire), dépassement au premier
      // contact, tenue au-delà de la phase active (prolongement), puis retour amorti. Les prises gardent le contact du moteur.
      const l=m?.impacts,timed=m&&p.act&&!p.act.charging&&!p.hold;
      let hit=smooth(p.contact||0),impact=-1;
      if(timed){
        const span=m.active,back=max(3,min(sig.inertia,m.recovery-2)),hold=round(back*.3);
        const bump=at=>sin(PI*saturate((striking-at+1)/3));
        hit=striking<0?1-(1-saturate((striking+sig.snap)/sig.snap))**3:striking<span+hold?1+sig.over*bump(0):1-smooth((striking-span-hold)/back);
        if(l&&striking>=0&&striking<span){
          // Chaque impact est un geste : le membre se retire entre deux contacts et repart, le finisher va plus loin.
          impact=0;while(impact+1<l.length&&l[impact+1].at<=striking)impact++;
          const h=l[impact],next=l[impact+1]?.at??span,u=saturate((striking-h.at)/max(1,next-h.at));
          const dip=h.fin?0:{Rafale:.3,Triple:.45,Double:.5,'Ruée':.35,'Retardée':.55,'Météore':.3,Ascendante:.25,Aspirante:.15}[m.type]??0;
          hit=1-dip*sin(PI*u)**2+sig.over*(h.fin?2:1)*bump(h.at);
        }
      }
      const run=a==='run', air=a==='jump'||a==='fall'||a.startsWith('air'), win=a==='win', poster=a==='poster';
      const high=a.endsWith('U')||a==='up',low=a.endsWith('D')||a==='down';
      const side=a==='side'||a==='dash'||a==='heavy', quick=a.startsWith('jab');
      const special=a.startsWith('special'), ult=a==='ult',guard=a==='guard';
      const beat=sin(t*(roda?5.83:rugby?3.5:4.7)+id*2);
      const turn=same&&last.face!==p.face;
      // Le ralenti relit un objet indépendant par pas. La distance simulée reste
      // la référence de la foulée, même lors d'un retour en arrière.
      const travelled=p.travelled??(same&&run&&last.a==='run'&&!turn?(last.travelled+abs((p.x??0)-last.xWorld)):0);
      const cycle=locomotion.COMBAT[id]??4;
      const stride=p.x==null?t*3.1:travelled/cycle;
      const swing=sin(TAU*stride);
      const idle=beat*.021, shift=roda?beat*.169:idle;
      const charging=p.act?.charging, tension=(p.act?.charge||0)/60;
      const power=a.startsWith('heavy')||ult;
      // L'armé disparaît au contact, indépendamment de la durée de récupération.
      const wind=m?max(tension,smooth((frame+1)/max(1,m.prep-3))):sin(PI*f);
      const predict=charging?.53+.47*tension:(striking<=0||!m?max(0,1-hit)*wind:0);
      const rest=(a==='idle'||poster||win), weight=power?.28:.137;
      let y=(judo||lin?1.039:rugby?1.074:1.101)+idle,x=shift,lean=(lin?.078:rugby?.288:.188), yaw=.94;
      let turnHead=1.026, headTilt=.023,roll=0;
      let hipTurn=p.play?.bassin||0,rolling=run||!!p.play?.roule,handAngle=null,toeLift=[0,0],ballHand=1,club=V(.1,-1,.06),joint=0,sling=false,pin=false,sink=0;
      let feet=[
        V(judo?.471:.391,.119,-.211),
        V(judo?-.457:-.394,.119,.211)
      ];
      let hands=[
        V(.726,1.651+idle,-.117),
        V(.387,1.546+idle,.341)
      ];
      if(basket){
        const rebound=abs(sin(t*60*PI/32));
        y-=.084*(1-rebound);lean+=.161*(1-rebound);
        hands[0].set(.861,1.572+beat*.073,-.197);
        hands[1].set(-.121,1.038+beat*.126,.441);
      }else if(judo){
        hands[0].set(.816,1.437+idle,-.114);
        hands[1].set(.649,1.332+idle,.287);
      }else if(foot){
        hands[0].set(.564,1.243+idle,-.278);
        hands[1].set(-.321,1.139+idle,.393);
        // Fiche, idle : la semelle posée sur le ballon. Accroupi (stick bas) : la pose du portrait, mains sur les genoux.
        if(a==='idle'){feet[0].set(.6,.42,-.14);toeLift[0]=-.12;feet[1].x=-.42}
        if(a==='idle'&&p.ground&&(p.u?.y||0)<-.5){y-=.36;lean=.42;feet[1].set(-.5,.119,.24);hands[0].set(.55,.8,-.25);hands[1].set(.05,.72,.33)}
      }else if(rugby){
        hands[0].set(.846,1.431+idle,-.262);
        hands[1].set(.404,1.314+idle,.491);
      }else if(roda){
        hands[0].set(.611+shift,1.663+beat*.191,-.242);
        hands[1].set(.089-shift,1.231-beat*.191,.406);
        lean+=beat*.133; yaw+=beat*.372;
        y-=.128*abs(beat);
        const ginga=cos(t*5.83+id*2);
        feet[0].x+=.14*max(0,ginga);
        feet[1].x-=.24*max(0,-ginga);
      }else if(lin){
        hands[0].set(.677,1.633+idle,-.138);
        hands[1].set(.214,1.302+idle,.312);
        feet[0].x=.492;feet[1].x=-.502;
        lean-=.071;
      }else if(muay){
        // Garde haute, poids en arrière. La jambe avant bat la mesure.
        hands[0].set(.671,1.812+idle,-.196);
        hands[1].set(.489,1.744-idle,.223);
        feet[0].set(.401,.119+(a==='idle'?.118*max(0,beat):0),-.207);feet[1].x=-.431;
        x-=.052;lean=.083;y-=.021;
      }
      else if(nage){
        // Les deux mains forment une mâchoire qui s'ouvre et se referme.
        const jaw=.5+.5*beat;
        hands[0].set(.743,1.66+.13*jaw+idle,-.093);
        hands[1].set(.705,1.272-.11*jaw+idle,.136);
        feet[0].x=.437;feet[1].x=-.472;y-=.052;lean=.266;
      }
      else if(golf){
        // Droit et tranquille, le club posé devant lui comme une canne, une main dans le dos.
        hands[0].set(.63,1.206,-.03);hands[1].copy(a==='grab'||a==='throw'?V(.5,1.2,.25):V(-.4,1.13+idle,-.02));club.set(.17,-1,.06);
        feet[0].set(.262,.119,-.187);feet[1].x=-.287;y+=.036;lean=.021+idle*.6;
      }
      if(run){
        // La foulée commune (locomotion.js), au profil et aux jambes de l'athlète ; la distance courue donne la phase, le pied d'appui ne glisse donc pas.
        const speed=abs(p.vx??.2),braking=p.vx*p.face<0,v=speed*60/gait,P=locomotion.profil(id);
        const q=locomotion.poser(stride,v,P,{M:locomotion.course(id,v,gait),pousse:p.x==null?0:saturate(1-travelled/(gait*2.5))});
        ({x,y,lean,yaw,turnHead,headTilt}=q);hipTurn=q.bassin;
        for(let i=0;i<2;i++){hands[i].set(...q.hands[i]);feet[i].set(...q.feet[i]);toeLift[i]=q.toe[i]}
        // Il glisse encore dans l'autre sens : le corps se retient, le pied avant freine.
        if(braking){lean=-.3;y-=.09;for(let i=0;i<2;i++){feet[i].x*=-1;toeLift[i]*=.3;hands[i].lerp(V(i?.1:.5,1.32,i?.62:-.62),.6)}}
      } else if(air){
        const reach=saturate(.5+(p.vy??.26)*1.5);
        x=-.04;lean=mix(-.127,.254,reach);
        hands[0].set(.723,mix(1.349,2.022,reach),-.238);
        hands[1].set(-.419,mix(1.768,1.261,reach),.339);
        feet[0].set(.387,.237+.49*reach,-.211);
        feet[1].set(-.366,.408-.242*reach,.202);
        toeLift=[-.177,-.446];
      } else if(a==='ledge'){
        const rim=1.85/height;pin=true;
        hands=[V(.395,rim+.04,-.165),V(.409,rim+.054,.236)];
        feet[0].set(.132,.31,-.158); feet[1].x=-.139;
        y-=.291;x=-.187;lean=.079;
        headTilt=.315;
      } else if(a==='rebirth'){
        // Suspendu à son Spark : corps redressé, pieds dans le vide, tête penchée. La garde de sa discipline s'entrouvre à peine ou s'ouvre en grand.
        const breath=sin(t*2.2),open=lin?.3:muay?.32:judo?.42:.58,built=p.reborn?rebirthPhase(p):{name:'',k:1};
        x=0;y+=.06+.02*breath;lean=.03+.02*breath;headTilt=.17;
        for(let i=0;i<2;i++)hands[i].lerp(V(i?-.46:.7,1.2+.045*breath,i?.5:-.46),open);
        feet[0].set(.15,.33+.03*breath,-.17);feet[1].set(-.17,.19-.02*breath,.17);toeLift=[-.8,-1];
        // Yara se recompose dans une roue.
        if(roda&&built.name==='BODY_RECONSTRUCTION')roll=-TAU*(1-smooth(built.k));
      } else if(a==='crouch'){
        // Accroupi, garde haute : tout le corps passe sous les coups hauts.
        if(foot){y-=.36;lean=.42;feet[0].set(.6,.42,-.14);feet[1].set(-.5,.119,.24);hands[0].set(.55,.8,-.25);hands[1].set(.05,.72,.33)}
        else{y-=.44;lean+=.26;feet[0].set(.46,.119,-.23);feet[1].set(-.42,.16,.25);for(const h of hands){h.y-=.5;h.x=min(h.x,.66)}}
      } else if(a==='flinch'||a==='stagger'){
        // Les pieds tiennent : la réaction part de la partie touchée (tête, ventre, jambes), vive puis amortie.
        const u=saturate(1-(p.stun||0)/(p.reactMax||12)),k=(1-u)**1.4*min(1,.45+u*6),big=a==='stagger',on=p.reactOn??1,s=big?1:.62;
        if(on===0){lean-=.62*k*s;headTilt+=.55*k*s;x-=.1*k*s;hands[0].lerp(V(.42,1.95,-.42),k*s);hands[1].lerp(V(-.34,1.72,.48),k*s)}
        else if(on===1){lean+=.6*k*s;x-=.17*k*s;y-=.09*k*s;headTilt-=.2*k*s;hands[0].lerp(V(.44,1.12,-.12),k*s);hands[1].lerp(V(.36,1.02,.2),k*s)}
        else{y-=.24*k*s;lean+=.3*k*s;yaw+=.5*k*s;feet[0].lerp(V(.2,.119+.2*sin(PI*u),-.24),k*s);hands[0].lerp(V(.7,1.35,-.4),k*s);hands[1].lerp(V(-.6,1.5,.45),k*s)}
        if(big){
          // Pas de récupération : le pied arrière cherche un nouvel appui, les bras font contrepoids.
          roll=.13*k*(on===1?-.5:1);y-=.1*k;feet[1].x-=.26*k;feet[1].y+=.17*sin(PI*saturate(u*1.6));hands[1].lerp(V(-.72,1.82-.25*u,.5),.6*k);
        }
      } else if(a==='tumble'){
        // Culbute : le moteur donne l'angle, les membres traînent derrière la rotation.
        const w=sin(t*13+id),z=cos(t*11);
        roll=p.spin||0;lean=-.16+.12*w;headTilt=.3;x=0;y=1.08;yaw=1.3;
        hands=[V(.52,1.86+.14*w,-.46),V(-.52,1.62-.13*z,.5)];feet=[V(.5,.42+.09*z,-.23),V(-.3,.31-.08*w,.27)];toeLift=[-.4,-.6];
      } else if(a==='lying'||a==='rise'||a==='riseroll'||a==='tech'||a==='techroll'||a==='getup'){
        // Au sol. roll vaut un quart de tour : sur le dos la tête part en arrière, sur le ventre en avant. sink descend le bassin,
        // puis le contact au sol (fin de pose) remonte le corps pour que son point le plus bas touche juste le plancher.
        const prone=(p.down?p.down.side:p.act?.side)==='prone',flat=prone?-PI/2:PI/2,tech=a.startsWith('tech');
        const rested=(k=1)=>{
          const breath=sin(t*2.4)*.014;
          x=mix(x,0,k);y=mix(y,1.1,k);yaw=mix(yaw,1.5,k);turnHead=mix(turnHead,prone?.12:1.2,k);
          if(prone){lean=mix(lean,-.05-breath,k);headTilt=mix(headTilt,.1,k);hands[0].lerp(V(.02,1.72,-.72),k);hands[1].lerp(V(.02,1.3,.8),k);feet[0].lerp(V(.02,.09,-.3),k);feet[1].lerp(V(.05,.17,.34),k)}
          else{lean=mix(lean,.06+breath,k);headTilt=mix(headTilt,.12,k);hands[0].lerp(V(.02+breath,1.42,-.85),k);hands[1].lerp(V(-.02,1.5,.8),k);feet[0].lerp(V(.04,.32,-.2),k);feet[1].lerp(V(-.02,.12,.27),k)}
          for(let i=0;i<2;i++)toeLift[i]=mix(toeLift[i],prone?-1.1:-.25,k);
        };
        const tuck=(c)=>{lean+=.75*c;y-=.06*c;feet[0].lerp(V(.44,.74,-.17),c);feet[1].lerp(V(.36,.66,.18),c);hands[0].lerp(V(.56,1.08,-.24),c);hands[1].lerp(V(.5,1.02,.26),c)};
        if(a==='lying'){
          const n=p.down?.t??60,from=p.down?.from??flat,k=smooth(n/6),flop=n<16?sin(PI*n/16)*(1-n/16):0;
          rested(max(.5,k));sink=-1.05;
          roll=flat+(1-k)*Math.atan2(sin(from-flat),cos(from-flat));
          // Contrecoup : les membres rebondissent une fois après le corps.
          const up=prone?-1:1;hands[0].x+=.34*flop*up;hands[1].x+=.42*flop*up;feet[0].x+=.3*flop*up;feet[1].x+=.24*flop*up;
        }else if(a==='riseroll'||a==='techroll'){
          const dir=p.act?.back?1:-1,u=saturate(f/.62),turnBy=tech?dir*TAU:dir*TAU-flat,start=tech?0:flat;
          const c=sin(PI*u)**.6;
          if(!tech)rested(1-smooth(u/.3));
          roll=start+turnBy*smooth(u);if(u>=1)roll=0;
          sink=-1.05*(tech?smooth(u/.2):1)*(1-smooth((f-.42)/.24));
          if(roda){feet[0].lerp(V(.7,.42,-.2),c);feet[1].lerp(V(-.6,.36,.24),c);hands[0].lerp(V(.36,2.08,-.24),c);hands[1].lerp(V(-.18,2.1,.3),c);yaw+=.4*c}
          else tuck(c);
          if(judo)hands[1].lerp(V(-.5,1.3,.6),.8*c);
          if(nage)lean+=.4*sin(TAU*u);
          y-=.3*smooth((f-.5)/.15)*(1-smooth((f-.72)/.28));
        }else if(a==='rise'||a==='tech'){
          const u=tech?.45+.55*smooth(f):smooth(f/.82),c=sin(PI*u),low=1-smooth((f-.55)/.45);
          if(!tech){rested(1-smooth(f/.34));roll=flat*(1-smooth((f-.06)/.5));sink=-1.05*(1-smooth((f-.3)/.4))}
          else roll=(p.spin||0)>0?.5*(1-smooth(f*3)):-.5*(1-smooth(f*3));
          y-=.4*c*low;lean+=.5*c;
          feet[0].lerp(V(.44,.119+.34*c*(1-smooth(f/.6)),-.2),.8*c);feet[1].lerp(V(-.3,.119+.16*c,.22),.7*c);
          hands[1].lerp(V(prone?.45:-.32,.35+.5*u,.42),c);
          if(basket){sink+=.34*sin(PI*saturate((f-.42)/.34));y-=.16*low}                           // impulsion des jambes, puis posture défensive basse
          else if(judo){hands[0].lerp(V(.72,1.34,-.2),c);feet[0].lerp(V(.62,.119,-.24),c)}            // relevée technique, main de saisie devant
          else if(foot){feet[0].lerp(V(.96,.62,-.25),sin(PI*saturate(f/.5)));yaw+=.7*c}               // la jambe balance et tire le corps
          else if(rugby){hands[0].lerp(V(.5,.5,-.4),c);lean+=.3*c}                                    // pousse sur les deux bras
          else if(roda){yaw+=TAU*smooth(f/.8);feet[0].lerp(V(.98,.3,-.32),c);hands[1].lerp(V(-.4,.3,.5),c)} // negativa puis rotation au sol
          else if(lin){feet[0].lerp(V(.6,.119+.4*sin(PI*saturate((f-.3)/.35)),-.2),c);y-=.14*low}     // frappe du pied, appui ferme
          else if(muay){hands[0].lerp(V(.5,1.72,-.18),.9*c);hands[1].lerp(V(.42,1.66,.22),.9*c);feet[0].lerp(V(.4,.52,-.17),.6*c)} // compact, garde immédiate
          else if(nage)lean+=.55*sin(TAU*f)*(1-f);                                                    // ondulation
          else if(golf&&!tech){hands[0].lerp(V(.56,1.02,-.1),smooth(f*3));}
        }else{
          // Attaque de relevée : ramassé pendant l'armé, puis le geste de la discipline passe devant et derrière.
          const n=m?frame:0,P=m?.prep||15,A=m?.active||6,up=smooth((n-P*.35)/(P*.65)),q=saturate((n-P)/A),out=smooth((n-P-A*1.2)/((m?.recovery||22)*.75)),k=up*(1-out),turnBy=TAU*smooth(q);
          rested(1-up);roll=flat*(1-up);sink=-1.05*(1-smooth((n-P*.55)/(P*.45)));
          const c=V(cos(turnBy-.25),0,sin(turnBy-.25));
          const low=(Y,X,L)=>{stance(0,Y,L,mix(1.2,1.2-turnBy,1),k);target(1,-.3*c.x-.1,.14,.42,k)};
          function stance(X,Y,L,B,w){x=mix(x,X,w);y=mix(y,Y,w);lean=mix(lean,L,w);yaw=mix(yaw,B,w)}
          function target(i,X,Y,Z,w){hands[i].lerp(V(X,Y,Z),w)}
          const leg=(i,R,H,w=k)=>{feet[i].lerp(V(R*c.x*(i?-1:1),H,R*c.z*(i?-1:1)),w);toeLift[i]=mix(toeLift[i],-.2,w)};
          if(basket){sink+=.2*k*sin(PI*saturate((n-P+3)/(A+5)));stance(0,1.02,-.2,1.2,k);feet[0].lerp(V(1.24,.6,-.16),k);feet[1].lerp(V(-1.05,.46,.18),k);target(0,.5,1.8,-.4,k);target(1,-.55,1.7,.42,k)}
          else if(rugby){stance(.3,.92,.72,1.5,k);target(0,1.24,1.06,-.24,k);target(1,1.2,.86,.26,k);feet[0].lerp(V(.62,.119,-.24),k);feet[1].lerp(V(-1.02,.3,.24),k)}
          else if(lin){stance(.34,.9,.5,2.1,k);target(0,.98,1.42,-.05,k);target(1,-.86,.92,.2,k);feet[0].lerp(V(.72,.119,-.2),k);feet[1].lerp(V(-.6,.119,.22),k)}
          else if(golf){low(.86,1,.5);target(0,.2+.4*c.x,.84,.4*c.z,k);club.lerp(V(c.x,-.5,c.z).normalize(),k).normalize()}
          else if(judo){low(.62,1,.3);leg(0,1.16,.46);leg(1,.9,.3)}
          else if(muay){low(.82,1,.35);leg(0,1.2,.62)}
          else if(nage){low(.7,1,.75);leg(0,1.18,.55);leg(1,1.06,.38)}
          else if(roda){low(.56,1,.5);leg(0,1.3,.22);target(0,-.2,.5,-.3,k)}
          else{low(.56,1,-.1);leg(0,1.28,.2);target(0,-.42,.62,-.3,k)}
        }
      } else if(a==='hurt'||a==='held'){
        lean=a==='held'?.631:-.65;headTilt=.372;
        hands=[V(.666,1.843,-.265),V(-.764,1.273,.343)];
        feet=[V(.671,.356,-.084),V(-.291,.273,.227)];
        if(a==='held'){
          const q=p.heldPhase??f, arc=sin(q*PI);
          if(p.heldBy===3&&p.heldKey!=='grab'){
            roll=-.442-.232*arc;
            feet[0].set(.536,.386,-.2);feet[1].set(-.455,.245,.18);
          }else if(p.heldBy===4&&p.heldKey==='ult'){
            roll=.446*sin(q*4*PI);lean=-.29;
            hands[0].set(.687,1.597,-.153);hands[1].set(.73,1.627,.239);
          }else if(p.heldBy===0&&p.heldKey==='ult'){
            roll=mix(-.334,-1.455,smooth(q));lean=.218;
          }else if(p.heldBy===7&&p.heldKey==='ult'){
            // Coincé entre les mâchoires, secoué à chaque morsure.
            roll=-.95+.5*sin(q*41);lean=-.2;
            hands[0].set(.74,1.98,-.27);hands[1].set(-.61,1.92,.34);feet[0].set(.52,.44,-.2);feet[1].set(-.4,.32,.24);
          }else if(p.heldBy===8&&p.heldKey==='ult'){
            // Roulé en boule sur le tee : c'est lui, la balle.
            const curl=smooth(q*3);
            roll=-.5*curl+.16*sin(q*19);lean=.5+.55*curl;
            hands[0].set(.62,1.02,-.2);hands[1].set(.58,.98,.24);
            feet[0].set(.46,.119+.46*curl,-.14);feet[1].set(.34,.119+.4*curl,.16);toeLift=[-.5,-.6];
          }else if(p.heldBy===9){
            // Saucissonné dans l'étoffe : bras collés au corps, pieds joints, il se débat.
            const s=sin(t*23)*.07;
            lean=-.12+s;roll=s-(p.heldKey==='ult'?.08:.35*arc);headTilt=.25;
            hands[0].set(.12,.98,-.3);hands[1].set(.1,.98,.3);feet[0].set(.12,.16,-.09);feet[1].set(-.06,.16,.1);
          }else if(p.heldBy===6&&p.heldKey!=='grab'){
            const barrage=p.heldKey==='ult';
            // Plié en deux par les genoux, ou secoué par la rafale.
            lean=barrage?-.21+.29*sin(q*31):.517+.424*q;
            roll=barrage?.21*sin(q*23):0;
            hands[0].set(.514,1.041+.31*q,-.239);hands[1].set(barrage?-.571:.448,barrage?1.563:1.012,.262);
            feet[0].set(.317,.119+.21*q,-.194);feet[1].set(-.371,.119+(barrage?.19:.06*q),.226);
          }else{
            roll=-arc*1.873;
            yaw+=arc*1.47;
          }
        }else if(p.bubbled){
          // En apesanteur dans la bulle.
          lean=.16*sin(t*2.3);roll=.34*sin(t*1.9+1);headTilt=.3;
          hands[0].set(.59+.1*sin(t*5),1.86,-.3);hands[1].set(-.56,1.78+.12*sin(t*4),.34);
          feet[0].set(.36,.36+.08*sin(t*4.4),-.18);feet[1].set(-.24,.24-.08*sin(t*4.4),.22);
        }else{
          const strength=saturate(Math.hypot(p.vx||0,p.vy||0)*2.34);
          const recover=smooth((p.stun??15)/10);
          lean=-recover*(.238+.52*strength);
          roll=recover*strength*.287;
          feet[0].y=.143+strength*.375;
          feet[1].y=.119+strength*.151;
        }
      } else if(guard||a==='dodge'){
        const dodge=a==='dodge';
        const evasion=dodge?max(.25,hit):0;
        y-=.187+.275*evasion; lean=.359+.541*evasion;
        hands=[V(.57,y+.85,-.13),V(.62,y+.788,.173)];
        if(dodge&&!p.ground){
          roll=-TAU*smooth(f);feet[0].y=.62;feet[1].y=.51;
        }else if(dodge){
          feet[0].set(.709,.119,-.151);feet[1].set(-.681,.217,.22);
          hands[1].set(.574,.268,.354);
        }
      } else if(win){
        lean=-.107; y+=.069; yaw=.483;turnHead=.463;headTilt=.176;
        hands=[V(.245,2.653+idle,-.122),V(-.103,1.295,.381)];
        if(judo){
          lean=.517; yaw=1.287;
          hands=[V(.948,.945,-.138),V(.542,1.249,.218)];
          feet[0].x=.556; y-=.147;
        }else if(foot){
          // Fiche, victoire : un pied sur le ballon, l'index levé.
          feet[0].set(.6,.42,-.16);hands[1].set(.08,1.12,.36);
          hands[0].set(.3,2.62,-.14);lean=-.05;headTilt=.3;
        }else if(roda){
          lean=-.339;hands[0].set(.612,2.169,-.26);
          hands[1].set(-.825,1.916,.129);feet[0].set(.79,.61+idle,-.23);
        }else if(lin){
          hands[0].set(.578,1.702,-.082);hands[1].set(.515,1.711,.093);
          lean=.16;headTilt=-.107;feet[0].x=.224;feet[1].x=-.169;
        }else if(muay){
          // Le wai : mains jointes devant le visage.
          hands[0].set(.497,1.695,-.052);hands[1].set(.489,1.695,.066);
          lean=.117;headTilt=-.163;feet[0].x=.231;feet[1].x=-.217;
        }else if(nage){
          // Bras levés l'un au-dessus de l'autre : la mâchoire claque.
          const snap=abs(sin(t*3.4));
          hands[0].set(.79,1.99+.24*snap,-.06);hands[1].set(.74,1.47-.2*snap,.14);
          lean=.12;headTilt=-.05;feet[0].set(.53,.119,-.2);feet[1].x=-.45;y-=.11;
        }
      } else if(poster){
        lean=rugby?.47:.348; yaw=.491;turnHead=.604;headTilt=-.052;
        y-=.059;x=.031;
        feet=[V(.547,.122,-.166),V(-.574,.12,.225)];
        hands=[V(.926,1.748+idle,.371),V(-.387,1.002+idle,.482)];
        if(judo||lin)hands=[V(.947,1.645+idle,-.033),V(.721,1.441+idle,.448)];
        if(rugby)hands[0].set(1.079,1.569+idle,-.101);
        if(muay)hands=[V(.874,1.741+idle,-.104),V(.517,1.331-idle,.442)];
        if(nage)hands=[V(.928,1.69+idle,-.13),V(.872,1.137-idle,.401)];
      }

      const poseAttack=quick||side||high||low||special||a.startsWith('air')||a==='grab'||a==='follow'||ult;
      const isGrip=a==='grab'||(judo&&(special||ult)&&!low);
      const target=(i,X,Y,Z,k=hit)=>hands[i].lerp(V(X,Y,Z),k);
      const aim=(i,X,Y,Z,k=hit)=>feet[i].lerp(V(X,Y,Z),k);
      // Chaque position est une cible des chaînes articulées, pas une rotation de sprite.
      // Les coordonnées de contact utilisent les mêmes unités que les zones des coups.
      function stance(X,Y,L,A,k=hit){
        // Le bassin ne dépasse pas sa hauteur cible : le dépassement passe par la rotation et les membres.
        x=mix(x,X,k); y=mix(y,Y,min(k,1)); lean=mix(lean,L,k); yaw=mix(yaw,A,k);
      }
      const plant=(front,back,k=hit)=>{
        aim(0,front,.119,-.207,k);aim(1,back,.119,.216,k);
      };
      const arm=(i,X,Y,k=hit)=>target(i,X,Y,i?.297:-.217,k);
      const kick=(i,X,Y,angle,k=hit)=>{
        aim(i,X,Y,i?.184:-.142,k);toeLift[i]=mix(toeLift[i],angle,k);
      };
      const jab2=a==='jab2', jab3=a==='jab3', dash=a==='dash', back=a==='airB';
      const stroke=m?smooth((striking+3)/(m.active+4)):smooth((f-.07)*1.69);
      // Une attaque tournante fait un tour par paire d'impacts : chaque contact correspond à un passage du membre.
      const turns=l&&/Tournoyante|Aspirante/.test(m.type)?Math.ceil(l.length/2):1;
      // Le coup dessiné pose par pose (attaques.js) ; les autres gestes restent calculés ici.
      const geste=m&&p.act&&!p.hold?attaques.de(id,a):null;
      if(geste){
        // Un smash chargé garde son armé (plus bas) : la détente part de lui.
        const charge=charging&&power,loadAt=power?p.act.loadAt||round(m.prep*.35):round(m.prep*.45);
        const q=attaques.jouer(geste,attaques.pose(armPose),{x,y,lean,yaw,r:roll,t:toeLift,turn:turnHead,tilt:headTilt,h:hands.map(v=>v.toArray()),f:feet.map(v=>v.toArray()),club:golf?club.toArray():null,j:0},
          {t:charge?min(frame,loadAt):frame,prep:m.prep,active:m.active,recovery:m.recovery,snap:max(2,min(sig.snap+1,m.prep*.5)),arme:loadAt,impacts:l,over:sig.over});
        ({x,y,lean,yaw}=q);roll=q.r;toeLift=q.t;hands=q.h.map(v=>V(...v));feet=q.f.map(v=>V(...v));headTilt=q.tilt;joint=q.j;
        if(q.club)club.set(...q.club).normalize();
        // La tête garde l'adversaire en vue, dans la limite du cou.
        turnHead=yaw+max(-1.25,min(1.25,Math.atan2(sin(q.turn-yaw),cos(q.turn-yaw))));
      }
      if(poseAttack&&!geste&&!G9&&(!golf||a==='grab')){
        // Armé des frappes chargées. Le poids passe du pied arrière au pied avant.
        const loaded=power||a==='special'&&(foot||muay||rugby&&p.act?.charging);
        if(loaded){
          const depth=high?.367:low?.287:.201;
          stance(-.227,1.083-depth,high?.488:.071,foot||roda?.568:.219,predict);
          plant(.489,-.521,predict);
          arm(1,-.419,high?.746:1.393,predict);
          arm(0,.622,1.579,predict);
          if(roda)arm(1,-.681,.39,predict);
          if(basket&&ult)arm(1,-.326,1.893,predict);
        }else if(!air){
          // Contre-mouvement : le bassin recule et tourne à l'opposé du coup, les poings reviennent vers la poitrine.
          const c=predict*sig.coil*1.4;
          x-=c*.081;y-=c*.093;lean-=c*.07;
          yaw+=c*(jab2?-.374:.256);
          for(let i=0;i<2;i++)hands[i].lerp(V(.3,1.42,i?.25:-.2),c*.35);
        }
        if(a==='airD'){
          // Avant de piquer, il se ramasse : genoux à la poitrine, bras levés. Toute la détente part ensuite vers le bas.
          const c=predict*max(.6,sig.coil);
          feet[0].lerp(V(.32,.88,-.15),c);feet[1].lerp(V(-.18,.82,.18),c);
          hands[0].lerp(V(.45,2.15,-.2),c);hands[1].lerp(V(-.3,2.05,.3),c);lean-=.15*c;
        }

        if(isGrip){
          if(high){
            stance(.079,1.145,.074,.967);
            arm(0,.589,2.54); arm(1,.373,2.457);
            kick(0,.412,.704,-.586); kick(1,-.218,.183,-.518);
          }else if(a==='specialF'){
            // Entrée de hanche, bascule de l'épaule et pied glissé entre les appuis.
            stance(.241,.816,.391,2.084);plant(.773,-.423);
            target(0,1.113,1.476,-.039);target(1,1.148,.971,.154);
          }else{
            stance(.241,judo?.934:1.012,judo?.498:.345,1.223);
            plant(.687,-.418);
            arm(0,1.181,1.539);arm(1,1.246,1.147);
            if(ult)yaw+=hit*stroke*1.193;
          }
        }else if(special||ult||a==='follow'){
          if(basket){
            if(high||ult){
              stance(.153,1.148,-.078,1.469);
              kick(0,.381,.781,-.721);kick(1,-.374,.223,-.542);
              arm(0,.791,ult?1.193:1.897);arm(1,.389,2.575);
              headTilt+=hit*.378;
            }else if(a==='special'){
              stance(.161,.986,.429,1.682);
              arm(1,.658,1.371-.379*stroke);arm(0,.768,1.604);
              plant(.64,-.495);
            }else if(a==='specialF'){
              stance(.201,.718,.67,.462+stroke*1.452);
              arm(1,.662,.771);arm(0,.843,1.423);
              kick(1,-.741,.146,-.026);kick(0,.711,.155,-.024);
            }else{
              stance(-.267,.816,-.372,1.372);plant(.682,-.579);
              arm(0,.743,1.247);arm(1,-.315,1.082);
            }
          }else if(judo){
            stance(-.151,.948,-.127,.762);plant(.487,-.597);
            target(0,.486,1.794,.167);target(1,.512,1.534,.029);
          }else if(foot){
            if(a==='specialF'){
              // Passement extérieur puis reprise d'appui, la semelle contourne le cuir.
              stance(.231,.951,.483,1.151+.592*sin(TAU*stroke));
              const q=sin(PI*stroke);
              aim(0,.913-.698*stroke,.123+.594*q,-.113+.381*q);
              kick(1,-.579,.119,0);
              arm(0,-.292,1.336);arm(1,.773,1.579);
            }else if(low){
              stance(-.089,1.114,-.102,.863);
              kick(0,.589,.548,-.028);kick(1,-.262,.12,0);
              arm(0,.603,1.388);arm(1,-.591,1.172);
            }else if(high){
              roll=TAU*smooth(f*1.196);
              stance(.103,1.108,.039,.713);
              kick(0,-1.035,.614,-.679);kick(1,1.157,.316,-.282);
              arm(0,.568,2.019);arm(1,-.657,1.422);
            }else{
              // L'intérieur du pied passe à hauteur du ballon sur l'image de départ.
              const follow=m?smooth(striking/3):.354;
              stance(.051,1.077,-.192-.32*follow,1.128+.72*follow);
              kick(1,-.174,.119,0);
              kick(0,.45+.813*follow,(ult?.864:.451)+.813*follow,-.191+.641*follow);
              arm(0,.279,1.932);arm(1,-.834,1.212);
              headTilt+=ult?.478*predict:-.143*hit;
            }
          }else if(rugby){
            if(high){
              stance(.072,1.146,-.064,1.007);
              target(0,.372,2.538,-.139);target(1,.321,2.527,.221);
              kick(0,.35,.498,-.529);kick(1,-.358,.199,-.573);
            }else if(low){
              stance(-.064,.707,.411,.491);plant(.694,-.76);
              arm(0,.756,1.338);
            }else{
              const tackle=a==='specialF'||ult;
              stance(.287,tackle?.777:.859,tackle?.901:.678,1.945);
              plant(.62,-.561);
              arm(0,tackle?1.414:.974,tackle?.942:1.288);
              arm(1,1.073,.73);
              kick(1,-.709,.319,-.762);
            }
          }else if(roda){
            if(a==='specialF'||high){
              // Aú et macaco. L'épaule passe au-dessus du poignet porteur à mi-course.
              roll=-TAU*smooth(f*1.176);
              stance(.038,1.114,-.052,1.083);
              kick(0,high?.174:1.106,high?-.058:.527,-.496);
              kick(1,high?-.803:-1.009,high?.343:.615,-.58);
              target(0,.298,2.108,-.175);target(1,high?-.704:-.346,high?1.151:2.156,.31);
            }else if(a==='special'){
              stance(.107,.973,-.621,.813);
              const arc=cos(PI*stroke);
              kick(0,1.291*arc,1.267+.371*sin(PI*stroke),.415);
              feet[0].z+=hit*.981*sin(PI*stroke);
              kick(1,-.083,.119,0);
              arm(0,.281,1.651);arm(1,-.909,.843);
              yaw+=TAU*stroke;
            }else{
              const sweep=a==='follow'||ult;
              stance(-.073,.654,sweep?-.592:-.982,1.062);
              if(sweep)yaw+=TAU*stroke;
              kick(0,sweep?1.099:.776,ult?1.379:.189,.113);
              kick(1,-.492,.119,0);
              target(0,.337,1.352,-.15);target(1,-.749,.171,.328);
              handAngle=PI;
            }
          }else if(lin){
            if(high){
              stance(.194,1.151,.059,.61);arm(0,.547,2.656);arm(1,.161,1.486);
              kick(0,.244,.693,-.741);
            }else if(low){
              stance(-.298,.944,-.163,.706);plant(.314,-.581);
              arm(0,.717,1.581);arm(1,-.156,1.237);
            }else if(a==='special'){
              stance(.214,.943,.397,1.975);
              arm(1,.636,1.747);arm(0,.578,1.162);
            }else if(a==='specialF'){
              stance(.354,.833,.751,2.227);plant(.807,-.501);
              arm(0,.725,1.158);arm(1,.389,.854);
            }else{
              stance(.295,.922,.385,ult?.771:1.979);plant(.739,-.497);
              arm(0,ult?1.324:.282,1.332);arm(1,ult?.384:1.441,1.152);
            }
          }else if(nage){
            const act=p.act,n=act?.t??0;
            if(a==='specialF'){
              if(act?.turned){
                // Culbute : les pieds poussent la cible, le corps se roule et repart.
                const q=saturate((n-m.prep-m.active-5)/15);
                roll=-1.28+TAU*smooth(q*1.12)*1.2;if(q>.9)roll=0;
                const ball=sin(PI*saturate(q*1.1));
                stance(0,1.152-.1*ball,.75*ball,1.2,1);
                kick(0,.3+.1*ball,.42+.2*ball,-.5,1);kick(1,.12,.36+.2*ball,-.6,1);
                target(0,.46,1.18,-.2,ball);target(1,.46,1.12,.22,ball);
              }else{
                // Torpille : corps tendu à l'horizontale, mains jointes, jambes battantes.
                const k=max(hit,smooth(n/(m?.prep||7)));
                roll=-1.36*k;stance(0,1.152,-.04,1.25,k);
                target(0,.1,2.75,-.05,k);target(1,.1,2.73,.07,k);
                kick(0,.07+.16*sin(n*1.9),.1,-1.2,k);kick(1,.02-.16*sin(n*1.9),.1,-1.2,k);
              }
            }else if(high){
              // Papillon : les deux bras tracent le même cercle, les jambes ondulent ensemble.
              const q=saturate((n-(m?.prep||4)+2)/13),turnArm=PI*.5-TAU*.62*smooth(q);
              stance(.06,1.152,.2-.5*sin(PI*q),1.25);roll=-.22*hit;
              for(let i=0;i<2;i++){const s=i?1:-1;target(i,.06+.86*cos(turnArm),1.62+.95*sin(turnArm),s*(.3+.42*sin(PI*q)))}
              const wave=.34*sin(PI*q*1.6);
              kick(0,-.12-wave,.22+.2*abs(wave),-1.1);kick(1,-.16-wave,.2+.2*abs(wave),-1.1);headTilt+=hit*.3;
            }else if(low){
              // Elle souffle la bulle entre ses paumes, puis la pousse.
              const blow=smooth(n/(m?.prep||9)),push=smooth((n-(m?.prep||9)+1)/4),back=1-smooth((n-16)/9),k=blow*back;
              stance(-.13+.36*push,1.02,-.13+.5*push,1.31,k);plant(.56,-.5,k);
              target(0,mix(.46,1.12,push),1.83-.27*push,-.14-.1*push,k);target(1,mix(.45,1.1,push),1.5-.27*push,.17+.1*push,k);
            }else if(a==='follow'){
              // Surgie du geyser : corps vrillé, bras en flèche.
              const spin=1-smooth((n-2)/22);
              stance(.02,1.16,-.05,1.2+TAU*2*spin,spin);roll=-.08*spin;
              target(0,.1,2.76,-.05,spin);target(1,.08,2.74,.07,spin);
              kick(0,.08,.1,-1.2,spin);kick(1,-.1,.14,-1.2,spin);
            }else if(ult&&n>=(m?.prep||22)){
              // Debout sur le requin, une main sur l'aileron.
              stance(-.05,1.06,.12,.9,1);plant(.36,-.36,1);arm(0,.52,2.5,1);target(1,.47,1.06,.2,1);
            }else{
              // Départ plongé : flexion, détente, entrée tête la première.
              const p0=ult?9:m?.prep||7,crouch=smooth(n/(p0*.4)),fly=smooth((n-p0*.35)/(p0*.62)),dry=!act?0:1;
              stance(-.05,1.152-.3*crouch*(1-fly),.6*crouch*(1-fly),1.25,dry);
              roll=-2.5*fly*dry;
              target(0,mix(-.3,.1,fly),mix(1.1,2.74,fly),-.06,crouch*dry);target(1,mix(-.3,.08,fly),mix(1.06,2.72,fly),.08,crouch*dry);
              if(fly>.02){kick(0,.04,.1,-1.2,fly);kick(1,-.08,.12,-1.2,fly)}
            }
          }else if(muay){
            if(a==='specialF'){
              // Le genou mène, la jambe d'appel reste tendue derrière.
              stance(.168,1.203,-.094,1.117);
              kick(0,.381,.903,-1.021);kick(1,-.689,.287,-.948);
              arm(0,.604,1.876);arm(1,-.563,1.284);
            }else if(high){
              stance(.117,1.163,-.139,.774);
              kick(0,.476,.834,-.731);kick(1,-.214,.196,-.628);
              arm(1,.431,2.431);arm(0,.297,1.574);headTilt+=hit*.31;
            }else if(low){
              // Teep : hanche poussée vers l'avant, plante du pied face à la cible.
              stance(-.073,1.104,-.463,.871);
              kick(0,1.281,1.237,1.337);kick(1,-.197,.119,0);
              arm(0,.327,1.771);arm(1,-.394,1.417);
            }else{
              stance(.231,ult?.943:1.021,ult?.464:.291,1.341);plant(.634,-.463);
              target(0,1.127,ult?1.469:1.741,-.131);target(1,1.104,ult?1.214:1.672,.168);
            }
          }
        }else if(low){
          if(a==='airD'){
            // Piqué en suspension : talon, double semelle ou dunk dirigé vers le bas.
            if(basket||rugby){
              stance(-.012,1.052,1.164,1.42);
              arm(0,.746,.343);arm(1,.751,.235);
              kick(0,.181,.724,-.566);kick(1,-.761,.673,-.797);
            }else if(nage){
              // Vrille : plongeon tête la première, bras en flèche, le corps tourne sur lui-même à chaque impact.
              roll=-PI*min(hit,1);yaw+=TAU*2*stroke*min(hit,1);stance(0,1.152,0,1.25);
              target(0,.1,2.75,-.05);target(1,.08,2.73,.07);kick(0,.06,.1,-1.2);kick(1,-.06,.12,-1.2);
            }else if(lin){
              // Les deux paumes écrasent vers le bas, buste penché, jambes rejetées : tout le poids tombe sur la cible.
              stance(0,1.05,.75,1.4);arm(0,.4,.25);arm(1,.15,.3);kick(0,-.2,.9,-.4);kick(1,-.5,.8,-.5);
            }else if(judo){
              // Double semelle : les deux pieds écrasent ensemble, buste en arrière, les mains tirent le col vers le bas.
              stance(0,1.08,-.4,1);kick(0,.25,-.09,-1.2);kick(1,0,-.05,-1.2);arm(0,.8,1.2);arm(1,.7,1);
            }else{
              stance(-.032,1.079,-.149,.981);
              kick(0,.218,-.093,-1.247);kick(1,-.352,foot?.129:.711,-.693);
              arm(0,.581,1.99);arm(1,-.498,1.745);
            }
          }else if(basket){
            stance(.153,.656,.625,1.872);
            plant(.583,-.589);arm(0,.642,1.312);
            arm(1,power?1.184+.161*cos(stroke*PI):1.178,.439);
            if(power)kick(1,-.889,.127,.106);
          }else if(rugby){
            stance(.214,.714,1.015,1.029);
            plant(.656,-.467);arm(0,1.446,.388);
            if(power)kick(1,-.847,.191,-.213);
          }else{
            stance(.05,power?.678:.821,roda?-.731:judo?.413:-.243,1.573);
            kick(0,1.219,foot?.241:muay&&!power?.447:.189,.087);kick(1,-.38,.118,0);
            arm(0,judo?.941:.624,judo?.813:1.426);
            arm(1,roda?-.815:lin?.138:-.551,roda?.165:1.109);
            if(roda)handAngle=PI;
            if(a==='down'){
              // Trois balayages bas, trois silhouettes : Aya fauche debout en tirant la manche, Lin s'écrase
              // en fente au ras du sol, Mako brasse au ras du sol. Celui d'Arun suit sa fiche, plus bas.
              if(judo){stance(.1,1.05,.12,1.2);kick(0,.95,.2,.3);kick(1,-.12,.119,0);arm(0,.85,1.35);arm(1,.72,1.18)}
              else if(lin){stance(-.1,.62,.15,1.6);arm(0,1.05,.55);arm(1,-.1,1.1)}
              else if(nage){stance(.15,.8,.6,1.3);arm(0,1.15,.55);arm(1,.95,.5);kick(0,.7,.13,0)}
            }
            if(power){
              // Fauchage sur les deux côtés, un appui plié tient le bassin.
              const arc=cos(stroke*PI);
              aim(0,1.176*arc,.234,.968*sin(PI*stroke)-.059);
              yaw+=TAU*turns*stroke;
            }
          }
        }else if(back){
          stance(-.179,1.076,.742,1.623);
          kick(1,-1.297,1.368,-.612);kick(0,.418,.619,-.809);
          arm(0,.91,1.511);arm(1,.44,1.374);
          turnHead-=hit*2.087;
        }else if(a==='air'&&judo){
          // Tomoe : roulade avant groupée, les mains gardent la manche.
          roll=-TAU*stroke*min(hit,1);stance(0,1.1,.3,1.1);
          kick(0,.55,.85,-.5);kick(1,.2,.8,-.6);arm(0,.7,1.45);arm(1,.5,1.35);
        }else if(a==='air'&&rugby){
          // Boulet : groupé, coudes et genoux sortis, tout le poids du pilier roule dans l'air.
          roll=-.5*sin(PI*stroke)*hit;stance(0,1.05,.35,1.2);
          kick(0,.62,.7,-.7);kick(1,-.55,.66,-.7);arm(0,1.05,1.55);arm(1,-1,1.5);
        }else if(a==='air'&&lin){
          // Porte ouverte : les deux paumes frappent de chaque côté, les genoux remontés.
          stance(0,1.1,.05,1.5);arm(0,1.2,1.62);arm(1,-1.15,1.6);
          kick(0,.32,.7,-.7);kick(1,-.25,.62,-.8);yaw+=.4*sin(PI*stroke)*hit;
        }else if(a==='air'&&nage){
          // Rafale : corps à l'horizontale, un battement de jambes par impact.
          const s=impact<0?0:impact%2?1:-1;
          roll=-1.2*min(hit,1);stance(0,1.152,-.04,1.25);
          target(0,.12,2.7,-.05);target(1,.1,2.68,.07);
          kick(0,.05+.22*s,.12,-1.2);kick(1,-.22*s,.14,-1.2);
        }else if(a==='air'&&foot){
          // Ciseau : une jambe, puis l'autre au second impact, le buste bascule en arrière.
          const s=impact===1?1:0;
          roll=-(.55+.4*s)*min(hit,1);stance(0,1.1,-.35,1);
          kick(s,1.15,1.05+.4*s,-.2);kick(1-s,-.6,.55,-.6);arm(0,-.5,1.7);arm(1,-.8,1.4);
        }else if(a==='air'){
          stance(.004,1.096,-.194,.723);
          kick(0,1.108,.75,-.088);kick(1,-.926,.649,-.542);
          arm(0,1.073,1.609);arm(1,-.914,1.421);
          // Naël lève le ballon au-dessus de la tête.
          if(basket)arm(1,.25,2.35);
          yaw+=TAU*turns*stroke;
        }else if(high){
          if(foot||roda){
            stance(.051,1.104,roda?-1.276:-.821,.612);
            kick(0,.31,2.274,1.19);kick(1,-.084,air?.602:.119,0);
            arm(0,.324,1.662);arm(1,-.953,roda?.527:.973);
          }else if(nage){
            // Brèche : le corps jaillit en flèche, mains jointes vers le ciel.
            stance(.05,1.16,-.08,1.25);target(0,.18,2.78,-.04);target(1,.16,2.76,.06);
            if(air){kick(0,0,.2,-1.1);kick(1,-.05,.22,-1.1)}
          }else if(rugby){
            // Touche : bras ouverts en V, il soulève un sauteur imaginaire depuis l'appui tassé.
            stance(.1,1.15,-.12,1.15);target(0,.72,2.5,-.1);target(1,-.22,2.45,.2);
            if(power)plant(.42,-.3);
          }else if(lin){
            // Coude montant : court, le bras plié passe devant le visage, l'épaule entre.
            stance(.25,1,.25,2);arm(0,.48,2.08);arm(1,.25,1.3);
            if(!air)plant(.55,-.45);
          }else{
            stance(.092,1.158,judo?.187:-.061,lin?.766:1.429);
            arm(0,.418,2.589);arm(1,.37,power||basket||judo?2.54:1.427);
            if(power)plant(.442,-.171);
            // Aya monte le genou comme pour une projection de hanche.
            if(judo&&!air)kick(0,.42,.62,-.6);
          }
          headTilt+=hit*.398;
        }else if(foot||roda||muay&&!quick&&!dash){
          // Contrôle du cou-de-pied, reprise de volée, puis fouetté du talon.
          const h=quick?(jab3?1.559:jab2?1.181:.687):dash?.846:power?1.397:1.157;
          const i=jab2||(roda||muay)&&power?1:0;
          stance(power?.226:.131,dash?.884:1.079,roda?-.963:dash?-.18:-.496,i?.438:1.519);
          kick(i,quick&&!jab3?1.151:1.399,h,foot?.254:.076);
          kick(1-i,dash?-.489:-.132,air?.506:.119,air?-.751:0);
          arm(0,.362,roda?1.586:1.907);arm(1,roda?-.981:-.832,roda?.61:1.158);
          if(roda)yaw+=TAU*stroke;
        }else if(rugby){
          // Raffut, percussion puis charge épaule basse.
          const shoulder=dash||power||jab3;
          stance(.293,shoulder?.834:1.026,shoulder?.929:.382,shoulder?2.157:.671);
          arm(0,shoulder?1.193:1.503,jab2?1.026:1.389);
          if(!air)plant(.683,-.479);
          // Choc frontal en deux temps : le raffut écarte d'abord, l'épaule enfonce ensuite.
          if(power&&impact===0){stance(.2,1.02,.25,.8);arm(0,1.6,1.62);arm(1,.3,1.3)}
          // Trois gestes, trois silhouettes : le second direct vient du bras arrière, le raffut repousse à bout de bras en longue fente, la percussion part à l'horizontale, tête la première.
          if(jab2){stance(.28,1,.42,2.1);arm(1,1.45,1.12);arm(0,.32,1.42)}
          else if(a==='side'){stance(.32,1.02,.2,.45);arm(0,1.68,1.5);arm(1,-.95,1.3);plant(.85,-.72)}
          else if(dash){stance(.36,.74,1.12,1.9);arm(0,1.12,1.12);arm(1,-.72,1.15);if(!air)plant(.72,-1.02)}
        }else{
          const i=jab2||power||basket&&jab3?1:0;
          const elbow=muay&&jab3,reach=elbow?.673:quick&&!jab3?1.19:power?1.568:1.413;
          const h=jab2?1.089:jab3?1.521:dash?1.113:1.356;
          stance(power||dash?.392:.22,lin?.957:judo?.922:1.083,judo?.587:dash?.559:.357,i?2.288:.706);
          arm(i,reach,h);
          arm(1-i,judo||basket&&power?reach-.147:lin?.116:.306,judo?h+.287:1.543);
          if(!air)plant(power||dash?.791:.612,-.389);
          if(dash)kick(1,-.587,.267,-.661);
          if(muay&&dash){kick(0,.584,.712,-.934);kick(1,-.561,.119,-.2)}
          if(basket&&i===0)arm(1,.037,1.164);
          // Mako mord : la gueule s'ouvre en grand pendant l'armé, puis les deux mains se referment sur la cible.
          if(nage){const open=predict*sig.coil;arm(0,.65,2.15,open);arm(1,.6,.95,open);arm(0,reach,h+.1);arm(1,reach-.06,h-.1);lean+=.25*hit;x+=.1*hit}
          // Naël passe : ballon contre la poitrine, puis les deux mains le poussent ensemble vers la cible.
          if(basket&&a==='side'){arm(0,.35,1.45,predict);arm(1,.35,1.4,predict);arm(0,reach,h);arm(1,reach-.04,h-.05)}
          // Aya saisit d'une main, puis de l'autre, puis pousse des deux ; de côté, elle tire la manche en longue fente.
          if(judo&&(a==='jab'||jab2))arm(1-i,-.12,1.12);
          if(judo&&a==='side'){stance(.3,.82,.72,1.2);arm(0,1.42,1.2);arm(1,1.2,.92);if(!air)plant(.92,-.66)}
          // Lin frappe en cheval : le poing libre revient à la hanche, le bassin descend.
          if(lin&&!power&&!dash){arm(1-i,-.02,1.18);y-=.06*hit}
          // Troisième coup : les deux paumes ensemble, tout le corps derrière.
          if(lin&&jab3){stance(.32,.86,.5,1.2);arm(0,1.42,1.5);arm(1,1.36,1.12);if(!air)plant(.8,-.62)}
          // Morote-gari : Aya plonge sous la garde, les deux mains vont chercher les jambes.
          if(judo&&dash){stance(.4,.8,.75,1.5);arm(0,1.2,.9);arm(1,1.1,.8);if(!air)plant(.85,-.55)}
          // Kao : Lin entre épaule la première, en longue fente ; le bras arrière part loin derrière et dégage la ligne du corps.
          if(lin&&(power||dash)){stance(.45,.84,.42,2.2);arm(0,.62,1.28);arm(1,-.95,1.3);if(!air)plant(.9,-.72)}
        }
      }
      if(timed&&poseAttack&&!geste&&!golf&&!G9&&!isGrip){
        // Impacts alternés : un impact sur deux part de l'autre membre (bras ou jambe, selon celui qui frappe).
        if(impact%2===1&&/Ruée|Triple/.test(m.type)){
          const legs=max(feet[0].y,feet[1].y)>.5,l2=legs?feet:hands;
          const [u,v]=[l2[0].clone(),l2[1].clone()];l2[0].set(v.x,v.y,u.z);l2[1].set(u.x,u.y,v.z);
          if(legs)toeLift.reverse();
        }
        // Triple : chaque impact va un peu plus loin et plus haut que le précédent.
        if(m.type==='Triple'&&impact>0){
          const legs=max(feet[0].y,feet[1].y)>.5,l2=legs?feet:hands,top=l2[0].x>l2[1].x?l2[0]:l2[1];
          top.x+=.08*impact;top.y+=.08*impact;
        }
        // Attaque ascendante : chaque impact frappe plus haut que le précédent.
        if(m.type==='Ascendante'&&impact>0){
          for(const h of hands)h.y+=.12*impact;
          const top=feet[0].y>feet[1].y?feet[0]:feet[1];if(top.y>.3)top.y+=.1*impact;
        }
        // Le style de chaque athlète passe aussi par ce qui entoure la frappe : l'armé, l'appui et le retour.
        const after=striking>=m.active?sin(PI*saturate(1-hit)):0,hold=min(hit,1);
        if(basket){
          // Éclair : le corps se contracte et vibre pendant l'armé, comme une décharge qui attend.
          const buzz=predict*sig.coil*.035*sin(frame*13);x+=buzz;hands[0].x+=buzz;hands[1].y+=buzz;
        }else if(judo){
          // Eau : après le contact, les mains ramènent la prise vers la hanche, comme une vague qui se retire.
          for(let i=0;i<2;i++)hands[i].lerp(V(.32,1.16,hands[i].z),.4*after);
        }else if(foot){
          // Vent : la rotation continue après l'impact et ne s'éteint qu'au retour.
          yaw+=.65*after;
        }else if(rugby&&p.ground){
          // Roche : il se tasse avant de partir et l'inertie l'enfonce encore après le choc.
          y-=.12*predict*sig.coil+.07*after;lean+=.12*after;
        }else if(roda&&p.ground){
          // Feu : la ginga continue pendant la frappe, le bassin ne s'arrête jamais.
          y-=.06*abs(beat)*(1-.5*hold);yaw+=.16*beat*(1-.6*hold);
        }else if(lin&&p.ground){
          // Zhen jiao : le pied avant se lève pendant l'armé et frappe le sol au contact, le bassin s'enfonce.
          feet[0].y=max(feet[0].y,.119+.34*predict);y-=.07*hold;
        }else if(muay){
          // Les hanches poussent dans la frappe, puis la garde haute revient tout de suite.
          x+=.08*hold;
        }else if(nage){
          // Abysse : l'ondulation traverse la colonne pendant tout le geste.
          lean+=.1*sin(TAU*stroke)*hold;
        }
      }
      if(muay&&a==='special'&&p.act?.charging){
        // 14 Tiger's Breath, charge : grande garde basse, poing arrière tiré à la hanche (en feu), main avant ouverte tendue.
        const w=smooth((p.act.charge||0)/10);
        stance(-.18,.92,.05,1.35,w);plant(.6,-.62,w);arm(1,-.42,1.18,w);arm(0,1.08,1.62,w);
      }
      if(muay&&timed&&poseAttack&&!geste&&!isGrip){
        // Arun suit sa fiche de coups : chaque attaque est une technique de muay-thaï nommée, avec sa pose d'armé
        // (k=predict) puis sa pose de contact. Les autres membres gardent la garde haute.
        const c=predict,guard=()=>{arm(0,.5,1.86);arm(1,.36,1.8)};
        switch(a){
          // 01 Flash Combination : direct du bras avant, croisé du bras arrière hanche tournée, coude horizontal à hauteur de tête.
          case 'jab':stance(.04,1.12,.08,1);plant(.42,-.38);arm(0,1.22,1.7);arm(1,.36,1.8);break;
          case 'jab2':stance(.14,1.1,.18,1.8);plant(.5,-.42);arm(1,1.28,1.68);arm(0,.38,1.82);break;
          case 'jab3':stance(.16,1.12,.15,2.05);plant(.46,-.36);arm(0,.62,1.84);arm(1,.34,1.76);break;
          case 'side': // 02 Pushing Teep : genou armé, puis plante du pied à hauteur de poitrine, buste en arrière, garde serrée.
            kick(0,.4,.9,-1.2,c);stance(-.1,1.1,-.45,.85);kick(0,1.45,1.52,1.4);kick(1,-.12,.119,0);guard();break;
          case 'up': // 03 Rising Elbow : le coude arrière monte à la verticale, poing au-dessus de la tête.
            stance(.15,1.16,-.05,1.9);arm(1,.05,2.1);arm(0,.55,1.75);plant(.45,-.3);break;
          case 'down': // 04 Low Kick : buste en arrière, le tibia fauche au ras du sol, le bras arrière part en balancier.
            stance(-.02,.95,-.25,1.7);kick(0,1.3,.25,-.1);kick(1,-.42,.119,0);arm(0,.45,1.88);arm(1,-.85,1.25);break;
          case 'dash': // 05 Charging Knee : corps presque à l'horizontale derrière le genou, jambe arrière tendue, mains en clinch.
            stance(.25,.98,.55,1.3);kick(0,.6,.78,-1.2);kick(1,-.5,.12,-.3);arm(0,.85,2);arm(1,.7,1.95);break;
          case 'heavy': // 06 Tiger Roundhouse : genou armé hanche ouverte, puis le tibia fouette au-dessus de la tête, buste en arrière.
            stance(-.05,1.12,-.1,2.6,c);kick(1,.4,1,-.9,c);stance(.1,1.12,-.6,2.1);kick(1,1.25,1.95,-.1);kick(0,-.1,.119,0);arm(0,.45,1.88);arm(1,-.7,1);break;
          case 'heavyU': // 07 Ascending Tiger Knee : accroupi, puis le genou monte à la poitrine, les deux poings levés.
            stance(0,.86,.12,1,c);stance(.05,1.18,-.08,1.1);kick(0,.4,.98,-1.1);kick(1,-.12,.119,0);arm(0,.45,2.3);arm(1,-.15,2.35);break;
          case 'heavyD':{ // 08 Sweeping Storm : accroupi sur une jambe, main au sol ; la jambe tendue balaie devant, puis derrière.
            const d=impact===1||impact<0&&striking>0?-1:1;
            stance(0,.62,.42,1.2);kick(1,-.05*d,.119,0);kick(0,1.5*d,.2,0);target(0,.4*d,.3,-.2);target(1,-.2*d,.95,.3);break;}
          case 'air': // 09 Rotating Elbows : poings devant la poitrine, coudes sortis de chaque côté, genoux groupés.
            arm(0,.3,1.62);arm(1,-.25,1.62);kick(0,.3,.62,-.7);kick(1,-.2,.56,-.8);break;
          case 'airF': // 10 Flying Knee : le genou mène à hauteur de poitrine, mains levées au-dessus de la tête.
            stance(.1,1.1,.25,1.2);kick(0,.45,.88,-1.2);kick(1,-.4,.3,-.4);arm(0,.5,1.95);arm(1,.3,1.92);break;
          case 'airB': // 11 Reverse Heel : buste penché vers l'avant, talon tendu derrière à hauteur de hanche, bras ouverts.
            stance(0,1.1,.55,1);kick(1,-1.4,1.15,1.4);kick(0,.25,.55,-.8);arm(0,.7,1.55);arm(1,-.2,1.95);break;
          case 'airU': // 12 Sky Kick : jambe tendue à la verticale, buste en arrière, bras ouverts.
            stance(0,1.1,-.45,1);kick(0,.22,2.45,1.2);kick(1,-.3,.5,-.6);arm(0,-.6,1.45);arm(1,.55,1.3);break;
          case 'airD': // 13 Meteor Elbow : plongeon tête la première, coude pointé vers le bas, jambes rejetées derrière.
            stance(0,1.05,.95,1.3);arm(0,.42,.55);arm(1,-.35,1.85);kick(0,-.35,1.05,-.4);kick(1,-.7,.9,-.5);break;
          case 'special': // 14 Tiger's Breath : fente profonde, le poing arrière part droit à hauteur de poitrine.
            stance(.18,.98,.18,1.7);plant(.62,-.6);arm(1,1.3,1.45);arm(0,-.25,1.3);break;
          case 'specialF': // 15 Blazing Rush : direct en fente, coude retourné en pivotant, puis genou volant.
            if(impact===0||striking<0){const w=striking<0?c:hit;stance(.3,1,.35,1.2,w);arm(0,1.25,1.62,w);arm(1,.35,1.78,w);kick(0,.6,.35,-.3,w);kick(1,-.75,.3,-.2,w)}
            else if(impact===1){stance(.15,1.08,.1,3.6);arm(1,.75,1.78);arm(0,-.5,1.7);kick(0,.3,.3,-.4);kick(1,-.4,.35,-.3)}
            else{stance(.1,1.1,.2,1.2);kick(0,.45,.9,-1.2);kick(1,-.7,.5,-.4);arm(0,.6,2.2);arm(1,.4,2.15)}
            break;
          case 'specialU': // 16 Heaven's Knee : genou à la poitrine, poing levé au-dessus de la tête, l'autre bras en arrière.
            stance(.05,1.1,-.1,1);kick(0,.4,.9,-1.1);kick(1,-.05,.2,.2);arm(1,.25,2.6);arm(0,-.4,1.3);break;
          case 'specialD': // 17 Iron Guard : tibia levé en blocage, garde haute ; si un coup est bloqué, le teep riposte.
            if(p.act.hit){stance(-.05,1.1,-.4,.85);kick(0,1.4,1.35,1.4);kick(1,-.12,.119,0);guard()}
            else{stance(0,1.12,-.05,1);kick(0,.35,.95,-1.3);kick(1,-.05,.119,0);arm(0,.55,1.98);arm(1,.4,1.92)}
            break;
        }
      }
      // Téo suit sa fiche (references/teo.jpg) : chaque coup a sa pose d'armé (k=predict) et sa pose clé.
      // W(x,y) : une position vue sur la fiche (repère du sol, bassin à 1,152) ramenée dans le corps tourné de roll.
      const W=(X,Y)=>{const cr=cos(roll),sr=sin(roll),y0=Y-1.152;return [X*cr+y0*sr,-X*sr+y0*cr+1.152]};
      if(foot&&p.act?.charging&&a==='special'){
        const w=smooth((p.act.charge||0)/8);
        // 14 Curve Master, charge : debout, la semelle posée sur le ballon.
        stance(-.08,1.14,-.04,.95,w);kick(0,.48,.43,0,w);kick(1,-.2,.119,0,w);arm(0,.32,1.08,w);arm(1,-.34,1.1,w);headTilt-=.12*w;
      }
      if(foot&&timed&&poseAttack&&!geste&&!isGrip){
        const c=predict,ix=impact>=0?impact:l&&striking>=0?l.length-1:-1,wide=(k=hit)=>{arm(0,.72,1.52,k);arm(1,-.68,1.5,k)};
        switch(a){
          // 01 Street Juggling : pied droit, pied gauche, puis volée courte buste en arrière.
          case 'jab':stance(.02,1.12,-.08,1);kick(0,.62,.58,.5);kick(1,-.12,.119,0);arm(0,.55,1.42);arm(1,-.5,1.5);break;
          case 'jab2':stance(.05,1.12,-.05,1.25);kick(1,.55,.72,.35);kick(0,.12,.119,0);arm(1,.5,1.45);arm(0,-.52,1.48);break;
          case 'jab3':stance(-.12,1.08,-.42,.85);kick(0,1.3,1.25,1.3);kick(1,-.2,.119,0);arm(0,-.1,1.85);arm(1,-.72,1.5);break;
          case 'side': // 02 Outside Touch : accroupi, le bord externe du pied frappe bas, bras ouverts.
            stance(.1,.92,.35,1.45);kick(0,1.02,.25,-.1);kick(1,-.48,.119,0);arm(0,.78,1.5);arm(1,-.66,1.42);break;
          case 'up': // 03 Sombrero Flick : le ballon est levé, puis la pointe monte sous le menton, buste renversé.
            if(ix<1){stance(0,1.1,-.2,1);kick(0,.62,.95,.9);kick(1,-.15,.119,0);wide()}
            else{stance(-.15,1.08,-.58,.9);kick(0,.48,2.02,1.25);kick(1,-.15,.119,0);arm(0,-.62,1.5);arm(1,.58,1.62)}
            break;
          case 'down': // 04 Sliding Tackle : la jambe avant glisse au ras du sol, l'autre repliée dessous, un bras en arrière.
            stance(-.12,.56,-.18,1);kick(0,1.32,.15,.3);kick(1,-.32,.16,-.7);arm(0,.48,.82);arm(1,-.82,1.22);break;
          case 'dash': // 05 Body Feint Rush : feinte du buste vers l'arrière, puis charge de l'épaule, jambe arrière en poussée.
            stance(-.18,1.02,-.15,.55,c);arm(0,.2,1.55,c);arm(1,-.7,1.6,c);
            stance(.25,.95,.65,1.3);kick(0,.72,.25,-.2);kick(1,-.88,.3,-.6);arm(0,.42,1.3);arm(1,-.62,1.55);break;
          case 'heavy': // 06 Thunder Shot : appui à côté du ballon, le cou-de-pied traverse, un bras haut, l'autre en arrière.
            kick(1,-.95,.95,1.1,c);kick(0,.25,.119,0,1);stance(-.05,1.05,.18,1.5,c);
            stance(.15,1.,.36,1.65);kick(0,.12,.119,0);kick(1,1.28,.55,.95);arm(1,.6,1.88);arm(0,-.68,1.48);break;
          case 'heavyU': // 07 Sky Rocket Volley : la pointe lève le ballon, puis la jambe monte à la verticale.
            if(ix<1){stance(.1,.95,.22,1.2);kick(1,.92,.3,.4);kick(0,.05,.119,0,1);arm(0,.5,1.4);arm(1,-.6,1.5)}
            else{stance(-.1,1.12,-.62,1);kick(1,.25,2.45,1.3);kick(0,-.1,.119,0,1);arm(0,-.66,1.2);arm(1,.52,1.3)}
            break;
          case 'heavyD':{ // 08 Double Spin Tackle : accroupi sur une main, la jambe tendue balaie devant, puis derrière.
            const d=ix===1?-1:1;
            stance(0,.6,.42,1.2);kick(1,-.05*d,.119,0);kick(0,1.48*d,.32,.2);target(0,-.42*d,.12,-.2);target(1,.25*d,1.3,.3);break;}
          case 'air':{ // 09 Around the World : le pied tourne quatre fois autour du ballon, puis frappe.
            const g=TAU*4*saturate(striking/12);
            stance(0,1.1,-.12,1);arm(0,.62,1.92);arm(1,-.6,1.95);kick(1,-.22,.42,-.6);
            if(ix<4)kick(0,.58+.26*cos(g),.82+.26*sin(g),.4);else kick(0,1.2,1,1.1);break;}
          case 'airF': // 10 Flying Volley : volée diagonale, jambe tendue, l'autre repliée, buste en arrière.
            stance(0,1.1,-.38,1.1);kick(0,1.35,1.58,1.2);kick(1,-.45,.62,-.6);arm(0,-.42,1.85);arm(1,.62,1.6);break;
          case 'airB': // 11 Scorpion Kick : plongée face au sol, les talons passent par-dessus le dos.
            roll=-1.25*hit;stance(0,1.15,.15,1);kick(0,...W(-.55,2.05),1.4);kick(1,...W(-.35,1.85),1.4);
            target(0,...W(.95,.45),-.2);target(1,...W(.8,.35),.3);headTilt+=.35;break;
          case 'airU': // 12 Power Header : coup de tête vers le haut, bras en arrière, un genou levé.
            stance(0,1.15,-.28,1);headTilt+=.55;arm(0,-.38,1.25);arm(1,.32,1.15);kick(0,.38,.72,-.7);kick(1,-.25,.35,-.5);break;
          case 'airD': // 13 Meteor Bicycle Kick : corps renversé, tête en bas, le talon descend en ciseau.
            roll=2.3*hit;stance(0,1.1,-.1,1);kick(0,...W(.85,.4),.6);kick(1,...W(.3,2.15),1);
            target(0,...W(-.7,.8),-.2);target(1,...W(-.95,1.35),.3);break;
          case 'special':{ // 14 Curve Master : la frappe change avec l'effet choisi.
            const e=p.ball?.effect||(p.u?.y>.5?'curve':p.u?.y<-.5?'trivela':(p.u?.x||0)*p.face<-.5?'knuckle':'normal');
            kick(1,-.7,.7,1,c);kick(0,.05,.119,0,1);stance(-.05,1.05,.15,1.2,c);
            if(e==='normal'){stance(.12,1.02,.3,1.35);kick(0,.05,.119,0);kick(1,1.,.35,.8);arm(0,-.7,1.42);arm(1,.55,1.6)}
            else if(e==='curve'){stance(.05,1.02,.2,1.9);kick(0,.02,.119,0);kick(1,.85,.32,.5);arm(0,-.75,1.75);arm(1,.62,1.5)}
            else if(e==='trivela'){stance(.08,1.06,.18,.55);kick(0,.0,.119,0);kick(1,.82,.28,.2);arm(0,.55,1.7);arm(1,-.62,1.45)}
            else{stance(.05,1.12,.05,1.1);kick(0,-.05,.119,0);kick(1,.95,.55,1.2);arm(0,-.55,1.48);arm(1,.5,1.5)}
            break;}
          case 'specialF': // 15 Elastico Rush : double passement, elastico, double contact, rabona.
            if(ix<1){const g=TAU*saturate(striking/4);stance(.1,.92,.3,1.3);kick(0,.72+.2*cos(g),.25+.2*max(0,sin(g)),.2);kick(1,-.45,.119,0);wide()}
            else if(ix===1){stance(.15,.9,.35,.75);kick(0,.98,.2,.2);kick(1,-.4,.119,0);wide()}
            else if(ix===2){stance(.2,.95,.3,1.25);kick(1,.88,.25,.2);kick(0,-.1,.119,0);wide()}
            else{stance(.1,1.02,.22,2.05);kick(0,.32,.119,0);kick(1,.78,.32,.6);arm(0,.75,1.62);arm(1,-.7,1.6)}
            break;
          case 'specialU': // 16 Rainbow Ascension : ballon pincé, talon qui le lève par-dessus la tête, appui dessus, salto.
            stance(0,.85,.2,1,c);kick(0,.12,.25,-.5,c);kick(1,-.12,.25,-.5,c);
            if(striking<9){stance(0,1.1,.45,1);kick(1,-.5,1.55,1.4);kick(0,.2,.35,-.4);wide()}
            else{roll=TAU*saturate((striking-9)/7);stance(0,1.1,.05,1);kick(0,.14,-.05,-.6);kick(1,-.08,-.02,-.6);arm(0,.7,1.75);arm(1,-.6,1.8)}
            break;
          case 'specialD':{ // 17 Perfect Control : anticipation, amorti (pied, cuisse, poitrine, tête), contre-frappe.
            const since=p.act.hit?p.act.t-(p.act.recvT??p.act.t):-1,z=p.act.recv??2;
            if(since<0){stance(-.05,.98,.12,1.05);plant(.5,-.45);arm(0,.8,1.45);arm(1,-.55,1.5)}
            else if(since<6){
              if(z===0){stance(-.05,1.1,-.1,1);kick(0,.6,.55,.5);kick(1,-.15,.119,0);wide()}
              else if(z===1){stance(-.05,1.1,-.05,1);kick(0,.35,.95,-.8);kick(1,-.1,.119,0);wide()}
              else if(z===2){stance(-.1,1.08,-.42,1);plant(.35,-.4);arm(0,.75,1.55);arm(1,-.75,1.6);headTilt-=.2}
              else{stance(-.05,1.12,-.25,1);plant(.3,-.3);arm(0,.82,1.72);arm(1,-.82,1.75);headTilt+=.45}
            }else{stance(-.1,1.05,-.4,.9);kick(0,1.4,1.25,1.3);kick(1,-.2,.119,0);arm(0,-.2,1.9);arm(1,-.8,1.5)}
            break;}
        }
      }
      if(a==='throw'){
        const h=p.hold;
        const key=h?.key||p.act?.releaseKey;
        const manual=key==='grab',finish=key==='ult';
        const d=h?.dir||p.act?.releaseDirection||0;
        if(h){
          const q=manual?saturate((h.n||0)/(h.dir?8:40)):f;
          const arc=sin(q*PI);
          if(finish&&nage){
            stance(-.08,1.03,.16+.08*sin(h.n*.7),.9,1);plant(.36,-.36,1);
            arm(0,.5,2.52+.05*sin(h.n*.5),1);target(1,.47,1.06,.2,1);
          }else if(finish&&basket){
            // Le bras libre verrouille la prise. La main haute rabat le dunk.
            const drop=smooth((q-.316)*1.62);
            stance(.136,1.108-.273*drop,-.064+.914*drop,1.547,1);
            arm(0,.969,1.885-.722*drop,1);
            arm(1,.607+.561*drop,2.528-1.785*drop,1);
            kick(0,.422,.822-.703*drop,-.464*(1-drop),1);
            kick(1,-.563,.421-.302*drop,-.418*(1-drop),1);
          }else if(rugby&&!manual){
            // Les jambes continuent à pousser pendant le porté horizontal.
            const step=sin(TAU*q*(finish?2:1));
            stance(.264,.762+.121*arc,.764-.227*arc,1.138,1);
            arm(0,1.29,.975+.337*arc,1);arm(1,1.152,.759+.272*arc,1);
            for(let i=0;i<2;i++){
              const s=i?1:-1;
              const up=max(0,s*cos(TAU*q*(finish?2:1)));
              kick(i,.129+s*.674*step,.119+.322*up,-.64*up,1);
            }
          }else if(muay&&!manual){
            if(finish){
              // Ses deux poings suivent la cadence des six autres.
              const left=sin(h.n*1.05);
              stance(.187,.987,.287,1.214+.287*left,1);plant(.611,-.514,1);
              for(let i=0;i<2;i++)arm(i,mix(.463,1.232,.5+.5*(i?-left:left)),1.424+.13*(i?left:-left),1);
            }else{
              // Les mains tirent la nuque vers le genou arrière.
              const knock=max(0,1-abs((h.k??99)-4)/5);
              stance(-.041+.214*knock,1.036+.087*knock,.214-.447*knock,1.241,1);
              target(0,.781,1.811-.21*knock,-.131,1);target(1,.764,1.772-.21*knock,.158,1);
              plant(.337,-.512,1);
              kick(1,mix(-.512,.357,knock),.119+.718*knock,-1.07*knock,1);
            }
          }else if(roda&&finish){
            const angle=q*TAU*2;
            stance(.038,.968,-.778,.716+angle,1);
            const reach=cos(angle);
            aim(0,1.278*reach,1.233+.294*sin(angle*2),.936*sin(angle),1);
            kick(1,-.056,.119,0,1);
            arm(0,.579,1.616,1);arm(1,-.773,.732,1);
          }else{
            // Pivot de hanche de judo. La tête anticipe la rotation du buste.
            const behind=key==='special'||(finish&&judo&&Math.sign(d||-p.face)!==p.face)
              ||(manual&&d===-p.face);
            const side=behind?1-2*q:1;
            const pivotAngle=behind?smooth(q):0;
            const lift=1.255+arc*(key==='specialU'?1.112:.928);
            const reach=.874*side;
            stance(.176*side,.826+arc*.251,.589*side-.143*arc,1.196+pivotAngle*PI,1);
            turnHead-=behind?smooth(.141+q)*2.277:0;
            target(0,reach,lift+.137,-.145,1);target(1,reach-.094*side,lift-.069,.212,1);
            plant(.493,-.573,1);
            if(behind)kick(0,.531-.478*arc,.119+.245*arc,-.377*arc,1);
            if(d===2){
              target(0,.521,2.538,-.134,q);target(1,.493,2.462,.15,q);
            }else if(d===-2){
              arm(0,.823,.882,q*q);arm(1,.711,.742,q*q);
            }
          }
        }else{
          // La direction de la projection est déjà intégrée à p.face.
          const k=1-smooth(max(0,(f-.149)/.851));
          if(foot&&manual){
            // Projections de la fiche : penalty, roulette puis talonnade, sombrero lancé, ballon écrasé au sol.
            if(d===2){stance(-.1,1.08,-.5,.95,k);kick(1,.5,1.9,1.2,k);kick(0,-.12,.119,0,k);arm(0,-.6,1.45,k);arm(1,.55,1.6,k)}
            else if(d===-2){stance(.15,1.,.45,1.2,k);kick(1,.75,.35,-.3,k);kick(0,-.25,.119,0,k);arm(0,.4,2.05,k);arm(1,-.6,1.9,k)}
            else if(p.act?.back){stance(-.25,1.08,-.6,.5,k);kick(1,1.15,1.,1.4,k);kick(0,-.3,.119,0,k);arm(0,-.85,1.25,k);arm(1,-.5,1.7,k)}
            else{stance(.15,1.02,.3,1.6,k);kick(0,.1,.119,0,k);kick(1,1.3,.95,1.1,k);arm(1,.5,1.85,k);arm(0,-.7,1.45,k)}
          }else if(finish&&roda){
            stance(.154,.958,-.718,1.513,k);kick(0,1.355,1.284,.235,k);
            kick(1,-.139,.119,0,k);arm(0,.34,1.493,k);arm(1,-.828,.883,k);
          }else if(d===2||key==='specialU'){
            stance(.121,1.131,.018,1.374,k);
            arm(0,.593,2.447,k);arm(1,.456,2.485,k);
            headTilt+=.454*k;
          }else{
            const slam=d===-2||finish&&basket;
            stance(.177,slam?.652:.821,slam?.984:.667,1.304,k);
            arm(0,1.128,slam?.453:.997,k);arm(1,.973,slam?.332:.769,k);
            plant(.578,-.511,k);
          }
        }
      }
      if(golf){
        const turnTo=(X,Y,Z=0,k=1)=>club.normalize().lerp(V(X,Y,Z).normalize(),k).normalize();
        const at=(A,k=1,Z=0)=>turnTo(cos(A),sin(A),Z,k);
        // La main arrière tient le manche sous l'autre : sa cible approche, puis le squelette la pose sur le manche.
        const join=(k=1)=>{joint=k;hands[1].lerp(hands[0].clone().addScaledVector(club,.17),k)};
        // Swing vu de face : les mains et la tête du club tournent autour du buste.
        // q : 0 à l'armé, .5 à l'impact, 1 en fin de geste.
        const swing=(q,k,size=1,dip=0)=>{
          const u=smooth(q*2),v=smooth(q*2-1),A=-PI/2+size*(mix(-2.25,0,u)+2.1*v);
          stance(mix(-.11,.06,u)+.1*v,1.07-dip+.06*v,mix(.1,.2,u)-.22*v,mix(-.5,.34,u)+1.15*v,k);
          // Le club passe derrière la nuque à l'armé, devant les jambes à l'impact, puis par-dessus l'épaule du fond.
          aim(0,.41,.119,-.19,k);aim(1,-.37+.1*v,.119+.11*v,.19,k);toeLift[1]=mix(toeLift[1],-.9*v,k);
          const c=V(x+.06,1.6-dip,0);
          target(0,c.x+.62*cos(A),c.y+.62*sin(A),mix(.12,.36,u)-.6*v,k);
          at(A+size*(mix(-1.2,0,smooth(q*2-.3))+1.6*v),k,mix(-.3,.12,u)-.45*v);join(k);
          turnHead=mix(turnHead,mix(.45,1.25,v),k);headTilt+=.12*(1-v)*k;
        };
        const out=m?1-smooth((striking-m.active-m.recovery*.35)/(m.recovery*.65)):1,k=wind*out;
        // Au premier contact, la tête du club a déjà dépassé les pieds.
        const beatAt=striking<0?.62*smooth((striking+4)/4):.62+.38*smooth(striking/max(6,m?.active+1||0));
        if(a==='poster'){
          // Club dressé devant lui, regard au loin.
          hands[0].set(.64,1.22+idle,-.25);hands[1].set(-.06,1.13-idle,.37);turnTo(.2,.97,-.1);
          lean=.04;yaw=.62;turnHead=.82;feet=[V(.39,.122,-.17),V(-.36,.12,.2)];y+=.04;
        }else if(win)swing(.98+.02*sin(t*1.6),1);
        else if(run){hands[0].set(-.4+.1*sin(TAU*stride),1.3,-.48);turnTo(-.95,-.1,-.2)}
        else if(p.gliding){
          // Assis dans le vide, porté par son propre champ de gravité.
          const bob=.05*sin(t*6);
          stance(-.02,1.04+bob,.07,1.1,1);hands[0].set(.6,1.5+bob,-.26);hands[1].set(-.52,1.63-bob,.35);turnTo(.35,.93,-.1);
          feet[0].set(.4,.5+bob,-.2);feet[1].set(.02,.36+bob,.22);toeLift=[-.3,-.7];
        }else if(a==='jump'||a==='fall'){
          // Le club traîne derrière lui : il pend à la montée, il flotte à la descente.
          const up=saturate(.5+(p.vy??.26)*1.5);
          hands[0].set(-.4,mix(1.62,1.34,up),-.42);turnTo(-.9,mix(.75,-.3,up),-.2);hands[1].set(.62,mix(1.7,1.45,up),.3);
        }
        else if(guard){hands[0].set(.6,1.08,.1);turnTo(.1,1,0);hands[1].set(.63,1.62,.16)}
        else if(a==='dodge'){hands[0].set(-.18,1.2,-.25);turnTo(-.95,-.1,-.1)}
        else if(a==='hurt'||a==='flinch'||a==='stagger'||a==='tumble')turnTo(.75,.66,-.1);
        else if(a==='crouch')turnTo(.9,.4,-.1);
        else if(a==='rise')turnTo(.1,-1,0);
        // Couché, le club repose au sol le long du corps ; en roulade, il est gardé du côté opposé à la caméra, là où rien ne roule dessus.
        else if(a==='lying')turnTo((p.down?.side==='prone'?1:-1)*.2,-1,-.1);
        else if(a==='riseroll'||a==='techroll'){const u=smooth((f-.55)/.35);hands[0].lerp(V(.25,1.55,-.6),1-u);turnTo(.1,mix(-.1,-1,u),mix(-.99,-.1,u))}
        else if(a==='tech')turnTo(.4,-.9,-.25);
        else if(a==='getup'){}
        else if(a==='held'){turnTo(.8,.2,-.6);hands[0].z=min(hands[0].z,-.6)}
        else if(a==='throw'&&(p.hold?.key||p.act?.releaseKey)==='ult'){
          const n=p.hold?.n;
          if(n===undefined)swing(.62+.38*smooth(f*5),1-smooth((f-.6)/.4));
          else{
            // La main libre soulève la cible jusqu'au tee, puis rejoint l'autre pour armer le swing.
            const up=smooth(n/11);stance(-.04,1.07,.02,.85,1);
            hands[0].set(-.4,1.5,-.1);turnTo(-.75,.66,-.1);hands[1].set(.93,1.28+.55*up,.2);
            swing(.62*smooth((n-30)/6),smooth((n-12)/9));
          }
        }else if(a==='ledge'||a==='throw'||a==='grab')sling=true;
        else if(m&&poseAttack&&!geste){
          if(a==='jab'){stance(.16,1.06,.2,1.5);arm(0,.66,1.43);arm(1,-.42,1.5);turnTo(1,.04,0,hit)}
          else if(a==='jab2'){stance(.17,1.04,.24,.9+.6*beatAt);arm(0,.72,mix(1.85,1.22,beatAt));arm(1,-.4,1.35);at(mix(2.1,-.5,smooth(beatAt)),k)}
          else if(dash){stance(.3,.9,.5,1.6);plant(.75,-.6);arm(0,.8,1.12);turnTo(1,-.22,.05,k);join(k)}
          else if(a==='airD'){stance(-.1,1.12,.16,1.2);target(0,.52,mix(1.8,1.3,beatAt),.06,hit);turnTo(-.1,-1,0,k);join(k);kick(0,-.02,.52,-.8);kick(1,-.52,.68,-1)}
          else if(a==='airF'){stance(.08,1.08,mix(-.15,.45,beatAt),1.1);arm(0,.6,mix(2.2,1.2,beatAt));at(mix(2,-.75,smooth(beatAt)),k);join(k);kick(0,.35,.5,-.5);kick(1,-.45,.44,-.8)}
          else if(back){stance(-.12,1.08,-.3,mix(1.2,-.5,beatAt));target(0,mix(.2,-.62,beatAt),1.5,.2);at(mix(.9,3.4,smooth(beatAt)),k);kick(0,.3,.5,-.5);kick(1,-.4,.45,-.8);turnHead-=hit*2}
          else if(a==='air'){yaw+=TAU*stroke;const c=V(sin(yaw),0,cos(yaw));hands[0].lerp(V(.6*c.x,1.42,.6*c.z),hit);turnTo(c.x,-.06,c.z,k);join(hit);kick(0,.3,.52,-.6);kick(1,-.3,.44,-.8)}
          else if(a==='specialD'){
            // Le drapeau se plante d'un coup sec.
            stance(mix(-.05,.12,beatAt),mix(1.09,.95,beatAt),mix(-.1,.42,beatAt),1.35,k);target(0,.74,mix(2.15,1.22,smooth(beatAt)),-.1,k);target(1,.6,mix(2,1.06,smooth(beatAt)),.16,k);turnTo(.04,-1,0,k);plant(.5,-.45,k);
          }else if(high){
            // De bas en haut, jusqu'au-dessus de la tête.
            const q=smooth(beatAt);
            stance(.06,1.1,mix(.3,-.2,q),mix(.5,1.25,q),k);target(0,mix(.5,.42,q),mix(1.02,2.35,q),.2*(1-q),k);at(mix(-1.5,1.55,q),k);join(k);
            if(a==='specialU'||air){kick(0,.3,.5,-.6,k);kick(1,-.3,.28,-.8,k)}else plant(.45,-.42,k);headTilt+=.35*k*q;
          }else if(low){
            stance(.02,power?.72:.8,.42,power?.7:.45,k);plant(.62,-.55,k);
            if(power){
              // Le club rase le sol sur un tour complet.
              yaw+=TAU*turns*stroke;const c=V(sin(yaw-.6),0,cos(yaw-.6));target(0,.1+.5*c.x,.86,.5*c.z,k);turnTo(c.x,-.62,c.z,k);join(k);
            }else{target(0,.3+.25*beatAt,.98,.2,k);at(mix(-2.5,-.5,smooth(beatAt)),k,.1);join(k)}
          }else if(ult){
            stance(-.06,1.07,.04,.8,k);target(0,-.42,1.52,-.1,k);turnTo(-.72,.69,-.1,k);target(1,1.08,1.36+.1*sin(t*40)*hit,.18,k);plant(.4,-.42,k);
          // À la fin du geste, le club redescend par l'avant, comme il est monté.
          }else swing(beatAt-.45*smooth(1-out),k,a==='special'?.66:side&&!power?.8:1,a==='specialF'||power?.06:0);
        }
      }
      // Venus : tous ses gestes, coups compris, sont écrits dans venus/gestes.js avec les outils d'ici.
      if(G9&&!p.play&&!geste){
        if(a!==repos.a||!same)repos.t=t;repos.a=a;
        venusGestes.pose(p,t,{a,f,m,hit,predict,impact,striking,stroke,run,air,idle,beat,stride,calme:t-repos.t,x,y,lean,yaw,hands,feet,toeLift},
          {stance,plant,arm,target,aim,kick,regle:o=>{if('roll' in o)roll=o.roll;if('head' in o)turnHead=o.head;if('tilt' in o)headTilt=o.tilt;if('x' in o)x+=o.x;if('y' in o)y+=o.y;if('lean' in o)lean+=o.lean;if('yaw' in o)yaw+=o.yaw;if('sink' in o)sink=o.sink}});
      }
      // POSE DE CHARGE d'un smash : bassin bas, appuis ancrés, membre qui frappera armé loin derrière. Elle se prend pendant la
      // préparation, se tient tant que la commande est tenue, puis cède d'un coup à la détente. Seul le haut du corps vibre : les pieds restent.
      const armed=p.act?.loadAt||(charging&&power?1:armPose&&!a.startsWith('heavy')?round(m.prep*.35):0),load=armed&&striking<0?smooth((frame+1)/armed)*(1-min(1,hit)):0;
      if(load){
        const c=armPose,rel=p.act.held&&!charging?saturate((p.act.t-p.act.loadAt)/5):0;
        if(c&&!geste){
          const {s,h,f:F,toe}=c;stance(...s,load);
          for(let i=0;i<2;i++){target(i,...h[i],load);aim(i,...F[i],load);toeLift[i]=mix(toeLift[i],i===c.leg?toe??0:0,load)}roll=mix(roll,0,load);
          if(c.club)club.normalize().lerp(V(...c.club).normalize(),load).normalize();
        }
        // La puissance se lit dans le corps : il s'écrase, se vrille, respire, puis tremble. À la libération il se tasse encore, puis explose.
        const breath=sin(t*(4+5*tension)),shake=load*tension*.02;
        y-=load*(.075*tension+.055*sin(PI*rel)+.012*breath);lean+=load*(.07*tension+.012*breath);if(!golf)yaw-=load*.2*tension;
        for(let i=0;i<2;i++){hands[i].x+=shake*sin(t*61+i*2);hands[i].y+=shake*sin(t*53+i)+load*.014*breath}
        headTilt+=load*.05*tension;x+=load*.007*tension*sin(t*57);
      }
      if(p.land&&p.ground){
        // Amorti : les genoux plient en deux ou trois images selon la vitesse de chute, puis le corps se redresse ; le buste et les bras suivent.
        const u=1-p.land/(p.landMax||7),soft=feel.landing;
        const compression=soft?(u<.22?smooth((u+.1)/.32):1-smooth((u-.22)/.78))*min(1.5,.5+1.9*(p.fell||0))*soft:smooth(min(1,p.land/6));
        y-=compression*(rugby?.219:.103); lean+=compression*.157;
        if(soft&&rest)for(const h of hands)h.y-=compression*.13;
      }
      const onVolley=foot&&a==='ult'&&m&&p.act.t-m.prep<8;
      // Le ballon posé au pied n'a plus de place quand le corps est couché ou culbute.
      const holds=!!ball&&!p.ball&&!p.court&&!onVolley&&!(foot&&(a==='lying'||a==='tumble'||a==='getup'||sink<-.1));
      let tether=false,porte=1; // porte : part du ballon tenue par la main, le reste par la hanche (Malo)
      if(ball){
        ball.visible=holds;
        if(holds){
          if(basket){
            if(a==='idle'||run||poster){
              // Rebond parabolique. Les impacts coïncident avec le pas du son de jeu.
              const u=(t*60/(run?20:32))%1;
              const rise=4*u*(1-u),bHeight=poster?.641+idle:(.21+rise*(run?.648:.763))/height;
              const dist=poster?-.532:run?.474+.237*rise:-.312-.124*(1-rise);
              hands[1].set(dist+.082,max(.712,bHeight+.218),.471);
              ball.position.set(dist,bHeight,.488);
              handAngle=-2.826;
            }else if(a==='ledge'){
              ball.position.set(-.267,1.063,.341);
            }else if(a==='specialF'){
              const dx=.192+.469*cos(PI*stroke),h=(.21+.352*abs(cos(PI*stroke)))/height;
              ball.position.set(dx,h,.486);hands[1].set(dx+.053,h+.232,.428);
              handAngle=-2.692;
            }else{
              // Fixation au poignet après résolution cinématique pour éviter un ballon flottant.
              tether=true;
              handAngle=high||ult?1.196:a==='special'?-.637:quick||side?-.131:-.479;
              if(a==='jab')ballHand=0;
            }
            ball.rotation.z=t*(run?7:4);
          }else if(foot){
            // Le ballon suit le pied qui frappe (le plus haut) ; au sol il reste devant le pied avant, ou sous la semelle.
            const sole=feet[1].y>feet[0].y?feet[1]:feet[0],lift=charging&&power||p.ground&&sole.x<-.1?0:p.ground?saturate((sole.y-.25)/.35):1;
            const rest=V(run?.837+.192*cos(TAU*stride):a==='idle'||win||a==='special'&&p.act?.charging?feet[0].x+.05:.739,.211/height+(run?.078*abs(swing):0),.087);
            ball.position.copy(sole).add(V(.26,-.03,.096));
            if(p.ground&&!p.held)ball.position.lerpVectors(rest,ball.position,lift);
            if(a==='specialU'&&m&&striking>=0){
              // Arc-en-ciel : le talon lève le ballon par-dessus la tête, puis Téo prend appui dessus.
              ball.position.lerpVectors(V(feet[1].x+.1,feet[1].y+.1,.1),V(.3,2.55,.05),saturate(striking/8));
              if(striking>=8)ball.position.copy(feet[0]).add(V(.05,-.27,.05));
            }
            if(a==='specialD'&&p.act?.hit&&p.act.t-(p.act.recvT??p.act.t)<6)ball.position.set(...[[.82,.6],[.55,1.05],[.42,1.62],[.12,2.55]][p.act.recv??2],.1);
            ball.rotation.z=run?-TAU*stride*3:0;
          }else{
            ball.position.set(x+.173+sin(lean)*.316,y+.295,.541);
            ball.rotation.z=.47-lean*.644;
            if(geste){
              // Le ballon quitte la hanche pour prolonger le poing pendant le coup, puis y revient.
              tether=true;porte=smooth(min((frame+1)/3,(m.prep+m.active+m.recovery-frame)/6));
              hands[1].lerp(ball.position.clone().add(V(.218,-.051,.045)),1-porte);
            }else if(a==='specialU'){
              ball.position.lerp(V(.302,2.657,0),hit);
            }else if(!isGrip&&a!=='throw'&&a!=='specialF'&&a!=='ledge'&&!ult){
              hands[1].copy(ball.position).add(V(.218,-.051,.045));
            }else{
              ball.position.x-=.208;ball.position.z-=.239;
            }
          }
        }
      }

      // Attitude dirigée par une cinématique (`stand`, cinematiques.js) : elle remplace les cibles. legs à 0 garde le bassin et les pieds de l'animation.
      if(p.play){
        const {v}=p.play,souffle=rolling?0:idle,part=(i,dy)=>V(v[i],v[i+1]+dy,v[i+2]);
        [,,lean,yaw,turnHead,headTilt]=v;hands=[part(6,souffle),part(9,souffle)];club.copy(part(20,0)).normalize();handAngle=null;
        if(p.legs!==0){x=v[0];y=v[1]+souffle;roll=0;feet=[part(12,0),part(15,0)];toeLift=[v[18],v[19]]}
        // Hors énumération : une copie de la partie (duel.js, deepCopy) emporterait sinon toute la scène 3D avec les mains.
        Object.defineProperty(p,'fingers',{value:sides.map(l=>l.fingers),configurable:true});
      }

      // Le dépassement d'impact prolonge la pose au-delà de sa cible : jamais à travers le sol.
      if(p.ground&&!roll&&hit>1){for(const h of hands)h.y=max(h.y,.165);for(const f of feet)f.y=max(f.y,.119)}
      // Transitions sur les cibles IK, pas sur les os. Le contact, les coups reçus
      // et les prises restent immédiats même si le nombre d'images affichées baisse.
      if(!same||turn||a==='hurt'||a==='tumble'||a==='lying'||a==='flinch'||a==='stagger'||a==='held'||a==='throw'||a==='ledge'||hit===1){
        source=null;
      }else if(last.a!==a){
        source=last;transitionAt=last.t;
      }
      if(source){
        const duration=(poseAttack||a==='dodge'?2:run||air?3:4)*feel.blend;
        const k=max(hit,smooth((t-transitionAt)*60/duration));
        if(k>=1)source=null;
        else{
          x=mix(source.x,x,k);y=mix(source.y,y,k);
          lean=mix(source.lean,lean,k);
          sink=mix(source.sink,sink,k);
          const angle=(a,b)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
          yaw=angle(source.yaw,yaw);roll=angle(source.roll,roll);
          turnHead=angle(source.turnHead,turnHead);club.lerp(source.club,1-k).normalize();joint=mix(source.joint,joint,k);
          for(let i=0;i<2;i++){
            hands[i].lerp(source.hands[i],1-k);
            feet[i].lerp(source.feet[i],1-k);
            toeLift[i]=mix(source.toeLift[i],toeLift[i],k);
          }
        }
      }
      pivot.userData.bassin=hipTurn;
      last={player:p,a,t,xWorld:p.x??0,face:p.face,travelled,x,y,lean,yaw,roll,sink,turnHead,hands,feet,toeLift,club,joint};
      if(holds)ball.position.y-=1.152;
      body.scale.set(p.face<0?-height:height,height,height);
      // Pendant l'aú, la tête passe entre les épaules et le poids se transfère
      // d'un pied aux deux mains avant de repasser sur l'autre pied.
      const wheel=roda&&a==='specialF'&&p.ground, rotation=wheel?-roll:0;
      const rise=wheel?.248*smooth((rotation-1.62)/1.51)*smooth((4.65-rotation)/1.51):0;
      pivot.position.y=1.152+rise+sink;
      pivot.rotation.z=roll;
      // Coordonnées du squelette dans le repère du bassin.
      // Gabarit d'origine (hips0) et gabarit de l'athlète (hips) : les poses sont écrites pour le premier, puis
      // transportées sur le second en gardant les angles (épaule → main × allonge, hanche → pied × longueur de jambe).
      // Corps renversé (roue, salto) : le sol n'est plus sous le bassin, il n'est donc pas surélevé par la longueur de jambe.
      const strike=m&&p.act&&!p.act.charging&&!p.play?.vise?saturate(hit):0;
      const hips0=V(x,y-1.152,0),hips=V(x,(y+M.cog)*mix(1,legK,max(0,cos(roll)))-1.152,0);
      // La posture propre à l'athlète penche tout le haut du corps, bras compris (lean0 : buste tel que la pose l'a écrit).
      trunk.rotation.set(0,yaw,-lean,'ZXY');
      const lean0=trunk.quaternion.clone();
      lean+=M.lean;
      trunk.position.copy(hips);
      trunk.rotation.set(0,yaw,-lean,'ZXY');
      const posture=trunk.quaternion.clone().multiply(lean0.clone().invert());
      head.position.set(0,.62*M.torso+.207*M.neck+.223*M.head-.123,.027).applyQuaternion(trunk.quaternion).add(hips);
      head.rotation.set(.028,turnHead,headTilt-lean*.351,'ZXY');
      // Une main ne traverse pas le buste : une cible à l'intérieur ressort par la face la plus proche (devant, dos ou côté).
      const unturn=trunk.quaternion.clone().invert(),box=trunk.geometry.boundingBox||(trunk.geometry.computeBoundingBox(),trunk.geometry.boundingBox);
      const outside=w=>{
        const q=w.clone().sub(hips).applyQuaternion(unturn).divide(trunk.scale),m=.07;
        if(q.y<box.min.y||q.y>box.max.y||q.x<=box.min.x-m||q.x>=box.max.x+m||q.z<=box.min.z-m||q.z>=box.max.z+m)return;
        const faces=[['z',box.max.z+m,box.max.z+m-q.z],['z',box.min.z-m,q.z-box.min.z+m],['x',box.max.x+m,box.max.x+m-q.x],['x',box.min.x-m,q.x-box.min.x+m]];
        const [k,v]=faces.reduce((a,b)=>b[2]<a[2]?b:a);q[k]=v;
        w.copy(q.multiply(trunk.scale).applyQuaternion(trunk.quaternion).add(hips));
      };
      const local=w=>w.clone().sub(hips).applyQuaternion(unturn).divide(trunk.scale);
      // Section du buste : une ellipse dans le plan largeur-profondeur, plus fidèle qu'une boîte près des épaules.
      const ax=(box.max.x-box.min.x)*.45,cz=(box.max.z+box.min.z)/2,az=(box.max.z-box.min.z)*.45;
      const inside=w=>{const q=local(w);return q.y>box.min.y+.04&&q.y<box.max.y-.08&&(q.x/ax)**2+((q.z-cz)/az)**2<1};
      const depth=(A,B,from)=>{let n=0;for(let t=from;t<=1.001;t+=.1)n+=inside(A.clone().lerp(B,t));return n};
      const through=(A,B,from)=>depth(A,B,from)>0;
      // Même calcul que chain() : où tomberait le coude pour ce pôle.
      const bendAt=(A,B,dir,l1,l2)=>{const d=B.clone().sub(A),n=d.length(),x=along(n,l1,l2);d.normalize();
        return A.clone().addScaledVector(d,x).addScaledVector(dir.clone().addScaledVector(d,-dir.dot(d)).normalize(),sqrt(max(.002,l1*l1-x*x)))};
      // Deux mains passées chacune du côté de l'autre épaule (le buste a tourné sous des cibles fixes) : les bras se
      // croiseraient à travers la poitrine, chaque main reprend donc son côté. Pas pour un objet tenu, le club, ni une main posée au sol.
      const crossed=!(holds&&!foot)&&!golf&&min(hands[0].y,hands[1].y)>.6&&local(hands[0].clone().setY(hands[0].y-1.152)).x<-.1&&local(hands[1].clone().setY(hands[1].y-1.152)).x>.1;
      const tendre=(w,from,L)=>{const d=w.clone().sub(from),n=d.length();if(n<L)w.addScaledVector(d,min(.28,L-n)/n);if(p.ground&&!roll)w.y=max(w.y,.165-1.152)};
      const grip=V();
      for(let i=0;i<2;i++){
        const s=i?1:-1, limb=sides[i], {L1,L2,K1,K2,armK,legK}=own[i];
        const shoulder=V(-s*.314*width*M.shoulders,.564*M.torso,.015).applyQuaternion(trunk.quaternion).add(hips);
        const shoulder0=V(-s*.314,.564,.015).applyQuaternion(lean0).add(hips0);
        const hip=hips.clone().add(V(-s*.094*M.pelvis,.002,s*.137*width*M.pelvis)),hip0=hips0.clone().add(V(-s*.094,.002,s*.137));
        const toe=feet[i].clone(), wrist=hands[crossed?1-i:i].clone();
        toe.y-=1.152;wrist.y-=1.152;
        // Points de frappe : un membre tendu pendant un coup vise le même point du monde que l'ancien gabarit, pour que
        // l'impact tombe toujours dans la zone de touche du moteur, quelle que soit la stature (strike = 0 hors des coups).
        const world=v=>V(v.x/height,(v.y+1.152)/height-1.152,v.z/height);
        const toeHit=world(toe),wristHit=world(wrist),kickAt=smooth((toe.distanceTo(hip0)/1.122-.7)/.2),punchAt=smooth((wrist.distanceTo(shoulder0)/.852-.7)/.2);
        if(geste){
          // Un coup dessiné tendu l'est chez tous : un bras plus long que le gabarit va plus loin au lieu de se plier.
          tendre(wristHit,shoulder,.96*(L1+L2));if(toe.y>-.98)tendre(toeHit,hip,.985*(K1+K2));
        }
        toe.sub(hip0).multiplyScalar(legK).add(hip).lerp(toeHit,strike*kickAt);
        // Une main posée (au sol, au rebord) reste où elle est ; les autres suivent l'épaule et l'allonge de l'athlète.
        if(!pin)wrist.lerp(wrist.clone().sub(shoulder0).applyQuaternion(posture).multiplyScalar(armK).add(shoulder),smooth((wrist.y+1.152-.2)/.4));
        wrist.lerp(wristHit,strike*punchAt);
        // Match à filet (gestes-sport.js) : la main va au point exact du monde où le ballon se prend, quelle que soit la stature.
        if(p.play?.vise)wrist.lerp(wristHit,p.play.vise[i]);
        let support=0, palm=0;
        if(wheel){
          const angle=rotation;
          support=i?smooth((angle-4.03)/.49):1-smooth((angle-1.68)/.47);
          palm=i?smooth((angle-2.51)/.61)*(1-smooth((angle-4.29)/.48)):
            smooth((angle-1.35)/.57)*(1-smooth((angle-3.23)/.59));
          // Transporter la normale du sol dans le repère du bassin.
          const nx=sin(roll),ny=cos(roll);
          function align(point,k,clearance){
            const delta=(clearance-pivot.position.y-point.x*nx-point.y*ny)*k;
            point.x+=delta*nx;point.y+=delta*ny;
          }
          align(toe,support,.119);
          align(wrist,palm,i?.125:.15);
        }
        // Membres anatomiques : au plus 3 % d'étirement, et un coude ou un genou ne se ferme jamais sous 30°
        // (2·l·sin 15° = .518·l). Au-delà, la cible glisse le long de son axe au lieu de déformer le membre.
        // shortcut: la roue de Yara garde l'ancien allongement (.973/1.247) pour poser mains et pieds au sol, à revoir avec sa pose.
        outside(wrist);
        reach(wrist,shoulder,fold(L1,L2),(wheel?.973/.852:1.03)*(L1+L2));
        // Une main de l'autre côté du corps passe devant la poitrine (ou derrière le dos si elle y est déjà) au lieu de traverser le buste.
        const devant=()=>{if(!through(shoulder,wrist,.3))return;const q=local(wrist);q.z=q.z>=cz?max(q.z,box.max.z+.2):min(q.z,box.min.z-.2);wrist.copy(q.multiply(trunk.scale).applyQuaternion(trunk.quaternion).add(hips));reach(wrist,shoulder,fold(L1,L2),(wheel?.973/.852:1.03)*(L1+L2))};devant();
        // Le bassin accompagne la foulée : la hanche de la jambe qui avance part devant.
        if(hipTurn)hip.sub(hips).applyAxisAngle(UP,hipTurn).add(hips);
        reach(toe,hip,fold(K1,K2),(wheel?1.247/1.122:1.03)*(K1+K2));
        // Le genou suit l'avant de la jambe ; s'il passait sous le sol (fente basse, jambe arrière), la hanche
        // tourne la jambe du plus petit angle qui le garde au-dessus (.24 : épaisseur d'une cuisse en pantalon large).
        const kneeTo=front(toe,hip).add(V(0,.131,s*.346)),legAxis=toe.clone().sub(hip).normalize();
        let best=kneeTo.clone(),high=-Infinity;
        for(const turn of [0,.5,-.5,1,-1,1.6,-1.6]){
          const t=kneeTo.clone().applyAxisAngle(legAxis,turn),y=bendAt(hip,toe,t,K1,K2).y;
          // Couché ou en culbute, ce repère tourne avec le corps : le sol n'y est plus en bas, et c'est le corps qui se pose.
          if(y>-1.152+.24||sink||a==='tumble'){best=t;break}
          if(y>high){high=y;best=t}
        }
        kneeTo.copy(best);
        chain(limb.thigh,limb.shin,hip,toe,kneeTo,K1,K2);
        if(golf&&i&&!p.court){
          // Le club se place une fois les jambes, le buste et le bras qui le tient connus.
          if(sling)grip.set(.25,.79*M.torso,-.25).applyQuaternion(trunk.quaternion).add(hips);else poing(grip,sides[0].fingers);
          if(sling)club.set(-.62,-.78,-.02).applyQuaternion(trunk.quaternion);
          contourner(grip,club,joint>.5?[sides[0].lower,limb.upper,limb.lower]:[sides[0].lower]);
          if(p.ground&&!sling){
            // La tête ne traverse jamais le sol, que le corps soit debout, incliné ou couché (up : la verticale vue du bassin).
            // Plus le club s'incline, plus sa pointe ou son talon descend. Un corps couché est remonté ensuite de son épaisseur.
            const up=V(sin(roll),cos(roll),0);
            for(let i=0;i<4;i++){
              const low=min(.95,(.1-.2*saturate(-sink)+club.x*(club.x<0?-.36:.14)*up.y-pivot.position.y-grip.dot(up))/CLUB),now=club.dot(up);
              if(now<low)club.addScaledVector(up,-now).setLength(sqrt(1-low*low)).addScaledVector(up,low);
            }
          }
          if(joint){
            const hold=grip.clone().addScaledVector(club,.17);
            wrist.lerp(hold.addScaledVector(hold.clone().sub(shoulder).normalize(),-.07),joint);reach(wrist,shoulder,fold(L1,L2),1.03*(L1+L2));devant();
          }
        }
        const elbow=lin&&i&&a==='special'?V(-.697+hit*2.088,-.983,.45):
          muay&&(a==='jab3'&&!i||a==='up'&&i)?V(-.697+hit*2.1,-.913+hit*1.37,s*.31):
          // Coudes tournants : les deux coudes écartés sur les côtés du buste, à hauteur d'épaule (fiche d'Arun).
          muay&&a==='air'?V(-s,.15,0).applyQuaternion(trunk.quaternion):
          // Le coude pointe à l'opposé de l'avant du bras (repère du buste) : jamais plié à l'envers. S'il devait entrer
          // dans le buste, il prend parmi bas, devant et devant-haut la direction naturelle qui y entre le moins.
          (()=>{
            const d=local(wrist).sub(local(shoulder)).normalize(),out=V(-s,0,0);
            const ant=d.y>.985?V(0,0,-1):V(0,0,1).applyQuaternion(turnLimb.setFromUnitVectors(DOWN,d));
            const tries=[ant.negate().addScaledVector(out,.42),V(0,-1,0).addScaledVector(out,.8),V(0,-.6,1).addScaledVector(out,.5),V(0,.3,1).addScaledVector(out,.4)]
              .map(t=>t.applyQuaternion(trunk.quaternion));
            // Un bras qui pend (vu du buste) ne plie jamais le coude vers l'avant : ce pôle-là coûte plus que traverser le buste.
            const inverted=e=>{const u=local(e).sub(local(shoulder)).normalize();if(u.y>=-.5)return 0;
              const l=local(wrist).sub(local(e)).normalize(),perp=l.addScaledVector(u,-l.dot(u));
              return perp.length()>.34&&perp.normalize().dot(V(0,0,1).applyQuaternion(turnLimb.setFromUnitVectors(DOWN,u)))<-.85?1:0};
            const cost=t=>{const e=bendAt(shoulder,wrist,t,L1,L2);return 3*inside(e)+depth(shoulder,e,.3)+depth(e,wrist,0)+20*inverted(e)};
            let best=tries[0],low=cost(best);for(const t of tries.slice(1)){if(!low)break;const c=cost(t);if(c<low){best=t;low=c}}
            return best;
          })();
        chain(limb.upper,limb.lower,shoulder,wrist,elbow,L1,L2);
        limb.shoe.position.copy(toe);
        const toeAngle=mix(rolling||toe.y>-.975?toeLift[i]:0,i?rotation-TAU:rotation,support);
        limb.shoe.rotation.set(0,i?-.34:.169,toeAngle,'ZXY');
        limb.fingers.position.copy(wrist);
        const angle=handAngle!==null&&ballHand===i?handAngle:Math.atan2(wrist.y-knee.y,wrist.x-knee.x);
        const flat=rotation+(i?0:PI);
        const palmAngle=angle+Math.atan2(sin(flat-angle),cos(flat-angle))*palm;
        // La main prolonge l'avant-bras en 3D : sans la profondeur, un avant-bras tourné vers l'arrière tordait le poignet.
        const free=handAngle===null||ballHand!==i?1-palm:0;
        limb.fingers.rotation.set(s*.18,-Math.atan2((wrist.z-knee.z)*free,Math.hypot(wrist.x-knee.x,wrist.y-knee.y)),palmAngle,'ZYX');
        if(tether&&i===ballHand){
          const pris=wrist.clone().add(V(.194*cos(angle),.194*sin(angle),.123));
          if(rugby)ball.position.lerp(pris,porte);else ball.position.copy(pris);
          if(p.ground)ball.position.y=max(ball.position.y,.215/height-1.152);
        }
        const tail=tails[i];tail.visible=!foot&&!rugby&&!lin&&!muay&&!nage&&!golf&&!V9&&M.belt>0;tail.scale.y=M.belt||1;
        tail.position.copy(hips).add(V(-.103,.052,s*.156*M.pelvis));
        tail.rotation.set(0,s*.394,(run?-.631:.091)+s*.208+beat*.149);
      }
      if(golf){
        stick.visible=!p.court;stick.position.copy(grip).addScaledVector(club,CLUB);
        stick.rotation.set(Math.asin(max(-1,min(1,-club.z))),0,Math.atan2(club.x,-club.y),'ZXY');
      }
      if(p.racket&&!racket){racket=courtMoves.racket(p.i);racket.name='club-raquette';racket.castShadow=true;pivot.add(racket)}
      if(racket)racket.visible=!!p.racket;
      if(p.racket){
        // Sans pose dirigée (course, saut, technique) : la raquette prolonge l'avant-bras, tête haute.
        const dir=p.play?club:racketRest;
        racket.position.copy(sides[1].fingers.position).addScaledVector(dir,courtMoves.LONG);
        racket.rotation.set(Math.asin(max(-1,min(1,-dir.z))),.75,Math.atan2(dir.x,-dir.y),'ZXY');
      }
      const awake=ult||win||poster||p.hold?.key==='ult'?3:p.arms||0;
      spirits.forEach((segments,n)=>{
        const k=n>>1,i=n%2,s=i?1:-1;
        for(const o of segments)o.visible=k<awake;
        if(k>=awake)return;
        const shoulder=V(-s*.231*M.shoulders,(.538-.094*k)*M.torso,-.093).applyQuaternion(trunk.quaternion).add(hips);
        // Au repos, ils s'ouvrent en éventail de part et d'autre de la tête.
        const open=(i?2.04+.53*k:1.1-.53*k)+.073*sin(t*3.1+n*1.7);
        const wrist=V(.91*cos(open),.91*sin(open),-.16).add(shoulder);
        if(p.hold?.key==='ult'){
          const punch=.5+.5*sin(p.hold.n*1.05+n*TAU/6);
          wrist.set(mix(.03,1.17,punch),.287+.37*(k-1)+.11*s,s*.21).add(hips);
        }
        chain(segments[0],segments[1],shoulder,wrist,V(-.24,-.87,s*.34),.452);
        segments[2].position.copy(wrist);
        segments[2].rotation.set(s*.18,0,Math.atan2(wrist.y-knee.y,wrist.x-knee.x),'ZXY');
      });
    }
    // Contact au sol : au sol, aucune pièce du corps ne descend sous le plancher. Les volumes des morphologies
    // (tibia épais, grand pied, longue nuque) remontent le corps du strict nécessaire au lieu de traverser le sol.
    const solid=[],probe=V();
    pivot.traverse(o=>{if(o.isMesh&&!/ballon|club|esprit/.test(o.name))solid.push(o)});
    const rawPose=pose;
    const parts={};pivot.traverse(o=>{if(o.isMesh)parts[o.name]=o});
    ecusson(trunk,M.look?wardrobe.signe(M):kit===skin?null:SIGNES[id],M);
    const rig={id,root,body,pivot,parts,dims:window.sparkClips?.dimsOf(M),extras:pivot.children.filter(o=>/^ceinture|^esprit/.test(o.name))};
    pose=(p,t)=>{
      rawPose(p,t);
      if(body.visible)window.sparkClips?.hook(rig,p,t);
      if(!p.ground||!body.visible)return;
      pivot.updateMatrix();
      // Un pied posé plus bas que le corps (marche, pente) a le droit d'y rester.
      const floor=p.play?.plancher||0;let low=floor;
      for(const o of solid){
        if(!o.visible)continue;
        o.updateMatrix();
        for(const q of supportOf(o.geometry)){const y=probe.copy(q).applyMatrix4(o.matrix).applyMatrix4(pivot.matrix).y;if(y<low)low=y}
      }
      if((low-=floor)<0){
        pivot.position.y-=low;
        // Un ballon qui rebondit au sol garde son rebond (calé sur le son), seul le corps remonte.
        if(ball&&ball.position.y<-.65)ball.position.y+=low;
      }
    };
    if(mains9){Object.assign(mains9,{pivot,mains:[parts['main-1'],parts.main1],pieds:[parts['pied-1'],parts.pied1],buste:parts.veste});const corps=pose;pose=(p,t)=>{corps(p,t);if(body.visible)G9.tenir(mains9,p,t)}}
    if(V9){V9.monter(rig,c9,M,mat);const corps=pose;pose=(p,t)=>{corps(p,t);if(body.visible)V9.poser(rig,p,t)}}
    pose({face:1,ground:true},0);
    // Mouvement secondaire : mèches, capuche et sac ont du retard sur le corps (locomotion.Ressort). À appeler une fois le corps placé dans le monde.
    const traine=[head,trunk].map((o,i)=>({o,geo:o.geometry,at:i?V(0,.6,-.25):V(0,.1,-.2),r:new locomotion.Ressort(i?{raideur:260,amorti:13,air:.004,borne:.07}:{raideur:230,amorti:11,air:.0065,borne:.13})})).filter(q=>q.geo.userData.souples),
      sac={r:new locomotion.Ressort({raideur:340,amorti:12,air:.0008,borne:.055})},point=V(),inverse=new T.Matrix4();
    rig.suivre=function(t){
      if(V9)V9.suivre(rig,t);
      const retard=(o,at,r)=>{point.copy(at).applyMatrix4(o.matrixWorld);const d=r.suivre(point.x,point.y,point.z,t);point.x+=d[0];point.y+=d[1];point.z+=d[2];return point.applyMatrix4(inverse.copy(o.matrixWorld).invert()).sub(at)};
      for(const q of traine){
        q.o.updateWorldMatrix(true,false);const d=retard(q.o,q.at,q.r);
        if(!q.a){if(d.length()<.004)continue;q.o.geometry=q.geo.clone();q.a=q.o.geometry.attributes.position;q.b=q.geo.attributes.position.array}
        else if(d.length()<.0008&&q.calme)continue;
        q.calme=d.length()<.0008;for(const [i,w] of q.geo.userData.souples){q.a.array[i]=q.b[i]+d.x*w;q.a.array[i+1]=q.b[i+1]+d.y*w;q.a.array[i+2]=q.b[i+2]+d.z*w}
        q.a.needsUpdate=true;
      }
      const o=this.pack;if(!o)return;
      trunk.updateWorldMatrix(true,false);sac.at??=V(0,-.05,-.3);const d=retard(trunk,sac.at,sac.r);
      // Il tape contre le dos sans y entrer, se tasse en retombant et penche dans les virages.
      o.position.set(d.x*.7,d.y,min(.006,d.z));o.scale.y=1+max(-.07,min(.07,d.y*1.1));o.rotation.set(max(-.1,min(.22,-d.z*2.2)),0,-d.x*3.2);
    };
    // Lueur de charge : la même matière à facettes, éclairée de l'intérieur et sur ses contours, le temps que l'énergie est dans le corps.
    let hot=null;
    const glow=(color,k)=>{
      if(!k&&!hot)return;
      if(!hot){
        hot=mat.clone();hot.userData={tint:{value:new T.Color()},power:{value:0}};
        hot.onBeforeCompile=function(shader){
          T.Material.prototype.onBeforeCompile.call(this,shader);shader.uniforms.tint=hot.userData.tint;shader.uniforms.power=hot.userData.power;
          shader.fragmentShader='uniform vec3 tint;uniform float power;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
            'float edge=1.-abs(normal.z);outgoingLight=mix(outgoingLight,tint*(.35+dot(outgoingLight,vec3(.4))),.15*power)+tint*power*(.04+.95*edge*edge*edge);\n#include <opaque_fragment>');
        };
      }
      hot.userData.power.value=k;if(k)hot.userData.tint.value.set(color);
      root.traverse(o=>{if(o.material===(k?mat:hot))o.material=k?hot:mat});
    };
    const objet={...rig,pose,glow,skin:mat,morph:M,lengths:{bras:L1,'avant-bras':L2,cuisse:K1,jambe:K2},frappe:false};
    root.traverse(o=>{if(o.isMesh)o.onBeforeRender=(r,s,c,g,m)=>{m.stencilRef=objet.frappe?1:0}});
    return objet;
  };
})();
