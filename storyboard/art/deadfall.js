// The bank gives way at the hinge. The torque of the overhanging crown
// increases as it swings away from vertical. Integrate that motion once
// and fit its duration, so that scrubbing has no stored simulation state.
const fallAngles=(()=>{
  let a=.061,w=.12
  const f=[a]
  while(a<1.781){
    w+=(1.35*sin(a)-.12*w)/240
    a+=w/240
    f.push(a)
  }
  return f
})()
function fallPose(sec=t){
  const dt=sec-TREE_HIT
  const w=step(246.18,252.14,sec)
  const v=ramp(252,TREE_HIT,sec)*(fallAngles.length-1)
  const i=min(fallAngles.length-2,floor(v))
  const raw=lerp(fallAngles[i],fallAngles[i+1],v-i)
  const free=(raw-fallAngles[0])/(fallAngles.at(-1)-fallAngles[0])
  const brace=1-free
  const impact=.073*w+.927*free
  const swing=dt<0?0:-.098*sin(9.61*dt)*exp(-4.27*dt)
  const angle=lerp(bole[3],resting(),impact)+swing
  return {angle,impact,brace}
}
// The surface lifts first at the end of the crown. The disturbance
// travels back up the length of the tree, then reflects off the banks.
function bogSurface(x,sec=t){
  const span=peak(x,4770,147)
  const local=sec-TREE_HIT+.083-(x-4684)/1176
  const heave=-11*peak(local,.21,.19)+4.68*peak(local,.52,.25)-
    4.22*peak(local,.84,.32)+2.59*sin(8.37*local)*peak(local,1.4,.69)
  return 618+1.42*swell(x,618,sec)+6.71*sin(.0071*(x-4797))+span*heave
}
// A finite area of open water lies between the two banks. Everything
// below the bed line, including a receding ripple, is hidden there.
function insideBasin(draw){
  const edge=rim(bedY,4470,5170,4)
  clip([4469,409,5174,409,...reversePoints(edge)],draw)
}
function fallWood(draw,angle){
  const dt=t-TREE_HIT
  if(dt<-1.57){draw();return}
  const near=step(-1.53,-.24,dt)
  const loaded=step(-.23,.11,dt)
  const light=step(6.32,1.56,dt)
  insideBasin(()=>{
    fade(.25*near,()=>{
      const x=5133+390*sin(angle),y=bogSurface(x)
      oval('#2c1927',x+15,y+2,164,11)
      oval('#341c2f',x-8,y+8,92,8,.01)
    })
    if(dt>-.35&&dt<6.72)fallWaves(dt,false)
  })
  // Keep the stump above the bank. The leftmost twigs lodge in the
  // opposite lip of mud and the crown is refracted below the waterline.
  const upper=[4350,-502,5527,-502,5527,610,5011,610,4939,688,4780,771]
  for(let x=4740;x>=4370;x-=6)upper.push(x,bedY(x)+6.4)
  clip(upper,()=>{
    atSurface(4488,618,722,dt<-.09?771:293,279,bogSurface,.395,
      near*.47,.32+.74*light*loaded,draw)
  })
  if(loaded>0){
    const edge=rim(x=>bogSurface(x)-.44,4660,4969,4)
    insideBasin(()=>{
      fade(.67*near*loaded,()=>{
        // The meniscus ends where the underside clears the surface.
        const f=edge.slice(0,2)
        for(let k=2;k<edge.length;k+=2){
          const x=edge[k]
          const bottom=hinge()+(bole[0]-x)*Math.tan(-angle-PI/2)+28
          if(bottom>=edge[k+1])f.push(x,edge[k+1])
        }
        line('#2e1729bd',3.21,f)
        line('#ffb258ac',1.38,f)
      })
    })
    fade(near*loaded,()=>field(61,6449,j=>{
      const xx=rand(4676,4905)
      const k=loop(rand()+t*rand(.27,.56))
      const light=sin(k*PI)*(.7+.3*cos(j+t*3.72))
      const y=bogSurface(xx)
      oval((j%4?'#ffc86c':'#39152a')+alphaHex(light),xx+16*k,y+rand(-2,9),rand(1,13)*light,rand(.51,1.63))
    }))
  }
  if(dt>-.38&&dt<6.98){
    insideBasin(()=>fallWaves(dt,true))
    fallCrest(dt)
  }
}
const cinderWater={dark:'#40162b',bed:'#472635',mid:'#754152',light:'#df9170',white:'#ffdea1',spec:'#fff7cc'}
function fallWaves(dt,front){
  for(let i=0;i<5;i++){
    const x=4699+i*41
    const y=bogSurface(x)
    const travel=dt+.06-.091*i
    const power=positive(1-i*.15)
    const factor=step(6.61,2.91,travel)*power
    const start=front?.02:PI
    if(factor<=.002)continue
    fade(factor,()=>{
      for(let k=0;k<3;k++){
        const u=(travel-.25*k)/(4.11+.91*k)
        bowWave(x,y,354-39*k,.17,u,start,3.16,'#ffcd70','#682436')
      }
      // The return wave is reflected from the opposite lip of the bar.
      bowWave(4609,614,302,.131,(travel-.73)/4.74,start,3.09,'#ffb46b','#5b2839')
      if(!front)return
      field(21,1841+i,j=>{
        const life=rand(2.2,5.42)
        const f=limit((travel-rand(.11,.94))/life)
        if(f<=0||f>=1)return
        const angle=rand(0,PI)
        const dx=cos(angle)*rand(172,358)*(1-(1-f)**1.57)
        const py=y+51*sin(angle)*sin(f*PI*.56)+swell(x+dx,y)
        const ink=j%2?'#ffce81':'#d88649'
        oval(ink+alphaHex(sin(PI*sqrt(f))*.76),x+dx,py,rand(1,17),rand(.52,1.79))
      })
    })
  }
}
function fallCrest(dt){
  if(dt<-.26||dt>2.91)return
  const start=4687
  const w=221
  const rim=[],back=[],lip=[],mist=new Path2D()
  for(let j=0;j<=109;j++){
    const u=j/109
    const a=start+w*u
    const local=dt+.13-u*.36
    const energy=positive(.91+.14*cos(.12*a)+.21*sin(a*.077)-.39*u)
    const f=limit(local/(.86+.23*energy))
    const h=4*f*(1-f)
    const x=a+(u-.53)*123*f+19.71*h*cos(a*.074)*energy
    const level=bogSurface(a)
    const offset=12*f+6*f*sin(a*.09)
    const splinter=sin(j*.67)+.71*cos(j*.26-5*t)+.54*cos(j*2.87)
    const rise=(23+48*energy+14*splinter)*energy*sin(PI*f)**1.19
    const y=level+offset-rise
    rim.push(x,y)
    back.unshift(x,level+offset+1.3)
    lip.unshift(x,lerp(y,level+offset,.27))
    if(j>0&&h>.016&&j%3===1){
      const s=energy*2
      const yy=y-1.81*h
      mist.moveTo(x+s,yy);mist.ellipse(x,yy,s,s*1.9,0,0,TAU)
    }
  }
  fade(during(-.14,.027,.69,1.2,dt),()=>{
    shape(wash(552,638,'#ffe39fe6','#ce7759cd','#7b3846b8'),rim.concat(back))
    shape('#ffeab68a',rim.concat(lip))
    line('#ffe6a6cf',1.32,rim)
    shape('#ffedabdc',mist)
  })
  // Jets form in succession along the lower limb. The trailing water
  // stays attached for a moment, then breaks up and lands in the pool.
  field(86,1092,i=>{
    const u=rand()
    const x=start+u*w
    const age=dt+.14-u*.36-rand(-.031,.31)
    const vx=(u-.39)*rand(96,311)+rand(-87,46)
    const gravity=531
    const velocity=sqrt(2*gravity*rand(27,149))*(.88-.21*u+.21*sin(u*12))
    const y=bogSurface(x)+rand(-1,11)
    const radius=rand(.79,3.77)*(1-.37*u)
    waterFinger(x,y,age,vx,velocity,gravity,radius,cinderWater)
  })
  field(211,30471,i=>{
    const a=rand()
    const u=dt+.13-.35*a-rand(.07,.54)
    if(u<0)return
    const vz=rand(21,411)
    const f=u/(vz*2/493)
    if(f>1)return
    const x=4667+a*236+rand(-112,117)*u
    const y=622-u*(vz-.5*493*u)+rand(-4,7)
    const r=rand(.46,1.89)
    const col=i%8?'#ffc676':'#3e2433'
    oval(col+alphaHex(.94*step(0,.061,f)),x,y,r,r*(1+.011*abs(vz-493*u)),u*.73+rand(-.31,.17))
  })
}

