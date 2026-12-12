// The sun catches the upper snowfield, while the vertical face below
// it is mostly lit by the sky. All relief is sampled from one section.
const iceGrid=Array.from({length:437},(_,i)=>{
  const x=544+2*i
  return {
    ...iceStation(x),x,
    hollow:peak(x,1046,16)+.93*peak(x,980,7)+.85*peak(x,1176,12),
    skirt:4.3*noise(x/23,76)+2.13*noise(x/7,32)+1.17*noise(x/3,62),
    drift:.46+.29*noise(x/84,8)+.23*noise(x/24,78),
    wave:3.8*sin(.027*x+2)+8.2*(noise(x/48,38)-.5)
  }
})
function glacierFront(sec){
  const from=iceGrid[0].x,count=iceGrid.length-1
  const top=[],edge=[],base=[],profile=[]
  const warm=step(98,114,sec)
  const face=step(99,108,sec)
  for(const station of iceGrid){
    const {x,drift,wave,hollow,skirt}=station
    const y=iceLine(x,sec,station)
    const l=iceRim(x,sec,station)
    const thickness=max(0,l-y)
    const s=step(.21,13,thickness)
    // Sun hollows grow into entrances to the channel. The height
    // of the roof never crosses the top surface.
    const recess=min(thickness*.42,(8+face*19)*hollow*s)
    const foot=max(y,l-s*skirt-recess)
    const cap=min(foot-y,(19+.58*thickness)*drift*(1-.76*warm))
    const crest=y+cap
    const indent=step(6,46,thickness)*wave
    top.push(x,y)
    edge.push(x,crest)
    base.push(x,foot)
    profile.push([y,crest,foot,indent])
  }
  const bottom=reversePoints(base)
  const section=(x,j)=>{
    const n=clamp((x-from)*.5,0,count-.0001),i=floor(n)
    return lerp(profile[i][j],profile[i+1][j],n-i)
  }
  const wall=(x,u)=>{
    const a=section(x,1)
    const b=section(x,2)
    const warp=(section(x,3)+11.6*peak(x,1048,179))*(1-u)*u*3.9
    const rise=sin(PI*u)*min(9,(b-a)*.137)
    return [x+warp,lerp(a,b,u)+rise*(.59*cos(.027*x-u)+.3*sin(.049*x+u))]
  }
  const field=(x,u)=>[x,lerp(section(x,0),section(x,1),u)]
  return {top,bottom,edge,base,section,wall,field,profile}
}
// A narrow seam seen obliquely through blue ice tapers with depth.
// The shaded side and its sunlit return form a single fractured plane.
// Project a fixed seam onto the moving face. Store the local fabric
// coordinates once so a fresh drawing only needs the current profile.
const iceFolds=[]
function striation(id,start,end,g,snow,c0,c1,shade){
  let weave=iceFolds[id]
  if(!weave){
    const n=max(3,Math.ceil((end-start)/4))
    weave=iceFolds[id]=new Array((n+1)*2)
    function knot(x,u){
      const f=clamp((x-544)*.5,0,iceGrid.length-1.0001)
      const i=floor(f)
      return {x,u,i,z:f-i,bow:11.6*peak(x,1048,179),spread:(1-u)*u*3.9,
        rise:sin(PI*u)*(.59*cos(.027*x-u)+.3*sin(.049*x+u))}
    }
    for(let j=0;j<=n;j++){
      const f=j/n,x=lerp(start,end,f)
      const u=c0(x,f)
      weave[j]=knot(x,u)
      weave[2*n+1-j]=knot(x,c1(x,f,u))
    }
  }
  const p=new Path2D()
  for(let j=0;j<weave.length;j++){
    const {x,u,i,z,bow,spread,rise}=weave[j]
    const here=g.profile[i],next=g.profile[i+1]
    const crest=lerp(here[1],next[1],z)
    if(snow){
      const top=lerp(here[0],next[0],z)
      p.lineTo(x,lerp(top,crest,u))
    }else{
      const foot=lerp(here[2],next[2],z)
      const warp=(lerp(here[3],next[3],z)+bow)*spread
      p.lineTo(x+warp,lerp(crest,foot,u)+rise*min(9,(foot-crest)*.137))
    }
  }
  p.closePath()
  shape(shade,p)
}
function blueFace(g,cover){
  const {edge,bottom,section,wall}=g
  const face=shape(wash(126,418,'#dfefed','#a8ccdb','#74adbf','#4a7899'),[...edge,...bottom])
  clip(face,()=>{
    // Basal shadow changes blue as water infiltrates from below.
    const wet=step(97.44,109)
    const dark=mixInk('#5892b6','#296281',wet)
    const surface=mixInk('#bbdce7','#8cdee0',wet)
    const band=(id,v,d,ink)=>striation(id,560,1420,g,false,(x)=>v+.051*sin(.012*x+.72*v)+.016*cos(x*.069),
      (x,f,u)=>u+d*(.49+.75*noise(x/61,v*71)),ink)
    band(0,.53,.34,dark+'2f')
    band(1,.81,.21,'#2f5e8171')
    band(2,.051,.31,'#c4eee549')
    // Folded bands of older ice follow the steep sections around rock.
    field(56,531752,j=>{
      const x=rand(672,1318),length=rand(59,247)
      const depth=rand(.03,.96)
      const reach=rand(.004,.051)
      const phase=rand(0,7),corner=rand(.012,.029)
      const ink=j%3===1?dark+'45':j%4===0?surface+'82':'#e4f6ef82'
      striation(3+j,x,x+length,g,false,(a,u)=>depth+.112*sin(a*.017+depth*2)+corner*cos(a*.034+phase),
        (a,f,u)=>u+reach*sin(PI*f)*(.59+noise(a/39,47)),ink)
    })
    field(35,16349,i=>{
      const x=660+i*21+rand(-8,7)
      const u=rand(.23,1.13),a=rand(-.12,.27)
      const drift=rand(-26,32)
      const w=rand(3.1,31)
      const light=i%4===1?'#4b7dad43':'#eafbf15b'
      const dx=f=>x+(drift+6.3*sin(4.2*f+i))*f
      const p=(f,k)=>wall(dx(f)+w*k,lerp(a,u,f))
      shape(light,[...p(0,0),...p(.1,1),...p(.53,.6),...p(1,.15),...p(.38,.12)])
      if(i%4===0)shape('#4382a247',[...p(.39,-.67),...p(.29,-.24),...p(.41,.23),...p(.92,0)])
    })
    // Crevasses are more frequent where the surface rolls over a lip.
    field(38,711653,i=>{
      const x=rand(663,1341)
      const z=section(x,2)-section(x,1)
      if(z<2)return
      const split=step(rand(85,97),99.7+rand(1,7))
      const wide=min(rand(4.3,23),z*.18)*(.34+.66*split)
      const side=noise(x/93,6)>.52?1:-1
      const dx=side*rand(4,32),knee=rand(.17,.63)
      const lo=rand(.4,1.19)
      const hi=rand()>.36?rand(-.14,.047):rand(.07,.61)
      const q=rand(.14,.61)
      const u=f=>lerp(hi,lo,f)
      const pt=(f,w)=>wall(x+side*wide*w+dx*(f*.31+f*f*.69)+wide*sin(f*4.7)*.23,u(f))
      const A=pt(0,-.16),B=pt(knee,.41),C=pt(1,0)
      const D=pt(.216,q),E=pt(.76,-.072)
      const v=rand(.26,.77)*step(1,21,z)*(.63+.36*split)
      const ink=i%5?'#295780':'#195866'
      fade(v,()=>{
        shape(ink,[...A,...D,...B,...C,...E,...pt(knee,-.32)])
        shape('#1d466cb7',[...D,...B,...C,...pt(.61,.073)])
        shape('#daf3eb',[...A,...pt(0,-.43),...pt(knee,-.47),...E,...C,...pt(knee,-.29)])
        shape('#80cad2',[...D,...pt(.19,q+.19),...pt(.77,.51),...pt(.63,.24)])
        if(i%3===1)shape('#4d779d',[...B,...pt(knee+.13,.62),...pt(.78,1.15),...pt(knee+.13,.45)])
      })
    })
    // Side light scattered in thick ice beneath the snow.
    striation(59,549,1417,g,false,()=>-.03,x=>.09+.11*noise(x/12,43),'#bbecea60')
    for(const [x,k] of [[893,.37],[1110,.51],[1272,.29]]){
      const [,y]=wall(x,.59)
      glow(x,y,124,64,'#8ee0e5',k)
    }
    striation(60,549,1417,g,false,x=>.88+.079*noise(x/19,54),()=>1.057,'#25477954')
    field(279,57612,i=>{
      const x=rand(701,1334)
      const u=rand()
      const [px,py]=wall(x,u)
      const w=rand(.62,4.63)
      shape(i%4?'#f7fcf95a':'#16507954',[px-w,py,px+w,py-1,px+w*.54,py+rand(.08,1.73)])
    })
  })
}
function snowfield(g,cover){
  const {top,edge,section,field:at}=g
  const snow=shape(wash(148,385,'#fff7e2','#e0eff0','#9ebed5'),[...top,...reversePoints(edge)])
  const warming=step(99,110)
  clip(snow,()=>{
    // The back of the ridge catches the sun. Spindrift rolls forward,
    // exposing the darker cores of drifts above the steep sections.
    striation(61,545,1414,g,true,()=>-.14,x=>.19+.26*noise(x/93,88),'#fff8e6b6')
    field(41,52793,i=>{
      const x=rand(629,1366)
      const v=rand(-.17,.96)
      const w=rand(.03,.49)
      const len=rand(32,156)
      const bow=rand(-.33,.32)
      const ink=i%5===1?'#7199bb47':i%4===1?'#5a8bac59':i%3===2?'#e1f1f6a9':'#fffdeed2'
      striation(62+i,x,x+len,g,true,(x,f)=>v+bow*sin(PI*f)+.056*cos(.072*x)+.084*noise(x/39,i),
        (x,f,a)=>a+w*(1-abs(f*2-1))*(.7+.44*noise(x/27,5)),ink)
    })
    field(42,18371,i=>{
      const x=rand(664,1358),span=rand(6,42)
      const depth=section(x,1)-section(x,0)
      const size=min(1,depth/21)
      const z=rand(.11,.8)
      const reach=rand(.11,.38)*size
      const w=span*(.39+.61*noise(x/74,16))
      const a=at(x-w,z),b=at(x-w*.47,z+.61*reach),d=at(x+w*.53,z+reach)
      shape('#79a7b992',[...a,...b,...d,...at(x-w*.27,z+reach)])
      if(i%2)shape('#fdffec',[...a,...b,...d,...at(x+.02*w,z+.33*reach),...at(x-.31*w,z+.72*reach)])
    })
    striation(103,533,1417,g,true,x=>.76+.191*noise(x/17,49),()=>1.07,'#6584a431')
    field(224,52743,i=>{
      const x=rand(673,1334)
      const [px,py]=at(x,rand(.16,.96))
      const w=rand(.68,6.52)
      shape(i%3?'#fffdebab':'#638ab836',[px-w,py,px+w,py-.68,px+.42*w,py+.66*rand(.67,2)])
    })
    if(warming>.02)fade(.39*warming,()=>{
      for(let i=0;i<12;i++){
        const x=716+57*i
        const x1=x+habit(i*42)*41
        striation(104+i,x,x1,g,true,(a,f)=>.84+.037*sin(.041*a)-.67*f,
          (a,f,u)=>u+.071*sin(PI*f),'#7ebac2')
      }
    })
  })
}
function snowFlurries(g,cover){
  const wind=.18+.85*peak(t,92,.68)+.79*peak(t,96.79,1.1)+.52*peak(t,102.13,.75)
  field(139,539143,j=>{
    const u=loop(t*rand(.26,.77)+rand())
    const x0=rand(708,1191)
    const y0=g.section(x0,0)
    const x=x0+u*rand(52,136)
    const y=y0-rand(1,22)*4*u*(1-u)+u*rand(-29,27)
    const k=sin(PI*u)*wind*step(0,23,g.section(x0,2)-y0)
    if(j%7===1)glow(x,y,32+u*35,5+u*15,'#fff9ec',k*.54)
    else oval('#fffde7'+alphaHex(k),x,y,rand(.63,3.76),rand(.23,.66),-.12)
  })
}
function mantle(cover){
  const q=during(78.3,85.7,114.23,118.4)
  if(q<=.001)return
  const g=glacierFront(t)
  fade(q,()=>{
    const {base,section}=g
    const shade=base.map((a,i)=>i%2?a+step(0,21,a-section(base[i-1],0))*(8+8*noise(base[i-1]/28,16)):a+4)
    shape('#17375a6b',[...base,...reversePoints(shade)])
    springMouths(g)
    blueFace(g,cover)
    snowfield(g,cover)
    snowFlurries(g,cover)
    driftSlides()
  })
}
// The powder takes the same narrow routes as the meltwater. Stations
// mark the toe of a slope or a bench that breaks the fall. The head
// accelerates first, followed by a slower, widening wake of fine snow.
const chutesOfSnow=[
  [89.73,.83,[[0,866],[.49,861,231],[1.08,850,276],[1.29,838,302],[1.67,817,313],[2.11,809,343]]],
  [94.94,1.22,[[0,954],[.43,961,211],[1.16,978,266],[1.65,988,326],[1.86,1002,351],[2.31,1023,368]]],
  [100.46,.87,[[0,1158],[.44,1162,275],[1.11,1171,316],[1.7,1191,363],[2.17,1206,387],[2.67,1234,404]]],
  [103.42,.61,[[0,889],[.54,883,217],[1.19,862,254],[1.61,855,296],[1.92,834,308]]],
  [106.33,.47,[[0,1053],[.56,1055,247],[1.21,1062,298],[1.71,1064,350],[2.08,1082,378]]]
].map(([start,size,path],n)=>{
  const x=path[0][1]
  path[0].push(iceLine(x,start)+6)
  return {start,size,path,seed:1551+n*1937,end:path.at(-1)[0]}
})
function driftSlides(){
  for(const {start,size,path,seed,end} of chutesOfSnow){
    const clock=t-start
    if(clock<0||clock>end+2.57)continue
    // A few shadowed folds just in front of the moving tongue.
    const head=limit(clock/end)
    const strength=step(0,.51,clock)*step(end+.98,end-.13,clock)
    if(strength>.01){
      const body=[],returning=[]
      for(let j=0;j<21;j++){
        const u=j/20
        const v=clamp(clock-(1-u)*1.03,0,end)
        const [x,y]=travel(path,v)
        const rad=6.7*size*(.26+.74*head)*sin(PI*u)*step(0,.14,v)
        body.push(x-rad,y)
        returning.unshift(x+rad,y)
      }
      shape('#5780a4'+alphaHex(.27*strength),body.concat(returning))
    }
    field(151,seed,j=>{
      const sizeClass=rand()
      const lag=rand(.0,1.12)**1.38
      const delay=clock-lag
      const duration=end*rand(.92,1.16)
      const u=limit(delay/duration)
      const after=positive(delay-duration)
      const life=rand(.51,1.09)
      if(u<=0||after>=life)return
      const [x,y]=travel(path,u*end)
      const thick=(.13+.87*sqrt(u))*size
      const spread=(5.9+14*lag+11*u)*thick
      const s=rand(-1,1)
      const off=s*spread+2.46*thick*sin(11*u+s*7.38)
      const loft=(1-s*s)*sin(PI*u)*thick*rand(.1,6)
      const age=after/life
      const air=after*(6.76+rand(4,19))
      const a=x+off+air+after*rand(-9,12)
      const b=y-loft+rand(-5,3)*thick+after*rand(-27,-3)
      const visible=step(0,.26,u)*step(1,.04,age)
      const k=visible*size
      if(sizeClass<.26){
        const r=rand(4,17)*thick*(.43+u)+after*9
        // Sun on the upwind edge, blue occlusion where snow is dense.
        if(j%3===1)glow(a,b+3,r*1.37,r*.71,'#5b91b9',.13*k)
        glow(a,b,r*1.32,r*.86,'#f0f7f7',.27*k)
        if(j%3)glow(a-2,b-r*.32,.74*r,.53*r,'#fffdf0',.24*k)
      }else{
        const r=rand(.39,2.1)*thick*step(.67,.01,age)
        if(r<.06)return
        const angle=atan2(1,.57*s*cos(u*13+j))
        const high=rand(.43,1.46)
        const ink=j%5?'#f9fff7':'#a6cce3'
        oval(ink+alphaHex(.91*visible),a,b,r*high,r*.69,angle)
      }
    })
  }
}
function frozenPiece(x,y,s,roll,dark='#477b9d'){
  place(x,y,s,roll,()=>{
    shape(dark,[-31,-15,5,-21,21,-13,29,11,6,25,-14,22,-30,10])
    shape('#a2cedf',[-31,-15,4,-16,16,6,6,25,-14,22,-30,10])
    shape('#e5f9fc',[-31,-15,-24,-19,10,-23,21,-13,16,-7,-15,-9])
    shape('#fef8df',[-24,-19,1,-24,15,-19,-17,-15,-28,-15])
    line('#fffdf3',1.61,[-16,-8,-11,9,-2,23])
    line('#7caccc',3,[5,-12,11,1,3,19])
  })
}
function meltCaravan(){
  field(91,8491,j=>{
    const start=rand(102.26,117)
    const q=(t-start)/rand(6.42,8.91)
    if(q<=0||q>1.33)return
    const [xx,yy]=springPoint(q)
    const s=rand(.045,.179)*step(0,.13,q)*step(1.21,1.17,q)*step(0,.52,creek(min(1,q)))
    if(s<.004)return
    const u=positive(q-1)*5.23
    const x=xx+u*75
    const y=yy+rand(-5,4)+1.37*sin(t*3+j)+u*u*176
    frozenPiece(x,y,s,sin(t*2+j)*.28+3*u)
  })
}

