// The patch under the submerged lip of the large stromatolite is in
// the drawing from the moment the rain clears. Its fine structure is a
// magnified impression of the bubbles and tangled microbial filaments in
// conical mats, informed by Bosak, Liang, Sim & Petroff (PNAS, 2009).
const matScale=.078
const oasisX=1000,oasisY=609
const microX=x=>oasisX+matScale*x
const microY=y=>oasisY+matScale*y
const magnitude=()=>step(1.9,3.2,bay.zoom)
function tidePush(x,lag=0,sec=t){
  const q=sec-lag+x*.0013
  const surge=peak(q,62.21,.64)+1.28*peak(q,65.9,.84)+1.65*peak(q,69.97,.74)+
    .94*peak(q,73.34,.68)+.71*peak(q,76.95,.84)+peak(q,80.8,.61)
  const back=peak(q,63.87,.73)+.92*peak(q,67.66,.62)+1.27*peak(q,71.72,.75)+
    .79*peak(q,74.87,.63)+.86*peak(q,78.61,.66)
  return .17*sin(q*1.41)+.08*sin(q*2.18+.0029*x)+.68*back-.69*surge
}
function poolFlow(x,sec){
  return 29.1*sin(x*.0037+sec*1.13)+12*sin(.011*x+sec*2.57)-46*(sec-67)
}
function matLight(x,y,sec=t){
  const p=x+.24*y
  return limit(.36+.21*sin(p*.012+sec*1.062)+.32*cos(p*.0059+sec*1.81)+.11*sin(p*.028+.011*y-sec*3.42))
}
// Interference between the reflected ripples and the light reaching the
// bottom of the pool. The shallow fans of light wander with the swell.
function poolWindow(){
  const focus=magnitude()
  const depth=step(1.68,4.21,bay.zoom)
  const up=step(72.8,78.6)
  const low=mixInk('#064756','#092a43',focus)
  const far=mixInk('#298787','#6fcbab',focus)
  const deep=wash(-618,440,far+'00',far+'c3','#166f7ce6',low+'f1',low+'00')
  const frame=[-4310,-1068,3324,-1067,3225,781,-4158,781]
  fade(depth,()=>shape(deep,frame))
  if(depth<.002)return
  fade(depth,()=>{
    const n=21
    const glint='#fff8ad'
    const caustic=wash(-532,237,'#fff49100','#edffb197','#baffb549','#6be8d500')
    for(let j=0;j<n;j++){
      const k=habit(448*j+91)
      const x=(j-n/2)*125+96*habit(j*71)+56*sin(t*.71+j)
      const w=24+86*k
      const dx=-157-166*habit(383*j)+.21*x-77*sin(t*.73+.77*j)
      const shimmer=.52+.29*sin(j*1.93+1.87*t)+.23*cos(j*3.4+t*.81)
      const y=-568
      const b=216+281*k
      for(let k=0;k<=3;k++){
        const width=w*(.28+.51*k),r=width*1.41+41
        const q=shimmer*(.19+.27*(k===0))*(.5+.51*matLight(x,-291))
        fade(q,()=>shape(caustic,[x-width,y,x+width,y,x+dx+r,b,x+dx-r,b]))
      }
      if(j%3===0)glow(x+dx*.6,-194,256,274,glint,.19*shimmer)
    }
    for(let j=0;j<18;j++){
      const h=-452+j*27
      const p=[]
      for(let k=0;k<=74;k++){
        const x=-1630+k*44
        const y=h+4.4*sin(x*.007*t*.13+j-t*3.29)+7.8*cos(x*.017+j*.43+2.36*t)+2.9*sin(.084*x+t*3.19)
        p.push(x,y)
      }
      const f=.049+.069*up
      line('#b1ffff'+alphaHex(f),2.77,p)
      line('#1955751c',5.3,p.map((v,i)=>i%2?v+5:v))
    }
  })
}
function waterDust(foreground){
  const deep=magnitude()
  const ink=foreground?['#ffeaab','#d0f2bc','#f6a971','#e1ffd0']:['#b8ffff','#ffdc82','#8acdc2','#fffeb9']
  const start=foreground?10414:12494
  fade(.08+.92*step(1.87,3.31,bay.zoom),()=>field(foreground?94:283,start,j=>{
    const z=rand(.3,1.12)
    const pos=rand(-2072,2160)
    const x=pos+poolFlow(pos,t)*z
    const y=rand(-518,366)+z*27*cos(2.1*t+.007*pos)
    if(!inLens(microX(x),microY(y),8))return
    const v=rand(1.31,4.61)*(foreground?1.4:.77)
    const a=rand(.23,.88)*(.68+.28*cos(j+t*2.73))*(.22+.78*deep)
    oval(pick(ink)+alphaHex(a),x,y,v*1.21,v*.79,cos(.71*t+j))
    if(j%17===0)glow(x,y,v*7.1,v*7.1,'#ffffcf',a*.87)
  }))
}


