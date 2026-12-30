'use strict';
// HISTOIRE, LE MOTEUR DU MONDE. Un lieu est maçonné par morceaux (une seule géométrie par morceau), ses objets répétés sont des instances, et tout
// ce qui arrête un corps est une boîte tournée ou un cylindre rangé dans une grille. Rien ici ne connaît l'intrigue : voir story/recit.js.
const monde=(()=>{
 const T=THREE,{sin,cos,PI,max,min,abs,floor,ceil,round,hypot,atan2,sqrt,acos,tan}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k);
 const noise=n=>{const v=sin(n*127.1+311.7)*43758.5453;return v-floor(v)};
 // Le vent et la houle suivent l'horloge du monde ; chacun s'arrête à part dans le diagnostic du rendu.
 const uT={value:0},souffle=()=>({arret:false,get value(){return this.arret?0:uT.value}}),vent=souffle(),houle=souffle();
 const pierre=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95}),terre=pierre.clone();terre.flatShading=false; // terre : le terrain, qui ne s'efface jamais devant le personnage
 const lueur=new T.MeshBasicMaterial({vertexColors:true});
 // Le feuillage plie sous le vent selon sa hauteur ; la carte d'ombres l'ignore, le décalage ne se voit pas.
 const feuille=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95});
 const uPas={value:new T.Vector3(1e6,0,0)}; // là où passe le joueur : l'herbe s'écarte de ses jambes (les troncs, plus loin, ne bougent pas)
 feuille.pli=feuille.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);s.uniforms.uT=vent;s.uniforms.uPas=uPas;
  s.vertexShader='uniform float uT;uniform vec3 uPas;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat gust=uT*1.7+instanceMatrix[3].x*.35+instanceMatrix[3].z*.27;transformed.xz+=vec2(sin(gust),cos(gust*.8))*.011*position.y*position.y/(1.+.12*position.y);\nvec3 pied=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz-uPas;float loin=length(pied.xz);if(loin<.62&&abs(pied.y)<.6){vec3 e=vec3(pied.x,0.,pied.z)/max(.05,loin)*(1.-loin/.62)*.42*min(position.y,.9);transformed+=vec3(dot(e,instanceMatrix[0].xyz)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),-.25*length(e),dot(e,instanceMatrix[2].xyz)/dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));}\n#endif')};
 const eau=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.55,transparent:true,opacity:.92});
 eau.onBeforeCompile=function(s){T.Material.prototype.onBeforeCompile.call(this,s);s.uniforms.uT=houle;
  s.vertexShader='uniform float uT;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;transformed.y+=.05*sin(uT*1.3+position.x*.8+position.z*.6)+.04*sin(uT*1.9-position.x*.5+position.z*1.1);');
  s.fragmentShader='uniform float uT;varying vec3 vW;\n'+s.fragmentShader.replace('#include <opaque_fragment>','vec2 q=floor(vW.xz*2.6+vec2(uT*.5,uT*.22));float h=fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);float tw=step(.965,h)*(.5+.5*sin(uT*3.+h*90.));outgoingLight+=vec3(.75,.95,1.)*tw*.8;\n#include <opaque_fragment>')};

 // Ce qui s'interpose entre la caméra et le joueur s'ajoure, au lieu de le cacher : arbres, toits, enseignes. w : rayon, 0 pendant les plans du récit.
 // Ce qui frôle l'objectif s'efface aussi, selon sa seule distance.
 // Le bord du passage est tramé sur la grille 4 × 4 de l'image, fixe à l'écran. sol : ce qui porte une couche (rue, dalle, tapis) n'est jamais percé.
 // Le même tramage fond une tuile détaillée dans sa silhouette (uFondu : part visible, négative pour celle qui s'en va) : voir fondre().
 const coupe={value:new T.Vector4(0,0,0,0)},plein={value:1},ajourer=(m,sol)=>{const was=m.onBeforeCompile;m.onBeforeCompile=function(s,r){was.call(this,s,r);s.uniforms.uCut=coupe;s.uniforms.uFondu=this.fondu||plein;
  s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wP=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwP=instanceMatrix*wP;\n#endif\nvP=(modelMatrix*wP).xyz;');
  s.fragmentShader='uniform vec4 uCut;uniform float uFondu;varying vec3 vP;\nfloat b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat bay=b2(gl_FragCoord.xy*.5)*.25+b2(gl_FragCoord.xy);if(uFondu<1.&&(uFondu<0.?bay<-uFondu:bay>=uFondu))discard;\nif(uCut.w>0.&&vP.y>uCut.y-.6'+(sol?'&&abs(vGr.z-floor(vGr.z+.5))<.03':'')+'){vec3 d=uCut.xyz-cameraPosition;float L=length(d);d/=L;vec3 q=vP-cameraPosition;if(smoothstep(2.2,4.4,length(q))<=bay)discard;float t=dot(q,d);if(t<L-.9){float n=1.-t/L,e=max(.001,uCut.w*(.23+t/L+3.3*n*n)*smoothstep(-.6,-.1,vP.y-uCut.y)*smoothstep(.9,1.4,L-t));if(smoothstep(e*.8,e,length(q-d*t))<=bay)discard;}}')};return m};
 // Couches de surface : qui passe devant quand deux faces se touchent. Un ordre, pas des hauteurs ; Moule.sur() le pose, matieres.couche() l'applique à la profondeur.
 const SURFACE_LAYERS={TERRAIN:0,ROAD:1,SIDEWALK:2,PAVEMENT:3,ROAD_MARKING:4,DECAL:5,DECORATION:6};
 // Un matériau du décor : jamais aimanté à la grille de l'écran, sa propre clé de programme (sans elle, Three confond ceux dont le code s'écrit pareil : la pierre pliait au vent avec le feuillage),
 // et, pour ce qui n'a pas de grain, une couche fixe.
 const decor=(m,nom,couche)=>{const was=m.onBeforeCompile;m.fixe=true;m.customProgramCacheKey=()=>'monde-'+nom;if(couche)m.onBeforeCompile=function(s,r){was.call(this,s,r);s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+matieres.couche(couche+'.'))};return m};
 for(const m of [pierre,feuille,lueur])ajourer(m,m!==lueur);
 for(const m of [pierre,terre,feuille])matieres.habiller(m);
 decor(pierre,'pierre');decor(terre,'terre');decor(feuille,'feuille');decor(eau,'eau');decor(lueur,'lueur',SURFACE_LAYERS.DECORATION);
 // Exposition des décors en plein jour : sans elle, un dallage clair brûle et l'ombre du joueur disparaît.
 const gain={value:new T.Vector3(.64,.63,.62)},front={value:new T.Vector3(.86,.86,.88)};for(const m of [pierre,terre,feuille,eau])Object.assign(m.userData,{gain,front,sheen:{value:m===eau?.6:.1}});

 // Images de la planche : papier (affiches, toiles), plante (la même, qui plie au vent), vitre (écrans et vitrines, qui éclairent d'eux-mêmes). Créées à la première image posée.
 const faits={},image=(nom,make,couche)=>()=>faits[nom]??=decor(ajourer(make()),nom,couche),carte=o=>({map:art.tex('planche'),vertexColors:true,alphaTest:.5,...o}),
  // Une affiche garde un peu plus de netteté que la réduction exacte n'en laisserait : la trame de l'image n'est qu'à 480 lignes.
  net=m=>{const was=m.onBeforeCompile;m.onBeforeCompile=function(s,r){was.call(this,s,r);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor*=texture2D(map,vMapUv,-.7);')};return m},
  // Vue de loin, la transparence d'un feuillage se moyenne et il s'amincit : on lui rend sa densité, d'autant plus que l'image est réduite.
  touffu=m=>{const was=m.onBeforeCompile;m.onBeforeCompile=function(s,r){was.call(this,s,r);s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','{vec2 px=vMapUv*vec2(textureSize(map,0));vec2 gx=dFdx(px),gy=dFdy(px);diffuseColor.a*=1.+.25*max(0.,.5*log2(max(max(dot(gx,gx),dot(gy,gy)),1.)));}\n#include <alphatest_fragment>')};return m};
 // Une grande image peinte sur un mur du dehors : elle prend la lumière de l'heure et s'ajoure comme lui.
 const peinture=nom=>image('mur-'+nom,()=>net(new T.MeshStandardMaterial({map:art.tex(nom),roughness:.95,userData:{gain,front,sheen:{value:.1}}})),SURFACE_LAYERS.DECAL)();
 const papier=image('papier',()=>net(Object.assign(new T.MeshStandardMaterial(carte({roughness:.95})),{userData:{gain,front,sheen:{value:.1}}})),SURFACE_LAYERS.DECAL),// Ce qu'on voit par une fenêtre a l'heure du dehors ; un écran allumé, sur la même matière, garde la sienne.
  dehors={value:new T.Color(1,1,1)},ciel_=m=>{const was=m.onBeforeCompile,z=art.zone('vue-ville')||[0,0,0,0];m.onBeforeCompile=function(s,r){was.call(this,s,r);s.uniforms.uDehors=dehors;s.uniforms.uVue={value:new T.Vector4(...z)};s.fragmentShader='uniform vec3 uDehors;uniform vec4 uVue;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','{vec2 q=vMapUv*vec2(textureSize(map,0));q.y=float(textureSize(map,0).y)-q.y;vec2 e=step(uVue.xy,q)*step(q,uVue.xy+uVue.zw);diffuseColor.rgb*=mix(vec3(1.),uDehors,e.x*e.y);}\n#include <alphatest_fragment>')};return m},
  vitre=image('vitre',()=>ciel_(net(new T.MeshBasicMaterial(carte()))),SURFACE_LAYERS.DECORATION);
 const plante=image('plante',()=>{const m=new T.MeshStandardMaterial(carte({roughness:.95}));Object.assign(m.userData,{gain:{value:new T.Vector3(.8,.8,.78)},front:{value:new T.Vector3(.8,.8,.78)},sheen:{value:0}});m.onBeforeCompile=feuille.pli;return touffu(m)});

 // ── Fondu tramé entre deux versions d'un même endroit. Le temps du fondu, les maillages empruntent un double de leur matériau (même programme, son propre réglage).
 const venir={value:0},partir={value:-1},doubles=new Map();
 function emprunte(root,sens){root.traverse(o=>{const m=o.material;if(!m)return;if(!sens){if(o.userData.vrai){o.material=o.userData.vrai;delete o.userData.vrai}return}if(!m.fixe||m===eau||o.userData.vrai)return;
  const k=m.uuid+sens;let q=doubles.get(k);if(!q){q=m.clone();Object.assign(q,{fixe:true,onBeforeCompile:m.onBeforeCompile,customProgramCacheKey:m.customProgramCacheKey,fondu:sens>0?venir:partir});Object.assign(q.userData,m.userData);doubles.set(k,q)}o.userData.vrai=m;o.material=q})}

 // ── Maçonnerie : des facettes colorées, dans un repère qu'on déplace avec at().
 const tone=new T.Color(),cache=new Map(),rgb=h=>{let q=cache.get(h);if(!q){tone.set(h);cache.set(h,q=[tone.r,tone.g,tone.b]);q.m=matieres.deduire((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)}return q};
 const shade=(h,k)=>{const f=v=>max(0,min(255,round(k<=1?v*k:255-(255-v)/k)));return f(h>>16)<<16|f(h>>8&255)<<8|f(h&255)};
 class Moule{
  constructor(){this.solid={p:[],c:[],g:[]};this.light={p:[],c:[]};this.img={p:[],c:[],n:[],u:[]};this.vue={p:[],c:[],n:[],u:[]};this.to=this.solid;this.f=[0,0,0,1,0,1];this.m=null;this.couche=0;this.dessous=false}
  // Impose une matière à ce que fn construit ; sinon elle se déduit de la couleur.
  // Matière déduite d'une couleur. Entre quatre murs, un vert est une peinture, pas un feuillage.
  nat(col){const m=rgb(col).m;return this.interieur&&m===matieres.rang.feuille?0:m}
  en(nom,fn){const o=this.m;this.m=nom?matieres.rang[nom]:null;fn();this.m=o}
  // Pose ce que fn construit sur la surface qui le porte (SURFACE_LAYERS) : une peinture sur l'asphalte, un cadre contre un mur.
  sur(n,fn){const o=this.couche;this.couche=n/16;fn();this.couche=o}
  // Joints d'un dallage : plus fins qu'un pixel à vingt mètres, ils scintilleraient. Ils portent ce qu'il faut pour rejoindre la teinte moyenne des dalles avec la distance (matieres.js), comme le ferait une texture réduite.
  joint(col,cols,fn){const a=rgb(col),m=[0,1,2].map(i=>cols.reduce((s,c)=>s+rgb(c)[i],0)/cols.length/max(.02,a[i])),o=this.jt;this.jt=[m[0],(m[1]+m[2])/2];fn();this.jt=o}
  at(x,y,z,ry,fn,s=1){const o=this.f,[X,Y,Z,C,S,k]=o;this.f=[X+(x*C+z*S)*k,Y+y*k,Z+(z*C-x*S)*k,C*cos(ry)-S*sin(ry),S*cos(ry)+C*sin(ry),k*s];fn();this.f=o}
  lum(fn){this.to=this.light;fn();this.to=this.solid}
  v([x,y,z]){const [X,Y,Z,C,S,k]=this.f;return [X+(x*C+z*S)*k,Y+y*k,Z+(z*C-x*S)*k]}
  // ka, kb, kc : clarté peinte à chaque sommet. G : repère de matière déjà calculé (les deux moitiés d'un quadrilatère partagent le leur).
  tri(a,b,c,col,ka=1,kb=1,kc=1,G){
   const q=rgb(col),{p,c:k,g}=this.to,[r,v,l]=q;p.push(...this.v(a),...this.v(b),...this.v(c));k.push(r*ka,v*ka,l*ka,r*kb,v*kb,l*kb,r*kc,v*kc,l*kc);if(!g)return;
   if(this.jt){const [x,y]=this.jt;g.push(x,y,.4375,x,y,.4375,x,y,.4375);return}
   const m=this.m??this.nat(col),w=m+this.couche;if(!m){g.push(0,0,w,0,0,w,0,0,w);return}
   const [X,Y,Z,U,V,W]=G||this.repere(a,b,c,m),s=matieres.taille[m];for(const e of [a,b,c])g.push((e[0]*X+e[1]*Y+e[2]*Z)*s,(e[0]*U+e[1]*V+e[2]*W)*s,w);
  }
  // Repère d'une facette : l'horizontale et la montée, ou le sens de la longueur pour le bois et l'écorce (fil : celui d'une planche découpée en plusieurs facettes).
  repere(a,b,c,m){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-b[0],v=c[1]-b[1],w=c[2]-b[2];let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,l=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=l;ny/=l;nz/=l;
   let p,q,r;if(matieres.long[m]){[p,q,r]=this.fil||(x*x+y*y+z*z>=u*u+v*v+w*w?[x,y,z]:[u,v,w])}else if(ny*ny>.98){p=1;q=0;r=0}else{p=nz;q=0;r=-nx}
   l=sqrt(p*p+q*q+r*r)||1;p/=l;q/=l;r/=l;return [p,q,r,ny*r-nz*q,nz*p-nx*r,nx*q-ny*p];
  }
  // bas, haut : clarté des deux bords, du premier côté (a,b) au second (d,c).
  quad(a,b,c,d,col,bas=1,haut=1){const m=this.m??this.nat(col),G=m&&this.to.g?this.repere(a,b,c,m):null;this.tri(a,b,c,col,bas,bas,haut,G);this.tri(a,c,d,col,bas,haut,haut,G)}
  // dessous : un objet tenu en main se voit aussi par-dessous ; posé sur un support, cette face est inutile.
  // Boîte posée à y. o : tx,tz rétrécissement du haut, top couleur du dessus, front couleur de façade, under : dessous visible.
  box(x,y,z,w,h,d,col,o={}){
   const a=w/2,b=d/2,A=a*(o.tx??1),B=b*(o.tz??1),t=y+h,P=[[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]],Q=[[x-A,t,z+B],[x+A,t,z+B],[x+A,t,z-B],[x-A,t,z-B]];
   const bas=h>.24?.76:.94,haut=h>.24?1.03:1;for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(P[i],P[j],Q[j],Q[i],i===0?o.front??col:col,bas,haut)}
   this.quad(Q[0],Q[1],Q[2],Q[3],o.top??col);if(o.under||this.dessous)this.quad(P[3],P[2],P[1],P[0],col,.62,.62);
  }
  cyl(x,y,z,r0,r1,h,n,col,o={}){
   const a=i=>[cos(i/n*TAU+(o.turn||0)),sin(i/n*TAU+(o.turn||0))],sz=o.sz??1,P=i=>[x+r0*a(i)[0],y,z+r0*sz*a(i)[1]],Q=i=>[x+r1*a(i)[0],y+h,z+r1*sz*a(i)[1]];
   for(let i=0;i<n;i++){const k=o.stripe&&i%2?o.stripe:col;if(r1)this.quad(P(i+1),P(i),Q(i),Q(i+1),k,h>.24?.76:.94,1.03);else this.tri(P(i+1),P(i),[x,y+h,z],k,.8,.8,1.06);if(r1&&!o.open)this.tri(Q(i+1),Q(i),[x,y+h,z],o.top??col);if(o.under||this.dessous)this.tri(P(i),P(i+1),[x,y,z],col)}
  }
  // Barre entre deux points.
  bar(a,b,w,col,h=w){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],n=hypot(...d)||1,u=d.map(v=>v/n),s=abs(u[1])>.95?[1,0,0]:[u[2]/hypot(u[0],u[2]),0,-u[0]/hypot(u[0],u[2])],t=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]],P=(q,i,j)=>[q[0]+s[0]*i*w/2+t[0]*j*h/2,q[1]+s[1]*i*w/2+t[1]*j*h/2,q[2]+s[2]*i*w/2+t[2]*j*h/2],k=[[-1,-1],[1,-1],[1,1],[-1,1]];
   for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(P(a,...k[j]),P(a,...k[i]),P(b,...k[i]),P(b,...k[j]),col)}this.quad(P(b,...k[0]),P(b,...k[1]),P(b,...k[2]),P(b,...k[3]),col);this.quad(P(a,...k[3]),P(a,...k[2]),P(a,...k[1]),P(a,...k[0]),col)}
  // Masse à facettes irrégulières : feuillage, rocher, nuage.
  blob(x,y,z,rx,ry,rz,col,seed=1,rough=.22,tones){
   const g=Moule.ico,q=[],was=this.m,K=y=>.82+.24*(y+1)/2,m0=rgb(tones?tones[0]:col).m;if(was==null&&tones&&rough>.15)this.m=matieres.rang[m0===matieres.rang.metal||m0===matieres.rang.beton?'roche':'feuille'];
   for(const v of g.v){const n=1-rough*noise(v[0]*3.1+v[1]*5.3+v[2]*7.7+seed*13.7);q.push([x+v[0]*rx*n,y+v[1]*ry*n,z+v[2]*rz*n])}
   g.f.forEach((f,i)=>{const [a,b,c]=f.map(j=>q[j]),h=(a[1]+b[1]+c[1])/3-y,k=tones?tones[min(tones.length-1,max(0,floor((h/ry*.5+.5)*tones.length+noise(i+seed)*.9-.45)))]:shade(col,.9+.2*noise(i*1.7+seed));this.tri(a,b,c,k,...f.map(j=>K(g.v[j][1])))});this.m=was;
  }
  // Polygone horizontal convexe [[x,z]…]. y : hauteur, ou fonction du point. trous : emprises à laisser libres (surfaces.js), dans le même repère.
  flat(pts,y,col){
   if(this.trous?.length){const t=this.trous;this.trous=null;for(const p of surfaces.decouper(pts,t))this.flat(p,y,col);this.trous=t;return}
   for(let i=1;i<pts.length-1;i++){const [a,b,c]=[pts[0],pts[i],pts[i+1]],w=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);const P=q=>[q[0],typeof y==='number'?y:y(q),q[1]];w>0?this.tri(P(a),P(c),P(b),col):this.tri(P(a),P(b),P(c),col)}}
  rect(x0,z0,x1,z1,y,col){this.flat([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y,col)}
  disc(x,z,r,y,col,n=20,rz=r){this.flat(Array.from({length:n},(_,i)=>[x+r*cos(i/n*TAU),z+rz*sin(i/n*TAU)]),y,col)}
  ring(x,z,r0,r1,y,col,n=28,a0=0,a1=TAU){for(let i=0;i<n;i++){const a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n);this.flat([[x+r0*cos(a),z+r0*sin(a)],[x+r1*cos(a),z+r1*sin(a)],[x+r1*cos(b),z+r1*sin(b)],[x+r0*cos(b),z+r0*sin(b)]],y,col)}}
  // Dallage irrégulier entre deux bords : une grille dont les nœuds sont dérangés, joints sombres dessous.
  paves(x0,z0,x1,z1,y,cols,size=1.5,seed=1,edge){
   const nx=max(1,round((x1-x0)/size)),nz=max(1,round((z1-z0)/size)),N=(i,j)=>{const e=i===0||i===nx,f=j===0||j===nz;return [mix(x0,x1,i/nx)+(e?0:(noise(i*7.3+j*3.1+seed)-.5)*size*.62),mix(z0,z1,j/nz)+(f?0:(noise(i*2.9+j*8.7+seed+5)-.5)*size*.62)]};
   this.joint(edge??shade(cols[0],.8),cols,()=>this.rect(x0,z0,x1,z1,y,edge??shade(cols[0],.8)));
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let q=[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)];const m=q.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);q=q.map(p=>{const d=hypot(p[0]-m[0],p[1]-m[1]);return [p[0]-(p[0]-m[0])/d*.055,p[1]-(p[1]-m[1])/d*.055]});this.flat(q,y+.022,cols[floor(noise(i*5.1+j*9.7+seed)*cols.length)])}
  }
  // Étoile à quatre branches du jeu, debout face à +z.
  etoile(x,y,z,r,col,deep=.12,lens=.34){const P=[...Array(8)].map((_,i)=>{const a=i*PI/4,k=i%2?r*lens*.62:i%4?r*.72:r;return [x+sin(a)*k,y+cos(a)*k,z]});for(let i=0;i<8;i++){const a=P[i],b=P[(i+1)%8];this.tri([x,y,z+deep],b,a,i%2?col:shade(col,1.35))}}
  // Image de la planche (art.js) sur quatre coins : bas gauche, bas droite, haut droite, haut gauche. Recadrée pour remplir son support sans se déformer.
  // Dans lum(), elle brille d'elle-même (écran, vitrine). haut : normale imposée, vers le ciel pour les plantes, visibles des deux côtés.
  image(nom,A,B,C,D,{ton=0xffffff,haut,plein,part}={}){
   // part : fraction de l'image à montrer, [gauche, haut, largeur, hauteur].
   const Z=art.zone(nom);if(!Z)return;let [x,y,w,h]=Z;if(part){x+=w*part[0];y+=h*part[1];w*=part[2];h*=part[3]}const L=(p,q)=>hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),r=L(A,B)/L(A,D),{w:W,h:H}=art.D.planche;
   if(!plein){if(w/h>r){x+=(w-h*r)/2;w=h*r}else{y+=(h-w/r)/2;h=w/r}}
   const o=this.to===this.light?this.vue:this.img,q=rgb(ton),P=[A,B,C,D].map(e=>this.v(e)),U=[[x,y+h],[x+w,y+h],[x+w,y],[x,y]],[a,b,c]=P,u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-b[i]);let n=haut?[0,1,0]:[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=hypot(...n)||1;
   for(const i of haut?[0,1,2,0,2,3,2,1,0,3,2,0]:[0,1,2,0,2,3]){o.p.push(...P[i]);o.c.push(q[0],q[1],q[2]);o.n.push(n[0]/l,n[1]/l,n[2]/l);o.u.push(U[i][0]/W,1-U[i][1]/H)}
  }
  // Affiche, photo, écran : à plat face à +z, posée à y (son bas).
  art(nom,x,y,z,w,h,o){this.image(nom,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],o)}
  // Au sol, comme une feuille tombée ou une trace de craie.
  sol(nom,x,z,w,d,y,ry=0,o){this.at(x,y,z,ry,()=>this.image(nom,[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2],o))}
  // Plante : n plans croisés, de hauteur h.
  plante(nom,x,z,h,{n=2,ry=0,y=0,ton,part=[0,0,1,1]}={}){const Z=art.zone(nom);if(!Z)return;const w=h*Z[2]/Z[3]/part[3]/2;for(let i=0;i<n;i++)this.at(x,y,z,ry+i*PI/n,()=>this.image(nom,[-w,0,0],[w,0,0],[w,h,0],[-w,h,0],{haut:1,plein:1,ton,part}))}
  get empty(){return !this.solid.p.length&&!this.light.p.length&&!this.img.p.length&&!this.vue.p.length}
  geo(b=this.solid,origin){const g=new T.BufferGeometry(),p=new Float32Array(b.p);if(origin)for(let i=0;i<p.length;i+=3){p[i]-=origin[0];p[i+1]-=origin[1];p[i+2]-=origin[2]}
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));if(b.g?.length)g.setAttribute('grain',new T.Float32BufferAttribute(b.g,3));if(b.u)g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));if(b.n)g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));else g.computeVertexNormals();g.computeBoundingSphere();return g}
  mesh(parent,mat=pierre,cast=true){for(const [b,m] of [[this.solid,mat],[this.light,lueur],[this.img,papier()],[this.vue,vitre()]])if(b.p.length){const o=new T.Mesh(this.geo(b),m);o.castShadow=cast&&m===mat;o.receiveShadow=!m.isMeshBasicMaterial;parent.add(o)}return parent}
 }
 {const t=(1+sqrt(5))/2,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(a=>{const n=hypot(...a);return a.map(x=>x/n)}),f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],mid=new Map(),out=[];
  const m=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!mid.has(k)){const w=v[a].map((x,i)=>x+v[b][i]),n=hypot(...w);mid.set(k,v.push(w.map(x=>x/n))-1)}return mid.get(k)};
  for(const [a,b,c] of f){const x=m(a,b),y=m(b,c),z=m(c,a);out.push([a,x,z],[x,b,y],[z,y,c],[x,y,z])}Moule.ico={v,f:out}}

 // ── Objets répétés : une géométrie, autant d'instances qu'il faut. [construction, rayon de collision, hauteur, bouge au vent]
 const props={};
 const prop=(name,make,o={})=>{props[name]={make,r:0,h:1,...o}};
 function instances(parent,name,list){
  const P=props[name],b=new Moule();P.make(b);
  for(const [buf,mat,geo] of [[b.solid,P.wind?feuille:pierre,'geo'],[b.light,lueur,'geoL'],[b.img,P.wind?plante():papier(),'geoI'],[b.vue,vitre(),'geoV']]){if(!buf.p.length)continue;const vif=mat.isMeshBasicMaterial;
   const g=P[geo]??=b.geo(buf),o=new T.InstancedMesh(g,mat,list.length),m=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),col=new T.Color();
   list.forEach(([x,y,z,ry,s,tint],i)=>{m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(Y,ry),new T.Vector3(s,s,s));o.setMatrixAt(i,m);if(!vif)o.setColorAt(i,col.set(tint??0xffffff))});
   o.castShadow=geo==='geo'&&!P.flat;o.receiveShadow=!vif;o.computeBoundingSphere();parent.add(o)}
 }

 // Volume plein d'un morceau, en cubes d'un mètre : sert à savoir si quelque chose cache le joueur (feuillages et toits compris, que les collisions ignorent).
 const cube=(x,y,z)=>(floor(x)+1024)*4194304+(floor(z)+1024)*2048+floor(y)+256,creux=new Map();
 function cubes(p,out,put){for(let i=0;i<p.length;i+=9){const n=min(12,ceil(max(hypot(p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]),hypot(p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]),hypot(p[i+6]-p[i+3],p[i+7]-p[i+4],p[i+8]-p[i+5]))/.9));if(n<2){put(out,(p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3);continue}
  for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){const u=a/n,v=b/n,w=1-u-v;put(out,p[i]*w+p[i+3]*u+p[i+6]*v,p[i+1]*w+p[i+4]*u+p[i+7]*v,p[i+2]*w+p[i+5]*u+p[i+8]*v)}}return out}
 function masses(p,sets){
  const out=cubes(p,new Set(),(s,x,y,z)=>s.add(cube(x,y,z)));
  for(const nom in sets){let l=creux.get(nom);if(!l){const m=cubes(props[nom].geo?.attributes.position.array||[],new Map(),(s,x,y,z)=>{if(y>1.1)s.set(cube(x,y,z),[x,y,z])});creux.set(nom,l=[...m.values()])}
   if(l.length)for(const [X,Y,Z,a,s] of sets[nom]){const c=cos(a)*s,q=sin(a)*s;for(const [x,y,z] of l)out.add(cube(X+x*c+z*q,Y+y*s,Z+z*c-x*q))}}
  return out;
 }

 // ── Lieux. def : {morceaux:[{x,z,r,make(kit)}], sol, vues, …} ; un morceau se construit quand on s'en approche, un par image.
 const places={},CELL=6;let here=null;
 class Lieu{
  constructor(id,def){Object.assign(this,{id,def,root:new T.Group(),grid:new Map(),solids:[],floors:[],anims:[],spots:[],sounds:[],folk:[],built:new Set(),floorCells:new Map()});this.root.visible=false;world.add(this.root)}
  build(part){
   if(this.built.has(part))return false;this.built.add(part);this.part=part;const at=performance.now(),root=new T.Group(),b=new Moule(),sets={};this.root.add(root);
   part.make(new Kit(this,root,b,sets));b.mesh(root);for(const k in sets)instances(root,k,sets[k]);part.masse=masses(b.solid.p,sets);root.matrixAutoUpdate=false;root.traverse(o=>{if(!o.userData.live){o.updateMatrix();o.matrixAutoUpdate=false}});
   this.part=null;part.connu=true;part.root=root;if(part.tuile)root.visible=false;this.cost=max(this.cost||0,performance.now()-at);return true;
  }
  // Rend la mémoire d'un morceau lointain. Ses collisions, simples nombres, restent : le retrouver ne les ajoute pas deux fois.
  unbuild(part){
   if(!this.built.delete(part))return;const r=part.root;part.root=null;this.root.remove(r);part.masse=null;this.anims=this.anims.filter(a=>a.part!==part);
   r.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh&&!o.userData.garde)o.geometry.dispose()});
  }
  // Morceau le plus proche qui manque encore ; all : tout construire d'un coup (test, petit lieu).
  load(x,z,far=1e9,all){let best,low=far;for(const m of this.def.morceaux){if(this.built.has(m))continue;if(all){this.build(m);continue}const d=hypot(m.x-x,m.z-z)-(m.r||0);if(d<low){low=d;best=m}}return best?this.build(best):false}
  addSolid(s){if(this.part?.connu)return s;const n=this.solids.push(s)-1,R=s.r??hypot(s.a,s.b);for(let i=floor((s.x-R)/CELL);i<=floor((s.x+R)/CELL);i++)for(let j=floor((s.z-R)/CELL);j<=floor((s.z+R)/CELL);j++){const k=i+','+j;this.grid.has(k)?this.grid.get(k).push(n):this.grid.set(k,[n])}return s}
  near(x,z,fn){const l=this.grid.get(floor(x/CELL)+','+floor(z/CELL));if(l)for(const n of l){const s=this.solids[n];if(!s.off&&fn(s))return true}return false}
  // Hauteur du sol : la plus haute surface atteignable d'une marche. Un escalier est une rampe pour le corps ; fin : le dessus des vraies marches, pour les pieds
  // (marche : [début, fin, nombre, hauteur avant la première, hauteur de la dernière]).
  ground(x,z,y=1e9,fin){let g=this.def.sol?this.def.sol(x,z):0;const X=x,Z=z;for(const f of this.floors){if(f.off)continue;let Y=0,K=1;x=X;z=Z;if(f.F){const [a,b,e,C,S,s]=f.F,u=X-a,v=Z-e;if(u*u+v*v>1e4)continue;x=(u*C-v*S)/s;z=(u*S+v*C)/s;Y=b;K=s}if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue;const k=f.axe==='x'?(x-f.x0)/(f.x1-f.x0):f.axe==='z'?(z-f.z0)/(f.z1-f.z0):0,m=fin&&f.marche,h=Y+K*(m?mix(m[3],m[4],max(0,min(m[2],floor(((f.axe==='x'?x:z)-m[0])/(m[1]-m[0])*m[2])+1))/m[2]):f.arc?mix(f.y0,f.y1,sin(PI*k)):mix(f.y0,f.y1??f.y0,k));if(h<=y+.62&&h>g)g=h}return g}
  // Un corps rond glisse le long de ce qu'il touche. Rend vrai s'il a été arrêté.
  slide(o,r=.3,X=o.x,Z=o.z){
   let hit=false;for(let n=0;n<3;n++){let any=false;
    const cells=new Set();for(const [i,j] of [[-r,-r],[r,-r],[-r,r],[r,r]])cells.add(floor((o.x+i)/CELL)+','+floor((o.z+j)/CELL));
    for(const k of cells)for(const n of this.grid.get(k)||[]){const s=this.solids[n];if(s.off||o.y>=s.y+s.h-.3||o.y+1.4<=s.y)continue;
     const dx=o.x-s.x,dz=o.z-s.z;
     if(s.r!=null){const d=hypot(dx,dz),q=s.r+r;if(d<q){const e=d||1;o.x=s.x+dx/e*q;o.z=s.z+(d?dz/e:1)*q;any=true}continue}
     const u=dx*s.c-dz*s.s,v=dx*s.s+dz*s.c,cu=max(-s.a,min(s.a,u)),cv=max(-s.b,min(s.b,v));let U=u-cu,V=v-cv,d=hypot(U,V);
     if(d>=r)continue;any=true;
     if(d<1e-5){const pu=s.a-abs(u),pv=s.b-abs(v);if(pu<pv){U=(u<0?-1:1)*(s.a+r);V=v}else{U=u;V=(v<0?-1:1)*(s.b+r)}}else{U=cu+U/d*r;V=cv+V/d*r}
     o.x=s.x+U*s.c+V*s.s;o.z=s.z-U*s.s+V*s.c;
    }
    if(!any)break;hit=true;
   }
   // Dans une grande zone, l'eau, les falaises et la lisière arrêtent aussi : on glisse le long.
   const q=this.def.interdit;if(q?.(o.x,o.z,o.y,this)){hit=true;
    // Déjà du mauvais côté de la limite (poussé par un mur, un habitant) : on sort de l'eau en montant, d'une falaise en descendant.
    if(q(X,Z,o.y,this)){const s=this.def.sol(o.x,o.z),S=this.def.sol(X,Z);if(S<.3?s>S:s<S)return hit}
    const dx=o.x-X,dz=o.z-Z;o.x=X;o.z=Z;
    // Un bord en biais se longe : le pas tourne, de plus en plus, jusqu'à trouver un passage.
    for(const a of [.4,-.4,.8,-.8,1.2,-1.2]){const c=cos(a),s=sin(a),x=X+(dx*c-dz*s)*c,z=Z+(dx*s+dz*c)*c;if(!q(x,z,o.y,this)){o.x=x;o.z=z;break}}}
   return hit;
  }
  // Un point de l'espace est-il dans un mur (pour la caméra) ?
  inside(x,y,z){return this.near(x,z,s=>{if(s.clear||y>s.y+s.h||y<s.y)return false;const dx=x-s.x,dz=z-s.z;if(s.r!=null)return hypot(dx,dz)<s.r;return abs(dx*s.c-dz*s.s)<s.a+.12&&abs(dx*s.s+dz*s.c)<s.b+.12})}
 }
 // Outils donnés à chaque morceau.
 class Kit{
  constructor(lieu,root,b,sets){Object.assign(this,{lieu,root,b,sets})}
  // ry comme at() : les murs suivent la construction en cours.
  // Tout sol ajouté suit le repère courant, comme les murs.
  solid(x,z,w,d,h=4,ry=0,o={}){const [X,Y,Z]=this.b.v([x,o.y||0,z]),[,,,C,S,k]=this.b.f;return this.lieu.addSolid({x:X,z:Z,y:Y-(o.y?0:.5),h:h*k+(o.y?0:.5),a:w/2*k,b:d/2*k,c:C*cos(ry)-S*sin(ry),s:S*cos(ry)+C*sin(ry),...o,...(o.y?{y:Y}:{y:Y-.5})})}
  round(x,z,r,h=4,o={}){const [X,Y,Z]=this.b.v([x,0,z]);return this.lieu.addSolid({x:X,z:Z,y:Y-.5,h:h+.5,r,...o})}
  // Un plancher ajouté dans un repère tourné garde ce repère : le lecteur de sol y ramène les pas.
  floor(f){if(this.lieu.part?.connu)return f;const F=this.b.f;if(F[0]||F[1]||F[2]||F[4]||F[3]!==1||F[5]!==1)f.F=F;this.lieu.floors.push(f);return f}
  put(name,x,z,ry=0,s=1,tint,y=0){const [X,Y,Z]=this.b.v([x,y,z]),a=ry+atan2(this.b.f[4],this.b.f[3]),P=props[name],k=s*this.b.f[5];if(name==='banc'&&!this.lieu.part?.connu)(this.lieu.bancs??=[]).push([X,Z,a]);(this.sets[name]??=[]).push([X,Y,Z,a,k,tint]);if(P.r)this.lieu.addSolid({x:X,z:Z,y:Y-.5,h:P.h*k+.5,r:P.r*k,clear:P.clear});if(P.box)this.lieu.addSolid({x:X,z:Z,y:Y-.5,h:P.h*k+.5,a:P.box[0]/2*k,b:P.box[1]/2*k,c:cos(a),s:sin(a),clear:P.clear})}
  // Objet qui bouge : son propre groupe, animé par fn(o,t) à chaque image dessinée quand il est assez près.
  // Grand tableau peint hors de la planche, posé sur son bas dans le repère courant.
  tableau(nom,x,y,z,w,h,part){const o=art.tableau(nom,w,h,part);o.position.set(...this.b.v([x,y,z]));o.rotation.y=atan2(this.b.f[4],this.b.f[3]);this.root.add(o);return o}
  live(x,y,z,make,fn,far=45,mat){const o=new T.Group(),b=new Moule(),[X,Y,Z]=this.b.v([x,y,z]);make(b);b.mesh(o,mat);o.position.set(X,Y,Z);o.rotation.y=atan2(this.b.f[4],this.b.f[3]);o.scale.setScalar(this.b.f[5]);o.traverse(q=>q.userData.live=1);this.root.add(o);this.lieu.anims.push({part:this.lieu.part,o,fn,far,x:X,z:Z,y:Y,ry:o.rotation.y});return o}
  water(x0,z0,x1,z1,y,cols=[0x2f9ec4,0x38b0d0,0x2a90bc],cell=1.8){const b=new Moule(),nx=max(1,round((x1-x0)/cell)),nz=max(1,round((z1-z0)/cell)),N=(i,j)=>[mix(x0,x1,i/nx),y,mix(z0,z1,j/nz)];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const c=cols[floor(noise(i*3.7+j*9.1)*cols.length)];b.quad(N(i,j+1),N(i+1,j+1),N(i+1,j),N(i,j),c)}const o=new T.Mesh(b.geo(),eau);o.receiveShadow=true;this.root.add(o)}
  spot(o){if(!this.lieu.part?.connu)this.lieu.spots.push(o);return o}
  sound(name,x,z,r,k=1){if(this.lieu.part?.connu)return;const [X,,Z]=this.b.v([x,0,z]);this.lieu.sounds.push({name,x:X,z:Z,r,k})}
 }
 const lieu=(id,def)=>{places[id]={def:{id,...def}}},fiche=id=>places[id]?.def;
 const connu=id=>!!places[id],open=id=>places[id].lieu??=new Lieu(id,places[id].def);

 // ── Habitants. Un corps d'athlète habillé, dirigé par un geste (gestes.js) que l'on fond dans le suivant.
 const WALK=.062,RUN=.135,SPRINT=.185;
 class Habitant{
  constructor(o){
   Object.assign(this,{x:0,z:0,y:0,dir:PI/2*3,geste:'attente',humeur:'calme',parle:0,speed:0,u:0,path:null,trail:null,visible:true,seed:noise((o.x||1)*3+(o.z||2))*20,...o});
   this.v=null;this.turn=this.dir;this.blink=0;this.lx=this.lz=null;
  }
  get size(){return this.taille??(this.look?.adulte?1:.8+.024*((this.look?.age??12)-11))}
  // Ce que son Spark fait bouger autour de lui : en changer, ou l'arrêter, retire les objets du précédent.
  // Un geste, et parfois ce qu'on y tient : « donne:biscuits ».
  get geste(){return this._geste}
  set geste(g){[this._geste,this.tient]=(g||'attente').split(':')}
  // L'objet qu'un geste demande vient dans les mains et repart avec lui. Un outil accroché pour de bon (outil) passe avant ; la tablette laisse la main droite libre.
  prise(){
   const n=this.moved>.012&&!(this.tient in dress)||this.mime||this.libre||this.bras?null:this.arret&&this.path?this.arret:this.geste,cle=n+'@'+this.id,id=(n===this.geste&&this.tient)||(cle in MAINS?MAINS[cle]:MAINS[n])||null;
   if(id===this.pris)return;this.rend?.();this.rend=null;this.pris=id;
   if(id&&this.outil!==id&&(!this.outil||this.outil==='tablette'))this.rend=dress[id]?dress[id](this):sac.tenir(this,id,/mange|croque|baguettes|tient/.test(n));
  }
  get extra(){return this._extra}
  set extra(f){if(f===this._extra)return;this._extra=f;for(const o of Object.values(this.jouets||{}))o.removeFromParent();this.jouets=null}
  body(){if(!this.rig){this.rend?.();this.rend=this.pris=null;this.rig=this.athlete!=null&&!this.look?makeAthlete(this.athlete):wardrobe.person(this.look);this.rig.root.visible=false;world.add(this.rig.root);this.K=this.size;this.long=(this.rig.morph.thigh+this.rig.morph.calf)/2*this.rig.morph.height*this.K;this.p={id:this.rig.id,i:0,anim:'idle',ground:true,face:1,play:{},ball:{},now:0};if(this.sac){dress.sac(this);if(this.partie)sac.accrocher(this)}if(this.outil)dress[this.outil]?.(this)}return this.rig}
  // Avance vers un point ; vrai quand il y est.
  toward(x,z,speed=WALK){const dx=x-this.x,dz=z-this.z,d=hypot(dx,dz);if(d<speed*1.2){this.x=x;this.z=z;this.speed=0;return true}this.dir=atan2(-dz,dx);this.x+=dx/d*speed;this.z+=dz/d*speed;this.speed=speed;return false}
  face(x,z){this.dir=atan2(-(z-this.z),x-this.x)}
  step(L){
   const px=this.x,pz=this.z;
   if(this.path){
    // Chemin : [x, z, geste d'arrêt, durée] en boucle (ronde) ou une fois (ordre du récit).
    const q=this.path[this.leg||0];
    if(this.rest>0){this.rest--;this.speed=0;if(!this.rest)this.leg=((this.leg||0)+1)%this.path.length}
    else if(this.toward(q[0],q[1],this.pace||WALK*.8)){if(this.once&&(this.leg||0)>=this.path.length-1){this.path=null;this.leg=0;this.once=false}else if(q[3]){this.rest=q[3];if(q[2])this.arret=q[2];if(q[4]!=null)this.dir=q[4]}else this.leg=((this.leg||0)+1)%this.path.length}
   }
   if(this.suit)this.follow(L);
   if(L)this.y=L.ground(this.x,this.z,this.y+.3);
   if(!this.driven)this.moved=hypot(this.x-px,this.z-pz);
   const vire=atan2(sin(this.dir-this.turn),cos(this.dir-this.turn));this.turn+=vire*(this.moved>.01?.22:.11);this.pivote=mix(this.pivote||0,this.moved<.01&&abs(vire)>.12?1:0,.18);
   if(this.furtif||this.roule||!this.rig){if(this.moved>.004)this.u+=this.moved/(1.45*(this.long||.8));this.allure=null}
   else{
    const A=this.allure??=new locomotion.Allure(this.long,this.foulee,this.rig.morph);
    const sol=L&&((x,z)=>L.ground(x,z,this.y+.45,1));
    A.pas({x:this.x,y:sol&&!this.haut?sol(this.x,this.z):this.y,z:this.z,turn:this.turn,dir:this.dir,K:this.K,d:this.moved,pose:!this.driven,sol});this.u=A.u;
   }
  }
  // Sa manière de courir : celle de sa fiche (locomotion.js), sinon une variante à lui, tirée de sa silhouette.
  get foulee(){return this._foulee??=locomotion.PROFILS[this.id]?locomotion.profil(this.id):this===recit.hero?locomotion.profil('heros'):this.athlete!=null?locomotion.profil(this.athlete):locomotion.variante(this.seed,this.look?.corps,this.look?.adulte)}
  // Un compagnon suit les pas du joueur, décalé d'un côté : il passe partout où le joueur est passé sans marcher dans son dos.
  follow(L){
   if(this.ouvre){this.ouvre(L);return}
   const T=this.suit.trace,n=T.length,rank=this.rang||1,gap=round((.7+.35*rank)/.25);if(n<2)return;
   if(this.at==null||this.at<n-160){this.at=max(0,n-gap-1);[this.bx,this.bz]=T[this.at];this.cote=0}
   const want=n-1-gap;let left=min(.215,max(this.suit.moved||0,.05)*(want-this.at>8?1.5:1.04)); // plus vite que le joueur lancé, pour le rattraper
   while(this.at<want&&left>0){const [x,z]=T[this.at+1],d=hypot(x-this.bx,z-this.bz);if(d<=left){this.bx=x;this.bz=z;this.at++;left-=d}else{this.bx+=(x-this.bx)/d*left;this.bz+=(z-this.bz)/d*left;left=0}const q=T[min(n-1,this.at+2)];this.dir=atan2(-(q[1]-this.bz),q[0]-this.bx);this.cote=min(1,this.cote+.02)}
   const s=(rank%2?1:-1)*(L.def.interieur?.6:1.15)*this.cote,o={x:this.bx+sin(this.dir)*s,z:this.bz+cos(this.dir)*s,y:this.y};L.slide(o,.3,this.bx,this.bz);if(abs(L.ground(o.x,o.z,this.y+.4)-L.ground(this.bx,this.bz,this.y+.4))>.5){o.x=this.bx;o.z=this.bz}this.x+=(o.x-this.x)*.3;this.z+=(o.z-this.z)*.3;vie.ecart(this,L)
  }
  // Le geste demandé, à la manière de celui qui le fait ; un geste symétrique change de bras d'une phrase à l'autre.
  // Debout, une tablette ne suit pas les gestes de la main gauche : elle reste devant le ventre, jamais dans la tête ni dans la cuisse.
  joue(t){const n=this.arret&&this.path?this.arret:this.geste,v=(gestes.G[n+'@'+this.id]||gestes.G[n])(t+this.seed);if(this.outil==='tablette'&&(!this.pris||this.pris==='tablette')&&v[1]>1)v.splice(6,3,.4,1.25,-.26);return this.autre&&!this.outil&&gestes.SYMETRIQUES.has(n)?gestes.miroir(v):v}
  // Clignements : irréguliers, parfois doubles. 1 : paupière à mi-course, 2 : fermée.
  cligne(t){const q=t*.4+this.seed,i=floor(q),u=(q-i)/.4,a=.3+1.7*noise(i*1.7+this.seed);let d=abs(u-a);if(noise(i*3.1+this.seed)>.74)d=min(d,abs(u-a-.27));return d<.045?2:d<.085?1:0}
  draw(t,near=true){
   const r=this.body();if(!r.root.parent)world.add(r.root);r.root.visible=this.visible;if(!this.visible)return;if(near)this.prise();
   // L'allure conduite pas à pas (step) ; sans elle, ou déplacé par une mise en page, la foulée se lit dans u.
   const K=this.K,suit=this.allure,A=suit&&hypot(suit.x-this.x,suit.z-this.z)<.5?suit:null,seul=!A&&!this.roule&&this.moved>.012,dt=min(.1,max(0,t-(this.vu??t)));this.vu=t;
   const g=seul?this.furtif?gestes.G.furtif(this.u):locomotion.vecteur(locomotion.poser(this.u,this.moved*60/this.long,this.foulee)):this.mime?this.mime(t):this.joue(t);
   if(this.libre){this.p.play=null;this.p.anim=this.libre}
   else{
    if(!this.v||this.net){this.v=g.slice();this.net=false}else{const k=seul&&!this.furtif?1:1-(this.mime?.4:seul?.58:.8)**(dt*60);for(let i=0;i<g.length;i++)this.v[i]+=(g[i]-this.v[i])*k}
    const v=A?A.fondre(this.v):this.v.slice();
    // bras : ce que font les mains pendant que les jambes continuent (encas.js). Elles suivent le buste quand il se penche pour courir.
    if(this.bras){const [w,k]=this.bras(),a=v[2]-w[2],C=cos(a),S=sin(a);for(const i of [6,9]){const X=w[i]-w[0],Y=w[i+1]-w[1],q=[v[0]+X*C+Y*S,v[1]+Y*C-X*S,w[i+2]];q.forEach((e,j)=>v[i+j]+=(e-v[i+j])*k)}}else if(this.charge&&this.moved>.012){const w=gestes.G.porte_sac(t);for(let i=6;i<12;i++)v[i]=w[i]}
    if(this.outil==='tablette')for(let i=6;i<9;i++)v[i]=this.v[i];
    if(this.lx!=null){const a=atan2(-(this.lz-this.z),this.lx-this.x)-this.turn,q=atan2(sin(a),cos(a));this.hx=(this.hx||0)+(max(-1.1,min(1.1,-q))-(this.hx||0))*.14;this.oeil=-q-this.hx;
     // On regarde quelqu'un dans les yeux : plus petit, on baisse la tête ; plus grand, on la lève.
     const e=this.ly==null?0:atan2(this.y+1.95*K-this.ly,max(.7,hypot(this.lx-this.x,this.lz-this.z)));this.hy=(this.hy||0)+(max(-.3,min(.4,e*.8))-(this.hy||0))*.14}else{this.hx=(this.hx||0)*.86;this.hy=(this.hy||0)*.86;this.oeil=0}
    if(abs(this.hx)>.01||abs(this.hy)>.01)gestes.turnTo(v,-this.hx,this.hy);
    if(!this.mime&&this.moved<.012&&!A?.k){
     // Rien n'est jamais immobile : le souffle soulève le buste et les épaules, le poids passe d'une hanche à l'autre, la tête ponctue la parole.
     const s=sin(t*2.1+this.seed),w=sin(t*.43+this.seed*3);v[1]+=.006*s;v[2]+=.012*s;v[7]+=.008*s;v[10]+=.008*s;if(v[13]<.13&&v[16]<.13&&v[1]>1){v[0]+=.012*w;v[3]+=.03*w}
     if(this.parle>0){v[5]+=.05*max(0,sin(t*6.3+this.seed))*(noise(floor(t*1.6)+this.seed)>.4);v[4]+=.05*sin(t*2.7+this.seed)}
     // Tourner sur place se fait avec les pieds.
     if(this.pivote>.05){const a=t*11;v[13]+=.08*this.pivote*max(0,sin(a));v[16]+=.08*this.pivote*max(0,-sin(a))}}
    this.p.anim='idle';this.p.play={v,droit:true,roule:seul||A?.k>0,bassin:A?.k?A.out.bassin*A.k:0,plancher:A?A.niveau/(this.rig.morph.height*K):0};
   }
   if(near)r.pose(this.p,t);if(this.sansTete!=null)(r.tete??=r.root.getObjectByName('visage').parent).visible=!this.sansTete;
   const cote=A?-A.penche+(A.k?A.out.lateral*A.k:0):0;
   r.root.position.set(this.x,(A&&!this.haut&&!this.couche?A.y:this.y)+(this.haut||0),this.z);r.root.rotation.set(cote,this.turn,0,'YXZ');r.root.scale.setScalar(K);
   if(this.couche){r.root.rotation.set(0,this.turn,PI/2,'YZX');r.root.position.y+=.0}
   if(near)r.suivre(t);
   for(const f of this.suivent||[])f(this,t);
   // Regard : l'œil part avant la tête ; sans personne à regarder, il se promène ; en parlant, il lui arrive de chercher ses mots.
   const cherche=this.parle>0&&noise(floor(t*.8)+this.seed*5)>.84,flane=this.lx==null&&this.moved<.012?noise(floor(t*.7)+this.seed*7):.5,oeil=cherche?1:abs(this.oeil||0)>.22?Math.sign(this.oeil):flane<.14?-1:flane>.86?1:0;
   const syl=noise(floor(t*10.5)+this.seed),bouche=this.parle>0?(syl<.28?0:syl<.72?'ouvert':syl<.86?'o':'petit'):0,coin=!bouche&&noise(floor(t*.35)+this.seed*2)>.55;
   r.mood?.(this.humeur,bouche,this.humeur==='dort'?0:this.oeilMi??this.cligne(t),oeil,cherche?1:0,coin);if(this.parle>0)this.parle--;
   if(this.eclat){r.glow(this.teinte||'#ffffff',this.eclat)}else if(this.lit)r.glow(0,0);this.lit=!!this.eclat;
   this.extra?.(this,t);
  }
  // Hors de vue, le corps quitte la scène : cent habitants endormis ne coûtent rien.
  hide(){if(this.rig){this.rig.root.visible=false;this.rig.root.removeFromParent()}}
  point(name){this.body().root.updateMatrixWorld(true);return new T.Vector3().setFromMatrixPosition(this.rig.parts[name].matrixWorld)}
 }
 // Accessoires accrochés à une pièce du corps. Rend de quoi les retirer.
 const MAINS={tablette:'tablette','tablette@mei':'carnet',telephone:'telephone',balaie:'balai',peint:'pinceau','peint@ito':'craie','peint@accueil':'craie','peint@alessia':null,'scanne@chimiste':null,scanne:'scanner',arrose:'arrosoir',assis_mange:'cuillere',lit:'livre',montre_objet:'lettre',mange:'sandwich',boit:'isotonique'};
 const pose=(h,part,make,pos=[0,0,0],rot=[0,0,0])=>{const b=new Moule(),o=new T.Group();b.dessous=true;make(b);b.mesh(o);o.position.set(...pos);o.rotation.set(...rot);h.rig.parts[part].add(o);return o},attach=(...a)=>{const o=pose(...a);return ()=>o.removeFromParent()};
 const dress={
  rien:()=>()=>{},
  sac:h=>h.rig.pack=h.rig.sac(h.sac),
  // Tenue par le bord, dans la main gauche : inclinée vers le visage quand on la lit, le long de la jambe quand le bras retombe.
  tablette:h=>{const b=new Moule(),o=new T.Group(),v=new T.Vector3();b.dessous=true;b.box(0,-.016,0,.3,.032,.44,0x2a3040);b.box(0,-.018,0,.33,.022,.47,0xe8843a);b.lum(()=>{b.box(0,.017,0,.25,.003,.37,0x1c6a78);for(let i=0;i<5;i++)b.box(-.08+i*.04,.0195,-.04+.03*(i%3),.014,.003,.16+.05*(i%2),i%2?0x7af0ff:0xb8fff4)});b.mesh(o);o.name='tablette';h.rig.root.add(o);
   const suit=h=>{const r=h.rig;o.visible=!h.pris||h.pris==='tablette';r.root.updateMatrixWorld(true);r.root.worldToLocal(v.setFromMatrixPosition(r.parts['main-1'].matrixWorld));const k=max(0,min(1,(v.y-1.05)/.22));o.position.set(v.x+.03*k,v.y+.05*k-.2*(1-k),v.z+.2*k+.0);o.rotation.set(0,0,mix(1.45,.95,k),'YZX')};(h.suivent??=[]).push(suit);return ()=>{h.suivent=h.suivent.filter(f=>f!==suit);o.removeFromParent()}},
  // Le petit carnet de Fiona, posé sur sa main gauche, et le crayon dans la droite.
  carnet:h=>{const l=[pose(h,'main-1',b=>{b.box(.12,.03,.02,.24,.03,.32,0x6a4ac8);b.box(.12,.06,.02,.21,.02,.29,0xfff6e0)},[0,0,0],[0,0,.35]),dress.mine(h)];return ()=>l.forEach(o=>o.removeFromParent())},
  arrosoir:h=>attach(h,'main1',b=>{b.cyl(.16,-.24,0,.11,.11,.2,8,0x3a9ad0);b.bar([.26,-.16,0],[.46,.0,0],.05,0x3a9ad0)}),
  pinceau:h=>attach(h,'main1',b=>{b.bar([.05,0,0],[.36,.12,0],.03,0x9a6a3a);b.lum(()=>b.bar([.34,.11,0],[.42,.14,0],.06,0xff6ab0))}),
  mine:h=>pose(h,'main1',b=>{b.bar([.02,-.02,0],[.3,.1,0],.025,0xc89a4a);b.bar([.3,.1,0],[.35,.12,0],.018,0x1e1c2a)}),
  crayon:h=>{const o=dress.mine(h);return ()=>o.removeFromParent()},
  craie:h=>attach(h,'main1',b=>b.bar([.1,0,0],[.24,.04,0],.03,0xfffaf0)),
  eponge:h=>attach(h,'main1',b=>b.box(.12,-.05,0,.2,.07,.14,0xffd23a)),
  cuillere:h=>attach(h,'main1',b=>{b.bar([.04,0,0],[.24,.06,0],.018,0xc8d0dc);b.blob(.28,.07,0,.045,.018,.035,0xc8d0dc,2,0)}),
  temoin:h=>attach(h,'main1',b=>{b.bar([0,-.03,-.13],[.22,-.03,.13],.05,0xffd23a);b.bar([.08,-.03,-.04],[.14,-.03,.04],.054,0xe8402a)}),
  cable:h=>attach(h,'main1',b=>{b.box(.12,-.05,0,.12,.09,.09,0xf4f0e8);b.bar([.18,0,0],[.7,-.5,0],.03,0x20242e);b.bar([.7,-.5,0],[1.5,-1.05,0],.03,0x20242e)}),
  canne:h=>attach(h,'main1',b=>{b.bar([0,-.02,0],[.7,.7,0],.03,0x9a6a3a);b.bar([.7,.7,0],[.74,-.2,0],.008,0xffffff)}),
  balai:h=>attach(h,'main1',b=>{b.bar([.05,.5,0],[.05,-.85,0],.04,0x9a6a3a);b.box(.05,-1.02,0,.3,.2,.1,0xe0c060,{tx:.5})}),
  livre:h=>attach(h,'main1',b=>{b.box(.12,.02,-.13,.2,.05,.3,h.teinteLivre||0xc84a3a);b.box(.12,.05,-.13,.18,.03,.27,0xfff6e0)},[0,0,0],[0,0,.4]),
  telephone:h=>attach(h,'main1',b=>{b.box(.08,-.02,0,.05,.2,.1,0x20242e)}),
  scanner:h=>{const o=h.scan=pose(h,'main1',b=>{b.box(.14,-.03,0,.2,.12,.16,0x2a2a36);b.bar([.24,.05,0],[.3,.18,0],.03,0x4a4a5a);b.lum(()=>{b.box(.14,.092,0,.15,.006,.12,0xb04aff)})});return ()=>o.removeFromParent()},
  manette:h=>attach(h,'main1',b=>b.box(.12,.02,-.13,.12,.05,.26,0x30344a)),
  sacpostal:h=>h.rig.pack=pose(h,'veste',b=>{b.box(.32,-.12,.02,.14,.34,.36,0x8a5a34);b.bar([.3,.2,.1],[-.2,.62,.12],.05,0x6a4226,.03)})
 };
 // ── Poussière : quelques éclats à facettes au départ, au freinage, au demi-tour. Jamais de traînée permanente.
 const TONS={herbe:[0x7cb34a,0x5f9a3c],terre:[0xc8a070,0xa9825a],sable:[0xf4e0ae,0xe2c88e],dalle:[0xe8dcc4,0xd2c4aa],bois:[0xead8b8,0xd8c29a],carrelage:[0xeef2f4,0xdfe6ea]};
 const grains=[];let nuage;
 function poussiere(matiere,x,y,z,dir,n=5,force=1){
  const tons=TONS[matiere]||TONS.dalle;for(let i=0;i<n;i++){const a=dir+(noise(grains.length+i*3.7+x)-.5)*2.1,v=(.7+1.1*noise(i*5.3+z))*force;grains.push({x,y:y+.05,z,vx:cos(a)*v,vz:-sin(a)*v,vy:(.7+.9*noise(i*2.9+x))*force,r:.05+.06*noise(i*7.1+z),t:null,vie:.34+.2*noise(i+x),c:tons[i%2]})}
  if(grains.length>40)grains.splice(0,grains.length-40)}
 function vole(t){
  if(!nuage){if(!grains.length)return;nuage=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshStandardMaterial({flatShading:true,roughness:1}),40);nuage.frustumCulled=false;nuage.userData.m=new T.Matrix4();nuage.userData.c=new T.Color();world.add(nuage)}
  let n=0;const {m,c}=nuage.userData;for(let i=grains.length-1;i>=0;i--){const g=grains[i];g.t??=t;const u=t-g.t,k=u/g.vie;if(k>=1||u<0){grains.splice(i,1);continue}
   const s=g.r*(.6+1.3*k)*(1-k*k);m.makeRotationY(i+u*3).scale(new T.Vector3(s,s*.8,s));m.setPosition(g.x+g.vx*u*(1-.5*k),max(g.y,g.y+g.vy*u-2.6*u*u),g.z+g.vz*u*(1-.5*k));nuage.setMatrixAt(n,m);nuage.setColorAt(n++,c.set(g.c))}
  nuage.count=n;nuage.visible=n>0;nuage.instanceMatrix.needsUpdate=true;if(nuage.instanceColor)nuage.instanceColor.needsUpdate=true}
 // ── Foule : une boucle de gestes relevée sur un habitant, fondue en une seule pièce à cibles de forme. Un figurant ne coûte qu'un dessin.
 const baked=new Map();
 function figure(key,look,geste,{loop=3.2,id=5,fast,pace,taille,foulee,n=fast?12:8}={}){
  if(baked.has(key))return baked.get(key);if(typeof id!=='number')id=5; // le nom d'un passant n'est pas un numéro d'athlète
  const rig=look.athlete!=null?makeAthlete(look.athlete):wardrobe.person(look,id),frames=[],M=rig.morph,long=(M.thigh+M.calf)/2*M.height*(taille??(look.adulte||look.athlete!=null?1:.82)),vite=(pace||1.65)/long,pas=locomotion.cycle(vite,foulee,{pose:geste==='marche'})*long;let base;rig.mood?.(look.humeur||'joie');
  const p={id:rig.id,i:0,anim:'idle',ground:true,face:1,play:null,ball:look.athlete!=null?undefined:{},now:0},list=[];
  rig.root.traverse(o=>{if(o.isMesh&&!/ballon|esprit|ecusson/.test(o.name))list.push(o)});
  // Une seule pièce, une seule matière : la place de chaque point à chaque pose, et ce que la matière y lit, relevé sur la première.
  const vus=list.filter(o=>o.material===rig.skin&&visibleIn(o,rig.root)),compte=g=>(g.index||g.attributes.position).count,N=vus.reduce((s,o)=>s+compte(o.geometry),0),peau=Object.keys(rig.parts.veste.geometry.attributes).filter(n=>n!=='position'&&n!=='normal');
  const releve=(nom,t,m)=>{const out=new Float32Array(N*t);let q=0;for(const o of vus){const g=o.geometry,A=g.attributes[nom].array,I=g.index?.array,e=o.matrixWorld.elements,d=m==='point'?1:0;for(let i=0,l=compte(g);i<l;i++){const k=(I?I[i]:i)*t;
   if(m){const x=A[k],y=A[k+1],z=A[k+2];for(let c=0;c<3;c++)out[q++]=e[c]*x+e[4+c]*y+e[8+c]*z+d*e[12+c]}else for(let c=0;c<t;c++)out[q++]=A[k+c]}}return new T.BufferAttribute(out,t)};
  for(let f=0;f<n;f++){
   const u=f/n;if(geste){p.play={v:fast?gestes.G[geste](u,foulee,vite):gestes.G[geste](u*loop),droit:true,roule:!!fast}}else{p.phase=p.gesture=u;p.travelled=u*3}
   rig.pose(p,f*5);rig.pose(p,f*5+2);rig.root.updateMatrixWorld(true);rig.suivre(f*5+2);
   frames.push(releve('position',3,'point'));
   if(!f){base=new T.BufferGeometry();base.setAttribute('position',frames[0].clone());for(const n of peau)base.setAttribute(n,releve(n,vus[0].geometry.attributes[n].itemSize,n==='nS'&&'sens'));base.computeVertexNormals();base.computeBoundingSphere();base.boundingSphere.radius+=.6}
  }
  base.morphAttributes.position=frames;const out={geo:base,n,loop:fast?0:loop,pas,mat:rig.skin};baked.set(key,out);return out;
 }
 const visibleIn=(o,root)=>{for(;o&&o!==root;o=o.parent)if(!o.visible)return false;return true};
 class Figurant{
  constructor(L,o){Object.assign(this,{x:0,z:0,dir:-PI/2,y:null,off:noise((o.x||0)+(o.z||0)*3)*9,...o});this.lieu=L}
  draw(t){
   if(!this.o){const f=figure(this.key||JSON.stringify([this.look,this.geste,this.id]),this.look,this.geste,this);this.f=f;this.o=new T.Mesh(f.geo,f.mat);this.o.morphTargetInfluences=Array(f.n).fill(0);this.o.castShadow=true;this.o.scale.setScalar(this.taille??(this.look.adulte||this.look.athlete!=null?1:.82));this.lieu.root.add(this.o)}
   const o=this.o;o.visible=true;if(this.move)this.move(this,t);
   const {n,loop}=this.f,k=((loop?(t*(this.rate||1)+this.off)/loop:this.u||0)%1+1)%1*n,i=floor(k),w=o.morphTargetInfluences;w.fill(0);w[i%n]=1-(k-i);w[(i+1)%n]+=k-i;
   o.position.set(this.x,(this.y??this.lieu.ground(this.x,this.z,3))+(this.haut||0),this.z);o.rotation.y=this.dir;
  }
 }

 // ── Caméra trois-quarts. Elle suit de loin, change de réglage selon l'endroit, et se rapproche ou monte quand un mur cache le joueur.
 const lens=new T.PerspectiveCamera(40,16/9,.2,520),V=T.Vector3;
 const eye={x:0,y:0,z:0,dist:11,pitch:.42,yaw:0,fov:42,k:0,orbit:0,tilt:0,cote:0,elan:0,av:[0,0]};let shot=null;
 function vueAt(L,x,z){for(const v of L.def.vues||[])if(x>=v.x0&&x<=v.x1&&z>=v.z0&&z<=v.z1)return {...L.def.cam,...v};return L.def.cam}
 function blocked(L,x,y,z,d,p,w){const cp=cos(p),n=ceil(d/.7);for(let i=2;i<=n;i++){const k=i/n*d;if(L.inside(x+sin(w)*cp*k,y+sin(p)*k,z+cos(w)*cp*k))return k}return 0}
 // Le joueur tourne la caméra : tout le tour, et du ras du sol, le regard levé, jusque presque à la verticale. Elle reste où il la laisse.
 const BAS=-.12,HAUT=1.25,RAS=.1,PRES=3.4;
 function tourner(L,h,dx,dy){
  const p=vueAt(L,h.x,h.z).pitch,o=eye.orbit,t=eye.tilt;eye.orbit=atan2(sin(o+dx),cos(o+dx));eye.tilt=max((L.def.interieur?RAS:BAS)-p,min(HAUT-p,t+dy));
  eye.yaw+=eye.orbit-o;eye.pitch+=eye.tilt-t;
 }
 function suivre(L,h,snap){
  eye.sol=L.def.terrain||L.def.sol;
  const v=vueAt(L,h.x,h.z),k=snap?1:.07,hx=h.x+(v.dx||0),hy=h.y+(v.haut??1.15),hz=h.z+(v.dz||0);
  // Dehors, elle se tourne un peu du côté où l'on va et prend du champ quand on sprinte : on voit venir la rue au lieu de la longer à l'aveugle. Réglage « Caméra qui accompagne ».
  const suit=L.def.vaste&&cfg.camera&&!v.fixe,marche=h.moved>.03,vite=suit&&marche?min(1,h.moved/SPRINT):0;if(snap)eye.cote=eye.elan=0;
  const cap=h.turn-(v.yaw||0)-eye.orbit;eye.cote+=((suit&&marche?-.5*cos(cap)*min(1,h.moved/RUN):suit?eye.cote:0)-eye.cote)*.022;eye.elan+=((vite>.85?velo.etat?2:1:0)-eye.elan)*.03;
  const yaw=(v.yaw||0)+eye.cote+eye.orbit;let d=v.dist*(1+.3*(eye.recul||0)+.14*eye.elan),p=v.pitch+eye.tilt; // recul : on prend du champ pour voir qui arrive
  // Un mur derrière l'objectif : tournée par le joueur, la caméra garde son angle et se rapproche ; sinon, ou le dos au mur, elle passe au-dessus.
  const mur=blocked(L,h.x,h.y+1.1,h.z,d,p,yaw);if(mur>PRES&&(eye.orbit||eye.tilt))d=min(d,mur-.6);
  else if(mur){let ok=false;for(const q of [.18,.36,.54,.72])if(p+q<1.35&&!blocked(L,h.x,h.y+1.1,h.z,d*.95,p+q,yaw)){p+=q;d*=.95;ok=true;break}if(!ok){p=min(1.3,p+.3);d=max(3.6,(blocked(L,h.x,h.y+1.1,h.z,d,p,yaw)||d)-.8)}}
  // Le regard devance le pas, davantage vers le bas de l'écran, où l'on voit le moins loin.
  const lead=snap?0:suit?1.1+1.5*vite:1.1,bas=suit&&sin(cap)<0?1.25:.6,vaX=hx+cos(h.turn)*lead*(h.moved>.05?1:0),vaZ=hz-sin(h.turn)*lead*bas*(h.moved>.05?1:0);
  // Le cadre d'une pièce est réglé pour sa vue de face : plus la caméra tourne, plus elle le quitte pour suivre le joueur.
  const tour=min(1,abs(eye.orbit)/.6),X=v.fixe?v.fixe[0]:mix(max(v.bx0??-1e9,min(v.bx1??1e9,vaX)),vaX,tour),Z=v.fixe?v.fixe[1]:mix(max(v.bz0??-1e9,min(v.bz1??1e9,vaZ)),vaZ,tour);
  // Dedans, tournée, elle descend sous les poutres et reste entre les murs : elle se rapproche, puis monte. Seul le quatrième, à claire-voie, se traverse.
  if(L.murs){const [x0,z0,x1,H]=L.murs;d=mix(d,min(d,max(PRES,(H-1.4)/sin(p))),tour);const s=sin(yaw),c=cos(yaw),a=max(.3,min(s>.01?(x1-.3-X)/s:s<-.01?(x0+.3-X)/s:1e9,c<-.01?(z0+.3-Z)/c:1e9));if(d*cos(p)>a){d=max(PRES,a/cos(p));p=max(p,min(1.35,acos(min(1,a/d))))}}
  eye.x+=(X-eye.x)*(snap?1:.12);eye.y+=(hy-eye.y)*(snap?1:.12);eye.z+=(Z-eye.z)*(snap?1:.12);eye.dist+=(d-eye.dist)*(d<eye.dist&&(mur||L.murs)?max(k,.2):k);eye.pitch+=(p-eye.pitch)*k;eye.yaw+=atan2(sin(yaw-eye.yaw),cos(yaw-eye.yaw))*k;eye.fov+=(v.fov-eye.fov)*k;
 }
 // Cadre du moment : celui du récit (shot : {p,l,f}) fondu avec celui de l'exploration.
 const at=new V(),to=new V();
 function cadre(shake=0){
  const p=max(RAS,eye.pitch),cp=cos(p);at.set(eye.x+sin(eye.yaw)*cp*eye.dist,eye.y+sin(p)*eye.dist,eye.z+cos(eye.yaw)*cp*eye.dist);to.set(eye.x,eye.y,eye.z);let fov=eye.fov;
  // Dans une pente, la caméra monte ce qu'il faut pour que le terrain ne passe jamais devant le personnage.
  if(eye.sol)for(const q of [.3,.5,.75,1])at.y=max(at.y,to.y+(eye.sol(mix(to.x,at.x,q),mix(to.z,at.z,q))+.7-to.y)/q);
  to.y+=eye.dist*tan(p-eye.pitch); // au ras du sol, c'est le regard qui se lève
  if(shot){const k=ease(min(1,max(0,shot.k)));at.lerp(shot.p,k);to.lerp(shot.l,k);fov=mix(fov,shot.f,k)}
  if(shake){at.x+=shake*(noise(uT.value*60)-.5);at.y+=shake*(noise(uT.value*61+4)-.5)}
  lens.userData.net=shot?.net;lens.position.copy(at);lens.lookAt(to);if(shot?.roll)lens.rotateZ(shot.roll*min(1,shot.k));lens.fov=fov;lens.near=pres(at.distanceTo(to));lens.updateProjectionMatrix();lens.updateMatrixWorld();
 }
 // Plan de coupe avant : la précision de la profondeur en dépend presque seule (far, à 520, n'en coûte pas un millième). Un gros plan le veut près, une vue large le veut loin.
 const pres=d=>max(.15,min(.7,d*.06));
 // Ce qui cache le joueur s'ouvre peu à peu et se referme de même. Il faut trois images cachées pour ouvrir, trente dégagées pour refermer : longer une lisière ne fait pas battre le décor.
 const passage={o:0,cache:0,libre:99};
 function percer(L,h,actif){
  let c=false;if(actif){const y=h.y+1.1,dx=at.x-h.x,dy=at.y-y,dz=at.z-h.z,l=hypot(dx,dy,dz),n=ceil(l/.6),u=dz/hypot(dx,dz)*.45,v=-dx/hypot(dx,dz)*.45,l_=[];for(const p of L.built)if(p.masse&&hypot(p.x-at.x,p.z-at.z)<(p.r||30)+16)l_.push(p.masse);
   for(let i=ceil(1.3/.6);i<=n+1&&!c;i++){const k=i/n;for(const s of [0,-1,1]){const x=h.x+dx*k+s*u,Y=y+dy*k,z=h.z+dz*k+s*v,q=cube(x,Y,z);if(Y<h.y+1.6)continue;if(l_.some(m=>m.has(q))){c=true;break}}}}
  const P=passage;if(c){P.cache++;P.libre=0}else{P.libre++;P.cache=0}
  P.but=P.cache>2?1:P.libre>30?0:P.but||0;P.o=actif?max(0,min(1,P.o+(P.but>P.o?.07:P.but<P.o?-.035:0))):0;coupe.value.set(h.x,h.y+1,h.z,actif?max(1e-4,1.5*ease(P.o)):0);
 }
 // ── Ciel : un dôme en dégradé qui suit la caméra, avec le soleil et des nuages à facettes.
 const domes={};
 // peint : panorama posé sur la voûte ; il se fond dans la brume en bas, dans la couleur du zénith en haut.
 function ciel(key,{haut,bas,sol,soleil,nuages=0xffffff,n=9,peint,teinte=0xffffff,etoiles=0}){
  if(domes[key])return domes[key];const g=new T.Group(),b=new Moule(),N=24,R=400,row=[[-.25,sol],[-.02,bas],[.1,bas],[.32,null],[.7,haut],[1,haut]];
  const mixc=(a,b,k)=>{const f=s=>round(mix(a>>s&255,b>>s&255,k));return f(16)<<16|f(8)<<8|f(0)},cols=row.map(([y,c])=>c??mixc(bas,haut,.6)),P=(y,i)=>{const r=sqrt(max(0,1-y*y));return [R*r*cos(i/N*TAU),R*y,R*r*sin(i/N*TAU)]};
  const pos=[],col=[];for(let j=1;j<row.length;j++)for(let i=0;i<N;i++){const q=[[j-1,i],[j-1,i+1],[j,i+1],[j-1,i],[j,i+1],[j,i]];for(const [a,e] of q){pos.push(...P(row[a][0],e));col.push(...rgb(cols[a]))}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const basic=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide,depthWrite:false});const dome=new T.Mesh(geo,basic);dome.renderOrder=-5;g.add(dome);
  if(art.a(peint)){n=0;const p=[],u=[],c=[],E=[[-.03,.02,0],[.03,.12,.9],[.1,.24,1],[.36,.6,1],[.58,.86,1],[.7,1,0]],M=48;for(let j=1;j<E.length;j++)for(let i=0;i<M;i++)for(const [a,e] of [[j-1,i],[j-1,i+1],[j,i+1],[j-1,i],[j,i+1],[j,i]]){p.push(...P(E[a][0],e/2).map(v=>v*.99));u.push(e/M*4,E[a][1]);c.push(...rgb(teinte),E[a][2])}
   const v=new T.BufferGeometry();v.setAttribute('position',new T.Float32BufferAttribute(p,3));v.setAttribute('uv',new T.Float32BufferAttribute(u,2));v.setAttribute('color',new T.Float32BufferAttribute(c,4));const m=new T.Mesh(v,new T.MeshBasicMaterial({map:art.tex(peint),vertexColors:true,transparent:true,fog:false,side:T.DoubleSide,depthWrite:false}));m.renderOrder=-4.5;g.add(m)}
  for(let i=0;i<n;i++){const a=i/n*TAU+noise(i)*.6,h=60+60*noise(i+3),r=330;for(let j=0;j<4;j++)b.blob(r*cos(a+j*.045),h+5*sin(j*2.1+i),r*sin(a+j*.045),15+7*noise(i+j),6+5*noise(j+i*2),8,nuages,i*7+j,.16,[shade(nuages,.86),nuages,nuages])}
  for(let i=0;i<etoiles;i++){const a=noise(i*3.7)*TAU,h=.24+.7*noise(i*5.3+1),r=1-h*h,s=.8+1.3*noise(i*2.9);b.at(372*sqrt(r)*cos(a),372*h,372*sqrt(r)*sin(a),-a-PI/2,()=>{for(const k of [1,-1])b.tri([0,s*1.6,0],[k*s,0,0],[0,-s*1.6,0],i%7?0xe8f0ff:0xffe8b0),b.tri([0,-s*1.6,0],[k*s,0,0],[0,s*1.6,0],i%7?0xe8f0ff:0xffe8b0)})}
  if(soleil){const [a,h,c]=soleil;b.at(350*cos(a),h,350*sin(a),-a-PI/2,()=>{b.disc?.call;const q=[...Array(18)].map((_,i)=>[17*cos(i/18*TAU),17*sin(i/18*TAU)]);for(let i=0;i<18;i++){const e=q[i],f=q[(i+1)%18];b.tri([0,0,0],[e[0],e[1],0],[f[0],f[1],0],c);b.tri([0,0,0],[f[0],f[1],0],[e[0],e[1],0],c)}})}
  const m=new T.Mesh(b.geo(),basic);m.renderOrder=-4;g.add(m);g.visible=false;world.add(g);return domes[key]=g;
 }
 return {T,Moule,Kit,instances,Habitant,Figurant,figure,poussiere,vole,uPas,dehors,cuit:f=>baked.has(f.key||JSON.stringify([f.look,f.geste,f.id])),props,prop,lieu,places,connu,open,lens,eye,cadre,tourner,pres,percer,suivre,vueAt,ciel,emprunte,venir,partir,SURFACE_LAYERS,vent,houle,attach,dress,shade,noise,mix,ease,uT,pierre,terre,lueur,feuille,papier,peinture,vitre,eau,coupe,fiche,WALK,RUN,SPRINT,
  get here(){return here},set here(v){here=v},get shot(){return shot},set shot(v){shot=v}};
})();
