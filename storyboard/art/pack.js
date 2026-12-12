// Wind packs snow along the lee of every rise. Bellies of larger drifts
// are blue in the shade. Steep, projecting rock stays exposed for longer.
function snowCrest(p,amount,thickness,key,limitLine){
  if(amount<.003)return
  const n=p.length
  const near=[],under=new Array(n),white=new Array(n),back=[],rind=new Array(n)
  let extent=0
  for(let j=0;j<p.length;j+=2){
    const x=p[j],y=p[j+1]
    const a=max(0,j-6),b=min(j+6,p.length-2)
    const gradient=(p[b+1]-p[a+1])/max(.01,p[b]-p[a])
    const cover=step(.014+.18*noise(x/39,key),.83,amount)
    const rough=.52*noise(x/8,key)+.77*noise(x/33,key*4)
    const slope=(.66+.21*gradient)/(1+.44*gradient*gradient)
    const basin=positive(y-.5*(p[a+1]+p[b+1]))
    const flow=thickness*cover*max(.025,slope)*(.53+.72*rough)
    const height=flow+min(basin,17)*cover*.69
    const curl=cover*rough*thickness*(.16+.41*positive(gradient))
    const crown=y-height*.67
    const toe=y+height*.37+curl
    extent=max(extent,height)
    const relief=sin(x*.042+key)*1.4*cover
    const visible=limitLine?step(-1,6,limitLine[j+1]-y):1
    const top=lerp(y,crown,visible)
    const bottom=min(lerp(y,toe,visible),limitLine?.[j+1]??toe)
    near.push(x,top)
    const i=n-2-j
    under[i]=white[i]=rind[i]=x
    under[i+1]=bottom
    white[i+1]=min(bottom,top+(height*.66+relief)*visible)
    back.push(x,y-3*cover*visible)
    rind[i+1]=bottom+3.11*cover*visible
  }
  if(extent<.04)return
  const cap=[...near,...under]
  fade(step(.05,3.6,extent),()=>{
    shape('#1f436779',[...back,...rind])
    const form=shape('#729bbc',cap)
    shape('#c8e2ee',[...near,...under.map((v,i)=>i%2?lerp(v,near[near.length-i],.28):v)])
    shape('#fdfbea',[...near,...white])
    const left=p[0],right=p.at(-2)
    clip(form,()=>{
      const count=max(4,Math.floor((right-left)/8))
      const crests=[new Path2D(),new Path2D()]
      field(count,584183+key*491,j=>{
        const k=2*floor(rand(0,p.length*.5-1))
        const x=near[k],y=near[k+1]
        const w=rand(6,35)
        const thick=rand(.41,4.2)*amount
        const fleck=crests[j%3?0:1]
        fleck.moveTo(x-w*.42,y+3)
        fleck.lineTo(x+w,y+2+thick)
        fleck.lineTo(x+w*.37,y+3+thick*1.8)
      })
      shape('#e4f4f487',crests[0])
      shape('#89adce87',crests[1])
    })
  })
}

// A patch of brash ice freezes together at the back of the inlet.
// Map neighbouring edges through the same rippled surface. Erosion
// and drift can then expose exactly the seam that was there all winter.
const packCells=coolingCells(24,17,521971,.64).map(({x,y,points,key,season,phase,mass},i)=>{
  const xy=(a,b)=>{
    const sx=-45+82*a+24*cos(1.22*a+b*.89)+22*(noise(a*2.3,b*1.4)-.5)
    const sy=391+b*23+5.49*sin(.76*a+.86*b)+12*noise(a*1.73,1.81*b)
    return [sx,sy]
  }
  const [cx,cy]=xy(x,y)
  const sea=step(1234,1540,cx)
  const cape=step(1425,1582,cx)+step(490,357,cx)
  const edge=495-78*cape+7*cos(cx*.094)
  if(cy<edge||cy>748-134*sea||cx>1910||cx<89)return null
  let vertex=points.at(-1)
  const outline=[]
  for(const q of points){
    const n=max(2,Math.ceil(6*hypot(q[0]-vertex[0],q[1]-vertex[1])))
    for(let j=0;j<n;j++){
      const f=j/n
      const [x1,y1]=xy(lerp(vertex[0],q[0],f),lerp(vertex[1],q[1],f))
      const sun=.47*noise(x1/26,y1/8)+.34*noise(x1/12,y1/4)+.19*noise(x1/108,y1/46)
      const facet=step(-.24,.63,noise(x1/47,y1/15)-.16)
      const skin=.89+.126*sin(phase+2.51*noise(x1/27,317)+noise(y1/7,9)*4.7)
      outline.push([x1-cx,y1-cy,sun,facet,skin])
    }
    vertex=q
  }
  const reach=step(447,627,cy)
  const shallow=noise(cx/376,cy/135)
  const first=.018+.22*noise(cx/263,cy/122)+.091*season+.18*sea+.09*reach
  // The first open leads run away from the spouts at the cliff foot
  // and the lip. Protected lee-side pockets hold on to their ice.
  const lower=peak(cx,656+(cy-520)*1.39+43*sin(cy*.061),99)
  const inlet=step(1287,1488,cx)*(.56+.43*peak(cy,589,112))
  const exposure=lower*.53+inlet+.11*peak(cx,1070,171)
  const release=109.39-6.54*exposure+2.24*shallow+1.53*season-.61*mass
  const life=2.76+1.39*mass+1.52*noise(cx/181,cy/61)
  const iceTint=.46*shallow+.31*noise(cx/131,cy/39)+.23*mass
  return {cx,cy,outline,key,season,phase,mass,cape,reach,sea,first,release,life,iceTint}
}).filter(Boolean).sort((a,b)=>a.cy-b.cy)

