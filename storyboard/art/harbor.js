// From here the shoreline settles on the East River. Local coordinates
// are measured from the last camera position. Each wharf, street and tower
// has a permanent site, including while the camera is still moving.
const port=8940
function farTown(){
  const {hill,haze,horizon:h,winter,stone,shadow,night}=bay
  const far=(x)=>h-4-(22+13*noise(x/110,71))*(1-step(478,532))
  const close=(x)=>h-3-(14*noise(x/80,42)+5*noise(x/24,13))*(1-step(505,540))
  const view=.29*(bay.left-port)
  const early=step(406,424)
  if(early>0&&playhead<546){
    for(const [j,yAt] of [far,close].entries()){
      const color=j?stone:mixInk(stone,hill,.63)
      const shade=mixInk(color,haze,.25-.18*j)
      const rimY=x=>lerp(h+2,yAt(x),early)
      const places=rim(rimY,-800,1290,6)
      field(199,2933+481*j,i=>{
        const x=rand(-756,1275)
        if(x<view-74||x>view+1274)return
        const trod=.42+noise(x/151,94)
        // Trees from the same cohort share growing twig outlines.
        // Height, light, wind and the ground under them remain local.
        const born=406+16*habit(8642+93*(i%37))
        const q=.58*ramp(born,born+14)+.42*ramp(born+19,born+51)
        const size=rand(.16,1)*trod
        const opening=1-.55*peak(x,-67,192)
        const h=size*opening*85
        if(h>1.9&&q>0&&abs(x-view-600)<600/(1+.29*(bay.zoom-1))+.53*h+2){
          // These distant trees occupy high ground. Roofs block the
          // lower parts while the crowns grow faint in the smoke.
          const deep=step(494+12*noise(x/177,j*31),537+7*habit(7*i+j))
          const col=mixInk(shade,haze,.69*deep)
          const tip=mixInk(col,haze,.17)
          fade(1-deep,()=>spruce(x,rimY(x)+3,h,col,tip,i,winter,true,q))
        }
      })
      fade(step(544,532),()=>shape(shade,[...places,1299,h+7,-812,h+7]))
      if(winter>.01)line('#e1d7da'+alphaHex(.63*winter),2.5,places)
    }
  }
  if(playhead>448)maples()
  if(playhead>457&&playhead<526)fade(during(457,461,516,526),riverVillage)
  if(playhead>490)townscape()
}
function migratingBirds(){
  field(29,441,i=>{
    const side=i%2===0?-1:1
    const when=t-449
    const x=-467+when*104-i*27+rand(-6,6)+10*sin(.71*t-i*.41)
    const y=143+side*i*7.4+rand(-6,8)+21*sin(.59*t-.22*i)+9.6*step(3,24,i)*sin(.91*t+.53*i)
    if(x<-51||x>1251||y< -32)return
    const size=rand(.26,.44)+i*.0023
    const shade=mixInk(bay.shadow,bay.sky,.2+rand(0,.22))
    gull(x,y,size,shade,1.02*i,true)
  })
}

