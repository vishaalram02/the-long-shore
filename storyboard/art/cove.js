// Absolute time in seconds. Objects read the same environmental parameters,
// whether the viewer plays through, seeks or winds the clock backwards.
let playhead=0, bay
const limit=x=>clamp(x,0,1)
const ramp=(a,b,q=playhead)=>limit((q-a)/(b-a))
const step=(a,b,q=playhead)=>smooth(a,b,q)
const during=(a,b,d,e,q=playhead)=>step(a,b,q)*step(e,d,q)
const peak=(q,m,width)=>exp(-(((q-m)/width)**2))
function keyPair(points,x=playhead){
  let i=1
  while(i<points.length-1&&points[i][0]<x)i++
  const a=points[i-1],b=points[i]
  return [a,b,ramp(a[0],b[0],x)]
}
// Ease through a series of scalar or vector waypoints. A tangent on a
// through-point is shared by the intervals to the left and right of it.
function travel(points,x=playhead){
  let i=1
  while(i<points.length-1&&points[i][0]<x)i++
  const a=points[i-1], b=points[i],before=points[i-2]||a,after=points[i+1]||b
  const w=b[0]-a[0],u=ramp(a[0],b[0],x),v=1-u
  const tangent=(p,q,j)=>((q[j]-p[j])/(q[0]-p[0]))*w
  return a.slice(1).map((a0,n)=>{
    const j=n+1
    const ma=(a0-before[j])*(b[j]-a0)<=0?0:tangent(before,b,j)
    const mb=(b[j]-a0)*(after[j]-b[j])<=0?0:tangent(a,after,j)
    return lerp(a0,b[j],u*u*(3-2*u))+u*v*(v*ma-u*mb)
  })
}
// A one-dimensional path with precomputed harmonic tangents. This keeps
// the clock, or an animal decelerating into a rest, from running backwards.
function monotonePath(keys){
  const end=keys.length-1
  const slope=k=>(keys[k+1][1]-keys[k][1])/(keys[k+1][0]-keys[k][0])
  const speed=keys.map((key,k)=>{
    if(!k)return slope(0)
    if(k===end)return 0
    const a=slope(k-1),b=slope(k)
    return a*b>0?2*a*b/(a+b):0
  })
  return second=>{
    let i=0
    while(i<end-1&&second>keys[i+1][0])i++
    const p=keys[i],q=keys[i+1]
    const h=q[0]-p[0],u=ramp(p[0],q[0],second),v=1-u
    return lerp(p[1],q[1],u*u*(3-2*u))+h*u*v*(v*speed[i]-u*speed[i+1])
  }
}
const grad=(points,q=playhead)=>{
  const [a,b,k]=keyPair(points,q)
  return lerp(a[1],b[1],smooth(0,1,k))
}
const digits=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0'))
const byte=v=>digits[clamp(Math.round(v),0,255)]
const alphaHex=a=>byte(a*255)
const pigment=new Map()
function rgba(hex){
  let rgb=pigment.get(hex)
  if(!rgb){
    rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
    // Interpolated colours can be unique to one frame. Do not retain
    // every shade in the ten-minute history across repeated playbacks.
    if(pigment.size>=8192)pigment.clear()
    pigment.set(hex,rgb)
  }
  return rgb
}
function mixInk(a,b,k){
  if(k<=0)return a
  if(k>=1)return b
  const A=rgba(a),B=rgba(b)
  return '#'+byte(lerp(A[0],B[0],k))+byte(lerp(A[1],B[1],k))+byte(lerp(A[2],B[2],k))
}
function rgbInk([r,g,b]){
  return '#'+byte(r)+byte(g)+byte(b)
}
function mixLight(a,b,k){
  return [lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)]
}
// Delay rounding until paint. The sky and the globe retain fractions of
// a shade, while the small strokes can still be batched by ink colour.
function paletteAt(rows,x=playhead){
  const [a,b,k]=keyPair(rows,x)
  const f=smooth(0,1,k)
  return a.slice(1).map((col,i)=>mixLight(rgba('#'+col),rgba('#'+b[i+1]),f))
}
function seed(id,draw){
  const backup=r
  r=mulberry32(id)
  draw()
  r=backup
}
function field(n,id,draw){
  const backup=r
  for(let j=0;j<n;j++){
    r=mulberry32(id+j*61247)
    draw(j)
  }
  r=backup
}
function between(x0,y0,x1,y1,k){return [lerp(x0,x1,k),lerp(y0,y1,k)]}
// Follow a broken line by length. Useful for lava, tributaries, the bridge
// rigging and other things that advance along an actual path.
function trace(points,progress){
  if(progress>=1)return points
  let dist=0, lengths=[]
  for(let i=2;i<points.length;i+=2){
    dist+=hypot(points[i]-points[i-2],points[i+1]-points[i-1])
    lengths.push(dist)
  }
  const result=points.slice(0,2)
  const target=dist*max(0,progress)
  let prev=0
  for(let i=0;i<lengths.length;i++){
    const j=i*2,l=lengths[i]
    const u=min(1,(target-prev)/max(l-prev,.0001))
    result.push(...between(...points.slice(j,j+4),u))
    if(u<1)break
    prev=l
  }
  return result
}
function pen(col,width,points,progress){
  if(progress>0&&width>.04)line(col,width,trace(points,progress))
}
// The sun, sky, reflected light, water, distant relief, stone, deepest ink.
// A single continuous tint schedule controls everything that shares the light.
const tones=[
[0, '181835','e35635','ffe6a0','ff8939','861e38','95404a','532139','1f1930'],
[14,'251732','ff8e39','fff3b2','ffba4c','b22b25','be422d','6d1e2e','24192e'],
[27,'4a2a43','ef7542','ffd491','dc7048','532641','984448','542939','24223a'],
[41,'353e60','e5ad97','ffdfab','e3af96','263652','846478','47516e','1b2848'],
[57,'a8b2b8','ffe6b6','fff4bb','f7dba9','285267','988493','51566b','192c4c'],
[79,'9bcec5','ffdda4','fc763c','ffdea1','1c4663','639a98','305e63','163650'],
[96,'779eb6','f6f2df','fff8e2','f2ebd9','19477a','82a4bf','45648d','233859'],
[111,'5a7ea5','fff2d9','fffbe6','dee9f2','1a466a','8dabc7','49759b','14355e'],
[125,'26577a','85c6c8','fffee1','6cb1ba','0d2545','447d94','2e576e','122443'],
[138,'316f83','295d7b','ffffd4','326681','101933','265376','203657','101530'],
[152,'418b96','436d81','ffffd4','387593','101d41','29647b','254563','111934'],
[170,'77d8c3','6fc4b6','fff6c8','69c4b4','102949','327689','275477','122340'],
[188,'73c9ba','9addc0','fff6ce','84d2b5','123e55','518487','336b61','1b3643'],
[204,'c0d7b7','ffdf91','ff7934','ffdb93','366160','729468','51684b','203938'],
[225,'97bc8c','ffe09b','fff2b4','eed092','26463f','85944f','4b693e','173333'],
[239,'77997b','fff0a5','fff2ae','eed481','1b3c3d','7e9b61','436847','132c31'],
[253,'b3875c','fbb85f','ffd77f','ffc179','643539','966242','704534','342131'],
[266,'611e35','ff7632','ffcd60','f87529','3e1b32','922832','602033','221829'],
[278,'723744','ffaf67','fff490','e2855b','3a293c','9f5244','663440','2e2030'],
[292,'86b9b2','ffdeac','f66538','ffcf8b','235660','7da18c','487565','193341'],
[312,'7ab4c2','ffdc99','ff7840','f6ca81','204650','7b9978','356153','17323a'],
[340,'a3d0c6','ffeaad','ff843b','fff5bf','245663','8fa276','397555','183540'],
[352,'8fbebd','ffdea4','ff7136','ffdd9b','30535a','759681','3e6857','1c333a'],
[356,'572941','ff9d57','fffaba','ffae59','522239','ae4235','782338','311832'],
[363,'161629','9c4841','ff8d53','944439','14182c','522538','302034','141328'],
[371,'111733','515470','efa483','64647a','09172c','343452','25243d','10132b'],
[382,'64768c','ffbd95','ffe6a5','efb482','2b4661','82647a','48516a','1f233e'],
[399,'7bc0cc','fff0bf','fd7935','ffe4ac','114269','60919f','466481','192d50'],
[414,'6f99bf','f7e4cd','fff3c3','e2e9ec','304a76','94a4bb','607292','233055'],
[433,'435787','ffcb94','fff1ca','ffbd8f','514974','9e8a9a','785471','302343'],
[450,'101f49','6282aa','ecf2fc','7897b5','102044','465e87','304366','131c39'],
[464,'536b92','ffb785','ffedbf','f7bc99','263561','9b777d','735f68','292239'],
[482,'abc9bd','ffe5aa','f67239','f4dbac','335d70','729974','416554','1d3540'],
[503,'e2dfc8','ffd395','f3632a','ffd49d','365570','7e947e','446269','26334b'],
[525,'efdebe','ffbf82','f5542e','ffbe76','414d70','ad8373','825750','2c243d'],
[544,'b5b1b1','ffc18a','ffe8a8','f7bd84','403859','a07b81','785465','312346'],
[561,'838ea8','ffb875','ffedaa','eeb58e','394572','9c7282','71516e','302847'],
[581,'526d96','ffac7d','fff19f','df9288','28446a','95688a','564264','212345'],
[600,'3e5d89','ffab78','fff5bc','e58475','2a4773','806283','48476a','152345']
]
function environment(){
  const spectrum=paletteAt(tones)
  const [sky,haze,orb,reflection,deep,hill,stone,shadow]=spectrum.map(rgbInk)
  const [left,down,zoom]=travel(cameraTrack)
  const dive=step(168,617,down)
  const [sunX,sunY,rad]=travel([
   [0,289,279,91],[21,355,309,94],[41,399,307,60],[77,458,223,70],[109,527,257,65],
   [141,595,277,67],[195,522,205,73],[215,421,245,80],[242,375,231,69],
   [268,451,308,89],[290,390,256,77],[312,334,252,76],[343,301,226,72],
   [369,396,401,48],[394,483,245,73],[428,371,288,67],[441,324,437,60],[448,315,470,52],
   [458,313,410,48],[477,381,266,77],[502,451,260,84],[531,555,254,71],
   [554,609,264,66],[574,664,282,62],[600,689,316,61]
  ])
  const horizon=405+(2.4*sin(t*.23)+6*sin(t*.047))*(1-.74*step(450,491))-14*step(455,486)
  const cold=during(78,103,107,134)
  const winter=during(402,426,449,476)
  const hot=step(36,12), fire=during(246,266,270,286)
  const black=during(351.5,358,372,391)
  const sunHeight=sunY-82*dive
  const env={spectrum,sky,haze,orb,reflection,deep,hill,stone,shadow,dive,sunX,sunY:sunHeight,rad,
    zoom,left,down,horizon,cold,winter,hot,fire,black,
    snow:max(cold,winter),night:during(434,448,454,473)+.76*step(538,599),
    forest:during(196,232,237,259),jungle:during(275,297,351,362),
    bank:during(179,211,363,404),tide:step(441,480)
  }
  return env
}
// A single camera in landscape coordinates. The fall and the ascending shoal
// are on the same spatial path as the camera, so objects leave at the edge.
const cameraTrack=[
 [0,0,0,1.014],[3.48,2,-7,1.027],[8.6,-15,23,1.092],[13.94,9,40,1.22],
 [19.82,78,60,1.397],[25.8,120,71,1.455],[32,136,28,1.279],[37,153,7,1.171],
 [42,167,53,1.322],[49,184,79,1.393],[53,201,107,1.516],
 [57,208,144,1.679],[60.1,221,169,1.813],[63.9,253,192,2.001],
 [67.4,312,217,2.267],[71.05,381,228,2.486],
 [74.84,453,225,2.523],[77.76,502,211,2.382],[81.83,546,176,2.026],
 [86.7,562,111,1.514],[91,559,57,1.242],
 [97,554,2,1.027],[102,556,-8,1.038],[107,571,1,1.069],[112,617,32,1.119],
 [118,696,89,1.161],[122,802,174,1.187],[126,913,324,1.19],[130,1051,512,1.164],
 [137,1307,693,1.123],[144,1457,728,1.06],
 [152,1610,703,1.06],[160,1840,704,1.108],[170,2220,697,1.073],
 [175,2469,678,1.051],[180,2704,625,1.045],[185,2916,533,1.059],[192,3162,338,1.092],
 [199,3349,161,1.146],[206,3453,58,1.147],[211,3477,53,1.158],[213.98,3506,65,1.239],
 [216.91,3523,79,1.379],[218.53,3550,51,1.327],[220.7,3636,11,1.14],[224,3761,14,1.04],[229,4014,2,1.095],
 [233,4136,61,1.154],[235.3,4202,76,1.178],[239,4263,4,1.11],[243,4294,-23,1.081],
 [248,4300,-27,1.073],[253,4309,3,1.043],[258,4323,35,1.09],[264,4332,32,1.133],
 [270,4355,79,1.27],[276,4370,105,1.39],[281,4405,74,1.272],
 [284,4450,63,1.207],[294,4840,5,1.07],[303,5060,0,1.051],
 [317,5352,2,1.05],[323,5391,5,1.09],[328,5422,-6,1.17],
 [332,5484,-53,1.45],[335.23,5532,-66,1.819],[339.24,5574,-77,2.164],
 [342.51,5587,-81,2.252],[344.71,5586,-113,2.04],[347.03,5543,-101,1.55],
 [350.48,5491,-45,1.14],[354,5480,-18,1],[363,5480,-18,1],[372.26,5612,97,1.394],[376.37,5675,91,1.363],
 [381,5741,66,1.24],[384,5855,29,1.162],[389,6342,19,1.074],
 [394,6786,2,1.026],[399,6940,0,1.037],[414,7240,-25,1],
 [424,7290,-25,1],[438,7580,6,1.073],[449,7850,56,1.16],
 [454,7881,63,1.185],[459,7900,43,1.14],[470,8020,11,1.05],[484,8362,4,1.03],
 [495,8566,14,1.06],[510,8800,12,1.07],[527,8940,-5,1.03],
 [542,8940,-31,1],[554,8940,-39,1],[566,8940,-64,1],
 [577,8940,-99,1],[581.3,8940,-102,1],[600,8940,-102,1]]
