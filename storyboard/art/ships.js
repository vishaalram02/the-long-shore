// A wake is a history of where the keel has been. Each element has a
// birth time in seconds, so a changing rowing cadence stays in the wake.
let passage=null
function queueHull(boats,position,y,velocity,id,size,width,draw){
  const center=position(t)
  const screen=center+(port-bay.left)*.82
  const length=abs(size)*width
  const reach=.92*length+38
  const trail=.72*length+74+clamp(2.36+.0088*abs(velocity)+abs(size)*2.1,1.8,6.4)*(abs(velocity)+21)
  const left=velocity<0?max(reach,trail):reach
  const right=velocity<0?reach:max(reach,trail)
  if(screen>1200+right||screen< -left)return
  const label=31*id+floor(y)
  boats.push([y,()=>{
    const [lift,roll]=hullMotion(center+port,y,width,size)
    const visible=screen>=-reach&&screen<=1200+reach
    passage={position,velocity,label,lift,roll,visible}
    draw(center,y+lift,size,id,velocity)
    passage=null
  }])
}
function wake(x,y,size,n,pace=1){
  const s=abs(size),side=Math.sign(size)
  const {deep,night}=bay
  const white=mixInk('#fff5cf','#cbebfd',night)
  const cool=mixInk('#deedd7','#6195c2',night)
  const {velocity,position,label,lift,roll}=passage
  const y0=y-lift
  const length=clamp(2.36+.0088*abs(velocity)+s*2.1,1.8,6.4)
  const width=n*s
  const left=(bay.left-port)*.82
  const right=left+1200
  oval(deep+'71',x,y+3*s,width*.51,6.7*s,roll)
  for(let lane=0;lane<2;lane++){
    const dir=lane===0?-1:1
    const w=dir*(.061+.041*s)
    const slots=width<121?24:46
    for(let j=0;j<slots;j++){
      const key=label+j*17+lane*111
      const f=loop(j/slots+t/length+habit(key)*.013)
      const age=f*length
      const birth=t-age
      const past=position(birth)
      const drift=age*(13.2+6.1*sin(birth*2.73+label))
      const traveled=abs(x-past)
      const xx=past+drift-n*.37*size
      if(xx<left-89||xx>right+89)continue
      const energy=(1-f)**1.38*step(0,.061,f)
      const yy=y0+w*(traveled+26*s)+swell(xx+port,y0)*.58
      const osc=sin(5.03*birth+.71*t+habit(key))
      const k=dir*(1+osc*.46)
      const v=(16+24*habit(key+11))*s*(.69+(.32+.08*osc)*energy)
      const r=(1.2+f*1.46)*s
      const ink=lane?white:cool
      const y1=yy+w*side*v*.55+3*k*f*s
      const y2=yy-w*side*v*.55+2*k*f*s
      const start=xx-side*v*.49,finish=xx+side*v*.5
      const thick=.63+positive(cos(birth*2.96+t*.91))*.93
      line(ink+alphaHex(energy*(.51+.27*osc)),r*thick,[start,y1,xx,yy-.89*k,finish,y2])
      if(j%2===0)oval(ink+alphaHex(.6*energy),xx+5*k,yy-4*k,v*.37,.54*r)
      if(energy>.03){
        const d=habit(key+13)
        const move=dir*(d*.79+.02)*traveled*.087
        oval(deep+alphaHex(energy*.43),xx-9,yy-move+3,v*.77,r*.43)
        oval(white+alphaHex(energy*.85),xx+dir*v*.35,yy-move,v*.48,r*.38)
      }
    }
  }
  if(x<left-width-26||x>right+width+26)return
  field(width<121?24:46,2311+label,j=>{
    const f=loop(rand()+t*rand(.44,.98)*pace)
    const offset=(.433*n-f*f*93-3)
    const xx=x+size*offset
    const dy=offset*size*roll
    const yy=y+dy+s*(f*4.9+rand(-3,3)-rand(2,10)*4*f*(1-f))
    oval(white+alphaHex(.87*sin(f*PI)**.47),xx,yy,rand(2,7)*s,rand(.51,2.2)*s)
  })
}

