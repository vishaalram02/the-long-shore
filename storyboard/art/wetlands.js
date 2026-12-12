// A fixed rhizome below the water. Five internodes extend in sequence,
// with the alternating leaves emerging at their own collars. The tip is
// also the landing site for the griffinfly.
const collars=[0,.229,.436,.652,.824,1]
function reedStem(sec){
  const [rx,ry]=reedTip(sec)
  const base=651,x=4082
  const length=base-ry
  const opened=[0]
  for(let i=1;i<collars.length;i++){
    const from=188.69+i*1.46
    opened.push(opened[i-1]+(collars[i]-collars[i-1])*step(from,from+4.39,sec))
  }
  const at=q=>{
    const flex=sin(q*PI)*q
    const dx=(rx-x)*q*(.33+.67*q)+flex*(2.73*sin(sec*1.93-4*q)-3.61)
    return [x+dx,base-q*length]
  }
  return {at,opened,amount:opened[5]}
}
function reedBlade(stem,i,sec){
  const [x,y]=stem.at(stem.opened[i+1])
  const side=i%2?-1:1
  const age=sec-(192.16+1.56*i)
  const reach=step(0,4.35,age)
  const open=step(1.34,5.49,age)
  const pressure=airAt(x,y,.24,sec)
  const tip=reach*(74-8.4*i-(i===2?11:0))
  const width=(7.4-i*.67)*step(.24,3.72,age)
  const bow=.74+.26*sin(i+sec*1.48)
  const u=side*tip
  const a=x+u*(.016+.21*open)
  const b=y-tip*(.46+.23*open)
  const d=x+u*(.16+.69*open)
  const e=y-tip*(.68-.28*open+.14*bow)
  const sway=pressure*tip*.39
  const tx=x+u*(.21+.78*open)+sway
  let weight=0
  for(const [release,id] of dewTimes){
    if(i!==id)continue
    const dt=sec-release
    // A loaded tip sags, then rebounds when the drop lets go.
    if(dt<0)weight+=step(-1.91,0,dt)
    else if(dt<2)weight+=cos(12.3*dt)*exp(-4.43*dt)
  }
  const ty=y-tip*(.92-.84*open)+side*(pressure-.23)*tip*.35+
    3.53*sin(sec*2.4-1.16*i)*open+1.66*weight
  return {x,y,side,width,a,b,d,e,tx,ty}
}
const dewTimes=[[204.11,1],[205.86,2],[207.76,3],[209.74,1],[211.33,2],
  [213.67,1],[215.44,3],[217.57,2],[217.69,1],[218.81,3]]