// The far-bank hardwoods extend a crooked stem. Fork points and the
// short shoots on them are fixed. Buds open at different heights and
// their neighbours slowly fill the remaining gaps.
const deciduous=new Map()
function maplePlan(tag){
  const family=tag%47
  if(deciduous.has(family))return deciduous.get(family)
  const dice=mulberry32(14591+family*4237)
  const spread=.72+.61*dice(),tall=.76+.34*dice()
  const start=12+dice()*16
  const forks=[],crowns=[]
  const shaft=[0,0]
  for(let i=1;i<=7;i++)shaft.push(sin(i*1.41+family)*3.51+i*.41,-i*12*tall)
  const trunk=polyline(shaft)
  for(let i=0;i<=7;i++){
    const side=i%2?1:-1
    const level=(start+(i/7)*(78-start))/84
    const [x,y]=trunk(level)
    const reach=(22+16*dice())*spread*(1-.074*i)
    const lift=(20+dice()*23)*tall*(1-.067*i)
    const startTime=.01+.68*level
    const end=startTime+.19+.081*dice()
    const tip=x+side*reach
    const crown=y-lift
    const mx=x+side*reach*.39,my=y-lift*.32
    forks.push({x,y,mx,my,tip,crown,startTime,end})
    for(let j=0;j<3;j++){
      const b=j===2?.81:j?.43:1
      const px=j===0?tip:lerp(x,tip,b)+side*(dice()-.27)*12
      const py=j===0?crown:lerp(y,crown,b)-4-dice()*9
      const depth=(i<3&&j!==0)?0:side===1||dice()>.68?1:2
      const width=(7+7*dice())*spread
      const height=width*(.63+dice()*.5)
      // The branch is a quadratic curve. A lateral shoot can start
      // only after the leading tip has passed its actual fork.
      const at=b===1?1:b===.81?.73:.46
      const bud=lerp(startTime,end,at)+.045*dice()
      const tx=lerp(lerp(x,mx,b),lerp(mx,tip,b),b)
      const ty=lerp(lerp(y,my,b),lerp(my,crown,b),b)
      const lobe=[]
      for(let k=0;k<17;k++){
        const a=k*TAU/17
        const radius=.76+.47*dice()+.081*cos(k*2.83+i)
        lobe.push(cos(a)*width*radius,sin(a)*height*radius)
      }
      crowns.push({px,py,bud,lobe,depth,tx,ty,width,height})
    }
  }
  crowns.sort((a,b)=>a.depth-b.depth)
  const plan={trunk,shaft,crowns,forks,form:null}
  deciduous.set(family,plan)
  return plan
}
function maplePaths(plan,age){
  if(age>=1&&plan.form)return plan.form
  const tree=new Path2D(),colors=[new Path2D(),new Path2D(),new Path2D()]
  const shades=[new Path2D(),new Path2D()],light=[null,new Path2D(),new Path2D()]
  const start=step(.01,.92,age)
  const lead=ramp(.01,.69,age)
  const r=(.22+3.12*start)
  const shaft=trace(plan.shaft,lead),front=[],back=[]
  for(let i=0;i<shaft.length;i+=2){
    const a=shaft[i],b=shaft[i+1],width=.31+r*(1+b*.0092)
    front.push(a-width,b)
    back.unshift(a+width,b)
  }
  if(front.length)tree.addPath(outline([...front,...back],true))
  for(const {x,y,mx,my,tip,crown,startTime,end} of plan.forks){
    const f=step(startTime,end,age)
    if(!f)continue
    const w=(.44+1.78*start)*f
    const dx=lerp(x,mx,f),dy=lerp(y,my,f)
    const tx=lerp(dx,lerp(mx,tip,f),f),ty=lerp(dy,lerp(my,crown,f),f)
    tree.moveTo(x-w,y)
    tree.quadraticCurveTo(dx-w,dy,tx-.42,ty)
    tree.lineTo(tx+.42,ty)
    tree.quadraticCurveTo(dx+w,dy,x+w,y)
    tree.closePath()
  }
  for(const {px,py,bud,lobe,depth,tx,ty,width,height} of plan.crowns){
    const leaf=step(bud,bud+.147,age)
    if(leaf<=0)continue
    const xx=lerp(tx,px,leaf),yy=lerp(ty,py,leaf)
    tree.moveTo(tx-.58,ty)
    tree.lineTo(xx,yy)
    tree.lineTo(tx+.63,ty)
    tree.closePath()
    const q=step(bud+.013,bud+.178,age)
    if(!q)continue
    const p=colors[depth]
    p.moveTo(xx+lobe[0]*q,yy)
    for(let j=2;j<lobe.length;j+=2)p.lineTo(xx+lobe[j]*q,yy+lobe[j+1]*leaf)
    p.closePath()
    // A few individual sprays break up each crown. The underside falls
    // into the shadow of its own leaves as the twig extends.
    const w=width*q,h=height*leaf
    if(depth!==2&&px*px>94){
      const shade=shades[depth]
      shade.moveTo(xx-w*.71,yy+.046*h)
      for(let j=12;j>=4;j-=2)shade.lineTo(xx+lobe[j]*q,yy+lobe[j+1]*leaf)
      shade.lineTo(xx+.17*w,yy+.42*h)
      shade.closePath()
    }
    if(depth===2||(depth===1&&py<-63)){
      const lit=light[depth]
      for(let j=18;j<29;j+=8){
        const cx=xx+lobe[j]*q*.86,cy=yy+lobe[j+1]*leaf*.93
        lit.moveTo(cx-.18*w,cy+.11*h)
        lit.lineTo(cx-.086*w,cy-.064*h)
        lit.lineTo(cx+.21*w,cy-.069*h)
        lit.lineTo(cx,cy+.086*h)
        lit.closePath()
      }
    }
  }
  const shape={tree,colors,shades,light}
  if(age>=1)plan.form=shape
  return shape
}
// At this distance the individual leaves have fixed outlines once a
// tree is mature. Keep its three depths separate, so a gust can still
// flex the tips ahead of the trunk. Only changed inks need new strokes.
let orchard
function releaseOrchard(){
  if(!orchard)return
  for(const {print} of orchard.trees)if(print)print.page.width=0
  orchard=null
}
function maplePrint(plan,size){
  // Fit each ink to its own bounds. The trunk, the lower boughs
  // and the sunlit outside leaves have very different outlines.
  const scale=max(.71,size*1.57)
  const bands=Array.from({length:3},()=>({x:0,y:-31,end:0,base:-31}))
  const include=(rect,x,y)=>{
    rect.x=min(rect.x,x)
    rect.y=min(rect.y,y)
    rect.end=max(rect.end,x)
    rect.base=max(rect.base,y)
  }
  include(bands[0],-6,-94)
  include(bands[0],6,1)
  for(const {px,py,tx,ty,width,height,depth,lobe} of plan.crowns){
    const area=bands[depth]
    include(bands[0],tx-1,ty)
    include(bands[0],tx+1,ty)
    include(bands[0],px,py)
    include(area,tx,ty)
    include(area,px+.28*width,py+.24*height)
    include(area,px-.82*width,py-.24*height)
    for(let j=0;j<lobe.length;j+=2)include(area,px+lobe[j],py+lobe[j+1])
    for(let j=18;j<29;j+=8){
      const x=px+.86*lobe[j],y=py+.93*lobe[j+1]
      include(area,x-.19*width,y-.086*height)
      include(area,x+.23*width,y+.11*height)
    }
  }
  let w=0,h=0
  for(const band of bands){
    band.offset=w
    band.width=Math.ceil((band.end-band.x)*scale)+5
    band.height=Math.ceil((band.base-band.y)*scale)+5
    band.x-=2/scale
    band.y-=2/scale
    w+=band.width;h=max(h,band.height)
  }
  const page=document.createElement('canvas')
  page.width=w;page.height=h
  const ctx=page.getContext('2d')
  return ctx?{page,ctx,scale,bands}:null
}
function inkMapleLayer(ctx,paths,ink,j){
  ctx.fillStyle=ink
  if(!j)ctx.fill(paths.tree)
  ctx.fill(paths.colors[j])
  if(j<2){
    ctx.fillStyle='#15223725'
    ctx.fill(paths.shades[j])
  }
  if(j){
    ctx.fillStyle='#ffe9b24d'
    ctx.fill(paths.light[j])
  }
}
function printedMaple(site,plan,paths,colors,air){
  const sheet=site.print??=maplePrint(plan,site.size)
  if(!sheet)return false
  const {page,ctx,scale,bands}=sheet
  for(let j=0;j<3;j++){
    const band=bands[j]
    const ink=colors[j]
    if(ink===band.ink)continue
    const {offset,width,x,y}=band
    if(band.ink){
      ctx.resetTransform()
      ctx.clearRect(offset,0,width,page.height)
    }
    band.ink=ink
    ctx.setTransform(scale,0,0,scale,offset-x*scale,-y*scale)
    inkMapleLayer(ctx,paths,ink,j)
  }
  const age=t-site.mature
  if(age<.27)c.save()
  if(age<.13)c.globalAlpha*=step(0,.13,age)
  for(let j=0;j<3;j++){
    const {offset,width,height,x,y}=bands[j]
    if(j)c.transform(1,0,.016*air,1,0,0)
    c.drawImage(page,offset,0,width,height,x,y,width/scale,height/scale)
  }
  if(age>=.27)return true
  c.restore()
  c.globalAlpha*=step(.27,.12,age)
  return false
}
function broadleaf(x,y,size,tag,colors,age=1,site=null){
  const progress=age>=1?1:extension(age,tag,6)
  const plan=maplePlan(tag)
  const paths=maplePaths(plan,progress)
  const air=breeze(port+x/.29,y-55,.19)
  place(x,y,size,.043*air+.011*cos(t*1.73+tag),()=>{
    if(site&&progress>=1&&printedMaple(site,plan,paths,colors,air))return
    for(let j=0;j<3;j++){
      if(j)c.transform(1,0,.016*air,1,0,0)
      inkMapleLayer(c,paths,colors[j],j)
    }
  })
}
function mapleFall(x,y,size,tag,first,last,light,amount){
  if(!amount||t<first||t>last+5)return
  const plan=maplePlan(tag)
  for(let j=0;j<3;j++){
    const id=713+tag*107+j*1419
    const when=first+habit(id)*(last-first)
    const age=t-when
    const life=2.07+habit(id+1)*2.71
    if(age<=0||age>=life||last<=first)continue
    const u=age/life
    const leaf=plan.crowns[floor(habit(id+2)*plan.crowns.length)]
    const air=breeze(port+x/.29,y-55,.19,when)
    const angle=.043*air+.011*cos(when*1.73+tag)
    const bx=leaf.px+.016*air*leaf.depth*leaf.py
    const sx=x+size*(bx*cos(angle)-leaf.py*sin(angle))
    const sy=y+size*(leaf.py*cos(angle)+bx*sin(angle))
    const phase=habit(id+3)*TAU
    const flutter=sin(6.81*age+phase)
    const wind=airAt(port+sx/.29,sy,0,when)
    const dx=age*(8.42+34*wind)+7.6*(cos(4.23*age+phase)-cos(phase))
    const py=lerp(sy,y+3,u*(1.43-.43*u))+10.3*u*(1-u)*flutter
    const alpha=amount*during(0,.13,.79,1,u)
    oval(light+alphaHex(alpha),sx+dx,py,2.47*size,(.46+1.08*abs(flutter))*size,.61*flutter-.1)
  }
}