// The hull is painted only once. On large ships use the very same
// drawing for the reflection and the little areas of submerged paint.
// A small hull, only a few strokes wide, uses a broken colour instead.
function floatingHull(x,y,s,length,half,top,rock,light,draw){
  if(passage.visible===false)return
  const scale=abs(s)
  const tilt=passage.roll+rock
  const full=length*scale>119
  const surface=px=>lerp(y-passage.lift+canoeSwell(px,y-passage.lift,t),y+(px-x)*tilt,.31)+.77*scale
  const paint=()=>place(x,y,s,tilt,draw,scale)
  if(!full){
    boatReflection(x,y,s,length,top*.72,light)
    paint()
  }else{
    const w=scale*half+5
    atSurface(x-w,y,2*w,top*scale+6,31*scale+9,surface,.31,.54,.39,paint)
  }
}
function cutwater(x,y,s,stem,id,force=1){
  const {position,lift,velocity}=passage
  const y0=y-lift
  const k=abs(s)
  const screen=x-(bay.left-port)*.82
  if(screen< -k*stem-153||screen>1353+k*stem)return
  const white=mixInk('#ffedc1','#c8efff',bay.night)
  const n=k*stem>64?24:11
  for(let i=0;i<n;i++){
    const key=17+73*id+471*i
    const life=.26+.54*habit(key)
    const u=loop(t/life+habit(key+91))
    const age=u*life
    const born=t-age
    const lane=habit(key+7)-.46
    const start=position(born)+s*(stem+lane*7.61)
    const px=start+.34*velocity*age-16.4*s*u+age*12
    const py=y0+canoeSwell(px,y0,t)+k*(1.31+u*(4.27+lane*9.11))
    const strength=step(0,.14,u)*step(1,.38,u)*force
    const dx=(3.83+4.44*habit(key+4))*(.6+1.4*u)
    const r=.91+.53*habit(key+31)
    oval(white+alphaHex(.68*strength),px,py,k*dx,k*r,0)
    if(i%2===0){
      const drop=4*u*(1-u)*k*(4.11+7.61*habit(key+59))*force
      oval('#fff6db'+alphaHex(.94*strength),px-2.49*s,py-drop,k*r*.71,k*r*1.16,u-.73)
    }
  }
}
function pennant(x,y,w,h,col,id=0){
  const top=[],bottom=[]
  const wind=airAt(passage.position(t)+port,y)
  const mag=clamp(.67+wind,.7,1.12)
  for(let j=0;j<=17;j++){
    const u=j/17
    const phase=5.61*t-7.86*u+id
    const dy=h*u*(1.44*(1-mag)+.32*sin(phase)+.11*sin(2.39*phase+.43*t-.76*id))
    const px=x+w*u*(.77+.22*mag-.032*u*sin(phase+.7))
    top.push(px,y+dy)
    bottom.unshift(px,y+dy+h*(1-u*.17))
  }
  const p=shape(col,[...top,...bottom])
  clip(p,()=>{
    line('#fff2d4',h/3,top.map((v,j)=>j%2?v+h/2:v))
    line('#274168',h/3,top.map((v,j)=>j%2?v+h*.84:v))
  })
}
function ensign(x,y,w,h,id){
  // Small enough that the star field reads as a single square of blue.
  const cloth=(u,v)=>[x+w*u,y+v*h+u*(h*.24*sin(t*5.8-u*7.6+id)-2.4+1.81*sin(1.9*t+id))]
  for(let j=0;j<9;j++){
    const points=[]
    for(let k=0;k<=12;k++)points.push(...cloth(k/12,j/9))
    for(let k=12;k>=0;k--)points.push(...cloth(k/12,(j+1)/9+.04))
    shape(j%2?'#fceacc':'#c14e47',points)
  }
  shape('#36476c',[...cloth(0,0),...cloth(.43,0),...cloth(.43,.56),...cloth(0,.56)])
  for(let j=0;j<4;j++)oval('#fff2cc',...cloth(.051+j*.1,.18),.59)
}
// Cross-sections of a filled sail. The seam, its shadow and the two
// free edges all belong to the same moving cloth. The first row is
// lashed directly to the yard. No amount of wind can open a gap there.
function sailcloth(sample,fill,cols,rows,reef=false){
  const edge=new Path2D(),seams=new Path2D(),tapes=new Path2D()
  let left=[],right=[],foot=[]
  const layers=reef?new Set([Math.round(rows*.31),Math.round(rows*.72)]):null
  for(let v=0;v<=rows;v++){
    const [x,y]=sample(0,v/rows)
    left.push(x,y)
    const reefRow=layers?.has(v)
    if(reefRow)tapes.moveTo(x,y)
    if(!v)edge.moveTo(x,y)
    for(let j=1;j<=cols;j++){
      const [a,b]=sample(j/cols,v/rows)
      if(!v)edge.lineTo(a,b)
      if(j===cols)right.push(a,b)
      else{
        if(!v)seams.moveTo(a,b)
        else{seams.moveTo(foot[j*2],foot[j*2+1]);seams.lineTo(a,b)}
      }
      if(reefRow)tapes.lineTo(a,b)
      foot[j*2]=a;foot[j*2+1]=b
    }
  }
  for(let i=2;i<right.length;i+=2)edge.lineTo(right[i],right[i+1])
  for(let i=cols*2-2;i>0;i-=2)edge.lineTo(foot[i],foot[i+1])
  for(let i=left.length-2;i>=0;i-=2)edge.lineTo(left[i],left[i+1])
  edge.closePath()
  shape(fill,edge)
  line('#8c432f61',.78,seams)
  if(reef)line('#a15d386d',1.13,tapes)
  line('#f8dc9d',1.09,edge)
  return edge
}
function sail(x,y,w,h,phase,tint,air,fine){
  const rake=.051*w
  const yard=u=>[x+w*(u-.5),y-2.99-rake*(u-.5)]
  const [a,b]=yard(0),[p,q]=yard(1)
  const draw=.6+.26*sin(t*1.27+phase)+.14*cos(t*2.23+phase)
  const tension=clamp(.41+1.18*air+.3*draw,.51,1.27)
  const spread=w*(.057+.033*draw)
  const shapeAt=(u,v)=>{
    const belly=sin(PI*v),arc=sin(PI*u)
    const flutter=w*.021*v*v*sin(5.37*t+phase-4.92*u-2.1*v)
    const reach=.121*w*v
    const billow=(spread+w*.098*arc)*belly*tension
    const bow=h*.084*v*tension*arc
    return [lerp(a,p,u)+(2*u-1)*reach+billow,
      lerp(b,q,u)+v*h-bow+arc*(flutter+h*.031*belly)]
  }
  const light=x+w*(.04+.1*tension)
  const fill=across(light-w*.72,light+w*.51,tint,'#f3bf79','#fff0ca','#ffe1a8','#d79357')
  const cloth=sailcloth(shapeAt,fill,fine?9:5,fine?13:7,true)
  if(fine){
    clip(cloth,()=>{
      shape('#843b2b2b',[x-w*.5,y-4,x-w*.14,y+h+13,x-w*.8,y+h])
      for(const v of [.31,.72]){
        for(let j=1;j<=5;j++){
          const [dx,dy]=shapeAt(j/6,v)
          const shift=1.04*sin(5.13*t-.38*j-1.21*v+phase)
          line('#8c432f86',.83,[dx,dy,dx+1.33*tension+shift,dy+h*.046])
        }
      }
    })
  }
  line('#46313a',3.22,[...yard(-.123),...yard(1.123)])
  line('#d19760',.91,[a-.123*w,b+.123*rake-.85,p+.123*w,q-.123*rake-.85])
  for(const u of [0,1]){
    const [xx,yy]=shapeAt(u,1)
    const deck=y+h>-116
    const tieY=deck?(x< -69?-81:-43):yy+4.1
    const tieX=deck?lerp(xx,x,.23):xx+(u-.5)*4.6
    line('#733d2cc9',.94,[...yard(u),xx,yy,tieX,tieY])
  }
}
function sailingShip(x,y,s,id,style=0){
  const life=sin(1.38*t+id)
  const ink='#282239',wood='#633432',gold='#e69a51'
  const hullShade=style?'#743d37':'#923c30'
  const yy=y+abs(s)*.46*life
  wake(x,y,s,362,.72)
  floatingHull(x,yy,s,362,267,376,.0056*sin(t*.89+id),'#ffeca8',()=>{
    const fine=abs(s)>.54
    const spars=[[-99,-237,61],[-14,-329,96],[95,-275,75]]
    line(ink,6,[88,-26,254,-128])
    line(gold,1.5,[117,-47,253,-131])
    for(const [i,[xx,top,w]] of spars.entries()){
      line(ink,5,[xx,-33,xx-6,top])
      line(gold,1.4,[xx+1,-31,xx-5,top])
      line(wood,1.1,[xx-3,top+8,(i<2?spars[i+1][0]+12:245),i<2?-179:-122])
      for(const a of [-47,42])line(ink,1.2,[xx-7,top+21,xx+a,-38])
      if(i!==2)pennant(xx-6,top-2,Math.sign(s)*(61-i*14),13,'#d0552b',id+i)
      else pennant(xx-6,top,Math.sign(s)*38,7,'#db3b28',id)
    }
    line(wood,1,[-170,-79,-105,-209,-18,-322,89,-261,251,-123])
    line(wood,1,[-99,-82,-18,-289,91,-160,235,-120])
    for(let j=0;j<2;j++){
      // The luff stays on the stay. The foot and leech can move,
      // with the largest belly a little below the middle of the sail.
      const tack=192+42*j
      const head=-246+34*j
      const gust=airAt(port+x+153*s,y-133*abs(s),j*.13)
      const jib=(u,v)=>{
        const bag=sin(PI*v)*(1-u)*(8+14*gust)
        const base=lerp(135+17*j,tack,u)
        const lift=sin(PI*u)*(6.1+2.1*sin(4.17*t+j))
        return [lerp(94,base,v)+bag,lerp(head,lerp(-79,-114,u)-lift,v)]
      }
      line('#53303a',1.04,[91,head-5,tack,-114,244,-125])
      sailcloth(jib,across(100,tack,'#b15d45','#ffdda5','#fff5ca'),fine?6:3,fine?10:6)
      line('#6d392b',.88,[135+17*j,-79,120+13*j,-51])
    }
    const spanker=(u,v)=>[lerp(-183+8*v,-105,u)+sin(PI*v)*(1-u)*(5+1.83*sin(t*2.17)),
      lerp(-131-66*u,-108+21*u,v)-3.14*sin(PI*u)*v]
    sailcloth(spanker,across(-181,-103,'#c67f51','#ffdfa7','#ffd5a1'),fine?7:4,8)
    line(ink,1.73,[-188,-127,-105,-196])
    line(ink,1.31,[-183,-109,-101,-84])
    for(const [i,[xx,top,w]] of spars.entries()){
      const upper=top+36
      const bot=i===0?-101:-80
      const part=(bot-upper)/3
      for(let j=0;j<3;j++){
        const height=part*(.79+j*.21)
        const y0=upper+part*(j===0?0:j===1?.79:1.79)
        const ww=w*(.65+.25*j)
        const cx=xx-3+j*2
        const air=airAt(x+port+cx*s,y+y0*abs(s),j*.075)
        sail(cx,y0,ww,height-3,i*.23-j*.31+id,style?'#ba6c49':'#c36943',air,fine)
        line(ink,1,[cx-.621*ww,y0-2.99+.0316*ww,xx-4,y0-29,cx+.621*ww,y0-2.99-.0316*ww])
      }
      const xx2=xx-5
      const basket=upper+part*.73
      shape(ink,[xx2-13,basket,xx2+13,basket,xx2+8,basket+8,xx2-8,basket+8])
      if(fine&&i===1){
        const bend=1.64*sin(t*1.48+id)
        figure(xx2+4,basket+.97,.24,ink,3)
        line(ink,1.41,[xx2+3,basket-8,xx2+9,basket-8+bend,xx2+12,basket-11+bend])
      }
      if(i===0)continue
      for(let j=0;j<4;j++)line(ink+'c9',.94,[xx2,basket+6,xx-45+j*9,-39])
      for(let j=0;j<18;j++){
        const u=j/18
        line(ink+'a8',.81,[lerp(xx2,xx-45,u),lerp(basket+6,-39,u),lerp(xx2,xx-17,u),lerp(basket+6,-39,u)])
      }
    }
    for(let j=0;j<13;j++){
      const x=-123+21*j+6*sin(j+t*.43)
      figure(x,j<3?-76:-49,.28+.06*sin(j),ink,j,true,cos(j+t*.43))
    }
    const sides=shape(wash(-85,2,hullShade,wood,ink),'M-180 -95 L-74 -76 L-65 -53 Q66 -36 162 -69 L194 -83 Q180 -40 135 1 Q53 7 -123 2 Q-161 -16 -166 -49Z')
    clip(sides,()=>{
      for(let i=0;i<7;i++)line(i===0||i===4?gold:'#c06a49',i===0?3.3:1.24,'M-194 '+(-78+i*10)+' Q-13 '+(-24+i*7)+' 192 '+(-77+i*8))
      for(let j=0;j<7;j++){
        const x=-158+j*11
        box(j%3?'#ed9d55':'#301e35',x,-74+j*1.5,6,11)
      }
      for(let j=0;j<21;j++)box(ink,-138+j*14,-28-11*((j-9)/10)**2,7.4,5.2)
      line('#cc4f2b',9,[-147,-4,139,-2])
    })
    for(let j=0;j<7;j++)line(ink,2,[-172+j*14,-110+j*2.4,-170+j*14,-86+j*2.4])
    line(ink,2,[-175,-109,-85,-94])
    line(gold,2,[-181,-95,-75,-75,-63,-52,23,-49,112,-57,186,-79])
    line(ink,2,[153,-66,234,-114,167,-29])
    for(let j=0;j<13;j++)line(ink,1.7,[j*16-66,-61-j*.41,j*16-66,-44-j*.45])
    line(wood,2,[-68,-60,43,-57,132,-72])
  })
  cutwater(x,yy,s,137,id,.84)
}
function oldFleet(boats){
  for(const [id,[begin,from,rate,y,size,style]] of [
    [484,1248,-73,433,-.31,1],[488,-924,69,492,.46,1],
    [492,1839,-66,552,-1.16,0],[496,1631,-58,423,-.29,0],
    [498,-764,57,466,.32,0],[510,-629,69,511,.52,1],
    [511,1819,-55,489,-.282,1],[520,-716,68,427,.302,1],
    [530,1739,-49,490,-.34,1]
  ].entries()){
    if(playhead<begin)continue
    const full=id===2||id===0||id===7
    const scale=full?size:size*(id%2?1.42:.94)
    const position=sec=>from+(sec-begin)*rate+1.7*cos(sec*.57+id)
    queueHull(boats,position,y,rate,id,scale,full?362:242,(x,y,s)=>full?sailingShip(x,y,s,id,style):cutter(x,y,s,id))
  }
}

