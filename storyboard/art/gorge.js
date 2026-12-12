// The ledge on the seaward side. The channel follows the fault connecting
// summit and headland. The same travel-time coordinates carry its foam,
// pulses of runoff and the last pieces of broken ice down to the lip.
const reaches=181
const gorge=(()=>{
  const width=[],center=[],grade=[],travel=[],part=[]
  let total=0
  for(let i=0;i<=reaches;i++){
    const f=i/reaches
    const [x,y]=springPoint(f)
    const [a,b]=springPoint(f-.009),[c,d]=springPoint(f+.009)
    const pitch=(d-b)/(c-a)
    const w=8.14+6.71*noise(x/72,89)+3.1*noise(x/24,46)-min(4.71,pitch*6.6)
    const s=step(.934,1,f)
    const elbow=(noise(x/34,88)-.5)*6.1+(noise(x/9,31)-.5)*2.23
    width.push(lerp(w,10.47,s))
    center.push([x,y+elbow*(1-s)])
    grade.push(pitch)
    let fork=0
    for(const g of [.414,.664,.791,.916])fork+=peak(f,g,.017)
    part.push(fork)
    // Conservation of discharge gives faster flow in the constrictions.
    if(i)total+=w*(1-.38*fork)/(1+1.5*positive(pitch))
    travel.push(total)
  }
  const time=travel.map(a=>a/total)
  const inverse=Array.from({length:301},(_,i)=>{
    const f=i/300
    const j=max(1,time.findIndex(q=>q>=f))
    return j-1+ramp(time[j-1],time[j],f)
  })
  const u=f=>{
    const k=clamp(f*300,0,299.999)
    return lerp(inverse[floor(k)],inverse[floor(k)+1],k%1)
  }
  return {width,center,grade,time,u,part}
})()
function channel(){
  if(bay.left+600+621/bay.zoom<843)return
  const {stone,shadow,hill,hot}=bay
  const {dark,mid,light,white,spec}=riverInk()
  const {width,center,grade,time,u,part}=gorge
  const samples=[]
  const top=[],bottom=[],line0=[],line1=[],old=[],bank=[]
  const strength=step(1,3.19,t)*step(27,20.5,t)+during(25,31,68,81)+during(98,103,127,138)
  const contact=shoreLight(1197,416,hot*.53)
  for(let i=0;i<=reaches;i++){
    const [x,y]=center[i]
    const q=creek(i/reaches)
    const w=width[i]
    const wave=.66*sin(time[i]*104-t*7.3)+.59*cos(time[i]*73-t*4.39)
    const air=step(0,.31,q)
    const half=w*clamp(1.02*sqrt(q),0,1.23)
    const level=y+2.66-3.41*q+wave*air
    const edge=(noise(x/14,21)-.5)*6.21+1.27*sin(x*.31)
    top.push(x,y-w-2.36+edge)
    bottom.unshift(x,y+w+4.79+edge)
    line0.push(x,level-half*.84)
    line1.unshift(x,level+half*.99)
    old.push(x,y+w+5*noise(x/9,12))
    bank.push(x,y+15+w*.39+edge)
    samples.push([x,level,half,air])
  }
  const trench=shape(contact.crack,[...top,...bottom])
  clip(trench,()=>{
    line(contact.right,12.28,bank)
    line(contact.front,6.38,old)
    field(132,38151,j=>{
      const k=floor(rand(19,reaches))
      const [x,y]=center[k]
      const r=rand(.92,7.76),d=width[k]*rand(-1,1)
      const v=pick([contact.left,contact.rim,contact.front,contact.right])
      oval(v+'ab',x,y+d,r,r*.41,grade[k]-.11)
    })
  })
  line(contact.top,1.87,top)
  if(strength>.001)fade(strength,()=>{
    const water=shape(mid,[...line0,...line1])
    clip(water,()=>{
      const shadowSide=[]
      const rolls=[]
      for(let k=0;k<=reaches;k++){
        const [x,y,h]=samples[k]
        const wave=sin(82*time[k]-t*6.73)
        shadowSide.unshift(x,y+h*(-.23+.17*wave))
        rolls.push(x,y+.49*h+h*.28*sin(time[k]*95-t*7.22))
      }
      shape(dark+'b1',[...line0,...shadowSide])
      shape(light+'97',[...rolls,...line1])
      // Vortices split around a line of stone noses and merge again.
      // Each line follows a streamline through the change of cross-section.
      const loc=(progress,cross)=>{
        const i=u(progress),k=floor(i),m=i-k
        const a=samples[k],b=samples[k+1]
        const dx=lerp(a[0],b[0],m)
        const v=lerp(a[1],b[1],m)
        const depth=lerp(a[2],b[2],m)
        const p=lerp(part[k],part[k+1],m)
        const arc=lerp(cross,Math.sign(cross)*(.62+.32*abs(cross)),p)
        return [dx,v+depth*arc]
      }
      field(303,197161,i=>{
        const k=loop(rand()+t*rand(.112,.141))
        const j=floor(u(k))
        if(samples[j][2]<.14)return
        const w=rand(.001,.039)
        const shift=rand(-.92,.91)
        const v=rand(.49,2.26)
        const p=[...loc(k,shift),...loc(k+w*.5,shift),...loc(k+w,shift)]
        const col=i%4===0?spec:i%4===1?dark:i%4===2?white:light
        line(col+alphaHex(.91*samples[j][3]),v,p)
      })
    })
  })
  if(t>103&&t<126)meltCaravan()
  for(let i=0;i<=reaches;i+=3){
    const f=i/reaches
    if(f<.21)continue
    const [x,y,w,amount]=samples[i]
    if(grade[i]>.28&&amount>.053&&strength>.01){
      const o=.39+.35*noise(x/19,t*2.94)
      const d=amount*o
      const path=[x-4,y-.79*w,x-1,y-w*.31,x-3,y+w*.4,x+.89,y+.87*w]
      line(light+alphaHex(d),2.26,path)
      if(i%9===0)line(white+alphaHex(d),1,path)
      if(hot>.001&&i%9===3)glow(x,y,52,34,'#fe5519',amount*.59*strength*hot)
    }
    if(part[i]>.62&&part[i]>=part[i-3]&&part[i]>=(part[i+3]??0)){
      const h=4+2*noise(x,19)
      const stones=shoreLight(x,y,.21*hot)
      const yw=center[i][1]-2.11
      const path=[x-11,yw+1,x-3,yw-h,x+3,yw-h+1,x+9,yw+3,x-3,yw+4]
      shape(stones.front,path)
      shape(stones.top,[x-11,yw+1,x-3,yw-h,x+3,yw-h+1,x,yw-2])
      if(amount>.03){
        const a=loop(t*1.39+f)
        line(white+alphaHex(.85*amount*strength),1.13,[x-11,y-2,x-8,y-h,x+1,y-h-1])
        ring(light+alphaHex(.82*amount*(1-a)),1.32,x+a*12,y,10+a*7,3+4*a,.52,4.69)
      }
    }
  }
  // Prismatic basalts end at different heights on the near side. Broken
  // caps and small cascades catch a second bounce of light from the river.
  field(30,61023,i=>{
    const k=min(reaches,29+i*5)
    const f=k/reaches
    const [x,y]=center[k]
    if(abs(x-600-bay.left)>600/bay.zoom+94)return
    const w=rand(11,31)
    const h=rand(67,132)
    const q=creek(f)
    const notch=width[k]+11+rand(-4,12)-18*noise(i,4)
    const py=y+max(5.64,notch)
    const glow=hot*peak(y,397,86)*.53
    const light0=shoreLight(x,y,glow)
    basalt(x,py,w,h,light0,571+i*149,rand(-.34,.21))

    if(i%5===2&&q>.49){
      const ledge=positive(q-.49)
      const a=x-w*.59
      const from=y+3
      const power=step(0,.46,ledge)
      const path=[a-13,from,a-5,py-6,a+4,py-2,a+9,py+2,a+9,py+14,a+11,py+29,a+13,py+56]
      const u=polyline(path)
      pen(mid,6.74*power,path,power)
      pen(light+'ab',3.08*power,path,power*.89)
      for(let n=0;n<8;n++){
        const f=loop(t*.91+n/8)
        const exists=step(f,f+.16,power)
        if(exists<.01)continue
        line(white+alphaHex(exists),1.43,[...u(f),...u(f+.041)])
      }
    }
  })
}

