// Each entry pairs a span of film with one time to illustrate it in the index.
const scenes = [
  [
    0,
    11,
    "A sea of fire",
    "4.5 billion years ago",
    "Young Earth",
    "Lava spills over the lip of a volcano. As the surface cools, dark plates of rock drift apart and expose the glow beneath them.",
    "Clouds thicken above the hot ground. The first rain hisses away. More drops follow, until a stream can hold its course down the slope.",
    "Earth forms from collisions among smaller bodies in the young Solar System. This view imagines a quiet interval between impacts.",
    "formation"
  ],
  [
    30,
    42,
    "The long rain",
    "3.8 billion years ago",
    "Early oceans",
    "Water finds cracks in the basalt. A flash of lightning traces the ridge. Below it, streams join and run downhill to the sea.",
    "The storm clears over a shallow pool. Sunlight reaches patches of microbial life on the wet rock.",
    "As the young planet cools, water vapor can condense. Rain collects in low places and feeds the early oceans.",
    "oceans"
  ],
  [
    60,
    72.75,
    "Living stone",
    "2.4 billion years ago",
    "Great Oxidation Event",
    "As the rain stops, the tide washes grains of sand into a green mat. Layer after layer builds up on the rocks. Bubbles collect in the shallows.",
    "The bubbles break at the surface. Ripples spread to quieter pools, where the first lace of ice begins to form.",
    "Some microbes use sunlight to make food and release oxygen. For a long time, reactions with minerals absorb much of it. Eventually oxygen builds up in the atmosphere.",
    "microbes"
  ],
  [
    91,
    102,
    "Ice to the equator",
    "640 million years ago",
    "Cryogenian",
    "Snow fills hollows on the ridge and hardens into ice. When the thaw comes, the first trickle winds through the old channel.",
    "We follow the runoff over the cliff and down through the spray. Bubbles race back to the surface as the camera keeps descending.",
    "In a series of severe glaciations, ice reaches even the tropics. Scientists are still working out how much open ocean remained.",
    "ice"
  ],
  [
    126,
    142,
    "A garden in the dark",
    "565 million years ago",
    "Ediacaran",
    "Sunbeams fade with depth. Soft, branching bodies grow in clusters on the bottom. A pulse of current bends one frond after another.",
    "The current carries particles along the slope toward beds of sponges. A pair of eyes comes into the light.",
    "Some of the earliest communities of large, complex organisms live on the seafloor. Volcanic ash preserves the outlines of whole groups at Mistaken Point.",
    "fronds"
  ],
  [
    154,
    171,
    "A sea of eyes",
    "505 million years ago",
    "Cambrian",
    "Anomalocaris banks above the sponges. Its swimming flaps beat in a wave from front to back. Below, a trilobite threads between the rocks.",
    "Small swimmers gather into a shoal. We follow it uphill toward the shallows as the world brightens overhead.",
    "The Cambrian brings an extraordinary variety of animal bodies. A fast swimmer with compound eyes and flexible feeding appendages is among the largest.",
    "cambrian"
  ],
  [
    185,
    206,
    "At the waterline",
    "375 million years ago",
    "Late Devonian",
    "Eyes break the surface among the reeds. A broad-headed fish braces against the bottom and lifts its head into the air.",
    "The fish slips back underwater. Its ripples reach a stand of reeds where a winged hunter takes flight.",
    "Fish such as Tiktaalik live in shallow water. Bones in their fins can support part of their weight. The same arrangement of bones survives in our arms.",
    "fish"
  ],
  [
    219,
    236,
    "Room to fly",
    "310 million years ago",
    "Carboniferous",
    "A griffinfly turns above dark water. Its two pairs of wings catch the light at different angles. A gust comes through the high canopy.",
    "The forest dries. The insect turns downwind as falling leaves scatter across the water and lava runs down distant slopes.",
    "Wet forests spread through the tropics. Buried plant matter from these swamps will become some of the coal people mine hundreds of millions of years later.",
    "insects"
  ],
  [
    251,
    264,
    "The great dying",
    "252 million years ago",
    "End-Permian extinction",
    "A trunk buckles and falls across the inlet. Waves spread from its crown. As the fires die down, its bark becomes a bed for new growth.",
    "Leaflets open in pairs along the fallen wood. A long neck rises into view beyond the ferns.",
    "Most land belongs to one vast continent, Pangaea. Massive volcanic eruptions, warming and oxygen loss in the ocean accompany the largest known mass extinction.",
    "extinction"
  ],
  [
    278,
    303,
    "A moving skyline",
    "150 million years ago",
    "Late Jurassic",
    "A sauropod wades into the river and lowers its head for a drink. A smaller animal keeps close. Pterosaurs glide above the far bank.",
    "The herd moves on. A beetle lifts out of the ferns and flies toward a cluster of buds.",
    "Rifts open through Pangaea. The central Atlantic is widening. Large plant-eating dinosaurs can reach foliage high above the ground.",
    "rift"
  ],
  [
    322,
    339,
    "In bloom",
    "90 million years ago",
    "Late Cretaceous",
    "Pale petals open around a golden center. A beetle lands, folds its wings and walks among the stamens while the branch bends under it.",
    "The beetle takes off. Behind the open flower, a point of light appears high above the trees.",
    "Flowering plants spread into many habitats during the Cretaceous. Insects that visit them for food carry pollen between flowers.",
    "flowers"
  ],
  [
    351,
    354.03,
    "The day goes dark",
    "66 million years ago",
    "End-Cretaceous impact",
    "The sky flares. A beat later the branch bends and the wind tears petals loose. In the quiet that follows, a small mammal noses out of a crack.",
    "As the forest returns, a bird lands on the bare branch. It takes flight over the river mouth and we follow it out to open water.",
    "An asteroid strikes what is now the Yucatán Peninsula. Dust and aerosols dim sunlight. Non-avian dinosaurs disappear. Some lineages of birds and mammals survive.",
    "impact"
  ],
  [
    382,
    397.2,
    "Back to the sea",
    "8 million years ago",
    "Late Miocene",
    "A whale exhales below a flock of feeding birds. Its calf breaches through a scatter of fish. The adult arches into a dive and lifts its flukes.",
    "The spray settles. As sea level falls, bars emerge at the edge of the channel and collect a dusting of snow.",
    "Whales descend from mammals that lived on land. By the late Miocene, several kinds share the seas. Fossil beds in Chile preserve dozens of individuals.",
    "whales"
  ],
  [
    414,
    436,
    "A fire on the steppe",
    "20,000 years ago",
    "Late Pleistocene",
    "Mammoths cross a snow-covered flat, leaving tracks behind them. At dusk someone carries a flame to a ring of stones. The northern lights gather.",
    "The herd moves on. Thawing water follows low ground between the bars. A flight of birds leads us past the trees toward a broad estuary.",
    "Ice sheets hold enough water to lower sea level and expose land bridges. In places such as Beringia, grasslands support large herds of herbivores.",
    "steppe"
  ],
  [
    455,
    480,
    "Land of the Lenape",
    "Around 1500 CE",
    "Lenapehoking",
    "Two paddlers round a wooded point. Birds lift from the estuary just ahead of their canoe. Across the water, smoke rises from bark-covered homes.",
    "A tall sail appears beyond the smaller boats. Along the far bank, workers set timber pilings in the shallows.",
    "The story has reached the homeland of the Lenape. Communities fish, hunt, grow crops and travel the waterways long before the arrival of Europeans. Lenape nations continue today.",
    "lenape"
  ],
  [
    490,
    512,
    "New Amsterdam",
    "Around 1650 CE",
    "Dutch colonial port",
    "Workers fit cloth to a windmill. A breeze fills the sails of a merchant ship. Above the new wharves a row of stepped gables takes shape.",
    "The first ferries cross the river. Warehouses crowd the waterfront and steam starts to drive the paddle wheels.",
    "Dutch traders establish a port at the southern tip of Manhattan. Trade, colonization, warfare and displacement transform life in the estuary. Enslaved people help build the settlement.",
    "amsterdam"
  ],
  [
    524,
    546,
    "Across the East River",
    "1883 CE",
    "Brooklyn Bridge",
    "Derricks lift stone above the river. Cables stretch between two towers. Below them, deck sections meet over a busy ferry crossing.",
    "The bridge stays in place. Street lights come on, taller buildings rise behind the warehouses and traffic streams through the arches.",
    "Steam ferries carry people between Manhattan and Brooklyn for decades before the Brooklyn Bridge opens in 1883. Today both ferries and the bridge still serve the river.",
    "brooklyn"
  ],
  [
    565,
    594,
    "New York at dusk",
    "Present day",
    "Lower Manhattan",
    "A beacon shines above Lower Manhattan. Cars stream across the Brooklyn Bridge. A passenger ferry trails broken stripes of gold and blue through the water.",
    "The sun slips behind the skyline. Follow the light from the water to the first windows, then to the cities on the night side of the globe.",
    "A single window is almost invisible from across the East River. Together the lights of millions of people trace whole cities and coastlines from orbit.",
    "lights"
  ]
].map(([start, focus, title, age, period, action, match, world, source], i, list) => ({
 start,focus,end:list[i+1]?.[0]??600,title,age,period,action,match,world,source
}))
const readings = {
  formation: [
    'NASA · Early Earth',
    'https://science.nasa.gov/astrobiology/learning-resources/alp/how-did-life-first-emerge-on-earth/'
  ],
  oceans: ['NOAA · Oceans', 'https://oceanservice.noaa.gov/facts/why_oceans.html'],
  microbes: [
    'Smithsonian · Microbial life',
    'https://naturalhistory.si.edu/education/teaching-resources/life-science/early-life-earth-animal-origins'
  ],
  ice: [
    'NOAA · Snowball Earth',
    'https://www.climate.gov/news-features/climate-qa/whats-coldest-earths-ever-been'
  ],
  fronds: [
    'Parks Canada · Mistaken Point',
    'https://www.parks.canada.ca/culture/spm-whs/sites-canada/sec02r'
  ],
  cambrian: [
    'Royal Ontario Museum · Anomalocaris',
    'https://burgess-shale.rom.on.ca/fossils/anomalocaris-canadensis/'
  ],
  fish: [
    'University of Chicago · Tiktaalik',
    'https://news.uchicago.edu/explainer/missing-links-evolution-explained'
  ],
  insects: [
    'Natural History Museum · Griffinflies',
    'https://www.nhm.ac.uk/discover/giant-dragonflies.html'
  ],
  extinction: [
    'National Park Service · Extinctions',
    'https://www.nps.gov/subjects/fossils/mass-extinctions-through-geologic-time.htm'
  ],
  rift: [
    'National Park Service · Mesozoic',
    'https://www.nps.gov/articles/series.htm?id=5214041C-9975-05F1-AAB4DA3500088382'
  ],
  flowers: [
    'Natural History Museum · Cretaceous',
    'https://www.nhm.ac.uk/discover/the-cretaceous-period.html'
  ],
  impact: [
    'Natural History Museum · Impact',
    'https://www.nhm.ac.uk/discover/how-an-asteroid-caused-extinction-of-dinosaurs.html'
  ],
  whales: [
    'Smithsonian · Cerro Ballena',
    'https://www.si.edu/newsdesk/factsheets/cerro-ballena-fact-sheet'
  ],
  steppe: ['National Park Service · Beringia', 'https://www.nps.gov/articles/aps-17-1-4.htm'],
  lenape: ['Delaware Nation · History','https://www.delawarenation-nsn.gov/history/'],
  amsterdam:['Museum of the City of New York · Port City', 'https://www.mcny.org/nyaic-portcity-online'],
  brooklyn:['Brooklyn Bridge Park · Waterfront history', 'https://brooklynbridgepark.org/about/history/'],
  lights:['NASA · Earth at night','https://science.nasa.gov/earth/earth-at-night/']
}

