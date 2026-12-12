// Crossings are events attached to skin, not to a cue on the clock. We
// retain a set of moving sample positions on each animal and bracket
// each change of sign relative to the local wave height. This also works
// when seeking straight to the middle of the breach.
function contactSites(rig){
  const {p,line}=rig
  const sites=[]
  for(let j=2;j<line.length;j+=p.far?5:2){
    const e=line[j]
    for(const u of p.far?[0,.5]:[0,.28,.57,.85,1])sites.push(skinEdge(e,u))
  }
  if(!p.far)for(const side of [-1,1]){
    for(let j=0;j<=12;j++)sites.push(finTip(rig,side,j/12))
    for(let j=0;j<=22;j++)for(const v of [0,1])sites.push(flukeEdge(rig,side,j/22,v))
  }
  return sites
}
const waterContacts=new Map()
function emergence(d){
  if(waterContacts.has(d.id))return waterContacts.get(d.id)
  const events=[]
  const drain=[]
  const [a,b]=d.calf?[395.28,399.36]:d.id?[d.start+.75,d.end-2]:[389.41,407.28]
  const rate=d.calf?17:d.id?5:9
  const inv=1/rate
  let previous,depths
  for(let j=0;j<=(b-a)*rate+1;j++){
    const sec=a+j*inv
    const rig=whaleRig(d,sec)
    const sites=contactSites(rig)
    const depth=sites.map(([x,y])=>y-seaLine(d,x,sec))
    if(j>0){
      for(let n=0;n<sites.length;n++){
        const dp=depths[n],dz=depth[n]
        const [x0,y0]=previous[n],[x1,y1]=sites[n]
        const vx=(x1-x0)*rate,vy=(y1-y0)*rate
        const fin=n>=130
        const id=n*381+j*171+d.id*3631
        if(dz*dp<0){
          const q=dp/(dp-dz)
          const at=sec-inv*(1-q)
          const x=lerp(x0,x1,q),y=lerp(y0,y1,q)
          const speed=abs(dz-dp)*rate
          if(speed>5.41)events.push({at,x,y,id,vx,vy,speed,out:dz<0,fin,n})
        }
        if(!d.id&&sec>400.1||d.calf){
          // The lower rim and tips carry a film of water with them.
          // Filaments detach into drops with the velocity of the skin.
          const tip=n>=143&&(n-143)%59<46
          const edge=tip?(n>=202?n-202:n-143)%2===0:n%5>=3
          const chance=tip?.21:d.calf?.18:.049
          if(edge&&dz< -6&&habit(id)<chance){
            const q=habit(id+123)
            drain.push({at:sec-inv*(1-q),x:lerp(x0,x1,q),y:lerp(y0,y1,q),n,id,tip,vx,vy})
          }
        }
      }
    }
    previous=sites
    depths=depth
  }
  const data={events,drain}
  waterContacts.set(d.id,data)
  return data
}
function drainFlukes(rig){
  const {p,d}=rig
  const {drain}=emergence(d)
  if(!drain.length||t<drain[0].at)return
  const gravity=d.calf?471:568
  const sites=contactSites(rig)
  for(const {at,x,y,n,id,tip,vx,vy} of drain){
    if(at>t+.21)break
    const dt=t-at
    if(dt<0||dt>1.66)continue
    const width=(tip?.9:.37)+1.08*habit(id*37)
    const h=habit(id+41)*2.54-1.13
    const dx=vx*.74+9*h,dy=vy*.71+h*6
    const len=(tip?.18:.097)*(.41+habit(id*78))
    const pos=a=>[x+dx*a+a*a*12,y+dy*a+gravity*a*a*.5]
    const [px,py]=pos(dt)
    const water=seaLine(d,px)
    const k=min(dt,len)
    const ty=dt-k
    const [x0,y0]=pos(ty)
    const falls=water-py
    const power=step(-39,0,falls)*step(0,.051,dt)
    if(power<.002)continue
    const head=pos(dt*.54)
    const trail=new Path2D()
    if(dt<len){
      const [sx,sy]=sites[n]
      trail.moveTo(sx,sy)
      trail.quadraticCurveTo(head[0],(sy+py)*.5,px,min(py,water))
    }else{
      const k=step(0,.38,ty)*.84
      trail.moveTo(lerp(x0,px,k),min(water,lerp(y0,py,k)))
      trail.lineTo(px,min(py,water))
    }
    const fine=step(1.36,.01,dt)
    line('#e6f5d7'+alphaHex(power*fine*.84),width*(.42+fine*.57),trail)
    oval('#fffbdc'+alphaHex(power*.82),px,min(water,py),width*.71,width*(1.28+abs(dy+gravity*dt)*.004),-atan2(dx,dy+gravity*dt))
    if(falls<0)ring('#fffbdc'+alphaHex(power*.58),.85,px,water,-falls*.37,-falls*.07)
  }
}
function seaImpact(rig,behind){
  const {d,p}=rig
  const {events}=emergence(d)
  for(const {at,x,y,id,vx,vy,speed,out,fin,n} of events){
    if(at>t+.21)break
    const age=t-at
    if(age<0||age>4.6||behind!==(n%3===1))continue
    const energy=limit(speed/283)
    const w=d.s
    const fall=!out&&d.calf
    const force=fall?.73+energy*.71:out?.31+.61*energy:.25+.54*energy
    const duration=(.81+1.1*habit(id+4))*(1+.87*force)
    const q=age/duration
    const px=x+(21+15*habit(id+41))*age
    const py=y+4.74*sin(.04*x+t*2.76)*step(0,.42,age)+age*habit(id*4)*6
    if(q<1){
      const alpha=sin(PI*sqrt(q))
      const size=(.45+habit(id+18))*(7+42*q)*w*force
      oval((n%2?'#abd5df':'#fffbd5')+alphaHex(.67*alpha),px,py,size,(.87+habit(id+118)*4)*w*force)
      if(n%17===0)bowWave(x,y,44+w*(47+93*energy),.16,q,habit(id)*3,PI*1.53,'#fffbd3','#253954')
      if((fall||fin)&&n%4===1){
        const mist=(3+47*q)*force
        glow(px,py-31*q*force,mist*1.61,mist,'#eaf3e5',.43*alpha)
      }
    }
    if(age>1.92)continue
    const lag=.087*habit(id*1761)
    const direction=(x-(d.calf?7429:7490))*.92
    const factor=.51+.57*habit(id*441)
    const vy0=out?.45*speed+19:.77*speed+8
    const vx0=.47*vx+(habit(id+5)-.48)*131*force+(fall?direction*.96:0)
    const lift=min(381,vy0*factor+48*force)
    const width=(.39+2.09*habit(id*49)**1.67)*force*(.55+.46*w)
    // Only the slower ejected water can hold together in a ligament.
    // Faster jets atomize above the lip and follow the free paths below.
    if(!fall||n%4===0)waterFinger(x,y,age-lag,vx0,min(lift,156+74*habit(id+47)),440,width,saltwater)
    if(!fall&&energy<.18)continue
    // Pearls separate from the lip of the fast jets.
    for(let k=1;k<=3;k++){
      const seed=id+78*k
      const a=age-habit(seed)*.197
      if(a<=0)continue
      const v=lift*(.22+.99*habit(seed*71))
      const xx=x+(vx0+91*(habit(seed+3)-.46))*a
      const yy=y-a*(v-253*a)
      const radius=(.51+1.48*habit(seed*3))*force
      if(yy>y)continue
      const color=k===1?'#fffbe9':'#e6ffd7a9'
      oval(color,xx,yy,radius*.76,radius*(1.19+.004*abs(v-a*506)),atan2(vx0,v-a*506))
    }
  }
}
function breathCloud(d){
  if(!d.breath)return
  const f=t-d.breath
  if(f<0||f>6.2)return
  // Exhaled mist starts on a moving animal. The droplets keep some of
  // that momentum before the breeze takes over. Spray falls back sooner.
  const releases=d.releases??=[]
  const count=19
  if(!releases.length)for(let j=0;j<=count;j++){
    const sec=d.breath+.86*j/count
    releases.push(spoutPoint(whaleRig(d,sec)))
  }
  field(d.id?123:357,44961+d.id,i=>{
    const at=rand(0,.86)
    const age=f-at
    if(age<=0)return
    const u=at/.86*count,n=floor(u)
    const [x,y]=between(...releases[n],...releases[n+1],u-n)
    const flow=.13+.87*sin(PI*(at/.86)**.67)**.51
    const speed=rand(171,348)*flow*d.s
    const spray=i%4===0
    const angle=rand(-.31,.31)
    const v=angle*speed
    const gust=1-exp(-1.3*age)
    const drift=26*age+14*gust+age*age*7
    const xx=x+v*(spray?age:gust)+drift
    const yy=y+(spray?age*(201*age-speed):(-speed*gust*.91-21*age)*.94)
    if(spray){
      if(yy>d.y)return
      const sz=d.s*rand(.51,1.77)
      oval('#fffadaae',xx,yy,sz*.86,sz*1.86,atan2(v,402*age-speed))
    }else{
      const settle=age/rand(1.39,5.17)
      if(settle>=1)return
      const radius=(1.94+54*settle**.89)*d.s*(.78+.34*cos(i))
      const turn=age*2+i*.71
      const wind=sin(turn)*radius*.7
      const opacity=step(0,.063,age)*(.86-.54*settle)*.54*step(1,.09,settle)
      glow(xx+wind,yy-radius*.71*cos(turn),radius*1.33,radius*1.66,i%3?'#f3f8e5':'#fffcd4',opacity)
    }
  })
}

