// An individual shallow-water head. Its mineral layers are laid down
// successively. Lower layers do not stretch when new ones grow over them.
// The geometry of each buried layer is permanent. Cache the paths, but
// light them from the current sky and clip to today's tide at draw time.
const fossilLayers=poolRocks.map(()=>({bands:[]}))
// Seed each detail once in material coordinates. Everything that
// changes (temperature, height, incident light and current) stays live.
function shoreDetails(id,hero,count){
  const grains=[],sparks=[],foam=[],spray=[],reflections=[],drips=[]
  field(hero?128:32,4127+id*219,()=>{
    grains.push({f:rand(-1,1),r:rand(.25,hero?2.23:1.79),colour:floor(5*rand()),
      y:rand(.5,15),angle:rand(-.77,.8)})
  })
  field(hero?22:8,882+id*347,j=>{
    const f=rand(-.79,.79)
    sparks.push({f,i:clamp(floor((f+1)*.5*count),0,count-1),phase:rand(),speed:rand(.14,.41),
      size:rand(.42,hero?3.09:1.83),dy:rand(-.5,5)})
  })
  field(hero?171:53,id*344+9313,j=>{
    const f=rand()
    foam.push({f,bias:.057*step(0,.091,min(f,1-f)),speed:rand(.84,1.91),pace:rand(.38,1.32),
      phase:rand(),size:rand(.39,1.18),fall:rand(-2.8,4)})
  })
  field(hero?408:127,32481+id*3547,j=>{
    const nozzle=clamp(floor(rand(0,13.25)),0,12)
    const phase=rand(),period=1/rand(.81,1.168)
    const out=(nozzle-6)/6
    const {x,y}=shoalSurf.nozzles[id][nozzle]
    spray.push({nozzle,x:x+rand(-11,12),y:y+rand(-2.5,2.3),delay:phase*period,
      period,kick:rand(.3,1.32)*129,vx:rand(-54,48)+out*62,radius:rand(.51,1.73)})
  })
  field(hero?79:26,36921+id*1123,j=>{
    const u=rand(-.81,.87),d=rand()**1.64
    reflections.push({u,d,reach:sqrt(1-u*u),w:rand(2,18),opacity:rand(.26,.71)*(1-d),h:rand(.36,1.83)})
  })
  field(hero?73:19,id*193+76,()=>{
    drips.push({i:floor(rand(0,count)),phase:rand(),speed:rand(.3,.94),
      bias:rand(1,3),size:rand(.45,2.4),length:rand(.18,.87)})
  })
  return {grains,sparks,foam,spray,reflections,drips}
}
function sediments(id,x,y,w,h,dome){
  const hero=id===7
  const fans=[],benches=[],faults=[]
  field(hero?78:14,id*1749+412,k=>{
    const f=rand(-1,.95),length=rand(.014,.327),z=rand(.07,1.1)
    const e=f+length*.57,xx=x+e*w,yy=dome(e,z)
    const p=[x+w*f,dome(f,z),xx,yy-rand(.17,2.3),x+(f+length)*w,dome(f+length,z),xx,yy+rand(.17,1.9)]
    fans.push({z,path:outline(p,true)})
  })
  field(hero?47:14,6783*id+314,j=>{
    const f=rand(-.97,.95),x0=x+w*f
    const z=rand(.08,.96),depth=h*.086
    const p=dome(f,z),width=rand(.029,.23)
    const xx=x0+w*width,yy=dome(f+width,z)
    const strength=rand(.09,.37)
    const path=outline([x0,p-1,xx,yy,xx-w*width*.5,yy+depth,x0-w*width*.43,p+depth*rand(.45,1.58)],true)
    benches.push({z,strength,path})
  })
  field(hero?11:3,71601+id,j=>{
    const f=rand(-.83,.84),depth=rand(.21,.81)
    const xx=x+f*w,yy=dome(f,depth)
    const width=rand(1,5.43)
    const dx=rand(-10,8)
    const p=[xx,yy,xx+dx*.64-width*.43,yy+6,xx+dx-width,yy+8,xx+dx*.78-width*.66,yy+13,xx+dx-3,yy+34,xx+dx+.16,yy+9]
    faults.push({depth,path:outline(p,true),rim:outline(p.slice(0,10))})
  })
  return {fans,benches,faults}
}
function reefStone(x,y,w,h,when,id,lobes,open,living,snow){
  const {shadow,stone,hill}=bay
  const rock=mounds[id],hero=id===7
  const mat=[.14,.49,.4,.079,.29,.6,.79,1,.32,.62,.58,.13,.28,.72,.19,.53,.26,.35][id]
  const weathering=.25+.75*noise(31,id)
  const tilt=(noise(id,69)-.5)*1.61
  const a=step(when-7,when+12)*(.22+.78*mat)
  const green=a*(1-.76*step(76,96))
  const erosion=1-.15*step(85,113)
  const growth=step(when,when+(hero?34:27))*erosion
  const ox=step(58+(x-880)*.023,74+(x-894)*.016)
  const shade=mixInk(stone,'#ae6037',(.36*ox+.38*growth)*(.32+.68*mat))
  const light=mixInk(hill,'#edbd7b',(.42*a+.33*ox)*(.52+.48*mat))
  const seam=mixInk(shadow,'#734339',.58*a)
  const outer=mixInk(mixInk(stone,'#398269',green),'#87806b',step(86,105))
  const top=mixInk(mixInk(hill,'#bac960',green),'#77ce88',.52*noise(id,9)*a)
  const dark=mixInk(shadow,'#155960',.71*green)
  const level=(id===0?.43:.191)+.11*a+(.38+.35*mat)*growth
  const {height,lift,trail,sample,froth,station,atStation}=shoalSurf
  const sun=poolSun()
  function dome(f,g){
    const pos=abs(f)
    const k=pos*pos
    const core=Math.pow(max(0,1-k*(k+.52*(1-k)*habit(731*id))),.54+.41*habit(831*id+5))
    const saddle=lobes*peak(f,(hero?-.25:.45*cos(id*4))+.08*g,.095+.21*noise(49,id))
    const ledge=(noise(id*19+f*2.7,1.42)-.5)*.77+.38*tilt*f
    const tiltBed=(hero?.19:-.31+.63*habit(297*id+11))*f
    const cuts=(hero?.22:.12)*peak(f,.63-.14*g,.109+.03*g)
    const rise=.17*peak(f,-.68+.036*g,.18+.09*g)*mat
    const fall=.89-saddle*.79+tiltBed-cuts+rise+(.114*sin(id+2.94*f+.61*g))+ledge*(1-.51*mat)
    const grain=noise(f*6+id*33,g*.48)*4.7+noise(16*f,g*1.7+id)*2.6+
      .98*sin(21*f+2*g+id*1.61)+.8*sin(39*f-g*.55)
    return y-1.3+grain*(1-.61*mat*weathering)-h*(g*fall*core+(.014+.056*mat)*sin(6*f+id)*core)
  }
  const count=hero?110:46
  function arc(g){
    const result=[]
    for(let i=0;i<=count;i++){
      const f=2*i/count-1
      result.push(x+w*f,dome(f,g))
    }
    return result
  }
  // Intersect the approaching free surface with the front half of the
  // head. Read just outside the wall because cells inside are dry.
  // Run-up increases with vertical velocity and then drains by gravity.
  const fossil=fossilLayers[id]
  const {fans,benches,faults}=fossil.deposits??=sediments(id,x,y,w,h,dome)
  const details=fossil.details??=shoreDetails(id,hero,count)
  if(fossil.level!==level){
    fossil.level=level
    fossil.arc=arc(level)
    fossil.edge=outline(fossil.arc)
  }
  if(living>0&&details.level!==level){
    details.level=level
    const grit=details.grit=Array.from({length:hero?6:5},()=>new Path2D())
    for(let j=0;j<details.grains.length;j++){
      const {f,r,colour,angle,y}=details.grains[j]
      const gx=x+f*w,gy=dome(f,level)+y
      spot(grit[colour],gx,gy,r,r*.62,angle)
      if(hero&&j%3===0)spot(grit[5],gx-1,gy-.67,r*.37)
    }
    for(const pt of details.sparks)pt.level=dome(pt.f,level)+pt.dy
  }
  const crest=fossil.arc,wet=[],margin=[],topWet=[],foam=[]
  let maxRun=0
  if(!fossil.shore)fossil.shore=Array.from({length:count+1},(_,i)=>{
    const f=2*i/count-1,xx=x+w*f
    const cross=f*w/rock.a
    const ell=sqrt(max(0,1-cross*cross))
    const z=rock.y+rock.b*ell
    return {f,xx,z,inlet:station(xx,z+4.1),face:station(xx,z+3.4),
      bubbles:station(xx,z+4.3),next:station(xx,z+7),still:y+6.23-8.6*f*f+1.53*sin(f*7+id),
      grain:1.3*noise(f*19,id*7)+.44*sin(f*16),factor:.52+.64*noise(f*9,id)}
  })
  for(let i=0;i<=count;i++){
    const {f,xx,z,still,grain,factor,inlet,face,bubbles,next}=fossil.shore[i]
    const water=open?atStation(height,inlet):0
    const spray=open?atStation(trail,face):0
    const air=open?atStation(froth,bubbles):0
    const slope=open?atStation(lift,face):0
    const draw=open?.64*water+.36*atStation(height,next):0
    const surge=positive(draw)*(.36+.84*air)+positive(slope)*.061
    const reach=3.44+2.11*spray
    const spill=min(max(reach-draw-surge,0),23)
    maxRun=max(maxRun,air)
    const wobble=1.13*sin(f*5.54+1.8*t)+.92*cos(11.76*f+t*2.93+id)+.29*sin(39*f+t*4.7)
    const surf=z+1.8-draw-surge+wobble-.83*sin(t*1.58+.017*xx)
    const base=lerp(still,surf,open)
    const contact=max(crest[2*i+1]+.02,base)
    const dark=base-open*spill*factor-.97*grain
    margin.push(xx,contact)
    wet.push(xx,dark)
    foam.push(air*step(-1.5,5,base-crest[2*i+1]))
    topWet.push(base-crest[2*i+1])
  }
  const submerged=reversePoints(margin)
  if(open>.01)fade(open,()=>{
    // Interrupted mirror image of the bands and the shaded side of the rock.
    // All these strokes live on the surface and bend with the moving water.
    const bottom=y+2.3
    const rx=w*(.8+.17*growth)
    glow(x+rx*.23,bottom,rx*1.61,rock.b*1.98+5,'#0a2837',.71-.62*step(3.6,8,bay.zoom))
    const factor=step(0,.28,level)*(1-.962*step(2.84,8,bay.zoom))
    const bankLight=mixInk(seam,top,.33)
    for(let j=0;j<details.reflections.length;j++){
      const r=details.reflections[j]
      const xx=x+rx*r.u+cos(t*2.1+j)*4.7+14*r.d
      const zz=rock.y+rock.b*r.reach+r.d*(8+38*growth)
      const wave=sample(height,xx,zz+4)
      const slope=sample(height,xx+6,zz+4)-sample(height,xx-6,zz+4)
      const yy=zz+3-wave+r.d*2.6*sin(t*2+id+r.d*51)
      const w=r.w*(.81+.32*cos(t*1.5+j))
      const col=j%4===0?outer:j%3?shadow:bankLight
      oval(col+alphaHex(r.opacity*factor),xx,yy,w,r.h,-.011*clamp(slope,-8,8))
    }
  })
  const cut=[...crest,...submerged]
  const base=shape(wash(y-h,y+9,shade,mixInk(seam,shade,.51),dark),cut)
  clip(base,()=>{
    if(id===0){
      field(13,46184,j=>{
        const q=rand(-1,1),a=x+q*w,b=dome(q,level)
        shape((j%2?stone:shadow)+'87',[a-16,b+18,a,b-4,a+27,b+4,a+9,b+11,a+17,b+33])
        line(light+'8f',.91,[a-16,b+18,a,b-4,a+27,b+4])
      })
    }
    if(a>.001)fade(a*(.39+.61*mat),()=>{
      let k=.021
      for(let j=0;j<22;j++){
        k+=.019+.023*(1-mat)+noise(id,j)*.048
        if(k>level+.043)break
        let layer=fossil.bands[j]
        if(!layer){
          const band=arc(k)
          layer=fossil.bands[j]={edge:outline(band),
            crest:j%3===0?outline(band.map((v,i)=>i%2?v-2:v)):null}
        }
        const thickness=.54+h*.046*noise(j,id*2)
        const col=j%4===2?seam:j%3===1?shade:mixInk(light,shade,.11+.44*noise(j,id))
        fade(step(k-.042,k+.027,level),()=>{
          line(col+'c7',thickness,layer.edge)
          if(layer.crest)line('#f6cb869c',.53,layer.crest)
        })
      }
      // Individual sediment fans. Where one lamina ended at a notch, the
      // next layer can meet it on the opposite side of the fissure.
      for(let k=0;k<fans.length;k++){
        const {z,path}=fans[k]
        if(z>level+.1)continue
        const pigment=k%4===0?light:k%3===0?outer:seam
        shape(pigment+alphaHex(.77*step(z-.1,z,level)),path)
      }
    })
    // Low points trap iron-rich sediment. Rounded shoulders above the water
    // break into little benches where an older crust is newly exposed.
    const lightSide=step(48,70)*step(93,79)
    if(a>.01)fade(a,()=>{
      for(let j=0;j<benches.length;j++){
        const {z,strength,path}=benches[j]
        if(z>level+.12)continue
        const col=j%5===0?'#712c23':j%3===1?'#de7541':j%2?shadow:hill
        shape(col+alphaHex(strength*step(z-.12,z,level)),path)
      }
      const glowSide=across(x-w,x+w,'#ffcc7855','#ffc77200','#122f443b','#07243d8e')
      box(glowSide,x-w,y-h*1.35,w*2,h*2)
      if(lightSide>0)glow(sun.center-6,y-h*.76,w*.68,h*1.2,'#ffe887',.56*lightSide*sun.clarity)
      if(sun.clarity>.01) {
        const portion=sun.clarity*peak(x,sun.center,w+156)
        const cut=across(sun.center-184,sun.center+113,'#75425600','#faca7561','#75425600')
        fade(portion,()=>box(cut,x-w,y-h*1.38,w*2,h*1.48))
      }
    })
    // A shallow green lip and its own occlusion shadow sit on the top layer.
    line(seam+'a9',h*(.19+.105*a)+3,fossil.edge)
    line(outer,h*(.14+.054*a)+1.03,fossil.edge)
    line(mixInk(outer,top,a),h*(.036+.046*mat)+1,fossil.edge)
    line('#ffe8a3'+alphaHex(.65*a),1.19,fossil.edge)
    if(living>0){
      const palette=['#efd58c','#cde47f','#18394a','#5fb578',light]
      const strength=alphaHex(.66*living)
      for(let j=0;j<5;j++)shape(palette[j]+strength,details.grit[j])
      if(hero)shape('#fff2a8'+alphaHex(.59*living),details.grit[5])
    }
    // A fissure cuts across and partially occludes the bands below.
    for(const {depth,path,rim} of faults){
      const v=step(depth-.11,depth+.13,level)
      if(v<.01)continue
      shape(shadow+alphaHex(.59*v),path)
      line(light+alphaHex(.76*v),.64,rim)
    }
    box(across(x-w,x+w,'#ffd07d98','#fff0a309',shadow+'38',shadow+'d1'),x-w,y-h*1.4,2*w,h*1.77)
    if(open>.001)fade(open,()=>{
      shape('#10213775',[...wet,x+w,y+24,x-w,y+24])
      // Thin drain lines move down grooves. Recently wet stone has a
      // narrow glint at the boundary with the dry face.
      for(let j=0;j<details.drips.length;j++){
        const {i,phase,speed,bias,size,length}=details.drips[j]
        const h=margin[2*i+1]-wet[2*i+1]
        if(h<=1)continue
        const u=loop(phase+t*speed)
        const yy=wet[2*i+1]-bias+h*u*u
        const col=j%4?'#113745':'#b5ecda'
        const alpha=step(1,9,h)*sin(u*PI)
        if(alpha>.019)line(col+alphaHex(.57*alpha),size,[wet[2*i],yy,wet[2*i]+sin(i*2+u),yy+h*length])
      }
      line('#1429448e',4.5+2*maxRun,margin)
      line('#65e4de7d',1.84,margin)
    })
  })
  if(snow>.002)snowCrest(crest,snow,16+.13*h,id+73,margin)
  if(open>.01)fade(open,()=>{
    fade(1-.79*step(5,11,bay.zoom),()=>swashLines(details.foam,count,margin,foam,topWet))
    if(maxRun>.015||hero&&living>.01)fade(step(12,4,bay.zoom),()=>rockSpray(id,details.spray))
  })
  if(green>0&&living>0)fade(green*living,()=>{
    // Gas collecting along the wet perimeter. Keep only a few bubbles
    // above the crown so the silhouette remains readable.
    for(let j=0;j<details.sparks.length;j++){
      const {f,i,phase,speed,size,level}=details.sparks[j]
      const gx=x+w*f
      const k=loop(phase+t*speed)
      const r=size*sqrt(step(0,.91,k))
      const s=r*step(1,.92,k)
      const gy=j%4===0?margin[2*i+1]-.22*s:level
      const p=gx+sin(t*4+j)*s*.24
      const seen=step(1.5,13,topWet[i])
      if(seen<.006)continue
      const rr=s*seen
      oval('#ffce6561',p,gy-rr*.41,rr,rr*.79)
      ring('#fcffd4'+alphaHex(.96*seen),.54,p,gy-rr*.6,rr,rr*.86)
      oval('#fffde2',p-rr*.28,gy-rr*.97,rr*.29)
    }
  })
}

