// The party walks through the foreground of the steppe. The foot at
// rest is a point on the trail. The body catches up to it, then passes
// over it. A turn is a pair of small steps, led by a glance.
const travellers=[
  {id:0,dir:-1,height:94,x:8663,y:609,arrive:444.91,depart:459.06,speed:77,stride:65,
    kneel:[444.76,446.11,457.52,458.98],wool:'#86403a',trim:'#ce9b68',rim:'#f5bb76'},
  {id:1,dir:-1,height:66,x:8619,y:570,arrive:448.6,depart:457.83,speed:69,stride:48,
    kneel:[448.52,449.46,456.11,457.28],wool:'#9b6040',trim:'#e5b581',rim:'#f5c393'},
  {id:2,dir:1,height:89,x:8532,y:606,arrive:445.68,depart:457.13,speed:79,stride:63,
    kneel:[448.39,449.91,454.12,455.66],wool:'#4a5160',trim:'#986a4c',rim:'#fbd29c'}
]
function walkTime(dt){
  return dt<=0?0:dt<.74?dt*dt/1.48:dt-.37
}
function campTrail(d,dist,out){
  const u=positive(abs(dist)-21)
  if(!out){
    if(d.id===2)return d.y+.3*walkTime(u/48)*48
    if(d.id===1)return d.y-12*step(0,64,u)+58*step(61,325,u)
    return d.y+21*step(0,311,u)
  }
  // Walk either behind the stones or around their near side. The path
  // then rises over the shoulder of the bank and down into the spruces.
  if(d.id===0)return d.y+18*step(0,58,u)*step(161,55,u)+127*step(97,569,u)
  if(d.id===1)return d.y+60*step(9,291,u)+86*step(196,571,u)
  return d.y+112*step(27,475,u)
}
// The last stride shortens before kneeling. Apply the same map to
// the body path and the world-space footholds, in either direction.
function paceAlong(distance){
  return distance*(1-.263*exp(-((distance/33)**2)))
}
function campPace(d,sec){
  const out=sec>=d.depart
  const v=out?(d.id===1?75:82):d.speed
  const distance=v*(out?walkTime(sec-d.depart):-walkTime(d.arrive-sec))
  const along=out?-1:d.dir
  // On the sloping approaches the low foot sets the pelvis height.
  // Sample around the weight transfer, not just under the spine.
  const offset=d.stride*.276
  const now=campTrail(d,distance,out)
  const a=campTrail(d,distance+offset,out),b=campTrail(d,distance-offset,out)
  const y=now+step(0,24,abs(distance))*max(0,a-now,b-now)*.92
  return {x:d.x+along*paceAlong(distance),y,along,distance,out}
}
// Two links in the plane of motion. As the body turns through frontal
// view, the foreshortened elbow or knee passes through the middle.
function bendJoint(a,b,upper,lower,side){
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const length=max(.001,hypot(dx,dy))
  const reach=(upper*upper-lower*lower+length*length)/(2*length)
  // Ease out of extension over the last few degrees. A hard square
  // root at the straight-leg limit creates a one-frame knee snap.
  const flex=upper-reach
  const u=upper-.5*(flex+sqrt(flex*flex+2.35))
  const height=sqrt(positive(upper*upper-u*u))*side
  return [a[0]+(dx*u+dy*height)/length,a[1]+(dy*u-dx*height)/length]
}
function campPose(d,sec){
  const {id,height,stride}=d
  const size=height/100
  const pace=campPace(d,sec)
  const {x,y,distance,out,along}=pace
  const bow=during(...d.kneel,sec)
  const crouch=id===1?.27*bow:bow
  const turn=id===2?step(455.52,457.08,sec):1
  const look=id===2?step(455.23,456.62,sec):1
  const facing=cos(PI*turn)
  const yaw=sin(PI*turn)
  const sky=id===1?during(451.19,452.15,454.32,455.68,sec):
    id===0?during(452.26,453.69,455.26,456.57,sec):
    during(451.96,453.16,454.05,455.18,sec)
  const air=airAt(x,y-height*.69,.08,sec)
  const cadence=TAU*distance/stride
  const gait=step(0,.61,max(d.arrive-sec,sec-d.depart))
  const breathe=sin(sec*(1.49+id*.18)+.68*id)
  const phase=gait*sin(cadence)
  const lift=id===0?during(444.98,446.25,446.86,447.97,sec):
    id===2?during(448.73,450.29,450.65,451.69,sec):0
  const hands=id===0?during(447.29,448.73,456.15,457.84,sec):
    id===2?during(450.92,451.73,453.54,454.64,sec):during(448.46,449.13,455.77,457.07,sec)
  const bend=.066+.045*gait+.18*crouch+.38*lift+.095*hands-.127*sky+.012*breathe
  const jounce=1.35*gait*cos(cadence*2)+.43*phase-.83*abs(yaw)
  const hip=[facing*(2.2*crouch-.74*gait)+yaw*1.1,-48.2+2.31*gait+jounce+23.63*crouch+.37*breathe]
  const shoulder=[hip[0]+25.1*sin(bend)*facing,hip[1]-25.1*cos(bend)+.43*breathe]
  const sideways=cos(PI*look)
  const head=[shoulder[0]+sideways*(2.38+3.1*lift-1.1*sky),shoulder[1]-12.1+.34*breathe+lift*2.4]
  const nod=sideways*(.09+.39*lift+.21*hands-.71*sky+.032*sin(2.17*sec+id)+.017*phase)
  const feet=[]
  for(let side=0;side<2;side++){
    const index=id===2&&out?1-side:side
    const foot=stridingFoot(distance,(cyclePhase-.0675)*stride,stride,index*.5,.635)
    const pivot=id===2?step(455.58+side*.64,456.34+side*.68,sec):1
    const roll=sin(PI*pivot)**2
    const px=(d.x+along*paceAlong(foot.x)-x)/size+(side?-3.6:4.1)*roll
    const py=(campTrail(d,foot.x,out)-y+foot.y*.54)/size+(side?0:-3.2)-roll*4
    const fx=cos(PI*pivot)
    const heel=[px,py]
    const press=step(-3.3,0,foot.y)*(1-roll)
    const ankle=[px-.75*fx,py-5.61]
    const root=[hip[0]+(side?1:-1)*(.94+4*yaw),hip[1]-(side?0:1.3)]
    const knee=bendJoint(root,ankle,24.1,23.83,facing)
    knee[1]=min(knee[1],py-4.7)
    feet.push({heel,ankle,root,knee,fx,press,roll:foot.roll*along,station:foot.station,held:foot.swing===0})
  }
  return {d,sec,size,pace,x,y,yaw,facing,sideways,sky,crouch,hip,shoulder,head,nod,feet,
    phase,air,lift,hands,gait,breathe}
}
// The hot end arrives at the kindling at full arm extension. As fingers
// open, the other end drops under gravity and rebounds against a stone.
function campArms(p){
  const {d,x,y,size,shoulder,feet,hands,lift,sec,phase,breathe,yaw,facing,gait}=p
  const adult=d.id!==1
  const release=d.id===0?446.71:450.56
  const tend=d.id===0?446.25:450.29
  const carry=adult?step(release+.86,release,sec):0
  const arms=[]
  for(let side=0;side<2;side++){
    const sign=side?1:-1
    const root=[shoulder[0]+sign*(8.16*yaw+1.51*facing*phase),shoulder[1]+.92+sign]
    const swing=feet[side].heel[0]*gait
    const idle=-swing*.72+facing*(6.24+breathe)+yaw*sign*12
    const rub=sin(8*sec+.78*sign)*(adult?.63:2.71)
    let dx=lerp(idle,(adult?25.3:19.2)*facing+sign*2.2,hands)
    let dy=lerp(29.18-abs(swing)*.39,adult?10.78+sign*5.12+1.79*breathe:-1+sign*2+rub,hands)
    if(!side&&adult){
      dx+=lift*facing*7
      dy-=lift*11
    }
    if(side&&adult){
      dx=lerp(dx,facing*(23.38+1.12*breathe),carry)
      dy=lerp(dy,(d.id===0?8.36:16.4)+1.39*phase-.8*breathe,carry)
    }
    if(d.id===1&&side){
      const point=during(451.93,452.71,453.94,454.95,sec)
      dx=lerp(dx,-29.07+1.06*breathe,point)
      dy=lerp(dy,-18.11+1.12*breathe,point)
    }
    const hand=[root[0]+dx,root[1]+dy]
    if(side&&adult){
      const q=during(tend-(d.id===0?1.21:1.29),tend,release,release+.8,sec)
      hand[0]=lerp(hand[0],((d.id===0?8624:8571)-x)/size,q)
      hand[1]=lerp(hand[1],((d.id===0?575:580)-y)/size,q)
    }
    const elbow=bendJoint(root,hand,17.24,17.03,-facing)
    arms.push({root,hand,elbow})
  }
  if(!adult)return {arms}
  const left=d.id===0
  const tipX=left?hearthX:hearthX-3,tipY=hearthY-8
  const holdX=left?8624:8571,holdY=left?575:580
  const orientation=left?-1:1
  const length=hypot(tipX-holdX,tipY-holdY)
  const lower=step(tend-1.28,tend,sec)
  const tilt=atan2(tipY-holdY,abs(tipX-holdX))
  const hand=arms[1].hand
  let hx=x+size*hand[0],hy=y+size*hand[1]
  let angle=lerp((left?-.91:-.31)+.047*phase+.051*sin(sec*2.1+d.id),tilt,lower)
  let tx=hx+orientation*length*cos(angle),ty=hy+length*sin(angle)
  if(sec>=release){
    const age=sec-release
    const fall=limit(age/.314)
    angle=lerp(tilt,.013,fall*fall)+.079*peak(age,.357,.026)*step(.314,.35,age)
    tx=tipX
    ty=tipY
    hx=tx-orientation*length*cos(angle)
    hy=ty-length*sin(angle)
  }
  return {arms,brand:{hx,hy,tx,ty,torch:left,release}}
}

