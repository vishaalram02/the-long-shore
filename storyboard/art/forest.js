// The front moves across the canopy, then reaches the water. The glider,
// airborne particles, taller trees and small leaves take the same gust.
function windWorld(x){
  if(x>2843)return x
  return x+4300+1180*step(268,322)+2582*step(387,439)+878*step(459,504)
}
function gust(x,y=0,lag=0){
  return breeze(windWorld(x),y,lag)*1.53
}
// The coast behind the pod recedes with the camera. Pine and hardwood
// stands stay rooted on the ridge all the way into the sea fog.
function woodedPoint(row,base,tone){
  const forming=step(366.4,380)
  if(!forming)return
  const {haze,horizon,stone,left,winter}=bay
  const travelOut=step(5748,7197,left)
  const clearance=step(394+row*3.52,412+row*5.22)
  const haze0=mixInk(tone,haze,.18+(.57-.11*row)*travelOut)
  const color=mixInk(haze0,haze,.71*clearance)
  const air=forming*(1-clearance)
  const coast=x=>base-5*forming-(14+9*row+9*noise(x/51,32))*
    (1-.39*travelOut)*forming*(.16+.85*noise(x/152,row*71+32)+.17*noise(x/22,row*419))
  const spread=1.02-.68*travelOut
  const center=(left-4300)*.235+600
  fade(air,()=>{
    const sun=mixInk(color,haze,.31)
    const light=mixInk(color,haze,.14)
    const bark=mixInk(color,stone,.19)
    const colors=[bark,color,light]
    field(139,2791+row*31,i=>{
      const x=-380+i*24+rand(-18,15)
      const plant=center+(x-1143)*spread+(1143-center)*(.92-.5*travelOut)
      if(plant<center-715||plant>center+715)return
      const bank=step(.13,.83,noise(x/119,row+617))
      const taper=.17+.83*(1-.91*peak(x,894+row*81,183))
      const tall=rand(36,118)*bank*taper
      const age=ramp(367+rand(0,9),384+rand(1,8))
      const y=coast(plant)+2
      const h=tall*spread
      if(h<1||age<.0001)return
      if(i%4||h<25)spruce(plant,y,h,color,sun,i,winter,true,age)
      else broadleaf(plant,y,h*.0087,i,colors,age)
    })
    const leftEdge=floor((center-732)/12)*12
    const edge=rim(coast,leftEdge,leftEdge+1456,4)
    const tint=mixInk(color,stone,.18)
    const face=row===2?wash(horizon-31,horizon+2,color,tint,mixInk(tint,haze,.37)):color
    const bank=shape(face,[...edge,leftEdge+1456,horizon+6,leftEdge,horizon+6])
    line(haze+'42',1.15,edge)
    if(row===2)clip(bank,()=>{
      // A shallower bench below the tree line breaks into little outcrops.
      const dark=new Path2D(),lit=new Path2D()
      for(let i=0;i<edge.length-2;i+=6){
        const x=edge[i],y=edge[i+1],id=431+floor(x*.25)
        const side=habit(id)
        if(side<.23)continue
        const width=3+34*habit(id+97)
        const offset=27*habit(id+63)-8
        const foot=y+1+(horizon-y)*(.16+.41*habit(id+71))
        const path=side>.65?lit:dark
        path.moveTo(x,y-4)
        path.lineTo(x+width*.51,y-.71)
        path.lineTo(x+width+offset,foot)
        path.lineTo(x+offset,foot-1)
        path.lineTo(x+offset*.41,lerp(y,foot,.58))
      }
      shape(stone+'23',dark)
      shape(haze+'2b',lit)
      line(stone+'5c',1.4,edge)
    })
  })
}
// Continue the distant headlands a few pixels into the water. The tide
// picks out shingle at their feet while the wet faces darken the sea.
function distantShore(){
  const visible=during(370,386,399,415)
  if(!visible)return
  const {left,horizon:h,haze,stone,hill}=bay
  const shift=(left-4300)*.235
  const x0=floor((shift-48)/4)*4
  const samples=327
  const contact=[],outwash=new Array(samples*2),light=new Path2D()
  const ink=mixInk(stone,haze,.55+.39*step(395,414))
  for(let x=x0;x<x0+4*samples;x+=4){
    const sx=x-shift
    const bayhead=noise(x/114,418),shoal=noise(x/31,414)
    const inlet=step(.12,.74,bayhead*.76+shoal*.39)
    const wave=sin(x*.074-t*1.09)+.53*cos(x*.31-2.83*t)
    const y=h-3.4+inlet*(6.21+2.8*shoal+1.76*noise(x/8,16))+.44*wave
    contact.push(sx,y)
    const j=outwash.length-contact.length
    outwash[j]=sx
    outwash[j+1]=y+inlet*(4.82+2.43*wave)+1.38
    const flash=step(.4,1.11,wave)
    light.moveTo(sx,y+.86)
    light.lineTo(sx+flash*(9.5+8*shoal),y+.47)
  }
  fade(visible,()=>{
    shape(wash(h-3,h+14,hill+'70',stone+'31',hill+'00'),contact.concat(outwash))
    shape(wash(h-16,h+5,ink+'00',ink+'97',ink),[-58,h-16,...contact,1258,h-16])
    line(ink+'ca',1.22,contact)
    line(haze+'99',.94,light)
  })
}
function farForest(){
  const {horizon:h,forest,jungle,hill,stone,haze}=bay
  const [center,reach]=viewSpan(.235,4300)
  for(let row=0;row<3;row++){
    const base=h-22+row*11
    const k=lerp(.3,.8,row*.5)
    const dark=mixInk(hill,stone,k)
    const tone=mixInk(dark,haze,.38-.16*row)
    const shine=mixInk(tone,haze,.18)
    if(playhead>190&&playhead<381)field(99,3056+row*842,i=>{
      const x=rand(-420,1895),v=rand(.32,1)*(1-.65*peak(x,424,163))
      const fall=playhead>241&&playhead<281||playhead>355
      if(abs(x-center)>reach+v*(fall?1.85:.91)*(playhead<285?523:172))return
      const born=rand(190,209)
      const lean=rand(-.109,.123)
      const y=base-5-9*noise(x/63,43)
      const gap=step(.28,.6,noise(x/151,51+row*78))
      const angle=lean
      if(playhead<285){
        const high=523*v*(.63+.37*gap)
        const age=.23*step(born,born+13)+.77*step(199+i*.21,225+i*.096)
        groveTree(x,y,high,angle,i,age,tone,shine,false,false,row)
      }
      // Groves leave gaps for the far hillside to show through. The
      // seed belongs to this patch of ground, independent of the camera.
      if(playhead>272&&habit(i*381+row*37)>0.72-0.28*gap){
        const mass=step(272+i*.13,291+i*.18)
        groveTree(x,y,172*v*(.77+.23*gap),angle,i+211,mass,tone,shine,!!(i%4),true,row)
      }
    })
    const edge=rim(x=>base-(noise(x/33,4+row)*12+6)*max(forest,jungle,bay.bank),-431,2110)
    const ridge=step(378,369)
    if(ridge>0)fade(ridge,()=>shape(tone,[...edge,2116,h+4,-433,h+4]))
    woodedPoint(row,base,tone)
    forestSmoke(row,base,playhead>315)
    if(row===1)seed(375,()=>veil(h-43,haze,11,35,16))
  }
  if(forest>0)fade(forest*.53,()=>seed(4681,()=>veil(194,'#ffffba',17,102,24)))
}
function traps(){
  const active=during(234,263,268,304)
  if(!active)return
  const {horizon:h,haze,fire,stone,shadow,hill}=bay
  for(let j=0;j<4;j++){
    const x=718+j*79,y=h-(59+36*j)*active
    const steps=[x-108,h,x-64,y+.42*(h-y),x-34,y+23*active,x,y,x+153,y+4,x+217,y+34*active,1216,h-65*active]
    const crag=ridge(mixInk(stone,hill,j*.21),steps,6,h+1,j)
    clip(crag,()=>{
      for(let i=0;i<6;i++){
        const ys=y+14*i
        shape(shadow+'45',[x-134,ys+3,1220,ys,1220,ys+8,x-49,ys+12])
      }
      const track=edge([x+41,y-7,x-22,y+6,x-51,y+36,x-61,y+37,x-86,y+82,x-96,y+116],8,j+8)
      const prog=step(249+j*.65,260+j*.65)
      pen('#dc4823',fire*12,track,prog)
      pen('#ffa335',fire*3.2,track,prog)
      glow(x+29,y+3,170,165,'#ed4d0b',.62*fire)
    })
    fade(fire,()=>seed(535+j,()=>sparks(x+27,y+10,94,117,39)))
  }
  fade(fire,()=>seed(733,()=>veil(283,'#f84617',16,137,44)))
}
// A fan of reed stems starts in one sheath. Each blade has its own
// growth clock. Only the free end takes the full weight of the breeze.
function reeds(x,y,size,co,phase,leaf=1){
  if(size<=0||leaf<=.001)return
  const site=phase*419+floor(x)*83
  const bend=gust(x,y-18*size,.09)
  const p=new Path2D(),light=new Path2D()
  for(let j=-3;j<=3;j++){
    const seed=site+j*631
    const when=.033+.32*habit(seed)
    const grown=step(when,.73+.269*habit(seed+21),leaf)
    if(grown<.002)continue
    const px=x+size*j*1.81
    const length=(24+30*habit(seed+6))*size
    const root=j*.181+.14*(habit(seed+117)-.5)
    const open=step(.17,.94,grown)
    const tilt=bend*.39+.051*cos(2.44*t+phase+j)
    const h=length*grown
    const reach=root*(.36+.64*open)+tilt*grown
    const dx=h*sin(reach)
    const dy=h*(1-.58*(1-cos(reach)))
    const w=(.85+1.04*habit(seed+16))*size*step(0,.38,grown)
    const tipX=px+dx,tipY=y-dy
    const midX=px+.14*dx+h*.087*root,midY=y-dy*.71
    p.moveTo(px-w*.57,y)
    p.quadraticCurveTo(midX-w,midY,tipX,tipY)
    p.quadraticCurveTo(midX+w,midY+.06*h,px+w*.57,y)
    p.closePath()
    if(j%3===0){
      const bud=step(.75,1,grown)
      if(bud>.01)oval(co,tipX,tipY,w*.96*bud,w*2.32*bud,atan2(tipX-midX,midY-tipY))
    }
    if(j%2){
      light.moveTo(px,y)
      light.quadraticCurveTo(midX,midY+.03*h,tipX,tipY)
    }
  }
  shape(co,p)
  line('#d5d67843',.49*size,light)
}
function fernStand(x,y,radius,birth,death,colors,index){
  if(playhead<birth||playhead>death+8||x>3100&&!inLens(x,y,214*radius))return
  const lean=gust(x,y,.14)
  for(let i=0;i<9;i++){
    const seed=index*811+i*671+floor(x)
    const delay=i*.59+1.31*habit(seed)
    const u=step(birth+delay,birth+delay+7.14+3.41*habit(seed+17))
    const die=step(death-5+i*.49,death+3+i*.49)
    const k=u*(1-die)
    if(k<.004)continue
    const side=i<5?-1:1, size=radius*(.54+.35*noise(x+i*4,12)+.14*sin(i*4.75+index))
    const theta=side*(-.94+.274*(i%5)+.14*habit(seed+31)+.33*die)+lean*.059
    const tone=mixInk(colors[(i+index)%colors.length],bay.shadow,die*.94)
    const anchor=x+radius*(i-4)*3
    fade(step(.994,.57,die),()=>fern(anchor,y,side*size,theta,tone,mixInk(tone,'#c2d76e',.24),1,u,die,i+index))
  }
}
// Only one large scale tree falls in the foreground. Its lower trunk
// stays on the bank. The angle is set by where the crown meets the inlet.
const stand=[
  [4194,411,45,-.031,196,250],[4295,667,67,.127,192,252],
  [4401,519,78,-.094,203,259.16],[4517,455,50,-.143,205,250.17],
  [5133,484,72,.073,211,252],[5230,603,62,.02,207,247.89],
  [5347,523,84,.137,213,261.63],[5441,557,89,.192,209,249]]
