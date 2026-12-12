// Brooklyn Bridge. The two tower centers are 1,595.5 ft apart. All of
// the masonry, the suspension, the roadway and its occupants share one
// pinhole projection. Dimensions from HAER NY-18, Library of Congress.
const crossingView=(()=>{
  const span=1595.5
  const x0=484,x1=952,far=.596,near=1.193
  const start=(x0-600)/far
  const lateral=((x1-600)/near-start)/span
  const depth=sqrt(1-lateral*lateral)
  const focal=span*depth/(1/far-1/near)
  const eye=71,level=361
  // u is distance along the deck in main spans, v is elevation in feet,
  // z runs across the roadway. Negative z is the river-facing edge.
  const scale=(u,z=0)=>focal/(focal/far-depth*span*u+z*lateral)
  const pt=(u,v,z=0)=>{
    const s=scale(u,z)
    return [600+s*(start+lateral*u*span+depth*z),level+s*(eye-v)]
  }
  const road=u=>119+56*u*(1-u)
  const saddle=270
  function cable(u){
    if(u<0||u>1){
      const f=(u<0?-u:u-1)*span/930
      return saddle-(saddle-72)*f-97*f*(1-f)
    }
    return saddle-4*128*u*(1-u)
  }
  // Integrated horizontal displacement in a walker’s local units.
  // The derivative includes the change in perspective along the span.
  function walkingDistance(u,z,height){
    const d=(focal/far+z*lateral)/(depth*span)
    const x=span*lateral*d+start+depth*z
    return -x*Math.log(1-u/d)/height
  }
  return {pt,scale,road,cable,span,saddle,walkingDistance}
})()
const bridgeStarts=[523.02,524.14]
function towerFlag(level,x,id,lift){
  const {shadow,night}=bay
  // Hoist the flag before the wire crews cross the span. Both corners
  // on the halyard are fixed to the mast throughout each travelling fold.
  const pole=step(0,.41,lift)
  if(pole<=.001)return
  const head=level-28*pole
  line(shadow,1.21,[x,head,x,level+2])
  oval('#ffcd87',x,head-.76,1.04)
  const up=step(.26,1,lift)
  if(up<=.003)return
  const speed=.43+airAt(port+(id?952:484),135,.16)
  const unfurled=step(0,.82,up)
  const fly=(u,v)=>{
    const w=5.21*t-6.36*u+id
    const dy=sin(w)*4.16+sin(1.71*w-.61*v)*.81
    const dx=(24.77+1.17*v*sin(w-.53)-.84*u*cos(w))*unfurled
    return [x+u*dx,level-27.5*up+v*13.54*up+u*(1.41+speed*dy)*up]
  }
  for(let j=0;j<9;j++){
    const pts=[]
    for(let i=0;i<=12;i++)pts.push(...fly(i/12,j/9))
    for(let i=12;i>=0;i--)pts.push(...fly(i/12,(j+1)/9+.01))
    shape(j%2===0?'#c75246':'#ffdfb5',pts)
  }
  shape('#2e4068',[...fly(0,0),...fly(.443,0),...fly(.443,.51),...fly(0,.51)])
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)oval('#fdefce',...fly(i*.091+.074,j*.23+.14),.41)
}
function archPath(center){
  const path=new Path2D()
  const w=16.91
  path.moveTo(center-w,-118)
  path.lineTo(center-w,-190)
  path.bezierCurveTo(center-w,-211,center-11.5,-225,center,-236)
  path.bezierCurveTo(center+11.5,-225,center+w,-211,center+w,-190)
  path.lineTo(center+w,-118)
  path.closePath()
  return path
}
// The courses of a completed tower never move relative to its arches.
let ashlar
function stoneCourses(){
  const lightSlabs=new Path2D(),darkSlabs=new Path2D()
  const joints=new Path2D()
  for(let row=0;row<51;row++){
    const b=-271+row*5.16
    const shift=row%2?-5:1
    for(let i=-5;i<5;i++){
      const p=habit(2193+row*83+i*627)
      const x=i*16+shift
      if(p>.68)lightSlabs.rect(x,b,15.7,4.88)
      else if(p<.26)darkSlabs.rect(x,b,15.7,4.88)
      joints.moveTo(x,b)
      joints.lineTo(x,b+5.16)
      joints.lineTo(x+16,b+5.16)
    }
  }
  const arches=[-29.1,29.1].map(x=>({x,path:archPath(x)}))
  const opening=new Path2D('M-61 -104 L-59 -269 L59 -269 L61 -104Z')
  for(const arch of arches)opening.addPath(arch.path)
  const surface=new Path2D(opening)
  surface.addPath(outline([-61,-104,61,-104,70,-12,-70,-12],true))
  return {lightSlabs,darkSlabs,joints,arches,opening,surface}
}
function masonry(id){
  const {hill,shadow,night,haze}=bay
  const {pt,scale,span}=crossingView
  const start=bridgeStarts[id]
  const u=id+16/span
  const [x,y]=pt(u,0)
  const s=scale(u)
  const across=(pt(u,0,1)[0]-x)/s
  const face=(pt(u,0)[0]-pt(id-16/span,0)[0])/s
  const stage=step(start,start+10.51)
  if(stage<=0)return
  const evening=step(538,584)
  const mist=id?.018:.32
  const tone=(day,night)=>mixInk(mixInk(day,night,evening),hill,mist)
  const base=tone('#835147','#40324a')
  const top=tone('#ad664b','#7e4d54')
  const ink=tone('#4e3140','#161e3a')
  const shadowFace=tone('#653642','#27233d')
  const cap=tone('#ec9a65','#d1836a')
  const amber=tone('#ffcd84','#ffbb79')
  const ledge=tone('#b97853','#ad7061')
  const lamps=step(545,566)
  // Start below the surface. The footing has a five-foot return
  // beneath the waterline, which enters before the first stone course.
  const build=285.2*stage-6.5
  const sill=-119,crest=-276.6
  const {arches,opening,surface,lightSlabs,darkSlabs,joints}=ashlar??=stoneCourses()
  const setback=face/across
  function cornice(w,b,h,bright){
    shape(ink,[-w,b,-w-setback,b+1,-w-setback,b+h+1,-w,b+h+3,w,b+h,w,b])
    box(base,-w,b,w*2,h)
    box(ledge,-w,b,2*w,h*.61)
    if(bright)box(cap,-w-1,b,2*w+2,1.54)
  }
  const blocks=()=>{
    // The ground face and the return show how the load spreads into
    // the stone base. The piers continue down to separate cutwaters.
    const dw=setback
    shape(ink,[-59-dw,-268,-56,-270,-60,-125,-66,-19,-69,-7,-76-dw*1.53,-9,-66-dw,-122])
    shape(shadowFace,[-59-dw,-263,-58,-265,-55,-123,-69-dw,-125])
    shape(wash(-117,2,base,shadowFace,ink),[-61,-120,61,-120,69,-12,71,1,-70,2])
    shape(ink,[-80-dw,-9,-73,-14,76,-14,82,1,73,5,-75,5,-80-dw,2])
    shape(base,[-71,-11,72,-11,79,1,-76,2])
    // A Gothic arch is a real opening. A strip of its inner wall is
    // visible behind the right jamb, with sky visible all the way through.
    for(const {x:a,path} of arches)clip(path,()=>{
      const next=new Path2D(path)
      next.addPath(archPath(a-dw*.89))
      c.fillStyle=ink
      c.fill(next,'evenodd')
      shape(ink,[a-21,-239,a+19,-243,a+12,-203,a-2,-224,a-22,-194])
    })
    c.fillStyle=wash(-270,-110,top,base,base,shadowFace)
    c.fill(opening,'evenodd')
    // Subdued ashlar. Broad planes of light read first even at a
    // distance. Mortar courses appear on the faces closest to the eye.
    c.save()
    c.clip(surface,'evenodd')
    if(id===1){
      shape(amber+'0b',lightSlabs)
      shape(ink+'22',darkSlabs)
      line(ink+'4b',.39,joints)
    }
    shape(ink+'6e',[-97,-3,-68,-138,65,-109,61,-91,-14,-84,-53,-21])
    shape(ink+'57',[-81,-260,78,-267,37,-246,-52,-236])
    shape(ink+'55',[4,-228,11,-222,13,-119,1,-120])
    shape(ink+'48',[51,-253,72,-265,71,-126,48,-115])
    line(cap+'8c',3.4,[-67,-9,-60,-118,-58,-260])
    if(lamps>.001){
      for(const xx of [-54,-2,53]){
        glow(xx,-141,17,80,'#ffbb6c',lamps*(id?.26:.12))
        glow(xx,-23,25,48,'#ffb26f',lamps*.119)
      }
      glow(-16,-275,78,91,'#fdb66c',lamps*.36)
    }
    c.restore()
    for(const {x:a,path} of arches){
      line(ink,3.3,path)
      line(ledge,1.39,path)
      for(const k of [-1,1]){
        const l=a+20.9*k
        const slit=new Path2D()
        slit.moveTo(l,-111)
        slit.lineTo(l,-192)
        slit.quadraticCurveTo(l,-223,a,-242)
        line(ink+'c9',2.13,slit)
        line(cap+'a7',.81,slit)
        if(id)for(let j=0;j<6;j++){
          const u=j/6
          const px=a+k*20.7*(1-u*u),py=-192-53*u
          line(ink+'58',1.12,[px-1.6*k,py,px+2*k,py-4*u])
        }
      }
    }
    for(const v of [-51.8,0,51.8]){
      box(ink,v-8,-194,16,3.74)
      box(ledge,v-8,-194,16,1.31)
    }
    for(const [w,b,h] of [[72,-17,4.53],[66,-112,6.71],[64,-125,6.31],[62,-258,7.44],[62,-270,5.7]])cornice(w,b,h,true)
    // Three small cable saddles, two parapets and a center panel.
    for(const xx of [-51,0,51]){
      shape(ink,[xx-11-dw,crest+1,xx-10,crest-1,xx+9,crest+1,xx+9,-270,xx-11-dw,-270])
      box(ledge,xx-10,crest,20,8)
      line(amber,1.56,[xx-10,crest,xx+9,crest])
      box(ink,xx-8,-259,16,4)
      if(lamps>0){
        glow(xx,-258,14,9,'#ffd075',lamps*.54)
        oval('#ffdf96'+alphaHex(.84*lamps),xx,-257,1.4,.82)
      }
    }
    for(let j=-1;j<=1;j++)line(amber+'9c',1.17,[j*3,-266,j*3,-262])
  }
  place(x,y,s*across,0,()=>{
    if(stage>=1)blocks()
    else {
      const boundary=[]
      for(let j=-9;j<9;j++){
        const xx=j*14
        const dy=4.3*cos(4.7*j+id)*sin(stage*PI)
        boundary.push(xx,-build+dy,xx+14,-build+dy)
      }
      clip([...boundary,134,9,-134,9],blocks)
      const support=step(.013,.062,stage)*step(.998,.89,stage)
      if(support>.001)bridgeWorks(id,build,support,ink,ledge,cap)
    }
    if(stage>=1)towerFlag(crest,1,id,step(start+10.51,start+11.98))
  },s)
  // Dark, interrupted foundation reflection, broken up by passing hulls.
  const w=83*s
  const v=step(.006,.74,stage)
  fade(v,()=>{
    const dx=x-s*face*.61
    glow(dx,y+41*s,w*1.79,92*s,'#141d36',.69)
    for(let j=0;j<65;j++){
      const u=(j+.5)/65
      const py=y+u*s*148
      const k=(1-u)**1.47
      const v=swell(dx,py)*s*3.6
      const length=w*(1-.46*u+.08*sin(t*1.23+j))
      const xx=dx+v*(1+2*u)
      const a=step(.14,.87,habit(j*197+id*73))
      oval(ink+alphaHex(.66*k*(.46+.49*a)),xx,py,length,s*2.86)
      if(j%3!==0&&a>.28)oval(amber+alphaHex(.27*k*lamps*a),xx-w*.67+v*2+u*8*cos(j),py,length*.071*(.14+a),s*1.27)
    }
    line(ink+'b4',1.84*s,[dx-w,y+4*s,dx+w,y+4*s])
  })
}
function bridgeWorks(id,h,k,ink,brick,amber){
  // Two gangways and swinging derricks rise with the courses. A hoist
  // lowers an empty hook after leaving a block on the scaffold.
  fade(k,()=>{
    for(const side of [-1,1]){
      for(let i=0;i<5;i++)line(ink,2.36,[side*(67+i*7),-15,side*(67+i*7),5])
      box(brick,side*81-21,-15,44,4)
      for(let i=0;i<2;i++){
        const a=side*(72+i*6)
        line(ink,1.3,[a,-9,a,-h-21])
      }
    }
    for(let j=0;j<3;j++){
      const x0=(j-1)*51,level=-h-4
      const phase=loop(t*(.297+j*.016)+id*3.37+j*.437)
      // Hoist from a barge, luff in over the stone and slacken the
      // tackle. On the way down the cable carries only the empty hook.
      const side=j===0?-1:1
      const swing=during(.31,.55,.736,.92,phase)
      const raise=step(.039,.393,phase)
      const lower=step(.512,.641,phase)
      const free=step(.688,.765,phase)
      const drop=step(.873,1,phase)
      const dx=side*lerp(j===1?28:35,9,swing)
      const py=level-sqrt(44*44-dx*dx)
      const px=x0+dx
      const sway=side*1.87*sin(7.3*t+j)*sin(PI*swing)
      const high=py+8
      const base=lerp(-20,high,raise)
      const floor=lerp(base,level-6,lower)
      const cable=lerp(lerp(floor,high,free),-20,drop)
      const hook=px+sway
      line(ink,2.02,[x0,level+8,x0,level-45,px,py,x0,level+3])
      line(amber,1.19,[x0+1,level-45,px,py])
      line(ink,.92,[px,py,hook,cable])
      oval(ink,hook,cable,1.59,1.46)
      const stone=during(.001,.052,.664,.724,phase)
      if(stone>.002)fade(stone,()=>{
        line(ink,.87,[hook-4.81,floor+5,hook,cable,hook+4.81,floor+5])
        box(brick,hook-6,floor+5,12,5)
        line(amber,1.02,[hook-6,floor+5,hook+6,floor+5])
      })
      figure(x0-side*7,level+4,.162,ink,j)
      line(ink,3,[x0-14,level+5,x0+14,level+5])
    }
  })
}

