// Lower foreshore. A set of oblique breakers runs from the open channel
// (right) toward the pool outlet (left). The shore is shallow, so the
// wave runs up the rock quickly and drains through the gaps more slowly.
// All the crests, wet edges, trapped air and floating flotsam share this clock.
const waves=[
 [34.8,.48,169],[39.5,.85,173],[44.1,.66,166],[48.6,.45,149],
 [53.4,.69,161],[56.35,.61,168],[60.03,.93,184],[65.26,.53,154],
 [68.49,1,193],[73.94,.63,157],[76.07,.54,162],[80.79,.83,186],
 [85.75,.52,175],[90.13,.41,168],[106.1,.39,158],[111.7,.78,175],
 [116.8,.93,156],[121.3,.65,186],[125,.84,156],[131,.63,165]
]
const poolRocks=[
 // x, y, radius, exposed height, age of first mat, secondary summit
 [502,517,91,61,44,.41],[778,520,52,27,51,.42],[888,523,57,26,50,.33],
 [1165,520,83,24,47,.63],[1282,540,85,51,50,.3],[677,547,61,59,41,.64],
 [759,554,74,78,42,.28],[993,574,117,79,43,.28],[1122,585,43,36,54,.54],
 [1240,587,46,30,52,.38],[573,604,105,65,44,.61],[695,613,79,37,49,.15],
 [819,606,69,44,52,.19],[1191,637,82,60,54,.22],[1283,647,71,53,46,.22],
 [887,662,82,54,48,.28],[1067,686,98,32,53,.26],[479,700,91,71,49,.46]
]
function poolGarden(){
  const freeze=creek(-1)
  const living=during(36,54,83,104)
  const open=step(28,49)*(1-step(.187,.485,freeze))
  const cyan=step(40,62)*step(132,115)
  // Keep the wave clock moving beneath the winter cover. Resuming on the
  // first thaw frame must not require integrating the entire frozen period.
  if(t>=25)shoalSurf.state(t)
  if(open>.001){
    fade(open,()=>{
      poolLight(cyan,living)
      alluvium()
      fade(step(.41,.23,freeze)*(1-.978*step(2.38,7.1,bay.zoom)),()=>wavelets(living))
      if(t>43&&t<96)oxygenOasis()
    })
  }
  packIce(freeze)
  outflow()
  lowMist()
  for(let i=0;i<poolRocks.length;i++){
    const [x,y,w,h,first,twins]=poolRocks[i]
    if(!withinFrame(x,w*1.61+63)||abs(x-600-bay.left)>600/bay.zoom+w*1.51+33||y+54<bay.down+337.5-337.5/bay.zoom||y-h*1.3>bay.down+337.5+337.5/bay.zoom)continue
    reefStone(x,y,w,h,first,i,twins,open,living,freeze)
  }
  if(living>0){
    fade(.78*step(2.42,1.86,bay.zoom),()=>oxygenBloom(living))
    if(t>51&&t<88)escapeBubbles()
    field(64,5148,j=>{
      const focus=rand(49,88)
      const flow=peak(t,focus,.38)*step(8,3,bay.zoom)
      if(flow<.01)return
      const x=rand(690,1231),y=rand(518,635)
      const s=rand(1,5)*flow
      oval('#fff2b8',x,y,s,.67)
      if(j%3===0){
        glow(x,y,19,12,'#ffeda2',flow*.72)
        shape('#fffde6',[x-s*1.53,y,x-.65,y-.8,x,y-s*2.32,x+.44,y-.92,x+s*1.68,y,x+.52,y+.87,x,y+s*1.98,x-.47,y+.67])
      }
    })
  }
  if(freeze>.015&&freeze<.51)poolFrost(freeze)
}
// In the pool below the lip, gas builds around two crevices in the mat.
// Small beads join a larger bead before it breaks free and reaches the surface.
function oxygenBloom(strength){
  const chains=[[57.3,841,583,4.2],[61.92,1071,581,5.2],[65.41,1005,583,6.6],[70.35,978,580,8.1],[71.14,1048,578,5.47],[75.1,966,582,6.9],[78.16,1099,580,4.7],[82.1,997,582,4.11]]
  for(const [j,[time,x,y,size]] of chains.entries()){
    const age=t-time
    if(age< -2.7||age>3.01)continue
    const floating=step(-.31,1.12,age)
    const radius=size*.69*step(-2.69,.11,age)
    const xx=x+floating*(-12+3*sin(age*4+j))+3*sin(t*3+j)*floating*(1-floating)
    const surface=y+14-6*floating-shoalSurf.sample(shoalSurf.height,xx,y+9)
    const yy=surface+8*step(.82,-.25,age)-radius*.69+.87*sin(age*4.14+j)
    const v=step(.99,1.13,age)
    const m=sin(age*6)*.07*(.21+floating)
    fade(strength,()=>{
      if(age<.21)field(11,j+3456,i=>{
        const u=step(-2.65+i*.153,-1.56+i*.17,age)
        if(!u||u===1)return
        const a=rand(-46,45)*(1-u)
        const b=rand(-5,12)*(1-u)
        const r=sin(u*PI)*rand(.3,2.34)
        ring('#fffcad',.47,x+a,surface+5+b-r,r)
      })
      if(v<1){
        const rad=radius*(1-v)
        oval('#fff69843',xx,yy,rad*(1+m),rad*(1-m))
        ring('#fff5bd',.58,xx,yy,rad*(1+m),rad*(1-m))
        ring('#fffee6',1.02,xx,yy,rad*.74,rad*.73,3.54,4.32)
        oval('#ffffe9',xx+rad*.57,yy+rad*.25,.14*rad)
        glow(xx,yy,rad*4.7+.01,rad*4.01+.01,'#ffe97c',.42*(1-v))
      }
      if(age>.99){
        const d=age-.99
        for(let k=0;k<3;k++){
          const u=step(k*.16,1.38+k*.31,d)
          if(!u||u===1)continue
          ring('#e9ffc7'+alphaHex(.87*(1-u)),1.21,xx-(d-.31)*8,surface,(.2+u*7)*radius,(.2+u)*radius)
        }
        field(11,364,j=>{
          const u=limit(d/rand(.3,.93))
          if(u>=1)return
          const a=xx+u*rand(-4.2,3.1)*radius,b=surface-4*u*(1-u)*rand(4,23)
          oval('#fffecd',a,b,rand(.41,1.66)*(1-u),1.58*(1-u))
        })
      }
    })
  }
}
function poolFrost(ice){
  const chill=step(.018,.63,ice)
  const flow=step(.51,.29,ice)*step(110,103)
  field(35,2345,i=>{
    const x=rand(610,1320),y=rand(481,685)
    const area=rand(13,73)
    const onset=78+(x-639)*.012+rand(-1,3)
    const u=step(onset,onset+3.87)*step(108+rand(0,6),98)
    const f=chill*u*step(475,612,y)*step(0,1,1.38-.34*noise(x/92,y/42))
    if(f<.006)return
    const w=area*f,d=w*.25
    const seam=step(.27,.81,ice)
    fade(f*flow,()=>{
      oval('#88bbd298',x,y,w,d)
      if(seam>0){
        shape('#deedf6'+alphaHex(seam*.81),[x-w,y,x-w*.41,y-d*.89,x+w*.71,y-d,x+w,y,x+w*.47,y+d*.71,x-w*.22,y+d*.83])
      }
      frostCoral(x,y,area,f*.8)
    })
  })
}

