// These communities occupy neighboring stretches of the same submarine
// slope. The camera reaches them at different eras. They are never scaled
// in or out to stand in for the passage of time.
const featherColors=[
 ['#709e9b','#417384','#9aced484'],['#df8371','#a15266','#ffe099ba'],
 ['#ffe8b7','#d08478','#fff1cbce'],['#337387','#215469','#89dcd0ae']
]
function current(x,y) {
  return .75*sin(t*.668-x*.0067)*cos(y*.01-t*.159)+.36*sin(x*.024+t*.4)+.28*cos(t*1.29-y*.008)
}
function slope(x,offset=0){return bedY(x)-113+54*sin(.007*x)+offset}
// The distant ridge and the nearer bed line up at the middle of the
// channel. Their spacing changes as the eye moves along the slope.
const reefDepth=.66, reefOrigin=1880*(1-1/reefDepth)
const reefRidges=[]
function reefRidge(j){
  const edge=x=>1004+82*j+46*sin(x*.011+j)+56*noise(x/64,j+31)+
    419*step(1900,1260,x)-194*step(3179,3782,x)+327*step(3781,4240,x)
  const face=outline([...rim(edge,1160,4400,6),4400,1562,1160,1562],true)
  const stands=[]
  // Leave open water between colonies. Distant silhouettes and the
  // foreground fronds bend under the same pressure front.
  field(98,3216+j,i=>{
    const x=1418+i*27+rand(-28,39)
    const height=rand(33,137)*step(.17,.67,noise(x/128,13+j))
    if(height<13)return
    const y=edge(x)+11
    const width=height*rand(.117,.229)
    const lean=rand(-.37,.13)
    const type=x+rand(-139,122)
    stands.push({x,y,height,width,lean,type})
  })
  return {face,stands}
}
function distantReef(){
  const scale=1+(bay.zoom-1)*reefDepth
  const middle=600+(bay.left-reefOrigin)*reefDepth
  const reach=600/scale+157,low=337.5+bay.down+337.5/scale
  if(low<675)return
  const light=step(138,174)
  for(let j=0;j<2;j++){
    const {face,stands}=reefRidges[j]??=reefRidge(j)
    const color=j?mixInk('#132846','#235169',light):mixInk('#255071','#4a9595',light)
    const mass=new Path2D()
    const edges=new Path2D()
    for(const {x,y,height:h,width:w,lean,type} of stands){
      if(abs(x-middle)>reach||y-h>low)continue
      const pulse=currentLoad(x,t+.38*j)
      const drag=current(x,y)*.11+lean+.39*pulse
      const tip=x+h*drag,top=y-h*(1-.39*drag*drag)
      const mid=x+.24*h*drag,center=y-.55*h
      if(type<2340){
        mass.moveTo(x-w*.15,y)
        mass.quadraticCurveTo(x-w*.12,y-.18*h,mid-w*.77,center+.28*h)
        mass.quadraticCurveTo(mid-1.4*w,center-.18*h,tip,top)
        mass.quadraticCurveTo(mid+w*1.41,center-.23*h,mid+w*.88,center+.27*h)
        mass.quadraticCurveTo(x+w*.24,y-.14*h,x+w*.16,y)
        edges.moveTo(x,y)
        edges.quadraticCurveTo(mid,center,tip,top)
      }else if(type<3344){
        const xx=x+h*(lean+.05*drag),yy=y-h
        const cup=w*(.57+.41*habit(floor(type)))
        const bulge=w*(1.03+.62*habit(floor(type)*13))
        const bend=lerp(x,xx,.42)
        mass.moveTo(x-w*.47,y)
        mass.bezierCurveTo(x-w*.61,y-h*.28,bend-bulge,center,xx-cup,yy)
        mass.quadraticCurveTo(xx,yy-.57*cup,xx+cup,yy)
        mass.bezierCurveTo(xx+cup*.76,yy+h*.25,bend+bulge,y-.32*h,x+w*.41,y)
        edges.moveTo(xx-cup,yy)
        edges.quadraticCurveTo(xx,yy+.54*cup,xx+cup,yy)
      }else{
        for(let k=-1;k<=1;k++){
          const tx=tip+w*k*2.18,ty=top+w*abs(k)
          mass.moveTo(x-w*.21,y)
          mass.quadraticCurveTo(mid+w*(k-.61),center,tx,ty)
          mass.quadraticCurveTo(mid+w*(k+.32),center,x+w*.23,y)
        }
      }
      mass.closePath()
    }
    fade(.37+.16*j,()=>{
      shape(color,mass)
      shape(wash(782,1477,color,'#101f38'),face)
      line('#b5ebcd36',1.34,edges)
    })
  }
}
const fansBySeed=new Map()
function fan(x,y,h,rot,col,id){
  if(!fansBySeed.has(id))seed(id,()=>{
    const tree=new Path2D()
    const branch=(x0,y0,theta,l,n)=>{
      const x1=x0+l*sin(theta),y1=y0-l*cos(theta)
      tree.moveTo(x0,y0);tree.lineTo(x1,y1)
      if(n>0){
        branch(x1,y1,theta-rand(.1,.51),l*rand(.59,.89),n-1)
        branch(x1,y1,theta+rand(.14,.61),l*rand(.6,.87),n-1)
      }
    }
    branch(0,0,0,26,6)
    branch(0,0,.31,26,5)
    branch(0,0,-.47,31,5)
    fansBySeed.set(id,tree)
  })
  place(x,y,h/100,rot,()=>line(col,1.75,fansBySeed.get(id)))
}
const seaSlope=x=>max(679,slope(x,76)+114*step(1563,1386,x))
let shelfSediment
function terraceBed(){
  const floor=outline([...rim(seaSlope,1392,4460),4460,1571,1392,1571],true)
  const pebbles=[new Path2D(),new Path2D()]
  field(830,716,i=>{
    const x=rand(1450,4210)
    const y=seaSlope(x)+rand(0,136),w=rand(.5,18)
    const ink=pebbles[i%4?0:1]
    ink.moveTo(x+w,y)
    ink.ellipse(x,y,w,rand(.86,2.86),0,0,TAU)
  })
  const stations=rim(seaSlope,1399,4450,11)
  return {floor,pebbles,stations}
}
function seabed(){
  if(bay.left<290||bay.left>4400)return
  const bottom=337.5+bay.down+337.5/bay.zoom
  const right=bay.left+600+600/bay.zoom
  // The bottom first enters the image at the lip of the drop-off.
  if(right<1380 || bottom<665)return
  const edge=seaSlope
  const {floor,pebbles,stations}=shelfSediment??=terraceBed()
  shape(wash(897,1400,'#336880','#164361','#152842'),floor)
  clip(floor,()=>{
    shape('#b2d6ab32',pebbles[0])
    shape('#12183773',pebbles[1])
    // Station spacing must be independent of the camera. Otherwise the
    // light across the ripples flickers each time the lens advances.
    const visible=max(0,Math.floor((bay.left-1440)/11))
    const ribbing=new Path2D()
    for(let j=0;j<9;j++){
      let pen=false
      for(let i=2*visible;i<stations.length&&stations[i]<right+33;i+=2){
        const x=stations[i],y=stations[i+1]+8+19*j
        if(y>bottom+84){pen=false;continue}
        const v=y+3*current(x,800+j*22)
        if(pen)ribbing.lineTo(x,v)
        else ribbing.moveTo(x,v)
        pen=true
      }
    }
    line('#96dfc32b',1.3,ribbing)
  })
  field(47,2407,i=>{
    const x=1570+i*45+rand(-25,25),y=edge(x)+rand(18,54)
    if(!inLens(x,y,236,288))return
    if(x<2410){
      const h=rand(114,236)
      if(y-h*1.24>bay.down+337.5+337.5/bay.zoom)return
      const sway=current(x,y)
      frond(x,y,h,h*.19,-.28+.13*sway,...featherColors[i%3?0:3],13)
    }else{sponge(x,y,rand(82,232),i%2?'#397384':'#4e8c8a','#a6c796',rand(-.39,.49))}
  })
  field(31,777,i=>{
    const x=2443+i*43+rand(-28,16)
    if(!onScreen(x,156))return
    const y=bedY(x)-rand(0,36)
    if(!inLens(x,y,161,256))return
    const h=rand(53,179)
    const rot=rand(-.39,.38)
    if(i%4) sponge(x,y,h,i%3?'#937866':'#bd6d51','#edc988',rot,true)
    else fan(x,y,h,rot,'#dc7557',i+727)
  })
  // Mobile forms cross independently of the camera and alter their pace
  // as the shadow of the predator reaches them.
  field(10,1482,i=>{
    const x=2470+i*121-11*(playhead-164)+6*sin(t*.61+i)
    if(!onScreen(x,266))return
    const hide=peak(x,swimmerAt(playhead)[0],159)
    const emergence=step(2274,2411,x)*step(3721,3499,x)
    const y=edge(x)+12+16*hide+57*(1-emergence)
    const tilt=atan2(edge(x+30)-edge(x-30),60)
    if(emergence<=.001)return
    fade(emergence,()=>place(x,y,1,tilt,()=>{
      const s=rand(.3,.66)
      trilobite(0,5*hide,s,0,11,hide,i)
    }))
  })
}
function floor10(x){return Math.floor(x/10)*10}
function reefShelf(){
  if(bay.left<260||bay.left>4200)return
  if(playhead<215){
  sandLight()
  rollingSilt()
  dickinsonia()
  const colonies=[
    [1556,87,19,3],[1647,180,36,0],[1750,101,23,1],[1796,247,49,0],[1906,158,29,2],
    [2049,362,69,1],[2119,156,45,2],[2249,438,87,2],[2319,306,56,1],[2424,226,52,3],
    [2531,143,32,0],[2556,64,19,3]
  ]
  colonies.forEach(([x,h,w,color],j)=>{
    if(!onScreen(x,229))return
    const y=bedY(x)+7
    if(y-h*1.23>bay.down+337.5+337.5/bay.zoom)return
    const tilt=-.31+.097*current(x,y)+.046*sin(t*.93+j*.54)
    oval('#0a162b66',x+w*.45,y+6,w*1.29,w*.12)
    frond(x,y,h,w,tilt,...featherColors[color],floor(15+h*.025))
    const shaft=.36+.19*cos(x*.026+t*.73)
    glow(x-h*.2,y-h*.8,w*2.2,h*.47,'#fff7ce',shaft*.31)
  })
  field(41,421,i=>{
    const x=2433+i*25+rand(-31,33)
    if(!onScreen(x,190))return
    const y=bedY(x)+rand(5,29)
    if(!inLens(x,y,191,268))return
    const h=rand(38,193)*(1-.73*peak(x,2830,138))
    const tilt=rand(-.4,.27)+.035*current(x,y)
    if(i%6===0)fan(x,y,h*1.12,tilt,'#ed6a48',73+i)
    else sponge(x,y,h,pick(['#d15341','#cc714e','#e4a356','#b45450']),'#ffdf96',tilt,true)
    if(i%4===1||i%7===2)encrust(x,y,13+h*.099,i)
  })
  const x=3090-16*(playhead-166)
  if(onScreen(x,240)){
    trilobite(x,bedY(x)+12+2*sin(t*5.3),1.02,atan2(bedY(x+18)-bedY(x-18),36))
  }
  }
  // Carry the last shoots to the edge of the lens as we follow the insect.
  // Meadows of submerged shoots where the channel shoals toward the bank.
  field(154,602,i=>{
    const x=3328+i*5+rand(-4,4)
    if(!onScreen(x,150))return
    const y=bedY(x)+7
    const h=rand(24,157)*(1+.46*sin(x/71)),u=22*current(x,y)
    const w=rand(3,11),col=pick(['#193d45','#2d5a4b','#73934f','#288074'])
    place(x,y,1,rand(-.46,.36),()=>{
      const blade=new Path2D()
      blade.moveTo(0,0)
      blade.quadraticCurveTo(-29+u,-h*.52,u,-h)
      blade.quadraticCurveTo(-26+u,-h*.45,w,0)
      shape(col,blade)
    })
  })
  if(playhead>=215)return
  field(54,326,i=>{
    const x=1550+42*i
    if(!onScreen(x,320))return
    const y=bedY(x)+rand(55,162)
    const w=rand(29,84)
    if(!inLens(x,y,181,249))return
    reefBoulder(x,y,w,i)
    if(x>2318&&x<3572&&i%3!==0)sponge(x,y,w*rand(1.5,2.6),'#193149','#3d6372',rand(-.37,.49))
  })
}
// Loose slabs settle parallel to the rising bed. Their lower edges
// descend into the talus, with a contact shadow under the raised lip.
function reefBoulder(x,y,w,id){
  const slope=atan2(bedY(x+w)-bedY(x-w),2*w)
  const h=w*(.36+.32*habit(52+id*53))
  const seam=w*(habit(id*11)-.56)*.84
  const brim=h*(.23+.39*habit(id+179))
  const reach=w*(.73+.41*habit(376+id*219))
  const depth=w*(.21+.37*habit(619+id*39))
  const l=-w*(.46+.31*habit(id*61))
  const f=w*(.34+.31*habit(id+17))
  place(x,y,1,slope,()=>{
    oval('#09183294',w*.09,depth*.52,w*1.16,.26*w)
    shape('#12334c',[-w,0,l,-h*.64,seam,-h,f,-h*.67,reach,-brim*.21,
      reach*.56,depth*.76,-w*.39,depth,-w*.93,brim*.54])
    shape('#244863',[-w,0,l,-h*.64,seam,-h,f,-h*.67,f*.72,-brim,
      seam-.11*w,-brim*.83,l*.78,-brim*.93])
    shape('#0c213c',[seam,-h,f,-h*.67,reach,-brim*.21,reach*.56,depth*.76,
      -w*.39,depth,w*.18,h*.04,f*.72,-brim])
    line('#45808f77',1.17,[-w,0,l,-h*.64,seam,-h,f,-h*.67])
    shape('#295670aa',[l,-h*.64,seam,-h,seam-.28*w,-h*.61,l*.43,-brim])
    if(id%3)line('#081d327f',2.1,[seam-w*.17,-h*.88,seam-w*.28,-h*.58,seam-w*.24,-h*.34,seam-w*.44,depth*.41])
  })
}
const swimCourse=[[147,816,1185,.32],[155,1428,990,.53],[160,1955,910,.79],
   [164,2352,984,.91],[166.8,2532,1016,1.06],[169.15,2751,914,1.14],
   [171.8,2893,892,1.19],[174.3,3042,986,1.15],[176.34,3211,917,1],
   [179.4,3394,772,.87],[182,3706,608,.68],[185,4115,495,.47],[190,4603,417,.24]]