// Small tapered sleeves and leggings. A gusset spans the turning
// surface of the joint, so there is no light leaking through an elbow.
function hideSeam(a,b,w1,w2,base,warmth,rim){
  const dx=b[0]-a[0],dy=b[1]-a[1]
  const len=max(.01,hypot(dx,dy))
  const u=dy/len,v=-dx/len
  const P=(t,z)=>[a[0]+dx*t+u*z,b[1]-dy*(1-t)+v*z]
  const left=P(-.07,-w1),right=P(-.07,w1)
  const tip=P(.97,w2),foot=P(.97,-w2)
  const p=new Path2D()
  p.moveTo(...left)
  p.quadraticCurveTo(...P(.38,-w1*1.13),...foot)
  p.quadraticCurveTo(...P(1.24,0),...tip)
  p.quadraticCurveTo(...P(.37,w1*1.13),...right)
  p.quadraticCurveTo(...P(-.25,0),...left)
  shape(base,p)
  const side=warmth<0?-1:1
  shape('#1720334a',[...P(0,-side*w1),...P(.83,0),...P(1,-side*w2),...P(.37,-side*w1)])
  if(abs(warmth)>.005)line(rim+alphaHex(abs(warmth)),1.34,[...P(.1,side*w1),...P(.56,side*(w1+w2)*.47),...P(.93,side*w2)])
}
function campBoot(p,side,col){
  const {heel,root,knee,ankle,fx,roll}=p.feet[side]
  const {body,dark,pale,lit,dir,rim}=col
  const [x,y]=heel
  const q=side?lit*.84:lit*.36
  hideSeam(root,knee,7.19,6,dark,dir*q,rim)
  const leather=mixInk(dark,body,side?.63:.33)
  oval(leather,...knee,5.89,6)
  hideSeam(knee,ankle,5.9,4.37,leather,q*dir,rim)
  const strap=(f,tone,width)=>{
    const u=lerp(knee[0],ankle[0],f),v=lerp(knee[1],ankle[1],f)
    line(tone,width,[u-5,v-1,u+4.81,v+.69])
  }
  strap(.44,side?pale:body,2.21)
  strap(.67,dark,1.31)
  place(x,y,1,roll*1.28,()=>{
    const a=-6.41+min(5.41*fx,0),b=6.41+max(5.41*fx,0)
    shape(dark,[a+.9,-6.9,-4.9,-9.1,4.6,-9.3,b,-4.2,b-.91,-1.3,b-3,.25,a+2,.24,a,-2.4])
    line('#1d2130',1.77,[a+.81,-1,b-1.19,-1])
    line(pale+'99',.94,[3.9*fx,-7,9*fx,-4.9,10.26*fx,-3])
  })
}
function campCoat(p,col){
  const {hip:[x,y],shoulder:[u,v],yaw,breathe,crouch,phase,facing,air,sec,d}=p
  const {body,dark,pale,lit,dir,rim}=col
  const hem=11.3-3.7*crouch+.46*breathe
  const drift=clamp(5.4*air+phase*2,-5,5)
  const left=x-16.6+drift,right=x+16.6+drift
  const coat=new Path2D()
  coat.moveTo(u-11,v-3)
  coat.quadraticCurveTo(u-12,v+1,x-10,y-9)
  coat.lineTo(left,y+hem)
  coat.quadraticCurveTo(x+3,y+hem+2.21,right,y+hem-1.71)
  coat.lineTo(x+12,y-8)
  coat.quadraticCurveTo(u+15,v+1,u+9,v-3)
  coat.closePath()
  shape(body,coat)
  clip(coat,()=>{
    shape(dark+'94',[u-13*dir,v-4,u-2*dir,v+7,x+5*dir,y-8,x-5*dir,y+hem+1,x-24*dir,y+hem,x-27*dir,y-25])
    shape(pale+'6f',[u+dir*13,v-6,u+dir*5,v+3,x+dir*11,y+9,x+dir*27,y+13])
    shape(pale+'49',[x-6,y-9,x-1,y-6,x+1,y+10])
    line(dark,3.2,[x-14,y-9,x,y-6,x+13,y-8.7])
    line(pale+'97',1.2,[x-14,y-10.5,x-1,y-7.9,x+13,y-10.33])
    line(pale,d.id===1?4.46:3.14,[left,y+hem-2,x,y+hem-.74,right,y+hem-3.47])
    line(dark+'a3',1.13,[left,y+hem-5,x+2,y+hem-3.97,right,y+hem-6.83])
    for(let i=0;i<7;i++){
      const a=lerp(left,right,(i+.45)/7),b=y+hem-2.9-.0019*(a-x+9)**2
      line(dark+'99',.76,[a-1,b+.31,a+.51,b+1.67])
    }
    if(lit>.01)box(across(x-dir*2,x+dir*16,'#ef863300','#ffb459'+alphaHex(lit*.61)),x-34,y-33,68,58)
  })
  if(d.id===2){
    // A soft bundle hangs by a strap. Its weight lags the shoulders.
    const a=x-10*facing+1.56*sin(sec*5.85)*p.gait
    line(dark,2.72,[u+4*facing,v-3,a,y-7])
    line(pale,1,[u+4*facing,v-1,a,y-7])
    oval(dark,a,y-2,6.4,6.96,.27*facing)
    line(pale,2.1,[a-5,y-5,a,y-2,a+5,y-6])
  }
  const wind=air*8.84+1.43*sin(sec*5.71+d.id)
  const r=u-7*facing,s=v-4
  shape(pale,[r-4,s,r+2,s,r+1+wind*.29,s+8,r+wind,s+16,r+wind-5,s+13])
  if(yaw>.01)line(dark+alphaHex(yaw),1.43,[u,v+2,x-1,y-10])
}
function campFace(p,col){
  const {head,nod,sideways:f,d,sec,sky}=p
  const {body,dark,pale,lit,dir,rim}=col
  const cheek=mixInk('#633834','#e29256',lit)
  const face=mixInk('#362331',cheek,.78)
  place(head[0],head[1],d.id===1?1.1:1,nod,()=>{
    // A fur-edged hood. The opening moves across the crown with the
    // head, revealing both eyes as the figure looks round.
    oval(dark,-1.8*f,-.49,12.85,13.29,-.18*f)
    shape(body,[-12,-4,-8,-11,4,-13,10,-6,10,7,15,14,-14,12])
    oval(pale,3.86*f,-.34,11.41-2.16*f*f,12.2,-.14*f)
    oval(dark,5.94*f,-.38,9.86-3.58*f*f,10.3,-.13*f)
    oval(face,6.56*f,.86,8.6-3.26*f*f,8.75,-.11*f)
    const profile=f*f
    const front=1-profile
    const nose=(d.id===1?10.47:11.12)*f
    const glint=mixInk('#9e6249','#ffbc75',.16+.84*lit)
    const brow=mixInk(dark,face,.17)
    const upper=2.6*f
    oval(mixInk(cheek,face,.29),7.72*f,.64,7.68-3.23*profile,7.34,-.13*f)
    oval('#a63a3756',6.22*f,2.21,2.28,1.37)
    shape(cheek,[nose-2.2*f,-3.41,nose,-1.51,nose+2.67*f,1.41,nose,2.26,nose-2*f,3.24])
    line(glint,1.07,[nose,-1.01,nose+2.12*f,1.34,nose+1.05*f-1.31*front,1.82])
    const smile=sky*(d.id===1?1.13:.59)
    line(brow,.79,[8*f-1.71,4.73-smile,8*f,4.79,8*f+1.62,4.59-smile])
    const blink=step(.969,.9998,cos((sec+d.id)*2.03))
    const lid=1.09-.96*blink
    const eyeY=-1.38-.73*sky
    for(let sign=-1;sign<=1;sign+=2){
      const visible=step(.97,.25,sign*f)
      if(visible<=.005)continue
      const eye=10.91*f+sign*(3.31-.71*profile)
      line(brow+alphaHex(.79*visible),.83,[eye-1.61,eyeY-2.46+.42*sign*f,eye+.34,eyeY-2.76,eye+1.28,eyeY-2.36])
      oval('#1c192a'+alphaHex(visible),eye,eyeY,1.01,lid)
      oval('#ffda96'+alphaHex((.42+.53*lit)*(1-blink)*visible),eye+.22*f,eyeY-.38,.34,.32)
    }
    // The parting follows the turn across the brow. The fringe
    // stays tucked under the fur edge, with different cuts on each coat.
    shape(dark,[upper-7.3*front,-5.66,4.61*f,-10.28,10.45*f+6.43*front,-5.81,
      8.42*f+4.14*front,-6.71,6.2*f+1.63*front,-5.47,5.76*f,-7.08,3.28*f-4.79*front,-4.39,2*f-6.13*front,.36])
    if(d.id===2)shape('#302331',[3.48*f,.11,6.37*f,5.47,10.11*f,6.13,8.59*f,8.16,5.43*f,8.61,3.33*f,6.6])
    if(d.id===0)line(dark,1.41,[4.41*f,-4.41,3.29*f,1.64,6.61*f,6.72])
    const along=dir*12
    line(rim+alphaHex(.24+.61*lit),1.88,[along*.71,-9.53,along,-2,along*.91,5.2,along*.54,10.43])
    line(body,5.2,[-10.1,9.5,-1,12,9.83,10.46])
    line(pale,1.38,[-11,8.6,-2.6,10.63,8.84,9.33])
    for(let i=0;i<9;i++){
      const a=PI*(.69+.17*i)
      const w=11.73-1.89*profile
      const x=3.76*f+w*cos(a),y=11.73*sin(a)-.47
      line(pale+'b7',1.21,[x,y,x+(2.41+.51*sin(i*7))*cos(a+.49),y+1.93*sin(a+.49)])
    }
  })
}
function campSleeve(p,col,side){
  const {root,elbow,hand}=p.arms[side]
  const {body,dark,lit,pale,dir,rim}=col
  const leather=side?mixInk(body,pale,.19):mixInk(body,dark,.26)
  const light=dir*lit*(side?.86:.69)
  oval(leather,...root,6.72,6.72)
  hideSeam(root,elbow,6.95,5.51,leather,light,rim)
  oval(leather,...elbow,5.74,5.57)
  hideSeam(elbow,hand,5.87,4.52,leather,light,rim)
  const a=atan2(hand[1]-elbow[1],hand[0]-elbow[0])
  place(...hand,1,a,()=>{
    line(pale,2.72,[-3.64,-4.32,-3.87,4.7])
    oval(dark,1,.13,5.68,4.17,-.12)
    oval(mixInk(dark,rim,.32*lit),1,-1.6,4.91,2.16,-.13)
    oval(mixInk(dark,pale,.52),.29,-3.33,2.72,1.62,.27)
    line(rim+alphaHex(.79*lit),1.39,[3.4,-3,5.57,-1.03,5.78,.86])
  })
}
function wayfarer(p,heat){
  const {d,x,y,size}=p
  if(!inLens(x,y-42,113,131))return
  const lit=limit(heat*step(211,37,abs(x-hearthX))+(d.id===0?.7*step(447.13,446.19,p.sec):0))
  const dir=d.dir
  const night=bay.night
  const dusk=mixInk('#222339',bay.shadow,.84)
  const tint=mixInk(d.wool,dusk,.18+.43*night)
  const body=mixInk(tint,'#a64a2b',.32*lit)
  const pale=mixInk(mixInk(d.trim,'#525275',.51*night),d.rim,.55*lit)
  const dark=mixInk('#392231',dusk,.41+.21*night)
  const col={body,dark,pale,lit,dir,rim:d.rim}
  oval(bay.shadow+'45',x+4,y,29*size,4*size)
  place(x,y,size,0,()=>{
    campBoot(p,0,col)
    campBoot(p,1,col)
    campSleeve(p,col,0)
    campCoat(p,col)
    campFace(p,col)
    campSleeve(p,col,1)
    for(const {heel,press} of p.feet)if(press>.003){
      oval('#1d223e'+alphaHex(.47*press),heel[0],heel[1]+.41,11.63,1.98)
      line('#efdcc9'+alphaHex(.44*bay.winter*press),1.13,[heel[0]-6,heel[1]+1,heel[0]+7,heel[1]+.44])
    }
  })
}

