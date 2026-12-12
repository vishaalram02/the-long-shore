// Thin molten flows on a tilted rock table. Every cell has a permanent
// bed, a depth and an amount of heat. Material can move to any of eight
// neighbours. It carries its heat with it. Cooler material has a higher
// yield threshold, so a stopped lobe dams and redirects subsequent pulses.
// Solver units are chosen for the time-lapse. This is a visual model.
function makeLavaApron(spillways,pour){
  const nx=142,ny=76,dx=5.23,dy=2.14,x0=272,y0=514
  const start=12,rate=15,sub=4,dt=1/(rate*sub)
  const N=nx*ny
  const floats=()=>new Float32Array(N)
  const mass=floats(),energy=floats(),crust=floats(),bed=floats()
  const incoming=floats(),heat=floats(),flakes=floats()
  const grain=floats(),resistance=floats()
  const neighbours=[1,-1,nx,-nx,nx+1,nx-1,1-nx,-1-nx]
  const shares=new Float32Array(8)
  let frames=[]
  let totalIn=0
  const inside=(x,y)=>clamp(floor((y-y0)/dy),0,ny-1)*nx+clamp(floor((x-x0)/dx),0,nx-1)
  // The bare floor undulates. A low apron around the foot of the cliff
  // and a few hard spurs force the stream sideways before it reaches the sea.
  for(let j=0;j<ny;j++){
    for(let i=0;i<nx;i++){
      const x=x0+i*dx,y=y0+j*dy,k=j*nx+i
      const a=noise(i/21,j/17),b=noise(i/7,j/8+61),c=noise(i*.45,j*.54)
      grain[k]=noise(i*1.31,j*.91+18)
      resistance[k]=.017+.029*c
      const swell=.55*peak(x,627,44)*peak(y,573,17)
      const boulder=1.51*peak(x,706,26)*peak(y,556,6)+1.64*peak(x,504,42)*peak(y,543,9)+
        .97*peak(x,754,39)*peak(y,602,14)+.93*peak(x,487,29)*peak(y,594,8)
      const apron=2.51*peak(x,652,148)*peak(y,519,34)
      const relief=.92*a+.54*b+.23*c-.063*j+.43*cos(x*.037+1.92*b)*sin(y*.084-.28*a)
      const z=positive(y-535)
      const channelA=peak(x,611-z*1.73+16*sin(z*.086),22+10*a)
      const channelB=peak(x,614+z*.78+14*cos(z*.12),12+19*b)
      const channelC=peak(y,538+.39*positive(x-715)+7*cos(x*.077),8+5*c)*step(660,712,x)
      const channelD=peak(y,537+.091*positive(552-x)+6*sin(x*.096),8.41)*step(632,557,x)
      bed[k]=apron+1.55*relief+1.41*boulder+2.32*swell+7*step(531,519,y)-
        2.56*channelA-1.83*channelB-3.12*channelC-2.61*channelD
      if(!i||!j||i===nx-1||j===ny-1)bed[k]+=30
    }
  }
  function source(x,y,q,sec){
    if(q<.00001)return
    const center=inside(x,y)
    const volume=q*dt*530
    totalIn+=volume
    for(let j=-1;j<=1;j++){
      for(let i=-3;i<=3;i++){
        const n=center+j*nx+i
        const f=volume*(4-abs(i))*(2-abs(j))/64
        mass[n]+=f
        energy[n]+=f
        flakes[n]+=f*noise(i*1.15+4.1*sec,j*.93+sec*.31)
      }
    }
  }
  function tick(sec){
    for(const g of spillways[3])source(g.b,g.bottom,pour(g,sec-g.creep,true),sec)
    const rain=step(24.4,32,sec)
    for(let k=nx+1;k<N-nx-1;k++){
      const h=mass[k]
      if(h<.0002)continue
      const T=energy[k]/h
      if(T<.083)continue
      const warm=step(.08,.92,T)
      const threshold=resistance[k]+.76*(1-warm)**2
      const z=bed[k]+.46*h
      let sum=0
      for(let q=0;q<8;q++){
        const a=k+neighbours[q]
        const dh=(z-bed[a]-.46*mass[a])*(q<4?1:.707107)-threshold
        const share=positive(dh)
        shares[q]=share
        sum+=share
      }
      if(sum<.000001)continue
      const volume=h*min(.58,dt*27.3*sum*(.22+.71*h))*warm
      const share=volume/sum
      const alpha=crust[k]/h
      incoming[k]-=volume
      heat[k]-=volume*T
      flakes[k]-=volume*alpha
      for(let q=0;q<8;q++){
        if(shares[q]===0)continue
        const n=k+neighbours[q],v=shares[q]*share
        incoming[n]+=v
        heat[n]+=v*T
        flakes[n]+=v*alpha
      }
    }
    for(let k=0;k<N;k++){
      const m=mass[k]+incoming[k]
      if(m>.000001){
        const temp=max(0,(energy[k]+heat[k])/m)
        const loss=dt*(.037+.015*grain[k]+.088/(.26+m)+.28*rain)
        mass[k]=m
        energy[k]=max(0,m*(temp-loss*temp**.41))
        const exposed=limit(1.19-temp+.36*grain[k])
        crust[k]=clamp(crust[k]+flakes[k]+.12*dt*(m*exposed-crust[k]),0,m)
      }
      heat[k]=incoming[k]=flakes[k]=0
    }
  }
  function save(){
    const data=new Uint8ClampedArray(N*3)
    for(let k=0;k<N;k++){
      if(mass[k]<.002)continue
      const h=mass[k],T=energy[k]/h,dye=crust[k]/h
      data[k*3]=255*h/(.53+h)
      data[k*3+1]=255*T
      data[k*3+2]=255*dye
    }
    frames.push(data)
  }
  function state(clock){
    const pos=clamp((clock-start)*rate,0,24*rate-.001)
    const f=floor(pos)
    if(!frames.length)save()
    while(frames.length<=f+1){
      const base=start+(frames.length-1)/rate
      for(let i=1;i<=sub;i++)tick(base+i*dt)
      save()
    }
    return [frames[f],frames[f+1],pos-f]
  }
  function balance(){
    let sum=0,count=0,hot=0,lo=nx,hi=0,bottom=0
    for(let k=0;k<N;k++){
      sum+=mass[k]
      if(mass[k]>.066){
        lo=min(lo,k%nx)
        hi=max(hi,k%nx)
        bottom=max(bottom,floor(k/nx))
        count++
        if(energy[k]/mass[k]>.54)hot++
      }
    }
    return {in:totalIn,stored:sum,error:abs(totalIn-sum),cells:count,hot,
      left:x0+dx*lo,right:x0+dx*hi,bottom:y0+dy*bottom}
  }
  // Only depth, temperature and dye are retained. The worker and the
  // on-demand path call the identical solver and never exchange pixels.
  function cache(){
    state(start+24)
    return frames
  }
  function accept(data){
    if(data.length>frames.length)frames=data
  }
  return {state,balance,cache,accept,nx,ny,x0,y0,dx,dy,grain,bed}
}
const lavaApron=makeLavaApron(spillways,pour)

