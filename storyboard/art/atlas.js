// The same orthographic sphere is used in the corner, in the atlas
// and in the movie. Crust, clouds and illumination have separate clocks.
// All textures below are seeded fields in surface coordinates. No frames
// or satellite imagery are stored or fetched at run time.
const orbitalView=[
  [-30,-187,2],[0,-139,-4],[23,-103,-12],[48,-62,13],[76,-4,11],
  [101,31,-14],[141,82,-29],[176,71,-21],[204,33,-14],
  [234,8,8],[264,-27,9],[292,-14,1],[319,8,9],
  [353,-44,12],[377,-66,7],[398,-37,-9],[425,-42,27],
  [459,-88,42],[506,-44,31],[546,-33,25],[576,-55,28],[600,-73,33],[638,-98,31]
]
const orbitalPalette=[
  // deep water, shelf, lowland, dry upland, shaded slope
  [0,'752a31','bb4130','4c2c39','553047','1d1830'],
  [22,'503544','a34f46','4c3349','814639','28223c'],
  [37,'2b5267','638386','644152','b26c53','383048'],
  [54,'235376','56b2aa','986047','e89452','583f4f'],
  [73,'204e70','69bfaa','a46241','f6b868','63424d'],
  [121,'254a6e','66a6b5','bf835e','edba80','775461'],
  [170,'20486e','54b3b1','ba7954','f1bd76','643e4c'],
  [195,'234766','44a5a4','a78654','e7ae6b','594950'],
  [224,'1b395e','47ad9e','6e9553','edbc67','30454a'],
  [242,'254769','44a5a0','638843','eaba60','285050'],
  [263,'37365d','709c96','b96738','ecad63','693a42'],
  [281,'233c68','5b9aab','8d914c','e7ad5f','4a4042'],
  [320,'183e68','47adad','6c9349','e8bc6f','2c564d'],
  [350,'193d6c','42a7a3','588944','eab766','294e42'],
  [361,'29354c','63848c','775244','c58c62','483647'],
  [389,'183f71','4cafaa','56894c','e9b971','214c48'],
  [425,'194474','5aaccb','80955f','e7bb7e','335452'],
  [469,'183767','44a5ad','578e53','eaae6b','234c45'],
  [600,'163569','49a9b2','598e58','edbd72','2c5149']
]
const latBand=[
  [0,105],[43,88],[69,79],[77,72],[84,58],[91,43],
  [101,-3],[108,-5],[119,38],[136,75],[163,83],[178,71],[186,57],
  [198,76],[219,67],[239,53],[251,64],[268,93],[299,86],[348,88],
  [360,67],[373,78],[391,72],[413,63],[432,51],[442,53],[459,68],[476,74],[600,73]
]
function sphereRenderer(){
  const rad=PI/180
  const size=1024,half=size>>1,total=size*half
  const relief=new Float32Array(total),earth=new Float32Array(total)
  const fault=new Float32Array(total),wisps=new Float32Array(total),veil=new Float32Array(total)
  const stone=new Float32Array(total),light=new Float32Array(total)
  const flow=new Float32Array(half),shear=new Float32Array(half)
  const spheres=new Map()
  let ready=false
  const clamp1=n=>n<0?0:n>1?1:n
  // Fields around the meridian meet without a vertical seam. On the
  // poles blend into a field on the plane of the Arctic/Antarctic.
  function surfaces(){
    if(ready)return
    // All octaves below live on a bounded lattice. Evaluate each corner
    // once instead of hashing the same point for many neighbouring pixels.
    // This scratch table belongs to construction only, not to the globe.
    const pitch=512,offset=128*pitch+128
    const corners=new Uint32Array(pitch*1408)
    for(let y=-128;y<1280;y++){
      const line=offset+pitch*y
      for(let x=-128;x<294;x++)corners[line+x]=birds.hash(x,y)*4294967296
    }
    function noise(x,y){
      const i=floor(x),j=floor(y),k=offset+pitch*j+i
      const dx=x-i,dy=y-j
      const u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy)
      const a=corners[k],b=corners[k+1],c=corners[k+pitch],d=corners[k+pitch+1]
      return (a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)/4294967296
    }
    function tiled(x,y,w,h,p){
      const u=(x-floor(x))*w,b=p+y*h
      const base=noise(u,b)
      return u<=w*.72?base:lerp(base,noise(u-w,b),smooth(w*.72,w,u))
    }
    const longitude=Float64Array.from({length:size},(_,i)=>(360*(i+.5)/size-180)*rad)
    const lonSin=longitude.map(sin),lonCos=longitude.map(cos)
    const storms=[
      [89,13,22,1],[57,39,33,1],[139,-33,28,-1],[-161,50,22,1],[18,-19,16,-1],
      [-41,-43,31,-1],[-13,53,29,1],[-65,31,18,1],[-138,-22,20,-1],[-93,-57,21,-1],
      [108,55,21,1],[48,-61,26,-1],[166,6,21,1],[-98,3,13,-1]
    ]
    for(let j=0;j<half;j++){
      const latitude=90-(j+.5)*180/half,phi=latitude*rad
      const v=(j+.5)/half,polar=step(70,89,abs(latitude))
      const compression=cos(phi),seed=sin(phi),fold=.028*cos(phi*7.69)
      flow[j]=.84-.32*cos(6.31*phi)+.37*sin(phi*3.3)
      for(let i=0;i<size;i++){
        const k=j*size+i,u=(i+.5)/size
        const x=lonCos[i]*compression,y=lonSin[i]*compression
        const a=noise(11*x+seed*4,9*y+seed*6),b=noise(45*x+seed*26,41*y-13*seed)
        const d=noise(16*y-17*seed,13*x+8*seed)
        const n=tiled(u,v,8,5,62),m=tiled(u,v,27,14,79)
        const base=lerp(.51*n+.26*m+.23*d,.74*a+.26*b,polar)
        const ridge=abs(noise(23*x+seed*12+1.1*a,18*y-27*seed+.71*d)+.32*b-.641)
        const grain=tiled(u,v,289,142,128)
        // Broad plateaus cut by stepped ridges. The three scales remain
        // attached to the globe while the light moves across them.
        earth[k]=base+.12*(a-.5)+.086*(b-.5)
        relief[k]=.53*base+.18*d+.11*b+.27*step(.227,0,ridge)+.06*(grain-.5)
        stone[k]=.46*b+.18*a+.36*grain
        fault[k]=abs(lerp(tiled(u+.021*m,v+.037*a,11,7,610),a,polar)+.29*m+.124*d+.068*b+.03*grain-.743)
        // Wind the cloud coordinates into curved weather systems. They
        // drift east at different speeds in the trade belts and westerlies.
        let rx=360*u-180,ry=latitude
        for(let h=0;h<storms.length;h++){
          const st=storms[h],radius=st[2]
          const dy=ry-st[1]
          if(abs(dy)>radius)continue
          let dx=rx-st[0]
          if(dx>180)dx-=360
          if(dx< -180)dx+=360
          const sx=dx*compression,r2=(sx*sx+dy*dy)/(radius*radius)
          if(r2>=1)continue
          const angle=st[3]*(1-sqrt(r2))**2*4.97
          rx=st[0]+(cos(angle)*sx-sin(angle)*dy)/max(.01,compression)
          ry=st[1]+sin(angle)*sx+cos(angle)*dy
        }
        const cx=rx/360+.5,cy=.5-ry/180
        const corrugation=tiled(cx,cy,56,36,337)-.5
        const swing=.018*sin(cx*TAU*4+cy*7)+.032*tiled(cx,cy,18,11,371)+.011*corrugation
        const a1=tiled(cx+.013*a,cy+swing,15,19,943)
        const a2=tiled(cx+.017*corrugation,cy+swing+.013*a1,32,43,964)
        const a3=tiled(cx+swing*.42,cy+.21*swing,79,83,1087)
        wisps[k]=.406*a1+.288*a2+.207*a3+.099*grain-fold
        veil[k]=.53*tiled(cx,cy-.87*swing,22,26,1154)+.31*tiled(cx+.01*a1,cy-.93*swing,85,41,1196)+.16*d
      }
    }
    ready=true
  }
  // Approximate population centers, drawn as clusters of points. The
  // sparse early electric lights grow out into illuminated coastlines.
  let powerGrid=false
  function cities(){
    if(powerGrid)return
    const centers=[
      [-74,41,2.7],[-71,42,1],[-77,39,1.3],[-84,34,1.1],[-87,41.9,1.8],[-79,44,1.4],[-73,46,1],
      [-112,33,.8],[-122,38,1.16],[-118,34,1.8],[-122,48,1.1],[-122,45,.7],[-80,26,1],
      [-97,33,1.4],[-95,30,1.3],[-85,36,1.1],[-90,38,1],[-84,42,1.1],[-81,29,1.1],
      [-99,19,1.9],[-92,15,.7],[-74,5,.9],[-69,18,.7],[-77,-12,.8],[-47,-23,1.8],[-43,-22,1],
      [-58,-35,1.4],[-70,-33,1],[-51,-30,.7],[-39,-10,.7],[-67,10,.8],[-80,-3,.6],
      [0,51.5,2.1],[-3,54,1.15],[4,51,1.4],[2,49,1.2],[-3,40,1],[3,41,1],[-8,39,.8],[9,51,1.8],
      [10,45,1.7],[13,42,.92],[18,50,1.4],[20,45,.9],[24,56,.7],[19,60,.63],[30,60,.9],
      [37,56,1.46],[28,51,1],[39,49,.72],[29,41,1.1],[45,34,1.13],[55,26,.9],[51,35,1.02],
      [74,31,1.59],[70,24,1.2],[78,28,2.1],[86,25,1.4],[73,19,1.43],[78,13,1.28],
      [80,17,1.5],[90.4,23.7,1.3],[103,1,.87],[100,14,.98],[106,11,.96],[107,-7,1.4],
      [111,-7,.93],[120,14,1.17],[114,23,1.8],[121,31,2.2],[116,39,1.65],[113,34,1.99],
      [104,30,1.64],[109,32,1.4],[117,27,1.33],[127,37,1.57],[136,35,1.18],[140,36,1.84],
      [131,33,.76],[121,24,.81],[122,41,1.28],[87,44,.46],[68,40,.74], [32,30,1.26],
      [31,26,.7],[3,36,.89],[-6,34,.91],[3,7,1.14],[29,-26,.94],[18,-34,.71],[36,-1,.66],
      [39,10,.58],[-1,6,.85],[151,-34,1.1],[145,-38,.88],[153,-27,.72],[116,-32,.56],[174,-37,.55]
    ]
    const dice=mulberry32(38311)
    for(const [lon,lat,weight] of centers){
      const k=cos(lat*rad)
      for(let j=0;j<143*weight;j++){
        const a=dice()*TAU,d=dice()**1.41*(2.9+weight*.83)
        const x=floor((lon+180+d*cos(a)/k)*size/360)
        const y=floor((90-lat+d*sin(a))*size/360)
        const index=y*size+x
        const bright=(.15+.85*dice())*(1.19-d*.146)
        light[index]=min(1.59,light[index]+bright)
        light[index+1]+=bright*.16
        light[index+size]+=bright*.11
        light[index-1]+=bright*.16
        light[index-size]+=bright*.11
      }
    }
    powerGrid=true
  }

  // Cache the visible hemisphere by diameter, so moving the eye never
  // changes the silhouette or samples the corners of the canvas.
  function hemisphere(n,height){
    // On the title page we see just the sunlit rim. Project only the
    // visible strip and release its buffers after painting it once.
    const horizon=height!==n
    if(!horizon&&spheres.has(n))return spheres.get(n)
    const diameter=horizon?5.04*height:n
    const pixelCount=n*height
    const north=new Float32Array(pixelCount),east=new Float32Array(pixelCount)
    const depth=new Float32Array(pixelCount),index=new Int32Array(pixelCount)
    const edge=new Uint8ClampedArray(pixelCount)
    let count=0
    for(let y=0;y<height;y++)for(let x=0;x<n;x++){
      const u=(2*x+1-n)/diameter,v=1-(2*y+1)/diameter
      const r=1-u*u-v*v
      if(r<0)continue
      const z=sqrt(r)
      const p=count++
      index[p]=x+n*y
      north[p]=v;east[p]=u;depth[p]=z
      edge[p]=255*clamp1(r*diameter*.24)
    }
    const sky={index,north,east,depth,edge,count,image:new ImageData(n,height)}
    if(horizon)return sky
    if(spheres.size>=6)spheres.delete(spheres.keys().next().value)
    spheres.set(n,sky)
    return sky
  }
  function sample(field,x,y){
    const a=floor(x),b=floor(y),f=x-a,g=y-b
    const i=(a&1023)+(b<<10),j=i+((a&1023)===1023?-1023:1)
    return (field[i]+f*(field[j]-field[i]))*(1-g)+g*(field[i+1024]+f*(field[j+1024]-field[i+1024]))
  }
  // Thin seams run between plates of cooling crust. Distort in map
  // coordinates, so the channels gather together at the limb.
  function moltenSeam(x,y,stone,grain){
    const a=x*.073+1.54*stone+.46*grain
    const b=y*.078+grain*.87+.46*stone
    const i=floor(a),j=floor(b)
    let first=9,second=9
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
      const dx=a-u-.13-.74*birds.hash(u,v)
      const dy=b-v-.13-.74*birds.hash(47-u,139+v)
      const d=dx*dx+dy*dy
      if(d<first){second=first;first=d}
      else if(d<second)second=d
    }
    return sqrt(second)-sqrt(first)
  }
  function draw(canvas,time,spin=0,tilt=0){
    surfaces()
    const n=canvas.width,g=canvas.getContext('2d')
    const [eye,pitch]=travel(orbitalView,time)
    const lon=(eye+spin)*rad,lat=clamp(pitch+tilt,-89.9,89.9)*rad
    const ca=cos(lat),sa=sin(lat)
    const origin=lon*size/TAU+size*3.5
    const horizon=canvas.height!==n
    const {north,east,depth,index,edge,count,image}=hemisphere(n,canvas.height)
    const target=image.data
    const ma=yearsBefore(time)*.000001
    const profile=clamp1((1230-ma)/230)
    const modelAge=min(1000,ma)
    const present=step(24,3.1,ma)
    const modern=present>0?cartography.modern():null
    const shapes=profile>0&&present<1?cartography.crust(n,modelAge,lon,lat):null
    const [sea,shoal,soil,dry,hillside]=paletteAt(orbitalPalette,time)
    const pole=grad(latBand,time)
    const heatAtTime=step(35,-5,time)
    const waterAtTime=step(14,44,time)

    const landRatio=grad([[0,.12],[29,.028],[42,.051],[60,.134],[78,.271],[90,.31]],time)
    const smog=during(14,33,41,56,time)+.89*during(354,359,369,382,time)
    const snow=during(83,102,108,127,time)
    const glacial=during(402,430,446,461,time)
    const verdant=step(176,222,time)
    const fire=during(247,262,267,284,time)
    const late=step(521,600,time)
    const electric=step(541,598,time)
    const human=step(534,556,time)
    if(human>0)cities()
    // The sun arcs over the near hemisphere. A red line of twilight
    // follows the limb before the electric lights become visible.
    const turn=horizon?PI-.204:.83+.181*cos(time*.038)+late*1.104
    const up=horizon?.527:.27+.15*cos(time*.029)-.18*late
    const sx=-sin(turn)*cos(up),sy=sin(up),sz=cos(turn)*cos(up)
    const spec=1/sqrt(2+2*sz)
    const power=horizon?.92:.36+.32*late
    const mist=.109+.27*smog
    const puff=.578-.067*smog+.018*snow+.027*late
    const drift=time*3.1
    const system=.5+.196*sin(time*.119)+.13*cos(time*.056)
    const spinOffset=6*size
    const cloudAmount=mist+.89*step(1,32,time),cool=step(20,58,time)
    const coastA=.82-.45*landRatio,coastB=.87-.45*landRatio
    const shelfA=.68-.33*landRatio,shelfB=.79-.47*landRatio
    for(let row=0;row<half;row++)
      shear[row]=drift+13*sin(row*.042+time*.21)+4.63*cos(row*.13-time*.136)+4*flow[row]
    for(let p=0;p<count;p++){
      const v=north[p],u=east[p],z=depth[p]
      const latitude=Math.asin(clamp(v*ca+z*sa,-1,1))
      const eastward=origin+atan2(u,z*ca-v*sa)*(size/TAU)
      const tx=eastward-floor(eastward/size)*size
      const ty=clamp((PI*.5-latitude)*(size/TAU),0,half-1.001)
      const x=tx|0,y=ty|0,d=y*size+x
      const mag=abs(latitude)*180/PI
      const reach=sx*u+sy*v+sz*z
      const daylight=step(-.18,.27,reach)
      const lit=.69*daylight+.31*max(0,reach)
      const climate=mag+(stone[d]-.5)*2.7
      const f=sample(relief,tx,ty)
      const continent=sample(earth,tx,ty)
      const rough=sample(stone,tx,ty)-.5
      const px=index[p]<<2
      let terrain=step(coastA,coastB,continent)
      let shelf=step(shelfA,shelfB,continent)
      if(shapes){
        const geo=shapes[px+3]/255
        const shoals=shapes[px]/255*geo
        const land=shapes[px+1]/255*geo
        // Weathering and sea level expose some of the shallow shelf,
        // softening the seam between adjacent continental terranes.
        const basement=max(land,shoals*step(.46,.76,f+.16*(continent-.5)))
        shelf=lerp(shelf,max(shoals,land),profile)
        terrain=lerp(terrain,basement,profile)
      }
      if(modern){
        const mx=tx*2,my=ty*2,ex=(mx|0),ey=(my|0)*2048
        const s=ex+ey,s2=((ex+1)&2047)+ey
        const a=mx-ex,b=my-(my|0)
        const coast=lerp(lerp(modern[s],modern[s2],a),lerp(modern[s+2048],modern[s2+2048],a),b)/255
        terrain=lerp(terrain,coast,present)
        const blur=(modern[ey+((ex+7)&2047)]+modern[ey+((ex-7)&2047)]+
          (s+16384<modern.length?modern[s+16384]:0)+(s>=16384?modern[s-16384]:0))/1020
        shelf=lerp(shelf,max(coast,min(1,1.6*blur)),present)
      }
      // On the title page, time runs from west to east across one
      // sphere. The mantle, faults and air keep the same coordinates.
      // Ridges cool sooner than their valleys and catch the first ice.
      let history=1,heat=heatAtTime,lake=waterAtTime,frost=0,bloom=0,grain=0
      if(horizon){
        const longitude=.5+u*2.52*canvas.height/n
        grain=sample(stone,tx*6.37+f*3.9,(ty*6.71+continent*13)%510)-.5
        history=longitude+.085*(continent-.52)+.053*rough+.023*(f-.53)+.037*grain+.072*(z-.45)
        heat=step(.353,.046,history)
        lake=step(.172,.371,history+.071*grain+.037*rough)
        frost=during(.319,.398,.432,.544,history+.099*(f-.56)+.106*rough-.064*grain+.044*sin(ty*.115+.83*continent))
        bloom=during(.422,.571,.682,.827,history)
        const shelves=step(.414,.529,continent+.36*(f-.46)+.067*rough+.027*grain)
        const recent=step(.608,.739,history)
        terrain=lerp(shelves*step(.31,.54,history),terrain,recent)
        shelf=lerp(step(.3,.59,continent),shelf,recent)
      }
      const ridge=step(.654,.808,f)
      const blue=clamp1((.47*f+.57*shelf+.26*continent)*(1-.56*mag/90)+.09*step(.61,.86,continent))
      let r=lerp(sea[0],shoal[0],blue)
      let green=lerp(sea[1],shoal[1],blue)
      let b=lerp(sea[2],shoal[2],blue)
      const iceEdge=climate+.16*mag*(f-.5)
      const worn=step(42,14,abs(mag-26)+17*continent)
      const arid=clamp1((worn*.93+ridge*.51+.21*fire)*(1.03+.72*rough))*(1-.94*bloom)
      const forest=verdant*step(46,4,mag)*.61*(1-.74*arid)
      const facets=3.7*floor(6*(f-.5))+13*rough
      if(terrain>.001){
        const dark=clamp1(forest+step(.42,.31,f)*.44)
        const pale=step(.79,.948,f)*.53
        const crown=(1-dark)*(1-arid)+pale
        const sand=arid*(1-dark)
        const rust=14*rough+facets
        r=lerp(r,soil[0]*crown+dry[0]*sand+hillside[0]*dark+rust,terrain)
        green=lerp(green,soil[1]*crown+dry[1]*sand+hillside[1]*dark+rust,terrain)
        b=lerp(b,soil[2]*crown+dry[2]*sand+hillside[2]*dark+rust*.69,terrain)
      }
      let ice=step(pole-3,pole+4,iceEdge+(terrain-.74)*9+ridge*6)
      if(present>.01){
        const east=tx*360/size-180
        const north=latitude>0
        const cap=step(61,69,mag)*step(-76,-62,east)*step(-14,-29,east)*terrain
        const modernIce=north?max(cap,step(77,83,iceEdge)):max(terrain*step(61,66,mag),step(65,71,iceEdge))
        const west=step(-179,-124,east)*step(-39,-57,east)
        const sheet=step(63-16*west,68-17*west,iceEdge+2*ridge)*glacial
        ice=lerp(ice,max(modernIce,sheet),present)
      }
      if(horizon){
        const lush=bloom*terrain
        const island=(.5+1.51*rough+1.27*grain)*lush
        r+=24*island+9*lush
        green+=27*lush+31*island
        b+=8*island
        const shelfIce=step(.17,.94,frost+f*.31-.17+grain*.41)
        ice=max(ice*step(.33,.517,history),shelfIce)
      }
      if(ice>0){
        const bank=step(.33,.68,f)*.7+.3*terrain+grain*1.43
        r=lerp(r,174+67*bank+facets,ice)
        green=lerp(green,209+35*bank+facets*.68,ice)
        b=lerp(b,224+13*bank+facets*.53,ice)
      }
      // A young incandescent surface. Solid islands enlarge along
      // retreating fissures. The warm light leaks into the early cloud.
      let hot=0
      if(lake<1){
        let fracture=sample(fault,tx,ty)
        if(horizon){
          const seam=moltenSeam(tx,ty,f+.19*rough,grain*.34+rough)
          const crust=sample(fault,tx*4.13+9*rough,(ty*4.03+6*f)%511)
          fracture=min(.79*seam+.073*grain,.671*crust+.061*rough,.94*fracture+.112*grain)
        }
        const distance=fracture-(.122*heat+.027*rough+.012*(f-.44))
        hot=(1-lake)*step(.018,-.037,distance)
        const core=step(.014+.062*heat,-.019,fracture)
        const temperature=heat*.5+.21*continent+.39*core+(horizon?.23*grain:0)
        const red=lerp(45,111,f)+.37*facets
        const glass=lerp(.19,1,step(.25,0,distance))
        r=lerp(lerp(red+48*glass,255,hot),r,step(.262,.71,lake+terrain*.08))
        green=lerp(lerp(23+16*f,48+171*temperature,hot),green,lake)
        b=lerp(lerp(45+18*terrain,24+57*core,hot),b,lake)
      }
      const water=1-terrain
      const facing=clamp1((reach+z)*spec)
      const cube=facing*facing*facing
      const gleam=cube*cube*cube*cube
      const gloss=gleam*gleam*gleam*gleam*water*lake*(1-ice)*(.54+.62*f)
      const tide=(.14+.19*blue)*facets*water
      r+=tide+gloss*116
      green+=tide+gloss*96
      b+=tide+gloss*62
      // Stratified clouds cast softer shadows just east of their edge.
      const shift=shear[y]+(shear[y+1]-shear[y])*(ty-y)
      const cx=tx+spinOffset-shift
      const cloud=sample(wisps,cx,ty)
      const swirl=sample(veil,tx+size-time*1.64+13+.34*shift,ty)
      let humidity=lerp(swirl,cloud,system)+rough*.017
      if(horizon){
        // The same cloud seen at very close range has a scalloped
        // sunward edge and fine wind-sheared ribbons of cirrus.
        const dy=ty+4.61*cloud-1.22*swirl
        const wispy=sample(veil,tx*2.31+39,dy*3.71%510)
        const detail=sample(stone,tx*8.2+dy*.6,dy*11.1%510)
        humidity+=.128*(wispy-.45)+.072*(detail-.47)
      }
      const density=step(puff-.055,puff+.105,humidity)
      const cloudCover=clamp1(.76*density+.12*step(.43,.61,humidity)+smog*.167)
      const casts=step(.49,.69,humidity)*(1-.77*density)
      const air=cloudAmount*step(90,69,mag)*(horizon?.13+.87*step(.18,.38,history):1)
      const overcast=cloudCover*air
      const sunlight=1-.37*casts*air
      const dawn=step(-.24,.007,reach)*step(.33,.03,reach)
      r=lerp(r*sunlight,238+14*humidity,overcast)
      green=lerp(green*sunlight,154+90*cool-23*smog+6*humidity,overcast)
      b=lerp(b*sunlight,99+138*cool-31*smog-6*humidity,overcast)
      const shade=clamp1(lit+.22*(1-power)+hot*.93+(horizon?.156*(frost+bloom)+.117*(1-lake):0))
      const ambient=.78+.29*lit
      r=lerp(12+24*hot+11*overcast,r*ambient,shade)
      green=lerp(21+8*overcast,green*ambient,shade)
      b=lerp(50+21*overcast,b*ambient,shade)
      if(human>0){
        const town=sample(light,tx,ty)
        const lamps=(step(.74,.21,reach))*
          step(.16,.74,terrain)*(1-.66*cloudCover)*human
        let strength=lamps*step(.86-.75*electric,1.16-.45*electric,town)*(.47+.44*electric)
        if(horizon&&strength>0){
          const pin=birds.hash(floor(tx*8),floor(ty*8))
          const network=noise(tx*1.53,ty*1.53)
          const grid=pin+network*.26
          strength*=step(.59,.735,history)*(.041+.093*network+.47*step(.885,1.05,grid)+1.05*step(1.09,1.19,grid))
        }
        r+=261*strength
        green+=149*strength+39*strength*strength
        b+=55*strength
      }
      const rim=1-z
      const halo=rim*rim*(.16+.84*rim)*(.39+.61*daylight)*(horizon?.37+.63*lake:1)
      const glow=.43*hot+.27*(1-lake)
      const dusk=dawn*(.36+.64*power)
      const tooth=rough*7+grain*18
      target[px]=r+tooth+halo*(64+104*glow)+43*dusk
      target[px+1]=green+tooth+halo*(115-33*glow)+12*dusk
      target[px+2]=b+tooth+halo*(124-96*glow)+7*dusk
      if(horizon){
        const rimLight=1/(1+z*z*96)
        const warmth=peak(u,-.161,.18)
        const tint=.28+.72*warmth
        target[px]+=rimLight*(61+137*tint+84*(1-lake))
        target[px+1]+=rimLight*(84+44*lake+49*tint)
        target[px+2]+=rimLight*(45+87*lake)
      }
      target[px+3]=edge[p]
    }
    g.putImageData(image,0,0)
    g.save()
    g.globalCompositeOperation='source-atop'
    g.globalAlpha=.87
    g.fillStyle=paperPattern(g)
    g.fillRect(0,0,n,canvas.height)
    g.restore()
  }
  return {draw,surfaces}
}
let globeRenderer
function prepareEarth(){
  globeRenderer??=sphereRenderer()
  globeRenderer.surfaces()
}
function drawEarth(canvas,time,spin=0,tilt=0){
  globeRenderer??=sphereRenderer()
  globeRenderer.draw(canvas,time,spin,tilt)
}
