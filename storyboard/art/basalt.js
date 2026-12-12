// A ledge consists of a weathered lip and a cluster of jointed basalt
// columns. The upper plane of every block faces the sky. A single low sun
// rakes across the near side. Lava can light its opposite face from below.
function shoreLight(x,y,local=0){
  const {left,sunX,orb,haze,stone,shadow,hill}=bay
  const sx=sunX+left
  const cover=step(40,24,t)+step(41,58,t)
  const daylight=.43+.57*cover
  const penumbra=noise((x-t*39)/257,(y-t*6)/168)
  const clear=daylight*(.66+.34*penumbra)
  const tone=mixInk(hill,stone,.43)
  const top=mixInk(tone,haze,.31*clear+.053)
  const side=mixInk(stone,shadow,.09+.17*penumbra)
  const direct=mixInk(side,top,.18+.39*clear)
  const dark=mixInk(shadow,stone,.18)
  return {
    top:mixInk(top,'#ff8a33',.86*local),
    left:mixInk(direct,'#fc5e16',.73*local),
    right:mixInk(dark,'#ab2c21',.71*local),
    front:mixInk(side,'#dc451e',.67*local),
    rim:mixInk(mixInk(top,orb,.44*clear),'#ffda66',local),
    crack:mixInk(shadow,'#511a2b',local),shine:clear,
    azimuth:clamp((x-sx)/336,-1.45,1.48)
  }
}
// Each outcrop has a unique survey position. Compile its facets, seams
// and flecks on the first visit. Shadows, bounced light, snow and runoff
// are still evaluated for the current sun and weather on every exposure.
const columns=new Map()
function cutColumn(x,y,w,h,id,slant){
  const q=habit(id*17),r=habit(id*13+8)
  const s=slant*w
  const d=min(w*.49,4+h*.093)*(1+q*.57)
  const edge=x-w*(.7+q*.58),edge2=x+w*(.77+.49*r)
  const toe=y+h
  const a=[edge,y-2.1*q],b=[x-.39*w,y+d*.88],cc=[x+w*.34,y+d*.51],e=[edge2,y-d*.24]
  const face=points=>outline(points,true)
  const mask=face([...a,...b,...cc,...e,edge2+s+w*.07,toe-h*.37,edge2+s-w*.13,toe-h*.27,edge2+s+2,toe+3,x+s,toe+6,edge+s+2,toe,edge+s-3,toe-.24*h,edge-1+s*.34,y+h*.47,edge+1+s*.3,y+h*.42])
  const left=face([...a,...b,b[0]+s*.6,toe-h*.27,x-.33*w+s,toe+8,edge-13,toe+8])
  const right=face([...cc,edge2,y-7,edge2+w+s,toe+8,x+.34*w+s,toe+7,x+.25*w+.4*s,y+h*.46])
  const chip=face([x-w,y+h*.77,x+w*.18,y+h*(.51+.38*r),x+w*1.15,y+h*.69,x+w,toe+13,edge-6,toe+6])
  const joints=[],stones=[]
  if(w>7){
    joints.push([true,'75',.89,outline([...b,b[0]+s*.23,y+.46*h,b[0]+s*.37-3,y+.63*h])])
    joints.push([false,'8e',1.26,outline([...cc,cc[0]+s*.28,y+.29*h,cc[0]+s*.4-1,y+.41*h,cc[0]+s*.7,y+h*.84])])
    field(4,id+91514,j=>{
      const f=rand(0,1),xx=lerp(edge,edge2,f)
      const m=rand(.12,.78),yy=y+m*h
      const l=rand(.12,.44),a=xx+s*m*.74
      joints.push([! (j%3),'68',rand(.5,1.61),outline([a,yy,a+s*l*.7+rand(-2,3),yy+l*.61*h,a+s*l,yy+l*h])])
    })
    if(q>.32){
      const h0=y+h*(.26+.29*r)
      const seam=[edge-2,h0,x-w*.58,h0+2,x-w*.35,h0-2,x,h0+3,x+.39*w,h0+2,edge2+5,h0-2]
      joints.push([false,'99',min(2.1,w*.082),outline(seam)])
      joints.push([true,'52',.84,outline(seam.map((v,i)=>i%2?v+1.41:v))])
    }
    field(5,id+5184,j=>{
      const a=rand(edge,edge2),b=rand(y+1,toe)
      const p=stones[j%2]??=new Path2D()
      const radius=rand(.31,1.3)
      p.moveTo(a+radius,b)
      p.ellipse(a,b,radius,rand(.26,1.35),0,0,TAU)
    })
  }
  const cap=[...a,x-w*.56,y-d*(.87+.22*q),x+w*.44,y-d*.88,...e,...cc,...b]
  return {d,s,edge,edge2,toe,mask,left,right,chip,joints,stones,cap,
    top:face(cap),lip:face([...a,x+w*.31,y-.62*d,...b]),rim:outline([...a,...b,...cc]),
    cleft:outline([x-w*.33,y-.77*d,x+w*.07,y-d*.31,x-.06*w,y+.64*d])}
}
function basalt(x,y,w,h,light,id,slant=0,bottom=1){
  if(!inLens(x,y+h*.5,w*2.19+14,h*.86+w+31))return
  const key=id*8192+x
  let rock=columns.get(key)
  if(!rock){rock=cutColumn(x,y,w,h,id,slant);columns.set(key,rock)}
  const {d,s,edge,edge2,toe,mask,joints,stones}=rock
  const {rim:rimCol,front,left,right,top,crack}=light
  if(w>17&&h>15){
    const extent=light.azimuth*w*.68
    shape(crack+'82',[edge+3,y+8,edge2+3,y,edge2+s+extent,toe+6,x+s+extent,toe+10,edge+s,toe])
  }
  shape(front,mask)
  c.save()
  c.clip(mask)
  shape(left,rock.left)
  shape(right,rock.right)
  shape(crack+'4d',rock.chip)
  for(let j=0;j<joints.length;j++){
    const a=joints[j]
    line((a[0]?rimCol:crack)+a[1],a[2],a[3])
  }
  for(let j=0;j<stones.length;j++)shape(j%2?crack+'64':rimCol+'78',stones[j])
  if(bottom>0)box(wash(y,toe,crack+'00',crack+'06',crack+alphaHex(.51*bottom)),edge-29,y,2*w+78,h*1.3)
  c.restore()
  shape(top,rock.top)
  shape(front+'96',rock.lip)
  line(rimCol,min(2.32,w*.083),rock.rim)
  if(w>14){
    line(crack+'b3',1.04,rock.cleft)
    oval(rimCol+'a4',x+.36*w,y-d*.48,w*.13,d*.14)
  }
  if(playhead>78&&playhead<119&&w>7.6)columnDrift(x,y,w,h,rock,id)
}
// Fixed on the terrace even while its colour changes. The growing
// strokes are traced up to their exact length once they have cooled.
const benchCuts=Array.from({length:4},()=>[null,null])
function carveRunnels(j,k){
  const gate=spillways[j][k]
  const strokes=[]
  const limit=k?.52:1
  field(k?5:14,4711+j*114+k*23467,i=>{
    const u=rand(-1.11,1.12),path=[]
    const offset=rand(-3.31,3.31)
    for(let n=0;n<=12;n++){
      const [a,b]=fallAt(gate,n/12,u,k?.25:1.06)
      path.push(a+offset+2.5*sin(i+n*.49),b)
    }
    const highlight=path.map((v,n)=>n%2?v:v-1.1)
    strokes.push({w:rand(2.3,6.77)*.81,path,highlight,
      bed:outline(trace(path,limit)),rim:outline(trace(highlight,limit))})
  })
  return strokes
}
function ravineBench(j){
  const [x,y,w,d]=benches[j]
  const bottom=benches[j+1][1]
  const heat=moltenAt(j)
  const incline=shoreLight(x,y)
  const topLine=(v)=>y-1.31*d-11*noise(v/37,j)-6*noise(v/11,61)+6*cos(v*.061+j)
  const face=rim(topLine,x-w*1.44,x+w*1.43,5)
  const slab=shape(wash(y-d,bottom,incline.front,bay.shadow),[...face,x+w*1.29,bottom+18,x+w*.42,bottom+14,x-w*1.57,bottom+7])
  clip(slab,()=>{
    field(14,425691+j*423,i=>{
      const px=x-w*1.49+(i+.29)*w*.241
      const py=topLine(px)+rand(-5,13)
      const rad=rand(12,32)
      const len=bottom-py+23
      const bounce=heat*peak(px,spillways[j][0].a,58)*rand(.11,.52)
      const tone=shoreLight(px,py,bounce)
      basalt(px,py,rad,len,tone,j*3714+i,rand(-.34,.31))
    })
  })
  field(7,55683+j*64,i=>{
    const a=(i-3)*.411
    const px=x+a*w,py=y-d*.87-rand(3,22)
    const h=rand(14,41)
    const rad=rand(9,23)
    const hot=heat*(.71-.39*abs(a))
    basalt(px,py,rad,h,shoreLight(px,py,hot),j*512+i,rand(-.36,.27))
  })
  // A shallow rock bowl. The shadow of the rear lip remains visible
  // between successive surges, then fills with a glint of the lower sky.
  const points=[]
  for(let i=0;i<42;i++){
    const theta=TAU*i/42
    const r=.81+.43*noise(i*.46,j)
    const skew=cos(theta)*(j%2?1:-1)
    points.push(x+w*1.22*r*cos(theta),y+d*(1.46*r*sin(theta)-.62*skew+.164*cos(theta*5)))
  }
  const wall=shape(incline.top,points)
  clip(wall,()=>{
    shape(incline.crack,points.map((v,i)=>i%2?y+(v-y)*.862+2.71:x+(v-x)*.914))
    line(incline.left+'a1',2.43,rim(v=>y-5+d*.22*cos(v*.09)+2.15*sin(v*.23),x-w,x+w))
    field(37,8193+251*j,i=>{
      const a=rand(x-w*1.31,x+w*1.31),b=rand(y-1.3*d,y+d*1.34)
      const color=pick([incline.rim,incline.crack,incline.top,incline.front])
      oval(color+'a4',a,b,rand(1,6),rand(1,2.14),rand(-.36,.29))
    })
  })
  const laid=step(5.41+j*1.48,11.7+j*1.55)
  if(laid<=0)return
  const cool=step(22+j*1.56,26+j*1.31)
  const col=mixInk('#682334',incline.crack,cool)
  const bright=mixInk('#fa7018',incline.front,cool)+'a0'
  for(let k=0;k<2;k++){
    const strokes=benchCuts[j][k]??=carveRunnels(j,k)
    if(laid===1){
      for(const {bed,rim,w} of strokes){
        line(col,w,bed)
        line(bright,w*.31,rim)
      }
    }else{
      const amount=laid*(k?.52:1)
      fade(step(0,.067,laid),()=>{
        for(const {w,path,highlight} of strokes){
          pen(col,w,path,amount)
          pen(bright,w*.31,highlight,amount)
        }
      })
    }
  }
}
function foregroundLip(j){
  const [x,y,w,d]=benches[j]
  const glow=moltenAt(j)
  field(19,48215+j*337,i=>{
    const px=x+w*rand(-1.16,1.16)
    const py=y+d*(.92-.34*((px-x)/w)**2)+rand(-5,9)
    const radius=rand(4,14)
    const height=rand(6,35)
    const value=spillways[j].reduce((m,g)=>min(m,abs(px-g.a)-g.width*(g.k===0?1.14:1.04)),173)
    if(value<radius*.43)return
    const hot=glow*(.28+.65*peak(value,0,29))
    basalt(px,py,radius,height,shoreLight(px,py,hot),66741+j*73+i,rand(-.49,.14))
  })
}
function talus(){
  // The cliff casts a long, broken shadow over the scree on its lee side.
  const {shadow,haze}=bay
  shape(wash(422,541,bay.stone,bay.shadow),[438,517,556,453,601,435,665,473,718,457,788,436,874,468,936,523,942,533,749,534,584,537,476,528])
  for(let j=0;j<4;j++){
    const [x,y,w,d]=benches[j]
    const next=benches[j+1]
    const face=shoreLight(x,y)
    const width=face.azimuth*w*.82
    const h=next[1]+45
    shape(shadow+alphaHex(.33*face.shine),[x-w,y-4,x+w,y-18,x+w*1.38+width,y+13,x+w*1.67+width,h,x+w*.71,h+3,x-w,h-19])
    // Broken column bundles beside each stream, open on the sun side.
    field(9,4778+j*27161,i=>{
      const f=(i%2===0?1:-1)*rand(1.03,2.32)
      const px=x+w*f,py=max(crestY(px)+3,y+rand(-18,42))
      if(py>512)return
      const rw=rand(13,39),rh=min(538-py,rand(75,177))
      const bounce=moltenAt(j)*.58*peak(abs(f),1,1)
      basalt(px,py,rw,rh,shoreLight(px,py,bounce),3187+j*23+i,rand(-.61,.46))
    })
  }
}

