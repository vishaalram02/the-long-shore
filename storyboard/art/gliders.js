// Long-tailed Jurassic fliers. Unlike the later birds, one long finger
// carries the outer wing. The flat tail vane turns with the tail itself.
function glider(frame,phase,power,aim,shade,near=true){
  const {dot,VIEW}=birds
  const tr=projectFrame(frame)
  const [far,close]=sideOrder(frame)
  const body=near?'#463738':shade
  const back=near?'#633a31':shade
  const tip=near?'#3d2634':shade
  const brim=near?'#ffca76':shade
  const breast=near?'#e6ac65':shade
  const puff=sin(phase-.63)*power
  function surface(side){
    const home=side===close
    const stroke=phase+.19*sin(phase)+side*.039
    const up=cos(stroke)
    const fold=positive(up)*power
    const raise=sin(stroke)*power
    const lift=.13+.71*raise-.08*aim
    const sweep=.13+.091*cos(stroke)*power-.19*fold
    const z=k=>side*k
    // The elbow trails the shoulder, the wrist reaches forward, and
    // the tip of the finger lags about a sixth of a cycle behind the wrist.
    const shoulder=[11,5,z(6)]
    const elbow=[-12-8*fold,5+34*sin(lift),z(6+34*cos(lift))]
    const wrist=[22+13*sweep-26*fold,elbow[1]+43*sin(lift+.19),elbow[2]+z((40-14*fold)*cos(lift+.19))]
    const distal=(u)=>{
      const bend=.052+.92*power*sin(stroke-.87*u-.11)+.27*fold-.14*aim
      const angle=.51*lift+.49*bend
      return [
        wrist[0]-u*(21+27*u+27*fold+14*raise),
        wrist[1]+u*113*sin(angle)+u*(1-u)*(.73+17*cos(stroke)*power),
        wrist[2]+z(u*(111-21*fold)*cos(angle))
      ]
    }
    const ankle=[-51+2*side,-11+4*aim,z(14.4)]
    const hand=distal(1)
    const membrane=(u,v)=>{
      let front
      if(u<.21)front=birds.between(shoulder,elbow,u/.21)
      else if(u<.43)front=birds.between(elbow,wrist,(u-.21)/.22)
      else front=distal((u-.43)/.57)
      const lift=(8+5*up*power)*sin(PI*u)
      const stretch=.3+.66*step(.04,.54,u)
      const r=birds.between(ankle,hand,u)
      const lag=sin(PI*u)*(.67+.31*cos(3.8*u-stroke))
      const back=[r[0]+(.79+.21*fold)*15*sin(u*PI),
        lerp(r[1],front[1]-4.6,stretch)+8.37*lag*power*cos(stroke-.71)-6.1*sin(u*PI),
        lerp(r[2],front[2],.8)-z(2.61*lag)]
      const out=birds.between(front,back,v)
      out[1]+=lift*4*v*(1-v)
      return tr(...out)
    }
    const skin=(a,b,v0,v1,n)=>{
      const path=[]
      for(let i=0;i<=n;i++)path.push(...membrane(lerp(a,b,i/n),v0))
      for(let i=n;i>=0;i--)path.push(...membrane(lerp(a,b,i/n),v1))
      return path
    }
    const opacity=(.79+.19*abs(dot(frame.S,VIEW)))
    const under=step(-.57,.28,side*(raise*.61-frame.S[1]))
    const surface=near?mixInk(home?'#a74c36':'#74363a',home?'#f29e53':'#b6503b',under):shade
    const section=skin(0,1,0,1,near?23:7)
    shape(near?surface+alphaHex(opacity):surface,section)
    if(!near){
      line(shade,4.2,[...tr(...shoulder),...tr(...elbow),...tr(...wrist),...tr(...hand)])
      return
    }
    shape('#511e3566',skin(0,.81,.57,.96,18))
    shape('#ffbb6764',skin(.41,.94,.1,.49,18))
    shape('#342233cc',skin(.78,1,0,1,9))
    const rear=new Path2D(),rays=new Path2D(),pleats=new Path2D()
    rear.moveTo(...tr(...ankle))
    for(let i=1;i<=31;i++){
      const u=i/31
      rear.lineTo(...membrane(u,1))
      const q=membrane(u*.83,.07),end=membrane(u,.98)
      const path=i%3===1?pleats:rays
      path.moveTo(...q)
      path.quadraticCurveTo(...membrane(u*.91,.52),...end)
    }
    line('#411b30af',.98,rays)
    line('#fdc57dbc',.94,pleats)
    line(tip,2.47,rear)
    const leading=[...tr(...shoulder),...tr(...elbow),...tr(...wrist)]
    line(tip,6.33,leading)
    line('#ea914f',2.46,leading)
    const finger=new Path2D()
    finger.moveTo(...tr(...wrist))
    for(let i=1;i<=14;i++)finger.lineTo(...tr(...distal(i/14)))
    line(tip,3.83,finger)
    line(brim,1.61,finger)
    for(let j=0;j<3;j++){
      const [a,b,h]=wrist
      line(tip,1.81,[...tr(...wrist),...tr(a+7+j*1.64,b+1,h+z(3*j)),...tr(a+10+j*1.64,b-2,h+z(4*j))])
    }
    line(tip,5.21,[...tr(-19,-4,side*4),...tr(...ankle)])
    for(let k=-1;k<=1;k++)line(tip,1.68,[...tr(...ankle),...tr(-62,-13+k*2,side*17)])
  }
  const rudder=.12*sin(t*2.39)+.34*frame.F[1]
  const tail=(u,v=0)=>tr(-33-u*137,3+rudder*u*61+v,u*19*sin(.82*t)*frame.S[1])
  line(body,near?3.51:4.11,[...tail(0),...tail(.84)])
  drawRounded(near?'#be563a':shade,[tail(.74),tail(.86,10.78),tail(1),tail(1),tail(.86,-10.78)])
  if(near){
    line(brim,1.21,[...tail(.74),...tail(.86,9.7),...tail(1)])
    line(tip,1.71,[...tail(.77),...tail(1)])
  }
  surface(far)
  drawRounded(body,[tr(-44,4,0),tr(7,19,0),tr(31,7,0),tr(13,-18,0),tr(-19,-9,0)])
  drawRounded(breast,[tr(-21,-4,0),tr(24,-1,0),tr(21,-16,0),tr(-3,-11,0)])
  const h=10+4.1*aim-2*puff
  line(back,18,[...tr(11,4,0),...tr(32,h,0),...tr(42,h+2,0)])
  const [hx,hy]=tr(46,h+4,0)
  oval(body,hx,hy,16.4,13.9)
  const beak=(u,v)=>tr(45+u,h+v-.21*u*aim,0)
  drawRounded(near?'#d77838':shade,[beak(0,11),beak(21,9),beak(69,4),beak(69,4),beak(24,-4),beak(-3,-8)])
  if(near){
    drawRounded('#ffe09b',[beak(-1,2),beak(9,5),beak(61,3),beak(16,1),beak(0,-6)])
    line(tip,1.77,[...beak(4,.3),...beak(59,3)])
    const [ex,ey]=tr(48,h+7,close*11)
    oval(brim,ex,ey,5.86)
    oval('#131b2d',ex,ey,4.23)
    oval('#fffbdf',ex+1.43,ey-1.41,1.56)
    line(brim,1.57,[...tr(-24,9,0),...tr(1,13,0),...tr(28,h+7,0)])
  }
  surface(close)
}
const swooping=[
 [282,6443,173,.23,3.21,-.04,-.23],[287,6031,116,.39,3.41,.11,.34],
 [290.7,5779,122,.47,3.82,-.17,.87],[292.6,5718,243,.61,4.28,-.31,.31],
 [294.9,5593,342,.85,3.89,-.14,-.35],[295.9,5504,319,.91,3.31,.21,-.77],
 [297.3,5284,198,.83,2.76,.31,-.21],[298.9,5037,146,.61,2.63,.09,.33],
 [302,4542,52,.4,2.74,.18,.47]
]
function pterosaurPass(){
  if(t<282||t>302)return
  const [x,y,s,yaw,pitch,roll]=travel(swooping)
  if(!onScreen(x,284))return
  const pulse=t*9.37+.67*sin(t*1.77)
  const beat=.04+.83*peak(t,288.71,1.81)+.74*peak(t,291.26,.68)+
    .84*peak(t,296.21,.91)+.68*peak(t,297.67,.58)+.56*peak(t,300.8,1.56)
  const sight=peak(t,293.51,1.9)
  const frame=birds.axes(yaw,pitch+.026*sin(pulse)*beat,roll+.11*sin(t*1.78))
  const h=y+.49*swell(x,y)+beat*s*4.31*cos(pulse)
  fade(.25*peak(t,294.85,1.62),()=>{
    const ground=478+swell(x,461)
    const cast=x+(ground-h)*.21
    place(cast,ground,s,0,()=>glider(frame,pulse,beat,sight,'#1c2632',false),s*.19)
    glow(cast,ground,161*s,15*s,'#212435',.53)
  })
  place(x,h,s,0,()=>glider(frame,pulse,beat,sight,null,true))
}
function distantGliders(){
  field(14,1610,i=>{
    const f=ramp(275+i*3.42,295+i*3.57)
    if(f<=0||f>=1)return
    const a=i%3===0?1-f:f
    const x=lerp(-395,2465,a)
    if(x<(bay.left-4300)*.67-164||x>(bay.left-4300)*.67+1384)return
    const z=sin(.42*t+i)
    const y=rand(61,236)+34*sin(t*.57+i*.36)
    const s=rand(.092,.307)*(.81+.21*z)
    const yaw=(i%3===0?PI:0)+.37*sin(t*.91+i)
    const frame=birds.axes(yaw,-.16*cos(t*.57+i*.36),.61*z+.22)
    const q=t*(7.12+rand(-.81,2.21))+i
    const power=.11+.72*step(-.53,.49,sin(t*1.41+i))
    place(x,y,s,0,()=>glider(frame,q,power,0,mixInk('#2d2639',bay.haze,.27-.21*s),false))
  })
}