// The six corners of a basalt column determine where snow can rest.
// Cold dust sticks in the joints first. A rounded drift then spills
// over the leeward edge. Wet edges pull back around the same stones.
function driftProfile(cap,steps,id,late,depth){
  const a=cap[0],b=cap[6]
  const front=polyline([cap[0],cap[1],cap[10],cap[11],cap[8],cap[9],cap[6],cap[7]])
  const back=polyline(cap.slice(0,8))
  const lee=.24+.5*habit(id*43)
  const sites=[]
  for(let j=0;j<=steps;j++){
    const f=j/steps
    const [px,py]=back(f)
    const [,fy]=front(f)
    const rough=noise(px/14,id)
    const pocket=peak(f,lee,.34)*.46+.54*rough
    sites.push({
      f,py,fy,x:lerp(a,b,f),start:lerp(py,fy,.69+.14*sin(f*4)),
      late:.27*(1-pocket)+late,
      above:depth*(.16+pocket),below:(rough**3*.65+.36)*depth,
      mid:.66+.21*noise(px/21,id*3)
    })
  }
  const buf=()=>new Array(steps*2+2)
  const flecks=[]
  field(8,id+172,i=>{
    flecks.push({center:rand(.13,.91)*steps,radius:rand(.14,.46)*steps*.5,
      y0:depth*rand(.13,.7),side:i%3?1:0})
  })
  return {sites,top:buf(),foot:buf(),mid:buf(),dark:buf(),flecks}
}
// Once a drift is full it stays seated on its rock until the melt reaches
// that ledge. Retain just that ledge's last paths, never a history of frames.
function driftSection(profile,mass,w,depth,id,late){
  const {sites,top,foot,mid,dark}=profile
  const steps=sites.length-1
  const snow=step(late,.72,mass)
  let thick=0
  for(let j=0;j<=steps;j++){
    const site=sites[j]
    const {f,py,fy,start}=site
    const level=step(site.late,.82,mass)
    const ends=step(0,.3-.21*snow,f)*step(1,.74+.19*snow,f)
    const q=level*sqrt(ends)
    const z=lerp(start,py,.91*q)-site.above*q
    const toe=lerp(start,fy,.88*q)+site.below*q
    thick=max(thick,toe-z)
    const p=2*j,k=2*(steps-j)
    top[p]=foot[k]=mid[k]=dark[k]=site.x
    top[p+1]=z
    foot[k+1]=toe
    mid[k+1]=lerp(z,toe,site.mid)
    dark[k+1]=toe+(2.41+depth*.16)*q
  }
  if(thick<.09)return {mass,thick}
  // Fit each little facet between the exposed crest and its underside.
  // Sampling the same columns keeps the highlights inside the snow
  // without a separate canvas clip for every ledge in the gorge.
  const facets=[new Path2D(),new Path2D()]
  const span=top[2*steps]-top[0]
  for(let i=0;i<8;i++){
    const {center,radius,y0,side}=profile.flecks[i]
    const start=max(0,center-radius),end=min(steps,center+radius)
    const line=facets[side]
    const y=top[2*floor(center)+1]+y0
    const lo=[],hi=[]
    for(let j=floor(start);j<=Math.ceil(end);j++){
      const at=clamp(j,start,end),f=at-floor(at),ix=2*floor(at)+1
      const xx=top[0]+at*span/steps
      const u=f?lerp(top[ix],top[ix+2],f):top[ix]
      const iy=2*steps+2-ix
      const v=f?lerp(foot[iy],foot[iy-2],f):foot[iy]
      const d=(at-center)/radius
      const yy=y-y0*.26*(1-.69*abs(d))
      const thick=positive(1-abs(d))*.91
      lo.push(xx,clamp(yy,u,max(u,v)))
      hi.push(xx,clamp(yy+thick,u,max(u,v)))
    }
    line.moveTo(lo[0],lo[1])
    for(let j=2;j<lo.length;j+=2)line.lineTo(lo[j],lo[j+1])
    for(let j=hi.length-2;j>=0;j-=2)line.lineTo(hi[j],hi[j+1])
    line.closePath()
  }
  return {mass,thick,facets,top:outline(top),shadow:outline(top.concat(dark),true),
    wall:outline(top.concat(foot),true),cap:outline(top.concat(mid),true)}
}
function columnDrift(x,y,w,h,rock,id){
  const cold=iceSection.height(clamp(x,692,1301),t)
  const shelter=habit(id+92)
  const warmth=step(97.7,110.9)*step(260,464,y)
  const water=step(99.7,114)*step(945,1397,x)
  const mass=limit(.72*creek(-1)+.51*step(3,84,cold)-.27*warmth-.36*water)
  const late=.16+.13*habit(913+id*7)
  if(mass<late)return
  const steps=max(9,Math.ceil(w*.77))
  const depth=(.23+.66*shelter)*min(w*.41,h*.184,21)
  const profile=rock.drift??=driftProfile(rock.cap,steps,id,late,depth)
  const level=min(.82,mass)
  if(profile.section?.mass!==level)profile.section=driftSection(profile,level,w,depth,id,late)
  const {foot}=profile
  const {thick,facets,top,shadow,wall,cap}=profile.section
  if(thick<.09)return
  const light=mixInk('#b9d5de','#fff8e9',.44+.51*habit(id+137))
  fade(step(0,3,thick),()=>{
    shape('#1f325675',shadow)
    shape(profile.wash??=wash(y-12,y+19,'#abd5dc','#83bad0','#4b739f'),wall)
    shape(light,cap)
    shape('#83b3d252',facets[0])
    shape('#fdfff1af',facets[1])
    line('#fdfcea88',.54,top)
    if(thick<=5||w<=16||x>=1048)return
    const section=profile.section
    if(!section.icicles){
      const ice=new Path2D(),edges=new Path2D(),tips=[]
      field(4,id*217,i=>{
      const k=2*floor(rand(.12,.95)*steps)
      const a=foot[k],b=foot[k+1]
      const len=max(0,thick-5)*rand(.13,.94)*habit(id*12+i*409)
      const wid=min(2.21,len*.13)
      if(wid<.11)return
        ice.moveTo(a-wid,b-1.2)
        ice.lineTo(a+wid,b-2)
        ice.lineTo(a+.27*wid,b+len*.51)
        ice.lineTo(a-.21,b+len)
        ice.closePath()
        edges.moveTo(a-wid,b)
        edges.lineTo(a-wid*.37,b-.17)
        edges.lineTo(a-.41,b+.77*len)
        edges.closePath()
        tips.push({a,b:b+len,len,speed:rand(.82,1.61),i})
      })
      section.icicles={ice,edges,tips}
    }
    const {ice,edges,tips}=section.icicles
    shape('#89b6cc',ice)
    shape('#f0f6ec',edges)
    const runoff=during(99.1,103,107,109)
    if(runoff>0)for(const {a,b,len,speed,i} of tips){
      const cycle=loop(t*speed+i)
      const amount=runoff*step(0,5,len)*step(0,.08,cycle)*(1-cycle)
      if(amount>.001)oval('#f2fbf7'+alphaHex(amount),a,b+cycle**2*68,.99,1.37+cycle)
    }
  })
}

