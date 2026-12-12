// The hearth occupies the same dry shoulder after the ice goes.
// Its stones are visible before anyone arrives. The bright part of the
// brand comes to rest among the twigs, which catch from the centre out.
const hearthX=8600,hearthY=605
function hearthHeat(sec=t){
  // The burning tip lights the fine tinder first. Its flame overlaps
  // the slower ignition of the sticks, including the instant of release.
  const first=.39*step(446.23,446.86,sec)+.61*step(446.23,447.84,sec)
  const feed=.19*peak(sec,450.61,.54)+.11*peak(sec,452.76,.76)
  return (first+feed)*step(460.87,454.12,sec)
}
function fireWind(x,y,sec){
  return .63*airAt(x,y,.16,sec)+.13*sin(sec*3.18+x*.013)+.1*cos(sec*5.74+y*.11)
}
function hearthFlame(x,y,size,power,seed,carried=false){
  if(power<.002||size<.01)return
  const breeze=fireWind(x,y,t)+(carried?.48*step(445.04,444.19,t):0)
  const coal=step(0,.37,power)
  const brightness=power*(.92+.16*sin(t*13.1)+.087*sin(t*19.9))
  glow(x,y-8*size,size*98,size*82,'#ff7c1f',.34*brightness)
  glow(x,y-5*size,size*41,size*36,'#ff8d23',.89*brightness)
  // Each tongue is carried upwards. Passing the base phase through
  // successive cross-sections makes folds run from the fuel to the tip.
  const count=carried?6:14
  for(let j=0;j<count;j++){
    const n=j+seed
    const s=habit(n*761+4)
    const lane=habit(n*73)*2-1
    const phase=t*(6.46+2.41*s)+n*2.05
    const rise=.79+.22*sin(phase)+.11*sin(phase*.57)+.078*cos(phase*1.91)
    const h=(26+28*habit(n*78))*(1-.32*abs(lane))*size*rise*power
    const w=(4.56+4.36*habit(n*63))*size*coal
    const base=x+lane*size*(carried?8:16)*(.59+.41*coal)
    const lower=y+size*(2.1*sin(n*2.1)+.89*cos(t*5+n))
    const ribbon=[],back=[]
    const m=j/count
    const tone=m<.29?'#e74d1b':m<.58?'#ff8d25':m<.79?'#ffd052':'#fff2b4'
    const length=h*(1.07-.56*m)
    for(let i=0;i<=10;i++){
      const u=i*.1
      const along=u*length
      const clock=phase-u*(3.1+1.71*s)
      const ripple=size*(4.53*sin(clock)+2.44*cos(1.75*clock+n))
      const px=base+u*ripple+along*(u*breeze*.78-.14*lane)+u*size*2.28*sin(t*7.34-u*7.2)
      const py=lower-along
      const width=w*(1-u)*(.84+.37*sin(clock+.61)+.19*sin(2.61*clock))*step(-.23,.11,u)
      ribbon.push(px-width,py)
      back.push(px+width,py)
    }
    shape(tone+alphaHex((.69+.21*m)*coal),ribbon.concat(reversePoints(back)))
    const u=loop(phase/TAU)
    if(j%3===0&&u>.11){
      const reach=(.74+.91*u)*length
      const r=size*2.23*coal*step(.11,.32,u)*step(1,.61,u)
      const a=base+reach*breeze+4.7*size*sin(phase*.81-u*3.76)
      oval(tone+'bd',a,y-reach,r*.69,r*2.08,breeze-.32*cos(phase))
    }
  }
  if(!carried)glow(x+1,y-7*size,21*size,17*size,'#ffcd46',.88*coal)
  oval('#fff3a2'+alphaHex(.9*coal),x,y-1.73*size,9.8*size*coal,3.35*size*coal)
}
function campStick(b,heat){
  const {hx,hy,tx,ty,torch,release}=b
  const dir=torch?1:-1
  const dx=hx-tx,dy=hy-ty
  const mx=tx+dx*.57+dir*1.46,my=ty+dy*.57-1.19
  const grain=[hx+.129*dx,hy+.129*dy,hx,hy,mx,my,tx,ty]
  const glow=step(447.16,446.31,t)
  const fuel=torch?max(heat,glow):heat
  line('#382131',3.97,grain)
  line(mixInk('#a67753','#fd923e',fuel),1.21,grain.map((q,i)=>i%2?q-1.28:q))
  line('#4b2a26',2.68,[mx,my,mx+dir*3.3,my-5.1])
  if(torch){
    line('#47202a',7.42,[tx+dx*.19,ty+dy*.19,tx,ty])
    line('#ff9931'+alphaHex(.87*fuel),4.2,[tx+dx*.17,ty+dy*.17,tx,ty])
    if(glow>0){
      glowBrand(tx,ty,glow)
      hearthFlame(tx,ty,.63,(.94+.091*sin(t*2.75))*glow,632,true)
    }
  }else if(t>release-.12)line('#f57126'+alphaHex(.93*heat*step(release-.12,release+.29)),2.41,[tx,ty,tx+dx*.32,ty+dy*.32])
}
function glowBrand(x,y,k){
  glow(x,y-7,65,51,'#ff9330',.43*k)
  glow(x,y-5,23,24,'#ffa332',.66*k)
  for(let i=0;i<7;i++){
    const q=loop(t*1.69+i*.61),f=sin(PI*q)
    const a=x+q*(5+27*step(445,444,t))+q*6*cos(t*4.2+i)
    oval('#ffdb7a'+alphaHex(f*k),a,y-39*q,.83*f,1.73*f,.43)
  }
}
function campSmoke(){
  if(t<446.31||t>465.27)return
  const x=hearthX,y=hearthY
  // Puffs keep the wind, fuel and light of the moment they rose.
  field(66,75482,i=>{
    const life=rand(2.31,4.39),u=loop(t/life+rand()),age=u*life
    const born=t-age
    const heat=hearthHeat(born)
    const ash=.74*during(456.9,459,460.7,461.8,born)
    const opacity=(.081*heat+.168*ash)*step(.03,.27,u)*step(1,.48,u)
    if(opacity<.001)return
    const wind=airAt(x,y,.37,born)
    const xx=x+age*(7+wind*36)+13*age*u+rand(-14,21)*u+age*4.3*sin(born*2.2+u*4)
    const yy=y-14-age*rand(33,64)-26*heat
    const r=6+33*u+age*rand(1.1,5.9)
    glow(xx,yy,1.14*r,r*1.26,mixInk('#6a6992','#e1c4a6',1-u),opacity)
  })
}
function sparksUp(){
  if(t<446.18||t>462.8)return
  const point=(id,secs,k,burst)=>{
    const life=rand(.71,1.97)
    if(secs<0||secs>life)return
    const v=secs/life
    const gust=airAt(hearthX,hearthY,.24,t-secs)
    const sx=rand(-12,13),sy=rand(0,18)
    const travel=secs*(28*gust+11*secs+rand(-17,14)*(burst?2.07:1))
    const fall=(burst?91:39)*secs*secs
    const lift=(burst?rand(96,211):rand(56,113))*secs
    const x=hearthX+sx+travel+5.2*v*sin(5*t+id)
    const y=hearthY-10-sy-lift+fall
    const w=rand(.62,1.73)
    const visible=k*step(0,.092,v)*step(1,.51,v)*step(hearthY-4,hearthY-22,y)
    if(visible<.016)return
    const col=burst||id%3===0?'#fff8b9':'#ffa138'
    if(id%4===0)glow(x,y,6,6,col,.61*visible)
    oval(col+alphaHex(visible),x,y,w*.62,w*1.29,travel*.009)
  }
  field(39,1664,i=>{
    const life=rand(1.9,3.1)
    const age=loop(t/life+rand())*life
    point(i,age,hearthHeat(t-age),false)
  })
  for(const [start,n] of [[446.31,17],[450.34,24],[453.54,9]]){
    if(t<start||t>start+2.2)continue
    field(n,4919+n,i=>point(i,t-start-rand(0,.22),1,true))
  }
}
function fireRocks(heat,front){
  const snow=bay.winter
  const cold=mixInk(bay.stone,'#31364d',.49)
  field(12,4951,i=>{
    const a=TAU*i/12+.08
    if((sin(a)>0)!==front)return
    const x=hearthX+cos(a)*rand(27,36),y=hearthY+sin(a)*rand(8,13)
    const w=rand(4.3,11.9),h=rand(2.9,7.9)
    const reflection=(1-abs(sin(a))*.6)*heat
    const col=mixInk(cold,'#c55127',.63*reflection)
    const side=mixInk(bay.shadow,'#e87835',.75*reflection)
    const top=mixInk(mixInk(bay.hill,'#e6d9df',snow),'#ffb24d',reflection)
    oval(bay.shadow+'63',x+2,y,w*1.19,h*.54)
    shape(col,[x-w,y,x-w*.81,y-h*.68,x-.4*w,y-h,x+w*.63,y-.91*h,x+w,y-.23*h,x+.67*w,y+.18*h])
    shape(side,[x-w*.51,y-.57*h,x+w*.61,y-h*.68,x+w,y-.23*h,x+.67*w,y+.18*h,x-.29*w,y])
    shape(top,[x-.89*w,y-.67*h,x-.4*w,y-h*.97,x+.58*w,y-.89*h,x+.83*w,y-.71*h,x+.12*w,y-h*.45])
  })
}
function campSnow(party,heat){
  const x=hearthX,y=hearthY
  const warmth=limit(heat*(.91+.061*sin(t*6.59)+.08*sin(t*11)))
  glow(x,y,206,44,'#ea7136',.72*warmth)
  glow(x-4,y,94,23,'#ffcb67',.65*warmth)
  for(const p of party){
    const {x:a,y:b,size:s}=p
    if(!inLens(a,b,157,76))continue
    if(p.d.id===0&&t<446.91)glow(p.brand.tx,b,92,13,'#ff8b32',.42*step(446.91,446.31,t))
    // Do the projection on the ground plane. A figure on the far
    // side of the coals casts a shadow away into the snow behind.
    const dx=a-x,dy=(b-y)*3.31
    const r=hypot(dx,dy)
    const q=warmth*step(224,56,r)
    if(q>.008&&r>1){
      const spread=16.4*s
      const u=dy/r*spread,v=-dx/r*spread*.29
      const reach=1.18+.27*p.crouch+.12*sin(t*6.7+p.d.id)
      const end=a+dx*reach,far=b+dy*reach*.24
      const cast=stops(c.createLinearGradient(a,b,end,far),['#1e203ca4','#2721395e','#171b3500'])
      fade(q,()=>shape(cast,[a-u,b-v,a+u,b+v,end+1.97*u,far+1.97*v,end-1.97*u,far-1.97*v]))
    }
    // A cool shadow remains when the fire sinks to embers.
    oval('#151a393a',a-16*s,b+.63,39*s,5.6*s)
  }
}
function woodBed(heat,party){
  const activity=step(474.7,461.4)
  if(!activity)return
  const x=hearthX,y=hearthY
  const burnt=step(446.26,457.21)
  const before=mixInk('#50323a','#1f2031',burnt)
  fade(activity,()=>{
    field(10,5143,j=>{
      const a=rand(-1,1)
      const px=x+rand(-26,24),py=y+rand(-1,5)
      const top=x+rand(-14,13),high=y-rand(5,17)
      const edge=rand(2.84,5.17)
      const mx=(px+top)*.5+a*3,my=(py+high)*.5
      const bark=mixInk(mixInk('#8b694c','#392534',burnt),'#fe8442',.83*heat)
      line(before,edge,[px,py,mx,my,top,high])
      line(bark,edge*.33,[px,py-1.6,mx,my-1.32,top,high-1.54])
      if(j%2===0)line(before,1.2,[mx,my,mx+4*a,my-5.2])
      line('#272037'+alphaHex(.84*burnt),edge*.83,[mx,my,top,high])
      oval(before,px,py,edge*.46,edge*.42)
    })
    // Keep the brand behind the mitten and the rising flame all the
    // way down, including the instant the fingers let go of the wood.
    for(const p of party)if(p.brand&&inLens(p.brand.tx,p.brand.ty,154))campStick(p.brand,heat)
    const live=during(446.22,447.77,458.63,461.88)
    if(live>.002)field(28,8658,i=>{
      const k=rand(0,TAU)
      const px=x+rand(0,21)*cos(k),py=y+rand(1,9)*sin(k)-5
      const brightness=live*(.68+.28*sin(i+2.37*t))
      oval((i%3?'#ff5f28':'#ffd661')+alphaHex(brightness),px,py,rand(.6,3.84),rand(.55,1.86),k*.41)
    })
  })
}
// New growth comes in from the rim of the old fire. Stems around a
// stone push up through the grass at different points in the thaw.
function clearingGrass(front){
  if(t<460||!inLens(hearthX,hearthY,206,114))return
  const tint=step(473,495)
  const lime=mixInk('#a0ad52','#b89b45',tint)
  const moss=mixInk('#476743','#88563a',tint)
  const earth=mixInk('#405243','#714039',tint)
  const sun=bay.left+bay.sunX
  const caps=new Path2D()
  field(63,80236,i=>{
    const a=rand(0,TAU)
    const radius=rand(.16,1.3)
    const x=hearthX+104*radius*cos(a)
    const y=hearthY+35*radius*sin(a)
    if((y>hearthY+4)!==front||y<rockFeet(x)+6)return
    const start=rand(460,467)+9*step(.57,.14,radius)
    const growth=step(start,start+rand(5.2,12.6))
    if(growth<.005)return
    const h=rand(6.7,25.1)*(.51+.52*radius)
    const lean=.12+.28*gust(x,y-h,.31)
    const col=i%3?moss:earth
    const cast=clamp((x-sun)/377,-1,1)
    const sh=cast*h*growth
    oval(bay.shadow+alphaHex(.46*growth),x+.33*sh,y+.91,8+.37*abs(sh),2.13)
    grasses(x-8,y,16,h,col,11,lean,growth)
    grasses(x-6,y,11,h*.81,lime,4,lean,growth)
    if(i%4===0){
      const rise=h*1.31*growth
      const px=x+lean*rise,py=y-rise
      const stem=new Path2D()
      stem.moveTo(x,y)
      stem.quadraticCurveTo(x,py+.31*rise,px,py)
      line(lime,1.04*growth,stem)
      const ripe=step(.65,1,growth)
      if(ripe>0)spot(caps,px,py,1.34*ripe,3.7*ripe,.46*lean)
    }
  })
  shape('#ffda89d1',caps)
}
function fireWatch(){
  if(!inLens(hearthX,hearthY,784,410))return
  const heat=hearthHeat()
  const party=t>430&&t<475?travellers.map(d=>{
    const pose=campPose(d,t)
    return Object.assign(pose,campArms(pose))
  }):[]
  const [keeper,child,visitor]=party
  clearingGrass(false)
  campSnow(party,heat)
  const char=step(446.19,453.24)*step(472.17,459)
  oval(bay.shadow+alphaHex(.24+.47*char),hearthX,hearthY+1.43,37,9.63)
  fireRocks(heat,false)
  if(child)wayfarer(child,heat)
  campSmoke()
  woodBed(heat,party)
  if(visitor)wayfarer(visitor,heat)
  hearthFlame(hearthX,hearthY-6,1.09,heat,82)
  sparksUp()
  fireRocks(heat,true)
  clearingGrass(true)
  if(keeper)wayfarer(keeper,heat)
  for(const p of party)winterBreath(p)
}
