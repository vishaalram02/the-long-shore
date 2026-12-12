// The den and the path along the root share a crest line. Dust settles
// along upper edges and is washed from the rocks when it starts raining.
const den=6022
const smallPath=[
    [365,den+18,0,0,0],[366.4,den+18,.69,-.63,-.31],[367.7,den+20,.45,-.51,-.21],
    [369,den+24,.86,-.54,-.45],[370,den+27,.86,-.46,-.16],
    [371.9,den+128,1,-.08,-.07],[372.6,den+157,1,-.01,.21],
    [374,den+227,1,-.01,-.05],[375.5,den+251,1,-.37,-.24],
    [377.78,den+251,1,-.41,.46],[378.7,den+251,1,-.43,.56],
    [379.28,den+251,1,-.36,-.2],[380,den+251,1,-.12,.01],
    [381,den+308,1,.12,.01],[381.4,den+367,1,.16,.01],
    [382.62,den+468,1,-.11,-.19],[384.3,den+476,1,-.19,-.14],
    [386,den+684,1,-.01,.12],[390,den+871,.6,-.05,.1]
  ]
const shrewDistance=monotonePath(smallPath)
const ledge=[[-81,673],[4,647],[59,634],[113,629],[165,633],
 [205,630],[227,622],[261,602],[286,579],[304,574],[337,578],
 [405,603],[462,622],[523,612],[640,591],[779,630]]
