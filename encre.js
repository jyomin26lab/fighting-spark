'use strict';
// ENCRE : le moteur des effets dessinés. Une planche de 80 cases au plus, 8 par ligne, peintes (assets, « formes ») donne les silhouettes ; ce fichier leur donne
// la couleur, le contour, l'usure et le mouvement. Deux maillages en tout : les formes (instanciées) et les rubans (traînées, éclairs).
// Rien n'est aléatoire ni retenu d'une image à l'autre : pause, ralenti et image par image montrent la même chose.
const encre=(()=>{
 const T=THREE,{sin,cos,PI,abs,min,max,hypot,atan2,floor}=Math,TAU=PI*2,MAX=1100,PTS=3600;
 const noms=art.D.formes?.noms||[],place=Object.fromEntries(noms.map((n,i)=>[n,i]));
 // Encre, fond, corps, lumière, cœur. 0 à 10 : athlètes ; 11 : CHIMÈRE-09 ; 12 à 19 : l'énergie de smash des numéros 1 à 8 ; 20 à 23 : teintes calculées
 // (athlète personnalisé, intensité de l'Arcade) ; 24 : flamme bleue ; 25 à 34 : seconde couleur de chaque athlète ; 35 : craie, pour les chocs neutres ;
 // 36 : poussière ; 37 : énergie de smash de Venus ; 38 : seconde couleur de CHIMÈRE-09 ; 39 à 43 : les pigments de Venus (cramoisi, violet, or, turquoise, rose) ; 44 : son art corrompu par CHIMÈRE-09 ;
 // 45 : énergie de smash de Naël ; 46 : seconde couleur d'Alessia (le plâtre) ; 47 : son énergie de smash.
 // Un athlète et sa teinte portent le même numéro. Un nouvel athlète prend celui de CHIMÈRE-09, qui avance d'un cran ; la teinte délogée part à la fin,
 // hot() la retrouve, et TEINTES (studio/moteur.js) la rend aux créations déjà enregistrées.
 const base=[
  ['#040a26','#0a2ecc','#1f8bff','#8cf0ff','#ffffff'],['#03122e','#0a55b8','#12a6e8','#a8f4ff','#ffffff'],['#03150c','#0d7a3a','#3ee06a','#d6ffb0','#ffffff'],
  ['#140805','#7a2a10','#e2601a','#ffb24a','#fff2c4'],['#2a0210','#c8141e','#ff5a14','#ffc21f','#fff8c8'],['#07020f','#3a0f8a','#8a2cff','#e6a6ff','#ffffff'],
  ['#2b0900','#c24a00','#ff9a12','#ffe27a','#fffdf0'],['#020a1c','#0a3272','#1674c4','#4fe6dc','#f2fffb'],['#030108','#1d0f5a','#6a35ff','#c9a8ff','#ffffff'],
  ['#1c0418','#7a0a4c','#d60070','#ff95bd','#fff2d6'],['#02140f','#046a50','#16c79a','#a2f7da','#ffffff'],['#060109','#6a0a2a','#e81a3a','#ff8a6a','#ffffff']];
 const second=[
  ['#1c0a00','#c85a00','#ffb400','#ffe680','#fffbe8'],['#06304a','#3aa6c8','#9fe8f2','#e8ffff','#ffffff'],['#06122e','#2563ff','#7fd0ff','#eaffff','#ffffff'],
  ['#120b0a','#4a3430','#8a6a58','#cfae8e','#f2e2c8'],['#2a0118','#a80c5a','#ff2f7a','#ff9ab0','#fff0f0'],['#050205','#2a0a18','#c0143a','#ff6a7a','#ffe8e0'],
  ['#1a0500','#ff4a10','#ff8a2a','#ffe9cf','#ffffff'],['#2a0a0c','#b83a32','#ff7d6b','#ffd0c0','#ffffff'],['#120a00','#8a5200','#ffb84a','#ffe6ac','#fffdf2'],
  ['#1a0c02','#8a4a08','#f4b52e','#ffe48a','#fffdf0']];
 const suite=[['#33231f','#8d7468','#cbb29c','#efe0c8','#fffaf0'],['#16041c','#55205c','#ff2f8e','#ffc46a','#fffdf0'],['#05020c','#1a2a9a','#3a86ff','#bfe6ff','#ffffff'],
  ['#220208','#8c0a1c','#e0142e','#ff7a72','#fff0ea'],['#10041c','#4a1a78','#8f3fd6','#d9a4ff','#ffffff'],['#1e0f02','#94560a','#f4b52e','#ffe68e','#fffdf2'],['#02161a','#0a6a70','#16c4bc','#9dfff0','#ffffff'],['#26061a','#b03a72','#ff6fa8','#ffc4dc','#fffafc'],['#010003','#12041a','#3a0c38','#ff2f9a','#ffd0ea'],base[0],
  ['#1c1009','#8c6440','#e2c08c','#fff0d2','#ffffff'],['#02140f','#057a5a','#1fdcaa','#ffe9ae','#fffdf2']];
 const teintes=[...base,...base.slice(1,9),...Array(4).fill(base[0]),['#04093a','#1730d8','#2f86ff','#9fe4ff','#ffffff'],...second,['#0a060c','#6a5c66','#d8ccc4','#fff6ec','#ffffff'],...suite].map(l=>[...l]);
 const DUST=36,BLUE=24,ACC=25,CRAIE=35,hot=id=>({0:45,9:37,10:47,[BOSS]:BOSS})[id]??11+id,acc=id=>({10:46,[BOSS]:38})[id]??ACC+id,couleur=new T.Color(),data=new Float32Array(teintes.length*20);
 const carte=new T.DataTexture(data,5,teintes.length,T.RGBAFormat,T.FloatType);
 // Une teinte est donnée en couleurs d'écran et rangée en lumière linéaire : sans cette conversion, tout l'effet pâlit.
 function teindre(k,l){teintes[k]=l;l.forEach((h,j)=>{couleur.set(h);data.set([couleur.r,couleur.g,couleur.b,1],(k*5+j)*4)});carte.needsUpdate=true}
 teintes.forEach((l,k)=>teindre(k,l));
 // Depuis les quatre couleurs d'une ancienne palette (athlète personnalisé, Arcade).
 const deriver=(k,[o,c,l,p])=>{const m=(a,b,q)=>'#'+couleur.set(a).lerp(new T.Color(b),q).getHexString();teindre(k,[m(o,'#000000',.6),m(o,c,.6),c,l,p])};

 // ── Formes.
 const S={LUMIERE:0,ENCRE:1,ADD:2,MATIERE:3,VERRE:4,AIGUILLE:6,LUEUR:7,GOUTTE:8,NOYAU:9,CERCLE:10};
 const bruit=`float H(vec2 v){v=fract(v*vec2(123.34,345.45));v+=dot(v,v+34.345);return fract(v.x*v.y);}
float N(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}`;
 const vertex=`attribute vec4 iA,iB,iC,iD,iE;varying vec2 p,W;varying vec4 C,D,E;varying float K;uniform float B;
void main(){p=uv*2.-1.;C=iC;D=iD;K=iB.w;E=vec4(iE.yzw,mod(iB.z,128.));float c=cos(iE.x),s=sin(iE.x);p=mat2(c,-s,s,c)*p;
c=cos(iA.w);s=sin(iA.w);vec2 q=position.xy*iB.xy;vec2 o=vec2(c*q.x-s*q.y,s*q.x+c*q.y);W=iB.z>127.5||B>.5?vec2(0.,9.):iA.xy+o;
if(B>.5){vec4 v=viewMatrix*vec4(iA.xyz+(iB.y<0.?vec3(o.x,0.,o.y):vec3(0)),1.);if(iB.y>0.)v.xy+=o;gl_Position=projectionMatrix*v;}
else gl_Position=projectionMatrix*modelViewMatrix*vec4(iA.xyz+vec3(o,0.),1.);}`;
 const fragment=`precision highp float;uniform sampler2D M,Q;uniform float T,G;varying vec2 p,W;varying vec4 C,D,E;varying float K;${bruit}
vec3 P(int i){return texelFetch(Q,ivec2(i,int(K+.5)),0).rgb;}
void main(){
if(W.y<-.3&&abs(W.x)<G)discard; // le sol arrête l'effet : rien ne coule sur la façade de l'arène
float st=C.w,g=E.y;vec4 o=vec4(0);
if(st>9.5){ // cercle de garde. D : part de garde restante, choc encaissé (0 à 1), direction du choc ; E.z : 0 derrière le corps, 1 devant
 float f=floor(T*12.)*3.7,a=atan(p.y,p.x+1e-5),vers=.5+.5*cos(a-D.z),r=length(p)+.022*(N(p*4.+f)-.5)+.1*D.y*vers*vers*vers,w=max(fwidth(r),.004),R=.87,dans=smoothstep(R+w,R-w,r);
 if(E.z>.5){ // le reflet d'une coque de verre
  float bord=smoothstep(.66,R,r)*dans,reflet=smoothstep(w,-w,abs(r-.72)-.028*smoothstep(.55,0.,abs(a-2.25)))*step(abs(a-2.25),.55);
  o=vec4(P(2),.55)*bord*bord*.2+vec4(P(4),1.)*reflet*.6;
 }else{
  float q=abs(r-R),tient=smoothstep(D.x+.012,D.x-.012,abs(atan(p.x,-p.y))/3.14159),fond=dans*(.4+.32*smoothstep(.2,R,r));
  o=vec4(mix(P(1),P(2),smoothstep(.15,R,r))*fond,fond);
  vec3 c=mix(P(1)*.55,P(2)*1.15,tient);c=mix(c,mix(P(1),P(4)*(1.1+g),tient),smoothstep(.026+w,.026-w,q));
  float encre=smoothstep(.098+w,.098-w,q);o=mix(o,vec4(P(0),1.),encre);o=mix(o,vec4(c,1.),smoothstep(.068+w,.068-w,q));o.rgb+=P(2)*exp(-max(0.,r-R-.09)*26.)*.5*(1.-o.a)*step(r,1.);
 }
}else if(st>8.5){ // noyau : disque noir au bord qui bave, mince couronne de lumière
 float r=length(p),a=atan(p.y,p.x+1e-5),w=max(fwidth(r),.004),n=N(vec2(a*2.,T*5.+C.y))-.5,R=.66+.07*n-C.x*.6;
 float d=smoothstep(R+w,R-w,r),l=1.-smoothstep(.0,.1+.05*n,abs(r-R-.05));l*=.45+.55*step(.35,N(vec2(a*1.6+T*3.,C.y)));
 o=vec4(P(0)*.35,1.)*d;o+=vec4(mix(P(2),P(4),smoothstep(.5,1.,l))*l*(1.+g)*(1.-d),l*.6*(1.-d));o.rgb+=P(2)*exp(-max(0.,r-R)*7.)*.4*E.x*(1.-d)*smoothstep(1.,.8,r);
}else if(st>7.5){ // goutte : ventre à gauche, queue à droite, reflet
 float x=p.x*.5+.5,h=.92*sqrt(max(0.,x*(1.-x)))*1.9*(1.-.72*x)-abs(p.y),w=max(fwidth(h),.01);
 vec3 c=mix(P(1),P(2),smoothstep(.12-w,.12+w,h));c=mix(c,P(3),smoothstep(.45-w,.45+w,h+p.y*.35));c=mix(c,P(4)*(1.2+g),smoothstep(.16,.1,length((p-vec2(-.42,.22))*vec2(1.,1.4))));
 float a=smoothstep(-w,w,h);o=vec4(mix(P(0),c,smoothstep(.02,.02+w*2.,h))*a,a);
}else if(st>6.5){float r=max(0.,1.-length(p));o=vec4(P(2)*r*r*r*(.6+g),0.);
}else if(st>5.5){ // aiguille : étincelle effilée, tête à droite
 float x=p.x*.5+.5,q=pow(x,1.35)*smoothstep(1.,.93,x),h=q-abs(p.y),w=max(fwidth(p.y),.01),a=smoothstep(-w,w,h)*smoothstep(0.,.06,q+.03);
 vec3 c=mix(P(2),P(3),smoothstep(.35,.7,x));c=mix(c,P(4)*(1.3+g),smoothstep(.2,.45,h/max(q,.01)*x));o=vec4(c*a,a*(1.-.35*step(x,.5)));
}else{
 vec2 q=p;float f=floor(T*12.)*3.7+C.y*7.;q+=D.w*(vec2(N(p*2.6+f),N(p*2.6+f+31.))-.5);
 if(max(abs(q.x),abs(q.y))>1.)discard;
 vec2 t=vec2(mod(E.w,8.),floor(E.w/8.)),uv=vec2((t.x+.5+q.x*.5)/8.,1.-(t.y+.5-q.y*.5)/10.);
 vec3 m=texture2D(M,uv).rgb;float d=(m.g*255.-128.)*.25,w=clamp(fwidth(p.x)*128.,.4,7.),L=m.r;
 float a=max(smoothstep(-w*.6,w*.6,d),smoothstep(.14,.4,L));
 // Usure : la forme se déchire par taches dans un ordre peint (les pointes d'abord ; négative : le cœur d'abord), le bord de la déchirure reste vif.
 float e=abs(C.x)*1.08,or=C.x<0.?1.-m.b:m.b,keep=e<=0.?1.:smoothstep(e-.05,e,or),lip=e<=0.?0.:1.-smoothstep(e,e+.1,or);
 // Tracé : la forme se dessine de la queue vers la tête (0 : gauche à droite, 1 : bas en haut, 2 : le long d'un arc).
 if(D.x<1.4||D.y>-.4){float c=D.z<.5?q.x*.5+.5:D.z<1.5?q.y*.5+.5:atan(q.y,q.x+.45)*.24+.5,n=(N(q*vec2(7.,9.)+C.y)-.5)*.22;keep*=smoothstep(D.x+n+.02,D.x+n-.02,c)*smoothstep(D.y+n-.02,D.y+n+.05,c);}
 float ol=E.z<=0.?0.:smoothstep(-(E.z+.6)*w,-(E.z-.4)*w,d),ha=E.x*exp(min(0.,d)*.16)*smoothstep(-15.,-5.,d);
 float s1=smoothstep(.42,.6,L),s2=smoothstep(.78,.92,L);
 if(st<.5||st>1.5&&st<2.5){
  float th=6.5/(.35+g),k=s2*smoothstep(th-1.2,th+1.2,d);
  vec3 c=mix(P(1),P(2)*1.12,s1);c=mix(c,P(3)*(1.08+.12*g),s2);c=mix(c,P(4)*(1.15+.55*g),k);c=mix(c,P(2)*1.5,lip*.85);
  if(st>1.5)o=vec4(c*a*keep,0.);else{o=vec4(mix(P(0),c,a),1.)*max(a,ol*.94)*keep;}
  o.rgb+=P(2)*ha*(1.-o.a)*keep;
 }else if(st<1.5){ // masse d'encre au mince bord de couleur
  float rim=smoothstep(2.6*w+1.,1.1*w,abs(d-.6*w)),inn=(1.-s1)*.75;
  vec3 c=mix(P(0),P(1)*.5,inn);c=mix(c,mix(P(2),P(3),.35)*(1.1+.7*g),max(rim*min(1.,E.z),lip*.7));o=vec4(c,1.)*a*keep*.97;o.rgb+=P(2)*ha*(1.-a)*keep;
 }else if(st<3.5){vec3 c=mix(P(1),P(2),s1);c=mix(c,P(3),s2);o=vec4(mix(P(0),c,a),1.)*max(a,ol*.9)*keep;
 }else{ // verre noir : arête claire, intérieur presque opaque
  float rim=smoothstep(2.4*w+.8,.9*w,abs(d-.5*w));vec3 c=mix(P(0),P(1)*.6,(1.-s2)*.8);c=mix(c,P(3)*(1.1+g),rim);o=vec4(c,1.)*a*keep*(.82+.18*rim);
 }
}
o*=C.z;if(max(o.a,max(o.r,max(o.g,o.b)))<.004)discard;gl_FragColor=o;
#include <colorspace_fragment>
}`;
 const quad=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry();geo.index=quad.index;geo.attributes.position=quad.attributes.position;geo.attributes.uv=quad.attributes.uv;
 const tab=['iA','iB','iC','iD','iE'].map(n=>{const a=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(n,a);return a}),[A,B,C,D,E]=tab.map(a=>a.array);
 const commun={transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
 const U={T:{value:0},B:{value:0},G:{value:0},M:{value:noms.length?art.tex('formes',{brut:true}):null},Q:{value:carte}};
 const formes=new T.Mesh(geo,new T.ShaderMaterial({...commun,vertexShader:vertex,fragmentShader:fragment,uniforms:U}));formes.frustumCulled=false;formes.renderOrder=5.1;world.add(formes);

 // ── Rubans : bandes effilées qui suivent une suite de points. Styles : trait de pinceau, foudre, feu, eau, encre, vent.
 const R={TRAIT:0,FOUDRE:1,FEU:2,EAU:3,ENCRE:4,VENT:5,PEINTURE:6};
 const rgeo=new T.BufferGeometry(),rtab=[['position',3],['rA',4],['rB',4]].map(([n,k])=>{const a=new T.BufferAttribute(new Float32Array(PTS*k),k);a.setUsage(T.DynamicDrawUsage);rgeo.setAttribute(n,a);return a}),index=new T.BufferAttribute(new Uint16Array(PTS*3),1);
 index.setUsage(T.DynamicDrawUsage);rgeo.setIndex(index);
 const rubans=new T.Mesh(rgeo,new T.ShaderMaterial({...commun,uniforms:U,
  vertexShader:'attribute vec4 rA,rB;varying vec4 a,b;varying vec2 W;void main(){a=rA;b=abs(rB);W=rB.x<0.?vec2(0.,9.):position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  // a : avancée (0 queue, 1 tête), travers (-1 à 1), palette, style ; b : opacité, graine, longueur, force.
  fragmentShader:`precision highp float;uniform sampler2D Q;uniform float T,G;varying vec4 a,b;varying vec2 W;${bruit}
vec3 P(int i){return texelFetch(Q,ivec2(i,int(a.z+.5)),0).rgb;}
void main(){
if(W.y<-.3&&abs(W.x)<G)discard;
float u=a.x,v=a.y,y=abs(v),st=a.w,l=u*b.z,s=b.y*3.1,g=b.w,w=max(fwidth(v),.02);vec4 o=vec4(0);
if(st>.5&&st<1.5){float k=smoothstep(1.,1.-w,y);vec3 c=mix(P(0),P(2)*(1.2+.3*g),smoothstep(.86,.86-w,y));c=mix(c,P(3)*1.25,smoothstep(.6,.6-w,y));c=mix(c,P(4)*(1.5+.6*g),smoothstep(.4,.4-w,y));o=vec4(c,1.)*k;
}else if(st>5.5){ // peinture épaisse : ombre, jade plein, bande claire, bord d'encre ; égale d'un bout à l'autre, pour enchaîner deux morceaux
 float n=N(vec2(l*1.3+s-T*2.,v*2.+s))-.5,q=v+.3*n;vec3 c=mix(P(1),P(2)*1.05,smoothstep(-.4,-.4+w,q));c=mix(c,P(3)*1.05,smoothstep(.2,.2+w,q)*smoothstep(.58,.58-w,q));c=mix(c,P(4)*1.1,smoothstep(.34,.34+w,q)*smoothstep(.44,.44-w,q));
 o=vec4(mix(P(0),c,smoothstep(.9,.9-w,y+.12*n)),1.)*smoothstep(1.,1.-w,y+.1*abs(n));
}else if(st>3.5&&st<4.5){float n=N(vec2(l*.9+s,v*4.+s)),h=1.-y-n*.7*(1.-u);float k=smoothstep(0.,w,h);o=vec4(mix(P(0),P(2)*1.4,smoothstep(.16,.16-w,h)*smoothstep(.1,.5,u)),1.)*k;
}else{
 float h;
 if(st<.5){float n=N(vec2(l*.7+s-T*2.,v*6.+s));h=1.-y-(n*.95)*(1.-u*.85)-.05;} // pinceau sec : la queue se divise en fibres
 else if(st<2.5){float n=N(vec2(l*1.5+s-T*7.,v*2.+s))*.6+N(vec2(l*3.6-T*11.,v*4.+s))*.4;h=(1.-y)*1.15-n*(1.25-u*.75);}
 else if(st<3.5){float n=N(vec2(l*.8+s-T*4.,v*1.6+s));h=1.-y-.5*n*(1.3-u);float q=abs(fract(v*1.8+.35*sin(l*1.6-T*8.+s)+n*.5)-.5);h=min(h,.9);h*=smoothstep(.03,.12,q+u*.1);}
 else{float q=abs(fract(v*1.5+.1*sin(l+s)+.5)-.5)*2.,n=N(vec2(l*.5+s-T*5.,floor(v*1.5+.5)+s));h=(1.-q)*1.15-.62-n*.5*(1.2-u);}
 vec3 c=mix(P(0),P(1),smoothstep(.05,.05+w,h));c=mix(c,P(2)*1.15,smoothstep(.15,.15+w,h));c=mix(c,P(3)*1.15,smoothstep(.4,.4+w,h+.18*u));c=mix(c,P(4)*(1.3+.4*g),smoothstep(.62,.62+w,h+.25*u*u));
 o=vec4(c,1.)*smoothstep(0.,w,h);
}
o*=b.x;if(max(o.a,o.b)<.004&&o.r<.004)discard;gl_FragColor=o;
#include <colorspace_fragment>
}`}));rubans.frustumCulled=false;rubans.renderOrder=5.05;world.add(rubans);
 const [rp,ra,rb]=rtab.map(a=>a.array),ri=index.array;

 let n=0,v=0,k=0,slope=0,skew=0,recul=0,force=1,sous=false; // sous : effet né sous l'arène, le sol ne le coupe pas
 const rnd=Float32Array.from({length:256},(_,i)=>abs(sin(i*51.3+7.7)*43758.5)%1),rand=i=>rnd[i&255];
 // Une largeur négative retourne la forme de gauche à droite.
 function pose(tuile,style,x,y,z,w,h,rot,pal,usure,graine,alpha,tete,queue,axe,trouble,tour,halo,gain,contour){
  if(n>=MAX||alpha<=.003||abs(usure)>=1||!w||!h)return;
  z+=recul;const i=n++*4;
  A[i]=x+z*skew;A[i+1]=y+z*slope;A[i+2]=z;A[i+3]=rot;B[i]=w;B[i+1]=h;B[i+2]=tuile+(sous?128:0);B[i+3]=pal;C[i]=usure;C[i+1]=graine;C[i+2]=alpha*(.35+.65*force);C[i+3]=style;
  D[i]=tete;D[i+1]=queue;D[i+2]=axe;D[i+3]=trouble;E[i]=tour;E[i+1]=halo;E[i+2]=gain;E[i+3]=contour;
 }
 function forme(nom,x,y,w,h,{pal=CRAIE,rot=0,z=1.4,t=0,style=0,seed=0,alpha=1,tete=2,queue=-1,axe=0,boil=.05,tour=0,halo=.35,gain=1,contour=1.2}={}){
  const q=place[nom];if(q!==undefined)pose(q,style,x,y,z,w,h,rot,pal,t,seed%16,alpha,tete,queue,axe,boil,tour,halo,gain,contour);
 }
 // Étincelle effilée : tête en (x, y), longueur l, orientée par rot.
 const aiguille=(x,y,l,e,rot,pal,alpha=1,z=1.5,gain=1)=>pose(0,S.AIGUILLE,x-cos(rot)*l*.5,y-sin(rot)*l*.5,z,l,e,rot,pal,0,0,alpha,2,-1,0,0,0,0,gain,0);
 const goutte=(x,y,l,e,rot,pal,alpha=1,z=1.5)=>pose(0,S.GOUTTE,x,y,z,l,e,rot+PI,pal,0,0,alpha,2,-1,0,0,0,0,.6,0);
 const lueur=(x,y,d,pal,alpha=1,z=-.7)=>pose(0,S.LUEUR,x,y,z,d,d,0,pal,0,0,alpha,2,-1,0,0,0,0,.4,0);
 const noyau=(x,y,w,h,pal,t=0,seed=0,z=1.45,gain=.6,alpha=1)=>pose(0,S.NOYAU,x,y,z,w,h,0,pal,min(.99,t),seed%16,alpha,2,-1,0,0,0,1,gain,0);
 // Cercle de garde, d de diamètre. devant : la couche posée par-dessus le corps.
 const cercle=(x,y,d,pal,{reste=1,choc=0,angle=0,alpha=1,devant=false,gain=.5}={})=>pose(0,S.CERCLE,x,y,devant?1.35:-.62,d,d,0,pal,0,0,alpha,reste,choc,angle,0,0,0,gain,devant?1:0);
 // pts : [x, y, x, y…] de la queue à la tête. large : demi-largeur, nombre ou fonction de l'avancée.
 function ruban(pts,large,{pal=CRAIE,style=R.TRAIT,z=1.3,alpha=1,seed=0,gain=1,nb=pts.length/2}={}){
  if(nb<2||v+nb*2>PTS||k+nb*6>ri.length||alpha<=.003)return;
  let l=0;for(let i=1;i<nb;i++)l+=hypot(pts[i*2]-pts[i*2-2],pts[i*2+1]-pts[i*2-1]);if(l<.02)return;
  let d=0;z+=recul;const op=alpha*(.35+.65*force)*(sous?-1:1);
  for(let i=0;i<nb;i++){
   const x=pts[i*2],y=pts[i*2+1],a=max(0,i-1),b=min(nb-1,i+1);let tx=pts[b*2]-pts[a*2],ty=pts[b*2+1]-pts[a*2+1];const q=hypot(tx,ty)||1;tx/=q;ty/=q;
   if(i)d+=hypot(x-pts[i*2-2],y-pts[i*2-1]);
   // Un coude serré élargit l'onglet, sans dépasser le double.
   let m=1;if(i&&i<nb-1){const ax=x-pts[i*2-2],ay=y-pts[i*2-1],r=hypot(ax,ay)||1;m=1/max(.5,abs((ax*tx+ay*ty)/r))}
   const u=d/l,e=(typeof large==='number'?large:large(u))*m;
   for(const c of [-1,1]){const j=v*3,q4=v*4;rp[j]=x-ty*e*c+z*skew;rp[j+1]=y+tx*e*c+z*slope;rp[j+2]=z;ra[q4]=u;ra[q4+1]=c;ra[q4+2]=pal;ra[q4+3]=style;rb[q4]=op;rb[q4+1]=seed%16;rb[q4+2]=l;rb[q4+3]=gain;v++}
   if(i){const s=v-4;ri[k++]=s;ri[k++]=s+1;ri[k++]=s+2;ri[k++]=s+2;ri[k++]=s+1;ri[k++]=s+3}
  }
 }
 // Éclair brisé d'un point à l'autre : segments inégaux, cassures franches, une branche ou deux.
 const casse=new Float32Array(64);
 function eclair(x0,y0,x1,y1,e,{pal=0,seed=0,amp=.16,nb=7,branches=1,z=1.5,alpha=1,gain=1}={}){
  const dx=x1-x0,dy=y1-y0,l=hypot(dx,dy);if(l<.05)return;nb=min(nb,30);
  const px=-dy/l,py=dx/l;
  for(let i=0;i<nb;i++){const u=i/(nb-1),o=i&&i<nb-1?(rand(seed+i*3)-.5+(i&1?.32:-.32))*l*amp:0,g=i&&i<nb-1?(rand(seed+i*7+1)-.5)*.5/(nb-1):0;casse[i*2]=x0+dx*(u+g)+px*o;casse[i*2+1]=y0+dy*(u+g)+py*o}
  ruban(casse,u=>e*(1.15-.95*u)*min(1,.12+u*4),{pal,style:R.FOUDRE,z,alpha,seed,gain,nb});
  for(let b=0;b<branches;b++){
   const i=1+floor(rand(seed+b*11+5)*(nb-2)),x=casse[i*2],y=casse[i*2+1],a=atan2(dy,dx)+(b&1?-1:1)*(.5+.5*rand(seed+b)),q=l*(.18+.22*rand(seed+b*5+2));
   ruban([x,y,x+cos(a+.4)*q*.45,y+sin(a+.4)*q*.45,x+cos(a)*q,y+sin(a)*q],u=>e*.55*(1-u*.9),{pal,style:R.FOUDRE,z,alpha,seed:seed+b,gain});
  }
 }
 function debut(t,tilt=0,yaw=0,libre=0,sol=0){U.G.value=sol;n=v=k=0;recul=0;sous=false;slope=Math.tan(tilt);skew=Math.tan(yaw);U.T.value=t;U.B.value=libre;force=(cfg.vfx??10)/10}
 function envoi(){
  geo.instanceCount=n;formes.visible=n>0;rubans.visible=k>0;rgeo.setDrawRange(0,k);
  for(const a of tab){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=n>0}
  for(const a of rtab){a.clearUpdateRanges();a.addUpdateRange(0,v*a.itemSize);a.needsUpdate=v>0}
  index.clearUpdateRanges();index.addUpdateRange(0,k);index.needsUpdate=k>0;
 }
 return {maillages:[formes,rubans],S,R,DUST,BLUE,CRAIE,hot,acc,noms,teintes,teindre,deriver,forme,aiguille,goutte,lueur,noyau,cercle,ruban,eclair,debut,envoi,rand,
  get force(){return force},set sous(b){sous=b},set recul(z){recul=z},get recul(){return recul},get charge(){return [n,v]},cache(){formes.visible=rubans.visible=false}};
})();
