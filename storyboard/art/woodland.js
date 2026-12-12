// Growth is measured along wood, not across the picture of the tree.
// The leader puts on successive flushes. Their rates vary continuously,
// and the endpoints of a flush never move back down the stem.
function extension(q,id,count=8){
  const u=limit(q)
  const a=TAU*count,p=(id*2.37)%TAU
  return u+(.47*(sin(a*u+p)-sin(p))+.13*(sin(2*a*u+p)-sin(p)))/a
}
// A growing tip curls out of the previous bud. Reach and opening have
// separate clocks. No blade can appear in front of the tip of its twig.
function strapBlade(p,x,y,angle,len,width,curl,open=1,drop=0){
  const h=len*step(0,.84,open)
  if(h<.018)return
  const a=angle*step(.11,1,open)+drop
  const dx=sin(a)*h,dy=-cos(a)*h
  const bend=h*(.41+.29*curl)*step(.16,.93,open)
  const side=width*step(.13,.88,open)
  const tipX=x+dx,tipY=y+dy+abs(sin(a))*bend
  p.moveTo(x,y)
  p.quadraticCurveTo(x+.47*dx-side,y+.39*dy-.29*h,tipX,tipY)
  p.quadraticCurveTo(x+.43*dx+side,y+.38*dy-.37*h,x,y)
}
// Seeds describe lengths, side shoots and natural gaps. Keeping each
// branch's address makes its scars line up when it loses its crown.
const canopyPlans=new Map()
function canopyPlan(n){
  const key=n%131
  if(canopyPlans.has(key))return canopyPlans.get(key)
  const dice=mulberry32(4276+key*1009)
  const between=(a,b)=>a+(b-a)*dice()
  const lead=between(53,83),span=between(3.7,6.8),stem=between(-7.3,7.3)
  const radius=between(.65,1.21)
  const dominant=dice()>.5?1:-1
  const leaders=[]
  for(let j=0;j<3;j++){
    const major=j===0,back=j===2
    if(back&&dice()<.47)continue
    const side=major?dominant:-dominant
    const base=back?between(.54,.86)*lead:major?lead:lead*between(.84,1)
    const rise=(101-base)*(major?between(.61,.88):back?between(.11,.39):between(.24,.74))
    const shift=side*(major?between(2,14):between(6,22))*radius
    const elbows=between(-3.7,3.7)
    const angle=between(-.92,.76)
    const branches=[]
    const count=back?1:2+floor(dice()*1.6)
    for(let i=0;i<count;i++){
      const aim=i===0?between(-1.29,-.61):i===1?between(.17,1.08):between(-.31,.41)
      const reach=between(7.6,23.7)*(back?.73:1)
      const dx=sin(aim)*reach*radius,dy=cos(aim)*reach
      const tilt=between(-.41,.66)+aim*.36
      const width=between(.61,1.41)
      const fail=dice()<(major?.48:.79)?between(.23,1.49):9
      const leaves=[]
      for(let m=0;m<5;m++)leaves.push({
        a:(m-2)*.69+tilt+between(-.15,.15),len:between(15,31),wide:between(4.6,8.7),
        open:between(.77,.92),shed:between(-.11,.94),hang:dice()<.071
      })
      for(const blade of leaves){
        const theta=blade.a+angle*.28
        blade.s=sin(theta)*blade.len
        blade.c=cos(theta)*blade.len
      }
      branches.push({dx,dy,tilt,width,fail,leaves})
    }
    leaders.push({base,rise,shift,angle,elbows,branches,
      r:major?2.24:back?.83:1.59,fail:dice()<(major?.32:.65)?between(.32,1.67):9})
  }
  const plan={lead,span,stem,leaders,radius,dominant}
  canopyPlans.set(key,plan)
  return plan
}
// For a split limb the inner heel stays in the same place. The rest
// first pivots around the tear and then falls clear, with drag on the tip.
function breakLimb(x,y,dx,dy,fail,dry,wood,edge,id,width,draw){
  const dt=dry-fail
  if(dt<=0){draw(x,y,dx,dy,1);return}
  const ratio=.138+.43*habit(42*id+17)
  const u=step(0,.24,dt)
  const endX=x+dx*ratio,endY=y+dy*ratio
  const norm=max(.12,hypot(dx,dy))
  const xx=-width*dy/norm,yy=width*dx/norm
  shape(wood,[x-xx,y-yy,x+xx,y+yy,endX+xx*.56,endY+yy*.56,
      endX+dx/norm*.8,endY+dy/norm*.8,endX-xx*.48,endY-yy*.48])
  if(dt>.58)return
  const spin=(dx<0?-1:1)*(1.36*u+positive(dt-.217)*6.22)
  const fall=positive(dt-.09)
  const X=endX+fall*(6*habit(314*id)+11),Y=endY+349*fall*fall
  const cs=cos(spin),sn=sin(spin)
  const tail=(1-ratio)*step(.58,.39,dt)
  fade(step(.56,.23,dt),()=>draw(X,Y,(dx*cs-dy*sn)*tail,(dx*sn+dy*cs)*tail,1-u))
}
function fossilCrown(x,y,h,angle,col,tag,leaf=1,age=1,dry=-1){
  if(h<.61||age<.002)return
  const plan=canopyPlan(tag)
  const {lead,span,stem,leaders}=plan
  const z=extension(age,tag,6)
  const k=step(.003,.647,z),height=lead*k
  const wind=gust(x,y-h,.112)
  const damp=.18+.82*leaf
  // Small air eddies reach the blades. Only sustained pressure
  // bends the leader, with a little more give in a slender stem.
  const pressure=(airAt(windWorld(x),y-h,.59)-.16)*damp
  const bend=stem+pressure*6.94/span
  const axis=q=>bend*q*q+.93*sin(q*4.71+tag)*q
  const spread=step(.001,.21,z)*(.41+.59*step(.07,.96,z))*span
  const root=axis(k),r=spread*.46
  const edge=mixInk(col,bay.haze,.18)
  place(x,y,h/122,angle,()=>{
    const trunk=new Path2D()
    trunk.moveTo(-spread,3)
    trunk.bezierCurveTo(-spread*.63,-height*.34,root*.47-r*1.47,-height*.71,root-r,-height)
    trunk.lineTo(root-.39*r,-height-1.7*k)
    trunk.lineTo(root+.19*r,-height)
    trunk.lineTo(root+r,-height-.67*k)
    trunk.bezierCurveTo(root*.63+r*1.23,-height*.73,spread*.6,-height*.36,spread,3)
    shape(col,trunk)
    if(h>123&&k>.16){
      const seam=new Path2D()
      const sign=plan.dominant
      seam.moveTo(sign*spread*.47,-height*.18)
      seam.quadraticCurveTo(root*.23+sign*spread*.44,-height*.6,root+.71*sign*r,-height*.99)
      line(edge+'7a',.84,seam)
    }
    const crown=new Path2D()
    const ripe=z>.99999&&dry<=-.19
    if(z<.96){
      const bud=step(0,.16,z)*step(.94,.73,z)
      for(let j=-2;j<=2;j++){
        const a=.39*j+wind*.13+cos(j+tag+t*2)*.059
        strapBlade(crown,root,-height+1,a,10+8*habit(tag*573+j*7),4.1,.58,bud)
      }
      for(let j=1;j<=13;j++){
        const a=j/14,level=k-a+positive(z-.68)*1.53
        const shed=step(.06,.41,level+positive(z-.53)*.51)
        if(level<=0||shed>=1)continue
        for(let i=-1;i<=1;i+=2){
          const q=tag*143+j*19+i*447
          const len=(11.7+habit(q)*11)*(.59+.61*a)
          const emerge=step(.001,.12+habit(q*84)*.069,level)
          const dir=i*(.81+.43*habit(q+2))+.1*wind
          strapBlade(crown,axis(a),-a*lead,dir,len,4.21,.83,emerge*step(1,.86,shed)*leaf,1.28*shed*i)
        }
      }
    }
    for(let j=0;j<leaders.length;j++){
      const arm=leaders[j]
      const a=arm.base/lead
      const f=step(.647*sqrt(a),.813+.029*j,z)*step(a-.042,a,k)
      if(f<.001)continue
      const key=tag*61+j*131
      const sway=(1.83*wind+.24*cos(t*1.57+key))*damp+.86*pressure
      const dx=(arm.shift+sway)*f
      const dy=-arm.rise*f
      const width=arm.r*(.67+.33*f)
      breakLimb(axis(a),-arm.base,dx,dy,arm.fail,dry,col,edge,key,width,(bx,by,span,lift,attached)=>{
        const tipX=bx+span,tipY=by+lift
        const mid=bx+span*.43+f*arm.elbows*attached
        const center=by+lift*.58
        shape(col,[bx-width,by+1,mid-width*.79,center,tipX-width*.56,tipY-.81,
          tipX+width*.52,tipY,mid+width*.72,center,bx+width,by+.61])
        if(attached<.05)return
        for(let i=0;i<arm.branches.length;i++){
          const limb=arm.branches[i],id=key+37*i
          const g=step(.77+habit(id)*.061,.934+.046*habit(id+63),z)*f*attached
          if(g<.003)continue
          const a=(limb.dx+.62*sway)*g,b=-limb.dy*g
          breakLimb(tipX,tipY,a,b,limb.fail,dry,col,edge,id,limb.width,(p,q,u,v,on)=>{
            const w=limb.width
            const ax=p+u,ay=q+v
            shape(col,[p-w,q+.37,p+u*.56-w*.73,q+v*.38,ax-.29,ay-.54,ax+.27,ay,p+u*.56+w*.73,q+v*.38,p+w,q+.92])
            if(g>.42&&h>55){
              const startX=p+u*.57,startY=q+v*.47
              line(col,.89,[startX,startY,startX+u*.19-2.39*g,startY+.27*v,startX+u*.22-2.11*g,startY+.42*v])
            }
            if(on<.08)return
            // A completed flush rotates as one spray. Reuse the rest
            // vectors and apply this twig's wind angle to every blade.
            const turnNow=.137*wind+.029*cos(1.93*t+id)
            if(ripe){
              const cs=cos(turnNow),sn=sin(turnNow)
              for(const blade of limb.leaves){
                const dx=cs*blade.s+sn*blade.c,dy=sn*blade.s-cs*blade.c
                const w=blade.wide
                const tx=ax+dx,ty=ay+dy+abs(dx)*.6304
                crown.moveTo(ax,ay)
                crown.quadraticCurveTo(ax+.47*dx-w,ay+.39*dy-.29*blade.len,tx,ty)
                crown.quadraticCurveTo(ax+.43*dx+w,ay+.38*dy-.37*blade.len,ax,ay)
              }
              return
            }
            for(const blade of limb.leaves){
              const lost=step(blade.shed-.07,blade.shed+.24,dry)
              if(lost>=1&&!blade.hang)continue
              const opened=step(blade.open,.994,z)*g*on
              const willow=lost*(blade.hang?.43:.97)
              const turn=blade.a+turnNow+arm.angle*.28
              strapBlade(crown,ax,ay,turn,blade.len,blade.wide*(1-.81*willow),.76,opened*(1-.69*willow),
                (blade.a<0?-1:1)*1.54*willow)
            }
          })
        }
      })
    }
    shape(col,crown)
  })
}
// Shoots are staggered in depth around a crooked leader. Wind pushes the
// tip first, then the weight moves back along the branch. In the damaged
// stand the heavy lower boughs can snap, leaving scars at their origins.
const needleStands=new Map()
function needlePlan(id){
  const key=id%113
  if(needleStands.has(key))return needleStands.get(key)
  const dice=mulberry32(49127+key*313)
  const r=(a,b)=>a+(b-a)*dice()
  const bottom=r(11,51),span=r(18,32),flare=r(.72,1.35)
  const count=floor(r(13,22))
  const arc=r(-7.3,7.9),sweep=r(-3.1,3.6),phase=r(0,TAU)
  const trunk=r(2.4,4.19),tip=r(.13,.72)
  const cone=r(.42,1.37),branches=[]
  const crownBreak=dice()<.68?r(.39,1.72):9
  const shoulder=r(61,91)
  for(let j=0;j<count;j++){
    const k=j/count
    const z=lerp(bottom,98,(j+r(0,.84))/count)
    const a=j*2.4+phase+r(-.31,.31)
    const len=span*(.17+.94*(1-k)**cone)*r(.73,1.24)
    const side=cos(a)<0?-1:1
    const u=cos(a)*len
    const v=(sin(a)*.18+r(-.42,.23)-k*.46)*len
    const bud=len*r(.034,.074)
    const arch=(r(-.24,.57)-.037*k)*len
    const fail=dice()<.83?r(.18,1.6):9
    const shell=[]
    for(let i=0;i<6;i++){
      const f=(i+r(.02,.87))/6
      const aim=side*r(.21,.64)+side*f*.68
      const length=r(6.4,13.1)*(1-k*.24)*flare
      shell.push({f,aim,length,shed:r(-.027,1.17),persist:dice()<.092})
    }
    branches.push({z,u,v,bud,arch,fail,side,shell,bright:dice()>.67})
  }
  const result={arc,sweep,phase,tip,trunk,shoulder,crownBreak,branches}
  needleStands.set(key,result)
  return result
}
// At the back of the valley a whole row of needles spans a few
// pixels. Follow the three outer tips of that spray with one outline.
// The limb still unfolds, flexes, dries out and breaks on its own clock.
function remoteTuft(ink,limb,x,y,dx,dy,curl,f,tip,p,dry){
  const {shell,side}=limb
  const bud=shell[1],mid=shell[3],end=shell[5]
  const k=p*f*(1-.94*step(mid.shed-.17,mid.shed+.33,dry))
  const a=k*bud.length,b=k*mid.length,e=k*end.length
  const X=x+dx,Y=y+dy+tip*e
  ink.moveTo(x,y+.27)
  ink.quadraticCurveTo(x+.19*dx-.08*side*a,y+.19*dy+.31*curl-1.09*a,
    x+.21*dx+.54*side*a,y+.21*dy+.34*curl-.73*a)
  ink.lineTo(x+.36*dx+.31*side*a,y+.36*dy+.46*curl-.23*a)
  ink.lineTo(x+.55*dx+.68*side*b,y+.55*dy+.49*curl-.64*b)
  ink.lineTo(x+.64*dx+.52*side*b,y+.64*dy+.46*curl-.17*b)
  ink.quadraticCurveTo(X+.56*side*e,Y-.48*e,X+.89*side*e,Y+.17*e)
  ink.quadraticCurveTo(X+.43*side*e,Y+.41*e,x+.49*dx,y+.49*dy+.57*curl+.14*b+.34)
}
function araucaria(x,y,h,a,col,lit,n,leaf=1,age=1,dry=-1,far=false){
  if(h<.5||age<=.001)return
  const plan=needlePlan(n)
  const {trunk,arc,sweep,phase,shoulder,crownBreak,branches}=plan
  const shoot=extension(age,n,11)
  const top=step(0,.878,shoot)
  const wind=gust(x,y-h,.12)*(.39+.61*leaf)
  const width=step(.001,.38,shoot)*(.37+.63*step(.18,.99,shoot))*trunk
  const height=99*top
  const bend=z=>(arc+1.87*wind)*z*z*.0001+sweep*sin(.057*z+phase)*z*.01
  const fracture=dry-crownBreak
  const chop=step(0,.46,fracture)
  const cap=fracture<0?height:min(shoulder,height)
  place(x,y,h/100,a,()=>{
    const stem=new Path2D()
    const fat=z=>width*(1-.87*z/99)
    stem.moveTo(-width,2)
    for(let z=12;z<cap;z+=12)stem.lineTo(bend(z)-fat(z),-z)
    const bx=bend(cap),end=fat(cap)
    stem.lineTo(bx-end,-cap)
    stem.lineTo(bx-.38*end,-cap-2.39*chop)
    stem.lineTo(bx+.15*end,-cap+chop*.24)
    stem.lineTo(bx+end,-cap-1.07*chop)
    for(let z=floor(cap/12)*12;z>0;z-=12)stem.lineTo(bend(z)+fat(z),-z)
    stem.lineTo(width,2)
    shape(col,stem)
    let shadow=new Path2D(),light=new Path2D(),wood=new Path2D(),twigs=new Path2D()
    const flush=()=>{
      shape(col,wood)
      line(col,.54,twigs)
      shape(col,shadow)
      shape(lit,light)
    }
    const branch=(limb,id)=>{
      const {z,u,v,arch,side,bud,shell}=limb
      const f=step(0,16,height-z+positive(shoot-.878)*141)
      if(f<=.001)return
      const a=(1-f)*1.094
      const tip=(.06*wind+.014*cos(2.81*t+phase-id*.72))*(.63+.71*z*.01)
      const dx=cos(a)*u*f,dy=f*(-sin(a)*abs(u)+v+u*tip)
      const w=max(.43,bud)*f
      breakLimb(bend(z),-z,dx,dy,limb.fail,dry,col,lit,id,w,(x0,y0,x1,y1,p)=>{
        const curl=arch*f*p
        if(far)return remoteTuft(limb.bright?light:shadow,limb,x0,y0,x1,y1,curl,f,tip,p,dry)
        const px=x0+x1,py=y0+y1
        const mx=x0+x1*.47,my=y0+y1*.49+curl
        const inverse=w/(sqrt(x1*x1+y1*y1)||1)
        const ux=y1*inverse,uy=-x1*inverse
        wood.moveTo(x0-ux,y0-uy)
        wood.quadraticCurveTo(mx-ux*.53,my-uy*.53,px-ux*.19,py-uy*.19)
        wood.lineTo(px+ux*.17,py+uy*.17)
        wood.quadraticCurveTo(mx+ux*.64,my+uy*.64,x0+ux,y0+uy)
        if(p<.028)return
        const invert=limb.bright?light:shadow
        for(let i=0;i<shell.length;i++){
          const needle=shell[i],z=needle.f
          if(z>f)break
          const k=z/f
          const r=step(0,.33,f-z+positive(f-.74)*1.28)*p
          const x=x0+x1*k,y=y0+y1*k+curl*2*k*(1-k)
          const loss=step(needle.shed-.17,needle.shed+.33,dry)
          if(i%2===1&&h>86){
            twigs.moveTo(x,y)
            twigs.lineTo(x+side*r*needle.length*.26,y-needle.length*r*.42)
          }
          if(loss===1&&!needle.persist)continue
          const droop=loss*(needle.persist?.39:1)
          strapBlade(invert,x,y,needle.aim+tip,needle.length,needle.length*(.54-.36*droop),.48,r*(1-.93*droop),side*droop*1.71)
        }
      })
    }
    for(let i=0;i<branches.length;i++){
      if(branches[i].z>cap)break
      branch(branches[i],n*131+67*i)
    }
    flush()
    if(cap<height&&fracture<.93){
      shadow=new Path2D();light=new Path2D();wood=new Path2D();twigs=new Path2D()
      const ang=1.81*chop+positive(fracture-.46)*4.29
      const free=positive(fracture-.19)
      fade(step(.93,.41,fracture),()=>place(bx+13*free,-cap+179*free*free,1,ang,()=>{
        c.translate(-bx,cap)
        const top=bend(height),mid=bend((cap+height)*.5)
        shape(col,[bx-end,-cap,mid-end*.81,-(cap+height)*.5,top-.37,-height,
          top+.41,-height,mid+end*.77,-(cap+height)*.5,bx+end,-cap])
        for(let i=0;i<branches.length;i++)if(branches[i].z>cap)branch(branches[i],n*131+67*i)
        flush()
      }))
    }
  })
}