function dewPath(release,i){
  const {tx:x,ty:y}=reedBlade(reedStem(release),i,release)
  const dt=.003
  const before=reedBlade(reedStem(release-dt),i,release-dt)
  // A bead retains the motion of its leaf at release. Solve the
  // intersection once, so its ripple never follows the stem afterward.
  const vx=(x-before.tx)/dt,vy=(y-before.ty)/dt
  const surface=616
  const time=(sqrt(vy*vy+4*256*(surface-y))-vy)/(2*256)
  return {x,y,vx,vy,time,hit:x+time*vx,surface}
}
let dewFalls
function inletReeds(){
  if(!inLens(4082,525,152,176))return
  const stem=reedStem(t)
  const {at,amount}=stem
  if(amount<.002)return
  const emerge=step(0,.36,amount)
  const fibres=[],shade=[]
  const [a,b]=at(amount)
  const width=step(0,.057,amount)
  for(let j=0;j<=20;j++){
    const u=j/20
    const [x,y]=at(amount*u)
    const w=(3.34-1.71*u**3)*width
    fibres.push(x-w,y)
    shade.unshift(x+w,y)
  }
  const foot=step(193,197)
  oval('#19363278',4082,650,24*width,3.11*width)
  shape(wash(423,651,'#536d2e','#193d38','#357266','#1e423c'),[...fibres,...shade])
  line('#a4af58',width*1.21,fibres)
  const tops=[]
  for(let i=0;i<4;i++){
    const leaf=reedBlade(stem,i,t)
    tops.push(leaf)
    const {x,y,side,width:w,a,b,d,e,tx,ty}=leaf
    if(w<.02)continue
    const mid=new Path2D()
    mid.moveTo(x,y)
    mid.bezierCurveTo(a,b,d,e,tx,ty)
    const blade=new Path2D()
    blade.moveTo(x,y)
    blade.bezierCurveTo(a-side*w,b-w,d,e-w*1.39,tx,ty)
    blade.bezierCurveTo(d,e+w*1.32,a+side*w,b+w*1.71,x,y+2.2)
    shape(i===0?'#4c763d':i===3?'#6b8b38':'#3a622c',blade)
    const underside=new Path2D(mid)
    underside.bezierCurveTo(d,e+w*1.32,a+side*w,b+w*1.71,x,y+2.2)
    shape('#133d327e',underside)
    line('#bec968',w*.17,mid)
    line('#779750',1.71*step(0,2,w),[x-3,y-1.2,x+.41,y+1,x+3,y-.67])
  }
  const seed=step(199.17,203.14)
  const bud=emerge*(1.66+2.46*seed)
  if(bud>.01){
    oval('#839543',a,b-1.81,bud,bud*1.91,-.18)
    oval('#c7c657',a-.33*bud,b-2.7,bud*.44,bud*1.22,-.21)
  }
  if(foot>0)fade(foot,()=>{
    const q=(651-616)/(651-reedTip()[1])
    const [x,y]=at(q)
    const wobble=.5+.5*cos(1.62*t+.16*x)
    ring('#192e29a1',2.23,x,y,13+3*wobble,1.4+.54*wobble,.04,3.8)
    ring('#f7f2aeaa',1.14,x,y,11+3*wobble,1.79+.54*wobble,.43,3.93)
    if(t>214.17&&t<219.04){
      // The outward crest of the fish's last bow wave reaches the reed.
      const u=(t-214.17)/4.87
      const v=1-(1-u)**1.61
      const wave=tidalFish(214.17)
      const root=wave.x+wave.k*89-157
      const start=bankWater(root,214.17)
      const from=step(.03,.21,u)*step(.98,.65,u)
      const wake=new Path2D()
      for(let j=0;j<=24;j++){
        const phase=.57+(.47*j/24-.235)*from
        const dx=(x-root)*cos(phase)/cos(.57)
        const dy=(y-start)*sin(phase)/sin(.57)
        wake.lineTo(root+1.19*v*dx,start+1.19*v*dy+1.4*sin(j*.73+t*3.41))
      }
      fade(.81*from,()=>{
        line('#233a4285',3.61,wake)
        line('#fff3ae',1.28,wake)
      })
    }
  })
  if(t<202||t>222)return
  dewFalls??=dewTimes.map(([sec,i])=>dewPath(sec,i))
  for(let j=0;j<dewTimes.length;j++){
    const [release,i]=dewTimes[j]
    const age=t-release
    if(age< -1.91||age>2.8)continue
    const r=(1.36+.93*habit(j*119+5))*step(-1.91,-.031,age)
    const {x,y,vx,vy,time,hit,surface}=dewFalls[j]
    if(age<time){
      const px=age<0?tops[i].tx:x+vx*age
      const py=age<0?tops[i].ty:y+age*(vy+256*age)
      const stretch=.83+.51*peak(age,-.051,.116)+.6*positive(age)
      oval('#fffabd',px,py+1.31,r,r*stretch)
      oval('#a6e3bd',px+.2*r,py+1.51,r*.74,r*.71*stretch)
      oval('#fffee0',px-.22*r,py+.74,r*.42)
    }else{
      const after=age-time
      bowWave(hit,surface,36,.171,after/1.63,-.67,5.53,'#ffecb7','#335544')
      bowWave(hit,surface,25,.177,(after-.1)/1.27,.19,3.78,'#fff5ad','#405445')
      if(after<.31)oval('#fff9bc'+alphaHex(step(.31,0,after)),hit,surface-5*after*(1-after/.31)*9,1.1,1.4)
    }
  }
}