function swimmerAt(s){
  return travel(swimCourse,s)
}
function hunt(){
  if(playhead<146||playhead>192)return
  const pose=swimmingPose(t)
  const {x,y,s}=pose
  if(!onScreen(x,690))return
  const spine=swimRig(pose)
  const emersion=step(187,180)
  fade(.21*emersion,()=>{
    const floor=bedY(x)
    const offset=(floor-y)*.27
    const shadow=[]
    for(let i=0;i<=16;i++){
      const xx=x+spine[i].cx*s-offset
      shadow.push(xx,bedY(xx)-12+.21*spine[i].cy*s)
    }
    line('#07152a',32*s,shadow)
    for(let j=0;j<15;j+=2){
      const q=spine[j],xx=shadow[j*2],yy=shadow[j*2+1]
      const extent=q.beam*s*.61
      oval('#07152a',xx,yy,1.69*extent,extent*.91,.29)
    }
  })
  place(x,y,s,0,()=>anomalocaris(pose,spine))
  field(74,605,i=>{
    const f=loop(rand()+t*.189)
    const [xx,yy,ss]=swimmerAt(t-rand(1.41,3.43)*f)
    const px=xx-ss*(311+rand(0,131)*f)-22,py1=yy+ss*(13+rand(-65,65))+f*73
    oval('#d3f4c2'+alphaHex(sin(f*PI)*.47),px,py1,.5+rand()*f*1.77)
  })
}
// The shoal approaches from open water and turns as a coordinated wave.
// Outside lanes turn first. As the predator dives, they split around
// its head before merging, swimming up the channel and turning offshore.
const schooling=[
  [153,3911,845],[161,3297,956],[165,2957,991],
  [167.1,2824,958],[169.5,3021,909],[172,3169,874],[175,3375,855],
  [179,3526,892],[184,3651,795],[188,3711,682],[192,3861,611],
  [195.5,3983,529],[197.7,3937,495],[200.74,3586,461],[204.79,3038,489],[211,2319,765]
]
function schoolPoint(sec,d,side,width,lag,depth,j,[X,Y]){
  const time=sec+lag
  const [a,b]=travel(schooling,time)
  const early=step(188,169,sec)
  const merge=step(178,172,time)
  const arm=step(164,167,sec)
  const spread=peak(time,167.91,2.42)+peak(time,174.39,1.78)
  const fan=peak(time,195.79,2.19)
  const fx=a+d*(1+.44*early)+49*sin(.91*time+width*1.37)*early
  const near=step(521,218,abs(fx-X))*step(158,164,sec)
  const dx=arm*near*(126+54*width)*merge
  const x=fx+dx+5*sin(time*1.18+j)+2.4*cos(j*.12+time*1.41)
  const flank=side*(.29+width*.71)
  const by=b+flank*(31+early*29+spread*62+fan*21)+21*depth+
    6*sin(.027*x+sec*1.54+width)+2.31*sin(sec*2.1+j*2.1)
  const around=near*step(164,166.67,sec)*step(180,176.4,sec)
  const target=Y+side*(114+width*63)
  const avoid=by+side*positive((target-by)*side)*around
  // On the return pass, slip behind the rising animal. The far bank
  // foreshortens the shoal as the camera comes up out of the water.
  const distance=step(193,200,sec)
  const turn=lerp(avoid,465+flank*15+depth*5+5*sin(.017*x+sec*1.27)+4.8*cos(j*2.1+sec),distance)
  const roof=lerp(492-38*step(199,188,sec),443,distance)
  const lowest=bedY(x)-71-36*width
  // Soft limits keep the nose and tail off the slope even in a tight turn.
  const a1=roof+.5*(turn-roof+sqrt((turn-roof)**2+91))
  const y=lowest+.5*(a1-lowest-sqrt((a1-lowest)**2+211))
  return [x,y]
}
function fins(){
  if(playhead<157||playhead>208)return
  const now=swimmerAt(t),before=swimmerAt(t-.211),after=swimmerAt(t+.211)
  field(154,816,i=>{
    const lag=rand(-1.79,1.82),w=rand(0,1),lane=i%2?1:-1
    const d=rand(-89,108),depth=rand(-1.19,1.17)
    const [x,y]=schoolPoint(t,d,lane,w,lag,depth,i,now)
    if(!inLens(x,y,69))return
    const size=rand(.7,1.33)*(.85+.45*depth)*(1+.31*step(191,196)-.48*step(195,200.49))
    const [x1,y1]=schoolPoint(t-.211,d,lane,w,lag,depth,i,before)
    const [x2,y2]=schoolPoint(t+.211,d,lane,w,lag,depth,i,after)
    const dx=x2-x1,dy=y2-y1
    const plane=dx/sqrt(dx*dx+47)
    const turn=atan2(dy*plane,sqrt(dx*dx+83))
    const roll=cos(rollPhase(x,y)+i*.12)
    const shadow=.67+.21*depth
    const hinge=step(180,196)
    const glint=.55+.39*sin(.021*x+.15*y-t*5)+.11*cos(i*3.67)
    const silver=mixInk('#456773','#ffed9b',limit(.38+.64*roll))
    const col=mixInk(silver,'#fffeda',.25*hinge+.46*glint)
    const speed=clamp(hypot(dx,dy)/46,.11,1)
    const theta=i+t*(7.2+rand(1,4.7))+.46*sin(t+i)
    const beat=sin(theta)
    fade(shadow,()=>place(x,y,size*plane*(.53+.47*speed),turn,()=>{
      const tail=3.17*beat
      shape(col,[-8,0,-13,-1+tail*.48,-19,-4.1+tail,-17,tail,-19,4+tail,-10,1])
      shape(col,'M-11 0 Q-1 -7 13 0 Q5 5 -11 0')
      line('#fff4bc',.69,[-8,.61*beat,6,.1])
      oval('#182d42',8,-.17,.96)
      if(size>1.08)shape('#e5eabeae',[3,0,-4,1,-5,5+beat,2,1])
    },size*(1-.26*abs(beat))))
    if(abs(plane)<.99)oval(col+alphaHex(.81*(1-abs(plane))),x,y,size*2.69,size*2.64)
    if(playhead>191&&y<565){
      const strength=.52*step(564,493,y)*during(191,194,197,201)
      oval('#e6faf2'+alphaHex(strength),x+2*sin(t+i),y-14,size*11,size*.63)
    }
  })
}
function rollPhase(x,y){return .034*x-.021*y+2.13*t+.52*sin(.28*t)}
function reefFlow(){
  if(bay.down<122)return
  const k=step(122,577,bay.down)
  fade(k,()=>field(623,3015,j=>{
    const px=loop(rand(0,4104)+rand(6,28)*t-bay.left+90,4104)-90
    if(px< -28||px>1260)return
    const y=loop(rand(0,1490)+rand(1,4)*t,1490)-bay.down
    if(y< -14||y>689)return
    const v=current(px+bay.left,y+bay.down),size=rand(.32,2)
    const s=.15+.72*noise((px+bay.left)/120+t*.2,(y+bay.down)/84)
    oval('#ffefbe'+alphaHex(s),px+5*cos(t*.69+j),y+6*v,size,size*.85)
  }))
}