const denFloor=x=>travel(ledge,x-den)[0]+3.1*(noise(x/26,61)-.5)+1.54*(noise(x/9,45)-.5)
const powder=()=>during(357.4,368.21,373.2,385)
function stoneCover(points,id,depth){
  const cover=powder()
  const edge=polyline(points)
  const dark=mixInk(bay.shadow,'#222134',.47),sky=bay.haze
  field(62,19281+id,i=>{
    const u=rand(.03,.96)
    const [x,y]=edge(u)
    const l=rand(3,19)
    const light=rand(.13,.6)
    const len=.00079*l
    line(i%2?dark+'86':sky+'38',rand(.5,1.71),[x,y+3+light*14,x-l*.31,y+l*.35+5,x-l*.78,y+l+3])
    fade(cover*.79,()=>line(i%3?'#b9ac9e':'#747084',max(.13,depth*light),[x,y-.59,...edge(u+len)]))
  })
  if(cover>.002)fade(cover,()=>{
    const lineA=[],lineB=[]
    for(let j=0;j<=104;j++){
      const u=j/104
      const [x,y]=edge(u)
      const [x1]=edge(u+.007)
      const amt=min(1,(x1-x)*.4)*(.13+.82*noise(x/19,id))*depth*cover
      lineA.push(x,y+2.63)
      lineB.unshift(x,y-amt)
    }
    shape(wash(-67,18,'#b5a7999c','#6c667c80'),lineA.concat(lineB))
    line('#cdb295a6',1.24,lineB)
  })
}
function denTrail(){
  const cover=powder()
  if(t<356.71||t>390)return
  const surface=rim(denFloor,den+41,den+637,3.6)
  const support=reversePoints(rim(x=>denFloor(x)+12+14*noise(x*.024,54),den+41,den+637,3.6))
  const tone=mixInk(bay.shadow,'#595166',cover*.73)
  const path=shape(wash(573,659,bay.stone,tone,bay.shadow),surface.concat(support))
  clip(path,()=>{
    line('#1a193793',3.5,surface)
    field(156,30277,i=>{
      const x=den+rand(4,621),y=denFloor(x)+rand(.5,36)
      const w=rand(1.66,22.7)
      shape(i%2?bay.shadow+'5d':bay.hill+'61',[x-w,y,x,y-2,x+3,y+7,x-w*.61,y+6])
    })
  })
  const ash=mixInk('#987d79','#aba194',step(362,369))
  const travelX=shrewDistance(t)
  fade(cover,()=>{
    field(388,8553,i=>{
      const x=den+rand(35,621)
      const yy=denFloor(x)
      const dy=rand(-2,11)
      const marked=step(x-11,x+13,travelX)
      const stamp=peak(loop(x-den,23),9,6.2)*peak(dy,1.2,4.1)
      const ink=mixInk(ash,bay.shadow,marked*stamp)
      oval(ink+'a1',x,yy+dy,rand(.62,8.3),rand(.17,1.6),rand(-.59,.34))
    })
  })
  if(t<375)field(128,7613,i=>{
    const sec=rand(358.37,373.42),age=t-sec
    if(age< -4.3||age>1.54)return
    const x0=den+rand(7,594),y0=denFloor(x0)+rand(-.4,5)
    const col=i%4?'#ffdfba':'#312038'
    const a=rand(.39,.93)*during(-4.27,-2.83,.26,1.52,age)
    const x=x0+min(0,age)*35+sin(age*2.74)*9*min(1,-age)
    const y=y0+min(0,age)*93
    oval(col+alphaHex(a),x,y,rand(.81,4.23),rand(.29,1.31),.91*sin(4.14*age+i)*step(.4,-.1,age))
  })
  // Under the wet ash small shoots uncurl at the edge of the path.
  if(t>369)field(32,1282,i=>{
    const x=den+rand(48,592),y=denFloor(x)+rand(8,36)
    const at=rand(369.29,386.3)
    const growth=step(at,at+rand(4.2,9.1))
    const h=rand(11,52)*growth
    if(h>.06){
      const k=gust(x,y,.11)+.22*sin(i*37)
      const bow=.16*sin(i*41+1.4)
      const stem=new Path2D()
      stem.moveTo(x,y)
      stem.quadraticCurveTo(x+h*bow,y-h*.5,x+h*k,y-h)
      line('#3e6350',.42+.8*growth,stem)
      for(let j=0;j<3;j++){
        const b=1-j*.23,side=j%2?1:-1
        const open=step(.61-.19*j,.99-.19*j,growth)
        const length=h*(.16+.19*habit(173*i+17*j))*open
        const start=x+h*b*(2*bow*(1-b)+b*k)
        const angle=-PI*.5+side*(.32+.8*open)+.43*k
        oval(j%2?'#768746':'#8eac58',start+cos(angle)*length*.48,y-b*h+sin(angle)*length*.48,.51*length,.18*length,angle)
      }
    }
  })
}
function shrewPose(sec){
  const [,peep,angle,head]=travel(smallPath,sec)
  const x=shrewDistance(sec)
  const away=step(369.85,371.67,sec)
  const ahead=shrewDistance(sec+.046),behind=shrewDistance(sec-.046)
  const speed=(ahead-behind)/.092
  const run=step(3.87,39,speed)
  const stride=45
  const frequency=TAU*(x-den-251)/stride
  const up=sin(frequency*2+.61)
  const bodyPitch=atan2(denFloor(x+26)-denFloor(x-26),52)
  const tilt=lerp(angle,bodyPitch,away*(.49+.34*run))+.061*run*cos(frequency)
  const rest=denFloor(x)-4.33-1.86*run
  const y=lerp(bedY(den)+81-peep*77,rest+3.59*run*up,away)
  const wash=during(376.45,377.38,378.65,379.22,sec)
  const fx=frequency
  const look=peak(sec,375.18,.34)+.71*peak(sec,379.6,.23)+1.24*peak(sec,383.94,.41)
  const headAngle=head+.061*sin(sec*4.12)+.132*wash*sin(sec*15.1)-.179*look+.037*run*cos(2*fx+.5)
  const s=.88,ct=cos(tilt),st=sin(tilt)
  const world=(u,v)=>[x+s*(u*ct-v*st),y+s*(u*st+v*ct)]
  const local=(px,py)=>[((px-x)*ct+(py-y)*st)/s,((py-y)*ct-(px-x)*st)/s]
  return {sec,x,y,away,s,tilt,headAngle,look,world,local,run,frequency,stride,wash}
}
function shrewTail(p,light,dark){
  let [x,y]=p.world(-29,-14)
  let angle=.56+p.tilt
  const lineA=[],lineB=[],rim=[]
  for(let i=0;i<=35;i++){
    const u=i/35
    const phase=t*3.42-4.37*u
    const target=denFloor(x-4)-8-8.1*sin(u*4.82+phase*.82)-6*abs(sin(u*PI))
    const atBase=-p.tilt+.062*sin(phase-.91)
    const goal=lerp(atBase,atan2(target-y,25),step(0,.41,u))
    const angleLimit=.72
    angle+=.32*(clamp(goal,-angleLimit,angleLimit)-angle)
    const w=lerp(3.71,.56,u)
    lineA.push(x-w*sin(angle),y-w*cos(angle))
    lineB.unshift(x+w*sin(angle),y+w*cos(angle))
    rim.push(x-w*sin(angle)*.63,y-w*cos(angle)*.63)
    x-=3.66*cos(angle)
    y=min(y+3.66*sin(angle),denFloor(x)-2)
  }
  shape(dark,lineA.concat(lineB))
  line(light,1.13,rim)
}
const shrewPhases=[.506,.017,.034,.487]
function shrewStep(p,i){
  const back=i%2===0,near=i>=2
  const z=stridingFoot(p.x,den+251,p.stride,shrewPhases[i],.62)
  const ground=x=>denFloor(x)+(near?1.37:-1.58)
  const x=z.x+(back?-21:21)
  const edge=den+(near?44:53)
  const ledge=back?0:step(365.52,366.18,p.sec-(near?0:.13))
  const walk=back?step(370.14,370.98,p.sec):step(369.92,370.43,p.sec-(near?0:.17))
  const [tx,ty]=p.world(back?-17:19,-9)
  const fx=lerp(lerp(tx,edge,ledge),x,walk)
  const fy=lerp(lerp(ty,ground(edge),ledge),ground(x)+z.y,walk)
  // During the wash, follow the underside of the moving muzzle in head
  // coordinates. The far paw cups the chin and the near paw rubs the cheek.
  const rise=back?0:step(near?.02:.08,near?.92:1,p.wash)
  const sweep=15.1*t+(near?.2:-.88)
  const cheekX=(near?25:19)+4.3*cos(sweep)
  const cheekY=(near?10.87:15.23)+4.62*sin(sweep)
  const ca=cos(p.headAngle),sa=sin(p.headAngle)
  const [u,v]=p.local(fx,fy)
  const pawX=lerp(u,31+cheekX*ca-cheekY*sa,rise)
  const pawY=lerp(v,-39+cheekY*ca+cheekX*sa,rise)
  const tilt=atan2(denFloor(fx+7)-denFloor(fx),7)-p.tilt
  const pawAngle=lerp(tilt+.86*z.roll*walk,p.headAngle-.81-.32*cos(sweep),rise)
  return {back,near,pawX,pawY,pawAngle,rise,fx,fy,walk,z}
}
function shrewLeg(p,foot,col){
  const {back,near,pawX,pawY,pawAngle,rise,z}=foot
  const sx=back?-21:16,sy=back?-22:-24
  const dx=pawX-sx,dy=pawY-sy
  const bend=clamp(1-hypot(dx,dy)/51,0,1)
  const kx=sx+dx*.49+(back?1:-1)*(4+12*bend)
  const ky=sy+dy*.51+5*z.swing*(1-z.swing)+6*rise
  const hock=pawX-(back?7.41:1.74+3*rise)
  const heel=pawY-4.27+6*rise
  const dark=near?col.coat:col.shadow
  const light=near?col.fur:col.coat
  if(near&&back){
    oval(col.coat,sx,sy,14.24,13.58,.42)
    for(let j=0;j<6;j++)line(col.fur+'8c',.87,[sx+5-j*3,sy-12+j*.76,sx+2-j*3,sy-10+j])
  }
  const limb=new Path2D()
  limb.moveTo(sx,sy)
  limb.lineTo(kx,ky)
  limb.lineTo(hock,heel)
  limb.quadraticCurveTo(hock+1.22,pawY,pawX,pawY)
  line(dark,back?6.39:4.77,limb)
  line(dark,back?11.33:7.1,[sx,sy,kx,ky])
  line(light,1.34,[sx+3,sy+2,kx+1,ky,hock+1,heel,pawX+1,pawY])
  place(pawX,pawY,1,pawAngle,()=>{
    const end=back?9:6
    oval(near?col.trim:col.fur,end*.45,-.41,end*.69,2.18)
    for(let k=-1;k<=1;k++){
      line(light,1.36,[end-2,-.61,end+2.52+k*.8,k*1.21])
      line('#fce0ac',.73,[end+1.27,k-.43,end+3.26,k*1.18])
    }
  })
}
function shrewShade(p,feet){
  const {x,run,away}=p
  const radius=46+6*run
  if(away>.001)fade(.59*away,()=>{
    const ridge=[],shade=[]
    for(let j=-12;j<=12;j++){
      const u=j/12
      const sx=x+u*radius,y=denFloor(sx)
      ridge.push(sx,y-.27)
      shade.unshift(sx,y+(1-u*u)*7.2)
    }
    const ink=bay.shadow
    shape(across(x-radius,x+radius,ink+'00',ink,ink,ink+'00'),ridge.concat(shade))
  })
  for(const {fx,fy,walk,z,rise} of feet){
    const weight=walk*z.held*(1-rise)
    if(weight>.001){
      const a=atan2(denFloor(fx+7)-denFloor(fx),7)
      oval(bay.shadow+alphaHex(weight*.83),fx+2.5,fy+1+2.5*sin(a),8.52,1.97,a)
    }
  }
}
function shrewTracks(p,feet){
  const dust=powder()*.84*p.away
  if(dust<.003)return
  for(let i=0;i<4;i++){
    const stepInfo=feet[i].z
    if(stepInfo.u>.4)continue
    const x=stepInfo.station+(i%2?21:-21)
    const y=denFloor(x)
    const f=stepInfo.u/.4
    fade(sin(PI*f)*dust*p.run,()=>{
      glow(x-8*f,y-4*f,17*f+2,11*f+1,'#b8a593',.39)
      field(13,361*i,j=>{
        const dx=rand(-25,12),dy=rand(4,17)
        oval('#ddd0b497',x+dx*f,y-dy*4*f*(1-f),rand(.43,1.75),rand(.41,.83))
      })
    })
  }
}
function shrewFace(p,col){
  const {shadow,coat,trim,fur}=col
  const groom=p.wash
  const blink=max(groom*peak(loop(t-377.83+1,1.81),1,.34),peak(t,366.48,.12),peak(t,370.31,.092),peak(t,373.51,.096),peak(t,377.83,.41),peak(t,378.49,.14),peak(t,383.26,.089))
  const startle=peak(t,367.18,.21)+peak(t,374.86,.23)+peak(t,379.19,.21)+peak(t,383.11,.12)
  const sniff=sin(t*16+1.31*sin(1.43*t))*(1-.74*groom)
  const nose=3+1.63*sniff
  place(31,-39,1,p.headAngle,()=>{
    oval(shadow,-6,-17,9,14,.11-.57*startle)
    shape(wash(-23,15,fur,coat,shadow),'M-21 6 Q-14 -24 5 -22 Q23 -21 29 -6 L53 3 Q33 20 9 16 L-11 11Z')
    shape(trim+'bd','M1 9 Q22 15 50 3 Q39 14 15 17 Q5 16 1 9')
    line(trim,1.37,'M1 -21 Q18 -23 30 -6 L50 2')
    for(let i=0;i<13;i++){
      const h=habit(i*102)*19-13
      line(fur+'ab',.61,[7,h,2,h+1.23,-1,h+4.11])
    }
    const lean=-.62-.51*startle+.113*cos(t*4.2)
    place(-7,-2,1,lean,()=>{
      oval(coat,0,-9,12.58,14.15)
      oval('#c67762',1,-9,9.38,11.2)
      oval(shadow,3,-6,6.6,8.24,.19)
      line(trim,.88,'M-12 -9 Q-9 -29 6 -21')
    })
    const glance=-2.34*p.look+1.37*sin(t*1.54)
    oval('#101024',16,-5,5,5.2*(1-.92*blink))
    fade(step(.55,.07,blink),()=>{
      oval('#faaf62a8',16+glance*.53,-3,2.93,.78)
      oval('#fff9c8',17+glance,-7,1.65)
      oval('#ffd498',14,-4,.54)
    })
    oval('#201629',52,nose,4.5,3,.15)
    oval('#fa997b',52.62,nose-1.41,.77,.54)
    line(shadow,.91,[31,10+sin(t*11)*.69,38,9.48,47,nose+3.4])
    for(let k=-2;k<=2;k++){
      const path=new Path2D()
      path.moveTo(33,4+.71*k)
      const tip=-1+k*8+sin(t*8+k)*1.9+sniff*1.63
      path.quadraticCurveTo(48,nose+3.46*k-2.63,71-abs(k)*2.44,tip)
      line('#fff9cea3',.68,path)
    }
  })
}
function littleMammal(p=shrewPose(t)){
  if(playhead<365||playhead>393)return
  if(p.x>6768)return
  const {x,y,tilt,run,away,s}=p
  const hind=bay.black
  const shadow=mixInk('#482437','#1b1931',hind)
  const coat=mixInk('#8d4937','#372738',hind)
  const trim=mixInk('#efac5c','#ef9c73',hind)
  const fur=mixInk('#d76b36','#a16c61',hind)
  const col={shadow,coat,trim,fur}
  const feet=shrewPhases.map((_,i)=>shrewStep(p,i))
  shrewShade(p,feet)
  const draw=()=>{
    if(away>.001)fade(away,()=>shrewTail(p,fur,shadow))
    place(x,y,s,tilt,()=>{
      shrewLeg(p,feet[0],col);shrewLeg(p,feet[1],col)
      const breath=1+.039*cos(4.43*t)+.017*run*sin(2*p.frequency)
      place(0,0,1,0,()=>{
        const body=shape(wash(-52,0,fur,coat,shadow),'M-49 -17 C-47 -48 -24 -62 7 -49 Q22 -41 36 -41 L44 -23 Q20 -4 -8 -7 Q-36 -3 -49 -17')
        clip(body,()=>{
          shape(trim+'ae','M-31 -11 Q-4 -6 20 -18 Q25 -24 41 -31 L52 3 L-37 2')
          field(176,193,i=>{
            const x=rand(-44,31),y=rand(-52,-12)
            const v=1.38*sin(t*2.5+i*.3)
            line(i%3?shadow+'89':trim+'ae',rand(.37,1.07),[x,y,x-3.32+v,y+3.4])
          })
        })
        line(trim,1.72,'M-48 -21 Q-37 -62 4 -49 Q27 -40 38 -41')
      },breath)
      shrewLeg(p,feet[2],col)
      shrewFace(p,col)
      shrewLeg(p,feet[3],col)
    })
    shrewTracks(p,feet)
  }
  if(away<1){
    const l=bedY(den)
    clip([den-39,l+7,den-49,l-6,den+8,l-69,den+100,l-48,den+200*away+153,l-139*away-25,den+200*away+150,l+9+69*away,den+28,l+19],draw)
  }else if(x<6508)draw()
  else{
    // After it runs behind the right outcrop there is no visible path
    // out the other side. Let the tail disappear along the same ledge.
    clip([6150,396,6708,396,6708,691,6150,691],()=>fade(step(6764,6715,x),draw))
  }
}