// Invert the walk clock to find the exact landing time of each boot.
// Drawing the marks from those times makes the trail reversible.
function bootPrints(d){
  if(d.prints)return d.prints
  const marks=[]
  for(const out of [false,true])for(let side=0;side<2;side++){
    const index=out&&d.id===2?1-side:side
    const speed=out?(d.id===1?75:82):d.speed
    const dir=out?-1:d.dir
    for(let j=-15;j<=15;j++){
      const center=(j+index*.5-.0675)*d.stride
      if(out!==(center>0))continue
      const u=abs(center)/speed
      const clock=u<.37?sqrt(1.48*u):u+.37
      const at=out?d.depart+clock:d.arrive-clock
      const station=center+.3175*d.stride
      const x=d.x+dir*paceAlong(station)
      const y=campTrail(d,station,out)-(side?0:d.height*.032)
      marks.push({x,y,at,side,dir,s:d.height*.01,key:42*j+51*d.id+side})
    }
  }
  return d.prints=marks
}
function campTracks(d,heat){
  const pale=mixInk('#bbc4d8','#ffe8bd',heat)
  for(const mark of bootPrints(d)){
    const {x,y,at,s,dir,key}=mark
    if(!inLens(x,y,42,16))continue
    const age=t-at
    if(age<-.031||age>12)continue
    const u=step(-.018,.09,age)*step(12,3.4,age)*step(.07,.69,bay.winter)*step(1,16,y-exposed(x))
    if(u<.004)continue
    const px=x+2.3*s*dir
    oval('#313653'+alphaHex(.33*u),px,y,9.11*s,2.1*s)
    ring(pale+alphaHex(.69*u),s,px,y+.3*s,8.92*s,1.83*s,.17,2.97)
    if(age<.44)snowCrush(px,y,.4*s,age,.51,key+7812,false)
  }
}
// Moist air escapes with each breath and drifts away from the old
// position of the head, rather than staying attached to the face.
function winterBreath(p){
  const {d,x,y,sec,size}=p
  if(!inLens(x,y-54,98,99))return
  const period=3.52+.21*d.id
  const age=loop(sec-440.71-d.id*2.18,period)
  const born=sec-age
  const density=step(.41,.89,bay.winter)*step(0,.29,age)*step(1.39,.34,age)
  if(density<.004||born<439)return
  if(!d.lastBreath||abs(d.lastBreath.time-born)>.001){
    const q=campPose(d,born)
    d.lastBreath={time:born,x:q.x+size*(q.head[0]+q.sideways*11.8),y:q.y+size*(q.head[1]+4),
      dx:q.sideways*18.6,wind:airAt(q.x,q.y,.06,born)}
  }
  const breath=d.lastBreath
  const steam=mixInk('#e3eef7','#ffc990',.64*hearthHeat())
  for(let i=0;i<6;i++){
    const u=age-.058*i
    if(u<=0)break
    const wind=(1-exp(-4.1*u))*breath.dx+u*u*51*breath.wind
    const w=(3+18*u)*size
    const px=breath.x+size*(wind+u*4*sin(i*.91))
    const py=breath.y+size*(1.9-17*u+u*5*cos(i*1.36))
    glow(px,py,w*1.24,w*.87,steam,density*.17*step(0,.18,u))
  }
}
