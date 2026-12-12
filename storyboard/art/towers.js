
// A light belongs to one room. A few offices share a switch, so entire
// floors sometimes come on together. No random numbers change per frame.
const suiteSeed=mulberry32(179816)
const officeHabits=Array.from({length:8467},()=>suiteSeed())
const habit=i=>officeHabits[(i%8467+8467)%8467]
const windowShades=['#ffc887','#ffbb72','#ffd597','#ffab68','#f7b888','#99afc9','#ffd991']
// Compile a fixed plan for each facade once. All unlit openings fit
// in a single path. Only the occupied rooms need individual dimmers.
const roomPlans=new Map()
function rooms(x,y,w,h,dx,dy,id,density){
  const key=[id,x,y,w,h,dx,dy,density].join(',')
  if(roomPlans.has(key))return roomPlans.get(key)
  const cols=max(1,floor(w/dx)),rows=max(1,floor(h/dy))
  const du=w/cols,dv=h/rows
  const width=du*(dx>7?.48:.66),height=dv*(dy>7?.54:.45)
  const dark=new Path2D(),lit=[]
  for(let row=0;row<rows;row++){
    const seed=103*id+row*481
    const floorTime=habit(seed+41)
    const yy=y+(row+.24)*dv
    const occupied=density*(.21+.86*habit(seed+12)**2)
    const late=density<.8&&habit(seed+123)>.647
    const oil=habit(seed)<.33?'#ffce72':'#ff9748'
    for(let col=0;col<cols;col++){
      const label=seed+col*533
      const xx=x+(col+.19)*du
      if(habit(label+24)>.14)dark.rect(xx,yy,width,height)
      const occupancy=habit(label+23)/occupied
      if(occupancy>=1)continue
      const onAt=.61*floorTime+.31*habit(seed+floor(col/3)*221)+.13*habit(label+41)
      const close=(1-occupancy)/.47
      const electric=windowShades[floor(6.99*habit(label+84))]
      const glow=dx>5&&habit(label+16)>.74
      const movement=habit(label+8787)<.064
      const brightness=.46+.42*habit(label+9)
      lit.push({xx,yy,onAt,close,electric,oil,glow,movement,brightness,late,seed:label})
    }
  }
  const plan={dark,lit,width,height}
  roomPlans.set(key,plan)
  return plan
}
function windowWall(x,y,w,h,dx,dy,id,shade,density=.56,lantern=0){
  if(w<2||h<3)return
  const clock=step(552,582)
  const power=max(lantern,clock)
  const {dark,lit,width,height}=rooms(x,y,w,h,dx,dy,id,density)
  shape(shade.slice(0,7)+alphaHex(lerp(.59,.19,clock)),dark)
  if(power<.001)return
  // Some floors stay dark until the last ferry. Let their switches
  // settle before the final caption, several seconds after the spire.
  const late=step(578.86,594.02)
  const change=step(.061,.27,clock)
  for(let i=0;i<lit.length;i++){
    const a=lit[i]
    const hour=a.late?late:clock
    const current=a.late?max(lantern,late):power
    if(current<=a.onAt||hour>=a.close+.029)continue
    const level=step(0,a.late?.042:.034,current-a.onAt)*step(a.close+.029,max(0,a.close-.034),hour)
    const k=a.brightness*level
    const tint=mixInk(a.oil,a.electric,change)
    box(tint+alphaHex(k),a.xx,a.yy,width,height)
    if(a.glow)box(tint+alphaHex(.108*k),a.xx-1,a.yy-1,width+2,height+2)
    if(a.movement){
      // A passing silhouette crosses a lit room. Smaller windows
      // only resolve the change in brightness behind the blind.
      const phase=loop(t*(.048+.042*habit(a.seed+81))+habit(a.seed+41))
      const pass=step(.13,.52,phase)
      const presence=during(.074,.217,.431,.583,phase)
      const dark='#131d35'+alphaHex(k*presence*.77)
      if(presence<=.003)continue
      if(height>4){
        const x=a.xx+width*(.18+.64*pass)
        const y=a.yy+height*(.36+.042*sin(38*phase))
        oval(dark,x,y,.14*width,.124*height)
        box(dark,x-.167*width,y+.04*height,.31*width,a.yy+height-y-.04*height)
      }else box(dark,a.xx+width*.58*pass,a.yy+.19*height,.42*width,.81*height)
    }
  }
}
function steeple(){
  const {night,shadow,hill,stone}=bay
  const light=mixInk('#ffce83','#a3746c',night)
  const face=mixInk('#c98251',stone,.65*night)
  const roof=mixInk('#583841',shadow,night)
  erect(252,378,78,146,504,12,21,()=>{
    box(face,-46,-57,94,57)
    shape(roof,[-51,-51,-18,-86,29,-86,46,-49])
    box(face,-12,-99,29,99)
    box(roof,6,-98,10,98)
    shape(roof,[-17,-98,2,-140,21,-98])
    line(light,2.5,[-16,-97,3,-140])
    line(light,5,[-15,-96,20,-96])
    line(light,3,[-11,-74,16,-74])
    for(const x of [-6,0])box(shadow,x,-91,3,12)
    oval('#e8c88d',-3,-61,6)
    line(shadow,1.2,[-3,-65,-3,-61,1,-60])
    line(roof,1.2,[2,-145,2,-135])
    for(let j=-2;j<3;j++)box(roof,j*16-4,-38,7,18)
  })
}
function rooftopTank(x,y,s,id){
  place(x,y,s,0,()=>{
    const {hill,shadow}=bay
    line(shadow,1.8,[-10,0,-6,-13,6,-13,10,0])
    line(shadow,1.5,[-8,-13,8,0])
    box(shadow,-9,-31,18,21)
    box(hill,-8,-32,5,21)
    for(let i=0;i<4;i++)line(shadow,1.3,[-10,-29+i*6,10,-29+i*6])
    shape(shadow,[-12,-30,-1,-39,12,-30])
  })
}
function warehouses(){
  const {night,hill,haze,stone,shadow}=bay
  const firelit=during(531,550,555,568)*.33
  const bricks=['#a95742','#98513b','#835052','#c16d48','#b45b35']
  for(let row=0;row<2;row++)field(26,82054+row*365,i=>{
    const x=-131+64*i+row*18+rand(-4,4)
    if(x< -179||x>1310)return
    const w=rand(63,84)
    const h=(rand(55,94)+16-row*33+19*sin(i*1.67))*cityEnvelope(x,.57)
    const start=rand(513,526)+4*row
    const time=rand(6,12)
    const tag=i+row*31
    const side=i%2?1:-1
    const wall=mixInk(mixInk(pick(bricks),hill,row?.15:.29),shadow,(row?.78:.69)*night)
    const edge=mixInk('#d98e66',hill,night*.88)
    const dark=mixInk('#422539',shadow,.3+.7*night)
    const top=mixInk('#ffa770','#744f5f',night)
    if(playhead<start)return
    erect(x,377+row*9,w,h+18,start,time,tag,()=>{
      const u=-w/2,v=-h
      box(wall,u,v,w,h)
      box(dark+'6c',u,v,w*.13,h)
      box(dark+'4c',u+w*.76,v,w*.24,h)
      box(dark+'59',u,v,w,5)
      for(let j=1;j<3;j++)box(edge+'73',u+j*w/3,v,1.34,h)
      line(edge,1.79,[u+1,1,u+1,v,u+w,v])
      line(dark,4.85,[u-2,v-2,u+w+1,v-2])
      line(top,1.34,[u-2,v-4,u+w,v-4])
      windowWall(u+2,v+5,w-3,h-14,8,12,tag+432,dark+'bf',.39,firelit)
      for(let j=0;j<3;j++){
        const xx=(j-1)*22
        box(dark,xx-5.8,-15,12,15)
        oval(dark,xx,-15,6,2.26)
        if(night>.2&&j===i%3){
          const a=step(.2,.82,night)
          box('#ff9a45'+alphaHex(a),xx-4,-14,8,12)
          line(dark,1,[xx,-13,xx,-1])
        }
      }
      const stackX=side*w*.31
      box(dark,stackX,v-16,6.21,15)
      box(edge,stackX-1,v-15,7.6,1.34)
      if(i%4===0)rooftopTank(-14*side,v-3,.54,i)
      if(i%3===2&&row===0){
        line(shadow,1.21,[2,v-2,3,v-17])
        line(shadow,.92,[-3,v-13,7,v-13])
      }
    })
    const warmth=during(start+time,start+time+3,547,561)
    if(tag%4===0&&warmth>0)fade(.61*warmth,()=>plume(x+side*w*.31,377+row*9-h-15,122,'#775065'))
  })
  if(playhead>521)factory()
}
// The rising core is attached to the flue. A parcel leaves at a definite
// time, expands, and is carried east even after the furnace has gone out.
function stackSmoke(x,y,id,begin,end){
  if(t<=begin||t>=end+7.4)return
  const {shadow,stone,haze}=bay
  const warm=mixInk(stone,haze,.31)
  const start=step(0,1.85,t-begin)
  const n=36
  const light=[],core=[],edge=[]
  const col=mixInk(shadow,stone,.21)
  const duration=6.71+.48*cos(id*8)
  const width=1+.13*cos(id*2)
  for(let k=0;k<=n;k++){
    const u=k/n,age=duration*u
    const born=t-age
    const flux=during(begin,begin+2.73,end-4.72,end,born)
    const gust=airAt(port+x,y,age*.54),wind=airAt(port+x,y,age*.87)
    const eddy=born*(2.77+.35*sin(id*5))-3.87*id
    const swirl=sin(eddy)*.63+.37*cos(eddy*1.71+age)
    const lean=1-exp(-1.48*age)
    const drift=age*lean*(15.11+20.46*gust+4*wind)
    const rise=73*(1-exp(-.59*age))+8.82*age
    const sx=x+drift+lean*(3.39*swirl+u*11.7*sin(eddy*.59))
    const sy=y+1-rise+u*(5.14*cos(eddy*.51)+7.14*swirl)
    const body=flux*(1-u)**1.72
    const r=(4.16+17.6*u+u*5.4*swirl+2.6*lean)*width
    const rx=r*(.83+.271*cos(eddy+.47))*body
    const ry=rx*lean*.77
    const w=rx*(1.22+.17*swirl)
    const v=ry*(1.08+.31*swirl)
    edge.push(sx-w,sy-v)
    core.push(sx+.23*rx,sy+.23*ry)
    light.push(sx+w,sy+v)
    if(body<.003)continue
    // An irregular rim catches light along the windward side. The
    // outer cloud thins and keeps drifting after its core breaks up.
    const radius=r*(1.84+.38*u)
    glow(sx,sy,radius*1.29,radius*1.07,col,.232*body)
    if(k%2){
      const roll=1.6*eddy+age
      const xx=sx+cos(roll)*r*.84, yy=sy+sin(roll)*r*.61
      const alpha=(.23+.071*swirl)*body*step(0,.13,u)
      glow(xx,yy,r*1.87,r*1.31,swirl>.6?warm:shadow,alpha)
    }
  }
  // Edges meet at zero mass, so a last wisp can detach without a cut.
  const shade=wash(y-95,y,col+'00',col+'17',shadow+'44')
  fade(start,()=>{
    shape(shade,[...edge,...reversePoints(light)])
    shape(warm+'13',[...edge,...reversePoints(core)])
  })
}
function factory(){
  if(playhead>=573)return
  const {hill,shadow,stone,haze}=bay
  for(const [i,[x,h,birth]] of [[50,127,524],[308,141,521],[344,119,522],[1136,108,526]].entries()){
    const downAt=554+2.82*i
    const height=h-1
    const complete=birth+6
    const motion=step(birth,complete)*step(downAt+4,downAt)
    stackSmoke(x,372-height,i,complete,downAt)
    if(motion<=0)continue
    fade(step(0,.043,motion),()=>place(x,372,1,0,()=>{
      const top=-height*motion
      let p=shape(wash(-h,0,stone,shadow),[-10,0,-6,top,5,top,11,0])
      clip(p,()=>{
        for(let j=-h;j<0;j+=8)line('#f7996439',1.16,[-11,j,11,j])
        line(hill,2.31,[-7,0,-4,-h])
      })
      box(shadow,-7,top,14,4.3)
      box('#dc936d',-6,top,11,1.39)
    }))
  }
}


