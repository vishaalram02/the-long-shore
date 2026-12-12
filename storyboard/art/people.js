// Small figures use ground distance for their step phase. A worker
// standing on a boat or a scaffold stays attached to that surface.
function figure(x,y,s,col,phase,walking=false,facing=1,load=0,distance=x){
  if(s<.006)return
  const u=distance/s
  const pace=walking?sin(TAU*(u/38.2+cyclePhase-phase*.173)):0
  const sway=sin(t*2.07+phase*.69)
  const bend=walking?.23*pace:2.74*positive(sway)
  const bob=walking?1.14*(2*pace*pace-1):.29*sway
  const twist=walking?clamp(facing,-1,1):cos(phase*.68)
  const top=-41.68+bob+bend
  const head=twist*(1.97+bend)
  const shoulder=head*.81
  place(x,y,s,0,()=>{
    for(let j=0;j<2;j++){
      const foot=walking?stridingFoot(u,0,38.2,j*.5+phase*.173,.63):null
      const toe=walking?foot.x-u:(j?5.37:-5.37)
      const lift=walking?foot.y*.78:0
      const knee=toe*.53+twist*(1.7-1.08*lift)
      line(col,5.47,[j?2:-2,-21+bob,knee,-10+.43*lift,toe,lift-.61,toe+twist*2,lift-.54])
    }
    shape(col,[shoulder-6.84,top,shoulder+5.87,top-.47,7,-24,8.7,-17+bob,-7.1,-17+bob,-6,-24])
    const fore=walking?-.71*pace*13:twist*(9.6+1.91*sway)
    const hand=load?twist*8.7:fore
    const height=load?-29:walking?-19-abs(fore)*.44:-34+6.74*sway
    line(col,4.21,[shoulder,-37+bob,hand*.46-3*twist,-27+bob,hand,height+bob])
    if(load){
      const a=head-8*twist
      oval(load,a,top+9,7.21,9.71,.26*twist)
      line('#f8c981b7',1.83,[a-6.7,top+5,a+5.91,top+6])
    }
    oval(col,head,top-5.16,5.96,7.03,.09*twist)
    if(s>.16)shape(col,[head+twist*4.47,top-7,head+twist*8.11,top-3.37,head+twist*4,top-1.76])
  })
}

function plume(x,y,h,color,site=x,level=y){
  // Let the same gust reach neighbouring roofs in turn. The core
  // follows the vent. Higher wisps remember earlier air movement.
  const n=h>85?19:15
  const phase=site*.0416+level*.077
  const span=5.67+.63*cos(phase)
  const a=[],b=[]
  for(let i=0;i<=n;i++){
    const f=i/n,age=f*span
    const born=t-age
    const gust=airAt(port+site,level,.63*age)
    const drift=h*f*(.19+1.57*gust)*step(-.08,.32,f)
    const fold=sin(2.41*born+phase)+.35*sin(4.98*born-.31*phase)
    const sway=sin(1.17*born-phase*.83)
    const px=x+drift+h*f*(.073*fold+.11*sway)
    const py=y-h*f*(1.27-.27*f)+h*.021*f*sway
    const width=h*(.018+.125*f)*(.91+.22*fold)
    const ink=step(.99,.24,f)*(.81+.17*cos(2.42*born-phase))
    const w=width*ink
    a.push(px-w,py-.61*w*f)
    b.push(px+w,py+.41*w*f)
    if(w>.01)glow(px,py,width*1.61,width*2.47,color,.213*ink)
  }
  shape(wash(y-h,y,color+'00',color+'25',color+'51'),a.concat(reversePoints(b)))
}
