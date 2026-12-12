// Shade in the plane of the pool, then project each column toward the eye.
// The near face can hide the back of a crest. Sampling in this order keeps
// the foam on the ridge when two waves meet or overtake one another.
const poolLight=(()=>{
  const {x0,y0,nx,ny,dx,dz,froth,height,lift,reflection,influence,depth}=shoalSurf
  const D=4,R=2,w=(nx-1)*D,h=(ny-1)*R
  const sheet=document.createElement('canvas')
  sheet.width=w;sheet.height=h
  const ctx=sheet.getContext('2d')
  const pixels=ctx.createImageData(w,h)
  const data=pixels.data
  const n=nx*ny
  const make=()=>new Float32Array(n)
  const red=make(),green=make(),blue=make(),alpha=make(),proj=make(),patch=make(),rock=make()
  const flicker=make(),deepen=make()
  // Store the spatial parts of travelling waves. All points in a row
  // share a clock and can be advanced with one rotation per component.
  const waveSin=new Float64Array(n),waveCos=new Float64Array(n)
  const rollSin=new Float64Array(nx),rollCos=new Float64Array(nx)
  const scatterSin=new Float64Array(nx),scatterCos=new Float64Array(nx)
  for(let i=0;i<nx;i++){
    const x=x0+i*dx
    rollSin[i]=sin(-.0193*x)
    rollCos[i]=cos(-.0193*x)
    scatterSin[i]=sin(.019*x)
    scatterCos[i]=cos(.019*x)
  }
  const lip=y=>step(481,548,y)
  for(let j=0;j<ny;j++){
    const z=y0+j*dz
    for(let i=0;i<nx;i++){
      const x=x0+i*dx,k=j*nx+i
      const entrance=step(361,573,x)*step(1497,1278,x)
      const margin=step(486,528,z-7*cos(x*.023)-5*noise(i*.37,5))
      alpha[k]=239*entrance*margin*step(725,687,z)
      patch[k]=noise(i*.091,j*.157)*.75+noise(i*.032,j*.06)*.25
      rock[k]=.66*noise(i*.251,38)+.29*noise(i*.69,32)
      flicker[k]=.28*sin(x*.042+z*.125)+noise(i*.124,j*.312)*1.4
      const a=.038*x+Math.fround(.51*noise(i*.36,j*.42)+z*.49)
      waveSin[k]=sin(a)
      waveCos[k]=cos(a)
      deepen[k]=lip(z)*step(720,572,z)
    }
  }
  function paint(turquoise,day){
    const range=600/bay.zoom+32
    const left=clamp(floor((bay.left+600-range-x0)/dx),2,nx-3)
    const right=clamp(Math.ceil((bay.left+600+range-x0)/dx),3,nx-2)
    if(right<=left)return
    const {sunX}=bay
    const xSun=sunX+bay.left+88+23*cos(t*.24)
    const fire=1-turquoise
    const air=airAt(1005,554)
    const sunStreak=.37+.61*day
    // The cloud break after the long rain exposes the pool. A bright
    // stripe advances across the sloping bed, bending over every ridge.
    const through=poolSun()
    const {center:lane,clarity}=through
    const redox=during(57,72,77,89)
    const clock=.68+air*.55
    for(let j=1;j<ny-1;j++){
      const z=y0+j*dz
      const cross=cos(z*.28-2.37*t)
      const sparkle=sin(z*.59+1.93*t)
      const roll=.61*sin(z*.103+t*1.91)
      const wind=t*2.94+.61*cross,slant=.21*z+t*2.07+roll
      const cs=cos(wind),sn=sin(wind),cr=cos(slant),sr=sin(slant)
      const cl=cos(t+.184*z),sl=sin(t+.184*z)
      for(let i=left;i<=right;i++){
        const x=x0+dx*i,k=j*nx+i
        const q=height[k],foam=froth[k]
        const ux=(height[k+1]-height[k-1])/(2*dx)
        const uz=(height[k+nx]-height[k-nx])/(2*dx)
        // Fine wind seas modulate the reflected image of the pillars.
        const a=waveSin[k]*cs+waveCos[k]*sn
        const b=rollCos[i]*cr-rollSin[i]*sr
        const rough=(.26*a+.14*b+.06*sparkle)*clock
        const d=uz+.43*rough
        const u=ux+.25*rough
        proj[k]=j*R-R/dz*(q+.91*a+.48*b+.44*roll)
        const ox=x+363*u+21*cross+29*b
        const cliff=step(1164,883,ox)*step(651,506,z+129*d)
        const coord=clamp((ox-x0)/dx,0,nx-1.001),leftCol=j*nx+floor(coord)
        const col=lerp(rock[leftCol],rock[leftCol+1],coord-floor(coord))
        const reflected=cliff*(.53+col)*.81
        const shade=reflection[k]*(.72+.24*b)*(.85+.31*step(0,9,q))
        const bevel=limit(.42-1.32*d+.41*u)
        const under=deepen[k]*(.23+patch[k])*(1-reflected*.5)
        const sky=bevel*(1-.56*shade)*(1-.73*reflected)
        const rim=bevel<.52?0:step(.52,1,bevel)*step(.31,.015,abs(u-.031))
        const radial=(ox-xSun)/134
        const spec=sunStreak/(1+2.4*radial*radial)
        const glitter=rim===0?0:spec*rim*(1-shade*.87)*step(.3,1,.42+.42*a+.28*cross+.44*sparkle)
        const frothy=foam<.23?0:step(.23,.89,foam)*(.39+.33*step(-.5,.53,flicker[k]+a*.43-.56*b)+.21*step(.1,.55,d))
        const edge=q<3?0:step(3,13,q)*(.21+.51*step(-.21,.19,d))
        const gleam=glitter+.59*frothy+.51*edge
        const density=limit(.04+.33*reflected+.51*shade+.16*influence[k])
        const light=(.44+.92*sky+.34*under)*(1-.73*density)
        const scatter=1+.21*(scatterSin[i]*cl+scatterCos[i]*sl)
        let lightMap=0
        if(clarity>0){
          const sunGap=x-lane+.59*(z-604)-51*u+5*rough
          const lit=clarity/(1+sunGap*sunGap*.00014)
          const caustic=lit*(.51+.49*b)*(.18+.82*under)*(1-.91*shade)
          const sparkleLine=lit*(.21+.79*rim)*step(.19,1,rough+.35*b+.17*cross+.64*patch[k])
          lightMap=caustic*.92+sparkleLine+lit*.12
        }
        const honey=redox>0?step(.26,.96,patch[k]+.13*roll)*redox*under*(1-sky*.83):0
        red[k]=11+light*(31+34*sky+fire*95)+density*7+spec*41*under+226*gleam+107*lightMap+74*honey
        green[k]=45+light*(101+20*sky-fire*26)+spec*25*under+171*gleam+86*lightMap+9*honey
        blue[k]=70+light*(77+7*sky-fire*29)+9*scatter*under+119*gleam+31*lightMap-53*honey
      }
    }
    const L=left*D,U=right*D
    // Forward projection. Back-facing strips are hidden by the next strip.
    // Horizontal interpolation precedes the projection to avoid an image
    // seam at the edge of a steep slope.
    for(let col=L;col<U;col++){
      const which=floor(col/D)
      const f=(col%D)/D,m=1-f
      let py=0,rr=0,gg=0,bb=0,aa=0
      for(let j=1;j<ny-1;j++){
        const k=j*nx+which
        const y=j===ny-2?h:proj[k]*m+proj[k+1]*f
        const a=alpha[k]*m+alpha[k+1]*f
        const r=red[k]*m+red[k+1]*f,g=green[k]*m+green[k+1]*f,b=blue[k]*m+blue[k+1]*f
        if(y>py){
          let at=max(0,Math.ceil(py)),end=min(h,Math.ceil(y))
          let v=(at-py)/(y-py)
          for(let p=4*(at*w+col);at<end;at++,p+=w*4){
            data[p]=rr+(r-rr)*v
            data[p+1]=gg+(g-gg)*v
            data[p+2]=bb+(b-bb)*v
            data[p+3]=aa+(a-aa)*v
            v+=1/(y-py)
          }
        }
        py=y;rr=r;bb=b;gg=g;aa=a
      }
    }
    ctx.putImageData(pixels,0,0,L,0,U-L,h)
    c.drawImage(sheet,L,0,U-L,h,x0+dx*left,y0,(U-L)*dx/D,h*dz/R)
  }
  return paint
})()

