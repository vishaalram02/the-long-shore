// Dates in these short readings refer to the chapter's featured moment.
// Each drawing calls back into the same rigs used on the main shore.
const stories={
  formation:{
    time:'Hadean · 4.5 billion years ago',
    title:'A skin of rock',
    body:[
      'A lake of molten rock can look almost black. Its surface loses heat to the air and hardens into a thin crust. Just below that skin, the rock still flows.',
      'On the young Earth, collisions had released enough heat to melt much of the planet’s outer rock. A single large impact could melt the crust all over again. What did the surface look like in the quiet between collisions?',
      'A clue comes from much smaller lava lakes on Earth today. Where the crust pulls apart, a bright seam opens. Watch how quickly it darkens. The new rock is already insulating the liquid beneath it.'
    ],
    caption:'Fresh lava shines through a crack in the cooling crust.',
    links:[
      ['NASA','https://science.nasa.gov/astrobiology/learning-resources/alp/earth-right-after-it-formed/'],
      ['US Geological Survey','https://www.usgs.gov/observatories/hvo/news/volcano-watch-how-do-lava-flows-cool-and-how-long-does-it-take']
    ]
  },
  oceans:{
    time:'Archean · 3.8 billion years ago',
    title:'When the rain could stay',
    body:[
      'On a hot rock, a drop of rain turns back to steam. As Earth cooled, more and more drops could finish the journey downhill. Water collected in the low parts of the crust. By the early Archean there were oceans.',
      'How far back can we follow that water? In the Jack Hills of Western Australia, geologists have found grains of a mineral called zircon that survived the destruction of the rocks they grew in.',
      'The proportions of different forms of oxygen inside some of those crystals suggest that liquid water had already altered rock more than four billion years ago. The oldest trace of an ocean may fit on the tip of a finger.'
    ],
    caption:'Two streams meet in a channel between the ridges of cooled lava.',
    links:[
      ['NOAA',readings.oceans[1]],
      ['Jack Hills zircons','https://www.lpi.usra.edu/meetings/gold2001/pdf/3655.pdf']
    ]
  },
  microbes:{
    time:'Paleoproterozoic · 2.4 billion years ago',
    title:'The shape of a bubble',
    body:[
      'At high tide, fine grains of sediment settle on a sticky film of microbes. The mat grows up through the new layer, back toward the light. Repeat this for long enough and the layers can harden into a mound of rock called a stromatolite.',
      'Under a microscope, some of these layers curl around tiny pockets. Living mats offer a clue to what once filled them. In sunlight, strands of bacteria release oxygen and trap bubbles of it between them.',
      'A bubble could form in a pool like this long before there was much oxygen to breathe. For ages, reactions with iron and other materials used up much of the gas. Around this time it began to accumulate in the atmosphere.'
    ],
    caption:'Bubbles gather on the sunlit mat, then break free and rise through the pool.',
    links:[
      ['Smithsonian',readings.microbes[1]],
      ['Bosak and colleagues','https://pmc.ncbi.nlm.nih.gov/articles/PMC2708726/'],
      ['NASA','https://astrobiology.nasa.gov/news/oxygen-production-in-earths-early-oceans-predates-the-great-oxidation-event/']
    ]
  },
  ice:{
    time:'Cryogenian · 640 million years ago',
    title:'A white ocean',
    body:[
      'Put a patch of dark water beside a field of snow. Both catch the same sunlight, but the snow reflects much of it back into space. The water absorbs that energy and warms.',
      'As ice spread, it cooled the seas along its edge, making it easier for still more ice to form. Twice during the Cryogenian, ice reached the tropics. How much of the sea lay under the ice is still uncertain.',
      'Volcanoes kept releasing carbon dioxide. Over millions of years, enough of this heat-trapping gas may have collected to warm the planet. Once dark water appeared again, the same process that had spread the ice helped melt it.'
    ],
    caption:'A meltwater stream spills over the shelf, drawing air down into the sea.',
    links:[
      ['MIT','https://news.mit.edu/2020/sunlight-triggered-snowball-earths-ice-ages-0729'],
      ['Snowball Earth geology','https://knowledge.uchicago.edu/record/10994/files/sciadv.1600983.pdf']
    ]
  },
  fronds:{
    time:'Ediacaran · 565 million years ago',
    title:'A forest below the light',
    body:[
      'On the coast of Newfoundland you can walk along a bed of rock and see a whole community of soft bodies, each in the place it occupied on an ancient seafloor. Volcanic ash covered them so quickly that even the small branches of their fronds left impressions.',
      'Some of these organisms, called rangeomorphs, repeated the same branching pattern at several scales. A single branch looks much like a miniature of the whole.',
      'At that depth, too little sunlight reached the seafloor for a fern to grow. All those folds gave them an enormous surface in contact with the passing water. One possibility is that they absorbed food across that surface. Exactly how they fed remains a mystery.'
    ],
    caption:'The tallest fronds bend first as the current passes.',
    links:[
      ['Parks Canada','https://parks.canada.ca/culture/spm-whs/sites-canada/sec02r'],
      ['University of Cambridge','https://www.cam.ac.uk/research/news/how-some-of-the-first-animals-lived-and-died']
    ]
  },
  cambrian:{
    time:'Cambrian · 505 million years ago',
    title:'The shrimp with no head',
    body:[
      'The first piece of Anomalocaris to get a name was a curved, segmented fossil that looked like the tail of a shrimp. Strangely, nobody could find the head. Elsewhere in the same rocks, a circular fossil had been described as a jellyfish.',
      'In the Burgess Shale of British Columbia, more complete fossils revealed a startling arrangement. Two of the “shrimp” curled down from the front of a much larger swimmer. The supposed jellyfish was a mouth on the underside of a related animal.',
      'Now follow the swimming flaps along the sides. A wave passing down each row could drive the animal forward while leaving both jointed arms free to reach for prey.'
    ],
    caption:'Anomalocaris steers with its tail fan as a wave runs down the flaps on either side.',
    links:[['Royal Ontario Museum',readings.cambrian[1]]]
  },
  fish:{
    time:'Devonian · 375 million years ago',
    title:'A wrist in a fin',
    body:[
      'Try lifting your head while you lie on your stomach. Your neck turns, your elbows bend and your weight shifts onto your hands. A fish already had many of the bones that make this possible.',
      'The fossils of Tiktaalik, found in the Canadian Arctic, have scales and fin rays. Inside each front fin is a familiar sequence of bones. One large bone meets two smaller ones at an elbow, followed by a cluster that could bend like a wrist.',
      'A fish in shallow water could use that joint to brace against the bottom. With its shoulders separate from its skull, it could also look around while the rest of its body stayed still.'
    ],
    caption:'The front fins spread against the bottom as Tiktaalik raises its head.',
    links:[['University of Chicago',readings.fish[1]]]
  },
  insects:{
    time:'Carboniferous · 310 million years ago',
    title:'Wings over the swamp',
    body:[
      'Imagine a dragonfly with the wingspan of a small hawk. The largest known griffinflies, ancient relatives of dragonflies, stretched about seventy centimetres from wingtip to wingtip. The open lanes above a wetland would have given them room to turn.',
      'Below them, relatives of today’s tiny club mosses grew as tall as trees. When these forests fell into waterlogged ground, some of the plant material escaped decay. Buried and compressed, it eventually became coal.',
      'The air above these swamps was unusually rich in oxygen. Insects take in air through small openings connected to a network of tubes. More oxygen may have helped that network supply the flight muscles of such large insects.'
    ],
    caption:'Each pair of wings catches the light at a different angle.',
    links:[
      ['Natural History Museum',readings.insects[1]],
      ['National Park Service','https://www.nps.gov/articles/000/pennsylvanian-period.htm']
    ]
  },
  extinction:{
    time:'End of the Permian · 252 million years ago',
    title:'Running out of breath',
    body:[
      'Trilobites inhabited the oceans for more than 250 million years. Walk up through younger and younger layers of marine rock and, at the end of the Permian, the last of them vanish. Many other groups disappear with them.',
      'Vast eruptions in what is now Siberia were changing the climate. As the oceans warmed, animals breathing through gills faced a double strain. Warm water holds less oxygen, just when a warmer body may need more of it.',
      'Scientists have compared maps of those changing conditions with maps of fossil losses. In many places, the sea was becoming uninhabitable even while the water still looked clear.'
    ],
    caption:'A trilobite moves on rows of paired limbs partly hidden by its shell.',
    links:[
      ['National Park Service',readings.extinction[1]],
      ['Penn and colleagues','https://pubmed.ncbi.nlm.nih.gov/30523082/']
    ]
  },
  rift:{
    time:'Jurassic · 150 million years ago',
    title:'How a giant walked',
    body:[
      'With all four feet planted, a sauropod could sweep its long neck over a wide patch of ground to feed. How did it shift so many tonnes of weight when it was time to move on?',
      'A single print records where a foot came down. A trail of prints can reveal which foot came next. In Arkansas, researchers measured tracks left by later sauropods in places where the animals changed their stride. A rhythm emerged.',
      'As one hind foot landed, the front foot diagonally opposite followed a moment later. That gait may have helped a giant keep its balance as it walked.'
    ],
    caption:'Follow the hind foot closest to you, then the front foot on the far side.',
    links:[
      ['American Museum of Natural History','https://www.amnh.org/exhibitions/dinosaurs-ancient-fossils/sauropod-biomechanics/cows-of-the-jurassic'],
      ['Trackway study','https://researchonline.ljmu.ac.uk/id/eprint/16310/1/Lallensack%20Falkingham%20Current%20Biology%20accepted.pdf']
    ]
  },
  flowers:{
    time:'Cretaceous · 90 million years ago',
    title:'The pollen on its coat',
    body:[
      'A beetle can visit a flower for a meal and leave carrying part of the next generation. Each time it pushes past a stamen, a few grains of pollen may catch on its hairs. Some will brush off on the next flower it visits.',
      'One such visit left a record in amber. About 99 million years ago a beetle became trapped in tree resin. As the resin hardened, it preserved even the fine hairs on the insect’s body.',
      'When researchers examined it under a laser microscope, grains of pollen glowed against the dark shell. The flower itself was gone. Some of its pollen was still caught in the hairs.'
    ],
    caption:'The beetle folds its wings and works its way among the stamens.',
    links:[
      ['Indiana University','https://news.iu.edu/live/news/26493-new-fossil-pushes-back-physical-evidence-of-insect'],
      ['Natural History Museum',readings.flowers[1]]
    ]
  },
  impact:{
    time:'End of the Cretaceous · 66 million years ago',
    title:'After the light went out',
    body:[
      'In rocks all over the world, a thin band of clay is unusually rich in iridium, an element rare at Earth’s surface but much more common in asteroids. That line was a clue to a collision long before scientists traced it to a crater under the Yucatán Peninsula.',
      'Long after the flash faded, tiny particles high in the atmosphere screened out sunlight. As plants and plankton struggled to grow, the animals that depended on them went hungry.',
      'Some small mammals made it through, along with a few branches of the dinosaur family. The living descendants of those dinosaurs are birds.'
    ],
    caption:'A small mammal cleans its face in the shelter of the rocks.',
    links:[
      ['Natural History Museum',readings.impact[1]],
      ['Lunar and Planetary Institute','https://www.lpi.usra.edu/science/kring/Chicxulub/global-effects/']
    ]
  },
  whales:{
    time:'Miocene · 8 million years ago',
    title:'Whales in the desert',
    body:[
      'A road through Chile’s Atacama Desert passes a place called Cerro Ballena, or Whale Hill. When crews widened the road, they uncovered the bones of dozens of whales. Many lay with their skeletons still joined together.',
      'In the late Miocene this desert hillside was a tidal flat. The bones lie in four separate layers. Something brought dead animals ashore here again and again. One explanation is that toxic blooms of algae poisoned them at sea.',
      'Among the largest animals at the site were baleen whales. Watch how much water even a single sweep of the tail can move. Whales use that power to chase a meal that may consist of thousands of tiny fish.'
    ],
    caption:'The back bends in a travelling wave. The flukes beat up and down.',
    links:[
      ['Smithsonian','https://www.si.edu/newsdesk/releases/smithsonian-scientists-solve-sudden-death-sea-mystery'],
      ['NOAA Fisheries','https://www.fisheries.noaa.gov/species/humpback-whale']
    ]
  },
  steppe:{
    time:'Pleistocene · 20,000 years ago',
    title:'Grass beneath the snow',
    body:[
      'You can read a little of the landscape in a mammoth’s tooth. The broad grinding surface of a single molar was built to crush mouthful after mouthful of tough grass.',
      'During the last ice age, so much water was locked in glaciers that sea level fell and a wide stretch of land joined Siberia to Alaska. Much of that land, Beringia, was cold and dry. A rich community of grazing animals lived there, including horses and bison.',
      'As the ice melted, the sea rose over the low ground. A boat crossing the Bering Strait today passes over part of that old grassland.'
    ],
    caption:'The tip of the trunk curls around a tuft of grass.',
    links:[
      ['National Park Service','https://www.nps.gov/bela/learn/historyculture/woolly-mammoth-page-2.htm'],
      ['Ice age Beringia',readings.steppe[1]]
    ]
  },
  lenape:{
    time:'Lenapehoking · Around 1500',
    title:'A canoe begins in a tree',
    body:[
      'Long before the East River had that name, it was one of many waterways connecting Lenape communities. The Lenape homeland includes the islands and shores of what is now New York Harbor.',
      'The Delaware Tribe of Indians describes how a canoe maker could shape a boat from a single trunk. A tulip tree or elm provided the length. Small, carefully tended fires hollowed the wood. Between burns, the maker cut away the charred surface with an adze, gradually bringing out the shape of the hull.',
      'A canoe carried people and goods along rivers that also supplied food. Those connections reached far beyond this estuary. Lenape nations continue today, including the Delaware Nation and the Delaware Tribe of Indians.'
    ],
    caption:'Between strokes, the dugout glides.',
    links:[
      ['Delaware Tribe of Indians','https://delawaretribe.org/wp-content/uploads/2026/04/Lenape-Canoes.pdf'],
      ['Delaware Nation',readings.lenape[1]]
    ]
  },
  amsterdam:{
    time:'New Amsterdam · Around 1650',
    title:'What the ships carried',
    body:[
      'One of the most valuable things leaving this harbor in the seventeenth century was small enough to carry under one arm. Beaver pelts from the interior passed through Indigenous trade networks and across the Atlantic to European markets.',
      'The Dutch West India Company established New Amsterdam on Lenape land at the southern end of Manhattan. As the settlement grew, colonists took more land. Violence and displacement reshaped the communities around the harbor.',
      'The labor of enslaved Africans built much of the town the ships came home to. Two street names still help locate that work. Enslaved people laid paving stones on Stone Street and helped build the wooden barrier along the line of Wall Street.'
    ],
    caption:'The flag responds to each change in the wind before the heavy sails fill.',
    links:[
      ['Museum of the City of New York',readings.amsterdam[1]],
      ['African Burial Ground','https://www.nps.gov/afbg/learn/historyculture/enslavement.htm']
    ]
  },
  brooklyn:{
    time:'East River · 1883',
    title:'A road hung from wires',
    body:[
      'By the time the Brooklyn Bridge opened in 1883, steam ferries had been crossing the East River for nearly seventy years. The new road had to cross a busy shipping channel and leave room for vessels to pass underneath.',
      'Trace the line of a single suspender up from the roadway. It meets one of four great cables. Each cable climbs over the top of a stone tower, sweeps across the river and passes over the other tower on its way to an anchorage on land.',
      'Those curves tell you where the weight goes. The roadway pulls down on the cables. The cables pull inward on the anchorages and press down on the towers. Between the towers, nearly sixteen hundred feet of river remain clear.'
    ],
    caption:'Thin vertical suspenders connect the roadway to the great curves of the main cables.',
    links:[
      ['Brooklyn Bridge Park',readings.brooklyn[1]],
      ['National Register','https://npgallery.nps.gov/GetAsset/763eefb2-3e0e-44e3-be5e-c7bdd9608e7b/'],
      ['NYC DOT','https://www.nyc.gov/html/dot/html/infrastructure/brooklyn-bridge.shtml']
    ]
  },
  lights:{
    time:'Lower Manhattan · Present day',
    title:'The shape of the dark',
    body:[
      'From a ferry at dusk, the first lights of Manhattan appear one window at a time. At water level each light stretches out into a broken column. A passing wake tilts hundreds of little surfaces toward you, then away again.',
      'From orbit the windows run together. In a photograph taken by astronauts above New York, it is the dark places that give the city away. Two long strips of water, the Hudson and East rivers, pick out the narrow shape of Manhattan. Inside it lies the dark rectangle of Central Park.',
      'There is still water running between the rocks at the end of the journey. Now you can tell where it is from space, by the light on either side.'
    ],
    caption:'The ferry leaves a trail of broken reflections in its wake.',
    links:[
      ['New York from orbit','https://science.nasa.gov/image-article/apod-1995-november-19-new-york-at-night/'],
      ['NASA',readings.lights[1]]
    ]
  }
}