function bankOrchard(){
  const trees=[]
  field(126,4510,i=>{
    const x=rand(-450,1227)
    const north=peak(x,201,127)+peak(x,783,173)
    const v=rand(.61,1.24)
    const birth=rand(448,469)
    const mature=birth+12.3+4.1*v
    const yard=step(.32,.84,noise(x/124,19))
    const cutAt=491+yard*8.73+rand(0,4.41)
    const duration=rand(1.34,2.44)
    const size=rand(.37,1.12)*(.6+.4*north)
    const grove=peak(x,176,97)+peak(x,827,121)
    const clear=habit(319*i+74)>.893+.092*grove
    const lost=clear?cutAt+duration+3:509+yard*6.34+grove*6
    const gone=clear?cutAt+duration+9:527+grove*9+yard*4
    trees.push({i,x,birth,mature,yard,cutAt,duration,size,clear,lost,gone})
  })
  const shore=rim(x=>-14*noise(x/31,55)-7*noise(x/69,14),-521,1261)
  const shelf=outline([...shore,1266,9,-533,9],true)
  return {trees,shelf}
}
function maples(){
  const {stone,hill,haze,horizon:h,night}=bay
  if(playhead>547)return
  const autumn=during(462,480,484,500)
  const mass=step(450,473)
  const light=mixInk('#8b984f','#ef8236',autumn)
  const bark=mixInk(stone,'#253f39',.47),green=mixInk('#4d6d42',stone,.69*night)
  const red=['#bf8030','#974733'].map(ink=>mixInk(mixInk(green,ink,autumn),hill,.32))
  const gold=[0,1,2,3].map(j=>mixInk(mixInk(light,haze,j*.096),stone,.83*night))
  const fog=mixInk(stone,haze,.55)
  const center=.29*(bay.left-port)+600,reach=600/(1+.29*(bay.zoom-1))
  const {trees,shelf}=orchard??=bankOrchard()
  for(const site of trees){
    const {i,x,birth,mature,yard,cutAt,duration,size,clear,lost,gone}=site
    if(playhead>=gone||playhead<birth||abs(x-center)>reach+size*98)continue
    const grown=ramp(birth,mature)
    if(grown<.01)continue
    const y=h-7,treeHeight=102*size
    const smoke=step(498+7*yard,522+6*yard)
    const hidden=step(lost,gone)
    const gloss=max(.66*smoke,.25*night+.29*step(.71,0,grown))
    const leaves=[mixInk(bark,fog,gloss),mixInk(red[i%3?1:0],fog,gloss),mixInk(gold[i%4],fog,gloss)]
    const draw=()=>broadleaf(x,y,size,i,leaves,grown,site)
    if(autumn>.01&&size>.48)mapleFall(x,y,size,i,max(472,mature),min(491,cutAt),light,autumn)
    const opacity=(1-hidden)*step(0,.17,grown)
    if(clear){
      const dir=x<284||x>731?-1:1
      fade(opacity,()=>windthrow(x,y,treeHeight,0,treeHeight*.067,dir,cutAt,duration,i,leaves[0],draw))
    }else if(opacity>=1)draw()
    else fade(opacity,draw)
  }
  fade(mass*step(546,517),()=>{
    c.translate(0,h-4)
    c.scale(1,mass)
    shape(mixInk(stone,'#343f3a',.52),shelf)
  })
}

