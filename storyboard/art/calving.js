// Tidewater edge. The ice advances along the shelf first and only
// extends unsupported once it has filled the end of the channel.
// The parting surfaces cut one drawing into the heel and two fragments.
const releaseIce=109.27
const iceCut=[1413,339,1412,380,1413,393,1418,399,1416,407,1422,418,
  1421,427,1419,429,1416,439,1418,452,1417,510]
const iceCleavage=[1458,339,1456,389,1454,401,1458,407,1455,415,1452,422,
  1453,429,1449,439,1451,447,1450,452,1449,510]
const tongueFloor=[[1225,386],[1266,402],[1313,429],[1353,441],[1389,459],
  [1415,453],[1427,446],[1442,449],[1468,438],[1479,429],[1484,417]]
const tongueCrown=[[1225,367],[1268,362],[1305,368],[1328,374],[1364,373],
  [1387,379],[1412,381],[1427,388],[1449,389],[1468,394],[1478,399],[1484,417]]
function glacierTongue(sec){
  const advance=step(86.4,99.8,sec)
  const end=1225+259*advance
  if(advance<.01)return
  const crest=[],front=[],toe=[],glaze=[]
  for(let j=0;j<=130;j++){
    const x=min(end,1225+j*2)
    const r=step(1224,1307,x)
    const grown=step(0,45,end-x)*step(86.5,99.1,sec)
    const retreat=step(103.8+5*step(1309,1407,x)+noise(x/41,4),113.2+3.3*step(1299,1410,x),sec)
    const basal=contour(tongueFloor,x)
    const h=contour(tongueCrown,x)
    const v=step(0,36,end-x+35*step(98,100.2,sec))
    const a=step(1225,1266,x)*(1-retreat)*v
    const ridge=lerp(max(iceRim(x,sec),basal),basal,r)
    const thinning=step(1341,1417,x)*step(103.3,109.28,sec)
    const grade=(1-r*.77)*positive(iceSection.height(x,sec))*.29
    const height=(ridge-h+grade)*(grown+(1-grown)*step(97.1,100.21,sec))
    const melt=thinning*(.41+.54*noise(x/18,23))
    const top=ridge-a*(height-7*melt+4*noise(x/29,94)+1.61*noise(x/7,79))
    const y=ridge-a*(10*melt+4.7*noise(x/15,17)+2.1*noise(x/5,61))
    const foot=max(top,y)
    const edge=lerp(top,foot,.21+.26*noise(x/37,36)+.084*noise(x/9,12))
    const waist=lerp(edge,foot,.63+.32*noise(x/11,18))
    crest.push(x,top)
    toe.unshift(x,foot)
    front.unshift(x,edge)
    glaze.unshift(x,waist)
    if(x===end)break
  }
  const block=shape(wash(372,457,'#badee6','#70b4c8','#5286a7','#28496c'),[...crest,...toe])
  clip(block,()=>{
    field(29,9172,i=>{
      const x=rand(1229,1488)
      const y=contour(tongueCrown,x)
      const w=rand(4,23)
      const a=rand(-9,19)
      const ink=i%3?'#def9f965':'#2b587952'
      shape(ink,[x,y,x+w,y+14,x+w*.68+a,y+54,x+a*.77,y+87,x+a*.89,y+45])
    })
    shape('#8ed8df57',[...crest,...glaze])
    // Long, tightly folded layers become visible on the fresh face.
    for(let n=0;n<8;n++){
      const z=390+n*7.1
      const trail=[]
      for(let x=1261;x<1497;x+=4)trail.push(x,z+3.61*sin(x*.049+n*.16)+6.7*noise(x/32,n*.089)+3.43*sin(n*.61+x*.028))
      line(n%3?'#e6f9fa61':'#45739374',.59+.73*habit(n*72),trail)
    }
    shape('#39587e85',[1396,441,1421,432,1441,436,1451,429,1466,431,1475,429,1491,411,1487,460,1401,469])
    shape('#21486b74',[1368,460,1418,439,1433,442,1449,437,1452,448,1492,422,1492,477,1344,473])
    shape('#679cb6',[1475,398,1453,411,1457,429,1466,431,1484,418,1482,403])
    shape('#ace1e6b7',[1425,395,1430,437,1437,429,1441,414,1440,389])
    shape('#34578379',[1427,406,1431,433,1430,419])
    shape(wash(368,424,'#fff9e6','#e4f0f0','#94bcd2'),[...crest,...front])
    shape('#9ebfd453',[1318,369,1361,393,1378,382,1408,379,1423,407,1440,398,1462,407,1484,397,1334,344])
    shape('#fff8ec',[1366,374,1402,390,1417,386,1430,395,1447,394,1466,398,1490,408,1458,370])
    field(134,95946,j=>{
      const x=rand(1241,1485),y=rand(364,451)
      const w=rand(1,8.7)
      shape(j%3?'#eff5e997':'#51749865',[x-w,y,x+w,y+1,x+w*.07,y+rand(.8,2.31)])
    })
    const crack=step(101.2,108.84,sec)
    const seam=step(106.9,110.71,sec)
    const cut=iceCut.slice(4,-2)
    pen('#163f60',.33+1.79*crack,cut,crack)
    pen('#f8fffb',.32+1.08*crack,cut.map((p,i)=>i%2?p:p-1.91),crack)
    pen('#4c7f9a',.32+seam,iceCleavage.slice(4,-2),seam)
    pen('#264969',1.28,[1417,405,1408,405,1402,399,1392,400],step(104.8,109,sec))
    pen('#4a7f9b',1.17,[1371,366,1369,387,1376,391,1372,410,1376,421],step(99.18,111,sec))
  })
}
// The inclined bedding on the two pieces freezes at separation. Make
// one small, high resolution drawing of the broken end and use the same
// matching cuts on either side. Only the remaining heel keeps melting.
let shedIce
function icePlate(){
  if(shedIce)return shedIce
  const panel=document.createElement('canvas')
  panel.width=90*4
  panel.height=100*4
  const ctx=c
  c=panel.getContext('2d')
  try{
    c.setTransform(4,0,0,4,-1404*4,-365*4)
    c.lineJoin=c.lineCap='round'
    clip([...iceCut,1501,519,1501,337],()=>glacierTongue(releaseIce))
  }finally{c=ctx}
  shedIce=panel
  return panel
}
function brokenEnd(edges,sec,past){
  const piece=(g,draw)=>place(g.x,g.y,1,g.theta,()=>{
    c.translate(-1448,-418)
    draw()
  })
  if(sec<releaseIce){
    piece(edges[0],()=>clip([...iceCut,1501,519,1501,337],()=>glacierTongue(sec)))
    return
  }
  const texture=icePlate()
  const draw=()=>c.drawImage(texture,1404,365,90,100)
  if(past<=0)piece(edges[0],draw)
  else{
    piece(edges[0],()=>clip([1402,339,...iceCleavage,1402,519],draw))
    piece(edges[1],()=>clip([...iceCleavage,1500,519,1500,337],draw))
  }
}
function iceMotion(sec,index){
  const wait=sec-releaseIce
  const drift=ramp(105.61,releaseIce,sec)
  const hinge=1416,bed=440,px=1448,py=418
  const spin=d=>.278*d**7.92+.009*d**2
  const atAngle=spin(drift)
  const beforeX=hinge+cos(atAngle)*(px-hinge)-sin(atAngle)*(py-bed)+drift**5*7.36
  const beforeY=bed+cos(atAngle)*(py-bed)+sin(atAngle)*(px-hinge)
  const flight=1.19
  const v=clamp(wait,0,flight)
  const past=positive(wait-flight)
  const at=clamp(wait/flight,0,1)
  const speed=17.62
  const x0=beforeX+v*(speed+10.37*v),y0=beforeY+22.81*v+89.34*v*v
  const a0=atAngle+.606*v
  const separate=step(.009,.71,past)
  const surge=1-exp(-past*2.41)
  const k=index===0?1:-1
  // The outflow carries the fragments away from the fall. Smaller
  // fragments travel faster in the surface current.
  const driftX=(16.51+4.1*index)*past+surge*9.7+sin(sec*1.49+index)*min(past,2)*.86
  const contact=1-exp(-3.31*past)*(1+3.31*past)
  const turn=sin(4.31*past)*exp(-1.97*past)
  const theta=a0+(index?1.84:-.89)*contact+.141*turn+.069*contact*sin(2.18*sec+index)
  // Rotate about each piece's own centre after contact. The transform
  // of the two pieces is identical until the first impact with water.
  const dx=index?18:-14,dy=index?-6:2
  const cx=x0+dx*cos(a0)-dy*sin(a0)+driftX-k*((index?23:9)*separate+1.41*past)
  const waterY=612+1.31*sin(sec*2.1+index)
  const cy0=y0+dx*sin(a0)+dy*cos(a0)
  const equilibrium=waterY+(index?8.9:10.64)
  const omega=index?6.23:5.46,drag=index?2.91:2.33
  const offset=cy0-equilibrium
  const vy=22.81+178.68*flight
  const cy=equilibrium+exp(-drag*past)*(offset*cos(omega*past)+
    (vy+drag*offset)*sin(omega*past)/omega)
  const x=cx-dx*cos(theta)+dy*sin(theta)
  const y=cy-dx*sin(theta)-dy*cos(theta)
  return {x,y,theta,cx,cy,past,at,wait}
}
function glacialBreak(foreground){
  const time=t,dt=time-releaseIce
  if(!foreground&&time>=116.1||foreground&&(time<105.61||time>=136))return
  const edges=[iceMotion(time,0),iceMotion(time,1)]
  const {x,y,past,at}=edges[0]
  const height=612
  const water=u=>height+1.36*swell(u,height)+1.22*sin(.037*u+t*2.61)
  const hue=flowColors(false)
  if(!foreground&&time<116.5){
    const q=during(87,94.18,112,116.1)
    fade(q,()=>{
      const shade=step(103.31,109.82)
      if(shade>.001)fade(shade*.71*step(111.14,109.46),()=>{
        shape('#1c4164',[1386,403,1414,392,1426,408,1428,445,1406,454,1392,438,1394,419])
        shape('#5c9ab5',[1402,403,1412,394,1424,411,1417,418,1418,429,1406,414])
      })
      if(time<105.61)glacierTongue(time)
      else clip([1221,337,...iceCut,1221,519],()=>glacierTongue(time))
      // A dark recess belongs to the underside of the moving shelf.
      // It widens as its floor is scoured, and vanishes with the roof.
      const arch=during(102,107,109.72,112.39)
      if(arch>.003){
        const k=step(105,111)
        const len=14+11*k
        const x=1411,y=434
        const lip=new Path2D()
        lip.moveTo(x-len,y+5)
        lip.quadraticCurveTo(x-len*.76,y-6-4*k,x-2,y-7-4*k)
        lip.quadraticCurveTo(x+7,y-8-4*k,x+10,y+3)
        fade(arch,()=>{
          shape(wash(421,440,'#133558','#346680'),lip)
          line('#90ced9bd',1.62,lip)
        })
      }
    })
  }
  if(!foreground)return
  const light=step(0,1,at)
  const radius=21+21*light
  // The surface darkens just before contact, then the white water
  // veils the shadow. The two pieces share a single refracting surface.
  glow(x,610,radius*1.82,9,'#133552',.58*light*step(.27,0,past))
  const draw=()=>brokenEnd(edges,time,past)
  if(y<484)draw()
  else{
    const left=min(edges[0].cx,edges[1].cx)-69
    const right=max(edges[0].cx,edges[1].cx)+69
    fade(step(136,129),()=>atSurface(left,height,right-left,184,116,water,.38,.37*step(484,589,y),.7,draw))
  }
  if(past>0){
    for(const [index,{cx}] of edges.entries()){
      const roll=step(.073,.54,past)
      if(roll>.001){
        const col='#e8fcf7'
        field(11,39508+index*518,j=>{
          const u=loop(rand()+time*rand(.53,1.1))
          const side=j%3?-1:1
          const dx=(rand(1,13)+36*u)*side
          const v=water(cx+dx)+u*rand(-4,8)
          const a=roll*step(6.87,.94,past)*sin(PI*u)
          oval(col+alphaHex(a*.81),cx+dx,v,rand(.5,3.6),rand(.17,1.16))
        })
      }
    }
  }
  if(dt>-.69&&dt<3.04){
    // Finer chips break away from the hinge and leave a veil of powder.
    field(67,8106,i=>{
      const age=dt-rand(-.53,.46)
      if(age<=0)return
      const x=1419+rand(-3,6)+rand(6,58)*age
      const y=rand(398,449)+age*(rand(-18,24)+104*age)
      const v=step(0,.086,age)*step(616,572,y)
      const s=rand(.47,2.68)
      if(i%6)oval((i%4?'#f5fdfb':'#92cbdc')+alphaHex(v),x,y,s,s*.56,age*4+i*2.31)
      else glow(x,y,9+8*age,11+14*age,'#f6fff6',v*.41)
    })
  }
  if(dt>.73&&past<5.3){
    const age=dt-1.207
    const x=1506
    // Short crescents reflect from the windward sides of the wave.
    // Some are hidden behind the resting slab or the long pour.
    field(31,95531,i=>{
      const n=i%4,u=(age-.098*n)/3.34
      if(u<=0||u>=1)return
      const a=rand(-.57,2.94)
      const r=235-n*12+rand(-7,8)
      const strength=.41*(1-n*.133)*step(2.9,.52,age)
      fade(strength,()=>bowWave(x,height,r,.154,u,a,rand(.22,.76),hue.white,hue.dark))
    })
    if(age<.02)return
    impactCurtain(x,height,age,hue)
    field(127,66716,i=>{
      const a=age-rand(0,.5)
      if(a<0)return
      const u=a/rand(.82,2.12)
      if(u>=1)return
      const xx=x+rand(-.94,1)*(.31+u)*119
      const yy=612+rand(-8,7)-rand(5,49)*4*u*(1-u)
      const r=rand(.3,2.41)*step(1,.37,u)
      if(i%7===1)glow(xx,yy,16+27*u,8+18*u,'#fffef1',.39*sin(u*PI))
      else oval('#f8fff8'+alphaHex(sin(u*PI)),xx,yy,r,r*.45,a*4+i)
    })
  }
}

