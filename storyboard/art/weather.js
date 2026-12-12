// Sky and water belong to the same drawing. The silhouette of the far shore
// is sampled again in small, independently moving brush strokes on the water.
const firstStorm=[[25.73,168,339],[31.4,436,363],[43.29,1010,337],[44.51,948,317]]
const mirror=document.createElement('canvas')
mirror.width=1080;mirror.height=400
const mir=mirror.getContext('2d')
// A whole sky can flash by a shade when its gradient stops round
// together. The sRGB functional form retains sub-byte precision in
// canvas gradients. Keep the same palette on older canvas engines.
const wideStops=typeof CSS!=='undefined'&&CSS.supports('color','color(srgb 0 0 0)')
function skyInk(rgb,opacity=1){
  if(!wideStops)return rgbInk(rgb)+alphaHex(opacity)
  const [r,g,b]=rgb
  return 'color(srgb '+r/255+' '+g/255+' '+b/255+' / '+opacity+')'
}
function atmosphere(){
  const {sky,haze,orb,horizon:h,shadow,rad,sunX:x,sunY:y,hot,night,dive,black,fire,snow}=bay
  const [zenith,horizon,sun]=bay.spectrum
  box(wash(-74,max(45,h),skyInk(zenith),skyInk(mixLight(zenith,horizon,.43)),skyInk(horizon)),-12,-182,1230,1660)
  const starlight=max(1-step(13,30),night*(1-.91*step(500,560)),black*.53)
  fade(starlight,()=>seed(73,()=>stars(231,375,'#fff3e4')))
  if(t>437&&t<466){
    // The moon describes one arc across the opening in the mountains.
    // Keep it moving through the apex as the party looks up.
    const phase=t-451.68
    const a=757-14.2*phase
    const b=154+2.31*phase*phase
    const moon=step(h+56,h-106,b)*step(462.03,456.57)
    if(moon>0){
      glow(a,b,253,225,'#bddcff',.47*moon)
      glow(a,b,71,71,'#e3e7ff',.23*moon)
      fade(moon,()=>{
        oval(wash(b-43,b+45,'#fffdf0','#eef2ed','#d1dfeb'),a,b,43)
        // Soft basalt plains just visible through the high haze.
        const maria='#6e86af19'
        shape(maria,[a-26,b-15,a-21,b-28,a-7,b-32,a-6,b-28,a+1,b-28,a+4,b-20,
          a-5,b-18,a-7,b-13,a-14,b-10,a-12,b-4,a-18,b,a-19,b+9,a-29,b+2,a-32,b-11])
        oval(maria,a+12,b-11,6.2,8,-.78)
        oval(maria,a+24,b-1,7,4,.2)
        oval('#a6aecd21',a-12,b+16,6.6,3.9,.32)
        ring('#fcf7ee9d',1.12,a,b,42.6,42.6,3.12,5.38)
      })
    }
    aurora()
  }
  if(y-rad<h+12){
    fade((1-black*.92)*(1-.86*dive),()=>{
      const warmth=mixInk('#ffa358','#ffeeb8',snow)
      glow(x,y,rad*6.2,rad*5.52,warmth,.41)
      glow(x,y,rad*2.35,rad*2.24,warmth,.51)
      oval(skyInk(sun),x,y,rad)
      glow(x,y+rad*.38,rad*1.65,rad*.79,'#ffd273',.13)
    })
  }
  const storm=max(during(19,36,42,58),fire*.62,black*.9)
  if(!dive||dive<1){
    seed(506,()=>streaks(74,47,350,haze+'3f',1,-6))
    // Clouds curl around the summit, casting a moving shadow as it cools.
    seed(146,()=>{
      for(let j=0;j<17;j++){
        const sx=loop(rand(0,2360)+t*(j%3+1)*5,2360)-545
        const y=rand(-81,288),w=rand(145,462),hh=rand(8,73)
        if(sx+w*.5< -2||sx-w*.5>1202||y<bay.down-2||y-hh>H+bay.down+2)continue
        const cloud=[]
        for(let k=0;k<=60;k++){
          const p=k/60
          const v=pow(max(0,sin(PI*p)),1.3)
          const lift=.67*noise(5*p+j,17+j+t*.014)+.24*noise(p*24,j+t*.022)+.09*noise(p*72,t*.03)
          cloud.push(sx+(p-.5)*w,y-v*hh*lift)
        }
        const cloudColor=mixInk(haze,sky,.06+storm*.72)
        shape(wash(y-hh,y,cloudColor+'6b',cloudColor+'22'),cloud)
        line(haze+'34',.85,cloud)
      }
    })
  }
  if(storm>.001)fade(storm,()=>{
    for(let j=0;j<4;j++){
      const p=[]
      for(let k=-14;k<=1220;k+=6) p.push(k,
        -121+j*64+123*storm+37*cos(k/163+j*.7-t*.17)+
        65*noise(k/107-t*.19,j*27)+19*noise(k/51-t*.38,j+1))
      shape(wash(-120,225+j*40,shadow,sky+'78'),[-20,-200,...p,1226,-200])
    }
  })
  if(black>0||playhead>345&&playhead<365)strike()
  if(t>14&&t<60)lowFront()
  const lightning=peak(playhead,37.6,.18)+.62*peak(playhead,38.13,.09)
  if(lightning>.003){
    glow(827,222,489,387,'#e2f8ff',lightning)
    seed(16,()=>{
      let a=810,b=70
      for(let j=0;j<21;j++){
        let u=a+rand(-36,23),v=b+rand(8,24)
        line('#ffffdc'+alphaHex(lightning),2,[a,b,u,v])
        if(j%4===0)line('#fffbea'+alphaHex(.66*lightning),1.2,[u,v,u+23,v+12,u+14,v+25,u+42,v+48])
        a=u;b=v
      }
    })
  }
  if(hot>0) launches()
  if(playhead>451) migratingBirds()
  if(playhead>555)skyTraffic()
}
let auroraRay
function aurora(){
  const glowLevel=during(437,448,453,466)
  if(glowLevel<.005)return
  // Each fold shares the same vertical spectrum. Transform the ray
  // into place, rather than rebuilding hundreds of identical gradients.
  auroraRay??=outline([0,0,5,0,-70,-1,-77,-1],true)
  fade(glowLevel,()=>{
    const frame=c.getTransform()
    const opacity=c.globalAlpha
    for(let j=0;j<3;j++){
      const col=['#90f0da','#82d6cb','#94bef1'][j]
      const glow=wash(-1,0,col+'00',col+'33',col+'a3',col+'00')
      c.fillStyle=glow
      for(let x=-2;x<W+86;x+=4){
        const u=x/300+t*.135+j*2.3
        const y=139+j*46+37*sin(u*1.62)+13*sin(u*6+t*.09)+24*noise(x/76,t*.2)
        const mag=97+173*noise(x/160,t*.09)
        const strength=(.23+.59*noise(x/32,t*.18))*abs(sin(u*1.5))
        if(strength<.003)continue
        c.globalAlpha=opacity*strength
        c.setTransform(frame.a,0,0,frame.d*(mag+10),frame.e+x*frame.a,frame.f+(y+10)*frame.d)
        c.fill(auroraRay)
      }
    }
  })
}
// Keep the smallest ridges and gullies on the rock. Sampling these on a
// screen-space grid made them quiver as the camera crept along the river.
const rangeSamples=[new Map(),new Map(),new Map()]
function rockLight(x,j){
  return noise(x/112,143+j)*.67+.33*noise(x/47,22+j)
}
function granite(x,j){
  const row=rangeSamples[j]
  if(row.has(x))return row.get(x)
  const relief=noise(x/237,j*9+2)*.6+noise(x/96,j*3)*.2+noise(x/44,22+j)*.12+
    noise(x/10,j)*.049+noise(x/3,6+j)*.031
  const cleft=abs(2*noise(x/29,j*31)-1)
  const slope=1-(.74*abs(2*noise(x/83,21+j)-1)+.26*cleft)
  const teeth=slope*(.72+.63*noise(x/161,j+91))-.53
  const col={relief,teeth,ice:181+69*rockLight(x,j),cut:cleft*26+7*noise(x/6,j)}
  row.set(x,col)
  return col
}
// Local height is relative to the horizon. Once the camera settles the
// same outlines can follow the tide and the changing light at dusk.
const rangeBands=[]
function mountainBand(j){
  const {snow,left,cold}=bay
  const scale=(107+cold*45+32*step(253,334))*(1-step(385,417)*.29)
  const cached=rangeBands[j]
  if(cached&&cached.left===left&&cached.scale===scale&&cached.snow===snow)return cached
  const off=left*.075
  const startX=4*floor(off/4)-36
  const height=scale*min(1,1.27-j*.15)*(1.27-.29*j)
  const p=[],caps=[]
  const crest=new Path2D()
  let snowLine=-Infinity,summit=0
  for(let x=startX;x<off+1243;x+=4){
    const {relief,teeth,ice,cut}=granite(x,j)
    const q=(x-left*.034)/1230,tilt=.43-abs(q-.43)
    const bank=peak(q,.798+j*.038,.17)+peak(q,.055,.13)*.71
    const high=relief*.53+.58*bank-.23*peak(q,.388,.095)+.1*abs(tilt)
    const y=-6-max(0,height*high*(1+teeth*(.12+.33*snow)))+8*j
    p.push(y)
    crest.lineTo(x-off,y)
    summit=min(summit,y)
    if(snow>.056){
      const limit=-256+snow*ice-26*j-cut
      caps.push(limit)
      snowLine=max(snowLine,limit)
    }
  }
  crest.lineTo(1245,22)
  crest.lineTo(-38,22)
  crest.closePath()
  const z=n=>{
    const index=clamp(n,0,p.length-1.001),k=floor(index)
    return lerp(p[k],p[k+1],index-k)
  }
  // On a warm slope the entire snow line can lie above the summit.
  // Leave enough space for the gullies at the edges of each cap.
  const cover=snowLine+12>=summit?new Path2D():null
  if(cover){
    cover.moveTo(-40,-530)
    for(let i=0;i<caps.length;i++){
      const slope=clamp(z(i-2)-z(i+2),-17,17)
      cover.lineTo(startX+4*i-off,caps[i]+.67*slope)
    }
    cover.lineTo(1245,-530)
    cover.closePath()
  }
  const faces=new Map(),flanks=new Map()
  const dark=cover&&new Path2D(),lit=cover&&new Path2D(),spur=cover&&new Path2D()
  const start=floor((off-117)/18)
  for(let i=start;i<=start+84;i++){
    const m=habit((i+311)*131+17*j)
    const rockX=i*18+4+13*m
    const x=rockX-off
    const n=(rockX-startX)*.25
    const y=z(n)-1.4
    const elev=positive(-y)
    const q=habit((i+294)*47+7*j)
    const width=(7+29*m)*(.23+.87*rockLight(rockX,j))
    const fall=elev*(.36+.83*q)
    const dir=-.17+.74*noise(rockX/173,77+j)
    const a=dir*fall
    const dx=a*(.19+.28*m)-width*.33,dy=(.27+.19*q)*fall
    const u=x+a,v=y+fall
    const xx=x+dx,yy=y+dy
    if(max(x,u,xx)+width< -3||min(x,u,xx)-width>1203)continue
    const asym=step(-16,16,z(n+4)-z(n-4))
    // Do not quantize the slope. Faces with exactly the same tint
    // share a brush stroke, including the many fully shaded ones.
    const shade=alphaHex(.06+.112*asym),shine=alphaHex(.049+.073*(1-asym))
    if(!faces.has(shade))faces.set(shade,new Path2D())
    if(!flanks.has(shine))flanks.set(shine,new Path2D())
    const patch=faces.get(shade)
    patch.moveTo(x,y-5)
    patch.lineTo(xx,yy)
    patch.lineTo(xx+width*.31,yy+7)
    patch.lineTo(u,v)
    patch.lineTo(xx-width*.28,yy+13)
    patch.lineTo(xx-width*.21,yy+2)
    const flank=flanks.get(shine)
    flank.moveTo(x,y-5)
    flank.lineTo(xx,yy)
    flank.lineTo(u,v)
    flank.lineTo(x+width*.49+dx,yy+13)
    flank.lineTo(x+width*.16,yy-11)
    if(!cover||y-20>snowLine+12)continue
    const w=width*(.13+.17*q)
    dark.moveTo(x+2,y-4)
    dark.lineTo(x+w,y+6)
    dark.lineTo(xx+3,yy)
    dark.lineTo(u+width*.22,v)
    dark.lineTo(u-w,v-14)
    dark.lineTo(xx-4,yy)
    if(q>.28){
      lit.moveTo(xx-w,yy-19)
      lit.lineTo(x,y-4)
      lit.lineTo(xx,yy)
      lit.lineTo(xx-w*.31,yy+7)
      lit.lineTo(xx+2,yy+15)
      lit.lineTo(u-4,v)
      lit.lineTo(xx-w,yy+11)
    }
    if(step(-.13,.24,m-.33)>.01){
      spur.moveTo(x+width*.33,y+7)
      spur.lineTo(xx+7,yy+4)
      spur.lineTo(xx+11,yy+12)
      spur.lineTo(u+6,v)
    }
  }
  return rangeBands[j]={left,scale,snow,crest,faces,flanks,cover,dark,lit,spur}
}
function rangeFaces(j){
  const {stone,haze,hill,night}=bay
  const {crest,cover,faces,flanks,dark,lit,spur}=mountainBand(j)
  const col=mixInk(hill,stone,j*.31)
  shape(wash(-202,0,col,mixInk(col,haze,.23),mixInk(col,haze,.86-j*.21)),crest)
  clip(crest,()=>{
    const tint=mixInk(mixInk('#fff4e1',haze,.24),'#6c8ab3',night*.91)
    if(cover)shape(tint+'ce',cover)
    for(const [shade,patch] of faces)shape(stone+shade,patch)
    for(const [shine,flank] of flanks)shape(haze+shine,flank)
    if(cover)clip(cover,()=>{
      const ice=mixInk(mixInk(hill,'#7e9fbe',.46),'#354979',night*.78)
      shape(ice+'6c',dark)
      shape(tint+'80',lit)
      line(ice+'79',1.93,spur)
      box(wash(-168,0,ice+'00',haze+'21',hill+'51'),-20,-166,1250,207)
    })
  })
}
function mountains(){
  const {horizon:h,haze}=bay
  if(h<0)return
  place(0,h,1,0,()=>{
    for(let j=0;j<3;j++)rangeFaces(j)
  })
  if(playhead<145)depth(.24,volcano,0,0)
  if(playhead>232&&playhead<315)traps()
  seed(91,()=>veil(h-14,haze,6,24,25))
  if(playhead>178&&playhead<439)depth(.235,farForest,4300,0)
  if(playhead>406)depth(.29,farTown,8940,0)
}
// Draw the same light back onto the water. Reflection is taken from the
// geometry just built above it. Two wavelengths break up the returning edge.
function water(){
  const {horizon:h,haze,orb,reflection,deep,dive,night,hot,forest,snow}=bay
  const d=H-h
  const m=c.getTransform()
  const bottom=h*m.d+m.f
  const height=min(393*m.d,bottom)
  const useMirror=height>1&&dive<.997
  if(useMirror)mir.drawImage(c.canvas,m.e,bottom-height,1200*m.a,height,0,0,1080,400)
  const atNight=step(519,578)
  const dark=atNight*night*.76
  const [,,,reflected,sea,,,gloom]=bay.spectrum
  const warm=mixLight(reflected,sea,.1+dark*.33)
  const cold=mixLight(reflected,sea,.49+.46*dark)
  const nightSea=mixLight(cold,rgba('#111f45'),dark*.8)
  const surface=wash(h-6,h+338,skyInk(warm),skyInk(cold),skyInk(nightSea),skyInk(mixLight(cold,sea,.57)))
  box(surface,-8,h-2,W+16,1257)
  box(wash(718,1417,skyInk(sea,0),skyInk(sea),skyInk(gloom)),-6,674,1212,811)
  if(useMirror)reflectedSky(height/m.d,400*m.d/height)
  if(dive<1){
    fade(1-dive,()=>{
      fade(1-.47*step(535,580),waterGrain)
      sunTrack()
      if(t>349&&t<386)blastRiver()
    })
  }
  if(bay.down>84){
    const u=step(84,488,bay.down)
    fade(u,()=>underLight())
  }
}
function underLight(){
  const a=step(81,473,bay.down)
  fade(a,()=>{
    // Wide penumbras overlap narrow cores. The source of each shaft
    // moves with a patch of disturbed water high above the shelf.
    const q=mulberry32(782)
    const beam=wash(428,1410,'#fffbc200','#fffbc2af','#b5fcce66','#b5fcce27','#9aead300')
    const x0=bay.left*.35
    for(let i=0;i<39;i++){
      const sx=loop(q()*2256-x0+sin(.22*t+i)*27,2256)-440
      const width=3+q()**1.52*73
      const source=.71+.29*cos(.026*(sx+x0)+t*1.72)+.13*sin(i+t*2.02)
      const high=sx+8.11*sin(t*.68+i)+16*source
      const dx=(high-638)*.42-129-32*sin(.17*t)
      const low=high+dx
      const power=(.17+.56*q())*(.67+.41*sin(i+t*.76))*(.55+.5*source)
      const w=width*(.72+.29*source)
      if(high>1540||high< -131)continue
      fade(power,()=>{
        for(let k=0;k<5;k++){
          const spread=.43+.36*k
          const a=w*spread,b=w*(spread+.6)+k*5
          fade(.069+.19*(1-k/4)**2,()=>shape(beam,[high-a,428,high+a,428,low+b,1404,low-b,1404]))
        }
        if(i%3===0)shape(wash(446,1238,'#fff9c27e','#edffd42e','#cdfbd600'),
          [high-3,447,high+2,447,low+16,1404,low-15,1404])
      })
    }
    const sx=513+46*sin(t*.23)-bay.left*.025
    glow(sx,557,571,486,'#d8fbb8',.56)
    for(let i=0;i<125;i++){
      const x=q()*1240+9*cos(t+2*i),y=531+q()**1.56*254
      oval('#ecffe426',x,y,4+q()*62,1.1+sin(t*1.72+i)*.81)
    }
  })
}
function climate(){
  if(playhead>19&&playhead<61)stormRain()
  const falling=max(during(78,94,103,116),during(408,420,436,452))
  if(falling>0)fade(falling,()=>snowfall())
  reefFlow()
  if(playhead>345&&playhead<399)fallout()
}

