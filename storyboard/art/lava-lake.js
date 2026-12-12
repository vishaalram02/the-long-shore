// The crust is a set of neighbouring basalt rafts. A Voronoi partition
// ensures that the edges actually meet when the gaps freeze shut. Perturb
// the shared edges with one displacement field before separating the plates.
function coolingCells(columns,rows,seed,pack=1){
  const dice=mulberry32(seed)
  const sites=[]
  for(let j=-1;j<=rows;j++){
    for(let i=-1;i<=columns;i++){
      const px=i+.04+.92*dice(),py=j+.06+.88*dice()
      sites.push([px,py])
      if(dice()<pack*.23)sites.push([px+.53*dice(),py+.29*dice()])
    }
  }
  return sites.map(([x,y],i)=>{
    let points=[[x-2,y-2],[x+2,y-2],[x+2,y+2],[x-2,y+2]]
    for(let j=0;j<sites.length;j++){
      if(j===i)continue
      const [a,b]=sites[j],dx=a-x,dy=b-y
      if(abs(dx)>2.45||abs(dy)>2.45)continue
      const limit=dx*(a+x)*.5+dy*(b+y)*.5
      const next=[]
      let last=points[points.length-1],v=dx*last[0]+dy*last[1]-limit
      for(const p of points){
        const w=dx*p[0]+dy*p[1]-limit
        if((v>0)!==(w>0))next.push(between(last[0],last[1],p[0],p[1],v/(v-w)))
        if(w<=0)next.push(p)
        v=w;last=p
      }
      points=next
    }
    return {x,y,points,season:dice(),phase:TAU*dice(),key:dice(),mass:dice()}
  })
}
const lakeCells=coolingCells(14,16,3074,1.93).map(cell=>{
  const xy=(a,b)=>{
    const warpedX=(a-.84)*91+sin(a*.87+b*.73)*24+(noise(a*2.8,b*2.9)-.5)*31
    const warpedY=(b+.17+.22*sin(b*.91+a*1.7)+.31*(noise(a*2.1,b*3.3)-.5))/16
    return [warpedX,positive(warpedY)**1.69*302]
  }
  const pts=[]
  const {points}=cell
  let last=points.at(-1)
  for(const pt of points){
    const count=1+floor(4*hypot(pt[0]-last[0],pt[1]-last[1]))
    for(let j=0;j<count;j++){
      const f=j/count
      pts.push(...xy(lerp(last[0],pt[0],f),lerp(last[1],pt[1],f)))
    }
    last=pt
  }
  return {...cell,pts,center:xy(cell.x,cell.y)}
})
function crust(continuous=false){
  if(playhead>51.41)return
  const {shadow,horizon,hot,stone,haze,orb,sunX,left}=bay
  const L=left-77
  const sky=sunX+left
  const waterline=horizon+1.4
  const heat=step(32,11)
  const flood=step(22,42)
  const color=mixInk('#ff9224','#813134',step(17,28))
  // Glints on the magma are stretched along the same light path that
  // later reaches the ocean. They flow between the solid plates.
  const horizon0=rim(x=>waterline+.66*sin(.41*x-2*t),L,L+1444)
  const water=outline([...horizon0,L+1452,788,L,785],true)
  clip(water,()=>{
    fade(step(39,23),()=>{
      box(wash(waterline,677,'#ed7643',color,'#ff5c14','#b32f20'),L,waterline,1444,324)
      glow(sky,waterline,427,265,'#ffea90',.86)
      shimmer(sky,waterline,99,234,'#ffefb0',.87,4192,54)
    })
    for(const cell of lakeCells){
      const {pts,center,mass,key,phase,season}=cell
      const [x,d]=center
      if(x>800||x<L-113||!withinFrame(x,178))continue
      const y=waterline+d
      const local=heat*(.67+.33*cos(.41*t+phase))
      const shock=compress(x,y)
      const cover=step(13+key*13,31+season*8)
      const wet=step(25+min(6,d*.039)+key*3,42+d*.031)
      const k=(1-wet)*step(44,28)
      if(k<.004)continue
      const spec=peak(x,sky,128)
      const vent=peak(x-98*sin(t*.42+phase),381,238)*peak(d,68,69)
      const fissure=(.012+.041*local+.066*season+.087*local*vent)*heat+.23*shock
      const tilt=(.016*cos(t*.75+phase)*local+.17*shock)*Math.sign(x-361)
      const off=heat*(4.4*sin(t*.34+phase)+19*shock*Math.sign(x-361))
      const sink=heat*(1.25*cos(t*.24+phase)+shock*(mass-.71)*31)
      const shell=mixInk(mixInk('#2d1b34','#822637',.21+.66*key),shadow,.72*cover)
      const sun=mixInk(shell,'#da5932',.39*spec+.14*local+.37*shock)
      const top=mixInk(sun,stone,cover*.6)
      const shine=mixInk(top,'#ffdd89',.28*spec+.12*key)
      const bottom=1.13+positive(d)*.026*season
      const path=[],under=[]
      for(let i=0;i<pts.length;i+=2){
        const dx=pts[i]-x,dy=pts[i+1]-d
        const shear=sin((pts[i+1]+t*11)/57+pts[i]*.01)
        const xx=x+dx*(1-fissure)+off+11*heat*shear
        const yy=y+dy*(1-fissure)+sink+tilt*dx+heat*2.1*shear
        path.push(xx,yy)
        under.push(xx-1.41,yy+bottom)
      }
      fade(k,()=>{
        shape(shell,under)
        shape(top,path)
        if(heat>.001){
          line('#ffad36'+alphaHex((.21+.37*local+.31*shock)*heat),.52+2*local,path)
          const lead=path.slice(0,max(4,2*floor(path.length*.24)))
          line(shine,1.37,lead)
        }
        // Etched planes on each raft, with a hot lip on the upstream edge.
        if(pts.length>=12){
          const a=2*floor(phase/TAU*(pts.length*.5-2))
          const px=x+off,py=y+sink
          const l=path[a],b=path[a+1]
          shape(shell+'6e',[l,b,path[a+2],path[a+3],px+.43*(l-px),py+.46*(b-py)])
          line(shine+'8c',.79,[l,b,px+.53*(l-px),py-(py-b)*.88,px+.16*(l-px),py-(py-b)*.61])
        }
        if(heat>.03&&d>22&&key>.52){
          const z=1+.72*local
          const arc=phase*.62
          const start=floor(pts.length*.29)
          const a=path[start*2],b=path[start*2+1]
          const dx=cos(arc)*27
          const div=[a,b,a-16,b-2.54,x+off+dx,y+3.61*mass,x+off+dx*.33,y-mass*4,x+off,y+sink]
          const progress=step(5.4+season*7,9.72+season*7)
          pen('#ee531a'+alphaHex(.67*heat),z,div,progress)
          pen('#ffd966'+alphaHex(heat),.55,div,progress)
        }
        if(shock>.01)glow(x,y,87,41,'#ff6411',shock*.72)
      })
    }
    if(heat>.001){
      // Heat blisters break through thinner skins between the rafts.
      field(37,7678,i=>{
        const x=rand(41,663),y=rand(410,546)
        const birth=rand(-3,21),life=rand(2.71,5.31)
        const u=(continuous?loop(t-birth,life+6+i%7):t-birth)/life
        if(u<=0||u>=1)return
        const h=rand(2,12),r=rand(7,28)
        const lift=step(0,.51,u)*step(.68,.5,u)
        const alpha=heat*sin(PI*u)
        glow(x,y,r*2.57,h*2.86,'#fa681a',alpha)
        oval('#ff931e'+alphaHex(alpha),x,y,r,h*.31)
        const dome=[x-r,y,x-r*.71,y-h*lift*.71,x,y-h*lift,x+r*.63,y-lift*h*.93,x+r,y]
        shape('#622036'+alphaHex(alpha),dome)
        line('#ffca49'+alphaHex(alpha),1.31,dome)
        if(u>.49){
          const v=limit((u-.49)/.47)
          for(let j=-3;j<=3;j++){
            const a=x+j*v*r*.46,b=y-4*v*(1-v)*h*(1.73+1.52*sin(j*5+i))
            oval('#ffd64a'+alphaHex(alpha*sin(PI*v)),a,b,.46+1.1*h/12,2.1)
          }
        }
      })
    }
  })
}
const escarpment=[
  [0,.81,[0,0,-12,.12,-56,.19,-98,.35,-109,.39,-134,.43,-138,.52,-168,.57,-211,.8,-275,.93,-290,1]],
  [1.11,1.61,[-7,0,-39,.14,-51,.28,-87,.38,-104,.57,-169,.68,-192,.75,-264,.88,-336,1]],
  [2.54,.69,[-12,.14,-29,.27,-43,.31,-53,.47,-100,.58,-117,.82,-168,1]],
  [2.26,1.01,[1,.02,1,.15,21,.21,-3,.38,15,.53,-17,.66,-38,.94,-21,1.12]],
  [5.16,.61,[-35,.16,-54,.33,-33,.49,-72,.65,-103,.72,-122,.96]],
  [4.32,.77,[9,.021,32,.13,79,.23,97,.39,122,.48,157,.57,211,.87,253,1.03]],
  [8.4,.73,[-89,.4,-131,.43,-177,.54,-211,.71,-288,.81,-361,.98]],
  [10.2,.97,[5,0,-3,.18,-72,.29,-119,.45,-159,.56,-197,.78,-259,.92,-301,1.05]],
  [13.26,.58,[-7,0,-19,.16,-61,.24,-87,.41,-112,.44,-144,.63,-202,.78,-204,.89,-251,.99]]
].map(([at,k,raw],i)=>{
  // Keep the same clefts in the volcano as its profile settles. Sampling
  // a different number of segments at each height made the rivulets jump.
  const bed=raw.map((v,j)=>j%2?184+v*220:803+v)
  const channel=edge(bed,7.8,6143+i,5).map((v,j)=>j%2?(v-184)/220:v-803)
  return [at,k,channel]
})
function lavaRuns(summit,y,height){
  for(let i=0;i<escarpment.length;i++){
    const [at,k,raw]=escarpment[i]
    const age=step(at-3,at+7.81)
    if(age<=0)continue
    const run=raw.map((v,j)=>j%2?y+v*height:summit+v)
    const kindle=step(0,.027,age)
    const w=k*(4.41+(.71+noise(t*.42,i))*2.62)
    const cooling=step(14+at*.49,28+at*.41)
    const heat=step(26+at*.37,12.7+at*.48)
    const stream=polyline(run)
    pen('#341a2c'+alphaHex(.675*kindle),w+3.8,run,age)
    pen(mixInk('#a9281e',bay.stone,cooling)+alphaHex(kindle),w,run,age)
    if(heat>.006){
      const advance=step(at-1.73,at+8.03)
      pen('#f86112'+alphaHex(step(0,.008,advance)),w*heat*.83,run,advance)
      const centre=step(at-.7,at+9.1)
      pen('#ffb327'+alphaHex(step(0,.012,centre)),w*heat*.41,run,centre)
      const [a,b]=stream(age)
      glow(a,b,34,24,'#ff5211',.71*heat*kindle)
      field(26,6444+i*672,j=>{
        const u=loop(t*rand(.071,.12)+rand())
        if(u>=age)return
        const [x1,y1]=stream(u),[x2,y2]=stream(min(age,u+rand(.002,.032)))
        const tone=j%3===0?'#94222b':'#ffdd56'
        const off=rand(-.34,.31)*w
        const light=heat*step(0,.021,u)*step(0,.029,age-u)
        line(tone+alphaHex(light),w*rand(.09,.41),[x1+off,y1,x2+off,y2])
        if(j%6===1)glow(x1,y1,37,24,'#f94314',.24*light)
      })
    }
    const rain=during(26+at*.46,36+at*.41,51,65)
    if(rain>.003)pen('#c4e7e6',w*.36*rain,run,step(27+at*.61,40+at*.7))
  }
}
