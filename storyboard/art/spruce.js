// A flush of growth advances the leader. Whorls are laid down at
// permanent heights on the stem. Their limbs extend outwards, bend
// under their own weight and eventually lose their oldest needles.
const spruceForms=new Map()
const spruceCrests=new Map()
const growingSpruces=new Map()
function spruceForm(id,remote){
  const key=remote?1000+id%37:id
  if(spruceForms.has(key))return spruceForms.get(key)
  const dice=mulberry32(31381+key*34691)
  const width=.77+dice()*.37
  const whorls=remote?12:17+floor(dice()*4)
  const bend=dice()*2-1
  const slender=dice()*.39+.84
  const whorl=[]
  for(let k=0;k<whorls;k++){
    const fraction=(k+.26+dice()*.29)/whorls
    const level=5+91*fraction
    const flank=width*(30-24.13*fraction)*(.76+.52*dice())
    const lift=.16+.14*dice()
    const stem=2.21+1.25*dice()
    const pair=[]
    for(let side of [-1,1]){
      // Alternate the direction that faces us. A foreshortened branch
      // has its own raised shoulder and casts a shadow below the next.
      const near=(k%2?1:-1)===side
      const spread=flank*(near?.94:.64+.26*dice())
      const weight=.29+.28*dice()
      const anchor=level+(side===1?0:dice()*3.61-1.47)
      const reach=.68+2*dice()
      const cut=level<(13+dice()*17)?24+dice()*37:137
      const pinnae=[]
      const n=remote?4:6+floor(dice()*3)
      for(let j=0;j<n;j++){
        const position=(j+.21+.37*dice())/n
        pinnae.push({position,light:dice(),over:.1+.18*dice(),
          raise:dice()*.8+.58,size:(.69+.62*dice())*(1-.53*position)*(1-.43*fraction),
          length:4.1+3.91*dice(),hook:dice()*.81+.09})
      }
      pair.push({anchor,near,side,spread,weight,cut,reach,pinnae})
    }
    whorl.push({stem,lift,pair})
  }
  const form={whorl,slender,bend}
  spruceForms.set(key,form)
  return form
}
function spruceLeader(time,id){
  const u=limit(time)
  // Root establishment, rapid extension, then a shorter last flush.
  return 100*extension(u+u*u*(1-u),id,14+id%4)
}
function spruceWave(world,y,h,id){
  const a=breeze(world,y-h*.42,.21)
  const b=breeze(world,y-h,.03)
  return {low:a,high:b,ripple:sin(t*2.14+id)}
}
function spruceSpine(p,form,wind){
  const k=p*.01
  const crook=form.bend*(.019*p+1.29*sin(.081*p)*k)
  return crook+k*k*(4.4*wind.high+1.6*wind.low+.21*wind.ripple)
}
// Points along a partially grown limb are measured from the point of
// insertion. New lateral shoots grow from a bud only when the branch
// tip has actually passed it.
function spruceBud(b,level){
  const age=level-b.anchor
  if(age<=0)return null
  const drop=step(b.cut,b.cut+26,age)
  const extension=1-exp(-age/b.spread*.69)
  const len=b.spread*extension
  return {age,len,drop,weight:b.weight*step(1,42,age)}
}
function closeSpruce(form,id,age,level,world,y,h,col,lit){
  const small=h<218
  const cut=(600+bay.left-600/bay.zoom-world)*100/h
  const edgeLean=.037*cos(1.82*id)
  const detail=(h>297&&id!==13&&id!==8&&id!==24)
  const wind=spruceWave(world,y,h,id)
  const lean=p=>spruceSpine(p,form,wind)
  const base=lerp(.097,1.52,step(-.06,.94,age))*form.slender
  const bark=mixInk('#52322e',col,.56)
  const sideLight=mixInk('#c28951',lit,.62)
  const soil=mixInk('#231c39',col,.31)
  const twig=new Path2D(),rind=new Path2D()
  const wood=[],back=[]
  const width=p=>max(.07,base*(1-p*.0091)*(.34+.66*step(0,19,level-p)))
  // The cambium adds girth to old wood. Bark scarring stays still.
  for(let p=0;p<=level+1.99;p+=2){
    const height=min(p,level),w=width(height),x=lean(height)
    wood.push(x-w,-height)
    back.unshift(x+w,-height)
    if(p+3<level&&p%4===0){
      rind.moveTo(x-w*.67,-height)
      rind.lineTo(lean(p+2.84)-width(p+2.84)*.63,-height-2.84)
    }
  }
  if(base>.26){
    const a=base
    shape(soil,[-a,1,-4.7*a,1,-1.89*a,-1.3*a,-a,-6*a,a,-7*a,1.7*a,-2*a,4*a,.61*a])
    line(sideLight,.22*a,[-3.15*a,.31*a,-1.34*a,-1.79*a,-a,-7*a])
  }
  shape(bark,[...wood,...back])
  line(sideLight+'b3',width(0)*.42,rind)
  const dark=mixInk(col,'#10182c',.35)
  const middle=mixInk(col,lit,.21)
  const tip=mixInk(lit,'#edc56e',.27)
  const tone=[dark,col,middle,mixInk(col,lit,.59),lit,tip]
  const paths=tone.map(()=>new Path2D())
  const sun=paths[4],shadow=paths[0]
  for(let i=0;i<form.whorl.length;i++){
    const {pair,lift,stem}=form.whorl[i]
    for(const b of pair){
      const {anchor:p,side:d,near,spread,pinnae}=b
      const bud=spruceBud(b,level)
      if(!bud)continue
      const {age:duration,len,weight,drop}=bud
      const anchor=lean(p)
      if(anchor+p*edgeLean+max(0,d*len)+14<cut)continue
      const k=p*.01
      const breeze=lerp(wind.low,wind.high,k)+.036*sin(t*1.91-id-i*.48)
      const flex=breeze*d+.066*sin(t*2.27+i*d+.64*id)
      const startAngle=-lift-.18*step(17,0,duration)+flex*.35+.119*(b.reach-1.38)
      const cross=l=>startAngle*l+weight*l*(1.07+.019*l)-.091*l*step(.64,1,l/spread)
      const endpoint=anchor+d*len
      const top=-p+cross(len)
      const point=anchor+d*len*.5
      const mid=-p+cross(len*.51)
      const cover=step(.13,6.31,duration)*(1-drop)
      // Light starved lower boughs leave short broken stubs.
      const remaining=len*(1-.83*drop*drop)
      const stub=anchor+d*remaining
      twig.moveTo(anchor,-p)
      twig.quadraticCurveTo(anchor+d*remaining*.51,-p+(startAngle+weight*.59)*remaining*.47,stub,-p+cross(remaining))
      if(cover<.003)continue
      const body=paths[near?1:0]
      const w=cover*stem*(.92-.27*k)
      body.moveTo(anchor,-p-w*.38)
      body.quadraticCurveTo(point,mid-w,endpoint,top-.13)
      body.lineTo(endpoint,top+w*.41)
      body.quadraticCurveTo(point,mid+w*1.83,anchor,-p+w*.9)
      body.closePath()
      const drape=positive(weight*2.74-.12)
      const growth=cover*(.46+.54*step(2,14,duration))
      for(let j=0;j<pinnae.length;j++){
        const a=pinnae[j]
        const l=spread*a.position
        if(l>len)break
        const grown=step(0,2.93,len-l)
        const size=growth*grown*a.size
        const length=size*a.length
        if(length<.022)continue
        const x=anchor+d*l,v=-p+cross(l)
        const roll=sin(t*2.28-.12*l+j*.53+i*2.17)
        const down=length*(.54+.88*drape)+length*(d*.38*breeze+.051*roll)
        const drift=d*length*(.96+a.over-.11*drape)+breeze*length*.44
        const up=length*a.raise*(.22+.42*(1-drape))
        const curl=length*.51*a.hook
        const edge=near?a.light>.71?3:2:1
        const hi=paths[clamp(edge+(d===-1&&a.light>.32?1:0)+(a.light>.93?1:0),1,5)]
        const base=paths[near?1:0]
        // Needle sprays hang like small fans on a shared flexible rachis.
        if(small){
          base.moveTo(x,v-.31*up)
          base.lineTo(x+drift,v+.57*down-curl)
          base.lineTo(x+.84*drift,v+.89*down)
          base.lineTo(x+.49*drift,v+.66*down)
          base.lineTo(x+.21*drift,v+down+.22*length)
          base.lineTo(x-.11*drift,v+.45*down)
          base.closePath()
          hi.moveTo(x-.13*drift,v-.22*up)
          hi.lineTo(x+.67*drift,v-up)
          hi.lineTo(x+.47*drift,v-.28*up)
          hi.lineTo(x+.98*drift,v+.24*down-curl)
          hi.lineTo(x+.22*drift,v+.34*down)
          hi.closePath()
          continue
        }
        base.moveTo(x,v-.31*up)
        base.lineTo(x+drift,v+down*.57-curl)
        base.lineTo(x+drift*.86,v+down*.78)
        base.lineTo(x+drift*.78,v+down*.52)
        base.lineTo(x+drift*.71,v+down*.92)
        base.lineTo(x+.62*drift,v+.65*down)
        base.lineTo(x+.51*drift,v+down+.29*length)
        base.lineTo(x+.24*drift,v+.64*down)
        base.lineTo(x-.11*drift,v+down+.18*length)
        base.lineTo(x-.17*drift,v+down*.41)
        base.closePath()
        hi.moveTo(x-.13*drift,v-.22*up)
        hi.lineTo(x+.57*drift,v-up)
        hi.lineTo(x+.42*drift,v-.28*up)
        hi.lineTo(x+.81*drift,v-.7*up)
        hi.lineTo(x+.69*drift,v-.13*up)
        hi.lineTo(x+.98*drift,v+.24*down-curl)
        hi.lineTo(x+.62*drift,v+.16*down)
        hi.lineTo(x+.93*drift,v+.43*down)
        hi.lineTo(x+.19*drift,v+.24*down)
        hi.closePath()
        if(detail&&a.light<.46){
          // The youngest rows sweep up toward the sun, while older
          // growth hangs down in long, interrupted sprays.
          const needles=paths[a.light>.77?3:near?2:1]
          for(let k=0;k<3;k++){
            const u=k*.303+.07
            const ax=x+drift*u,ay=v+.38*down*u-up*.26
            const span=(.49+.23*roll)*(1-.53*u)
            const spread=span*drift,drop=(.43+span)*down*.67
            const slant=drop*(.41+.71*weight)
            needles.moveTo(ax,ay)
            needles.lineTo(ax+.41*spread,ay+slant)
            needles.lineTo(ax+.16*spread,ay+.42*slant)
            needles.lineTo(ax+.24*spread,ay+drop)
            needles.lineTo(ax-.026*spread,ay+.4*drop)
            needles.lineTo(ax-.05*spread,ay+drop*.84)
            needles.lineTo(ax-.09*spread,ay+.17*drop)
            needles.closePath()
          }
        }
        if(near&&a.light>.44){
          const band=paths[edge]
          band.moveTo(x+.11*drift,v)
          band.lineTo(x+.53*drift,v+.67*down)
          band.lineTo(x+.25*drift,v+.39*down)
          band.lineTo(x+.16*drift,v+down*.77)
          band.closePath()
        }
      }
      // Each terminal is fresh until another flush overtakes it.
      const shoot=min(2.39,bud.age*.43)*(1-.78*drop)
      const bright=paths[d<0?3:2]
      bright.moveTo(endpoint-.51*d*shoot,top+.17*shoot)
      bright.lineTo(endpoint+d*.43*shoot,top-shoot*.72)
      bright.lineTo(endpoint+d*.31*shoot,top-.23*shoot)
      bright.lineTo(endpoint+d*.72*shoot,top-shoot*.31)
      bright.lineTo(endpoint+d*.51*shoot,top+.32*shoot)
      bright.lineTo(endpoint,top+.29*shoot)
      bright.closePath()
    }
  }
  line(soil,.32*step(0,7,level),twig)
  // Fine juvenile growth surrounds the terminal bud. It remains thin
  // while last year's branches widen and start to shade each other.
  for(let i=max(0,floor((level-13)/.71));i<level/.71;i++){
    const p=i*.71
    const len=1.92*step(0,2.7,level-p)*step(13,7,level-p)
    const d=sin(p*5.03)*len
    const path=d<0?sun:shadow
    const x=lean(p)
    path.moveTo(x,-p-.28)
    path.lineTo(x+d*1.3,-p-len*.77)
    path.lineTo(x+.54*d,-p+.37)
    path.lineTo(x,-p+.41)
    path.closePath()
  }
  for(let j=0;j<paths.length;j++)shape(tone[j],paths[j])
}