// The landward side spans and the main span meet at the same saddles.
// Parabolic sag is measured in feet before perspective foreshortening.
const anchorSpan=930/1595.5
const bridgeSections=[[-anchorSpan,0],[0,1],[1,1+anchorSpan]]
function bridgeWires(piece,side,foremost){
  const {pt,scale,span,cable,road}=crossingView
  const [a,b]=bridgeSections[piece]
  const index=side===-50?3:side===-8?2:side===8?1:0
  const start=534.64+index*.42
  const across=lerp(-anchorSpan,1+anchorSpan,step(start,start+3.88))
  if(across<=a)return
  const end=min(b,across)
  const q=step(start+1.76,start+4.8)
  const messenger=across+.14*ramp(start+3.87,start+4.33)
  const elevation=step(545,580)
  const dark=mixInk('#4c2d37','#202341',elevation)
  const wire=mixInk(dark,bay.hill,piece?foremost?.01:.33:.29)
  const top=mixInk('#ed965a','#d9896c',elevation)
  const shine=step(543,565)
  const bright='#ffe1a3'
  const power=shine*(foremost?.93:.23)
  const points=[]
  const n=piece===1?54:28
  const screen=(u)=>pt(u,cable(u),side)
  const alpha=foremost?.96:index===0?.55:.23
  for(let j=0;j<=n;j++){
    const u=min(end,lerp(a,b,j/n))
    points.push(...screen(u))
    if(u===end)break
  }
  const s=scale((a+end)*.5,side)
  const width=(foremost?1.97:1.37)*s*(.24+.76*q)
  const ends=[]
  for(let j=0;j<=n;j++){
    const u=lerp(a,b,j/n)
    if(u>end)break
    const [x,y]=screen(u)
    if(x>1222||x<-22)continue
    const arrival=step(537.4+abs(u-.43)*1.7,539.21+abs(u-.43)*1.99)*step(u,u+.132,messenger)
    const gap=cable(u)-road(u)
    const v=scale(u,side)
    if(arrival>.003&&gap>4&&(foremost||index===0)){
      const [x0,y0]=pt(u,cable(u)-gap*arrival,side)
      ends.push([x,y,x0,y0])
    }
    // Only the outside cable wears a line of necklace lights.
    if(power>0&&j%3===0&&foremost){
      glow(x,y,5.37*v,4.86*v,'#ffbf73',.83*power)
      oval(bright+alphaHex(power),x,y,1.55*v)
    }
  }
  if(ends.length){
    const path=new Path2D()
    for(const [x,y,a,b] of ends){path.moveTo(x,y);path.lineTo(a,b)}
    line(wire+alphaHex(alpha*(foremost?.75:.46)),s*.72,path)
  }
  if(foremost||index===0){
    for(const u of piece===1?[0,1]:piece===0?[0]:[1]){
      const dir=u===a?1:-1
      const [x,y]=pt(u,267,side)
      for(let j=0;j<9;j++){
        const rail=u+dir*(42+j*33)/span
        const [xx,yy]=pt(rail,road(rail),side)
        const hung=step(538.25+j*.29,539.8+j*.37)
        pen(wire+alphaHex(alpha*(foremost?.67:.4)),1.04*s,[x,y,xx,yy],hung)
      }
    }
  }
  line(wire+alphaHex(alpha),width,points)
  if(foremost){
    line(top+'a6',.67*s,points.map((v,i)=>i%2?v-width*.51:v))
    if(shine>.005)line('#ffc567'+alphaHex(.32*shine),.62*s,points)
  }
  if(across<b){
    const [x,y]=screen(across)
    fade(step(-anchorSpan,.056-anchorSpan,across)*step(1+anchorSpan,.95+anchorSpan,across),()=>{
      box(wire,x-5,y,9,6)
      line(top,1.31,[x-3,y+5,x+3,y+5])
    })
  }
}
function bridgeAnchor(){
  const {pt,scale,road}=crossingView
  const a=-anchorSpan
  const [x,y]=pt(a,0)
  const h=road(a)*scale(a)
  const ink=mixInk('#623844','#20203d',bay.night)
  const tan=mixInk('#c06847','#514355',bay.night)
  const progress=step(530,537)
  if(progress<.002)return
  // The short stone approach disappears behind the buildings at the
  // far bank. The carriageway never hangs out over open water.
  const left=x-96,right=x+51
  const top=y-h
  clip([left,y+7,left,y-(h+18)*progress,right,y-(h+18)*progress,right,y+7],()=>{
    const path=outline([left,top+14,x+13,top-8,right,top-8,right,y,left,y],true)
    for(let i=0;i<5;i++){
      const a=x-86+i*28,b=y-19
      path.moveTo(a-8,y)
      path.lineTo(a-8,b)
      path.quadraticCurveTo(a,b-17,a+8,b)
      path.lineTo(a+8,y)
    }
    c.fillStyle=ink
    c.fill(path,'evenodd')
    line(tan,2.51,[left,top+14,x-18,top+1,x+12,top-7,right,top-7])
    box(tan,x-12,top-13,32,13)
    box(ink,x-16,top-15,39,3)
  })
}
const completedDecks=new Map()
function makeDeck(first,last){
  const {pt,scale,road}=crossingView
  const path=(z,height)=>{
    const n=32,points=[]
    for(let j=0;j<=n;j++){
      const u=lerp(first,last,j/n)
      points.push(...pt(u,road(u)+height,z))
    }
    return points
  }
  const far=path(45,3),top=path(-48,3),low=path(-48,-14)
  const bottom=path(46,-14)
  const n=71
  const a=Math.floor(first*n)
  const truss=new Path2D()
  for(let j=a;j<=last*n;j++){
    const u=max(first,j/n),v=min(last,(j+1)/n)
    const [x,y]=pt(u,road(u)+1,-48)
    const [x1,y1]=pt(v,road(v)+1,-48)
    if(x>1246)break
    truss.moveTo(x,y)
    truss.lineTo(...pt((u+v)/2,road((u+v)/2)-12.7,-48))
    truss.lineTo(x1,y1)
    if(j%2===0){
      truss.moveTo(x,y);truss.lineTo(...pt(u,road(u)-14,-48))
    }
  }
  return {truss,top:outline(top),bottom:outline(bottom),low:outline(low),
    rear:outline([...far,...reversePoints(bottom)],true),
    soffit:outline([...bottom,...reversePoints(low)],true),
    edge:outline([...top,...reversePoints(low)],true)}
}
function trussRun(first,last,finished){
  if(last-first<.00001)return
  let form=finished&&completedDecks.get(first)
  if(!form){
    form=makeDeck(first,last)
    if(finished)completedDecks.set(first,form)
  }
  const night=step(534,579)
  const shade=mixInk('#482c35','#151a35',night)
  const front=mixInk('#663e40','#282038',night)
  const steel=mixInk('#cc7851','#8e5c56',night)
  const edge=mixInk('#e49761','#f7b074',night)
  // Seen from below, the bottom flange is visible next to the cross ties.
  shape(shade,form.rear)
  shape(shade,form.soffit)
  shape(front,form.edge)
  line(shade,1.8,form.bottom)
  line(steel+'91',.86*crossingView.scale((first+last)/2),form.truss)
  line(edge+'c6',1.57,form.top)
  line(steel,1.3,form.low)
}
// On the river each high section is mirrored below the corresponding
// truss. Only broken patches survive the short waves. The lit gaps
// widen where the setting sun falls on the surface between the towers.
const deckBuild=[
  [[0,-anchorSpan,539.03,544.47]],
  [[0,.5,539.34,545.19],[1,.5,539.63,545.26]],
  [[1,1+anchorSpan,539.71,545.49]]
]
let bridgeImage
function riverTrusses(){
  const {road,pt,scale}=crossingView
  const strokes=[]
  field(179,62512,i=>{
    const u=rand(-.48,1.09)
    const piece=u<0?0:u<1?1:2
    const [from,to,start,end]=deckBuild[piece][piece===1&&u>.5?1:0]
    const [x,y]=pt(u,-road(u)+rand(-16,37),rand(-56,56))
    if(x>1240)return
    const ratio=ramp(from,to,u)
    strokes.push({x,y,ratio,start,end,i,k:scale(u),length:rand(9,36),strength:rand(.36,.94)})
  })
  return strokes
}
function bridgeWater(){
  if(t<539.03)return
  const parts=bridgeImage??=riverTrusses()
  const cool=mixInk('#433140','#121c3a',step(540,577))
  for(const {x,y,ratio,start,end,i,k,length,strength} of parts){
    const advance=step(start,end)
    const done=step(ratio-.052,ratio+.064,advance)*step(0,.073,advance)
    if(!done||y>H+bay.down+23)continue
    const drift=swell(x+port,y)
    const a=sin(t*1.97+i*3.61)
    const xx=x+3.3*drift+6.81*a
    const py=y+3.47*drift
    const gleam=peak(x,bay.sunX,114)
    const value=(.071-.027*gleam)*strength*done*(1.16+.38*a)
    oval(cool+alphaHex(value),xx,py,length*(1.17+.21*a),2.51*k)
  }
}
function bridgeDeck(piece){
  const {pt,scale,road}=crossingView
  const [a,b]=bridgeSections[piece]
  const ink=mixInk('#4c3944','#15213a',step(543,587))
  const light=step(546,562)
  for(const [from,to,start,end] of deckBuild[piece]){
    const f=step(start,end)
    if(f<=.00001)continue
    const l=lerp(from,to,f)
    const build=step(0,.019,f)
    fade(build,()=>trussRun(min(from,l),max(from,l),f===1))
    if(f<1){
      const [x,y]=pt(l,road(l),-45)
      const v=(from>to?-1:1)*scale(l)
      const stow=step(.998,.929,f)
      fade(build*stow,()=>place(x,y,v,0,()=>{
        figure(-14,-2,.183,ink,11)
        figure(-7,-2,.189,ink,17)
        const q=loop((t-start)*.81+piece*.31)
        const lift=during(.024,.49,.75,.99,q)
        const lay=during(.31,.65,.69,.936,q)
        const curl=24.4*stow+7
        const dx=12.31-16.47*lay
        const tip=-4-curl*(.34+.38*lay)
        line(ink,1.84,[-15,1,-10,-curl,dx,tip,-15,-1])
        const load=lerp(34,tip+6,lift)+11*lay
        line(ink,.83,[dx,tip,dx,load])
        fade(during(.001,.071,.641,.73,q),()=>box(ink,dx-6,load,13,4))
      },abs(v)))
    }
  }
  if(t<544.88)return
  const installation=step(544.88,546.68)
  for(let i=Math.ceil(a*12);i<12*b;i++){
    const u=i/12,k=scale(u)
    const [x,y]=pt(u,road(u)+1,-42)
    if(x>1253)continue
    const h=18*installation*k
    line(ink+alphaHex(step(0,.14,installation)),1.31*k,[x,y,x,y-h,x+3*k,y-h-3*k])
    if(light>.01){
      glow(x+3*k,y-h,10*k,9*k,'#ffaf58',light*.58)
      oval('#ffdf96'+alphaHex(.96*light),x+3*k,y-h-2*k,k*1.46)
    }
  }
}
// Traffic follows the curve of the roadway. The procession of lamps is
// restrained, leaving the bridge silhouette clear against the sky.
function promenade(piece){
  if(t<=545.23)return
  const [a,b]=bridgeSections[piece]
  const {road,scale,pt,walkingDistance}=crossingView
  const ink='#19203a'
  for(let i=0;i<41;i++){
    const s=t-545.37-i*.27
    if(s<=0)continue
    const u=(i%2?-1:1)*(loop(s*(.008+.0021*habit(i*7))+.94*habit(331*i)+.47,2.36)-1.17)+.5
    if(u<a||u>b)continue
    const [x,y]=pt(u,road(u)+4,-6)
    const q=.119*scale(u)
    const opacity=step(0,.83,s)*step(-anchorSpan,-anchorSpan+.072,u)
    if(x<1241)fade(opacity,()=>figure(x,y,q,ink,i,true,i%2?-1:1,0,q*walkingDistance(u,-6,.119)))
  }
  const traffic=step(552.3,563.41)
  if(traffic<.01)return
  fade(traffic,()=>{
    for(const side of [-1,1]){
      for(let j=0;j<16;j++){
        // Speeds in spans per second. Cars share the pace of their
        // lane. Divide the complete circuit among them, including the
        // approach beyond the frame, to avoid a pair at the seam.
        const rate=.027-.002*side
        const spacing=2.38/16
        const u=loop(side*(t-552)*rate+spacing*j+.083*habit(j*5+7),2.38)-.689
        if(u<a||u>b)continue
        const z=side*29
        const k=scale(u,z)
        const [x,y]=pt(u,road(u)+3,z)
        const [x1,y1]=pt(u+.006,road(u+.006)+3,z)
        const angle=atan2(y1-y,x1-x)
        if(x>1236)continue
        fade(step(-anchorSpan,-anchorSpan+.072,u),()=>place(x,y,k*side,angle,()=>{
          const col=['#74585b','#c68a5e','#414060','#343651','#403855'][j%5]
          shape(col,[-6,0,-6,-3,-3,-5,2,-5,5,-3,6,-3,6,0])
          box(ink,-4,-4,6,1.61)
          const light=side<0?'#ef6850':'#ffdc91'
          oval(light,5,-2,.96,.68)
          glow(6,-2,4.81,2.6,light,.59)
        },k))
      }
    }
  })
}
function brooklyn(start=0,end=3){
  if(t<523)return
  if(start===0){bridgeWater();bridgeAnchor()}
  // Paint in depth order so the stone hides the suspension behind it.
  for(let piece=start;piece<end;piece++){
    bridgeWires(piece,50,false)
    bridgeWires(piece,8,false)
    if(piece>0)masonry(piece-1)
    bridgeDeck(piece)
    promenade(piece)
    bridgeWires(piece,-8,false)
    bridgeWires(piece,-50,true)
  }
}
