const S=(q)=>q;await Promise.all([...document.querySelectorAll('canvas')].map(()=>0));window.paused=true;
const frame=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;
const cel=(W,H,cols,items,draw,titre)=>{const c=document.createElement('canvas'),g=c.getContext('2d'),rows=Math.ceil(items.length/cols);c.width=W*cols;c.height=(H+(titre?18:0))*rows;g.fillStyle='#777';g.fillRect(0,0,c.width,c.height);
 items.forEach((it,i)=>{draw(it);const x=i%cols*W,y=Math.floor(i/cols)*(H+(titre?18:0));const sw=surface.width,sh=surface.height,k=Math.min(sw/W,sh/H);g.drawImage(surface,(sw-W*k)/2,(sh-H*k)/2,W*k,H*k,x,y,W,H);if(titre){g.fillStyle='#fff';g.font='13px Arial';g.fillText(titre(it),x+4,y+H+13)}});return c.toDataURL('image/png')};
