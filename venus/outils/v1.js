const mk=(anim,extra={})=>Object.assign(player(9,0),{anim,ground:true,face:1,x:0,y:0},extra);
const shot=(p,t,rot,w,cx,cy,suite)=>{clearWorld();world.background=null;const o=actor(p,t,0,0,1,p.alt||0,rot);positionCamera(cx||0,cy??1.05,w,0);renderer.setClearColor(0xb9a9c0,1);renderer.render(world,cam)};
shot(mk('idle'),1,0,4);await art.pret();await new Promise(r=>setTimeout(r,400));
const A=[['idle',0],['poster',-.37],['idle',-1.2],['idle',Math.PI-1],['jump',0],['guard',0],['crouch',0],['fall',0]];
return [['corps',cel(400,480,8,A,([a,r])=>shot(mk(a,{vy:a==='jump'?.3:-.2,ground:!/jump|fall/.test(a)}),1,r,5.6,-.1,1.25),x=>x[0])],
 ['alt',cel(300,360,6,[0,1,2,3,4,5],i=>shot(mk(i>3?'idle':'poster',{alt:i%4}),1,i>3?0:-.37,5.6,-.1,1.25),x=>'alt '+x)]];
