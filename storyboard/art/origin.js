
// One contour runs from the lava shelf down to the deep channel and back
// up the shoal. Topographic data stays in world coordinates throughout.
function contour(controls,x) {
  const [p,q,f]=keyPair(controls,x)
  return lerp(p[1],q[1],f)
}
const ravine=[[343,558],[457,486],[504,466],[605,459],[680,424],[709,412],[717,378],[774,342],[811,282],[851,269],[885,230],[936,262],[953,287],[997,281],[1018,294],[1049,339],[1085,324],[1125,281],[1136,278],[1143,268],[1149,270],[1153,281],[1156,289],[1162,292],[1167,304],[1175,311],[1181,321],[1193,348],[1235,368],[1306,365],[1338,383],[1372,390],[1398,421],[1423,430],[1417,451],[1405,463],[1426,473],[1401,516],[1425,555],[1460,572],[1453,606],[1484,622],[1522,717],[1563,908],[1623,978],[1661,1111],[1783,1190],[1981,1245]]
const bed=[[0,460],[99,512],[268,601],[329,629],[488,648],[621,601],[693,576],
 [751,563],[786,581],[862,542],[891,558],[960,546],[1035,602],[1130,617],[1213,609],
 [1302,691],[1436,731],[1487,927],[1576,1036],[1670,1191],[1890,1266],[2152,1233],[2391,1290],
 [2485,1267],[2670,1243],[3010,1283],[3201,1185],[3360,1204],[3510,1061],[3651,956],
 [3766,903],[3889,748],[3998,674],[4118,651],[4220,530],[4460,501],[4580,552],[4713,672],[4869,721],[4987,622],[5134,583],[5264,516],[5472,645],[5689,716],[5850,681],[6080,615],[6236,630],[6328,561],[6489,612],[6708,579],[6814,684],[7100,889]]
const stoneNoise=(x)=>17*(noise(x/32,44)-.4)+6*(noise(x/7,3)-.6)+4*(noise(x/3,38)-.5)
const bedY=x=>contour(bed,x)+stoneNoise(x)+115*peak(x,935,275)+41*peak(x,624,65)
const crestY=x=>contour(ravine,x)+.48*stoneNoise(x+74)
const springBed=[805,287,846,311,877,321,914,350,1004,363,1044,379,1093,380,1149,400,1230,403,
  1250,415,1325,421,1346,429,1420,434]
