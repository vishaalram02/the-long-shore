
// Ballistic ejecta. Specify the launch time, time aloft, landing spot,
// height above the straight chord, and final diameter. The position is
// analytic so the little glowing chips follow the parent at the same age
// even if the viewer rewinds one frame at a time.
const boles=[
  [-.32,3.7,586,464,188,8],[.19,4.02,499,425,211,11],
  [.63,3.43,631,429,159,5],[.93,4.29,524,480,205,10],
  [1.17,4.06,419,427,177,7],[1.61,5.12,361,494,252,24],
  [1.96,4.76,275,454,214,13],[2.05,4.57,294,446,232,5],
  [2.14,4.94,180,442,213,9],[2.29,5.18,229,484,240,8],
  [2.58,4.77,306,447,211,5],[3.35,3.24,587,432,148,6],
  [4.8,3.41,609,463,165,4],[6.38,4.66,217,431,194,6],
  [6.47,5.01,286,461,188,4],[7.16,4.89,130,472,208,4],
  [9.9,4.6,448,417,202,6],[11,4.28,557,433,165,5],
  [11.4,3.13,468,452,116,7],[12.51,4.96,334,439,193,5],
  [13.1,4.46,300,433,153,6],[15.2,3.7,531,441,156,4]
]
const castPoint=(b,f)=>{
  const [start,duration,landing,sea,rise]=b
  const sx=801+.42*start
  const sy=192-6*step(0,17,start)
  return [lerp(sx,landing,.94*f+.06*f*f),lerp(sy,sea,f)-4*rise*f*(1-f)]
}
function lavaContact([launch,duration,,surface,rise,size]){
  return launch+duration-size*.91*duration/(surface-191+4*rise)
}
function bombs(){
  for(const [i,b] of boles.entries()){
    const [launch,duration,x0,y0,rise,size]=b
    const elapsed=playhead-launch,after=elapsed-duration
    if(elapsed<=0||after>7.1)continue
    const u=ramp(0,duration,elapsed)
    const [x,y]=castPoint(b,u)
    const hero=i===5
    const r0=size*(.18+.75*u)
    if(hero||size>=9){
      field(hero?57:16,8875+34*i,j=>{
        const k=loop(elapsed+rand(0,1.4),1.4)
        const age=elapsed-k
        if(age<0||age>duration)return
        const f=ramp(0,duration,age)
        const [a,v]=castPoint(b,f)
        const r=(.49+.7*f)*size
        // Once shed, a wisp retains a little of its parent's velocity.
        // Its launch site stays put as the fragment falls away.
        const dx=(x0-801-.42*launch)*(.94+.12*f)/duration
        const dy=(y0-192-4*rise*(1-2*f))/duration
        const xx=a+rand(-17,17)*k+(.12*dx+15*airAt(a,v,.07,launch+age))*k
        const yy=v+rand(-12,20)*k+.096*dy*k-11*k*k
        const shade=j%4===0?'#e17a32':'#472440'
        glow(xx,yy,r*(.7+1.78*k),r*(.6+1.79*k),shade,.43*step(0,.095,k)*(1-k/1.4)**1.42)
      })
    }
    if(after<.86){
      // Individual chips leave tangentially and cool before hitting.
      field(hero?32:6,8781+32*i,j=>{
        const k=loop(elapsed+rand(0,.86),.86)
        if(k>elapsed||k<after)return
        const [xx,yy]=castPoint(b,(elapsed-k)/duration)
        const f=(elapsed-k)/duration
        const dx=rand(-16,42)+.44*(x0-801-.42*launch)*(.94+.12*f)/duration
        const dy=rand(-22,33)+.51*(y0-192-4*rise*(1-2*f))/duration
        const yy0=yy+dy*k+2*rise/duration**2*k*k
        const ember=during(0,.058,.36,.86,k)*step(y0+1,y0-8,yy0)
        oval('#ffc548'+alphaHex(ember),xx+dx*k,yy0,r0*rand(.042,.133),r0*.079,-.61)
      })
      // The bottom of the hot fragment is hidden as soon as it hits.
      // Carry the same rock on into the pool at its incident velocity.
      const [ax,ay]=castPoint(b,elapsed/duration)
      fade(1-step(-.04,.24,after),()=>glow(ax,ay,r0*5,r0*5,'#ff631c',.83))
      clip([x0-1400,-600,x0+1400,-600,x0+1400,y0+1,x0-1400,y0+1],()=>place(ax,ay,r0,elapsed*2+i,()=>{
        const rock=shape('#761f29',[-1,.15,-.85,-.51,-.26,-1,.46,-.86,.97,-.14,.49,.91,-.38,.86])
        clip(rock,()=>{
          shape('#ff5510',[-1,.13,-.61,-.16,-.57,-.67,.36,-.98,.69,-.88,.21,-.52,-.02,.14,.2,.91,-.9,.58])
          line('#ffcc4e',.21,[-1,0,-.49,-.35,.17,-.25,.29,.34,.98,.13])
          line('#fda431',.13,[-.35,-.89,0,-.56,-.11,.12,.44,.78])
        })
        line('#fff3a3',.13,[-.94,.14,-.35,.83,.3,.89,.79,.48])
      }))
    }
    const contact=playhead-lavaContact(b)
    if(contact>0){
      moltenImpact(i,b,contact)
      if(hero)field(41,4499+i*59,j=>{
        const f=limit((after-rand(0,.81))/rand(2.67,5.66))
        if(f<=0||f>=1)return
        const x=x0+rand(-74,62)*f+102*f*f,y=y0-f*rand(98,215)
        glow(x,y,47*f+21,69*f+22,j%4?'#984039':'#fbaa53',.115*sin(f*PI))
      })
    }
  }
}
function compress(x,y){
  const radius=hypot(x-361,(y-494)*4.55)
  return peak(radius,221*(1-exp(-max(0,t-6.73)*.55)),28)*during(6.7,6.86,9.79,12.64)
}
// A hot seam propagates along fractures. First the skin turns orange at
// its edges, then thicker crust rafts in the foreground cover the glow.
function riftFront(){
  const heat=during(3,8.42,14,28)
  const burst=peak(t,6.87,.61)
  if(burst>.001)glow(361,510,481,256,'#ffc342',burst*.34)
  if(heat<=.001)return
  field(21,1421,i=>{
    const x=rand(51,1093)
    const y=bedY(x)
    const p=[x,y-6]
    let xx=x,yy=y-3
    for(let j=0;j<11;j++){
      xx+=rand(-48,37)
      yy+=rand(7,16)
      p.push(xx,max(yy,bedY(xx)+1))
    }
    const at=6.29+abs(x-361)/94+rand(-1,1)
    const v=step(at,at+3.2)
    const open=during(at,at+1.21,at+3,at+10)*heat
    if(open<=0)return
    pen('#381931',8.5*open,p,v)
    pen('#e04424',4.4*open,p,v)
    pen('#ffd447',1.81*open,p,v)
    const [a,b]=trace(p,v).slice(-2)
    glow(a,b,45,37,'#ff7824',open*.59)
  })
}

