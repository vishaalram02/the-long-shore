// At the surface a smaller hunter follows the silhouette overhead. The
// quick upward snap is a story beat imagined for this stretch of swamp.
const ambushRoute=[
  [221,5340,572,.18,0],[226,5143,558,.11,0],[230.5,5017,532,.063,.03],
  [232.18,4976,521,.08,.09],[233.81,4963,516,.016,.14],
  [234.52,4958,518,.104,.18],[234.86,4951,526,.29,.36],
  [235.06,4939,498,.61,.93],[235.25,4922,479,.911,1],
  [235.412,4909,475,.969,.12],[235.62,4892,492,.61,0],
  [235.94,4864,531,.24,.02],[236.61,4809,551,-.31,0],
  [238.57,4628,589,-.17,0],[241.67,4321,658,.014,0]
]
function poolHunter(jaw){
  const activity=peak(t,235.3,.69)
  const flex=2.86*t+.77*sin(t*2.17)
  const upper=[],lower=[]
  for(let j=0;j<25;j++){
    const u=j/24
    const x=u*218
    const mid=6+13*sin(PI*u)+u*u*(13+23*activity)*sin(flex-6*u)
    const r=29*(1-u**1.61)+15*peak(u,.91,.086)
    upper.push(x,mid-r);lower.unshift(x,mid+r)
  }
  const body=shape(wash(-34,49,'#a29b44','#375340','#172e35','#cb7c39'),upper.concat(lower))
  clip(body,()=>{
    for(let j=0;j<17;j++){
      const x=9+j*14
      shape('#182f34a1',[x-18,-43,x+1,-54,x+6,5,x+19,10,x+9,31,x-14,5])
    }
    field(109,7114,i=>{
      const x=rand(0,189),y=rand(-26,34)
      oval('#ffac4877',x,y,rand(.71,3.73),rand(.71,2.06))
    })
    line('#fff39c8d',1.9,upper)
  })
  place(51,19,1,.47*cos(t*2.81)-.7*activity,()=>{
    shape('#4a4029','M0 -7 Q19 -10 53 25 Q44 46 23 33 L9 18Z')
    for(let j=0;j<7;j++){
      const f=j/6
      line('#d88c4f',1.03,[9,6,12+17*f,20,24+27*f,32-6*f])
    }
  })
  const lowerJaw=-jaw*.67
  const upperJaw=.13*jaw
  shape('#4a2028',[-54*cos(upperJaw),-54*sin(upperJaw),6,-9,2,19,-53*cos(lowerJaw),-53*sin(lowerJaw)+3])
  place(0,4,1,lowerJaw,()=>{
    shape(wash(0,21,'#7c502c','#f5ce78','#ac5932'),'M-69 0 Q-41 -2 -5 -4 L13 8 Q7 31 -45 17 Q-71 12 -69 0')
    line('#ffd982',1.61,'M-68 0 Q-41 -2 1 -4')
    line('#89482c',1.2,'M-54 9 Q-32 17 -3 14')
  })
  place(0,0,1,upperJaw,()=>{
    const brow=shape(wash(-36,17,'#879342','#445736','#42322a'),'M-73 4 Q-79 -9 -43 -20 Q-26 -34 8 -28 Q24 -22 22 9 L6 24 Q9 8 -2 4 Q-51 3 -73 4')
    clip(brow,()=>{
      field(51,149,i=>{
        const x=rand(-68,15),y=rand(-32,18)
        oval(i%3?'#243232':'#e2903e',x,y,rand(.89,4.46),rand(.66,2.63))
      })
    })
    line('#f3bc5e',2.22,'M-72 -3 Q-61 -16 -36 -21 Q-23 -32 3 -28')
    line('#191e27',2.71,'M-71 4 Q-42 0 -6 4')
    line('#ef9551',1.36,'M13 -21 Q26 3 7 19')
    oval('#36283a',-57,-9,3.63,1.67,-.57)
    oval('#353928',-27,-22,13,10)
    oval('#ec7f32',-28,-22,9.3,8.9)
    oval('#171f28',-30,-23,6.81)
    oval('#fff8ca',-32,-25,2.59)
  })
}
function ambush(){
  if(t<220||t>242)return
  const [x,y,a,gape]=travel(ambushRoute,t)
  const surface=skimLine(x)
  const pulse=peak(t,235.34,.68)
  const reveal=step(531,486,y)
  const size=.783
  const depth=during(221,232,236,240)
  const reflection=step(538,490,y)
  fade(depth,()=>{
    oval('#1d3237'+alphaHex(.16+.28*reveal),x+39,y+6,112*size,17*size,a*.61)
    atSurface(x-106,surface,391,144,288,skimLine,.235+.38*reveal,
      .62*reflection,pulse,()=>place(x,y,size,a,()=>poolHunter(gape)))
    const air=step(527,519,y)
    if(air>.003){
      const s=sin(a),b=cos(a)
      const dx=(surface-y)
      const range=dx/max(.31,s)
      const cx=x+b*range
      const w=min(53,17/max(.31,s))
      fade(air,()=>{
        oval('#f3da94ae',cx,surface,w*1.12,2.97)
        line('#fff7b7',1.37,[cx-w,surface-.86,cx-w*.52,surface-3.17,cx+w*.41,surface+1.12,cx+w,surface-1.86])
      })
    }
  })
  for(const [j,when] of [232.27,233.14,233.87,234.89,235.02,235.32,235.64,235.82,236.13].entries()){
    const age=t-when
    if(age<0||age>4.83)continue
    const [xx,,angle]=travel(ambushRoute,when)
    const source=xx-(j<4?29:j===4?31:j===5?-4:j<8?17:66)
    const yy=skimLine(source)
    const force=j===5?.49:j<3?.19:j===8?.68:j===6?1:.81
    fade(force,()=>{
      bowWave(source,yy,117+72*force,.117,age/4.6,-.31,TAU-.41,'#ffefba','#3d5544')
      bowWave(source,yy,108+69*force,.131,(age-.11)/4.1,.67,3.56,'#f9e7a9','#446057')
      if(j>=3){
        thinSpray(source,yy,age,-44,48,force*51,1.07*force,3789+j)
        thinSpray(source+8,yy,age-.13,61,29,33*force,1.12*force,2329+j)
      }
    })
  }
}

