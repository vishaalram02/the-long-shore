// Snow drifts have a shallow windward slope and a short broken lee.
// Keep their raked edges on the ground when the camera overtakes them.
let windDrifts
function driftContours(){
  const contours=[new Path2D(),new Path2D(),new Path2D(),new Path2D()]
  const streaks=[new Path2D(),new Path2D()]
  const banks=new Path2D()
  const leeward=new Path2D()
  field(281,1293,i=>{
    const x=rand(6731,9304)
    const y=rand(448,728)
    const u=step(430,634,y)
    const w=(.73+.4*u)*rand(12,132)
    const ink=i%4
    const swell=rand(.73,1.6)+1.17*u
    const d=rand(1.27,5.51)*swell
    const n=rand(-1,1)
    const low=rand(.44,.61)
    const e=rand(.15,.31)
    const edge=(f)=>y+n*4.3*f+sin(f*4.71+n*6)*.23*d+d*2.41*(noise(f*.81+i,i+7)-.5)
    const a=x-w,b=x-w*.72,xx=x+e*w,r=x+low*w
    const cap=contours[ink],mark=streaks[i%2]
    cap.moveTo(a,edge(-1))
    cap.bezierCurveTo(b,edge(-.72),x,edge(0)-.67*d,xx,edge(e)-d)
    cap.quadraticCurveTo(r,edge(low)-.52*d,x+w,edge(1))
    cap.quadraticCurveTo(xx,edge(e)+.41*d,a,edge(-1))
    mark.moveTo(b,edge(-.72)-.48*d)
    mark.quadraticCurveTo(x,edge(0)-.69*d,xx,edge(e)-d)
    mark.lineTo(r,edge(low)-.52*d)
    if(i%6===1){
      banks.moveTo(a,edge(-1))
      banks.quadraticCurveTo(x,edge(0)-d*.5,xx,edge(e)-d*1.1)
      banks.lineTo(r,edge(low)-.52*d)
      banks.quadraticCurveTo(x,edge(0),a,edge(-1))
      leeward.moveTo(xx,edge(e)-d)
      leeward.quadraticCurveTo(r,y+d*.15,x+w,edge(1))
    }
  })
  return {contours,streaks,banks,leeward}
}
// Wind sweeps snow off exposed gravel and packs it into shallow hollows.
// Sample relief once, then trace the changing boundaries between snow
// and gravel. Joining edges avoids drawing thousands of cell interiors.
let snowMesh
function reliefMesh(){
  const cols=231,rows=92,dx=9,dy=3.7,x0=7101,y0=422
  const level=new Float32Array(rows*cols)
  // A dry rim outside the frame makes every contour a closed path.
  level.fill(1)
  for(let j=1;j<rows-1;j++){
    const y=y0+j*dy
    for(let i=1;i<cols-1;i++){
      const x=x0+dx*i
      const yy=y+13*noise(x/211,y/84)+2.8*sin(.019*x+1.42)
      const dip=noise(x/164,yy/32)-.5
      const ridge=noise(x/63,yy/13)-.5
      const grain=noise(x/19,yy/6)-.5
      level[j*cols+i]=.429+.386*Math.tanh(2.11*dip+1.14*ridge+.54*grain)
    }
  }
  return {cols,rows,dx,dy,x0,y0,level,next:new Int32Array(level.length*3),edges:new Int32Array(level.length*3)}
}
function driftCover(depth,top=422,bottom=772,left=7101,right=9171){
  const {cols,rows,dx,dy,x0,y0,level,next,edges}=snowMesh??=reliefMesh()
  let count=0
  // The three edge IDs at each vertex point right, down and diagonally
  // down-right. Orient each boundary so the snow stays on its right.
  function segment(a,b,c,u,v,w){
    const from=a&&!b?u:b&&!c?v:w
    const to=b&&!a?u:c&&!b?v:w
    next[from]=to
    edges[count++]=from
  }
  const lo=max(0,floor((left-x0)/dx)-2),hi=min(cols-1,Math.ceil((right-x0)/dx)+2)
  const up=max(0,floor((top-y0)/dy)-2),last=min(rows-1,Math.ceil((bottom-y0)/dy)+2)
  for(let j=up;j<last;j++){
    let k=j*cols+lo
    let a=false,d=false
    for(let i=lo+1;i<=hi;i++,k++){
      const b=j>up&&i<hi&&level[k+1]<depth,c=j+1<last&&i<hi&&level[k+cols+1]<depth
      const e=3*k
      if(a!==b||b!==c)segment(a,b,c,e,e+4,e+2)
      if(a!==c||c!==d)segment(a,c,d,e+2,e+cols*3,e+1)
      a=b;d=c
    }
  }
  const path=new Path2D()
  for(let i=0;i<count;i++){
    const first=edges[i]
    if(next[first]<0)continue
    let e=first
    do{
      const k=floor(e/3),side=e-3*k
      const across=side===1?0:1,down=side===0?0:1
      const col=k%cols,row=floor(k/cols)
      const a=col===lo||row===up?1:level[k]
      const b=col+across===hi||row+down===last?1:level[k+across+down*cols]
      const u=(depth-a)/(b-a)
      const x=x0+dx*(col+across*u)
      const y=y0+dy*(row+down*u)
      if(e===first)path.moveTo(x,y)
      else path.lineTo(x,y)
      const after=next[e]
      next[e]=-1
      e=after
    }while(e!==first)
    path.closePath()
  }
  return path
}
function snowWaves(depth,light,shaded,ground){
  const level=step(.12,.8,depth)
  if(level<.004)return
  const {night}=bay
  const ochre=mixInk('#af6a36','#632f38',.64*night)
  const ridge=mixInk('#fff9ef','#a9caf0',night)
  windDrifts??=driftContours()
  const {contours,streaks,banks,leeward}=windDrifts
  fade(level,()=>{
    for(const [i,col] of [ridge+'79',shaded+'27',light+'7d',shaded+'48'].entries())shape(col,contours[i])
    line(light+'83',2.13,streaks[0])
    line(ridge+'9a',1.24,streaks[1])
    shape(light+'ae',banks)
    line(shaded+'78',1.16,leeward)
    // The snow thins first on the rounded backs of the banks. Strips
    // of pebbly ground and stubble catch the sun between them.
    const top=mixInk(ochre,ground,.3)
    field(71,33497,j=>{
      const x=rand(7023,9153)
      if(!onScreen(x,106))return
      const y=rand(451,689)
      const z=.38+.62*step(453,630,y)
      const size=rand(.23,1.26)*z
      const w=rand(19,88)*size
      const k=airAt(x,y)
      const dir=x-(bay.left+bay.sunX)
      const shadow=clamp(dir*.1,-43,43)
      oval(shaded+'71',x+shadow*.43,y+2,w*1.15,5.41*size)
      oval(top+'a2',x,y,w*.73,2.31*size)
      const stems=[new Path2D(),new Path2D(),new Path2D()]
      for(let i=0;i<14;i++){
        const xx=x+rand(-.59,.61)*w
        const h=size*rand(3,19)
        const head=h*(rand(-.9,.81)+k*.51)
        const base=y+rand(-1,1)*size
        const stem=stems[i%3===1?1:0]
        stem.moveTo(xx,base)
        stem.quadraticCurveTo(xx+.21*head,base-.64*h,xx+head,base-h)
        if(i%3===2){
          stems[2].moveTo(xx+head,base-h)
          stems[2].lineTo(xx+head*1.13,base-h-3.57*size)
        }
      }
      line(ground+'d0',size*1.31,stems[0])
      line(ochre+'d0',size*1.31,stems[1])
      line(ridge+'b2',.89*size,stems[2])
      oval(light+'ce',x-w*.26,y+1,w*.74,2.5*size)
    })
  })
}
function driftSnow(front){
  const {winter,night}=bay
  const level=during(409,420,444,459)*winter
  if(level<.005)return
  const downwind=mixInk('#fff5d9','#c7edff',night*.96)
  const id=front?81244:9791
  field(front?27:18,id,i=>{
    const born=rand(410,455)
    const age=t-born
    const life=rand(2.3,5.83)
    if(age<0||age>life)return
    const cy=front?rand(591,691):rand(455,545)
    const x0=rand(6820,8618)
    const velocity=rand(87,174)
    const x=x0+velocity*age
    const y=cy+5*cos(t*2.3+i)
    if(!onScreen(x,419))return
    const wind=airAt(x,y)
    const pressure=step(.17,.61,wind)*(.31+.69*sin((age/life)*PI))
    const op=level*pressure*sin(age/life*PI)
    const full=front?1.26:.74
    const altitude=full*(18+31*wind)
    glow(x,y-11,327*full,altitude,downwind,.34*op)
    fade(op,()=>field(116,id+i*235,k=>{
      const a=rand(-1,1)
      const ox=x+211*a*full
      const high=positive(sin(a*5.7+t*1.47+i))
      const q=loop(rand()+t*rand(.57,1.24))
      const h=altitude*rand(.09,.96)*(.31+.69*high)
      const w=rand(3,14)*(1-abs(a))
      const bx=ox+q*72,by=y-sin(PI*q)*h-rand(-7,7)
      const alpha=sin(PI*q)*(.94-.67*abs(a))
      oval(downwind+alphaHex(.73*alpha),bx,by,w,.41*full+.15,.03*cos(PI*q))
      if(k%7===1)glow(bx,by,89,7,downwind,.28*alpha)
    }))
  })
}