// A fixed building site. The framing crew works above the completed
// courses. The scaffolding comes down after the roof has been laid.
function erect(x,y,width,height,start,span,id,draw,tall=false,remaining=1){
  if(playhead<=start)return
  const f=min(remaining,ramp(start,start+span))
  place(x,y,1,0,()=>{
    if(f>=1){draw();return}
    const n=tall?5:3
    const bayWidth=(width+8)/n
    const left=-width*.5-4
    const pitch=tall?12:8
    const color=mixInk(bay.shadow,bay.hill,.27)
    const light=mixInk('#f2b46d',bay.stone,.34*bay.night)
    // A scaffold leads the wall by a floor. Stagger the courses, but
    // keep every finished window and storey at its final coordinate.
    const wall=height*ramp(.058,.91,f)
    const frame=(height+3)*min(1,f*1.17)
    const low=max(0,wall-pitch*(tall?2.27:1.94))+
      2.9*pitch*step(.81,.984,f)
    const finish=step(.85,.982,f)
    if(f>.058){
      const roof=wall+finish*21
      const outline=[left-81,10,left-81,-roof]
      const reach=sin(PI*ramp(.058,.91,f))*pitch
      for(let i=0;i<n;i++){
        const level=-roof+reach*(.62-habit(841*id+71*i))
        outline.push(left+i*bayWidth,level,left+(i+1)*bayWidth,level)
      }
      outline.push(-left+81,-roof,-left+81,10)
      if(finish>=1)draw()
      else fade(step(.058,.102,f),()=>clip(outline,draw))
    }
    const work=step(.001,.046,f)*step(.992,.853,f)
    if(work<.003||low>=frame)return
    fade(work,()=>{
      const high=frame-low
      const posts=new Path2D()
      for(let i=0;i<=n;i++){
        const xx=left+i*bayWidth
        const cap=frame-min(high*.38,3*habit(601*id+i))
        posts.moveTo(xx,-low)
        posts.lineTo(xx,-cap)
      }
      line(color,tall?1.49:1.16,posts)
      // Boards slide into place across the uprights. Leading edges
      // and braces cannot appear or be removed in a single frame.
      const first=max(0,floor(low/pitch)-1)
      for(let j=first;j<frame/pitch;j++){
        const level=j*pitch
        const progress=step(0,pitch*.41,frame-level)*step(pitch*.4,-.39,low-level)
        if(progress<.003)continue
        const beam=new Path2D()
        for(let i=0;i<n;i++){
          const a=left+bayWidth*i
          const b=min(progress*n-i,1)
          if(b<=0)break
          const dy=min(frame-level,pitch)
          const sign=(i+j)%2
          beam.moveTo(a,-level-sign*dy)
          beam.lineTo(a+bayWidth*b,-level-(sign?1-b:b)*dy)
        }
        line(color+alphaHex(progress),1.32,[left,-level,left+bayWidth*n*progress,-level])
        line(light+alphaHex(.67*progress),.87,beam)
      }
      const beamY=-min(frame,wall+pitch)
      line(light,tall?1.82:1.19,[left-1,beamY,1-left,beamY])
      for(let j=0;j<(tall?3:2);j++){
        const q=t*.67+j*2.71+id
        const xx=cos(q)*width*.39
        figure(xx,beamY,tall?.162:.113,color,id+j,true,-sin(q))
      }
    })
  })
}
// The brickwork and joinery stay on the same plot through construction
// and clearance. Reuse the paths while the light changes on them.
const portHouses=[]
function portHouse(w,h,tag,row){
  const id=tag+row*48
  if(portHouses[id])return portHouses[id]
  const span=w*(.29+.062*habit(73*id+4))
  const eave=-h*(.65+.105*habit(977*id))
  const center=-w*.086
  const x0=center-span,x1=center+span
  const side=outline([x1,1,x1,eave,w*.51,eave-3,w*.51,1],true)
  const tiles=outline([center,-h,w*.17,-h+1,w*.53,eave-3,x1,eave],true)
  const flush=new Path2D(),trim=new Path2D(),shade=new Path2D(),openings=new Path2D(),glass=new Path2D()
  const stroke=(path,x,y,b,d)=>{path.moveTo(x,y);path.lineTo(b,d)}
  const half=[x0,0,x0,eave]
  const style=habit(314*id+11)
  const steps=style<.22?1:style>.7?3:4
  if(steps===1)half.push(center,-h)
  else for(let k=0;k<steps;k++){
    const xx=lerp(x0,center,k/steps),yy=lerp(eave,-h,(k+1)/steps)
    half.push(xx,yy,xx+span/steps,yy)
  }
  const gable=[...half,...reversePoints(half.map((v,j)=>j%2?v:2*center-v))]
  const face=outline(gable,true)
  const cap=outline(gable.slice(2,-2))
  const courses=abs(eave)<44?2:3
  const cols=span<14?2:3
  const doorway=cols===2||tag%5===3?tag%cols:1
  const dy=-eave/courses,dx=2*span/cols,pw=dx*.49,ph=dy*.55
  const blind=tag%4===2
  for(let i=0;i<courses;i++){
    const yy=eave+i*dy
    stroke(trim,x0+.15,yy,x1-.18,yy)
    shade.rect(x0,yy+.6,2*span,1.32)
    for(let j=0;j<cols;j++){
      const xx=x0+(j+.5)*dx
      const top=yy+.196*dy
      if(i===courses-1&&j===doorway){
        openings.rect(xx-.61*pw,top-.075*dy,1.22*pw,.89*dy)
        stroke(trim,xx-.61*pw,top+.12*dy,xx+.61*pw,top+.12*dy)
        flush.rect(xx-.86*pw,-1,1.72*pw,1.2)
        continue
      }
      openings.rect(xx-pw*.5,top,pw,ph)
      if((j+tag+i)%3===1)glass.rect(xx-pw*.47,top+.27,pw*.95,ph*.47)
      if(blind&&j===1&&i===0)shade.rect(xx+pw*.54,top,pw*.37,ph)
      if(pw>4.8)stroke(trim,xx,top,xx,top+ph)
      stroke(trim,xx-.57*pw,top+.44*ph,xx+.57*pw,top+.44*ph)
      if(i===0)flush.rect(xx-pw*.65,top+ph,1.3*pw,.88)
    }
  }
  for(let i=0;i<courses;i++){
    const top=eave+i*dy+.16*dy
    shade.rect(x1+(w*.51-x1)*.31,top,w*.061,ph)
  }
  const lintel=lerp(eave,-h,.4)
  if(tag%3===1){
    flush.rect(center-.54*pw,lintel-.23*ph,1.08*pw,.78*ph)
    openings.rect(center-.39*pw,lintel-.18*ph,pw*.78,.69*ph)
    shade.rect(center-1,-h-1,2,3.1)
  }else{
    spot(flush,center,lintel,w*.052)
    spot(openings,center,lintel,w*.032)
  }
  const chimney=outline([w*.263,-h-3,w*.349,-h-3,w*.349,-h*.78,w*.263,-h*.88],true)
  flush.rect(w*.25,-h-3.5,w*.111,1.17)
  shade.rect(x0,eave,.91,-eave)
  return portHouses[id]={face,side,tiles,chimney,cap,openings,glass,trim,shade,flush}
}
function steppedHouse(w,h,tag,row){
  const {hill,stone,shadow,night}=bay
  const p=portHouse(w,h,tag,row)
  const depth=1-row*.57
  const tone=['#c97445','#eeac73','#9a523e','#d59156','#e2c095','#884535'][tag%6]
  const ink=mixInk(shadow,'#3e2932',.57*(1-night))
  const wall=mixInk(tone,stone,depth*.35+.59*night)
  const white=mixInk('#ffe3a1',hill,.26+night*.48)
  const roof=mixInk(tag%3?'#9f3d26':'#654347',stone,.38*depth+.51*night)
  shape(mixInk(wall,ink,.5),p.side)
  shape(roof,p.tiles)
  shape(ink,p.chimney)
  shape(wall,p.face)
  shape(ink+'64',p.shade)
  shape(white,p.flush)
  shape(ink,p.openings)
  shape(white+alphaHex(.14+.12*sin(t*.48+tag*2)),p.glass)
  line(white+'bc',.81,p.trim)
  line(white,1.3,p.cap)
}
function dutchWindmill(x,y,size){
  const {night,haze,hill,stone,shadow}=bay
  const warm=mixInk('#fff1bd',hill,night+.12)
  const brown=mixInk('#874835',shadow,.6*night)
  const oak=mixInk('#462638',shadow,night)
  const offset=size<.8?-1.47:0
  const clock=t-offset
  const rise=step(493,501,clock)
  if(rise<=0)return
  const retirement=step(525.74,532,clock)
  if(retirement>=1)return
  place(x,y,size,0,()=>{
    erect(0,0,86,146,493+offset,9,3,()=>{
      shape(oak,[-51,1,-24,-89,16,-89,48,1])
      shape(wash(-112,1,warm,'#cc8851',brown),[-41,0,-25,-77,-12,-116,23,-116,31,-59,45,0])
      shape(brown,[-18,-114,7,-82,18,0,41,0,26,-102,18,-119])
      for(let i=0;i<5;i++)line(oak+'71',2,[-38+2*i,-12-i*13,31,-12-i*13])
      box(oak,-8,-29,13,28)
      for(const i of [-1,1])box(oak,16*i-4,-59,7,13)
      shape(oak,[-36,-71,-43,-115,-26,-138,22,-135,42,-115,37,-75])
      shape(brown,[-36,-71,-36,-117,8,-116,11,-72])
      shape(oak,[-45,-112,-14,-144,16,-144,46,-113])
      line(warm,2.4,[-44,-112,-14,-144,18,-144])
      box(shadow,-49,-73,96,6)
      for(let j=-5;j<6;j++)line(oak,2,[j*9,-73,j*9,-84])
      line(warm,1.4,[-48,-83,49,-83])
      line(oak,5,[38,-111,102,0])
      line(oak,2,[59,-64,24,-107,45,-27])
      shape(oak+'58',[-41,-67,43,-67,49,-56,-34,-61])
      for(let i=0;i<4;i++){
        const y=-118-i*6.3
        line(brown,1.12,[-38+5.8*i,y,33-5*i,y])
      }
      line(warm+'96',1.49,[-31,-71,-41,-3])
    },false,1-retirement)
    // Hoist two complete stocks, one after the other. The sails
    // are dressed in canvas while the brake holds the wheel still.
    const spinFrom=505.81,brakeAt=519.78
    const running=coasting(clock-spinFrom,1.76)-coasting(clock-brakeAt,2.09)
    const breeze=sin(.91*running+x*.013)
    const rotation=.39+(.841+.119*size)*running+.17*breeze
    const hub=during(500.09,501.81,524.77,527,clock)
    if(hub>.002)fade(hub,()=>{
      oval(oak,-8,-105,9.1)
      oval(brown,-8,-105,6.3)
    })
    for(let j=0;j<2;j++){
      const raise=500.39+j*1.61
      const dismantle=522.42+(1-j)*1.41
      const lift=during(raise,raise+1.79,dismantle,dismantle+1.74,clock)
      if(!lift)continue
      const orient=rotation+PI/2*j
      const flat=PI*.5+PI*Math.round((orient-PI*.5)/PI)
      const height=-10-95*step(0,.81,lift)
      const angle=lerp(flat,orient,step(.32,.99,lift))
      fade(step(0,.27,lift),()=>{
        if(lift<1){
          const rig=step(1,.87,lift)
          line(oak+alphaHex(rig),1.39,[-7,-131,-25,height,-8,height,8,height,-7,-131])
        }
        for(let side=0;side<2;side++)place(-8,height,1,angle+side*PI,()=>{
          const k=j*2+side
          line(oak,4.06,[0,4,0,-94])
          line(oak,1.4,[-18,-17,-18,-94,1,-94])
          const wind=.74*sin(t*2.12+k)+.44*sin(t*2.86+k*.49)
          const q=during(503.16+k*.36,504.76+k*.32,521.21+.19*k,522.28+.11*k,clock)
          for(let v=17;v<94;v+=6.13)line(oak,1.08,[1,-v,-19,-v])
          if(q<=.002)return
          const edge=-1-16*q
          const cloth=new Path2D()
          cloth.moveTo(-1,-17)
          cloth.lineTo(edge,-17.31)
          cloth.quadraticCurveTo(edge-1.41+wind,-49,edge-.36,-94)
          cloth.lineTo(-1,-94)
          cloth.closePath()
          shape(warm,cloth)
          line('#ae704674',.95,[edge+.71,-19,edge+wind,-63,edge+.56,-93])
          for(let i=0;i<4;i++){
            const y=-29-i*18.47
            line('#83513766',.87,[edge-.37,y,-9,y-.91,-1,y])
          }
        })
      })
    }
    if(hub>.003)fade(hub,()=>{
      oval(oak,-8,-105,6.91)
      oval('#cb8852',-8,-105,3.1)
      oval(oak,-7,-105,1.34)
    })
  })
}
function townscape(){
  const {shadow,haze,hill,stone}=bay
  if(playhead>521)highDistrict()
  // The cornice row and its own street grade are independent of the tide.
  if(playhead<554){
    const center=.29*(bay.left-port)+600
    for(let row=0;row<2;row++)field(39,11733+32*row,i=>{
      const x=-277+i*44+rand(-7,6)
      if(abs(x-center)>679)return
      const tag=i+row*7
      const y=376+row*12
      const start=491+rand(0,11)+row*4+7*peak(x,300,146)
      const w=rand(35,64),h=rand(42,86)+13-row*14
      const length=rand(4,12)
      // The warehouses in front conceal the lower floors first.
      // Redevelopment works through individual plots along the street.
      const end=539.78+habit(17*tag+63*row)*13.96
      const takeDown=step(end-4.6,end)
      if(takeDown>=1)return
      erect(x,y,w,h+5,start,length,tag,()=>steppedHouse(w,h,tag,row),false,1-takeDown)
      if(playhead>start+length&&tag%5===1)fade(.66*step(526,519)*step(start+length,start+length+1.97),()=>plume(x+w*.31,y-h,74,'#f2e1bb'))
    })
    dutchWindmill(764,383,.98)
    dutchWindmill(71,385,.61)
  }
  if(playhead>503)steeple()
  if(playhead>512)warehouses()
  if(playhead>536)riverWalk()
  const dusk=step(528,576)
  if(dusk>.001)fade(dusk,()=>{
    const g=wash(187,393,'#d7a4a100','#935f8131','#382f5b75')
    box(g,-60,187,1380,206)
    glow(693,324,292,127,'#f99160',.38)
    glow(689,341,98,81,'#ffb265',.38)
  })
}


