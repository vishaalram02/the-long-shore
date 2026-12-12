// Intertidal zone, looking along the water. Horizontal distances are in
// the same units as the cliff. Distance toward the camera is foreshortened.
// Each obstacle is the horizontal section of a stromatolite at mean tide.
const mounds=poolRocks.map(([x,y,w,h,born,lobes],i)=>{
  const a=w*(i===7?.868:.784)
  const b=a*(.179+.034*noise(i,31))
  return {x,y:y-b-5,a,b}
})
function makeShoalSurf(mounds,waves){
  const nx=164,ny=123,N=nx*ny
  const x0=266,y0=450,dx=7.71,dz=2.34,metric=dx/dz
  const rate=48,first=25,dt=1/rate,c=157
  const make=()=>new Float32Array(N)
  const depth=make(),rear=make(),across=make(),front=make(),side=make()
  const reflection=make(),drag=make(),influence=make()
  const wetBoundary=[]
  const profile=(px,py,rock)=>hypot((px-rock.x)/rock.a,(py-rock.y)/rock.b)
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=x0+dx*i,y=y0+dz*j,k=j*nx+i
    let distance=1000,shadow=0
    for(const rock of mounds){
      if(abs(x-rock.x)>3*rock.a+119||abs(y-rock.y)>rock.b*3+86)continue
      const f=profile(x,y,rock)
      distance=min(distance,(f-1)*rock.a)
      const shade=profile(x-.39*rock.a,y-.81*rock.b,rock)
      shadow=max(shadow,step(2.34,.82,shade))
    }
    const bed=.84+.18*noise(i/26,j/17)+.12*noise(i/11,j/14)
    const shoal=step(-1.25,64,distance)
    // Zero depth makes an impermeable rock. Using shared face coefficients
    // below prevents waves leaking through even the narrower headlands.
    depth[k]=distance>0?bed*(.41+.59*shoal)*(.76+.24*step(413,1468,x)):0
    influence[k]=1-step(0,42,distance)
    reflection[k]=shadow
    const pad=1-step(0,16,min(i,ny-1-j))
    drag[k]=clamp(.9956-.0066*(1-shoal)-.33*pad*pad,.38,.9994)
    if((i===nx-1||j===0)&&i>0&&j<ny-1)wetBoundary.push([k,x,y])
  }
  const scale=(c*dt/dx)**2
  for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
    const k=j*nx+i
    const link=a=>depth[k]*depth[a]*2/(depth[k]+depth[a]+.001)*scale
    rear[k]=link(k-nx);front[k]=link(k+nx)
    across[k]=link(k-1);side[k]=link(k+1)
  }
  // A packet enters from open sea. Its positive crest is accompanied by
  // two shallower troughs. A slightly different direction on successive
  // sets changes where the refractions meet inside the pool.
  const packets=waves.map(([sec,h,speed],j)=>{
    const angle=.573+.23*sin(j*2.39)+.22*noise(j,34)
    const forcing=new Float32Array(wetBoundary.length)
    for(let i=0;i<forcing.length;i++){
      const [,x,y]=wetBoundary[i]
      const curve=.111*sin(x*.012+y*.038+j)+.081*cos(y*.044-j*4)
      forcing[i]=sec-.91+((981-x)*sin(angle)+metric*(y-570)*cos(angle))/c+curve
    }
    return {sec,power:h*(j===8?21.6:14.43),width:.232+.087*cos(j+2.31)**2,forcing}
  })
  let prev=make(),now=make(),next=make(),height=make(),lift=make()
  const memory=make(),yesterday=make(),froth=make(),trail=make()
  const nozzles=mounds.map(rock=>Array.from({length:13},(_,j)=>{
    const f=(j-6)*.258
    const x=rock.x+sin(f)*(rock.a+8),y=rock.y+cos(f)*(rock.b+3.8)
    return {x,y,h:new Float32Array(106*rate+1)}
  }))
  // A droplet at sea never moves with its source once it leaves the rock.
  // Retain water height at launch, including across pauses and seeks.
  function emission(id,j,age){
    const track=nozzles[id][j].h
    const q=clamp(at-age*rate,1,stepNumber-.000001),k=floor(q)
    if(k<1)return [0,0]
    const z=lerp(track[k],track[k+1],q-k)
    const before=lerp(track[max(0,k-6)],track[max(0,k-5)],q-k)
    return [z,step(.95,9.76,z*.52+(z-before)*.98)]
  }
  const every=52,keys=[]
  let stepNumber=0,at=-1
  function save(){
    const i=stepNumber/every
    if(!keys[i])keys[i]=[prev.slice(),now.slice(),memory.slice()]
  }
  save()
  function integrate(display){
    const sec=first+(stepNumber+1)*dt
    if(display)yesterday.set(memory)
    for(let j=1;j<ny-1;j++){
      const end=(j+1)*nx-1
      for(let k=j*nx+1;k<end;k++){
        if(depth[k]===0)continue
        const h=now[k]
        // Finite-volume form of the variable-depth wave equation. Flux on
        // opposite sides of an open edge has equal size and opposite sign.
        const flux=rear[k]*(now[k-nx]-h)+front[k]*(now[k+nx]-h)+
          across[k]*(now[k-1]-h)+side[k]*(now[k+1]-h)
        next[k]=h+drag[k]*(h-prev[k]+flux)
        // Foam rises near a breaking crest and decays more slowly in
        // sheltered corners. Its old location remains wet during drawdown.
        const up=positive(next[k]-h)
        const broken=positive(h-1.78)*(.79+.84*influence[k])+.31*up
        memory[k]=max(memory[k]*(.972+.011*influence[k]),broken)
      }
    }
    for(let j=0;j<wetBoundary.length;j++)next[wetBoundary[j][0]]=0
    for(let i=0;i<packets.length;i++){
      const {sec:s,power,width,forcing}=packets[i]
      if(sec<s-9.1||sec>s+8.2)continue
      for(let j=0;j<wetBoundary.length;j++){
        let age=sec-forcing[j]
        if(age< -2.1||age>2.31)continue
        const pulse=peak(age,0,width)-.28*peak(age,-.79,.48)-.31*peak(age,.84,.57)
        next[wetBoundary[j][0]]+=power*pulse
      }
    }
    const hold=prev
    prev=now;now=next;next=hold
    stepNumber++
    for(const vents of nozzles)for(const q of vents)q.h[stepNumber]=sample(now,q.x,q.y)
    if(stepNumber%every===0)save()
  }
  // The cache stores pairs of wavefronts in case a seek goes backwards.
  // Keeping the sub-frame interpolation separate means that seeking and
  // playback compute precisely the same water surface.
  function state(sec){
    const pos=clamp((sec-first)*rate,0,106*rate-.001)
    const q=floor(pos)+1,f=pos%1
    const i=floor((q-1)/every)
    if(q<stepNumber||i*every>stepNumber&&keys[i]){
      prev.set(keys[i][0]);now.set(keys[i][1]);memory.set(keys[i][2]);next.fill(0)
      stepNumber=i*every
    }
    while(stepNumber<q)integrate(stepNumber+1===q)
    if(pos===at)return
    for(let i=0;i<N;i++){
      height[i]=prev[i]+(now[i]-prev[i])*f
      lift[i]=(now[i]-prev[i])*rate
      trail[i]=lerp(yesterday[i],memory[i],f)
      froth[i]=trail[i]/(6+trail[i])
    }
    at=pos
  }
  function index(x,y){
    return clamp(floor((x-x0)/dx+.5),0,nx-1)+nx*clamp(floor((y-y0)/dz+.5),0,ny-1)
  }
  function sample(data,x,y){
    const gx=clamp((x-x0)/dx,0,nx-1.00001),gy=clamp((y-y0)/dz,0,ny-1.00001)
    const k=floor(gx)+floor(gy)*nx,f=gx%1
    return lerp(lerp(data[k],data[k+1],f),lerp(data[k+nx],data[k+nx+1],f),gy%1)
  }
  // The sampling positions on each rock never move. Compile their
  // grid cells once and sample all four fields with the same weights.
  function station(x,y){
    const gx=clamp((x-x0)/dx,0,nx-1.00001),gy=clamp((y-y0)/dz,0,ny-1.00001)
    return {k:floor(gx)+floor(gy)*nx,u:gx%1,v:gy%1}
  }
  function atStation(data,{k,u,v}){
    return lerp(lerp(data[k],data[k+1],u),lerp(data[k+nx],data[k+nx+1],u),v)
  }
  // Warm a bounded set of numerical checkpoints, including the histories
  // used for spray. Restoring one never changes the sub-frame time.
  function cache(){
    state(first+106)
    return {keys,tracks:nozzles.flatMap(row=>row.map(v=>v.h))}
  }
  function accept(data){
    for(let i=1;i<data.keys.length;i++)keys[i]=data.keys[i]
    let j=0
    for(const vents of nozzles)for(const nozzle of vents)nozzle.h=data.tracks[j++]
  }
  return {state,cache,accept,sample,station,atStation,index,emission,nozzles,height,lift,froth,trail,depth,reflection,influence,nx,ny,x0,y0,dx,dz,metric}
}
const shoalSurf=makeShoalSurf(mounds,waves)
