// At the edge of the forest a beetle flies up from the river margin.
// Each twig and leaf is attached to a particular point on the tree.
const magnolia=[
  // branch, diameter, first growth, bud, radius, angle
  [[1136,636,1109,513,1032,385,991,324,927,248,903,172,910,74],72,302,326,.61,.32],
  [[1041,397,988,375,920,351,853,305,766,311,697,267],27,312,326,1.17,-.22],
  [[916,350,886,316,862,197,821,150,784,99],14,317,331,.42,.29],
  [[1112,517,1049,475,961,459,885,483,831,478],24,311,322,.78,-.48],
  [[1042,400,1075,344,1078,261,1121,204,1112,133],28,313,329,.93,.28],
  [[1005,348,984,280,1030,212,1001,113,1004,31],22,310,323,.47,-.34],
  [[1113,523,1158,430,1274,369,1303,211,1324,168],28,309,327,.93,.38],
  [[1000,463,961,499,947,577],12,318,335,.58,.29],
  [[772,309,702,348,659,367,608,368],11,323,337,.41,-.39],
  [[1100,524,1178,525,1275,565,1342,519],14,316,333,.77,.3],
  [[878,327,810,237,764,211,686,201,629,147],11,320,332,.56,-.27]
]
// A wood fibre has the same material coordinate during growth as after
// the tree is stripped. Child branches start on that coordinate.
const woodParents=[-1,0,1,0,0,0,0,3,1,0,1]
const boughs=magnolia.map(([path,w,sprout,birth,size,tilt],i)=>{
  const at=polyline(path),parent=woodParents[i]
  const nodes=[0]
  for(let j=2;j<path.length;j+=2)
    nodes.push(nodes.at(-1)+hypot(path[j]-path[j-2],path[j+1]-path[j-1]))
  const length=nodes.at(-1)
  let node=0
  if(parent>=0){
    const find=polyline(magnolia[parent][0])
    let d=Infinity
    for(let v=0;v<=400;v++){
      const [x,y]=find(v/400)
      const q=hypot(x-path[0],y-path[1])
      if(q<d){node=v/400;d=q}
    }
  }
  return {path,parent,node,w,sprout,birth,size,tilt,at,nodes:nodes.map(x=>x/length)}
})
// The inverse of a smoothstep gives the date the tip crossed any
// node. A daughter shoot grows on its own clock from that day on.
function woodDate(branch,v){
  const age=.5-Math.sin(Math.asin(1-2*limit(v))/3)
  return lerp(branch.sprout,branch.end,age)
}
for(const bough of boughs){
  const {parent,node}=bough
  bough.end=bough.birth-2.61
  if(parent>=0)bough.sprout=max(bough.sprout,woodDate(boughs[parent],node)+.24)
}
function bendingTwig(i,sec=t,cache){
  if(cache?.[i])return cache[i]
  const {at,parent,node,nodes}=boughs[i]
  const bend=nodes.map(u=>boughPoint(...at(u),sec))
  if(parent>=0)bend[0]=bendingTwig(parent,sec,cache)(node)
  const sample=u=>{
    let j=1
    while(j+1<nodes.length&&nodes[j]<u)j++
    const v=ramp(nodes[j-1],nodes[j],u)
    return bend[j-1].map((x,k)=>lerp(x,bend[j][k],v))
  }
  if(cache)cache[i]=sample
  return sample
}
function drawBark(bend,nodes,growth,width,id,die){
  const dark=mixInk('#233337','#231932',die)
  const warm=mixInk('#ad7144','#563746',die)
  const old=step(359,364)
  const ash=old*step(386,381)
  const top=mixInk(warm,'#c6b9a0',.78*ash)
  const radius=u=>width*(1-.86*u)*(.46+.54*growth)*.5*step(-.06,.23,growth-u)
  for(let k=0;k<nodes.length-1;k++){
    const u=nodes[k],v=min(growth,nodes[k+1])
    if(u>=v)break
    const [x,y]=bend(u),[X,Y]=bend(v)
    const r0=radius(u),r1=radius(v),dx=X-x,dy=Y-y
    const L=hypot(dx,dy),done=(v-u)/(nodes[k+1]-u)
    if(L<.01)continue
    place(x,y,1,atan2(dy,dx),()=>{
      const lit=dx>0?-1:1
      oval(dark,0,0,r0)
      shape(dark,[0,-r0,L,-r1,L,r1,0,r0])
      if(r0>.71){
        const p=(f,q)=>[L*f,lerp(r0,r1,f)*q*lit]
        shape(warm+'98',[...p(0,.39),...p(0,.84),...p(1,.8),...p(1,.61),...p(.27,.57)])
        line(top+'c8',.63+r0*.054,[...p(0,.94),...p(1,.94)])
        if(ash>0&&abs(dx)>abs(dy)*.63)fade(.86*ash,()=>{
          shape('#9290a6',[...p(0,1),...p(1,1),...p(1,1.1),...p(.5,1.1),...p(.3,1.19),...p(0,1.07)])
        })
        if(r0>1.97)field(17,7419+id*113+k,j=>{
          const a0=rand(0,.82),b0=rand(.06,.23)
          if(a0>=done)return
          const a=a0/done,b=min(b0/done,1-a)
          const h=rand(-.93,.96),d=rand(-.16,.16)
          const grain=[...p(a,h),...p(a+.47*b,h+d),...p(min(1,a+b),h+.72*d)]
          line(j%3?warm+'87':'#120f2769',r0*rand(.029,.14)*step(1.97,4.5,r0),grain)
        })
      }
    })
  }
}
// Short shoots stay attached when the leaves and fruit have gone.
// They catch a film of ash on the upper side and later flush at the tips.
function spurWood(bend,tree,i,growth,die){
  const st=step(359.74,365)*step(382,373)
  const deep=mixInk('#313131','#211931',die)
  const high=mixInk('#9f7746','#afa1ac',st)
  const count=i===0?13:8
  field(count,1684+931*i,j=>{
    const k=i*431+j*17
    const q=(j+rand(.1,.64))/count
    const [x,y,roll]=bend(q)
    if(q>=growth||!inLens(x+5480,y,113))return
    const f=step(.016,.18,growth-q+positive(t-tree.end)*.083)
    const [nextX,nextY]=bend(min(q+.041,1))
    const a=atan2(nextY-y,nextX-x)
    const phase=rand(-.08,.08)
    const side=j%2===0?1:-1
    const r=tree.w*(1-.7*q)*.5
    const twist=side*rand(.64,1.54)+roll*.39+phase*cos(t*2.26+j)
    const L=rand(12,53)*f
    const R=(.71+min(2.14,r*.081))*f
    const u=.34*L,v=.12*L*side
    if(L<.19)return
    place(x,y,1,a+twist,()=>{
      const tip=L*(1-.062*sin(t*1.3+j)*phase)
      const y1=-L*rand(.066,.27)*side
      const bark=[0,-R,u,v-.87*R,.76*L,-R*.64,tip,y1,tip-2,y1+.56,
        .76*L,.47*R,u,v+.74*R,0,2*R]
      shape(deep,bark)
      line(high+'92',.61*f,[0,-R,u,v-.87*R,.76*L,-R*.64,tip,y1])
      const n=rand(-.33,.22)*L
      if(j%3)line(deep,.77*f,[.76*L,0,.84*L,-.5*n,.92*L,-n])
      else if(r>2)shape(deep,[u,v-1,u*1.21,v+.6,u+n*.74,v+.32*L,u,v+1])
      const knot=step(.14,.91,f)*(.58+1.16*habit(k))
      oval(high,tip,y1,knot*1.28,knot,twist)
      if(st>0&&R>1.35)line('#efe7c9'+alphaHex(st*.8),1.25,[u,v-.87*R,.76*L,-R*.57])
      if(playhead>374&&j%3===1){
        const open=step(375+habit(k*7)*11,393)
        if(open>0)place(tip,y1,.22,-a-twist+side*.63,()=>leaf(0,0,1,.4,'#92ba68','#345d4b',k,open))
      }
    })
  })
}
function blossomBough(){
  place(5480,0,1,0,()=>{
    const die=step(356.11,359.76)
    const bloom=[],twigs=[],bends=[]
    // The more distant visitors cross behind the flowers, keeping
    // the landing clear. Their headings follow the tangent of each arc.
    field(6,1173,i=>{
      const span=14-i*.2
      const u=(t-319-i*5)/span
      if(u<=0||u>=1)return
      const arc=11*u+i
      const x=-193+1650*u+34*cos(t*1.9+i)
      const y=308+rand(-139,185)+72*sin(arc)
      if(!inLens(x+5480,y,46))return
      const vx=1650/span-64.6*sin(t*1.9+i),vy=792*cos(arc)/span
      const angle=PI+atan2(vy,vx)+.062*cos(t*5.7+i)
      beetle(x,y,rand(.16,.36),angle,1,0,i+1)
    })
    const bug=playhead>312&&playhead<351?onFlower():null
    for(const [i,tree] of boughs.entries()){
      const {at,path,w,sprout,end,birth,size,tilt,nodes}=tree
      const growth=step(sprout,end)
      if(growth<.001)continue
      const bend=bendingTwig(i,t,bends)
      if(path.some((v,k)=>k%2===0&&inLens(v+5480,path[k+1],207))){
        spurWood(bend,tree,i,growth,die)
        drawBark(bend,nodes,growth,w,i,die)
      }
      if(t<367)field(11,7483+i*48,j=>{
        const key=i*11+j
        const v=(j+rand(.09,.94))/11
        if(growth<v)return
        const [x0,y0]=at(v)
        const side=j%2?1:-1,ang=rand(-1.31,.56)
        const l=rand(.41,1.02)*(i===1?1.2:.91)
        const age=woodDate(tree,v)+.14+.91*habit(i*83+7*j)
        const made=ramp(age,age+2.8+habit(i*111+j))
        const lose=arrival(x0,y0)+rand(.14,2.32)
        const dt=max(0,t-lose)
        if(made<.003||dt>5.83)return
        const piece=dt&&(blownLeaves[key]??=windfall(key,lose,sec=>bendingTwig(i,sec)(v)))
        const [xx,yy,rot,twist]=dt?looseLeaf(piece,dt):bend(v)
        if(!inLens(xx+5480,yy,152*l))return
        const h=mixInk(pick(['#99b541','#5b9546','#7fa638','#92a843']),'#563346',die)
        const d=mixInk(pick(['#2e6744','#385f37','#266343']),'#261c33',die)
        twigs.push(()=>{
          const turn=ang*side+rot*(1.69+.72*sin(i+j))
          fade(step(5.81,4.63,dt),()=>place(xx,yy,side,turn,()=>{
            leaf(0,0,l,0,h,d,key,made)
          },dt?.07+.93*abs(cos(twist)):1))
        })
      })
      if(growth>.99&&t<368){
        const petals=i%3===0?['#ffba93','#c74937','#ffcd45']:i%3===1?['#fff8df','#f6835a','#ffd051']:['#fff6bc','#ec8139','#ffc142']
        bloom.push(()=>flower(...path.slice(-2),size,tilt,birth,i,...petals,bug))
      }
    }
    for(const render of twigs)render()
    for(const render of bloom)render()
    if(playhead>373)field(18,1763,i=>{
      const v=i<11?.99:.43
      const a=ramp(371+rand(2,14),391)
      if(a<.003)return
      const [x,y,theta]=bendingTwig(i%boughs.length,t,bends)(v)
      if(!inLens(x+5480,y,117*a))return
      for(let j=0;j<3;j++){
        const f=j===0?-1:1
        place(x,y,f,theta+rand(-.97,.32),()=>{
          leaf(0,0,.6+.07*j,0,'#8aa557','#305950',i*3+j,step(j*.13,.77+.11*j,a))
        },1)
      }
    })
    if(playhead>324&&playhead<359)fade(during(324,332,355,359),()=>field(139,1128,i=>{
      const f=loop(t*.11+rand())
      const x=rand(440,930)+f*289+19*sin(4*f+i)
      const y=rand(93,407)+123*(f*f-f)+18*cos(6*f+i)
      oval('#ffef9d'+alphaHex(.67*sin(f*PI)),x,y,rand(.32,1.62))
    }))
    if(bug){
      const {x,y,s,a,fly,touch}=bug
      const low=during(334.17,335.55,342.49,343.51)
      if(low)fade(low,()=>{
        const h=1-low
        glow(x+7+21*h,y+7+9*h,34+11*h,19+9*h,'#562439',.43)
        oval('#60213330',x+5+21*h,y+5+9*h,17*s,9*s,a)
      })
      beetle(x,y,s,a,fly,touch)
      shakenPollen()
      if(t>337.23&&t<344)field(28,7782,i=>{
        const sec=rand(337.3,341.3)
        const dt=t-sec,life=rand(.41,2.64)
        if(dt<=0||dt>life)return
        const {x,y}=onFlower(sec)
        const f=dt/life
        const xx=x+rand(-13,14)+dt*rand(0,57)+18*dt*sin(4*f+i)
        const yy=y+rand(-8,9)+dt*(rand(-49,-6)+53*dt)
        oval('#f2a528'+alphaHex(.91*(1-f)),xx,yy,rand(.53,1.8))
      })
    }
  })
}