// Ice locked to the shelf has a fixed outline until thaw. Store only
// that one outline. Sunlight still travels over it on every frame.
function floeSkin(cell,x,y,tilt,depth,fraction,skin,rot,breakUp,gone,pond){
  const view=1-.61*cell.cape
  const chip=.033+.16*rot+.21*breakUp+.72*gone
  const form={
    top:new Path2D(),lip:new Path2D(),shadeEdge:new Path2D(),rim:new Path2D(),
    snow:skin>.023?new Path2D():null,crown:skin>.023?new Path2D():null,
    pond:pond?new Path2D():null,brim:pond?new Path2D():null,crack:[]
  }
  let k=0
  for(const [dx,dy,sun,facet,ridge] of cell.outline){
    const v=fraction*limit(1.009-chip*(.18+sun*.79))
    const a=x+v*dx,b=y+v*(dy*view+dx*tilt)
    form.lip.lineTo(a,b+depth*(.54+.69*facet))
    form.top.lineTo(a,b)
    form.shadeEdge.lineTo(a+depth*.81,b+depth*1.41)
    if(k<8)form.rim.lineTo(a,b)
    if(k<2)form.crack.push(a,b)
    if(form.snow){
      const cover=(.33+.67*skin)*(.46*ridge+.52)*(1-.61*rot*sun)
      const u=lerp(x,a,cover),h=lerp(y,b,cover)-depth*.29
      form.snow.lineTo(u,h)
      if(k<7)form.crown.lineTo(u,h)
    }
    if(pond){
      const u=lerp(x,a,.46*sun+.16*ridge),h=lerp(y,b,.47*facet+.21*ridge)
      form.pond.lineTo(u,h)
      if(k<8)form.brim.lineTo(u,h)
    }
    k++
  }
  return form
}
function packIce(ice){
  if(ice<.002)return
  const thaw=step(99,111)
  const retreat=step(114.9,118.39)
  for(const cell of packCells){
    const {cx,cy,key,phase,mass,cape,reach,sea,first,release,life,iceTint}=cell
    if(!inLens(cx,cy,281,79))continue
    const welded=step(first,first+.24+.098*key,ice+.61*thaw)
    if(welded<.018)continue
    const rot=step(release-4,release+.63)
    const breakUp=step(release-1.77,release+1.53)
    const gone=step(release,release+life)
    const firm=1-gone
    const opacity=step(.01,.36,welded)*step(1,.84,retreat)*step(.01,.45,firm)
    if(opacity<.005)continue
    // Current grows as the layer is eaten through from below.
    const dt=positive(t-release+.96)
    const move=dt*dt/(dt+.74)
    const drift=move*(.57+.63*mass)
    const exposed=limit(breakUp+(1-welded)*.68+cape*.52)
    const pitch=.067*sin(phase+1.53*t)+.041*cos(cx*.024+t*1.14)
    const x=cx+drift*(13.1+8.1*sea+5*reach)+exposed*(8.17*sin(t*.94+phase)+6.54*cos(cy*.12-t*.38))
    const y=cy+move*(5.91*key-1.93)+exposed*(swell(x,cy)*1.24+1.28*sin(.53*t+phase))
    const tilt=exposed*pitch+move*.041*(key-.5)
    // The surface pits and thins well before a block comes adrift.
    const skin=step(.26+.17*key,.71,welded)*(1-.73*rot)*(1-.96*gone)
    const raised=step(.16,.79,welded)*firm
    const depth=(.39+1.81*mass+1.14*reach)*raised*(1-.31*rot)*(1-.51*cape)
    const fraction=(.59*welded+.41*sqrt(welded))*(1-.32*cape)*(1-.44*gone)
    const col=mixInk('#608fb1','#d5f1f1',.39*iceTint+.13*reach+.51*skin+.14*breakUp)
    const shade=mixInk('#325477','#87b7cc',.53*mass+.34*skin)
    const cap=mixInk('#c2e0e7','#fcfae8',.61*iceTint+.23*skin+.16*key)
    const hollow=step(.71,.19,iceTint)*rot*(1-breakUp)
    const locked=!exposed&&!rot&&welded===1
    let form=locked&&cell.fixed
    if(!form){
      form=floeSkin(cell,x,y,tilt,depth,fraction,skin,rot,breakUp,gone,hollow>.01)
      if(locked)cell.fixed=form
    }
    const {top,lip,shadeEdge,snow,crown,rim,pond,brim}=form
    fade(opacity,()=>{
      const penumbra=.18*(exposed+.24*raised)
      if(penumbra>.01)shape('#123357'+alphaHex(penumbra),shadeEdge)
      shape(shade,lip)
      const q=shape(col,top)
      if(skin>.023){
        shape(cap+alphaHex(.91*skin),snow)
        line('#fffde8'+alphaHex(.81*skin),1.04,crown)
      }
      // Small melt ponds pool on low ice, draining when a seam opens.
      if(pond)clip(q,()=>{
        shape('#5facc6'+alphaHex(.77*hollow),pond)
        line('#edfdf6'+alphaHex(.74*hollow),.85,brim)
      })
      const glint=.39+.29*cos(phase+2.1*t)+.21*raised
      line('#f5ffff'+alphaHex(.52*raised+.31*glint),.43+glint,rim)
      if(key>.74&&skin>.023){
        const aa=step(96.5+phase,103+phase)*skin
        const [u,v,r,h]=form.crack
        const crack=[u,v,r,h,.61*x+.39*r+3,.62*y+.38*h+.41,x-2,y+.53]
        line('#467e9d'+alphaHex(.61*aa),.87,crack)
        line('#fffbe9'+alphaHex(.85*aa),.61,crack.map((u,j)=>j%2?u+.91:u))
      }
    })
  }
}
