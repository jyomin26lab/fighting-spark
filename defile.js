'use strict';
// Défilé de l'accueil : les neuf athlètes en illustration (accueil/athletes-data.js), un par un. Chacun a deux dessins, l'attente puis son
// geste ; le mouvement vient d'ici : glissade, souffle, élan, geste, sortie. s : secondes depuis le début du défilé.
const parade=(()=>{
 const TIME={enter:.55,wind:2.05,strike:2.3,out:4.3,end:4.7},cast=[],smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 // Deux athlètes en mémoire à la fois : celui qui passe et le suivant, décodés à l'avance sans bloquer l'image.
 function load(id){
  if(cast[id])return;const poses=cast[id]=[];
  castImages[id].forEach((src,k)=>{const im=new Image();im.src=src;im.decode().then(()=>createImageBitmap(im)).then(art=>{
   if(cast[id]!==poses){art.close();return}
   const tint=document.createElement('canvas');tint.width=art.width>>1;tint.height=art.height>>1;const g=tint.getContext('2d');
   g.drawImage(art,0,0,tint.width,tint.height);g.globalCompositeOperation='source-in';g.fillStyle=vfx.palettes[id][1];g.fillRect(0,0,tint.width,tint.height);poses[k]={art,tint}}).catch(()=>{})});
 }
 function draw(s,alpha=1){
  const id=Math.floor(s/TIME.end)%roster.length,next=(id+1)%roster.length,u=s%TIME.end,pal=vfx.palettes[id],strike=u>=TIME.strike,v=u-TIME.strike;
  load(id);load(next);cast.forEach((poses,i)=>{if(i!==id&&i!==next){for(const p of poses)p?.art.close();delete cast[i]}});
  const come=settle(u/TIME.enter),leave=clamp((u-TIME.out)/(TIME.end-TIME.out),0,1)**2,wind=strike?0:smooth((u-TIME.wind)/(TIME.strike-TIME.wind)),pop=strike?Math.exp(-v*8):0;
  const X=1165,here=alpha*come*(1-leave),glow=c.createRadialGradient(X,470,40,X,470,640);
  glow.addColorStop(0,pal[1]+'66');glow.addColorStop(1,pal[1]+'00');c.globalAlpha=here;c.fillStyle=glow;c.fillRect(X-640,0,1280,900);
  // L'étincelle du logo éclate derrière le geste.
  if(strike&&v<.4){c.save();c.globalAlpha=here*(cfg.flash?.6:.3)*(1-v/.4);c.translate(X,440);c.rotate(.3-.5*v);const r=700*settle(v/.2);c.scale(r,r);c.fillStyle=pal[2];c.fill(starPath);c.restore()}
  const p=cast[id][+strike];
  if(p){
   const {width:w,height:h}=p.art,breath=strike?0:Math.sin(u*2.6)*.007,x=X+640*(1-come)-420*leave-46*(1-pop)*strike+30*wind,sx=1+.05*wind+.16*pop+.012*Math.max(0,v),sy=1-.07*wind+.16*pop+.012*Math.max(0,v)+breath;
   // L'attente pousse sur ses pieds ; le geste grossit depuis son centre.
   c.save();c.translate(x,strike?455:886);c.transform(sx,0,-.22*(1-come)+.35*leave+.05*wind,sy,0,0);const top=strike?-h/2:-h;
   c.globalAlpha=here*.85;c.drawImage(p.tint,-w/2+22+90*(1-come),top+14,w,h);c.globalAlpha=here;c.drawImage(p.art,-w/2,top,w,h);c.restore();
  }
  c.globalAlpha=1;return id;
 }
 return {draw,load,TIME,ready:id=>cast[id]?.filter(Boolean).length||0};
})();
