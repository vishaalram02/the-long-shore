// A monotone geological clock in years before the film's present (2026).
// The anchors include every chapter's pictured date and the actual frame
// of the impact. Time decelerates dramatically on the human shore.
const strikeTime=355.24
const epochs=[
  [0,4.54e9],[11,4.50e9],[23,4.32e9],[38,3.98e9],[42,3.8e9],[55,3.48e9],
  [65,3.12e9],[72.75,2.4e9],[81,1.42e9],[87,894e6],[92,710e6],[97,665e6],
  [102,640e6],[112,635e6],[122,609e6],[142,565e6],[154,536e6],[171,505e6],
  [182,455e6],[194,403e6],[206,375e6],[219,337e6],[236,310e6],[249,290e6],
  [260,254e6],[264,252e6],[270,243e6],[278,212e6],[294,167e6],[303,150e6],
  [318,125e6],[328,113e6],[339,90e6],[351,67e6],[354.03,66.01e6],[strikeTime,66e6],[360,65.99e6],
  [366,63e6],[376,49e6],[386,27e6],[397.2,8e6],[408,3.9e6],[414,1.75e6],
  [423,155000],[430,36000],[436,20000],[447,15000],[455,11200],[466,3600],
  [474,870],[480,526],[490,430],[495,406],[512,376],[518,256],[522,205],
  [525,156],[536,150],[546,143],[554,113],[561,84],[571,56],[577,20],
  [582,13],[588,6],[594,0],[600,0]
]
const yearsBefore=monotonePath(epochs)
// Keep the clock legible at both ends of the time scale. Only round
// the displayed years. The globe, era labels and cueing share one time.
const integerYears=new Intl.NumberFormat('en-US',{maximumFractionDigits:0})
function ageWords(seconds){
  const n=yearsBefore(seconds)
  if(n<.5)return ['Present','day']
  const past=n<1.5?'year ago':'years ago'
  // Keep a single fractional column across this scale. A brief "9"
  // between 9.1 and 8.9 would knock the whole line backwards and forwards.
  if(n>=999.5e6)return [(n/1e9).toFixed(1)+' billion',past]
  if(n>=999500)return [(n/1e6).toFixed(n<9.95e6?1:0)+' million',past]
  const precision=n>=100000?1000:n>=10000?100:n>=1000?10:1
  return [integerYears.format(Math.round(n/precision)*precision),past]
}
const ageText=s=>ageWords(s).join(' ')

// Boundaries in millions of years, following the International
// Chronostratigraphic Chart v2024/12. The animation is illustrative.
const ages=[
  [4031,'Hadean Eon'], [3600,'Archean','Eoarchean'],[3200,'Archean','Paleoarchean'],
  [2800,'Archean','Mesoarchean'],[2500,'Archean','Neoarchean'],
  [1600,'Proterozoic','Paleoproterozoic'],[1000,'Proterozoic','Mesoproterozoic'],
  [720,'Proterozoic','Tonian'],[635,'Proterozoic','Cryogenian'],
  [538.8,'Proterozoic','Ediacaran'],[486.85,'Paleozoic','Cambrian'],
  [443.1,'Paleozoic','Ordovician'],[419.62,'Paleozoic','Silurian'],
  [358.86,'Paleozoic','Devonian'],[298.9,'Paleozoic','Carboniferous'],
  [251.902,'Paleozoic','Permian'],[201.4,'Mesozoic','Triassic'],
  [143.1,'Mesozoic','Jurassic'],[66,'Mesozoic','Cretaceous'],
  [23.04,'Cenozoic','Paleogene'],[2.58,'Cenozoic','Neogene'],
  [.0117,'Cenozoic','Pleistocene'],[0,'Cenozoic','Holocene']
]
function eraAt(seconds){
  const year=yearsBefore(seconds)
  const [,eon,period]=ages.find(a=>year>=a[0]*1e6)||ages.at(-1)
  return eon+(period?'  ·  '+period:'')
}

