'use strict';
// HISTOIRE, LES MATIÈRES. Dix-huit petites textures (64 × 64) peintes au chargement et rangées dans une seule image à étages. Elles ne portent pas de couleur :
// elles nuancent celle de la facette, comme un lavis. Une matière se déduit de la couleur, ou se nomme avec Moule.en('tuile',…).
const matieres=(()=>{
 const N=64,{sin,cos,PI,floor,min,max,abs,hypot}=Math,mix=(a,b,k)=>a+(b-a)*k,h=(x,y,s=0)=>{const v=sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-floor(v)};
 // Bruit doux qui se raccorde : p et q cellules par côté.
 const br=(x,y,p,q,s)=>{const u=x/N*p,v=y/N*q,i=floor(u),j=floor(v),a=u-i,b=v-j,k=a*a*(3-2*a),l=b*b*(3-2*b),g=(i,j)=>h((i+p)%p,(j+q)%q,s);return mix(mix(g(i,j),g(i+1,j),k),mix(g(i,j+1),g(i+1,j+1),k),l)-.5};
 // Touches de pinceau raccordées : n coups de longueur L, penchés, clairs ou sombres.
 const touches=(n,L,l,force,s,pente=0)=>{const d=new Float32Array(N*N);for(let i=0;i<n;i++){const x=h(i,1,s)*N,y=h(i,2,s)*N,k=(h(i,3,s)-.42)*force,a=(h(i,4,s)-.5)*pente,m=L*(.6+.8*h(i,5,s));for(let t=0;t<m;t++)for(let w=0;w<l;w++){const X=(floor(x+t*sin(a)+w)+N)%N,Y=(floor(y+t*cos(a))+N)%N;d[Y*N+X]=k*(1-.5*t/m)}}return (x,y)=>d[y*N+x]};
 const pre=touches(520,7,2,.42,3,1.4),brins=touches(260,4,1,.4,9,1.2),feuil=touches(430,5,4,.44,5,3),gravier=touches(60,3,3,.34,7,3);
 const case_=(x,y,p,q,dec=0)=>{const r=floor(y/N*q),u=x/N*p+(r%2?dec:0),c=floor(u);return [u-c,y/N*q-r,(c+p)%p,r]};
 // [nom, mètres par motif, peinture (x,y) → clarté autour de 0, suit la longueur de la pièce]
 const L=[
  ['lisse',2,(x,y)=>.05*br(x,y,5,5,1)],
  ['bois',1.5,(x,y)=>{const t=br(x,y,3,3,4)*9,n=hypot((x-40)/9,(y-22)/3.4);return .26*br(x,y+t,2,26,2)+.16*br(x,y+t,4,13,3)-(n<1?.2*(1-n):0)},1],
  ['crepi',2.6,(x,y)=>.11*br(x,y,4,4,5)+.08*br(x,y,22,22,6)-(br(x,y,9,30,8)>.36?.05:0)],
  ['tuile',1.05,(x,y)=>{const [u,v,c,r]=case_(x,y,4,3,.5),e=v-.16*(1-4*(u-.5)**2);return -.17+.34*sin(PI*u)+(e<.1?-.36:e<.2?.14:0)+.16*(h(c,r,3)-.5)}],
  ['brique',1.5,(x,y)=>{const [u,v,c,r]=case_(x,y,4,8,.5);return u<.07||v<.13?.24:-.06+.26*(h(c,r,1)-.5)+(v<.26?.07:0)+.1*br(x,y,20,20,4)}],
  ['beton',2.4,(x,y)=>.14*br(x,y,4,4,3)+.09*br(x,y,26,26,4)-(h(x,y,5)>.985?.16:0)],
  ['asphalte',1.7,(x,y)=>.18*(h(x>>1,y>>1,2)-.5)+.16*br(x,y,5,5,7)+(h(x,y,9)>.985?.28:0)],
  ['dalle',1.9,(x,y)=>.2*br(x,y,5,5,8)+.1*br(x,y,18,18,1)-(abs(br(x,y,6,6,3))<.012?.13:0)+gravier(x,y)*.4],
  ['sable',2.2,(x,y)=>.09*sin(y/N*PI*2*6+br(x,y,4,4,2)*9)+.1*(h(x>>1,y>>1,6)-.5)+.08*br(x,y,3,3,4)],
  ['tissu',.55,(x,y)=>.1*(((x>>1)+(y>>1))%2-.5)+(y%4<1?-.07:0)+.12*br(x,y,3,3,2)],
  ['metal',1.6,(x,y)=>.08*br(x,y,2,30,3)+.06*br(x,y,3,3,5)+(y<1?-.14:y<2?.1:0),1],
  ['herbe',2.5,(x,y)=>pre(x,y)+.16*br(x,y,3,3,2)+brins(x,y)*.5],
  ['feuille',1.5,(x,y)=>feuil(x,y)+.12*br(x,y,4,4,1)],
  ['ecorce',1,(x,y)=>.42*br(x,y+br(x,y,5,5,1)*5,3,17,2)-(abs(br(x,y,3,12,6))<.03?.2:0),1],
  ['roche',2.8,(x,y)=>.3*br(x,y+br(x,y,3,3,2)*12,3,9,1)+.16*br(x,y,14,14,5)-(abs(br(x,y,5,7,4))<.02?.22:0)],
  ['carreau',1.2,(x,y)=>{const [u,v,c,r]=case_(x,y,2,2),e=min(u,v,1-u,1-v);return e<.035?-.26:(u<.08||v<.08?.1:0)+.07*(h(c,r,2)-.5)+.05*br(x,y,8,8,3)}],
  ['terre',2.1,(x,y)=>.24*br(x,y,5,5,6)+gravier(x,y)*.8+.08*(h(x>>1,y>>1,3)-.5)],
  // Papier peint : rayures larges et une petite étincelle à quatre branches, l'emblème du monde, semée en quinconce.
  ['papier',1.3,(x,y)=>{const [u,v]=case_(x,y,2,2,.5),a=abs(u-.5),b=abs(v-.5),s=a*b<.0022&&a+b<.24;return (floor(x/16)%2?.028:-.028)+(s?-.13:0)+.03*br(x,y,14,14,2)}]
 ];
 // Matières peintes (assets/, 256 × 256) : [mètres par motif, sens]. Elles remplacent le lavis du même nom dès qu'elles sont décodées ; mousse, gravier et tatami n'existent que peints.
 const peintes={herbe:[2.3],terre:[2.6],sable:[2.4],roche:[2.6],ecorce:[1.5,1],feuille:[1.7],mousse:[2.4],gravier:[1.6],beton:[2.8],asphalte:[2.2],dalle:[2.6],metal:[1.8],brique:[1.4],crepi:[2.4],tuile:[1.5],bois:[1.3],carreau:[2.2],tatami:[1.3],papier:[1.7],tissu:[.42]};
 if(art.a('matieres')){for(const n in peintes){const l=L.find(l=>l[0]===n);l?l[1]=peintes[n][0]:L.push([n,peintes[n][0],()=>0])}}
 const data=new Uint8Array(N*N*4*L.length),rang={},taille=L.map(l=>1/l[1]),long=L.map(l=>!!l[3]);
 L.forEach(([nom,,fn],n)=>{rang[nom]=n;let m=0;const v=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)m+=v[y*N+x]=fn(x,y);m/=N*N;
  // Centrée : vue de loin, une matière rend exactement la couleur d'origine. Le creux tire vers le froid, le relief vers le chaud.
  for(let i=0;i<N*N;i++){const q=v[i]-m;for(let c=0;c<3;c++)data[(n*N*N+i)*4+c]=max(0,min(255,128*(1+q*(1+[.12,0,-.16][c]*Math.sign(q)))));data[(n*N*N+i)*4+3]=255}});
 const tex=new THREE.DataArrayTexture(data,N,N,L.length);Object.assign(tex,{format:THREE.RGBAFormat,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,magFilter:THREE.LinearFilter,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,anisotropy:8,needsUpdate:true});
 // Les matières peintes prennent la place des lavis à la première compilation : une image à étages de 256 × 256.
 let demande=false;
 const peindre=()=>{if(demande||!art.a('matieres'))return;demande=true;art.image('matieres').then(i=>{if(!i)return;
  const M=256,noms=art.D.matieres.noms,c=document.createElement('canvas');c.width=M;c.height=M*noms.length;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const px=g.getImageData(0,0,M,c.height).data,out=new Uint8Array(M*M*4*L.length);
  L.forEach(([nom],n)=>{const k=noms.indexOf(nom),tourne=peintes[nom]?.[1];for(let y=0;y<M;y++)for(let x=0;x<M;x++){const o=((n*M+y)*M+x)*4,a=tourne?y:x,b=tourne?x:M-1-y,q=k<0?((n*N+(y>>2))*N+(x>>2))*4:((k*M+b)*M+a)*4,S=k<0?data:px;out[o]=S[q];out[o+1]=S[q+1];out[o+2]=S[q+2];out[o+3]=255}});
  tex.dispose();tex.image={data:out,width:M,height:M,depth:L.length};tex.needsUpdate=true})};
 // Matière d'une couleur : les bruns clairs sont du bois, les crèmes du crépi, les gris du béton ou du métal, les verts de l'herbe.
 const deduire=(r,g,b)=>{const M=max(r,g,b),m=min(r,g,b),s=M?(M-m)/M:0,H=M===m?0:M===r?((g-b)/(M-m)+6)%6*60:M===g?(b-r)/(M-m)*60+120:(r-g)/(M-m)*60+240;
  if(H>=14&&H<=41&&s>.4&&s<.82&&M<.9&&M>.24)return rang.bois;if(s<.36&&M>.62&&H>20&&H<56&&s>.04)return rang.crepi;if(s<.24&&M>.28&&M<.9)return H>190&&H<260&&s>.06?rang.metal:rang.beton;if(H>70&&H<165&&s>.4)return rang.feuille;return 0};
 // Une couche de surface avance vers l'œil d'un cinq-millième de sa distance, sans bouger à l'écran : deux faces posées l'une sur l'autre ont toujours la même gagnante, de près comme de loin.
 const couche=n=>`{float cz=mvPosition.z*(1.-${n}*.0002);if(projectionMatrix[3][3]==0.)gl_Position.z=(projectionMatrix[2][2]*cz+projectionMatrix[3][2])*gl_Position.w/-cz;else gl_Position.z-=${n}*.00004;}`;
 // Pose la matière sur un matériau de la région.
 const uMat={value:tex};
 const habiller=m=>{const was=m.onBeforeCompile;m.onBeforeCompile=function(s,r){was.call(this,s,r);peindre();s.uniforms.uMat=uMat;
  // grain : repère de la matière (x,y), puis son rang plus la couche de surface en seizièmes (monde.js, SURFACE_LAYERS).
  s.vertexShader='attribute vec3 grain;varying vec3 vGr;\n'+s.vertexShader.replace('#include <begin_vertex>','vGr=grain;\n#include <begin_vertex>').replace('#include <project_vertex>','#include <project_vertex>\n'+couche('min(floor(fract(grain.z)*16.+.5),7.-6.*step(6.5,fract(grain.z)*16.))'));
  s.fragmentShader='uniform sampler2DArray uMat;varying vec3 vGr;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 grn=2.*texture(uMat,vec3(vGr.xy,floor(vGr.z+.5))).rgb;if(vGr.z>.43&&vGr.z<.45)grn=mix(vec3(1.),vGr.xyy,smoothstep(.05,.16,length(fwidth(vViewPosition))));diffuseColor.rgb*=grn;')}};
 return {rang,taille,long,deduire,habiller,couche,tex,uMat};
})();
