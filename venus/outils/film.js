// LISTE : [entrée?, id attaquant, id rival, pas]
const LISTE=__L__,COLS=__C__,CW=__W__,CH=Math.round(CW*9/16);
window.requestAnimationFrame=()=>0;cfg.films=1;cfg.subs=1;
clearWorld();actor(player(9,0),1,0,0);art.tex('venus-loge');await art.pret();await soundsReady.catch(()=>0);await new Promise(r=>setTimeout(r,300));
const c2=document.createElement('canvas'),g=c2.getContext('2d');c2.width=COLS*CW;c2.height=Math.ceil(LISTE.length/COLS)*CH;
let av='';
for(let n=0;n<LISTE.length;n++){
 const [enter,a,b,t]=LISTE[n];const cle=[enter,a,b].join();
 if(cle!==av){av=cle;game=new Duel([a,b],2,0);}
 const list=enter?film.entrances:film.reels,end=film.length(a,list);
  // deux passes : la soie et les cheveux ont besoin de quelques pas
 for(let k=Math.max(0,t-12);k<=t;k++){ctx.clearRect(0,0,1600,900);film.voir({by:0,id:a,t:k,end,enter})}
 g.drawImage(surface,n%COLS*CW,Math.floor(n/COLS)*CH,CW,CH);g.drawImage(front,n%COLS*CW,Math.floor(n/COLS)*CH,CW,CH);g.fillStyle='#fff';g.font='12px Arial';g.fillText(cle+' @'+t,n%COLS*CW+6,Math.floor(n/COLS)*CH+14);
}
return [['film',c2.toDataURL('image/png')]];