// These are land parcels, not a set of skyline keyframes. Height includes
// the upper setbacks. Dates are compressed into the last minute of film.
function cityEnvelope(x,floor=.36){
  const downtown=peak(x,186,254)*1.26
  const right=peak(x,1281,174)*.69
  return lerp(floor,1,limit(downtown+right))
}
const blocks=[
  [-31,87,154,548,11,2],[28,56,198,554,9,3],[99,69,194,547,12,2],
  [153,42,236,560,10,3],[211,61,200,550,11,0],
  [298,72,223,561,10,1],[354,57,163,553,9,2],
  [392,42,132,562,11,0],[429,38,111,548,9,1],
  [528,49,64,548,9,2],[572,52,77,556,9,0],
  [801,64,59,557,8,2],[867,45,98,563,10,3],[965,72,81,554,8,3],
  [1048,103,97,550,11,2],[1107,58,134,549,12,2],[1188,75,153,556,11,3]
]
const towersFront=[
  [-12,77,117,551,8,3],[64,69,151,549,7,1],[125,77,116,553,8,3],
  [166,48,149,549,9,0],[217,68,137,546,8,1],[261,52,161,552,9,0],
  [304,71,102,553,8,1],[363,77,109,552,10,2],[436,63,85,559,8,3],
  [496,87,69,549,9,0],[591,68,60,546,10,2],[728,65,69,548,9,0],
  [927,96,84,558,10,2],[1039,86,63,554,10,0],[1133,96,88,553,10,1],
  [1211,65,99,559,11,2]
]
function crane(x,y,w,fraction,key){
  if(fraction<=.051||fraction>=.994)return
  const scale=min(1,w/43)
  const up=during(.051,.204,.868,.994,fraction)
  const {shadow,night}=bay
  fade(step(.03,.44,up),()=>place(x,y,scale,0,()=>{
    const hue=mixInk('#5a3545','#862644',night)
    const yellow=mixInk('#ed9954','#e78451',night)
    const cycle=loop(t*.283+.43*key)
    const turn=sin(t*.83+key)
    const reach=(.78+.19*turn)*66
    const v=-16-49*up
    const jib=step(.093,.67,up)
    line(hue,1.91,[-3,7,-3,v,3,v,3,7])
    for(let j=0;j<-v/6;j++){
      const y0=v+j*6
      const gain=min(1,-y0/6)
      line(yellow+alphaHex(step(0,.47,gain)),.88,[-3,y0,-3+6*gain,y0+6*gain,-3,y0+6*gain])
    }
    if(jib<.003)return
    fade(jib,()=>{
      const r=reach*(.73+.27*jib)
      line(hue,2,[-32,v,r,v])
      line(hue,1.08,[-29,v,0,v-16,r,v])
      line(yellow,1.95,[-32,v-2,r,v-2])
      box(hue,-28,v-7,13,6)
      box(yellow,-6,v-13,10,9)
      box(shadow,-5,v-12,4,6)
      oval('#ff4727',0,v-17,1.71)
      // Lift clear before the trolley crosses the roof. The slings
      // slacken as the beam comes to rest. The hook returns empty.
      const slide=during(.253,.504,.715,.929,cycle)
      const lift=step(.033,.324,cycle)
      const lower=step(.49,.653,cycle)
      const unhook=step(.684,.763,cycle)
      const reset=step(.842,1,cycle)
      const cart=lerp(r-4,-11,slide)
      const swing=2.4*sin(t*4+key)*sin(slide*PI)
      const hook=cart+swing
      const loadY=lerp(18,v+14,lift)
      const setY=lerp(loadY,-4.2,lower)
      const height=lerp(lerp(setY,v+11,unhook),18,reset)
      box(hue,cart-2.41,v,4.84,2.72)
      line(shadow,.81,[cart,v,hook,height])
      oval(hue,hook,height,1.41,1.61)
      const k=during(0,.05,.674,.734,cycle)*step(.41,.86,up)
      if(k>.002)fade(k,()=>{
        const b=setY+4.2
        line(hue,.84,[hook-9,b,hook,height,hook+9,b])
        line(hue,2.93,[hook-15,b+.32*swing,hook+15,b-.32*swing])
        line(yellow,.82,[hook-15,b-1.15+.32*swing,hook+15,b-1.15-.32*swing])
      })
    })
  }))
}
function surfaceTower(plot,id,row){
  const [x,w,h,birth,length,kind]=plot
  if(playhead<birth)return
  const {night,shadow,hill,haze,stone,sky}=bay
  const level=375+row*5
  const warmer=id%7<3
  const distance=row<0?.58:row===0?.26:.043
  const darkness=row<0?.26:row===0?.44:.68
  const color=warmer?'#a4624e':'#626081'
  const day=mixInk(color,stone,.2+.15*(id%4))
  const tint=warmer?'#674a66':'#37578a'
  const middle=mixInk(day,tint,night)
  const body=mixInk(mixInk(middle,shadow,darkness*.74),haze,distance)
  const shade=mixInk(body,shadow,.73)
  const lit=mixInk(mixInk(body,haze,.34),warmer?'#e18957':'#719ec5',.12*night)
  const crown=mixInk('#e88050','#76b6df',night)
  const finished=playhead>birth+length
  erect(x,level,w,h+14,birth,length,id,()=>{
    const panel=(u,top,width,height,index)=>{
      const dx=u-width/2
      const side=width*(.19+.15*habit(id))
      const face=mixInk(body,shade,index*.037)
      box(wash(top,top+height,face,body,shade),dx,top,width,height+1)
      box(shade,dx,top,side,height+1)
      box(lit,dx+side,top,width*.044,height)
      const rim=warmer?'#f7b372':'#9bc5d0'
      line(rim+'53',.89,[dx,top,dx+width,top])
      if(kind===3){
        clip([dx,top,dx+width,top,dx+width,top+height,dx,top+height],()=>{
          shape(lit+'64',[dx,top+height*.77,dx+width*.39,top,dx+width*.8,top,dx+width*.24,top+height])
          shape(haze+'42',[dx+width*.31,top,dx+width,top,dx+width,top+height*.52])
          for(let j=1;j<6;j++)box(shade+'b3',dx+width*j/6,top,1.1,height)
        })
      }
      if(kind===0||kind===2){
        for(let j=0;j<width;j+=7.8)box(shade+'75',dx+j,top,1.73,height)
      }
      const pitch=row<0?3.88:kind===3?4.91:6.1
      const frequency=row<0?5.2:kind===3?5.42:7.36
      windowWall(dx+1.83,top+3,width-3.16,height-4,pitch,frequency,id+index*619,shade+'b0',row<0?.35:.52)
      if(kind===2){
        for(let j=0;j<width;j+=7.79)line(lit+'7a',1.23,[dx+j,top,dx+j,top+height])
        box(lit,dx,top+1,width,2.2)
      }else if(kind===3){
        for(let j=1;j<height;j+=8.5)box(shade+'77',dx,top+j,width,.92)
      }
    }
    if(kind===1||kind===2){
      let last=0
      const inset=kind===2?[.52,.68,.86,.95,1]:[.77,.92,1]
      for(const [j,ratio] of inset.entries()){
        const span=1-(kind===2?.156:.186)*j
        panel(.04*j*w,-h*ratio,w*span,h*(ratio-last),j)
        last=ratio
      }
    }else panel(0,-h,w,h,0)
    const xx=kind===2?.15*w:0
    box(shade,xx-w*.136,-h-5,w*.27,5)
    line(shade,1.11,[xx,-h-5,xx,-h-14])
    if(id%3===0)line(shade,.8,[xx+3,-h,xx+3,-h-11])
    if(id%4===0)rooftopTank(-.12*w,-h,.34,id)
    if(h>170){
      const bright=.31+.69*peak(loop(t*.72+id*.44),.5,.11)
      glow(xx,-h-14,4,4,'#ff5a3e',bright)
      oval('#ff6a42',xx,-h-14,1.14)
    }
  },true)
  if(!finished&&row>=0&&id%3===1){
    const k=ramp(birth,birth+length)
    crane(x+.12*w,level-min(h,(h+14)*ramp(.058,.91,k)),w,k,id)
  }
}
function highDistrict(){
  field(37,5610,i=>{
    const x=i*36-29+rand(-7,7)
    if(x>1274)return
    const w=rand(31,71)
    const h=(.74+.32*noise(x*.003,33))*rand(86,204)*cityEnvelope(x,.31)
    surfaceTower([x,w,h,rand(542,558),rand(8,13),i%4],i+130,-1)
  })
  for(const [i,parcel] of blocks.entries())surfaceTower(parcel,i+121,0)
  if(playhead>563)place(266,376,.766,0,()=>place(-302,-376,1,0,freedomTower))
  if(playhead>546){
    copperRoof(81,377,.883,549,10,0)
    place(374,378,.712,0,()=>place(-509,-373,1,0,woolworth))
  }
  for(const [i,parcel] of towersFront.entries())surfaceTower(parcel,i,1)
}