// The surface is a boundary, independent of the animal. The body is drawn
// on either side of it and waves fan out from previous contact points.
const fishChannel=[
  [186,2470,839,.41,-.21],[193,3013,704,.65,-.22],[197,3427,645,.73,-.21],
  [199,3629,583,.78,-.17],[201.67,3806,549,.84,-.12],[203.81,3867,512,.87,-.089],
  [205.51,3887,502,.884,-.127],[207.8,3905,515,.895,-.072],
  [210.42,3921,495,.91,-.096],[212.1,3928,507,.91,-.044],
  [214.6,3955,552,.92,.043],[217,4052,604,.93,.19],[220,4249,758,.94,.33],[226,4920,919,.72,.27]
]
const skull=[
 [-126,35,38],[-111,22,52],[-82,5,58],[-48,-14,62],[-21,-28,65],
 [-14,-41,67],[-3,-48,68],[8,-44,69],[17,-39,70],[38,-47,68],
 [62,-53,67],[97,-51,69],[131,-45,74],[159,-49,79]
]
function tidalFish(sec){
  const [x,y,k,a]=travel(fishChannel,sec)
  const push=during(201.63,204.11,211.34,214.92,sec)
  const breath=.27+.15*cos(2.01*sec)+.72*peak(sec,205.46,.58)+.64*peak(sec,209.91,.74)
  const inhale=.19+.12*sin(sec*2.17)+.78*peak(sec,204.97,.86)+.77*peak(sec,209.43,.65)
  const effort=peak(sec,203.48,.85)+.86*peak(sec,209.68,.84)
  const wet=during(197.63,203,215,220.75,sec)
  return {x,y:y+1.23*cos(2.1*sec)-5*push-2.23*effort,k,a:a-.03*effort+.014*breath,sec,
    push,breath,inhale,wet}
}
function fishSkin(q,p){
  const {push,breath,inhale,sec}=p
  if(q<159){
    const [a,b,f]=keyPair(skull,q)
    return [q,lerp(a[1],b[1],f),lerp(a[2],b[2],f)+
      peak(q,-32,127)*8.91*breath+positive(75-q)*.081*inhale]
  }
  // A travelling lateral bend shortens the apparent length of the tail.
  const u=ramp(159,739,q)
  const beat=sec*2.69-7.31*u+.71*sin(sec*1.18-4*u)
  const kick=peak(sec-u*.61,202.37,.83)+1.11*peak(sec-u*.51,214.32,.71)
  const strength=.72-.31*push+.81*kick
  const nearest=u*u*strength*sin(beat)
  const h=64*(1-u**1.67)+17*peak(u,.72,.11)+1.4
  const center=15+51*sin(u*PI*.78)+nearest*65
  return [q-76*u**1.43*abs(nearest),center-h,center+h]
}