function fallout(){
  const strength=during(355.77,362.25,367,390)
  if(strength<.002)return
  const force=during(355.5,356.4,358,365)
  fade(strength,()=>{
    field(479,5494,i=>{
      const scale=rand(.52,2.31)
      const k=loop((t-355)*rand(.057,.102)+rand())
      const x0=rand(-251,1362)
      const x=loop(x0+61*t+290*step(355.38,359)+16*sin(11*k+i),1411)-91
      const y=824*k-84+13*cos(k*11+i)
      const v=rand(.75,3.6)*scale
      const col=pick(['#0e152a','#ffe5bb91','#80737a','#f7dda8','#d39e79'])
      oval(col,x,y,v*(.56+force*.61),.12+abs(cos(t*3+i))*v*.33,cos(t*2+i)-.45*force)
    })
  })
  if(playhead>375&&playhead<388){
    const rain=during(375,380.5,382,388)
    fade(.5*rain,()=>seed(4347,()=>rainfall()))
  }
}

// A fissure in the same ridge we pass on the way to the flowers. The
// mammal first sniffs the air, pauses, washes and runs along the root.
function denRocks(front){
  if(!onScreen(den,196))return
  const {stone,shadow,hill,haze,black}=bay
  const y=bedY(den)+12
  place(den,y,1,0,()=>{
    if(!front){
      const rim=[-144,69,-113,14,-108,-11,-52,-51,-17,-59,47,-69,104,-34,132,-9,167,44]
      const block=shape(wash(-67,46,stone,shadow,'#151832'),[...edge(rim,4,34),-128,95])
      clip(block,()=>{
        line(hill,11,rim)
        shape(hill+'87',[-113,7,-18,-93,63,-75,13,-55,1,-32,-83,-9])
        shape(shadow+'88',[64,-78,104,-51,73,11,32,18])
        shape(shadow,[-39,8,-31,-21,7,-43,51,-30,78,-9,85,18,50,61,-53,52])
        shape('#0d1024',[-22,8,-5,-23,32,-29,57,-9,78,3,52,42,-37,38])
      })
      const ember=during(351,356.6,360,373)
      fade(ember,()=>line('#f4935d',2.4,rim))
      stoneCover(rim,3,7.2)
    }else{
      const cap=[-174,46,-124,-9,-43,-23,-8,-17,10,4,46,13,81,18,134,14,211,-2,237,62]
      const p=shape(wash(-27,60,stone,shadow),[...edge(cap,6,21),-174,84])
      clip(p,()=>{
        shape(hill+'75',[-168,22,-19,-43,32,18,-58,-5])
        line(hill,2.6,cap)
        field(42,307,i=>{
          const xx=rand(-142,217),yy=rand(-13,46)
          oval(i%2?shadow:stone,xx,yy,rand(2,13),rand(1.5,4),-.34)
        })
      })
      stoneCover(cap,4,8.2)
    }
  })
}
function riverstone(){
  const {hill,stone,shadow}=bay
  if(!onScreen(6743,217))return
  place(6728,bedY(6713)+22,1,.26,()=>{
    const left=[-147,48,-110,2,-88,-46,-31,-102,7,-99,38,-61,61,-9,86,30,111,65]
    const b=shape(wash(-95,95,hill,stone,shadow),[...edge(left,4,13),126,207,-130,214])
    clip(b,()=>{
      shape(shadow,[-67,-6,-28,-98,5,-87,98,42,133,162,12,111])
      shape(stone,[-90,38,-17,-89,21,-79,-7,-46,-18,17,-40,79])
      line(bay.haze+'69',3.5,left)
      field(74,103,i=>{
        const x=rand(-101,96),y=rand(-112,86)
        line(i%2?shadow+'9f':stone,rand(1,6),[x,y,x-7,y+11])
      })
    })
    stoneCover(left,6,5.91)
    fernStand(-58,-52,.41,371,409,['#2d5b40','#416340','#92a057'],3)
  })
}
function recovery(){
  if(playhead>370&&playhead<427)depth(1,foragers)
  if(playhead>407&&playhead<526)depth(1,winterShore)
}