// Two small groups run out onto the newly exposed shelf. The lower
// ground appears last. Wait for it to clear before the far group arrives.
// arrival at the left bank, ground level, scale, speed, coat
const wildHorses=[
 [418.24,502,.241,129,3],[418.98,511,.248,127,2],[419.43,508,.21,122,0],
 [420.04,519,.289,126,1],[420.83,524,.243,131,0],
 [415.6,557,.328,162,1],[416.45,565,.301,157,2],
 [413.91,605,.408,179,0],[415.7,615,.487,193,1],[416.94,621,.39,191,3]
]
function horseAt(h,sec){
  const [at,y,s,speed]=h
  const u=sec-at
  // A foal lengthens out as it catches the last adult.
  return 7256+speed*u+(at===416.94?58*step(417,421,sec):0)
}
// Each horse has one short interval with all four feet clear. Keep the
// launch points in the snow, including while the foal accelerates.
const horseDuty=.314
function hoofCycle(id,i){
  const fore=i%2===1,near=i>=2
  return {fore,near,phase:(fore?.33:0)+(near===(id%3===1)?.123:0),shift:fore?65:-58}
}
const hoofFalls=new Map()
function horseTracks(h,id){
  if(hoofFalls.has(id))return hoofFalls.get(id)
  const [start,y,s,speed]=h,stride=344*s
  const date=x=>{
    let sec=start+(x-7256)/speed
    if(start===416.94)for(let j=0;j<6;j++)sec+=(x-horseAt(h,sec))/speed
    return sec
  }
  const tracks=[]
  for(let i=0;i<4;i++){
    const {fore,near,phase,shift}=hoofCycle(id,i)
    const offset=phase-id*.249
    for(let j=floor((6840-7200)/stride-offset);;j++){
      const body=7200+stride*(j+offset)
      if(body>9390)break
      const x=body+stride*horseDuty*.5+shift*s
      tracks.push({x,y:y-(near?0:4.1)*s,down:date(body),up:date(body+horseDuty*stride),
        fore,near,key:2331+131*id+817*i+j*311})
    }
  }
  hoofFalls.set(id,tracks.sort((a,b)=>a.down-b.down))
  return tracks
}
function hoofDust(h,id){
  const s=h[2],depth=step(487,619,h[1])
  const tint=mixInk(bay.shadow,bay.hill,.42)
  const warm='#fff8e5'
  for(const {x,y,down,up,fore,near,key} of horseTracks(h,id)){
    const age=t-down
    if(age<0)break
    if(age>4.1||!inLens(x,y,188*s,72*s)||exposed(x)>y+1.6)continue
    const weight=(.34+.66*depth)*(near?1:.72)
    const print=step(0,.051,age)*step(4.1,.94,age)*weight
    oval(tint+alphaHex(.36*print),x,y,10.7*s,3.1*s)
    oval(warm+alphaHex(.88*print),x,y+1.89*s,9.6*s,1.5*s)
    const release=t-up+.013
    if(release<0||release>.54)continue
    const force=(fore?.74:1)*(.76+.33*habit(key))
    const size=s*force
    const plume=step(0,.08,release)*step(.54,.1,release)*weight
    glow(x-68*size*release,y-28*size*release,(23+71*release)*size,(13+33*release)*size,warm,.65*plume)
    const grains=new Path2D()
    for(let j=0;j<(s>.33?16:8);j++){
      const k=key+j*157
      const dt=release-.045*habit(k+2)
      const v=68+186*habit(k+5)
      const lift=dt*(v-563*dt)
      if(lift<=0)continue
      const px=x-(4+dt*(49+248*habit(k+14)))*size
      const py=y-lift*size
      const r=(.71+1.59*habit(k+17))*s*step(0,2,lift)
      grains.moveTo(px+1.46*r,py)
      grains.ellipse(px,py,1.46*r,r,0,0,TAU)
    }
    shape(warm+alphaHex(.92*weight),grains)
  }
}
function gallop(h,id){
  const [,y,s,,tint]=h
  const x=horseAt(h,t)
  if(!inLens(x,y,291*s,251*s))return
  const u=(x-7200)/(s*344)+id*.249
  const angle=TAU*u
  const dark=bay.shadow,lit=bay.haze,depth=step(652,421,y)
  const shades=[['#563942','#261e2d','#b86f45'],['#a96139','#4a2c37','#e49955'],
    ['#8e6d53','#383349','#dbb380'],['#6c4241','#2a243c','#ca8562']]
  const [coat,shade,light]=shades[tint].map(c=>mixInk(c,lit,.059+.61*depth))
  // Weight passes from the hind pair to the shoulders. The back rises
  // through takeoff, then pitches forward as the legs gather under it.
  const off=8.7*cos(angle-2.39)-1.91*cos(2*angle+.24)
  const rump=off+7.3*cos(angle-1.24)
  const shoulder=off+8.1*cos(angle-3.48)
  function leg(i){
    const {fore,near,phase,shift}=hoofCycle(id,i)
    const foot=stridingFoot(x,7200-(id*.249-cyclePhase)*s*344,344*s,phase,horseDuty)
    const dx=(foot.x-x)/s+shift,dy=(near?0:-4.1)+foot.y/s*.59
    const toe=foot.roll+(fore?.55:.35)*sin(PI*foot.swing)**2
    const humerus=fore?shoulder:rump
    const hip=[fore?55:-66,-106+humerus]
    const lift=sin(PI*foot.swing)**2
    const fold=sin(TAU*foot.swing)
    const col=near?coat:shade
    const thigh=lerp(hip[0],dx,.29)+(fore?-7:19)-(fore?7:-9)*lift
    const knee=hip[1]*.57+dy*.43-7*lift
    const ankle=lerp(thigh,dx,.49)+(fore?6:-13)+(fore?31:-18)*lift-6*fold
    const height=lerp(knee,dy,.52)-(fore?14:8)*lift
    const heel=dx-4*fold-3.4+(fore?8:4)*lift
    const shin=[thigh,knee,ankle,height,heel,dy-11,dx,dy-3]
    const r=fore?12.1:17.9
    const p=[hip[0]-r,hip[1],thigh-9,knee-5,thigh-3,knee+6,thigh+6,knee+4,hip[0]+r,hip[1]]
    const edge=near?shade:mixInk(shade,dark,.24)
    shape(col,p)
    oval(col,hip[0],hip[1],r*1.09,r*1.47)
    line(edge,9.69,shin)
    line(col,11.43,shin.slice(0,4))
    oval(col,thigh,knee,7.71,8)
    if(near)line(light+'99',1.89,[hip[0]+r-2,hip[1]+6,thigh+6,knee+2,ankle+4,height])
    place(dx,dy,1,toe,()=>shape(shade,[-7,-6,2,-9,10,-1,6,1,-6,0]))
    if(!foot.swing)oval(edge+'77',dx+1,dy+1,9.7,2.54)
  }
  place(x,y,s,0,()=>{
    const shadow=clamp((x-bay.left-bay.sunX)*.36,-251,269)
    const shadeColor=mixInk(bay.hill,shade,.61)
    oval(shadeColor+'40',shadow*.52,9,129+abs(shadow)*.44,8.86,.015)
    glow(16,2,181,17,shadeColor,.43)
    leg(0);leg(1)
    // Successive sections follow the pelvis later, with progressively
    // less bounce and more lift at the ends of the long hairs.
    const tail=new Path2D()
    const lift=sin(angle-1.77),sweep=sin(angle-.57)
    const tip=-93+21*lift+6*sin(2*angle-.84)
    const base=-129+rump
    const bend=-91+14*sweep
    tail.moveTo(-81,base+6)
    tail.bezierCurveTo(-124,base+1,-118,bend+25,-193,tip+6)
    tail.bezierCurveTo(-142,bend+12,-136,base-19,-82,base-9)
    shape(shade,tail)
    for(let k=0;k<6;k++){
      const u=habit(id*79+923*k)
      const wave=sin(k*5+angle)*6
      const m=new Path2D()
      m.moveTo(-86,base-4)
      m.bezierCurveTo(-129,base-6-12*u,-121,bend+22-18*u+wave,-188-16*u,tip+10-14*u+wave)
      line(k===1?coat:shade,1.27+1.43*u,m)
    }
    const torso=new Path2D()
    torso.moveTo(-94,-91+rump)
    torso.bezierCurveTo(-106,-133+rump,-84,-152+rump,-44,-143+rump)
    torso.bezierCurveTo(-18,-137+off,14,-130+off,52,-148+shoulder)
    torso.bezierCurveTo(88,-160+shoulder,87,-86+shoulder,62,-86+shoulder)
    torso.bezierCurveTo(28,-71+off,4,-67+off,-35,-84+rump)
    torso.quadraticCurveTo(-77,-57+rump,-94,-91+rump)
    shape(wash(-145,-61,light,coat,coat,shade),torso)
    clip(torso,()=>{
      line(light+'b9',7,torso)
      oval(shade+'97',-66,-92+rump,22,31)
      shape(light+'8c',[-37,-133+rump,-21,-122+off,-28,-102+off,-33,-119+off])
      oval(light+'72',24,-78+shoulder,41,9,-.1)
    })
    leg(2);leg(3)
    // A rippling mane breaks the upper contour as the neck extends.
    const head=cos(angle-3.94)
    const toss=.083*head-.103*peak(t,419.3+id*.21,.84)
    place(55,-131+shoulder,1,toss,()=>{
      shape(shade,'M-42 -6 C-1 -17 18 -79 61 -55 L46 -26 L6 19Z')
      for(let j=0;j<11;j++){
        const v=j/10,dy=3.42*cos(angle-v*5)+4.4*habit(id*941+j*41)
        const a=-14+70*v,b=-14-39*sin(1.72*v)
        const tuft=new Path2D()
        tuft.moveTo(a-5,b+4)
        tuft.quadraticCurveTo(a-6,b-3,a-15,b-12+dy)
        tuft.quadraticCurveTo(a+4,b-7+dy*.33,a+14,b+7)
        shape(shade,tuft)
      }
      shape(wash(-49,44,light,coat,shade),'M-19 12 Q12 -59 54 -49 Q75 -43 52 -12 Q30 18 25 30 Q12 48 -15 43Z')
      line(light,3.29,'M-11 -2 Q22 -52 52 -48')
      shape(shade,[51,-42,42,-67,54,-58,63,-45,65,-63,72,-54,69,-34])
      place(61,-31,1,.12*head,()=>{
        shape(coat,'M-16 -8 Q-2 -26 14 -17 L42 10 Q52 24 36 29 L8 15 Q-24 21 -16 -8')
        oval(light,36,17,12,9,.45)
        oval(shade,40,15,3,2.5)
        oval(shade,12,-7,3.27)
        line(light,2.6,[-7,-16,3,-19,15,-15,29,-2])
      })
    })
  })
}
function wildBand(){
  if(t<411.1||t>437.5)return
  for(let i=0;i<wildHorses.length;i++){
    gallop(wildHorses[i],i)
    hoofDust(wildHorses[i],i)
  }
}
