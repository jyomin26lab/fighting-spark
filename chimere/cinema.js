'use strict';
// CHIMÈRE-09, ses cinématiques : naissance (entrée en scène), surcharge (phase 2), Project Zero (ultime) et fin.
// Même moteur que les autres (cinematiques.js, par film.kit). Tout se joue dans le laboratoire, en coordonnées du terrain :
// l'entrée finit à la place exacte du combat, la surcharge et la fin partent de là où il est. Un plan : [pas, dessin, sons ou discipline].
{
 const K=film.kit,{PI,sin,cos,min,max,abs,floor,hypot}=Math,TAU=PI*2,{fx,line,bolt,rush,burst,hit,flash,black,say,curve,span,io,out,into,mix,rand}=K;
 const SIZE=chimera.mods.size,CZ=-7.4,LAB=stageDefs.findIndex(d=>d.look==='omega'),V=()=>new THREE.Vector3(),va=V(),box=new THREE.Box3();
 const F=()=>K.F,M=()=>K.M,face=()=>F().at?.face??(F().by?-1:1),home=()=>F().at?.x??-5.2*face();
 // Le corps, entre deux poses. o : place et angles ; S : ce que l'image lit de lui (gestes.js).
 const rig=()=>models.get([9,F().by,F().by===1&&game.ids[0]===9].join('/'));
 const boss=(a,b,k,o={},S={})=>{K.me({anim:'film',mix:[a,b,clamp(k,0,1)],s:SIZE,face:face(),chimera:{phase:1,arms:0,ball:0,flame:.8,smile:0,jaw:0,...S},...o});const r=rig();r.root.updateMatrixWorld(true);return r};
 const strike=(key,t,o={},S={})=>{K.me({key,t,s:SIZE,face:1,chimera:{phase:2,multi:.55,smile:1,ball:0,spectral:6,...S},...o});const r=rig();r.root.updateMatrixWorld(true);return r};
 const at=o=>{box.setFromObject(o).getCenter(va);return [va.x,va.y,va.z]},dim=k=>rig().skin.color.setScalar(k);
 // Caméra sur trajectoire : [pas, x, y, z, cible x, y, z, focale, roulis].
 const path=(...keys)=>{const [a,b,c,x,y,z,f,r]=curve(F().t,keys,true);K.view([a,b,c],[x,y,z],f,r)};
 const lab=(o={})=>{const s=K.lab(LAB);Object.assign(s,{force:o.force,cap:o.cap??null})};
 const nine=(i,s)=>TAU*i/9+(s||0);
 const spark=(x,y,z,s,pal,o={})=>{fx(M().GLOW,x,y,z,s*1.5,s*1.5,pal,0,{alpha:.8,...o});fx(M().STAR,x,y,z,s*1.5,s*1.5,pal,0,{rot:F().T*.03,extra:.8,near:.05,...o})};
 const steps=(from,every,n)=>Array.from({length:n},(_,i)=>from+every*i);
 const beatOf=(t,list)=>list.reduce((s,a)=>s+(t>=a?Math.exp(-(t-a)*.16):0),0);
 // Verre et éclats projetés depuis un point, en trajectoire libre.
 function shatter(x,y,z,age,n,force,pal,size=1){if(age<0)return;for(let i=0;i<n;i++){const a=TAU*rand(i),u=age/60,v=force*(.35+rand(i+3)),up=(rand(i+5)-.25)*force*.9,s=(.25+.6*rand(i+7))*size,X=x+cos(a)*v*u,Z=z+(.35+.8*rand(i+9))*v*u,Y=y+(rand(i+11)-.5)*5+up*u-6*u*u;if(Y>0)fx(M().SHARD,X,Y,Z,s*1.6,s*.6,pal,0,{rot:a+age*(.05+.12*rand(i+2)),seed:i})}}
 function quake(x,z,age,k=1){if(age<0||age>40)return;for(let i=0;i<9;i++){const a=PI*i/8,d=k*(1+out(age/40)*3.4);fx(M().SMOKE,x+cos(a)*d,.3+.4*rand(i),z+sin(a)*d*.4,k*(1.3+age*.05),k*(.9+age*.03),10,min(.98,.1+age/44),{seed:i})}for(const s of [6,10])fx(M().RING,x,.06,z,s*k,-s*k,CYAN,min(.98,age/26));K.rubble(x,0,16,age,3.6*k)}
 const CYAN=18,RED=9;

 // ── NAISSANCE, 12 s. Il a tout reçu des neuf autres, sauf une raison de se battre.
 const heart=(t,list)=>beatOf(t,list);
 const embryo=(t,o={},S={})=>{const b=heart(t+F().T-F().t,beats),r=boss('hang','hang',0,{x:0,y:1.15+.08*sin(F().T*.035),z:CZ,...o},{seams:.15+.7*b,star:.9+.25*b,eye:0,flame:0,...S});dim(.04);return r};
 const beats=[20,33,70,83,120,133,166,179,208,221,244,257,275,288];
 const bubbles=(n,k=1)=>{for(let i=0;i<n;i++){const c=(F().T*.004*(.6+rand(i))+rand(i+3))%1,a=TAU*rand(i+5);fx(M().BUBBLE,cos(a)*2.4,1+c*7,CZ+sin(a)*2,.2+.25*rand(i+8),.2+.25*rand(i+8),CYAN,0,{alpha:.7*k})}};
 const birth={lab:true,cues:[],shots:[
  // La salle, les neuf Sparks captifs, puis lui.
  [160,t=>{lab({force:0,cap:{crack:0}});path([0,-17.5,2.3,-3.2,-13,2.3,-11.6,50,.04],[70,-10.5,2.1,-2.2,-6,2.6,-9.6,54,.02],[160,-3.2,1.9,3.6,-.2,4,CZ,60,0]);embryo(t);bubbles(16);black(1-span(t,0,34));say(14,146,'« Je possède toutes vos passions…')},[[0,'boss_salle',.8],...[20,70,120].map(a=>[a,'boss_coeur',.75]),[14,'dit_chimere',1]]],
  [112,t=>{lab({force:0,cap:{crack:0}});const b=heart(t+160,beats);path([0,1.6,1.2,3.4,0,4.2,CZ,54,-.03],[112,.5,2.1,-.8,0,4.5,CZ,50,0]);embryo(t);bubbles(20);const c=at(rig().core);fx(M().GLOW,...c,2+1.4*b,2+1.4*b,RED,0,{alpha:.12+.3*min(1,b),near:3.6});say(4,104,'Alors pourquoi est-ce que je ne ressens rien ? »')},[[4,'dit_ressentir',1],[6,'boss_coeur',.9],[48,'boss_coeur',.95],[84,'boss_coeur',1]]],
  // Un œil s'ouvre dans le noir.
  [62,t=>{lab({force:0,cap:{crack:0}});const k=out(span(t,16,24)),r=embryo(t,{},{eye:1.5*k,jaw:0}),e=at(r.eye),f=face();dim(.05);K.view([e[0]+f*(.55-.1*t/62),e[1]+.02,e[2]+2.3-.5*t/62],[e[0]-f*.05,e[1]-.03,e[2]],34,.05*f);
   if(k){fx(M().GLOW,...e,.8*k,.8*k,RED,0,{alpha:.45,near:.35});fx(M().STREAK,...e,2.6*k,.05,RED,.1,{near:.36});fx(M().STREAK,...e,2.6*k,.05,RED,.1,{near:.36,rot:PI})}hit(16,.05,8)},[[16,'boss_oeil',1]]],
  // La main contre la vitre. Une fois, deux fois.
  [44,t=>{const h=9;lab({force:0,cap:{crack:t<h?0:.42}});K.view([1.4*face()+.6,3.5,2.4-.4*t/44],[-.6*face(),4.3,CZ+2],62,-.05);const r=boss('arm','slam',out(span(t,3,h)),{y:1.15,z:CZ+.55},{eye:1.6,flame:0,seams:.7});dim(.24);bubbles(18);hit(h,.34,16);flash(h,3,.45);
   if(t>=h){const c=at(r.fist);fx(M().RING,c[0],c[1],-4,9,9,CYAN,min(.98,(t-h)/16));shatter(c[0],c[1],-4,t-h,8,3,CYAN,.5)}},[[9,'boss_vitre',1],[11,'boss_fissure',.7]]],
  [50,t=>{const h=24;lab({force:0,cap:{crack:t<h?.42:.42+.6*out(span(t,h,h+6))}});path([0,-7.4,1.1,-.6,0,4,CZ+1.5,52,.07],[50,-6.2,1.2,-.4,0,4.1,CZ+1.5,48,.05]);const r=boss('arm','slam',out(span(t,17,h)),{y:1.15,z:CZ+.55},{eye:1.8,flame:0,seams:1+heart(t,[0,8,16])});dim(.3);bubbles(12);hit(h,.42,26);flash(h,3,.5);
   if(t>=h){const c=at(r.fist);fx(M().RING,c[0],c[1],-4,12,12,CYAN,min(.98,(t-h)/18));shatter(c[0],c[1],-4,t-h,16,4,CYAN,.7);for(let i=0;i<4;i++)fx(M().STREAK,(rand(i)-.5)*4,2+5*rand(i+2),-3.9,.12,1.6,CYAN,.3,{alpha:.8})}},[[2,'boss_coeur',1],[10,'boss_coeur',1],[24,'boss_vitre',1.1,.82],[26,'boss_fissure',1]]],
  // La capsule cède.
  [48,t=>{lab({force:0});const f=face(),k=t/48;K.view([.8*f,1.3,4.6+2.2*out(k)],[mix(0,home()*.35,k),mix(4.6,2.6,k),-4],66,.06*f);const u=span(t,0,40),r=boss('slam','fallen',io(span(t,6,34)),{x:mix(0,home()*.62,u),y:max(0,1.2+3.6*u-4.8*u*u+.02),z:mix(CZ+.6,-2.2,u)},{eye:1.8,seams:1.6,jaw:1});dim(mix(.45,1,k));
   burst(0,4.4,-4.4,11,t/30,CYAN);flash(0,8,1);hit(0,.5,30);shatter(0,4,-4.6,t,70,17,CYAN,1.35);for(let i=0;i<16;i++){const a=TAU*rand(i),d=.8+t*.17*(.5+rand(i+4));fx(M().ORB,cos(a)*d,max(.2,3.4+sin(a)*d-.004*t*t),-3+t*.08*rand(i+7),.5,.5,CYAN,0,{alpha:1-k})}fx(M().BEAM,0,4.2,CZ,6,9,CYAN,min(.98,k*1.2))},[[0,'boss_explose',1],[4,'boss_verre',.8]]],
  // Il tombe sur son bras.
  [62,t=>{lab({force:0});const f=face(),X=home(),h=7,y=t<h?2.6*(1-into(t/h)):0;path([0,X+f*4.3,.7,3.6,X,1.5,-.8,58,.05*f],[62,X+f*3.7,.9,3.9,X+f*.2,1.5,-.8,52,.02*f]);boss('fallen','fallen',0,{x:X,y,z:-.8},{seams:1.2,eye:1.3});quake(X+f*.5,-.8,t-h,1.25);hit(h,.55,26);fx(M().CRACK,X+f*.9,.05,.2,6.5,-2.4,CYAN,min(.9,.1+t/80),{seed:3});shatter(X*.5,6,-3,t+24,26,9,CYAN,.8)},[[7,'boss_chute',1],[9,'boss_verre',.6]]],
  // Il lève la tête. Il sourit.
  [84,t=>{lab({force:0});const f=face(),X=home(),k=io(span(t,6,56)),sm=t>=44,r=boss('fallen','rising',k,{x:X,z:-.8},{seams:1,eye:1.3+.5*out(span(t,44,60)),smile:sm?1:0,jaw:sm?.25*sin(PI*span(t,44,70)):0}),e=at(r.head);
   K.view([e[0]+f*(2.2-.5*k),e[1]-.25+.15*k,e[2]+2.5-.5*k],[e[0]+f*.1,e[1]-.08,e[2]],mix(46,38,k),.04*f);if(sm){const p=at(r.eye);fx(M().GLOW,...p,.9,.9,RED,0,{alpha:.4*out(span(t,44,56)),near:.4});fx(M().STREAK,...p,3.4,.06,RED,.1,{near:.42})}},[[4,'boss_souffle',.9],[44,'boss_rire',.9]]],
  // Les bras des autres, puis leur ballon.
  [66,t=>{lab({force:0});const f=face(),X=home(),k=out(span(t,0,20)),r=boss('rising','reference',io(span(t,4,40)),{x:X,z:-.6},{arms:k,smile:1,ball:out(span(t,30,48)),eye:1.4});path([0,X+f*3.4,1.1,5.4,X-f*.1,2.5,-.6,56,.05*f],[66,X+f*1.2,1.5,8.2,X,2.3,-.6,52,0]);
   for(const [i,o] of r.spirits.slice(0,2).entries())if(t<26){const c=at(o[2]);fx(M().RING,...c,2.8,2.8,6,min(.98,t/22),{near:.3});fx(M().AURA,c[0],c[1]-.2,c[2]-.2,1.8*(1-t/26),2.4*(1-t/26),6,0,{seed:i})}
   if(t>=30){const c=at(r.ball),q=span(t,30,50);fx(M().GLOW,...c,3.4,3.4,RED,0,{alpha:.7,near:-.4});if(q<1){fx(M().RING,...c,5*(1-q)+.8,5*(1-q)+.8,CYAN,.4,{near:.3});for(let i=0;i<8;i++){const a=nine(i,t*.1);fx(M().SHARD,c[0]+cos(a)*2.4*(1-q),c[1]+sin(a)*2.4*(1-q),c[2],.5,.16,i,0,{rot:a})}}}hit(50,.06,8)},[[0,'boss_spectres',.9],[30,'boss_ballon',.9]]],
  // Retour à la caméra du combat.
  [52,t=>{lab({force:0});const f=face(),X=home(),k=io(t/52),d=mix(11,40,k),y=mix(2.4,1.95,k);boss('reference','rest',io(span(t,0,40)),{x:X,z:0},{arms:1,smile:1,ball:1-span(t,20,44)});K.foe({anim:'idle',x:-X,face:-f});
   const w=2*Math.atan(6.3/40)*180/PI;K.view([mix(X+f*1.2,0,k),y+mix(-.4,Math.tan(PI/20)*40,k),d],[mix(X,0,k),y,0],mix(48,w,k),0)},[[0,'boss_pret',.6]]]
 ]};

 // ── SURCHARGE, 4,5 s. Les neuf signatures prennent le contrôle.
 const flicker=(t,every)=>floor(F().T/every)%9;
 const overload={lab:true,cues:[],shots:[
  [66,t=>{const X=home(),f=face(),h=13;lab({force:0});path([0,X+f*4.6,1,4.6,X,1.7,0,56,.06*f],[66,X+f*3.6,1.1,4.1,X,1.6,0,50,.03*f]);const r=boss('rest','kneel',into(span(t,3,h)),{x:X},{arms:1-span(t,16,40),seams:t%9<3?2:.5,smile:t<h?1:0,jaw:.3,eye:t%11<3?.3:1.2});quake(X,0,t-h,.8);hit(h,.3,18);
   const c=at(r.core);for(let i=0;i<3;i++)if(rand(floor(t/4)+i)<.5)bolt(c,[c[0]+(rand(t+i)-.5)*4,c[1]+(rand(t+i*3)-.5)*3,c[2]+.6],.07,flicker(t,4),floor(t/4)+i)},[[2,'boss_panne',.9],[13,'boss_genou',.9]]],
  [62,t=>{const X=home(),f=face(),b=beatOf(t,[6,14,30,36,41,52,55,58]);lab({force:.3*span(t,30,62)});const r=boss('kneel','clutch',io(span(t,0,18)),{x:X},{arms:0,seams:.5+1.6*b,multi:span(t,18,62)*.6,star:1+.5*b,smile:0,jaw:.6*b,eye:1.2}),c=at(r.core);
   K.view([c[0]+f*2.6,c[1]+.2,c[2]+3-.4*t/62],[c[0],c[1]+.25,c[2]],48-3*min(1,b),.05*f*sin(t*.4)*b);fx(M().GLOW,...c,1.6+1.6*b,1.6+1.6*b,flicker(t,5),0,{alpha:.45,near:.6});for(let i=0;i<9;i++){const u=(t*.02+i/9)%1,a=nine(i,t*.04);fx(M().SHARD,c[0]+cos(a)*u*2.6,c[1]+sin(a)*u*2.6,c[2]+.4,.4*(1-u),.12,i,0,{rot:a})}hit(30,.08,30)},steps(6,1,1).concat(14,30,36,41,52,55,58).map((a,i)=>[a,'boss_coeur',.7+.05*i,1+.05*i])],
  [48,t=>{const X=home(),f=face(),k=out(span(t,14,24));lab({force:.5});const r=boss('clutch','rising',.75*io(span(t,6,22)),{x:X},{arms:0,phase:k>.5?2:1,multi:.6,seams:1.4,eye:1.2+2.4*k,smile:t>34?1:0,jaw:.4*k}),e=at(r.eye);K.view([e[0]+f*(1.25-.3*t/48),e[1]-.12,e[2]+1.5-.3*t/48],[e[0],e[1]-.04,e[2]],38,.08*f);
   fx(M().GLOW,...e,.5+.6*k,.5+.6*k,RED,0,{alpha:.55,extra:2*k,near:.3});if(k)for(const a of [0,PI])fx(M().STREAK,...e,4*k,.09,RED,.1,{rot:a,near:.32});if(t>=14)for(let i=0;i<9;i++)fx(M().RING,...e,3.4+i*.7,3.4+i*.7,i,min(.98,(t-14)/(14+3*i)),{near:-1.6,alpha:.7});flash(14,4,.4);hit(14,.12,14)},[[14,'boss_oeil',1,.8],[16,'boss_spectres',.9]]],
  [94,t=>{const X=home(),f=face(),h=30,k=io(span(t,0,h-6)),q=t-h;lab({force:t<h?.6:1});path([0,X+f*3.4,.9,6.4,X,2.2,0,54,.04*f],[h,X+f*2.6,.8,5.2,X,2.2,0,50,.08*f],[h+12,X+f*2.8,1.2,10.5,X,3,0,64,-.03*f],[94,X+f*1.6,1.8,11.6,X,2.6,0,56,0]);
   const r=q<0?boss('clutch','clutch',0,{x:X,y:0},{arms:.4*k,spectral:6,phase:2,multi:.8,seams:1.4+k,star:1-.3*k,loose:0,eye:3}):boss(q<8?'clutch':'burst','burst',out(q/8),{x:X},{arms:1,spectral:6,phase:2,multi:.8,seams:2.2,loose:out(q/22),smile:1,jaw:1-span(q,30,50),eye:3,flame:1.8}),c=at(r.core);
   if(q<0)for(let i=0;i<27;i++){const u=1-((t*.045+rand(i))%1),a=nine(i,rand(i));fx(M().STREAK,c[0]+cos(a)*u*7,max(.2,c[1]+sin(a)*u*5),c[2]+.4,1.2+u,.16,i%9,.1,{rot:a+PI,alpha:k})}
   else{for(let i=0;i<9;i++)fx(M().RING,c[0],c[1],c[2]-.2*i,(8+2.4*i),(8+2.4*i),i,min(.98,q/(16+3.5*i)));burst(c[0],c[1],c[2],11,q/30,RED);for(let i=0;i<9;i++){const a=nine(i,.2),d=1+out(min(1,q/34))*7;line(M().STREAK,[c[0]+cos(a)*.6,c[1]+sin(a)*.5,c[2]],[c[0]+cos(a)*d,max(.1,c[1]+sin(a)*d*.8),c[2]],.7*(1-min(1,q/40)),i,min(.95,q/40))}
    K.rubble(X,0,40,q,6.5);quake(X,0,q,1.6);shatter(X,2,-2,q,30,14,CYAN,.9);if(q>16)for(let i=0;i<4;i++)fx(M().AURA,X+(i-1.5)*1.1,2.4+.3*sin(t*.2+i),-1.2,2.4,4.6+.5*sin(t*.3+i),flicker(t,6)+i-9*(flicker(t,6)+i>8),0,{seed:i,alpha:.75})}
   hit(8,.1,h-8);hit(h,.6,34);flash(h,9,1)},[[0,'boss_aspire',.9],[30,'boss_surcharge',1],[34,'boss_cri',.9]]]
 ]};

 // ── PROJECT ZERO, 8 s. Une technique de chacun, dans la lumière de chacun ; la dernière est à lui.
 const cage=(t,o)=>K.caught(o?.s??18,{x:1.75,y:1.05,roll:.12*sin(t*.3),...o});
 const zero={lab:true,duck:9,cues:[[0,'boss_spectres',1],[4,'saisie',.9],[52,'boss_oeil',1],[98,'boss_neuf',1],[166,'saisie',1],[176,'eau_choc',.9],[190,'rafale',1],[222,'ombre_choc',1],[246,'souffle',.8],[254,'feu_choc',.9],[270,'geyser',1],[300,'roche_choc',1],[326,'frappe_ballon',1],[332,'vent_choc',.9],[350,'gravite_choc',1],[372,'implosion',.9],[388,'foudre_appel',.9],[402,'foudre_choc',1],[414,'boss_aspire',1],[448,'boss_zero',1]],shots:[
  [50,t=>{lab({force:1});path([0,5.2,1,3.6,.2,2.2,0,60,.06],[50,4.2,.9,3.4,.3,2.4,0,54,.02]);boss('grip','grip',0,{x:-.6,face:1},{arms:1,phase:2,multi:.5,spectral:6,loose:1,smile:1,eye:2.4});cage(t);for(let i=0;i<6;i++)fx(M().RING,1.75,2.2,-.3,5.5-t*.06,5.5-t*.06,6,min(.98,((t+i*8)%48)/48),{alpha:.3});hit(0,.24,14)}],
  [46,t=>{lab({force:1});const k=io(t/46),r=boss('reference','rising',.4,{x:-.6,face:1},{arms:0,phase:2,multi:.5,smile:1,eye:2.2+k,loose:1}),e=at(r.eye);K.view([e[0]+1.5-.6*k,e[1]-.12,e[2]+2-.8*k],[e[0]+.02,e[1]-.08,e[2]],40-8*k,.1-.12*k);fx(M().GLOW,...e,.5+.7*k,.5+.7*k,RED,0,{alpha:.55,extra:2,near:.3});for(const a of [0,PI])fx(M().STREAK,...e,5*k,.08,RED,.1,{rot:a,near:.32});flash(42,5,.8)}],
  [66,t=>{lab({force:1});const k=out(t/40),a0=t*.075;path([0,3.6,.9,7.6,0,2.4,0,60,.06],[66,-2.8,1.6,8.4,.1,2.5,0,56,-.04]);const r=boss('grip','grip',0,{x:-.6,face:1},{arms:1,phase:2,multi:.8,spectral:6,smile:1,loose:1,eye:2.6}),c=at(r.core);cage(t);for(let i=0;i<9;i++){const u=out(span(t,i*3,i*3+16)),a=nine(i,a0),R=3.5*u,x=c[0]+cos(a)*R,y=c[1]+.5+sin(a*2+i)*.5,z=sin(a)*R*.8;if(!u)continue;for(let j=1;j<5;j++){const b=a-j*.11;fx(M().ORB,c[0]+cos(b)*R,c[1]+.5+sin(b*2+i)*.5,sin(b)*R*.8,.5-.09*j,.5-.09*j,i,0,{alpha:.7-.13*j})}spark(x,y,z,1.25,i)}}],
  // Aya : la projection.
  [26,t=>{const k=io(t/22),a=PI*k;K.view([.4,1.2,6.2],[.3,1.9,0],62,-.1+.25*k);strike('throw',min(6,t*.4),{x:-1});K.hurt({x:-.6-2.2*cos(a),y:.6+2.7*sin(a),roll:-4*k});fx(M().SLASH,-.6,1.8,.8,7,7,1,.1+.5*k,{rot:-PI*k,seed:4});fx(M().SPIRAL,-.6,.06,0,6,-6,1);hit(20,.2,8)},1],
  // Arun : la rafale.
  [30,t=>{K.view([2.4-.02*t,1.7,4.8],[1.1,2,0],56,.08);strike('nine',26+t*2.4,{x:-1.1});K.hurt({x:1.9+.1*sin(t*2.1),y:.7+.1*sin(t*1.7),roll:.2*sin(t*1.3)});for(let i=0;i<4;i++){const c=((t+i*2)%7)/7,s=rand(floor((t+i*2)/7)*5+i);fx(M().STREAK,.2+1.6*c,1.1+1.9*s,.4,2.4,.8,6,.1,{seed:i});if(c>.7)fx(M().BURST,1.7+.4*s,1+1.8*s,.7,1.9,1.9,6,(c-.7)*2.2,{seed:i})}hit(0,.12,30)},6],
  // Lin : l'épaule.
  [22,t=>{const h=8;K.view([1.6,.9,5.4],[.8+.04*t,1.7,0],58,-.06);const d=out(span(t,0,h));strike('dash',t<h?14+t*.6:20,{x:-2.6+2.3*d});K.hurt({x:1.5+max(0,t-h)*.3,y:.4+max(0,t-h)*.06,roll:-.05*max(0,t-h)});fx(M().CIRCLE,1.2,1.8,-.4,5,5,5,0,{rot:t*.06,extra:1});burst(1.1,1.8,.3,6.5,(t-h)/14,5);hit(h,.36,12);flash(h,3,.6)},5],
  // Yara : la vrille.
  [24,t=>{K.view([-.4,1.5,6.2],[.6,2.1,0],58,.12-.01*t);strike('air',7+t*.9,{x:-.2,y:.5});K.hurt({x:2.5,y:1.2+t*.05,roll:t*.24});for(let i=0;i<3;i++)fx(M().SLASH,-.2,2.4,.7-.6*i,6.4,5.2,4,.1+.2*((t+i*4)%12)/12,{rot:-t*.42-i*2.1,seed:i});for(let i=0;i<7;i++){const a=t*.4+i;fx(M().AURA,-.2+cos(a)*2.7,2.2+sin(a)*1.6,.3,1.1,1.8,4,0,{seed:i})}hit(10,.2,10)},4],
  // Mako : le geyser.
  [30,t=>{const k=out(t/24);K.view([1.2,.7,6.6],[.9,2.2+2.6*k,0],64,-.05);strike('specialU',10+t*.8,{x:.3,y:3*k});K.hurt({x:1.7,y:1+4.6*k,roll:t*.3});fx(M().BEAM,.8,3,-.4,4.6,10,7,min(.9,t/34));fx(M().TORNADO,.8,3+k,.5,3.6,7,7,.1);for(let i=0;i<16;i++){const u=(t*.05+rand(i))%1,a=TAU*rand(i+4);fx(M().BUBBLE,.8+cos(a)*(1+2*u),6*u,sin(a)*1.4,.4,.4,7)}hit(0,.2,20)},7],
  // Malo : la charge.
  [26,t=>{const h=12,x=-4+3.3*out(span(t,0,h));K.view([.6,1.1,6.4],[mix(-1.4,.8,t/26),1.9,0],62,.05);strike('heavy',t<h?12+t*.6:22,{x});K.hurt({x:1.7+max(0,t-h)*.35,y:.5+max(0,t-h)*.05,roll:-.1*max(0,t-h)});K.rubble(1.4,0,30,t-h,6);if(t<h)rush([x,1.8,0],[1,0,0],16,2.2,3,3,2);burst(1.6,1.9,.3,7,(t-h)/14,3);hit(h,.45,14);flash(h,3,.6)},3],
  // Téo : la frappe.
  [22,t=>{const h=6,d=max(0,t-h);K.view([-2.2,1.2,4.6],[1.4,1.8,0],60,-.06);strike('ballK',19+min(10,t*.8),{x:-1.6});K.hurt({x:3.4+(d>9?(d-9)*.3:0),y:1.3,roll:d>9?.2*(d-9):0});if(d<10){const x=-.4+d*.4;K.ball(9,x,1.7+.02*d,.3,1.6,t*.9);line(M().STREAK,[-1,1.6,.2],[x,1.75,.2],.9,2,.05)}burst(3.2,2,.4,6,(d-9)/13,2);hit(15,.3,8)},2],
  // Ewan : l'implosion.
  [36,t=>{const k=out(t/16),h=24,z=t<h?1:max(0,1-(t-h)/6);K.view([.2,2.2,7.2],[.4,2.3,0],60,.02*t/6);strike('collapse',26+t*.3,{x:-2.4});K.hurt({x:mix(4,1.6,io(span(t,0,h))),y:1.7,roll:t*.12});fx(M().HOLE,1.6,2.6,-.6,4.6*k*z,4.6*k*z,8,0,{extra:3});for(let i=0;i<22;i++){const u=1-((t*.05+rand(i))%1),a=TAU*rand(i+3)+t*.05;fx(M().STREAK,1.6+cos(a)*u*6,2.6+sin(a)*u*4,.2,.5+u,.14,8,0,{rot:a+PI*.8})}burst(1.6,2.6,.4,9,(t-h)/14,8);hit(h,.4,12);flash(h,4,.8)},8],
  // Naël : le dunk.
  [26,t=>{const h=15,k=span(t,0,h),y=4.4-3.9*into(k);K.view([2.6,1.4,5.8],[.8,mix(3.8,1.6,k),0],64,.1);strike('airF',min(17,4+t*.9),{x:-.6,y});K.hurt({x:1.5,y:max(0,y-.6),roll:-.6});for(let i=0;i<3;i++)bolt([1.2+i*.5,8,0],[1.4,y+1,.2],.12,0,floor(t/3)*3+i);burst(1.5,.8,.4,8,(t-h)/11,0);K.rubble(1.5,0,22,t-h,5);hit(h,.45,12);flash(h,3,.7)},0],
  // Les neuf dans un seul poing.
  [78,t=>{const h=34,q=t-h,f=1;lab({force:1});path([0,3.8,1,6.4,.4,2.8,0,58,.06],[h-4,2.6,.8,5.2,.2,3.2,0,54,.1],[h+8,3.2,2,12.5,1.2,2.2,0,66,-.03],[78,2.4,2.6,14,1.2,2,0,60,0]);
   const r=strike('heavyD',q<0?mix(2,14,io(t/h)):min(30,17+q*.7),{x:-.9},{loose:1,seams:1.6+t*.02,multi:.9}),c=at(r.fist);K.foe({down:{side:'supine',t:9},x:1.9,y:0});
   if(q<0){for(let i=0;i<9;i++){const u=1-io(span(t,2+i*2,16+i*2)),a=nine(i,t*.13);if(u>.02)spark(c[0]+cos(a)*3.4*u,c[1]+sin(a)*2.6*u,c[2]+.5,1.2,i);else fx(M().RING,...c,1.6+i*.24,1.6+i*.24,i,.4+.05*sin(t+i),{near:.5})}fx(M().GLOW,...c,2+3*t/h,2+3*t/h,flicker(t,3),0,{near:.4,extra:2*t/h});hit(6,.08,h-6)}
   else{for(let i=0;i<9;i++){fx(M().RING,1.6,1.2,.6-.2*i,9+3*i,9+3*i,i,min(.98,q/(14+3*i)));const a=PI*(i+.5)/9,d=2+out(min(1,q/26))*13;line(M().STREAK,[1.6,.6,.3],[1.6+cos(a)*d,.6+sin(a)*d*.8,.3],1.5*(1-min(1,q/36)),i,min(.95,q/36))}burst(1.6,1,.6,15,q/30,RED);fx(M().BEAM,1.6,7,-.6,7*(1-min(1,q/40)),15,RED,min(.98,q/40));K.rubble(1.6,0,54,q,9);quake(1.6,.4,q,2.2)}
   hit(h,.8,40);flash(h,10,1)}]
 ]};

 // ── LA FIN, 11 s. Il rend ce qu'il avait pris.
 const shardsOf=(()=>{ // un nuage de triangles pris sur le corps, dans sa dernière pose
  const N=2600;let mesh=null,from=null;
  return {take(r){
   const pts=[],p=V(),a=V(),b=V(),c=V();r.root.traverse(m=>{if(!m.isMesh||!m.visible||!m.geometry.attributes.position||m.material.transparent)return;const g=m.geometry,v=g.attributes.position,ix=g.index,n=(ix?ix.count:v.count)/3;for(let i=0;i<n;i++){const k=j=>ix?ix.getX(i*3+j):i*3+j;a.fromBufferAttribute(v,k(0)).applyMatrix4(m.matrixWorld);b.fromBufferAttribute(v,k(1)).applyMatrix4(m.matrixWorld);c.fromBufferAttribute(v,k(2)).applyMatrix4(m.matrixWorld);p.crossVectors(b.clone().sub(a),c.clone().sub(a));pts.push([p.length(),a.clone(),b.clone(),c.clone()])}});
   const sum=pts.reduce((s,t)=>s+t[0],0);let acc=0,j=0;from=new Float32Array(N*3);for(let i=0;i<N;i++){const w=(i+.5)/N*sum;while(j<pts.length-1&&acc+pts[j][0]<w)acc+=pts[j++][0];const [,a,b,c]=pts[j];let u=rand(i),q=rand(i+.37);if(u+q>1){u=1-u;q=1-q}p.copy(a).addScaledVector(b.clone().sub(a),u).addScaledVector(c.clone().sub(a),q).toArray(from,i*3)}
   if(!mesh){mesh=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.085,0),new THREE.MeshBasicMaterial({toneMapped:false}),N);mesh.frustumCulled=false;world.add(mesh)}
  },get ready(){return !!from},drop(){from=null},draw(k,f){ // k : 0 corps entier, 1 tout s'est envolé
   if(!from)return;mesh.visible=true;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=V(),s=V(),col=new THREE.Color(),W=new THREE.Color('#ffffff');
   for(let i=0;i<N;i++){const h=clamp(from[i*3+1]/5,0,1),u=clamp((k*1.5-.35*h-.15*rand(i))/.95,0,1),z=u*u,r=rand(i+2);p.set(from[i*3]+f*z*(1+3*r)+.5*z*sin(i+k*9),from[i*3+1]+z*(2.5+5*rand(i+5)),from[i*3+2]+(rand(i+7)-.5)*4*z);e.set(i+k*9*r,i*2+k*7,0);q.setFromEuler(e);s.setScalar((.8+.9*r)*(u>0?1:.0)*(1-u)**.6);mesh.setMatrixAt(i,m.compose(p,q,s));mesh.setColorAt(i,col.copy(chimeraNine[i%9]).lerp(W,.1+.35*r))}
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}};
 })();
 // Les neuf Sparks : ils sortent l'un après l'autre et montent en spirale. n : pas écoulés depuis le premier départ.
 const leave=(i,n,c,f)=>{const u=max(0,n-i*11),k=min(1,u/120),a=nine(i)+u*.022;return u?[c[0]+f*(1.2+2.8*k)*k*1.4+cos(a)*(.4+1.7*k),c[1]+.3+k*5.2+.25*sin(u*.07+i),c[2]+sin(a)*(.4+1.5*k)+.3]:null};
 const flight=(n,c,f)=>{for(let i=0;i<9;i++){const p=leave(i,n,c,f);if(!p)continue;for(let j=1;j<9;j++){const o=leave(i,n-j*3,c,f);if(o)fx(M().ORB,...o,.4*(1-j/9),.4*(1-j/9),i,0,{alpha:.75*(1-j/9)})}spark(...p,1.1,i)}};
 const dying=(S={})=>({phase:2,arms:0,spectral:6,flame:.5,smile:1,eye:1.4,loose:1,...S});
 const defeat={lab:true,cues:[],shots:[
  [84,t=>{const X=home(),f=face();lab({force:1});path([0,X+f*4.4,1,5,X,1.6,0,54,.04*f],[84,X+f*3.6,1.1,4.6,X,1.5,0,50,.02*f]);const k=t<46?io(span(t,8,44)):1-into(span(t,46,60)),r=boss('slump','strain',k,{x:X},dying({arms:.7,multi:.8*(t%9<6),seams:t%13<4?.3:1.5,eye:t%17<4?.3:1.4,jaw:.4*k})),c=at(r.core);quake(X,0,t-59,.8);hit(20,.06,26);hit(59,.26,16);
   for(let i=0;i<2;i++)if(rand(floor(t/5)+i)<.6)bolt(c,[c[0]+(rand(t+i)-.5)*4,c[1]+(rand(t+i*3)-.4)*3,c[2]+.6],.07,floor(t/5)%9,floor(t/5)+i)},[[0,'boss_panne',.9],[10,'boss_souffle',.8,.85],[59,'boss_genou',.9,.9]]],
  [78,t=>{const X=home(),f=face(),k=t/78;lab({force:1-.4*k});path([0,X-f*3.4,1.5,5.2,X-f*.7,2,0,50,-.03*f],[78,X-f*2.4,1.8,5.6,X-f*.3,2.2,0,48,0]);const lost=[0,1,2,3,4,5].map(i=>span(t,70-i*11-14,70-i*11)),r=boss('slump','slump',0,{x:X},dying({arms:1,lost,loose:1+2.4*k,seams:1.3-.8*k,multi:.7}));
   r.spirits.forEach((o,i)=>{if(lost[i]>0&&lost[i]<1){const c=at(o[2]);fx(M().RING,...c,3*lost[i]+.5,3*lost[i]+.5,6,lost[i]*.95,{near:.3});for(let j=0;j<5;j++)fx(M().SHARD,c[0]+(rand(i*7+j)-.5)*2*lost[i],c[1]+lost[i]*1.6*rand(j+i),c[2],.35*(1-lost[i]),.12,6,0,{rot:j})}});
   const s=at(r.shoulder);for(let i=0;i<22;i++){const u=span(t,i*2.4,i*2.4+40);if(u>0&&u<1)K.stone(s[0]-f*(rand(i)*1.5),max(.12,s[1]-rand(i+4)*2.4-into(u)*2.6),s[2]+.8*rand(i+6)+.3,.16+.2*rand(i+2),t*.08+i,2)}},[[4,'boss_eboule',.9],...[56,45,34,23,12,1].map((a,i)=>[a+6,'boss_spectre_fin',.5,1.25-.06*i])]],
  [124,t=>{const X=home(),f=face();lab({force:.6-.4*t/124});path([0,X+f*3.2,1.6,6,X+f*.2,2.4,0,52,.03*f],[124,X+f*1.2,1.3,8.6,X+f*1.1,4,0,58,0]);const r=boss('slump','slump',0,{x:X},dying({multi:.7*(1-t/124),seams:max(.15,1.2-t*.009),star:1-.5*t/124,loose:2,eye:1.2-.7*t/124})),c=at(r.core);fx(M().GLOW,...c,3,3,min(8,floor(max(0,t-8)/11)),0,{alpha:.7*(1-t/124),near:.5});flight(t-8,c,f)},[[8,'boss_envol',.9],...steps(8,11,9).map((a,i)=>[a,'boss_spark',.6,.8+.07*i])]],
  // Il regarde sa main partir en poussière.
  [104,t=>{const X=home(),f=face(),k=io(span(t,0,30));lab({force:0});const sm=t<52,r=boss('slump','behold',k,{x:X},dying({multi:0,smile:sm?1:0,seams:.2,star:.5,loose:.6,flame:.15,eye:mix(.7,.45,k)})),h=at(r.head),p=at(r.palm);K.view([h[0]+f*2.7,h[1]+.1,h[2]+2.9-.4*t/104],[mix(p[0],h[0],.55),mix(p[1],h[1],.6),h[2]],44,.03*f);
   for(let i=0;i<46;i++){const u=(t*.013+rand(i))%1;if(t<16)break;fx(M().SHARD,p[0]+(rand(i+2)-.5)*.6+f*u*1.2,p[1]+u*1.9,p[2]+(rand(i+4)-.5)*.5,.2*(1-u),.09*(1-u),i%9,0,{rot:i+u*5,alpha:min(1,(t-16)/20)})}},[[14,'boss_poussiere',.8],[52,'boss_souffle',.55,.75]]],
  // Il tend la main vers eux.
  [96,t=>{const X=home(),f=face(),k=io(span(t,4,58));lab({force:0});path([0,X-f*3.4,.9,4.4,X+f*.9,2.6,0,54,-.04*f],[96,X-f*4,.8,5.4,X+f*1.8,3.6,0,56,-.02*f]);const r=boss('behold','reach',k,{x:X},dying({multi:0,smile:0,seams:.14,star:.42,loose:.4,flame:0,eye:.4})),c=at(r.core),p=at(r.palm);flight(116+t*.35,[X,1.9,0],f);for(let i=0;i<30;i++){const u=(t*.012+rand(i))%1;fx(M().SHARD,p[0]+f*u*1.6+(rand(i+2)-.5)*.6,p[1]+u*1.6,p[2],.2*(1-u),.08,i%9,0,{rot:i+u*4})}},[[0,'boss_adieu',.9]]],
  // Le corps devient lumière.
  [96,t=>{const X=home(),f=face(),k=t/96;lab({force:0});path([0,X+f*1.4,1.5,8.4,X+f*.3,2.3,0,52,0],[96,X+f*1.8,1.8,9.4,X+f*1,3.6,0,54,0]);if(t<=22||!shardsOf.ready){const r=boss('reach','reach',0,{x:X},dying({multi:0,smile:0,seams:.2+t*.06,star:.5,loose:0,flame:0,eye:.4,spectral:0}));shardsOf.take(r);fx(M().GLOW,...at(r.core),2+t*.3,2+t*.3,RED,0,{extra:2,alpha:.4+.02*t,near:.6});r.root.visible=t<20}
   if(t>=16)shardsOf.draw(span(t,16,96),f);if(t>=16&&t<44)for(let i=0;i<9;i+=2)fx(M().RING,X,2,-1.5,4+.9*i,4+.9*i,i,min(.98,.35+(t-16)/(24+2*i)),{alpha:.45});flash(18,8,.6);hit(18,.08,16)},[[16,'boss_desagrege',1]]],
  // Le laboratoire se tait. Une étincelle blanche hésite, puis s'en va.
  [92,t=>{const X=home(),f=face(),k=span(t,0,60);lab({force:0});K.view([X+f*(.8-.3*t/92),1.9,7.6-1.2*t/92],[X+f*.4,2.3,0],46);const y=2.2+.1*sin(t*.07),s=(.55+.1*sin(t*.2))*(1-into(span(t,58,72)));if(s>.01){fx(M().GLOW,X+f*.4,y,0,2.2*s,2.2*s,RED,0,{extra:2,alpha:.7});fx(M().STAR,X+f*.4,y,0,2.6*s,2.6*s,21,0,{extra:1,rot:.1*sin(t*.05)})}black(span(t,74,91));if(t>90)shardsOf.drop()},[[0,'boss_calme',.7],[60,'boss_etincelle',.8]]]
 ]};
 for(const e of [birth,overload,defeat]){let n=0;e.cues=e.shots.flatMap(([l,,q])=>{const r=(q||[]).map(([at,...cue])=>[at+n,...cue]);n+=l;return r})}
 film.reels[9]=zero;film.entrances[9]=birth;Object.assign(film.scenes,{overload,fall:defeat});
}