const bankWater=(x,sec=t)=>526+.81*swell(x,529,sec)+.84*sin(x*.037+sec)+1.14*cos(x*.017-sec*2)
function finTarget(p,far){
  // Coordinates of the planted fin remain fixed in the mud through both
  // breaths. Only the elbow turns when the weighted shoulder moves.
  const {x,y,k,a,push,sec}=p
  const fraction=far?during(201.76,204.68,211.79,214.41,sec):push
  const tx=far?3776:3726,ty=far?591:622
  const dx=(x-tx)/k,dy=(ty-y)/k
  const fixed=[cos(a)*dx-sin(a)*dy,sin(a)*dx+cos(a)*dy]
  const s=sec*2.21+(far?PI:0)
  return [
    lerp(222+51*sin(s-.72),fixed[0],fraction),
    lerp(111+29*cos(s),fixed[1],fraction)
  ]
}
function pairedFin(p,far){
  const [tx,ty]=finTarget(p,far)
  const ax=far?119:133,ay=far?22:24
  const {sec,push}=p
  const reach=hypot(tx-ax,ty-ay)
  const direc=atan2(ty-ay,tx-ax)
  const elbow=direc-.31-.35*step(153,96,reach)+.1*cos(sec*2.1)
  const b=far?49:55
  const ex=ax+b*cos(elbow),ey=ay+b*sin(elbow)
  const ux=cos(direc),uy=sin(direc)
  const broad=15+12*push+4*sin(sec*2.91)*(1-push)
  const tip=(i)=>{
    const a=lerp(-1,1,i)
    const curl=4.21*cos(sec*4.1-i*3.4)*(1-push)
    return [tx+broad*a*1.25+curl,ty-(1-push)*(a*ux*broad+4.1*sin(i*PI))+curl*.61-5.61*a*a-1.41*sin(i*13*PI)**2]
  }
  const fin=new Path2D()
  fin.moveTo(ax-13,ay-8)
  fin.quadraticCurveTo(ax+6,ay-24,ex+11*uy,ey-11*ux)
  fin.quadraticCurveTo(lerp(ex,tx,.71)+21,lerp(ey,ty,.63),...tip(1))
  for(let i=14;i>=0;i--)fin.lineTo(...tip(i/15))
  fin.quadraticCurveTo(ex-22,ey+21,ex-17*uy,ey+17*ux)
  fin.quadraticCurveTo(ax-8,ay+24,ax-13,ay-8)
  fin.closePath()
  shape(far?'#343734':wash(ay,ty,'#43432d','#856139','#cd8145','#efbc62'),fin)
  if(far)return
  clip(fin,()=>{
    shape('#682d2691',[ax-11,ay-14,ex+11,ey-9,tx+23,ty-6,ex+7,ey+4])
    const light=new Path2D(),ribs=new Path2D()
    for(let j=0;j<18;j++){
      const i=j/17,f=(i-.5)*2
      const [xx,yy]=tip(i)
      const bx=ex+13*f*uy,by=ey-13*f*ux
      for(let k=0;k<2;k++){
        const path=k?light:ribs
        path.moveTo(bx+k,by)
        path.quadraticCurveTo(lerp(bx,xx,.63)+4*f+k,lerp(by,yy,.79),xx+k,yy)
      }
    }
    line('#541f2dae',1.81,ribs)
    line('#ffd479bb',1.22,light)
    for(let j=0;j<23;j++){
      const u=habit(831+j*3)
      const q=habit(71+j*13)-.5
      oval('#dec071a4',lerp(ax,ex,u)+21*q*uy,lerp(ay,ey,u)-24*q*ux,3.6-.074*j,1.65,direc)
    }
  })
  line('#592f2ab5',1.45,fin)
  line('#ebbf66',1.59,[ax-7,ay+3,ex-12*uy,ey+12*ux,...tip(.04)])
}
function tiktaalik(p){
  const {breath,inhale,push,sec}=p
  pairedFin(p,true)
  const top=skull.flatMap(([x,y])=>[x,y]),chin=[]
  for(const [x] of skull)chin.unshift(x,fishSkin(x,p)[2])
  const scales=[new Path2D(),new Path2D(),new Path2D()]
  for(let i=1;i<=65;i++){
    const [x,h,b]=fishSkin(159+580*i/65,p)
    top.push(x,h);chin.unshift(x,b)
  }
  const trunk=shape(wash(-63,121,'#afa054','#636539','#504431','#3d3235','#925534','#df8540'),top.concat(chin))
  clip(trunk,()=>{
    const bands=new Path2D()
    for(let i=0;i<19;i++){
      const o=rand(69,683)
      const [x,h,b]=fishSkin(o,p)
      const shift=rand(-.31,.73)*(b-h)
      bands.moveTo(x-23,h-15);bands.lineTo(x+13,h-15)
      bands.lineTo(x-4+shift*.27,h*.63+b*.37)
      bands.lineTo(x+17+shift*.51,h*.39+b*.61)
      bands.lineTo(x+shift*.41,h*.27+b*.73)
      bands.lineTo(x-13+shift*.26,h*.67+b*.33)
      bands.closePath()
    }
    shape('#1a242883',bands)
    const lateral=[]
    for(let i=0;i<53;i++){
      for(let j=0;j<15;j++){
        const u=(j+.51)/15
        const q=133+i*11.21+(j%2)*5.65-21*step(0,.51,u)
        const [x,h,b]=fishSkin(q,p)
        const y=lerp(h,b,u)
        const rr=(b-h)/27
        const a=scales[habit(i+j*33)>.86?2:0]
        const z=scales[1]
        a.moveTo(x-5,y);a.lineTo(x-1,y+rr);a.lineTo(x+5,y);a.lineTo(x+1,y-rr);a.closePath()
        z.moveTo(x-5,y);z.lineTo(x+1,y-rr);z.lineTo(x+5,y)
        if(j===5)lateral.push(x,y+1)
      }
    }
    shape('#38443653',scales[0])
    shape('#edb95729',scales[2])
    line('#fcd98768',.63,scales[1])
    line('#322e2d',2.38,lateral)
    line('#f0bb648a',1.14,lateral)
    for(let i=0;i<228;i++){
      const xx=rand(-118,199),yy=rand(-49,63),r=rand(.39,2.94)
      oval(i%3?'#e9ad5a71':'#3a3933aa',xx,yy,r,r*.74)
    }
    // Pattern over the brow and snout follows the margin of the head.
    shape('#e495453b',[-130,26,-61,22,32,-18,62,-4,81,-54,-6,-66])
    for(let i=0;i<27;i++){
      const q=-114+7*i
      const [,y]=fishSkin(q,p)
      const xx=q+rand(-2,3)
      const rr=rand(1,4)
      oval('#313229a8',xx,y+12,rr,rr*.63,-.29)
      oval('#f6d08f84',xx+.26,y+11,rr*.64,rr*.29,-.39)
    }
    shape('#412431',[-129,37,-19,29,78,14,39,59,-106,62])
    const jawTop=new Path2D()
    jawTop.moveTo(-126,36+inhale*16)
    jawTop.bezierCurveTo(-78,46+inhale*9,17,27+inhale*5,78,15)
    const jaw=new Path2D(jawTop)
    jaw.lineTo(96,92);jaw.lineTo(-143,88);jaw.closePath()
    shape(wash(36,81,'#b87b43','#f2bf6e','#dc9856'),jaw)
    line('#382636',3.39,jawTop)
    line('#ffcf7da9',2.21,[-122,53+inhale*5,-72,54+inhale*6,-28,49+4*breath,29,29])
    for(let i=0;i<11;i++){
      const v=i/11
      const x=-92+148*v,y=48+inhale*12-25*v*v
      oval('#ae622fb6',x,y,2.6,1.41,-.12)
    }
    for(let j=0;j<3;j++){
      const x0=91+j*10+3*breath
      const dx=(11+7*breath)*(1-j*.063)
      const slit=new Path2D()
      slit.moveTo(x0-3,-25+j*2)
      slit.quadraticCurveTo(x0+dx+breath*5,14,x0-14,51+2*breath)
      slit.quadraticCurveTo(x0+dx*.39,11,x0-3,-25+j*2)
      shape('#20272af1',slit)
      line('#e8ba6977',1.21,slit)
    }
  })
  pairedFin(p,false)
  line('#302c31',2.19,'M-125 36 Q-73 46 78 15')
  line('#ffdb857a',1.42,top.slice(0,32))
  oval('#393c34',-3,-34,21,14)
  oval('#26222c',-3,-36,14,11)
  oval('#f5873a',-3,-37,10,8)
  const sight=step(201,202.1)-step(207.7,207.94)+step(210.18,210.69)
  const dart=1.85*peak(t,212.22,.6)
  oval('#161f2c',-2.6-sight*3.1,-36.6-dart,6.3,7)
  oval(paper,-4.3-sight*3.1,-39.6-dart,2.58)
  oval('#fee898a1',1,-31,1.68,1.15)
  oval('#303234',-78,13,5.7,2.47+breath*2.12,-.26)
  line('#ffe28c',2.26,'M-114 26 Q-57 -11 -23 -23 Q-15 -47 -4 -47')
  for(let i=0;i<24;i++){
    const x=rand(-104,158)
    const f=loop(t*rand(.26,.64)+rand())
    const h=fishSkin(x,p)[1]+1.91
    const y=h+f*f*56
    const u=step(bankWater(p.x)+4,bankWater(p.x)-4,p.y+p.k*(y*cos(p.a)-x*sin(p.a)))
    if(u<.02)continue
    const a=sin(f*PI)*u
    oval('#8c5d329a',x,y+1,2.57*a,3.81*a)
    oval('#fff6bc'+alphaHex(a),x+.26,y,1.92*a,2.17*a,-.25)
  }
}

