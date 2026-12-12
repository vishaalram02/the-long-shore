// The geology, pictures and typography share film time. Use the actual
// contact with a boundary to ease out the outgoing word before the new one.
function secondAtAge(years){
  let a=0,b=600
  for(let i=0;i<32;i++){
    const mid=.5*(a+b)
    if(yearsBefore(mid)>years)a=mid
    else b=mid
  }
  return b
}
const eraCuts=ages.slice(0,-1).map(a=>secondAtAge(a[0]*1e6))
// Only changes to the number of printed columns, the scale or the suffix
// need a fresh line of type. Other updates replace individual figures.
const dateCuts=[999.5e6,99.5e6,9.95e6,999500,99950,9995,999.5,99.5,9.5,1.5,.5].map(secondAtAge)
function typeEnvelope(time,cuts,pace,release,arrive){
  for(let i=0;i<cuts.length;i++){
    const dt=(time-cuts[i])/pace
    if(dt<-release)break
    if(dt<arrive)return [i,dt<0?-step(-release,0,dt):step(arrive,0,dt)]
  }
  return [-1,0]
}
// Lay a sentence down in one breath. The last few words catch up just
// behind the first ones. Timing is a function of film time, so pausing,
// reversing or seeking never leaves a half-visible observation.
function captionInk(time,j,pace=1,part=.5){
  const age=(time-cues[j][0])/pace
  const remain=((cues[j+1]?.[0]??620)-time)/pace
  const u=limit((age-.112*part)/.59)
  const enter=j?1-(1-u)**3:1
  const leave=step(.425+.072*(1-part),.014,remain)
  return [enter*(1-leave),.137*(1-enter)-.073*leave]
}
function titleInk(time,pace=1){
  const [i,era]=typeEnvelope(time,eraCuts,pace,.359,.514)
  const [j,number]=typeEnvelope(time,dateCuts,pace,.18,.282)
  const continueEra=i>=0&&ages[i][1]===ages[i+1][1]
  const newEnding=j>=dateCuts.length-2
  return [1-abs(era),era*.108,1-abs(number),number*.047,continueEra,newEnding]
}