// Each line belongs to a change the viewer can see, not a chapter
// boundary. Leave each one on screen long enough to read at a glance.
const cues=[
  [0,'Molten rock spills across a young Earth.'],
  [6.23,'Falling rock punches through the cooling crust.'],
  [13.5,'Dark plates form where lava meets the air.'],
  [21.4,'Steam gathers above the hot shore.'],
  [29.3,'The first raindrops vanish on contact.'],
  [36.4,'The surface cools enough for water to collect.'],
  [44.6,'Streams cut a path through the basalt.'],
  [52.7,'Each tide leaves a little sand on the microbial mats.'],
  [60.1,'The mats trap sediment, building layers of stone.'],
  [68.4,'Bubbles of oxygen gather in the shallows.'],
  [76,'Oxygen begins to accumulate in the air.'],
  [84.4,'Snow settles on the high ground.'],
  [92.1,'Ice spreads toward the equator.'],
  [101,'Water finds a way beneath the ice.'],
  [108.2,'Meltwater pours over the edge of the shelf.'],
  [116.2,'The falling water pulls air deep into the sea.'],
  [124.6,'The last bubbles rise into the light.'],
  [132.5,'Soft bodies take root on the seafloor.'],
  [141,'Branching fronds sway in the current.'],
  [149.7,'Small swimmers move above the fronds.'],
  [158.4,'Animals with eyes hunt in the open water.'],
  [166.2,'Anomalocaris swims by rippling its side flaps.'],
  [174.4,'Small animals crowd together as the hunter passes.'],
  [182.5,'Schools of fish move into sunlit shallows.'],
  [190.8,'Plants spread along the water’s edge.'],
  [199.9,'A broad head breaks the surface.'],
  [205.8,'Paired fins brace against the muddy bottom.'],
  [212.9,'A griffinfly settles on a reed.'],
  [218.6,'Swamp forests spread along the banks.'],
  [225.3,'Giant insects hunt above the water.'],
  [233.2,'Another hunter lunges from below.'],
  [241.02,'The wind picks up in the canopy.'],
  [249.4,'The wetlands dry as the climate warms.'],
  [257.2,'Eruptions darken the sky above Pangaea.'],
  [262.73,'Earth’s largest mass extinction ends the Permian.'],
  [267.43,'A green shoot rises through the ash.'],
  [273.35,'Pairs of leaflets open along the frond.'],
  [280.3,'Conifers spread as the forest recovers.'],
  [289.2,'Pterosaurs glide over the new canopy.'],
  [296.5,'A herd of sauropods wades into the channel.'],
  [302.2,'A long neck dips to the water.'],
  [309.1,'The smaller animals follow in the adult’s wake.'],
  [315.9,'Flowering plants spread through the forest.'],
  [321.7,'A beetle flies up from the water’s edge.'],
  [327.9,'Petals open around a ring of stamens.'],
  [334.7,'The beetle lands and folds its wings.'],
  [340.1,'Pollen clings to the beetle as it leaves.'],
  [347.3,'A point of light grows above the trees.'],
  [strikeTime,'An asteroid strikes what is now Mexico.'],
  [360.8,'Dust and ash block the sunlight.'],
  [367.6,'A small mammal ventures out of shelter.'],
  [376.8,'Birds return to the bare branches.'],
  [383.6,'The river opens into a wider sea.'],
  [390.1,'Whales surface for air among the seabirds.'],
  [395.83,'A calf breaks clear of the water.'],
  [402.3,'The last flukes slip beneath the waves.'],
  [412.6,'As ice sheets grow, sea level falls.'],
  [421.1,'Grazers cross the newly exposed grassland.'],
  [429.2,'Mammoths leave a trail through the snow.'],
  [437.2,'A trunk probes the snow for grass.'],
  [444.3,'People carry fire across the cold plain.'],
  [451.6,'The thaw opens channels through the ice.'],
  [458.6,'Spruces take root along the retreating ice.'],
  [466.21,'The rising sea fills the river valley.'],
  [472.6,'Lenape communities travel the estuary by canoe.'],
  [478.3,'Birds lift from the water ahead of the paddlers.'],
  [485.8,'Smoke rises over bark-covered homes on the far shore.'],
  [492.4,'Dutch ships enter the Lenape homeland.'],
  [500.6,'New Amsterdam grows along the waterfront.'],
  [509.6,'Wind fills the sails and turns the mill.'],
  [514.91,'Canoes and merchant ships share the river.'],
  [521.71,'Steam power comes to the East River.'],
  [527,'Stone towers rise from the riverbed.'],
  [534.7,'Workers spin wire into suspension cables.'],
  [540.3,'The two halves of the roadway draw together.'],
  [546,'The Brooklyn Bridge opens in 1883.'],
  [553.6,'Steel frames carry buildings above the rooftops.'],
  [561.9,'Traffic streams along the waterfront.'],
  [570.2,'Glass towers catch the evening light.'],
  [578.2,'A spire rises over Lower Manhattan.'],
  [586.2,'Windows light up along the river.'],
  [594,'A ferry crosses the East River in New York City.']
]
function cueAt(s){
  let i=0
  while(i+1<cues.length&&cues[i+1][0]<=s)i++
  return i
}
