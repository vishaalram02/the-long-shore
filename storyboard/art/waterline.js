// Draw the animal once. Above a moving interface we see the original ink,
// beneath it a shifted, dimmer image. A third image of the same animal is
// broken up by the moving facets that face the viewer.
const wetPlate=document.createElement('canvas')
const plateInk=wetPlate.getContext('2d')
function atSurface(x,y,w,top,bottom,waterAt,clarity,shine,agitation,draw){
  const ctx=c
  const height=top+bottom
  const transform=ctx.getTransform()
  const res=clamp(transform.a,1,2.38)
  // Only round the storage. Rounding source rectangles as the camera
  // moves makes a still limb judder by one pixel near the far edge.
  const width=w*res,rows=height*res
  const low=transform.a>0&&!transform.b&&!transform.c&&transform.d>0?
    min(bottom,(ctx.canvas.height-transform.f)/transform.d-y):bottom
  const base=transform.d>0&&!transform.b&&!transform.c?max(-14,-transform.f/transform.d-y-14):-14
  if(wetPlate.width<width||wetPlate.height<rows){
    wetPlate.width=max(256*Math.ceil(width/256),wetPlate.width)
    wetPlate.height=max(192*Math.ceil(rows/192),wetPlate.height)
  }
  plateInk.setTransform(1,0,0,1,0,0)
  // A whale can leave a much larger backing store than the next
  // swimmer. Clear only the sampled rectangle, plus filtering bleed.
  plateInk.clearRect(0,0,width+3,rows+Math.ceil(16*res))
  plateInk.setTransform(res,0,0,res,-res*x,res*(top-y))
  plateInk.lineJoin='round'
  plateInk.lineCap='round'
  c=plateInk
  try{draw()}finally{c=ctx}
  const x1=x+w
  const edge=rim(waterAt,x-20,x1+27,6)
  clip([...edge,x1+24,y-top-9,x-20,y-top-9],()=>{
    ctx.drawImage(wetPlate,0,0,width,rows,x,y-top,w,height)
  })
  if(low<-14)return
  const alpha=ctx.globalAlpha
  clip([...edge,x1+24,y+bottom+8,x-20,y+bottom+8],()=>{
    if(clarity>.001)for(let d=-14;d<low+3;){
      const k=step(11,87,d)
      const q=sin(.23*d+2.51*t)+.53*sin(.84*d-4.3*t)
      const surge=agitation*during(-13,1,28,64,d)
      const shift=q*(.53+.47*surge)*(2.7-1.62*k)
      const size=2.37+5.71*k+.33*q
      const line=(top+d+1.27*cos(d*.64+2.41*t)+.4*q)*res
      if(d+size>=base){
        ctx.globalAlpha=alpha*clarity*(1-.38*step(26,bottom,d))*min(1,.91+.07*q)
        ctx.drawImage(wetPlate,0,line,width,res*size,x+shift,y+d,w,size+.39)
      }
      d+=size
    }
    if(shine<.002)return
    const reach=min(168,top*.96)
    for(let d=-5;d<min(reach,low+2);){
      const z=step(0,reach,d)
      const p=sin(.34*d+t*2.55)+.33*sin(1.31*d-3.3*t)
      const q=.72*cos(.89*d-t*2.44)+.47*sin(.24*d-3.21*t)+.31*cos(.26*d+2.21*t)
      const a=1.65+3.11*z+.41*p
      const amount=1+agitation*.68
      const h=(1.18+4*z)*amount
      const row=clamp(top-d-a+h*q,0,height-a)
      const shift=p*(1.8+z*9)*amount
      ctx.globalAlpha=alpha*shine*(1-z)**1.2*clamp(.63+.33*q,0,1)
      ctx.drawImage(wetPlate,0,row*res,width,res*a,x+shift,y+d,w,a+.36)
      d+=a
    }
  })
}

// The paired arcs expand far from the source while their amplitude dies
// away. The wind deforms both sides of the same ripple, preserving phase.
// Adjacent samples bound the thickness of a curved band. Taper the ends
// and the reflection continuously, including where the light leaves a crest.
const wakeEdge=new Float64Array(4*49)
function bowWave(x,y,radius,ratio,life,angle,wake,shine,tint,offset=0){
  if(life<=0||life>=1)return
  const R=radius*(1-(1-life)**1.61)
  const scale=sin(PI*sqrt(life))
  const flow=airAt(x,y,.16)
  const n=wake>4.1?48:wake<1?16:36
  const phase=x*.027+y*.034
  const glints=new Path2D(),band=new Path2D()
  const weight=min(1,.19+.83*step(7,148,radius))*(.66+.34*scale)
  const relief=min(1,R/52)*min(1,.35+.65*radius/110)
  const center=x+flow*life*54
  for(let i=0;i<=n;i++){
    const q=i/n,k=i*4
    const a=angle+q*wake
    const s=sin(a),d=cos(a)
    const at=center+d*R
    const chop=sin(at*.051+phase-t*2+3*s)+.52*sin(at*.132+t*3.71-5*s)
    const h=y+ratio*R*s+offset+chop*relief*1.58
    const width=weight*(.41+.69*abs(s))*step(0,.13,min(q,1-q))
    const edge=width*(.63+.38*step(-1,.76,chop))
    const fleck=width*(.07+.97*step(-.67,.44,chop))
    wakeEdge[k]=at
    wakeEdge[k+1]=h
    wakeEdge[k+2]=edge
    wakeEdge[k+3]=fleck
    band.lineTo(at,h+.18*edge)
    glints.lineTo(at,h-1.51*fleck)
  }
  for(let k=n*4;k>=0;k-=4){
    const at=wakeEdge[k],h=wakeEdge[k+1]
    band.lineTo(at,h+2.17*wakeEdge[k+2])
    glints.lineTo(at,h+.53*wakeEdge[k+3])
  }
  fade(scale,()=>{
    shape(tint+'87',band)
    shape(shine+'eb',glints)
  })
}
const freshwater={dark:'#183b43',bed:'#475a44',mid:'#79896b',light:'#f8ce82',white:'#fff4ba',spec:'#fffce4'}
// Burst sites retain their original height and horizontal velocity.
// Nearby grains rise from the bed later than the pressure wave.
function thinSpray(x,y,age,direction,width,height,energy,id,col=freshwater){
  if(age<=0||age>2.27)return
  field(12,id,i=>{
    const elapsed=age-rand(.012,.29)
    const radius=energy*rand(.75,1.91)
    const normal=rand(-1,1)
    const vy=sqrt(2*421*height)*rand(.34,1.01)*(1-.16*abs(normal))
    const vx=direction*rand(.52,1.21)+normal*38
    const px=x+normal*width*.5
    waterFinger(px,y+rand(-1,3),elapsed,vx,vy,421,radius,col)
  })
}
