// A close umbrella of scale-tree leaves. The gust first bows the mass of
// the canopy, then the extending tips spring back in smaller travelling waves.
function scaleCrown(x,y,s,theta,col,lit,id,flow,open=1,broken=0){
  if(s<.003)return
  place(x,y,s,theta,()=>{
    const dark=mixInk(col,bay.shadow,.31)
    for(let j=0;j<10;j++){
      const u=j/9
      const q=id*2.33+j*3.5
      const key=id*121+j*457
      const leaf=step(habit(key)*.37,.71+.27*habit(key+39),open)
      const wilt=step(.57*habit(key+48),.9+.1*habit(key),broken)
      if(!leaf||wilt>=1)continue
      const curl=step(.24,.99,leaf)
      const a=(u-.5)*(1.11+2.2*curl)+wilt*1.13
      const w=(34+34*noise(q,id))*step(.001,.91,leaf)
      const tip=.84*flow+.17*cos(2.8*t+q)+.083*sin(4.91*t+j)
      const ux=sin(a),uy=-cos(a)
      const x2=w*ux+tip*9*leaf,y2=uy*w+23*abs(ux)*leaf+tip*7*leaf*cos(a)+14*wilt
      const side=j%3===0?lit:j%2===0?dark:col
      const p=new Path2D()
      p.moveTo(0,0)
      p.quadraticCurveTo(.32*w*ux-7*curl,.89*w*uy-21*leaf,x2,y2)
      p.quadraticCurveTo(.81*x2+9*curl,y2-27*leaf,0,4*leaf)
      const op=step(1,.77,wilt)
      shape(op<1?side+alphaHex(op):side,p)
      if(j%3===0){
        const v=new Path2D()
        v.moveTo(0,0)
        v.quadraticCurveTo(.54*w*ux,.75*w*uy-12*leaf,x2,y2)
        line('#e9f6a9'+alphaHex(.37*leaf*op),.81,v)
      }
    }
  })
}
// Each leaf starts at the height of its own canopy. As the inlet fills
// with leaves some stay on the surface, some curl, darken and sink.
function fallingScales(){
  if(t<217||t>283)return
  field(298,97742,j=>{
    const release=rand(219,256)+2.91*sin(j)
    const dt=t-release
    if(dt<0||dt>24.44)return
    const x0=rand(3891,5502),y0=rand(-96,112)
    const end=rand(469,624)
    const duration=rand(5.91,12.8)
    const u=limit(dt/duration)
    const air=1-step(.91,1,u)
    const v=positive(dt-duration)
    const arc=sin(u*PI)
    const reach=rand(107,357)
    const gust=airAt(x0,y0,.13,release)
    const flutter=2.37*dt+j*4.4
    const lateral=arc*(35*cos(2.13*dt+j)+23*sin(1.47*dt+j*.3))
    const xx=x0+u*reach*(.57+.74*gust)+lateral+v*7
    if(!onScreen(xx,78))return
    const y=lerp(y0,end,u**1.09)+arc*19*sin(flutter*.79)+(1-air)*swell(xx,end)+36*step(6.2,12.3,v)
    const ground=bedY(xx)
    if(y>=ground+12)return
    const r=rand(.16,.84)*(.65+.47*step(219,240))
    const a=air*(.28+sin(flutter)*.97+cos(flutter*1.61)*.68)
    const bright=mixInk('#aabc50','#ed964c',step(226,247,release))
    const ink=mixInk(bright,'#5a3232',step(245,257,release)*.37+.38*step(0,9,v))
    fade(step(0,.87,dt)*step(12.41,6.3,v)*step(ground+12,ground-7,y),()=>{
      place(xx,y,r,a,()=>{
        const w=.81+abs(cos(3.1*dt+j))*.87*air
        c.scale(1,w)
        shape(ink,'M-16 -1 Q-9 -7 18 0 Q7 6 -16 -1')
        line('#56362cb4',1.2,[-17,0,9,-.68])
      })
      if(v>0&&v<2.52){
        const k=v/2.52
        ring('#f7e6ac'+alphaHex((1-k)*.79),.81,xx-6*v,end,28*r*(.17+k),4*r*(.17+k))
      }
    })
  })
}
function forestDust(){
  const level=during(237,251,267,283)
  if(level<=.001)return
  fade(level,()=>{
    // Long suspended bands under the dying canopy. Shadows travel
    // rightward from the surviving gaps as the shafts widen.
    field(20,49189,i=>{
      const k=loop(t*rand(.025,.068)+rand())
      const x=3940+1710*k
      const y=rand(95,456)-149*k
      const width=rand(129,490)
      glow(x,y,width,rand(17,91),i%4?'#e0a064':'#93404a',.26*sin(k*PI))
    })
  })
}
// Tongues of flame follow an upward-moving bend. Hotter material at
// the base shows through the outer skin. Small tongues separate near the tip.
function boleFire(x,y,rise,seed){
  if(rise<.001)return
  const heat=rise*(.91+.09*cos(t*5.93+seed))
  const n=12
  const hot=peak(t,259.57+seed,.79)
  const wind=airAt(x,y)
  glow(x,y-37*heat,174*heat,122*heat,'#ff4c10',.86*heat)
  glow(x,y,121*heat,64*heat,'#ffc83d',.67)
  field(66,5621+1271*seed,j=>{
    const u=loop(rand()+t*rand(.36,.81))
    const xx=x+rand(-56,58)*heat+u*rand(97,258)*wind+18*cos(t*1.19+j)*u
    const yy=y-heat*u*rand(143,312)
    const w=(21+u*57)*rise
    const a=sin(u*PI)*.17*rise
    if(j%4)glow(xx,yy,w*1.2,w,'#421f2b',a)
    else oval('#ffce58'+alphaHex(a*4),xx,yy,1.49*rise,3.4*rise,.39)
  })
  field(19,3375+1621*seed,i=>{
    const xx=x+rand(-58,58)*rise
    const by=bedY(xx)+6
    const size=(.51+.29*hot+.47*noise(t*2.9+i,seed))*rand(38,147)*rise
    const w=rand(5,21)*rise
    const life=loop(t*rand(.49,.87)+rand())
    if(size<.31)return
    const curve=(u)=>{
      const age=3.7*t+seed*8.2+i*.83-u*7
      return xx+wind*u*u*97*rise+u*(11*sin(age)+6.3*cos(age*1.49))*rise
    }
    for(let layer=0;layer<3;layer++){
      const left=[],right=[]
      const effect=1-layer*.25
      for(let j=0;j<=n;j++){
        const f=j/n,u=f*effect
        const radius=w*(1-f)**.78*effect*(.65+.54*noise(u*4.1-t*3.67,i))
        left.push(curve(u)-radius,by-u*size)
        right.unshift(curve(u)+radius,by-u*size)
      }
      shape(['#ff592293','#ff9824b3','#ffe578e0'][layer],[...left,...right])
    }
    const u=1+life*.71
    oval('#ffd259'+alphaHex((1-life)*.86),curve(u),by-u*size,3.3*rise,7*rise,.22)
  })
}
function riverBurn(){
  const effort=during(244,259,261,277)
  if(effort<.002)return
  fade(effort,()=>insideBasin(()=>{
    for(let j=0;j<8;j++){
      const x=4346+156*j+19*cos(t*.81+j)
      const u=positive(sin(t*.53+j*.73))
      shimmer(x,439,33,149,'#ff9147',.59*u,4785+j,21)
    }
    shimmer(4731,481,51,167,'#ffdb66',.51,8431,39)
  }))
}
function charAndMoss(){
  if(t<TREE_HIT||t>338)return
  const hue=mixInk('#23142a','#132e32',step(264,295))
  const heat=during(255,260,263,275)
  const bloom=step(262,283)
  wetBark()
  const left=4690,right=5107
  const width=right-left
  field(137,66409,i=>{
    const x=rand(left,right),y=barkY(x)+rand(2,19)
    const at=rand(261.24,279.86)
    const k=step(at,at+rand(1.84,8.7))
    const size=rand(.63,1.6)
    const split=rand(9,34)
    const hot=heat*step(TREE_HIT,264)*(1-.77*bloom)
    if(hot>.003){
      const u=(x-left)/width
      const dx=rand(-16,3)
      const strength=.57+.43*sin(jitterTime(x,t))
      const v=peak(u,step(254,266),.38)
      oval('#ff7522'+alphaHex(v*strength*hot),x,y,rand(1,3),rand(.63,1.81))
      if(i%9===0)glow(x+dx,y,37,21,'#ff6e27',.55*strength*hot)
    }
    if(k>.01){
      const v=step(0,.61,k)
      const ink=mixInk(hue,i%3?'#4b7244':'#6f883b',v)
      oval(ink,x,y,9*size*k,3*size*k,-.21)
      if(i%3===0)oval('#99a84b',x-2,y-2*k,6*size*k,2.35*size*k,-.21)
    }
  })
  // Tiny bracket-like fruiting bodies along the damp side of the trunk.
  field(38,6812,j=>{
    const x=rand(left+21,right),y=barkY(x)+rand(9,24)
    const k=step(265.32+(x-left)*.023+j*.16,274.67+(x-left)*.021+j*.14)
    if(k<.005)return
    const size=rand(.19,.72)*k
    place(x,y,size,rand(-.41,.07),()=>{
      shape('#714236','M-19 1Q-4 -16 18 -5Q16 6 0 6Q-18 9 -19 1')
      line('#e6b76c',3.1,'M-18 1 Q1 8 17 -4')
      line('#b97942',2.43,'M-15 -1 Q-2 3 16 -5')
    })
  })
}
const jitterTime=(x,s)=>x*.76+s*4.87+sin(x*.49+s*3.41)