// The walls of the mat consist of interwoven sheaths. Fine grains arrive
// between successive bands, with a darker seam at the base of each tuft.
const matSites=[
  // place, width, height, first oxygen, last attached second, bubble radius, drift
  [-691,218,171,53.58,65.73,47,-50],
  [-376,261,154,60.42,68.62,53,43],
  [-165,108,84,63.31,70.09,26,-47],
  [96,213,193,65.91,73.48,85,67],
  [306,94,82,68.19,75.88,28,-87],
  [463,97,137,66.3,71.09,37,144],
  [849,207,137,69.8,77.36,63,101]
]
function tuftTop(x,layer=1){
  const a=9.1*sin(.016*x+layer*11)+7.6*sin(.036*x+1.78)+6.27*sin(.053*x)
  const grain=17*noise(x/32,layer)+6*noise(x/7,layer)
  if(!layer)return 3+53*cos(.0084*x+1)+86*sin(.01129*x)+grain+a+95*peak(x,144,370)
  if(layer===2)return 417+82*cos(.008*x)-129*peak(x,-433,149)-127*peak(x,547,147)+a+grain
  let crest=258+23*cos(x*.016)+a+grain+33*sin(x*.0033+1.23)
  for(const [cx,w,h] of matSites)crest-=h*peak(x,cx,w*.71)
  return crest
}
const matBanks=new Map()
function layeredMat(layer){
  if(matBanks.has(layer))return matBanks.get(layer)
  const paths=[],palettes=[]
  const across=(f,inc=4)=>{
    const path=new Path2D()
    for(let x=-1653;x<=1754;x+=inc)path.lineTo(x,f(x))
    path.lineTo(1761,641)
    path.lineTo(-1662,641)
    path.closePath()
    return path
  }
  const tint=layer===0?['#7ccc90','#409580','#247571','#105869','#184864']:
    layer===1?['#caf37c','#80bd62','#34795f','#123d4a','#b56a46','#632b45','#161f3a'] :
    ['#458a73','#105867','#144153','#112941','#131b35']
  const order=layer===1?[0,7,24,46,57,68,89]:[0,8,16,32,59]
  const wave=x=>1+.18*cos(x*.046)+.28*cos(x*.022)+.13*sin(x*.056)
  for(const [i,depth] of order.entries()){
    const line=x=>tuftTop(x,layer)+depth*wave(x)+noise(.096*x,i)*sqrt(depth)*2.73
    const path=across(line)
    paths.push(path)
    palettes.push(tint[i])
  }
  const pearls=[new Path2D(),new Path2D(),new Path2D(),new Path2D()]
  const fibres=new Path2D()
  field(layer===1?3148:1483,775952+layer,j=>{
    const x=rand(-1575,1675),y=tuftTop(x,layer)-6
    const u=rand()**1.6
    const v=79*wave(x)*u
    const size=rand(.43,4.61)
    const px=x+8*cos(x*.009+j),py=y+v
    const radius=size*(.69+rand()*.79)
    const p=pearls[j%4]
    p.moveTo(px+radius,py);p.ellipse(px,py,radius,size*rand(.59,1.16),rand(-1.24,1.05),0,TAU)
    if(j%4===0){
      const dx=rand(-24,24)
      fibres.moveTo(x,y+12)
      fibres.bezierCurveTo(x+dx,y+19,x-2*dx,y+42,px,y+62+v*.47)
    }
  })
  const result={paths,palettes,pearls,fibres}
  matBanks.set(layer,result)
  return result
}
function livingMat(layer){
  const {paths,palettes,pearls,fibres}=layeredMat(layer)
  const rear=!layer
  const near=layer===2
  const tight=step(1.85,3.37,bay.zoom)
  const power=layer===1?.78+.22*tight:.96*tight
  const dusk=step(75,88)
  fade(power,()=>{
    const fill=wash(132,505,'#163652','#134058','#16314e','#0f264100')
    for(let i=0;i<paths.length;i++){
      const col=palettes[i]
      shape(i===paths.length-1?fill:col,paths[i])
    }
    clip(paths[0],()=>{
      line('#0e284e77',1.51,fibres)
      for(const [i,col] of ['#ffd1789c','#14284388','#b4e76185','#397459ac'].entries())
        shape(col,pearls[i])
      for(let j=-6;j<8;j++){
        const x=164*j+23*sin(t*.84+j)
        const y=tuftTop(x,layer)
        const q=matLight(x,y)
        glow(x-6,y,247,111,'#0a2746',.22+.37*(1-q))
        glow(x-33,y-2,112,91,'#f4ff90',q*.47*(1-dusk))
      }
      const atmospheric=wash(-18,512,'#294f6d00','#255d6600','#17395076','#0c2938')
      box(atmospheric,-1654,-142,3347,812)
    })
    if(rear)shape('#2979797a',paths[0])
    if(near)shape('#0b244e78',paths[0])
  })
}
// A bundle bends along its length. The cell walls move with a material
// coordinate on the filament. The tips curl a fraction after the base,
 // and free tips spring back when the trapped gas finally breaks loose.
