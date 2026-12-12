// The pulse of water below the falls travels down the slope. Its first
// front carries suspended sediment. The return flow lifts a second cloud.
function currentLoad(x,clock){
  const phase=clock-(x-1640)/73
  return 1.11*peak(phase,132.68,1.89)-.66*peak(phase,136,1.85)+
    .83*peak(phase,141.08,1.53)-.42*peak(phase,142.91,1.24)
}
function turbidityCurrent(){
  if(!onScreen(2260,1434))return
  const time=playhead
  // Streams of flocculated silt trace the two eddies after each pulse.
  field(362,8725,j=>{
    const anchor=rand(1301,2697)
    const row=time-(anchor-1640)/73
    const age=row-(j%3===0?141.13:132.91)+rand(-1.54,1.28)
    if(age< -3||age>9)return
    const progress=ramp(-3,9,age)
    const x=anchor+step(-1.81,1.9,age)*182+age*14+24*cos(age*.91+anchor*.012)
    const lift=rand(84,338)*peak(age,1.93,3.14)
    const eddy=14*sin(1.51*age+j*.36)
    const y=bedY(x)-lift+eddy-rand(12,67)
    const power=sin(PI*progress)*.91
    const radius=rand(.31,2.21)
    if(j%10===1)glow(x,y,rand(61,149),rand(17,41),'#90ede0',power*.19)
    else{
      const col=pick(['#add8cc','#92aead','#fff3ae','#edf6de'])
      oval(col+alphaHex(power),x,y,radius*1.42,radius*.69,cos(j+.49*t))
    }
  })
  field(87,8563,j=>{
    const x=rand(1508,2563)
    const y=bedY(x)
    const wave=currentLoad(x,t)
    const amount=positive(wave)
    const f=loop(t*.19+.61*rand()+j*.017)
    const a=amount*sin(f*PI)
    if(a<.018)return
    const r=rand(21,131)*(.31+.62*f)
    glow(x+f*87,y-31-143*f,r*1.37,r*.74,'#c9d8b0',a*.24)
  })
  // Caustic bands fold and separate as bright water passes over the ledge.
  for(let j=0;j<6;j++){
    const x0=1460+(t-125)*29+j*308
    const s=during(122,130,155,164)
    const str=(.5+.45*cos(1.33*t+j*3.19))*s
    if(!onScreen(x0,390)||str<.016)continue
    const x=x0+47*cos(t*.6+j),y=bedY(x)
    // The source is a patch of moving sea, so the cone has a soft
    // penumbra and a brighter filament inside it, even in deep water.
    const grad=wash(478,y,'#fff3b200',skyInk([255,242,183],.019*str),skyInk([223,255,199],.007*str))
    for(let i=0;i<6;i++){
      const w=3+6.7*i
      const f=33+37*i
      const dx=11*sin(.87*t+j+i*.5)
      shape(grad,[x+285-w,452,x+285+w,452,x-82+f+dx,y,x-82-f+dx,y])
    }
    glow(x,y-37,164,67,'#efda91',str*.31)
  }
}
// Ovoid comb jellies. Eight groups of three fine ciliary rows wrap around
// the animal. The light travels down successive paddles in a metachronal
// wave, independent of the roll of the transparent body.
const rainbow=['#6ef3e6','#a4c1ff','#b29cf4','#fe9ec0','#ffe6a9','#e2ffae','#8beaec']
// Sample the spectral band once. Each paddle still has its own phase
// and its angle of incidence follows the living surface of the animal.
const prism=Array.from({length:384},(_,i)=>{
  const f=i/64,j=floor(f)
  return mixInk(rainbow[j],rainbow[j+1],f-j)
})
const combRows=Array.from({length:24},(_,i)=>TAU*(floor(i/3)/8+((i%3)-1)*.021))
function combJelly(x,y,s,angle,id,depth){
  place(x,y,s,angle,()=>{
    const sway=.053*sin(t*2.34+id)-.064*cos(t*1.09+id)
    const roll=t*.39+id*.8+.12*sin(t*.94)
    const point=(a,u)=>{
      const v=PI*u
      const wide=(.24+.82*sin(v)**.681)*(1+.03*cos(t*3+u*3+id))
      const r=46*wide
      return [r*sin(a)+4*sin(3*u+id+t*.88),-63+126*u+cos(a)*r*.22]
    }
    const body=new Path2D()
    for(let side of [-1,1]){
      for(let j=0;j<=30;j++){
        const u=side<0?1-j/30:j/30
        body.lineTo(...point(PI*.5*side,u))
      }
    }
    body.closePath()
    shape(across(-50,48,'#8df3d968','#84d6ca16','#77c8d029','#fffbc975'),body)
    // The faint interior is visible through the near side.
    clip(body,()=>{
      for(let side of [-1,1]){
        const path=[]
        for(let j=0;j<18;j++){
          const u=j/17
          path.push(side*18*sin(u*PI)+4*sin(3*u+id+t*.88),u*112-58)
        }
        line('#ffaf9f77',5,path)
        line('#ffdeb2a6',1.75,path)
      }
      // All 24 rows share the same horizontal sections. The radius,
      // centre and twist only have to be evaluated once per section.
      const steps=s>.49?23:11
      const rings=[]
      for(let k=0;k<=steps;k++){
        const u=k/steps,v=PI*u
        const wide=(.24+.82*sin(v)**.681)*(1+.03*cos(t*3+u*3+id))
        const twist=sway*sin(v)+.07*sin(2*v-id+t*.61)
        rings.push({r:46*wide,dx:4*sin(3*u+id+t*.88),y:-63+126*u,phase:2.8*u-t*.96+id,
          cos:cos(twist),sin:sin(twist)})
      }
      const opacity=c.globalAlpha
      for(const offset of combRows){
        const theta=roll+offset
        const ca=cos(theta),sa=sin(theta),nearness=.51+.49*ca
        const visible=step(.073,.19,nearness)
        if(!visible)continue
        const path=new Path2D()
        const alpha=opacity*nearness*visible
        c.lineWidth=2.39
        for(let k=0;k<=steps;k++){
          const row=rings[k]
          const x=row.dx+row.r*(sa*row.cos+ca*row.sin)
          const y=row.y+.22*row.r*(ca*row.cos-sa*row.sin)
          path.lineTo(x,y)
          if(k&&s>=.27){
            const phase=loop(row.phase+.27*sa)*6
            const pulse=.28+.72*peak(phase,2.63,1.74)
            c.globalAlpha=alpha*.85*pulse
            c.strokeStyle=prism[floor(phase*64)]
            c.beginPath()
            c.moveTo(x-.96,y)
            c.lineTo(x+.96,y-1.3)
            c.stroke()
          }
        }
        c.globalAlpha=alpha*.74
        line('#e3fff3',.84,path)
      }
      c.globalAlpha=opacity
    })
    line('#cdfff1de',1.34,body)
    oval('#b3e4d3',0,-61,6,2.7)
    ring('#ffd9a7',1.57,2,62,10,3.8)
    glow(-18,-32,42,39,'#ffffd2',.24+.09*cos(t*2.47+id))
  })
}
const combSwimmers=[
  [145.1,1962,12,.21,6.3],[146.7,1741,21,.28,2.6],[148.4,1917,21,.32,2.7],
  [150.1,2123,17,.66,4],[150.42,2194,27,.32,2.41],[151.7,1794,34,.53,6.3],
  [152.11,1912,29,.87,1.4],[153.12,2085,28,.31,2.3],[154,2112,24,.62,2.9],
  [155.4,2198,19,.26,4.9],[156.12,1961,29,1.01,2.06],[158.5,2184,31,.17,2.09],
  [159.7,2378,17,.24,1.12],[160.53,2221,26,.41,5.38],[162.2,2514,17,.19,2.51],
  [165.87,2380,9,.21,4.8]
]
function jellyDrift(near){
  for(let j=0;j<combSwimmers.length;j++){
    const [start,origin,speed,size,ph]=combSwimmers[j]
    const a=t-start
    if(a<-6.3||a>19.9||near!==(size>.49))continue
    const f=during(-6.3,-2.61,16.72,19.85,a)
    const x=origin+speed*a+22*sin(.53*t+ph)+69*step(1,4.94,a)
    const y=1187-a*(38+6*cos(ph))+12*cos(t*.69+ph)+38*sin(x*.012)
    if(!inLens(x,y,123*size))continue
    const roll=.31+.22*cos(a*.56)+.25*current(x,y)
    fade(f*step(1363,1191,y)*(near?.96:.62),()=>{
      glow(x,y,109*size,118*size,'#66ebf3',.18)
      combJelly(x,y,size,roll,j,near)
    })
  }
}