// The submerged end steams first. A little water remains trapped in the
// split bark after the steam has thinned and the air clears.
function wetBark(){
  if(t<TREE_HIT||t>290)return
  const steam=during(TREE_HIT,258.41,261.66,270.91)
  const dew=during(263,269,278,290)
  if(steam>.001)fade(steam,()=>field(76,7315,i=>{
    const x0=rand(4694,4882)
    const q=loop(t*rand(.13,.35)+rand())
    const age=4.16*q
    const x=x0+q*airAt(x0,563,age*.42)*112+q*26*sin(2.3*age+x0*.04)
    const h=rand(72,216)
    const y=615-h*q-4*cos(x*.031-q*9)
    const r=rand(12,37)*(.61+1.1*q)
    const pulse=sin(PI*q)*.124
    glow(x,y,r,r*.97,'#f9dfb5',pulse)
  }))
  if(dew>.003)fade(dew,()=>field(118,4701,i=>{
    const x=rand(4674,5107),y=barkY(x)+rand(1.81,28)
    const r=rand(.64,2.63)
    const a=.61+.39*sin(.054*x+t*2.36+1.8*noise(x,y))
    const v=loop(t*rand(.11,.34)+rand())
    const p=step(.49,1,v)
    const px=x-3*p,py=y+13*p*p
    const w=sin(v*PI)
    oval('#10273896',px,py+1.1,r*1.21*w,r*w)
    oval('#ffdc6b'+alphaHex(.86*a),px,py,r*w,.72*r*w)
    oval('#fff9cc'+alphaHex(.94*a),px-.37,py-.42,r*w*.49,r*w*.38)
  }))
}
