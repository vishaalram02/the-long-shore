// Each frame is a sequence of paired saplings. Their tips meet high
// over the floor. Horizontal ties go up before the courses of bark.
// These details also have to read in the reflected strip below.
const lodgePlans=new Map()
const lodgeSites=[
  [-223,.55,468],[-152,.38,474],[85,.41,465],[138,.56,462],
  [264,.76,466],[352,.53,470],[569,.44,473],[649,.65,460.61],[697,.45,468]
]
function lodgePlan(id){
  if(lodgePlans.has(id))return lodgePlans.get(id)
  const weather=[new Path2D(),new Path2D(),new Path2D()]
  const wall=new Path2D('M-64 0 Q-66 -41 -43 -49 L27 -48 Q57 -50 57 -1Z')
  const lath=new Path2D('M5 -1 C6 -58 57 -68 57 -2')
  const ribs=new Path2D()
  const stays=new Path2D()
  for(let j=0;j<8;j++){
    const dx=-61+10*j
    ribs.moveTo(dx,0)
    ribs.bezierCurveTo(dx,-64,dx+46,-63,dx+46,0)
  }
  field(92,94+id,i=>{
    const xx=rand(-65,61),yy=rand(-55,5)
    const ink=weather[i%3]
    ink.moveTo(xx,yy)
    ink.lineTo(xx+rand(-.11,3),yy-rand(2,7))
  })
  for(let j=0;j<7;j++){
    const x=-66+j*11
    stays.moveTo(x,0)
    stays.quadraticCurveTo(x+2,-43,x+20,-51)
  }
  const panels=[]
  for(let j=0;j<7;j++){
    const outline=new Path2D()
    const x=-66+11*j
    outline.moveTo(x,0)
    outline.quadraticCurveTo(x+2,-43,x+20,-51)
    outline.lineTo(x+32,-51)
    outline.quadraticCurveTo(x+14,-43,x+12,0)
    outline.closePath()
    panels.push(outline)
  }
  const p={wall,lath,ribs,weather,stays,panels}
  lodgePlans.set(id,p)
  return p
}
function saplingFrame(p,up){
  const pole='#573132'
  if(up>=1){line(pole,1.67,p.ribs);return}
  for(let j=0;j<8;j++){
    const dx=-61+10*j
    const working=step(j*.087,j*.087+.391,up)
    if(!working)continue
    for(let side=0;side<2;side++){
      const at=dx+side*46
      const sign=side?-1:1
      const high=step(0,.62,working)
      const bend=step(.36,1,working)
      const a=sign*23*bend
      const central=-47.58*high-7.3*(high-bend)
      const mast=new Path2D()
      mast.moveTo(at,0)
      mast.bezierCurveTo(at,-22*high,at+.37*a,central,at+a,central)
      line(pole,1.82,mast)
      line('#e2ab71a6',.83,[at+.66,-high*8,at+.61,-high*17])
    }
    if(j>0&&working>.69){
      const k=step(.69,1,working)
      line(pole,1.39,[dx-10,-22,dx-10+10*k,-22])
    }
  }
}
function barkHouse(x,y,s,begin,id){
  const up=step(begin,begin+3.7)
  const covered=ramp(begin+1.93,begin+7.07)
  if(!up||abs(x-(bay.left-port)*.29-600)>683)return
  const {shadow}=bay
  const pole='#492e32',light='#e9ad6f',bark=id%3===2?'#9b6140':'#915738'
  const p=lodgePlan(id)
  const width=.87+.36*habit(1712*id+31)
  const facing=id===7||id===2||id===0?-1:1
  place(x,y,s*width*facing,0,()=>{
    oval(shadow+alphaHex(.44*up),6,-2,71,8)
    if(covered<.99)fade(step(.99,.84,covered),()=>saplingFrame(p,up))
    if(covered>0)clip(p.wall,()=>{
      const next=step(.62,.97,covered)
      const wood=wash(-48,0,light,bark,pole)
      if(covered>=.999)shape(wood,p.wall)
      else{
        fade(step(.982,.83,covered),()=>{
        for(let j=0;j<7;j++){
          const q=step(j*.103,j*.103+.253,covered)
          if(q===0)continue
          const seam=53*positive(1-q)
          c.save()
          c.translate(-seam*.14,seam)
          shape(wood,p.panels[j])
          line(pole+'ad',1,p.panels[j])
          c.restore()
        }
        })
        fade(step(.831,.954,covered),()=>shape(wood,p.wall))
      }
      const cover=step(.639,.906,covered)
      fade(cover,()=>{
        line('#44243762',2,p.stays)
        line('#ffc08763',1.51,p.weather[0])
        line('#2f1c327c',1.69,p.weather[1])
        line('#ffa05c36',2.29,p.weather[2])
        for(let j=1;j<=3;j++)line(pole+'b7',1.58,[-66,-12*j,35,-12*j-.62])
      })
      if(next>0){
        c.save()
        if(next<1)c.clip(outline([4,-51*next,59,-51*next,59,3,4,3],true))
        shape('#783e31',p.lath)
        line(light,2,p.lath)
        for(let j=1;j<4;j++)line(pole,1.39,[6+j,-j*10,56-j*j,-j*10-2])
        shape('#271e30','M23 -1 V-19 Q30 -27 39 -19 L41 -1Z')
        const flap=39-5.8*step(.32,.95,sin(t*.74+id))
        shape('#bf7944',[31,-24,41,-22,flap,0,flap-4,-2])
        c.restore()
      }
      if(next>.25)line(light+alphaHex(next),1.47,[-42,-48,29,-47])
    })
    // Workers move around to the open side as the ties go on.
    if(covered<1)fade(step(0,.43,up)*step(1,.63,covered),()=>{
      const at=-58+72*up
      figure(at,2,.395,shadow,id,true,1)
      figure(at+31,1,.34,'#854932',id+5,true,1)
      if(covered>.06)line(pole,1.62,[at+3,-13,at-9,-19-32*covered])
    })
    if(covered>.86&&playhead<511){
      const flame=step(.86,1,covered)*step(511,492+habit(id*531)*9)
      fade(flame,()=>{
        shape(pole,[-26,-50,-9,-49,-15,-46,-22,-47])
        place(-18,-46,facing/width,0,()=>plume(0,0,86+48*habit(id+53),'#fce6c6',x-18*s*width*facing,y-46*s),1)
      })
    }
  },s)
}
function netRack(x,y,s,when,id){
  const q=step(when,when+3.15)
  const h=18*q
  if(!q)return
  place(x,y,s,0,()=>{
    const wood='#5a342f'
    line(wood,1.76,[-14,0,-13,-h-2*q,-10,0])
    line(wood,1.81,[11,0,13,-h-2*q,16,0])
    const reach=step(.29,.77,q)
    if(!reach)return
    line(wood,1.65,[-15,-h,-15+31*reach,-h-.91])
    const down=step(.64,1,q)
    if(down>.01){
      const swing=sin(t*1.88+id)*.71
      for(let i=0;i<6;i++){
        const a=-11+4.3*i
        const b=a+down*(2.1+swing)
        const len=down*(7.4+4.71*habit(i*119+id))
        line('#f6c384',.71,[a,-h,b,-h+len])
        line(i%2?'#793f2a':'#9e725c',2.31,[a,-h+2*down,b,-h+len-1.13*down])
      }
      figure(20,0,.32,wood,id,false)
    }
  })
}
function riversideLife(h){
  const {shadow,stone}=bay
  const y=h-6
  netRack(199,y,.64,476,1)
  netRack(398,y,.88,478,2)
  netRack(586,y,.57,473,3)
  for(const [i,[x,dx,start,s]] of [
    [160,66,473,.176],[161,65,475,.141],[376,-79,469,.201],
    [424,108,473,.206],[510,-72,478,.181],[704,-82,471,.229],
    [48,83,478,.231],[243,-33,482,.173],[679,72,481,.142],
    [260,81,484.31,.224],[682,-69,484.21,.213],[284,89,485.26,.185],
    [182,-73,486.83,.199],[103,-71,488.8,.189],[395,-77,489.91,.236],
    [-201,87,475,.18],[152,-109,484,.191]
  ].entries()){
    const end=start+abs(dx)/(s*46.4)
    const q=during(start,start+.71,end-1.36,end)
    if(q<=.001)continue
    const u=ramp(start,end)
    const a=x+dx*(u-.033*sin(u*TAU))
    const color=i%3===2?'#78402e':shadow
    const load=i===0||i===3||i===6?'#cf8750':0
    fade(q,()=>figure(a,y+.61*sin(i*17),s,color,i,true,Math.sign(dx),load))
  }
  // A small landing and the dark side of a hauled-up boat.
  for(const [i,x] of [211,379,623].entries()){
    const q=during(466+4*i,472+4*i,492+2*i,503+2*i)
    if(!q)continue
    fade(q,()=>{
      oval(shadow+'71',x,h-2,27,1.31)
      shape('#77382b',[x-22,h-7,x-8,h-5,x+16,h-5.7,x+24,h-7.1,x+18,h-2,x-15,h-1.97])
      line('#e7af61',.97,[x-22,h-7,x-8,h-5,x+16,h-5.7,x+24,h-7.1])
      figure(x+8,y+.34,.19,shadow,i)
      line(stone,1.43,[x-3,h-2,x-8,h-14])
    })
  }
}
function riverVillage(){
  const {horizon:h,stone,hill,shadow}=bay
  const upland=x=>h-3-(.57+noise(x/82,9))*9*step(457,476)
  const marsh=rim(upland,-608,1279)
  shape(wash(h-23,h,hill,stone),[...marsh,1284,h+3,-611,h+3])
  for(let i=0;i<lodgeSites.length;i++){
    const [x,size,born]=lodgeSites[i]
    const y=h-8-11*noise(x/37,22)
    const n=habit(i*1471)
    fade(step(519+4.5*n,499+7*n),()=>barkHouse(x,y,size,born,i))
  }
  if(t>465&&t<512)riversideLife(h)
  const offset=.29*(bay.left-port)
  field(179,5117,i=>{
    const x=rand(-420,1241)
    if(x<offset-63||x>offset+1263)return
    const size=step(458+rand(0,11),477)
    const hgt=size*rand(4,16)
    const v=step(487+rand(0,16),520)
    const shade=mixInk(pick(['#b49947','#da963d','#366442','#758041']),stone,v)
    const living=step(1,.7,v)
    if(size>.003&&living>.004){
      const grassHeight=hgt*(1-.81*v)
      fade(living,()=>{
        grasses(x,h-4,14,grassHeight,shade,9,.24)
        if(i%3===0)reeds(x,h-6,grassHeight*.016,shade,i)
      })
    }
    if(i%6===0)shoal(x,h-2,rand(.033,.138),[hill,stone,shadow])
  })
}