function meniscusAt(p){
  const ca=cos(p.a),sa=sin(p.a)
  let line=[],runs=[],maxDepth=-999
  for(let i=-126;i<=721;i+=3){
    const [q,h,b]=fishSkin(i,p)
    let x=p.x-p.k*q
    const water=bankWater(x,p.sec)
    const y=(water-p.y+sa*p.k*q)/(p.k*ca)
    const d=min(y-h,b-y)
    x=p.x-(p.k*q+sa*(water-p.y))/ca
    if(d>=0){
      maxDepth=max(maxDepth,d)
      line.push(x,water)
    }else if(line.length>0){
      if(line.length>2)runs.push(line)
      line=[]
    }
  }
  if(line.length>2)runs.push(line)
  return {runs,maxDepth}
}
function fishBreath(p,contact){
  if(p.wet<.002)return
  const {wet}=p
  const {runs,maxDepth}=contact
  const ripple=step(0,24,maxDepth)
  for(const edge of runs){
    line('#293537bf',5.6*ripple+.06,edge)
    line('#ffe9aaee',1.64*ripple+.08,edge)
    const length=edge.length/2
    for(let j=1;j<length-1;j++){
      const x=edge[j*2],y=edge[j*2+1]
      const phase=.53+.48*cos(x*.07+4.63*t)
      const u=pow(sin(PI*j/length),.23)
      const k=phase*u*ripple
      oval('#fff2ad'+alphaHex(.81*k),x,y-1.12*k,5.11*k,1.34*k)
    }
  }
  const snout=q=>{
    const state=tidalFish(q)
    return state.x+state.k*89
  }
  for(const [when,offset,strength] of [
    [201.1,-116,.41],[202.81,-78,.61],[203.87,-16,.41],[204.98,0,.57],
    [205.57,0,.51],[206.81,-126,.61],[208.29,0,.55],[209.73,-12,.57],
    [210.46,0,.44],[211.63,-256,.43],[212.68,-9,.71],[213.6,-21,.81],
    [214.17,-157,.97],[215.41,-272,1.14],[216.28,-331,.71]]){
    const age=t-when
    if(age<0||age>5.1)continue
    const xx=snout(when)+offset
    const yy=bankWater(xx)
    const span=157+123*strength
    fade(wet,()=>{
      bowWave(xx,yy,span,.117,age/4.81,-.28,PI*1.16,'#ffedb2','#2e504b')
      bowWave(xx,yy,span*.89,.097,(age-.19)/4.43,.24,PI*.74,'#fff7c9','#3c655e')
      bowWave(xx,yy,span,.114,age/5.09,PI+1.75,1.51,'#ffebad','#3c655e',-1.24)
      if(strength>.55)thinSpray(xx,yy,age,offset<-104?-33:17,29,strength**2*24,strength,381+floor(when*13))
    })
  }
  // The bow continuously sheds a new pair of short wavelets into the wake.
  fade(ripple,()=>{
    for(let j=0;j<7;j++){
      const f=loop(t*.36+j/7)
      const before=tidalFish(t-f*2.74)
      const cx=before.x+74*before.k
      bowWave(cx,bankWater(cx),88,.19,f,-.71,PI*.81,'#fff4be','#485845')
    }
  })
}
function inlet(){
  const p=tidalFish(t)
  const {x,y,k,a,push,wet}=p
  if(!onScreen(x,800))return
  const surface=bankWater(x)
  const contact=meniscusAt(p)
  const expose=step(0,21,contact.maxDepth)
  const clarity=.95-.24*step(195,205)-.59*step(212,219)
  const busy=peak(t,202.17,1.17)+peak(t,214.18,1.34)
  const site=step(196,201)*step(222,215)
  fade(.19*site,()=>{
    oval('#122e3b',x-193,y+98,302*k,33*k)
    oval('#243a32',x-28,y+102,131*k,12*k)
  })
  fade(push,()=>oval('#142f3093',3722,624,36,5))
  const draw=()=>seed(771,()=>place(x,y,-k,a,()=>tiktaalik(p),k))
  if(t<194){
    fade(clarity*.93,draw)
  }else{
    atSurface(x-735,surface,897,143,376,bankWater,clarity,.69*expose,busy,draw)
  }
  // Loose sediment gathers by the first moving fin and settles as it rests.
  fade(site,()=>field(169,2409,i=>{
    const dx=rand(-618,146)
    const wave=rand(-9,109)
    const xx=x+dx+9*cos(2*t+i)
    const yy=surface+wave
    oval(bay.haze+alphaHex(.08+.23*wet),xx,yy,rand(3,33),rand(.29,1.42))
  }))
  for(const when of [202.81,205.13,210.36,212.19]){
    const age=t-when
    if(age<0||age>4.81)continue
    field(39,6127+floor(when),j=>{
      const f=age/rand(1.2,4.71)
      if(f>=1)return
      const x0=3727+rand(-24,31)-f*rand(31,139)
      const y0=624-4*f*(1-f)*rand(9,41)
      const a=sin(f*PI)*.49
      if(j%6)oval('#c29953'+alphaHex(a),x0,y0,rand(.55,3.71),rand(.7,1.72))
      else glow(x0,y0,21+49*f,12+18*f,'#b77b39',.33*a)
    })
  }
  fishBreath(p,contact)
}