function shrimpCloud(near){
  const [X,Y]=swimmerAt(t)
  field(31,9712,j=>{
    const center=rand(2391,3311),depth=rand(0,1)
    if((depth>.71)!==near)return
    const start=163+(center-2384)/84+rand(-2,.71)
    const panic=peak(t,start,.44)+.54*peak(t,start+1.03,.3)
    const escape=step(start-.68,start+.64)
    const drift=rand(.21,.46)
    const x=center+8*(t-168)+33*cos(.48*t+j)+escape*rand(34,131)
    if(!onScreen(x,130))return
    const base=bedY(center)-rand(48,228)
    const y=base-escape*rand(43,276)+11*sin(t*1.32+j)-panic*8
    const power=.27+.73*step(116,271,hypot(x-X,y-Y))
    const scale=rand(.31,.59)*(.71+.56*depth)
    const angle=.36*sin(t*.91+j)-escape*.22-.71*panic
    fade(during(149,158,181,189)*(.54+.31*depth)*(near?power:1),()=>place(x,y,scale,angle+drift*.32,()=>{
      const tail=sin(t*5+j)*.22+panic*.69
      line('#ffefbf',1.1,[9,0,33,-11,54,-9+4*sin(t*4+j)])
      line('#96d4cb',1.2,[11,2,27,8,49,3*sin(t*3+j)])
      for(let i=0;i<6;i++){
        const phase=t*11+j+i*.84
        line('#e9ddc7',1.4,[10-4*i,0,7-4*i,7,3-4*i+3*cos(phase),14+3*sin(phase)])
      }
      place(-8,-1,1,-tail,()=>{
        for(let i=0;i<5;i++){
          oval(i%2?'#f8b774':'#e5825c',-6*i,.39*i*i,6.6,6-.56*i,-.17*i)
        }
        shape('#f4c890',[-24,5,-43,8,-37,14,-34,23,-23,9])
      })
      shape('#ffae78','M-13 2Q-17 -16 6 -12L21 -5Q12 6 -13 2')
      line('#ffefbf',1.68,[-11,-6,-3,-11,6,-10,14,-6])
      oval('#15283e',12,-7,3.06)
      oval('#fff5c7',13,-8.31,1.29)
    }))
  })
}
// A tail-flip is a fast backwards escape followed by a much longer
// coasting interval. The whole curve passes just between the two arms.
const escapeTrack=[
 [154,2640,1180,.1,.39],[160,2816,1117,.22,.54],[164,2924,1030,.14,.76],
 [166.34,2942,956,-.41,.87],[167.5,2927,949,-.07,.93],
 [168.21,2920,952,-.15,1],[168.47,2914,955,-.11,1.06],
 [168.59,2931,958,-.16,1.08],[168.83,3031,1003,-.41,1.04],
 [169.23,3088,1017,-.06,.96],[169.53,3124,1037,-.18,.93],
 [170.27,3168,1067,-.08,.91],[172.57,3173,1096,-.09,.87],
 [173.36,3151,1112,.17,.95],[173.51,3174,1074,.49,.91],
 [173.76,3236,993,.71,.79],[174.41,3297,943,.46,.71],
 [174.63,3347,904,.73,.6],[175.7,3411,846,.54,.52],
 [177.9,3477,791,.32,.39],[182,3649,702,-.13,.24]
]
function escapee(){
  if(t<154||t>182)return
  const [x,y,tilt,sz]=travel(escapeTrack,t)
  if(!onScreen(x,125))return
  const snap=peak(t,168.61,.113)+.74*peak(t,169.4,.112)+peak(t,173.47,.101)+.72*peak(t,174.54,.107)
  const phase=t*12.4+.41*sin(3.14*t)
  const body=t*2.13
  const wiggle=1.6*sin(body)
  const light=rayLight(x,y)
  const level=during(154,159,176,181.7)
  fade(level,()=>place(x,y+wiggle,-sz,-tilt,()=>{
    const streamers=new Path2D()
    for(let k of [-1,1]){
      streamers.moveTo(15,-3)
      for(let n=1;n<=25;n++){
        const u=n/25
        streamers.lineTo(14+(46+k*16)*u+u*3.7*cos(2.84*t-u*5),-4-11*u*k+u*5.7*sin(3.61*t-u*7)+snap*u*7)
      }
    }
    line('#fff6bf',.79,streamers)
    for(let n=0;n<10;n++){
      const f=phase+n*.71
      const a=11-n*2.69
      const y1=2+1.43*sin(f)
      line('#ffce7d',1.43,[a,-1,a-1+2.86*cos(f),5+y1,a-5+4*cos(f-.7),13+3.61*sin(f)])
    }
    let a=-9,b=-6
    for(let i=0;i<7;i++){
      const k=i/6,theta=.14*k*k+(.76+.13*sin(body-k))*k-.17+snap*(2.43*k+.31)
      const x2=a-5.11*cos(theta),y2=b+5.11*sin(theta)
      const r=10*(1-.64*k)
      line('#882e40',r+1,[a,b,x2,y2])
      line('#eb6850',r,[a,b,x2,y2])
      line('#ffcd78',r*.53,[a,b-1.6,x2,y2-1.61])
      line('#fff8b9',1.25,[a-.31*r*sin(theta),b-.48*r*cos(theta),a+.42*r*sin(theta),b+.39*r*cos(theta)])
      a=x2;b=y2
      if(i===6){
        place(a,b,1,-theta,()=>{
          for(let j=-1;j<=1;j++){
            const f=j*(.31+.21*snap)
            drawRounded(j===1?'#ec6f4f':'#ffb472',[[2,0],[-13,14*f-5],[-15,17*f],[-14,16*f+6]])
            line('#fff4ad',1.1,[0,0,-14,16*f])
          }
        })
      }
    }
    shape(wash(-16,3,'#fff1aa','#ff9450','#ce4547'),'M-13 0Q-20 -20 6 -15L24 -7L17 -6Q10 5 -13 0')
    line('#ffe790',1.77,'M-14 -9Q-2 -21 13 -11')
    oval('#522839',4,-7,2,2)
    oval('#182439',13,-9,4.37)
    oval('#fff9cb',14.42,-10.6,1.93)
    glow(4,-7,42,26,'#ffe498',.14+.18*light)
  },sz))
  for(const when of [168.52,169.34,173.39,174.43]){
    const age=t-when
    if(age<0||age>1.61)continue
    const [x0,y0]=travel(escapeTrack,when)
    const [x1,y1]=travel(escapeTrack,when+.18)
    const dir=atan2(y1-y0,x1-x0)
    field(16,722,j=>{
      const u=limit(age/rand(.72,1.62))
      const r=rand(-1.4,1.4)+dir
      const k=rand(15,66)*(1-(1-u)**2)
      oval('#f7f7c2'+alphaHex(.79*sin(u*PI)),x0-k*cos(r),y0-k*sin(r),rand(.53,1.95),.6,r)
    })
  }
}
