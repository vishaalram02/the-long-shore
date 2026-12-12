// Soft bodies at the base of the slope. The branch hierarchy is inspired
// by Hoyal Cuthill & Conway Morris (2014). Their exact colours and the
// response to moving water are artistic reconstructions.
function rayLight(x,y,sec=t){
  const lightX=x+.32*(y-812)
  const crest=.48*sin(lightX*.0237+sec*.792)+.29*cos(lightX*.0631-sec*1.63)
  const second=.44*cos(lightX*.073-.008*y+sec*.91)+.16*sin(lightX*.113+sec*1.72)
  const l=(.62+.38*sin(x*.0092-y*.0046-sec*.36))
  return (.21+.42*step(-.71,.49,crest)+.51*peak(crest+second,.17,.24))*l
}
function frond(x,y,h,width,tilt,col1,col2,light,count=20){
  const id=floor(x)
  const near=count>13
  const specular=rayLight(x,y-h*.73)
  const variety=habit(id)
  const shadow=near?mixInk('#192d46',col2,.39):mixInk('#1b3954',col2,.62)
  const warm=mixInk(col1,'#fff5be',.19*specular)
  const cool=mixInk(col2,'#13374c',.11+.17*(1-specular))
  const gleam=mixInk(col1,'#fffac8',.65)
  const sway=current(x,y)
  const stem=.08+.156*variety
  const n=near?32:19,dl=h/n
  const X=[x],Y=[y],tangent=[sin(tilt*.19)],normal=[cos(tilt*.19)]
  const broom=habit(id+9),period=habit(id*29)
  const impulse=(u)=>currentLoad(x,t-u*(.36+.57*h/337))
  const wind=impulse(.67)
  const curl=.36*sin(t*.83+variety*TAU)-.26*sway
  const stemLine=new Path2D()
  stemLine.moveTo(x,y)
  for(let j=1;j<=n;j++){
    const u=j/n
    const theta=tilt*(.13+1.19*u)+.129*u*sin(1.53*t-.0066*x-u*5.8)+
      u*u*(.42*curl+.23*cos(.67*t+variety*TAU-2.6*u))+
      impulse(u)*u*(.91-.17*u)+.095*u*u*sin(2.91*t+period*7.14-9*u)
    const dx=sin(theta),dy=cos(theta)
    X.push(X[j-1]+dl*dx);Y.push(Y[j-1]-dl*dy)
    tangent.push(dx);normal.push(dy)
    stemLine.lineTo(X[j],Y[j])
  }
  const scale=u=>u*n
  const along=(A,u)=>{
    const k=clamp(u*n,0,n-.00001),j=floor(k)
    return lerp(A[j],A[j+1],k-j)
  }
  // The moving shadow on the sediment is foreshortened along the light.
  const basal=width*(.32+.19*variety)
  const angle=atan2(bedY(x+31)-bedY(x-31),62)*.29
  const drop=(v)=>y+v*h*.11+3*sin(4*v)
  if(near){
    const foot=new Path2D()
    const proj=u=>{
      const p=scale(u)
      const i=min(n,floor(p))
      return [X[i]-.328*h*u,drop(u)]
    }
    foot.moveTo(x,y)
    for(let i=1;i<=n;i++)foot.lineTo(...proj(i/n))
    line('#071a3369',h*.019,foot)
    const cast=[]
    for(const a of [1,-1]){
      for(let i=0;i<=12;i++){
        const u=stem+(.99-stem)*(a===1?i/12:1-i/12)
        const [sx,sy]=proj(u)
        const w=width*positive(sin((u-stem)/(1-stem)*PI))**.64
        cast.push(sx+a*w*.66,sy+a*w*.19)
      }
    }
    shape('#0a20354d',cast)
  }
  oval('#061a31a1',x-basal*.39,y+basal*.092,basal*1.61,basal*.35,angle)
  shape(wash(y-basal*.27,y+basal*.21,col2,shadow),[x-basal*1.36,y+1,x-basal*.83,y-.19*basal,x-basal*.48,y-.24*basal,x+basal*.71,y-.21*basal,x+basal*1.18,y+.11*basal,x+basal*.83,y+.25*basal,x-basal*.46,y+.19*basal])
  oval(warm,x,y-.074*basal,basal,basal*.192,angle)
  if(near)for(let k=0;k<3;k++){
    ring(k===1?shadow+'66':light,.73,x,y-.069*basal,basal*(.47+k*.21),basal*(.1+k*.033),2.54,5.67)
  }
  line(shadow,h*.018,stemLine)
  line(cool,h*.0127,stemLine)
  const ribs=new Path2D(),subRibs=new Path2D(),silk=new Path2D(),seams=new Path2D()
  const spot=new Path2D(),edge=new Path2D()
  const root=(1-stem)/count
  const split=step(.54,.97,broom)
  for(let side=-1;side<=1;side+=2){
    const clock=2.54*t+.0068*x+side*.27
    const face=side>0?cool:warm
    const layer=mixInk(face,shadow,.48)
    const over=mixInk(face,gleam,.17+.18*specular)
    for(let i=0;i<count;i++){
      const k=(i+.52+.228*side)/count
      const u=stem+k*(1-stem)*.959
      const xx=along(X,u),yy=along(Y,u)
      const tx=along(tangent,u),ty=along(normal,u)
      // Rotation about the central axis alters the visible width and
      // reverses highlights gently, with a delay at the free edge.
      const theta=.62*sin(t*.73+1.3*period-3.32*u)+.29*cos(.04*x+t*.41+u)
      const facet=max(.27,cos(theta)*(1+.104*side*wind))
      const curve=.18*sin(clock-7*u)+.11*wind*side+.041*cos(4.19*t-21*u)
      const proportion=(1.11+.24*variety-.49*k)*pow(max(0,sin(PI*(k*(.85+.093*broom)+.111))),.61)
      const len=side*width*(.18+.88*facet)*proportion*(1+curve*.21)
      const base=h*root
      const rise=base*(1.39-.56*k)+abs(len)*(.39+.42*split+.21*curve)
      const thick=base*(1.13-.24*k)*(.72+.31*proportion)
      const finalX=xx+ty*len+tx*rise,finalY=yy+tx*len-ty*rise
      const arch=sin(PI*k)*width*(.14+.088*curve-.096*split)
      const cx=(xx+finalX)*.5+ty*arch*side
      const cy=(yy+finalY)*.5+tx*arch*side+rise*.29
      const blade=new Path2D()
      blade.moveTo(xx-tx*thick*.41,yy+ty*thick*.41)
      blade.quadraticCurveTo(cx-tx*thick*.89,cy+ty*thick*.89,finalX,finalY)
      blade.quadraticCurveTo(cx+tx*thick*.92,cy-ty*thick*.92,xx+tx*thick*.61,yy-ty*thick*.61)
      blade.closePath()
      const v=rayLight(finalX,finalY)
      const flesh=mixInk(layer,over,.34+.44*v+.16*side*sin(theta)+.08*cos(i*1.91))
      shape(flesh,blade)
      seams.moveTo(xx,yy)
      seams.quadraticCurveTo(cx-tx*thick*.42,cy+ty*thick*.42,finalX,finalY)
      ribs.moveTo(xx,yy)
      ribs.quadraticCurveTo(cx+tx*thick*.22,cy-ty*thick*.22,finalX,finalY)
      if(!near)continue
      // Two smaller orders of growth alternate on the first side branch.
      // Batched inks keep the considerable number of tips cheap to draw.
      const branches=max(3,Math.round(4+width*proportion/7))
      for(let j=0;j<branches;j++){
        const l=(j+.41)/branches
        const a=1-l
        const x0=xx*a*a+2*cx*l*a+finalX*l*l
        const y0=yy*a*a+2*cy*l*a+finalY*l*l
        const length=thick*(.33+.48*sin(PI*l)**.56)
        const tw=side*sin(clock-l*1.63-u*9+j*.11)*.071*length
        const dx=len/branches*(.87+split*.31)
        const dy=rise/branches*.33
        for(let m=-1;m<=1;m+=2){
          const x1=x0+ty*dx+tx*(length*m+dy+tw)
          const y1=y0+tx*dx-ty*(length*m+dy+tw)
          const x2=lerp(x0,x1,.54)+tx*length*.25*m
          const y2=lerp(y0,y1,.54)-ty*length*.25*m
          const p=m>0?silk:subRibs
          p.moveTo(x0,y0)
          p.quadraticCurveTo(x2,y2,x1,y1)
          if(j%2===0||h>300){
            p.moveTo(x2,y2);p.lineTo(x2+dx*ty*.39+tx*length*m*.34,y2+dx*tx*.39-ty*length*m*.34)
            p.moveTo(x2,y2);p.lineTo(x2-dx*ty*.21+tx*length*m*.27,y2-dx*tx*.21-ty*length*m*.29)
          }
          if(j%3===1){
            const r=h*(.0009+.0012*habit(j*43+i*3+id))
            spot.moveTo(x1+r,y1)
            spot.arc(x1,y1,r,0,TAU)
          }
        }
      }
      edge.moveTo(finalX,finalY)
      edge.quadraticCurveTo(cx+tx*thick*.81,cy-ty*thick*.81,xx+tx*thick*.61,yy-ty*thick*.61)
    }
  }
  line(shadow+'76',max(.41,h*.0041),seams)
  if(near){
    line(cool+'ab',max(.51,h*.0039),subRibs)
    line(gleam+alphaHex(.37+.27*specular),max(.43,h*.0026),silk)
    line(gleam+'86',max(.37,h*.00153),edge)
    shape(gleam+'b3',spot)
  }
  line(light,max(.47,h*.0024),ribs)
  line(light,max(.59,h*.0047),stemLine)
}

