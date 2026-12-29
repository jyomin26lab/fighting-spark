'use strict';
// Décors des cinématiques d'ultime (cinematiques.js), un par athlète, dans une matière à part (`sky`, vfx.js).
// Tout se calcule depuis le rayon de vue V : ciel selon la direction, sol selon le point touché en y = 0. La caméra peut donc
// tourner et avancer librement. t : secondes de cinématique ; e : réglage propre au décor (éclair, vague, poussière, surface…).
const filmScenes=`
vec3 pick(vec3 a,vec3 b,float h){return mix(a,b,st(h,max(fwidth(h),.003)));}
float ring(float r,float w){return w-abs(r);}
vec3 stars(vec3 d,vec3 c,float t){
 vec2 g=vec2(atan(d.x,-d.z)*26.,d.y*30.),i=floor(g),f=fract(g)-.5;float h=H(i);
 return mix(c,vec3(1.,.96,.86),st(.05+.1*h*step(.96,H(i+3.))-length(f-(vec2(H(i+7.),H(i+9.))-.5)*.6),.03)*step(.62,h));
}
vec3 scene(float t,float e){
 int k=int(D.y+.5);vec3 d=normalize(V),c;float el=d.y,far=el<-.002?cameraPosition.y/-el:1e4,az=atan(d.x,-d.z);
 bool floor_=el<-.002&&cameraPosition.y>0.;
 vec2 P=cameraPosition.xz+d.xz*far,C=d.xz/(abs(el)+.2);float R=length(P),A=atan(P.y,P.x),haze=smoothstep(14.,70.,far);
 if(k==0){ // terrain suspendu dans l'orage
  float n=F(C*1.15+vec2(t*.5,0.));
  c=pick(pick(pick(vec3(.025,.03,.12),vec3(.055,.085,.3),n-.4),vec3(.11,.19,.58),n-.55),mix(vec3(.17,.34,.9),vec3(.95,.97,1.),e),n-.68+e*.25);
  float m=dot(d,normalize(vec3(.35,.62,-1.)));c=pick(c,vec3(.2,.42,1.),m-.955);c=pick(c,K(3),m-.968);
  if(floor_){
   float f=F(P*.16+vec2(t*.4,0.)),q=max(abs(P.x)-11.,abs(P.y)-7.);
   vec3 cloud=pick(pick(vec3(.05,.08,.28),vec3(.12,.22,.62),f-.42),vec3(.45,.6,1.),f-.62);
   vec3 court=mix(vec3(.05,.07,.24),vec3(.07,.1,.32),step(.5,fract(P.y*.9)));court=mix(court,vec3(.2,.4,1.),e*.35);
   float l=max(max(ring(R-2.2,.06),ring(P.x,.06)),max(ring(max(abs(P.x)-10.6,abs(P.y)-6.6),.08),ring(length(P-vec2(sign(P.x)*9.,0.))-4.4,.06)));
   court=pick(court,K(2),l);c=mix(pick(cloud,court,-q),vec3(.055,.085,.3),haze*step(0.,q));
  }
 }else if(k==1){ // estampe : mer indigo, soleil rouge, grande vague (e)
  c=pick(pick(vec3(.97,.9,.76),vec3(.93,.8,.62),el-.13+.03*sin(az*9.)),vec3(.52,.75,.8),el-.42);c=pick(c,vec3(.16,.4,.6),el-.8);
  float s=length(vec2(d.x/max(-d.z,.05)-.45,el/max(-d.z,.05)-.42));if(d.z<0.)c=pick(c,vec3(.86,.17,.13),.24-s);
  if(d.z<0.&&e>0.){
   vec2 q=vec2(d.x,el)/max(-d.z,.05);q.x+=.35*(1.-e);float w=(F(q*7.+vec2(-t*.6,t*.3))-.5)*.2;
   float body=e*1.25*exp(-pow((q.x+1.05)*1.15,2.))+.09+.03*sin(q.x*8.+t*3.)-q.y;
   float lip=.44-length((q-vec2(-.5,.86*e))*vec2(.8,1.15)),hole=.33-length((q-vec2(-.31,.66*e))*vec2(.9,1.1));
   float wave=max(body,min(lip,-hole))+w*.55;
   float line=sin((q.y*1.2+q.x*q.x*.9)*34.+w*9.);
   vec3 sea=pick(vec3(.05,.15,.36),vec3(.13,.33,.6),line-.15);sea=pick(sea,vec3(.97,.97,.92),.085+w*.5-wave);sea=pick(sea,vec3(.6,.82,.9),.015-abs(wave-.12-w*.4));
   c=pick(c,sea,wave);
  }
  if(floor_){
   float n=F(P*.5),w=sin(A*3.+log(R+.4)*8.-t*7.+n*3.);
   vec3 sea=pick(pick(vec3(.03,.11,.29),vec3(.08,.27,.53),w-.05),vec3(.35,.66,.82),w-.72);sea=pick(sea,vec3(.97,.97,.92),w-1.02+.16*smoothstep(7.,1.,R)+(n-.5)*.3);
   sea=pick(sea,vec3(.015,.05,.15),.9-R+(n-.5)*.5);c=mix(sea,vec3(.08,.27,.53),haze);
  }
 }else if(k==2){ // stade de nuit
  c=pick(pick(vec3(.02,.03,.1),vec3(.03,.06,.2),.6-el),vec3(.05,.12,.36),.42-el);
  float seg=mod(az+.26,.5236)-.2618;
  vec2 u=vec2(seg,el-.52);float lamp=min(.12-abs(u.x),.05-abs(u.y));c+=vec3(.35,.5,.85)*exp(-length(u)*5.)*.75;
  c=pick(c,mix(vec3(.2,.3,.6),vec3(1.),step(.3,min(fract(u.x*28.),fract(u.y*28.)))),lamp);c=pick(c,vec3(.02,.03,.1),min(.012-abs(u.x),-.05-u.y));
  if(el<.3&&el>-.02){
   vec2 g=vec2(az*62.,el*92.+.5*mod(floor(az*62.),2.)),i=floor(g);float h=H(i),f=step(.988,H(i+floor(t*9.)));
   vec3 crowd=h<.3?vec3(.07,.12,.36):h<.55?vec3(.12,.28,.72):h<.7?vec3(.62,.86,.25):h<.85?vec3(.75,.8,.9):vec3(.04,.06,.18);
   c=mix(vec3(.03,.04,.13),crowd*(.45+.5*smoothstep(0.,.3,el)),st(.42-length(fract(g)-.5),.06));c=mix(c,vec3(1.),f*e);
   c=pick(c,vec3(.03,.04,.13),ring(el-.15,.012));c=pick(c,mix(vec3(.72,.96,.24),vec3(.15,.39,1.),step(.5,fract(az*4.-t*.6))),.045-el);
  }
  if(floor_){
   vec3 g=mix(vec3(.05,.27,.13),vec3(.08,.36,.16),step(.5,fract(P.x*.11)));g*=.82+.3*step(.5,N(P*vec2(7.,1.6)));
   float l=max(max(ring(R-5.5,.07),ring(P.x,.07)),max(ring(abs(P.y)-19.,.09),min(ring(abs(P.x-38.)-8.,.08),11.-abs(P.y))));l=max(l,min(ring(abs(P.y)-11.,.08),8.-abs(P.x-38.)));
   c=mix(pick(g,vec3(.94,1.,.92),l),vec3(.05,.3,.18),haze*.6);
  }
 }else if(k==3){ // montagnes et nuage d'avalanche (e)
  c=pick(pick(vec3(.98,.86,.6),vec3(.95,.66,.36),el-.3+.04*sin(az*5.)),vec3(.77,.38,.24),el-.62);
  float s=dot(d,normalize(vec3(-.5,.42,-1.)));c=pick(c,vec3(1.,.95,.78),s-.972);
  for(int i=0;i<3;i++){
   float j=float(i),x=az*(1.6+j*1.3)+j*4.7,h=(.44-j*.13)*(.45+.9*abs(fract(x*.5)-.5)*2.)+(N(vec2(x*5.,j))-.5)*.1,v=h-el;
   float facet=N(vec2(x*7.+el*13.,el*5.+j))-.5;vec3 r=mix(vec3(.66,.36,.3),vec3(.24,.11,.13),j*.5);r=pick(r,r*.68,facet);
   r=pick(r,vec3(1.,.95,.88),.1-j*.035-v+facet*.09);c=pick(c,r,v);
  }
  if(floor_){
   float n=F(P*.55),m=N(P*1.7+n*3.);vec3 g=pick(pick(vec3(.33,.16,.13),vec3(.47,.25,.17),n-.45),vec3(.62,.36,.22),n-.62);
   g=pick(g,vec3(.16,.06,.07),.035-abs(m-.5));c=mix(g,vec3(.5,.27,.19),haze);
  }
  float dust=e*1.5-(el+.45)*1.1+(F(C*.8*vec2(1.,1.)+vec2(-t*1.8,t*.4))-.5)*.9;
  c=mix(c,vec3(.47,.25,.17),st(dust-.25,.01)*step(.001,e));c=mix(c,vec3(.73,.46,.27),st(dust-.42,.01)*step(.001,e));c=mix(c,vec3(.95,.74,.46),st(dust-.62,.01)*step(.001,e));
 }else if(k==4){ // soleil géant au ras du sable, roda de flammes
  float q=acos(clamp(dot(d,normalize(vec3(0.,.27,-1.))),-1.,1.))+(F(C*1.2+vec2(0.,-t*.8))-.5)*.14;
  c=pick(vec3(.13,.02,.12),vec3(.36,.03,.13),1.55-q);c=pick(c,vec3(.7,.08,.13),1.15-q);c=pick(c,vec3(.96,.27,.1),.86-q);c=pick(c,vec3(1.,.56,.13),.64-q);
  float sun=.46-acos(clamp(dot(d,normalize(vec3(0.,.27,-1.))),-1.,1.));sun=min(sun,.03+.6*max(el-.2,0.)-(.05*step(.62,fract(el*17.)))+step(.3,el));c=pick(c,vec3(1.,.93,.6),sun);
  if(floor_){
   float n=N(P*vec2(.8,3.)),a=N(vec2(cos(A),sin(A))*5.+vec2(0.,t*3.));vec3 g=pick(vec3(.2,.045,.1),vec3(.31,.075,.11),n-.5);g=pick(g,vec3(.55,.14,.1),n-.75+.3*exp(-abs(R-4.)*.8));
   float f=.5*e+(a-.5)*.7*e-abs(R-4.);if(e>0.){g=pick(g,vec3(.93,.22,.1),f+.28);g=pick(g,vec3(1.,.6,.14),f+.1);g=pick(g,vec3(1.,.95,.65),f-.1);}
   c=mix(g,vec3(.42,.08,.11),haze);
  }
 }else if(k==5){ // encre, lune rouge et eau immobile ; e : tout bascule au rouge
  vec3 u=d;if(floor_){u.y=-u.y+.012*sin(R*5.-t*2.5)+.02*(N(P*vec2(.6,2.4)+t*.3)-.5);u=normalize(u);}
  float q=acos(clamp(dot(u,normalize(vec3(.12,.3,-1.))),-1.,1.)),n=F(u.xz/(abs(u.y)+.16)*.9+vec2(t*.05,3.)),w=(F(u.xy*9.)-.5)*.05;
  c=pick(vec3(.02,.018,.03),vec3(.065,.055,.085),n-.52-.4*u.y);c=pick(c,vec3(.15,.13,.18),n-.66-.6*u.y);
  vec3 moon=pick(vec3(.8,.03,.07),vec3(.58,.01,.06),n-.5);c=pick(c,vec3(.2,.01,.04),.58-q+w);c=pick(c,moon,.47-q+w);
  c=pick(c,vec3(.02,.018,.03),min(.028-abs(u.y-.17-w),.75-abs(u.x-.25)));c=pick(c,vec3(.02,.018,.03),min(.016-abs(u.y-.3+w),.5-abs(u.x+.2)));
  vec3 red=pick(vec3(.72,.01,.06),vec3(.93,.05,.1),n-.45);red=pick(red,vec3(.03,0.,.02),n-.7);
  c=mix(c,red,step(H(vec2(floor(u.x*14.),3.))*.35+F(u.xy*4.)*.65,e*1.02-.01)*step(.001,e));if(floor_)c*=.62;
 }else if(k==6){ // temple d'or : mandala qui s'ouvre (e) derrière le guerrier
  vec2 m=p*vec2(1.7778,1.)-vec2(0.,.08);float r=length(m)/max(e,.02),a=atan(m.y,m.x+1e-5);
  c=pick(vec3(.12,.01,.1),vec3(.24,.02,.17),cos(a*24.+t*.7)-.1);
  for(int i=0;i<4;i++){float j=float(i),b=a*(12.-j*2.)*.5+t*(mod(j,2.)<.5?.5:-.6),R2=(1.5-j*.33)*(.8+.2*abs(cos(b)));
   vec3 g=i==0?vec3(.5,.04,.24):i==1?vec3(.86,.11,.35):i==2?vec3(.98,.52,.16):vec3(1.,.8,.3);c=pick(c,vec3(.1,0.,.07),R2+.045-r);c=pick(c,g,R2-r);c=pick(c,g*.72,min(R2*.86-r,.4-abs(sin(b))));}
  c=pick(c,vec3(1.,.96,.76),.42-r);
  if(floor_){
   float b=R*.5*(1.+.13*abs(cos(A*6.))),l=.06-abs(fract(b)-.5);vec3 g=pick(vec3(.17,.015,.13),vec3(.25,.025,.18),fract(b*.5)-.5);g=pick(g,vec3(.95,.6,.2),l);
   vec2 i=floor(P/2.4),f=fract(P/2.4)-.5;float s=H(i);if(R>4.){g+=vec3(.9,.4,.1)*exp(-length(f)*7.)*(.6+.3*sin(t*9.+s*40.));g=pick(g,vec3(1.,.93,.65),.07-length(f));}
   c=mix(g,vec3(.36,.05,.2),haze*.8);
  }
 }else if(k==7){
  if(e<.5){ // sous l'eau : rayons, surface lointaine, noir en dessous
   float w=.05*sin(az*7.+t*.8);c=pick(vec3(.01,.025,.07),vec3(.02,.07,.16),el+.35+w);c=pick(c,vec3(.03,.16,.32),el+.02+w);c=pick(c,vec3(.05,.3,.5),el-.32-w);
   float ray=N(vec2(d.x/(abs(d.z)+.4)*6.+el*2.,t*.35));c=mix(c,vec3(.3,.72,.85),st(ray-.62,.015)*smoothstep(-.25,.7,el)*.5);
   if(el>.3){vec2 q=d.xz/el*2.2;float l=abs(N(q+t*.5)-.5)+abs(N(q*1.9-t*.4)-.5)*.6;c=pick(c,vec3(.25,.7,.85),el-.72+w);c=pick(c,vec3(.93,1.,.98),(.13-l)*smoothstep(.5,.8,el)-.02);}
   vec2 g=vec2(az*20.+sin(t+el*9.)*.3,el*22.-t*1.4),i=floor(g);c=mix(c,vec3(.5,.8,.85),st(.07-length(fract(g)-.5),.03)*step(.9,H(i)));
  }else{ // surface : aube corail
   c=pick(pick(vec3(1.,.87,.68),vec3(1.,.62,.48),el-.14+.02*sin(az*8.)),vec3(.86,.33,.42),el-.38);c=pick(c,vec3(.32,.15,.42),el-.68);
   float q=acos(clamp(dot(d,normalize(vec3(0.,.24,-1.))),-1.,1.));c=pick(c,vec3(1.,.96,.82),.33-q);
   if(floor_){float n=N(P*vec2(.7,2.2)+vec2(t,0.));vec3 g=pick(pick(vec3(.03,.1,.24),vec3(.06,.25,.44),n-.42),vec3(1.,.62,.48),n-.8);
    g=pick(g,vec3(.95,1.,.97),.5-abs(R-1.6-mod(t*4.,7.)*.6)+(N(P*2.+t)-.5)*1.2-.35);c=mix(g,vec3(.5,.35,.45),haze*.7);}
  }
 }else if(k==9){ // loge de Venus : rideaux violets, ampoules (e), parquet verni
  float pli=.5+.5*sin(az*34.+sin(el*2.+az*5.)*.7),drape=el-.92+.16*cos(az*9.);
  c=pick(pick(vec3(.1,.02,.13),vec3(.19,.035,.23),pli-.4),vec3(.3,.05,.32),pli-.78);
  c=pick(c,pick(vec3(.38,.01,.24),vec3(.6,.02,.34),sin(el*46.+cos(az*9.)*5.)-.1),drape);c=pick(c,vec3(.95,.66,.2),.022-abs(drape));
  c+=vec3(.5,.24,.1)*exp(-abs(el-.18)*3.2)*(.06+.2*e);c*=.5+.5*e;
  if(floor_){
   vec2 q=vec2(P.x+P.y,P.x-P.y)*.3,f=abs(fract(q)-.5);float dale=mix(step(.5,fract((floor(q.x)+floor(q.y))*.5)),.5,smoothstep(5.,14.,far)),joint=max(f.x,f.y)-.475;
   vec3 g=pick(mix(vec3(.13,.03,.19),vec3(.19,.045,.25),dale),vec3(.86,.55,.17),joint-far*.0024);
   float lampe=exp(-pow(fract(P.x*.42+.5)-.5,2.)*42.)*smoothstep(3.,-3.5,P.y);g+=vec3(1.,.55,.22)*st(lampe-.3+.16*sin(P.y*9.),.05)*.32*e;g+=vec3(.4,.02,.22)*st(N(P*vec2(1.2,.35))-.6,.03)*.3;
   c=mix(g*(.55+.45*e),vec3(.22,.04,.24)*(.5+.5*e),haze);
  }
 }else if(k==10){ // église d'Alessia : dalles de marbre crème et lilas, murs dorés par le jour (l'image peinte, alessia/cinema.js, se tient devant)
  float col=.5+.5*sin(az*13.),jour=st(sin(az*7.+el*3.)-.55,.02);
  c=pick(pick(vec3(.42,.34,.52),vec3(.66,.55,.62),col-.42),vec3(.92,.8,.66),col-.72);c=mix(c,vec3(1.,.9,.7),.35*jour);
  c=pick(c,vec3(.86,.6,.22),.02-abs(el-.62));c=pick(c,pick(vec3(.72,.62,.6),vec3(.93,.84,.72),step(.5,fract(az*3.))+step(.5,fract(el*5.))-1.5),el-.66);c*=.6+.4*e;
  if(floor_){
   vec2 q=vec2(P.x+P.y,P.x-P.y)*.34;float dale=mix(step(.5,fract((floor(q.x)+floor(q.y))*.5)),.5,smoothstep(12.,34.,far));
   vec3 g=mix(vec3(.62,.5,.74),vec3(1.,.91,.74),dale);float jour2=st(sin(P.x*.5+P.y*.33)-.35,.03);g=mix(g*.86,g*vec3(1.12,1.06,.94),jour2);g+=.05*st(N(P*vec2(1.6,.3))-.6,.03);
   c=mix(g*(.6+.4*e),vec3(.86,.75,.68)*(.6+.4*e),haze);
  }
 }else{ // green suspendu dans l'espace
  vec2 q=d.xy*1.7+d.z;float n=F(q*1.6+4.);
  c=pick(pick(vec3(.02,.012,.05),vec3(.06,.035,.17),n-.44),vec3(.15,.08,.36),n-.58);c=pick(c,vec3(.36,.17,.52),n-.7);c=stars(d,c,t);
  vec3 o=normalize(vec3(-.55,.42,-1.));float r=acos(clamp(dot(d,o),-1.,1.)),b=dot(d,vec3(.35,.9,.1));
  float disk=length(vec2(dot(d-o,normalize(vec3(1.,.35,-.5)))*.42,dot(d-o,normalize(vec3(-.3,1.,.5)))*2.2));
  vec3 pl=pick(vec3(.95,.55,.25),vec3(1.,.77,.42),sin(b*34.)-.1);pl=pick(pl,vec3(.33,.12,.3),dot(normalize(d-o+1e-4),vec3(.7,-.6,0.))*r-.1);
  c=pick(c,pl,.3-r);if(r<.75)c=pick(c,vec3(1.,.88,.62),min(.025-abs(disk-.24),.3-r>0.&&d.y>o.y?-1.:1.));
  if(floor_&&R<7.){
   float g=N(P*vec2(9.,3.));vec3 w=pick(vec3(.05,.27,.2),vec3(.08,.4,.25),step(.5,fract(P.x*.35))-.5);w*=.85+.25*step(.5,g);
   w=pick(w,vec3(1.,.72,.29),min(.045-abs(P.y),min(P.x-1.4,.3-abs(fract(P.x*.9-t*1.6)-.5))));w=pick(w,vec3(.02,.05,.08),R-6.75);c=w;
  }
 }
 return c;
}`;
