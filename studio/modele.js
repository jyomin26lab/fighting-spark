'use strict';
// SPARK STUDIO, mode MODEL : proportions, facettes, couleurs, matières et accessoires. Le corps change, les animations le suivent.
(S=>{
 const C=sparkClips,{min,max,round,abs,hypot}=Math,clamp=S.clamp,{el,btn,section,slider,check,choice}=S,MO=morphology;
 S.sym=true;
 const get=(m,k)=>{const [a,i]=k.split('.');return i?m[a][+i]:m[a]},put=(m,k,v)=>{const [a,i]=k.split('.');if(i){m[a]=[...m[a]];m[a][+i]=v}else m[a]=v};
 S.putMorph=(id,m)=>{MO.try(id,m||null);const saved=JSON.stringify(MO.stored()[id]||null);S.morphDirty=JSON.stringify(m||null)!==saved;S.bank('morph:'+id,S.morphDirty?m:undefined);S.refit()};
 // Seules les valeurs qui diffèrent du gabarit d'origine sont gardées.
 const save=m=>{const id=S.doc.char,base={...MO.BASE,...MO.MORPHS[id]},diff={};for(const k in m)if(JSON.stringify(m[k])!==JSON.stringify(base[k]))diff[k]=m[k];S.putMorph(id,Object.keys(diff).length?diff:null)};
 // Pendant qu'on tire, le corps est refait une fois par image au plus.
 let wanted=null;S.morphNow=()=>{if(wanted){const m=wanted;wanted=null;save(m)}};
 const change=fn=>{const m=wanted||MO.get(S.doc.char);fn(m);wanted=m};
 const range=k=>{for(const [,l] of morphSliders)for(const r of l)if(r[0]===k)return [r[2],r[3]];return [.5,1.6]};
 const row=([k,name,lo,hi])=>slider(name,()=>get(MO.get(S.doc.char),k),v=>change(m=>put(m,k,v)),lo,hi,.01,{label:name});
 const side=(k,names)=>[0,1].map(i=>slider(names[i],()=>MO.get(S.doc.char)[k][i],v=>change(m=>{m[k]=[...m[k]];m[k][i]=v;if(S.sym)m[k][1-i]=v}),.5,1.8,.01,{label:names[i]}));
 S.pages.model=()=>{
  const id=S.doc.char,m=MO.get(id);
  return [el('p.hint',{},'studio.drag_the_handles_on_the'),
   section('studio.starting_point',choice('studio.body_type',[['','studio.choose'],...Object.keys(MO.ARCHETYPES).map(k=>[k,{balanced:'studio.balanced',heavyweight:'studio.heavyweight',giant:'studio.giant',speedster:'studio.speedster',longLimbs:'studio.long_limbs',compact:'studio.compact',powerArms:'studio.powerful_arms',powerLegs:'studio.powerful_legs',acrobatic:'studio.acrobatic',abstract:'studio.angular'}[k]||k])],()=>'',k=>{if(k)save({...MO.get(id),...MO.ARCHETYPES[k]})},{label:'studio.body_type'}),btn('reset','studio.original_body',()=>{S.putMorph(id,null);S.commit('studio.original_body')},{cls:'wide'})),
   ...morphSliders.map(([g,l])=>section(g,l.map(row))),
   section('studio.left_and_right',check('studio.symmetry',()=>S.sym,v=>S.sym=v,{quiet:true}),side('armSide',['studio.left_arm_length','studio.right_arm_length']),side('armTSide',['studio.left_arm_thickness','studio.right_arm_thickness']),side('legSide',['studio.left_leg_length','studio.right_leg_length']),side('legTSide',['studio.left_leg_thickness','studio.right_leg_thickness'])),
   section('studio.colors',el('div.grid2',{},morphColors.map(([k,n])=>el('label.pick',{},el('span',{},n),el('input',{type:'color',value:m.colors[k]||'#888888',oninput:e=>change(m=>{m.colors={...m.colors,[k]:e.target.value}}),onchange:()=>{S.morphNow();S.commit('studio.color_of'+'|'+n)}})))),row(['gloss','studio.outfit_shine',0,.6])),
   section('studio.shapes',morphParts.map(([p,n])=>choice(n,morphSides,()=>m.parts[p]?.sides||0,v=>change(m=>{m.parts={...m.parts,[p]:{...m.parts[p],sides:+v}};if(!+v)delete m.parts[p].sides}),{label:'studio.shape_of'+'|'+n}))),
   section('studio.accessories',S.rig.parts.ballon?row(['ballSize','studio.ball_size',.5,2]):null,S.rig.extras.some(o=>o.name.startsWith('ceinture'))?row(['belt','studio.belt_length',0,2]):null,!S.rig.parts.ballon&&!S.rig.extras.some(o=>o.name.startsWith('ceinture'))?el('p.hint',{},'studio.this_fighter_has_no_adjustable'):null)];
 };
 // ── Poignées de taille dans la vue. Chacune agrandit ce qu'elle touche dans la direction où on la tire.
 let spots=[];
 S.modelHandles=(g,P)=>{
  spots=[];const at=k=>S.project(S.toWorld(P[k])),add=(x,y,ux,uy,len,key,thick)=>spots.push({x,y,ux,uy,len:max(14,len),key,thick});
  const seg=(a,b,length,thickness,i)=>{const [x,y]=at(a),[u,v]=at(b),n=hypot(u-x,v-y)||1,dx=(u-x)/n,dy=(v-y)/n,far=i?.82:.8;add(x+dx*n*far,y+dy*n*far,dx,dy,n,length);const nx=-dy,ny=dx;add(x+dx*n*.42+nx*19,y+dy*n*.42+ny*19,nx,ny,34,thickness,true)};
  for(const l in C.limbs){const arm=C.isArm(l),s=C.sideOf(l),own=(k,t)=>S.sym?k:(arm?'arm':'leg')+(t?'TSide.':'Side.')+s;seg(l+'.s',l+'.k',own(arm?'upper':'thigh'),own(arm?'upperT':'thighT',1),0);seg(l+'.k',l+'.e',own(arm?'fore':'calf'),own(arm?'foreT':'calfT',1),1)}
  const [hx,hy]=at('head'),[tx,ty]=at('torso'),[sx,sy]=at('armR.s'),[px,py]=at('hips'),e=S.project(S.toWorld(P.head).add(C.V(0,.2,0))),r=abs(e[1]-hy)+14;
  add(hx,hy-r,0,-1,60,'head');add(tx,ty-26,0,-1,120,'torso');add(sx+(sx>=tx?16:-16),sy-14,sx>=tx?1:-1,0,max(40,abs(sx-tx)),'shoulders',true);add(px+30,py,1,0,45,'pelvis',true);add(px+44,(py+ty)/2,1,0,55,'waist',true);
  const [ax,ay]=S.project(S.toWorld(P.head).add(C.V(0,.42,0)));add(ax,min(ay,hy-r-26),0,-1,S.scaleAt(C.V(0,1,0))*2,'height');
  for(const o of spots){const c=o.thick?'#ff9d5c':'#5aa8ff',k=6;g.fillStyle=o===held?'#fff':c;g.strokeStyle='#0e0f12';g.lineWidth=2;g.beginPath();g.rect(o.x-k,o.y-k,2*k,2*k);g.fill();g.stroke();g.beginPath();g.moveTo(o.x+o.ux*8,o.y+o.uy*8);g.lineTo(o.x+o.ux*16,o.y+o.uy*16);g.strokeStyle=c;g.stroke()}
 };
 let held=null;const oldPress=S.press,oldOver=S.over;const near=(x,y)=>spots.map(o=>[hypot(o.x-x,o.y-y),o]).filter(([d])=>d<13).sort((a,b)=>a[0]-b[0])[0]?.[1];
 S.over=(x,y)=>S.mode==='model'?!!near(x,y):oldOver(x,y);
 const label={upper:'studio.upper_arm_length',fore:'studio.forearm_length',thigh:'studio.thigh_length',calf:'studio.lower_leg_length',head:'studio.head_size',torso:'studio.torso_length',shoulders:'studio.shoulder_width',pelvis:'studio.hip_width',waist:'studio.waist_width',height:'studio.overall_height',upperT:'studio.upper_arm_thickness',foreT:'studio.forearm_thickness',thighT:'studio.thigh_thickness',calfT:'studio.calf_thickness'};
 S.press=(x,y,e)=>{
  if(S.mode!=='model')return oldPress(x,y,e);const o=near(x,y);if(!o)return null;held=o;
  const was=JSON.stringify(MO.custom(S.doc.char)||null),m0=MO.get(S.doc.char),[k,i]=o.key.split('.'),v0=i!=null?m0[k][+i]:m0[k],name=label[k]||'studio.one_sided_proportions';
  return {move:(X,Y,ev)=>{const f=1+((X-x)*o.ux+(Y-y)*o.uy)*(ev.shiftKey?.2:1)/o.len;
    change(m=>{if(Array.isArray(v0)){const [lo,hi]=range(k+'.0');m[k]=v0.map(v=>+clamp(v*f,lo,hi).toFixed(3))}else{const [lo,hi]=i!=null?[.5,1.8]:range(k),v=+clamp(v0*f,lo,hi).toFixed(3);i!=null?(m[k]=[...m[k]],m[k][+i]=v):m[k]=v}});S.tip=name+' '+Math.round(100*f)+' %'},
   end:()=>{held=null;S.tip='';S.morphNow();S.commit(name)},cancel:()=>{held=null;S.tip='';wanted=null;S.putMorph(S.doc.char,JSON.parse(was))}};
 };
})(Studio);
