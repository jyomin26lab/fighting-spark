'use strict';
// Effets shonen dans la scène 3D : auras, explosions, éclairs, tornades et décors d'ultime.
// Un seul maillage instancié. Tout se déduit de l'âge des événements et de l'horloge du duel,
// donc le ralenti, la pause et l'image par image montrent exactement la même chose.
const fxLife=34;
const vfx=(()=>{
 const {sin,cos,PI,abs,min,max,hypot,atan2,floor,sqrt,round}=Math,TAU=PI*2,MAX=1400;
 const AURA=0,BURST=1,RING=2,STREAK=3,BOLT=4,SLASH=5,TORNADO=6,SPIRAL=7,SMOKE=8,BEAM=9,CIRCLE=10,GLOW=11,DOMAIN=12,FRAME=13,ORB=14,CRACK=15,BUBBLE=16,JAW=17,HOLE=18,TIGER=19,KOBURST=20,SEG=21,STAR=22,SHARD=23,PEINT=24;
 // Effets dessinés (art.js) : une rangée par effet, quatre dessins (naissance, éclat, dispersion, derniers traits), teintés comme les autres.
 const planche=art.D.effets?.noms||[];
 // Ombre, corps, lumière, point chaud. Un élément par athlète, puis la flamme bleue et la poussière.
 const palettes=[
  ['#12205e','#2f6bff','#ffd92e','#fffde0'],['#0b2a66','#1583e0','#4be6ff','#f2ffff'],
  ['#071a52','#2563ff','#b8f53a','#f6ffe6'],['#3a1a1c','#b3471f','#ffb02e','#fff2b4'],
  ['#5e0f2c','#f5303f','#ff9526','#fff7b0'],['#16082e','#5b1fc4','#c964ff','#fbe9ff'],
  ['#3d0738','#df1c84','#ffc53a','#fff7dd'],['#071430','#1a5fa0','#ff7d6b','#fff4ec'],
  ['#06030f','#24164f','#ffb84a','#fffaf0'],
  // Venus : fuchsia, or et ivoire. Alessia : la peinture jade de ses fresques. Chimère-09 : le rouge de son noyau.
  ['#351331','#d60070','#ff95bd','#fff2d6'],['#04372c','#0a8f6c','#3fe6b8','#effff6'],['#1a0522','#e01a2a','#ff7a5c','#fff1e4'],
  // Zoom de KO, un accent par discipline sur le fond rouge et noir commun (koPal, ko.js) :
  // judo blanc et bleu, football bleu électrique, rugby terre, capoeira vert et jaune,
  // bajiquan rouge, noir et or, muay-thaï rouge et or, natation abysses, golf violet et or.
  ['#061a3a','#2f74ff','#bfe4ff','#ffffff'],
  ['#041040','#1e5bff','#5fd8ff','#f4ffff'],['#2a0c06','#a8321a','#ffa030','#fff2c0'],
  ['#062a10','#1fae4a','#ffe03a','#fffbe0'],['#050203','#8a0010','#ffc23a','#fff6d8'],
  ['#3a0208','#f00020','#ffc02a','#fff6d8'],['#020c22','#0d5aa8','#46e0ff','#f0ffff'],
  ['#06030f','#3a1f8a','#ffb84a','#fffaf0'],
  // Charge d'un athlète aux couleurs personnalisées, une par combattant (hotOf).
  ['#000000','#000000','#000000','#ffffff'],['#000000','#000000','#000000','#ffffff'],
  // Intensité de l'Arcade, teintée en continu (dye).
  ['#000000','#000000','#000000','#ffffff'],['#000000','#000000','#000000','#ffffff'],
  // Flamme bleue.
  ['#101a6b','#2257ff','#57c8ff','#ffffff']
 ],BLUE=24,CUSTOM=20,{DUST,hot}=encre;
 // Au-delà, les mêmes numéros que l'encre : ses teintes, sans le fond.
 for(let k=palettes.length;k<encre.teintes.length;k++){const [a,,b,c,d]=encre.teintes[k];palettes.push([a,b,c,d])}
 palettes[DUST]=['#8d7478','#d9c3b0','#f6e8d2','#fffaf0'];
 // Basket orange et violet, fresque jade et or.
 palettes[hot(0)]=['#1a0630','#7a1fd0','#ff7a1a','#fff0c8'];palettes[hot(10)]=['#03241c','#0a9470','#ffd67a','#fffbe8'];
 const vertex=`attribute vec4 iA,iB,iC;varying vec2 p,S,E;varying vec4 D;uniform float B;
void main(){p=uv*2.-1.;S=iB.xy;D=vec4(iB.zw,iC.xy);E=iC.zw;
float c=cos(iA.w),s=sin(iA.w);vec2 q=position.xy*iB.xy;
vec2 o=vec2(c*q.x-s*q.y,s*q.x+c*q.y);
if(B>.5){ // caméra libre des cinématiques : l'effet fait face à l'objectif, une hauteur négative le couche au sol
 vec4 v=viewMatrix*vec4(iA.xyz+(iB.y<0.?vec3(o.x,0.,o.y):vec3(0)),1.);if(iB.y>0.)v.xy+=o;gl_Position=projectionMatrix*v;
}else gl_Position=projectionMatrix*modelViewMatrix*vec4(iA.xyz+vec3(o,0.),1.);}`;
 const tools=`uniform vec3 C[${palettes.length*4}];uniform float T;
float H(vec2 v){v=fract(v*vec2(123.34,345.45));v+=dot(v,v+34.345);return fract(v.x*v.y);}
float N(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float F(vec2 v){return N(v)*.54+N(v*2.07+17.)*.3+N(v*4.3+5.)*.16;}
vec3 K(int i){return C[int(D.y+.5)*4+i];}
float st(float a,float w){return smoothstep(-w,w,a);}`;
 const fragment=`precision highp float;varying vec2 p,S,E;varying vec4 D;uniform sampler2D P;${tools}
// Quatre aplats francs, comme une cellule d'animation.
vec4 cel(float h){float w=max(fwidth(h),.002),a=st(h,w);vec3 c=K(0);
c=mix(c,K(1),st(h-.09,w));c=mix(c,K(2),st(h-.3,w));c=mix(c,K(3),st(h-.58,w));return vec4(c*a,a);}
float ease(float t){return 1.-pow(max(0.,1.-t),3.);}
// Étoile polygonale : k rayons de longueur aléatoire, reliés en lignes droites (sans couture à l'arrière).
float star(float a,float k,float sd){float u=(a*TAU_+.5)*k,i=floor(u);return mix(H(vec2(mod(i,k),sd)),H(vec2(mod(i+1.,k),sd)),fract(u));}
void main(){
int m=int(D.x+.5);float t=D.z,s=D.w*17.31,y=p.y*.5+.5,r=length(p),a=atan(p.y,p.x+1e-5);
vec2 dir=p/max(r,1e-4);vec4 o=vec4(0);float add=0.;
if(m==0){ // aura en langues de feu
 float n=F(vec2(p.x*S.x*.95+s,y*S.y*.8-T*3.6)),k=N(vec2(y*3.2-T*4.5,s))-.5;
 float w=.74*sqrt(max(0.,1.-y))*(.5+.5*smoothstep(0.,.3,y));
 float h=w-abs(p.x+k*.55*y)+(n-.56)*(.35+1.25*y);
 o=cel(h*smoothstep(0.,.07,y)-.02-smoothstep(.72,1.,y)*.9);
}else if(m==1){ // explosion à pointes qui se creuse
 float e=ease(min(1.,t*2.1+.25)),q=N(dir*3.1+s)+.5*N(dir*9.+s*2.);
 float R=e*(.46+.42*q+.16*pow(abs(sin(a*5.5+s)),9.));
 float h=(R-r)*1.75,d=F(p*2.6+s+vec2(0.,-t*.9));
 h-=smoothstep(.16,1.,t)*(1.45-d*.9);
 h-=.75*smoothstep(.2,.75,t)*(1.-smoothstep(0.,R+.01,r));
 o=cel(h);
}else if(m==2){ // onde de choc
 float R=.1+.82*ease(t),w=.2*pow(1.-t,1.4)+.012,n=N(dir*5.+s)-.5;
 float h=(1.-abs(r-R)/w)*.85+n*1.3*t;o=cel(h-.06-t*.15-smoothstep(.5,.92,t)*1.1);
}else if(m==3){ // traînée de vitesse, tête à droite
 float x=p.x*.5+.5,n=N(vec2(x*S.x*.8-T*9.+s,p.y*6.+s)),q=1.-pow(abs(p.y),1.6)/max(.06,min(x,(1.-x)*8.));
 float h=q*.75*smoothstep(0.,.5,x)*(1.-.5*smoothstep(.9,1.,x))+(n-.62)*(1.25-x*.7)-t*1.1;o=cel(h);
}else if(m==4){ // éclair : tronc, branche et halo
 float q=floor(T*22.)+s,v=y*S.y*.55;
 float k=((N(vec2(v*1.6,q))-.5)*1.15+(N(vec2(v*5.5,q+3.))-.5)*.42)*smoothstep(0.,.16,y);
 float b=((N(vec2(v*2.1,q+9.))-.5)*2.1)*smoothstep(0.1,.6,y),u=S.x*.5;
 float w=.2*(1.-t)+.02,d=abs(p.x-k)*u,d2=abs(p.x-b)*u;
 float h=max((w-d)/.2,(w*.42-d2)/.13);o=cel(h*.95);
 float g=exp(-d*3.2)*.55*(1.-t)*smoothstep(0.,.14,y)*smoothstep(1.,.86,abs(p.x));o+=vec4(K(2)*g,0.)*(1.-o.a);
}else if(m==5){ // croissant tranchant
 float hd=mix(1.75,-1.75,smoothstep(0.,.55,t)),u=(a-hd)/2.9;
 float body=u<0.||u>1.?0.:sin(PI_*pow(u,.45));
 float w=.36*body*(1.-smoothstep(.45,1.,t)),n=N(vec2(r*19.+s,a*1.4));
 float h=w<=.003?-1.:(1.-abs(r-.72+.05*u)/w)*.95+(n-.5)*.55-u*.35-.04;o=cel(h);
}else if(m==6){ // tornade
 float w=mix(.16,.82,pow(y,1.15)),x=(p.x+sin(y*7.-T*11.)*.07)/w,q=1.-abs(x);
 float u=asin(clamp(x,-1.,1.))*1.1,n=N(vec2(u*1.2+T*7.+y*3.,y*S.y*2.1-u*1.1+s));
 float h=q<0.?-1.:min(q*2.6,1.)*(.06+n*.92)-.16;h-=smoothstep(.82,1.,y)*.8+t;o=cel(h);
}else if(m==7){ // tourbillon posé au sol
 float n=N(dir*2.4+vec2(s,T)),q=sin(a*3.+log(max(r,.02))*6.5+T*11.+n*1.4);
 float h=q*.52+.2-smoothstep(.62,1.,r)*1.3-(1.-smoothstep(.05,.2,r))*.6;h-=t*1.2;o=cel(h);
}else if(m==8){ // fumée
 float n=F(p*1.9+s+vec2(0.,-t*.7)),h=(1.-r)*1.05+(n-.55)*1.25-pow(t,1.3)*1.25;o=cel(h*.75);
}else if(m==9){ // colonne d'énergie
 float n=N(vec2(p.x*3.2+s,y*S.y*.8-T*13.)),w=.86*(1.-pow(t,2.))*smoothstep(0.,.05,t+.02);
 float h=(1.-abs(p.x)/max(w,.01))*.95+(n-.5)*.6;h-=smoothstep(.7,1.,y)*1.2;o=cel(h);
}else if(m==10){ // cercle d'incantation
 float b=a+T*.9,w=.012,c=0.;
 c+=st(w-abs(r-.95),.006)+st(w*2.-abs(r-.87),.006)+st(w-abs(r-.5),.006);
 float k=abs(fract(b*TAU_*3.)-.5);c+=st(.09-k,.03)*st(.05-abs(r-.91),.01);
 float d=cos(mod(a-T*.6,TAU_T/3.)-TAU_T/6.)*r,f=cos(mod(a-T*.6+PI_,TAU_T/3.)-TAU_T/6.)*r;
 if(r<.87)c+=st(.013-abs(d-.43),.007)+st(.013-abs(f-.43),.007);
 c=min(c,1.)*step(abs(fract(b*.3183)-.5)*2.,E.y+.001);
 o=vec4(mix(K(2),K(3),.35)*c,c);o.rgb+=K(1)*exp(-abs(r-.9)*14.)*.6;
}else if(m==11){float g=pow(max(0.,1.-r),2.2);o=E.y>1.5?vec4(K(0)*g,g):vec4(K(2)*g,0.); // extra 2 : ombre, pour détacher la charge d'un décor clair
}else if(m==12){ // décor d'ultime : nuit de l'élément et lignes qui filent vers l'attaquant
 float q=r*S.x*.5,c=F(p*S*.11+vec2(s,-T*.45)),n=N(dir*26.+floor(T*16.)*3.7);
 vec3 col=mix(K(0)*.42,K(0)*.9,st(c-.5,.01));col=mix(col,mix(K(0),K(1),.62),st(c-.64,.01));
 col=mix(col,K(1),exp(-q*.42)*.85);
 float l=st(n-.69,.02)*smoothstep(3.4,8.,q+(N(dir*40.+s)-.5)*3.);
 col=mix(col,mix(K(2),K(3),step(.8,n)),l);o=vec4(col,1.)*.97;
}else if(m==20){ // zoom de KO : explosion dessinée derrière les combattants, pointes plus longues vers l'éjection (+x)
 // t : secondes de présentation (la simulation est gelée). Le dessin change 12 fois par seconde, comme une animation à la main.
 float q=r*S.x*.5,f=floor(t*12.),fw=max(dir.x,0.);
 float k1=star(a,13.,s+f*.13),k2=star(a+.13,29.,s*1.7+f*.29),k3=star(a-.07,57.,s*2.3+f*.41);
 float R=(2.4+2.2*fw*fw+t*1.1)*(.42+.95*k1*k1+.3*k2+.12*k3);
 float h=q/R+(F(p*S*.045+vec2(s,f*.31))-.5)*.2;
 vec3 ink=vec3(.031,.012,.024),col=ink;
 col=mix(col,vec3(.396,0.,.067),st(1.08-h,.012));col=mix(col,vec3(.94,0.,.125),st(.8-h,.012));
 col=mix(col,vec3(1.,.282,0.),st(.5-h,.012));col=mix(col,vec3(1.,.827,.165),st(.26-h,.012));
 col=mix(col,vec3(1.,.965,.847),st(.1-h,.012));
 // Éclats noirs qui fendent les zones claires vers le centre.
 float sh=star(a,71.,s*3.1+f*.53);col=mix(col,ink,st(sh-.83,.004)*st(h-.3,.03)*step(.9,q));
 // Zones noires irrégulières en bordure du rouge, et lignes de vitesse à la couleur de l'athlète qui filent vers le contact.
 col=mix(col,ink,st(F(p*S*.08+vec2(s*2.,f*.7))-.66,.01)*st(h-.62,.05));
 float ln=star(a,173.,s+7.),dash=fract(q*.045+t*2.4+ln*5.);
 float sp=st(ln-.8,.004)*st(dash-.35,.02)*st(h-1.,.05);col=mix(col,mix(K(1),K(2),st(ln-.9,.004)),sp);
 col=mix(col,K(1)*.55,st(h-1.6,.2)*.35);
 // Dissolution en libération (E.y : 1 plein, 0 disparu) par taches, jamais un simple fondu.
 float keep=st(E.y*1.25-F(p*S*.07+s)-.12+.15*exp(-q*.3),.02);o=vec4(col,1.)*keep;
}else if(m==21){ // segment d'éclair : trois couches (contour sombre, corps coloré, cœur blanc), bouts effilés
 float e=1.-pow(abs(p.x),6.),w=(1.-abs(p.y))*e,c=st(w-.08,max(fwidth(w),.002));
 vec3 col=E.y<.5?vec3(.031,.012,.024):E.y>2.5?mix(K(1),K(2),.25):E.y<1.5?mix(vec3(.94,0.,.125),K(1),.55)*1.15:mix(K(3),vec3(1),.5);
 o=vec4(col*c,c*(E.y<.5?.85:1.));
}else if(m==13){ // image d'impact : deux tons, éclats noirs
 float q=r*S.x*.5,n=N(dir*19.+s)+.45*N(dir*47.+s*3.);
 float l=st(n-.86+.5*exp(-q*.5),.015)*step(1.6,q);
 vec3 x=E.y>.5?vec3(.035,.02,.06):K(3),z=E.y>.5?K(2):vec3(.035,.02,.06);
 vec3 col=mix(x,z,l);float g=st(N(dir*7.+s)*2.7+1.1-q,.08);col=mix(col,E.y>.5?K(1):K(2),g*.9);o=vec4(col,1.);
}else if(m==14){ // bille en aplat
 float h=(1.-r)*.95;o=cel(h);o.rgb=mix(o.rgb,vec3(1),st(.17-length(p-vec2(-.3,.32)),.03)*o.a);
}else if(m==16){ // bulle : paroi mince, reflets, intérieur à peine teinté
 float w=r+.035*sin(a*3.+T*5.+s)+.02*sin(a*5.-T*7.),e=st(.94-w,.012),q=st(.07-abs(w-.87),.02);
 float g=st(.05-abs(length(p-vec2(.07,-.06))-.68),.02)*st(cos(a-2.3)-.72,.05)+st(.1-length(p-vec2(-.42,.46)),.02);
 float v=e*.2+e*smoothstep(.45,.95,w)*.3;o=vec4(K(1)*v,v);
 o=mix(o,vec4(K(0),1.),st(.02-abs(w-.95),.012)*.9);o=mix(o,vec4(mix(K(2),K(3),.5+.5*sin(a*2.+T*3.)),1.),q*.85);o=mix(o,vec4(K(3),1.),min(1.,g)*.95);
}else if(m==17){ // mâchoires : deux rangées de dents qui claquent
 float c=1.-smoothstep(0.,.3,t),gap=.02+.46*c,v=abs(p.y)-gap,x=p.x*1.06;
 float arch=.5*sqrt(max(0.,1.-x*x)),tooth=abs(fract(x*3.+(p.y>0.?.5:0.))-.5)*2.;
 float h=min((arch-v)*3.2,(v-.2*tooth*(1.-x*x*.5))*4.2);h-=smoothstep(.45,1.,t)*1.5+(N(p*7.+s)-.5)*t*1.6;o=cel(h*.8);
}else if(m==18){ // trou noir : disque d'accrétion incliné, halo de lumière courbée, cœur noir
 vec2 q=vec2(p.x,p.y*E.y);float d=length(q),b=atan(q.y,q.x+1e-5)+T*2.2/(d+.25),n=F(vec2(cos(b),sin(b))*(1.6+d*2.)+s);
 float disk=(1.-abs(d-.7)/.28)*.8+(n-.52)*1.15-t,halo=(1.-abs(r-.4)/.075)*.75+(n-.5)*.35-t,w=max(fwidth(r),.003);
 o=cel(max(halo,disk));vec4 front=p.y<0.?cel(disk):vec4(0);o=mix(o,vec4(K(0)*.35,1.),st(.36*(1.-t)-r,w));o=mix(o,vec4(front.rgb,1.),front.a);
 o.rgb+=K(2)*pow(max(0.,1.-r),3.)*.28*st(r-.36*(1.-t),.05);
}else if(m==19){ // tête de tigre en flammes, gueule ouverte vers la droite, crinière de feu qui file derrière
 float x=p.x,v=p.y,n=F(vec2(x*2.4-T*6.+s,v*2.6+s));
 float skull=.42-length(vec2(x-.1,v-.06)*vec2(1.,1.12)),snout=.25-length(vec2(x-.5,v+.04)*vec2(1.,1.6));
 float ear=.14-length(vec2(x+.08,v-.46)*vec2(1.4,1.)),jaw=.17-length(vec2(x-.4,v+.34)*vec2(1.,2.3));
 float band=smoothstep(-1.,-.2,x)*(1.-smoothstep(-.1,.25,x));
 // Le bruit reste dans la crinière ; hors de la tête et de la crinière, h reste négatif jusqu'aux bords du quad.
 float mane=(.55-abs(v+.06*sin(x*6.+T*10.))*(1.3-x*.5)+(n-.5)*.9)*band-(1.-band);
 float h=max(max(skull,snout),max(ear,jaw))*2.6;h=max(h,mane*.85)+(n-.5)*.25-t*1.3-smoothstep(.82,1.,max(abs(x),abs(v)))*2.;o=cel(h);
 float stripe=st(abs(sin((x*1.3-v*.7)*10.))-.8,.04)*st(skull,.02)*st(.3-x,.05);
 float mouth=st(.035-abs(v+.2-(x-.35)*.35),.012)*st(x-.28,.02)*st(.78-x,.02);
 float eye=st(.06-length(vec2(x-.3,v-.13)*vec2(1.,2.8)),.015);
 o.rgb=mix(o.rgb,K(0),(stripe*.8+mouth)*o.a);o.rgb=mix(o.rgb,K(3),eye*o.a);
}else if(m==22){ // étoile de charge : cœur blanc, quatre branches, quatre branches fines qui percent avec la charge (E.y)
 float c=E.y;vec2 q=abs(vec2(p.x+p.y,p.x-p.y)*.7071),b=abs(p);
 float cross=exp(-b.y*20.)*exp(-b.x*2.7)+exp(-b.x*20.)*exp(-b.y*2.7),thin=(exp(-q.y*30.)*exp(-q.x*4.6)+exp(-q.x*30.)*exp(-q.y*4.6))*c;
 float I=((1.-smoothstep(0.,.17+.05*c,r))*1.2+cross+thin*.95)*(.88+.12*sin(T*8.))*(.6+c*.75)*smoothstep(1.,.8,r),w=max(fwidth(I),.004);
 float g=exp(-r*(4.6-1.7*c))*(.42+.4*c)*smoothstep(1.,.55,r);
 o=vec4(mix(K(1),K(2),.45)*g,g*.75);
 vec3 col=mix(mix(K(0),K(1),st(I-.2,w)),K(2),st(I-.27,w));col=mix(col,vec3(1),st(I-.46,w));o=mix(o,vec4(col,1.),st(I-.13,w));
}else if(m==23){ // éclat d'énergie : un losange franc, plus lourd à l'avant
 o=cel((1.-abs(p.x)-abs(p.y+.25*p.x*(fract(s)-.5)))*.95);
}else if(m==24){ // dessin de la planche, rangée E.y
 float f=t<.08?0.:t<.42?1.:t<.72?2.:3.;vec2 v=clamp(p*.5+.5,.006,.994);
 o=cel(textureLod(P,vec2((f+v.x)*.25,1.-(E.y+1.-v.y)/${max(1,planche.length)}.),0.).r*.76-.2);
}else{ // fissure au sol
 float n=N(vec2(p.x*9.+s,1.))-.5,d=abs(p.y-n*.8*(1.-abs(p.x))),w=.22*(1.-abs(p.x))*(1.-t);
 float h=(w-d)*3.2;o=cel(h);
}
o*=E.x;if(o.a<.004&&max(o.r,max(o.g,o.b))<.004)discard;gl_FragColor=o;}`
  .replace(/TAU_T/g,'6.2831853').replace(/TAU_/g,'.15915494').replace(/PI_/g,'3.14159265');
 const geo=new THREE.InstancedBufferGeometry();
 {const base=new THREE.PlaneGeometry(1,1);geo.index=base.index;geo.attributes.position=base.attributes.position;geo.attributes.uv=base.attributes.uv}
 const data=['iA','iB','iC'].map(name=>{
  const attr=new THREE.InstancedBufferAttribute(new Float32Array(MAX*4),4);
  attr.setUsage(THREE.DynamicDrawUsage);geo.setAttribute(name,attr);return attr;
 });
 const material=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,stencilWrite:true,stencilRef:1,stencilFunc:THREE.NotEqualStencilFunc,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  uniforms:{T:{value:0},B:{value:0},P:{value:planche.length?art.tex('effets',{brut:true}):null},C:{value:palettes.flat().map(c=>{const n=parseInt(c.slice(1),16);return new THREE.Vector3((n>>16)/255,(n>>8&255)/255,(n&255)/255)})}}});
 const mesh=new THREE.Mesh(geo,material);mesh.frustumCulled=false;mesh.renderOrder=5;world.add(mesh);
 // Décor de cinématique (decors.js), plein écran : le rayon de vue V retrouve le ciel et le sol. D : athlète, temps, réglage du décor.
 // Matière à part, rejointe au premier match : fondue dans celle des effets, elle bloquait Firefox sept secondes au lancement.
 const scenery=new THREE.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{C:material.uniforms.C,D:{value:new THREE.Vector4()}},
  vertexShader:'varying vec3 V;varying vec2 p;void main(){vec2 k=position.xy*2.;p=k;V=vec3(k.x/projectionMatrix[0][0],k.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);gl_Position=vec4(k,.99999,1.);}',
  fragmentShader:`precision highp float;varying vec3 V;varying vec2 p;uniform vec4 D;${tools}
${filmScenes}
void main(){gl_FragColor=vec4(scene(D.z,D.w),1.);}`});
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(1,1),scenery);sky.frustumCulled=false;sky.renderOrder=4.9;
 // Éclats de pierre en volume, à facettes comme les athlètes.
 const stones=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1),new THREE.MeshStandardMaterial({roughness:.95,flatShading:true}),90);
 stones.frustumCulled=false;stones.setColorAt(0,new THREE.Color());world.add(stones);
 const matrix=new THREE.Matrix4(),spot=new THREE.Vector3(),turn=new THREE.Quaternion(),size=new THREE.Vector3(),euler=new THREE.Euler(),tint=new THREE.Color();
 const rnd=Float32Array.from({length:256},(_,i)=>abs(sin(i*71.7+3.1)*43758.5)%1),rand=i=>rnd[i&255];
 let dessin=false,n=0,rocks=0,slope=0,skew=0,clock=0,sink=0;
 const force=()=>(cfg.vfx??10)/10;
 // Plan du combat posé ailleurs qu'à l'origine (Spark Roll, dans une rue de l'Histoire) : les effets du duel le suivent. null : à sa place.
 let plan=null;const inverse=new THREE.Matrix4();
 function poserPlan(m){if(!m&&!plan)return;plan=m;if(m)inverse.copy(m).invert();for(const o of [mesh,stones,...encre.maillages]){o.matrixAutoUpdate=!m;m?o.matrix.copy(m):o.updateMatrix();o.matrixWorldNeedsUpdate=true}}
 function quad(mode,x,y,z,w,h,pal,t=0,{rot=0,seed=0,alpha=1,extra=1}={}){
  // Nouveau dessin : la primitive cède la place à une forme peinte (choc.js). Restent ici les bulles et les fonds plein cadre.
  if(dessin&&choc.traduire(mode,kinds,x,y,z,w,h,pal,t,rot,seed,alpha,extra,planche,material.uniforms.T.value))return;
  // Une largeur négative retourne un croissant vers la gauche.
  if(n>=MAX||alpha<=0||(mode===SLASH||mode===PEINT?!w:w<=0)||h===0)return;
  z+=sink;alpha*=.35+.65*force();
  // La caméra plonge légèrement : compenser pour que l'effet reste centré sur sa cible.
  data[0].setXYZW(n,x+z*skew,y+z*slope,z,rot);data[1].setXYZW(n,w,h,mode,pal);data[2].setXYZW(n,t,seed,alpha,extra);n++;
 }
 // Une largeur négative retourne le dessin.
 const peint=(nom,x,y,z,w,h,pal,t,o)=>{if(t<1&&planche.includes(nom))quad(PEINT,x,y,z,w,h,pal,t,{...o,extra:planche.indexOf(nom)})};
 function stone(x,y,z,s,spin,col=0){
  if(rocks>=90||s<=.01)return;
  matrix.compose(spot.set(x,y,z),turn.setFromEuler(euler.set(spin,spin*1.7,spin*.6)),size.set(s,s*.82,s*.9));
  stones.setMatrixAt(rocks,matrix);stones.setColorAt(rocks++,tint.set(['#8d5136','#c27a45','#5a3038','#e0a35c'][col&3]));
 }
 // Projections balistiques. La trajectoire entière tient dans l'âge de l'événement.
 function debris(x,y,count,age,force,seed,scale=.16,dir=0){
  for(let i=0;i<count;i++){
   const t=age/60*2.1,a=PI*(.12+.76*rand(i*3+seed)),v=force*(.45+.75*rand(i*5+seed+1));
   const dy=v*sin(a)*t-7.4*t*t;if(dy<-.5&&t>.2)continue;
   stone(x+(cos(a)+dir)*v*t,y+.1+max(0,dy),.75-1.5*rand(i+seed+9),scale*(.4+rand(i+seed+4))*(1-age/fxLife),i+age*.17,i);
  }
 }
 function sparks(x,y,count,t,reach,pal,seed,scale=1,aim=null){
  // Le nombre d'étincelles suit le niveau d'image et l'intensité des effets choisie par le joueur.
  count=Math.ceil(count*[.6,.8,1,1.3][retro.S.quality]*force());
  for(let i=0;i<count;i++){
   const a=aim===null?TAU*rand(i*7+seed):aim+(rand(i*7+seed)-.5)*1.5,d=reach*(1-(1-t)**3)*(.35+.75*rand(i+seed+2));
   quad(STREAK,x+cos(a)*d,y+sin(a)*d,1.5,(.5+1.3*rand(i+seed+5))*scale*(1-t*.6),.13*scale,pal,t*.45,{rot:a,seed:i+seed,alpha:min(1,(1-t)*5)});
  }
 }
 const ground=(g,x,y)=>{let best=null;for(const [l,r,h] of floorsOf(g.map))if(x>=l&&x<=r&&h<=y+.3&&(best===null||h>best))best=h;return best};
 const flameOf=p=>p.id===4&&((p.act?.links?.length||0)>=2||p.rhythm&&(p.beatLinks?.length||0)>=2)?BLUE:p.id;

 // ── Charge des smashs. L'énergie se concentre sur le membre qui va frapper (chargePoses, athletes.js), jamais sur un point fixe.
 const joint=new THREE.Vector3(),custom=[null,null];
 // Les couleurs de la discipline ; un athlète personnalisé y mêle les siennes.
 function hotOf(p){
  if(p.id===BOSS)return flameOf(p);
  const own=morphology.custom(p.id)?.colors;if(!own?.edge&&!own?.kit)return hot(p.id);
  if(custom[p.i]!==(custom[p.i]=[p.id,own.kit,own.edge].join()))[0,1,2].forEach(j=>{
   const c=new THREE.Color().setStyle(palettes[hot(p.id)][j],THREE.LinearSRGBColorSpace),mine=j===1?own.kit||own.edge:j===2?own.edge||own.kit:0;
   if(mine)c.lerp(new THREE.Color().setStyle(mine,THREE.LinearSRGBColorSpace),.6);
   material.uniforms.C.value[(CUSTOM+p.i)*4+j].set(c.r,c.g,c.b);palettes[CUSTOM+p.i][j]='#'+c.getHexString(THREE.LinearSRGBColorSpace);
  });
  if(encre.teintes[CUSTOM+p.i].source!==custom[p.i]){encre.deriver(CUSTOM+p.i,palettes[CUSTOM+p.i]);encre.teintes[CUSTOM+p.i].source=custom[p.i]}
  return CUSTOM+p.i;
 }
 // Position d'une pièce du corps telle que dessinée, ramenée dans le plan du combat.
 function limb(g,p,name){
  const rig=models.get(modelKey(p,p.i===1&&p.id===g.ps[0].id)),o=rig?.root.visible&&rig.root.getObjectByName(name);
  if(!o?.visible)return null;
  o.updateWorldMatrix(true,false);joint.setFromMatrixPosition(o.matrixWorld);if(plan)joint.applyMatrix4(inverse);return [joint.x,joint.y-joint.z*slope];
 }
 const focusOf=(g,p,key)=>limb(g,p,chargePoses[p.id][key]?.part)||[p.x+p.face*.4,p.y+1.2];
 // Arc électrique court et anguleux, en trois couches franches.
 function arc(x0,y0,x1,y1,w,pal,seed){
  const d=hypot(x1-x0,y1-y0),nx=(y0-y1)/d,ny=(x1-x0)/d,pts=[0,1,2,3,4].map(i=>{const o=i%4?(rand(seed+i*3)-.5)*d*.55:0;return [x0+(x1-x0)*i/4+nx*o,y0+(y1-y0)*i/4+ny*o]});
  for(const [layer,k] of [[0,2.8],[3,1.9],[2,.75]])for(let i=0;i<4;i++){const [a,b]=pts[i],[c,e]=pts[i+1],ww=w*k*(1-.17*i);quad(SEG,(a+c)/2,(b+e)/2,1.55,hypot(c-a,e-b)+ww,ww,pal,0,{rot:atan2(e-b,c-a),extra:layer})}
 }
 // Éclats qui tombent en spirale vers (cx,cy), de plus en plus vite ; ils partent d'autour du corps.
 function gather(cx,cy,count,reach,pal,t,speed,scale,seed=0){
  for(let i=0;i<count;i++){
   const c=(t*speed*(.8+.5*rand(i+seed))+rand(i*3+seed))%1,d=reach*(.65+.5*rand(i+seed+7))*(1-c*c),a=TAU*rand(i*5+seed)+1.5*c*c*(i%2?1:-1),v=a+PI+(i%2?1:-1)*1.1*c;
   quad(SHARD,cx+cos(a)*d,cy+sin(a)*d*.85,i%3?1.35:-.7,scale*(.3+.75*c),scale*.24*(1.25-c*.5),pal,0,{rot:v,seed:i,alpha:min(1,c*7)});
  }
 }
 const glowOf=p=>{const a=p.act;return !a?.loadAt||!a.held||a.t>=a.m.prep+a.m.active?0:.3+.7*a.charge/60};
 // Lumière que le corps renvoie pendant la charge, et jusqu'à la fin de la frappe.
 function glow(p){
  if(p.reborn||p.protect)return rebirthView.glow(p,clock,palettes[hotOf(p)]);
  // Intouchable : la matière pâlit et bat doucement. Flashs réduits : elle pâlit sans battre.
  if(p.inv>0&&!p.act?.loadAt)return ['#ffffff',cfg.flash?.42+.3*sin(clock*.45):.4];
  // Deux disciplines à la fois (Histoire) : le Spark ne sait plus quelle couleur prendre.
  if(!p.i&&typeof game!=='undefined'&&game?.accord)return [palettes[game.accord.libre?floor(clock/9)%BOSS:floor(clock/9)%2?game.accord.sien.id:game.accord.autre.id][2],.3+.12*sin(clock*.2)];
  const k=glowOf(p),pulse=p.act?.held>60?.85+.15*sin(p.act.held*.17):1;return [k?palettes[hotOf(p)][2]:0,k*pulse]}
 // Les effets suivent la taille du corps, athlète personnalisé compris.
 const build=p=>clamp(morphology.get(p.id).height,.75,1.2);
 function charge(g,p){
  const a=p.act,k=a.charge/60,t=g.clock,pal=hotOf(p),id=p.id,f=p.face,full=k>=1,beat=full?.5+.5*sin((a.held-60)*.17):0;
  if(dessin)return choc.charge(g,p,{pal:id===4?flameOf(p):p.i>=0&&hotOf(p)===CUSTOM+p.i?CUSTOM+p.i:id,foyer:focusOf(g,p,a.key),sol:(ground(g,p.x,p.y)??p.y)+.05,corps:build(p)});
  const [cx,cy]=focusOf(g,p,a.key),x=p.x,y=p.y,floor=(ground(g,x,y)??y)+.05,part=n=>limb(g,p,n);
  // Au-delà de 75 % tout se resserre et bat plus vite ; à 100 % l'étoile se stabilise et respire.
  const dense=k>=.75,size=max((1.05+.95*k)*build(p),viewSpan*(.062+.045*k))*(full?1.1+.07*beat:1);
  // Anneau fin qui se referme de z à presque rien.
  const close=(X,Y,Z,z,c,seed,o=1)=>quad(RING,X,Y,Z,z*(1-.82*c),z*(1-.82*c)*(o<1?.2:1),pal,.4,{seed,alpha:min(1,c*4)*.9});
  quad(GLOW,cx,cy,-.72,3+2.4*k,3+2.4*k,pal,0,{alpha:.35+.35*k,extra:2});
  if(k>=.25)quad(AURA,x,y+1.45*(.7+.5*k),-.78,2.1+1.5*k,3+2.6*k,pal,0,{seed:p.i+1,alpha:min(1,(k-.25)*5)*(full?1:.9)});
  if(k>=.25)quad(GLOW,cx,cy,.8,1.3+k,1.3+k,pal,0,{alpha:.25+.15*k+.1*beat});
  gather(cx,cy,round(6+(k>=.25?8:0)+(dense?12:k*8)),1.5+1.3*k,pal,t,.014+.02*k,.5+.35*k,p.i*40);
  // Anneaux qui se referment sur le membre, derrière le corps pour laisser lire la pose.
  if(k>=.5)for(let i=0;i<(dense?3:2);i++){const c=(t*(dense?.034:.024)+i/(dense?3:2))%1;close(cx,cy,-.6,2.4+1.5*k,c,i+1)}
  // Sol : poussière, gravier qui décolle en tremblant, anneau de lumière.
  if(k>=.25)close(x,floor+.05,.4,3.4+2.2*k,(t*.022)%1,3,.2);
  for(let i=0,l=round((k>=.25?3:0)+7*k*(k>=.5));i<l;i++){const c=(t*(.012+.012*k)+rand(i+20))%1;stone(x+(rand(i+3)-.5)*(1.6+1.6*k)+sin(t*1.9+i)*.02*(1+k),floor+c*(.35+1.3*k),.9-1.8*rand(i+8),(.05+.07*rand(i+5))*min(1,(1-c)*3),t*.03+i,i)}
  if(k>=.5)for(let i=0;i<4;i++){const c=(t*.026+i/4)%1,d=i%2?1:-1;quad(SMOKE,x+d*(.55+c*(.9+k)),floor+.16+c*.12,i<2?.9:-.7,.8+c*.7,.4+c*.25,DUST,.2+c*.75,{seed:i+(t*.026+i/4|0)*4,alpha:.8})}
  // Arcs autour du membre, redessinés dix fois par seconde seulement : vifs, jamais stroboscopiques.
  if(k>=.5||id===0&&k>=.25)for(let i=0,s=(t/6|0)*7,l=full?2:dense?4:2;i<l;i++){const q=TAU*rand(s+i*5),r=.28+.12*k,d=.75+.75*k;arc(cx+cos(q)*r,cy+sin(q)*r,cx+cos(q+.7)*d,cy+sin(q+.7)*d,.05+.035*k,pal,s+i*11)}
  if(full){const c=((a.held-60)%40)/40;quad(RING,cx,cy,-.62,1+3.6*c,1+3.6*c,pal,.4+.3*c,{seed:5});quad(RING,x,floor+.05,.42,1+5*c,.2+c,pal,.4+.3*c,{seed:6})}
  // Signature de la discipline.
  if(id===0){ // ballon incandescent
   quad(AURA,cx,cy+.3*(1+k),-.4,1+.8*k,1.4+1.4*k,pal,0,{seed:4,alpha:.6+.4*k});if(k>=.25){const c=(t*.03+.5)%1;quad(RING,cx,cy,-.45,(2+k)*(1-.8*c),(2+k)*(1-.8*c),pal,.4,{seed:8,alpha:min(1,c*4)})}
  }else if(id===1){ // courants autour des deux mains, et sous les pieds
   for(const n of ['main-1','main1']){const h=part(n);if(h)quad(SPIRAL,h[0],h[1],-.5,1.6+1.5*k,1.6+1.5*k,pal,.12,{seed:n.length,alpha:.6+.3*k})}
   if(k>=.25)quad(SPIRAL,x,floor+.05,.45,3+3*k,.75+.6*k,pal,.05,{seed:1});
   for(let i=0;i<2+4*k;i++){const c=-t*(.05+.05*k)+i*2.4,d=1.7-.5*k;quad(ORB,x+cos(c)*d,y+1.1+.35*sin(c*2),sin(c)>0?1.2:-.9,.24,.3,pal)}
  }else if(id===2){ // le ballon comprimé par l'aura électrique, autant que le pied
   const b=part('ballon');
   if(b){quad(GLOW,b[0],b[1],1.1,1.4+k,1.4+k,pal,0,{alpha:.6});gather(b[0],b[1],4+8*k,1.2,pal,t,.03,.4,90);close(b[0],b[1],1.3,1.9,(t*.035)%1,2);
    for(let i=0,s=(t/6|0)*5+3;i<1+2*k;i++){const q=TAU*rand(s+i*9);arc(b[0]+cos(q)*.24,b[1]+sin(q)*.24,b[0]+cos(q+1.6)*.5,b[1]+sin(q+1.6)*.5,.045,pal,s+i*13)}}
  }else if(id===3){ // la terre remonte vers lui
   for(let i=0,l=2+5*k;i<l;i++){const c=(t*.011+rand(i+60))%1,d=i%2?1:-1;stone(x+d*(1.5-.6*c),floor+c*(.5+1.5*k),.6-1.2*rand(i+61),(.16+.12*rand(i+62))*min(1,(1-c)*4),t*.04+i*2,i)}
   if(k>=.5)quad(CRACK,x,floor+.02,.5,2.4+2.4*k,.5,pal,.25,{seed:2});
  }else if(id===4){ // le vent tourne avec elle
   quad(SPIRAL,x,floor+.06,.45,2.8+3*k,.7+.7*k,pal,.05,{seed:2});
   for(let i=0;i<(dense?3:k>=.25?2:1);i++)quad(SLASH,x,y+.8+.45*i,i?-.7:1.2,(2.3+1.3*k)*f,(i?1+.5*k:.7),pal,.3+.05*i,{rot:-t*(.07+.05*k)+i*2.1,seed:i,alpha:.85});
  }else if(id===5){ // roche en lévitation, fissures, air comprimé sur les épaules
   for(let i=0,l=round(2+5*k);i<l;i++){const c=t*(.02+.02*k)+i*TAU/l;stone(x+cos(c)*(1.5-.35*k),floor+(.3+1.5*k)*(.55+.45*rand(i+40))+.05*sin(t*.2+i),sin(c),.13+.12*rand(i+41),c*2+i,i)}
   if(k>=.25)for(const d of [1,-1])quad(CRACK,x+d*(.7+.5*k),floor+.02,.5,(1.4+2*k)*1,.42,pal,.2,{seed:d+3,rot:d*.05});
   const s=part('bras1');if(s)quad(STAR,s[0],s[1],1.38,size*.55,size*.55,pal,0,{rot:-t*.02,extra:k*.6});
  }else if(id===6){ // tibias en feu, étincelles aux coudes
   for(const n of ['jambe-1','jambe1']){const h=part(n);if(h)quad(AURA,h[0],h[1]+.1+.2*k,n==='jambe1'?1.2:-.5,.65+.3*k,1+.9*k,pal,0,{seed:n.length,alpha:.55+.4*k})}
   for(const n of ['avant-bras-1','avant-bras1']){const h=part(n);if(h)for(let i=0;i<2+3*k;i++){const c=(t*.05+rand(i+n.length*7))%1,q=TAU*rand(i*3+n.length);quad(SHARD,h[0]+cos(q)*c*.7,h[1]+sin(q)*c*.7+c*.25,1.4,.34*(1-c),.11*(1-c),pal,0,{rot:q,seed:i})}}
  }else if(id===7){ // l'eau monte des profondeurs
   quad(SPIRAL,x,floor+.05,.45,2.8+3*k,.7+.6*k,pal,.08,{seed:4});if(k>=.5)quad(TORNADO,x,y+1.6,-.76,2+1.6*k,3.4+k,pal,.12,{seed:2,alpha:.6});
   for(let i=0;i<4+7*k;i++){const c=(t*.018+rand(i+30))%1,z=(.16+.2*rand(i+31))*(1-c*.4);quad(BUBBLE,x+(rand(i+32)-.5)*2.4*(1-c*.5),floor+c*(1.4+1.3*k),1.3,z,z,pal,0,{seed:i})}
  }else if(id===8){ // cercle de visée autour de la tête du club
   const z=1.5+1.3*k;quad(CIRCLE,cx,cy,-.5,z,z,pal,0,{rot:t*.02,extra:min(1,.2+k)});if(dense)quad(CIRCLE,cx,cy,-.6,z*1.3,z*1.3,pal,0,{rot:-t*.03,extra:1,alpha:.8});
  }
  quad(STAR,cx,cy,1.5,size,size,pal,0,{rot:t*(.006+.012*k),extra:k});
 }
 // Traînée du membre pendant la frappe : ses positions dessinées, retenues au pas du duel et oubliées dès que l'horloge recule.
 const trails=[[],[]];
 function trail(g,p){
  const l=trails[p.i],a=p.act;
  if(!a?.loadAt||a.charging||a.t<a.loadAt||a.t>=a.m.prep+a.m.active+4||l[0]&&(l[0].act!==a||l.at(-1).clock>g.clock)){l.length=0;if(!a?.loadAt||a.charging)return}
  if(l.at(-1)?.clock!==g.clock&&a.t<a.m.prep+a.m.active){const [x,y]=focusOf(g,p,a.key);l.push({act:a,clock:g.clock,x,y});if(l.length>11)l.shift()}
  const k=a.charge/60,pal=hotOf(p);
  for(let i=1;i<l.length;i++){const u=i/l.length,A=l[i-1],B=l[i],d=hypot(B.x-A.x,B.y-A.y);if(d>.04)for(const [layer,w] of [[3,1],[2,.42]])quad(SEG,(A.x+B.x)/2,(A.y+B.y)/2,1.25,d*1.25+.1,(.18+.36*k)*u*w,pal,0,{rot:atan2(B.y-A.y,B.x-A.x),extra:layer})}
 }

 function fighter(g,p,q){
  if(p.reborn||p.protect)rebirthView.draw(g,p,{quad,gather,arc,stone,part:n=>limb(g,p,n),pal:hotOf(p),floor:(x,y)=>ground(g,x,y)},{GLOW,SHARD,ORB,STREAK,STAR,RING,SPIRAL,SLASH,AURA,TORNADO,BUBBLE,CIRCLE});
  if(p.reborn)return;
  const {id,x,y,face:f}=p,a=p.act,h=p.hold,key=h?.key||a?.key||'',ult=key==='ult'||a?.releaseKey==='ult',pal=flameOf(p),t=g.clock;
  const on=a&&!a.charging&&a.t>=a.m.prep&&a.t<a.m.prep+a.m.active,u=on?(a.t-a.m.prep)/a.m.active:0;
  const prep=a&&!a.charging&&a.t<a.m.prep?a.t/a.m.prep:0;
  // Les remontées laissent leur trace le long du chemin parcouru.
  const way=atan2(p.vy,p.vx),climb=key==='specialU'&&a&&a.x!==undefined&&a.t>=a.m.prep,fade=climb?(a.t-a.m.prep)/(a.m.active+a.m.recovery):0;
  const trace=(mode,x0,y0,x1,y1,w,pal,t,seed=0)=>{const d=hypot(x1-x0,y1-y0),r=atan2(y1-y0,x1-x0);if(d>.3)quad(mode,(x0+x1)/2,(y0+y1)/2+1.1,.6,mode===BOLT?w:d+1,mode===BOLT?d+.8:w,pal,t,{rot:mode===BOLT?r-PI/2:r,seed})};
  // Aura : pleine jauge, charge, ultime. Elle passe derrière le corps.
  const calm=p.meter>=100&&!ult?.42:0,smash=a?.charging&&key.startsWith('heavy'),load=a?.charging&&!smash?.45+a.charge/60*.75:0,power=ult?1.35:0;
  const heat=max(calm,load,power);
  if(heat&&!p.held&&!p.deep){
   quad(AURA,x-p.vx*2,y+1.45*(.75+heat*.45),-.75,2.5*(.7+.55*heat),3.5*(.75+.62*heat),pal,0,{seed:p.i+1,alpha:min(1,.75+heat*.4),rot:clamp(p.vx*1.7,-.5,.5)});
   if(heat>.9)quad(RING,x,ground(g,x,y)??y,.4,4.2,.85,pal,(t%26)/26,{seed:t/26|0,alpha:.8});
   if(load||power)for(let i=0;i<6;i++){const c=(t*.035+rand(i))%1;quad(STREAK,x+(rand(i+3)-.5)*2.4,y+.1+c*3.4,i%2?.9:-.8,.7*(1-c),.1,pal,0,{rot:PI/2,seed:i})}
  }
  // Ultime prêt : quelques étincelles de Spark montent derrière le corps.
  if(calm&&!p.held&&!p.deep)for(let i=0;i<4;i++){
   const v=t*(.009+.005*rand(i))+rand(i+11),c=v%1,j=i+(v|0)*5,z=max(.6,viewSpan*.03)*(.6+.6*rand(j))*sin(PI*c);
   quad(STAR,x+(i%2?1:-1)*(.45+.6*rand(j+23))*build(p)-p.vx*3*c,y+.2+c*2.5*build(p),-.8,z,z,hotOf(p),0,{rot:c*1.6+i,extra:1});
  }
  // Portée de l'ultime : pendant la préparation, un trait au sol s'étire jusqu'aux deux bornes entre lesquelles il touche.
  if(key==='ult'&&!h&&a.t<a.m.prep&&(id!==7||a.x!==undefined)){
   const [cx,cy]=id===7?[a.x,a.y]:[x,y],k=g.cine?1-(1-min(1,g.cine.t/24))**3:1,ends=ultReach[id].map(d=>cx+f*d*k),l=abs(ends[1]-ends[0]);
   quad(SEG,(ends[0]+ends[1])/2,cy+.06,1.2,l,.1,pal,0,{extra:2});
   ends.forEach((e,i)=>{if(ultReach[id][i])quad(SEG,e,cy+.8*k,1.2,1.6*k,.17,pal,0,{rot:PI/2,extra:2})});
  }
  if(smash&&!p.held)charge(g,p);
  if(p.guard)choc.garde(g,p,{pal:p.i>=0&&hotOf(p)===CUSTOM+p.i?CUSTOM+p.i:id,corps:(id===BOSS?1.5:build(p))*modOf(p,'size')});
  if(dessin){choc.trainee(g,p,limb,pal);const q=g.ps[1-p.i];choc.lance(p,flameOf(q))}else if(cfg.trails&&key.startsWith('heavy'))trail(g,p);
  if(p.bubbled){
   const z=2.95+.1*sin(t*.23),left=p.bubbled<18?1+.06*sin(t*2.1):1;
   quad(BUBBLE,x,y+1.12,1.5,z*left,z*(2-left)*(1+.04*sin(t*.19)),7,0,{seed:p.i});
   for(let i=0;i<7;i++){const c=(t*.022+rand(i))%1;quad(ORB,x+(rand(i+3)-.5)*1.7,y+.1+c*2,1.4,.17*(1-c)+.05,.17*(1-c)+.05,7,0,{alpha:.85})}
  }
  if(p.held)return;
  // Ressources visibles sur le corps.
  for(let i=0;i<p.rocks;i++){const c=t*.045+i*TAU/p.rocks;stone(x+cos(c)*1.15,y+1.15+.16*sin(t*.09+i*2),sin(c)*1.05,.23,c*2,i)}
  for(let i=0;i<p.flow;i++){const c=-t*.06+i*TAU/p.flow;quad(ORB,x+cos(c)*1.02,y+1.35+.2*sin(t*.08+i*2),sin(c)>0?1:-1,.36,.44,1)}
  if(p.bonus)quad(BOLT,x,y+1.2,-.5,1.7,2.7,0,.35,{seed:t>>2});
  const special=key.startsWith('special')||key==='follow';
  if(id===0){
   if(key==='specialF'&&(on||prep>.6)){quad(STREAK,x-f*1.9,y+1.05,.7,4.6,1.5,0,0,{rot:f>0?0:PI,seed:1});for(const j of [0,1])quad(BOLT,x-f*(.9+j*1.1),y+.55,1,1.1,1.4,0,.3,{rot:PI/2,seed:j*3+t})}
   if(climb&&fade<.75){
    // Un éclair brisé : départ, cassure, arrivée.
    const [bx,by]=a.bend||[x,y],ex=on?x:a.ex??=x,ey=on?y:a.ey??=y;
    for(const [x0,y0,x1,y1] of a.bend?[[a.x,a.y,bx,by],[bx,by,ex,ey]]:[[a.x,a.y,x,y]]){trace(STREAK,x0,y0,x1,y1,1.3,0,fade);trace(BOLT,x0,y0,x1,y1,1.9,0,fade,t>>2)}
    if(a.bend&&fade<.5)quad(BURST,bx,by+1.1,1,2.4,2.4,0,fade*1.6,{seed:3});
   }
   if(h&&ult){quad(BOLT,x,y+5.5,-.6,3.2,9,0,.05,{seed:5});quad(GLOW,x,y+1.4,-.6,7,7,0,0,{alpha:.8})}
  }else if(id===1){
   if(h){const s=ult?2.1:1;quad(SPIRAL,x,(ground(g,x,y)??y)+.12,.5,5.2*s,1.25*s,1,0,{seed:1});
    quad(SLASH,x,y+1.25,1.2,(f>0?1:-1)*3.6*(ult?1.35:1),3.6*(ult?1.35:1),1,.12+.5*p.phase,{rot:-PI*p.phase*(ult?2.4:1.3)*f,seed:4})}
   if(ult&&a){const k=min(1,(a.t+2)/a.m.prep);quad(SPIRAL,x,(ground(g,x,y)??y)+.1,.45,11*k,2.5*k,1,0,{seed:2});quad(TORNADO,x,y+2.3,-.9,4.6*k,5.2,1,.1,{seed:3,alpha:.75})}
   if(key==='specialD'&&(on||prep))quad(SPIRAL,x+f*.35,y+1.15,1.1,2.9,2.9,1,on?u*.3:.35,{seed:2});
   // La crête de la vague se referme devant elle.
   if(key==='specialU'&&on){quad(STREAK,x-cos(way)*1.7,y+1-sin(way)*1.7,-.7,4.4,1.9,1,u*.3,{rot:way,seed:2});quad(SLASH,x+f*.3,y+1.5,1.2,4*f,4,1,.1+.4*u,{rot:(.9-2.2*u)*f,seed:1})}
  }else if(id===2){
   if(key==='specialU'&&on)quad(SLASH,x,y+1.2,-.8,2.6*f,2.6,2,.2+u*.3,{rot:TAU*u*1.1*f,seed:0});
   if(key==='specialF'&&on)quad(SLASH,x+f*.6,y+.45,1.1,1.6*f,1.2,2,.2+u*.3,{seed:1});
   if(ult&&p.showZone){
    const z=p.showZone,r=atan2(.215,.68*f);
    quad(TORNADO,z.x-cos(r)*2.2,z.y-sin(r)*2.2,.8,3.1,5.6,2,0,{rot:r+PI/2,seed:1});
    quad(STREAK,z.x-cos(r)*2.6,z.y-sin(r)*2.6,1,7,1.7,2,0,{rot:r,seed:2});quad(BURST,z.x,z.y,1.1,2.6,2.6,2,.1+.03*(t%3),{seed:t>>1});quad(GLOW,z.x,z.y,1,8,8,2);
   }
  }else if(id===3){
   const rush=on&&(key==='specialF'||key==='special')||h;
   if(rush){quad(STREAK,x-f*2,y+.9,.7,4.8,2.1,3,0,{rot:f>0?0:PI,seed:2});for(let i=0;i<(ult?9:4);i++){const c=(t*.06+rand(i))%1;stone(x-f*(.6+c*3.4),y+.1+sin(c*PI)*(.5+rand(i+3)*(ult?2.1:.8)),rand(i+5)*1.4-.7,.3*(1-c)*(ult?1.3:1),c*9+i,i)}
    for(let i=0;i<3;i++){const c=(t*.05+i/3)%1;quad(SMOKE,x-f*(1+c*2.6),y+.35+c*.5,.9,1.5+c*1.6,1.3+c,DUST,c*.8,{seed:i+(t*.05+i/3|0)*3})}}
   if(key==='specialU'&&on){quad(BEAM,x,y-.5,-.7,2.4,4.6,3,u*.8,{seed:2});quad(RING,a.x,a.y+.1,.8,2+5*u,.5+1.1*u,3,u,{seed:2})}
   if(key==='follow'&&on){quad(STREAK,x,y+2.6,.8,6,2.6,3,0,{rot:-PI/2,seed:1});quad(BURST,x,y+.5,.9,2.7,2.7,3,.08+.04*(t%3),{seed:t>>1})}
   if(key==='specialD'&&a)for(let i=0;i<7;i++){const c=(t*.05+rand(i))%1;stone(x+(rand(i+2)-.5)*2.8,y+c*2.2,rand(i+7)-.4,.15*(1-c)+.04,c*6+i,i)}
   if(a?.charging&&key==='special')for(let i=0;i<6;i++){const c=i*TAU/6+t*.05;stone(x+cos(c)*1.25,y+.35+rand(i)*.5,sin(c)*1,.15+.1*a.charge/60,c*3,i)}
  }else if(id===4){
   if(special&&on){
    const wheel=key==='specialF'||key==='specialU',turns=wheel?1.55:1.1;
    if(!dessin)quad(SLASH,x,y+1.15,1.2,4.5*f,wheel?4.5:2.6,pal,.2+.22*u,{rot:-TAU*turns*u*f,seed:1});
    quad(SLASH,x,y+1.15,-.8,4.1*f,wheel?4.1:2.3,pal,.2+.22*u,{rot:(-TAU*turns*u+PI)*f,seed:2});
    if(key==='specialU'){quad(STREAK,x-cos(way)*1.6,y+1.1-sin(way)*1.6,-.9,4.2,2.4,pal,.05,{rot:way,seed:1});quad(TORNADO,x,y+1,-.8,2.8,3.6,pal,.1,{rot:way-PI/2,seed:1})}
    else if(!dessin)quad(AURA,x-f*.4,y+1.25,-.9,3.2,3.3,pal,0,{rot:f*(key==='specialF'?.75:.2),seed:2,alpha:.9});
   }
   if(h&&ult)for(let i=0;i<9;i++){const c=i*TAU/9+t*.09,s=sin(c);quad(AURA,x+cos(c)*2.5,y+1.15+s*-.35,s>0?1.3:-1,1.6,2.9+.5*sin(t*.3+i),i%3?4:BLUE,0,{seed:i})}
  }else if(id===6){
   const f0=ground(g,x,y)??y;
   // Lotus derrière les bras éveillés : deux pétales par paire.
   const awake=h&&ult?3:p.arms;
   for(let i=0;i<awake*2;i++){const c=PI/2+(i-awake+.5)*.46,r=1.05;quad(AURA,x+cos(c)*r,y+1.5+sin(c)*r,-.95,1,1.5+.12*sin(t*.11+i),6,0,{rot:c-PI/2,seed:i+3,alpha:.62})}
   // Les spéciaux de sa fiche brûlent (palette du feu, 4) : ruée en traînée de flammes, envol dans une spirale de feu, poing chargé.
   if(key==='special'&&a?.charging){const c=.55+a.charge/60*.75;quad(GLOW,x-f*.42,y+1.3,1.1,1.8*c,1.8*c,4,0);quad(BURST,x-f*.42,y+1.3,1.2,c,c*1.2,4,.12,{seed:t>>2})}
   if(key==='specialF'&&on){quad(STREAK,x-f*1.5,y+1,.7,4,1.6,4,u*.3,{rot:f>0?.3:PI-.3,seed:2});quad(AURA,x-f*1.3,y+1.05,-.7,f*3.4,1.7,4,0,{rot:-f*PI/2,seed:t>>2});quad(SLASH,x+f*.35,y+1.3,1.2,2.7*f,2.7,4,.14+.3*u,{rot:.95*f,seed:2})}
   if(key==='specialU'&&on){trace(STREAK,a.x,a.y,x,y,1.7,4,u*.4,2);quad(TORNADO,x,y+.9,-.7,2.3,3.6,4,u*.5,{seed:t>>3});quad(SLASH,x+f*.2,y+1.75,1.2,3*f,3,4,.14+.3*u,{rot:1.15*f,seed:4})}
   if(key==='specialD'&&on){quad(STREAK,x+f*.7,y+1.2,-.6,3.1,1.1,6,u*.4,{rot:f>0?0:PI,seed:1});for(let i=0;i<2;i++)quad(RING,x+f*(1.5+i*.5+u*.5),y+1.22,1.2,.75+i*.35,1.9+i*.7,6,.25+.6*u,{seed:i})}
   if(key==='ult'&&!h&&prep)for(let i=0;i<8;i++){const c=i*TAU/8+t*.02,r=.5+1.5*prep;quad(AURA,x+cos(c)*r,y+1.4+sin(c)*r,-.9,1.1,2.1*prep,6,0,{rot:c-PI/2,seed:i})}
   if(h&&ult){
    // Le gardien se dresse derrière lui et frappe au même rythme.
    quad(AURA,x-f*.5,y+3.3,-1.6,6.6,9.2,6,0,{seed:5,alpha:.85});quad(GLOW,x+f*1.1,y+1.3,-.6,5,5,6,0,{alpha:.7});
    for(let i=0;i<12;i++){const c=i*TAU/12+t*.012;quad(AURA,x-f*.3+cos(c)*2.7,y+2+sin(c)*2.7,-1.5,1.5,2.5,6,0,{rot:c-PI/2,seed:i+8})}
    for(let i=0;i<3;i++){const c=(h.n*.167+i/3)%1;if(c<.6)fist(x+f*.45,y+1.35+(i-1)*.8,x+f*1.3,y+1.3+(i-1)*.45,c/.6,.62,i+(t>>2))}
    quad(RING,x,f0+.1,.5,5.5,1.2,6,(t%16)/16,{seed:t>>4});
   }
  }else if(id===8){
   const f0=ground(g,x,y)??y;
   // Avant l'impact, la lumière tombe vers la balle. Ensuite, la tête du club trace son arc.
   if((key==='special'||key==='specialF')&&(prep||charge)){const c=charge?.4+a.charge/75:prep,bx=x+f*.45,by=y+.28;quad(HOLE,bx,by,1.3,1.5*c,1.5*c,8,0,{extra:2.6});for(let i=0;i<7;i++){const q=1-(t*.05+rand(i))%1,k=i*2.4;quad(STREAK,bx+cos(k)*q*1.7,by+abs(sin(k))*q*1.7,1.2,.7*q+.2,.1,8,0,{rot:atan2(-abs(sin(k)),-cos(k)),seed:i})}}
   if((key==='special'||key==='specialF')&&a&&!a.charging&&a.t>=a.m.prep){const c=(a.t-a.m.prep)/10,z=key==='special'?2.9:3.9;if(c<1){quad(SLASH,x+f*.1,y+1.25,1.2,z*f,-z,8,.21+.42*c,{rot:-.2*f,seed:2});if(key==='specialF')quad(STREAK,x+f*(1.4+c*1.2),y+.75,.9,4.4*(1-c*.4),.8,8,c*.8,{rot:f>0?0:PI,seed:3})}}
   if(key==='specialU'&&on){quad(BEAM,x,y+.1,-.7,2,4.2,8,u*.8,{seed:2});quad(SLASH,x+f*.2,y+1.3,1.2,3.6*f,3.6,8,.12+.4*u,{rot:(-.5+1.8*u)*f,seed:1});for(let i=0;i<8;i++){const c=(t*.07+rand(i))%1;stone(x+(rand(i+2)-.5)*2.2*(1+c),y-.6+c*2,rand(i+7)-.4,.15*(1-c)+.03,c*7+i,i)}}
   if(p.gliding){for(let i=0;i<3;i++){const c=(t*.035+i/3)%1;quad(RING,x,y-.15-c*.9,.4,2.3*(1-c*.6),.6*(1-c*.6),8,.35+.5*c,{seed:i})}for(let i=0;i<6;i++){const c=(t*.03+rand(i))%1;quad(ORB,x+(rand(i+4)-.5)*2,y-.5+c*1.7,i%2?.9:-.6,.13*(1-c)+.04,.13*(1-c)+.04,8)}}
   if(key==='specialD'&&(on||prep))quad(STREAK,x+f*.85,y+1.6,1,3.4,.5,8,on?u*.5:.5,{rot:-PI/2,seed:1});
   if(ult){
    // Le trou noir s'ouvre derrière la cible et grandit jusqu'à la frappe.
    const k=h?min(1,.35+h.n/24):a?.releaseKey?max(0,1-a.t/16):.35*prep+(on?.35:0),z=11*k;
    if(k>0){const hx=x+f*4.2,hy=f0+3.5;quad(HOLE,hx,hy,-2.4,z,z,8,0,{extra:3});
     for(let i=0;i<14;i++){const q=1-(t*.03+rand(i))%1,c=i*2.4+t*.02,d=(.2+q)*z*.62;quad(STREAK,hx+cos(c)*d,hy+sin(c)*d*.7,-2,(.6+1.6*q)*k,.16,8,0,{rot:atan2(-sin(c)*.7,-cos(c)),seed:i,alpha:min(1,q*3)})}}
    if(h){const q=g.ps[1-p.i],up=min(1,h.n/12);quad(BEAM,q.x,f0+.35*up,.5,.5,.9*up+.1,8,.2,{seed:1});quad(RING,q.x,f0+.1,.8,2.6*up,.6*up,8,(t%16)/16,{seed:t>>4});quad(GLOW,q.x,q.y+1,-.5,4.5,4.5,8,0,{alpha:.6*up})}
   }
  }else if(id===7){
   const f0=ground(g,x,y)??y;
   if(p.deep){
    // Sillage, remous et bulles : de plus en plus agités avec l'apnée.
    const d=p.deep,v=abs(p.vx)/.27,s=1+.28*d.spent;
    quad(SPIRAL,x,f0+.1,.6,3.1*s,.72*s,7,.12,{seed:1});quad(RING,x,f0+.1,.7,3.6*s,.85*s,7,(d.n%26)/26,{seed:2,alpha:.75});
    if(v>.15){quad(STREAK,x-f*1.7,f0+.2,.9,3.6*v+.6,.8,7,0,{rot:f>0?0:PI,seed:2});for(const k of [0,1])quad(SLASH,x-f*(.1+k*.8),f0+.32,1-k,f*(1.7-k*.4)*v,1.5-k*.4,7,.2,{rot:.5*f,seed:k})}
    for(let i=0;i<5+d.spent*4;i++){const c=(t*.035+rand(i))%1;quad(ORB,x+(rand(i+5)-.5)*2*s,f0+.1+c*(.7+.5*d.spent),.9,.19*(1-c)+.05,.19*(1-c)+.05,7)}
    if(d.spent)quad(GLOW,x,f0+.3,.5,3+d.spent*1.5,2+d.spent*.8,7,0,{alpha:.25*d.spent});
   }
   // Le geyser reste planté là où elle est sortie.
   if(key==='follow'&&a.m.name==='move.geyser'){
    const k=a.t/28,e=(a.spent||0),w=1.7+.5*e,hh=4.2+1.3*e;
    if(k<.75){quad(BEAM,a.x,a.y+hh*.5-.2,-.6,w*1.5,hh*1.15,7,k*1.25,{seed:1});quad(TORNADO,a.x,a.y+hh*.42,.8,w*1.25,hh*.85,7,.12+k*.8,{seed:3,alpha:.9})}
    for(let i=0;i<9+e*4;i++){const c=(k*1.5+rand(i)*.35),a0=PI*(.2+.6*rand(i+4)),r=hh*.62*c;if(c<1)quad(ORB,a.x+cos(a0)*r*.8,a.y+sin(a0)*r*1.5-4*c*c,1.4,.3*(1-c)+.06,.36*(1-c)+.06,7)}
   }
   if(key==='special'&&a&&a.t>=a.m.prep-3&&!p.ground)quad(STREAK,x,y+2.2,-.6,4,1.2,7,0,{rot:-PI/2,seed:1});
   if(key==='specialF'&&!a.turned&&(on||prep>.5)){
    quad(STREAK,x-f*2,y+1.15,.7,5,1.7,7,u*.2,{rot:f>0?0:PI,seed:2});
    for(let i=0;i<3;i++)quad(SPIRAL,x+f*(.9-i*.95),y+1.15,1-i*.9,.85+i*.32,1.9+i*.35,7,.1,{seed:i});
   }
   if(key==='specialF'&&a.turned){const c=clamp((a.t-a.m.prep-a.m.active-5)/13,0,1);if(c<1)quad(SLASH,x,y+1.15,1.1,-3.2*f,3.2,7,.14+.45*c,{rot:-2.4*PI*c*f,seed:1})}
   if(key==='specialU'&&on){
    // Les deux bras dessinent des ailes d'eau.
    for(const k of [-1,1]){quad(SLASH,x+k*.75,y+1.75,1.1,k*3.5,3.7,7,.12+.36*u,{rot:k*(1.25-2*u),seed:k+2});quad(SLASH,x+k*.6,y+.95,-.7,k*2.4,2.5,7,.12+.36*u,{rot:k*(.2-1.6*u),seed:k+5})}
    quad(STREAK,x-cos(way)*1.4,y+1-sin(way)*1.4,-.8,3.6,1.3,7,u*.5,{rot:way,seed:2});
   }
   if(key==='specialD'&&prep){const z=.2+.95*prep;quad(BUBBLE,x+f*(.75+.2*prep),y+1.55-.2*prep,1.2,z,z,7,0,{seed:1})}

   if(key==='ult'&&!h&&a.t<a.m.prep&&a.x!==undefined&&!g.cine){
    // L'ombre du requin grandit sous la cible, puis se fige.
    const k=min(1,(a.t+3)/a.m.prep),w=2.6+3.4*k;
    quad(SPIRAL,a.x,a.y+.1,.8,w*1.5,w*.36,7,.05,{seed:1});for(let i=0;i<2;i++)quad(RING,a.x,a.y+.1,.9,w*(1.5+i*.5),w*(.34+i*.1),7,((t+i*7)%15)/15,{seed:i});
    for(let i=0;i<14;i++){const c=(t*.06+rand(i))%1;quad(ORB,a.x+(rand(i+6)-.5)*w*1.2,a.y+.1+c*2.6*k,1,.3*(1-c)+.04,.3*(1-c)+.04,7)}
    if(a.t>=a.m.prep-Math.ceil(8/feel.run))quad(CRACK,a.x,a.y+.07,1,w*1.4,.6,7,.1,{seed:3});
   }
   if(h&&ult||key==='ult'&&on){
    const o=h||a,c=h?h.n/30:u*.2;
    for(const k of [-1,1]){quad(BEAM,o.x+k*1.35,o.y+2.5-c,k>0?.9:-1.2,2.3,6.6*(1-c*.45),7,c*.9,{seed:k+3});quad(SMOKE,o.x+k*(1.5+c*1.5),o.y+.5,1.3,2.8+c,2+c,7,.12+c*.75,{seed:k+6})}
    quad(RING,o.x,o.y+.1,.9,8,1.8,7,(t%18)/18,{seed:t/18|0});quad(SPIRAL,o.x,o.y+.1,.5,7.5,1.7,7,.1,{seed:2});
    for(let i=0;i<16;i++){const q=(t*.04+rand(i))%1,s=i%2?1:-1;quad(ORB,o.x+s*(.8+q*3.4*rand(i+3)),o.y+6*q*(1.15-q)*(1.1+rand(i+8)),1.4,.36*(1-q)+.05,.42*(1-q)+.05,7)}
   }
  }else if(id===5){
   if((key==='specialF'&&on)||key==='follow'&&on){quad(STREAK,x-f*2.1,y+1.2,.8,5,1.1,5,u*.35,{rot:f>0?0:PI,seed:2});quad(SLASH,x+f*.4,y+1.2,1.2,3.4*f,3.4,5,.18+.3*u,{seed:3,rot:.3*f})}
   if(key==='special'&&on)quad(SLASH,x+f*.2,y+1.45,1.2,2.5*f,2.5,5,.2+.3*u,{seed:3,rot:-.5*f});
   if(key==='specialD'&&on)quad(SMOKE,x+f*.8,y+1.1,-.7,2.6,3,5,.15+.5*u,{seed:4});
   if(ult&&a&&!a.releaseKey&&a.t<a.m.prep){const k=1-a.t/a.m.prep;quad(RING,x+f*.9,y+1.35,1.2,9*k+.6,9*k+.6,5,.55,{seed:1,alpha:.9});quad(ORB,x+f*.95,y+1.35,1.3,.75-.4*k,.75-.4*k,5)}
  }
  if(on&&!dessin&&!a.m.court&&(key==='heavy'||key==='jab3'||key==='dash'||key.startsWith('heavy')||key==='airF'||key==='airB')){
   const z=p.showZone,zs=(id===2?.6:1)*(1+.3*a.charge/60);if(z)quad(SLASH,x+f*.1,y+1.15,1.1,(key==='airB'?-f:f)*(1.7+z.w*.75)*zs,(1.7+z.h*.9)*zs,id,.14+.4*u,{seed:t>>3,rot:key==='heavyU'?1.2*f:key==='heavyD'?-.5*f:0,alpha:.95});
   // Un smash chargé ouvre un second croissant, à la couleur de son énergie.
   if(z&&a.charge>=15)quad(SLASH,x+f*.25,y+1.15,1.05,f*(2+z.w*.8)*zs,(2+z.h)*zs,hotOf(p),.08+.45*u,{seed:(t>>3)+4,rot:(key==='heavyU'?1.35:key==='heavyD'?-.62:.12)*f});
   if(key==='dash')quad(STREAK,x-f*1.6,y+1.1,.7,3.6,1.1,id,0,{rot:f>0?0:PI});
  }
  // Trou noir planté au pied du drapeau : un losange de lumière par balle attendue.
  if(p.hole){
   const o=p.hole,z=(1.25+.5*o.n)*min(1,o.age/10),end=o.age>650&&o.age%10<4?.5:1,w=2.3+.5*o.n;
   quad(SPIRAL,o.x,o.y+.07,.7,w*1.7,w*.42,8,.18,{seed:1,alpha:end});quad(HOLE,o.x,o.y+.16*z,.85,z,z,8,0,{extra:3.2,alpha:end});
   for(let i=0;i<6+o.n*3;i++){const s=1-(t*.024+rand(i))%1,k=i%2?1:-1,d=(.25+s*w)*(.7+.3*rand(i+5));quad(STREAK,o.x+k*d,o.y+.12+s*s*1.5*rand(i+3),1,(.25+.6*s),.09,8,0,{rot:k>0?PI+.5*s:-.5*s,seed:i,alpha:min(1,s*3)*end})}
   for(let i=0;i<o.life;i++)quad(ORB,o.x+(i-(o.life-1)/2)*.26,o.y+2.42,.9,.17,.17,8);
  }
  // Bulle-prison, vide ou refermée.
  if(p.bubble){
   const b=p.bubble,k=min(1,b.age/8),z=(1.75+.1*sin(b.age*.2))*k,end=b.age>140&&b.age%8<3?.45:1;
   quad(BUBBLE,b.x,b.y,.9,z,z*(1+.05*sin(b.age*.27)),7,0,{seed:1,alpha:end});quad(GLOW,b.x,b.y,.4,z*1.7,z*1.7,7,0,{alpha:.3});
   for(let i=0;i<4;i++){const c=(t*.02+rand(i))%1;quad(ORB,b.x+(rand(i+2)-.5)*.8,b.y-.5+c,.8,.13,.13,7,0,{alpha:.8})}
  }
  // Ballon chargé : la traînée et la couleur montent avec le niveau de la volée.
  const b=p.ball;
  if(b&&!b.returning){
   const v=hypot(b.vx,b.vy),lv=b.level||1,r=atan2(b.vy,b.vx),c=b.reflected?1:id;
   quad(GLOW,b.x,b.y,.6,1.8+lv*.9,1.8+lv*.9,c);
   if(v>.1)quad(STREAK,b.x-cos(r)*(.7+lv*.5),b.y-sin(r)*(.7+lv*.5),.5,1.6+lv*1.35,.45+lv*.3,c,0,{rot:r,seed:lv});
   if(lv>1){quad(BURST,b.x,b.y,.2,.6+lv*.5,.6+lv*.5,c,.12+.03*(t%3),{seed:t>>1});quad(RING,b.x,b.y,.9,.9+lv*.55,.9+lv*.55,c,(t%14)/14,{seed:1})}
   if(lv>2)quad(TORNADO,b.x-cos(r)*1.5,b.y-sin(r)*1.5,.3,1.8,3.4,c,0,{rot:r+PI/2});
   if(id===0&&!b.reflected)quad(BOLT,b.x,b.y,.8,1.2,1.6,0,.35,{rot:t*.7,seed:t>>1});
  }
  const w=p.wave;
  if(w){
   const d=w.vx>0?1:-1,k=min(1,w.age/4),end=clamp((w.life-w.age)/5,0,1);
   if(id===6){
    // Tigre de flammes : tête gueule ouverte, crinière de feu derrière, traînée. Il grossit avec la charge.
    const c=1+(w.charge||0)/60*.6;
    quad(GLOW,w.x,w.y,.6,2.6*c*k,2.2*c*k,4,0,{alpha:end});
    const L=min(4.4*c,1.2+w.age*.27); // la traînée part du poing et s'allonge avec l'onde, sans traverser Arun
    quad(STREAK,w.x-d*(L/2-.3),w.y-.05,.7,L*k,1.5*c,4,0,{rot:d>0?0:PI,seed:2,alpha:end*.9});
    quad(TIGER,w.x,w.y,.9,d*2.5*c*k,2.1*c*k,4,0,{seed:3,alpha:end});
   }else if(id===1){
    const s=ground(g,w.x,w.y)??w.y-.75;
    for(let i=0;i<3;i++)quad(SLASH,w.x-d*i*.75,s+.8-i*.16,1.1-i*.5,d*(2.5-i*.45)*k,(2.6-i*.5)*k,1,.2+.06*i,{rot:.55*d,seed:i,alpha:end});
    quad(STREAK,w.x-d*1.8,s+.3,.9,5*k,.85,1,0,{rot:d>0?0:PI,seed:3,alpha:end});quad(SPIRAL,w.x,s+.08,.6,2.6,.6,1,0,{alpha:end});
   }else{
    for(let i=0;i<3;i++)quad(SLASH,w.x-d*i*.5,w.y,1.1-i*.6,d*(3.1-i*.5)*k,(3.5-i*.7)*k,2,.2+.05*i,{seed:i+(t>>2),alpha:end});
    quad(STREAK,w.x-d*1.9,w.y,.7,4.4*k,1.7,2,0,{rot:d>0?0:PI,seed:1,alpha:end*.9});
   }
  }
  const z=p.quake;
  if(z){
   const n2=10+z.rocks*3;
   for(let d=-1;d<=1;d+=2){
    for(let i=0;i<n2;i++){
     const k=(i+.5)/n2,at=k*z.reach;if(at>z.r+.2)break;
     const rise=clamp((z.r-at)/.9,0,1),fall=clamp((z.age-9-k*3)/7,0,1);
     stone(z.x+d*at,z.y+(.12+.55*rise*(.6+.7*rand(i+3)))*(1-fall)-fall*.5,.5-rand(i+8),(.22+.34*rand(i+1))*(.6+.5*k),i*1.3+d,i);
    }
    quad(CRACK,z.x+d*z.r*.5,z.y+.06,.62,z.r*1.05,.34,3,clamp(z.age/22,0,1),{seed:d+2});peint('fissure',z.x+d*z.r*.5,z.y+.1,.64,z.r*1.5*d,1.3,3,clamp(z.age/24,0,1));
   }
  }
 }

 // Un poing d'esprit file de l'épaule à la cible, puis éclate.
 function fist(x,y,tx,ty,t,s,seed,pal=6){
  const a=atan2(ty-y,tx-x),c=min(1,t*1.7),d=hypot(tx-x,ty-y)*c,bx=x+cos(a)*d,by=y+sin(a)*d;
  quad(STREAK,bx-cos(a)*.9*s,by-sin(a)*.9*s,1.35,2.5*s,.72*s,pal,max(0,t-.6)*1.1,{rot:a,seed});
  if(dessin){const k=1.25*s*(1-max(0,t-.6)),m=cos(a)<0?-1:1;encre.forme('poing-esprit',bx,by,m*k*1.25,k,{pal,rot:m<0?a-PI:a,z:1.5,t:max(0,t-.6)*1.6,seed,gain:1.3})}
  else quad(ORB,bx,by,1.5,.62*s*(1-max(0,t-.6)),.62*s*(1-max(0,t-.6)),pal);
  if(t>.55)quad(BURST,tx,ty,1.6,1.9*s,1.9*s,pal,(t-.55)*1.6,{seed,rot:seed});
 }
 // Arènes : un but, un panier ou une sortie du ring explosent comme un coup final aux couleurs de l'attaquant ;
 // murs, poteaux, cercles et cordes réutilisent l'impact d'un coup selon la vitesse du choc.
 const finale=new Set(['goal','dunk','ringout','spike','point']),knocks=new Set(['wallbreak','splat','wallhit','post','rim','board','rope','ropebreak']);
 function event(g,e){
  if(e.type==='tread'&&!dessin){const c=min(1,e.age/20);if(c<1){peint('poussiere',e.x,e.y+.42,1,(1.5+c)*(e.seed&1?1:-1),1.5+c,DUST,c);debris(e.x,e.y,2,e.age,1.3,e.seed&63,.08)}return}
  if(g.match?.camps&&courtView.event(g,e,tools9,kinds))return;
  if(finale.has(e.type))return event(g,{...e,type:'finish'});
  // Frappe de ballon : l'impact d'un coup, à la mesure de la balle, aux couleurs de l'athlète.
  if(e.type==='touch')return event(g,{...e,type:'hit',source:e.id,dir:Math.sign(e.vx)||e.dir,famille:e.perfect||e.smash?'critique':e.force>.55?'lourd':'leger',intensite:Math.max(.15,e.set?.25:e.force)});
  if(knocks.has(e.type))return event(g,{...e,type:'hit',famille:e.type==='wallbreak'||e.power>.6?'lourd':'special',intensite:Math.min(1,e.type==='wallbreak'?1:e.power)});
  if(e.type==='rebirth')return rebirthView.event(g,e,{quad,sparks,debris,pal:hotOf(g.ps[e.i]),floor:(x,y)=>ground(g,x,y)},{GLOW,STAR,RING});
  // La jauge vient de se remplir : une seule étoile brille derrière le corps.
  if(e.type==='ready'){
   const p=g.ps[e.i],u=e.age/24;if(u<1)quad(STAR,p.x,p.y+1.2,-.7,3.4*(1-u)**2,3.4*(1-u)**2,hotOf(p),0,{rot:.785*u,extra:1,alpha:cfg.flash?.9:.5});return;
  }
  const k=e.type,t=e.age/fxLife,x=e.x,y=e.y,s=e.age<0?0:t;
  const hurt=k==='hit'||k==='finish'||k==='ko'||k==='combo',src=e.source??(hurt?g.ps[1-e.i].id:e.id);
  const foe=g.ps.find(p=>p.id===src)||g.ps[e.i],pal=src===4&&foe?flameOf(foe):src===BOSS?chimeraView.hue(g,e):src,seed=(x*7.3+y*3.1+e.power*1.7)%13+13|0,dir=e.dir||1;
  const q=min(1,e.age/17);
  if((e.id===BOSS||src===BOSS)&&chimeraView.event(g,e,tools9,kinds))return;
  if(e.id===9&&!hurt&&venusView.event(g,e,tools9))return;
  if(e.id===10&&!hurt&&alessiaView.event(g,e,tools9))return;
  if(dessin){
   const p=g.ps[e.i],foyer=/^(charge|full|release)$/.test(k)&&p.act?.key===e.key?focusOf(g,p,e.key):null,bas=k==='jump'||k==='dodge'?y-1:y;
   if(choc.event(g,e,{src,pal,seed,foe,foyer,sol:ground(g,x,k==='hit'||k==='finish'||k==='combo'||k==='release'||k==='ult'?y-1:y),auSol:ground(g,x,bas)===null?null:bas,masse:k==='land'?(e.id===3?1.35:e.id===BOSS?2:1)*(feel.landing&&e.fell!=null?.55+1.2*e.fell:1):1}))return;
  }
  if(k==='combo'&&src===7&&e.key==='ult'){
   // Le requin reste visible : chaque morsure n'envoie que des éclats d'eau autour de sa gueule.
   sparks(x,y-.4,16,q,4.4,7,seed,1.5);quad(GLOW,x,y,-1.4,8,8,7,0,{alpha:(1-q)*.8});
   for(let i=0;i<10;i++){const c=PI*(.05+.9*rand(i+seed)),d=3.2*q*(.5+.6*rand(i+2));quad(ORB,x+cos(c)*(1+d),y+sin(c)*d-2.5*q*q,1.5,.34*(1-q)+.02,.4*(1-q)+.02,7)}
  }else if(k==='hit'||k==='combo'){
   const big=k==='hit'?e.famille!=='leger':e.power>=12,z=k==='hit'?1.4+3.2*e.intensite:clamp(1.15+e.power*.13,1.4,4.6);
   // Le pied fauche dans le sens du coup, le poing éclate en étoile ; un gros coup chasse l'air en éclats.
   const kick=src===2||src===4;peint(kick?'pied':'poing',x,y,1.3,z*(kick?1.9*dir:1.6),z*(kick?1.9:1.6),pal,q,{rot:kick?0:seed});
   if(big)peint('anneau',x,y,1.4,z*2.3,z*2.3,pal,min(1,.1+e.age/20),{rot:seed});else quad(RING,x,y,1.4,z*1.55,z*1.55,pal,min(1,e.age/13),{seed});
   sparks(x,y,big?13:7,q,big?3.6:2,pal,seed,big?1.35:.95,big?null:(dir>0?.25:PI-.25));
   if(big){quad(GLOW,x,y,.9,z*2.6,z*2.6,pal,0,{alpha:(1-q)*.9});debris(x,max(0,y-.8),7,e.age,3.2,seed,.14,dir*.5);peint('fumee',x+dir*(.4+q*1.4),y-.1,-.6,(z*.8+s*1.4)*dir,z*.8+s*1.4,DUST,.1+s*.9,{alpha:.85})}
   element(g,src,pal,x,y,q,big?1:.6,seed,dir,e.key);
   // L'énergie accumulée éclate sur la cible ; la pointe ajoute son étoile.
   if((e.charge>0||e.pointe)&&q<1&&foe){
    const hot=hotOf(foe),c=e.charge||0;
    if(e.pointe||c>=.5)quad(STAR,x,y,1.7,(3+3.5*c)*(1-q*.6),(3+3.5*c)*(1-q*.6),hot,0,{rot:seed+q,extra:.6+.4*c,alpha:1-q*q});
    if(c>=.25)quad(RING,x+dir*q*.8,y,1.45,z*(1+c),z*(1.4+1.2*c),hot,q,{seed:seed+4});
    if(c>=.5&&e.age<9)for(let i=0;i<2+4*c;i++){const v=TAU*rand(i*3+seed),d=1.4+2.2*c*(.5+rand(i+seed));arc(x+cos(v)*.4,y+sin(v)*.4,x+cos(v)*d,y+sin(v)*d,.1*(1-q*.8),hot,seed+i*9+(e.age>>2))}
   }
  }else if(k==='finish'){
   const z=8.5;
   quad(BURST,x,y,1.3,z,z,pal,q*.95,{seed,rot:1});quad(BURST,x,y,1.5,z*.5,z*.5,pal,min(1,q*1.25),{seed:seed+2});
   peint('trait',x+dir*(2+4*q),y+.3,1.45,9*dir,7,pal,q);for(let i=0;i<3;i++)quad(RING,x,y,1.4-i,z*(1.15+i*.45),z*(1.15+i*.45)*(i===1?.3:1),pal,clamp(e.age/(18+i*7),0,1),{seed:seed+i,rot:i===1?dir*.5:0});
   sparks(x,y,24,min(1,e.age/24),6.5,pal,seed,2.1);debris(x,max(0,y-1),18,e.age,5,seed,.24,dir*.35);
   quad(GLOW,x,y,.9,17,17,pal,0,{alpha:(1-t)});
   for(let i=0;i<6;i++){const d=i%2?1:-1,w=.9+(i>>1)*.8;quad(SMOKE,x+d*w*(.5+2.2*q),y-.7+(i>>1)*.5*t,i<2?1:-.8,1.3+t*1.8,1.1+t*1.5,src===1||src===2||src>=5?src:DUST,.12+t*.95,{seed:i+seed})}
   element(g,src,pal,x,y,min(1,e.age/22),1.9,seed,dir);
  }else if(k==='ko'){
   // Le rayon part du bord franchi et revient vers l'arène.
   const a=atan2(2-y,-x),c=min(1,e.age/26);
   quad(BEAM,x+cos(a)*6.5,y+sin(a)*6.5,1.5,5.4,17,pal,c*.96,{rot:a-PI/2,seed});quad(BURST,x,y,1.6,10,10,pal,c,{seed});
   for(let i=0;i<3;i++)quad(RING,x+cos(a)*i*2.2,y+sin(a)*i*2.2,1.6,3+i*1.6,8+i*2,pal,clamp(e.age/(20+i*5),0,1),{rot:a,seed:i});
   sparks(x,y,22,c,9,pal,seed,2.4,a);
  }else if(k==='ult'){
   quad(RING,x,y,1.2,9,9,pal,min(1,e.age/24),{seed});quad(GLOW,x,y,-.7,12,12,pal,0,{alpha:1-t});
   const f=ground(g,x,y-1);if(f!==null){quad(RING,x,f+.1,.7,9,1.9,pal,min(1,e.age/26),{seed:2});debris(x,f,12,e.age,4.2,seed,.15)}
  }else if(k==='charge'||k==='full'||k==='release'||k==='fizzle'){
   const p=g.ps[e.i],hot=hotOf(p),f=(ground(g,x,y-1)??y-1)+.1,u=e.age/14,own=p.act?.key===e.key;
   if(u>=1)return;
   const [cx,cy]=own?focusOf(g,p,e.key):[x,y];
   if(k==='charge'){quad(RING,cx,cy,1.4,2.6*(1-.8*u),2.6*(1-.8*u),hot,.42,{seed});sparks(cx,cy,5,u,1.2,hot,seed,.6)}
   else if(k==='full'){
    // Le signal de pleine puissance : une seule grande ouverture, un seul flash sur le membre.
    const z=build(p);quad(RING,cx,cy,-.6,7.5*z,7.5*z,hot,u,{seed});quad(RING,x,f,.5,8.5*z,1.7*z,hot,u,{seed:seed+1});peint('spark',cx,cy,1.7,5.4*z,5.4*z,hot,u);
    quad(GLOW,cx,cy,-.55,5*z,5*z,hot,0,{alpha:(1-u)*.8});sparks(cx,cy,14,u,3.4,hot,seed,1.2);
   }else if(k==='release'){
    // L'énergie se resserre trois images, l'étoile éclate, puis l'air est chassé.
    const w=.35+.65*e.power,z=(1.6+2.4*w)*(e.age<3?1-.25*e.age:.35);
    if(e.age<7)quad(STAR,cx,cy,1.65,z*1.6,z*1.6,hot,0,{rot:e.age*.2,extra:w,alpha:1-e.age/7});
    quad(GLOW,cx,cy,1.1,3.5*w+1,3.5*w+1,hot,0,{alpha:(1-u)*w*.9});
    quad(RING,x,y,-.6,4+5*w,4+5*w,hot,u,{seed});quad(RING,x,f,.5,4+6.5*w,.9+1.2*w,hot,u,{seed:seed+1});
    sparks(cx,cy,round(6+15*w),u,1.6+3.2*w,hot,seed,.7+.7*w);if(e.power>=.5)debris(x,f,round(4+8*e.power),e.age,2+2.4*e.power,seed,.13);
    for(const d of [1,-1])if(e.power>=.25)peint('poussiere',x+d*(.9+2.4*u*w),f+.55+.5*w,.9,(1.8+1.6*w)*d,1.8+1.6*w,DUST,.1+.9*u);
   }else for(let i=0;i<8+10*e.power;i++){const c=TAU*rand(i+seed),d=(.4+1.6*rand(i+9))*u;quad(SHARD,x+cos(c)*d,y+.3+sin(c)*d-1.6*u*u,1.3,.4*(1-u),.13*(1-u),hot,0,{rot:c+u*3,seed:i})}
  }else if(k==='cast'){
   quad(RING,x,y,-.6,3.6,3.6,pal,.25+.75*min(1,e.age/13),{seed});if(q<1)quad(GLOW,x,y,-.6,4.6,4.6,pal,0,{alpha:(1-q)*.8});
  }else if(k==='rhythm'){
   const z=2.6+e.power*.55;quad(RING,x,y,1.1,z,z,pal,min(1,e.age/15),{seed});quad(AURA,x,y+.5,-.8,z,z*1.25,e.power>2?BLUE:4,0,{alpha:1-q,seed});sparks(x,y,9,q,2.6,e.power>2?BLUE:4,seed,1.2);
  }else if(k==='warp'){
   const a=atan2(y-e.fromY,x-e.fromX),d=hypot(x-e.fromX,y-e.fromY);
   if(q<1){
    quad(STREAK,(x+e.fromX)/2,(y+e.fromY)/2+1.1,.7,d+1.2,1.3*(1-q*.6),src,q*.7,{rot:a,seed});
    if(!src){quad(BOLT,(x+e.fromX)/2,(y+e.fromY)/2+1.1,1,1.6,d+.8,0,q,{rot:a-PI/2,seed:e.age>>1});quad(BOLT,e.fromX,e.fromY+1.5,.9,1.4,3.4,0,q,{seed:e.age>>1})}
    else for(let i=0;i<3;i++)quad(SMOKE,e.fromX+(i-1)*.45,e.fromY+.7+i*.45,.9,1.7+q,1.8+q,5,q*.9,{seed:i+seed});
   }
   if(src)quad(SMOKE,x,y+1,-.6,2.6+t,3+t,5,min(1,t*1.5),{seed});
  }else if(k==='bolt'){
   // La foudre tombe du ciel sur le ballon rejoint.
   const c=min(1,e.age/20);
   if(c<1){for(let i=0;i<2;i++)quad(BOLT,x+(i-.5)*.5,y+5.2,1.2-i*2,3+i,10.6,0,c*.9,{seed:(e.age>>1)+i*5});quad(BEAM,x,y+5,-.8,1.5,10.4,0,c,{seed:1});quad(GLOW,x,y+1.2,.8,9,9,0,0,{alpha:1-c})}
   quad(RING,x,y+.1,.8,5.8,1.35,0,min(1,e.age/18),{seed});sparks(x,y+.4,14,c,3.4,0,seed,1.5);debris(x,y,7,e.age,3.4,seed,.12);
  }else if(k==='swap'){
   for(let i=0;i<5;i++)quad(SMOKE,x+(rand(i+2)-.5)*1.5*(1+t),y-.5+i*.42,i%2?1.1:-.4,1.6+t*1.6,1.6+t*1.5,i%2?5:DUST,min(1,t*1.15),{seed:i+seed});
   quad(CIRCLE,x,y,1.2,2.6+t,2.6+t,5,0,{alpha:1-q});
  }else if(k==='seal'){
   const z=5-3.4*min(1,e.age/8);quad(CIRCLE,x,y,1.4,z,z,5,0,{alpha:1-t});if(e.age>6)quad(RING,x,y,1.4,3,3,5,min(1,(e.age-6)/14),{seed});
   for(let i=0;i<e.power;i++)quad(STREAK,x,y,1.5,3.4*(1-q),.2,5,0,{rot:i*PI/3+.5,seed:i});
  }else if(k==='detonate'){
   const z=3.2+e.power*1.5,c=e.age<5?e.age/5:0;
   if(e.age<5){quad(RING,x,y,1.4,z*1.5*(1.15-c),z*1.5*(1.15-c),5,.5,{seed});quad(ORB,x,y,1.5,1.6*c+.2,1.6*c+.2,5)}
   else{const v=min(1,(e.age-5)/20);quad(BURST,x,y,1.4,z,z,5,v,{seed});quad(CIRCLE,x,y,1.3,z*(.8+v),z*(.8+v),5,0,{alpha:1-v});for(let i=0;i<e.power+1;i++)quad(STREAK,x,y,1.6,z*2.4*(1-v*.4),.34*(1-v),5,v*.6,{rot:.5+i*PI/(e.power+1),seed:i});quad(GLOW,x,y,1,z*2.4,z*2.4,5,0,{alpha:1-v});sparks(x,y,8+4*e.power,v,z*.8,5,seed,1.5)}
  }else if(k==='quake'){
   const f=y+.1,z=4+e.power*1.1;quad(RING,x,f,.7,z*2,z*.42,3,min(1,e.age/22),{seed});debris(x,y,12+e.power*4,e.age,3.6+e.power*.7,seed,.2);
   for(let i=0;i<6;i++)quad(SMOKE,x+(i-2.5)*z*.2*(1+t*1.3),f+.35+t*.5,1,1.7+t*1.7,1.3+t*1.2,DUST,min(1,t*1.1),{seed:i+seed});
   quad(GLOW,x,f,.8,z*2,3.4,3,0,{alpha:(1-q)*.9});
  }else if(k==='slam'){
   // Corps au sol. Poussière toujours ; fragments au rebond ; onde de choc pour l'impact extrême.
   const f=y+.1,n=e.power,z=1.5+n*1.1,c=min(1,e.age/24);
   if(c<1)for(let i=0;i<4+n*2;i++)quad(SMOKE,x+(i-(3+n*2)/2)*z*.36*(1+c*1.4),f+.2+c*(.2+.2*n),1,(.8+c)*(1+.3*n),(.55+c*.7)*(1+.3*n),DUST,.12+c*.85,{seed:i+seed});
   if(n)debris(x,y,3+n*5,e.age,1.8+n*.9,seed,.13);
   if(n>1){quad(RING,x,f,.7,z*3.4,z*.8,DUST,min(1,e.age/18),{seed});quad(BURST,x,f+.2,1.3,z*1.2,z*.8,DUST,q,{seed})}
  }else if(k==='volley'){
   const a=foe?.ball?atan2(foe.ball.vy,foe.ball.vx):0,z=1.8+e.power*.9;
   for(let i=0;i<e.power;i++)quad(RING,x-cos(a)*i*.5,y-sin(a)*i*.5,1.2,z*.5,z*(1+i*.3),2,min(1,e.age/(12+i*5)),{rot:a,seed:i});
   if(q<1)quad(BURST,x,y,1.3,z,z,2,q,{seed});sparks(x,y,6+e.power*4,q,2.6,2,seed,1.2,a+PI);
  }else if(k==='surge'){
   const z=3+e.power*1.1;quad(SPIRAL,x,y,1.2,z*(1+q),z*(1+q),1,q*.7,{seed});quad(RING,x,y,1.3,z*1.5,z*1.5,1,q,{seed});for(let i=0;i<6+e.power*4;i++){const c=TAU*rand(i+seed),d=q*z*(.4+.5*rand(i+2));quad(ORB,x+cos(c)*d,y+sin(c)*d-q*q*1.2,1.4,.34*(1-q),.4*(1-q),1)}
  }else if(k==='reflect'){
   for(let i=0;i<3;i++)quad(SLASH,x-dir*.4,y,1.3-i*.2,dir*(3+i*.7),3+i*.7,1,min(1,.15+q*.8),{seed:i});quad(SPIRAL,x,y,1.1,3.2,3.2,1,q*.9,{seed});
  }else if(k==='barrage'){
   // Deux poings par paire éveillée, pendant l'arrêt du temps. Puis le lotus s'ouvre.
   const m=e.power*2,step=(2+4*e.power)/m,end=step*m;
   for(let i=0;i<m;i++){
    const at=(e.age-i*step)/9,off=(i%2?1:-1)*(.35+.3*(i>>1));
    if(at>=0&&at<1)fist(x-dir*2.5,y+off*2.1,x+(rand(i+seed)-.5)*.5,y+off*.75,at,1.15+.12*e.power,seed+i);
   }
   const v=(e.age-end)/18;
   if(v>=0&&v<1){
    const z=2.6+e.power*.7,r=z*.42*(1-(1-v)**3);
    for(let i=0;i<8;i++){const c=i*TAU/8+.39;quad(AURA,x+cos(c)*r,y+sin(c)*r,dessin?-.55:1.35,z*.42*(1-v*.5),z*.75*(1-v*.35),6,0,{rot:c-PI/2,seed:i+seed,alpha:min(1,(1-v)*2)})}
    quad(RING,x,y,1.4,z*2.1,z*2.1,6,v,{seed});quad(GLOW,x,y,1,z*2.3,z*2.3,6,0,{alpha:1-v});sparks(x,y,6+4*e.power,v,z,6,seed,1.3,dir>0?.3:PI-.3);
   }
  }else if(k==='splash'){
   const z=1.1+.45*e.power,f=ground(g,x,y)??y;
   quad(RING,x,f+.1,.8,z*3.2,z*.75,7,min(1,e.age/18),{seed});
   if(q<.75){quad(BEAM,x,f+z*.5,1.2,z*.62,z*1.35,7,.2+q*1.05,{seed});for(let i=0;i<6+e.power*4;i++){const a=PI*(.12+.76*rand(i+seed)),d=z*2.1*q*(.5+.6*rand(i+2));quad(ORB,x+cos(a)*d,f+sin(a)*d*1.5-3.4*q*q,1.4,.28*(1-q)+.03,.34*(1-q)+.03,7)}}
   for(let d=-1;d<=1;d+=2)quad(SMOKE,x+d*(.4+q*1.2),f+.25,1.1,1.2+q,.9+q*.6,7,.15+t*.85,{seed:seed+d});
  }else if(k==='geyser'){
   const z=1.4+.5*e.power;quad(RING,x,y+.1,.8,z*4,z*.9,7,min(1,e.age/20),{seed});if(e.power<5)quad(RING,x,y+z,1.1,z*2,z*2,7,min(1,e.age/15),{seed:2});
   debris(x,y,5+e.power*3,e.age,3.2+e.power*.7,seed,.15);if(q<1)quad(GLOW,x,y+1.2,.8,z*4,z*4,7,0,{alpha:(1-q)*.9});
   for(let i=0;i<4;i++)quad(SMOKE,x+(i-1.5)*z*.5*(1+t*1.6),y+.35+t*.4,1.2,1.4+t*1.8,1.1+t*1.2,7,.1+t*.9,{seed:i+seed});
  }else if(k==='stroke'){
   if(e.key==='specialU'){const z=2+.35*e.power;quad(RING,x,y-.7,.9,z*1.5,z*.45,7,min(1,e.age/14),{seed});sparks(x,y-.5,9,q,2.4,7,seed,1.1,-PI/2)}
   else{quad(RING,x,y+.1,.9,4+e.power,1+e.power*.2,7,min(1,e.age/15),{seed});for(let i=0;i<5;i++)if(q<1)quad(BUBBLE,x+(i-2)*.38,y+.3+q*(1+rand(i+seed)),1.2,.5*(1-q*.6),.5*(1-q*.6),7,0,{seed:i,alpha:1-q})}
  }else if(k==='flag'){
   if(e.power){quad(RING,x,y+.1,.9,5,1.1,8,min(1,e.age/18),{seed});if(q<1)quad(STREAK,x,y+2.2,1.2,4.6,.7,8,q*.8,{rot:-PI/2,seed});debris(x,y,7,e.age,3,seed,.12);sparks(x,y+.3,8,q,2.2,8,seed,1,PI/2)}
   else if(q<1){quad(BURST,x,y+1.4,1.3,1.6,1.6,8,q,{seed});sparks(x,y+1.4,7,q,1.8,8,seed,.9)}
  }else if(k==='plunge'){
   if(q<1){quad(RING,x,y,1.3,3-2*q,3-2*q,8,.2+q*.7,{seed});quad(STREAK,x,y-1.6*q,1.2,3.4,.6,8,q*.8,{rot:-PI/2,seed});quad(GLOW,x,y,1,3.4,3.4,8,0,{alpha:1-q})}
  }else if(k==='pass'){
   if(e.id===8&&q<1){const bx=x+dir*.7,by=y-.5;quad(BURST,bx,by,1.4,2.1,2.1,8,q,{seed});quad(RING,bx,by,1.3,2.6,2.6,8,q,{seed});sparks(bx,by,9,q,2.4,8,seed,1.1)}
  }else if(k==='pot'){
   // Tout se replie vers le trou pendant six images, puis l'onde repart dans l'autre sens.
   const z=3.4+e.power*1.1,cy=y+1.1+.25*e.power,c=e.age/6;
   if(c<1){quad(HOLE,x,cy,1.3,z*c,z*c,8,0,{extra:2.6,seed});quad(RING,x,cy,1.4,z*1.7*(1.1-c),z*1.7*(1.1-c),8,.45,{seed});for(let i=0;i<12;i++){const a=TAU*i/12+seed,d=z*(1.15-c);quad(STREAK,x+cos(a)*d,cy+sin(a)*d,1.5,1.3,.16,8,0,{rot:a+PI,seed:i})}}
   else{const v=min(1,(e.age-6)/20);quad(BURST,x,cy,1.4,z*1.15,z*1.15,8,v,{seed});quad(HOLE,x,cy,1.5,z*(.8+.5*v),z*(.8+.5*v),8,v*1.1,{extra:2.2,seed});for(let i=0;i<e.power;i++)quad(RING,x,cy,1.5,z*(1.4+i*.5),z*(1.4+i*.5)*(i===1?.3:1),8,min(1,(e.age-6)/(14+i*5)),{seed:i,rot:i*.5});quad(GLOW,x,cy,1,z*2.2,z*2.2,8,0,{alpha:1-v});sparks(x,cy,8+4*e.power,v,z*.85,8,seed,1.4);debris(x,y,5+4*e.power,e.age-6,3.2+e.power*.6,seed,.15)}
  }else if(k==='bubble'){quad(RING,x,y,1.2,3,3,7,min(1,e.age/13),{seed});
  }else if(k==='trap'){
   const c=min(1,e.age/10);quad(RING,x,y,1.6,6-2.8*c,6-2.8*c,7,.3+.6*c,{seed});if(q<1){quad(GLOW,x,y,.9,6,6,7,0,{alpha:1-q});sparks(x,y,9,q,2.4,7,seed,1)}
  }else if(k==='pop'){
   if(q<1){quad(RING,x,y,1.5,2.4+2*q,2.4+2*q,7,q,{seed});for(let i=0;i<12;i++){const a=TAU*i/12+seed,d=.9+1.5*q;quad(ORB,x+cos(a)*d,y+sin(a)*d-1.8*q*q,1.5,.26*(1-q),.3*(1-q),7)}}
  }else if(k==='shatter'){debris(x,y-.4,14,e.age,3.4,seed,.2);if(q<1)quad(BURST,x,y,1.2,2.8,2.8,3,q,{seed});quad(SMOKE,x,y-.2,1,2.2+t,2+t,DUST,t,{seed});
  }else if(k==='gain'){const c=e.id;if(c!==6)quad(RING,x,y,1.1,2.4,2.4,c,min(1,e.age/14),{seed});quad(GLOW,x,y,-.6,3.6,3.6,c,0,{alpha:1-q});
  }else if(k==='block'){
   if(q<1){quad(RING,x+dir*.5,y,1.2,1.1,3,DUST,q*.8,{seed});quad(RING,x+dir*.7,y,1.2,.8,2.2,e.id,q*.7,{seed:2});sparks(x+dir*.6,y,7,q,1.6,DUST,seed,.9,dir>0?0:PI)}
  }else if(k==='break'||k==='clash'){
   quad(BURST,x,y,1.3,4.2,4.2,k==='break'?e.id:DUST,q,{seed});for(let i=0;i<2;i++)quad(RING,x,y,1.4,5+i*2,5+i*2,e.id,min(1,e.age/(15+i*7)),{seed:i});sparks(x,y,16,q,3.4,DUST,seed,1.5);
  }else if(k==='catch'&&q<1)quad(RING,x,y,1.1,2.4,2.4,e.id,q,{seed});
  else if(k==='land'||k==='jump'||k==='turn'||k==='dodge'||k==='bounce'){
   const f=k==='jump'||k==='dodge'?y-1:y,z=k==='land'?(e.id===3?1.35:e.id===BOSS?2:1)*(feel.landing&&e.fell!=null?.55+1.2*e.fell:1):.75,c=min(1,e.age/22);
   if(c<1&&ground(g,x,f)!==null)for(let d=-1;d<=1;d+=2)peint('poussiere',x+d*(.55+c*1.2)*z,f+.38*z,1,(1.15+c*.6)*z*d,(1.15+c*.6)*z,DUST,.06+c*.94);
   if(k==='jump')quad(RING,x,f+.1,.8,2,.5,DUST,min(1,e.age/12),{seed,alpha:.8});
  }
 }
 // Chaque élément laisse une empreinte différente autour du choc.
 function element(g,id,pal,x,y,t,s,seed,dir,key){
  if(t>=1)return;
  const f=ground(g,x,y);
  if(id===0)peint('foudre',x,y,1.45,3.6*s,3.6*s,0,t,{rot:seed});if(id===7)peint('eclabousse',x,y+.5*s,1.4,3*s*dir,3*s,7,t);if(id===4||id===6)peint('flamme',x+dir*.2,y+.8*s+t*.5,1.42,2.9*s*dir,2.9*s,pal,t);if(id===2)peint('arc',x+dir*(.2+t),y,1.42,2.6*s*dir,2.6*s,2,t);
  if(id===0)for(let i=0;i<3+s*2;i++){const a=i*2.4+seed,r=(1.1*s+.5)*(.6+t);quad(BOLT,x+cos(a)*r,y+sin(a)*r,1.5,.9*s+.4,2.2*s+.9,0,t,{rot:a-PI/2,seed:seed+i+floor(t*9)})}
  else if(id===1){peint('eclabousse',x+dir*.3,y+.4*s,1.45,3.4*s*dir,3.4*s,1,t);for(let i=0;i<2;i++)quad(SLASH,x+dir*t*s,y+.1,1.4,dir*(2.4+i)*s,(2.6+i)*s,1,.1+t*.8,{rot:.6*dir-i*.9,seed:i});for(let i=0;i<9*s;i++){const a=PI*rand(i+seed),d=t*2.6*s*(.5+rand(i+4));quad(ORB,x+cos(a)*d,y+sin(a)*d-3.4*t*t*s,1.5,.3*s*(1-t),.36*s*(1-t),1)}}
  // Fiche de Téo : une traînée fine au pied et un éclat bref, jamais un tourbillon qui cache le corps.
  else if(id===2)for(let i=0;i<2;i++)quad(SLASH,x+dir*t*.8*s,y,1.4,dir*(1.1+i*.45)*s,(1.1+i*.45)*s,2,.1+t*.85,{rot:(i-.5)*.8+seed,seed:i});
  else if(id===3){if(f!==null&&y-f<2)for(let i=-3;i<=3;i++)stone(x+i*.5*s,f+(.75-abs(i)*.16)*s*min(1,t*5)*(1-t*t*1.4),.4-rand(i+9)*.9,.36*s*(1-t*.7),i+seed,i+4)}
  else if(id===4)for(let i=0;i<3;i++)quad(AURA,x+(i-1)*.8*s,y+.7*s+t,1.3-i,1.6*s*(1-t*.4),3*s*(1-t*.5),pal,0,{rot:(1-i)*.45,seed:i+seed,alpha:1-t*t});
  else if(id===8){
   // L'espace se creuse au point touché, puis les éclats repartent.
   const z=(1.5*s+.5)*(1.25-.5*t);quad(HOLE,x,y,1.6,z,z,8,t*.9,{extra:2.4,seed,rot:dir*.35});
   for(let i=0;i<6*s;i++){const c=TAU*rand(i+seed),d=(.5+1.9*abs(t-.35)*1.5)*s;quad(STREAK,x+cos(c)*d,y+sin(c)*d,1.5,1*s*(1-t*.6),.14*s,8,t*.5,{rot:t<.35?c+PI:c,seed:i+seed})}
  }
  else if(id===7){
   // Deux rangées de dents se referment sur le point touché.
   // Le geyser et le vrai requin n'en ont pas besoin.
   if(key!=='follow'&&key!=='ult')quad(JAW,x,y,1.6,2.5*s+.5,2.5*s+.5,7,t,{seed,rot:dir*.32});
   for(let i=0;i<7*s;i++){const c=TAU*rand(i+seed),d=t*2.4*s*(.5+rand(i+4));quad(ORB,x+cos(c)*d,y+sin(c)*d-2.6*t*t*s,1.5,.26*s*(1-t),.32*s*(1-t),7)}
  }
  else if(id===6)for(let i=0;i<5;i++){const c=(dir>0?0:PI)+(i-2)*.62,d=(.5+1.5*t)*s;quad(AURA,x+cos(c)*d,y+sin(c)*d,1.45,.85*s*(1-t*.5),1.7*s*(1-t*.4),6,0,{rot:c-PI/2,seed:i+seed,alpha:1-t*t})}
  else for(let i=0;i<3;i++)quad(STREAK,x,y,1.5,(4.6-i)*s,.38*s*(1-t),pal,t*.7,{rot:(dir>0?.45:-.45)+(i-1)*.95,seed:i});
 }
 // Niveau de l'image d'impact : 1 ou 2 pendant quelques images, sinon 0.
 function frameOf(list){
  let best=null;
  if(cfg.flash)for(const e of list)if((e.type==='finish'||finale.has(e.type)&&!(e.grade<3)||e.type==='detonate'&&e.power>1||e.type==='hit'&&e.famille==='critique'||e.type==='ko')&&e.age<(e.type==='finish'?6:3)){
   const at=e.type==='detonate'?e.age-5:e.age;if(at>=0&&at<6)best={e,dark:e.type==='finish'&&at>=2&&at<4};
  }
  return best;
 }
 function domain(g){
  // Le décor bascule tant que l'ultime est en cours, gel compris.
  let best=null;
  for(const p of g.ps){
   const on=p.act?.key==='ult'||p.hold?.key==='ult';
   const late=p.act?.releaseKey==='ult'?clamp(1-p.act.t/14,0,1):p.act?.key==='ult'?clamp((p.act.m.prep+p.act.m.active+p.act.m.recovery-p.act.t)/8,0,1):1;
   const k=on||p.act?.releaseKey==='ult'?late*(g.cine?.i===p.i?min(1,(g.cine.t+1)/6):1):0;
   if(k>0&&(!best||k>best.k))best={p,k};
  }
  return best;
 }
 // yaw : orbite horizontale de la caméra du zoom de KO, compensée comme la plongée.
 // ailleurs : {plan, peindre(quad,kinds,sparks)} hors d'un match, voir poserPlan.
 function draw(g,list,tilt=0,preview=false,yaw=0,ailleurs=null){
  poserPlan(ailleurs?.plan||null);
  dessin=choc.moderne;
  // Pendant le gel du zoom de KO, l'horloge des effets continue au ralenti (ko.drift) alors que le duel est arrêté.
  n=rocks=0;slope=Math.tan(tilt);skew=Math.tan(yaw);clock=g.clock;material.uniforms.B.value=0;material.uniforms.T.value=((g.frame+(preview?0:ko.drift))%36000)/60;
  encre.debut(material.uniforms.T.value,tilt,yaw,0,g.map.edge);
  mesh.visible=stones.visible=true;
  const hit=preview?null:ko.frame()||(dessin?choc.image(list):frameOf(list)),night=domain(g);
  if(night)quad(DOMAIN,night.p.x,night.p.y+1.3,-9,90,90,night.p.id,0,{alpha:night.k});
  if(hit?.local)choc.dessinerImage(hit,hit.e.source??(hit.e.type==='ko'?g.ps[1-hit.e.i].id:hit.e.id));
  else if(hit){const z=hit.e.type==='ko'?1:0;quad(FRAME,hit.e.x,hit.e.y,-8.9,90,90,hit.e.source??(z?g.ps[1-hit.e.i].id:hit.e.id),0,{seed:hit.e.age>>1,extra:hit.dark?1:0})}
  g.ps.forEach((p,i)=>{if(!(g.exit&&g.winner!==p.i)&&!p.act?.m.quiet)fighter(g,p,g.ps[1-i])});
  if(g.things.length||g.ps.some(p=>p.id===BOSS))chimeraView.paint(g,tools9,kinds);
  const la=id=>g.ps.some(p=>p.id===id)||g.things.some(o=>o.de===id);
  if(la(9))venusView.paint(g,tools9);
  if(la(10))alessiaView.paint(g,tools9);
  if(g.match?.camps)courtView.paint(g,tools9,kinds);
  globalThis.sparkMods?.paint(g,quad,kinds);
  // Sous le fond du zoom de KO, l'étincelle du coup (figée et grossie par le gel) cède la place à l'étoile d'impact de la séquence.
  const veiled=preview?0:ko.veil();
  for(const e of list)if(!(veiled>0&&(e.type==='hit'||e.type==='finish')))event(g,e);
  if(!preview)ko.draw(quad,{KOBURST,SEG,SLASH,RING,BURST,GLOW,STREAK,BEAM,AURA,SPIRAL,TORNADO,CRACK},sparks);
  ailleurs?.peindre?.(quad,kinds,sparks);
  flush();return hit;
 }
 const kinds={AURA,BURST,RING,STREAK,BOLT,SLASH,TORNADO,SPIRAL,SMOKE,BEAM,CIRCLE,GLOW,ORB,CRACK,BUBBLE,JAW,HOLE,TIGER,SEG,STAR,SHARD,PEINT};
 const tools9={quad,stone,arc,gather,sparks,debris,fist,limb,ground,peint,hot:hotOf,
  // Même empreinte d'élément, reculée derrière les corps et la balle.
  element(...a){sink=-2.2;element(...a);sink=0},palOf:id=>id,pal:p=>flameOf(p)};
 const dye=(slot,list)=>{encre.deriver(slot,list);teinter(slot,list)},teinter=(slot,list)=>list.forEach((h,j)=>{const v=parseInt(h.slice(1),16);palettes[slot][j]=h;material.uniforms.C.value[slot*4+j].set((v>>16)/255,(v>>8&255)/255,(v&255)/255)});
 // Cinématiques d'ultime (cinematiques.js) : même maillage, caméra libre, rien ne vient de l'état du duel.
 function film(seconds,paint,id=-1){
  poserPlan(null);
  dessin=choc.moderne;n=rocks=slope=skew=0;material.uniforms.B.value=1;material.uniforms.T.value=seconds;encre.debut(seconds,0,0,1);mesh.visible=stones.visible=true;
  const mood=paint(quad,stone,kinds);flush();
  if(id>=0){world.add(sky);sky.visible=true;scenery.uniforms.D.value.set(0,id,seconds,mood)}
 }
 function flush(){
  encre.envoi();
  geo.instanceCount=n;for(const a of data){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}
  stones.count=rocks;stones.instanceMatrix.needsUpdate=true;if(stones.instanceColor)stones.instanceColor.needsUpdate=true;
 }
 return {draw,film,dye,sky,glow,palettes,domain,focus:focusOf,limb,get load(){return [n+encre.charge[0],rocks,encre.charge[1]]}};
})();
// Compiler pendant l'accueil : le premier duel démarre sans à-coup. Une matière se compile pour sa cible : sans celle du rendu rétro,
// le travail était perdu et le premier match gelait une quinzaine de secondes.
maps.forEach((_,i)=>stageDefs[i].recit||stageFor(i,0));
const compiled=new Map();
function compileOnce(name,root){
 const to=retro.target(),key=name+!to;
 if(!compiled.has(key)){lighting.studio();lighting.light(cam);renderer.setRenderTarget(to);try{compiled.set(key,renderer.compileAsync(root,cam,world).catch(()=>{}))}finally{renderer.setRenderTarget(null)}}
 return compiled.get(key);
}
function compileShaders(){
 // Un corps qui luit a sa propre matière : sans elle ici, la première charge du premier match saccadait.
 getPortrait(0);retro.fog();const lit=models.get('0/0/false');lit.glow('#ffffff',1);
 // La planche des effets part à la carte graphique ici aussi : son envoi coûtait cent millisecondes au premier coup.
 try{return Promise.all([compileOnce('duel',world),art.pret().then(()=>{const t=art.tex('formes',{brut:true});if(t.image.src)renderer.initTexture(t)})])}finally{lit.glow(0,0)}
}
const compileFilms=()=>cfg.films?compileOnce('films',vfx.sky):null;