// Scree and steam share the center of the path over the four rock steps.
const chuteLine=[865,303,843,309,815,323,809,344,786,351,769,393,761,436,695,445,661,468,641,476,618,533]
const unitChute=polyline(chuteLine)
function steamSeams(){
  const steaming=during(14,27,35,51)
  if(!steaming)return
  field(132,55501,i=>{
    const f=loop(t*rand(.078,.31)+rand())
    const w=rand(12,51)
    const [x0,y0]=i%3?unitChute(.16+.82*rand()):[rand(414,746),rand(455,546)]
    const age=1-step(.66,1,f)
    const x=x0+9*cos(t+i)*f+f*f*92
    const y=y0-f*rand(97,190)
    const color=mixInk('#df7346','#e4deca',step(17,32))
    glow(x,y,(w*f+6)*1.4,w*f+10,color,(.08+.13*age)*steaming*sin(f*PI)**.7)
  })
}
function ravineStones(){
  const {hill,shadow,stone,haze}=bay
  const colors=flowColors(false)
  field(26,5391,i=>{
    const release=rand(33.45,46.28)
    const time=playhead-release
    if(time<0)return
    const [x0,y0]=unitChute(rand(.26,.65))
    const s=rand(.12,.62)*(i===2?1.73:1)
    const destX=x0-rand(62,156)
    const destY=526+rand(0,19)
    const life=rand(.9,1.9)
    const u=ramp(0,life,time)
    const xx=lerp(x0,destX,u)
    const yy=lerp(y0,destY,u*u)-abs(sin(2*PI*u))*13
    const v=step(0,.15,u)
    const after=positive(time-life)
    const sink=28*s*step(0,.36,after)
    if(v<.001)return
    if(after<.36)clip([xx-43,190,xx+43,190,xx+43,destY+2,xx-43,destY+2],()=>place(xx,yy+sink,s*v,u*7.4+after*3,()=>{
      shape(shadow,[-16,-9,5,-17,21,2,7,16,-11,13])
      shape(stone,[-16,-9,5,-17,11,1,-10,8])
      line(hill,2.2,[-10,-8,9,-10])
    }))
    const impact=time-life
    if(impact>0&&impact<1.59){
      const q=impact/1.59
      ring('#fff2c6'+alphaHex(.64*step(1,.18,q)),.86,xx,yy,52*s*(.2+q),11*s*q)
      field(14,81664+i*413,j=>{
        const a=rand(-17,16)
        const speed=sqrt(s)*rand(59,195)
        waterFinger(xx+a*s,yy,impact-rand(0,.086),rand(-88,79),speed,521,s*rand(.87,4.73),colors)
      })
    }
  })
}