// Flooded pockets shine where the canopy opens. A patch of light belongs
// to a gap in the trees, so the reflected patch moves with that gap.
function marshLight(){
  const active=during(200,220,244,260)
  if(active<=.001)return
  fade(active,()=>{
    field(24,7713,i=>{
      const x0=4001+i*64+rand(-21,27)
      if(!onScreen(x0,321))return
      const v=airAt(x0,108,.19)
      const x=x0+34*sin(i+.53*t)+94*(v-.34)
      const n=.18+.74*peak(x,4720,416)
      const strength=(.56+.38*cos(t*.78+i*1.53))*n
      const y=rand(398,539)
      const w=rand(23,128)
      const delta=rand(24,141)
      // Broken penumbras along the sides, much wider at water level.
      const beam=wash(-61,y+28,'#f8eda150','#fff6a339','#ffe59913','#ffe79900')
      fade(strength,()=>{
        for(let j=0;j<4;j++){
          const a=w*(.18+.29*j)
          fade(1-.26*j,()=>shape(beam,[x+delta-a*.72,-106,x+delta+a*.72,-106,x+a,y+34,x-a,y+34]))
        }
        if(y<=bedY(x)){
          glow(x,y,1.58*w,34,'#ffeca6',.32)
          field(17,4909+i*41,j=>{
            const xx=x+rand(-w,w)
            const yy=y+rand(-18,17)
            const v=positive(.34+.64*sin(t*3+xx*.036+j*1.2))
            if(yy<422||yy>bedY(xx))return
            oval('#ffefb8'+alphaHex(.7*v),xx,yy+.5*swell(xx,y),rand(1.4,16),rand(.41,1))
          })
        }
      })
    })
    // Tree shadows reach the water at the same side of each root mass.
    for(const [x,h,w,tilt] of stand){
      if(!onScreen(x,320))continue
      const edge=bedY(x)
      const shade=across(x-171,x+162,'#152b2f00','#192f34af','#1d2d3739')
      const top=423,base=min(697,edge)
      const tip=x+137*tilt+21*sin(t*.52+x)
      const s=w*.41
      const mask=[tip-s,top,tip+1.1*s,top,x+s*2,base,x-s*1.39,base]
      if(x>4490&&x<5231)insideBasin(()=>fade(.41,()=>shape(shade,mask)))
    }
  })
}
// An irregular bevel of exposed roots, shale and moss follows the old
// contour. Water caught between the roots dries first along the sunward face.
// The log fragments and their lichen stay attached to the same points
// on the bank. Keep their grain and slope. Only the light and growth vary.
let peatBanks
function carvePeat(){
  const banks=[]
  field(291,81816,i=>{
    const x=3982+i*9.5+rand(-18,16),y=bedY(x)
    const scale=rand(.21,1),tone=rand(.37,.91)
    const w=rand(5,44),yy=y+rand(-6,18)
    const slope=atan2(bedY(x+24)-bedY(x-24),48)
    const root=i%4===2
    let face,rim
    if(root){
      face=new Path2D()
      rim=new Path2D()
      face.moveTo(x,yy)
      rim.moveTo(x+1,yy)
      for(let j=0;j<7;j++){
        const dx=x+rand(-7,9)+sin(1.66*j)*w*.22,dy=yy+13*j*scale
        face.lineTo(dx,dy)
        rim.lineTo(dx+1.56,dy)
      }
    }else{
      const base=4*scale
      face=outline([-w,base,-w*.38,-base*.5,-.23*w,-2*base,.44*w,-base,w,.47*base,.65*w,base],true)
      rim=outline([-w*.41,-base*.53,.08*w,-1.36*base,w*.63,-base*.16])
    }
    const x1=x+rand(-22,24),y1=bedY(x1)+5
    const lifted=rand(.34,.97),height=rand(4,11)
    const grains=[]
    for(let n=0;n<10;n++){
      const off=rand(-19,19)
      grains.push({x:x1+off,y:y1+rand(-2,8)+slope*off,
        rx:rand(1,4.82),ry:rand(.71,2.14),lift:height*(1-off*off*.002)})
    }
    banks.push({x,y,w,yy,slope,tone,root,face,rim,x1,y1,lifted,height,grains})
  })
  return banks
}
function mossBank(){
  const age=during(194,211,247,259)
  const burn=during(246,262,272,298)
  const rebirth=during(269,298,344,364)
  const density=limit(age+burn+rebirth)
  if(!density||bay.down+337.5+337.5/bay.zoom<495&&bay.left>5460)return
  const green=limit(age+rebirth)
  const left=floor((bay.left-190)/8)*8,right=min(6872,bay.left+1480)
  const cap=rim(bedY,left,right,4)
  const grass=mixInk('#2e572f','#797d33',step(217,244))
  const live=mixInk(grass,'#285932',rebirth)
  const peat=mixInk('#67302e','#222b2b',green)
  const wood=mixInk('#b05c39','#70843f',green)
  const shade=mixInk('#321828','#0f2d2d',green)
  fade(density,()=>clip([...cap,right,1001,left,1001],()=>{
    line(shade+'84',44,cap)
    line(peat+'95',23,cap)
    const banks=peatBanks??=carvePeat()
    for(const patch of banks){
      const {x,y}=patch
      if(!inLens(x,y,87,129))continue
      const {w,yy,slope,tone,root,face,rim,x1,y1,lifted,height,grains}=patch
      const light=.47+.41*sin(t*.87-x*.027+sin(x*.0089))
      const hue=mixInk(peat,wood,tone*(.68+light*.29))
      if(root){
        line(shade,3.62,face)
        line(hue+'d3',1.38,rim)
      }else{
        oval(shade+'c1',x+.31*w,yy+5,w*.95,w*.26,slope)
        place(x,yy,1,slope,()=>{
          shape(hue+'bc',face)
          line(wood+'b8',1.36,rim)
        })
      }
      if(green>.001){
        const lichen=mixInk(shade,live,light*.41+.61*lifted)
        oval(lichen,x1,y1,w*.8,height*green,slope)
        if(patch.growth!==green){
          const buds=patch.buds=[new Path2D(),new Path2D()]
          for(let n=0;n<grains.length;n++){
            const g=grains[n]
            spot(buds[n%4?0:1],g.x,g.y-green*g.lift,g.rx*green,g.ry*green,slope)
          }
          patch.growth=green
        }
        shape(lichen+'c1',patch.buds[0])
        shape(wood+'c1',patch.buds[1])
      }
    }
    const damp=during(200,212,243,254)
    if(damp>0)fade(damp,()=>field(71,77114,i=>{
      const x=rand(4046,5521)
      if(!onScreen(x,142))return
      const y=bedY(x)
      const u=loop(t*rand(.08,.33)+rand())
      const length=rand(9,77)
      const v=u*u*length
      const dx=rand(-23,22)
      const alpha=sin(u*PI)*.43
      const px=x+dx*u*u+1.94*sin(3.17*u)
      const py=y+v
      line('#17282d'+alphaHex(.86*alpha),3.3,[x,y,px,py])
      oval('#e6e7a4'+alphaHex(alpha),px,py,.97,2.61)
    }))
  }))
}
// Hanging strands gather in fissures and move in the wake of a gust.
function skirt(x,y,L,w,bend,limitL,i){
  const green=during(204+i,220+i,242+i*.49,251+i*.41)
  if(green<.004||L<42)return
  const light=mixInk('#7a9a45','#bb813a',step(227,250))
  const col=mixInk('#245038','#85432b',step(229,250))
  field(23,886+i*32,j=>{
    const f=rand(.21,.98)
    const side=j%2?1:-1
    const a=side*rand(.22,.47)*w+bend(f)
    const b=-limitL*f
    const reach=L+b
    if(reach<=0)return
    const power=step(0,97,reach)*green
    const length=rand(37,146)*power
    const sway=airAt(x+a,y+b,.11)
    const stem=new Path2D()
    stem.moveTo(a,b)
    for(let k=0;k<=9;k++){
      const u=k/9
      const s=(.27+.51*u)*sin(t*2.41+f*16-u*7)
      const dx=a+side*length*.096*u+length*u*u*(sway*.33+s*.049)
      const dy=b+length*u*.86+2.23*cos(u*7+f*21)
      stem.lineTo(dx,dy)
      if(k%2&&j%3){
        const r=power*(2+3*sin(u*PI))
        oval(k===5?light:col,dx,dy,r*.47,r*.92,-.52*side-.26*s)
      }
    }
    line(j%4?col+'cb':light+'a4',1.23*power,stem)
  })
}