// Each colony keeps its pore pattern, folds and irregular rim. The
// rock holds the foot still. The wall flexes slightly in the current,
// with only the fine fringe free to bend independently.
const filters=new Map()
function filterShape(id,near,upper){
  const variety=habit(id*47+183)
  const cup=step(.47,.98,variety)
  const vase=step(.46,.09,variety)
  const basal=8+5*habit(id+53)+4*cup
  const shoulder=13+4*habit(id+82)+8*cup
  const lip=(11+8*habit(id+20))*(1+.57*cup-.39*vase)
  const depth=lip*(.19+.16*habit(id+51))
  const neck=habit(id+983)
  const bend=16*(habit(id*7)-.5)
  const phase=habit(id*753)*TAU
  const curved=6.8*(habit(id+384)-.5)
  const angle=(habit(id+113)-.5)*.39
  const axis=u=>bend*u*u+curved*sin(PI*u)
  const radius=u=>lerp(
    basal+step(0,.36,u)*(shoulder-basal)+vase*4.4*peak(u,.49,.28)-.47*vase*neck*shoulder*step(.56,.89,u),
    lip,step(.64-.22*cup,.994,u)
  )+sin(PI*u)*(1.39*sin(9.17*u+phase)+.78*cos(21*u+phase))
  const outer=(f,u)=>axis(u)+f*radius(u)*(1+.058*sin(19.3*u+phase+f)*sin(PI*u))
  const height=(f,u)=>-100*u+f*lip*angle*u*u*u+2.2*(1-u)*sin(4.1*f+phase)
  const curve=(f,u)=>[outer(f,u),height(f,u)]
  const body=[],fold=[],side=[],edge=[],neckline=[]
  for(let j=0;j<=24;j++){
    const u=j/24
    body.push(...curve(-1,u))
    fold.unshift(...curve(1,u))
    side.push(...curve(.33+.18*sin(3*u+phase),u))
    edge.push(...curve(-.72-.06*cos(8*u),u))
    neckline.unshift(...curve(-.38-.12*sin(6*u+phase),u))
  }
  const base=[basal*.69,1.8,basal*.34,.4,-basal*.16,2.4,-basal*.67,.93]
  const mask=outline([...body,...fold,...base],true)
  const shadow=outline([...side,...fold],true)
  const lit=outline([...edge,...neckline],true)
  const pores=new Path2D(),beads=new Path2D(),flutes=new Path2D(),veins=new Path2D()
  for(let j=0;j<(near?72:17);j++){
    const q=habit(j*96+id)
    const u=.037+.913*habit(j*73+id*781)
    const f=.89-1.78*q
    const [x,y]=curve(f,u)
    const s=(.25+1.43*habit(j*313+id*81)**2)*(.68+radius(u)*.023)
    const rx=s*sqrt(1-f*f)
    pores.moveTo(x+rx,y)
    pores.ellipse(x,y,rx,s*1.18,0,0,TAU)
    if(upper){
      beads.moveTo(x+rx*.94,y+s*.37)
      beads.ellipse(x,y,rx,s*1.18,0,.32,2.41)
    }
  }
  for(let i=0;i<5;i++){
    const f=i*.386-.78
    flutes.moveTo(...curve(f,0))
    for(let j=1;j<=18;j++)flutes.lineTo(...curve(f+.051*sin(j*.68+phase),j/18))
  }
  const layers=5+floor(habit(id+173)*9)
  for(let j=1;j<layers;j++){
    const u=(j+.35*habit(1199*j+id))/layers
    const [l,y]=curve(-1,u),[r,v]=curve(1,u)
    veins.moveTo(l,y)
    veins.quadraticCurveTo(axis(u)+curved*(1-u),lerp(y,v,.5)+depth*(.71+u),r,v)
  }
  const lipLine=[],inner=[],cavity=[],front=[],seeds=[]
  for(let i=0;i<=40;i++){
    const a=i*TAU/40
    const r=1+.036*sin(5*a+phase)+.024*cos(8*a+.13*id)
    const dx=lip*cos(a)*r,dy=depth*sin(a)*r+dx*angle+.51*cos(a*4+phase)
    const x=bend+dx,y=-99.5+dy
    lipLine.push(x,y)
    const f=.73+.11*neck+.035*cos(a*6+.061*id)
    inner.push(bend+dx*f,-99.5+dy*f)
    cavity.push(bend+dx*f*.87-.36,-99.13+dy*f*.78)
    if(i<20)front.push(x,y)
    if(i%2===0&&i<40)seeds.push({x:x-.056*dx,y:y-.081*dy,s:habit(i*7+id),dx:1.9*cos(a)})
  }
  return {mask,shadow,lit,veins,flutes,pores,beads,lip,basal,bend,vase,
    mouth:outline(lipLine,true),inner:outline(inner,true),deep:outline(cavity,true),front:outline(front),seeds}
}
function sponge(x,y,h,color,lip,tilt,near=false){
  const id=floor(x*10)+311
  const upper=h>96&&near
  let cell=filters.get(x)
  if(!cell){
    cell=filterShape(id,near,upper)
    filters.set(x,cell)
  }
  const {basal,bend,vase}=cell
  const h0=h*(.74+.29*habit(id*183)+.09*vase)
  const k=h0*.01,roll=tilt*.84
  const pulse=currentLoad(x,t-.39)
  const drift=.014*current(x,y-h0*.5)+.032*pulse+.0046*cos(t*1.09+.017*x)
  const xx=x+h0*sin(roll)+k*bend,yy=y-h0*cos(roll)
  const light=rayLight(xx,yy)
  const shadow=mixInk('#0c2337',color,.35)
  const shade=near?mixInk(shadow,color,.87):color
  const dim=mixInk(shadow,color,.54)
  const lit=mixInk(color,lip,(near?.11:.03)+(near?.31:.17)*light)
  if(upper&&habit(id+713)>.54){
    // The outflow carries fine suspended material. The stream starts
    // parallel to the mouth and bends with the cross current as it slows.
    const reach=h0*.57
    const mark=new Path2D()
    for(let i=0;i<16;i++){
      const u=loop(habit(id+i*31)+t*(.25+.16*habit(176*i+id)))
      const q=(.61+habit(19*i+id*13))*(.6+.37*sin(PI*u))*during(0,.17,.64,1,u)
      if(q<.07)continue
      const wave=sin(t*1.42+i)
      const x0=k*(bend+.6*cell.lip*(2*habit(i*13+id)-1)+100*drift)
      const px=x+x0*cos(roll)+h0*sin(roll)+reach*(u*sin(roll)+.47*current(xx,yy)*u*u)+u*13*wave
      const py=y+x0*sin(roll)-h0*cos(roll)-reach*u*(1.26-.26*u)
      mark.moveTo(px+q,py);mark.arc(px,py,q,0,TAU)
    }
    shape('#f6ffd4'+alphaHex(.28+.34*light),mark)
  }
  const foot=basal*k
  oval('#07182c78',x-foot*.31,y+foot*.12,foot*1.47,foot*.31,-.046)
  place(x,y,k,roll,()=>{
    c.transform(1,0,-drift,1,0,0)
    const w=max(15,cell.lip)
    shape(near?across(-w,w,lit,shade,dim):color,cell.mask)
    shape(shadow+'51',cell.shadow)
    shape(lip+(near?'27':'12'),cell.lit)
    if(near){
      line(shadow+'4e',.73,cell.veins)
      line(lip+'3e',.47,cell.flutes)
    }
    shape(near?shadow+'a7':lip+'64',cell.pores)
    if(upper)line(lip+'8f',.52,cell.beads)
    shape(mixInk(lip,lit,near?.37:.47),cell.mouth)
    shape(shadow,cell.inner)
    if(near){
      shape('#061629a7',cell.deep)
      line(lip+alphaHex(.57+.39*light),1.02,cell.front)
      if(upper){
        const fringe=new Path2D()
        for(const {x:a,y:b,dx,s} of cell.seeds){
          const q=sin(t*2.19+.31*a+s)
          const len=1.17+1.74*s
          fringe.moveTo(a,b)
          fringe.quadraticCurveTo(a+dx*.61,b-.57*len,a+dx+drift*31+.63*q,b-len+.38*q)
        }
        line(lip+'bf',.58,fringe)
      }
    }
  })
}