function filament(x,y,len,r,angle,phase,id,layer,fine=false){
  const near=layer===2,back=layer===0
  const pale=back?'#90d9a1':near?'#70bf74':id%3?'#dced63':'#ffd280'
  const deep=back?'#186864':near?'#064455':id%3?'#127863':'#b04f37'
  const shade=back?'#4ca07d':near?'#147975':id%3?'#7ccc58':'#e99037'
  const n=fine?22:13
  const lag=.41+.31*habit(id+3)
  const wind=tidePush(x,0)
  const shift=tidePush(x,lag)-wind
  const bulb=matSites[3]
  const release=peak(t,bulb[4],.43)*peak(x,bulb[0],126)
  const k=(.46+.96*habit(id+4))*(id%2?1:-1)
  const p=[x,y]
  let a=angle,px=x,py=y
  for(let j=1;j<=n;j++){
    const u=j/n
    const force=wind+shift*u
    a=angle+.54*force*u+.37*k*sin(u*4.71+phase-t*1.13)+.42*release*cos(t*11+u*1.27)*u
       +u*u*(.26*cos(2.07*t+phase-u*3.7)+.56*k)
    px+=sin(a)*len/n
    py-=cos(a)*len/n
    p.push(px,py)
  }
  line(deep,r*2.37,p)
  line(shade,r*1.74,p)
  if(fine){
    const cells=new Path2D(),shine=new Path2D()
    for(let j=1;j<=n;j++){
      const [x0,y0,x1,y1]=p.slice(j*2-2,j*2+2)
      const theta=atan2(y1-y0,x1-x0)
      const cx=(x0+x1)*.5,cy=(y0+y1)*.5
      const d=(len/n)*.41
      cells.moveTo(cx+d,cy)
      cells.ellipse(cx,cy,d,.69*r,theta,0,TAU)
      shine.moveTo(cx-.21*r,cy-.21*r)
      shine.ellipse(cx-.24*r,cy-.27*r,.33*r,.21*r,theta,0,TAU)
    }
    shape(pale,cells)
    shape('#fdffc5a8',shine)
  }else line(pale+'ad',r*.66,p)
  oval(pale,px,py,r*.91,r*.74,a)
}
function thicket(layer){
  const fine=layer===1
  const amount=step(1.91,2.81,bay.zoom)*.79+.21
  fade(amount,()=>{
    const ribbons=Array.from({length:9},()=>new Path2D())
    const clusters=[]
    field(fine?317:146,14617+layer,i=>{
      const x=rand(-1231,1309)
      const height=rand(14,69)*(i%7===0?2.27:1)
      const l=height*(layer===2?1.7:1)
      const y=tuftTop(x,layer)+rand(-3,17)
      if(!inLens(microX(x),microY(y),l*.085))return
      const angle=rand(-1.13,1.13)
      const s=rand(.71,2.92)*(layer===2?1.86:1)
      const ph=rand(0,TAU)
      const dark=layer!==1||i%7
      if(dark){
        const drop=height*.61
        const lean=sin(angle)+tidePush(x,.18)*.61
        const path=ribbons[Math.round((s/(layer===2?1.86:1)-.71)*8/2.21)]
        path.moveTo(x,y)
        path.bezierCurveTo(x+lean*8,y-drop,x-.16*height,y-.88*drop,x+lean*height*.73,y-height*.94)
      }else clusters.push([x,y,l,s,angle*.73,ph,9319+i])
    })
    const col=layer===0?'#58ae74':layer===1?'#57a661':'#103d4d'
    for(let i=0;i<ribbons.length;i++){
      const size=(.71+2.21*i/8)*(layer===2?1.86:1)
      line(col,size*2.43,ribbons[i])
      line(layer===1?'#b9e36299':'#58c78d6f',size*.77,ribbons[i])
    }
    for(const args of clusters)filament(...args,layer,true)
  })
}