const TREE_HIT=256.8
const bole=stand[4]
const hinge=()=>bedY(bole[0])-34
const resting=()=>-PI/2-Math.asin((637-hinge())/bole[1])
const barkY=x=>hinge()+(bole[0]-x)*Math.tan(-resting()-PI/2)-26
const trunkYears=i=>19.4+1.78*habit(i*83)
const trunkWidth=(w,age,grown)=>w*(.39+.61*step(.069,.94,age))*step(0,.18,grown)
// A broad trunk is a cantilever. A passing gust first moves the
// leaves, then loads the wood over a much longer interval. Sample
// the recent load in world time, including when seeking in reverse.
function stemLoad(x,y,i,sec){
  const delay=.37+.17*habit(451+i*203)
  const load=age=>airAt(x,y,age*delay,sec)-.16
  const pressure=.16*load(.41)+.38*load(1.3)+.31*load(2.36)+.15*load(3.62)
  const [ ,h,w]=stand[i]
  return pressure*.0124*h*clamp(69/w,.76,1.24)
}
function stemFlex(fraction,load){
  return load*fraction*fraction
}
function lycopod(data,i){
  const [x,h,w,rest,birth,breakAt]=data
  const y=bedY(x)
  const age=extension(ramp(birth,birth+trunkYears(i)),i,8)
  const grown=step(0,.686,age)
  const broken=step(breakAt-9.5,breakAt+.38)
  const hero=i===4
  const weathered=step(263+i*1.74,288+i*1.95)
  if(grown<.001||!onScreen(x,hero?652:271))return
  const cut=[64,46,153,85,34,78,171,41][i]
  const dark=mixInk(i%2?'#214942':'#163939','#241a29',broken)
  const tone=mixInk(dark,bay.shadow,.32*weathered)
  const amber=mixInk('#4f7251','#663839',broken)
  const rootH=min(cut,h*grown)
  const waist=trunkWidth(w,age,grown)
  const s=hero?1:1-.35*weathered
  const fixed=rootH*s
  c.save()
  c.translate(x,y+6)
  const jagged=[]
  const split=step(breakAt-.9,breakAt+1.68)
  const rake=(.5-habit(i*419+71))*.86
  for(let k=0;k<=12;k++){
    const q=k/12-.5,p=habit(i*179+k*61)
    const lean=waist*(q*.87+.023*sin(i+k))
    const shard=k%2===0?-.12:.29
    jagged.push(lean,-fixed-1+waist*split*(q*rake-.13*p-shard*p**2))
  }
  const base=shape(tone,[-waist,6,-.6*waist,-fixed*.56,...jagged,.56*waist,-.32*fixed,.88*waist,7])
  clip(base,()=>{
    snagGrain(waist,fixed,i,tone,amber,split)
    line(amber,waist*.15,[-.63*waist,0,-.28*waist,-fixed])
    line(amber+'99',1.6,[3,4,12,-.76*fixed])
    if(split>.004)fade(split,()=>{
      line(mixInk(amber,'#eba752',.41),1.4,jagged)
      for(let k=2;k<24;k+=4){
        const x=jagged[k],y=jagged[k+1]
        const depth=waist*(.16+.54*habit(i*27+k*43))
        shape(amber+'99',[x-1.16,y-1,x+1.71,y,x-1.42,y+depth])
        line(tone+'bd',1.18,[x-2,y,x-1,y+depth*.41,x-2.9,y+depth*.7])
      }
    })
  })
  c.restore()
  // Each crown falls out towards its own bank. The bole by the water
  // is the only one that reaches across the inlet.
  const load=stemLoad(x,y-h,i,t)
  const lean=rest
  const dir=x<4713?-1:1
  const duration=1.84+.93*habit(i*701)+.56*sqrt(h/600)
  const elapsed=playhead-breakAt
  const falling=hero?fallPose():treeBreak(h,cut,lean,dir,elapsed,duration)
  const impact=hero?falling.impact:falling.u**2.39
  const buried=hero?0:step(2.9,11.39+habit(i)*5,falling.after)
  const angle=hero?falling.angle:lean+falling.tip
  const L=max(0,h*grown-cut)
  const x0=hero?x:x+falling.travel
  const y0=y-fixed+(hero?0:falling.drop-.16*w*impact)
  const moss=step(271,302)
  // A sapling already has a terminal bud below the eventual break.
  // Carry it continuously on the leader as it clears that point.
  if(buried<1){
    const draw=()=>{
    c.save()
    if(!hero){
      const contour=rim(xx=>bedY(xx)+17,x-743,x+745,8)
      c.clip(outline([x-746,-337,x+746,-337,...reversePoints(contour)],true))
    }
    place(x0,y0,1,angle*step(0,29,L),()=>{
      const bound=1-impact
      const limitL=h-cut
      const bend=(u)=>stemFlex(u,load)*bound
      const shear=bend(L/limitL)
      if(L>.01){
      const trunk=new Path2D()
      // The diamond-shaped leaf bases run into the root flutes.
      // Keep the fracture hidden in the bark until the wood gives.
      const heel=min(waist*.69,fixed*.59)*step(0,32,L)
      const hold=1-step(.003,.36,impact)
      const reach=heel*hold
      trunk.moveTo(-waist*.51,10+reach*.59)
      trunk.quadraticCurveTo(-waist*.45,-L*.5,-waist*.319+shear,-L)
      trunk.lineTo(waist*.35+shear,-L)
      trunk.quadraticCurveTo(waist*.42,-L*.5,waist*.48,11+.31*reach)
      for(let k=7;k>0;k--){
        const q=k/8
        const fiber=habit(107*i+127*k)
        const tear=split*(1-hold)
        const drop=reach*(.23+.77*fiber)+tear*waist*(.36*fiber-.19)
        trunk.lineTo((q-.51)*waist,10+drop)
      }
      const p=shape(wash(-L,0,tone,mixInk(tone,amber,.24)),trunk)
      clip(p,()=>{
        // A row shares the same bending axis. Keep each scale and notch
        // attached to it, but submit the two inks just once per trunk.
        const scales=new Path2D(),scars=new Path2D()
        for(let j=-2;j<h/27+2;j++){
          const b=8-j*27
          if(b+2 < -L)break
          const offset=bend(min(1,abs(b/limitL)))
          for(let k=-3;k<=3;k++){
            const a=w*.15*(k+.5*abs(j%2))+offset
            scales.moveTo(a,b)
            scales.lineTo(a+waist*.066,b-13)
            scales.lineTo(a,b-25)
            scales.lineTo(a-waist*.069,b-13)
            scales.closePath()
            scars.moveTo(a-2,b-12)
            scars.lineTo(a+2,b-15)
          }
        }
        shape(amber+'89',scales)
        line(tone,2,scars)
        box(across(-waist*.44,waist*.47,'#dfb9633a','#0b143300','#081d3087'),-w,-h-12,w*2,h+heel+38)
        box(wash(-26,14+heel,tone+'00',tone+alphaHex(hold*.96)),-w,-26,w*2,53+heel)
        if(!hero&&split>.001){
          const scars=new Path2D()
          for(let j=0;j<9;j++){
            const a=waist*(habit(i*127+j*73)-.5)
            const notch=1+habit(i*19+j)*5
            const cut=14+41*habit(i*115+j*47)
            scars.moveTo(a,13)
            scars.lineTo(a-notch,3)
            scars.lineTo(a+notch*.71,-.5*cut*split)
            scars.lineTo(a,-cut*split)
          }
          line('#190e1a'+alphaHex(.78*split),1.91,scars)
          const hot=step(251.87,255)*split*step(.41,.12,impact)
          if(hot>.01)line('#ff9c39'+alphaHex(hot*.89),.94,scars)
        }
        if(moss>0)field(69,487,j=>{
          const a=rand(.21,.47)*w,b=-j*7
          oval('#6c833e',a,b,moss*rand(4,14),moss*rand(7,27))
        })
      })
      line(amber,1.72,[-waist*.49,0,-waist*.44+shear*.21,-L*.54,-waist*.32+shear,-L])
      if(hero){
        const char=step(246.34,264)
        field(32,18372,j=>{
          const r=rand(.19,.98)
          const start=rand(245.04,263.91)
          const k=step(start,start+4.81)
          if(!k)return
          const a=rand(-.26,.09)*w,b=-r*L
          const crack=[a,b,a+7,b-12,a+2,b-14,a+5,b-35]
          pen('#1a172a',k*rand(1.3,4.93),crack,k)
          fade(during(start+1,start+2.5,266,275),()=>pen('#fe7d28',1.3,crack,k))
        })
        pen('#231a26',4,[-.31*w,4,-.33*w,-11,-.17*w,-23,-.12*w,-38,.23*w,-17,.37*w,-24],step(245,253))
      }
      skirt(x,y,L,waist,bend,limitL,i)
      }
      leafCushions(x,y,L,limitL,waist,age,i,bend,angle)
      place(shear,-L,1,0,()=>scaleForks(x,y-L,waist,age,broken,bound,tone,amber,i))
    })
    c.restore()
    }
    if(hero)fallWood(draw,angle)
    else {
      fade(1-buried,draw)
      if(falling.after>0&&falling.after<2.1){
        field(13,4191+i*7,j=>{
          const age=falling.after-rand(.01,.38)
          if(age<=0)return
          const p=x0+rand(.09,.76)*L*dir
          const xx=p+rand(17,34)*age
          const yy=bedY(p)-rand(15,42)*age
          const q=step(0,.23,age)*step(1.65,.31,age)
          glow(xx,yy,19+51*age,16+23*age,bay.haze,.35*q)
          if(j%2)oval(amber,xx,yy-154*age*(1-age),4.14*q,1.81*q,8*age+i)
        })
      }
    }
  }
  snagRoots(x,y,waist,i,tone,amber,broken,grown)
  if(hero){
    hingeSplinters(x,y,waist,angle)
    // The torn hinge and the mass of roots support the right end.
    const rr=step(251,TREE_HIT)
    const dark=mixInk(tone,'#382332',rr)
    place(x,y,step(0,.53,grown),0,()=>{
      const heel=rim(dx=>bedY(x+dx)-y+14+11*noise(dx/18,27),-69,92,5)
      shape(dark,[-69,heel[1],-46,-4,-28,-39,-16,-51,5,-42,29,-44,38,-12,75,19,...reversePoints(heel)])
      for(let j=0;j<6;j++){
        const a=j*11-25
        line(amber+'9c',2.25,[a*.74,-34-6*sin(j),a*.89,-14,a*2.9,20+6*sin(j)])
      }
      shape(amber+'7c',[3,-40,30,-44,41,-12,87,20,49,9])
    })
  }
}
function reversePoints(list){
 const result=[]
 for(let j=list.length-2;j>=0;j-=2)result.push(list[j],list[j+1])
 return result
}
function livingTrunks(){
  for(const [i,tree] of stand.entries())lycopod(tree,i)
}
const opposite=x=>404-62*peak(x,129,163)-86*peak(x,1067,317)-41*noise(x/315,6)-7*noise(x/31,3)-61*peak(x,2211,241)
// The river has undercut this bank in shelves. Cache the outlines,
// bedding planes and boulders in the bank's own coordinates. Only the
// light, waterline, plants and distant end of the spit need to move.
const waterEdge=x=>421+27*noise(x/106,8)+8*noise(x/31,18)
let riverBluff
function cutBank(){
  const facets=Array.from({length:9},()=>new Path2D())
  const points=[]
  for(let x=-1400;x<=1970;x+=5)points.push({
    crest:opposite(x),wet:waterEdge(x),land:step(1621,1970,x),sea:step(1594,1970,x)
  })
  const polygon=(k,x,y,...p)=>{
    const layer=facets[k]
    layer.moveTo(x,y)
    for(let i=0;i<p.length;i+=2)layer.lineTo(p[i],p[i+1])
    layer.closePath()
  }
  // Distinct outcrops, with a shallow tilt shared by nearby strata.
  field(87,15541,i=>{
    const start=-1118+34*i+rand(-35,18)
    const rate=.19*(noise(start/212,45)-.48)
    const w=rand(28,114)
    const height=rand(.18,.78)
    const y=lerp(opposite(start),waterEdge(start),height)
    const h=rand(8,47)
    for(let j=0;j<4;j++){
      const x=start+rand(-.36,.49)*w
      const a=x-rand(.34,1.32)*w,b=x+rand(.17,.67)*w
      const q=y+rate*(x-start)+j*.24*h
      const m=q+rand(-9,4)
      const top=m-(x-a)*rate
      const end=q+(b-x)*rate
      const r=rand(3,.41*h+4)
      const k=j%3
      polygon(k,a,top,x,m-2,b,end,b-r,end+.49*r,x+r,m+r,a+.37*w,top+.28*r)
      polygon(3,a,top-1,x,m-3,b,end,x,m-1,a+12,top+1)
    }
  })
  field(260,25581,i=>{
    const x=rand(-1050,1700),y=waterEdge(x)-rand(0,58)
    const w=rand(3,28),h=rand(2,9)
    polygon(i%4,x-w,y,x-2,y-h,x+w,y-.8*h,x+.3*w,y+1)
  })
  // Leave mudflats between the deeper cuts. A rock catches light on
  // its upstream facet, with a wet, much darker foot in the water.
  const glints=[]
  field(147,45327,i=>{
    const x=-1060+i*18.6+rand(-15,13)
    const size=.14+.86*step(.21,.72,noise(x/117,13))
    const w=rand(9,42)*size,h=rand(4,21)*size
    const y=waterEdge(x)-rand(.1,6)
    const a=x-.14*w+rand(-.33,.35)*w,b=x+rand(.14,.65)*w
    const ya=y-h,yb=y-rand(.47,.94)*h
    const u=x-w,v=x+w
    polygon(4,u,y,a-w*.25,ya+3,a,ya,b,yb,v,y-.47*h,v+4,y+1,x,y+1)
    polygon(5,u,y,a-w*.25,ya+3,a,ya,b,yb,a+.14*w,.51*(y+yb),x-.35*w,y)
    polygon(6,u,y,a-w*.25,ya+3,a,ya,b,yb,a+.09*w,ya+2,a-.29*w,ya+5)
    polygon(7,x-.65*w,y-1,x,y-h*.32,v+3,y-1,v+7,y+1,u,y+1)
    if(i%2===0)glints.push({x,y:waterEdge(x)+1.6,w:7+w*.96,phase:rand(0,TAU)})
  })
  field(391,94612,()=>{
    const x=rand(-1026,1574),y=waterEdge(x)-rand(2,34)
    const w=rand(.87,4)
    facets[8].moveTo(x+w,y)
    facets[8].ellipse(x,y,w,w*.43,0,0,TAU)
  })
  return {points,facets,glints}
}
function riverMargin(){
  const {horizon:h,hill,haze,stone,shadow,fire}=bay
  const reach=bay.left-4300
  const left=max(-1400,floor10(reach*.67-161)),right=min(1970,left+1550)
  if(left>=1970)return
  const bank=riverBluff||(riverBluff=cutBank())
  const lift=15*(1-bay.bank)
  const yAt=x=>lerp(opposite(x)+lift,h-3,step(1621,1970,x))
  const bankAt=x=>max(yAt(x)+.3,lerp(waterEdge(x),h-3,step(1594,1970,x)))
  const ridge=new Path2D(),edge=new Path2D(),shore=[]
  for(let x=left;x<=right;x+=5){
    const {crest,wet,land,sea}=bank.points[(x+1400)/5]
    const y=lerp(crest+lift,h-3,land)
    ridge.lineTo(x,y)
    shore.push(max(y+.3,lerp(wet,h-3,sea)))
  }
  const grove=new Path2D()
  grove.moveTo(left,-889)
  grove.lineTo(right,-889)
  for(let i=shore.length-1;i>=0;i--){
    const x=left+i*5
    ridge.lineTo(x,shore[i])
    edge.lineTo(x,shore[i])
    grove.lineTo(x,shore[i])
  }
  ridge.closePath()
  const [center,extent]=viewSpan(.67,4300)
  const lit=mixInk(hill,haze,.29)
  const base=mixInk(shadow,stone,.31)
  const inks=[shadow+'32',hill+'3e',stone+'7a',lit+'41',base,stone,lit+'ab',shadow+'82',lit+'87']
  shape(wash(292,454,hill,stone,base),ridge)
  clip(ridge,()=>{
    for(let i=0;i<bank.facets.length;i++)shape(inks[i],bank.facets[i])
  })
  line(mixInk(haze,stone,.43),1.38,edge)
  // Broken reflections slant with the same wind that moves the reeds.
  const gleams=new Path2D()
  for(const {x,y,w,phase} of bank.glints){
    if(abs(x-center)>extent+65)continue
    const a=phase+1.49*t
    const dx=x+5.2*sin(a)
    const dy=y+.74*sin(a*1.61)
    const len=w*(.57+.39*cos(a))
    gleams.moveTo(dx-len,dy)
    gleams.quadraticCurveTo(dx,dy+1.57,dx+len,dy-.39)
  }
  line(haze+'87',1.04,gleams)
  const forestGreen=['#2b5a45','#567238','#67883f','#244941']
  c.save()
  c.clip(grove)
  field(92,1521,i=>{
    const x=-745+37*i+rand(-22,22)
    if(x>1880||abs(x-center)>extent+738)return
    const y=yAt(x)+2
    const w=rand(.41,1.21)*(1-.62*peak(x,458,326))
    const n=.59+.4*noise(x/500,2)
    const h=w*(82+133*n)
    const fall=playhead>241&&playhead<281||playhead>355
    const radius=max(128,h*(fall?1.94:1.04)*(playhead<285?1.68:1))
    if(abs(x-center)>extent+radius)return
    const tilt=rand(-.103,.116)
    const start=rand(172,202)
    const key=i%4
    const onset=235+rand(0,13),ash=257+rand(0,8)
    const a=during(start,start+12,onset,ash)
    const rank=.62*ramp(start,start+16)+.38*ramp(start+6*habit(i*310),start+18+10*habit(i*37))
    const b=ramp(270+rand(0,16),289+rand(0,11))
    const rise=ramp(367+rand(0,12),385+rand(0,14))
    const patch=rand(.08,.44),shoot=rand(.5,1.1)
    const plants=max(a,min(b,step(360,355)),rise)
    const by=bankAt(x)
    const rooted=step(0,.42,max(plants,rank*step(286,260),b*step(379,360)))
    if(rooted>0){
      const cast=min(by-y,34)*rooted
      const spread=(9+64*patch)*rooted
      const dx=spread*(.43+1.71*habit(i*691))
      shape(shadow+'34',[x-spread*.38,y+1,x+.32*spread,y-1,x+dx,y+.5*cast,
        x+dx+.18*spread,y+.87*cast,x+dx*.46,y+.51*cast,
        x+dx*.61,y+.83*cast,x+.11*spread,y+.54*cast])
    }
    if(playhead<304){
      groveTree(x,y,h*1.68,tilt,i,rank,stone,hill,false,false)
      if(a>.01)reeds(x,y,shoot,mixInk(forestGreen[key],shadow,fire),i,a)
    }
    if(b>0&&playhead<400){
      groveTree(x,y,h,tilt,i+413,b,mixInk(stone,shadow,.32),stone,!!(i%5),true)
    }
    if(rise>.001){
      const size=h*(.82+.23*noise(x/98,77))*(1-step(1467,1970,x)*.68)
      const dark=mixInk(stone,shadow,.22)
      if(i%4)spruce(x,y,size,dark,mixInk(dark,haze,.16),i+151,0,true,rise)
      else broadleaf(x,y,size*.0086,i+83,[shadow,dark,stone],rise)
    }
    if(plants>.39&&abs(x-center)<extent+93){
      const growth=(plants-.39)/.61
      const height=(16+47*patch)*(.61+.71*habit(881*i))
      grasses(x-30,by-7,66,height,base,18,.19,growth)
      if(i%3)grasses(x-22,by-8,47,height*.82,mixInk(stone,hill,.53),11,.17,growth)
    }
  })
  c.restore()
  if(playhead>240&&playhead<288)fade(fire,()=>seed(453,()=>veil(428,'#ff864a',11,31,24)))
  if(playhead>271&&playhead<349)distantHerd()
}
function undertow(){
  riverBurn()
  marshLight()
}
function airborn(){
  // Spores are torn from the upper fronds. The gust that carried them
  // through the light reaches the insects just after the canopy.
  const n=during(201,228,242,259)
  if(n>0)fade(n,()=>{
    field(218,4600,i=>{
      const f=loop(rand()+t*rand(.04,.12))
      const x=lerp(3944,5741,f)
      const y=rand(0,561)-54*sin(i*2+f*6.3)
      const dx=gust(x-4300,y)*39
      const warm=peak(x,4762,211)
      fade(.36+.6*warm,()=>oval('#fff3ac',x+dx,y+12*sin(f*10),rand(.39,2.34)))
    })
  })
  if(t>184&&t<232)inletReeds()
  if(t>211&&t<254)griffinFlight()
  if(playhead>215&&playhead<252){
    const [x,y,yaw,roll]=travel([[215,5780,285,3.27,.2],[226,5397,332,3.38,.45],[231,4979,170,3.34,.08],
      [235,4851,245,3.53,-.21],[239,4576,214,2.91,.42],[243,4206,149,2.36,.57],[252,3243,196,2.6,.1]])
    smallFlier(x,y+18*sin(t*2.1),.28+.063*sin(t*.74),yaw,.12*sin(t*1.7),roll,87)
  }
}
function nearFerns(){
  const colors=['#245741','#688036','#183d34','#375f40','#689f4a']
  const green=['#507837','#1e4637','#345535','#6b8c38','#183638']
  const stem=['#567740','#3b663c','#748e49','#214936']
  const {fire,black}=bay
  // Rhizomes send up clusters at different times. Only leaves move in wind.
  const p=[[4156,.33],[4228,1.26],[4370,1.38],[4528,1.04],[4674,.73],[4923,.92],
    [5079,.95],[5247,.67],[5345,.53],[5513,.76],[5858,.58],[6074,1.08],
    [6205,1.21],[6376,.65],[6525,.81],[6595,1.33],[6727,1.24]]
  for(const [i,[x,s]] of p.entries()){
    if(!onScreen(x,401))continue
    const y=bedY(x)
    if(x<5437)fernStand(x,y+18,s,191+1.92*i,240+15*noise(x,59),colors,i)
    fernStand(x,y+9,s,273+14*noise(x,28),353+2.2*noise(x,44),green,i)
    fernStand(x,y+21,s*.84,369+12*noise(x,91),422,stem,i)
  }
  field(118,6112,i=>{
    const x=4081+i*22+rand(-13,13)
    if(!onScreen(x,135))return
    let y=bedY(x)+6
    if(!inLens(x,y,104,151))return
    const h=rand(.51,1.91)
    const a=during(181+i*.13,200+i*.17,241+rand(0,11),260)
    const b=during(270+i*.086,290+rand(0,19),353+rand(0,3),359+rand(0,3))
    const j=during(367+rand(0,13),393,404,417)
    const size=max(a,b,j)
    if(size>.005){
      const col=mixInk(pick(colors),bay.shadow,max(fire,black,.18+.17*habit(i*777)))
      reeds(x,y,h,col,i,size)
      if(i%4===0)grasses(x,y+7,45,43*h,col,39,.09,size)
    }
  })
}
function forestSection(){
  depth(1,()=>{
    if(playhead<286)forestDust()
    if(playhead<278)undertow()
    mossBank()
    ambush()
    if(playhead<353&&bay.left<5660)livingTrunks()
    if(playhead<285)fallingScales()
    if(playhead>281&&playhead<398)denRocks(false)
    if(playhead>TREE_HIT&&playhead<355&&bay.left<5500)logAndShoots()
    nearFerns()
    // The ledge always overlaps the same plants, including the moment
    // the sky goes dark. The animal passes between the two rock faces.
    if(playhead>281&&playhead<398){
      if(playhead>356&&playhead<391){
        fade(during(356.71,363,386.4,390),denTrail)
        littleMammal()
      }
      denRocks(true)
      riverstone()
    }
    if(playhead<263)airborn()
    if(playhead>298&&playhead<409)blossomBough()
    if(playhead>244&&playhead<295)coalbed()
  })
}

