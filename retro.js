'use strict';
// Rendu rétro : la scène 3D est rendue en basse définition (sommets aimantés à la grille de pixels), ses couleurs sont
// réduites avec un tramage ordonné, puis l'image est agrandie et passe dans un téléviseur cathodique simulé.
// Passe 1 (définition interne) : couleurs + tramage. Passe 2 (définition de l'écran) : agrandissement + CRT + interface.
const retro=(()=>{
 const T=THREE,KEY='hors-cadre-gfx';
 const RES=[[320,240],[426,240],[512,384],[640,480],[854,480],[0,0]];
 // Chaque réglage : clé, libellé, groupe (g = graphismes, c = CRT), puis liste de choix ou [min, max, pas].
 const FIELDS=[
  ['res','gfx.internal_resolution','g',['320 × 240','426 × 240','512 × 384','640 × 480','854 × 480','gfx.native']],
  ['scale','gfx.render_scale','g',[50,100,10],'%'],
  ['pixel','gfx.pixelation','g',['gfx.soft','gfx.sharp']],
  ['snap','gfx.vertex_wobble','g',[0,10,1]],
  ['texture','gfx.texture_filtering','g',['gfx.pixelated','gfx.smooth']],
  ['depth','gfx.color_depth','g',['RGB555','RGB565','gfx.retro_palette','gfx.modern']],
  ['dither','gfx.bayer_4_4_dithering','g',[0,10,1]],
  ['fog','gfx.distance_fog','g',[0,10,1]],
  ['shadow','gfx.shadows','g',['gfx.shadows_off','gfx.round','gfx.polygonal']],
  ['light','gfx.light_intensity','g',[50,150,10],'%'],
  ['quality','gfx.lighting','g',['RETRO','CLASSIC','ENHANCED','ULTRA']],
  ['beam','gfx.light_effects','g',[0,10,1]],
  ['crt','gfx.crt_filter','c',['menu.off','menu.on']],
  ['power','gfx.crt_intensity','c',[0,10,1]],
  ['scan','gfx.scanlines','c',[0,10,1]],
  ['sharp','gfx.scanline_sharpness','c',[0,10,1]],
  ['mask','gfx.phosphor_mask','c',['gfx.aperture_grille','gfx.shadow_mask','gfx.slot_mask']],
  ['maskPower','gfx.mask_strength','c',[0,10,1]],
  ['curve','gfx.screen_curvature','c',[0,10,1]],
  ['corner','gfx.rounded_corners','c',[0,10,1]],
  ['chroma','gfx.chromatic_aberration','c',[0,10,1]],
  ['bleed','gfx.color_bleed','c',[0,10,1]],
  ['noise','gfx.analog_noise','c',[0,10,1]],
  ['wobble','gfx.analog_distortion','c',[0,10,1]],
  ['glow','gfx.phosphor_glow','c',[0,10,1]],
  ['vignette','gfx.vignette','c',[0,10,1]],
  ['bright','gfx.brightness','c',[50,150,5],'%'],
  ['contrast','gfx.contrast','c',[50,150,5],'%'],
  ['sat','gfx.saturation','c',[0,200,10],'%'],
  ['persist','gfx.ghosting','c',[0,10,1]],
  ['ui','gfx.crt_on_menus_hud','c',['menu.off','menu.on']]
 ];
 const crtOff={crt:0,power:0,scan:0,sharp:5,mask:0,maskPower:0,curve:0,corner:0,chroma:0,bleed:0,noise:0,wobble:0,glow:0,vignette:0,bright:100,contrast:100,sat:100,persist:0,ui:0};
 // Les noms décrivent une direction artistique de chaque époque.
 const PRESETS=[
  ['RAW POLYGON',{res:5,scale:100,pixel:1,snap:0,texture:1,depth:3,dither:0,fog:0,shadow:1,light:100,...crtOff}],
  ['PS1 CLASSIC',{res:0,scale:100,pixel:1,snap:6,texture:0,depth:0,dither:7,fog:3,shadow:2,light:100,crt:1,power:7,scan:6,sharp:4,mask:1,maskPower:4,curve:4,corner:4,chroma:3,bleed:5,noise:2,wobble:0,glow:3,vignette:5,bright:105,contrast:105,sat:100,persist:0,ui:0}],
  ['N64 ERA',{res:0,scale:100,pixel:0,snap:1,texture:1,depth:0,dither:3,fog:6,shadow:1,light:110,crt:1,power:4,scan:3,sharp:3,mask:0,maskPower:2,curve:2,corner:3,chroma:1,bleed:4,noise:1,wobble:0,glow:4,vignette:4,bright:105,contrast:100,sat:125,persist:0,ui:0}],
  ['DREAMCAST',{res:3,scale:100,pixel:1,snap:0,texture:0,depth:1,dither:2,fog:2,shadow:2,light:115,crt:1,power:4,scan:3,sharp:5,mask:0,maskPower:2,curve:2,corner:2,chroma:1,bleed:1,noise:1,wobble:0,glow:3,vignette:3,bright:105,contrast:110,sat:120,persist:0,ui:0}],
  ['GAMECUBE ERA',{res:4,scale:100,pixel:1,snap:0,texture:1,depth:3,dither:0,fog:3,shadow:1,light:110,crt:1,power:2,scan:2,sharp:6,mask:0,maskPower:1,curve:1,corner:2,chroma:1,bleed:1,noise:0,wobble:0,glow:2,vignette:3,bright:100,contrast:105,sat:110,persist:0,ui:0}],
  ['RETRO HYBRID',{res:4,scale:100,pixel:1,snap:1,texture:0,depth:1,dither:3,fog:3,shadow:2,light:100,crt:1,power:7,scan:5,sharp:5,mask:0,maskPower:3,curve:3,corner:3,chroma:2,bleed:3,noise:1,wobble:0,glow:3,vignette:4,bright:105,contrast:105,sat:110,persist:0,ui:0}]
 ];
 const DEFAULT=5;
 const fresh=()=>({preset:DEFAULT,quality:2,beam:10,...PRESETS[DEFAULT][1]});
 // Lecture validée : une valeur hors bornes ou d'un mauvais type reprend celle du préréglage par défaut.
 function read(){
  const out=fresh();let saved;
  try{saved=JSON.parse(localStorage.getItem(KEY))}catch{}
  if(!saved||typeof saved!=='object')return out;
  if(Number.isInteger(saved.preset)&&saved.preset>=0&&saved.preset<=PRESETS.length)out.preset=saved.preset;
  for(const [k,,,range] of FIELDS){
   const v=saved[k],ok=Array.isArray(range)&&typeof range[0]==='string'?Number.isInteger(v)&&v>=0&&v<range.length:Number.isFinite(v)&&v>=range[0]&&v<=range[1];
   if(ok)out[k]=v;
  }
  return out;
 }
 const S=read();
 const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};

 // Sommets aimantés : la position projetée est arrondie à la grille de pixels internes (amplitude réglable).
 // Toutes les matières standard de Three passent par project_vertex ; les shaders d'effets ne sont pas touchés.
 const grid={value:new T.Vector2(0,0)};
 T.Material.prototype.onBeforeCompile=function(shader){
  // fixe : un décor de l'histoire ne s'aimante pas. Deux faces voisines, découpées autrement, s'arrondiraient chacune de son côté et se traverseraient ; les corps, eux, gardent leur tremblement.
  if(this.fixe||!shader.vertexShader.includes('#include <project_vertex>'))return;
  shader.uniforms.retroGrid=grid;
  shader.vertexShader='uniform vec2 retroGrid;\n'+shader.vertexShader.replace('#include <project_vertex>',
   '#include <project_vertex>\n\tif(retroGrid.x>0.){vec2 g=gl_Position.xy/gl_Position.w;gl_Position.xy=floor(g*retroGrid+.5)/retroGrid*gl_Position.w;}');
 };

 // La scène est rendue en lumière linéaire (demi-flottants, sans bandes dans les ombres) ; la passe 1 la convertit en sRGB
 // avant de réduire les couleurs, comme le faisaient les consoles sur le signal affiché.
 const lowTarget=new T.WebGLRenderTarget(16,16,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true,stencilBuffer:true,type:T.HalfFloatType});
  // Profondeur lue par l'occlusion ambiante ; halo calculé au quart de la définition.
 lowTarget.depthTexture=new T.DepthTexture(16,16);lowTarget.depthTexture.format=T.DepthStencilFormat;lowTarget.depthTexture.type=T.UnsignedInt248Type; // avec le pochoir des corps (athletes.js)
 const bloomTargets=[0,1].map(()=>new T.WebGLRenderTarget(16,16,{depthBuffer:false,type:T.HalfFloatType}));
 const quantTarget=new T.WebGLRenderTarget(16,16,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});
 const trail=[0,1].map(()=>new T.WebGLRenderTarget(16,16,{depthBuffer:false}));
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),post=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
 post.add(quad);quad.frustumCulled=false;
 const vert='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 // Palette rétro de 32 teintes (violets et roses des références, peaux, primaires) pour le mode « Palette rétro ».
 const palette=['0d0a14','1b1530','2e2250','4a2f7a','6b3fa0','9a52c8','c77dff','f0b8ff','3b0f2a','6e1747','a8215e','e03a7a','ff7aa8','ffc2d6',
  '5a2a14','8a4a2a','c07a4f','f0b48a','ffe0c2','7a1010','d02a1a','ff6a2a','ffb42a','ffe66a','0e3a5a','1e6ab0','4ab0f0','9ee6ff','145a32','2fa45a','8ee07a','ffffff']
  .map(h=>new T.Color('#'+h));
 const quantize=new T.ShaderMaterial({vertexShader:vert,uniforms:{tScene:{value:lowTarget.texture},uRes:{value:new T.Vector2()},uDepth:{value:1},uDither:{value:0},uPal:{value:palette},
   tDepth:{value:lowTarget.depthTexture},tBloom:{value:bloomTargets[0].texture},uGrade:{value:0},uTone:{value:0},uExpo:{value:1},uBloom:{value:0},uLook:{value:new T.Vector4()},uAO:{value:0},uSteps:{value:4},uBlur:{value:0},uNet:{value:new T.Vector2()},uWarp:{value:[0,1,2].map(()=>new T.Vector4())},uCam:{value:new T.Vector4()}},
  fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D tScene;uniform vec2 uRes;uniform int uDepth;uniform float uDither;uniform vec3 uPal[32];
   uniform sampler2D tDepth,tBloom;uniform float uGrade,uExpo,uBloom,uAO,uBlur;uniform int uTone,uSteps;uniform vec2 uNet;uniform vec4 uLook,uCam,uWarp[3];
   #include <tonemapping_pars_fragment>
   // Neutre : rien ne bouge sous .8, puis les hautes lumières se tassent en douceur sans virer au gris.
   vec3 soft(vec3 c){float p=max(c.r,max(c.g,c.b));if(p<.8)return c;float q=1.-.04/(p-.6);c*=q/p;return mix(c,vec3(q),1.-1./(.15*(p-q)+1.));}
   float depthAt(vec2 u){float d=texture2D(tDepth,u).x;return uCam.z>.5?uCam.x*uCam.y/(uCam.y-d*(uCam.y-uCam.x)):mix(uCam.x,uCam.y,d);}
   // Mise au point d'une scène : uNet.x la distance nette, uNet.y la force. Rend le rayon du flou, en part de la hauteur.
   float trouble(float z){return min(.014,uNet.y*.014*abs(1.-uNet.x/z));}
   float b2(vec2 a){a=floor(a);return fract(dot(a,vec2(.5,a.y*.75)));}
   float bayer(vec2 a){return b2(.5*a)*.25+b2(a);}
   void main(){
    // Déformation locale autour d'un choc : z est le rayon (part de la largeur), w la force, négative pour aspirer.
    vec2 lens=vUv;for(int i=0;i<3;i++){vec4 k=uWarp[i];if(k.w!=0.){vec2 v=(vUv-k.xy)*vec2(1.,uRes.y/uRes.x);float r=length(v)/k.z;if(r<1.)lens-=(vUv-k.xy)*k.w*r*(1.-r)*(1.-r)*2.4;}}
    vec4 c=texture2D(tScene,lens);
    if(uGrade>.5){
     float z=depthAt(vUv);
     if(uBlur>0.&&z>45.)for(int i=1;i<=12;i++){float a=float(i)*2.4;vec2 u=vUv+vec2(cos(a),sin(a))*sqrt(float(i)/12.)*uBlur*8./uRes;c+=depthAt(u)>45.?texture2D(tScene,u):c/float(i);if(i==12)c/=13.;}
     // Un point net ne se laisse pas recouvrir par le flou derrière lui ; un premier plan flou, lui, déborde sur ce qui est net.
     float net=0.;
     if(uNet.y>0.){net=trouble(z);float n=1.;for(int i=1;i<=28;i++){float a=float(i)*2.4,r=.014*sqrt(float(i)/28.);vec2 u=vUv+vec2(cos(a)*uRes.y/uRes.x,sin(a))*r;float q=depthAt(u),t=trouble(q);if(q>z)t=min(t,net*2.);c+=mix(c/n,texture2D(tScene,u),smoothstep(r-.001,r+.001,t));n++;}c/=n;}
     // Occlusion : un point plus enfoncé que la moyenne de deux voisins opposés est dans un creux. Le fond, trop loin, ne compte pas.
     if(uAO>0.&&net<.002&&z<uCam.y*.9){
      float o=0.,lim=uCam.z>.5?.34:.9,high=uCam.z>.5?uCam.w*z:uCam.w;
      for(int i=0;i<8;i++){if(i>=uSteps)break;float a=float(i)*3.1416/float(uSteps),r=(.1+.32*fract(float(i)*.618))/high;vec2 v=vec2(cos(a)*uRes.y/uRes.x,sin(a))*r;float p=z-depthAt(vUv+v),q=z-depthAt(vUv-v);if(abs(p)<lim&&abs(q)<lim)o+=clamp((p+q)*3.-.03,0.,1.);}
      c.rgb*=1.-min(.75,uAO*o/float(uSteps)*1.6)*(1.-smoothstep(37.,40.,uCam.z>.5?0.:z))*(1.-smoothstep(.8,1.3,max(c.r,max(c.g,c.b))));
     }
     c.rgb=(c.rgb+texture2D(tBloom,vUv).rgb*uBloom)*uExpo;
     c.rgb=uTone==1?ACESFilmicToneMapping(c.rgb):uTone==2?AgXToneMapping(c.rgb):uTone==3?soft(c.rgb):c.rgb;
    }
    c.rgb=mix(c.rgb*12.92,1.055*pow(max(c.rgb,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),c.rgb));
    if(uGrade>.5){
     c.rgb*=vec3(1.+.12*uLook.z,1.+.015*uLook.z,1.-.12*uLook.z);c.rgb=(c.rgb-.42*c.a)*uLook.x+.42*c.a;
     c.rgb=mix(vec3(dot(c.rgb,vec3(.299,.587,.114))),c.rgb,uLook.y);vec2 v=vUv-.5;c.rgb=max(c.rgb,0.)*(1.-uLook.w*smoothstep(.15,.55,dot(v,v)));
    }
    float d=bayer(floor(vUv*uRes))-.5;
    if(uDepth==2){
     vec3 q=c.rgb+d*uDither*.14,best=uPal[0];float bd=1e9;
     for(int i=0;i<32;i++){vec3 e=(q-uPal[i])*vec3(.8,1.,.6);float k=dot(e,e);if(k<bd){bd=k;best=uPal[i];}}
     c.rgb=best;
    }else if(uDepth<2){
     vec3 l=uDepth==0?vec3(31.):vec3(31.,63.,31.);
     c.rgb=floor(clamp(c.rgb+d*uDither*1.4/l,0.,1.)*l+.5)/l;
    }else c.rgb=clamp(c.rgb+d*uDither/64.,0.,1.);
    gl_FragColor=c;
   }`,depthTest:false,depthWrite:false});
 // Halo : ce qui dépasse le blanc (énergie, reflets, projecteurs), réduit au quart puis flouté.
 const bright=new T.ShaderMaterial({vertexShader:vert,uniforms:{map:{value:null},px:{value:new T.Vector2()},cut:{value:1}},depthTest:false,depthWrite:false,
  fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D map;uniform vec2 px;uniform float cut;
   vec4 hot(vec2 u){vec4 c=min(max(texture2D(map,u),0.),vec4(6.));return c*smoothstep(1.05,2.1,max(c.r,max(c.g,c.b)));}
   void main(){vec4 s=vec4(0.);if(cut>.5){s=hot(vUv+px)+hot(vUv-px)+hot(vUv+px*vec2(1.,-1.))+hot(vUv-px*vec2(1.,-1.));gl_FragColor=s*.25;return;}
    s=texture2D(map,vUv)*.196;s+=(texture2D(map,vUv+px*1.41)+texture2D(map,vUv-px*1.41))*.297;s+=(texture2D(map,vUv+px*3.29)+texture2D(map,vUv-px*3.29))*.0945;s+=(texture2D(map,vUv+px*5.18)+texture2D(map,vUv-px*5.18))*.0104;gl_FragColor=s;}`});
 // L'interface est lue telle qu'affichée (valeurs sRGB), comme l'image de la passe 1.
 const ui=new T.CanvasTexture(front);ui.minFilter=ui.magFilter=T.LinearFilter;ui.generateMipmaps=false;
 // Décor imprimé de certains écrans (sélection, résultats) : le CRT étant opaque, il passe dans le même téléviseur.
 const back=new T.CanvasTexture(document.getElementById('back'));back.minFilter=back.magFilter=T.LinearFilter;back.generateMipmaps=false;
 const crt=new T.ShaderMaterial({vertexShader:vert,uniforms:{
   tQuant:{value:quantTarget.texture},tPrev:{value:trail[0].texture},tUI:{value:ui},tBack:{value:back},uBack:{value:0},uRes:{value:new T.Vector2()},uOut:{value:new T.Vector2()},uTime:{value:0},
   uPixel:{value:1},uOn:{value:1},uScan:{value:0},uSharp:{value:0},uMask:{value:0},uMaskType:{value:0},uCurve:{value:0},uCorner:{value:0},uChroma:{value:0},
   uBleed:{value:0},uNoise:{value:0},uWobble:{value:0},uGlow:{value:0},uVignette:{value:0},uBright:{value:1},uContrast:{value:1},uSat:{value:1},uPersist:{value:0},uUI:{value:0},uCut:{value:0}},
  fragmentShader:`precision highp float;varying vec2 vUv;uniform sampler2D tQuant,tPrev,tUI,tBack;uniform float uBack;uniform vec2 uRes,uOut;uniform float uTime,uPixel,uOn,uScan,uSharp,uMask,uMaskType,
   uCurve,uCorner,uChroma,uBleed,uNoise,uWobble,uGlow,uVignette,uBright,uContrast,uSat,uPersist,uUI,uCut;
   vec2 warp(vec2 uv){vec2 c=uv*2.-1.;c*=1.+uCurve*.018*c.yx*c.yx;return c*.5+.5;}
   vec4 pix(vec2 uv){vec2 p=uv*uRes;return texture2D(tQuant,uPixel>.5?(floor(p)+.5)/uRes:uv);}
   float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
   float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   void main(){
    // Comparaison : à droite d'une ligne penchée, l'image avant le téléviseur.
    if(uCut>0.&&vUv.x*1600.>uCut+(vUv.y-.5)*200.){vec4 r=pix(vUv);if(uBack>.5)r.rgb=mix(texture2D(tBack,vUv).rgb,r.rgb,r.a);if(uUI>.5){vec4 u=texture2D(tUI,vUv);r.rgb=mix(r.rgb,u.rgb,u.a);}gl_FragColor=vec4(r.rgb,1.);return;}
    vec2 uv=warp(vUv);
    // Distorsion analogique : lignes très légèrement décalées, lentement.
    uv.x+=uWobble*.0012*sin(uv.y*uRes.y*.35+uTime*3.)*sin(uTime*.7+uv.y*7.);
    // Bord arrondi de la dalle : hors de l'écran, noir.
    vec2 e=min(uv,1.-uv)*uOut/uOut.y;float r=uCorner*.012,edge=0.;
    if(r>0.){vec2 q=max(vec2(r)-e,0.);edge=length(q)-r;}else edge=-min(e.x,e.y);
    if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.||edge>0.){gl_FragColor=vec4(0.,0.,0.,uOn);return;}
    vec2 px=1./uRes,off=(uv-.5)*dot(uv-.5,uv-.5)*uChroma*.05;
    vec4 base=pix(uv);
    vec3 col=vec3(pix(uv+off).r,base.g,pix(uv-off).b);
    // Signal composite : la luminance reste nette, la couleur bave horizontalement.
    if(uBleed>0.){vec3 b=(pix(uv-vec2(px.x*1.5,0.)).rgb+col+pix(uv+vec2(px.x*1.5,0.)).rgb)/3.;col=mix(col,vec3(luma(col))+b-vec3(luma(b)),uBleed);}
    float a=base.a;
    if(uBack>.5){vec4 b=texture2D(tBack,uv);col=mix(b.rgb,col,a);a=max(a,b.a);}
    // Interface composée avant le filtre quand on le demande : le CRT s'applique alors à toute l'image.
    if(uUI>.5){vec4 u=texture2D(tUI,vec2(uv.x,uv.y));col=mix(col,u.rgb,u.a);a=max(a,u.a);}
    // Halo des phosphores : les hautes lumières débordent un peu sur leurs voisines.
    if(uGlow>0.){vec3 g=(pix(uv+vec2(px.x*2.,0.)).rgb+pix(uv-vec2(px.x*2.,0.)).rgb+pix(uv+vec2(0.,px.y*2.)).rgb+pix(uv-vec2(0.,px.y*2.)).rgb)*.25;col+=max(g-.55,0.)*uGlow;}
    float y=luma(col);
    if(uScan>0.){
     // Une ligne de balayage par ligne interne (une sur deux en définition native) ; un faisceau clair s'élargit.
     float lines=uRes.y>600.?uRes.y*.5:uRes.y,f=fract(uv.y*lines)-.5,w=(2.+uSharp*7.)*(1.-.45*y);
     col*=mix(1.,.62+.85*exp(-f*f*4.*w),uScan);
    }
    if(uMask>0.){
     vec2 s=gl_FragCoord.xy;float i=mod(floor(s.x),3.);
     if(uMaskType>.5&&uMaskType<1.5)i=mod(floor(s.x)+floor(s.y)*1.5,3.);
     vec3 m=vec3(i<.5?1.:.55,i>.5&&i<1.5?1.:.55,i>1.5?1.:.55);
     if(uMaskType>1.5&&mod(floor(s.y)+2.*mod(floor(s.x/3.),2.),4.)<1.)m*=.7;
     col*=mix(vec3(1.),m*1.35,uMask);
    }
    col=(col-.5)*uContrast+.5;col*=uBright;col=mix(vec3(luma(col)),col,uSat);
    if(uVignette>0.){vec2 v=uv*(1.-uv);col*=mix(1.,pow(clamp(v.x*v.y*15.,0.,1.),.22),uVignette);}
    if(uNoise>0.)col+=(hash(gl_FragCoord.xy+fract(uTime*7.31)*91.)-.5)*uNoise*.08;
    if(uPersist>0.)col=max(col,texture2D(tPrev,vUv).rgb*uPersist);
    gl_FragColor=vec4(clamp(col,0.,1.),max(a,uOn));
   }`,depthTest:false,depthWrite:false,transparent:true});
 const copy=new T.ShaderMaterial({vertexShader:vert,uniforms:{map:{value:null}},depthTest:false,depthWrite:false,
  fragmentShader:'precision highp float;varying vec2 vUv;uniform sampler2D map;void main(){gl_FragColor=texture2D(map,vUv);}'});
 let active=false,drawn=false,ping=0,frame=0,uiShown=null;

 function sizes(){
  const [w,h]=RES[S.res],k=S.scale/100;
  return w?[Math.max(64,Math.round(w*k)),Math.max(48,Math.round(h*k))]:[Math.round(surface.width*k),Math.round(surface.height*k)];
 }
 // Le rendu direct (RAW POLYGON à 100 %) évite toute passe : l'image est exactement celle d'avant.
 const bypass=()=>!S.crt&&S.res===5&&S.scale===100&&S.depth===3&&!S.dither&&!S.snap&&!S.quality;
 // Repère de l'affichage (1600 × 900). L'effet ne vit qu'une image : il est effacé après chaque rendu.
 const warp=list=>quantize.uniforms.uWarp.value.forEach((v,i)=>{const o=list[i];o?v.set(o[0]/1600,1-o[1]/900,o[2],o[3]):v.set(0,0,1,0)});
 function begin(){active=!bypass();drawn=false;api.backdrop=false;if(active){const [w,h]=sizes();if(lowTarget.width!==w||lowTarget.height!==h){lowTarget.setSize(w,h);quantTarget.setSize(w,h);for(const b of bloomTargets)b.setSize(w>>2,h>>2)}
  // En définition native, l'anticrénelage que donnait le rendu direct.
  const samples=S.res===5?4:0;if(lowTarget.samples!==samples){lowTarget.samples=samples;lowTarget.dispose()}}}
 // Réglages d'image du profil d'éclairage en cours. Rien en RETRO.
 function grade(w,h){
  const u=quantize.uniforms,P=lighting.grade;u.uGrade.value=S.quality?1:0;if(!S.quality)return;
  const fine=S.quality>1,ink=lighting.inked;u.uTone.value=P.tone;u.uExpo.value=P.expo;u.uLook.value.set(P.contrast,P.sat,P.temp,P.vig);u.uBlur.value=ink?0:P.blur;
  u.uAO.value=fine&&!ink?P.ao:0;u.uSteps.value=S.quality>2?8:6;u.uBloom.value=fine&&!ink?P.bloom*lighting.glare*S.beam/10:0;if(!u.uBloom.value)return;
  const b=bright.uniforms,[one,two]=bloomTargets,W=one.width,H=one.height,pass=(from,to,x,y,cut)=>{b.map.value=from.texture;b.px.value.set(x,y);b.cut.value=cut;renderer.setRenderTarget(to);renderer.render(post,flat)};
  quad.material=bright;pass(lowTarget,one,1/w,1/h,1);for(let i=1;i<=(S.quality>2?3:2);i++){pass(one,two,i/W,0,0);pass(two,one,0,i/H,0)}
 }
 // Remplace renderer.render pour tout ce qui s'affiche à l'écran. Les captures (portraits) restent directes.
 function present(scene,camera){
  if(!active){grid.value.set(0,0);renderer.render(scene,camera);return}
  const [w,h]=[lowTarget.width,lowTarget.height],q=S.snap*.5;
  grid.value.set(q?w/(2*q):0,q?h/(2*q):0);
  const sc=renderer.getScissorTest(),box=new T.Vector4();
  renderer.setRenderTarget(lowTarget);
  if(!drawn){lowTarget.scissorTest=false;renderer.setRenderTarget(lowTarget);renderer.clear();drawn=true}
  if(sc){renderer.getScissor(box);const kx=w/surface.width,ky=h/surface.height;lowTarget.scissor.set(box.x*kx,box.y*ky,box.z*kx,box.w*ky);lowTarget.scissorTest=true;renderer.setRenderTarget(lowTarget)}
  renderer.render(scene,camera);
  const persp=!camera.isOrthographicCamera;quantize.uniforms.uCam.value.set(camera.near,camera.far,persp?1:0,persp?2*Math.tan(camera.fov*Math.PI/360):camera.top-camera.bottom);
  const net=camera.userData.net;quantize.uniforms.uNet.value.set(net?.d||0,net?.force||0);
  lowTarget.scissorTest=false;renderer.setRenderTarget(null);grid.value.set(0,0);
 }
 function end(t){
  const withUI=!!(S.crt&&S.ui);
  if(uiShown!==withUI){front.style.opacity=withUI?0:'';uiShown=withUI}
  if(!active)return;
  // Hors de draw() (atelier, captures), present() redevient un rendu direct.
  active=false;
  if(!drawn&&!withUI)return;
  if(withUI)surface.style.visibility='visible';
  if(!drawn){renderer.setRenderTarget(lowTarget);renderer.clear();}
  const [w,h]=[lowTarget.width,lowTarget.height],k=S.crt?S.power/10:0,u=crt.uniforms;
  quantize.uniforms.uRes.value.set(w,h);quantize.uniforms.uDepth.value=S.depth;quantize.uniforms.uDither.value=S.dither/10;
  grade(w,h);quad.material=quantize;renderer.setRenderTarget(quantTarget);renderer.render(post,flat);warp([]);
  if(withUI)ui.needsUpdate=true;
  const withBack=!!(S.crt&&api.backdrop);if(withBack)back.needsUpdate=true;u.uBack.value=withBack?1:0;
  u.uRes.value.set(w,h);u.uOut.value.set(surface.width,surface.height);u.uTime.value=t;u.uPixel.value=S.pixel;u.uOn.value=S.crt;
  u.uScan.value=k*S.scan/10;u.uSharp.value=S.sharp/10;u.uMask.value=k*S.maskPower/10;u.uMaskType.value=S.mask;u.uCurve.value=S.crt?S.curve:0;
  u.uCorner.value=S.crt?S.corner:0;u.uChroma.value=k*S.chroma/10;u.uBleed.value=k*S.bleed/10;u.uNoise.value=k*S.noise/10;u.uWobble.value=k*S.wobble;
  u.uGlow.value=k*S.glow/10*1.6*S.beam/10;u.uVignette.value=k*S.vignette/10;u.uBright.value=S.bright/100;u.uContrast.value=S.contrast/100;u.uSat.value=S.sat/100;
  u.uPersist.value=S.crt?S.persist/10*.6:0;u.uUI.value=withUI?1:0;u.uCut.value=S.crt?api.cut:0;
  // Zoom de KO : aberration, ondulation et halo poussés le temps du gel et de la libération (nuls avec « Flashs réduits »).
  if(typeof ko!=='undefined'&&screenId!=='replay'){const q=courtView.film.kick()||ko.kick();u.uChroma.value+=q.chroma;u.uWobble.value+=q.wobble;u.uGlow.value+=q.glow}
  if(typeof opening!=='undefined'&&opening.on){const q=opening.kick();u.uChroma.value+=q.chroma;u.uWobble.value+=q.wobble;u.uGlow.value+=q.glow}
  quad.material=crt;
  if(u.uPersist.value>0){
   // Rémanence : l'image précédente s'éteint lentement. Deux cibles en alternance, puis copie à l'écran.
   for(const r of trail)if(r.width!==surface.width||r.height!==surface.height)r.setSize(surface.width,surface.height);
   u.tPrev.value=trail[ping].texture;ping^=1;renderer.setRenderTarget(trail[ping]);renderer.render(post,flat);
   copy.uniforms.map.value=trail[ping].texture;quad.material=copy;renderer.setRenderTarget(null);renderer.render(post,flat);
  }else{renderer.setRenderTarget(null);renderer.render(post,flat)}
  frame++;
 }
 // Préparation d'un match : même cible, donc mêmes matières que le combat, sans rien afficher.
 const target=()=>bypass()?null:lowTarget;
 function hidden(fn){begin();try{fn()}finally{active=false}}
 // Position d'un clic dans l'image affichée → position dans l'interface d'origine (la courbure déplace l'image).
 function unwarp(x,y){
  if(!(S.crt&&S.ui&&S.curve))return [x,y];
  let cx=x*2-1,cy=y*2-1;const k=S.curve*.018;
  return [(cx*(1+k*cy*cy))*.5+.5,(cy*(1+k*cx*cx))*.5+.5];
 }
 // Réglages appliqués à la scène : filtrage des textures.
 function scene(){
  const filter=S.texture?T.LinearFilter:T.NearestFilter;
  world.traverse(o=>{const m=o.material;if(!m||!m.map||m.map===ui)return;
   // De près, le grain choisi (net ou lissé) ; de loin, une image peinte (loin, art.js) garde toujours ses tailles réduites, sinon ses pixels scintillent dès que la caméra bouge. Les sols des combats, vus de près et de biais, restent nets.
   if(m.map.magFilter!==filter){m.map.magFilter=filter;m.map.minFilter=m.map.loin||S.texture?T.LinearMipmapLinearFilter:filter;m.map.needsUpdate=true}});
 }
 function fog(color){
  // Brouillard coloré : la caméra est à 35 unités des combattants (jamais voilés), le panorama à 51 (voilé de 25 % à 83 %).
  if(!S.fog){world.fog=null;return}
  if(!world.fog)world.fog=new T.Fog(color,36,60);
  // Sans couleur, la brume recule à l'infini : l'enlever ferait recompiler toutes les matières.
  if(!color){world.fog.near=1e8;world.fog.far=1e9;return}
  world.fog.color.set(color);world.fog.near=36;world.fog.far=36+180/S.fog;
 }
 function set(key,value){
  S[key]=value;
  if(key==='preset'){if(value<PRESETS.length)Object.assign(S,PRESETS[value][1])}
  // Le niveau d'éclairage est indépendant des préréglages d'époque.
  else if(key==='quality')lighting.refresh();
  else if(key==='beam');
  else S.preset=PRESETS.length;
  store();scene();
 }
 // Plusieurs réglages d'un coup. Le nom affiché redevient celui d'un préréglage dès que tout y correspond. keep faux : essai, rien n'est enregistré.
 function apply(values,keep=true){
  const old=S.quality;Object.assign(S,values);if(S.quality!==old)lighting.refresh();
  const n=PRESETS.findIndex(([,p])=>Object.keys(p).every(k=>p[k]===S[k]));S.preset=n<0?PRESETS.length:n;if(keep)store();scene();
 }
 function reset(){Object.assign(S,fresh());lighting.refresh();store();scene()}
 const api={S,FIELDS,PRESETS,begin,present,end,target,hidden,warp,unwarp,scene,fog,set,apply,reset,backdrop:false,cut:0,get frames(){return frame}};
 return api;
})();
const present=retro.present;
