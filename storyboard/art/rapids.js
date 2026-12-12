
// A sheet of moving liquid. u is time since leaving the lip, so a texture
// painted on it stretches as it gains speed. The discharge at each cross
// section belongs to the instant its material left the basin.
function chuteSkin(g,hot,colors){
  const {j,k,a,b,lip,bottom,width,drop,yaw}=g
  const {lead,tail,mid,signal,active}=gateNow(g,t,hot)
  if(!active)return
  const magnitude=min(1,hot?max(lead,mid,tail):max(lead,mid,tail)*1.75)
  const {bed,dark,mid:base,light,white,spec,tint}=colors
  const speed=t/(hot?g.creep:g.flight)
  const rhythm=speed*.83+13*j+9*k
  const id=9153+j*599+k*87
  const normal=k?2.93:1
  const skin=(u,offset=0,volume=signal(u))=>{
    const center=noise((speed-u)*1.7,j*5+k)-.5
    const softness=hot?.063:.12
    const rim=noise((speed-u)*3.79,15*offset+k*21)-.5
    const term=offset+softness*(center+rim)*(.65+.89*u)
    const front=hot?lerp(u,sqrt(positive(u)),.39):u
    const p=fallAt(g,front,term*(hot?1.23:1),volume)
    if(hot){
      p[0]+=3.28*sin(j+1.61+u*6.39)*sin(u*PI)+1.08*sin(16.1*u+2.9*j)
      p[1]+=1.31*cos(5*offset+u*8.6)*sin(PI*u)
    }
    p[0]+=sin(u*3.8+rhythm)*1.49*u+rim*1.37*u*u
    return p
  }
  // All the bands have the same centreline, acceleration and flux.
  // Sample those once per row, then walk one edge of a band down
  // and the other back up. Leave the ends joined at a dry section.
  const sections=[]
  for(let n=0;n<=23;n++){
    const u=n/23
    const front=hot?lerp(u,sqrt(u),.39):u
    const v=front*(g.rise+(1-g.rise)*front)
    const q=signal(u)
    let x=lerp(a,b,front)+yaw*4*front*(1-front)*drop*.22
    if(hot)x+=3.28*sin(j+1.61+u*6.39)*sin(u*PI)+1.08*sin(16.1*u+2.9*j)
    const w=width*min(1.37,sqrt(q*(k?2.71:1)))*(1-(j===2?.08:.32)*sin(PI*front)+.13*front**4)
    sections.push({
      start:x+sin(u*3.8+rhythm)*1.49*u, y:lerp(lip,bottom,v),
      w:w*(hot?1.23:1),wy:yaw*(1-v),wave:(speed-u)*3.79,
      r:1.37*u*u*step(0,.024,q),arc:hot?1.31*sin(PI*u)*step(0,.024,q):0,
      u,center:noise((speed-u)*1.7,j*5+k)-.5,soft:(hot?.063:.12)*(.65+.89*u)
    })
  }
  const band=(left,right,col,amplitude=0,shift=0)=>{
    const points=new Array(96)
    for(let n=0;n<24;n++){
      const z=sections[n],u=z.u
      const diff=amplitude?amplitude*(.35*cos((speed-u)*3.6+shift)+.65*(noise((speed-u)*2.69,shift+j)-.5)):0
      for(let i=0;i<2;i++){
        const off=(i?right:left)+diff
        const rim=noise(z.wave,15*off+k*21)-.5
        const d=z.w*(off+z.soft*(z.center+rim))
        const slot=i?94-n*2:n*2
        points[slot]=z.start+d+rim*z.r
        points[slot+1]=z.y+d*z.wy+(hot?z.arc*cos(5*off+u*8.6):0)
      }
    }
    return shape(col,points)
  }
  // Heat travels with the leading edge, then drains from the top.
  // In particular the foot cannot flare before the first lava arrives.
  const luminosity=q=>step(.001,.083,q)*(.19+.81*sqrt(min(q,1)))
  const widthScale=clamp(sqrt(normal*magnitude),0,1)
  const shadow=shoreLight(a,lip)
  const dx=shadow.azimuth*(4+9*magnitude)
  // The shadow is broadest where the sheet stands away from the wall.
  c.save()
  c.translate(dx,3)
  c.globalAlpha*=step(.001,.047,magnitude*normal)
  band(-1.05,1.16,hot?'#3310239b':'#0b1b358a')
  c.restore()
  if(hot){
    glow(a,lip,width*4.13,width*1.97,'#ff7621',luminosity(lead)*.8)
    glow(b,bottom,width*4.77,width*2.84,'#ff571c',.71*luminosity(tail))
    glow((a+b)*.5,lip+drop*.5,width*3.1,drop*1.01,'#ff4714',.81*luminosity(mid))
  }
  fade(step(.002,.087,magnitude*normal),()=>{
    const outer=band(-1,1,hot?dark:bed+'cc')
    clip(outer,()=>{
      const wash0=hot?
        wash(lip,bottom,'#ffbf2f','#ff771c','#e33713','#ff7522','#ffaf2f'):
        wash(lip,bottom,'#a4d8d5','#5d9fa9','#39768e','#b5e2df')
      band(-.93,.84,wash0,.17,3)
      band(-.79,-.41,hot?'#ff8b1a':light+'ad',.24,4)
      band(.32,.66,hot?'#d73112a6':dark+'91',.26,5)
      band(-.27,.11,hot?'#ffdb46cc':white+'86',.31,7)
      // Material streaks continue over the edge and thin into separate
      // rivulets. Darker crust patches ride on top of the liquid interior.
      field(k?24:59,id,i=>{
        const u=loop(rand()+speed)
        if(signal(u)<=.002)return
        const off=rand(-1.03,1.01)
        const sz=rand(.053,.33)
        const thick=rand(.41,hot?3.8:2.33)*widthScale
        const f=sin(PI*u)**.36
        const hue=hot?
          pick(['#a92618','#ff8720','#ffe94c','#fff079','#ff5d0d','#ffaf17']):
          pick(['#d9efec','#e5fafb','#4f8392','#86c9d3','#ffffef','#eafdf7'])
        const trace=[]
        for(let j=0;j<5;j++){
          const v=limit(u-sz*(1-j*.25))
          trace.push(...skin(v,off))
        }
        line(hue+alphaHex(f*.86),thick,trace)
      })
      if(hot){
        field(k?11:29,id+8325,i=>{
          const u=loop(rand()+speed),off=rand(-1.23,1.21)
          const p=skin(u,off)
          const [xx,yy]=skin(u+.017,off)
          const theta=atan2(yy-p[1],xx-p[0])
          const intensity=sin(PI*u)*(.39+.61*abs(off))
          const sz=rand(1.33,4.79)*widthScale*intensity
          if(sz<.017)return
          place(p[0],p[1],sz,theta,()=>{
            shape(pick(['#4b1e2b','#972625','#c53115']),[-1.08,-.8,.2,-1,2.07,-.23,1.37,.84,-.36,.54])
            line('#ffb018',.22,[1.37,.84,-.39,.54,-.89,.07])
          })
        })
      }
      // The cross section turns into the light just as it rolls over.
      const glint=wash(lip-1,lip+drop*.34,spec+(hot?'6f':'b9'),white+'00')
      box(glint,a-width*2-15,lip-5,width*4+30,drop*.57)
    })
  })
  if(!hot){
    // Trailing threads on the shadow side, with gaps in low water.
    field(k?8:22,id+364,i=>{
      const f=loop(rand()+speed*rand(.93,1.03))
      const pos=rand(-1.37,1.45)
      const q=signal(f)
      if(q<.001)return
      const from=skin(f,pos)
      const to=skin(min(1,f+rand(.014,.164)),pos)
      line((i%3?'#eefff8':'#91ced7')+alphaHex(.82*min(1,sqrt(normal*q))*during(0,.046,.87,1,f)),rand(.32,1.53),[...from,...to])
    })
  }
  // Several strands break free on either side of the plunge.
  field(k?13:31,id+752,j=>{
    const u=loop(rand()+speed*rand(.94,1.09))
    const q=signal(u)
    if(q<.002)return
    const sc=min(1,sqrt(q*normal))
    const [x0,y0]=skin(u,(j%2?1:-1)*rand(.94,1.15))
    const w=rand(.28,1.31)*sc
    oval((j%4===1?light:white)+alphaHex(sin(PI*u)*.89),x0+u*rand(-12,11),y0+u*rand(-5,5),w,w*(1+u*2.17),-yaw)
  })
}
// Torn jets on either side of the impact contact the receiving surface.
// Eddies rotate out, carrying flecks of chilled lava or remnant foam.
function poolImpact(g,hot,colors){
  const volume=pour(g,t-(hot?g.creep:g.flight),hot)
  const {j,k,a,b,bottom:y,width}=g
  const {white,light,spec,dark,mid,tint}=colors
  const id=3921+375*j+1769*k
  const power=min(1.36,sqrt(volume*(k?3.76:1)))
  const alpha=step(.003,.25,volume*(k?3.71:1))
  const range=(1.52*width+14)*power*(hot?.65:1)
  const r=(3.5+width*.21)*power*(hot?.67:1)
  const drift=(b-a)*.3
  const arrival=age=>pour(g,t-(hot?g.creep:g.flight)-age,hot)*(k?2.81:1)
  if(volume<.001&&arrival(.49)<.001)return
  if(hot){
    glow(b,y,1+range*1.39,1+r*4.03,tint,.73*alpha)
    glow(b,y-2,.1+range,.1+r*2.61,'#ffb51f',.84*alpha)
  }else{
    glow(b,y-4,1+range*1.36,.1+r*3.42,'#d6faf9',.53*alpha)
  }
  fade(alpha,()=>{
    // Breaking cylinders at different radii keep sweeping radially past
    // the same centre. The unbroken outer arc contracts under recession.
    for(let j=0;j<3;j++){
      const u=loop(j*.31+(hot?.84:1.01)*t)
      const ang=sin(t+j)*.41
      ring(white+alphaHex(.62*sin(u*PI)),1.12,b+u*drift,y,range*(.28+1.14*u),r*(.27+1.24*u),ang+j*2.14,ang+j*2.14+PI*1.05)
    }
    field(k?15:33,id,i=>{
      const u=loop(rand()+t*rand(.63,1.66))
      const v=(i%2?1:-1)
      const aa=rand(.27,2.81)
      const xx=b+(drift+v*range)*u+cos(aa+v*u*6)*rand(1,7)
      const yy=y+rand(-r*.25,r*.51)+r*.46*sin(aa+u*7)
      const col=pick([white,light,white,spec])
      const size=rand(.45,4.71)*power*sin(PI*u)**.53
      oval(col+'d5',xx,yy,size*1.44,size*.68)
    })
  })
  impactBoils(b,y,width,g.drop,drift,arrival,colors,hot,id,k?.57:1)
}
function collectionPool(j,hot,colors){
  const [x,y,w,d]=benches[j]
  const {bed,dark,mid,light,white,spec,tint}=colors
  const data=(hot?channelsHot:channelsWet)[j]
  const level=flowAt(data.head)
  const rising=flowAt(data.incoming)-flowAt(data.Q[0])-flowAt(data.Q[1])
  const fill=min(1.08,sqrt(level)*.94)
  if(fill<.027)return
  const size=.47+.49*fill
  const radius=w*size
  const depth=d*(.57+.49*size)
  const wet=step(.05,.67,fill)
  if(hot)glow(x,y-7,w*1.94,d*5.4,'#ff4912',.81*wet)
  const path=[]
  for(let i=0;i<=52;i++){
    const phase=i*TAU/52
    const edge=.848+.151*sin(phase*3+j)+.094*cos(phase*6+3*j)+.026*sin(t*3.95+phase*7)
    const skew=.17*cos(phase)*(j%2?1:-1)
    const spread=.16*sin(phase*7+j)+.086*cos(phase*17+j)
    path.push(x+radius*cos(phase)*edge,y+1.56+depth*(sin(phase)*edge-skew+spread))
  }
  const flowInk=hot?wash(y-d,y+d,'#b93d1e','#ff801c','#f44b14','#8e2118'):
    wash(y-d,y+d,bed,dark,mid,light)
  fade(step(.03,.31,fill),()=>{
    // The channel under the deepest reach remains wetted at low flow.
    // A lead into each active notch keeps a thin stream attached to its lip.
    for(const gate of spillways[j]){
      const q=pour(gate,t,hot)
      if(q<.001)continue
      const ratio=min(1.37,sqrt(q*(gate.k?2.71:1)))
      const [lx,ly]=fallAt(gate,0,-1,q)
      const [rx,ry]=fallAt(gate,0,1,q)
      const fx=x+(gate.a-x)*.48,fy=y+1.67
      const poolW=gate.width*ratio
      const lead=[lx,ly+2,fx-poolW,fy,x-.33*poolW,y-2,x+.31*poolW,y-4,fx+poolW,fy-3,rx,ry+2]
      shape(flowInk,lead)
      line(light+'b8',1.35,[fx,fy,gate.a-1,gate.lip])
    }
    const pool=shape(flowInk,path)
    clip(pool,()=>{
      field(64,16661+173*j,i=>{
        const sign=i%2?1:-1
        const r=rand(.23,1.16)
        const speed=(r*.31+.16)*(hot?.61:1.27)
        const p=rand(0,TAU)+t*speed
        const xx=x+sign*radius*.29+.59*radius*r*cos(p*sign)
        const yy=y+depth*r*.91*sin(p)
        const len=rand(1.5,8.66)*size*(.85+.34*cos(t*1.21+i))
        const highlight=.52+.41*cos(t*2+xx*.11)
        if(hot&&i%3){
          const col=i%2?'#862021':'#a22513'
          place(xx,yy,len*.61,.22*sin(p),()=>{
            shape(col,[-1,0,-.53,-.45,.24,-.39,1.26,.11,.43,.49,-.81,.26])
            line('#ffb11e',.17,[-1,0,-.53,-.45,.24,-.39])
          })
        }else{
          const hue=i%3===0?white:i%2?light:dark
          oval(hue+alphaHex(highlight*.91),xx,yy,len*1.27,min(len*.34,1.61),sin(p)*.088)
        }
      })
      if(j===0){
        const input=mountainSource(t,hot)
        oval(white+'cf',x,y-2,11*input,3*input)
        glow(x,y,36,14,tint,.37*input)
      }
    })
    const f=positive(rising)
    line(light+'5e',.98+f,path)
    // The low sun glances across the near rim as the bowl fills.
    line(white+'bc',1.28,path.slice(0,25*2))
  })
}
// Integrate the volume that has passed through each notch since winter.
// Ice can retreat on a surge. It cannot reform between successive pulses.
const scourIce=spillways.map(row=>row.map(gate=>{
  const sample=new Float32Array(224)
  let volume=0
  for(let i=0;i<sample.length;i++){
    const sec=98+i*.1
    volume+=.1*pour(gate,sec,false)
    const open=limit(volume*(gate.k?2.64:.73))
    sample[i]=sqrt(open)
  }
  return sample
}))
function frozenBench(j,ice){
  const [x,y,w,d]=benches[j]
  const level=step(.046+.042*j,.59+.037*j,ice)
  if(level<.002)return
  const stage=clamp((t-98)*10,0,222.999),k=floor(stage)
  const washout=scourIce[j].map(series=>lerp(series[k],series[k+1],stage-k))
  const thaw=step(99+j*.63,111+j*.89)
  const cover=level*(1-.51*thaw)
  const n=Math.ceil(w*1.12)
  const crest=[],near=[],fold=[],lip=[],shadow=[]
  const edgeAt=(a)=>{
    const px=x+a*w*1.16
    const lid=y+d*.87*sqrt(positive(1-a*a))
    const high=1.21+3.91*noise(px/22,j)+1.96*noise(px/3.71,71)
    let flow=0
    for(const g of spillways[j]){
      const away=abs(px-g.a)
      const size=g.width*washout[g.k]
      flow=max(flow,step(size*1.31+4,size*.76,away)*step(0,.31,washout[g.k]))
    }
    const raw=cover*(.84+.38*noise(px/43,j))
    const q=step(.08+.28*noise(px/36,91),.64,raw)*step(1,.91-.16*thaw,abs(a))*(1-flow)
    const back=lid-(d*(1.84-abs(a)*.71)+high)*q
    const front=lid+q*(4.11+high)
    const iceLevel=lerp(lid,front,.39+.17*noise(px/8,j))
    return {px,back,iceLevel,front,q}
  }
  for(let m=0;m<=n;m++){
    const {px,back,iceLevel,front,q}=edgeAt(2*m/n-1)
    crest.push(px,back);near.unshift(px,front)
    lip.unshift(px,iceLevel)
    fold.unshift(px,lerp(back,iceLevel,.43+.48*noise(px/21,66+j)))
    shadow.unshift(px+1.62*q,front+4.26*q)
  }
  fade(step(.11,.36,cover),()=>{
    shape('#1028466d',[...crest,...shadow])
    const ice=shape(wash(y-d,y+d*1.61,'#cce1e8','#8cc7d5','#5783a6'),[...crest,...near])
    shape('#c5e0e6',[...crest,...lip])
    shape(mixInk('#9ac6d4','#fffbe9',limit(cover)),[...crest,...fold])
    clip(ice,()=>field(22,3019+j,i=>{
      const {px,back,front}=edgeAt(rand(-1,1))
      const y=lerp(back,front,rand(.14,.91))
      const span=rand(3,31)
      const v=rand(.43,1.76)
      shape(i%3?'#f3f9f58f':'#6096af8e',[px-span,y+1,px+.19*span,y-v,px+.74*span,y,px-.13*span,y+v])
    }))
    field(18,9623+j*151,i=>{
      const v=rand(-.94,.94)
      const {px,iceLevel,front,q}=edgeAt(v)
      const cold=step(.09,.81,q*level)
      if(cold<.03)return
      const len=cold*(rand(3,21)+8*peak(v,-.24,.41))
      const w=min(len*.16,rand(.69,2.86))
      const end=front+len
      const point=px+rand(-.86,.86)*cold
      shape('#86b7c9',[px-w,iceLevel,px+w,iceLevel,point+.47*w,front+len*.26,point,end,px-.53*w,front+.26*len])
      shape('#d6eef3',[px-w,iceLevel-.1,px,iceLevel,point,end,px-.73*w,front-.26])
      if(w>.43)line('#fffef0',w*.47,[px-.72*w,front,point,front+len*.74])
      // Drops gather on the same point that releases them. They stop
      // when they reach the terrace below this one.
      const drip=step(98.8+j*.69,104.1+j*.69)
      if(drip>.001&&i%3===1){
        const period=rand(.57,1.42)
        const a=loop(t+i,period)
        const dt=positive(a-.34*period)
        const limitY=benches[j+1][1]
        const h=end+131*dt*dt
        const size=step(0,.32*period,a)*step(.66*period,.55*period,dt)
        const z=drip*step(limitY,limitY-8,h)*step(0,.48,cold)
        oval('#ecfff8'+alphaHex(z),point+dt*3,h,size*1.08,size*(1.2+dt*2.53))
      }
    })
  })
}
function cascade(){
  if(!onScreen(778,401))return
  const ice=creek(-1)
  talus()
  for(let i=0;i<4;i++)ravineBench(i)
  for(let i=0;i<4;i++)lavaFolds(i)
  for(let j=0;j<4;j++){
    for(const hot of [true,false]){
      if(hot&&t>=31||!hot&&t<24)continue
      const colors=flowColors(hot)
      collectionPool(j,hot,colors)
      if(j>0)for(const gate of spillways[j-1]){
        chuteSkin(gate,hot,colors)
        poolImpact(gate,hot,colors)
      }
    }
    foregroundLip(j)
    if(ice>.003)frozenBench(j,ice)
  }
  ravineEdges()
  lavaDelta()
  if(playhead<58)steamSeams()
}
// The final drop lies in front of both the solidified lava delta and
// the reflected cliff. Draw the impact between that surface and the rocks.
function outflow(){
  if(t<6||t>132)return
  // Only the very left edge of the sheet is behind this last outcrop.
  // Clip it here so the lip, free fall, and foot are always connected.
  for(const hot of [true,false]){
    if(hot&&t>=31||!hot&&t<24)continue
    const colors=flowColors(hot)
    for(const gate of spillways[3]){
      clip([614,469,661,469,667,477,683,477,694,472,718,474,732,481,737,547,575,550,588,510,611,491],()=>chuteSkin(gate,hot,colors))
      poolImpact(gate,hot,colors)
    }
  }
  if(t>27&&t<65)ravineStones()
}