function boatReflection(x,y,s,width,height,tint){
  const a=abs(s)
  field(77,16283,i=>{
    const d=rand()**1.67
    const v=.94+.13*sin(8*i+t)
    const xx=x+(rand(-.39,.39)*width*v+6*sin(.071*d+t*1.63+i))*a
    const yy=y+4+d*height*a*.74
    const w=rand(13,width*.17)
    const k=(1-d)**1.5
    const color=i%2&&d>.19?tint:bay.shadow
    oval(color+alphaHex(.26*k),xx,yy,w*a*v,.45+2*a*k)
  })
}
function cutter(x,y,s,id){
  const dark=bay.shadow,plank=id%3?'#934329':'#724338'
  const sky=mixInk('#fff4ce',bay.haze,.33)
  const canvas=id%2?'#e3ab66':'#c45f31'
  wake(x,y,s,242,.81)
  floatingHull(x,y,s,242,169,243,.011*cos(t*1.1+id),canvas,()=>{
    line(dark,4,[18,-7,15,-215])
    line(dark,2.8,[-125,-51,17,-47])
    line(dark,3,[-97,-111,14,-166])
    line(dark,1.7,[151,-51,15,-202,-107,-103,-83,-36])
    line(dark,2,[-48,-28,160,-54])
    const breeze=airAt(x+port,y-154*abs(s))
    const belly=12.41+29*breeze+3.64*sin(t*1.41+id)
    const heave=(u,v)=>sin(v*PI)*sin(u*PI)
    const pulse=(u,v)=>2.31*sin(t*4.18-u*4.32-v*1.81+id)*v*v
    const main=(u,v)=>{
      const lift=sin(PI*u)
      return [lerp(-94-13*v,12,u)+sin(PI*v)*(1-u)*4.5+heave(u,v)*belly,
        lerp(-112.5-52*u,-51.86+4.13*u,v)+(pulse(u,v)-4.81*v)*lift]
    }
    const jib=(u,v)=>{
      const span=1-u
      const force=span*sin(v*PI)
      return [lerp(25+4*v,146,u)+belly*force*(1.09-.31*u),lerp(-189+143*v,-55,u)+heave(u,v)*1.5+sin(PI*u)*v*(pulse(u,v)-5)]
    }
    sailcloth(main,across(-110,14,'#ac5e38',canvas,sky,canvas),7,11)
    sailcloth(jib,across(19,142,canvas,sky,'#e7b772'),7,11)
    line(dark,.91,[-107,-52,-106,-31])
    line(dark,.97,[-15,-26,29,-46,145,-55])
    pennant(14,-209,Math.sign(s)*44,11,plank)
    for(let i=0;i<5;i++)figure(-64+i*31,-28,.34,dark,id+i)
    const hull=shape(wash(-36,6,plank,dark),'M-126 -42 Q-8 -24 125 -43 L95 0 L-99 -1Z')
    clip(hull,()=>{
      line('#f9c477',4,'M-122 -35 Q-8 -17 121 -36')
      line('#ddd5a9',3,[-116,-8,113,-8])
    })
  })
  cutwater(x,y,s,96,id+41,.67)
}