// Scars and furrows wrap around each surviving snag, with a ragged
// sliver of lighter heartwood where the upper trunk splintered.
function snagGrain(width,height,id,ink,wood,broken){
  if(width<3||height<4)return
  const dark=mixInk(ink,'#180e23',.46)
  const light=mixInk(wood,'#f5a758',.21+.37*bay.fire)
  const stripes=new Path2D(),splits=new Path2D()
  for(let i=0;i<13;i++){
    const p=habit(id*153+i*47)
    const dx=(p-.5)*width
    for(let j=0;j<=9;j++){
      const u=j/9
      const x=dx*(1.51-.74*u)+2.16*cos(4*u+i)+1.7*sin(9*u+id+i*2.31)
      const y=(-height-15)*u
      if(!j){stripes.moveTo(x,y);splits.moveTo(x+1.71,y)}
      else {stripes.lineTo(x,y);splits.lineTo(x+1.71,y)}
    }
  }
  line(dark+'97',2.68,stripes)
  line(light+'46',1.12,splits)
  fade(broken,()=>{
    const top=[]
    for(let j=0;j<=18;j++){
      const x=width*(j/18-.5)*1.21
      const k=habit(id*51+j+11)
      const y=-height+(.07+.15*k**2)*height+5.6*sin(j*1.41)
      top.push(x,y)
    }
    shape(wash(-height-14,-height+24,light,wood,ink),[-width,-height-28,width,-height-29,...reversePoints(top)])
    line(dark,1.6,top)
    for(let j=1;j<18;j+=2){
      const x=top[2*j],y=top[2*j+1]
      shape(light+'75',[x,y,x+1.79,y-18,x+6.44,y-27])
    }
  })
}
function snagRoots(x,y,width,id,tone,amber,snap,scale){
  if(scale<.21)return
  const a=step(.21,.71,scale)
  const heat=bay.fire*snap
  const edge=mixInk(amber,'#fb9341',.74*heat)
  const shade=mixInk('#0c1c27',tone,.31)
  const loss=id===4?1:1-.84*step(267+id*1.74,289+id*1.74)
  const w=width*a*loss
  fade(a,()=>{
    const off=step(196,255)*.34
    // Follow the ground under the roots. An oval at trunk height
    // would hang in the air on the steep side of the point.
    const ridge=[],toe=[]
    for(let j=0;j<=19;j++){
      const u=j/19
      const px=x+w*((u-.5)*2.73+off)
      const py=bedY(px)+1
      ridge.push(px,py)
      toe.unshift(px,py+(13+w*.22)*sin(PI*u)*(.59+.6*habit(id*73+j*9)))
    }
    shape(shade+'8d',ridge.concat(toe))
    for(let j=0;j<11;j++){
      const n=j/10
      const side=(n-.5)*2
      const dx=w*(side*.28-.04)
      const k=habit(1627+id*371+j*17)
      const x1=x+side*(.81+.96*k)*w
      const y1=bedY(x1)+18*a+4.73*sin(j)
      const y0=y-w*(.14+.31*k)
      const branch=[x+dx,y0,x+dx*1.74,y-5,x1-(x1-x)*.39,y1-11*a,x1,y1]
      const tip=branch.slice(2)
      line(shade,1.71+w*.096,tip)
      drawRounded(tone,[[x+dx-w*.09,y0],[x+dx*1.36-w*.17,y],[x1-7*a,y1+3*a],[x1,y1],[x1+6*a,y1-2*a],[x+dx*1.42+w*.17,y],[x+dx+w*.07,y0]])
      line(edge+'91',2.21*a,branch)
      line(shade+'ca',1.57*a,[x+dx-3,y0+9,x+1.82*dx-5,y,x1-4,y1])
      if(k>.56){
        const twig=[x1-.26*(x1-x),y1-8,x1-8,y1+6,x1+21*side,y1+13]
        line(shade,3.51*a,twig);line(edge+'ba',1.19*a,twig)
      }
    }
  })
}
function hingeSplinters(x,y,w,angle){
  const split=step(250.34,256.76)
  if(split<=.001)return
  const heat=during(250,258,264,275)
  const hue=mixInk('#8b523f','#ec8d44',heat)
  const ink=mixInk('#251628','#5b2529',heat)
  const pivot=hinge()
  const sa=sin(angle),ca=cos(angle)
  fade(split,()=>field(39,9274,j=>{
    const dx=rand(-.39,.42)*w
    const length=rand(21,71)
    const x1=x+dx*ca+length*sa
    const y1=pivot+dx*sa-length*ca
    const x0=x+dx
    const y0=pivot+rand(-18,23)
    const k=rand(.37,1)
    const endX=lerp(x0,x1,k)
    const endY=lerp(y0,y1,k)+rand(-6,12)
    const a=rand(2,9)
    const side=j%2?1:-1
    const dark=mixInk(ink,hue,.1+.31*k)
    shape(dark,[x0-a,y0+14,x0-a*.59,y0-8,endX,endY,x0+a,y0+9])
    line(side>0?hue+'bd':'#210e1ab6',1.34,[x0+side*a*.78,y0+8,endX,endY])
    shape('#2b192a',[x1-7,y1+4,x1,y1-1,lerp(x1,x0,.43),lerp(y1,y0,.43)-2])
  }))
  field(68,5485,j=>{
    const when=rand(253.9,256.96)
    const dt=t-when
    if(dt<0||dt>1.61)return
    const life=rand(.42,1.46)
    const u=dt/life
    if(u>=1)return
    const xx=x+rand(-31,18)+rand(-113,49)*dt
    const yy=pivot-rand(11,123)*dt+162*dt*dt
    const w=rand(.63,3.87)
    oval((j%3?'#492335':hue)+alphaHex(.93*step(.98,.56,u)),xx,yy,w,w*rand(1.31,4.67),j*.73+dt*rand(-7,6))
  })
}