// Pahoehoe skin wrinkles as the surface stalls. The hot band behind a
// wrinkle buckles over it. Side lobes advance by different amounts with
// each supply pulse. Once cold, these seams remain in the rock.
const toes=[
  [0, .17, [[851,307],[847,317],[845,339],[825,346]],8],
  [1,.23,[[773,348],[756,351],[755,376],[744,394],[744,420],[729,434]],8],
  [1,2.17,[[809,348],[815,355],[822,369],[811,385],[808,421],[791,435]],11],
  [1,3.17,[[791,347],[801,362],[799,394],[790,415],[798,433]],7],
  [2,.71,[[707,439],[705,448],[693,452],[678,471]],13],
  [2,1.41,[[756,439],[747,449],[731,452],[727,467]],8],
  [3,1.12,[[636,474],[615,483],[605,494],[607,512],[594,533]],13],
  [3,.26,[[654,472],[672,482],[667,510],[687,516],[689,533]],9]
].map(([level,delay,pts,radius])=>({level,delay,point:polyline(pts.flat()),radius}))
function cooledRind({p,cuts,x,y,r,worn}){
  const col=mixInk(bay.shadow,bay.stone,.32*worn)
  shape(col+alphaHex(.91-.57*worn),p)
  line(bay.hill+'36',.83,cuts)
  oval(bay.stone+'33',x,y,r,r*.73)
}
function lavaFolds(level){
  if(t<5||!inLens(771,402,212,173))return
  for(let i=0;i<toes.length;i++){
    const {level:j,delay,point,radius}=toes[i]
    if(j!==level)continue
    const q=t-delay-6.1-1.91*level
    if(q<=0)continue
    if(toes[i].cold&&t>=56+level){
      cooledRind(toes[i].cold)
      continue
    }
    const start=step(0,1.36,q)
    const weathered=step(31+level,56+level)
    // The glassy rind is scoured first along the active waterline.
    // A darker, low-contrast channel remains after the last heat is gone.
    const worn=weathered*(.74+.24*habit(13*i+123))
    const distance=.38*step(0,2.8,q)+.16*step(1.9,4.9,q)+.46*step(4.69,7.6,q)
    const progress=distance*(.79+.21*habit(i*67))
    const hot=step(30+level*.81,17.6+level*.92)
    const cool=step(28+level,39+level)
    const shade=mixInk(mixInk('#331632',bay.shadow,cool*.86),bay.stone,.34*worn)
    const top=mixInk(mixInk('#792631',bay.stone,cool*.88),bay.shadow,worn*.36)
    const left=[],right=[]
    const edge=(u,side)=>{
      const f=progress*u
      const [x,y]=point(f)
      const erosion=1-worn*(.34+.29*noise(f*5,i*3))
      const w=(.48+.65*noise(f*7,i+5)+.14*cos(u*21))*radius*start*erosion
      return [x+side*w,y+w*(.39-abs(side))*.38]
    }
    for(let j=0;j<=31;j++){
      left.push(...edge(j/31,-1))
      right.unshift(...edge(j/31,1))
    }
    const p=outline([...left,...right],true)
    const [x,y]=point(progress)
    const r=radius*start*(.63+.28*noise(progress*7,i+5))*(1-.41*worn)
    // Once still, retain the water-worn contour and a few hairline
    // notches. No moving texture is baked into this geometry.
    const settle=step(.68,1,weathered)
    if(settle>0){
      const cuts=new Path2D()
      for(let n=2;n<32;n+=5){
        const k=n*2
        const xx=left[k],yy=left[k+1]
        cuts.moveTo(xx,yy)
        cuts.quadraticCurveTo(xx+radius*.55,yy+3,xx+radius*.98,yy+1)
      }
      const rock={p,cuts,x,y,r,worn}
      if(weathered===1)toes[i].cold=rock
      if(weathered===1){cooledRind(rock);continue}
      fade(settle,()=>cooledRind(rock))
    }
    shape(shade+alphaHex((1-.73*worn)*(1-settle)),p)
    oval(top+alphaHex((1-.82*weathered)*(1-settle)),x,y,r,r*.73)
    fade((1-.71*worn)*(1-settle),()=>clip(p,()=>{
      const temp=mixInk(top,'#fe6420',hot*.97)
      box(across(x-radius,x+radius,top,temp,shade),511,278,460,279)
      for(let j=0;j<11;j++){
        const v=loop(j/11+.23*(min(q,9.32)-1.6)+.21*step(1.9,3.7,q)+.17*step(3.79,6.1,q)+.51*step(9.32,13.74,q))
        const [cx,cy]=point(v*progress)
        const span=radius*(1.08+.17*cos(v*31))
        const height=span*(.79+.21*cos(7*v))
        const alpha=sin(v*PI)**.52*start
        // Rinds tear unevenly. Some survive as short seams in the stone.
        const nick=.78*noise(v*11.5,43*i)
        const angle=1.09*noise(v*5.72,i*14)-.54
        const fray=weathered*(.61+.39*nick)
        const from=angle+fray*1.36,to=angle+PI-.97*fray
        ring(shade+alphaHex(.91*alpha*(1-fray*.8)),3.81-2.19*fray,cx,cy,span,height,from,to)
        ring(mixInk(top,'#ffb328',hot)+alphaHex(alpha*(1-fray)),1.47,cx,cy+1,span,height+1,from,to)
      }
      const [a,b]=point(progress*.73)
      glow(a,b,r*1.23,r*2.46,'#ff6513',hot*.88)
    }))
    if(t<36){
      glow(x,y,r*2.3,r*2.61,'#ff7a1d',hot*.65)
      ring('#ffd844'+alphaHex(hot),1.44,x,y,r,r*.69,.1,2.41)
    }
  }
}
