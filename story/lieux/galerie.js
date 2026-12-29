'use strict';
// HISTOIRE, LA GALERIE DES CHAMPIONS. Une longue salle de Seichō : vingt-quatre portraits, une toile encore voilée, et au fond celui que personne ne regarde dans les yeux.
const galerie=(()=>{
 const {F,salle,dedans}=interieurs,{shade,noise,lieu}=monde,{sin,cos,PI,floor}=Math,S=-PI/2,N=PI/2;
 const OR=0xc8942e,NU=0x26346a,CR=0xf6ecd8,PEAUX=[0xf4cfa8,0xe0a878,0xa86a40,0x6a4028,0xf8dcc0],CHEV=[0x20242e,0x5a3420,0xd8a040,0xb84a2a,0xe8e4dc,0x3a5ac8],TENUES=[0xe8502e,0x2f6ad0,0x3a9a5a,0xffc23a,0x8a4ac0,0x28a8a0,0xf07a9a];
 // Un champion d'avant : cadre doré, fond de couleur, épaules, visage à facettes. Chacun a sa coiffure et sa discipline à la boutonnière.
 function portrait(b,x,y,z,n,k=1){
  b.at(x,y,z,0,()=>{const w=1.02*k,h=1.32*k,t=TENUES[n%7],f=TENUES[(n*3+2)%7],p=PEAUX[floor(noise(n*3.1)*5)],c=CHEV[floor(noise(n*5.7)*6)];
   b.box(0,0,0,w+.18,h+.18,.07,OR);b.box(0,.09,.045,w,h,.02,shade(f,.5));b.box(0,.1,.06,w-.08,h*.32,.02,shade(f,.72));b.at(0,.1,.07,0,()=>{b.box(0,0,.02,w*.62,h*.3,.06,t);b.box(0,h*.27,.03,w*.16,h*.1,.05,shade(p,.85));b.blob(0,h*.52,.05,w*.19,h*.2,.07,p,n,.04);b.blob(0,h*.62,.03,w*.22,h*.15,.075,c,n+3,.12);if(n%3===0)b.box(w*.18,h*.42,.02,w*.1,h*.32,.05,c);if(n%4===1)b.box(0,h*.6,.1,w*.4,h*.05,.02,t);b.etoile(w*.16,h*.2,.07,.05*k,0xffe08a,.02)})});
 }
 // La porte, vue du hall : deux battants entrouverts et la lumière chaude de derrière.
 function seuil(k){
  const b=k.b;b.box(-6.2,0,-10.9,3,3,.24,shade(OR,.75));b.lum(()=>b.box(-6.2,0,-10.78,2.4,2.7,.06,0xffdca0));for(const s of [-1,1])b.at(-6.2+s*1.2,0,-10.72,-s*.55,()=>{b.box(-s*.56,0,0,1.12,2.66,.09,NU);b.box(-s*.56,.3,.05,.8,2,.03,shade(NU,1.4));b.box(-s*.98,1.2,.09,.08,.36,.08,OR)});
  b.at(-6.2,3.24,-10.74,0,()=>b.etoile(0,0,.02,.34,0xffd24a,.05));for(const s of [-1,1])k.solid(-6.2+s*1.45,-10.6,.5,.7,2.6,0,{clear:1});k.spot({x:-6.2,z:-10.3,r:.8,vers:['galerie',0,3.4,N],porte:1});
 }
 lieu('galerie',dedans('foyer',{pas:'bois',sol:()=>0,cam:{dist:11,pitch:.34,yaw:0,fov:44,haut:1.5,bx0:-8,bx1:8,bz0:-2.4,bz1:1.4},morceaux:[{x:0,z:0,r:24,make(k){const b=k.b;
  salle(k,-13,-6.4,13,4.8,5,{mur:0xe8dcc8,bas:0x5a3424,sol:[0x9a6238,0x8e5832,0xa46a3e],plinthe:1.1});
  // Le tapis mène à lui.
  F.tapis(b,0,-.6,4.2,9.4,0x8a2430,0xd8a84a);b.box(0,3.9,-6.2,26,.12,.3,0x5a3424);
  // Genji Tendo, neuvième édition. Plus grand que nature : on lève la tête.
  b.box(0,1.1,-6.24,4.1,3.7,.16,OR);b.box(0,1.24,-6.15,3.82,3.42,.05,0x14182a);if(art.zone('portrait-genji'))F.affiche(b,0,1.26,-6.12,3.74,3.38,'portrait-genji');else portrait(b,0,1.3,-6.12,8,2.2);
  b.box(0,.62,-6.1,1.9,.34,.08,OR);b.box(0,.67,-6.05,1.74,.24,.03,0x2a1c14);for(const s of [-1,1]){b.cyl(s*2.6,0,-5.7,.12,.16,1.1,8,OR);b.lum(()=>b.blob(s*2.6,1.3,-5.7,.16,.22,.16,0xffd890,s,.1))}b.bar([-2.6,.92,-5.6],[2.6,.92,-5.6],.05,0x8a2430);k.solid(0,-5.9,5.4,.8,1.2,0,{clear:1});
  // Les autres éditions, de part et d'autre, par rangées de trois.
  let n=0;for(let i=0;i<24;i++){if(i===8)continue;const c=n%12,s=n<12?-1:1;portrait(b,s*(3.7+(c%4)*1.55)+(s>0?0:0),[1.24,2.76][c>7?1:c>3?1:0]+(c>7?1.36:0)*0,-6.22,i+1,.9);n++;if(c===7)n+=4}
  // La vingt-cinquième toile, encore sous son drap.
  b.box(10.6,.95,-6.2,1.9,2.4,.1,OR);b.quad([9.6,.8,-6.1],[11.6,.8,-6.1],[11.7,3.5,-6.1],[9.5,3.5,-6.1],0xf0ead8,1,.86);for(let i=0;i<5;i++)b.bar([9.8+i*.42,.8,-6.07],[9.7+i*.46,3.45,-6.07],.03,0xd8d0ba);
  // Vitrines : la coupe de chaque époque, un gant, une corde usée, une chaussure.
  for(const [x,o] of [[-9.4,0],[-5.6,1],[5.6,2],[9.4,3]]){b.box(x,0,.6,1.9,.95,1,0x5a3424);b.box(x,.95,.6,1.8,.06,.92,0x8a2430);b.at(x,1.01,.6,0,()=>{if(o===0){b.cyl(0,0,0,.2,.12,.1,8,OR);b.cyl(0,.1,0,.07,.24,.34,9,0xffc832)}else if(o===1){b.blob(-.1,.14,0,.24,.15,.2,0xc8402a,2,.1);b.blob(.14,.1,.06,.12,.1,.12,0xc8402a,3,.1)}else if(o===2){for(let i=0;i<9;i++)b.bar([.32*cos(i*.8),.04+.02*(i%3),.32*sin(i*.8)*.7],[.32*cos(i*.8+.8),.04+.02*((i+1)%3),.32*sin(i*.8+.8)*.7],.05,0xd8c08a)}else{b.box(0,.05,0,.52,.12,.2,0xf4f0e4);b.box(-.12,.15,0,.26,.14,.18,0x2f6ad0)}});b.lum(()=>{for(const s of [-1,1])b.box(x+s*.9,1.01,.6,.03,.6,.92,0xcfe8f4);b.box(x,1.6,.6,1.84,.03,.94,0xdff2fa)});k.solid(x,.6,1.9,1,1.6,0,{clear:1})}
  // Les anciennes promotions, au mur de gauche ; les journaux, à droite.
  for(let i=0;i<4;i++)b.at(-12.8,1.3+(i%2)*1.1,-4.6+i*1.7,N,()=>{b.box(0,0,0,1.4,.92,.05,0x5a3424);b.box(0,.06,.03,1.26,.78,.02,[0xd8c49a,0xc8d4d8,0xe8d8b0,0xd0c8b8][i]);for(let j=0;j<9;j++){b.box(-.5+(j%5)*.25,.12+(j>4?.26:0),.05,.13,.22,.02,NU);b.blob(-.5+(j%5)*.25,.4+(j>4?.26:0),.06,.055,.065,.03,PEAUX[(i+j)%5],j,.05)}});
  b.at(12.8,0,-2.6,S,()=>{b.box(0,1,0,2.6,1.7,.06,0xc8a070);F.affiche(b,-1.9,1.1,.02,.72,1.58,'affiche-legende',.02);for(const [x,y,w,h,q] of [[-.8,1.3,.8,1.1,.05],[.1,1.2,.72,.96,-.06],[.86,1.5,.62,.84,.03]]){b.box(x,y,.05,w,h,.02,CR);b.box(x,y+h*.42,.07,w*.8,h*.4,.01,TENUES[floor(x*3+5)%7]);for(let j=0;j<4;j++)b.box(x,y+.06+j*.09,.07,w*.78,.03,.01,0x8a8478)}});
  F.plante(k,-12,3.6,1.2);F.plante(k,12,3.6,1.2);for(const x of [-3,3]){b.box(x,0,2.8,2.2,.44,.6,0x8a2430);b.box(x,.44,2.8,2.2,.06,.6,shade(0x8a2430,1.2));k.solid(x,2.8,2.2,.6,.5,0,{clear:1})}
  F.sortie(k,0,4.74,2,['ecole',-6.2,-9.2,S]);
  k.spot({x:-7,z:-5.4,r:1.6,y:2.2,lire:'gal_mur'});k.spot({x:7,z:-5.4,r:1.6,y:2.2,lire:'gal_regle'});k.spot({x:10.6,z:-5.2,r:1.3,y:2.4,lire:'gal_vide'});k.spot({x:-11.8,z:-2,r:1.8,y:2,lire:'gal_promo'});k.spot({x:11.8,z:-2.6,r:1.5,y:2,lire:'gal_heritiers'});k.spot({x:-9.4,z:1.6,r:.9,y:1.6,lire:'gal_vitrine'});
 }}]}));
 return {seuil,portrait};
})();