// Many adjacent parcels of displaced water stay joined for part of their
// flight. A fringe of fine spray shears off the lip, while the base folds
// over itself. Slower bubbles ride the wave out beyond the collapsing rim.
function sheetLaunches(id){
  // A pressure ridge of neighbouring launch sites. The broad lobes
  // move together, with fine ligaments on the fast side of each lip.
  const rows=[]
  for(let l=0;l<3;l++){
    const sites=[]
    for(let j=0;j<=48;j++){
      const u=j/48
      const key=u*3.47+l*.43+id
      const phase=noise(14*key,9)
      const pocket=noise(key*1.43,17.27*l)
      const dish=sin(PI*u)**.68
      const lip=.76+.21*cos(key*4+.7)+.12*noise(key*3,6)+.21*phase
      sites.push({u,side:u*2-1,delay:.017+.104*pocket+.081*l,
        force:lip*dish*(.67+.41*pocket),aim:noise(key*1.71,id)*2-1,
        skin:.17+.19*noise(key*5.64,8),phase:phase*TAU,jet:habit(id*61+j*4+l)})
    }
    rows.push(sites)
  }
  return rows
}
// A rounded lip doubles back towards the base of the sheet. Its
// apparent thickness falls as it stretches and the drops separate.
function waterRim(path,points,connect){
  if(connect)path.lineTo(points[0],points[1])
  else path.moveTo(points[0],points[1])
  for(let i=2;i<points.length-2;i+=2){
    const x=points[i],y=points[i+1]
    path.quadraticCurveTo(x,y,(x+points[i+2])*.5,(y+points[i+3])*.5)
  }
  path.lineTo(points.at(-2),points.at(-1))
}
function openWaterSheet(event,id,front){
  const {at,x,y,power,width,vx}=event
  const age=t-at-(front?.059:0)
  if(age<=0||age>3.59)return
  const P=power*(front?.72:1.13)
  const position=x+17*age
  const drift=vx*(front?.73:1.19)
  const splash=step(0,.26,age)*step(1.31,.47,age)
  const foam=step(0,.19,age)*step(3.49,.77,age)
  if(splash>.003)for(let l=0;l<3;l++){
    const launches=event.launches??=sheetLaunches(id)
    const center=position+drift*age*.13
    const w=width*(.67+.31*l+.49*age)
    const h=P*(.84+.26*sin(id+.42*l))
    const top=[],bottom=[],froth=[]
    const skim=new Path2D(),beads=new Path2D()
    const gravity=593
    for(const station of launches[l]){
      const {u,side,delay,force,aim,skin,phase,jet}=station
      const a=positive(age-delay)
      const speed=sqrt(2*gravity*h*force)
      const y0=y+5.79*l+3.01*sin(t*4+id+u*9)
      const x0=center+side*w
      const lift=positive(a*(speed-.5*gravity*a))
      const f=limit(a*gravity/max(1,2*speed))
      const push=(drift+37*side+26*aim)*a
      const curl=(15*sin(7.11*a+phase)+11*aim)*sin(PI*f)
      const x1=x0+push+curl
      const y1=y0-lift
      top.push(x1,y1)
      bottom.unshift(x0+push*.47,y0+3)
      froth.unshift(x0+push*(1-.57*skin)+curl*.47,y1+lift*skin)
      if(lift<=2)continue
      if(jet>.57){
        const len=1+(1-f)*lift*(jet-.52)
        skim.moveTo(x1,y1)
        skim.quadraticCurveTo(x1-curl*.17,y1+.45*len,x1-push*.081,y1+len)
      }
      if(jet>.35&&f>.09){
        const r=(1.31*jet+.72)*sin(PI*f)*step(1,.44,f)
        const px=x1+7*a*aim,py=y1-speed*a*.127*jet
        beads.moveTo(px+r,py)
        beads.ellipse(px,py,r,r*(1+abs(speed-gravity*a)*.003),.31*aim,0,TAU)
      }
    }
    const lip=new Path2D()
    waterRim(lip,top,false)
    const body=new Path2D(lip),surface=new Path2D(lip)
    waterRim(body,bottom,true)
    waterRim(surface,froth,true)
    const pale=front?'#e4f3e7':'#fff3c5'
    const color=front?'#88bcca':'#6b99ab'
    fade(.74*splash,()=>{
      shape(wash(y-h,y+8,pale+'e6',color+'ab',color+'56'),body)
      shape(pale+'87',surface)
      line('#fffdebe0',1.64,lip)
      line('#fcffd881',1.09,skim)
      shape('#fffdebd9',beads)
    })
  }
  if(foam>.005){
    const ink=front?'#edf1db':'#f0fffd'
    fade(foam,()=>{
      const w=width*(.61+age*.65)
      glow(position+age*drift*.39,y+4,w*2,13,ink,.68)
      field(48,id*89+37,i=>{
        const v=rand(-1,1),power=1-.64*v*v
        const py=y+rand(-10,10)*(1+age*.6)+2.6*sin(6*t+i)
        const px=position+age*drift*.39+v*w
        const w0=power*(.58+.42*sin(i*3.1+age*4.4))
        oval((i%3?ink:'#7eb5bf')+alphaHex(.91*power),px,py,rand(.6,23)*w0,.27+1.53*w0)
      })
    })
  }
  // Wind can carry the fine spray, but cannot hold up larger drops.
  if(!front)field(93,132*id,i=>{
    const u=age-rand(.11,.59)
    if(u<0)return
    const a=rand(-.97,.97)
    const v=sqrt(2*429*P)*rand(.56,1.31)*sqrt(1-.91*a*a)
    const xx=x+a*width+u*(drift+rand(-87,44)+73*a)
    const yy=y-u*(v-214.5*u)
    if(yy>y)return
    if(i%4===0){
      const r=rand(6.19,29)*min(1,u*2.2)
      glow(xx,yy,r*1.41,r,'#fffddb',.22*step(0,46,y-yy))
    }else{
      const r=rand(.42,1.89)
      oval('#fffad6d3',xx,yy,r*.83,r*(.96+abs(v-429*u)*.0043),atan2(drift,v-429*u))
    }
  })
}
function broadImpact(rig,front){
  const {p,d}=rig
  if(!d.calf||t<395.3||t>402.39)return
  const data=emergence(d)
  if(!data.sheets){
    const cells=new Map()
    for(const e of data.events){
      if(e.n>=130||e.speed<108)continue
      const key=floor(e.x/65)*2+(e.out?1:0)
      let patch=cells.get(key)
      if(!patch){
        patch={x:0,y:0,at:0,n:0,vx:0,power:0,width:0,out:e.out}
        cells.set(key,patch)
      }
      patch.at+=e.at;patch.x+=e.x;patch.y+=e.y
      patch.power+=e.speed;patch.vx+=e.vx;patch.n++
    }
    data.sheets=[]
    for(const q of cells.values()){
      for(const prop of ['at','x','y','vx','power'])q[prop]/=q.n
      q.vx=q.vx*.34+clamp((q.x-(q.out?7156:7425))*.61,-182,153)
      q.power=clamp(q.power*(q.out?.169:.42),19,141)*step(0,8,q.n)
      q.width=36+.81*q.n
      if(q.power>11)data.sheets.push(q)
    }
  }
  for(const [i,e] of data.sheets.entries())openWaterSheet(e,i*13+105,front)
}
// A curved line of foam follows the intersection of the hollow back
// with the moving waves. Disturbance follows the swimming direction.
function whaleWater(rig){
  const {d,p,line:rings}=rig
  const w=d.s
  // Measure a continuous contact width on each rib. A wave can clear
  // the tail without redistributing all the foam along the whole body.
  const wet=[]
  let pressure=0,head=0,headWeight=0,fore=0
  for(const e of rings){
    const [x,y]=skinEdge(e,0),[x1,y1]=skinEdge(e,1)
    const dy=y1-y
    const v=limit(.5+(seaLine(d,e.x)-(y+y1)*.5)*dy/(dy*dy+4))
    const px=lerp(x,x1,v)
    const h=seaLine(d,px)
    const q=step(-11.7,6.3,min(h-min(y,y1),max(y,y1)-h)/w)
    const a=q*exp(-6.37*e.u)
    head+=a*px
    headWeight+=a
    fore=max(fore,q*step(.46,.12,e.u))
    pressure=max(pressure,q)
    wet.push({x:px,h,q})
  }
  if(pressure<.003)return
  for(let j=0;j<3;j++){
    const foam=new Path2D(),shadow=new Path2D()
    const seed=j*678+d.id*59
    // Stop each trail where the belly or the back leaves the water.
    for(let i=1;i<wet.length;i++){
      const last=wet[i-1],next=wet[i]
      if(last.q<.002&&next.q<.002)continue
      const count=i<7?1:2
      const span=next.x-last.x
      for(let k=0;k<count;k++){
        const ix=2*i+k
        const s=(k+.31+.35*habit(seed+ix*77))/count
        const strength=lerp(last.q,next.q,s)
        const x=lerp(last.x,next.x,s)
        const wave=x*.04-2.17*t+3.19*j
        const chop=2.09*sin(wave)+1.7*cos(2.3*wave)-4.41*peak(i,6,4)
        const y=lerp(last.h,next.h,s)+w*(chop+j*3.97)
        const length=min(abs(span)/count*1.27,w*(2.2+8.5*habit(seed+ix*67)))*strength
        const radius=(.49+2.48*habit(seed+ix*41))*w*strength
        if(length<.06)continue
        if(length>1.04&&strength>.39){
          shadow.moveTo(x-length,y)
          shadow.quadraticCurveTo(x,y+radius*strength,x+length,y-.29*radius*strength)
        }
        if(habit(seed+78*ix)<.26)continue
        foam.moveTo(x-length*.71,y)
        foam.quadraticCurveTo(x+.22*length,y-radius*1.78,x+length*.59,y+.42*radius)
        foam.quadraticCurveTo(x+.09*length,y+radius*1.19,x-length*.71,y)
      }
    }
    line(j?'#3e92a43a':'#14264a96',w*(j?1.56:2.47)*pressure,shadow)
    shape(j?'#bde2d4ab':'#fffbd9df',foam)
  }
  if(!d.calf&&fore>.003)fade(fore,()=>{
    const origin=head/headWeight+73*w
    for(let i=0;i<5;i++){
      const q=loop(t*.48+i/5)
      const x=origin-q*66*w
      bowWave(x,seaLine(d,x)+q*7,77*w,.186,q,-.51,3.79,'#ffffe0','#255269')
    }
  })
}