// The last fall carries grit from the terraces. Fine material follows
// the current through two gaps in the outcrops. Heavier grains roll
// along the near edge and come to rest in the microbial bed.
const poolBranches=[
  polyline([614,535,619,551,659,569,709,580,776,577,809,581,866,577,904,591,960,598,1007,612,1090,616]),
  polyline([615,533,584,545,526,559,482,551,425,569,372,577,291,580])
]
function alluvium(){
  if(t<35||t>=65.83)return
  const swell=shoalSurf
  const {height,sample}=swell
  // Samples are transported along the channel. A packet's amplitude
  // comes from the discharge when it passed through the lowest notch.
  function locus(side,age,offset,slow=1){
    const elapsed=age/slow
    const distance=1-exp(-.114*elapsed)
    const f=distance*1.49
    const [x,y]=poolBranches[side](f)
    const spread=step(0,.47,f)
    const z=sin(elapsed*3.68+offset*1.67)
    const eddy=sin(2.3*t-.033*x+1.14*offset)
    const surge=12*sin(t*1.7+.018*x)+9.1*cos(.04*x+1.33*t)
    const px=x+spread*(surge+z*6+offset*21)
    const pz=y+offset*(6.41+1.9*spread)+.94*eddy+1.78*z
    const lift=sample(height,px,pz)
    const py=pz-.78*lift+1.37*cos(t*2.1+px*.08)
    return [px,py,step(1,.684,f)*step(0,.163,f)]
  }
  const sun=bay.sunX+bay.left
  const day=step(3.84,1.94,bay.zoom)*during(35,39,61.13,65.71)
  if(day<.005)return
  fade(day,()=>{
    for(let side=0;side<2;side++){
      // Stagger the strips so that ears of clear water show through.
      for(let j=0;j<7;j++){
        const a=habit(j*143+side*79)
        const offset=(j-3)*.29
        const slow=.87+a*.35
        const span=9.48
        const u=loop((t-31)/span+a)
        const v=1/11+.004*sin(.93*t+j)
        for(let k=0;k<11;k++){
          const s=loop(u+k*v)
          const age=s*9.48
          const [x,y,level]=locus(side,age,offset,slow)
          if(level<.02||!inLens(x,y,52))continue
          const q=poolFlux(4,t-age)
          const sunlit=peak(x,sun+age*43,129)
          const color=j%3===1?'#69ffd3':j%3?'#e49846':'#ffd779'
          const cloud=step(.21,1.4,q)*level*(.4+.6*sunlit)
          if(cloud>.02)glow(x,y,24+27*a,5.1+11*a,color,cloud*.138)
        }
      }
    }
    field(343,15527,i=>{
      const u=loop(rand()+t*rand(.072,.109))
      const age=u*12.49
      const side=i%5===0?1:0
      const [x,y,w]=locus(side,age,rand(-1.52,1.62),rand(.71,1.22))
      if(w<.001||!inLens(x,y,42))return
      const q=step(.21,1.18,poolFlux(4,t-age))
      const a=q*w*sin(u*PI)
      const shimmer=step(-.34,.94,sin(5.32*t+i))*(.27+.73*peak(x,sun+age*47,191))
      const r=rand(.22,1.73)*sqrt(a)
      const dust=i%7===1?'#ffb473':i%4?'#ffeba1':'#cd815d'
      oval(dust+alphaHex(a*(.23+.62*shimmer)),x,y,r*1.6,r*.79,.27*sin(t*2.71+i))
      if(i%7===0&&r>.1)glow(x,y,r*11,r*4,dust,shimmer*.33)
    })
  })
}
// Backlighting catches the finest drops in the breeze below the last
// step. They drift more readily than the large drops in the splash.
function lowMist(){
  if(t<39||t>60||!inLens(638,493,147,122))return
  const sun=bay.sunX+bay.left
  const angle=peak(sun,641,86)
  const strength=during(39,46,54,59.8)*angle
  if(strength<.005)return
  const q=step(.2,1.17,poolFlux(4,t-.31))
  glow(624,522,141,61,'#ffc789',(.12+.26*q)*strength)
  fade(strength,()=>{
    field(147,6775,i=>{
      const f=loop(t*rand(.36,.81)+rand())
      const v=step(.18,1.29,poolFlux(4,t-2.17*f))
      const lag=f*f
      const x=618+rand(-42,38)+65*f+41*lag+13*sin(t*2.1+i)*f
      const y=531-f*rand(14,68)-13*sin(f*PI)+7*lag
      const k=sin(f*PI)*(.27+.73*v)
      if(i<42){
        const extent=rand(8,33)+f*14
        glow(x,y,extent,extent*rand(.43,.87),i%3?'#ffe2a7':'#ffbc8b',k*.16)
      }else{
        const r=rand(.39,1.54)*k
        const intensity=step(-.61,.42,sin(t*3.17+i))
        oval('#fffcc3'+alphaHex(.84*intensity),x,y,r)
        if(i%7===0&&r>.21)glow(x,y,r*6,r*6,'#fff4b6',intensity*.74)
      }
    })
  })
}