// Outcrops on opposite sides of the watercourse break the silhouette.
// Most of the falling ribbons are recessed in the rock. One pouring edge
// at the foot projects out in front, breaking into two at a split boulder.
const crags=[
 [927,282,23,158,.4],[891,298,15,71,.32],[938,319,31,147,.21],
 [884,351,45,131,.14],[872,378,18,97,.38],[823,377,12,69,.04],
 [924,390,43,106,.13],[843,414,28,64,.39],[866,429,19,77,.02],
 [744,336,14,106,-.16],[721,368,20,82,-.32],[728,412,14,49,-.14],
 [687,399,23,82,-.27],[687,449,11,34,.47],[610,434,22,97,-.19],
 [769,454,21,82,-.18],[677,466,8,72,.16],[564,460,26,74,-.21],
 [578,495,16,43,-.16],[735,490,19,45,.18],[762,496,31,41,.11]
]
function ravineEdges(){
  for(let i=0;i<crags.length;i++){
    const [x,y,w,h,a]=crags[i]
    const j=y<345?0:y<413?1:y<455?2:3
    const l=spillways[j][0]
    const bounced=moltenAt(j)*peak(x,l.a,81)*.84
    const shade=shoreLight(x,y,bounced)
    basalt(x,y,w,h,shade,18544+i*416,a)
    if(t<34&&bounced>.06)glow(x-w*.32,y+5,w*1.4,h*.54,'#f9631d',bounced*.36)
    const wet=step(21,41)*step(67,53)+step(98,113)*step(132,118)
    if(wet>.04){
      const m=1.84*noise(39,i)
      line('#acdef6'+alphaHex(.53*wet),m,[x-.36*w,y+2,x-.28*w,y+.32*h])
      for(let j=0;j<3;j++){
        const d=loop(t*(.74+.54*habit(j+i*3))+j*.303)
        const xx=x-.31*w+habit(i*7+j)*9
        const yy=y+d*d*h*.83
        oval('#d8f3f4'+alphaHex(.91*wet*(1-d)),xx,yy,.66,.81+2.81*d)
      }
    }
  }
}