// The fallen bole stays. A fern spreads from cracks on its sunlit face.
function fiddle(x,y,size,born,phase){
  const id=floor(x)
  const variety=habit(id)
  const length=181+72*variety
  if(!inLens(x,y,(length+60)*abs(size)+7))return
  const k=step(born,born+9.71+1.8*habit(id+23))
  if(k<.003)return
  const full=59
  const segments=full*min(1,k*1.083)
  const light=habit(id*21)
  const pos=step(265,281)
  const main=mixInk('#26634c','#5a8642',light)
  const tip=mixInk('#dae77c','#b3c062',pos)
  const far=mixInk('#467737','#29613c',light)
  const orientation=(size<0?-1:1)
  const mass=limit(length/196)
  const air=airAt(x,y-length,.22)
  const color=step(272,295)
  const shade=mixInk('#20172b','#17303b',color)
  const upper=mixInk(main,'#8cbe45',.21)
  const budding=step(.002,.14,k)
  oval(shade+'bf',x,y+1,12*budding,3.41*budding,-.19)
  fade(budding,()=>{
    const h=length*abs(size)*k
    const cast=orientation*h*.46+47*air
    const path=new Path2D()
    path.moveTo(x,y)
    path.quadraticCurveTo(x+33,y+13,x+cast,y+h*.143)
    line(shade+'8b',5.81,path)
  })
  const axes=[[-1.76,1.49],[-1.54,1.76],[-1.84,1.56],[-1.43,1.38],[-1.71,1.32]]
  const [initial,bend]=axes[phase]
  place(x,y,size,-.12*orientation+.16*(variety-.5),()=>{
    const spine=[]
    const ribs=new Path2D(),bright=new Path2D(),dim=new Path2D()
    let px=0,py=0,tipAngle=initial
    const open=step(.43,.941,k)
    const wind=orientation*(air-.19)
    for(let j=0;j<=Math.ceil(segments);j++){
      const f=min(j,segments),v=f/full
      const flow=.063*sin(t*1.73+phase-4*v)+.023*cos(3.12*t-x*.07-9.41*v)
      // The shaft is laid down in its final arc. Loading bends only
      // the outer part of the frond once the pinnae have opened.
      const theta=initial+bend*v+.22*v*v*open+v*(wind*.32+flow)
      tipAngle=theta
      const vx=cos(theta),vy=sin(theta)
      const ds=j?length/full*min(1,f-j+1):0
      px+=vx*ds;py+=vy*ds
      spine.push(px,py)
      if(j<9||j%2!==0||j>segments)continue
      const width=pow(positive(sin(PI*limit((v-.155)/.84))),.72)*(1.19-.46*v)
      for(const side of [-1,1]){
        const start=v*.925+.006+.019*habit(id*11+j*33+side)
        const unfurl=step(start,min(.999,start+.118+.059*habit(j+53*id)),k)
        const w=unfurl*width
        if(w<.002)continue
        // Each blade first points along the stem, then the two ranks
        // separate. The lower rank is foreshortened as it turns away.
        const l=side*w*(22.7+13.1*habit(id+j))*(.46+.54*unfurl)*(side<0?1:.77+.12*variety)
        const q=side*.09+theta+.034*sin(2.38*t-v*8+phase+side)
        const length=unfurl*(2.14+4.3*habit(j*193+id))+17*w
        const a=cos(q),b=sin(q)
        const nx=px+a*length-b*l,ny=py+b*length+a*l
        const crease=[px,py,px+a*length*.38-b*l*.61,py+b*length*.38+a*l*.61,nx,ny]
        const hue=side<0?mixInk(upper,tip,(phase?.13:.23)*pos):far
        const col=mixInk(hue,tip,.23*v+.37*(1-unfurl))
        const lobe=new Path2D()
        lobe.moveTo(px-2*a,py-2*b)
        lobe.quadraticCurveTo(crease[2]-a*9*w,crease[3]-b*9*w,nx,ny)
        lobe.quadraticCurveTo(crease[2]+a*7*w,crease[3]+b*7*w,px+a*4,py+b*4)
        shape(col,lobe)
        const midrib=side<0?bright:dim
        midrib.moveTo(px,py)
        midrib.lineTo(crease[2],crease[3])
        midrib.lineTo(nx,ny)
        if(w>.12){
          for(let r=0;r<4;r++){
            const f=.15+.19*r
            const xx=lerp(px,nx,f)-a*1.71*w
            const yy=lerp(py,ny,f)-b*1.71*w
            ribs.moveTo(xx,yy)
            ribs.lineTo(xx+3*w*a-3*b*side*w,yy+3*w*b+3*a*side*w)
          }
        }
      }
    }
    line('#ffed8bc3',.86,bright)
    line('#acc854a9',.86,dim)
    line('#26482a6b',.57,ribs)
    line('#234d34',4.55*mass*budding,spine)
    line(mixInk('#a9cb5a',main,.21*open),2.33*mass*budding,spine)
    fernTip(px,py,tipAngle,open,budding*(phase===0?1.24:1.09),upper,tip,phase===0)
    // Strings of reflected sunlight travel from the stalk to the tip.
    for(let j=0;j*2<spine.length;j+=2){
      const v=j/full,q=spine[j*2],r=spine[j*2+1]
      const gleam=step(.79,1,sin(.027*x+.071*r+1.21*t+v))
      if(gleam>.03)oval('#ffed94'+alphaHex(gleam*.79),q,r,1.41,1.83)
    }
  },abs(size))
}
function coalbed(){
  const {fire,shadow}=bay
  const q=during(244,258,267,280)
  if(q>0){
    field(132,8783,i=>{
      const u=ramp(240+rand(0,15),269+i*.06)
      if(u>=1||u<=0)return
      const x=rand(4111,5282)+u*336+43*sin(7*u+i)
      const y=rand(-211,156)+760*u**1.65
      const v=rand(3,11)
      if(y>bedY(x)+20)return
      oval(i%3?shadow:'#c66b35',x,y,v,v*.21*cos(t*2+i)**2+.38,cos(t*2+i)+u*.7)
    })
    fade(fire,()=>{
      seed(817,()=>sparks(4810,673,522,436,83,'#ffb647'))
      for(const [n,x] of [4420,5133,5312].entries()){
        const y=bedY(x)+7
        const v=during(250+n,256+n,262+n,270+n)
        if(v<.01)continue
        boleFire(x,y,v,n)
      }
    })
  }
}
function logAndShoots(){
  charAndMoss()
  if(playhead>264){
    for(const [x,size,start,i] of [[4964,1.17,265.23,0],[4952,-.84,269.45,3],[5020,.7,271.62,1],[4821,-.84,272.36,2],[5086,.57,273.31,4]])
      fiddle(x,barkY(x)+7,size,start,i)
  }
}
function distantHerd(){
  const far=[bay.hill,mixInk(bay.hill,bay.stone,.58),bay.stone,'#af9665','#d4bc7e']
  const [center,extent]=viewSpan(.67,4300)
  for(let j=0;j<6;j++){
    const x=-460+(playhead-273)*(39+j*.73)-j*124+57*sin(j*4.41)
    const y=456+5*sin(j),k=.22+.15*abs(sin(3*j))
    if(abs(x-center)>extent+521*k+18)continue
    const d={id:j+9,coat:far,stride:139,s:k,x,y,rest:0}
    oval('#262e3e63',x,y-2,171*k,13*k)
    const cycle=TAU*(x/(k*d.stride)+cyclePhase)
    const bob=2.63*cos(2*cycle-.46)
    const p={x,cycle,hip:bob+1.8*sin(cycle+.13),shoulder:2.71*cos(2*cycle+1.31),
      bob,shift:3.72*sin(cycle-.61),look:0,speed:.93,breathe:0,drink:.04+.28*(1+sin(t*.37+1.89*j))}
    const neck=neckPath(d,p,t)
    const legs=limbPhase.map((v,i)=>hindFoot(d,p,i))
    place(x,y,k,0,()=>giantInk(d,p,neck,legs,true))
    for(let i=0;i<4;i++){
      const q=legs[i]
      const held=q.foot.held
      if(held<.003)continue
      const xx=x+q.dx*k
      const water=y-1+.37*swell(xx,y)
      oval('#f6d782'+alphaHex(.64*held),xx,water-1,31*k*held,.91)
      ring('#f7e1a6'+alphaHex(.37*held),.78,xx,water,44*k,7*k,0,PI)
    }
  }
  distantGliders()
}