// The microbubbles are gas trapped in the mat. Their contact curve
// flattens while attached and becomes spherical in free water. At the
// surface a thin cap remains briefly, then runs back into a ripple.
function pearl(x,y,r,flatten,swing,id,near=true){
  if(r<.019)return
  const focus=magnitude()
  const s=(1.01+.07*flatten+.017*sin(phaseAt()))*r
  const q=(1-.17*flatten-.017*sin(phaseAt()))*r
  function phaseAt(){return t*3.72+id}
  const ringLight=matLight(x,y)
  place(x,y,s,.14*swing,()=>{
    const spec=near?'#fffbd2':'#9df1c8'
    const under=near?'#0a4b62':'#21716d'
    const body=c.createRadialGradient(-.02,.05,.12,0,0,1)
    body.addColorStop(0,'#ffd36c0b')
    body.addColorStop(.64,'#ffc3591b')
    body.addColorStop(.86,'#5cddc03c')
    body.addColorStop(.962,'#fbffd684')
    body.addColorStop(1,'#fff5bdcc')
    oval(body,0,0,1)
    ring('#103b56cf',.047,0,0,1,1,.48,3.69)
    ring(spec,.024+min(.11,.44/max(1,s)),0,0,.998,.998,2.82,TAU+.62)
    if(s>4){
      const pupil=wash(-1,.97,'#fff99b6e','#15446705','#72dcbc19','#fff98188')
      oval(pupil,0,0,.913)
      ring(under+'9b',.059,0,0,.82,.84,-1.76,.16)
      ring('#ffeb89d8',.042,0,0,.91,.92,.36,1.97)
      ring('#f5ffdaf1',.074,0,0,.85,.81,3.9,4.34)
      const w=.81+.24*ringLight
      oval('#fffee6',-.47,.0-.61,.166*w,.077,-.68)
      oval('#ffffdf',-.67,-.37,.049)
    }
    if(r>11&&near){
      const sky='#a5efc8'
      const a=3.86+.21*cos(phaseAt()*.46)
      const px=cos(a)*.91,py=sin(a)*.91
      ring(sky+'93',.023,.08,-.02,.81,.73,-.36,.69)
      glow(px,py,.81,.72,'#ffffd3',.4+.48*ringLight)
      glow(.3,.77,.42,.22,'#fff79a',.73)
      // An inverted little rim of the bed in the bottom of the lens.
      for(let j=0;j<18;j++){
        const u=.49+2.14*j/18
        const f=.75+.081*sin(u*6+t*.71)
        const h=.16+.057*cos(u*5-t)
        oval(j%3?'#fffda673':'#7bec87b2',cos(u)*f,sin(u)*f,h,.029,u-1.57)
      }
    }
  },q)
  if(r>8&&near)glow(x-.57*s,y-.57*q,r*1.73,r*1.61,'#fff1a7',(.37+.27*ringLight)*(1-.57*focus))
}
function tetheredBubble(site,j,sec=t){
  const [ox,,h,born,free,size,wind]=site
  const age=sec-free
  const drift=ramp(0,j===3?4.02:3.37,age)
  const rise=drift*drift*(1.63-.63*drift)
  const growth=step(born,free+.18,sec)
  const turn=tidePush(ox,0,sec)
  const contact=tuftTop(ox)
  const last=tidePush(ox,0,free)
  const x=ox+size*(.16*lerp(turn,last,step(0,.53,age))+.046*sin(sec*3.3+j))+
    wind*drift+32*drift*sin(6*rise+j)+31*turn*step(0,1.3,age)
  const z=583.94+1.84*sin(x*.016+sec)-.44*shoalSurf.sample(shoalSurf.height,microX(x),586)
  const level=(z-oasisY)/matScale
  const squeeze=step(.49,-.11,age)+step(.91,1,drift)
  const vmax=j===3?4.02:3.37
  const popped=step(vmax+.26,vmax+.491,age)
  const r=size*sqrt(growth)*(1+.034*sin(5.7*sec+j))
  const seat=contact-r*(.68+.29*growth)-7*growth
  const y=lerp(seat,level-r*.42,rise)-17*step(-.56,.33,age)*(1-rise)
  return {x,y,r,contact,ox,level,drift,growth,squeeze,turn,age,free,born,popped,vmax}
}
function trappedGas(replenish=false){
  for(const [j,site] of matSites.entries()){
    let occurrence=site
    if(replenish){
      const period=site[4]-site[3]+6.4
      const shift=period*floor((t-site[3])/period)
      occurrence=site.slice()
      occurrence[3]+=shift
      occurrence[4]+=shift
    }
    const b=tetheredBubble(occurrence,j)
    const {ox,contact,r,x,y,growth,age,squeeze,turn}=b
    if(t<b.born-.7||age>5.6)continue
    const grab=step(-1,.24,age)
    const recoil=step(0,.51,age)
    const taut=step(-.43,.17,age)*step(.96,.16,age)
    const base=tuftTop(ox)
    const n=j===3?39:21
    fade(.88*growth,()=>{
      glow(ox,base+8,site[5]*1.6,site[5]*.57,'#0d263d',.74)
      glow(ox-7,base-6,site[5]*.97,site[5]*.23,'#d2f66b',.71*matLight(x,y))
    })
    if(r>.01&&b.popped<1){
      const dome=()=>{
        const beam=poolSun()
        const lit=beam.clarity*peak(microX(x),beam.center,101)
        if(lit>.01)glow(x-r*.33,y-r*.55,3.4*r,r*1.81,'#ffdd6c',lit*.63)
        pearl(x,y,r,squeeze,turn,j)
      }
      const surface=step(.86,1,b.drift)
      if(surface>.001)fade(surface*(1-b.popped),()=>{
        const gleam=.5+.43*matLight(x,y)
        glow(x,y,r*1.84,r*1.31,'#fffba7',gleam*.52*(1-b.popped))
        oval('#103555a3',x,b.level,r*1.01,r*.34)
        ring('#b5f9d5d4',r*.041,x,b.level,r*.91,r*.26)
      })
      if(b.popped<.001)dome()
      else{
        // Once a hole opens in the cap its rim retreats down the sides,
        // leaving a momentary pit as water flows back in from the edges.
        const u=b.popped
        const cut=y+r*(u*1.86-.94)
        const lip=[]
        for(let i=-20;i<=20;i++){
          const f=i/20
          const v=sin(PI*u)
          lip.push(x+f*r*1.31,cut+v*r*(.24-.63*f*f+.071*cos(11*f+j)+.026*sin(f*23+j)))
        }
        const extent=r*sqrt(max(.0001,1-(2*u-1)**2))
        clip([...lip,x+r*2,y+r*2,x-r*2,y+r*2],dome)
        clip([x-extent,y-2*r,x+extent,y-2*r,x+extent,y+2*r,x-extent,y+2*r],()=>{
          line('#fffde6e3',r*.061,lip)
          line('#cefdd77e',r*.13,lip)
        })
      }
    }
    if(growth>.001){
      // Filaments drape over the sphere. Retain the attachment at the
      // crest through takeoff, then let the filaments relax one by one.
      for(let i=0;i<n;i++){
        const u=2*habit(i*47+j*197)-1
        const key=83*j+i*171
        const hold=step(.76*habit(key)+.49,.57*habit(key)-.09,age)
        const root=ox+u*site[5]*.81+site[5]*.34*(habit(key+27)-.5)
        const yy=tuftTop(root)+14
        const scale=(.41+habit(key+8))*growth
        const angle=PI*.5-u*(.97+.29*habit(key+3))
        const tx=x+r*cos(angle)
        const ty=y+r*sin(angle)*(.826-.109*abs(u))
        const loose=root+18*turn+23*sin(4.21*t+i)*(.16+.67*taut)
        const w=lerp(loose,tx,hold)
        const h=lerp(yy-13-26*scale,ty-(12+11*habit(key+17))*abs(u),hold)
        const path=new Path2D()
        path.moveTo(root,yy)
        const loop=(habit(key+21)-.47)*44
        const bend=(habit(key+18)-.53)*38
        const dx=turn*16+4.31*cos(2.17*t+key)
        path.bezierCurveTo(root-12*u+loop+dx,yy-17,w-(17+11*grab)*u+dx+bend,h+13+31*taut,w,h)
        line(i%3?'#3d8a50':'#195653',4.31*scale,path)
        line(i%2?'#c9e571':'#ddbc61',1.91*scale,path)
        if(i%5===0)oval('#faffad',w,h,1.51*scale)
      }
    }
    if(age>-.09&&age<2.59)field(53,12172+j,i=>{
      const dt=age-rand(-.09,.43)
      const phase=dt/rand(.49,2.16)
      if(phase<=0||phase>=1)return
      const s=sin(PI*phase)
      const dx=rand(-52,52)
      const px=ox+dx+dt*(19*turn+dx*.56)
      const py=contact-18-dt*rand(52,146)+dt*dt*51
      const size=rand(.83,3.64)*s
      oval(i%3?'#e0ea78':'#e9ad5f',px,py,size,size*.69,.5*t+i)
    })
    if(age>0&&age<4.4)field(11,j+857,i=>{
      const delay=rand(.11,.98)
      const dt=age-delay
      if(dt<0)return
      const f=ramp(0,rand(2.01,4.27),dt)
      if(f===1)return
      const a=rand(-.72,.72)
      const len=rand(-19,27)
      const xx=ox+site[5]*a+(x-ox)*f+len*sin(5*f)
      const yy=lerp(contact-16,b.level,f*f)
      const size=rand(2.11,10.62)*during(0,.16,.74,1,f)
      pearl(xx,yy,size,0,0,i,false)
    })
  }
}
function escapeBubbles(){
  for(const [j,site] of matSites.entries()){
    const b=tetheredBubble(site,j)
    const dt=b.age-b.vmax-.26
    if(dt<=0||dt>3.13)continue
    const loc=tetheredBubble(site,j,b.free+b.vmax+.26)
    const px=microX(loc.x)
    const y=microY(b.level)
    const size=site[5]*matScale
    place(px,y,size,0,()=>{
      // Capillary waves propagate outwards. Only short arcs of each
      // crest send the reflection of the sun back to the viewer.
      for(let k=0;k<3;k++){
        const u=(dt-.09-.139*k)/(2.48-.074*k)
        if(u<0||u>=1)continue
        const r=.79+10.31*(u*1.37-.37*u*u)
        const radius=.27*r*1.014
        const s=step(0,.094,u)*(1-u)**1.66
        const v=-1.44*u
        const high=[],base=[]
        for(let a=0;a<=74;a++){
          const angle=TAU*a/74
          const dx=r*cos(angle)+v
          const wave=.028*sin(7*angle-.7*dt)+.013*cos(20*angle+dt*4)
          const dz=radius*sin(angle)+wave*r*.57
          high.push(dx,dz)
          base.push(dx,dz+.1)
        }
        line('#0a3746'+alphaHex(.64*s),.16,base)
        line('#ddfaca'+alphaHex(.63*s),.061,high)
        for(let a=0;a<7;a++){
          const loc=floor(9.71*a+3.71*cos(a*8+t+k)+4)
          const arc=high.slice(2*loc,2*(loc+3+floor(3*habit(k*117+a))))
          line('#ffffdc'+alphaHex(.94*s),.08+.035*cos(k+a+t),arc)
        }
      }
      if(dt<.92){
        const swell=during(.12,.27,.47,.84,dt)
        const jet=step(.16,.36,dt)*step(.71,.36,dt)
        const col=wash(-1.43,.4,'#fffacb','#a6e6c7','#1d98a5','#056070')
        fade(swell,()=>{
          const rx=1.11-.42*jet
          const h=1.04*jet
          oval('#0d4a5d8b',0,.077,rx,.23)
          const lip=new Path2D()
          lip.moveTo(-rx,0)
          lip.bezierCurveTo(-rx*.29,0,-.31,-h*.64,-.19,-h)
          lip.quadraticCurveTo(-.099,-h-.18,.05,-h)
          lip.bezierCurveTo(.12,-.42*h,.37,.04,rx,0)
          shape(col,lip)
          line('#fffcea',.069,lip)
          line('#bdecd3',.065,[-.51,.014,-.31,-h*.37,-.18,-h*.9])
          ring('#e1ffcc',.059,0,0,rx,.24,0,PI)
        })
        const p=(dt-.27)/.53
        if(p>0&&p<1){
          const v=-1.22*(1-p)-5.4*p*(1-p)
          pearl(-.09-p*.21,v,.17,0,0,j,false)
        }
      }
      field(j===3?24:9,2373+j,i=>{
        const life=rand(.32,1.11)
        const f=(dt-rand(.033,.16))/life
        if(f<0||f>=1)return
        const a=rand(0,TAU)
        const r=rand(.53,.95)+f*rand(.69,2.28)
        const h=rand(.41,1.46)
        const speed=.9-1.8*f
        const u=cos(a)*r-.4*f
        const w=.22*sin(a)*r-4*h*f*(1-f)-(1-f)*.71
        const d=rand(.031,.107)*step(1,.89,f)
        oval(i%3?'#fffcc7':'#b6eaca',u,w,d*.74,d*(.81+abs(speed)),atan2(cos(a)*.51,speed))
        if(d>.052)oval('#fffef1',u-.024,w-.02,d*.53)
      })
    })
  }
}
function oxygenOasis(){
  const daylight=during(48,57,82,91)
  if(daylight>.002)fade(daylight,()=>place(oasisX,oasisY,matScale,0,()=>{
    poolWindow()
    waterDust(false)
    suspendedColony(0)
    submergedLedge()
    trappedGas()
    suspendedColony(1)
    waterDust(true)
  }))
}

