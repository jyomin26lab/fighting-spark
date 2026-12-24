'use strict';
// CHIMÈRE-09, le corps. D'après SPARK-Concepts/Chimere-09.png : 1 pixel de l'image = 0,00373 unité (bas des semelles à y = 985).
// Même contrat que makeAthlete (root > body > pivot > pièces nommées, pose, glow) : portraits, collisions, fantômes et cinématiques le lisent sans exception.
// Repères : le buste regarde +z, sa droite (le bras colossal) est en -x ; un membre s'étire le long de +y, une main ou un pied pointe vers +x.
// Le squelette et les gestes sont dans gestes.js.
(()=>{
 const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,PI,abs,max,min,sign}=Math;
 const TONES=[
  {rock:[0x3b2946,0x2c1d38,0x4a3458],suit:0x2a2149,suit2:0x201a3a,short:0x322a63,short2:0x272050,cream:0xf3dccd,cream2:0xd9bdb2,shade:0xa98d8c,belt:0xc9252f,trim:0x9c1f2c,dark:0x1a1426},
  {rock:[0x2b3a45,0x1c2a36,0x3a4d5a],suit:0x40202c,suit2:0x331822,short:0x7a1f33,short2:0x621729,cream:0x4a4560,cream2:0x3b364e,shade:0x2b2739,belt:0xe9c04a,trim:0xe9c04a,dark:0x14161e}];
 const RED=0xff0000,HOT=0xff4a00,HOTTER=0xffc800; // lumière : rouge = part de la couleur du Spark, vert = part de blanc incandescent

 // Boîte à outils : anneaux de points reliés par de grands plans. Un anneau tourne de +z vers +x, comme dans sculpt.
 const tools=tri=>{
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

 // Matière lumineuse : couleur du Spark en cours, qui passe aux neuf teintes quand les signatures prennent le contrôle (multi).
 const NINE=[0xffa53c,0x3fd3ff,0xc6f21a,0xff7a3c,0x38b6ff,0xb06bff,0xffc02e,0x2ee6d0,0xe58bff].map(c=>new T.Color(c));
 function glowing(color,{opacity=1,rim=false,heat=false}={}){
  const m=new T.MeshBasicMaterial({color,vertexColors:true,transparent:opacity<1,opacity,depthWrite:opacity===1,side:rim?T.FrontSide:T.DoubleSide});
  const U=m.userData={multi:{value:0},beat:{value:0},nine:{value:NINE},rim:{value:rim?1:0},heat:{value:heat?1:0}};
  m.onBeforeCompile=function(s){
   T.Material.prototype.onBeforeCompile.call(this,s);Object.assign(s.uniforms,{uMulti:U.multi,uBeat:U.beat,uNine:U.nine,uRim:U.rim,uHeat:U.heat});
   s.vertexShader='varying vec3 vHere;varying vec3 vEye;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvHere=(modelMatrix*vec4(transformed,1.)).xyz;vEye=mvPosition.xyz;');
   s.fragmentShader='varying vec3 vHere;varying vec3 vEye;uniform float uMulti,uBeat,uRim,uHeat;uniform vec3 uNine[9];\n'+s.fragmentShader.replace('#include <opaque_fragment>',
    `if(uHeat>0.)outgoingLight=diffuse*vColor.r+vec3(1.,.9,.74)*vColor.g*.95;
     if(uMulti>0.){float h=mod(floor(vHere.y*2.6+vHere.x*1.7+uBeat*3.),9.);outgoingLight=mix(outgoingLight,uNine[int(h)]*(.5+.5*vColor.r)+vec3(vColor.g*.6),uMulti);}
     if(uRim>0.){vec3 n=normalize(cross(dFdx(vEye),dFdy(vEye)));float e=1.-abs(dot(n,normalize(vEye)));outgoingLight*=.55+1.5*e*e;diffuseColor.a*=.55+.6*e;}
     #include <opaque_fragment>`);
  };
  return m;
 }

 // Ballon de tous les sports : cinq quartiers cousus ensemble (basket, football, golf, tennis, volley), dans la même énergie rouge.
 const ballGeo=()=>sculpt('chimere-ballon',(L,O,R,tri)=>{
  const geo=new T.IcosahedronGeometry(1,4),v=geo.attributes.position,foot=new T.IcosahedronGeometry(1).attributes.position,B=tools(tri),r=.31;
  const at=(a,h,k=1.012)=>{const c=Math.sqrt(1-h*h);return [r*k*c*cos(a),r*k*h,r*k*c*sin(a)]},step=PI*2/5;
  for(let i=0;i<v.count;i+=3){
   const p=[0,1,2].map(k=>V().fromBufferAttribute(v,i+k)),m=p[0].clone().add(p[1]).add(p[2]).normalize(),a=(Math.atan2(m.z,m.x)+PI*2)%(PI*2),n=Math.floor(a/step);
   let col=[0xff4a1c,0xff6a42,0xf53a2e,0xff6a1c,0xff5232][n];
   if(n===1)for(let j=0;j<foot.count;j++)if(m.dot(V().fromBufferAttribute(foot,j))>.93)col=0x5a1024;
   if(n===2&&i/3%3===0)col=0xc22a35;
   if(n===4)col=[0xff5232,0xff9068,0xd23428][Math.floor((m.y+1)*3.2)%3];
   tri(...p.map(q=>q.multiplyScalar(r).toArray()),col);
  }
  const seam=0x4a0f1e,line=(f,c,w=.0075,k=9)=>{const pts=Array.from({length:k+1},(_,i)=>f(i/k));B.path(c,pts,w)};
  for(let n=0;n<5;n++)line(q=>at(n*step,-.985+1.97*q),seam,.011,12);
  line(q=>at(step*q,0),seam);for(const d of [.25,.75])line(q=>at(step*(d+(d<.5?-1:1)*.16*(2*q-1)**2*-1),-.96+1.92*q),seam); // basket
  line(q=>at(3*step+step*(.5+.36*sin(q*PI*2)),-.85+1.7*q),0xfff1dc,.011,14); // tennis
  geo.dispose();
 });

 const names={};
 // alt : l'autre tenue, pour deux chimères en Versus.
 window.makeChimera=(alt=false)=>{
  const C=TONES[+alt],root=new T.Group(),body=new T.Group(),pivot=new T.Group();root.add(body);body.add(pivot);
  const skin=sculpt('chimere-vide',()=>{}).material;
  // Quatre matières lumineuses : fissures, noyau, œil, énergie cyan. Une matière par bras spectral : chacun peut prendre la couleur d'un athlète.
  const lights={seam:glowing(0xff3b2e,{heat:true}),core:glowing(0xff2f24,{heat:true}),eye:glowing(0xff2a20),cyan:glowing(0x35e6ff),heart:glowing(0xffffff)};
  const ghosts=Array.from({length:6},()=>glowing(0x8f74ff,{opacity:.62,rim:true}));
  const surface=col=>C.rock.includes(col)?[.5,.12]:col===C.cream||col===C.cream2?[.82,0]:col===C.belt?[.7,0]:[.78,0];
  const add=(name,build,parent=pivot,material)=>{
   const m=sculpt('chimere-'+Number(alt)+'-'+(names[name]||name),(L,O,R,tri)=>build(tools(tri),R,tri),{contrast:1.1,surface});
   m.name=name;if(material){m.material=material;m.castShadow=m.receiveShadow=false}parent.add(m);return m;
  };

  // ── Tête : mannequin brisé. Masque clair fendu à sa droite, chair sombre autour de l'œil à sa gauche.
  const head=add('visage',B=>{
   B.hull([B.plate(-.2,.07,.075,.012,.09,.5),B.plate(-.13,.125,.13,.008,.055,.5),B.plate(-.02,.165,.185,0,.015,.5),B.plate(.1,.18,.2,-.004,-.005,.5),B.plate(.2,.155,.175,-.01,-.02,.5),B.plate(.275,.09,.105,-.02,-.025,.5)],
    (i,j)=>j>1&&(i===2||i===1&&j===4)?C.dark:j===1?C.cream2:C.cream);
   // Éclats du crâne : le sommet n'est pas fini.
   B.hull([B.plate(.25,.1,.11,-.03,-.01,.4),B.plate(.325,.075,.08,-.042,.0,.4)],C.cream);B.box(C.cream2,-.1,.235,.06,.09,.07,.1,.3,.7);B.box(C.cream2,.06,.25,-.08,.08,.06,.1,.3,.7);
   // Arcade, nez, pommette.
   B.hull([[[-.172,.075,.115],[-.02,.05,.215],[-.02,.085,.225],[-.17,.115,.12]],[[-.165,.09,.13],[-.012,.066,.236],[-.012,.1,.24],[-.16,.125,.13]]],C.cream);
   B.tri([-.03,.085,.2],[-.034,-.045,.2],[.004,-.04,.262],C.cream2);B.tri([.004,-.04,.262],[.034,-.045,.196],[.008,.085,.206],C.shade);B.tri([-.03,.085,.2],[.004,-.04,.262],[.008,.085,.206],C.cream);B.tri([-.034,-.045,.2],[.034,-.045,.196],[.004,-.04,.262],C.shade);
   // Chair sombre : large éclat manquant autour de l'œil, jusqu'à la tempe.
   const flesh=C.dark,F=(...p)=>{for(let i=1;i<p.length-1;i++)B.both(p[0],p[i],p[i+1],flesh)};
   F([.014,.032,.217],[.1,.005,.193],[.176,.05,.1],[.186,.13,.06],[.12,.155,.165],[.03,.115,.214]);F([.186,.13,.06],[.176,.05,.1],[.188,.03,-.02],[.186,.15,-.03]);F([.03,.115,.214],[.12,.155,.165],[.186,.13,.06],[.17,.215,.05],[.105,.2,.14]);
   // Paupière close et fentes du masque.
   B.path(C.trim,[[-.145,.035,.153],[-.095,.022,.19],[-.045,.03,.207]],.006);
   B.path(C.shade,[[-.03,.27,.115],[-.055,.2,.165],[-.03,.15,.202],[-.07,.1,.214]],.005);B.path(C.shade,[[-.055,.2,.165],[-.11,.17,.155]],.005);B.path(C.shade,[[-.14,-.01,.15],[-.1,-.05,.178],[-.115,-.09,.15]],.005);
   // L'oreille qui lui reste.
   B.hull([[[.165,-.05,.0],[.2,-.045,-.02],[.2,.06,-.03],[.165,.07,.0]],[[.19,-.05,.02],[.225,-.035,-.01],[.225,.05,-.02],[.19,.06,.02]]],C.cream2);
  });
  const jaw=add('machoire',B=>{B.hull([B.plate(-.235,.055,.05,.012,.115,.5),B.plate(-.185,.092,.075,.012,.1,.5),B.plate(-.125,.1,.07,.012,.1,.45)],(i,j)=>j===1?C.cream2:C.cream)},head);
  // Rictus : une bouche trop large, qui monte jusqu'à la pommette du côté de l'œil.
  const grin=add('rictus',B=>{
   const q=i=>{const u=i/6;return [-.088+.225*u,-.108+.012*sin(u*PI)*-1+.072*u*u,.183+.028*sin(u*PI)-.07*u*u]},h=i=>.017+.02*sin(PI*(i+.6)/7);
   for(let i=0;i<6;i++){const a=q(i),b=q(i+1),u=h(i),w=h(i+1);
    B.both([a[0],a[1]-u,a[2]],[b[0],b[1]-w,b[2]],[b[0],b[1]+w,b[2]],0x3a0d18);B.both([a[0],a[1]-u,a[2]],[b[0],b[1]+w,b[2]],[a[0],a[1]+u,a[2]],0x3a0d18);
    // Dents : deux rangées serrées, juste devant.
    for(const [lo,hi] of [[-.86,-.06],[.06,.82]]){const z=.006,A=[a[0]+.003,a[1]+u*lo,a[2]+z],D=[b[0]-.003,b[1]+w*lo,b[2]+z],E=[b[0]-.003,b[1]+w*hi,b[2]+z],G=[a[0]+.003,a[1]+u*hi,a[2]+z];B.both(A,D,E,0xfff6e6);B.both(A,E,G,0xf1e2d0)}}
  },head);
  const lips=add('bouche',B=>B.path(0x3a0d18,[[-.07,-.112,.186],[.0,-.106,.206],[.075,-.112,.18]],.007),head);
  const eye=add('oeil',B=>{B.both([.036,.062,.2255],[.09,.036,.211],[.148,.092,.163],0xffffff);B.both([.036,.062,.2255],[.148,.092,.163],[.082,.094,.212],0xffffff);
   B.path(0xff8a8a,[[.03,.052,.224],[.092,.028,.21],[.156,.09,.158]],.004)},head,lights.eye);

  // ── Buste : combinaison sombre, plaques de poitrine articulées sur le noyau, veste de judo sans manches et déchirée.
  const trunk=add('veste',B=>{
   const rows=[[-.12,.33,.25,0,0],[.12,.36,.27,0,0],[.4,.55,.36,-.02,.02],[.68,.72,.42,-.04,.03],[.9,.72,.4,-.05,.0],[1.02,.44,.3,-.02,-.02],[1.1,.2,.2,0,.06]];
   B.hull(rows.map(r=>B.plate(...r,.42)),(i,j)=>i%3?C.suit:C.suit2);
   // Col : la nuque plonge vers l'avant.
   B.hull([B.plate(1.0,.24,.2,0,.07,.4),B.plate(1.14,.15,.15,0,.14,.4),B.plate(1.2,.12,.12,0,.17,.4)],C.suit2);
   // Veste ouverte : une coque du revers gauche au revers droit, un bandeau rouge le long du bord.
   const coat=[[-.06,.42,.33,.26],[.14,.47,.37,.36],[.4,.68,.48,.46],[.66,.88,.55,.44],[.9,.9,.52,.42],[1.05,.66,.42,.5],[1.13,.34,.27,.62]];
   const ring=([y,rx,rz,a],j)=>{const l=[a,a+.2,a+.27,a+.85,PI*.62,PI*.82];return [...l,...l.map(q=>2*PI-q).reverse()].map(q=>{const s=sin(q),c=cos(q),p=1/Math.pow(Math.pow(abs(s),4)+Math.pow(abs(c),4),1/4);
     return [rx*s*p-.02*j/3,y+(j?0:.05*(Math.round(q*7)%2?1:-1)),rz*c*p+.02]})};
   const R=coat.map(ring),n=R[0].length;
   for(let j=1;j<R.length;j++)for(let i=0;i<n-1;i++){
    const red=i===1||i===n-3,col=red?C.trim:(i+j)%3?C.cream:C.cream2;
    B.both(R[j-1][i],R[j-1][i+1],R[j][i],col,C.shade);B.both(R[j][i],R[j-1][i+1],R[j][i+1],col,C.shade);
   }
   // Épaisseur du revers, vue de face.
   for(const i of [0,n-1])for(let j=1;j<R.length;j++){const a=R[j-1][i],b=R[j][i],k=i?-1:1,c=[a[0]-k*.03,a[1],a[2]-.09],d=[b[0]-k*.03,b[1],b[2]-.09];B.both(a,b,c,C.cream2);B.both(b,d,c,C.cream2)}
   // Emmanchures arrachées : une couronne de grands lambeaux en pointe, devant et derrière, qui recouvre la naissance du bras.
   for(const s of [-1,1])for(const f of [1,-1]){
    const big=s<0,cx=s*(big?.6:.58),cy=.74,z=f*(big?.5:.4),tips=big?[[1.2,.5,.5],[.5,.47,.5],[-.15,.52,.5],[-.9,.68,.55]]:[[1.0,.56,.5],[.38,.68,.46],[-.2,.64,.44],[-.85,.62,.5]];
    const on=(a,r,q)=>[cx+s*r*cos(a),cy+r*sin(a),q];
    tips.forEach(([a,r,w],i)=>{const c=(i+(f>0))%2?C.cream:C.cream2,A=on(a-w,.27,z),D=on(a+w,.27,z),tip=on(a+(i%2?.1:-.08),r,z+f*(big?.17:-.12)),m=on(a+.04,.42,z+f*(big?.17:.05));
     B.both(A,m,tip,c,C.shade);B.both(m,D,tip,c,C.shade);B.both(A,D,m,c,C.shade);B.both(A,D,[s*.52,cy+.12*sin(a),z+.02*f],C.cream2,C.shade)});
   }
  });
  // Fissures du col, vues sur l'image à la base du cou.
  add('fissure-col',B=>{B.path(HOT,[[-.2,1.04,.3],[-.17,.88,.42],[-.06,.8,.462]],.016);B.path(RED,[[-.17,.88,.42],[-.26,.84,.45]],.012);B.path(RED,[[.16,1.0,.33],[.12,.9,.42]],.01)},trunk,lights.seam);
  // Plaques de poitrine : la charnière est à leur bord extérieur, le noyau est derrière.
  const plates=[-1,1].map(s=>{const m=add('plaque'+s,B=>B.hull([[[0,.3,.42],[.34,.36,.4],[.43,.62,.38],[.3,.86,.38],[0,.84,.42]],[[0,.3,.475],[.3,.38,.465],[.38,.62,.455],[.26,.82,.445],[0,.8,.47]]].map(r=>(s>0?r:r.slice().reverse()).map(([x,y,z])=>[s*(x-.42),y,z-.43])),(i,j)=>i%3?C.suit:C.suit2),trunk);
   m.position.set(s*.42,0,.43);return m});
  const heart=add('coeur',B=>{B.box(0xffffff,0,.58,.39,.52,.42,.1,.4);for(let i=0;i<5;i++)B.bar(0xffd9c8,[-.3+.12*i,.36,.45],[-.18+.1*i,.8,.45],.012)},trunk,lights.heart);
  const core=add('noyau',B=>{B.star(0,0,0,[.4,.24,.46,.26],HOT,0xfff000,.2,.06)},trunk,lights.core);core.position.set(.01,.6,.5);
  const halo=add('halo',B=>B.star(0,0,0,[.56,.4,.62,.42],0x300000,0xc00000,.34,.02),core,(()=>{const m=glowing(0xff2f24,{opacity:.5,heat:true});m.blending=T.AdditiveBlending;return m})());halo.position.z=-.012;

  // ── Bassin : ceinture nouée, haut du short, pans de veste en lambeaux sur sa hanche droite.
  const hips=add('bassin',B=>{
   B.hull([B.plate(-.34,.34,.27,0,0,.4),B.plate(-.12,.42,.33,0,0,.4),B.plate(.02,.37,.29,0,0,.4)],(i,j)=>i%3?C.short:C.short2);
   B.hull([B.plate(-.01,.42,.34,0,0,.4),B.plate(.15,.4,.325,0,0,.4)],(i)=>i%3?C.belt:C.trim);
   B.box(C.belt,.07,.075,.36,.17,.19,.1,.3);B.box(C.trim,.07,.075,.4,.1,.12,.06,.3);
   const flap=(a,b,t,c)=>B.shred(a,b,t,c,C.shade,[-.03,0,.05]);
   flap([-.4,.02,.1],[-.12,.0,.33],[-.36,-.62,.42],C.cream);flap([-.44,.02,-.16],[-.32,.02,.22],[-.78,-.4,.2],C.cream2);flap([-.42,.02,-.24],[-.42,.02,.06],[-.92,-.2,-.08],C.cream);flap([-.3,.02,-.32],[-.44,.02,-.12],[-.7,-.5,-.36],C.cream2);
   flap([.1,.02,-.33],[-.2,.02,-.33],[-.1,-.6,-.52],C.cream);flap([.38,.02,-.2],[.12,.02,-.33],[.34,-.46,-.5],C.cream2);flap([.42,.02,.1],[.4,.02,-.16],[.62,-.3,-.06],C.cream);
  });
  // Bouts de ceinture : maillons plats, la corde est simulée dans gestes.js.
  const ribbon=(name,n,w0,w1)=>Array.from({length:n},(_,k)=>add(name+k,B=>{
   const a=w0+(w1-w0)*k/n,b=k===n-1?w1*.9:w0+(w1-w0)*(k+1)/n,cut=k===n-1?.2:0;
   B.hull([[[-a,0,.014],[a,0,.014],[a,0,-.014],[-a,0,-.014]],[[-b,1.02-cut,.014],[b,1.02,.014],[b,1.02,-.014],[-b,1.02-cut,-.014]]],k%2?C.belt:0xb3202b)}));
  const tails=[ribbon('ceinture-longue',6,.075,.105),ribbon('ceinture-courte',3,.08,.095)];

  // ── Bras colossal : roche noire et violette, énergie rouge entre les blocs.
  const rock=C.rock;
  const shoulder=add('epaule1',B=>{
   B.rock(rock,1,[[-.42,.34,.3,.02,0],[-.3,.52,.44,.02,.0],[.0,.6,.52,-.02,.02],[.26,.54,.47,.0,.0],[.42,.34,.31,.06,-.02]],.4);
   B.box(rock[2],.1,.38,-.12,.5,.16,.42,.4,.75);
  });
  add('fissure-epaule',B=>{
   // Deux sceaux en losange sur la face avant, et l'arête incandescente du dos.
   for(const [x,y] of [[.13,.1],[-.02,-.1]]){const z=.545,r=.088,d=(k,o,c)=>{const p=[[x,y+k*1.15,z+o],[x+k,y,z+o],[x,y-k*1.15,z+o],[x-k,y,z+o]];B.both(p[0],p[3],p[2],c);B.both(p[0],p[2],p[1],c)};d(r,0,RED);B.star(x,y,z+.006,[r*.95,r*.8,r*.95,r*.8],HOT,0xffff00,.24,.02)}
   B.path(RED,[[.36,.42,.2],[-.3,.42,.26],[-.6,.2,.3],[-.68,-.1,.24],[-.5,-.36,.26]],.03);B.path(RED,[[-.3,.42,.26],[-.34,.42,-.26],[-.62,.16,-.3],[-.62,-.16,-.28]],.03);
   B.path(HOT,[[-.4,-.36,.24],[0,-.4,.34],[.38,-.32,.28]],.032);
  },shoulder,lights.seam);
  const upperR=add('bras1',B=>{
   B.rock(rock,2,[[.12,.24,.26,-.1,.02],[.24,.36,.36,-.12,.02],[.62,.38,.37,-.14,.03],[.9,.33,.32,-.12,.02],[1.0,.2,.2,-.1,.0]]);
   B.rock(rock,4,[[.2,.16,.2,.22,-.02],[.34,.2,.27,.27,-.02],[.72,.18,.25,.28,-.02],[.92,.08,.12,.22,.0]]);
  });
  add('fissure-bras',B=>{
   B.hull([B.plate(-.1,.24,.2,.02,0,.4),B.plate(.5,.25,.24,.02,0,.4),B.plate(1.08,.22,.2,0,0,.4)],HOT);
   B.path(RED,[[-.42,.14,.24],[-.52,.34,.26],[-.53,.66,.27],[-.44,.95,.22]],.032);B.path(RED,[[-.44,.2,-.24],[-.52,.5,-.28],[-.44,.92,-.22]],.028);
   B.path(HOT,[[.06,.12,.3],[.1,.5,.36],[.05,.96,.28]],.028);
  },upperR,lights.seam);
  const foreR=add('avant-bras1',B=>{
   B.rock(rock,3,[[.02,.24,.24,-.08,.0],[.13,.4,.4,-.1,.0],[.5,.43,.42,-.08,.02],[.76,.36,.36,-.04,.0],[.88,.28,.28,-.02,.0]]);
   B.rock(rock,6,[[.06,.14,.2,.28,.04],[.2,.22,.3,.34,.04],[.46,.2,.28,.36,.02],[.62,.08,.14,.28,.0]]);
   B.rock(rock,8,[[.66,.12,.2,.28,.02],[.74,.2,.28,.3,.02],[.9,.16,.24,.24,.0]]);
   // Bracelet de contention du laboratoire, et le trou d'où sort le câble arraché.
   const oct=(y,r)=>B.plate(y,r,r*.96,0,0,.58);
   B.hull([oct(.8,.41),oct(.83,.45),oct(.99,.46),oct(1.03,.42)],(i,j)=>j===2?(i%2?C.cream:C.cream2):C.shade);
   B.box(C.dark,-.22,.91,.42,.16,.1,.08,.3);B.box(C.shade,.2,.91,.43,.13,.07,.05,.3);B.box(C.belt,.2,.91,.46,.06,.03,.03,.3);
  });
  add('fissure-avant-bras',B=>{
   B.hull([B.plate(-.06,.26,.24,0,0,.4),B.plate(.4,.3,.3,.04,0,.4),B.plate(.82,.3,.28,.04,0,.4)],HOT);
   B.path(RED,[[-.46,.08,.3],[-.56,.3,.32],[-.55,.62,.32],[-.45,.82,.28]],.034);B.path(RED,[[-.46,.1,-.28],[-.55,.4,-.32],[-.45,.82,-.28]],.03);
   B.path(HOT,[[.14,.05,.32],[.17,.4,.42],[.2,.63,.36],[.05,.7,.4],[.02,.8,.38]],.03);
  },foreR,lights.seam);
  const fist=add('main1',B=>{
   B.hull([[[-.02,-.2,.32],[-.02,.2,.32],[-.02,.2,-.32],[-.02,-.2,-.32]],[[.14,-.3,.44],[.14,.24,.42],[.14,.24,-.42],[.14,-.3,-.44]],[[.4,-.32,.47],[.4,.2,.46],[.4,.2,-.46],[.4,-.32,-.47]],[[.5,-.24,.45],[.5,.12,.45],[.5,.12,-.45],[.5,-.24,-.45]]].map(r=>r.slice().reverse()),(i,j)=>rock[(i+j*2)%3]);
  });
  add('fissure-main',B=>{B.path(HOT,[[-.02,-.22,.1],[.16,-.325,.2],[.41,-.345,.22]],.022);B.path(RED,[[.0,-.2,-.3],[.16,-.32,-.45],[.42,-.33,-.48]],.026);B.path(HOT,[[.45,-.31,-.44],[.42,-.335,-.24],[.46,-.31,-.2],[.42,-.335,.02],[.46,-.31,.06],[.42,-.335,.44]],.022);B.path(RED,[[.0,.2,.3],[.4,.2,.47]],.02)},fist,lights.seam);
  // Quatre doigts en deux phalanges et un pouce : poing, appui sur les phalanges (démarche de gorille) ou main ouverte.
  const digit=(name,parent,x,y,z,len,w,h,tone,mk)=>{const m=add(name,B=>{const a=[[0,.5],[.12,.56],[.86,.56],[1,.44]];B.hull(a.map(([q,k])=>[[q*len,-h*k,w*k],[q*len,h*k,w*k],[q*len,h*k,-w*k],[q*len,-h*k,-w*k]].reverse()),(i,j)=>tone(i,j));mk?.(B)},parent);m.position.set(x,y,z);return m};
  const digitsR=[0,1,2,3].map(i=>{const a=digit('doigt1'+i,fist,.44,-.07,.345-.23*i,.38-.014*abs(i-1.4),.218,.34,(k,j)=>rock[(k+j+i)%3]),b=digit('phalange1'+i,a,.36,0,0,.28,.2,.3,(k,j)=>rock[(k*2+j+i)%3]);return [a,b]});
  const thumbR=(()=>{const a=digit('pouce1',fist,.14,.14,.4,.32,.22,.26,(k,j)=>rock[(k+j)%3]),b=digit('pouce1b',a,.3,0,0,.24,.19,.22,(k,j)=>rock[(k+j+1)%3]);return [a,b]})();
  // Câble arraché et sa prise.
  const cable=Array.from({length:5},(_,k)=>add('cable'+k,B=>{B.hull([B.plate(0,.045,.045,0,0,.5),B.plate(1.04,.045,.045,0,0,.5)],k%2?0x6d1a28:0x86202e)}));
  const plug=add('prise',B=>{B.box(0xa9544c,0,.02,0,.15,.05,.12,.3);B.box(0xc26a5c,0,.12,0,.17,.17,.14,.3);B.box(C.dark,.0,.12,.072,.05,.08,.01,.3);for(const s of [-1,1])B.box(0xd08a72,s*.04,.26,0,.03,.12,.03,.2)});

  // ── Bras gauche : long, fin, avant-bras bandé, main ouverte.
  const upperL=add('bras-1',B=>B.hull([B.plate(-.06,.12,.13,0,0,.4),B.plate(.1,.2,.2,0,0,.4),B.plate(.5,.165,.17,.01,.01,.4),B.plate(.9,.12,.125,0,0,.4),B.plate(1.03,.11,.11,0,0,.4)],(i,j)=>i%3?C.suit:C.suit2));
  const foreL=add('avant-bras-1',B=>{
   B.hull([B.plate(-.04,.1,.11,0,0,.4),B.plate(.16,.155,.15,0,.01,.4),B.plate(.5,.13,.125,0,0,.4)],(i,j)=>i%3?C.suit:C.suit2);
   // Bandage en spires décalées.
   for(let k=0;k<5;k++){const y=.47+k*.115,r=.142-k*.007;B.hull([B.plate(y,r,r*.95,.004*(k%2),0,.42),B.plate(y+.125,r-.012,(r-.012)*.95,-.004*(k%2),0,.42)],(i)=>(i+k)%3?C.cream:C.cream2)}
   B.shred([-.1,.5,-.08],[-.12,.58,-.02],[-.24,.36,-.16],C.cream2,C.shade);
  });
  const palm=add('main-1',B=>B.hull([[[-.02,-.05,.075],[-.02,.05,.075],[-.02,.05,-.075],[-.02,-.05,-.075]],[[.1,-.06,.115],[.1,.045,.115],[.1,.045,-.115],[.1,-.06,-.115]],[[.27,-.05,.13],[.27,.035,.13],[.27,.035,-.13],[.27,-.05,-.13]]].map(r=>r.slice().reverse()),(i,j)=>j<2?C.cream:(i+j)%2?C.cream2:0xe3a896));
  const flesh=(k,j)=>(k+j)%2?0xe9b3a0:0xd99a88;
  const digitsL=[0,1,2,3].map(i=>{const a=digit('doigt-1'+i,palm,.255,-.005,.1-.067*i,.15,.062,.062,flesh),b=digit('phalange-1'+i,a,.145,0,0,.13,.054,.052,flesh);return [a,b]});
  const thumbL=(()=>{const a=digit('pouce-1',palm,.07,0,.1,.14,.064,.064,flesh),b=digit('pouce-1b',a,.135,0,0,.11,.055,.054,flesh);return [a,b]})();

  // ── Bras spectraux : jusqu'à trois paires, translucides. La main se ferme ou s'ouvre (saisies).
  const palmGeo=add('esprit-ouvert',B=>{B.box(RED,.16,0,0,.3,.16,.34,.3);for(let i=0;i<4;i++)B.hull([[[.3,-.05,.17-.09*i],[.3,.05,.17-.09*i],[.3,.05,.09-.09*i],[.3,-.05,.09-.09*i]],[[.58,.02,.18-.1*i],[.58,.1,.18-.1*i],[.58,.1,.11-.1*i],[.58,.02,.11-.1*i]]].map(r=>r.slice().reverse()),0xe6ddff);B.bar(RED,[.1,.04,.16],[.26,.1,.34],.05,.04)});
  pivot.remove(palmGeo);
  const spirits=ghosts.map((mat,n)=>{const part=(name,f)=>{const m=add('esprit-'+name+n,f,pivot,mat);m.renderOrder=3;return m};names['esprit-bras'+n]='esprit-bras';names['esprit-avant'+n]='esprit-avant';names['esprit-poing'+n]='esprit-poing';
   const pale=(i,j)=>(i+j)%2?0xffffff:0xd9ccff;
   return [part('bras',B=>B.hull([B.plate(-.05,.1,.12,0,0,.45),B.plate(.2,.2,.2,0,0,.45),B.plate(.7,.16,.17,0,0,.45),B.plate(1.04,.12,.12,0,0,.45)],pale)),
    part('avant',B=>B.hull([B.plate(-.04,.11,.12,0,0,.45),B.plate(.25,.18,.17,0,0,.45),B.plate(.75,.115,.115,0,0,.45),B.plate(1.02,.1,.1,0,0,.45)],pale)),
    part('poing',B=>{B.hull([[[-.02,-.1,.12],[-.02,.1,.12],[-.02,.1,-.12],[-.02,-.1,-.12]],[[.14,-.15,.2],[.14,.12,.2],[.14,.12,-.2],[.14,-.15,-.2]],[[.4,-.14,.2],[.4,.06,.2],[.4,.06,-.2],[.4,-.14,-.2]]].map(r=>r.slice().reverse()),pale);
     for(let i=0;i<4;i++)B.box(i%2?0xffffff:0xcabdff,.32,.11,.148-.099*i,.2,.17,.092,.3);B.box(0xffffff,.2,.13,.22,.2,.13,.11,.3)})]});
  const [fistGeo]=[spirits[0][2].geometry],openGeo=palmGeo.geometry;

  // ── Jambes : short de basket très ample à bande claire, mollets de la combinaison, baskets montantes.
  const limbs=[-1,1].map(s=>{
   const thigh=add('cuisse'+s,B=>{
    const out=[[-.1,.27,.28],[.1,.36,.36],[.45,.44,.43],[.7,.49,.48],[.79,.5,.49],[.87,.505,.5]];
    // Le pan extérieur du short vole un peu ; l'intérieur reste creux et sombre.
    B.hull(out.map(([y,rx,rz])=>B.plate(y,rx,rz,0,.02,.42)),(i,j)=>j===4?C.cream:j===6?C.dark:i%3?C.short:C.short2,{cap1:false});
    B.hull([B.plate(.868,.503,.498,0,.02,.42),B.plate(.6,.3,.3,0,.02,.42)].map(r=>r.slice().reverse()),C.dark,{cap0:false,cap1:false});
    B.hull([B.plate(.45,.2,.21,0,0,.42),B.plate(.9,.185,.2,0,.02,.42),B.plate(1.04,.15,.17,0,.02,.42)],(i,j)=>i%3?C.suit:C.suit2);
    if(s>0)B.path(C.belt,[[-.42,.35,.2],[-.5,.72,.22],[-.51,.86,.22]],.02);
   });
   const shin=add('jambe'+s,B=>{
    B.hull([B.plate(-.05,.15,.17,0,.0,.42),B.plate(.08,.17,.19,0,.02,.42),B.plate(.32,.185,.2,0,-.03,.42),B.plate(.7,.13,.14,0,0,.42),B.plate(1.0,.115,.12,0,0,.42)],(i,j)=>i%3?C.suit:C.suit2);
    // Contention : bandes serrées sur le tibia arrière, collier de métal au-dessus de la chaussure.
    if(s>0){for(let k=0;k<3;k++){const y=.5+k*.09,r=.17-k*.012;B.hull([B.plate(y,r,r*1.06,0,-.01,.42),B.plate(y+.08,r-.008,(r-.008)*1.06,0,-.01,.42)],(i)=>(i+k)%3?C.cream2:C.shade)}}
   });
   const shoe=add('pied'+s,B=>{
    // Semelle épaisse, dessous rouge, tige montante, brides.
    const sole=(y,k,d=0)=>[[-.27,-.13],[-.2,-.19],[.3,-.2],[.52,-.13],[.56,0],[.52,.13],[.3,.2],[-.2,.19],[-.27,.13]].map(([x,z])=>[x*k+d,y,z*k]);
    const flip=r=>r.slice().reverse();
    B.hull([sole(-.3,1),sole(-.265,1.02)].map(flip),C.belt);B.hull([sole(-.265,1.03),sole(-.15,1),sole(-.13,.95)].map(flip),(i)=>i%3?C.cream:C.cream2);
    B.hull([[[-.24,-.14,-.15],[.2,-.14,-.165],[.47,-.14,-.1],[.5,-.14,.0],[.47,-.14,.1],[.2,-.14,.165],[-.24,-.14,.15]],[[-.22,.02,-.13],[.14,.02,-.14],[.4,-.05,-.085],[.42,-.05,.0],[.4,-.05,.085],[.14,.02,.14],[-.22,.02,.13]],[[-.2,.13,-.115],[.06,.13,-.11],[.1,.1,-.05],[.11,.1,.0],[.1,.1,.05],[.06,.13,.11],[-.2,.13,.115]]].map(flip),(i,j)=>i===5||i===1?C.short:(i+j)%3?C.cream:C.cream2);
    for(let k=0;k<3;k++)B.box(k%2?C.cream2:C.cream,.3-.1*k,-.005+.045*k,0,.1,.06,.25-.01*k,.2);
    B.hull([B.plate(.06,.15,.15,-.06,0,.4),B.plate(.2,.155,.15,-.06,0,.4)],C.short);
    B.hull([B.plate(.17,.2,.19,-.06,0,.45),B.plate(.33,.215,.205,-.07,0,.45),B.plate(.34,.17,.16,-.07,0,.45)],(i,j)=>(i+j)%3?C.cream:C.cream2);
    for(const z of [-1,1])B.path(C.belt,[[-.2,-.1,z*.158],[-.02,-.02,z*.17],[.12,-.1,z*.178]],.014);
   });
   return {thigh,shin,shoe};
  });
  // Flammes cyan enroulées autour de sa cheville gauche.
  const flames=[0,1,2].map(k=>add('flamme'+k,B=>{
   const n=11,at=i=>{const u=i/n,a=k*2.1+u*4.6,r=.3+.17*sin(u*PI)+.05*k;return [r*cos(a),-.2+u*(.72+.12*k),r*sin(a)]},w=i=>.075*sin(PI*min(1,(i+.35)/(n*.9)))+.004;
   for(let i=0;i<n;i++){const a=at(i),b=at(i+1),c=i<4?0x3f7dff:i<8?0xa8f6ff:0xffffff;B.both([a[0],a[1]-w(i),a[2]],[b[0],b[1]-w(i+1),b[2]],[b[0],b[1]+w(i+1),b[2]],c);B.both([a[0],a[1]-w(i),a[2]],[b[0],b[1]+w(i+1),b[2]],[a[0],a[1]+w(i),a[2]],c)}
  },limbs[0].shoe,lights.cyan));
  // Éclats de roche qui se détachent du bras en surcharge.
  const chips=Array.from({length:9},(_,k)=>add('eclat'+k,B=>B.rock(rock,k+2,[[-.09,.03,.03],[-.02,.08,.07],[.05,.06,.06],[.1,.02,.02]])));
  // Le ballon, tenu en l'air au-dessus de la main gauche, et son anneau électrique.
  const ball=makeChimeraBall();ball.name='ballon';pivot.add(ball);

  const parts={};pivot.traverse(o=>{if(o.isMesh)parts[o.name]=o});
  const rig={id:9,root,body,pivot,parts,skin,morph:{height:1.7},dims:null,lights,ghosts,
   head,jaw,grin,lips,eye,trunk,plates,heart,core,halo,hips,tails,shoulder,upperR,foreR,fist,digitsR,thumbR,cable,plug,upperL,foreL,palm,digitsL,thumbL,spirits,fistGeo,openGeo,limbs,flames,chips,ball,
   extras:pivot.children.filter(o=>/^ceinture|^esprit|^cable|^prise|^eclat/.test(o.name)),lengths:{bras:1.02,'avant-bras':1.04,cuisse:1.1,jambe:1.05}};
  return Object.assign(rig,chimeraMoves(rig));
 };
 // Le même ballon sert dans la main et en vol (camera.js). Unlit : c'est de l'énergie.
 let ballMat,ringMat;
 window.makeChimeraBall=()=>{
  ballMat||=glowing(0xffffff);ringMat||=glowing(0x46ecff);
  const m=ballGeo();m.material=ballMat;m.castShadow=false;
  const ring=sculpt('chimere-anneau',(L,O,R,tri)=>{const B=tools(tri),n=18;const at=i=>{const a=(i%n)*PI*2/n,r=.47+.05*sin((i%n)*2.4)*(i%3?1:-1);return [r*cos(a),.035*sin((i%n)*3.7),r*sin(a)]};B.path(0xffffff,Array.from({length:n+1},(_,i)=>at(i)),.013)});
  ring.material=ringMat;ring.castShadow=false;ring.name='anneau';ring.rotation.set(.32,0,.2);m.add(ring);return m;
 };
 window.chimeraNine=NINE;
 // Le reste du jeu demande un corps ou un ballon par numéro d'athlète.
 const athlete=window.makeAthlete,ballOf=window.makeBall;
 if(athlete){window.makeAthlete=(id,...r)=>id===9?makeChimera(...r):athlete(id,...r);window.makeBall=id=>id===9?makeChimeraBall():ballOf(id)}
})();
