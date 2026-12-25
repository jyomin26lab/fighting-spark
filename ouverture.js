'use strict';
// CINÉMATIQUE D'OUVERTURE : la naissance du Spark, sa chute sur Terre, l'éveil de l'humanité, puis le logo et le menu.
// Tout se déduit du temps t (secondes) : l'image d'un instant ne dépend jamais de la précédente, et suit l'horloge de la bande-son.
const opening=(()=>{
 const T=THREE,{sin,cos,exp,min,max,abs,PI,sqrt}=Math;
 // Instants clés, partagés avec le montage du son (sons/ouverture.py).
 const AT={born:.35,squeeze:2.45,fall:3,slow:5.85,touch:6.5,wave:6.85,orbit:8,suck:10.95,hush:11.3,blast:11.5,logo:12.5,one:13.1,two:13.6,glint:14.05,pulse:14.73,menu:15};
 const R=10,lerp=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)},out=(a,b,x)=>1-(1-clamp((x-a)/(b-a),0,1))**3,V=(x,y,z)=>new T.Vector3(x,y,z);
 const TONES={blanc:[1,.95,.85],orange:[1,.4,.06],rouge:[1,.08,.07],violet:[.55,.14,1],vert:[.1,1,.3],bleu:[.08,.36,1]};
 const COLORS=Object.values(TONES);
 const place=(lon,lat)=>{const a=lon*PI/180,b=lat*PI/180;return V(sin(a)*cos(b),sin(b),cos(a)*cos(b))};
 const home=place(2,47),side=V(1,0,0),north=home.clone().cross(side).normalize();
 // Hasard répétable : le film est le même à chaque lancement.
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},pick=a=>a[Math.floor(rnd()*a.length)];
 const ball=()=>{const z=rnd()*2-1,a=rnd()*PI*2,r=sqrt(1-z*z);return V(r*cos(a),r*sin(a),z)};

 // ── Shaders
 const NOISE=`float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
 const END='\n#include <colorspace_fragment>\n}';
 // Lumière ajoutée sans toucher à l'opacité de l'image : l'étalonnage (retro.js) s'en sert et assombrirait le tour des halos.
 const glow={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
 // Valeurs communes à toutes les matières.
 const U={uT:{value:0},uPx:{value:500},uFront:{value:-1},uEnergy:{value:0},uPulse:{value:0},uSuck:{value:0},uDay:{value:1},uSun:{value:V(-.85,.44,.12).normalize()},uImpact:{value:home},uSpark:{value:V()},uHeat:{value:0}};
 let kit=null;
 const shader=(vertexShader,fragmentShader,uniforms={},more={})=>{const m=new T.ShaderMaterial({vertexShader,fragmentShader:fragmentShader+END,uniforms:{...U,...uniforms},...more});kit.trash.push(m);return m};
 const add=(geo,mat,to=kit.scene,Kind=T.Mesh)=>{kit.trash.push(geo);const m=new Kind(geo,mat);m.frustumCulled=false;to.add(m);return m};
 const buffer=(lists)=>{const g=new T.BufferGeometry();for(const [k,[size,data]] of Object.entries(lists))g.setAttribute(k,new T.Float32BufferAttribute(data,size));return g};
 // Étincelles : petits losanges à quatre branches, toujours face à la caméra. move remplit p (position), a (éclat), s (taille).
 const sparkles=(lists,move,uniforms,to)=>add(buffer(lists),shader(`uniform float uT,uPx,uFront,uEnergy,uPulse,uSuck,uK,uHeat;uniform vec3 uSpark,uImpact;attribute vec4 aS;attribute vec3 aC;varying vec3 vC;${NOISE}
   void main(){vec3 p=position;float a=1.,s=1.;${move}
    vec4 mv=modelViewMatrix*vec4(p,1.);vC=aC*a;gl_Position=projectionMatrix*mv;gl_PointSize=a<.004?0.:clamp(s*uPx/max(.2,-mv.z),1.5,uPx*.5);if(a<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
  `varying vec3 vC;void main(){vec2 p=abs(gl_PointCoord*2.-1.);float d=pow(p.x,.62)+pow(p.y,.62);if(d>1.)discard;gl_FragColor=vec4(vC*(.5+2.2*pow(1.-d,1.5)),1.);`,
  {uK:{value:0},...uniforms},{...glow}),to,T.Points);

 // ── Ciel : étoiles et voile, courbés autour du Spark (l'espace se déforme à son approche).
 function skyDome(){
  kit.sky=add(new T.IcosahedronGeometry(400,3),shader('varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
   `uniform float uT,uStars,uLens,uVeil;uniform vec3 uAxis,uTint;varying vec3 vD;${NOISE}
    void main(){vec3 d=normalize(vD);float l=max(0.,dot(d,uAxis)),g=uLens*exp((l-1.)*70.);
     d=normalize(d+(d-uAxis*l)*-g*(1.+.25*sin(uT*17.)));
     vec3 q=d*90.,i=floor(q);float r=h3(i),k=smoothstep(.42,.05,length(fract(q)-.5-.25*(vec3(h3(i+3.),h3(i+7.),h3(i+11.))-.5)))*step(.985,r);
     float t=.6+.4*sin(uT*(1.5+4.*h3(i+5.))+r*900.);
     float n=vn(d*3.+4.)*vn(d*7.);
     vec3 c=mix(vec3(.75,.85,1.),vec3(1.,.8,.6),h3(i+9.))*k*t*uStars*(.4+1.4*fract(r*77.));
     c+=uTint*uVeil*n*n*.9+vec3(.006,.006,.014)*uStars;gl_FragColor=vec4(c,1.);`,
   {uStars:{value:0},uLens:{value:0},uVeil:{value:0},uAxis:{value:V(0,0,-1)},uTint:{value:new T.Color(.35,.1,.5)}},{side:T.BackSide,depthWrite:false,depthTest:false}));
  kit.sky.renderOrder=-10;
 }

 // ── Le Spark : noyau à facettes, coque colorée, éclats en orbite, arcs, halo.
 function spark(){
  const g=kit.spark=new T.Group();kit.scene.add(g);
  const wobble=`${NOISE}vec3 bump(vec3 p,float k){return p*(1.+k*(vn(p*2.1+floor(uT*14.)*.37)-.42)+.12*uHeat);}`;
  kit.core=add(new T.IcosahedronGeometry(1,1),shader(`uniform float uT,uHeat;varying vec3 vP;${wobble}void main(){vec3 p=bump(position,.55);vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
   `uniform float uHeat;varying vec3 vP;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));float f=abs(n.z);gl_FragColor=vec4(mix(vec3(1.1,.34,.07),vec3(1.9,1.7,1.4),smoothstep(.3,.95,f))*(1.+uHeat),1.);`),g);
  kit.shell=add(new T.IcosahedronGeometry(1.5,1),shader(`uniform float uT,uHeat;varying vec3 vP,vO;${wobble}void main(){vec3 p=bump(position,.8);vO=position;vec4 m=modelViewMatrix*vec4(p,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
   `uniform float uT;varying vec3 vP,vO;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));float f=1.-abs(dot(n,normalize(vP)));
     vec3 q=floor(normalize(vO)*2.6+.5);float h=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*4375.5+uT*.35);
     vec3 c=h<.25?vec3(1.,.38,.04):h<.5?vec3(1.,.06,.06):h<.75?vec3(.05,.8,1.):vec3(.5,.12,1.);gl_FragColor=vec4(c*(.1+1.25*f*f),1.);`,{},{...glow,side:T.DoubleSide}),g);
  kit.halo=add(new T.PlaneGeometry(2,2),shader('uniform float uS;varying vec2 vU;void main(){vU=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*uS;gl_Position=projectionMatrix*m;}',
   `uniform float uT,uA;varying vec2 vU;void main(){float r=length(vU);if(r>1.)discard;vec2 q=abs(vU);float e=(1.-r)*(1.-r);
     float ray=exp(-q.y*90.)*exp(-q.x*7.)+exp(-q.x*90.)*exp(-q.y*7.)+.25*exp(-abs(q.x-q.y)*90.)*exp(-r*13.);
     gl_FragColor=vec4((vec3(1.,.36,.1)*exp(-r*8.)*.42+vec3(.5,.14,1.)*exp(-r*3.4)*.03+vec3(1.,.8,.6)*ray*.55)*e*uA,1.);`,{uS:{value:4},uA:{value:1}},{...glow}),g);
  // Éclats : chacun sur son orbite.
  const n=34,bits=kit.bits=add(new T.TetrahedronGeometry(.17),shader(`uniform float uT,uOpen;attribute vec4 aO;varying vec3 vP,vC;
    void main(){float a=aO.x*6.28+uT*(1.1+2.4*aO.y),r=(1.75+1.5*aO.z)*uOpen,k=uT*(2.+5.*aO.w)+aO.x*9.;vec3 p=position*(.4+1.3*aO.w);p.xy=mat2(cos(k),sin(k),-sin(k),cos(k))*p.xy;p.yz=mat2(cos(k),sin(k),-sin(k),cos(k))*p.yz;
     vec3 o=vec3(cos(a)*r,0.,sin(a)*r);float t=aO.w*6.28,u=aO.y*6.28;o.xy=mat2(cos(t),sin(t),-sin(t),cos(t))*o.xy;o.yz=mat2(cos(u),sin(u),-sin(u),cos(u))*o.yz;
     vC=aO.x<.3?vec3(1.,.4,.08):aO.x<.55?vec3(1.,.1,.08):aO.x<.8?vec3(.1,.85,1.):vec3(.6,.2,1.);vec4 m=modelViewMatrix*vec4(p*min(1.,uOpen)+o,1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
   'varying vec3 vP,vC;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));gl_FragColor=vec4(vC*(.35+1.7*pow(abs(n.z),2.))+.25*pow(abs(n.z),8.),1.);',{uOpen:{value:0}}),g,class extends T.InstancedMesh{constructor(a,b){super(a,b,n)}});
  for(let i=0;i<n;i++)bits.setMatrixAt(i,new T.Matrix4());bits.geometry.setAttribute('aO',new T.InstancedBufferAttribute(Float32Array.from({length:n*4},rnd),4));
  // Arcs électriques : rubans brisés, retirés au sort quatorze fois par seconde.
  const pos=[],arc=[];for(let i=0;i<9;i++)for(let s=0;s<9;s++)for(const [u,v] of [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){pos.push((s+u)/9,v,0);arc.push(i)}
  kit.arcs=add(buffer({position:[3,pos],aI:[1,arc]}),shader(`uniform float uT,uOpen;attribute float aI;varying float vA;${NOISE}
    vec3 at(float u,float i,float n){float a=h3(vec3(i,n,1.))*6.28,b=h3(vec3(i,n,2.))*6.28,l=1.+2.2*h3(vec3(i,n,3.));vec3 d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));vec3 w=vec3(h3(vec3(u*9.,i,n)),h3(vec3(u*9.,n,i)),h3(vec3(n,u*9.,i)))-.5;return d*(.85+u*l)+w*.75*sin(u*3.14)*l;}
    void main(){float n=floor(uT*14.+aI*.37),u=position.x;vec4 m=modelViewMatrix*vec4(at(u,aI,n)*uOpen,1.),q=modelViewMatrix*vec4(at(u+.11,aI,n)*uOpen,1.);vec2 d=normalize(q.xy-m.xy+1e-4);m.xy+=vec2(-d.y,d.x)*position.y*.045*(1.-u*.8);
     vA=step(.45,h3(vec3(aI,n,9.)));gl_Position=projectionMatrix*m;}`,'varying float vA;void main(){gl_FragColor=vec4(vec3(.5,1.15,1.7)*vA,1.);',{uOpen:kit.bits.material.uniforms.uOpen},{...glow,side:T.DoubleSide}),g);
  // Poussière du vide, attirée en spirale.
  const P=[],S=[],C=[];for(let i=0;i<520;i++){const d=ball().multiplyScalar(1.4+3.6*rnd());P.push(d.x,d.y,d.z);S.push(rnd(),rnd(),rnd(),rnd());C.push(...pick(COLORS))}
  kit.dust=sparkles({position:[3,P],aS:[4,S],aC:[3,C]},`float q=clamp((uK-aS.x*.62)/.38,0.,1.),e=1.-q*q*q,w=(1.-e)*3.+aS.y*uT*.4;p.xz=mat2(cos(w),sin(w),-sin(w),cos(w))*p.xz*e;p.y*=e;a=smoothstep(0.,.25,q)*step(q,.995)*1.3;s=.028+.045*aS.z;`,{},g);
 }

 // ── Chute : traînée d'étoile filante et fragments perdus en route.
 function trail(){
  kit.tail=add(new T.PlaneGeometry(1,1,1,1),shader('uniform vec3 uFrom,uTo;uniform float uW;varying vec2 vU;void main(){vU=vec2(position.x*2.,position.y+.5);vec4 a=viewMatrix*vec4(uFrom,1.),b=viewMatrix*vec4(uTo,1.);vec2 d=normalize(b.xy-a.xy+1e-4);vec4 m=mix(a,b,vU.y);m.xy+=vec2(-d.y,d.x)*vU.x*uW*mix(1.,.25,vU.y);gl_Position=projectionMatrix*m;}',
   `uniform float uT,uA;varying vec2 vU;${NOISE}void main(){float x=abs(vU.x),y=vU.y,n=vn(vec3(vU.x*5.,y*7.+uT*9.,uT*3.));float body=exp(-x*x*(14.+50.*y))*(1.-y)*(1.-y);
     float veil=smoothstep(1.,0.,x)*(1.-y)*smoothstep(.42,.9,n)*.8;vec3 c=mix(vec3(1.,.28,.05),mix(vec3(.45,.12,1.),vec3(.05,.6,1.),y),smoothstep(.05,.75,y));
     gl_FragColor=vec4((c*(body*1.5+veil)+vec3(2.2,2.,1.7)*exp(-x*x*160.)*pow(max(0.,1.-y),4.))*uA,1.);`,{uFrom:{value:V()},uTo:{value:V()},uW:{value:1},uA:{value:0}},{...glow,side:T.DoubleSide,depthTest:true}));
  const P=[],S=[],C=[];for(let i=0;i<420;i++){const t=AT.fall+.25+(AT.slow-AT.fall-.3)*sqrt(rnd()),p=fallAt(t),d=ball();P.push(p.x,p.y,p.z);S.push(t,d.x,d.y*.6+.5,d.z);C.push(...pick(COLORS))}
  kit.shed=sparkles({position:[3,P],aS:[4,S],aC:[3,C]},'float g=uT-aS.x;p+=aS.yzw*(1.-exp(-g*2.2))*2.4;a=step(0.,g)*exp(-g*1.5)*1.3;s=.16*exp(-g*.8);',{});
 }
 const drop=30,fallAt=t=>{const u=clamp((t-AT.fall)/(AT.slow-AT.fall),0,1);return V(home.x*R,home.y*R+1+drop*(1-u**2.4),home.z*R)};

 // ── La Terre
 // Propagation : d est la distance angulaire au point d'impact ; w, l'avance de l'onde sur ce point de la sphère.
 const SURFACE=`uniform float uT,uFront,uEnergy,uPulse,uSuck,uDay;uniform vec3 uImpact,uSun;uniform sampler2D uTerre,uNuit;varying vec3 vO,vN,vW,vBase,vTone;varying float vGloss;${NOISE}
  float vein(vec3 p,float w){float n=abs(vn(p)*2.-1.+.5*(vn(p*2.7+5.)-.5));return smoothstep(w,w*.25,n);}`;
 const TOUCH=`vec3 o=normalize(position);float d0=acos(clamp(dot(o,uImpact),-1.,1.)),q0=uFront-d0;`;
 function earth(){
  const W=openingWorld,g=kit.earth=new T.Group(),grain=(x,y,z)=>{const h=sin(x*12.9+y*78.2+z*37.7)*43758.5;return h-Math.floor(h)};kit.scene.add(g);
  const seeds=[],tones=[];for(let i=0;i<W.passions.length;i+=3){seeds.push(place(W.passions[i],W.passions[i+1]));tones.push(V(...TONES[W.passions[i+2]]))}
  const passion=d=>tones[seeds.reduce((b,s,i)=>s.dot(d)>seeds[b].dot(d)?i:b,0)];
  // Même partage, fondu aux frontières et cuit sur les sommets : calculé dans le shader, il coûtait des secondes de compilation à Firefox.
  const tint=d=>{let b=-9,b2=-9,c=0,c2=0;seeds.forEach((s,i)=>{const k=s.dot(d)+.05*sin(i*2.4+d.x*9+d.y*7);if(k>b){b2=b;c2=c;b=k;c=i}else if(k>b2){b2=k;c2=i}});return tones[c2].clone().lerp(tones[c],.5+.5*sm(0,.12,b-b2))};
  const vert=`uniform float uFront;uniform vec3 uImpact;attribute vec3 aC,aB,aT;attribute float aG;varying vec3 vO,vN,vW,vBase,vTone;varying float vGloss;
   void main(){${TOUCH}vO=o;vBase=aB;vTone=aT;vGloss=aG;vec3 p=position*(1.+.014*exp(-q0*q0*160.)*step(-.5,uFront)*(1.-smoothstep(1.6,3.,uFront)));vN=normalize(mat3(modelMatrix)*aC);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const frag=`${SURFACE}void main(){vec3 o=normalize(vO),n=normalize(vN),v=normalize(cameraPosition-vW);float l=dot(n,uSun),day=smoothstep(-.12,.5,l)*uDay;
    vec2 uv=vec2(atan(o.x,o.z)/6.28318+.5,asin(clamp(o.y,-1.,1.))/3.14159+.5);
    vec3 c=textureLod(uTerre,uv,0.).rgb*vBase*.62*(day*1.25+vec3(.03,.036,.07))+textureLod(uNuit,uv,0.).r*vec3(1.,.6,.24)*(1.-smoothstep(-.1,.2,l))*.9+vGloss*vec3(1.,.85,.65)*pow(max(0.,dot(reflect(-uSun,n),v)),36.)*.16*uDay;
    float d=acos(clamp(dot(o,uImpact),-1.,1.)),w=uFront-d+.22*(vn(o*3.)-.5);
    if(uFront>0.&&uEnergy>0.){
     vec3 tone=vTone;float in1=smoothstep(0.,.5,w),in2=smoothstep(.25,1.1,w),in3=smoothstep(.6,1.9,w);
     vec3 q=o*3.1+.5*vec3(vn(o*4.),vn(o*4.+7.),vn(o*4.+13.));
     float v1=vein(q,.03+.075*in1)*in1,v2=vein(q*2.3+3.,.03+.09*in2)*in2,v3=vein(q*4.9+9.,.12*in3)*in3;
     float flow=.55+.75*pow(.5+.5*sin(d*16.-uT*7.+vn(o*6.)*5.),3.);
     float thin=mix(90.,20.,smoothstep(0.,1.2,uFront)),ring=exp(-pow((uFront-d)*thin,2.))*(1.-smoothstep(2.2,3.1,uFront))+.12*exp(-max(0.,uFront-d)*9.)*step(d,uFront);
     float aur=in2*smoothstep(.45,.85,vn(vec3(o*2.4+vec3(0.,uT*.22,uT*.1))));
     vec3 e=tone*(in1*.06+in3*.12+aur*.34)+mix(tone,vec3(1.),.25)*(v1*1.5+v2*1.05+v3*.75)*flow;
     e+=mix(tone,vec3(1.),.55)*v1*v1*.9*flow+vec3(1.35,1.05,.85)*ring;
     c=c*(1.-.55*in3*uEnergy)+e*uEnergy*(1.+.4*uPulse);
    }
    float rim=pow(1.-max(0.,dot(n,v)),3.);c+=vec3(.1,.3,.8)*rim*(.06+.5*day);
    gl_FragColor=vec4(c,1.);`;
  const mat=shader(vert,frag,{uTerre:{value:art.tex('terre')},uNuit:{value:art.tex('terre-nuit')}});
  // Facettes : chaque triangle a une seule teinte et une seule normale ; ceux des terres sont posés un peu au-dessus de la mer.
  const facets=(detail,keep,lift,paint)=>{
   const src=new T.IcosahedronGeometry(R,detail).attributes.position,P=[],N=[],B=[],G=[],Z=[],a=V(),b=V(),e=V(),m=V();
   for(let i=0;i<src.count;i+=3){
    a.fromBufferAttribute(src,i);b.fromBufferAttribute(src,i+1);e.fromBufferAttribute(src,i+2);m.copy(a).add(b).add(e).normalize();
    const lat=Math.asin(m.y)*180/PI,lon=Math.atan2(m.x,m.z)*180/PI;if(!keep(lon,lat))continue;
    for(const p of [a,b,e]){Z.push(...tint(p.clone().normalize()));p.multiplyScalar(lift(p))}
    const n=b.clone().sub(a).cross(e.clone().sub(a)).normalize(),[r,g,h,gloss]=paint(lon,lat,m);
    for(const p of [a,b,e]){P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);B.push(r,g,h);G.push(gloss)}
   }
   return buffer({position:[3,P],aC:[3,N],aB:[3,B],aT:[3,Z],aG:[1,G]});
  };
  // Un seul globe à facettes : la carte peinte donne la couleur, l'ombre et la lumière restent calculées.
  add(facets(32,()=>true,p=>1-.004*grain(p.x|0,p.y|0,p.z|0),(lon,lat,m)=>[1,1,1,.4*(.75+.5*grain(m.x,m.y,m.z))]),mat,g);
  // Villes : visibles seulement dans la nuit.
  const P=[],S=[],C=[];for(let i=0;i<W.cities.length;i+=2)for(let j=0;j<9;j++){const d=place(W.cities[i]+(rnd()-.5)*(j&&5),W.cities[i+1]+(rnd()-.5)*(j&&5)).multiplyScalar(R*1.028);P.push(d.x,d.y,d.z);S.push(rnd(),j?.55:1,0,0);C.push(1,.62,.25)}
  kit.cities=sparkles({position:[3,P],aS:[4,S],aC:[3,C]},'vec3 wn=normalize(mat3(modelMatrix)*p);a=smoothstep(.06,-.22,dot(wn,uSun))*step(0.,dot(wn,normalize(cameraPosition-(modelMatrix*vec4(p,1.)).xyz)))*1.2*aS.y;s=.075+.05*aS.y;',{},g);
  kit.cities.material.vertexShader=kit.cities.material.vertexShader.replace('uniform float uT','uniform vec3 uSun;uniform float uT');
  // Nuages : amas de galets à facettes, posés sur la couche d'air.
  const puff=new T.IcosahedronGeometry(1,1),n=230,cl=kit.clouds=add(puff,shader(`uniform float uDay,uEnergy,uFront;uniform vec3 uSun,uImpact;varying vec3 vP,vN;varying float vE;void main(){vec3 o=normalize((instanceMatrix*vec4(0.,0.,0.,1.)).xyz);vE=smoothstep(.1,.7,uFront-acos(clamp(dot(o,uImpact),-1.,1.)));vec4 w=modelMatrix*instanceMatrix*vec4(position*(1.-vE),1.);vN=normalize(w.xyz);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   'uniform vec3 uSun;uniform float uDay;varying vec3 vP,vN;varying float vE;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));float l=smoothstep(-.1,.6,dot(vN,uSun))*(.55+.45*dot(n,uSun))*uDay;gl_FragColor=vec4(vec3(.85,.9,1.)*(l+.02)*(1.-.75*vE)+vec3(.1,.06,.16)*vE,1.);'),g,class extends T.InstancedMesh{constructor(a,b){super(a,b,n)}});
  const o=new T.Object3D();for(let i=0;i<n;){const c=ball(),wide=2+rnd()*5;if(abs(c.y)>.9||c.dot(home)>.93)continue;const t=c.clone().cross(V(0,1,0)).normalize();
   for(let j=0;j<wide&&i<n;j++,i++){const d=c.clone().addScaledVector(t,(j-wide/2)*.055).addScaledVector(V(rnd()-.5,rnd()-.5,rnd()-.5),.045).normalize(),s=.2+.32*rnd();o.position.copy(d).multiplyScalar(R*1.045);o.lookAt(0,0,0);o.scale.set(s*1.5,s,.1+.1*rnd());o.updateMatrix();cl.setMatrixAt(i,o.matrix)}}
  // Atmosphère : lueur de Fresnel sur la face interne d'une sphère plus grande.
  kit.air=add(new T.IcosahedronGeometry(R*1.14,12),shader('varying vec3 vN,vW;void main(){vN=normalize(position);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   `uniform vec3 uSun;uniform float uDay,uEnergy,uPulse;uniform vec3 uAir;varying vec3 vN,vW;void main(){vec3 d=normalize(vW-cameraPosition);float s=max(0.,-dot(cameraPosition,d)),b=length(cameraPosition+d*s),k=exp(-max(0.,b-${R}.)*2.3)*smoothstep(${R*1.139},${R*1.05},b);
     gl_FragColor=vec4((vec3(.09,.32,1.)*(.10+.6*smoothstep(-.35,.6,dot(vN,uSun))*uDay)+uAir*uEnergy*(.55+.9*uPulse))*k,1.);`,{uAir:{value:new T.Color(1,.45,.5)}},{...glow,side:T.BackSide}),g);
  // Aurores : rideaux dressés le long d'arcs de sphère.
  const A=[],I=[],Q=[];for(let k=0;k<13;k++){const c=k<5?place(k*72-60,66):ball(),t=c.clone().cross(ball()).normalize(),u=c.clone().cross(t).normalize(),L=.35+.4*rnd(),bend=(rnd()-.5)*1.6,tone=passion(c);
   const at=s=>c.clone().addScaledVector(t,s*L).addScaledVector(u,bend*s*s*L+.05*sin(s*9+k)).normalize();
   for(let s=0;s<34;s++){const a=s/17-1,b=(s+1)/17-1,p=at(a),q=at(b);for(const [d,x,h] of [[p,a,0],[q,b,0],[q,b,1],[p,a,0],[q,b,1],[p,a,1]]){A.push(d.x*R,d.y*R,d.z*R);I.push(x,h,k);Q.push(tone.x,tone.y,tone.z)}}}
  kit.aurora=add(buffer({position:[3,A],aI:[3,I],aC:[3,Q]}),shader(`uniform float uT,uFront,uEnergy;uniform vec3 uImpact;attribute vec3 aI,aC;varying vec3 vI,vC;varying float vE;void main(){${TOUCH}vI=aI;vC=aC;vE=smoothstep(.3,1.3,q0)*uEnergy;vec3 p=position*(1.03+aI.y*(.1+.03*sin(aI.x*11.+uT*2.+aI.z))+.012*sin(aI.x*7.+uT*1.7));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   `uniform float uT,uPulse;varying vec3 vI,vC;varying float vE;${NOISE}void main(){float s=vn(vec3(vI.x*26.,vI.z*9.,uT*1.6)),h=vI.y;gl_FragColor=vec4(mix(vC,vec3(.3,1.,.75),.35*(1.-h))*(.25+.95*s*s)*pow(max(0.,1.-h),1.3)*smoothstep(0.,.08,h)*(1.-pow(abs(vI.x),4.))*vE*(1.+.6*uPulse),1.);`,{},{...glow,side:T.DoubleSide}),g);
  // Une étincelle par personne éveillée : elle s'allume au passage de l'onde et s'élève.
  const p2=[],s2=[],c2=[];while(p2.length<3*3400){const d=ball(),lat=Math.asin(d.y)*180/PI,lon=Math.atan2(d.x,d.z)*180/PI;if(!W.isLand(lon,lat)?rnd()>.13:abs(lat)>64&&rnd()>.2)continue;p2.push(d.x*R,d.y*R,d.z*R);s2.push(rnd(),rnd(),rnd(),rnd());c2.push(...passion(d))}
  kit.people=sparkles({position:[3,p2],aS:[4,s2],aC:[3,c2]},`${TOUCH}float g=q0-.12-aS.x*.9,b=clamp(g*2.5,0.,1.);p=o*${R}.*(1.03+.075*aS.y*b*(1.+.25*sin(uT*1.7+aS.z*6.28)))*mix(1.,.05,uSuck*uSuck);
    vec3 e=(modelMatrix*vec4(p,1.)).xyz;float face=max(step(.02,dot(normalize(mat3(modelMatrix)*o),normalize(cameraPosition-e))),step(.05,uSuck));a=face*b*uEnergy*(.9+1.6*exp(-g*7.)+.5*sin(uT*5.+aS.w*6.28)+.8*uPulse);s=(.085+.15*aS.z*aS.z)*(1.+1.6*exp(-g*7.));`,{},g);
  kit.people.material.depthTest=false;
 }

 // ── Explosion : gerbes, éclats, onde sphérique, rideau d'étincelles vers la caméra.
 function blast(){
  const g=kit.blast=new T.Group();kit.scene.add(g);
  const P=[],S=[],C=[];for(let i=0;i<5200;i++){const d=ball(),front=i%3===0;if(front){d.set((rnd()-.5)*1.1,(rnd()-.5)*.75,1).normalize()}P.push(d.x,d.y,d.z);S.push(front?.55+.75*rnd():.12+rnd()**2,rnd(),rnd(),front?1:0);C.push(...pick(COLORS))}
  kit.gush=sparkles({position:[3,P],aS:[4,S],aC:[3,C]},`float n=uK*aS.x*46.*(1.-.25*uK);p=position*(${R}.*(.92+.16*aS.y)+n);a=smoothstep(0.,.04,uK)*(1.4+.6*sin(uT*30.*aS.z+aS.y*9.))*(1.-smoothstep(1.,1.6,uK));a*=uFade*mix(1.,1.-aS.w,uSmall);s=(.1+.42*aS.z*aS.z)*(1.+.5*aS.w)*(1.-.6*uSmall);`,{uFade:{value:1},uSmall:{value:0}},g);
  kit.gush.material.vertexShader='uniform float uFade,uSmall;'+kit.gush.material.vertexShader;const burst={uK:kit.gush.material.uniforms.uK,uFade:kit.gush.material.uniforms.uFade};
  // Traînées : un quadrilatère étiré le long de sa course.
  const Q=[],D=[],E=[],K=[];for(let i=0;i<520;i++){const d=ball();if(i%3===0)d.set((rnd()-.5)*1.5,(rnd()-.5)*1.1,1).normalize();const v=.35+.8*rnd(),c=pick(COLORS),w=.05+.12*rnd();for(const [x,y] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){Q.push(x*w,y,v);D.push(d.x,d.y,d.z);E.push(...c);K.push(rnd())}}
  kit.rays=add(buffer({position:[3,Q],aD:[3,D],aC:[3,E]}),shader(`uniform float uK;attribute vec3 aD,aC;varying vec3 vC;varying vec2 vU;void main(){float n=position.z*46.*uK*(1.-.25*uK);vec4 a=modelViewMatrix*vec4(aD*(${R}.+n),1.),b=modelViewMatrix*vec4(aD*(${R}.+n*.55-1.),1.);float seen=step(b.z,-.3);a.z=min(a.z,-.3);b.z=min(b.z,-.3);vec2 d=normalize(a.xy/-a.z-b.xy/-b.z+1e-5);vec4 m=mix(b,a,position.y);m.xy+=vec2(-d.y,d.x)*position.x*seen;vC=aC*seen;vU=vec2(sign(position.x),position.y);gl_Position=projectionMatrix*m;}`,
   'uniform float uK,uFade;varying vec3 vC;varying vec2 vU;void main(){gl_FragColor=vec4((vC*1.4+.5*pow(vU.y,6.))*vU.y*vU.y*(1.-vU.x*vU.x)*(1.-smoothstep(.5,1.1,uK))*step(.001,uK)*uFade,1.);',burst,{...glow,side:T.DoubleSide}),g);
  // Fragments à facettes, en rotation.
  const n=260,sh=add(new T.TetrahedronGeometry(.34),shader(`uniform float uK,uFade;attribute vec4 aO;attribute vec3 aD,aC;varying vec3 vP,vC;void main(){float k=uK*(6.+16.*aO.x)+aO.y*6.;vec3 p=position*(.4+1.6*aO.z*aO.z)*uFade;p.xy=mat2(cos(k),sin(k),-sin(k),cos(k))*p.xy;p.yz=mat2(cos(k*.7),sin(k*.7),-sin(k*.7),cos(k*.7))*p.yz;p+=aD*(${R}.+uK*(8.+34.*aO.w)*(1.-.25*uK));vC=aC;vec4 m=modelViewMatrix*vec4(p*step(.001,uK),1.);vP=m.xyz;gl_Position=projectionMatrix*m;}`,
   'varying vec3 vP,vC;void main(){vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));gl_FragColor=vec4(vC*(.25+1.1*pow(abs(n.z),1.5))+.9*pow(abs(n.z),9.),1.);',burst),g,class extends T.InstancedMesh{constructor(a,b){super(a,b,n)}});
  const O=[],DD=[],CC=[];for(let i=0;i<n;i++){sh.setMatrixAt(i,new T.Matrix4());O.push(rnd(),rnd(),rnd(),rnd());const d=ball();DD.push(d.x,d.y,d.z);CC.push(...pick(COLORS))}
  for(const [k,s,a] of [['aO',4,O],['aD',3,DD],['aC',3,CC]])sh.geometry.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(a),s));
  kit.shock=add(new T.IcosahedronGeometry(1,14),shader('varying vec3 vN,vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(position);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   'uniform float uA;varying vec3 vN,vW;void main(){float f=max(0.,1.-abs(dot(vN,normalize(cameraPosition-vW))));gl_FragColor=vec4(mix(vec3(.2,.5,1.),vec3(1.,.8,.6),f)*pow(f,5.)*1.8*uA,1.);',{uA:{value:0}},{...glow,side:T.DoubleSide}),g);
  // Cœur de la planète : visible à travers la roche pendant la contraction.
  kit.heart=add(new T.PlaneGeometry(2,2),shader(kit.halo.material.vertexShader,kit.halo.material.fragmentShader.replace(END,''),{uS:{value:1},uA:{value:0}},{...glow,depthTest:false}),g);
  kit.veil=add(new T.PlaneGeometry(2,2),shader('varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,0.,1.);}','uniform vec4 uCol;varying vec2 vU;void main(){gl_FragColor=vec4(uCol.rgb,uCol.a);',{uCol:{value:new T.Vector4()}},{transparent:true,depthTest:false,depthWrite:false}));kit.veil.renderOrder=20;
 }

 // ── Logo : chaque lettre est un volume dont le flanc rose est penché comme sur le dessin.
 const CX=854,CY=505,point=(L,i)=>[(L[i]-CX)/100,(CY-L[i+1])/100];
 const shapeOf=(loops)=>{const path=(P,L)=>{for(let i=0;i<L.length;i+=2)P[i?'lineTo':'moveTo'](...point(L,i));P.closePath();return P},[a,...holes]=loops,s=path(new T.Shape(),a);s.holes=holes.map(h=>path(new T.Path(),h));return s};
 function logo(){
  const g=kit.logo=new T.Group(),D=logoShapes;kit.scene.add(g);
  const vert='varying vec3 vP,vN;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}';
  const mat=(color,face)=>shader(vert,`uniform vec3 uC;uniform float uGlint,uBeat,uLit;varying vec3 vP,vN;void main(){float b=vP.x+vP.y*.55,q=(b-uGlint)*1.5,s=exp(-q*q)+.5*exp(-(q-1.5)*(q-1.5)*9.),z=vP.x+6.9-uBeat*15.;
     vec3 c=uC*${face?'(.86+.14*smoothstep(-3.6,3.,vP.y))':'(.72+.28*abs(vN.y)+.2*vN.x)'};c+=${face?'vec3(1.5,1.1,.9)':'vec3(1.8,.9,1.1)'}*s*.8+vec3(1.4,.5,.3)*exp(-z*z*1.4)*step(.001,uBeat)*step(uBeat,.999);gl_FragColor=vec4(mix(c,vec3(3.,2.4,1.9),uLit),1.);`,
   {uC:{value:new T.Color(color)},uGlint:kit.glint,uBeat:{value:0},uLit:{value:0}},{side:T.DoubleSide});
  kit.words=[0,1].map(w=>{
   const word=new T.Group(),pink=mat('#ff4f97',false),white=mat('#ffffff',true);g.add(word);word.userData={pink,white};
   for(const [k,...loops] of D.letters){
    if(k!==w)continue;const s=shapeOf(loops),deep=.7,body=new T.ExtrudeGeometry(s,{depth:deep,bevelEnabled:true,bevelThickness:.004,bevelSize:.026,bevelSegments:1,steps:1});
    // Fuite du relief : plus un point est enfoncé, plus il glisse vers le bas et la droite.
    body.translate(0,0,-deep-.004);const p=body.attributes.position;for(let i=0;i<p.count;i++){const z=-min(0,p.getZ(i))/deep;p.setXY(i,p.getX(i)+z*D.side[0]/100+p.getX(i)*z*.04,p.getY(i)-z*D.side[1]/100+p.getY(i)*z*.04)}
    add(body,pink,word);add(new T.ShapeGeometry(s),white,word).position.z=.012;
   }
   return word;
  });
  // L'étoile rouge derrière les lettres, l'étincelle cyan devant.
  kit.star=add(new T.ShapeGeometry(shapeOf([D.star])),mat('#e40208',false),g);kit.star.position.z=-.95;
  const S=D.spark,c=[0,0];for(let i=0;i<S.length;i+=2){const q=point(S,i);c[0]+=q[0]*2/S.length;c[1]+=q[1]*2/S.length}
  kit.gem=add(new T.ShapeGeometry(shapeOf([S])).translate(-c[0],-c[1],0),mat('#00ffff',true),g);kit.gem.position.set(...c,.3);
  // Étincelles qui dessinent les contours, un mot après l'autre.
  const P=[],F=[],A=[],C=[];
  for(const [w,...loops] of D.letters)for(const L of loops)for(let i=0;i<L.length;i+=2){
   const [x,y]=point(L,i),[u,v]=point(L,(i+2)%L.length),n=max(1,Math.round(Math.hypot(u-x,v-y)*8));
   for(let k=0;k<n;k++){const d=ball();P.push(lerp(x,u,k/n),lerp(y,v,k/n),.06);F.push(d.x*13,d.y*8,d.z*9-1);A.push(w,rnd(),rnd(),rnd());C.push(...pick(COLORS))}
  }
  for(let i=0;i<190;i++){const d=ball();P.push(d.x*11,d.y*6,d.z*5);F.push(d.x*13,d.y*8,d.z*9);A.push(2,rnd(),rnd(),rnd());C.push(...pick(COLORS))}
  kit.motes=sparkles({position:[3,P],aF:[3,F],aS:[4,A],aC:[3,C]},`float w=aS.x,from=w>1.5?0.:w*.45,k=clamp((uK-from-aS.y*.14)/.3,0.,1.);k=k*k*(3.-2.*k);vec3 f=aF+.5*vec3(sin(uT*.9+aS.z*6.),cos(uT*.7+aS.w*6.),0.)*(1.-k*step(w,1.5));p=w>1.5?f:mix(f,p,k)+vec3(sin(k*3.14)*(aS.zw-.5)*2.5,0.);
    float gone=w>1.5?1.:1.-smoothstep(w<.5?.62:1.12,w<.5?1.1:1.6,uK);a=smoothstep(0.,.12,uK)*gone*(1.1+1.1*k*step(w,1.5)+.7*sin(uT*9.+aS.z*20.));s=.085+.05*k*step(w,1.5)+.09*aS.w*aS.w+(w>1.5?.05:0.);`,{},kit.scene);
  kit.motes.material.vertexShader=kit.motes.material.vertexShader.replace('attribute vec4 aS','attribute vec3 aF;attribute vec4 aS');
 }

 // ── Montage
 const eye=new T.PerspectiveCamera(40,16/9,.1,900),aim=V(),up=V(),was=V(),shake=V();
 const DIST=17,round=(r,az,el)=>V(r*sin(az)*cos(el),r*sin(el),r*cos(az)*cos(el));
 const orbit=t=>round(lerp(31,28.5,sm(AT.orbit,AT.suck,t))-1.6*sm(AT.suck,AT.hush,t)+3.5*out(AT.blast,AT.blast+.5,t),lerp(.12,1.15,(t-AT.wave)/(AT.blast-AT.wave)),lerp(.42,.2,sm(AT.orbit,AT.blast,t)));
 function shot(t){
  up.set(0,1,0);let fov=40;
  if(t<AT.slow){
   const s=t<AT.fall?fallAt(AT.fall):fallAt(t),a=sm(AT.fall+.35,AT.slow-.15,t),b=sm(AT.fall+.55,AT.slow-.9,t);
   eye.position.copy(s).add(V(lerp(.25,5,a),lerp(.05,15,a),lerp(lerp(6,4.3,sm(.3,2.4,t)),21,a)));
   // Le Spark reste dans le tiers haut du cadre pendant que la planète monte par le bas.
   const look=s.clone().sub(eye.position).normalize(),down=V(0,0,0).sub(eye.position).normalize(),gap=Math.acos(clamp(look.dot(down),-1,1)),k=b*min(.5,.2/max(.01,gap));
   aim.copy(eye.position).add(look.lerp(down,k));
  }else if(t<AT.logo){
   // Au ras du sol, puis la caméra s'arrache à la surface et découvre toute la sphère.
   const near=home.clone().multiplyScalar(R+.62).addScaledVector(side,2.7).addScaledVector(north,1.9),k=sm(AT.wave-.05,AT.orbit+.35,t),far=orbit(max(t,AT.wave));
   near.addScaledVector(side,-.12*(t-AT.slow));
   const r=lerp(near.length(),far.length(),k**1.5),d=near.normalize().lerp(far.clone().normalize(),k).normalize();
   eye.position.copy(d.multiplyScalar(r));aim.copy(home).multiplyScalar((R+.42)*(1-sm(AT.wave,AT.orbit,t)));up.copy(home).lerp(V(0,1,0),sm(AT.wave,AT.orbit-.2,t)).normalize();
   fov=40+9*sm(AT.blast,AT.logo,t);
  }else{const k=1-out(AT.logo,AT.menu-.25,t);eye.position.set(-5.5*k,1.6*k,DIST+3*k);aim.set(0,0,0);fov=40}
  const hit=(at,life,k)=>t>=at&&t<at+life?k*(1-(t-at)/life)**2:0,q=cfg.shake?hit(AT.touch,.5,.03)+hit(AT.blast,.8,.75)+hit(AT.one,.3,.1)+hit(AT.two,.5,.34):0;
  eye.position.add(shake.set(sin(t*83),cos(t*71),sin(t*57)).multiplyScalar(q));
  if(eye.fov!==fov){eye.fov=fov;eye.updateProjectionMatrix()}
  eye.up.copy(up);eye.lookAt(aim);eye.updateMatrixWorld();
 }
 const beat=(t,at,life=.42)=>t<at?0:exp(-(t-at)/life*4)*min(1,(t-at)*30);
 function compose(t){
  const K=kit,quiet=cfg.flash?1:.3,u=(m,k,v)=>{m.material.uniforms[k].value=v};
  U.uT.value=t;const h=retro.target()?.height||surface.height;U.uPx.value=h/(2*Math.tan(eye.fov*PI/360));
  // Le Spark
  const heart=beat(t,1.1)+beat(t,1.78)*1.2+beat(t,2.23)*1.4+beat(t,6.02,.5)*.8,squeeze=sm(AT.squeeze,AT.squeeze+.35,t)*(1-sm(AT.fall-.02,AT.fall+.2,t));
  const born=t<AT.fall,falling=t>=AT.fall&&t<AT.slow,low=t>=AT.slow&&t<AT.logo;
  const grow=sm(.75,2.4,t),size=(.022+.3*grow**1.6+.07*heart)*(1-.72*squeeze)*sm(AT.born,AT.born+.25,t);
  K.spark.visible=t>=AT.born-.35&&t<AT.touch+.05;
  const s=born?fallAt(AT.fall):falling?fallAt(t):home.clone().multiplyScalar(R*1.012+1.35*(1-sm(AT.slow-.25,AT.touch,t))**1.5);
  K.spark.position.copy(s);U.uSpark.value.copy(s);K.spark.scale.setScalar(low?.13*(1-.5*sm(6.2,AT.touch,t)):falling?lerp(size,.42,sm(3,3.6,t)):size);U.uHeat.value=heart*.5+squeeze*.8;
  K.spark.rotation.set(t*.4,t*.9,t*.23);
  const flick=t<1?.75+.25*sin(t*31)*sin(t*19):1;
  u(K.halo,'uS',born?lerp(.5,4.4,grow)+squeeze*3:falling?lerp(4.4,9,sm(3.2,5.6,t)):2.2);u(K.halo,'uA',(born?lerp(1.5,1.05,grow)*sm(AT.born,AT.born+.2,t):1.35)*flick*(1+.6*heart*quiet));
  u(K.bits,'uOpen',(born?sm(1,2.3,t)*(1-.75*squeeze):falling?1:.9));K.core.visible=K.shell.visible=t>.75||low;K.arcs.visible=t>1.25;K.dust.visible=t<AT.squeeze+.4;u(K.dust,'uK',(t-.55)/2.3);K.dust.scale.setScalar(1/max(.03,K.spark.scale.x));
  // La chute
  const v=sm(AT.fall+.1,AT.slow-.3,t);K.tail.visible=K.shed.visible=falling||low&&t<AT.wave;
  const back=low?s.clone().addScaledVector(home,1.6+.6*(AT.wave-t)):s.clone().add(V(0,.6+15*v,0));K.tail.material.uniforms.uFrom.value.copy(s);K.tail.material.uniforms.uTo.value.copy(back);u(K.tail,'uW',low?.11:.35+.75*v);u(K.tail,'uA',low?.9*(1-sm(AT.touch,AT.wave,t)):sm(3.05,3.5,t));K.shed.visible=falling;
  // La Terre : dans l'ombre d'abord, puis révélée
  const front=t<AT.touch?-1:t<AT.wave?.025*sm(AT.touch,AT.touch+.1,t):.03+3.55*((t-AT.wave)/(10.55-AT.wave))**1.25,suck=t<AT.blast?sm(AT.suck,AT.hush,t):0;
  K.earth.visible=t>=AT.fall+.3&&t<AT.logo;K.earth.rotation.y=.035*(t-AT.touch);K.clouds.rotation.y=.012*(t-AT.touch);
  K.air.material.uniforms.uAir.value.setRGB(1,.45,.5).multiplyScalar(sm(AT.wave+.2,9,t));let pulse=0;for(const at of [9.25,9.75,10.25,10.75])pulse+=beat(t,at,.5);
  U.uFront.value=front;U.uSuck.value=suck;U.uPulse.value=pulse*(cfg.flash?1:.4);U.uEnergy.value=t<AT.touch?0:t<AT.blast?1-suck:.75*(1-sm(11.7,12.5,t));
  U.uDay.value=sm(AT.fall+1.3,AT.slow-.1,t)*lerp(1,.4,sm(AT.orbit,10.5,t))*(1-.65*suck)+.24*out(AT.blast,AT.blast+.2,t);
  // L'explosion
  const boom=max(0,t-AT.blast);K.blast.visible=t>=AT.touch&&t<AT.logo;u(K.gush,'uK',boom);K.shock.visible=boom>0&&boom<.34;K.shock.scale.setScalar(R+boom*62);u(K.shock,'uA',(1-sm(.1,.34,boom))*quiet);
  const point=t>=AT.hush&&t<AT.blast,dot=t<AT.wave+.5?sm(AT.touch,AT.touch+.08,t)*(1-sm(AT.wave,AT.wave+.5,t)):0;
  K.heart.position.copy(dot?home:V()).multiplyScalar(dot?R*1.03:1).applyAxisAngle(V(0,1,0),K.earth.rotation.y);
  u(K.heart,'uS',dot?.5+1.6*sm(AT.wave-.1,AT.wave+.4,t):point?3.2:boom?16+30*boom:lerp(1,26,sm(10.8,11.12,t))*(1-.85*sm(11.12,AT.hush,t)));u(K.heart,'uA',dot?dot*1.7:point?1.2:boom?2.2*(1-sm(0,.55,boom))*quiet:suck*3.4);K.heart.visible=!!(dot||point||boom||suck);
  // Le logo
  const L=t-AT.logo;K.logo.visible=t>=AT.one-.12&&t<AT.menu+.13;K.motes.visible=t>=AT.logo-.02;u(K.motes,'uK',L);
  const slam=(at,from,len)=>{const k=clamp((t-at+len)/len,0,1);return {on:k>0,s:lerp(from,1,k*k*k)+.05*exp(-max(0,t-at)*9)*sin(max(0,t-at)*38),lit:t<at?.12:exp(-(t-at)*8)*quiet}};
  K.words.forEach((w,i)=>{const q=i?slam(AT.two,3.4,.14):slam(AT.one,1.5,.12);w.visible=q.on;w.scale.setScalar(q.s);w.position.z=(q.s-1)*2.2;for(const m of [w.userData.pink,w.userData.white]){m.uniforms.uLit.value=q.lit*(m===w.userData.white?.8:.55);m.uniforms.uBeat.value=i?clamp((t-AT.pulse)/.42,0,1):0}});
  K.star.visible=t>=AT.two;const burst=out(AT.two,AT.two+.16,t);K.star.scale.setScalar(burst*(1+.13*exp(-max(0,t-AT.two)*7)));K.star.rotation.z=.12*(1-burst);K.star.material.uniforms.uLit.value=.6*exp(-max(0,t-AT.two)*7)*quiet;
  const ping=out(AT.glint-.02,AT.glint+.12,t);K.gem.visible=ping>0;K.gem.scale.setScalar(ping*(1+.9*exp(-max(0,t-AT.glint)*6)));K.gem.rotation.z=-1.5*(1-out(AT.glint,AT.glint+.45,t));K.gem.material.uniforms.uLit.value=.7*exp(-max(0,t-AT.glint)*6);
  K.glint.value=lerp(-13,15,(t-AT.glint-.08)/.5);
  // Dernière gerbe : le même souffle d'étincelles, reculé derrière les lettres.
  const last=t>=AT.two?t-AT.two:0;if(last){K.blast.visible=last<1.4;K.heart.visible=true;K.heart.position.set(0,0,-3);u(K.heart,'uS',6+20*last);u(K.heart,'uA',1.6*exp(-last*7)*quiet);K.blast.scale.setScalar(.34);K.blast.position.z=-9;u(K.gush,'uK',.06+last*1.1);u(K.gush,'uFade',exp(-last*3.6));u(K.gush,'uSmall',1);K.shock.visible=false}else{K.blast.scale.setScalar(1);K.blast.position.z=0;u(K.gush,'uFade',1);u(K.gush,'uSmall',0)}
  // Le ciel et les voiles
  const S=K.sky.material.uniforms;S.uStars.value=(born?.55*sm(.5,2.5,t):low?.8:lerp(.55,1,v))*(t<AT.logo?1-.8*sm(8,10.5,t):.35*sm(12.6,13.4,t));S.uVeil.value=t<AT.logo?.25*sm(1,3,t)*(1-sm(6,8,t)):.55*sm(12.7,13.7,t)+.5*exp(-last*5)*(last>0?1:0);
  S.uAxis.value.copy(s).sub(eye.position).normalize();S.uLens.value=K.spark.visible&&t<5?.55*grow*(1+.8*heart)+1.1*squeeze:0;
  const flash=boom>0&&boom<.16?(1-boom/.16)**1.5:0,fill=sm(12.16,12.46,t)**2*(1-sm(AT.logo,AT.logo+.2,t)),c=K.veil.material.uniforms.uCol.value;
  if(flash>fill)c.set(1.1,.98,.86,flash*(cfg.flash?.85:.12));else{const g=sm(AT.logo,AT.logo+.12,t);c.set(...(cfg.flash?[lerp(1.2,.5,g),lerp(.92,.12,g),lerp(.62,.4,g)]:[.12,.05,.1]),t<AT.logo?fill:fill*fill)}
  K.veil.visible=c.w>.003;
  return {chroma:(flash*.05+.035*exp(-boom*5)*(boom>0?1:0)+.03*exp(-last*7)*(last>0?1:0))*quiet,wobble:(3.2*exp(-boom*4)*(boom>0?1:0)+1.4*squeeze+2.4*exp(-last*8)*(last>0?1:0))*quiet,glow:.5*pulse*quiet};
 }

 // ── Déroulé
 const logoScale=1600/(2*DIST*Math.tan(PI/9)*16/9)/100;
 const GRADE={tone:3,expo:1,contrast:1.06,sat:1.12,temp:0,vig:.3,blur:0,ao:0,bloom:.75};
 let on=false,t=-1,clock=0,last=0,held=0,push={chroma:0,wobble:0,glow:0},jobs=[],busy=false,sounding=false,asked=false;
 function build(){seed=7;kit={scene:new T.Scene(),trash:[],glint:{value:-20}};}
 // Une tâche par image : la scène du film.
 const stills=()=>retro.hidden(()=>{for(const at of [2,7.5,11.8,13.8]){shot(at);compose(at);present(kit.scene,eye)}}),faces=()=>roster.map(f=>()=>getPortrait(f.id));
 const prepare=()=>[build,skyDome,spark,trail,earth,blast,logo,()=>retro.hidden(()=>{
    busy=true;renderer.setRenderTarget(retro.target());renderer.compileAsync(kit.scene,eye).catch(()=>{}).then(()=>{busy=false});renderer.setRenderTarget(null)}),
   stills];
 // first : étapes à préparer avant le film (demarrage.js).
 function begin(first=[]){
  on=true;t=-1;held=0;sounding=asked=false;
  // Le noir du début sert aussi à préparer les portraits de la sélection et le menu.
  jobs=[...first,...prepare(),...faces(),()=>{const z=zones;homeMenu(0,9);drawLogo(800,450,1);zones=z;c.clearRect(0,0,1600,900)},
   ()=>{parade.load(0);parade.load(1)},
   // Les matières du combat, puis une question à la carte graphique : Firefox n'y répond qu'une fois prêt, et le film ne part pas sur une image figée.
   compileShaders,()=>renderer.getContext().getError()];
  audioOn();
 }
 // Une étape de préparation. Rend vrai tant qu'il en reste.
 const warm=()=>{if(busy)return true;if(!jobs.length)return false;jobs.shift()();return true};
 // Fin de la séquence de lancement. known : le joueur a déjà fait un geste, le film part donc tout de suite avec le son.
 // Le niveau d'image a changé depuis la préparation : les portraits et les cibles du film sont refaits sans attendre le film.
 const again=()=>{if(kit&&!jobs.length)jobs=[stills,...faces()]};
 let known=false;const wake=k=>{asked=known=k};
 // Le navigateur garde le son muet jusqu'au premier geste : sans geste jusqu'ici, PRESS A BUTTON l'attend sous l'étincelle. Ce geste lance le film, le suivant le passe.
 function press(){if(!on)return;if(t>0)leave(true);else asked=true}
 function leave(skipped){
  if(!on)return;on=false;if(skipped)reelSound.stop();screenId='home';cursor=0;front.style.cursor='default';arrive(skipped?'passe':'film');
  left=skipped?-9:performance.now()/1000;
 }
 // Le dernier plan du film reste sous l'accueil le temps du fondu, puis sa mémoire est rendue. Rend vrai tant qu'il dure.
 let left=-9;
 function after(now){
  if(!kit||busy)return false;const age=now-left;
  if(age<1.4){lighting.studio();lighting.cinema({grade:GRADE});compose(AT.menu+.2+age);present(kit.scene,eye);return true}
  for(const x of kit.trash)x.dispose();kit=null;jobs=[];renderer.renderLists.dispose();return false;
 }
 function advance(now){
  const dt=clamp(now-last,0,.1);last=now;
  if(warm())return;
  if(t<0)t=0;
  if(!t&&!sounding){
   if(!asked)return;
   // Le son s'ouvre en une fraction de seconde ; au-delà, le film part sans lui.
   held+=dt;clock=reelSound.play();if(clock)sounding=true;else if(held<(ac?.state==='running'?4:1))return;
  }
  t+=dt;
  if(sounding){const heard=clock();if(heard<0)t=0;else if(abs(heard-t)>.06)t=heard}
 }
 function render(now){
  advance(now);front.style.cursor='none';
  if(t>=AT.menu+.12){leave();return true}
  lighting.studio();lighting.cinema({grade:GRADE});
  // Pendant la préparation, noir et titre : un appui dès cet instant est retenu.
  if(t<0||!kit){c.fillStyle='#000';c.fillRect(0,0,1600,900)}else{shot(t);push=compose(t);present(kit.scene,eye)}
  // L'étincelle laissée par la manette tient la place du Spark jusqu'à ce qu'il naisse.
  if(t<.8)ember(800,450,emberSize*(1+(t>0?0:.08*sin(now*3))),1-sm(.38,.75,max(t,0)));
  // Clignotement franc, comme un écran titre de console ; fixe quand les flashs sont réduits.
  if(!known&&t<.3&&(!cfg.flash||(asked?now*9%1<.6:now*.95%1<.68))){c.globalAlpha=Math.min(1,1-t/.3);pressStart(800,640);c.globalAlpha=1}
  if(t>=AT.menu){
   // Le logo du menu prend la place exacte du volume ; la suite se joue dans homeMenu (ui.js).
   c.globalAlpha=(t-AT.menu)/.12;drawLogo(800,450,logoScale);c.globalAlpha=1;
  }
  return true;
 }
 return {AT,begin,warm,again,wake,render,press,after,logoScale,get on(){return on},get t(){return t},kick:()=>push,
  // Pour les captures et les tests : une image précise, sans horloge.
  still(at){while(jobs.length)jobs.shift()();lighting.studio();lighting.cinema({grade:GRADE});shot(at);push=compose(at);present(kit.scene,eye)}};
})();
