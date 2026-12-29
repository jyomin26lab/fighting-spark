'use strict';
// HISTOIRE, LES DÉFIS DES COACHS. Un par coach, avec sa règle à lui : on ne le bat pas, on fait ce qu'il demande. Le joueur garde sa discipline, donc tout se réussit avec toutes.
// n : combien de fois ; touches : ce que la consigne montre ; vu(g,s) : vrai à l'instant où ça compte (s : mémoire du joueur, s.n le compte) ; place(g,k) : où l'on repart après k réussites.
// pilote(g,f,m) : ce que fait le coach (f : images depuis le début, m : sa mémoire) ; usure : jusqu'où montent ses dégâts, 60 sans rien dire.
const defis=(()=>{
 const {sin,abs,sign}=Math,bord=g=>g.map.edge;
 const vers=(a,b,v)=>sign(b.x-a.x)*v,libre=q=>!q.act&&!q.stun&&!q.down&&!q.tumble&&q.ground,face=(q,p)=>{if(libre(q))q.face=sign(p.x-q.x)||1};
 // Un coup du joueur qui porte, une seule fois par geste même s'il frappe à répétition.
 const touche=(g,s,ok)=>{const e=g.events.find(e=>e.type==='hit'&&e.i===1&&ok(e));if(!e||g.clock-(s.at??-99)<24)return false;s.at=g.clock;return true};
 return {
  // Premier arrivé là-haut : il saute sans arrêt, on le touche en plein vol, sans avoir les pieds au sol.
  nael:{n:3,touches:['jump','light'],vu(g,s){const [p,q]=g.ps,haut=s.haut;s.haut=!q.ground;return haut&&touche(g,s,()=>!p.ground)},pilote(g,f){const q=g.ps[1],x=sin(f/46)*.7;return {x:abs(q.x)>bord(g)-2.5?-sign(q.x)*.7:x,y:0,jump:f%84===40}}},
  // Tombe avec moi : elle saisit et projette vers le milieu ; on se rattrape en gardant à l'instant de toucher le sol.
  aya:{n:3,touches:['guard'],vu:g=>g.events.some(e=>e.type==='dodge'&&e.i===0&&/^tech/.test(e.key||'')),pilote(g,f){const [p,q]=g.ps;if(q.hold)return {x:-sign(q.x)||1,y:0};if(p.stun||p.tumble||p.down||p.act||!libre(q))return {x:0,y:0};face(q,p);if(abs(p.x-q.x)>1.15)return {x:vers(q,p,.6),y:0};return {x:0,y:0,grab:f%50===0}}},
  // Regarde mes hanches : il file d'un bout à l'autre, jongle un instant, repart. On l'attrape.
  teo:{n:3,touches:['grab'],vu:g=>g.events.some(e=>e.type==='grip'&&e.i===0&&e.key==='grab'),pilote(g,f,m){const [p,q]=g.ps,but=(m.cote??=1)*(bord(g)-3);if(!libre(q)&&q.ground)return {x:0,y:0};if(abs(but-q.x)<.6){if((m.pause=(m.pause||0)+1)>64){m.pause=0;m.cote*=-1;m.tours=(m.tours||0)+1}face(q,p);return {x:0,y:0}}return {x:sign(but-q.x),y:0,jump:m.tours%2===1&&q.ground&&abs(p.x-q.x)<2.4&&f%12===0}}},
  // Pousse-moi, si tu peux : il revient toujours au milieu. Plus il encaisse, moins il tient.
  malo:{n:1,usure:140,touches:['heavy'],vu:g=>abs(g.ps[1].x)>bord(g)+.2,pilote(g,f){const [p,q]=g.ps;if(!libre(q))return {x:q.ground?0:-sign(q.x),y:0};face(q,p);if(abs(p.x-q.x)<1.7)return {x:0,y:0,light:f%130===0};return abs(q.x)>.5?{x:-sign(q.x)*.45,y:0}:{x:0,y:0}}},
  // La roda : cinq coups, tous différents. S'arrêter trop longtemps, et l'on recommence.
  yara:{n:5,touches:['light','heavy','special'],vu(g,s){s.vus??=new Set();if(g.clock-(s.at??g.clock)>330){s.vus.clear();s.n=0;s.at=undefined}let k='';if(!touche(g,s,e=>!s.vus.has(k=(e.key||'').replace(/\d$/,''))))return false;s.vus.add(k);return true},pilote(g,f){const [p,q]=g.ps;face(q,p);const d=abs(p.x-q.x);return {x:abs(q.x)>bord(g)-2?-sign(q.x)*.6:d>3.4?vers(q,p,.6):sin(f/19)*.45,y:0,light:d<2&&f%150===0}}},
  // Une seule fois suffit : sa garde ne cède pas. Il n'est ouvert que pendant qu'il frappe, et son coup ne porte pas loin.
  lin:{n:1,touches:['light'],vu(g,s){const q=g.ps[1],ouvert=s.ouvert;s.ouvert=!!q.act;return ouvert&&touche(g,s,()=>true)},pilote(g,f,m){const [p,q]=g.ps,d=abs(p.x-q.x);q.shield=100;if(q.act||!q.ground)return {x:0,y:0};if(d>4.2)return {x:vers(q,p,.45),y:0};m.t=d<2.6?(m.t||0)+1:0;if(m.t<58)return {x:0,y:0,guard:true};if(m.t<66)return {x:0,y:0};m.t=0;return {x:0,y:1,heavy:true}}},
  // C'est toi qui comptes en esquivant : huit coups, toujours la même cadence.
  arun:{n:8,touches:['guard','stick'],vu(g,s){const [p,q]=g.ps,a=q.act;if(!active(a)||a===s.vu||!p.inv||p.act?.key!=='dodge'||!strikeContact(q,p))return false;s.vu=a;return true},pilote(g,f){const [p,q]=g.ps,d=abs(p.x-q.x);if(!libre(q))return {x:0,y:0};if(f%80===0&&d<2.6)return {x:vers(q,p,1),y:0,heavy:true};face(q,p);return {x:d>1.5?vers(q,p,.6):0,y:0}}},
  // Viens voir le fond : chaque fois plus loin, chaque fois plus bas. On remonte.
  mako:{n:3,touches:['jump','special'],place(g,k){const s=k%2?1:-1;Object.assign(g.ps[0],{x:s*(bord(g)+2.4+.5*k),y:.6-1.5*k,vx:0,vy:.1,ground:false,jumps:1,upUsed:false,act:null,stun:0,tumble:false,down:null,ledge:0,hp:0,face:-s})},vu(g,s){const p=g.ps[0];if(p.y<-9||abs(p.x)>bord(g)+8||p.reborn){this.place(g,s.n||0);s.t=0}s.t=p.ground&&abs(p.x)<bord(g)-.2&&p.y>-.2?(s.t||0)+1:0;return s.t>14},pilote:(g)=>{face(g.ps[1],g.ps[0]);return {x:abs(g.ps[1].x)>.4?-sign(g.ps[1].x)*.4:0,y:0}}},
  // Un seul beau coup : un smash chargé jusqu'au bout. Il se promène, il attend le vent.
  ewan:{n:1,touches:['heavy'],tenir:1,vu:(g,s)=>touche(g,s,e=>/^heavy/.test(e.key||'')&&e.charge>.98),pilote(g,f){const [p,q]=g.ps;face(q,p);const d=abs(p.x-q.x);if(f%200>110)return {x:0,y:0};return {x:abs(q.x)>bord(g)-2.5?-sign(q.x)*.5:d<3.4?-vers(q,p,.4):0,y:0}}},
  // Trois rayons : elle garde ses distances et tire à intervalles réguliers. Le miroir s'ouvre toujours pareil avant le rayon.
  venus:{n:3,touches:['guard'],vu:g=>g.events.some(e=>e.type==='block'&&e.i===0&&e.juste),pilote(g,f){face(g.ps[1],g.ps[0]);return f%130===60?{x:0,y:0,special:true}:{x:0,y:0}}},
  // Dans le dos : elle se tourne vers le joueur, dresse son mur, et ne regarde plus derrière elle. s.dos : ce qu'il en était juste avant le coup, qui la retourne.
  alessia:{n:3,touches:['jump','light'],vu(g,s){const [p,q]=g.ps,dos=s.dos;s.dos=(p.x-q.x)*q.face<0;return !!dos&&touche(g,s,()=>true)},pilote(g,f,m){const [p,q]=g.ps;if(!libre(q))return {x:0,y:0};if(f%170===40){face(q,p);m.peint=f+3}return f===m.peint?{x:0,y:-1,special:true}:{x:0,y:0}}}
 };
})();