// Objects in a plane are always attached to a world-space coordinate.
// Place the plane origin at the chosen point on the main camera track.
function depth(parallax,draw,origin=0,vertical=1){
  const {zoom,left,down}=bay
  const scale=1+(zoom-1)*parallax
  c.save()
  c.translate(600,337.5)
  c.scale(scale,scale)
  c.translate(-600-(left-origin)*parallax,-337.5-down*vertical)
  draw()
  c.restore()
}
// Inverse of the corresponding horizontal transform in depth().
// Expose the same stretch of river to the near and distant stands.
function viewSpan(parallax,origin=0){
  const {left,zoom,aperture}=bay
  const scale=1+(zoom-1)*parallax
  const half=aperture?aperture[1]*.5:600
  const shift=aperture?aperture[0]+half-600:0
  return [600+(left-origin)*parallax+shift/scale,half/scale]
}
function onScreen(x,margin=100){return x>bay.left-margin&&x<bay.left+1200+margin}
function rim(fn,from=-24,to=1220,inc=5){
  const p=[]
  for(let x=from;x<=to;x+=inc)p.push(x,fn(x))
  return p
}
function ribbon(fn,base,ink,from,to,dx=5){
  const p=rim(fn,from,to,dx)
  return shape(ink,[...p,p.at(-2),base,p[0],base])
}
const nearest=s=>max(0,scenes.findLastIndex(d=>d.start<=s))
const center=i=>scenes[i].focus
function exposure(second) {
  const i=nearest(second)
  let a=Math.max(0,i-(second<center(i)?1:0))
  let b=Math.min(scenes.length-1,a+1)
  return [a,b,a===b?0:ramp(center(a),center(b),second)]
}
const submerged=i=>i===4||i===5
function paint(canvas,index,time=0){
  journey(canvas,center(index),center(index)+time)
}

// Cull against the actual camera rectangle, including close focus.
// Margins include the maximum reach of the drawing around its pivot.
function withinFrame(x,radius){
  return bay.frameX===undefined||abs(x-bay.frameX)<=radius+bay.frameHalf
}
function inLens(x,y,radius,ry=radius){
  return abs(x-(600+bay.left))<=radius+600/bay.zoom&&
    abs(y-(337.5+bay.down))<=ry+337.5/bay.zoom&&withinFrame(x,radius)
}