// Meltwater gathers under the blue lip. Each trickle falls to the river
// below it. The emerging water widens, falling more quickly near its foot.
function springMouths(g){
  if(t<99.26||t>116)return
  const light=flowColors(false)
  for(const [x,span,lag,size] of [[1046,19,0,1],[980,10,1.86,.47],[1176,12,2.57,.59]]){
    const at=gorge.center.findIndex(p=>p[0]>=x)
    const low=gorge.center[at][1]
    const thickness=g.section(x,2)-g.section(x,0)
    const basal=step(3,42,thickness)
    const roof=g.section(x,2)
    const depth=creek(at/reaches)
    const level=low+2.66-3.41*depth
    const floorY=level-3+1.16*cos(t*3+x)
    const drop=floorY-roof
    const exposed=basal*step(4,21,drop)*step(99.26+lag*.5,102.61+lag*.5)*step(116,114.33)
    if(exposed<.004)continue
    const run=step(99.34+lag,105.6+lag)*step(115.78,109.42+lag*.37)
    const ch=span*(.64+.37*exposed)
    const head=rim(q=>g.section(q,2)-1,x-ch,x+ch,1.5)
    const shadow=wash(roof-3,roof+min(17,.77*drop),'#123657','#175279c3','#12395700')
    const seam=[...head,x+ch,roof+drop*.62,x+2,roof+drop*.69,x-ch,roof+.67*drop]
    fade(exposed,()=>{
      shape(shadow,seam)
      const thin=step(.01,.71,run)
      for(let j=0;j<4;j++){
        const source=x+span*[.07,.51,-.21,-.49][j]
        const wet=step(j*.11,j*.11+.61,run)
        if(wet<.01)continue
        const high=g.section(source,2)-1.6
        const drift=j===0?9:6.52-3*habit(x*j)
        const length=floorY-high
        if(length<.64)continue
        const flight=sqrt(length/154)
        const width=(j===0?4.21:1.41)*size*wet
        const path=(f,k)=>{
          const u=f*flight
          const wobble=1.27*sin((t-u)*5+j)+.57*cos((t-u)*17+x)
          const b=width*(1-.44*f+.073*wobble)
          return [source+drift*u+wobble*(.19+.41*f)+k*b,high+length*f*(.17+.83*f)]
        }
        const left=[],right=[]
        for(let i=0;i<=12;i++){
          left.push(...path(i/12,-1))
          right.unshift(...path(i/12,1))
        }
        shape(light.dark+alphaHex(.41*wet),[...left,...right])
        line(light.light+alphaHex(.47*wet),width,left)
        for(let h=0;h<7;h++){
          const offset=1.4*habit(71*h+j+61*x)-.71
          const f=loop(t/flight+habit(x+h+913*j))
          const h0=path(f,offset)
          const h1=path(min(1,f+.084),offset)
          line((h%3?light.light:light.white)+alphaHex(.84*wet),.43+.16*width,[...h0,...h1])
        }
        const [xx]=path(1,0)
        const ringlet=loop(t*1.4+j*.441)
        oval(light.white+alphaHex(.83*wet),xx,floorY,width*1.87,width*.54)
        ring(light.light+alphaHex(.74*wet*(1-ringlet)),.64,xx+10*ringlet,floorY,width*2+ringlet*11,1.14+ringlet*2,.1,2.67)
      }
      glow(x+5,floorY,29,11,'#d7f6eb',.36*thin)
    })
  }
}