// Each row appears as the leader passes it. Solve for the time its
// leaves will separate once, so a falling blade remembers where the
// wind had bent the stem even when the viewer seeks straight to it.
const leafRows=[]
function leafRow(i,j,limitL){
  const rows=leafRows[i]||(leafRows[i]=[])
  if(rows[j])return rows[j]
  const [x,h,w,rest,birth]=stand[i]
  const y=bedY(x),level=j*21,z=level/limitL
  const row=[]
  for(let side=-2;side<=2;side++){
    const id=i*631+j*788+side*37
    const v=habit(id),k=habit(id+44),offset=side*.162+(k-.5)*.076
    const release=.234+.061*k
    let a=0,b=1
    for(let n=0;n<19;n++){
      const u=(a+b)*.5,age=extension(u,i)
      const length=1-h*(1-step(0,.686,age))/limitL
      if(length+positive(age-.68)<z+release)a=u
      else b=u
    }
    const sec=birth+trunkYears(i)*b
    const age=extension(b,i),grown=step(0,.686,age)
    const lean=stemFlex(z,stemLoad(x,y-h,i,sec))
    const x0=lean+offset*trunkWidth(w,age,grown)
    const y0=1-level,angle=rest
    const rx=x0*cos(angle)-y0*sin(angle),ry=x0*sin(angle)+y0*cos(angle)
    const fall=h-limitL-ry
    const life=.38+sqrt(fall/176)*(.82+.28*habit(id+77))
    const direction=side?Math.sign(side):(j%2?1:-1)
    const drift=direction*(16+23*v)+43*airAt(x+rx,y-level,.069,sec)*life
    row.push({side,id,v,k,offset,direction,sec,release,rx,ry,life,drift,fall})
  }
  return rows[j]=row
}
function leafCushions(x,y,L,limitL,waist,age,i,bend,angle){
  if(playhead>stand[i][4]+trunkYears(i)+2.8)return
  const gleam=mixInk('#90b957','#945638',step(231,250))
  const upper=mixInk('#427948','#925532',step(224,251))
  const lower=mixInk('#1d483b',bay.shadow,.35)
  const leafColors=[lower,upper,mixInk(upper,gleam,.59),mixInk(upper,lower,.53)]
  const trunkAge=L/limitL
  const light=breeze(x+79,y-L,.13)
  const ca=cos(angle),sa=sin(angle)
  const alpha=c.globalAlpha
  c.strokeStyle=gleam+'6c'
  c.lineWidth=1.13
  for(let j=0;j*21<=L-1;j++){
    const level=j*21,z=level/limitL
    const grown=trunkAge-z+positive(age-.68)
    const row=leafRow(i,j,limitL)
    const lean=bend(z)
    const air=breeze(x+lean,y-level,.069)
    for(const blade of row){
      const {side,id,v,k,offset,direction,sec,release,rx,ry,life,drift,fall}=blade
      const elapsed=playhead-sec
      if(elapsed>=life)continue
      const progress=step(.018*habit(id+78),.064+v*.048,grown)
      if(progress<.001)continue
      const bow=step(.071+.062*v,.24+.046*k,grown)
      const opening=step(.03,.86,progress)
      const h=(48+56*v)*step(0,.61,min(trunkAge,z+release))*(.62+.18*abs(side))
      const len=step(0,.92,progress)*h
      const shed=positive(elapsed/life)
      let px=lean+offset*waist,py=1-level
      if(shed>0){
        // The tip rolls in the moving air. Gravity and a crosswind
        // carry the whole blade clear of the trunk in world space.
        const dx=rx+drift*shed+8*sin(10*shed+id)*sin(PI*shed)
        const dy=ry+fall*shed**1.65
        px=dx*ca+dy*sa
        py=dy*ca-dx*sa
      }
      const wiggle=.07*cos(t*2.43+j*.314+k)+.1*sin(1.87*t-i+v)
      const a=direction*(.57+1.35*bow+.47*k)+light*.097+.11*air
      const ang=a*(.64+.36*opening)+wiggle+direction*.59*sin(6*shed)
      const w=(12.71-2.67*abs(side))*opening*(1-.65*bow)*(.17+.83*abs(cos(shed*7)))
      const xx=px+sin(ang)*len,yy=py-cos(ang)*len+(bow*.31+v*.32)*len
      const cx=px+.37*(xx-px)+air*5.71*opening,cy=py-len*(.73-.59*bow)
      const ink=leafColors[side===0?3:side>0?0:k>.62?2:1]
      const dry=step(-.59,.32,elapsed)
      c.globalAlpha=alpha*step(1,.54,shed)
      c.fillStyle=mixInk(ink,'#9b753b',dry)
      c.beginPath()
      c.moveTo(px,py)
      c.quadraticCurveTo(cx-w,cy-w*.24,xx,yy)
      c.quadraticCurveTo(cx+w,cy+2.19*w,px,py)
      c.fill()
      if(side<1&&dry<1){
        c.globalAlpha=alpha*(1-dry)*opening
        c.beginPath()
        c.moveTo(px,py)
        c.quadraticCurveTo(cx,cy+w,xx,yy)
        c.stroke()
      }
    }
  }
  c.globalAlpha=alpha
  const leaves=new Path2D()
  const bud=step(.009,.194,age)*step(.88,.71,age)
  const top=bend(trunkAge)
  for(let k=-5;k<=5;k++){
    const id=i*41+k*7
    const m=habit(id+7)
    const a=k*.156+.13*light+.052*cos(t*3.43+k*4)
    const w=waist*.054*k
    const emerge=step(.004+.139*abs(k)/5,.84+.159*m,bud)
    strapBlade(leaves,top+w,-L+4,a,39+38*m,9.43,.52,emerge)
  }
  shape(mixInk(upper,gleam,.24),leaves)
}
// Once the leader finishes elongation, the tip splits twice. The two
// branches fork on different beats. Twigs spread until their own terminal
// leaves open. The wind works on the individual tips of those leaves.
function scaleForks(x,y,waist,age,broken,bound,tone,amber,id){
  if(age<.674)return
  const wind=gust(x,y,.131)*bound
  const crown=[]
  function fork(px,py,dx,dy,w0,w1,start,end,tag,order){
    const g=step(start,end,age)
    if(g<.001)return
    const dx1=dx*(.26+.1*habit(tag*59))
    const dy1=dy*.7
    const sway=gust(x+px+dx,y+py+dy,.069+order*.042)*bound
    const offset=sway*(order===0?4:7)
    const tx=px+dx*g*g+dx1*2*g*(1-g)+offset*g*g
    const ty=py+dy*g*g+dy1*2*g*(1-g)
    const bend=px+dx1*g
    const height=py+dy1*g
    const r=lerp(w0,w1,g)
    const wood=new Path2D()
    const base=step(0,.46,g)
    wood.moveTo(px-w0*base,py+2)
    wood.quadraticCurveTo(bend-w1*base,height,tx-r*base,ty)
    wood.lineTo(tx+r*base,ty)
    wood.quadraticCurveTo(bend+w1*base,height,px+w0*base,py+3)
    shape(tone,wood)
    line(amber+'b3',1.64*base,[px-w0*base*.57,py,bend-w1*base,height,tx-r*base*.63,ty])
    if(!order){
      const l=(41+habit(tag+14)*33)
      const lean=(dx<0?-1:1)
      for(const side of [-1,1]){
        const n=tag*17+side
        const q=habit(n*357)
        const when=end+.013*q
        if(g>.999)fork(tx,ty,lean*waist*.24+side*waist*.52,-l*(.72+q*.51),w1*.88,3.6,when,when+.093+.016*q,n,1)
      }
    }
    if(broken>.998)return
    const open=step(start+.004,end+.036,age)
    const split=order?1:step(end+.091,end,age)
    const phase=atan2(dx,-dy)+sway*.16
    const size=order?1.16:.86
    if(split>.001)crown.push([tx,ty,size,phase,tag,open,split,sway])
  }
  for(const side of [-1,1]){
    const tag=id*718+side
    const q=habit(tag+84)
    const when=.687+.022*q
    fork(side*waist*.12,3,side*waist*(.58+.091*q),-43-19*q,waist*.23,waist*.121,when,.793+.037*q,tag,0)
  }
  for(let [tx,ty,size,phase,tag,open,split,sway] of crown){
    const hue=mixInk(tone,amber,.42+.37*habit(tag))
    for(let i=-1;i<=1;i++){
      const tilt=phase+i*.62+.06*cos(t*2.43+tag+i)+wind*.046
      const exposure=open*split
      const seed=tag*19+i*63
      scaleCrown(tx,ty,size,tilt,i?hue:tone,amber,seed,sway,exposure,broken)
    }
  }
}
