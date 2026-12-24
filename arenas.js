// Les façades et le ciel sont peints une seule fois en coordonnées du monde.
// Les volumes jouables, eux, restent dans le repère exact de la simulation.
(() => {
  const T = THREE, PI = Math.PI
  function paint(w,h,width,height,cx,cy,draw) {
    const sheet = document.createElement('canvas')
    sheet.width = w; sheet.height = h
    const g = sheet.getContext('2d')
    g.translate(w/2,h/2); g.scale(w/width,-h/height); g.translate(-cx,-cy)
    let seed = 127
    function rng() { seed = Math.imul(1664525, seed)+1013904223|0; return (seed>>>0)/4294967296 }
    function rect(c,x,y,u,v) { g.fillStyle=c; g.fillRect(x,y,u,v) }
    function circle(c,x,y,r) {
      g.beginPath(); g.arc(x,y,r,0,PI*2); g.fillStyle=c; g.fill()
    }
    function poly(c,...p) {
      g.beginPath()
      for(let i=0;i<p.length;i+=2) g.lineTo(p[i],p[i+1])
      g.closePath(); g.fillStyle=c; g.fill()
    }
    function line(c,w,...p) {
      g.beginPath()
      for(let i=0;i<p.length;i+=2) g.lineTo(p[i],p[i+1])
      g.lineWidth=w; g.strokeStyle=c; g.stroke()
    }
    function fade(y,H,...colors) {
      const grad=g.createLinearGradient(0,y,0,H)
      colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
      return grad
    }
    draw({g,rng,rect,circle,poly,line,fade})
    const tex=new T.CanvasTexture(sheet)
    tex.colorSpace=T.SRGBColorSpace
    return tex
  }

  window.paintSheet = paint
  function skyline(dojo) {
    // Peint en basse définition (10 texels par mètre) : un décor de console, moins chargé que les combattants.
    return paint(480,320,48,32,0,3,({g,rng,rect,circle,poly,line,fade})=>{
      rect(dojo?fade(-1,15,'#ffecbc','#afe5db','#589bb4','#425e82'):
        fade(-1,15,'#ffecaa','#ffb362','#fb6b4c','#b74e60','#593e68'),-24,-13,48,32)
      const sunX=dojo?-4.1:3.85, sunY=dojo?5.8:5.95
      const glow=g.createRadialGradient(sunX,sunY,.4,sunX,sunY,7.8)
      glow.addColorStop(0,'#fff5bdfa'); glow.addColorStop(.38,'#ffeb9980'); glow.addColorStop(1,'#ffeeaa00')
      rect(glow,-24,-10,48,30)
      circle('#fffee1',sunX,sunY,1.34)
      // Franges de nuages, éclairées par-dessous.
      for(let i=0;i<64;i++){
        const x=rng()*52-28, y=2+rng()*14,w=1.6+rng()*8,h=rng()*w*.18
        if(Math.hypot(x+w/2-sunX,y-sunY)<2.6) continue
        const ridge=[x,y]
        for(let j=1;j<16;j++){
          const f=j/16
          ridge.push(x+w*f,y+h*(.38+rng()*.7)*Math.sin(PI*f)**2)
        }
        poly(dojo?'#fff5db66':(y<7?'#fff1c37d':'#ac3b6066'),...ridge,x+w,y+.12,x+w*.75,y-.07)
        poly('#fff0b979',x-1,y-.06,x+w*.72,y,x+w,y+.12,x+w*.75,y-.07)
        rect('#ffefc357',x+w*.49,y-.23,w*.88,.04)
      }
      for(let i=0;i<3;i++){
        let ridge=[-24,-4]
        for(let x=-24;x<=24;x+=.6)ridge.push(x,2.1-i*1.1+Math.sin(x*.46+i)*.58+rng()*.54+Math.abs(x)*.122)
        poly(dojo?['#a1c9be','#83abb0','#6b939f'][i]:['#f5ad79','#ed8e6e','#d27267'][i], ...ridge,24,-4)
      }
      // Angles de façade, reflets, cages d'ascenseur et antennes.
      for(let j=0;j<3;j++){
        const tones=dojo?['#95b8b8','#7196a6','#45697f']:['#f9b083','#df8071','#9d5262']
        for(let x=-24;x<24;){
          const w=(.3+rng()*.72)*(1+j*.56)
          const y=Math.min(3,Math.abs(x)*.195)+rng()*(1.9+j*.63)+.25-j*1.98
          const r=x<sunX?x:x+w
          const d=x<sunX?1:-1
          const c=tones[j]
          rect(c,x,y,w,-16)
          rect(c,x+w*.19,y,w*.55,rng()*.36)
          if(rng()<.45){
            rect(c,x+w*.36,y,.028,.68)
            rect(c,x+w*.36-.09,y+.6,.18,.025)
          }
          rect('#38304c25',r,y,d*w*.26,-15)
          rect('#ffefc369',r+d*w,y,-d*.06,-12)
          rect('#ffefc375',x,y,w,-.04)
          const gap=[.116,.165,.22][j]
          for(let yy=y-.18;yy>-6;yy-=gap)for(let f=.33;f<.92;f+=.155){
            const light=rng()
            if(light>.25)rect(light>.91?'#ffebacbd':'#4a365332',r+d*w*f,yy,d*w*.093,-gap*.43)
          }
          x+=w+.035
        }
        rect(fade(4-j,-4-j,'#ffd3ac00',dojo?'#c3dace9c':'#ffc284a9'),-24,-13,48,18)
      }
      // Lumière diffuse autour du point de fuite.
      const haze=g.createRadialGradient(0,1,1,0,1,12)
      haze.addColorStop(0,dojo?'#fff1c67a':'#ffce9280');haze.addColorStop(1,'#ffdbb000')
      rect(haze,-24,-13,48,32)
      const steel=dojo?'#385975':'#794156'
      if(!dojo) {
        g.save();g.translate(-10.65,5.75)
        rect(steel,-.27,-19,.1,19.3); rect(steel,.19,-19,.1,19.3)
        for(let i=0;i<35;i++)line(steel,.047,-.2,-i*.54,.2,-i*.54-.27,-.2,-i*.54-.54)
        line(steel,.052,-2.5,0,.2,1.46,4.7,0)
        rect(steel,0,0,.19,1.45);rect(steel,-2.4,-.37,.96,.48)
        rect(steel,-2.6,-.06,8,.12);rect(steel,-2.6,.24,7.9,.05)
        for(let i=-6;i<13;i++)line(steel,.035,i*.4,0,i*.4+.2,.26,i*.4+.4,0)
        line(steel,.024,3.8,0,3.8,-1.34);rect(steel,3.73,-1.34,.14,.16)
        rect(steel,-.34,-.6,.94,.71);rect('#f3a074',.28,-.35,.27,.25)
        g.restore()
        g.save(); g.translate(10.85,2.15)
        for(const s of [-1,1]){
          line(steel,.125,s*.71,.1,s*.84,-5)
          line(steel,.078,s*.71,0,-s*.75,-2.25)
        }
        rect(steel,-.93,0,1.86,2.02);rect('#b45456',-.93,0,.47,2.02)
        rect('#f69858',-.93,0,.1,2.02)
        for(let i=0;i<4;i++)rect(steel,-1,i*.61,2,.07)
        poly(steel,-1.15,2,.05,2.72,1.18,2); poly('#ce694e',-1.15,2,.05,2.72,-.55,2)
        rect(steel,-1.14,-.27,2.35,.24)
        for(let i=0;i<14;i++)line(steel,.036,.83,.26*i-1.59,1.23,.26*i-1.59)
        rect(steel,1.21,-1.65,.056,3.74)
        g.restore()
        for(const s of [-1,1]){
          g.save();g.scale(s,1)
          rect(steel,9.08,-1.97,16,-14); rect('#ba615c',9,-1.97,16,-.18)
          for(let x=9.55;x<22;x+=.82){
            for(let y=-2.56;y>-12;y-=.85)rect(rng()<.21?'#fcba78':'#513450',x,y,.46,-.57)
          }
          g.beginPath();g.moveTo(8.9,.26);g.quadraticCurveTo(10.3,-1.8,14,1.2)
          g.strokeStyle=steel;g.lineWidth=.039;g.stroke()
          g.restore()
        }
      } else {
        // Pagode lointaine dans la brume.
        g.save();g.translate(8,4.5)
        for(let n=0;n<4;n++){
          rect('#57788b',-.63,-.69,1.26,.78)
          poly('#42697b',-1.42,.24,-1.13,.14,-.62,.26,0,.79,.62,.26,1.15,.14,1.42,.24,1.08,-.13,-1.08,-.13)
          for(let x=-.5;x<.58;x+=.2)rect('#fad4a892',x,-.55,.09,.28)
          g.translate(0,-.96);g.scale(1.13,1.11)
        }
        g.restore();rect(steel,7.97,4.7,.06,1.68)
        // Érables de la cour. Le contour des branches suit le vide extérieur.
        for(const s of [-1,1]){
          g.save(); g.scale(s,1)
          for(let k=0;k<8;k++){
            let x=8.4+rng()*6,y=1.64+rng()*3.8
            line('#523d48',.2,12,-4,11.8,1.8,x,y)
            for(let i=0;i<91;i++){
              const a=rng()*2*PI,r=rng()
              const u=x+Math.sin(a)*1.8*r,v=y+Math.cos(a)*.95*r
              const c=['#a6413c','#c34432','#e35b29','#ef7c2d','#ffac49'][Math.floor((v-y+1)*1.85+rng())]
              poly(c,u-.28,v-.22,u-.37,v-.08,u+.02,v+.13,u+.35,v+.06,u+.39,v-.11)
            }
          }
          rect('#374056',10.46,-1,14,-13)
          rect('#2b344b',10.37,-1.15,14,.36)
          rect('#453547',10.71,-1.1,.71,8.03)
          rect('#a1392b',10.78,-1.1,.43,8.03)
          rect('#e78346',10.78,-1.1,.11,8.03)
          rect('#56333a',8.55,5.85,16,.47)
          rect('#bf4c29',8.55,6.17,16,.25)
          rect('#763139',9.16,5.45,16,.28)
          for(let x=8.65;x<20;x+=.7)rect('#753135',x,6.36,.31,.59)
          line('#57323a',.42,8,7.28,12,6.7,23,6.7)
          poly('#32415a',7.46,7.83,10,7.5,12,7.82,14,8.52,24,9,24,6.63,13,6.52,10,6.69,8.26,7.07)
          line('#2b324d',.13,7.46,7.83,10,7.5,12,7.82,14,8.52,24,9)
          line('#ffc267',.065,8,7.05,10,6.69,13,6.52,24,6.63)
          for(let k=0;k<3;k++){
            const x=9.5+2.7*k
            rect('#373040',x,4.3,.04,1.16)
            rect('#302538',x-.19,4.25,.42,.99)
            circle('#ca3522',x,4.74,.44);rect('#f86824',x-.31,4.44,.63,.6)
            rect('#ffb242',x-.19,4.44,.36,.6)
            for(let y=4.46;y<5.13;y+=.13)rect('#a12e2970',x-.37,y,.76,.032)
            rect('#b83d25',x-.04,3.94,.09,.38)
          }
          g.restore()
        }
      }
      rect(fade(.65,-6,'#26233c00',dojo?'#20364c':'#392941'),-24,-13,48,14)
    })
  }

  window.makeStage = function(id){
    const dojo=id===1, root=new T.Group()
    root.name=dojo?'La Cour':'Le Toit'
    function mural(name,map,w,h,x,y,z,floor=false){
      const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,alphaTest:.5}))
      plane.name=name
      plane.position.set(x,y,z)
      if(floor)plane.rotation.x=-PI/2
      root.add(plane)
      return plane
    }
    const pano=mural('Panorama',skyline(dojo),48,32,0,3-16*Math.tan(PI/20),-16)
    // Comme les toiles peintes : en miroir sur les côtés, le bord prolongé en haut et en bas, la caméra n'en voit jamais la fin.
    {const g=pano.geometry,u=g.attributes.uv,m=pano.material.map;m.wrapS=T.MirroredRepeatWrapping;m.needsUpdate=true;g.scale(3,3,1);for(let i=0;i<4;i++)u.setXY(i,.5+(u.getX(i)-.5)*3,.5+(u.getY(i)-.5)*3)}

    // Maillage commun des volumes opaques avec ombrage précalculé par face.
    const xyz=[],rgb=[],tint=new T.Color()
    function face(c,a,b,d,e) {
      tint.set(c)
      for(const v of [a,b,d,d,e,a]){ xyz.push(...v); rgb.push(tint.r,tint.g,tint.b) }
    }
    function block(c,x,y,z,w,h,d,top=c,bevel=0){
      const a=x-w/2,b=x+w/2,j=y-h,k=z-d
      face(c,[a,y,z],[b,y,z],[b-bevel,j,z],[a+bevel,j,z])
      face(top,[a,y,k],[b,y,k],[b,y,z],[a,y,z])
      face(c,[a,y,k],[a,y,z],[a+bevel,j,z],[a+bevel,j,k])
      face(c,[b,y,k],[b,y,z],[b-bevel,j,z],[b-bevel,j,k])
    }
    const ink='#242339',ivory='#fff1ca',red=dojo?'#aa3327':'#f55220',gold='#ffbb48'
    const half=dojo?10:9
    function ledge(x,y,w){
      const z=.59
      block(ink,x,y,z,w,.36,1.18,ivory,.21)
      block(ivory,x,y,z+.01,w,.09,.06)
      block(red,x,y-.09,z+.012,w-.18,.1,.06)
      for(const s of [-1,1]){
        block(gold,x+s*(w/2-.23),y-.09,z+.018,.25,.13,.06)
        block(ink,x+s*(w/2-.68),y-.34,z-.18,.38,.1,.3,ink,.096)
      }
      block(gold,x,y-.23,z+.02,w*.55,.034,.05)
    }
    if(dojo)ledge(0,3.8,6)
    else {ledge(-4.5,2.65,4.6);ledge(4.2,3.55,4.4)}
    const court=paint(512,128,2*half,5,0,0,({g,rng,rect,line,circle,poly})=>{
      rect(dojo?'#dcaf70':'#c44c32',-half,-2.5,half*2,5)
      if(dojo){
        for(let i=-10;i<10;i+=2)for(let j=-2.5;j<2.5;j+=2.5){
          rect(rng()>.45?'#e4b677':'#f8d48e',i,j,1.98,2.43)
          rect('#584051',i,j,.05,2.5)
          for(let k=0;k<45;k++)rect('#7b503129',i+.04*k,j,.015,2.5)
        }
      } else {
        rect('#41758a',-8.6,-2.2,17.2,4.4)
        circle('#ee7041',0,0,1.76)
        for(const s of [-1,1]){
          rect('#e96a38',s*5.45,-1.2,s*3.16,2.4)
          for(const j of [-1,1])line(ivory,.085,s*5.45,0,s*5.45,j*1.2,s*8.6,j*1.2)
          g.beginPath();g.arc(s*8.6,0,4.32,0,2*PI);g.stroke()
          g.beginPath();g.arc(s*5.45,0,1.2,0,2*PI);g.stroke()
        }
        g.beginPath();g.arc(0,0,1.76,0,2*PI);g.stroke()
        line(ivory,.09,0,-2.2,0,2.2)
        line(ivory,.11,-8.6,-2.2,8.6,-2.2,8.6,2.2,-8.6,2.2,-8.6,-2.2)
        for(let k=0;k<5;k++)poly(ivory,-1.1+.36*k,-.8,-.81+.36*k,-.8,-.35+.36*k,.8,-.64+.36*k,.8)
      }
      for(let i=0;i<7600;i++)rect('#41204421',rng()*20-10,rng()*5-2.5,rng()*.049,.018)
    })
    court.anisotropy=4
    mural('Marquage',court,2*half,5,0,0,-1.05,true)
    block(ink,0,-.01,1.45,2*half,.82,5,red,.43)
    block(ivory,0,0,1.46,2*half,.085,.075)
    block(red,0,-.085,1.47,2*half-.06,.215,.08,red,.126)
    block('#533047',0,-.38,1.48,2*half-.52,.11,.08)
    for(let s of [-1,1]){
      for(let k=0;k<5;k++){
        const x=s*(half-.24-.28*k)
        face(ivory,[x-.09,-.09,1.49],[x+.09,-.09,1.49],[x+.09-.15*s,-.30,1.49],[x-.09-.15*s,-.30,1.49])
      }
      for(let k=0;k<4;k++)block('#533047',s*(.95+2*k),-.5,1.37,1.86,.24,.1,ink,.15)
      block(gold,s*(half-.58),-.36,1.5,.57,.125,.11)
    }
    const base=half-1.46
    block('#211e32',0,-.8,.45,base*2,14,3)
    for(let i=-3;i<=3;i++){
      const x=i*2.08
      block(dojo?'#653338':'#353049',x,-1.09,.53,1.83,6,.35)
      for(let y=-1.24;y>-5.2;y-=.205)block(dojo?'#472730':'#241f35',x,y,.6,1.65,.115,.15)
      block(dojo?'#813c33':'#53334b',x+.955,-.74,.94,.13,7,.35)
    }
    block(ink,0,-.79,1,2*base,.38,1)
    // Panneaux en bord de terrain, hors du plan des combattants.
    for(const s of [-1,1]){
      if(dojo){
        block('#7a362e',s*9,.52,-3.35,1.84,.13,.21,'#fd9960')
        for(let i=0;i<5;i++)block('#8a3c2c',s*(8.22+i*.4),.45,-3.39,.09,.48,.15)
        block(ink,s*9.79,.74,-3.26,.24,.77,.21,gold)
      }else{
        const x=s*8.46
        block('#985355',x,2.1,-3.22,.11,2.1,.2)
        block('#693e53',x,2.71,-3.2,1.44,.87,.1)
        block('#fab86c',x,2.65,-3.18,1.32,.75,.1)
        block('#a74a44',x,2.37,-3.15,.59,.39,.1)
        block('#ffd088',x,2.31,-3.14,.46,.32,.1)
        block('#b54329',x,2.02,-2.61,.69,.08,.56)
        for(let k=-2;k<=2;k++){
          const a=x+k*.128,b=x+k*.084
          face(ivory,[a-.011,1.96,-2.68],[a+.011,1.96,-2.68],[b+.011,1.65,-2.68],[b-.011,1.65,-2.68])
        }
        block(ivory,x,1.82,-2.67,.43,.018,.02)
      }
      const x=s*(base-.26)
      block(red,x,-.74,1.28,.6,1.73,.21,ink)
      face(ivory,[x-.3,-1.4,1.29],[x+.3,-1.1,1.29],[x+.3,-1.24,1.29],[x-.3,-1.54,1.29])
      face(ivory,[x-.3,-1.68,1.29],[x+.3,-1.38,1.29],[x+.3,-1.52,1.29],[x-.3,-1.82,1.29])
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    const deck=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}))
    deck.name='Plateau et plateformes'
    root.add(deck)
    // Un seul tampon dynamique pour la nuée ou les feuilles au vent.
    const count=dojo?26:9, motes=new T.BufferGeometry()
    const vertices=new T.BufferAttribute(new Float32Array(count*18),3)
    motes.setAttribute('position',vertices)
    const breeze=new T.Mesh(motes,new T.MeshBasicMaterial({color:dojo?'#df502b':'#7f4b51',side:T.DoubleSide,toneMapped:false}))
    breeze.frustumCulled=false
    root.add(breeze)
    function update(t){
      for(let i=0;i<count;i++){
        const a=t*3+i*37, o=i*6
        if(dojo){
          const x=(t*.95+i*11.41)%28-14+.36*Math.sin(a),y=8-(t*.85+i*7.72+i*i*.78)%11
          const dx=Math.cos(a)*.125,dy=Math.sin(a)*.088
          vertices.setXYZ(o,x-dx,y-dy,-3);vertices.setXYZ(o+1,x,y+.05,-3);vertices.setXYZ(o+2,x+dx,y+dy,-3)
          vertices.setXYZ(o+3,x-dx,y-dy,-3);vertices.setXYZ(o+4,x,y-.05,-3);vertices.setXYZ(o+5,x+dx,y+dy,-3)
        }else{
          const x=(t*1.25+i*.61+5)%40-20,y=4.3+Math.abs(i-4)*.31+.25*Math.sin(a*.12)+.18*Math.cos(21*i)
          for(let j=0;j<2;j++){
            vertices.setXYZ(o+j*3,x,y,-10);vertices.setXYZ(o+j*3+1,x+.056,y+.062,-10)
            vertices.setXYZ(o+j*3+2,x+(j-.5)*.37,y+.026+.14*Math.sin(a*2.7),-10)
          }
        }
      }
      vertices.needsUpdate=true
    }
    // Couleur du brouillard : l'horizon de chaque arène (coucher de soleil, ciel de la cour).
    return {root,update,pano,fog:dojo?0x6aa6bc:0xc95a5e,sky:dojo?['#425e82','#20364c']:['#593e68','#392941']}
  }
})()