// The bed is visible through the shallows while the viewpoint is low.
// A little bar of silt extends from the right-hand shelf beneath the fish.
const mudLine=x=>622+4.21*cos(x*.0091)+9*noise(x/207,12)-.041*(x-3680)-39*peak(x,4210,137)
let sandbar
function makeSandbar(){
  const mud=outline([...rim(mudLine,3150,4410),4410,1023,3150,1023],true)
  const sand=[]
  field(488,51541,i=>{
    const x=rand(3270,4326),y=mudLine(x)+rand(0,161)
    sand.push({x,y,w:rand(.91,9.3),v:rand(.67,3.12),facet:i%6===0})
  })
  // Intersecting patches of refracted light have a common swell, but
  // each riffle focuses it along a slightly different arc in the silt.
  const arcs=[]
  field(134,91443,i=>{
    const x=rand(3281,4368)
    const y=mudLine(x)+rand(3,174),w=rand(29,131)
    const k=rand(0,TAU),height=rand(3,11),tilt=rand(-.13,.13)
    arcs.push({x,y,w,k,height,tilt})
  })
  return {mud,sand,arcs}
}
function shallowBar(){
  const wet=during(184,199,214,227)
  if(wet<.001)return
  const {mud,sand,arcs}=sandbar||(sandbar=makeSandbar())
  fade(wet,()=>{
    const tone=mixInk('#8e6c45',bay.deep,.54)
    shape(wash(558,849,tone+'00',tone+'8a',bay.deep+'57'),mud)
    clip(mud,()=>{
      for(const {x,y,w,v,facet} of sand){
        if(!onScreen(x,72))continue
        const light=rayLight(x,y)
        oval('#1f4346'+alphaHex(.32*light),x+.81*w,y+v,2.26*w,v)
        oval('#edc377'+alphaHex(.43*light),x,y,w,v)
        if(facet)line('#e9ebae'+alphaHex(.34*light),1.2,[x-w,y,x+.21*w,y-v,x+.53*w,y-.81*v])
      }
      const alpha=c.globalAlpha
      c.fillStyle='#f6e9b2'
      for(const {x,y,w,k,height,tilt} of arcs){
        if(!onScreen(x,160))continue
        const u=x*.029-1.24*t+y*.017
        const wave=.61*sin(u)+.39*cos(.54*u+t*.98+k)
        const xx=x+wave*21
        const yy=y+3.91*sin(u+k)+3.13*cos(.61*u-k)
        const h=height*(1+.46*wave),b=tilt*w+2.4*sin(1.53*t+k)
        const light=rayLight(x,y)
        c.globalAlpha=alpha*(.027+.172*light)*(.74+.26*wave)
        c.beginPath()
        c.moveTo(xx-w,yy-b)
        c.bezierCurveTo(xx-.48*w,yy-h-b,xx,yy+h,xx+w,yy+b)
        c.bezierCurveTo(xx+.21*w,yy+h+2.34,xx-.33*w,yy-h-b+2.5+light*3.7,xx-w,yy-b)
        c.fill()
      }
      c.globalAlpha=alpha
    })
    // Flecks in the water move more slowly in the lee of the shelf.
    field(132,199442,i=>{
      const v=rand(13,46)
      const x=loop(rand(0,1096)+v*t,1096)+3290
      const y=bankWater(x)+rand(8,191)+8*sin(t*1.36+i)+6.4*cos(x*.012+t)
      const r=rand(.61,2.37)
      const f=.31*peak(y,592,99)*during(3290,3360,4316,4386,x)
      oval('#fff0af'+alphaHex(f),x,y,r,r*.68)
    })
    // Fine submerged foliage bends downstream, with free tips lagging.
    field(49,26822,i=>{
      const x=rand(3931,4249),y=mudLine(x)+rand(11,94)
      const len=rand(18,76)
      const path=new Path2D()
      const lean=rand(-.45,.12)
      for(let j=0;j<=12;j++){
        const u=j/12
        const q=t*1.83-.021*x-3*u
        const s=sin(q)*.23+sin(.46*q)*.23
        path.lineTo(x+len*u*(lean+u*s),y-len*u*(1-.19*abs(s)))
      }
      line(i%3?'#23474865':'#889247a9',rand(1,4),path)
    })
  })
}