// The sea retreats first from the high points of a very shallow foreshore.
// Its undulations set the positions of the strand line, snow, grass and camp.
const headland=[[6890,789],[7264,754],[7560,707],[7708,656],[7890,606],[8024,672],
  [8210,637],[8340,609],[8460,598],[8568,579],[8688,555],[8807,620],[9015,738]]
function rockFeet(x){
  return contour(headland,x)+17*(noise(x/108,35)-.59)+9*(noise(x/36,238)-.54)+3*noise(x/11,5)
}
const snowyBank=x=>448+13*sin(x/137)+8*noise(x/27,93)+4*noise(x/6,41)
// Reuse the actual relief on both sides of the low stand. Channels cut
// into the plain are the first to flood. The waves that run up them
// leave a darker wet margin, broadest on the long shallow slopes.
const terrace=new Map()
function beachSection(x){
  let point=terrace.get(x)
  if(point)return point
  const high=rockFeet(x),low=snowyBank(x)
  const bar=128*(noise(x/317,71)-.5)+37*(noise(x/102,30)-.5)+15*(noise(x/36,97)-.5)
  const wash=26*peak(x,8443,117)+18*peak(x,8809,97)+19*peak(x,7396,76)
  const tide=bar+wash
  const marks=[]
  for(let j=0;j<8;j++)marks.push(low+j*16+7*noise(x/34,42+j))
  point={low,high,tide,marks}
  terrace.set(x,point)
  return point
}
function tideAt(x,q,strength){
  const {low,high,tide}=beachSection(x)
  const level=lerp(825,low,q)+4*q*(1-q)*tide
  const diff=level-high
  // The shore blends into each spur independently. Wave crests
  // travel along the gravel rather than translating the entire bank.
  const y=.5*(level+high-sqrt(diff*diff+184))
  if(!strength||y>754)return y
  const a=t*2.13-x*.028+y*.057
  const b=t*3.31+x*.048+y*.084
  return y+strength*(1.46*sin(a)+.67*sin(b)+.37*cos(b*1.88-a*.11))
}
const shoreExposure=()=>during(400,423,452.28,479)
const tideStrength=()=>during(392,408,412,422)+during(451,463,484,503)
function exposed(x){
  const q=shoreExposure(),strength=tideStrength()
  const a=5*floor(x/5)
  return lerp(tideAt(a,q,strength),tideAt(a+5,q,strength),(x-a)*.2)
}
const crusty=x=>19*noise(x/84,25)+7*noise(x/13,95)
const packFloe=[]
function frostedPatches(){
  const {winter,night,hill,horizon}=bay
  if(winter<.06||t>465)return
  const tones=['#e6f1ed','#f9ecdc','#fff1db'].map(v=>mixInk(v,hill,night*.55))
  // A plate remains moored to the flats through winter. During
  // breakup individual floes release and drift in the open water.
  if(!packFloe.length)field(396,587,i=>{
    const x=6628+i%53*49+rand(-12,12)
    const row=floor(i/53)
    const y=snowyBank(x)+rand(-4,4)+6-row*10
    const width=rand(19,67)
    const height=rand(2.81,7.96)
    const seed=rand()
    const at=450.46+rand(0,4.9)-.19*row
    const speed=rand(5.64,19)
    const land=rand(414.1,418.2)+.39*row
    const tone=i%3
    const top=outline([-1,-.17,-.63,-.91,-.32,-.82,.26,-1-seed*.52,.92,-.41,1,.12,.46,.27,-.5,.17],true)
    const front=outline([-.99,-.15,-.5,.17,.46,.27,1,.12,.63,.68,-.51,.55],true)
    packFloe.push({x,y,width,height,land,tone,at,speed,seed,top,front})
  })
  const minX=bay.left+600-600/bay.zoom-84,maxX=bay.left+600+600/bay.zoom+84
  for(const flake of packFloe){
    const {width,height,land,tone,at,speed,seed,top,front}=flake
    if(flake.x>maxX||flake.x<minX-216)continue
    const start=t-at
    const age=step(land,land+3.4)*step(at+6+3*seed,at+1.21)
    if(age<=.004)continue
    const drift=positive(start)*step(0,2.3,start)
    const x=flake.x+speed*drift
    if(x>maxX||x<minX)continue
    const y=flake.y-.61*drift+.72*step(0,1.2,start)*sin(t*2.16+seed*7)
    const life=age*step(5,24,y-horizon)
    if(life<.008)continue
    const w=width*(.53+.47*age),h=height*(.43+.57*age)
    const roll=seed*.026-.013+.037*step(0,3.17,start)*sin(t*1.33+seed*17)
    c.save()
    c.globalAlpha*=life
    c.translate(x,y)
    c.rotate(roll)
    c.scale(w,h)
    shape(hill+'be',front)
    shape(tones[tone],top)
    c.restore()
  }
}
function shoreWash(path,strength){
  if(strength<.003)return
  const glints=new Path2D(),strands=new Path2D(),wets=new Path2D()
  const pale=mixInk('#fff5d4',bay.reflection,.29)
  for(let j=2;j<path.length;j+=2){
    const x=path[j],y=path[j+1]
    if(y>740)continue
    const u=t*2.13-.028*x+.057*y
    const v=t*3.31+.048*x+.084*y
    const slope=abs(path[j-1]-y)/5
    const lap=sin(u)+.53*sin(v)+.31*cos(t*1.27+x*.15)
    const bright=step(.07,.93,lap)
    const shine=step(.85,1.54,lap)*step(.53,.24,slope)
    const dark=step(-.09,-.91,lap)
    const h=y-1.13-.39*lap
    // A glancing facet lengthens into a bright stroke. Keep both tips
    // anchored to the moving shore as the lap recedes.
    if(bright>.01){
      const px=x-5*bright,py=h+bright*(path[j-1]-y)
      glints.moveTo(px,py)
      glints.lineTo(x,h-.83*bright)
      glints.lineTo(x+.61*bright,h+.59*bright)
      glints.lineTo(px,py+.59*bright)
    }
    if(shine>.01){
      strands.moveTo(x-2.33*shine,h-2.61)
      strands.quadraticCurveTo(x,h-4.12+sin(u)*.41,x+4.9*shine,h-2.96)
      strands.quadraticCurveTo(x,h-2.61,x-2.33*shine,h-2.61)
    }
    if(dark>.01){
      wets.moveTo(x-5,path[j-1])
      wets.lineTo(x,y)
      wets.lineTo(x,y+3.1*dark)
      wets.lineTo(x-5,path[j-1]+2.7*dark)
    }
  }
  fade(strength,()=>{
    line(bay.deep+'43',7.27,path)
    shape(bay.shadow+'55',wets)
    line(bay.haze+'6d',1.38,path)
    shape(pale+'cb',glints)
    shape(pale+'aa',strands)
  })
}
function frozenStrait(){
  const {night,winter,hill,haze,stone,shadow,reflection}=bay
  const left=max(6310,50*floor((bay.left-311)/50))
  const right=min(10110,left+1760)
  if(left>9120)return
  const turf=mixInk('#9e804f',shadow,.41+.47*night)
  const soil=mixInk(stone,turf,.52)
  const light=mixInk('#ffebd9','#a2b6db',night)
  const shaded=mixInk('#8f9fbe','#394d80',night)
  frostedPatches()
  const q=shoreExposure(),strength=tideStrength()
  const path=rim(x=>tideAt(x,q,strength),left,right)
  const bar=shape(wash(450,710,mixInk(soil,haze,.27),soil,shadow),[...path,path.at(-2),922,path[0],922])
  clip(bar,()=>{
    const depth=step(.26,.95,winter)
    const beach=wash(454,712,light,mixInk(shaded,light,.68),shaded)
    const buried=depth>=.815
    if(buried)box(beach,left,420,right-left,526)
    else if(depth>.043){
      const extent=600/bay.zoom
      let top=772
      for(let i=1;i<path.length;i+=2)top=min(top,path[i])
      const cover=driftCover(depth,top,337.5+bay.down+337.5/bay.zoom,
        bay.left+600-extent,bay.left+600+extent)
      c.save()
      c.translate(0,2.12)
      shape(shadow+'71',cover)
      c.restore()
      shape(beach,cover)
    }
    if(!buried)field(462,4518,i=>{
      const x=rand(6730,9103)
      if(!onScreen(x,156))return
      const y=rand(437,782)
      const w=rand(1,114)
      const visibility=step(.815,.27,depth)
      if(visibility<.005)return
      const col=pick([stone,shadow,hill])
      oval(col+alphaHex(.51*visibility),x,y,w,rand(.61,4.2)*w/95,.017*sin(i*2))
    })
    snowWaves(depth,light,shaded,soil)
    line(light+'89',1.8,path)
    // Depositional terraces stay in place while the tide comes back.
    if(q>.46)for(let j=0;j<8;j++){
      const lineY=x=>beachSection(x).marks[j]
      line(shadow+alphaHex(.123*step(.46,.74,q)),1,rim(lineY,left,right))
    }
    field(131,27209,i=>{
      const x=rand(6770,9018)
      if(!onScreen(x,80))return
      const y=rand(458,742)
      const s=rand(.03,.48)*step(463,661,y)
      if(s<.03)return
      const frost=step(.23,.77,winter)*(.41+.59*noise(x/11,y/13))
      shoal(x,y,s,[mixInk(hill,light,frost),mixInk(stone,shaded,frost*.6),shadow])
    })
  })
  shoreWash(path,strength)
  wildBand()
  driftSnow(false)
  // Boot tracks in the shallows stay on the ground when the calf
  // crosses the trail. The walkers themselves are closer to camera.
  if(t>430&&t<475&&inLens(hearthX,hearthY,327,194)){
    const heat=hearthHeat()
    for(const d of travellers)campTracks(d,heat)
  }
  if(playhead>414&&playhead<466)woollyPass()
  driftSnow(true)
}
// A wind-bent tuft has one root in the bank. Its first blades shelter
// shorter, later ones, and the seed heads trail the bending stems.
let tussocks
function grassSites(){
  const sites=[]
  field(163,12183,i=>{
    const x=rand(7152,8879)
    const y=max(rockFeet(x)+rand(4,51),607+rand(0,55))
    const falloff=step(59,185,abs(x-hearthX))
    const birth=rand(416,447)
    const clearing=step(44,76,hypot(x-hearthX,(y-hearthY)*1.21))
    const height=rand(17,88)*(.42+.62*falloff)*clearing*(1-.29*peak(x,8471,83))
    if(height<1)return
    const green=pick(['#617933','#78883e','#b38c42','#375332','#293942'])
    const px=x+rand(4,33)
    const blades=[]
    for(let j=0;j<16;j++){
      const rank=rand(-1,1),root=rank*rand(4,13)
      const reach=height*rand(.41,1.07)*(1-.17*abs(rank))
      const lean=rank*.71+rand(-.24,.22)
      blades.push({root,base:rand(-1.7,1.7),reach,lean,phase:rand(0,TAU),
        width:rand(.024,.071),start:rand(0,.31),finish:rand(.61,1),seed:j===1&&i%4===1})
    }
    sites.push({x:px,y,birth,height,green,blades})
  })
  return sites.sort((a,b)=>a.y-b.y)
}
function grassBank(){
  const {winter,shadow,haze,left,sunX}=bay
  tussocks??=grassSites()
  for(const {x,y,birth,height,green,blades} of tussocks){
    if(t<=birth||!inLens(x,y,height+28,height*1.24))continue
    const growth=ramp(birth,birth+9)
    const color=mixInk(green,shadow,.71*winter)
    const shine=mixInk(color,haze,.33)
    const root=mixInk(color,shadow,.53)
    const cast=height*growth*clamp((x-left-sunX)*.0013,-.48,.48)
    oval(shadow+'54',x+cast*.51,y+2,11*growth+abs(cast),growth*2.75)
    const blade=new Path2D(),tips=new Path2D(),crown=new Path2D()
    const wind=.41*gust(x,y-height,.26)+.067*sin(x*.032+1.97*t)
    const whisper=.019*sin(x*.17+3.56*t)
    for(const [i,b] of blades.entries()){
      const u=growth>=1?1:step(b.start,b.finish,growth)
      if(u<.006)continue
      const px=x+b.root,py=y+b.base
      const len=b.reach*u
      const sway=wind+.063*sin(t*2.71+b.phase)+whisper
      const lean=b.lean*(.5+.5*u)+sway*u
      const droop=min(.63,.46*lean*lean)
      const tx=px+len*lean,ty=py-len*(1-droop)
      const mx=px+len*(.13*lean-.082*sway)
      const my=py-len*(.69-.213*droop)
      const r=len*b.width*.63
      const p=i%4?blade:crown
      p.moveTo(px-r,py)
      p.quadraticCurveTo(mx-r,my,tx,ty)
      p.quadraticCurveTo(mx+r,my+.09*len,px+r,py+.61*r)
      if(i%5===1){
        tips.moveTo(px,py)
        tips.quadraticCurveTo(mx,my,tx,ty)
      }
      if(b.seed){
        const bloom=step(.74,1,u)
        if(bloom)oval(shine,tx,ty,r*.94*bloom,(.092*len+.67)*bloom,atan2(tx-mx,my-ty))
      }
    }
    shape(root,crown)
    shape(wash(y-height*.88,y-1,color,color,root),blade)
    line(shine+'ab',.81,tips)
    oval(root+'8c',x,y+1,10.6*growth,1.69*growth)
  }
}
function winterShore(){
  const {night,hill,shadow}=bay
  if(playhead>427&&inLens(hearthX,hearthY,327,194))fireWatch()
  grassBank()
  // Trees root on the dry shoulder above the high water mark.
  field(28,18931,i=>{
    const x=rand(7544,8692)-(i===24?309:i===13?42:0)
    if(!onScreen(x,290))return
    const y=rockFeet(x)+16
    const height=rand(112,483)*(.4+.6*step(32,172,abs(x-8600)))
    const start=rand(448,467)+7*step(145,35,abs(x-8600))+(i===26?7.03:i===6?4.7:i===25?4.96:0)
    const age=ramp(start,start+rand(12,19))
    const col=mixInk('#203e39',shadow,night)
    const lit=mixInk(i%2?'#96a94b':'#75a065',hill,night*.84)
    if(age>.001&&inLens(x,y,height*.37,height*1.11)&&i!==11&&i!==22&&i!==13){
      const radius=height*.091*step(.02,.77,age)
      if(radius>.02){
        glow(x,y,radius*1.83,radius*.41,'#102039',.43)
        oval('#12253475',x,y,radius*.65,radius*.119)
      }
      spruce(x,y,height,col,mixInk(col,lit,.64),i,0,false,age)
    }
  })
}