// The riverfront grows by individual slips. Planks extend from a finished
// row of pilings. The nearest decks are higher than the moving water.
// Build the access walk out from the bank before turning along the
// river. Each new support is lowered off the last finished bay.
function approach(y,progress,dark,top){
  if(progress<=0)return
  const bank=381-y, reach=-17-bank
  const length=31
  for(let j=0;j<3;j++){
    const gain=step(j+.09,j+1,3*progress)
    if(!gain)break
    const v=j/3,end=(j+gain)/3
    const here=length*(v-1),start=bank+v*reach
    const px=length*(end-1),py=bank+end*reach
    const post=step(j+.52,j+1,3*progress)
    const cut=lerp(10,17,(j+1)/3)
    if(post>0)line(dark,2.52,[here+length/3,start+reach/3-1,here+length/3,start+reach/3+post*cut])
    shape(dark,[here-.5,start,px,py,px,py+3,here-.5,start+3])
    shape(top,[here-5,start-1.29,here+5,start-1.29,px+5,py,px-5,py])
    line(dark,1.19,[here-5,start,px-5,py])
  }
}
function jetty(x,y,w,start,duration,id){
  const {night,stone,shadow,horizon}=bay
  const up=ramp(start,start+duration)
  if(!up)return
  const dark=mixInk('#462c35',shadow,night)
  const top=mixInk('#da9956',stone,night*.73)
  const n=Math.ceil(w/17),pierW=w/n
  const K=1-2*(id%2)
  const convert=558.3+2.05*id
  const close=step(convert,convert+6)
  const keep=id===1||id===5
  const work=keep?up:min(up,1-close)
  const cargo=1-step(convert-3,convert+1.1)
  const pace=.73/n
  const tide=(horizon-391)*.75
  place(x,y,K,0,()=>{
    approach(y,step(0,.19,work),dark,top)
    let cap=0
    // The pile is tipped upright, driven down and braced. Its broken
    // reflection shortens under the completed boards. At retirement
    // cut it off above the tide, leaving old moorings in the water.
    for(let j=0;j<=n;j++){
      const at=.178+pace*j
      const driving=ramp(at-.079,at+.017,up)
      if(!driving)break
      const xx=j*pierW
      const base=tide+.56*sin(t*2.63+id+j*.73)
      const old=step(at+.032,at-.029,work)*close
      const enter=step(0,.66,driving), set=step(.59,1,driving)
      const bury=old*(18+1.62*sin(j*4.1))
      const toe=lerp(-16,2+base,enter)
      const head=lerp(-21,-29,enter)+7*set+bury
      const footX=xx-(1-enter)*(j===0?6:pierW*.78)
      const headX=xx-(1-enter)*(j===0?17:pierW*1.57)
      const strength=step(0,.28,driving)
      if(enter>.75){
        const wet=step(.75,1,enter)
        oval(shadow+alphaHex(.46*wet),xx,1+base,7.8,1.24)
        const s=sin(t*2.21+j+id)
        line(dark+alphaHex(.43*wet),2.39,[xx,2+base,xx+.93*s,5+base,xx-1.18*s,8+base])
        line(dark+alphaHex(.19*wet*(1-old)),1.62,[xx-1.18*s,10,xx+2.34*s,19+2*s])
      }
      line(strength===1?dark:dark+alphaHex(strength),3.41,[footX,toe,headX,head])
      line(top+alphaHex(.64*strength),.91,[footX-1,toe-.36,headX-1,head])
      const ripple=ramp(at-.035,at+.046,up)
      if(ripple>0&&ripple<1)ring('#ffedc2'+alphaHex(.8*sin(PI*ripple)),.84,xx,base+.9,3.3+ripple*12,1+ripple*1.4)
      if(j===0)continue
      const brace=step(at-.009,at+.027,work)
      if(brace>0)line(dark,1.86,[xx-pierW,-1+base,xx-pierW*(1-brace),-1+base-brace*15])
      const plank=step(at+.012,at+.012+pace,work)
      if(plank>0)cap=xx-(1-plank)*pierW
    }
    if(cap<=0)return
    oval(shadow+'4c',cap*.5,.21+tide,cap*.51,2.21)
    box(dark,0,-18,cap,5.05)
    box(top,0,-18,cap,1.94)
    line(top+'76',.61,[0,-14,cap,-14])
    if(up>.59&&cargo>0)field(7,3205*id+51,j=>{
      const px=rand(3,w*.63),h=rand(5,14),len=h*1.26
      const present=step(.59+j*.031,.67+j*.031,up)*step(j*.099,j*.099+.18,cargo)*step(0,10,cap-px-len)
      if(!present)return
      fade(present,()=>{
        box(j%2?'#844334':dark,px,-18-h,len,h)
        line(top,.86,[px,-18-h,px+len,-18])
        line(top,.68,[px,-18,px+len,-18-h])
        shape(shadow+'5a',[px+len,-18,px+len,-18-h,px+len+2,-20-h,px+len+2,-19])
      })
    })
    if(keep&&close>0){
      const u=step(.11,.96,close)
      for(let j=0;j<=n;j++){
        const lift=step(0,.94,n*u*1.19-j)
        if(lift>0)line(dark,1,[j*pierW,-18,j*pierW,-18-7*lift])
      }
      const length=cap*step(.19,1,u)
      if(length>0)line(dark,1,[0,-25,length,-25])
    }
    // Each person keeps a route on the built portion, never riding
    // the moving tip of the planks as a new section is added.
    for(let j=0;j<5;j++){
      const reach=24+25*j
      const crowd=step(reach-6,reach+3,cap)*(keep&&j<3?1:cargo)
      if(crowd<.003)break
      const phase=(t-start)*(19.8+3.61*sin(id+j))/reach+j*3.87+id*2
      const px=reach*(.51+.456*sin(phase))
      const facing=cos(phase)
      fade(crowd,()=>figure(px,-18,.203+.038*cos(j),j%2?shadow:'#703835',j,true,facing,j%3===1&&!keep?'#9a5c35':0))
    }
  },1)
}
const piers=[
  [-61,414,94,503,11],[338,411,161,495,18],[412,403,95,507,9],
  [719,407,86,491,18],[781,418,174,500,13],[1151,407,87,505,11]
]
// Construction spreads locally from the landward end of each wharf.
// Once the stretches meet the connected quay uses a single set of paths.
let waterfront
function buildQuay(){
  const timber=new Path2D(),rim=new Path2D(),ties=new Path2D()
  const blocks=[]
  for(let j=0;j<34;j++){
    const x=j*46-166
    let start=Infinity,dir=1
    for(let k=0;k<piers.length;k++){
      const [anchor,,,year]=piers[k]
      const offset=x+23-(anchor+(k%2?31:-31))
      const arrival=year+1.12+abs(offset)*.046
      if(arrival<start){start=arrival;dir=offset<0?-1:1}
    }
    const supports=new Path2D(),rail=new Path2D(),bands=new Path2D()
    supports.rect(x-.18,384,46.36,9.21)
    rail.rect(x-.18,382,46.36,2.89)
    for(let v=0;v<3;v++){
      const px=x+v*46/3
      supports.rect(px,387,3.44,9.88+.7*sin(j+v))
      bands.rect(px+.56,385,1.21,8.91)
      if(v||j%3)continue
      supports.rect(px-1.54,378.9,4,4.93)
      rail.rect(px-2,378.3,4.91,1.39)
    }
    bands.rect(x,389.72,46,.86)
    timber.addPath(supports)
    rim.addPath(rail)
    ties.addPath(bands)
    blocks.push({x,dir,start,supports,rail,bands})
  }
  return {timber,rim,ties,blocks,end:max(...blocks.map(q=>q.start))+3.14}
}
function wharves(){
  if(playhead<491)return
  const {shadow,night,stone}=bay
  if(!waterfront)waterfront=buildQuay()
  const {timber,rim,ties,blocks,end}=waterfront
  const under=mixInk(shadow,'#6b4338',.53*(1-night))
  const light=mixInk('#d3975b',stone,.52+night*.51)
  const bright=light+'76'
  if(playhead>=end){
    shape(under,timber)
    shape(light,rim)
    shape(bright,ties)
  }else for(const {x,dir,start,supports,rail,bands} of blocks){
    const f=ramp(start,start+3.14)
    if(!f)continue
    if(f===1){
      shape(under,supports)
      shape(light,rail)
      shape(bright,bands)
    }else{
      const sign=dir>0?1:-1
      const reach=step(.06,1,f)*51
      const xx=x+23-sign*25
      if(reach>0)clip([xx,376,xx+sign*reach,376,xx+sign*reach,402,xx,402],()=>{
        shape(under,supports)
        shape(light,rail)
        shape(bright,bands)
      })
      const feet=xx+sign*(reach-1)
      fade(during(0,.17,.75,1,f),()=>{
        figure(feet,382,.192,shadow,start,true,sign)
        line(under,2.94,[feet+sign*3,382,feet+sign*3,396])
      })
    }
  }
  for(let j=0;j<piers.length;j++)jetty(...piers[j],j)
  if(playhead>531)riverLights()
}
function harbor(){
  depth(.82,()=>{
    const boats=[]
    estuary(boats)
    if(playhead>484&&playhead<580)oldFleet(boats)
    if(playhead>518)steamEra(boats)
    if(playhead>551)modernBoats(boats)
    // Vessels in the channel between the towers pass in front of
    // the Manhattan footing, behind the Brooklyn one.
    function bridge(start,end){
      if(playhead<=523)return
      c.save()
      c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0)
      depth(.29,()=>brooklyn(start,end),port)
      c.restore()
    }
    bridge(0,2)
    let close=false
    for(const [level,draw] of boats.sort(([a],[b])=>a-b)){
      if(!close&&level>446){
        bridge(2,3)
        close=true
      }
      draw()
    }
    if(!close)bridge(2,3)
  },port)
}