// Distant trees keep the same hierarchy with smaller branch fans.
// Cache the completed twig paths, never a scaled rendering of the tree.
function distantSpruce(form,level,id){
  const key=id%37
  if(level>=100&&spruceCrests.has(key))return spruceCrests.get(key)
  // One entry per form. A younger outline is reusable only at the
  // exact same leader height. There is no frame or age quantization.
  const active=growingSpruces.get(key)
  if(active?.level===level)return active
  const tree=new Path2D(),sun=new Path2D(),snow=new Path2D()
  const girth=.41+level*.011
  tree.moveTo(-girth,0);tree.lineTo(-.37,-level);tree.lineTo(.37,-level);tree.lineTo(girth,0);tree.closePath()
  for(const {pair} of form.whorl)for(const b of pair){
    const bud=spruceBud(b,level)
    if(!bud)continue
    const {len,weight,age,drop}=bud
    const d=b.side,x=len*d
    const y=-b.anchor
    const shift=(weight*1.36-.26)*len
    const h=7.31*step(.2,7.21,age)*(1-drop*.83)
    const u=x>0?1:0
    const origin=y-h*.72
    const peak=y+shift-.41*h
    // Keep subpixel needles visible as the first few shoots emerge.
    tree.moveTo(0,origin)
    tree.lineTo(x*.32,y-h*.66)
    tree.lineTo(x*.78,peak-.31*h)
    tree.lineTo(x,peak)
    tree.lineTo(x*1.04,y+shift+.53*h)
    for(let j=3;j>=0;j--){
      const v=j*.224,q=y+v*shift
      tree.lineTo(x*(v+.17),q+h*(.74+.44*b.pinnae[j].light))
      tree.lineTo(x*v,q+h*.44)
    }
    tree.closePath()
    if(!u){
      sun.moveTo(0,origin)
      sun.lineTo(x,peak)
      sun.lineTo(x*.44,y+.21*h)
      sun.closePath()
    }
    for(let j=0;j<3;j++){
      const v=j*.31
      const light=b.pinnae[j].light
      if(light<.28)continue
      const k=v+.16*light+.16
      snow.moveTo(x*v,origin+(peak-origin)*v-.23*h*light)
      snow.lineTo(x*k,origin+(peak-origin)*k)
    }
  }
  const paths={tree,sun,snow,level}
  if(level>=100)spruceCrests.set(key,paths)
  else growingSpruces.set(key,paths)
  return paths
}
function spruce(x,y,h,col,lit,id,frost,remote=false,age=1){
  if(age<=0||h<.31)return
  const family=remote?id%37:id
  const level=age>=.9999999?100:spruceLeader(age,family)
  const form=spruceForm(id,remote||h<78)
  const air=breeze(remote?port+x/.29:x,y-h,.17)
  const lean=.037*cos(1.82*id)+(remote?.057*air:0)
  // This is the size of the mature tree, fixed from the seedling on.
  const scale=h/100
  place(x,y,scale,lean,()=>{
    if(remote||h<78){
      const m=distantSpruce(form,level,id)
      shape(col,m.tree)
      shape(lit,m.sun)
      if(frost>.01)line('#f1e9d8'+alphaHex(.54*frost),1.16,m.snow)
    }else closeSpruce(form,id,age,level,x,y,h,col,lit)
  })
}