function polyline(pts){
  const lut=[0]
  for(let i=2;i<pts.length;i+=2)lut.push(lut.at(-1)+hypot(pts[i]-pts[i-2],pts[i+1]-pts[i-1]))
  const length=lut.at(-1)
  return u=>{
    const d=limit(u)*length
    let i=1
    while(i+1<lut.length&&d>lut[i])i++
    const a=i*2
    return between(pts[a-2],pts[a-1],pts[a],pts[a+1],(d-lut[i-1])/(lut[i]-lut[i-1]))
  }
}
const springPoint=polyline(springBed)
function traceRavine(){
  const crest=[]
  for(let i=1;i<ravine.length;i++){
    const [x,y]=ravine[i-1],[xx,yy]=ravine[i]
    const n=Math.ceil(hypot(xx-x,yy-y)/5)
    for(let j=0;j<n;j++){
      const k=j/n
      crest.push(lerp(x,xx,k)+3*(noise(i,j*.73)-.5),lerp(y,yy,k)+.43*stoneNoise(lerp(x,xx,k)+74))
    }
  }
  // The strata are fixed in world space. Colour and water level change
  // every frame, but the outlines used for painting and clipping do not.
  // Carry the broken rim all the way to its toe. Closing the top plane
  // directly back to the summit left a straight wedge on the water.
  const ledge=rim(x=>crestY(x)+(18+17*noise(x/65,182))*step(343,439,x),344,1984,4)
  const foot=edge([343,558,348,564,379,560,388,553,421,550,425,543,443,541,462,528,481,533,499,527,523,536,568,566,627,590,713,661,755,1380],6,81,3)
  const joints=[],scars=[]
  field(57,830,i=>{
    const x=465+i*24+rand(-6,6)
    const y=crestY(x),w=rand(19,76),slope=rand(-.38,.42),base=bedY(x)+134
    const shade=pick([.11,.34,.27,.64,.12,.59])
    const facet=outline([x,y-59,x+w,y-42,x+w*.93,y+53,x+w*.67,y+69,x+w+slope*181,base+68,x-18+slope*123,base+42,x+9,y+94],true)
    const top=outline([x+1,y-21,x+w,y-36,x+w*.59,y+42,x,y+97],true)
    const crack=outline([x+w*.94,y-19,x+w*.68,y+67,x+3,y+92,x+w*.84,y+48],true)
    const edge=outline([x,y-11,x+w*.1,y+19,x+w*.07,y+84])
    const layers=[]
    for(let n=0;n<6;n++){
      const a=rand(y+12,base)
      layers.push([rand(.8,3),outline([x,a,x+w*.7,a-11,x+w,a-11])])
    }
    joints.push({x,y,base,shade,facet,top,crack,edge,layers})
  })
  field(39,723,i=>{
    const x=500+i*25,y=crestY(x)
    const theta=rand(-83,48)
    scars.push({x,y,side:i%2,wall:outline([x,y-8,x+rand(14,81),y-14,x+theta,y+rand(47,95),x+theta-rand(0,58),y+71],true),
      face:outline([x,y-5,x+18,y-11,x+theta+17,y+rand(18,71)],true)})
  })
  const top=rim(crestY,440,1450,4)
  const lip=[]
  const valley=[[440,578],[677,396],[816,336],[925,381],[1037,406],[1178,431],[1352,465],[1446,454]]
  for(let x=1446;x>=440;x-=4){
    const floorY=contour(valley,x)
    lip.push(x,lerp(crestY(x)+3,floorY+5*noise(x/9,394)+8*noise(x/60,92),step(439,488,x)))
  }
  return {joints,scars,crest:outline(crest),shelf:outline([...crest,...reversePoints(ledge)],true),
    bench:outline([...top,...lip],true),body:outline([...crest,1991,1380,...reversePoints(foot)],true)}
}
let ravinePaths
function cliff(){
  if(bay.left>1940)return
  const {shadow,stone,hill,haze}=bay
  const paths=ravinePaths??=traceRavine()
  const p=shape(wash(270,1154,mixInk(stone,hill,.42),shadow,'#152c46','#0c2444'),paths.body)
  clip(p,()=>{
    // Joints in the cooled flow and the same joints below the sea.
    const cut=shadow+'89',frost=haze+'55',shade=shadow+'57'
    for(const joint of paths.joints){
      if(!inLens(joint.x,(joint.y+joint.base)*.5,231,abs(joint.base-joint.y)*.5+104))continue
      const side=mixInk(shadow,stone,joint.shade)
      shape(side,joint.facet)
      shape(mixInk(side,hill,.29),joint.top)
      shape(cut,joint.crack)
      line(frost,1,joint.edge)
      for(const [width,path] of joint.layers)line(shade,width,path)
    }
    shape(mixInk(stone,haze,.34),paths.shelf)
    box(wash(578,1094,'#22506800','#2055718c','#102d4dbe'),405,578,1596,766)
    // A ribbon of meltwater uses the abandoned lava channel.
    const bench=shape(mixInk(stone,hill,.65),paths.bench)
    clip(bench,()=>{
      for(const scar of paths.scars){
        if(!inLens(scar.x,scar.y+31,158,69))continue
        shape(scar.side?hill+'ae':shadow+'58',scar.wall)
        shape(haze+'25',scar.face)
      }
    })
    if(playhead<144)channel()
  })
  line(mixInk(haze,stone,.71),2.2,paths.crest)
  const ice=creek(-1)
  if(ice>.0001&&playhead<144)mantle(ice)
}
function launches(){
  const a=step(25,9)
  fade(a,()=>{
    field(23,673,i=>{
      const k=ramp(.68*i-2,i*.68+2.5)
      if(k===0||k===1)return
      const x=rand(35,1574)-k*657,y=k*498-106
      const size=rand(.7,2.45)
      fade(during(.01,.23,.76,.997,k),()=>meteor(x,y,198,-149,size))
    })
  })
}
function volcano(){
  const {hot,hill,horizon:h,haze,stone,shadow}=bay
  const height=211+12*step(0,16)-18*step(18,31)-56*step(31,91)
  const summit=803,y=h-height
  const collapse=step(17,42),sw=24+15*collapse
  const p=[sim(-392,1),sim(-298,.81),sim(-199,.652),sim(-99,.3),
   sim(-sw,0),sim(3,.19*collapse),sim(sw,.035),sim(122,.35),
   sim(197,.46),sim(271,.73),sim(439,.79),sim(542,1),sim(880,1.22)].flat()
  function sim(dx,f){return [summit+dx,h-height+f*height]}
  const body=ridge(wash(y,h,mixInk(shadow,hill,step(16,63)),mixInk(stone,hill,step(16,66)),mixInk(stone,haze,.31+.36*step(16,69))),p,10,h+10,3)
  clip(body,()=>fade(1-step(30,66),()=>{
    shape(shadow+'a6',[summit+7,y-3,summit-30,y+height*.45,summit+11,y+height*.48,summit-64,h-4,1278,h+8,1263,y-37])
    shape(stone+'b1',[summit+12,y+11,summit+116,y+height*.49,summit+63,y+height*.38,summit+82,h-49,1129,h,994,h-54])
    lavaRuns(summit,y,height)
  }))
  const power=step(30,13)*(.7+.11*sin(t)+.25*peak(playhead,8,4))
  if(power>0){
    field(176,873,i=>{
      const f=loop(rand()+t*rand(.27,.69))
      const reach=rand(21,142)*power
      const dx=rand(-133,133)*power
      const xx=summit+f*dx,yy=y-4*f*(1-f)*reach+abs(dx)*.88*f+collapse*16
      const width=rand(.31,2.66)
      const light=during(.01,.13,.72,.992,f)*step(.014,.26,power)
      oval(pick(['#ffda74','#ff6b13','#ff9126'])+alphaHex(light),xx,yy,width,width*1.89,f-.5)
    })
    glow(summit,y,179,136,'#ff4413',power)
    glow(summit,y,95,42,'#ff9e1f',power)
    glow(summit,y,42,15,'#fff494',power)
  }
  const smoke=during(-2,8,38,57)
  if(smoke>0)fade(smoke,()=>{
    field(76,212,i=>{
      const f=loop(rand()+t*rand(.045,.113))
      const col=mixInk('#d66343','#dcd5d6',step(15,36))
      const row=summit+rand(-16,16)+88*f*f+f*37*sin(9*f+t*.35)
      glow(row,y+18+37*collapse-273*f,8+f*97,31+f*69,col,.16*(1-f*.68)*during(0,.046,.79,1,f))
    })
  })
}
let iceCrystal
function frostCoral(x,y,w,k){
  if(w<1||k<=0||!inLens(x,y,w))return
  if(!iceCrystal){
    const p=new Path2D()
    function twig(ox,oy,rad,theta,n){
      const a=cos(theta),b=sin(theta)
      p.moveTo(ox,oy);p.lineTo(ox+a*rad,oy+b*rad)
      if(!n)return
      for(let j=1;j<4;j++){
        const u=j*.237
        for(let side of [-1,1])twig(ox+u*a*rad,oy+u*b*rad,rad*(.43-u*.34),theta+side*.98,n-1)
      }
    }
    for(let i=0;i<6;i++)twig(0,0,1,i*TAU/6+.4,2)
    iceCrystal=p
  }
  place(x,y,w*k,0,()=>line('#f2fffdcf',.009/k,iceCrystal),w*.46*k)
}