const lavaSurface=(()=>{
  const {nx,ny,dx,dy,grain,x0,y0,bed}=lavaApron
  const canvas=document.createElement('canvas')
  const scaleX=4,scaleY=2
  const w=canvas.width=(nx-2)*scaleX
  const h=canvas.height=(ny-2)*scaleY
  const gc=canvas.getContext('2d'),pixels=gc.createImageData(w,h)
  const palette=['#261830','#44192b','#81202c','#b62820','#e73a12','#ff6417','#ff9512','#ffcf39','#fff198']
  const thermal=Array.from({length:256},(_,i)=>{
    const n=7.999*i/255,kind=floor(n)
    return rgba(mixInk(palette[kind],palette[kind+1],n-kind))
  })
  // A tiny sub-grid perturbation breaks up perfectly square isotherms.
  const texture=new Float32Array(w*h),striations=new Float32Array(w*h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=j*w+i
    const s=noise(i*.071,j*.123)
    texture[k]=.52*noise(i*.23,j*.29)+.37*s+.11*noise(i*.39,j*.76)
    striations[k]=sin(j*.53+i*.11+s*8+noise(i*.03,j*.21)*4)
  }
  const plane=new Float32Array(nx*ny*3)
  function shade(clock){
    const [prev,next,f]=lavaApron.state(clock)
    const out=pixels.data
    for(let i=0;i<prev.length;i++)plane[i]=lerp(prev[i],next[i],f)/255
    const solid=step(22,33,clock)
    const age=min(clock,23)+2.58*step(23,28,clock)
    out.fill(0)
    let k0=0
    for(let y=0;y<h;y++){
      const jj=1+floor(y/scaleY)
      const b=y%scaleY/scaleY
      for(let x=0;x<w;x++,k0++){
        const ii=1+floor(x/scaleX)
        const i=(jj*nx+ii)*3,k=i+3*nx
        const top=plane[i]+plane[i+3],bottom=plane[k]+plane[k+3]
        if(top+bottom<.12)continue
        const a=x%scaleX/scaleX
        const h0=lerp(plane[i],plane[i+3],a),h1=lerp(plane[k],plane[k+3],a)
        const depth=lerp(h0,h1,b)
        if(depth<.057)continue
        const temp=lerp(lerp(plane[i+1],plane[i+4],a),lerp(plane[k+1],plane[k+4],a),b)
        const dye=lerp(lerp(plane[i+2],plane[i+5],a),lerp(plane[k+2],plane[k+5],a),b)
        const fine=texture[k0]
        const grad=.26*(h1-h0)+.36*(plane[i+3]-plane[i])
        const base=positive(depth+.16*(fine-.43)+.026*striations[k0])
        if(base<.068)continue
        const alpha=step(.069,.165,base)
        const moving=sin(jj*.31-1.73*age+5.9*base+6*dye+1.08*striations[k0])
        const rope=.5+.5*sin(jj*1.31-4.92*age+.61*ii+2.81*striations[k0]+.84*moving)
        const crust=step(.47,.66,.64*fine+.41*dye-.12*temp+.14*moving+.12*rope)
        const edge=1-step(.03,.47,base)
        const exposed=step(.61,.93,rope)*.14+.19*step(.49,.88,fine)
        const temperature=temp*(.84+.32*base+.079*moving)-crust*(.52-.27*temp)+
          temp*exposed+.067*(1-temp)*(fine+.43*striations[k0])+grad
        const brightness=limit(.12+.8*temperature-.28*edge-.083*solid)
        const col=thermal[Math.round(brightness*255)]
        const u=k0*4
        out[u]=col[0]+(fine-.51)*13
        out[u+1]=col[1]+solid*17+5*striations[k0]
        out[u+2]=col[2]+solid*18+4*striations[k0]
        out[u+3]=alpha*255
      }
    }
    gc.putImageData(pixels,0,0)
    return canvas
  }
  return {canvas,shade,plane,x:x0+dx,y:y0+dy,w:(nx-2)*dx,h:(ny-2)*dy}
})()
function lavaDelta(){
  if(t<=12||t>47)return
  const {nx,ny,x0,y0,dx,dy}=lavaApron
  const {plane,x,y,w,h}=lavaSurface
  const canvas=lavaSurface.shade(t)
  const q=poolFlux(4,t,true)
  const warmth=step(30,23)
  // Emission following the actual hot cells, then an offset, cool rim
  // below the viscous front. The cooled apron stays in the basin.
  for(let j=2;j<ny;j+=6){
    for(let i=2;i<nx;i+=5){
      const k=(j*nx+i)*3
      const temp=plane[k+1],depth=plane[k]
      if(depth<.1||temp<.34)continue
      glow(x0+i*dx,y0+j*dy,49,21,'#fe5012',temp*depth*.68)
    }
  }
  fade(step(47,27),()=>{
    c.save()
    c.globalAlpha*=.42
    c.drawImage(canvas,x+1.34,y+3.08,w,h)
    c.restore()
    c.drawImage(canvas,x,y,w,h)
    lavaScabs(plane)
    field(194,121571,i=>{
      const a=rand(29,114),b=rand(7,54)
      const index=(floor(b)*nx+floor(a))*3
      const temperature=plane[index+1],cover=plane[index]
      if(temperature<.41||cover<.24)return
      const u=loop(rand()+t*rand(.42,1.71))
      const power=temperature*step(.41,.61,temperature)*step(.24,.57,cover)
      const r=rand(1.34,5.36)*power*sqrt(u)
      const px=x0+dx*a,py=y0+dy*b
      const shell=step(1,.86,u)
      oval('#85201d'+alphaHex(.89*power*shell),px,py-.53*r,r,.82*r)
      ring('#ffb12e'+alphaHex(power*shell),1.22,px,py-.53*r,r,.82*r,3.54,5.63)
      if(u>.73){
        const f=(u-.73)/.27
        ring('#ffcc37'+alphaHex((1-f)*power),.95,px,py,r+9*f*power,r*.69+1.26*f)
        if(i%5===0)oval('#ffe56d'+alphaHex(power),px+rand(-14,14)*f,py-4*f*(1-f)*rand(4,16),r*.37)
      }
    })
  })
  if(q>.003){
    glow(619,537,148,69,'#ff5716',.56*min(1,q))
    glow(619,533,57,14,'#ffcf47',.61*min(1,q))
  }
}