// Little surface flutes. Each carries its own broken reflection and a
// returning edge where the patch is overtaken by a larger wave.
function poolSun(){
  const center=travel([[42,584],[55,646],[62,723],[72,973],[78,1137],[91,1441]],t)[0]
  const cloud=1-.57*peak(t,64.23,1.12)-.83*peak(t,68.22,1.31)-.31*peak(t,75.64,.64)
  return {center,clarity:cloud*during(47,62,77.34,84)}
}
const glints=(()=>{
  const roll=mulberry32(6423)
  return Array.from({length:1653},()=>[406+roll()*1014,493+roll()*221,roll(),roll()*TAU,.72+roll()*1.54])
})()
function wavelets(day){
  const {sample,height,froth,reflection,lift,influence}=shoalSurf
  const center=600+bay.left,range=600/bay.zoom+48
  const streak=bay.sunX+bay.left+78+40*cos(t*.24)
  const colors=['#10476871','#fff6c847','#dbf0bd6a','#baf5ecbc','#fff9e9ef']
  const inks=colors.map(()=>new Path2D())
  const {center:lane,clarity}=poolSun()
  for(let j=0;j<glints.length;j++){
    const [gx,gz,s,a,tempo]=glints[j]
    if(abs(gx-center)>range)continue
    const u=t*tempo+.17*gz+a
    const phase=.5+.5*sin(u+.52*cos(2*u))
    const x=gx+15*sin(u*.71)+6.81*cos(u+gx*.057)
    const z=gz+3*cos(u)+2*sin(a+1.07*u)
    const h=sample(height,x,z)
    const vx=sample(height,x+8,z)-sample(height,x-8,z)
    const shoulder=sample(froth,x,z)
    const strength=step(489,535,z)*step(406,644,x)*step(1460,1285,x)
    if(strength<.01)continue
    const life=sqrt(phase)*strength
    const len=1.4+(.23+.79*phase)*s*27
    const y=z-h+1.37*cos(u+.04*x)+.47*sin(u*2)
    const sun=peak(x,streak+81*cos(z*.4+t*.96),133)
    const gleam=clarity*peak(x,lane-.59*(z-604)+17*vx,76)
    const foam=step(.13,.7,shoulder)
    const dark=sample(reflection,x,z)
    const width=(.34+1.05*phase*s+.5*foam)*life
    const dy=-clamp(vx*.05,-.21,.21)*len+.42*cos(.37*z+t*1.38)
    const brush=inks[j%4===0?0:1+j%2]
    const l=len*life
    brush.moveTo(x-l,y-dy)
    brush.quadraticCurveTo(x-.18*l,y-width,x+l,y+dy)
    brush.quadraticCurveTo(x-.12*l,y+width*1.37,x-l,y-dy)
    const flash=step(.51,.94,phase+.11*sin(t*4.43+j))*(foam+day*(sun+.91*gleam)*(1-.87*dark))
    if(flash>.014){
      const line=inks[3+j%2]
      const q=len*.39*flash
      line.moveTo(x-q,y-dy*.21*flash)
      line.quadraticCurveTo(x,y-.79*flash,x+q,y+dy*.21*flash)
      line.quadraticCurveTo(x,y+1.52*flash,x-q,y-dy*.21*flash)
    }
    if(foam>.02){
      // During breaking, foam breaks up into small rafts. Larger beads
      // stay close to the rock as the wave draws out.
      const q=life*foam*(.37+.83*step(-27,14,sample(lift,x,z)))
      const m=1+2.4*sample(influence,x,z)
      const p=inks[3+j%2]
      for(let k=-1;k<=1;k++){
        const cx=x+(cos(a+u+k*5)+k*4.47)*m,cy=y+2.36*sin(u+k*2.37)+k*dy*.27
        const rad=q*(1+.87*sin(a+k*3+u))
        p.moveTo(cx+rad,cy);p.ellipse(cx,cy,rad,rad*.63,.17*sin(u),0,TAU)
      }
    }
  }
  for(let i=0;i<inks.length;i++)shape(colors[i],inks[i])
}