function swashLines(sites,count,p,foam,seen){
  // The run-up separates into scallops as the bubbles slip back down.
  // Vary both sides of the edge instead of stroking the rock outline.
  const rim=new Array(4*(count+1))
  for(let j=0;j<=count;j++){
    const xx=p[j*2],yy=p[j*2+1]
    const q=foam[j],v=step(.34,5,seen[j])
    const lobe=.43+.57*cos(.22*xx+t*4.61+sin(.43*xx))
    const radius=(.087+.027*lobe+(.13+lobe)*.16+q*(3.42+4.71*lobe))*v
    const v0=2*j,v1=rim.length-2-v0
    rim[v0]=rim[v1]=xx
    rim[v0+1]=yy-radius*.68
    rim[v1+1]=yy+radius*(.42+.64*lobe)
  }
  shape('#e8ffe7bc',rim)
  const rings=new Path2D(),bright=new Path2D(),cool=new Path2D()
  for(let j=0;j<sites.length;j++){
    const site=sites[j]
    const index=(count-1)*(site.f+site.bias*cos(t*site.speed+j))
    const i=floor(index),u=index-i
    const amount=lerp(foam[i],foam[i+1],u)
    const v=step(-1,3.4,lerp(seen[i],seen[i+1],u))
    if(v<=0)continue
    const pos=loop(t*site.pace+site.phase)
    const radius=(.34+amount*3.62)*site.size*sin(pos*PI)*v
    if(radius<.12)continue
    const xx=lerp(p[2*i],p[2*i+2],u)
    const yy=lerp(p[2*i+1],p[2*i+3],u)+site.fall*amount+pos*pos*(3.64+amount*7.49)
    if(j%4===0)spot(rings,xx,yy,radius,radius*.74)
    else spot(j%3?bright:cool,xx,yy,radius,radius*.62)
  }
  shape('#6acfc2ad',cool)
  shape('#f3fbe1cf',bright)
  line('#ffffffa7',.47,rings)
}
function rockSpray(id,drops){
  // During each flight the launch instant is constant. The ballistic
  // clock is in seconds, independent of the interval between drops.
  const {emission}=shoalSurf
  for(let j=0;j<drops.length;j++){
    const drop=drops[j]
    const sec=loop(t+drop.delay,drop.period)
    if(sec>.829)continue
    const [z,force]=emission(id,drop.nozzle,sec)
    if(force<.021)continue
    const rise=drop.kick*force+18
    const gravity=457
    const time=2*rise/gravity
    const u=sec/time
    if(u>=1)continue
    const burst=(.21+.79*force)*sin(u*PI)**.4
    const px=drop.x+drop.vx*sec
    const py=drop.y-z*(1-u)-rise*sec+.5*gravity*sec*sec+7*u
    const radius=drop.radius*burst
    const dy=gravity*sec-rise+(z+7)/time
    const stretch=.22+abs(dy)*.0077
    oval(j%4?'#fffce1'+alphaHex(.94*burst):'#a6e6ed'+alphaHex(.83*burst),px,py,radius,radius*(1+stretch),-atan2(drop.vx,dy))
  }
}