// The leading corner enters to the right. The thrown sheet sweeps round
// the front of the block before thinning into ribbons, then fine drops.
// All positions in the crown refer to the same impact, including on seek.
function impactCurtain(x,y,age,hue){
  if(age<=0||age>2.1)return
  const gravity=437
  const sample=(a)=>{
    const ca=cos(a),sa=sin(a)
    const dip=1-.46*positive(sa)**3
    const strong=.28*noise(ca*3.51,sa*3.51)+.36*noise(ca*7.3+91,sa*7.3)
    const spray=.38*noise(ca*21+37,sa*21+3)+strong
    const v=(91+190*spray)*dip*(1+.103*ca)
    const d=age-.074*(1-ca)-.081*strong
    const r=20+(.81+strong*.54)*121*positive(d)
    const sx=x+ca*r+15*d
    const sy=y+sa*(5+.124*r)-2.36*sin(a*7+d*11.76)
    return {d,v,sx,sy,ca,sa,spray}
  }
  // An unbroken low ridge of displaced water under the faster jets.
  for(const face of [-1,1]){
    const outer=[],inner=[],base=[],rim=[]
    for(let i=0;i<=76;i++){
      const a=PI*(i/76+(face===1?0:1))
      const {d,v,sx,sy,ca,spray}=sample(a)
      const life=limit(d*gravity/(v*2))
      const z=positive(d*(v-.5*gravity*d))
      const h=z*step(.73,.25,life)
      const fold=.26+.21*spray
      const sx0=x+ca*21+12*d
      const x0=lerp(sx0,sx,.39)
      const y0=lerp(y,sy,.44)
      const nose=lerp(x0,sx,step(0,.11,d)*step(.76,.41,life))
      outer.push(nose,sy-h)
      rim.unshift(lerp(x0,nose,.96),sy-h*(.86+.09*spray))
      inner.unshift(lerp(x0,nose,.79),sy-h*fold)
      base.unshift(x0,y0+1.63)
    }
    const wet=step(0,.22,age)*step(.954,.39,age)
    fade(wet*(face===1?.92:.59),()=>{
      shape(hue.mid+'67',[...outer,...base])
      shape(hue.light+'9f',[...outer,...inner])
      shape(hue.white+'cb',[...outer,...rim])
    })
  }
  field(46,88131,j=>{
    const a=rand(-PI,PI)
    const {d,v,ca,sa}=sample(a)
    const strength=rand(.73,1.21)
    const height=strength*v
    const vx=ca*rand(73,158)+19
    const gap=rand(.007,.094)
    waterFinger(x+ca*22,y+sa*6,d-gap,vx,height,gravity,rand(.47,1.79),hue)
  })
  // Spray at the edge breaks free sooner, coasts on the wind and
  // returns over a considerably wider area than the opaque sheet.
  field(183,72821,j=>{
    const a=rand(-PI,PI)
    const {d,v,ca,sa}=sample(a)
    const sec=d-rand(0,.21)
    const vy=rand(.86,1.39)*v
    if(sec<=0||sec>2*vy/gravity)return
    const f=sec*gravity*.5/vy
    const vx=ca*rand(76,211)+rand(4,51)
    const px=x+ca*24+vx*sec/(1+.28*sec)
    const py=y+sa*(9+sec*24)-sec*(vy-.5*gravity*sec)
    const k=rand(.23,1.23)*step(0,.31,f)*step(1,.77,f)
    const angle=atan2(gravity*sec-vy,vx)
    oval((j%4?hue.white:hue.spec)+'e2',px,py,k*(1+.005*abs(vy-gravity*sec)),k*.79,angle)
  })
  if(age>.39)thinSpray(x+6,y,age-.39,17,53,36,.77,59191,hue)
}
