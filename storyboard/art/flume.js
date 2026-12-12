// The stream descends four irregular steps in the near cliff. A terrace is
// a holding pool and two notches cut into its seaward lip. All lengths are
// local drawing units. Duration is in film seconds, not geological seconds.
// x, pool level, radius, depth seen in perspective, storage per head unit,
// then the spillways [x at lip, x at impact, half width, lip height, steering].
const benches=[
  [868,303,48,10,.47,[[843,809,16,.13,-.14],[873,856,9,.92,.09]]],
  [813,344,78,12,.61,[[786,761,27,.18,.11],[838,832,13,.83,-.12]]],
  [748,436,111,17,.53,[[695,661,23,.16,-.17],[738,713,15,.76,-.14]]],
  [667,468,72,17,.78,[[641,618,31,.17,-.23],[697,712,12,.91,.18]]],
  [638,533,119,25,.87,[]]
]
const spillways=benches.slice(0,-1).map(([x,y,rx,ry,area,slots],j)=>slots.map(([a,b,width,sill,yaw],k)=>{
  const lower=benches[j+1],dx=a-x
  const lip=y+ry*sqrt(1-(dx/rx)**2)*.57
  const bottom=lower[1]+(k?2:0)
  const drop=bottom-lip, g=224, v=8
  const flight=(sqrt(v*v+2*g*drop)-v)/g
  return {a,b,width,sill,yaw,lip,bottom,drop,flight,creep:flight*(j===1?1.29:1.69),j,k,rise:v*flight/drop}
}))
const flowRate=60, streamSteps=flowRate*144+2
// The forcing is a procession of discrete supply pulses. The downstream
// surges are computed from storage and never keyed to a separate animation.
function mountainSource(sec,hot){
  if(hot){
    if(sec<=3.81||sec>=24.71)return 0
    const pulse=.53+.18*noise(sec*.58,163)+.73*peak(sec,8.48,1.13)+
      1.12*peak(sec,12.77,1.59)+.71*peak(sec,17.22,.91)+.84*peak(sec,19.14,.74)
    return pulse*during(3.81,6.92,17.61,23.74,sec)
  }
  const rain=during(24.7,32.61,44.17,66.8,sec)+.27*during(63.27,70.1,81.1,86.67,sec)
  const thaw=during(99.1,106.5,112,120.9,sec)
  if(rain+thaw<.00001)return 0
  const pulse=.57+.37*noise(sec*.87,89)+.21*sin(sec*2.72)+.9*peak(sec,31.51,.87)+
    .73*peak(sec,35.4,.61)+1.22*peak(sec,38.52,1.68)+.78*peak(sec,44.35,.97)+
    1.01*peak(sec,49.3,1.47)+.69*peak(sec,53.95,.67)
  return max(0,pulse*rain+thaw*(.49+.19*noise(sec*1.23,91)+.63*peak(sec,107.23,.71)+.38*peak(sec,112.32,1.4)))
}
// A compact, conservative reservoir cascade. Every step removes only water
// or lava actually present in a pool. A broad secondary sill stays dry
// until enough liquid has backed up behind it. The two materials have
// different flow laws. Inactive molten material cools and is retained in
// the rock. A delayed history is kept for falling sheets and spray.
function channelHistory(hot){
  const pools=benches.slice(0,-1).map(([x,y,rx,ry,area])=>({
    area,volume:0,rest:0,head:new Float32Array(streamSteps),
    Q:[new Float32Array(streamSteps),new Float32Array(streamSteps)],
    incoming:new Float32Array(streamSteps),stored:new Float32Array(streamSteps)
  }))
  const dt=1/flowRate
  for(let i=0;i<streamSteps;i++){
    const clock=i*dt
    let incoming=mountainSource(clock,hot)
    const viscosity=hot?1.14+.77*step(15,23,clock):1
    for(let j=0;j<pools.length;j++){
      const pool=pools[j]
      pool.incoming[i]=incoming
      const volume=pool.volume+dt*incoming
      const head=volume/pool.area
      let outflow=0,receiving=0
      for(let k=0;k<2;k++){
        const gate=spillways[j][k]
        const excess=max(0,head-gate.sill)
        const factor=(k?.67:1)*(.83+gate.width*.009)
        const q=(hot?.63*excess**2.53/viscosity:1.37*excess**1.5)*factor
        const actual=min(q,max(0,volume/dt-outflow))
        pool.Q[k][i]=actual
        outflow+=actual
        const prev=i-(hot?gate.creep:gate.flight)*flowRate
        if(prev>=0){
          receiving+=lerp(pool.Q[k][floor(prev)],pool.Q[k][floor(prev)+1],prev%1)
        }
      }
      // Above the weir only a small fraction cools in place. Below it,
      // residual lava congeals, leaving a shelf for the later flood.
      const retention=(hot?.076+.88*step(19+j*.59,27+j*.59,clock):.045+.13*step(.41,0,head))*volume
      const trapped=min(max(0,volume-outflow*dt),dt*retention)
      pool.rest+=trapped
      pool.volume=max(0,volume-outflow*dt-trapped)
      pool.head[i]=pool.volume/pool.area
      pool.stored[i]=pool.rest
      incoming=receiving
    }
  }
  return pools
}
const channelsHot=channelHistory(true),channelsWet=channelHistory(false)
// In the rain illustration the storm can last indefinitely. Wrap the
// head histories together so the volume of each jet stays in step
// with the flow into the pool below, including the time spent in flight.
let sustainedRain=false
function flowAt(series,clock=t){
  if(sustainedRain){
    const n=loop(clock-34,16)+34
    return n<37?lerp(flowSample(series,n+16),flowSample(series,n),step(34,37,n)):flowSample(series,n)
  }
  return flowSample(series,clock)
}
function flowSample(series,clock){
  const f=clamp(clock*flowRate,0,series.length-1.001),i=floor(f)
  return lerp(series[i],series[i+1],f-i)
}
function pour(gate,clock=t,hot=clock<28){
  return flowAt((hot?channelsHot:channelsWet)[gate.j].Q[gate.k],clock)
}
function poolFlux(j,sec=t,hot=sec<28){
  if(j===0)return mountainSource(sec,hot)
  const [g0,g1]=spillways[j-1]
  return pour(g0,sec-(hot?g0.creep:g0.flight),hot)+pour(g1,sec-(hot?g1.creep:g1.flight),hot)
}
function moltenAt(j,clock=t){
  return step(30+j*1.17,17.86+j*1.34,clock)*step(3.86+j*1.55,7.81+j*1.49,clock)
}
function fallAt(gate,u,offset=0,q=1){
  const {a,b,width,yaw,lip,bottom,drop,rise,k,j}=gate
  // A laminar sheet accelerates downward, contracting before it
  // entrains air and breaks into strands just over the plunge pool.
  const v=u*(rise+(1-rise)*u)
  const x=lerp(a,b,u)+yaw*4*u*(1-u)*drop*.22
  const y=lerp(lip,bottom,v)
  const normal=min(1.37,sqrt(q*(k?2.71:1)))
  const contraction=(1-(j===2?.08:.32)*sin(PI*u)+.13*u**4)
  const w=width*normal*contraction
  return [x+w*offset,y+offset*yaw*w*(1-v)]
}
function gateNow(gate,sec=t,hot=sec<28){
  const signal=(phase)=>pour(gate,sec-phase*(hot?gate.creep:gate.flight),hot)
  const lead=signal(0),mid=signal(.5),tail=signal(1)
  return {lead,mid,tail,active:max(lead,mid,tail)>.001,signal}
}
function flowColors(hot){
  if(hot)return {
    bed:'#411e34',dark:'#821f29',mid:'#e53f16',light:'#ff8520',white:'#ffe96b',spec:'#fffbc4',tint:'#f7510c'
  }
  const glacial=step(69,92)
  return {
    bed:mixInk('#224259','#264f75',glacial),
    dark:mixInk('#306675','#428bb0',glacial),
    mid:mixInk('#6aa6ad','#73c0da',glacial),
    light:'#b1ded8',white:'#eaf9ec',spec:'#fffde7',tint:'#a9ebee'
  }
}