// Low lobes spread across the stone around some of the taller colonies.
const lobesOnRock=[]
function encrust(x,y,size,id){
  if(!lobesOnRock[id]){
    const bed=[]
    field(6+id%4,id+54237,i=>{
      const reach=rand(-1.7,1.8)
      const w=rand(.21,.79)*size
      const h=w*rand(.49,1.13)
      const a=x+reach*size,b=y+rand(-5,8)
      const side=new Path2D()
      side.moveTo(a-w,b)
      side.bezierCurveTo(a-1.14*w,b-.72*h,a-.49*w,b-h,a+.07*w,b-h)
      side.bezierCurveTo(a+.68*w,b-1.16*h,a+w,b-.54*h,a+w,b)
      side.quadraticCurveTo(a,b+.36*h,a-w,b)
      const lip=new Path2D()
      lip.moveTo(a-w,b)
      lip.bezierCurveTo(a-1.14*w,b-.72*h,a-.49*w,b-h,a+.07*w,b-h)
      lip.quadraticCurveTo(a+.27*w,b-h,a+.54*w,b-.79*h)
      const pores=new Path2D()
      for(let j=0;j<16;j++){
        const u=rand(-.9,.9)
        const cx=a+w*u,cy=b-rand(.07,.88)*h*sqrt(1-u*u)
        const r=rand(.019,.109)*w
        pores.moveTo(cx+r,cy)
        pores.ellipse(cx,cy,r,r*.74,0,0,TAU)
      }
      bed.push({a,b,w,h,side,lip,pores,variant:i%3})
    })
    lobesOnRock[id]=bed.sort((a,b)=>a.b-b.b)
  }
  const light=rayLight(x,y)
  const c0=mixInk('#b1523d','#f6a747',.16+.51*light)
  const c1=mixInk('#883c42','#e9864f',.16+.72*light)
  const c2=mixInk('#482c46','#c56844',.23+.66*light)
  const palette=[c0,c1,c2],bright='#ffcd86'+alphaHex(.56+.38*light)
  for(const {a,b,w,h,side,lip,pores,variant} of lobesOnRock[id]){
    oval('#03173199',a-w*.24,b,w*1.34,h*.28)
    shape(palette[variant],side)
    line(bright,1.14,lip)
    shape('#542444a3',pores)
  }
}
// Trace the folds of a refracted grid across the seabed. J vanishes
// where neighbouring rays cross, concentrating the light into lines.
// x and z are coordinates on the surface, before the rays bend.
const focusGrid=new Float32Array(4*129*39)
// Factor each wave into a component along the columns, with a changing
// phase, and a depth component which is fixed. Rotate once per column.
const refraction=[
  [.0312,.0083,-.78,734],
  [-.0175,.0386,.95,613],
  [.0118,-.0291,.73,669],
  [.0487,.0285,1.17,204],
  [-.0473,.018,-1.57,91]
].map(([a,b,rate,amplitude],k)=>{
  const lift=new Float64Array(39),run=new Float64Array(39)
  for(let j=0;j<39;j++){
    const angle=(j*13-136)*b+k*.69
    lift[j]=amplitude*sin(angle)
    run[j]=amplitude*cos(angle)
  }
  return {a,b,rate,lift,run,x:0,y:0}
})
function sandLight(){
  const power=during(119,131,192,211)
  if(bay.down<171||power<.003)return
  const dx=12,dz=13
  const start=dx*floor((bay.left-128)/dx)
  const gleams=Array.from({length:5},()=>new Path2D())
  const F=focusGrid
  const width=129
  for(let i=0;i<width;i++){
    const x0=start+dx*i
    if(x0<1260||x0>4435)continue
    for(let k=0;k<refraction.length;k++){
      const wave=refraction[k]
      const phase=x0*wave.a+t*wave.rate
      wave.x=cos(phase);wave.y=sin(phase)
    }
    for(let j=0;j<39;j++){
      let xx=x0,z=j*dz-136,xz=0,X=1,Z=1
      for(let k=0;k<5;k++){
        const {a,b,x,y,lift,run}=refraction[k]
        const d=x*lift[j]+y*run[j],h=x*run[j]-y*lift[j]
        xx+=a*d;z+=b*d;X+=h*a*a;Z+=h*b*b;xz+=h*a*b
      }
      const index=(j*width+i)*4
      F[index]=X*Z-xz*xz
      F[index+1]=xx
      F[index+2]=z
      F[index+3]=X+Z
    }
  }
  const offset=4*width
  for(let i=1;i<width;i++){
    const x0=start+dx*i
    if(x0<1280||x0>4435)continue
    const level=rayLight(x0,bedY(x0))
    for(let j=1;j<39;j++){
      const a=(j*width+i)*4,b=a-4,d=a-offset,e=d-4
      const v=F[a]<0,w=F[b]<0,y=F[d]<0,z=F[e]<0
      if(v===w&&w===y&&y===z)continue
      // Divide the fold using the same diagonal on both sides of a cell.
      let x1,y1,even=true
      const bright=positive(1-abs(j-15)/18)
      const light=positive(level*(.36+.64*bright)*step(7.6,1.25,abs(F[a+3])))
      const path=gleams[min(4,floor(5*light))]
      const cross=(a,b)=>{
        const f=F[a]/(F[a]-F[b])
        const x=lerp(F[a+1],F[b+1],f)
        const p=lerp(F[a+2],F[b+2],f)
        const h=contour(bed,x)+p*.32+3.81*sin(x*.037+p*.008)+6.8*noise(x*.014,p*.021)
        if(even){x1=x;y1=h}
        else {path.moveTo(x1,y1);path.lineTo(x,h)}
        even=!even
      }
      if(v!==w)cross(a,b)
      if(w!==z)cross(b,e)
      if(z!==y)cross(e,d)
      if(y!==v)cross(d,a)
    }
  }
  fade(power,()=>{
    for(let i=0;i<5;i++){
      const k=(i+1)/5
      line('#7ae6ce'+alphaHex(.077*k),7.3,gleams[i])
      line('#aef8d2'+alphaHex(.31*k),.82+k,gleams[i])
    }
  })
}
// Grains saltate along the same front which loads the fronds. Ripples
// nearest the ledge lift first and the larger grains settle sooner.
function rollingSilt(){
  if(t<123||t>173)return
  field(364,24359,j=>{
    const x0=rand(1470,2467)
    if(!onScreen(x0,328))return
    const phase=t-(x0-1640)/73-(j%2?132.36:140.84)-rand(-2.64,1.21)
    const mass=rand(.18,1)
    const interval=rand(1.13,2.92)
    const f=phase/interval
    if(f<0||f>2.08)return
    const surge=1-(1-limit(f*.51))**3
    const x=x0+surge*(164-mass*73)+17*sin(f*6.13+j)*sin(PI*surge)
    const rise=pow(1-.81*mass,2)*183*pow(abs(sin(PI*f)),1.21)*exp(-.73*f)
    const y=contour(bed,x)+9+rand(-13,38)-rise+2.43*cos(x*.057)
    const a=during(0,.18,1.51,2.07,f)
    const ink=pick(['#fdd79d','#82cfbf','#b2dbbc','#efc986'])
    const r=mass*(2.82-.54*surge)
    oval(ink+alphaHex(a*.78),x,y,r,r*.61,j+t*.91/mass)
    if(rise>5.1)oval('#031f37'+alphaHex(.41*a),x-8,contour(bed,x)+22,r+rise*.061,.98)
  })
}