// At a distance only a little light travels through the surface and
// back to the eye. The boundary is a slope on the pool floor. Alpha is
// applied to the complete mass, not repeatedly to overlapping cells.
const matBuffer=document.createElement('canvas')
const matInk=matBuffer.getContext('2d')
function submergedLedge(){
  const m=c.getTransform()
  const x0=max(0,floor(m.e-m.a*1742)),y0=max(0,floor(m.f-544*m.d))
  const width=min(c.canvas.width,Math.ceil(m.e+m.a*1742))-x0
  const height=min(c.canvas.height,Math.ceil(m.f+599*m.d))-y0
  if(width<=0||height<=0)return
  const ctx=c
  if(matBuffer.width<width||matBuffer.height<height){
    matBuffer.width=max(matBuffer.width,Math.ceil(width/320)*320)
    matBuffer.height=max(matBuffer.height,Math.ceil(height/180)*180)
  }
  matInk.save()
  matInk.setTransform(1,0,0,1,0,0)
  matInk.clearRect(0,0,width,height)
  matInk.setTransform(m.a,0,0,m.d,m.e-x0,m.f-y0)
  matInk.lineJoin='round';matInk.lineCap='round'
  c=matInk
  try{
    for(let j=0;j<=2;j++){
      thicket(j)
      livingMat(j)
      if(j===1)trappedGrains()
    }
    c.globalCompositeOperation='destination-in'
    place(0,52,1664,0,()=>{
      const g=c.createRadialGradient(0,0,.126,0,0,1)
      g.addColorStop(0,'#ffffff')
      g.addColorStop(.41,'#fff')
      g.addColorStop(.64,'#ffffffa6')
      g.addColorStop(.89,'#ffffff14')
      g.addColorStop(1,'#ffffff00')
      box(g,-2,-2,4,4)
    },513)
  }finally{
    c=ctx
    matInk.restore()
  }
  c.save()
  c.setTransform(1,0,0,1,0,0)
  c.globalAlpha*=.31+.69*step(1.9,2.68,bay.zoom)
  c.drawImage(matBuffer,0,0,width,height,x0,y0,width,height)
  c.restore()
}
// Mineral grains drift into the filaments. Each sticks at a fixed
// point of the living layer. The suspended ones travel with the undertow.
function trappedGrains(){
  const energy=magnitude()
  if(energy<.006)return
  fade(energy,()=>field(247,86414,i=>{
    const x=rand(-1021,1011),y=tuftTop(x)+rand(-8,9)
    const at=rand(63.24,80.81)
    const elapsed=t-at
    const u=min(0,elapsed)
    if(elapsed< -5)return
    const xx=x-27*u+23*(sin(u*1.54+i)-sin(i))+17*u*tidePush(x)
    const yy=y+68*u-22*sin(u*2.41)
    const d=rand(.62,3.14)
    const col=i%5===1?'#ffce76':i%3?'#dc7742':'#ffedb3'
    oval(col+alphaHex(.71*step(-4.97,-4,elapsed)),xx,yy,d,d*.76,i+u*2.87)
    if(d>2.37)glow(xx,yy,d*4,d*4,col,.24*step(-4.97,-4,elapsed))
  }))
}
function suspendedColony(side){
  const focus=step(2.01,3.22,bay.zoom)
  if(focus<.004)return
  // Free filaments tangle with one another then slip apart. Their
  // shared drift is much faster than their movement relative to the water.
  fade(focus,()=>{
    const ink=side?['#fac969','#7ad898','#ecc660']:['#83c988','#cde388','#eaa769']
    const n=side?4:14
    field(n,18471+side,i=>{
      const speed=rand(.63,1.67)*(side?1.38:.89)
      const seed=rand(-1073,1148)
      const px=seed+poolFlow(seed,t)*speed+123
      const y=rand(-381,42)
      const py=y+rand(22,48)*sin(t*.77+i)
      const size=rand(2.34,4.81)*(side?1.61:.68)
      const length=rand(12,29)*size
      const angle=rand(-.91,.79)+.76*sin(.76*t+i)
      const tilt=.38+.61*sin(t*.87+i)
      const flow=tidePush(px)
      const q=.61+.39*matLight(px,py)
      const opacity=(side?.84:.57)*q
      const color=ink[i%3]
      const N=26
      const pos=(u,w)=>{
        const a=angle+tilt*cos(u*4.17+.62*t+i)
        const h=size*(5.77*sin(5.42*u-t*.81+i)+flow*5.89)
        return [px+u*length*cos(a)-h*sin(a)+w*size,py+u*length*sin(a)+h*cos(a)]
      }
      const strand=[]
      for(let j=0;j<=N;j++)strand.push(...pos(j/N,0))
      fade(opacity,()=>{
        line('#14414c8b',size*1.83,strand)
        line(color+'91',size*1.54,strand)
        const cells=new Path2D(),gold=new Path2D(),glints=new Path2D()
        for(let j=0;j<N;j++){
          const x=strand[j*2],y=strand[j*2+1]
          const r=size*(.43+habit(i+j*91)*.206)
          spot(j%7?cells:gold,x,y,r,r*.85,.43)
          spot(glints,x-.23*size,y-.17*size,r*.32)
        }
        shape(color,cells)
        shape('#ffe998',gold)
        shape('#ecffdc',glints)
      })
    })
    // Clumps of tiny cells turn slowly as one. The colour and opacity
    // follow their depth and the moving bands of sunlight.
    if(!side)field(21,8426,i=>{
      const center=rand(-1021,1224)
      const h=rand(-421,108)
      const age=t-rand(62,74)
      const size=rand(.47,1.34)
      const x=center-61*age+53*sin(.74*t+i)
      const y=h+36*cos(.91*t+i)
      const k=.42+.44*matLight(x,y)
      const col=i%3===1?'#fac471':'#a4d981'
      const ct=i%5+6
      glow(x,y,36*size,32*size,col,.24*k)
      for(let j=0;j<ct;j++){
        const a=2.39*j+.69*t+i
        const r=1.2+rand(1.71,4.17)*size
        const px=x+cos(a)*6.61*size*sqrt(j)
        const py=y+sin(a)*5.61*size*sqrt(j)
        oval('#1254669c',px,py,r*1.37)
        oval(col+alphaHex(k),px,py,r)
        oval('#fffbc39e',px-r*.28,py-r*.38,r*.41)
      }
    })
  })
}