// The coastal profile is fixed. Only the swell changes the water level.
function shoreHeight(x){
  return 477+6*sin(x*.013)+3*noise(x/11,42)+7*sin(x*.028)+
    10*noise(x/57,11)+2.61*noise(x/5,66)
}
const shelfBank=reversePoints(rim(x=>bedY(x)+23,280,1496,3))
const highTide=rim(shoreHeight,280,1496,3)
const lowTide=rim(x=>14+28*noise(x/84,14)+8*noise(x/7,11),280,1496,3)
// These flecks ride the very same contour as the painted waterline.
// Keep the stone roughness at each sample, interpolating only the swell
// between its three-unit stations. No extra noise or wave fields per glint.
function reflectedInlet(){
  const shallows=[],whitecaps=[]
  function site(x){
    const u=(x-highTide[0])/3,i=floor(u)
    return {x,i,f:u-i,y:shoreHeight(x)+5*step(1133,1417,x)}
  }
  field(553,531,j=>{
    const x=rand(379,1472),depth=rand()**2
    shallows.push({...site(x),depth,gain:step(1481,1331,x)*step(364,494,x),
      radius:rand(1,36),height:j%3?rand(.13,.93):rand(.31,2.31)})
  })
  field(77,903,()=>{
    const x=rand(730,1440),point=site(x)
    point.y+=3.6*noise(x/36,1)
    whitecaps.push({...point,gain:step(1456,1299,x),radius:rand(4,31),height:rand(.24,1.16)})
  })
  return {shallows,whitecaps,tide:new Float64Array(highTide.length/2)}
}
let inletSites
// The submerged edge catches the last orange of the fissures. Later
// the reflected light breaks apart on each shallow surge.
function toeWash(){
  if(!inLens(419,541,130,83))return
  const {stone,shadow,haze,orb,hot}=bay
  const rim=mixInk(haze,'#ffab41',hot)
  const {plates,pins}=toeStones??=(()=>{
    const plates=[],pins=[]
    const debris=[[354,560,12,7],[369,559,23,16],[394,558,12,8],[404,555,6,4],
      [341,566,8,3],[374,568,9,5],[387,576,6,3],[324,551,4,2],
      [408,525,16,8],[425,527,21,18],[443,532,12,7],[408,531,5,3],
      [397,524,8,4],[398,510,6,3],[452,546,7,4],[469,541,12,4],
      [448,503,11,11],[456,504,19,14],[474,505,13,18],[489,494,18,10]]
    field(debris.length,612319,i=>{
      const [x,y,w,h]=debris[i]
      const top=edge([x-w,y,x-w*.88,y-.32*h,x-w*.29,y-h,x+w*.34,y-.89*h,x+w*.81,y-h*.39,x+w,y],1.4,i,4)
      const wall=outline([...top,x+.5*w,y+h*.11,x-w*.64,y+h*.14],true)
      const face=outline([...top.slice(6,12),x+w*.18,y-h*.054,x-w*.08,y-h*.31],true)
      const contact=outline([x-w,y,x-w*.65,y+h*.15,x+w*.29,y+h*.15,x+w,y])
      const reflection=outline([x-w,y,x+w,y,x+.6*w,y+h*.28,x+1.07*w,y+h*.43,x-w*.06,y+h*.43,x+w*.8,y+h*.67,x-w*.58,y+h*.52],true)
      const lit=outline([...top.slice(0,8),x-.2*w,y-.62*h,x-w*.51,y-.23*h],true)
      const joint=outline([x+w*.07,y-h*.87,x-w*.18,y-h*.48,x-w*.32,y-.07*h])
      plates.push({x,y,w,h,wall,lit,joint,face,contact,reflection})
    })
    plates.sort((a,b)=>a.y-b.y)
    field(62,435388,i=>{
      const x=rand(328,474)
      pins.push({x,y:crestY(x)+rand(19,47),width:rand(1.41,18),phase:rand(0,TAU)})
    })
    return {plates,pins}
  })()
  const shadowSide=mixInk(stone,shadow,.59)
  const bright=mixInk(stone,orb,.17+.16*hot)
  const jointInk=shadow+'ad',shade=shadow+'75'
  const warm=mixInk(stone,'#9e3325',hot)
  const white=mixInk(haze,'#ff9932',hot)
  const wash=step(18,42)
  const fire=step(25,10)
  for(const block of plates){
    shape(shade,block.reflection)
    shape(shadowSide,block.wall)
    shape(warm,block.face)
    shape(bright,block.lit)
    line(jointInk,.86,block.joint)
    const {x,y}=block
    const contact=.5+.5*sin(t*1.6+.12*x-.06*y)
    line(white+alphaHex(.12+(.52*wash+.72*fire)*contact),.44+.73*contact,block.contact)
  }
  for(let i=0;i<pins.length;i++){
    const {x,y,width,phase}=pins[i]
    const surge=.5+.5*cos(phase+.043*x-t*1.84)
    const wave=wash*swell(x,y)
    const h=.19+.61*surge
    const span=width*(.24+.76*surge)
    const alpha=(wash*.45+fire*.3)*h
    const col=i%3?rim:shadow
    if(alpha>.01)oval(col+alphaHex(alpha),x+wash*6*sin(t*1.31+phase),y+wave,span,h)
  }
}
let toeStones
function intertidal(){
  const {haze,stone,shadow,orb}=bay
  if(bay.left>1617)return
  // Inlet water runs into the joints at the foot of the basalt. Its
  // reflection thins towards open sea where the ledge runs out.
  const {shallows,whitecaps,tide}=inletSites??=reflectedInlet()
  const coastalLine=({i,f,y})=>y+lerp(tide[i],tide[i+1],f)
  const edge=[],reflected=[]
  for(let j=0;j<highTide.length;j+=2){
    const x=highTide[j]
    const dy=2.94*swell(x,482)
    tide[j>>1]=dy
    const y=highTide[j+1]+dy+5*step(1133,1417,x)
    edge.push(x,y)
    reflected.push(x,y+lowTide[j+1])
  }
  const inlet=across(276,1496,bay.reflection+'00',bay.reflection+'9a',stone+'b6',stone+'e5',
    stone+'ed',stone+'df',stone+'de',stone+'d2',stone+'ce',stone+'cd',stone+'b1',
    stone+'63',stone+'00')
  const shelf=shape(inlet,[...edge,...shelfBank])
  const freeze=creek(-1)
  clip(shelf,()=>{
    const margin=across(298,1472,shadow+'00',shadow+'7a',stone+'96',shadow+'ae',shadow+'b3',
      shadow+'a1',shadow+'93',shadow+'45',shadow+'00')
    shape(margin,[...edge,...reversePoints(reflected)])
    const day=mixInk(haze,'#effef3',freeze*.56)
    const bounce=mixInk(shoreLight(1093,487).front,day,.23+.28*freeze)
    for(let j=0;j<shallows.length;j++){
      const spot=shallows[j],{x,depth,gain,radius,height}=spot
      if(!inLens(x,485+depth*169,44,44))continue
      const y=coastalLine(spot)+depth*169+1.5*cos(x*.044+t*1.93)
      const wave=radius*(.53+.3*sin(t*2.31-x*.13+depth*31))
      const xx=x+6*sin(t*1.4+j)
      const a=gain*(.51+.48*cos(depth*21+1.31*t+x*.055)**2)
      const ink=j%3===0?bounce+alphaHex(.74*a):(j%5?day:shadow)+alphaHex(a*(.51-.24*depth))
      oval(ink,xx,y,wave,height)
    }
    for(const spot of whitecaps){
      const {x,gain,radius,height}=spot
      if(!inLens(x,486,radius+3,51))continue
      const z=gain*step(.22,1,.57+.45*sin(t*2-x*.047))
      if(z>0)oval(day+alphaHex(.68*z),x,coastalLine(spot),radius,height)
    }
  })
  toeWash()
  field(35,221,i=>{
    const x=rand(30,1350),y=rand(513,674)
    const s=rand(.15,1.18)
    if(!inLens(x,y,113*s,56*s))return
    const col=mixInk(stone,'#d2eaf0',freeze)
    shoal(x,y,s,[col,stone,shadow])
    ripples(x,y,66*s,haze,4)
  })
  if(playhead<141)cascade()
  poolGarden()
  if(playhead<58)fade(during(18,28,43,55),()=>steamVeil(0))
}
// The ledge is immobile, even as the wet line moves across it. A
// continuous survey in world coordinates keeps bright snow grains and
// pebbles from changing position whenever the camera crosses a tile.
let lipPlan
function carveShore(){
  const crest=rim(bedY,-45,7100)
  const bank=outline([...crest,7100,1649,-45,1649],true)
  const facets=[],glass=[],seams=[]
  const sand=[new Path2D(),new Path2D()]
  field(314,429,j=>{
    const x=(j-1)*23+rand(-9,4),y=bedY(x)+rand(1,42)
    const w=rand(21,105),height=rand(32,174)
    const face=outline([x-13,y-26,x+w,y-12,x+w*.3,y+19,x+4,y+height,x-w*.65,y+68],true)
    const top=outline([x-w*.48,y-30,x+w,y-12,x-w*.28,y+3,x-3,y+28,x-25,y+49],true)
    facets.push({x,y,face,top,side:j%3})
  })
  field(482,42304,j=>{
    const x=rand(137,1508),y=bedY(x)+rand(0,51)**1.15
    const w=rand(.5,10.1),h=w*rand(.23,1.8)
    const shine=alphaHex(.14*step(0,1,noise(x*.038,y*.13))+.12)
    const points=[x-w,y-2,x-w*.43,y-h*.23,x+w,y-2,x+w*.28,y+h*.56,x-w*.42,y+h]
    glass.push({x,y,side:j%3,shine,piece:outline(points,true),edge:j%5===0?outline(points.slice(0,6)):null})
  })
  field(18,247,j=>{
    const x=rand(-40,1201),y=bedY(x)
    const pts=[x,y-8]
    let xx=x,yy=y-5
    for(let k=0;k<8;k++){xx+=rand(-48,37);yy+=rand(7,16);pts.push(xx,yy)}
    seams.push({x,y,pts,path:outline(pts)})
  })
  field(920,69,j=>{
    const x=rand(1366,4276)
    const y=bedY(x)+rand(-1,38)
    const rx=rand(1,11),ry=rand(.64,3)
    const p=sand[j%3?0:1]
    p.moveTo(x+rx,y)
    p.ellipse(x,y,rx,ry,0,0,TAU)
  })
  return {bank,crest:outline(crest),facets,glass,seams,sand,snow:rim(bedY,190,1450)}
}
function shoreLip(){
  const {shadow,stone,hill,haze,hot,left}=bay
  if(left>7102)return
  const {bank,crest,facets,glass,seams,sand,snow}=lipPlan??=carveShore()
  const top=mixInk(stone,hill,.28)
  shape(wash(479,1382,stone,shadow,'#254566','#111933'),bank)
  clip(bank,()=>{
    for(const item of facets){
      if(!inLens(item.x,item.y+52,114,139))continue
      shape((item.side?shadow:stone)+'ac',item.face)
      shape(top+'b9',item.top)
    }
    if(left<1301){
      // Wet basalt catches only the pieces of sky that its split facets face.
      fade(during(28,45,89,111),()=>{
        for(const {x,y,side,shine,piece,edge} of glass){
          if(!inLens(x,y,26))continue
          shape((side?shadow:hill)+shine,piece)
          if(edge)line(haze+'5c',.64,edge)
        }
        const {center,clarity}=poolSun()
        const light=clarity*step(830,1120,center)
        if(light>.01)glow(center+27,bedY(center+27),85,37,'#fcc981',light*.5)
      })
      for(const [j,seam] of seams.entries()){
        const {x,y,path,pts}=seam
        if(!inLens(x,y,379,155))continue
        const v=step(33-j*.31,9+j*.36)
        const wet=during(29+j*.31,37+j*.47,42+j*.63,59)
        line(shadow,6,path)
        if(v>0){
          line('#e53b17',v*5,path)
          line('#ffb935',v*1.95,path)
          glow(x,y,72,98,'#ff6321',v*.81)
        }
        pen('#94c4cb',wet*3,pts,wet)
      }
    }
    if(playhead>109&&left<4580){
      const f=during(109,134,184,215)
      if(f>.01)line('#2a576490',f*35,crest)
      fade(f,()=>{
        shape('#92cabe6d',sand[0])
        shape('#092643b5',sand[1])
      })
    }
  })
  line(mixInk(hill,'#ff8827',hot),1.9,crest)
  if(left<1301&&creek(-1)>.001)snowCrest(snow,creek(-1),41.3,84)
}
// Mist is born in broken groups over the cooling lava. Each puff widens
// on the way up, then shears in the same wind as the rain shafts.
const steamBeds=[[],[]]
for(let i=0;i<2;i++)field(i?23:20,6198+i*173,j=>{
  const x=rand(197,1264),y=i?rand(576,701):rand(480,564)
  const flow=rand(.089,.21)
  const phase=rand()
  const width=rand(39,156)
  const rise=rand(21,96),drift=rand(91,239)
  for(let k=0;k<4;k++)steamBeds[i].push({
    x:x+rand(-35,39),y:y+rand(-13,13),flow,phase:phase+.052*k,
    w:width*rand(.43,1.25),h:rand(8,33),rise:rise*rand(.74,1.09),
    drift:drift*rand(.74,1.31),alpha:rand(.079,.29),roll:rand(.96,2.9)
  })
})
function steamVeil(layer){
  const ink=layer?'#ffe9bf':'#ffe7cc'
  const wind=airAt(741,512,.52*layer)
  for(const site of steamBeds[layer]){
    const u=loop(site.phase+t*site.flow)
    const spread=.61+1.87*u
    const roll=u*5+site.roll
    const x=site.x+(site.drift+74*wind)*u+15*sin(roll)
    const y=site.y-site.rise*sqrt(u)+6.3*sin(t*.64+roll)
    const w=site.w*spread,h=site.h*(.51+.76*u)
    if(!inLens(x,y,w,h))continue
    const alpha=site.alpha*during(0,.27,.4,1,u)
    if(alpha>.002)glow(x,y,w,h,ink,alpha)
  }
}
function onset(){
  if(playhead>80)return
  fade(bay.hot,()=>seed(178,()=>sparks(652,701,714,545,172)))
  fade(during(17,29,43,58),()=>depth(1,()=>steamVeil(1)))
}