// A path of feeding impressions in a microbial mat. As each contraction
// travels down the segmented body the next part of the margin advances.
function dickinsonia(){
  if(!onScreen(2020,300))return
  const x=1918+limit((playhead-127)/36)*300+3.12*sin(t*1.86)
  const moves=[0,1,2,3,4]
  for(let i of moves){
    const xx=1901+62*i
    const opacity=step(xx+40,xx+84,x)
    if(opacity>0)fade(.55*opacity,()=>{
      oval('#102639',xx,bedY(xx)+38,42,10)
      ring('#40758a',2,xx,bedY(xx)+38,39,9)
    })
  }
  place(x,bedY(x)+36,1,atan2(bedY(x+49)-bedY(x-49),98),()=>{
    oval('#0a1c34',0,6,61,18)
    const shell=new Path2D()
    for(let i=0;i<60;i++){
      const a=i*TAU/60
      shell.lineTo(58*cos(a)+3.8*sin(t*1.86+cos(a)*4),17*sin(a))
    }
    shell.closePath()
    shape('#f3ae74',shell)
    clip(shell,()=>{
      for(let j=-12;j<13;j++){
        const x=j*4.7+3*sin(t*1.86+j*.31)
        line('#96474f',1.82,[x+13,-19,x,0,x+12,18])
      }
      line('#793443',2.7,[-61,0,61,0])
    })
  })
}