// The long pour. The surface parcel at age dt still has the discharge and
// horizontal speed it had on leaving the ledge. Adjacent parcels stretch
// as the vertical component of velocity increases. The edges atomize first.
function riverInk(){
  const a=flowColors(true),b=flowColors(false)
  const rain=step(21,31)
  for(const k in a)b[k]=mixInk(a[k],b[k],rain)
  return b
}
const fallFlight=1.19
const dropAt=(age,across=0,clock=t)=>{
  const departure=clock-age*fallFlight
  const Q=creek(1,t-departure)
  const depth=sqrt(positive(Q))
  const flow=step(0,.82,Q)
  const speed=43+31*flow+3.22*sin(departure*2.97)+2.26*cos(departure*4.87)
  const line=1.34*sin(6.83*departure+.82*across)+1.04*cos(3.99*departure)
  const p=.071*age+.929*age*age
  const spread=(3.31+23*age+11*age**3)*depth
  const x=1417+(speed+1.8*age)*age+spread*across+age*line
  const z=435+177*p
  const y=z-(1-p)*(across*8.31+1.64)*depth+line*(.44+age*.74)
  return [x,y,Q]
}
function longJet(colors,hot){
  if(bay.left+600+621/bay.zoom<1357)return
  const {white,light,mid,dark,bed,spec}=colors
  const strength=max(creek(1),creek(1,.68),creek(1,1.2))
  const deep=step(.031,.98,strength)
  if(strength<.001)return
  fade(step(0,.067,strength),()=>{
    function band(a,b,color,phase=0,wiggle=.06){
      const forward=[],back=[]
      for(let j=0;j<=44;j++){
        const f=j/44
        const d=wiggle*sin(6.87*f-t*6.81+phase)*(.53+.31*cos(t*3+phase+f*4))
        const [x,y]=dropAt(f,a+d),[xx,yy]=dropAt(f,b+d)
        forward.push(x,y);back.unshift(xx,yy)
      }
      return shape(color,[...forward,...back])
    }
    const top=creek(1)
    // Wet mineral bed in the shadow under the arch, visible at low flow.
    glow(1415,497,46,111,'#0a2642',.46*strength)
    // Wetness belongs on the wall. It cannot cast a black band across
    // the open sea behind the sheet.
    const sh=wash(417,488,'#12233500','#12233553','#12233500')
    const path=[]
    for(let j=0;j<=21;j++){
      const y=422+j*5.81
      const x=1411+18*noise(3,j*.27)
      path.push(x,y)
    }
    shape(sh,[...path,1386,546,1393,482,1377,435])
    const a=dropAt(0,.94),b=dropAt(0,-.94)
    const intake=9*sqrt(top)
    if(top>.001){
      const arch=during(101,106,110,113)
      const start=1382+23*arch,midX=1402+7*arch
      const v=1.16+.84*sin(t*4.26)
      const line0=[start,431.2+v-intake*.62,midX-3,434.2-v-intake*.86,
        midX+4,434-intake,1416,a[1]-1,1422,a[1]+.9]
      const path=[...line0,1421,b[1],1414,b[1]+1,midX,433.3+intake+v,start-2,431+intake*.66]
      shape(wash(422,448,dark,mid,light,mid),path)
      for(let j=0;j<16;j++){
        const q=loop(t*(.77+habit(91*j))+j*.173)
        const h=sin(j*3.91+2.16*t)
        oval((j%4?white:dark)+alphaHex(.72*sin(PI*q)),lerp(start,1422,q),433+intake*h*.83,2.61+4.81*habit(j*7),.32+.51*abs(h),.14*h)
      }
      line(white+'ad',1.18,line0.slice(2))
    }
    const rimLight=hot?wash(433,612,'#ff9519','#ff5113','#ee3216','#ffe269'):
      wash(427,612,'#fbffeda3','#85cfe4ed','#4994bcaf','#94c5d696','#fff9e0c7')
    const all=band(-1.04,1.03,bed+'ab',1.12,.098)
    clip(all,()=>{
      band(-.91,.87,rimLight,.69,.077)
      band(-.38,.13,(hot?white:light)+'9c',4.91,.28)
      band(.25,.42,dark+'81',1.54,.078)
      band(.61,.76,white+'8f',1.93,.16)
      band(-.86,-.67,white+'66',4.18,.16)
    })
    // Velocity advection makes the silk-like striations widen and break at
    // their downstream ends. A second, faster pulse rides the central seam.
    const lanes=[spec,white,light,mid,dark]
    field(202,69531,j=>{
      const a=rand(-1.36,1.37)
      const f=loop(t/fallFlight+rand())
      const len=rand(.012,.276)
      const [x,y,q]=dropAt(f,a)
      const depth=sqrt(q)
      const w=rand(.31,2.64)*depth*(1+.53*f)
      const strength=sin(PI*f)**.4*step(0,.18,q)
      if(w<.043)return
      const m=rand(-.07,.07)
      const stroke=[]
      const k=sin(t*2.67+f*3.1+j)
      for(let i=0;i<=4;i++){
        const h=i*.25
        const u=positive(f-len*(1-h))
        const [xx,yy]=dropAt(u,a+m*(1-h))
        stroke.push(xx+f*f*k*3.22,yy)
      }
      line(lanes[j%5]+alphaHex(strength*(j%5===0?.89:.61)),w,stroke)
      if(abs(a)>.78){
        const speed=dropAt(f-.011,a)
        const tilt=-atan2(x-speed[0],y-speed[1])
        const h1=f*rand(3,17)*Math.sign(a)
        oval(white+alphaHex(.78*strength),x+h1,y,w*.49,w*(.61+f*1.42),tilt)
      }
    })
    glow(1421,434,42,17,hot?'#ffc343':'#f9fff2',.56*deep)
  })
}
function plunge(sea,q,colors){
  const {white,mid,dark,spec,light}=colors
  const hot=t<29
  const x=sea[0],y=612
  const k=min(1,sqrt(q)),s=step(.005,.16,q)
  const shade=mixInk(bay.shadow,'#163c57',.34)
  const w=144+62*k
  const f=(px)=>swell(px,612)+2.44*sin(px*.088-4.6*t)*k
  // Aerosol and an aerated patch first appear at the toe of the
  // trickle. They follow the *arrival* point and its changing velocity.
  if(!hot)fade(step(.001,.032,q),()=>{
    const contact=12+31*k
    const flash=.47+.21*cos(t*6+x*.08)
    glow(x,y-1,contact*1.7,7+9*k,'#baf6ef',.32+.26*k)
    for(let i=0;i<9;i++){
      const phase=loop(t*(.67+habit(i*12))+.183*i)
      const px=x+(i%2?1:-1)*contact*phase*(.71+habit(7*i)*.76)
      const py=y+.34*f(px)+2.7*cos(i)+phase*2
      oval(white+alphaHex(.79*sin(PI*phase)),px,py,1.84+contact*.29,1.15*k+.69)
      if(i%2)oval(spec+alphaHex(sin(PI*phase)*.84),px,py-(8+12*k)*4*phase*(1-phase),.87,1.52)
    }
    oval(white+alphaHex(flash),x,y,contact*.67,1.91+2.7*k)
  })
  fade(s,()=>{
    // The rippling boundary between air and water turns into a curved
    // silvered ceiling as the camera follows the plume into the depth.
    glow(x+47,y+8,w*1.97,84,shade,.68)
    glow(x+23,y-5,w*1.49,31,light,.56)
    const start=1357,end=2417
    const p=rim(xx=>y+.74*f(xx),start,end,4)
    const bed=outline([...p,end,1100,start,1101],true)
    clip(bed,()=>{
      glow(x+246,y+3,682,241,shade,.53)
      box(across(start,end,shade+'00',shade+'4a',shade+'42',shade+'00'),start,604,end-start,502)
      glow(x+34,y+23,179,108,'#82ccda',.48*k)
      // Cloud of air in the down-flow. The core narrows, curls forward,
      // and becomes transparent as it divides into separate filaments.
      field(28,67231,i=>{
        const phase=loop(rand()+t*rand(.49,.93))
        const px=x+rand(-22,21)+phase**1.57*87+sin(5*phase+i)*17
        const h=y+phase*rand(82,195)
        const r=rand(31,61)*(.68+.73*phase)
        glow(px,h,r*1.39,r*1.31,i%2?'#c3eff1':'#6ae1dc',sin(PI*phase)**.61*k*.133)
      })
      field(97,13581,i=>{
        const x0=x+rand(-81,334)
        const u=loop(rand()+t*rand(.41,.92))
        const xx=x0+u*rand(40,96)
        const depth=rand(0,14)
        const h=y+depth+f(xx)*.83+.53*sin(t*4+i)
        oval((i%2?light:mid)+alphaHex(.38*sin(u*PI)*k),xx,h,rand(5,42),rand(.27,1.81))
      })
    })
    line(across(start,end,light+'00',light+'84',light+'23',light+'00'),1.24,p)
    for(let j=0;j<12;j++){
      const age=loop(t*(.29+.18*habit(j*512))+j*.23)
      const start=age*3
      const xx=dropAt(1,0,t-start)[0]+start*17
      const strength=.13+.6*step(0,.72,creek(1,start+fallFlight))
      const spread=(.18+age)*w*(.56+.62*habit(j*173))
      const top=[],bot=[]
      const phi=j*2.421+t*.28
      const alpha=strength*sin(age*PI)
      for(let i=0;i<=36;i++){
        const u=i/36,a=phi+u*(1.84+.78*habit(j*7))
        const a0=xx+cos(a)*spread,b0=y+sin(a)*spread*.153
        const wave=f(a0)*.46+cos(a*29+j)*.61
        const h=(1.97+1.47*cos(a*9))*sin(u*PI)*(.86+.29*age)
        top.push(a0,b0+wave)
        bot.unshift(a0,b0+wave+h)
      }
      shape((j%3?white:mid)+alphaHex(alpha),[...top,...bot])
    }
    const at=age=>creek(1,fallFlight+age)
    impactBoils(x,y,41,174,24,at,colors,hot,4116,1.63)
    // Lower-density foam from the impact drifts down-current in long
    // strings as the returning swells roll out from the sides.
    field(133,142723,j=>{
      const u=loop(rand()+t*rand(.174,.49))
      const side=j%4===2?-1:1
      const px=x+rand(-43,42)+side*rand(47,232)*u
      const py=y+rand(-11,14)+f(px)*.58+u*9*cos(u*12+j)
      const r=rand(.59,3.96)*sin(PI*u)**.53
      const hue=j%4===0?light:j%2?white:spec
      oval(hue+alphaHex(.76*(1-u)),px,py,2.13*r,.39*r)
    })
    field(32,85169,j=>{
      const u=loop(rand()+t*rand(.24,.57))
      const px=x+rand(-61,72)+147*u*u+47*u
      const py=y-rand(12,126)*u
      const r=rand(11,37)*(1+u)
      glow(px,py,1.4*r,r,hot?'#ffb75d':'#eef9f3',.23*sin(PI*u)*k)
    })
  })
}
function bubblePlume(){
  if(playhead<104||playhead>145)return
  // Both the deep tongue of entrained air and the shallower, recirculating
  // return originate at real impact positions, not the current waterfall.
  const bottom=bay.down+337.5+337.5/bay.zoom+6
  field(528,28621,i=>{
    const round=rand(4.81,9.32)
    const d=loop(t+rand(0,10),round)
    const u=d/round
    const from=t-d
    const [x0,y0,flux]=dropAt(1,rand(-.92,1.02),from)
    if(flux<.008)return
    const size=rand(.39,3.47)
    const fine=size<1.17
    const depth=(fine?rand(121,310):rand(37,194))*(1.15-.17*size)*sqrt(flux)
    const arc=(1-exp(-d*2.92))*(1-u*u)
    const curl=sin(6.93*u+i*.061)
    const x=x0+41*(1-exp(-d*.91))+rand(124,329)*u*u+sin(11.34*u+i)*d*3.7+
      29*arc*curl+rand(-14,14)
    const y=y0+arc*depth+cos(.021*x+3.71*d)*4.41*arc+rand(1,9)
    if(y>bottom||abs(x-bay.left-600)>600/bay.zoom+38)return
    const r=size*(.5+.5*u+.25*sin(PI*u))
    const alpha=(.28+.61*rand())*during(0,.09,.92,1,u)*step(0,.28,flux)
    if(alpha<.007)return
    if(i%31===0)glow(x,y,61,43,'#a4e5d6',.093*alpha)
    if(fine)oval('#e8fff4'+alphaHex(alpha),x,y,r)
    else{
      const angle=sin(4*t+i)*.18
      const w=r*(1.26+.16*curl),h=r*(.78-.14*curl)
      if(i%3===2)oval('#b2eeec'+alphaHex(.36*alpha),x,y,w,h,angle)
      ring('#ccefee'+alphaHex(.78*alpha),.62,x,y,w,h)
      oval('#fff6c9'+alphaHex(alpha),x-r*.43,y-r*.37,r*.36,r*.19,-.61)
    }
  })
}
function cataract(){
  if(playhead>145||abs(bay.left+600-1510)>600/bay.zoom+326)return
  if(bay.left+600+618/bay.zoom<1250||bay.down+328-342/bay.zoom>1024)return
  const colors=riverInk()
  const target=dropAt(1)
  if(t>86&&t<117)glacialBreak(false)
  longJet(colors,t<29)
  const volume=target[2]
  if(volume>.001&&bay.left+600+601/bay.zoom>1286)plunge(target,volume,colors)
  if(t>105&&t<138)glacialBreak(true)
  if(t>105&&bay.down+337+337.5/bay.zoom>604)bubblePlume()
}