function lowFront(){
  const {haze,sky,shadow}=bay
  const power=during(14,29,40,56)
  if(power<.002)return
  const front=-711+(t-12)*83
  const shade=mixInk(sky,shadow,.34)
  fade(power,()=>{
    for(let k=0;k<3;k++){
      const pts=[]
      for(let i=-21;i<=1234;i+=6){
        const x=i-front-43*k
        const f=step(204,-331,x)*step(-2108,-1599,x)
        const y=-73+f*(107+47*k+70*noise(x/164,k+39)+29*noise(x/61,t*.12)+8*noise(x/17,39))
        pts.push(i,y)
      }
      shape(wash(-88,265,shadow+'85',shade+'bd',haze+'27'),[-22,-175, ...pts,1241,-175])
      line('#efe6ce28',1.39,pts)
    }
    field(39,52077,j=>{
      const xx=front-rand(17,1367),y=40+rand(41,148)
      if(xx<-424||xx>1512)return
      const a=rand(40,281)
      glow(xx,y,a,rand(16,86),shade,.41)
    })
    // A rain shaft crosses the light. The wind carries the lower end
    // further down the bay before the near drops reach the observer.
    field(102,4607,j=>{
      const xx=front+rand(-1337,-205)
      const shift=154+43*sin(t*.65+j)
      const rx=rand(3,83)
      const y=rand(89,196)
      const col=j%3===0?'#ffeed2':'#494762'
      const g=wash(y,423,col+'00',col+'1c',col+'02')
      shape(g,[xx-rx,y,xx+rx,y,xx+shift+rx*1.4,428,xx+shift-rx,428])
    })
  })
  for(const [s,x,y] of firstStorm){
    const u=t-s
    if(u<-.26||u>.68)continue
    const flash=peak(u,0,.104)+.41*peak(u,.25,.08)
    glow(x,y-112,394,345,'#eff8ff',flash*.69)
    const path=[x,y]
    seed(s*1000,()=>{
      let xx=x
      for(let i=0;i<16;i++){xx+=rand(-21,19);path.push(xx,y-(i+1)*14+rand(-7,6))}
    })
    fade(.76*flash,()=>line('#fcfaef',1.61,path))
  }
}
// Pick a new place for each impact. Keep it fixed in the landscape
// for the lifetime of the crown and its spreading capillary wave.
function rainRings(ease,gust){
  const droplets=flowColors(false)
  const dry=step(27,38)
  const spread=step(29,46)
  const heat=step(38,27)
  const strength=step(25,39)
  const storm=step(31,38)
  field(268,267,i=>{
    const speed=rand(.86,2.4)
    const elapsed=t*speed+rand(),cycle=floor(elapsed),u=elapsed-cycle
    const life=u/speed
    const x=63+1293*habit(i*181+cycle*23+18241)
    const z=rand(433,710)+19*sin(cycle*3.71+i)
    if(!inLens(x,z,34,37))return
    if(z<max(411,crestY(x)+14)&&x>353)return
    if(x>391&&z<521||z>bedY(x)-5)return
    const inside=x>452
    if(inside){
      // The solid heads screen the water. Raindrops splash on either
      // side of a dome, never across the sediment bands.
      for(const [cx,cy,width,h] of poolRocks){
        const f=abs((x-cx)/width)
        if(f<1.02&&z<cy+6&&z>cy-h*(.24+.31*spread)*sqrt(max(0,1-f*f)))return
      }
    }
    const q=inside&&t>28?shoalSurf.sample(shoalSurf.height,x,z):0
    const y=z+dry*swell(x,z)*.59-q*spread
    const rx=lerp(.22,rand(6,19),u*(1.32-.32*u))
    const brightness=step(0,.046,u)*(.9-.9*u)*(.33+.67*gust(x-bay.left))*(.17+.83*strength)
    const near=step(418,611,z)
    const air=brightness*(.52+.39*near)
    if(air>.004){
      ring('#fff1d6'+alphaHex(air),.51+.3*near,x,y,rx,rx*(.11+.087*near))
      if(i%4===2&&u>.16)ring('#fff3da'+alphaHex(air*.49*step(.16,.34,u)),.56,x,y,rx*.66,rx*.137)
    }
    const h=rand(2,20)*ease
    if(i%3===0&&h>.1&&life<.46){
      const vy=37+h*2.39,vx=rand(6,22)
      fade(brightness,()=>{
        waterFinger(x,y,life,vx,vy,568,1.12,droplets)
        waterFinger(x-1.6,y,life*.81,-vx*.48,vy*.84,568,.71,droplets)
      })
    }
    if(heat>0&&i%6===3)glow(x+u*26,y-u*52,5+27*u,7+21*u,'#ffe7c7',
      heat*(1-storm)*step(0,.092,u)*sin(u*PI)*.45)
  })
}
function stormRain(){
  const cloud=during(20,34,43.6,59)
  if(cloud<.002)return
  const ease=during(22,38,46,56)
  const wind=airAt(worldAt(478),255)
  const front=(t-20)*98-279
  const gust=(x)=>step(front+518,front-82,x)*step(front-3516,front-2671,x)
  const mist=peak(t,33,7)*.38+peak(t,45,5)*.29
  field(4,743,i=>{
    const x=front-rand(270,2068)
    if(x>1547||x<-318)return
    glow(x,284,333,394,'#e6ddd5',mist)
  })
  fade(cloud,()=>{
    // Successively nearer curtains have longer streaks and greater drift.
    for(let k=0;k<3;k++){
      const rng=mulberry32(3181+439*k)
      const spread=1+.67*k
      const stretch=(182+k*31)+wind*145
      c.beginPath()
      for(let j=0;j<301;j++){
        const u=loop(rng()+t*(.55+.56*rng())*(.9+.41*k))
        const px=-375+1746*rng()
        const x=px+u*stretch+sin(j+t*.71)*13,y=-64+u*831
        const alpha=.19+.81*gust(x)
        const h=(4+15*rng())*alpha*spread
        if(x<0||x>1261)continue
        c.moveTo(x,y)
        c.lineTo(x-h*stretch/831,y-h)
      }
      c.strokeStyle=['#e3f7ff48','#f6eee955','#f3f6ff69'][k]
      c.lineWidth=[.56,.91,1.28][k]
      c.stroke()
    }
    depth(1,()=>rainRings(ease,gust))
  })
}
const snowBank=(()=>{
  const q=mulberry32(718262)
  return Array.from({length:623},(_,j)=>[q()*1680-190,q()*875,q()*TAU, .25+.84*q()**2, q()])
})()
function snowfall(){
  const storm=peak(t,89.1,2.4)+.78*peak(t,95,2.1)+.69*peak(t,102.44,1.16)+.91*peak(t,420,3)+.68*peak(t,431,2)
  const blast=ang=>Math.atan(ang)*.31831+.5
  // Integrate velocity pulses. Multiplying a varying speed by absolute
  // time would teleport every flake every time the gust changed strength.
  const shear=(u)=>160*blast((u-89.1)*.78)+193*blast(u-95)+126*blast(u-102.44)+
    192*blast((u-420)*.73)+167*blast((u-431)*.84)
  const flakes=Array.from({length:12},()=>new Path2D())
  for(let j=0;j<snowBank.length;j++){
    const [x,y,phase,z,q]=snowBank[j]
    const h=loop(y+t*(13+z*56)+4*sin(t*1.1+phase),875)-86
    const u=t-(x-600)/478-h*.00164
    const xx=loop(x-bay.left*z*.41+(t*(6+14*z)+z*shear(u))+12*sin(.94*t+phase)+4*cos(.52*t+x),1680)-240
    if(xx< -16||xx>1216||h< -9||h>694)continue
    const radius=z*z*2.91
    spot(flakes[Math.round(q*11)],xx,h,radius*(1+.77*storm),(.54+.23*sin(phase+t*2.8))*radius,.66+cos(t*1.22+phase)*.24)
  }
  for(let j=0;j<flakes.length;j++)shape('#fffdf3'+alphaHex(.41+.43*j/11),flakes[j])
}
