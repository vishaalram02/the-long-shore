// A moving patch of air takes time to cross the landscape. The top of a
// tree is hit first. Lower branches, grass and the surface each lag behind.
function airAt(x,y,lag=0,sec=t) {
  const clock=sec-lag-y*.00172
  const q=clock-(x-4900)/287
  const drift=.43+.15*sin(q*.64+.31*cos(q*.23))+.107*sin(q*1.71+x*.00193)
  const gust=positive(cos(q*.89-2.3))**3
  const gusts=gust*gust*.36+.16*positive(sin(q*2.94+x*.012))**3
  const storm=during(24,34,47,59,sec)+.67*during(80,93,102,118,sec)+.66*during(403,417,430,452,sec)
  const heat=.82*during(241,257,265,276,sec)
  const forest=q<222||q>264?0:peak(q,231.16,.84)+.71*peak(q,239.77,1.42)+1.3*peak(q,246.33,1.76)
  const strike=clock<349?0:peak(clock,355.47+abs(x-5701)/448,.56)
  return (.34+.43*storm+.45*heat)*(drift+gusts)+.61*forest+1.74*strike
}
const positive=n=>max(0,n)
function breeze(x,y,lag=0,sec=t){
  const q=sec-lag
  return airAt(x,y,lag,sec)-.2+.059*sin(q*1.56-x*.023-y*.005)+.031*cos(q*2.84+x*.019)
}
function worldAt(x,z=1){
  return bay.left+(x-600)*z+600
}
// Fast capillary waves ride on two longer, independently travelling swells.
// A hull measures the same height either side of its midpoint to find pitch.
function swell(x,y,sec=t){
  const x0=x-7301,y0=y-402
  const a=sin(.0209*x0+.051*y0-1.56*sec)
  const b=cos(.0329*x0-.031*y0-1.99*sec+.44*sin(.51*sec))
  const d=sin(.00748*x0-.021*y0-.83*sec)
  const ripple=.42*sin(.066*x0+.113*y0-2.94*sec)+.14*cos(.098*x0-.23*y0-3.94*sec)
  const energy=.58+.56*airAt(x,y,.19,sec)
  return (1.49*a+.84*b+1.73*d+ripple)*energy
}
function hullMotion(x,y,width,s,sec=t){
  const front=x+width*s*.38,back=x-width*s*.38
  const k=.4+.8*step(411,541,y)
  const bow=swell(front,y,sec),stern=swell(back,y,sec)
  return [(bow+stern+2*swell(x,y,sec))*.25*k,clamp(atan2((bow-stern)*k,.76*width*abs(s)),-.046,.046)*Math.sign(s)]
}
const waveSeeds=(()=>{
  const q=mulberry32(3621830)
  return Array.from({length:925},()=>[q()*2048-362,291*q()**1.48,q(),q()*TAU,q()])
})()
const waveColors=[['#11163424','#fff7d837','#ffeab05f'],['#07102b34','#e0dbfe26','#adcbef48']]
function waterGrain(){
  const {horizon:h,haze,reflection,night,sunX,sunY,orb,rad,deep}=bay
  const autumn=step(488,550)
  const d0=1-.74*bay.winter-.34*bay.cold
  const dim=step(536,588)
  const tints=[
    mixInk(deep,'#050f2c',dim)+'38',
    mixInk('#fff7da','#bcdbf4',night)+'3a',
    mixInk('#fff4bf','#c5c2eb',night)+'5b'
  ]
  // Group strokes into three ink densities. Length and width vary smoothly
  // with the slope, with no threshold switching from one ink to another.
  c.lineJoin='round'
  for(let layer=0;layer<3;layer++){
    c.beginPath()
    for(let i=layer;i<waveSeeds.length;i+=3){
      const [seedX,d,q,phase,m]=waveSeeds[i]
      if(playhead<=23&&d>16)continue
      const f=d/291
      const par=.295+.61*step(0,253,d)
      const shift=bay.left*par
      const w0=.27+.97*f
      const ww=10.2+13*f
      const u=t*.79+phase
      const xx=loop(seedX-shift,2048)-326
      if(xx<-119||xx>1328)continue
      const X=xx+bay.left
      const y0=h+d
      const carrier=sin(t*1.82+phase-.082*d-.014*X)
      const wiggle=sin(u*1.53+.31*carrier)*.59+.41*cos(2.33*u+.61*m)
      const k=airAt(X,y0,.25)
      const scale=d0*(.52+.63*k)
      const drift=4.3*sin(u)+ww*wiggle
      const px=xx+drift*w0
      const dy=scale*(.16+sqrt(f))*swell(X,y0)
      const y=y0+dy
      const length=(.26+.74*q)*(.28+.72*(.5+.5*wiggle))*w0
      const w=length*(27+53*m)+4
      const th=(.32+length*2.32)*(.95-.36*layer/2)*scale
      const lift=sin(.16*d+u)*w*.044
      c.moveTo(px-w,y)
      c.quadraticCurveTo(px,y+lift-th*1.4,px+w,y+lift*.24)
      c.quadraticCurveTo(px+w*.15,y+lift+th*1.12,px-w,y)
    }
    c.fillStyle=tints[layer]
    c.fill()
  }
}
function reflectedSky(top,scale){
  const {horizon:h,dive,night,snow}=bay
  if(top<=0||scale<=0||dive>=.998)return
  const power=(.43+.29*night+.15*step(462,512)+.18*snow)*(1-dive)*(1-.39*step(538,578))
  c.save()
  const alpha=c.globalAlpha
  // A separate row in the image of the sky is sampled at every crest.
  // The strokes broaden nearer the observer. Their phases never depend on
  // screen size or the number of frames that have happened to be drawn.
  // Only a narrow strip of reflection is visible above the molten
  // foreground. Keep the full sky in the mirror for the approaching tide.
  const extent=min(playhead<=23?10:323,top*.96)
  for(let d=0;d<extent;){
    const f=d/307
    const a=d*.39-1.23*t
    const b=d*.89+1.61*t
    const chop=.41*sin(a)+.36*sin(b)+.17*cos(.21*d-2.35*t)+.173*sin(.79*b)
    const crest=1.25+f*3.7+.47*sin(d*.42)
    const r=1+chop*.19
    const dx=(1.3+f*25)*chop
    const wiggle=(2+f*12)*sin(.57*a)*.54+1.87*chop
    const thickness=crest*r*scale
    const y=clamp(400-(d+crest+wiggle)*scale,0,400-thickness)
    c.globalAlpha=alpha*power*(1-step(3,283+39*night,d)*.92)
    c.drawImage(mirror,0,y,1080,thickness,dx-5-d*.032,h+d,1211+d*.064,crest+.36)
    d+=crest
  }
  c.restore()
}
// A loose chain of illuminated wave faces below a point source. A reflected
// line from a lamp is longer in rough water and breaks as the crests pass.
function shimmer(x,y,w,length,col,power,mark,count=33){
  if(power<.004||w<.2)return
  const a=c.globalAlpha
  const slice=length/count
  const wx=x+bay.left
  for(let j=0;j<count;j++){
    const u=(j+habit(mark+j*13)*.85)/count
    const h=y+u*length
    const phase=(mark*.29+j*2.59-t*1.92)+.16*h
    const pulse=.5+.27*cos(phase)+.23*sin(j*1.7+t*1.47)
    const width=(.34+pulse*.93)*w*(.67+1.38*u)*(.48+habit(mark+47*j))
    const offset=sin(.49*t+mark+u*22)*(1.1+u*w*.4)+(habit(mark*11+j*3)-.46)*u*w
    const peak=(1-u)**1.47*(.24+.76*pulse)
    c.globalAlpha=a*power*peak
    oval(col,x+offset,h+slice*.34*sin(phase),width,max(.43,slice*.61*(.66+pulse)),.003*sin(2.7*phase))
  }
  c.globalAlpha=a
}
function sunTrack(){
  const {horizon:h,orb,rad,x,sunX,sunY,hot,black,dive,night,deep}=bay
  const strength=step(h+rad,h-rad*.74,sunY)*(1-black*.87)*(1-dive)*(1-.88*night+.42*step(543,577))
  if(strength<.006)return
  const color=mixInk(orb,'#ffefbb',.43)
  glow(sunX,h,rad*5.2,241,color,.32*strength)
  glow(sunX,h,rad*1.63,198,orb,.35*strength)
  shimmer(sunX,h,rad*.92,288,color,.74*strength,3576,95)
  for(let k=0;k<2;k++){
    c.beginPath()
    const q=mulberry32(3841+k)
    for(let j=0;j<167;j++){
      const u=q()**1.61
      const x0=(q()-.5)*(1.43+2.08*u)*rad
      const phase=q()*6.21+t*(.74+q()*.68)+u*123
      const light=.37+.63*(.5+.5*cos(1.49*phase))
      const len=(4+rad*q()*.49)*(1-.4*u)*light
      const offset=rad*.158*sin(u*45+t*.83)
      const center=sunX+x0+offset+light*11
      const y=h+u*285+.61+.87*sin(u*44+phase)
      const th=light*(.38+.74*u+.83*q())
      c.moveTo(center-len,y)
      c.quadraticCurveTo(center,y-th*1.56,center+len,y-.13)
      c.quadraticCurveTo(center,y+th*1.7,center-len,y)
    }
    const g=k?'#fffbe0':orb
    c.fillStyle=wash(h,h+290,g+alphaHex(strength*(k?.88:.67)),g+alphaHex(strength*.27),g+'00')
    c.fill()
  }
}