// Aircraft are tiny against the sky. The older trails advect downwind,
// long after the strobes at the tips of the wings have moved ahead.
function approachFlight(y0,speed,n,elapsed){
  const phase=.47*elapsed+n
  const wave=.17*elapsed+n
  const travel=-.061*elapsed+.014/.47*(sin(phase)-sin(n))
  const y=y0+speed*travel+9*sin(wave)
  const dy=speed*(-.061+.014*cos(phase))+1.53*cos(wave)
  return [y,atan2(dy,speed)]
}
function skyTraffic(){
  for(const [n,[start,x0,y0,s,v]] of [[555,1321,72,-.23,-82],[574,-157,96,.38,77]].entries()){
    if(playhead<start)continue
    const elapsed=playhead-start,x=x0+v*elapsed
    if(x< -611||x>1837)continue
    const speed=abs(v),size=abs(s),sign=Math.sign(v)
    const [y,pitch]=approachFlight(y0,speed,n,elapsed)
    for(let i=0;i<73;i++){
      const age=i*.086
      if(age>elapsed)break
      // Evaluate the wing at the instant each parcel left the engine.
      // Young trails stay separate, then drift together on the wind.
      const [level,inclination]=approachFlight(y0,speed,n,elapsed-age)
      const angle=inclination*sign
      const alpha=.046*during(.071,.58,3.4,6.24,age)
      if(alpha<.002)continue
      const drift=sin(.88*t+i*.046+n)*age*.54
      const anchor=x-age*v+2.7*age
      const tail=13.7*size*exp(-age*.26)
      const dx=cos(angle),dy=sin(angle)
      const tint='#ffe5bc'+alphaHex(alpha)
      for(let side=-1;side<=1;side+=2){
        const xx=anchor-18*s*dx-side*tail*dy
        const yy=level-18*s*dy+side*tail*dx+drift
        oval(tint,xx,yy,7.8+age*3.1,.28+age*.67,angle)
      }
    }
    place(x,y,s,pitch*sign,()=>{
      shape('#313452',[-18,-5,-31,-23,-20,-23,7,-5])
      box('#242b47',-18,-17,14,5)
      shape('#28304c',[-62,-23,-49,-22,-39,-6,36,-5,47,-4,55,0,53,2,40,6,-45,5])
      line('#ffd4a5',2,[-33,4,42,4])
      shape('#b2c2cb',[-9,0,4,0,-28,32,-37,31])
      line('#edc985',1.12,[-37,31,-9,0])
      box('#252942',-18,12,15,6)
      oval('#e1c995',-4,15,1.33,2.53)
      oval('#f9e69c',52,0,3)
      oval('#ff5436',-30,29,2.74)
      const strobe=peak(loop(t*.93),.56,.061)
      glow(-32,29,19,18,'#ffe3a5',strobe*.93)
      glow(49,1,23,19,'#ffd38b',.62)
    },size)
  }
}

