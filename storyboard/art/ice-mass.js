// A side elevation of the ice field. Snow settles on the same basalt
// profile that was visible above the pool. Deeper ice moves down the
// surface gradient. A transfer across a face is subtracted from the
// donating column and enters its neighbour, including in the saddle.
const iceSection=(()=>{
  const x0=544,dx=4,N=219
  const time0=76,frequency=10
  const bed=[],catchment=[],sun=[],margin=[]
  const depth=new Float64Array(N),delta=new Float64Array(N)
  const mass=[],through=[],melt=[]
  for(let i=0;i<N;i++){
    const x=x0+i*dx,y=crestY(x)
    const wind=.76+.46*noise(x/72,157)+.15*(noise(x/13,91)-.5)
    const rise=step(560,782,x)*step(1419,1308,x)
    const lee=peak(x,1048,108)+.46*peak(x,947,63)
    const shade=limit((crestY(x+33)-y)/71+.5)
    bed.push(y)
    catchment.push(rise*(.23+.59*peak(x,891,249)+.24*lee)*wind)
    sun.push(.97+noise(x/41,31)*.17-.28*shade+.37*step(255,433,y))
    margin.push(step(609,801,x)*step(1419,1360,x))
  }
  let store=0
  for(let n=0;n<=620;n++){
    const now=time0+n/frequency
    const snowfall=during(76,87,96,111,now)*(.031+.021*noise(now*.11,6))
    let flow=0,total=0
    for(let i=0;i<N;i++){
      const lift=step(394,243,bed[i])
      const warm=step(96.78+3.83*lift,107.67+2.53*lift,now)
      const rate=sun[i]*warm*(8.36+4.24*noise(now*.71,7)+1.81*peak(now,112.1,1.26))
      const gain=catchment[i]*snowfall*156/frequency
      const loss=min(depth[i]+gain,rate/frequency)
      depth[i]+=gain-loss
      flow+=loss
    }
    for(let sub=0;sub<6;sub++){
      delta.fill(0)
      for(let i=0;i<N-1;i++){
        const slope=(bed[i+1]-depth[i+1]-bed[i]+depth[i])/dx
        const giver=slope>0?i:i+1
        const thick=depth[giver]
        if(thick<.0001)continue
        const k=min(1,thick/82)
        const creep=.012+.24*k*k
        const shear=positive(abs(slope)-.56)
        const flux=min(.427*thick,dx*(abs(slope)*creep+shear*.17),2.7)
        const move=slope<0?-flux:flux
        delta[i]-=move
        delta[i+1]+=move
      }
      for(let i=0;i<N;i++)depth[i]+=delta[i]
    }
    const edge=new Float32Array(N)
    for(let i=0;i<N;i++){
      total+=depth[i]
      // Flow into the foreground lags accumulation on the upper face.
      const feed=margin[i]*step(.7,71,depth[i])
      const here=n?through[n-1][i]:0
      edge[i]=here+(feed-here)*(here>feed?.086:.039)
    }
    mass.push(new Float32Array(depth));through.push(edge)
    // The basal route holds a little meltwater before the outlet opens.
    store+=flow
    const released=store*(.053+.085*step(98,107,now))
    store-=released
    melt.push({released,total})
  }
  function read(table,x,sec){
    const u=clamp((x-x0)/dx,0,N-1.0001),i=floor(u)
    const v=clamp((sec-time0)*frequency,0,mass.length-1.0001),j=floor(v)
    const a=table[j],b=table[j+1]
    return lerp(lerp(a[i],a[i+1],u-i),lerp(b[i],b[i+1],u-i),v-j)
  }
  return {height:(x,sec)=>read(mass,x,sec),front:(x,sec)=>read(through,x,sec),melt}
})()
// The aspect and the undulations of each station are properties of
// the rock. Only the height and the flow change on the simulation clock.
function iceStation(x){
  const y=crestY(x),grid=544+4*floor((x-544)/4)
  const bed=lerp(crestY(grid),crestY(grid+4),(x-grid)*.25)
  const flake=1.86*(noise(x/15,35)-.5)+.76*(noise(x/4,27)-.5)
  const broad=peak(x,1080,242)
  const drop=min(130,34+24*noise(x/87,91)+19*noise(x/16,9)+broad*(283-y)*.62+21*broad)
  const exposure=.56+.46*noise(x/131,79)
  return {y,bed,flake,drop,exposure}
}
function iceLine(x,sec=t,station=iceStation(x)){
  const h=iceSection.height(x,sec)
  const {y,bed,flake}=station
  if(h<.001)return y
  const flow=step(0,22,h)
  return min(y,lerp(y,bed,flow)-h+flake*flow)
}
function iceRim(x,sec=t,station=iceStation(x)){
  const {y,drop,exposure}=station
  const offset=iceSection.front(x,sec)*drop
  const rim=step(99.2,115,sec)
  return y+clamp(offset*(1.13-rim*exposure),0,128)
}
// Snow is stored, then released into successive reaches of the valley.
// Each reach has a travel time. On a rewind the same storm flows through.
function snowpack(){
  const rows=[]
  let cover=0,run=Array(18).fill(0)
  for(let j=0;j<=1500;j++){
    const u=j/10
    const precipitation=during(76,87,96,111,u)*(.031+.021*noise(u*.11,6))
    const melt=min(cover*10,(.046+.019*noise(u,7))*step(98,109,u)+.016*peak(u,113,1.8))
    cover=limit(cover+.1*(precipitation-melt))
    let rain=during(27,39,48,68,u)*(.35+.55*noise(.24*u,2))
    let hot=step(28,15,u)
    const headwater=iceSection.melt[j-760]?.released??0
    let inflow=rain+melt*7.4+headwater/188+hot*.91
    run=run.map((q,i)=>{
      const qty=q+(inflow-q)*.183
      inflow=q
      return qty
    })
    rows.push([cover,...run])
  }
  return rows
}
const runoff=snowpack()
function creek(u,back=0){
  const row=clamp((playhead-back)*10,0,1499)
  const sample=j=>lerp(runoff[floor(row)][j],runoff[floor(row)+1][j],row%1)
  if(u<0)return sample(0)
  const xi=1+limit(u)*16.9999
  return sample(floor(xi))*(1-xi%1)+sample(floor(xi)+1)*(xi%1)
}