// The dark skin breaks into polygonal plates. Slow crust forms along
// either side of the hot core, opening bright, moving seams between rafts.
const crustlets=coolingCells(15,10,57061,.97)
function lavaScabs(plane){
  const {nx,ny,x0,y0,dx,dy}=lavaApron
  const where=(x,y)=>3*(clamp(floor((x-x0)/dx),0,nx-1)+clamp(floor((y-y0)/dy),0,ny-1)*nx)
  for(const {x,y,points,season,key,phase} of crustlets){
    const xx=449+x*27,yy=522+y*11
    const k=where(xx,yy)
    if(plane[k]<.24)continue
    const temp=plane[k+1]
    const age=step(.96,.33,temp)
    const h=step(.24,.74,plane[k])
    const size=h*(.37+.48*age+.15*key)
    const opa=step(.25,.81,age+.47*key)*step(.27,.61,plane[k])
    const fire=step(.16,.56,temp)
    if(opa<.01)continue
    const drift=temp*(1-age)*7
    const x4=xx+drift*(xx-639)*.006
    const y4=yy+drift*.41
    const shape0=[]
    for(let j=0;j<points.length;j++){
      const [a,b]=points[j]
      shape0.push(x4+(a-x)*27*size+1.61*sin(j+phase),y4+(b-y)*11*size+.7*sin(j*2.53+phase))
    }
    const tone=mixInk('#32182b','#a9381e',temp*season)
    const top=mixInk(tone,'#df4c18',.59*temp+.081*season)
    fade(opa,()=>{
      shape(tone,shape0.map((v,j)=>j%2?v+2:v))
      shape(top,shape0)
      line('#ee6118'+alphaHex(fire*.8),1.12,shape0.slice(0,max(4,2*floor(points.length*.51))))
      if(fire>.001){
        const u=step(0,.68,age)
        line('#ffb926'+alphaHex(.72*fire),.89,[shape0[0],shape0[1],x4+3*u,y4+3*u,x4-2*u,y4+u])
      }
    })
  }
  if(t>23&&t<39)field(81,77641,j=>{
    const x=rand(395,852),y=rand(524,626)
    const k=where(x,y)
    const power=step(.06,.46,plane[k])*during(23,28,32,39)*step(0,.32,plane[k+1]+.047)
    if(power<.01)return
    const f=loop(rand()+t*rand(.34,.81))
    const w=rand(7,46)
    const tx=x+f*rand(-23,54)+21*f*f,ty=y-rand(53,134)*f
    const opacity=.41*power*sin(PI*f)
    glow(tx,ty,w*(.28+f),w*(.59+f),'#ffe5bf',opacity)
    if(j%3===0)oval('#ffdb72'+alphaHex(power*(1-f)),x+f*32,y-19*4*f*(1-f),1.28,1.84)
  })
}