// Neighbours turn away in sequence as the nose reaches a shoal. Each
// fish has its own launch velocity, entry angle and pair of surface scars.
function baitfish(front){
  const schools=front?[[390.63,7322,535,23],[395.1,7164,576,24],[397.85,7481,579,33],
    [400.37,7914,553,15],[405.92,7802,548,12]]:
    [[386.13,7271,462,14],[389.58,7442,465,18],[393.64,7728,451,12],
     [400.78,7351,466,16],[407.11,7742,473,24],[410.41,7671,454,12]]
  for(const [j,[sec,start,level,count]] of schools.entries()){
    if(t<sec-.51||t>sec+5.4||!onScreen(start,386))continue
    field(count,(front?3847:7193)+j*93,i=>{
      const reach=front?1:.59
      const delay=i/count*1.42+.33*rand()
      const s=rand(.24,.76)*reach
      const f0=sec+delay
      const flight=rand(.51,1.26)*reach
      const x=start+146*delay*reach+rand(-27,36)
      const y=level+rand(-14,14)
      const u=(t-f0)/flight
      const speed=rand(118,192),lift=485*flight*.5
      const dx=flight*speed
      const a=t-f0
      const back=y+swell(x,y,f0),ahead=y+swell(x+dx,y,f0+flight)
      if(u>0&&u<1){
        const xx=x+u*dx,yy=lerp(back,ahead,u)-a*(lift-a*242.5)
        const tilt=atan2(485*a-lift,speed)
        const light=.49+.51*cos(19.13*t+i)
        place(xx,yy,s,tilt,()=>{
          const fin=7.6*sin(32.1*t+i)
          shape('#1c3550',[-8,0,-21,fin-5,-17,fin,-20,fin+5])
          shape('#486576','M-13 0 Q4 -9 15 -1 Q5 9 -13 0')
          shape(mixInk('#78b8b3','#fffae5',light),'M-11 0 L14 -1 Q6 8 -11 0')
          oval('#122f41',8,-1.6,1.26)
        })
        if(light>.9)glow(xx,yy,9,9,'#fffbd9',1.7*(light-.89))
      }
      for(let side of [0,1]){
        const age=t-f0-side*flight
        if(age<=0||age>1.38)continue
        const xx=x+dx*side,yy=side?ahead:back
        const left=age/1.38
        const r=.3+sqrt(left)*33*s
        ring('#ffffd3'+alphaHex(.76*(1-left)),.76,xx,yy,r,r*.14,.14,5.79)
        if(side||s>.42)waterFinger(xx,yy,age,speed*.31,lift*.36,417,s*1.28,saltwater)
      }
    })
  }
}
