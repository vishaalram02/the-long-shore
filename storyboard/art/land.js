// A frond adds length at its apex. The axis of every formed node depends
// on its station along the frond, never on the moving tip. The tiny folded
// spear above the last pair of leaves opens separately.
function fernTip(x,y,angle,open,size,col,light,hook=false){
  if(size<.05)return
  const turn=(hook?1:.46)*(1-open)
  place(x,y,size,angle,()=>{
    const h=7.36+2.47*open
    const b=9.46*turn
    const p=new Path2D()
    p.moveTo(-1.6,-.86)
    p.bezierCurveTo(h*.46,-2.77,h+2*b*.68,-2+2*turn,h+b*.47,b)
    p.quadraticCurveTo(h*.67,1.48+b*.68,-1.6,.86)
    shape(col,p)
    const rim=new Path2D()
    rim.moveTo(-1.63,-.45)
    rim.quadraticCurveTo(h*.85,-.86,h+b*.49,b-.52)
    line(light,.93,rim)
    // Two scales protect the spear. They open a few degrees as the
    // spear lengthens. No leaflet inherits the curve of this tip.
    if(turn>.02)for(const s of [-1,1]){
      const end=5.91+1.79*(s+1)
      shape(s>0?col:light,[-1,.82*s,2,(-.31+3.17*s)*turn,end,1.69*turn,2,.35*s])
    }
  })
}
function fern(x,y,s,angle,col,light=col,width=1,growth=1,wilt=0,id=0){
  if(growth<=0||wilt>=1)return
  const side=Math.sign(s)
  const seed=id*573+Math.round(x)*19
  const variety=habit(seed+92),veil=habit(seed+77)
  const nodes=19+floor(variety*6)
  const formed=limit(growth*1.124)
  const full=nodes*formed
  const x0=windWorld(x)+side*61
  const sway=breeze(x0,y-141,.063)
  const drag=breeze(x0-17*side,y-58,.39)
  const length=176+43*habit(seed+13)
  const arc=.94+.7*veil
  const tilt=-1.06+.24*habit(seed)
  const vane=.19+.19*variety
  const density=step(0,.14,growth)
  const widthScale=width*(.83+.31*habit(seed+81))
  place(x,y,s,angle,()=>{
    const spine=[0,0],leaves=[new Path2D(),new Path2D()]
    let px=0,py=0,theta=0
    for(let i=1;i<=Math.ceil(full);i++){
      const f=min(i,full),u=f/nodes
      const wind=(.118*drag+.18*sway*u)*side*u
      // As weight builds, the blade bows outward ever so slightly.
      const load=.103*u*step(.34,.94,growth)+wilt*(.19+.71*u)
      theta=tilt+arc*(.74*u+.26*u*u)+wind+load+.024*sin(t*2.19+id-u*7)*u
      const sa=sin(theta),ca=cos(theta)
      const dist=length/nodes*(1+.14*cos(PI*u))*min(1,f-i+1)
      px+=dist*ca
      py+=dist*sa
      spine.push(px,py)
      if(i<3||i>full)continue
      for(const k of [-1,1]){
        const serial=seed+311*i+83*k
        const bud=u*.88+.016+.029*habit(serial)
        const open=step(bud,min(1,bud+.164),growth)
        if(open<.007)continue
        const wilted=step(.16+.22*habit(serial+14),1,wilt)
        const r=widthScale*(pow(1-u,.61)*45+3)*(.83+.23*habit(serial+18))
        const spread=step(.021,.91,open)
        const lift=(k>0?1.07:.88)*r*spread
        const b=lift*k*(.48+.56*open)*(1-.42*wilted)
        const lean=.047*sin(t*2.43-.41*i+id)
        const a=r*(.94+lean-.23*open)*spread
        const span=(4.74+2.3*variety)*open*(1-.51*wilted)
        const down=lift*(wilted*vane+lean)
        const p=leaves[(i+id+(k+1)*2)%6===0?1:0]
        p.moveTo(px-1.73*ca*open,py-1.73*sa*open)
        const mx=px+ca*a*.33-sa*b*.54,my=py+sa*a*.33+ca*b*.54
        p.quadraticCurveTo(mx-ca*span,my-sa*span+down*.33,px+ca*a-sa*b,py+sa*a+ca*b+down)
        p.quadraticCurveTo(mx+ca*span*1.26,my+sa*span*1.26+down*.17,px+ca*3.4*open,py+sa*3.4*open)
        p.closePath()
      }
    }
    shape(col,leaves[0]);shape(light,leaves[1])
    line(col,2.63*density,spine)
    line(light,.85*density,spine)
    fernTip(px,py,theta,step(.41,1,growth),density*.83,col,light)
  },abs(s))
}

function grasses(x, y, w, h, col, n, tilt = 0, growth=1) {
  const flow=breeze(windWorld(x),y,.29)
  const blades=new Path2D()
  for(let i=0;i<n;i++){
    const px = rand(x, x + w),
      py = y + rand(-0.15, 0.18) * h,
      reach = rand(0.27, 1) * h,
      v = growth===1 ? reach : reach*step(.37*habit(121*i+floor(px)),.57+.43*habit(233*i+floor(px)),growth)
    const sway=.26*flow+.11*sin(px*.02+1.62*t+py*.01)+.036*sin(px*.04+3.31*t)
    const dx=rand(-.42,.42)*v+tilt*v+sway*v
    const drop=.071*v*abs(sway)
    blades.moveTo(px,py)
    blades.quadraticCurveTo(px+dx*.045,py-v*.58,px+dx,py-v+drop)
    blades.quadraticCurveTo(px+dx*.27,py-.68*v,px+v*.06,py)
    blades.closePath()
  }
  shape(col,blades)
}
