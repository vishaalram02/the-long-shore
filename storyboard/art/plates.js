// Natural Earth + Merdith et al. (2021), v1.2.4, CC BY 4.0. The adaptation
// and the sources are documented in maps/README.md. Coordinates on the
// sphere use (Greenwich, 90° E, North), so the poles have no map seam.
const cartography=(()=>{
  const rad=PI/180
  let records=null, contemporary=null
  const canvas=document.createElement('canvas')
  const pen=canvas.getContext('2d',{willReadFrequently:true})
  function load(){
    if(records)return records
    const encoded='/*plate-data*/'
    let binary
    if(Uint8Array.fromBase64)binary=Uint8Array.fromBase64(encoded)
    else{
      const bytes=atob(encoded)
      binary=new Uint8Array(bytes.length)
      for(let i=0;i<bytes.length;i++)binary[i]=bytes.charCodeAt(i)
    }
    const view=new DataView(binary.buffer)
    let at=0
    function read(){const v=view.getInt16(at,true);at+=2;return v}
    const trackCount=read(),recordCount=read()
    const tracks=Array.from({length:trackCount},()=>{
      const from=read(),to=read()
      const q=Float64Array.from({length:4*(to-from+1)},()=>read()/32760)
      return {q,from,to}
    })
    const current=[],plates=[]
    for(let g=0;g<recordCount;g++){
      const track=tracks[read()],n=read()
      const rings=[]
      for(let j=0;j<n;j++){
        const channel=read(),old=read(),young=read(),count=read()
        if(channel>1){
          current.push({lake:channel===3,path:Float32Array.from({length:count*2},()=>read()/160)})
          continue
        }
        const path=new Float32Array(count*3)
        for(let k=0;k<path.length;k+=3){
          const x=rad*read()/160,y=rad*read()/160
          path[k]=cos(y)*cos(x)
          path[k+1]=cos(y)*sin(x)
          path[k+2]=sin(y)
        }
        rings.push({old,young,channel,path})
      }
      if(rings.length)plates.push({track,rings})
    }
    return records={plates,current}
  }

  // Modern shorelines and lake outlines are much more detailed, and
  // fixed in this last interval. Store a single geographic lookup.
  function modern(){
    if(contemporary)return contemporary
    const atlas=document.createElement('canvas'),w=2048
    atlas.width=w;atlas.height=w/2
    const g=atlas.getContext('2d',{willReadFrequently:true})
    for(const ring of load().current){
      const p=ring.path
      g.fillStyle=ring.lake?'#000':'#fff'
      g.beginPath()
      for(let j=0;j<p.length;j+=2)
        g.lineTo((180+p[j])*w/360,(90-p[j+1])*w/360)
      g.closePath()
      g.fill()
    }
    const src=g.getImageData(0,0,w,w/2).data
    contemporary=new Uint8Array(w*w/2)
    for(let i=0;i<contemporary.length;i++)contemporary[i]=src[4*i]*src[4*i+3]/255
    return contemporary
  }
  function basis(lon,lat){
    const x=cos(lon),y=sin(lon),a=cos(lat),b=sin(lat)
    return [-y,x,0, -b*x,-b*y,a, a*x,a*y,b]
  }
  function frame(track,age,eye,m){
    // Normalized quaternion interpolation over short angular arcs.
    const {q,from,to}=track
    const k=clamp(age/10,from,to)-from
    const i=4*floor(k),j=min(q.length-4,i+4),f=k-floor(k)
    const w=lerp(q[i],q[j],f),x=lerp(q[i+1],q[j+1],f)
    const y=lerp(q[i+2],q[j+2],f),z=lerp(q[i+3],q[j+3],f)
    const s=2/(w*w+x*x+y*y+z*z)
    const a=1-s*(y*y+z*z),b=s*(x*y-z*w),d=s*(x*z+y*w)
    const e=s*(x*y+z*w),g=1-s*(x*x+z*z),h=s*(y*z-x*w)
    const l=s*(x*z-y*w),o=s*(y*z+x*w),p=1-s*(x*x+y*y)
    for(let row=0;row<9;row+=3){
      const r=eye[row],v=eye[row+1],u=eye[row+2]
      m[row]=r*a+v*e+u*l
      m[row+1]=r*b+v*g+u*o
      m[row+2]=r*d+v*h+u*p
    }
  }
  // The two masks store the continental shelf and the emergent land.
  // Render in the view plane, with the back of each polygon projected
  // beyond the limb. Shared coast edges simply add their area coverage.
  const m=new Float64Array(9),buf=new Float64Array(4096)
  function crust(n,age,lon,lat){
    const eye=basis(lon,lat),r=n*.5
    if(n!==canvas.width||n!==canvas.height)canvas.width=canvas.height=n
    pen.clearRect(0,0,n,n)
    pen.globalCompositeOperation='lighter'
    pen.lineWidth=clamp(.0027*n,.58,1.3)
    pen.lineJoin='round'
    for(const {track,rings} of load().plates){
      if(age>track.to*10+3||age<track.from*10-3)continue
      frame(track,age,eye,m)
      for(const {channel,path,old,young} of rings){
        const fadeIn=old>=999?1:step(old+3,old-4,age)
        const amount=fadeIn*(young<=0?1:step(young-3,young+4,age))
        if(amount<=.004)continue
        let hi=-1,count=0
        for(let j=0;j<path.length;j+=3){
          const x=path[j],y=path[j+1],z=path[j+2]
          const dot=m[6]*x+m[7]*y+m[8]*z
          hi=max(hi,dot)
          const radius=dot<0?r/max(.01,1+dot):r
          buf[count++]=r+radius*(m[0]*x+m[1]*y+m[2]*z)
          buf[count++]=r-radius*(m[3]*x+m[4]*y+m[5]*z)
        }
        if(hi<-.01)continue
        pen.beginPath()
        pen.moveTo(buf[0],buf[1])
        for(let i=2;i<count;i+=2)pen.lineTo(buf[i],buf[i+1])
        pen.closePath()
        pen.fillStyle=pen.strokeStyle=channel?'#00ff00':'#ff0000'
        pen.globalAlpha=amount
        pen.fill()
        pen.globalAlpha=amount*.75
        pen.stroke()
      }
    }
    return pen.getImageData(0,0,n,n).data
  }
  return {modern,crust,basis}
})()
