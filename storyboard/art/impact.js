// Displacement at contact with a viscous surface. Work in radii of the
// incoming body. The free edge starts as a continuous, asymmetric sheet.
// Melt jets at its high points taper, pinch, and launch globs tangent to
// that edge. Every detached glob has an independent landing in the lake.
const thrownMelt=boles.map((b,id)=>{
  const [,flight,x,z,rise,r]=b
  const speed=(z-191+4*rise)/flight
  const stride=.952*sqrt(r/24)
  const vertical=clamp(speed/254,.59,1.25)*(id===5?1:.75)
  const throwX=clamp((x-800)/flight/91,-1.17,.42)
  const n=id===5?108:r>7?52:33
  const dice=mulberry32(34871+id*2327)
  const g=15
  const jets=[]
  const sample=a=>{
    const dx=cos(a),dz=sin(a)
    const wedge=positive(cos(7*a+.88*sin(3*a)+id*7))**4
    const strength=.55+.23*sin(3*a+id)+.091*cos(11*a+2.1)+.186*sin(4*a+id*.49)+
      .42*wedge+.22*throwX*dx+.044*sin(17*a-id)-.24*dz
    const scatter=.12*sin(3*a+1.8)*strength+.31*wedge
    const lateral=4.9+2.21*strength-.76*wedge+.71*sin(3*a)
    const vy=vertical*max(2.9,4.16+4.93*strength)+scatter
    const vx=lateral*dx+throwX*1.83,vz=lateral*dz
    const ts=.31+.16*sin(a*5+id)+.057*cos(a*18)+.18*wedge
    return {dx,dz,vx,vz,vy,strength,wedge,ts}
  }
  // A scale-independent g here means that the actual acceleration on
  // screen, r*g/stride², is identical for the large and small fragments.
  for(let i=0;i<=(id===5?114:r>7?34:15);i++){
    const a=TAU*dice()
    const q=sample(a)
    const release=.034+.185*dice()
    const impulse=.35+.93*dice()
    const r0=.43+.37*step(0,.091,release)
    const dx=q.dx*r0+q.vx*release, dz=q.dz*r0+q.vz*release
    const h=(q.vy-.5*g*release)*release
    const vx=q.vx*(.48+dice()*.79),vz=q.vz*(.4+.65*dice())
    const vy=min(12.43,(q.vy-g*release)*(.61+.69*impulse))
    const air=(vy+sqrt(vy*vy+2*g*h))/g
    const rad=.025+.139*dice()**3*(.76+q.wedge)
    jets.push({release,dx,dz,h,vx,vz,vy,rad,air,phase:dice()*TAU})
  }
  const back=Array.from({length:n+1},(_,i)=>sample(PI+i*PI/n))
  const front=Array.from({length:n+1},(_,i)=>sample(PI-i*PI/n))
  return {stride,n,g,back,front,jets,throwX,vertical}
})
function moltenImpact(id,b,age){
  const {stride,n,g,back,front,jets,throwX,vertical}=thrownMelt[id]
  const [,flight,x,y,rise,size]=b
  const s=size*.92,hero=id===5
  const q=age/stride
  const hot=step(6.9,1.01,q)
  if(hot<.001)return
  place(x,y,s,0,()=>{
    const drift=throwX*(1-exp(-q*.88))
    const rad=.31+4.17*(1-exp(-q*1.76))
    const shape0=step(0,.082,q)
    const luminous=during(0,.21,.77,2.89,q)
    const heat=hot*shape0
    const scale=.194
    const range=max(.15,(y-bay.horizon-5)/s)
    const project=z=>z>0?z*scale:z*scale/(1-z*scale/range)
    // The cavity briefly exposes an almost white-hot interior. The
    // foremost part of the rising rim subsequently occludes it.
    glow(drift,0,9.6,6.6,'#ff6416',.74*luminous)
    glow(drift,0,5.26,2.54,'#fff04d',.7*heat)
    // The broken skin folds back in from its boundaries. The last
    // incandescent areas follow the cracks and cool at different rates.
    if(q<4.01)fade(heat*step(3.89,1.53,q),()=>{
      const contour=[]
      const R=hero?97:33
      for(let i=0;i<=R;i++){
        const a=TAU*i/R,dx=cos(a),dz=sin(a)
        const shape=.91+.109*cos(3*a+id)+.12*sin(7*a+.43*q)+.048*cos(16*a-.28*q)+.063*sin(11*a+id)
        const k=rad*shape
        contour.push(drift+k*dx,k*scale*dz+.063*sin(5*a+q*2.6)+.093*sin(3*a+id))
      }
      const mask=shape(wash(-.93,.98,'#a22019','#ff6413','#ffbf26','#f36813','#7f182a'),contour)
      clip(mask,()=>{
        glow(drift-.77,-.18,rad*.96,rad*.19,'#fff27c',luminous)
        field(hero?52:13,49976+id*318,i=>{
          const u=rand(-1.06,1.05)
          const v=rand(-1.23,1.14)
          const speed=rand(.1,.31)
          const a=drift+u*rad+.28*sin(speed*6.62*q+i)
          const b=v*rad*scale+.13*cos(q*2.35+i)
          const span=rand(.12,1.22)
          const width=span*(.07+.12*rand())
          const cool=step(.89+rand(-.43,.37),rand(1.81,3.31),q+.58*abs(v))
          const d=width*(1+cool)
          const pts=[a-span,b,a-.71*span,b-d,a+span*.44,b-.45*d,a+span,b+.11*d,a+.31*span,b+d,a-span*.79,b+.31*d]
          if(i%3)shape(mixInk('#db4217','#681e29',cool)+alphaHex(.27+.67*cool),pts)
          line((i%2?'#fff331':'#ffad19')+alphaHex(.56-.26*cool),.036+.039*sin(q+i)**2,pts.slice(0,8))
        })
      })
      line('#ff912a'+alphaHex(.65*hot),.081,contour)
    })
    // A compression wave divides the thin skin. Several discontinuous
    // arcs follow the lifted plates instead of perfect circular outlines.
    field(hero?39:11,98223+3371*id,i=>{
      const phase=rand(0,TAU)
      const impulse=rand(.043,.371)
      const start=q-impulse
      if(start<=0)return
      const r0=(1-exp(-start*.52))*rand(8.69,11.62)
      const power=during(0,.34,1.47,rand(2.8,6.69),start)
      if(!power)return
      const length=rand(.21,1.12)
      const outer=[],inner=[]
      for(let j=0;j<=12;j++){
        const f=j/12,theta=phase+length*f
        const sig=sin(PI*f)
        const radius=r0*(.96+.036*cos(8*theta)+.061*sin(5*theta+id)+.018*sin(23*theta))
        const a=radius*cos(theta)+drift*.61,z=scale*radius*sin(theta)
        outer.push(a,z-.11*sig*power)
        inner.unshift(a,z+.117*sig*power*sin(theta))
      }
      shape((i%2?'#ff7c12':'#ffc731')+alphaHex(.8*power),[...outer,...inner])
      line('#fff47c'+alphaHex(.81*power),.043*power+.002,outer)
    })
    function sheet(row,near){
      if(q>=1.79)return
      const low=[],mid=[],top=[],cap=[]
      for(let i=0;i<=n;i++){
        const {dx,dz,vx,vz,vy,wedge,strength,ts}=row[i]
        const h=positive(q*(vy-.5*q*g))
        const drain=step(ts,ts+.54,q)
        const lip=h*(1-drain*.72)
        const damp=(1-exp(-1.08*q))/1.08
        const shoulder=.49+.42*shape0
        const flared=step(0,.81,lip)*min(.67,damp*1.29)
        const topX=dx*shoulder+vx*damp
        const tz=project(dz*shoulder+vz*damp)
        const sx=topX-vx*damp*flared
        const sy=project(dz*shoulder+vz*damp*(1-flared))
        const bulge=.13+.26*h+.13*wedge
        const topY=tz-lip
        const midX=lerp(sx,topX,.34)-dx*.27*bulge
        low.push(sx,sy+.08*shape0*step(1.41,.74,q))
        mid.push(midX,lerp(sy,topY,.46)+.074*sin(13*i/n+q))
        top.push(topX,topY)
        const thick=min(.144,h*.11)*(.66+.37*strength)
        cap.unshift(topX-.06*dx*lip,topY+thick)
      }
      const reverse=p=>{
        const a=[]
        for(let i=p.length-2;i>=0;i-=2)a.push(p[i],p[i+1])
        return a
      }
      const edge=shape(wash(-3.72,1.6,...(near?
        ['#ffec74','#ffa31f','#ff7715','#dd3616','#942321']:
        ['#fff3a8','#ffb223','#ff6412','#ffb41e','#e15216'])),[...low,...reverse(top)])
      clip(edge,()=>{
        const light=near?'#ffb92f':'#fff060'
        const lining=near?'#a72926':'#e72e11'
        for(let i=0;i<n-3;i+=3){
          const j=2*i
          const f=.38+.26*sin(i*.62+q*4.48)
          const col=i%2?light:lining
          shape(col+alphaHex(.81*f),[low[j],low[j+1],mid[j],mid[j+1],top[j],top[j+1],top[j+3*2],top[j+3*2+1],mid[j+2],mid[j+3],low[j+4],low[j+5]])
          if(i%2===0)line('#ffe6529f',.031,[low[j],low[j+1],mid[j],mid[j+1],top[j],top[j+1]])
        }
        if(near){
          field(hero?26:7,id*23847+125,j=>{
            const k=2*floor(rand(1,n-1))
            const u=rand(.06,.88)
            const a=lerp(low[k],top[k],u)
            const b=lerp(low[k+1],top[k+1],u)
            const w=rand(.038,.225)
            const h=rand(.07,.47)
            shape(j%3?'#8e17296f':'#ffed596e',[a-w,b,a-w*.21,b-h,a+w*.31,b-.42*h,a+w,b+.36*h,a+.4*w,b+.78*h,a-w*.61,b+.51*h])
          })
        }
        if(near)shape(wash(-.83,1,'#b51e1500','#8c152b83','#6d132c'),[...mid,...reverse(low)])
      })
      shape(near?'#ffd037':'#ffe84a',[...top,...cap])
      line('#fff7a4',.049,top)
      line(near?'#ff9b1b':'#ffc025',.11,low)
    }
    if(q<1.76)fade(heat*step(1.56,1.04,q),()=>sheet(back,false))
    // The depression closes from below. A slower plug of liquid rises
    // in the middle after most of the fan has already broken apart.
    const rebound=during(.32,.82,.89,1.86,q)
    if(rebound>0){
      const peak=positive(q-.36)
      const h=peak*positive(4.89-4.21*peak)*vertical
      const dx=throwX*(.61+q*.69)
      const p=new Path2D()
      p.moveTo(-2.31+drift,.12)
      p.bezierCurveTo(-1.46+dx,-.34*h,dx-.49,-.19*h,dx-.29,-h)
      p.quadraticCurveTo(dx,-h-.61,dx+.37,-h*.86)
      p.bezierCurveTo(dx+.48,-h*.38,dx+.93,-.28*h,2.37+drift,.07)
      fade(rebound*step(0,.23,h),()=>{
        shape(wash(-h-.3,.51,'#fff5aa','#ffd13a','#ff6f1a','#ed3f13'),p)
        line('#ffb02e',.083,p)
      })
    }
    if(q<1.71)fade(heat*step(1.53,1.14,q),()=>sheet(front,true))
    // Returning material lights the surface again and forms a little
    // flattened lens of darker, much cooler rock around each landing.
    for(let i=0;i<jets.length;i++){
      const {release,dx,dz,h,vx,vz,vy,rad,air,phase}=jets[i]
      const u=q-release
      if(u<=0)continue
      const dt=min(u,air),travel=dt/air
      const floor=project(dz+vz*dt)
      const x=dx+vx*dt,y=floor-h-dt*(vy-.5*g*dt)
      const rx=rad*step(0,.072,u)
      if(u<air){
        const speedY=g*dt-vy+vz*scale/(1-min(0,dz+vz*dt)*scale/range)**2
        const stretch=1+.097*abs(speedY)
        const heat=1-step(.19,.87,travel)*(.71+.29*cos(phase))
        const ang=atan2(-vx,speedY)
        const col=mixInk('#b62a1f','#ffc224',heat)
        if(rad>.094)glow(x,y,rad*6.68,rad*4.71,'#ff5e11',.57*heat)
        const thread=step(.37,.061,u)
        if(thread>.003&&rad>.041){
          const b=min(u,.102*thread)
          const ax=x-vx*b,ay=y-speedY*b+.5*g*b*b
          line('#ff811e',rx*1.42*thread,[ax,ay,x,y])
          line('#ffe02d',rx*.54*thread,[ax,ay,x,y])
        }
        oval(col,x,y,rx,rx*stretch,ang)
        if(rad>.052)oval('#fff2a3'+alphaHex(.89*heat),x-.19*rx,y-.23*rx,rx*.47,rx*.86*stretch,ang)
      }else if(u<air+2.43){
        const bounce=u-air
        const power=step(1.16,.13,bounce)
        const spread=1+2.37*(1-exp(-bounce*10))
        const cool=step(.05,1.07,bounce)
        const drop=rx*spread
        oval(mixInk('#ffb221','#731f27',cool)+alphaHex(.91*power),x,floor,drop,rx*1.26,(phase-PI)*.04)
        if(bounce<.71&&rad>.071){
          const shock=1-step(.11,.71,bounce)
          const k=bounce/.71
          const u=sin(k*PI)
          const w=drop*(.4+1.8*k)
          const a=new Path2D()
          a.moveTo(x-w,floor)
          a.quadraticCurveTo(x-w*.41,floor-u*rx*.38,x-w*.27,floor-u*rx*2.61)
          a.bezierCurveTo(x-w*.05,floor-u*rx*4.5,x+w*.15,floor,x+w,floor+.12*rx)
          shape('#ff912a'+alphaHex(.81*shock),a)
          line('#ffda54'+alphaHex(shock),.025+.29*rx*shock,a)
          oval('#ffd958'+alphaHex(shock),x+.45*k,floor-.52*u,rx*.46,rx*.67)
        }
      }
    }
  })
}