// A single observation about the wider world at each stop.
const orbitalNotes=[
  [0,'Collisions between smaller bodies have built a planet hot enough to melt rock.'],
  [20,'As the surface cools, water vapor gathers in clouds above the crust.'],
  [35,'Rain collects in the lowest parts of the crust, forming oceans.'],
  [53,'Microbes in the shallows use sunlight to make food and release oxygen.'],
  [74,'Oxygen begins to build up in the atmosphere after a long history of reacting with minerals.'],
  [86,'Ice advances from the poles. At its greatest extent, it reaches the tropics.'],
  [111,'As the ice melts, dark ocean water absorbs more sunlight and the planet warms.'],
  [127,'Entire communities of branching, soft-bodied organisms cover parts of the seafloor.'],
  [154,'Animals with compound eyes and jointed feeding limbs hunt in the Cambrian seas.'],
  [182,'In shallow water, some fish can prop themselves up on their fins.'],
  [202,'The bones in the fins of fish like Tiktaalik have counterparts in our arms and wrists.'],
  [215,'Much of the coal people mine today began as plant matter buried in tropical swamps.'],
  [245,'Most of the world’s land has joined together in a single continent, Pangaea.'],
  [257,'Vast eruptions warm the planet as the oceans lose oxygen and many species disappear.'],
  [276,'New forests spread across land still joined together in Pangaea.'],
  [291,'As Pangaea pulls apart, the Atlantic begins to open between Africa and North America.'],
  [317,'Flowering plants spread into new habitats as insects carry pollen between blooms.'],
  [354.03,'An asteroid strikes the Yucatán Peninsula, sending dust high into the atmosphere.'],
  [361,'Birds are the only dinosaurs to survive the impact and its aftermath.'],
  [383,'Descended from mammals that once walked on land, whales still surface to breathe.'],
  [411,'Ice sheets store so much water that land bridges emerge between continents.'],
  [425,'Grasslands stretch from Siberia to Alaska across what is now the Bering Strait.'],
  [450,'As ice retreats, rising seas fill river valleys and reshape the coasts.'],
  [469,'In the Lenape homeland, waterways connect communities along the estuary.'],
  [495,'Dutch colonists establish New Amsterdam at the southern tip of Manhattan.'],
  [506,'Enslaved people help build the growing port of New Amsterdam.'],
  [518,'Steam ferries carry passengers across the East River long before a bridge spans it.'],
  [545.8,'In 1883, the Brooklyn Bridge opens a new route between Brooklyn and Manhattan.'],
  [564,'From orbit, the lights of millions of people trace the shape of the coastline.']
]
function orbitalNote(second){
  return orbitalNotes.findLast(([time])=>second>=time)[1]
}