// The eight tapered facets of One World Trade Center catch the very last
// sunlight. Three faces and one narrow return are visible from the river.
function freedomTower(){
  const {night,sky,haze,shadow}=bay
  const x=302,base=376
  const blue=mixInk('#5889aa','#253d75',night)
  const edge=mixInk('#ffca82','#91cbe7',night)
  const glare=mixInk('#ff975d','#ffb596',night)
  const part=ramp(563.23,577.75)
  erect(x,base,91,322,563.23,14.52,631,()=>{
    const shell=[-48,-33,-28,-319,24,-319,49,-33,48,1,-48,1]
    const p=shape(wash(-319,0,edge,blue,sky,shadow),shell)
    clip(p,()=>{
      const gradient=wash(-320,-87,'#264579','#1d355f','#1c2c58')
      shape(gradient,[-48,-29,-29,-321,-9,-27])
      shape(wash(-319,-41,'#6997b9','#3e638f','#283d6a'),[-28,-321,24,-321,-9,-28])
      shape(wash(-319,-14,'#8ab8cb',glare,'#634f68','#304666'),[24,-321,53,-28,-9,-29])
      shape('#172b4cb0',[24,-321,36,-129,52,-31,49,-262])
      // The reflected sunset descends the tilted eastern face. The
      // mullions in front break its bright core up into separate panes.
      const edgeY=-284+1.87*(bay.sunY-262)
      const strip=-9+33*ramp(-28,-321,edgeY)
      const ember=step(568,579)*step(601,586)
      const cloud=7.2*sin((t-562)*.136)
      shape('#edb7aa47',[-42,-231+cloud,21,-205+cloud,44,-141+cloud,-42,-163+cloud])
      shape('#fffeb031',[-34,-261+cloud,31,-233+cloud,30,-222+cloud,-40,-245+cloud])
      if(ember>.003)clip([24,-321,53,-28,-9,-29],()=>{
        glow(strip+4,edgeY,33,39,'#ffb875',.62*ember)
        glow(strip+2,edgeY,13,20,'#ffe697',.67*ember)
        glow(strip+.7,edgeY,2.8,26,'#fff7d1',.92*ember)
      })
      for(let j=0;j<62;j++){
        const y=-315+4.84*j
        const q=step(0,.7,sin(j*2.471))
        box(j%6?'#131c4031':'#a7cbde39',-51,y,102,j%6?.8:1.22)
        if(q>.03)box('#eee1ca'+alphaHex(q*.13),-28,y+1,56,1.27)
      }
      for(let j=0;j<18;j++){
        const u=j/18
        line('#121e4249',.74,[lerp(-28,24,u),-319,lerp(-48,48,u),-33])
      }
      windowWall(-49,-307,98,258,4.4,4.84,102,'#1b22445a',.41)
      box('#172348',-33,-305,71,9.4)
      box('#141d41',-31,-322,67,3)
      line('#f5d8b5',1.15,[-28,-316,24,-316])
      line('#cfe7e9',1.04,[-28,-306,26,-306])
      line('#efaf88',1.29,[-32,-294,31,-294])
      line('#dcffff',1.24,[-31,-303,30,-303])
      line('#fac193',1.3,[-26,-297,32,-297])
    })
    line(edge,1.57,[-48,-33,-28,-319,24,-319,49,-33])
    line('#d4f0f7ce',1.16,[-27,-301,-8,-33,24,-318])
  },true)
  if(part<1)crane(x-14,base-min(319,322*ramp(.058,.91,part)),78,part,103)
  if(playhead<576.01)return
  const top=base-319
  const peakTime=581.3
  const u=step(576.01,peakTime)
  const tip=top-91*u
  const rim=mixInk('#90494b','#a4d3e6',night)
  line(shadow,4.23,[x,top,x,tip])
  line(rim,2,[x-1,top,x-1,tip])
  for(const side of [1,-1]){
    pen(rim+'cc',.71,[x+side*23,top,x,top-56],step(577.3,579.25))
  }
  for(let j=0;j<4;j++){
    const a=step(576+j*.21,577.48+j*.25)
    if(a<.01)continue
    oval('#172c55',x,top-(2+j*3.63),19*a,1.79)
    oval(edge,x,top-(3+j*3.63),19*a,.97)
  }
  for(let k=0;k<11;k++){
    const y=top-15-6*k
    const length=min(3.38,y+3.38-tip)
    if(length>0)box(k%2?'#ffd7b9':shadow,x-2.7,y+3.38-length,5.42,length)
  }
  const day=step(580.3,582)
  if(day>0){
    const f=.43+.57*peak(loop(t*.58),.5,.095)
    glow(x,tip,27,26,'#9cdbff',.44*day*f)
    glow(x,tip,8,7,'#c7e7ff',day)
    oval('#fff5d5'+alphaHex(day),x,tip,1.87)
    glow(x,top,51,22,'#acd2ff',.32*day)
  }
}
function copperRoof(x,base,s,start,span,id){
  const {stone,shadow,night}=bay
  place(x,base,s,0,()=>{
    erect(0,0,65,274,start,span,id+73,()=>{
      const lit=mixInk('#eea05e','#95829a',night)
      const body=mixInk('#b57757','#384368',night)
      const mint=mixInk('#618778','#76bea8',night)
      box(body,-24,-196,48,196)
      box(shadow,-24,-196,13,196)
      for(let j=0;j<12;j++)line(lit,1.21,[j*4-21,-195,j*4-21,-81])
      windowWall(-23,-193,46,135,4.53,6.48,id+193,shadow,.74)
      for(const [i,[w,y]] of [[41,-211],[35,-217],[31,-224]].entries()){
        box(i%2?lit:body,-w/2,y,w,16)
        box(lit,-w/2,y,w,2)
        box(shadow+'95',-w/2,y,w/3,16)
      }
      for(let j=0;j<5;j++)box('#ffe39c',-12+j*5,-222,3,6.4)
      shape('#275768',[-17,-224,1,-260,17,-224])
      shape(mint,[0,-260,17,-224,-6,-224])
      line('#fab873',1.16,[-17,-224,0,-260,18,-224])
      line('#fff2c6',1.05,[0,-271,0,-257])
      oval('#ffa16a',0,-272,1.4)
    },true)
  })
}
function woolworth(){
  const h=247
  const {night,shadow,stone}=bay
  erect(509,373,55,h,546.42,9.22,401,()=>{
    const light=mixInk('#ebbd8b','#beb3ac',night)
    const body=mixInk('#cd8451','#776579',night)
    box(body,-23,-168,46,168)
    box(shadow,-22,-166,12,166)
    for(let j=-4;j<=4;j++)box(light,j*5,-165,1.2,117)
    windowWall(-23,-166,45,125,5,5.2,608,shadow,.62)
    box(light,-15,-193,30,29)
    box(body,-12,-204,24,19)
    for(let k=0;k<7;k++)box(shadow,-11+k*3.33,-195,1.45,11)
    for(let i=0;i<3;i++){
      const w=20-i*4
      const y=-165-15*i
      for(let k of [-1,1]){
        shape(light,[k*w-4,y+8,k*w,y-26,k*w+3,y+9])
        line('#ffe5a5',1.51,[k*w,y,k*w,y-13])
      }
    }
    shape('#557366',[-15,-204,-5,-227,0,-240,7,-224,15,-204])
    shape('#98bc97',[0,-240,13,-204,0,-204])
    line(light,1,[-15,-204,0,-243,16,-204])
  },true)
}