// Newer landings, an elevated roadway, a strip of trees and apartments
// each have a different rhythm. The shore keeps several older piers.
const lanterns=[
  [33,394,13,88,'#ffae58'],[146,398,11,114,'#ffbf76'],
  [268,391,17,131,'#ffb57d'],[386,391,9,74,'#f89f61'],
  [527,393,8,71,'#ffaf68'],[774,391,9,74,'#ffc665'],
  [998,396,6,59,'#ff9e59'],[1158,393,11,119,'#ffa452']
]
function riverWalk(){
  const {night,shadow,stone}=bay
  const street=step(536,556)
  const highway=step(557,563)
  const lights=step(538,551)
  const trees=step(547,580)
  const asphalt=mixInk('#73414a',shadow,night)
  const warmer=mixInk('#ee9259','#f5985d',night)
  if(highway>0){
    for(let k=0;k<33*highway;k++){
      const x=(k*39)-22,u=step(k,k+1,33*highway)
      line('#181735',5,[x,386,x,386-21*u])
      line('#594452',5,[x+3,386,x+3,386-21*u])
    }
    const span=1260*highway
    box(asphalt,-6,357,span,8.6)
    box('#0e1833',-9,365.7,span,2.6)
    line(warmer,1.3,[-5,358,span-7,358])
    for(const side of [-1,1]){
      const lineY=side<0?356:360
      for(let j=0;j<33;j++){
        const x=loop(j*39+16*sin(14*j)+t*side*116,1289)-58
        if(x>span-17)continue
        const shade=['#494969','#825042','#232241','#bb7354','#303256'][j%5]
        const color=side<0?'#f6e9cb':'#ff5731'
        shape(shade,[x,lineY,x+4,lineY-4,x+10,lineY-4,x+15,lineY,x+15,lineY+2,x,lineY+2])
        oval(color,x+7+7*side,lineY,2.15,1.15)
        oval(color+'87',x+7,lineY,6,.81)
        if(j%3===0)glow(x+7,lineY,12,5,color,.59)
      }
    }
  }
  // Gaps frame the older facades and the new landings.
  if(trees>0)field(73,8611,i=>{
    const x=rand(-37,1231)
    const h=rand(.23,.75),age=ramp(rand(547,575),584)
    const ink=pick(['#19303a','#151f39','#212743'])
    if(age>.001&&abs(x-313)>99&&abs(x-780)>57)
      broadleaf(x,387,h,i,[ink,mixInk(ink,'#635043',.58),mixInk(ink,'#758046',.53)],age)
  })
  for(let j=0;j<lanterns.length;j++){
    const [x,,,height,col]=lanterns[j]
    const u=step(0,.23,street-j*.035)
    if(!u)continue
    line(asphalt,2.2,[x,389,x,390-26*u])
    line(warmer,.91,[x,380,x,390-26*u])
    glow(x,390-26*u,23,17,col,lights*.36)
    glow(x,390-26*u,9,7,col,lights*.67)
    oval('#ffe9b5',x,390-26*u,1.6,1.64)
    if(j===2){
      const y=380+2*sin(j)
      glow(x-25,y,37,13,col,lights*.48)
      line(col,2,[x-45,y,x-23,y])
    }
  }
  if(playhead>562)for(const [j,x] of [148,1131].entries()){
    const width=[107,96][j]
    erect(x,388,width,56,562+j*2,7,420+j,()=>{
      const w=width*.5
      box('#152343',-w,-24,width,24)
      for(let k=-w+6;k<w-3;k+=9){
        box(k%3?'#db8957':'#82475a',k,-19,6.7,15)
        line(shadow,1.4,[k,-8,k+8,-8])
        oval(shadow,k+3,-6,2,4)
      }
      if(j===1){
        shape('#5c4e5d',[-w-2,-23,-w+9,-36,w-25,-36,w+5,-23])
        box(shadow,w-28,-44,7,17)
        line('#e8ab75',1.2,[-w-1,-24,-w+9,-36,w-26,-36])
      }
      else for(let k=-1;k<=1;k++){
        const a=k*w/1.5
        line('#57688b',2.6,[a,-23,a,-43-6*cos(k)])
        shape(wash(-46,-24,'#da8b6a','#63738b','#283d5b'),[a-.25*w,-22,a,-43-6*cos(k),a+.25*w,-22])
        line('#ffd68f',1.2,[a-.25*w,-22,a,-43-6*cos(k),a+.25*w,-22])
      }
      line('#dc8456',3,[-w,-22,w,-22])
    })
  }
}
function riverLights(){
  const q=step(533,574)
  if(q>.003){
    for(const [j,[x,y,w,len,tint]] of lanterns.entries()){
      const lit=step(.013+habit(63*j)*.43,.9,q)
      if(!lit)continue
      const motion=4*sin(t*.73+j*2)
      glow(x,y+len*.31,w*1.92,len*.59,tint,.16*lit)
      shimmer(x+motion,y,w*.91,len,tint,lit*.51,419*j+778,37)
      shimmer(x-4,y+2,w*.47,len*.72,'#fff4c6',.33*lit,17*j+13,19)
    }
  }
}