// A paddle wheel has one axle. The blades themselves displace water,
// and their last splash stays behind as the ship continues up-river.
function wheelSpeed(s,velocity){
  return abs(velocity/s)*1.13/43
}
function paddleFoam(x,y,s,id,angle,speed){
  const scale=abs(s)
  const {position,lift}=passage
  const water=y-lift
  const interval=TAU/12
  // The near edge of a float enters in front of the axle and
  // releases a sheet of water behind it. Each splash has a birth
  // place and keeps only part of the velocity of the leaving float.
  for(const dir of [-1,1]){
    const impact=PI+dir*.754
    const phase=loop(angle-impact,interval)
    const n=1+Math.ceil(.89*speed/interval)
    for(let j=0;j<n;j++){
      const age=(phase+j*interval)/speed
      if(age>.92)break
      const born=t-age
      const blade=Math.round((angle-age*speed-impact)/interval)
      const site=position(born)+s*(-22+44*sin(impact))
      const kick=dir>0?-22:7
      const u=age/.92
      const strength=step(0,.105,u)*step(1,.26,u)
      const xx=site+age*(kick*s+8)
      const yy=water+canoeSwell(xx,water,t)+scale*(3.6+age*8)
      const w=(4+25*u)*scale
      oval('#e5efde'+alphaHex(.73*strength),xx,yy,w,.71+scale*1.38)
      ring('#fffbdf'+alphaHex(.74*strength),1.31*scale,xx,yy,w*1.38,.39+w*.18,.31,PI-.29)
      if(age>.61)continue
      for(let i=0;i<8;i++){
        const key=591*blade+7*i+71*id
        const flight=(.21+.37*habit(key))*(dir>0?1:.61)
        const f=age/flight
        if(f>1)continue
        const dx=(habit(key+16)-.5)*24+(dir>0?-14:2)
        const px=xx+s*f*dx
        const drop=237*scale*age*(age-flight)
        const r=scale*(.92+2.93*habit(key+268))*step(0,.13,f)*step(1,.57,f)
        oval(i%3?'#fff3cecf':'#add9d6d4',px,yy+drop,r*.71,r*.94+.39,dx*.05)
      }
    }
  }
}
function steamer(x,y,s,id,velocity,paddle){
  const {shadow,night}=bay
  const light=mixInk('#fff2c9','#c5b7c5',night)
  const oak=mixInk('#a95339',shadow,.57*night)
  const hull=mixInk('#482637',shadow,.6*night)
  const accent=mixInk('#ff983e','#c05f32',night*.42)
  const fall=sin(t*1.9+id)*.53
  const size=abs(s)
  const n=paddle?412:221
  const height=paddle?119:93
  wake(x,y,s,n,.98)
  const speed=wheelSpeed(s,velocity)
  const angle=speed*t+.61*id
  const y0=y-passage.lift
  const tilt=.0035*cos(t*1.63+id)
  // Sample the funnel on the ship's past course. A slower turn
  // of the breeze can carry one plume back across the next.
  field(44,880+id*14,i=>{
    const life=rand(3.45,4.96)
    const u=loop(t/life+rand())
    if(u<.003||u>.98)return
    const age=u*life
    const source=passage.position(t-age)
    const spread=age*sqrt(age)
    const wind=airAt(port+source,y0-height*size,.23,t-age)
    const px=source-s*52+age*(16+31*wind)+rand(-4,5)*spread+size*7*u*sin(2.6*(t-age)+11*u)
    const screen=px+(port-bay.left)*.82
    if(screen< -94*size||screen>1200+94*size)return
    const py=y0-(height+rand(1,6))*size-size*(116*(1-exp(-.54*age))+u*11+rand(-4,6)*spread)
    const w=size*(10+15*age)
    const opacity=.27*(1-u)**1.69*step(0,.057,u)
    glow(px,py,w,w*.87,i%7?shadow:'#edc68a',opacity)
  })
  floatingHull(x,y+size*fall,s,n,n*.58+27,height+51,tilt,'#e69452',()=>{
    line(hull,2.6,[60,-24,61,-height-25])
    line(hull,1,[121,-29,60,-height-23,-83,-36])
    ensign(61,-height-24,-27,14,id)
    if(paddle){
      line(hull,2.6,[-151,-22,-152,-94])
      line(hull,1.2,[-161,-31,-151,-94,-54,-107])
    }
    const stackX=-52
    box(shadow,stackX-10,-height,21,height-42)
    box('#d05532',stackX-10,-height+9,21,23)
    box('#f8b968',stackX-10,-height+16,21,4)
    box('#f2a06762',stackX-9,-height+5,4,height-42)
    box(hull,stackX-13,-height,28,6)
    if(paddle){
      box(woodColor(),-170,-65,322,52)
      box(light,-168,-68,315,38)
      windowWall(-165,-61,301,31,14,23,72,shadow,.87,.64)
      for(let i=-163;i<=140;i+=16.5){
        box(shadow,i,-70,2.64,39)
        line('#ffd497',1.4,[i,-34,i,-69])
      }
      box(oak,-173,-73,329,7)
      line('#ffc989',2.7,[-177,-73,152,-73])
      field(31,5415,i=>{
        const xx=rand(-161,139)
        const dx=6*sin(t*.4+i)
        figure(xx+dx,-73,rand(.19,.31),i%3?shadow:oak,i,true,cos(t*.4+i))
      })
      line(shadow,1.5,[-157,-85,149,-85])
      for(let i=-157;i<153;i+=13)box(shadow,i,-85,1.25,11)
      box(light,-8,-107,74,33)
      box(oak,-12,-112,81,7)
      windowWall(-6,-104,69,24,13,24,403,shadow,.87,.7)
    }else{
      box(oak,-82,-48,142,26)
      box(light,-21,-84,66,46)
      box(shadow,-24,-87,76,5)
      box(shadow,-88,-53,154,4)
      windowWall(-18,-80,60,24,11,22,78,shadow,.82,.62)
      for(let k=0;k<6;k++)oval(shadow,k*19-68,-38,4.4)
      figure(74,-34,.32,shadow,id)
    }
    const w=n*.46
    const p=shape(wash(-42,0,oak,hull,shadow),[-w-9,-39,0,-29,w+16,-48,w*.91,-11,w*.81,1,-w+15,1,-w+4,-7])
    clip(p,()=>{
      line(accent,3.66,[-w-21,-36,0,-22,w+21,-42])
      box(oak,-w-4,-8,n,9)
      for(let j=-w;j<w+10;j+=13)oval('#edb679',j,-17-(j/w)**2*6,2.43)
    })
    if(paddle){
      place(-22,-32,1,0,()=>{
        oval(shadow,0,0,49,39)
        place(0,0,1,angle,()=>{
          for(let j=0;j<12;j++){
            place(0,0,1,j*TAU/12,()=>{
              box(oak,-3,-46,6,48)
              box(accent,-9,-43,19,6)
            })
          }
          ring('#b05230',4.7,0,0,35)
        })
        const cap=shape(wash(-63,-13,light,'#c27745',oak),'M-56 -1 C-56 -72 56 -72 56 -1Z')
        clip(cap,()=>{
          for(let j=0;j<=12;j++)line(woodColor(),1.62,[0,1,-53*cos(j*PI/12),-51*sin(j*PI/12)])
          ring(light,3,0,0,48)
          ring(light,2,0,0,27)
        })
        oval(accent,0,0,12,11)
        oval(hull,0,0,6.5)
      })
    }else{
      for(let j=0;j<4;j++)ring(shadow,5,25-26*j,-26,8,9)
      line(shadow,3,[-98,-38,0,-33,106,-49])
    }
    glow(42,-66,62,21,'#ffc16a',.31)
  })
  if(paddle&&passage.visible!==false)paddleFoam(x,y,s,id,angle,speed)
  cutwater(x,y,s,.381*n,id+91,paddle?.88:1.04)
}
function woodColor(){return '#4e292e'}
function steamEra(boats){
  for(const [id,[begin,from,velocity,y,s,paddle]] of [
    [518,-441,75,471,.66,false],[523,1730,-73,536,-.527,true],
    [529,-563,68,572,1.145,true],[536,-376,51,468,.53,false],
    [544,1642,-82,514,-.91,false],[544,-426,73,426,.38,true],
    [551,1648,-78,489,-.41,false]
  ].entries()){
    if(playhead<begin)continue
    queueHull(boats,sec=>from+(sec-begin)*velocity,y,velocity,id,s,paddle?412:221,
      (x,y,s)=>steamer(x,y,s,id,velocity,paddle))
  }
}
// The same crossing at the end of the film. The upper deck has a dozen
// individual passengers. Hair, jackets and the flag take the same wind.
function commuter(x,y,s,id,key){
  const c1=['#20415d','#d97441','#2b2445','#366b7d','#b79969','#aa403f','#68708a'][id%7]
  const skin=['#ecae75','#985143','#713e3c','#d88656','#c07b56'][id%5]
  const ink='#191c38'
  const clock=loop(t*.059+key*.347+.193*id)
  const glance=during(.1,.18,.26,.33,clock)
  const leaning=id===3||id===10||id===12
  const child=id===8||id===13
  const wave=id===5?during(.37,.42,.53,.595,clock):0
  const point=id===8?during(.12,.21,.34,.46,clock):0
  const photo=id===11?during(.21,.28,.44,.51,clock):0
  const side=id===7||id===10||id===6?-1:1
  const lean=.035*cos(t*.92+id)+.071*glance+(leaning?.183:0)
  const breath=.28*sin(t*1.71+id*1.91)
  const colour=id%3===1?'#151c33':ink
  const scale=s*(child?.8:1)
  place(x,y,scale*side,0,()=>{
    const neck=16*lean
    for(const q of [-1,1])line(ink,2.91,[q*1.37,-9,2.12*q+lean,-4,2.33*q,-1,1.07+2.33*q,-.87])
    place(neck,-17.6+breath,1,lean,()=>{
      shape(c1,[-4.7-8*lean,13,-4.61,3,-2.41,-.83,2.36,-.97,4.4,2.62,5-9*lean,12])
      const tilt=.32*glance+.047*sin(1.36*t+id)+(leaning?.21:0)
      place(tilt,-3.43,1,tilt,()=>{
        oval(skin,.1,0,3.11,3.77)
        shape(skin,[2.13,-.53,4.08,.73,2.84,1.3])
        if(id%4===1){
          oval(colour,-.91,-1.74,3.69,3.31)
          oval(colour,-2.32,-.14,1.42,3.71)
          oval(colour,-3.57,-4.61,1.77)
        }else if(id%3===2){
          oval(ink,-.48,-2.01,3.67,2.94)
          shape(ink,[-3.63,-1.63,-2.24,2.29,-.26,-.99,5.19,-1.13,1.54,-2.89])
        }else{
          shape(colour,[-3.49,.35,-3.66,-3.1,-1.1,-4.81,2.12,-4.22,3.71,-1.92,.89,-2.08,-1.1,.32,-1.77,2.22])
          if(id%3===0){
            const loose=.74*sin(t*3.96+id)
            shape(ink,[-3.31,-1.12,-6.17+loose,5,-2.21,5.63,-.7,.3])
          }
        }
      })
      if(id===2||id===9){
        const wind=side*(.66+.27*sin(t*1.69+key))
        const tilt=1.29*sin(6.33*t+id)
        shape('#e88846',[-3,-.38,-11*wind,-1+tilt,-18*wind,2-tilt,-7*wind,2.61,3,1.16,3,-.81])
      }
      // A hand following a pointing child, a lifted camera, someone
      // leaning into the rail. The little shifts begin at the shoulder.
      const gesture=max(wave,photo,point)
      const hold=leaning||child||id===6
      const ex=lerp(hold?4.86:2.3,5.97,gesture)
      const ey=lerp(hold?4.68:7.38,.51,gesture)
      const handX=lerp(hold?7:2,7.26+point*4.63+wave*2.51*cos(t*8.37),gesture)
      const handY=lerp(hold?3.71:11,-3.54-3*wave,gesture)
      line(ink+'ce',2.21,[-1,2.24,ex,ey,handX,handY])
      if(gesture>.03||hold)oval(skin,handX,handY,1.26,1.13)
      if(id===11)box(ink,handX-.73,handY-2.22,1.43,3.74)
    })
  },scale)
}
function passengerFerry(x,y,s,id,taxi){
  const {night,shadow}=bay
  const w=taxi?112:188
  const hull=taxi?'#ffb32e':'#e8eee7'
  const white=taxi?'#ffce57':'#fff0cb'
  const trim=taxi?'#63333b':'#275998'
  const cabin='#142343'
  const tint=taxi?'#ffab13':'#88c1e0'
  wake(x,y,s,w*2,.98)
  if(passage.visible===false)return
  // The reflection of each cabin light trails below its own window.
  for(let k=-3;k<=3;k++){
    const a=x+s*k*w*.24
    for(let m=0;m<8;m++){
      const d=loop(m/8+.37*t)
      const px=a+cos(26*d+k)*d*13
      const q=step(0,.11,d)*step(1,.24,d)
      oval((k%2?'#ffe6a9':'#a3d8f5')+alphaHex(.51*q),px,y+abs(s)*(3+66*d),abs(s)*(2+7*d),1.04)
    }
  }
  floatingHull(x,y,s,w*2,w+32,159,.0031*sin(1.6*t+id),tint,()=>{
    const a=-w*.85,b=w*.67
    line(cabin,2.6,[63,-42,66,-120])
    line('#93aaac',2.1,[39,-75,66,-111,87,-75])
    line(cabin,2.23,[55,-111,76,-111])
    line(white,2.67,[61,-105,74,-105])
    oval('#ff6133',66,-119,2)
    glow(66,-119,7.3,7.2,'#ff5530',.44)
    shape(hull,[a,-16,a,-53,a+14,-68,37,-63,49,-91,b-43,-93,b-28,-66,b+21,-34,b+25,-9])
    if(!taxi){
      box('#2d4b72',-54,-99,31,32)
      box('#f1ede5',-54,-94,34,9)
      box('#feb555',-54,-84,34,5)
      box('#182840',-58,-102,39,5)
      for(let j=0;j<2;j++){
        line(hull,3,[a+15+j*119,-66,a+21+j*112,-99])
      }
      box(hull,a+11,-104,146,7)
      line('#ffbc6d',2,[a+16,-98,-10,-98])
      glow(-92,-93,68,19,'#ffd072',.4)
      const seats=[0,13,24,34,44,54,63,79,91,102,114,125]
      for(let j=0;j<seats.length;j++){
        commuter(a+18+seats[j],-66,.89+.23*habit(j),j+2,id)
      }
      line(cabin,2,[a+3,-81,-7,-81])
      for(let j=0;j<13;j++)line(cabin,1.3,[a+7+12*j,-67,a+7+12*j,-81])
      line(cabin,2,[-146,-103,-149,-131])
      ensign(-148,-130,-28,14,id)
    }
    shape(cabin,[44,-71,49,-87,b-40,-87,b-30,-71])
    line(white,2.1,[42,-71,68,-71,66,-89])
    line('#9ce2f3',2.3,[50,-86,b-39,-86])
    box(cabin,37,-94,b-70,3)
    const booth=shape(cabin,[a+7,-37,a+7,-59,b-31,-59,b+4,-35])
    clip(booth,()=>{
      for(let i=0;i<(taxi?10:16);i++){
        const xx=a+13+i*16
        const shade=habit(i+id*67)>.35?'#ffd988':'#85b0cb'
        box(shade,xx,-56,13,19)
        if(habit(481+11*i+73*id)>.19){
          const lean=sin(t*.69+i)+3.13*habit(i*73)-1.53
          const top=-46+4.64*habit(i*384+41*id)
          oval(cabin,xx+6.5+lean,top,2.86+.4*cos(i),3.33)
          oval(cabin,xx+6.4,-36.7,5.61,4.54+positive(-top-42)*.44)
          if(i%3===0)oval(cabin,xx+5.7+lean,top-2.32,3.61,2.83)
        }
        line('#ffffff70',1.38,[xx,-44,xx+12,-57])
      }
    })
    line(trim,3.4,[a+2,-65,b-21,-65])
    const bottom=shape(hull,[-w,-35,w*.36,-33,w,-46,w*.92,-18,w*.86,-2,-w+12,2])
    clip(bottom,()=>{
      shape(trim,[-w,-28,-29,-26,w,-42,w,-22,-w,-11])
      shape('#142954',[-w,-15,w,-25,w,3,-w,5])
      line('#ee6b30',3,[-w,-6,w,-14])
      if(!taxi)for(let j=0;j<3;j++)shape(white,[-19+j*9,-25,-13+j*9,-26,-22+j*9,-16,-29+j*9,-16])
      for(let j=0;j<4;j++)oval(cabin,w-34-12*j,-32+j,3.5,2.68)
    })
    const post=w-36
    line(white,1.63,[b+9,-41,b+10,-54,post,-58,w-15,-58,w-15,-43])
    for(let j=0;j<3;j++)line(hull,1,[post-6+j*9,-41,post-6+j*9,-58])
    for(let j=0;j<3;j++){
      const xx=a-8+j*6
      box(cabin,xx,-32,4,23)
    }
    ring('#e05731',4.44,a+18,-36,8,8)
    for(let j=0;j<4;j++)ring(white,4.55,a+18,-36,8,8,j*PI*.5,j*PI*.5+.48)
    oval('#fdf8de',w-11,-43,4.2,2.25)
    glow(w-12,-43,27,21,'#ffa640',.86)
    glow(b-22,-69,22,19,'#73f7c1',.64)
  })
  cutwater(x,y,s,w*.87,id+83,1.08)
}
function modernBoats(boats){
  for(const [id,[from,x0,v,y,s,taxi]] of [
    [551,-473,64,426,.33,true],[561,1570,-83,497,-.747,false],
    [573,-403,78,473,.493,true],[583,1541,-79,429,-.272,false],
    [586,-430,72,468,.617,false]
  ].entries()){
    if(playhead<from)continue
    queueHull(boats,sec=>x0+v*(sec-from),y,v,id,s,taxi?222:376,(x,y,s)=>passengerFerry(x,y,s,id,taxi))
  }
}
