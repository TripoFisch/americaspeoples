import {esc} from '../src/dom';
import {guideMapScale,projectGuideMapPoint,type GuideMap} from '../src/site-overview-map';
import machuPicchuOutlines from '../data/guide-maps/machu-picchu-osm-outlines.json';
import {povertyPointOpening} from './poverty-point-opening';

type Place = {
  id: string;
  name: string;
  offset?: [number,number];
  camera?: string;
} & ({record:string; coordinates?:never}|{record?:never; coordinates:[number,number]})
  & ({href:string; section?:never; row?:never}|{href?:never; section?:number; row?:string|null});

interface Opening {
  title: string;
  caption: string;
  terrainAlt?: string;
  mapId?: string;
  verticalCrop?: [number,number];
  horizontalCrop?: [number,number];
  labels?: {name:string;coordinates:[number,number]}[];
  groups: {heading:string;tone:string;places:Place[]}[];
  links: {href:string;label:string}[];
}

const openings: Partial<Record<string,Opening>> = {
  'graveyard-western-australia': {
    title:'The Abrolhos reefs and the mainland wreck coast',
    mapId:'graveyard-western-australia-area',
    terrainAlt:'Relief map of the Western Australian coast from Ningaloo Reef to south of Ledge Point.',
    caption:'Batavia and Zeewijk struck different reefs in the Abrolhos. Open the reef-group map for a closer view of the two wreck areas.',
    groups:[
      {heading:'Houtman Abrolhos',tone:'green',places:[
        {id:'batavia',name:'Batavia at Morning Reef',record:'wreck-wam-812',section:1,row:null,offset:[12,-10]},
        {id:'zeewijk',name:'Zeewijk near Gun Island',record:'wreck-wam-806',section:2,row:null,offset:[-12,10]},
      ]},
      {heading:'Mainland wreck coast',tone:'blue',places:[
        {id:'rapid',name:'Rapid at Ningaloo Reef',record:'wreck-wam-389',section:5,row:null},
        {id:'zuytdorp',name:'Zuytdorp north of Kalbarri',record:'wreck-wam-811',section:5,row:null},
        {id:'vergulde-draeck',name:'Vergulde Draeck off Ledge Point',record:'wreck-wam-786',section:5,row:null},
      ]},
    ],
    links:[
      {href:'#site-overview-graveyard-abrolhos-close-heading',label:'Abrolhos reef-group map'},
      {href:'#section-4',label:'What excavation found'},
    ],
  },
  'graveyard-scilly': {
    title:'The Western Rocks and the approaches to St Mary’s',
    mapId:'graveyard-scilly-area',
    terrainAlt:'Relief map of the Isles of Scilly and the Western Approaches toward Cornwall.',
    caption:'The three markers use the catalogued loss positions. The modern coastline helps distinguish the offshore rocks from the island anchorage.',
    groups:[
      {heading:'Offshore rocks',tone:'green',places:[
        {id:'association',name:'Association at Gilstone Rocks',record:'wreck-ukho-21806',section:1,row:null,offset:[-30,14]},
        {id:'schiller',name:'Schiller',record:'wreck-ukho-21814',section:3,row:null,offset:[15,9]},
      ]},
      {heading:'Approach to St Mary’s',tone:'blue',places:[
        {id:'colossus',name:'Colossus at Southward Well',record:'wreck-ukho-21858',section:2,row:null,offset:[17,-12]},
      ]},
    ],
    links:[
      {href:'#section-4',label:'Island rescue and salvage'},
      {href:'#site-overview-graveyard-scilly-area-heading',label:'Detailed terrain map'},
    ],
  },
  'graveyard-sable-island': {
    title:'Sable Island and the 1812 convoy loss',
    mapId:'graveyard-sable-island-area',
    terrainAlt:'Relief map showing the narrow crescent of Sable Island and its offshore banks.',
    caption:'Swift, Emeline and HMS Barbadoes share one approximate northeast-island locality. Today’s shoreline gives a sense of the setting.',
    groups:[
      {heading:'1812 convoy',tone:'green',places:[
        {id:'convoy',name:'Approximate loss area for all three ships',record:'wreck-graveyard-sable-swift',section:3,row:null},
      ]},
    ],
    links:[
      {href:'#section-2',label:'The lifesaving station'},
      {href:'#section-4',label:'The excavated hull'},
    ],
  },
  'graveyard-hatteras': {
    title:'Wrecks along the Outer Banks',
    mapId:'graveyard-hatteras-area',
    terrainAlt:'Relief map of North Carolina’s Outer Banks and nearby Atlantic waters.',
    caption:'Markers show documented loss areas on a modern coast. The sand and shoals have moved since these ships were lost.',
    groups:[
      {heading:'Civil War shipping',tone:'green',places:[
        {id:'oriental',name:'Oriental',record:'wreck-graveyard-oriental',section:1,row:null,offset:[18,4]},
        {id:'monitor',name:'Monitor',record:'wreck-graveyard-monitor',section:1,row:null},
      ]},
      {heading:'Later wrecks and rescue',tone:'blue',places:[
        {id:'huron',name:'Huron',record:'wreck-graveyard-huron',section:3,row:null,offset:[16,-8]},
        {id:'metropolis',name:'Metropolis',record:'wreck-graveyard-metropolis',section:3,row:null},
        {id:'laura-barnes',name:'Laura Barnes',record:'wreck-graveyard-laura-barnes',section:4,row:null,offset:[-14,7]},
        {id:'ga-kohler',name:'G.A. Kohler',record:'wreck-graveyard-ga-kohler',section:2,row:null},
      ]},
    ],
    links:[
      {href:'#section-0',label:'Currents and shifting shoals'},
      {href:'#terrain-maps',label:'Detailed terrain map'},
    ],
  },
  'graveyard-pacific-northwest': {
    title:'The Columbia Bar and the Strait of Juan de Fuca',
    mapId:'graveyard-pacific-northwest-area',
    terrainAlt:'Relief map of the Pacific coast from the lower Columbia River to Vancouver Island.',
    caption:'The wreck of Valencia lies near Vancouver Island, well north of the Columbia Bar. The close map shows the individual Columbia entrance records.',
    groups:[
      {heading:'Columbia River entrance',tone:'green',places:[
        {id:'peacock',name:'Peacock at the river bar',record:'wreck-graveyard-peacock',section:1,row:null,offset:[-18,-11]},
        {id:'peter-iredale',name:'Peter Iredale',record:'wreck-graveyard-peter-iredale',section:2,row:null,offset:[18,3]},
      ]},
      {heading:'Vancouver Island',tone:'blue',places:[
        {id:'valencia',name:'Valencia near Pachena Point',record:'wreck-graveyard-valencia',section:3,row:null},
      ]},
    ],
    links:[
      {href:'#site-overview-graveyard-columbia-bar-close-heading',label:'Columbia Bar close map'},
      {href:'#section-4',label:'Rescue routes and lifesaving'},
    ],
  },
  'graveyard-great-lakes': {
    title:'Thunder Bay and the approach to Whitefish Point',
    mapId:'graveyard-great-lakes-area',
    terrainAlt:'Relief map of the Great Lakes around Lake Huron, Whitefish Point and Whitefish Bay.',
    caption:'These selected markers introduce the two areas. The terrain maps show additional losses and their documented positions.',
    groups:[
      {heading:'Lake Huron and Thunder Bay',tone:'green',places:[
        {id:'windiate',name:'Cornelia B. Windiate',record:'wreck-graveyard-thunderbay-windiate',section:1,row:null,offset:[10,-15]},
        {id:'defiance',name:'Defiance collision',record:'wreck-graveyard-thunderbay-defiance',section:2,row:null,offset:[-15,3]},
        {id:'pewabic',name:'Pewabic',record:'wreck-graveyard-thunderbay-pewabic',section:3,row:null,offset:[8,7]},
      ]},
      {heading:'Lake Superior approach',tone:'blue',places:[
        {id:'whitefish-point',name:'Whitefish Point area',record:'wreck-michigan-289',section:4,row:null},
      ]},
    ],
    links:[
      {href:'#site-overview-graveyard-thunder-bay-close-heading',label:'Thunder Bay close map'},
      {href:'#section-0',label:'Where traffic gathered'},
    ],
  },
  'borneo-brunei': {
    title:'Caves, trading places and ports of northern Borneo',
    caption:'Follow the coast from Niah and Santubong to the Brunei River and Sabah. Tuaran marks the town used to orient readers to the estate dispute.',
    terrainAlt:'Relief map of northern Borneo with the coast, offshore islands and inland mountains.',
    groups:[
      {heading:'Early communities and exchange',tone:'green',places:[
        {id:'niah',name:'Niah caves',record:'island-niah-early',section:0,row:null},
        {id:'santubong',name:'Santubong and Bongkissam',record:'island-bongkissam-shrine',section:1,row:null,offset:[-16,-14]},
        {id:'kota-batu',name:'Kota Batu',record:'island-kota-batu-centre',section:2,row:null,offset:[-2,14]},
      ]},
      {heading:'Ports, labour and oil',tone:'blue',places:[
        {id:'kuching',name:'Kuching',record:'island-kuching-1839',section:4,row:null,offset:[10,11]},
        {id:'labuan',name:'Labuan',record:'island-labuan-1846',section:4,row:null,offset:[-10,-11]},
        {id:'tuaran',name:'Tuaran',record:'island-tuaran-1927',section:6,row:null},
        {id:'seria',name:'Seria',record:'island-seria-1929',section:7,row:null,offset:[-16,-12]},
      ]},
    ],
    links:[
      {href:'#section-3',label:'The 1521 encounter'},
      {href:'#section-5',label:'Protection and residency'},
      {href:'#terrain-maps',label:'Detailed terrain map'},
    ],
  },
  'cebu-philippines': {
    title:'Cebu, Mactan and the Butuan boat finds',
    caption:'The Butuan boats illustrate regional boatbuilding on Mindanao. The map marks evidence locations, with no reconstructed route between the islands.',
    terrainAlt:'Relief map of Cebu, Mactan and northeastern Mindanao, with nearby Philippine islands.',
    groups:[
      {heading:'Older communities and boatbuilding',tone:'green',places:[
        {id:'san-remigio',name:'San Remigio',record:'island-san-remigio-metal-age',section:0,row:null},
        {id:'butuan',name:'Butuan',record:'island-butuan-boat1',section:1,row:null},
      ]},
      {heading:'Ports and political encounters',tone:'blue',places:[
        {id:'cebu',name:'Cebu and Sugbu',record:'island-cebu-tradeware',section:2,row:null,offset:[-14,5]},
        {id:'mactan',name:'Mactan',record:'visit-magellan-elcano-1519-1522-8',section:3,row:null,offset:[14,-5]},
      ]},
    ],
    links:[
      {href:'#section-4',label:'Colonial foundation and Pacific crossing'},
      {href:'#section-5',label:'Ground reclaimed and rebuilt'},
      {href:'#section-6',label:'The international port'},
      {href:'#terrain-maps',label:'Detailed terrain map'},
    ],
  },
  'timor': {
    title:'Shelters, hilltop settlements and ports on Timor',
    caption:'Choose a marker to read about the evidence at that place. Leki Wakik is shown with a regional locator. The terrain shows the modern island.',
    terrainAlt:'Relief map of Timor, with the island’s mountains, northern coast and surrounding seas.',
    groups:[
      {heading:'Shelters and hilltop settlement',tone:'green',places:[
        {id:'laili',name:'Laili',record:'context-laili-early',section:0,row:null,offset:[-16,20]},
        {id:'jerimalai',name:'Jerimalai / Asitau Kuru',record:'island-jerimalai-early',section:1,row:null},
        {id:'leki-wakik',name:'Leki Wakik area',record:'island-leki-wakik-onset',section:3,row:null,offset:[17,-18]},
      ]},
      {heading:'Ports and colonial seats',tone:'blue',places:[
        {id:'kupang',name:'Kupang',record:'island-kupang-1653',section:4,row:null},
        {id:'lifau',name:'Lifau',record:'island-lifau-1702',section:5,row:null},
        {id:'dili',name:'Dili',record:'island-dili-1769',section:5,row:null,offset:[-9,-14]},
      ]},
    ],
    links:[
      {href:'#section-2',label:'The Matja Kuru 2 burial'},
      {href:'#section-6',label:'Boundary negotiations'},
      {href:'#section-7',label:'Manufahi and colonial rule'},
      {href:'#terrain-maps',label:'Detailed terrain map'},
    ],
  },
  'mesa-verde': {
    title: 'Mesa tops and cliff dwellings',
    caption: 'Chapin Mesa lies east of Wetherill Mesa. Far View marks the mesa-top settlement area. The numbered places link to their entries in this guide.',
    groups: [
      {heading:'Chapin Mesa',tone:'green',places:[
        {id:'cliff-palace',name:'Cliff Palace',record:'site-mesa-cliff-palace',offset:[-13,-5]},
        {id:'balcony-house',name:'Balcony House',record:'site-mesa-balcony-house',offset:[21,8]},
        {id:'spruce-tree-house',name:'Spruce Tree House',record:'site-mesa-spruce-tree-house'},
      ]},
      {heading:'Wetherill Mesa',tone:'rust',places:[
        {id:'long-house',name:'Long House',record:'site-mesa-long-house'},
        {id:'step-house',name:'Step House',record:'site-mesa-step-house-masonry',offset:[-12,-19]},
      ]},
      {heading:'Mesa-top community',tone:'blue',places:[
        {id:'far-view',name:'Far View Community',record:'site-mesa-far-view-house',section:1},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'#site-overview-mesa-verde-area-heading',label:'Whole park terrain'},
      {href:'#map-mesa-verde-nps-park',label:'Park Service map'},
      {href:'#model-3d',label:'3D views'},
    ],
  },
  hovenweep: {
    title: 'Canyon groups and Goodman Point',
    caption: 'Cajon lies southwest of Square Tower. Goodman Point lies farther east, near Cortez. Horseshoe and Hackberry share a boundary on the Park Service map.',
    groups: [
      {heading:'Canyon groups',tone:'green',places:[
        {id:'cajon',name:'Cajon',record:'hovenweep-cajon',camera:'mesa-cajon'},
        {id:'square-tower',name:'Square Tower Group',record:'hovenweep-square-tower',camera:'mesa-square'},
        {id:'holly',name:'Holly',record:'hovenweep-holly',camera:'mesa-holly',offset:[-5,45]},
        {id:'horseshoe',name:'Horseshoe',record:'hovenweep-horseshoe',camera:'mesa-horseshoe',offset:[-22,-37]},
        {id:'hackberry',name:'Hackberry',record:'hovenweep-hackberry',camera:'mesa-hackberry',offset:[30,17]},
        {id:'cutthroat-castle',name:'Cutthroat Castle',record:'hovenweep-cutthroat-castle',camera:'mesa-cutthroat'},
      ]},
      {heading:'Montezuma Valley',tone:'blue',places:[
        {id:'goodman-point',name:'Goodman Point',record:'hovenweep-goodman-point-pueblo',camera:'mesa-goodman'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'#model-3d',label:'Explore all seven groups in 3D'},
      {href:'#map-hovenweep-nps-regional-relief',label:'Park Service map'},
      {href:'hovenweep-castle.html#village-plans',label:'Square Tower Group plans ↗'},
    ],
  },
  'canyons-of-the-ancients': {
    title: 'Pueblos across the canyons and mesas',
    terrainAlt: 'Modern shaded relief of Canyons of the Ancients and the Dolores area',
    caption: 'Lowry lies to the north. Sand Canyon Pueblo sits near the head of its canyon, and Castle Rock and Saddlehorn lie farther south. Escalante and Dominguez share the museum grounds near Dolores.',
    groups: [
      {heading:'Northern and western pueblos',tone:'green',places:[
        {id:'lowry-pueblo',name:'Lowry Pueblo',record:'hovenweep-lowry-pueblo'},
        {id:'painted-hand-pueblo',name:'Painted Hand Pueblo',record:'g20-canm-painted-hand-build',section:4},
      ]},
      {heading:'Sand Canyon settlements',tone:'rust',places:[
        {id:'sand-canyon-pueblo',name:'Sand Canyon Pueblo',record:'g20-canm-sand-canyon-building'},
        {id:'castle-rock-pueblo',name:'Castle Rock Pueblo',record:'g20-canm-castle-rock-village',offset:[-24,13]},
        {id:'saddlehorn-pueblo',name:'Saddlehorn Pueblo',record:'g20-canm-saddlehorn-households',section:4,offset:[24,-14]},
      ]},
      {heading:'Museum grounds near Dolores',tone:'blue',places:[
        {id:'escalante-dominguez',name:'Escalante and Dominguez',record:'g20-canm-escalante-first',section:3,row:null},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain map'},
      {href:'#map-canyons-of-the-ancients-blm',label:'BLM monument map'},
    ],
  },
  'canyon-de-chelly': {
    title: 'Where the two canyons meet',
    terrainAlt: 'Modern shaded relief of Canyon de Chelly and Canyon del Muerto',
    caption: 'Canyon del Muerto and Canyon de Chelly meet east of Chinle. Antelope House and Mummy Cave are in Canyon del Muerto. White House is in Canyon de Chelly. The markers locate the villages in the canyon, below the rim overlooks.',
    groups: [
      {heading:'Canyon de Chelly',tone:'rust',places:[
        {id:'white-house',name:'White House',record:'g20-chelly-white-house-construction',section:2},
      ]},
      {heading:'Canyon del Muerto',tone:'green',places:[
        {id:'antelope-house',name:'Antelope House',record:'g20-chelly-antelope-masonry-village',section:1,row:'Antelope House, later masonry village'},
        {id:'mummy-cave',name:'Mummy Cave',record:'g20-chelly-mummy-tower-1284',section:2,row:'Mummy Cave tower'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'#map-canyon-de-chelly-geologic-relief-nps',label:'Park Service relief map'},
      {href:'https://www.nps.gov/cach/planyourvisit/maps.htm',label:'Park Service visitor map ↗'},
      {href:'#section-3',label:'Diné art and family life'},
      {href:'#section-4',label:'Forced removal and return'},
    ],
  },
  cahokia: {
    title: 'Mounds, plazas and timber circles',
    terrainAlt: 'Modern shaded relief of Cahokia’s central earthworks',
    caption: 'Monks Mound rises north of the Grand Plaza. Woodhenge lies to the west, Mound 34 to the northeast, and Fox Mound at the plaza’s southern edge. The stockade marker locates the public reconstruction.',
    groups: [
      {heading:'Monumental center',tone:'green',places:[
        {id:'monks-mound',name:'Monks Mound',record:'g20-cah-monks-start',section:2,row:null},
        {id:'grand-plaza',name:'Grand Plaza',record:'g20-cah-plaza-construction',section:1,row:'Grand Plaza construction'},
        {id:'fox-mound',name:'Fox Mound',record:'g20-cah-mound60',section:3,row:'Mound 60 / Fox Mound',offset:[-16,-5]},
        {id:'stockade',name:'Stockade',record:'g20-cah-stockades',section:4,row:'Stockade / palisade',offset:[17,3]},
      ]},
      {heading:'West and northeast of the plaza',tone:'rust',places:[
        {id:'woodhenge',name:'Woodhenge',record:'g20-cah-woodhenge',section:4,row:'Woodhenge circles'},
        {id:'mound-34',name:'Mound 34',record:'g20-cah-mound34-platform',section:5,row:null},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'https://cahokiamounds.org/map/',label:'Historic Site visitor map ↗'},
      {href:'https://doi.org/10.3390/land12020342',label:'Lidar and the American Bottom ↗'},
    ],
  },
  'machu-picchu': {
    title: 'Places along the ridge',
    terrainAlt: 'Modern shaded relief and mapped ruins on the Machu Picchu ridge',
    caption: 'The Main Gateway approaches the settlement from the south. The Sacred Plaza sits below Intiwatana. The larger Plaza Principal lies farther east between the urban sectors, with its own history of quarrying and drainage.',
    groups: [
      {heading:'Gateway and upper sector',tone:'green',places:[
        {id:'main-gateway',name:'Main Gateway',record:'g20-mp-main-gate',camera:'gate',section:7},
        {id:'temple-of-the-sun',name:'Temple of the Sun',record:'g20-mp-sun',camera:'sun',section:4,row:'Temple of the Sun / Torreón'},
        {id:'sacred-plaza',name:'Sacred Plaza',record:'g20-mp-sacred-plaza',camera:'plaza',section:5,row:'Sacred Plaza / Plaza de los Templos'},
        {id:'intiwatana',name:'Intiwatana',record:'g20-mp-intiwatana',camera:'intiwatana',section:6,row:'Intiwatana hill and carved rock'},
      ]},
      {heading:'Eastern buildings',tone:'rust',places:[
        {id:'temple-of-the-condor',name:'Temple of the Condor',record:'g20-mp-condor',camera:'condor',section:6,offset:[3,10]},
        {id:'water-mirrors',name:'Water Mirrors',record:'g20-mp-water-mirrors',camera:'mirrors',section:6,row:'Conjunto Espejos de Agua / Water Mirrors',offset:[3,-8]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'#model-3d',label:'Explore the ridge in 3D'},
      {href:'#map-machu-picchu-1912-relief-survey',label:'1912 survey map'},
      {href:'#section-7',label:'Beneath Plaza Principal'},
      {href:'#section-2',label:'How the settlement is dated'},
    ],
  },
  hopewell: {
    title: 'Ohio’s eight World Heritage earthworks',
    terrainAlt: 'Shaded relief of southern and central Ohio, from Fort Ancient to the Newark earthworks',
    mapId: 'hopewell-area',
    verticalCrop: [.15,.89],
    caption: 'Five sites lie around Chillicothe and Paint Creek. Fort Ancient is farther west on the Little Miami River, while the Octagon and Great Circle lie near Newark. The markers use the published World Heritage locations.',
    groups: [
      {heading:'Little Miami River',tone:'rust',places:[
        {id:'fort-ancient',name:'Fort Ancient',coordinates:[-84.09255,39.4033611],href:'https://www.ohiohistory.org/visit/browse-historical-sites/fort-ancient-earthworks/'},
      ]},
      {heading:'Chillicothe and Paint Creek',tone:'green',places:[
        {id:'seip',name:'Seip Earthworks',coordinates:[-83.219825,39.2374694],row:'Seip',offset:[-12,-7]},
        {id:'hopewell-mound-group',name:'Hopewell Mound Group',coordinates:[-83.0933722,39.3609833],offset:[-12,2]},
        {id:'mound-city',name:'Mound City',coordinates:[-83.0039889,39.3764889],offset:[-5,-24]},
        {id:'hopeton',name:'Hopeton Earthworks',coordinates:[-82.9791556,39.3847917],href:'https://www.nps.gov/hocu/learn/historyculture/hopeton-earthworks.htm',offset:[28,-8]},
        {id:'high-bank',name:'High Bank Works',coordinates:[-82.9184889,39.2985611],href:'https://www.nps.gov/hocu/learn/historyculture/high-bank-works.htm',offset:[15,13]},
      ]},
      {heading:'Newark and Heath',tone:'blue',places:[
        {id:'octagon',name:'Octagon Earthworks',coordinates:[-82.4460611,40.0536583],href:'https://hopewellearthworks.org/site/octagon-earthworks/',offset:[-21,-10]},
        {id:'great-circle',name:'Great Circle Earthworks',coordinates:[-82.4301194,40.0412333],href:'https://hopewellearthworks.org/site/great-circle-earthworks/',offset:[19,20]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'https://whc.unesco.org/en/list/1689/maps/',label:'UNESCO property maps ↗'},
      {href:'https://www.nps.gov/hocu/planyourvisit/maps.htm',label:'National Historical Park map ↗'},
    ],
  },
  'caral-supe': {
    title: 'Settlements from the coast to the Supe Valley',
    terrainAlt: 'Shaded relief of Peru’s Pacific coast, the Supe Valley and the lower Huaura Valley',
    caption: 'Áspero lies near the mouth of the Supe. Lurihuasi, Chupacigarro and Caral stand close together inland. Vichama lies farther south in the neighboring Huaura Valley.',
    groups: [
      {heading:'Supe coast',tone:'blue',places:[
        {id:'aspero',name:'Áspero',record:'early-aspero-dated'},
      ]},
      {heading:'Inland Supe Valley',tone:'rust',places:[
        {id:'lurihuasi',name:'Lurihuasi',record:'early-lurihuasi-construction',offset:[-22,-14]},
        {id:'chupacigarro',name:'Chupacigarro',record:'early-chupacigarro-plaza',offset:[-12,23]},
        {id:'caral',name:'Caral',record:'south-caral-dated-contexts',row:'Caral: central zone',offset:[21,-9]},
      ]},
      {heading:'Huaura Valley',tone:'green',places:[
        {id:'vichama',name:'Vichama',record:'early-vichama-early',section:2,row:'Vichama: early sequence'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain map'},
      {href:'https://whc.unesco.org/en/list/1269/maps/',label:'UNESCO property map ↗'},
      {href:'#section-1',label:'Food, farming and coastal exchange'},
      {href:'#section-2',label:'Later occupation at Vichama'},
    ],
  },
  aztec: {
    title: 'Great houses in the Animas Valley',
    terrainAlt: 'Shaded relief at Aztec Ruins showing West Ruin, its Great Kiva, Hubbard Tri-wall and Aztec East',
    caption: 'The Great Kiva stands in West Ruin’s plaza. Hubbard lies just to the northwest, while Aztec East is a separate great house farther east.',
    groups: [
      {heading:'West Ruin',tone:'green',places:[
        {id:'west-ruin',name:'West Ruin',record:'g20-aztec-kiva-l-first',section:1,row:null,offset:[-26,-6]},
        {id:'west-great-kiva',name:'Great Kiva',record:'g20-aztec-great-kiva-late-use',section:3,row:'West Great Kiva',offset:[24,10]},
      ]},
      {heading:'Nearby structures',tone:'rust',places:[
        {id:'hubbard',name:'Hubbard Tri-wall',record:'g20-aztec-hubbard-triwall',section:3},
        {id:'aztec-east',name:'Aztec East',record:'g20-aztec-east-growth',section:2},
      ]},
    ],
    links: [
      {href:'https://www.nps.gov/npgallery/GetAsset/62b6a7fb-ca0a-4b18-9804-135f302fb985',label:'Park Service site plan ↗'},
      {href:'https://www.nps.gov/azru/learn/historyculture/engineering-in-aztec-ruins.htm',label:'West Ruin construction plans ↗'},
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'#section-4',label:'Pueblo migrations and connections'},
    ],
  },
  'hovenweep-castle': {
    title: 'Buildings around Little Ruin Canyon',
    terrainAlt: 'Shaded relief of Little Ruin Canyon with the canyon-head and downstream buildings marked',
    caption: 'Hovenweep Castle and Hovenweep House stand on the rim near the canyon head. Square Tower sits below them by the seep. Twin Towers and Rim Rock House are farther down the canyon.',
    groups: [
      {heading:'Canyon head',tone:'green',places:[
        {id:'hovenweep-castle',name:'Hovenweep Castle',record:'g20-hove-castle-architecture',row:'Hovenweep Castle — masonry architecture',offset:[24,-9]},
        {id:'square-tower',name:'Square Tower',record:'g20-hove-square-tower-architecture',section:2,offset:[2,24]},
        {id:'hovenweep-house',name:'Hovenweep House',record:'g20-hove-house-architecture',section:2,offset:[-20,-10]},
      ]},
      {heading:'Down the canyon',tone:'rust',places:[
        {id:'tower-point',name:'Tower Point',record:'g20-hove-tower-point-architecture',section:2},
        {id:'unit-type-house',name:'Unit Type House',record:'g20-hove-unit-type-house-architecture',section:2,row:'Unit Type House & Rim Rock House'},
        {id:'twin-towers',name:'Twin Towers',record:'g20-hove-twin-towers-architecture',section:2},
      ]},
    ],
    links: [
      {href:'#village-plans',label:'Measured Castle plan and elevation'},
      {href:'#model-3d',label:'3D views of Castle and canyon'},
      {href:'#terrain-maps',label:'Detailed terrain map'},
      {href:'https://www.nps.gov/hove/planyourvisit/upload/HOVELittleRuinTrailGuide-web.pdf#page=1',label:'Park Service trail illustration ↗'},
      {href:'hovenweep.html#place-map',label:'Map of the wider monument ↗'},
    ],
  },
  'solomons-vanuatu': {
    title: 'From Roviana Lagoon to the gardens of Aneityum',
    terrainAlt: 'Relief and ocean map of the Solomon Islands and Vanuatu, with the Reef and Duff Islands and Tikopia between the two main island chains',
    caption: 'Follow the numbered islands to the village floors, garden soils, shrines and exchanged objects described in the guide.',
    groups: [
      {heading:'Western Solomon Islands',tone:'green',places:[
        {id:'roviana',name:'Nusa Roviana · lagoon shrines',record:'sv-nusa-roviana-fort',section:4,row:null},
        {id:'sikopo',name:'Sikopo · transported obsidian',record:'sv-sikopo-obsidian',section:5,row:null},
      ]},
      {heading:'Eastern Solomon Islands',tone:'blue',places:[
        {id:'taumako',name:'Taumako · rebuilt village floors',record:'sv-lakao-village',section:1,row:null,offset:[15,-18]},
        {id:'nenumbo',name:'Nenumbo · lagoon settlement',record:'sv-nenumbo-horticulture',section:0,row:null,offset:[-15,13]},
        {id:'tikopia',name:'Tikopia · island pottery',record:'sv-tikopia-sinapupu',section:2,row:null},
      ]},
      {heading:'Vanuatu',tone:'rust',places:[
        {id:'mafilau',name:'Mafilau, Epi · cooking and craft',record:'sv-mafilau-erueti',section:0,row:null,offset:[-20,-6]},
        {id:'mangaas',name:'Mangaas, Efate · Roi Mata',record:'sv-mangaas-residence',section:6,row:null,offset:[18,14]},
        {id:'ivanaud',name:'Ivanaud, Aneityum · garden drains',record:'sv-ivanaud-gardens',section:3,row:null},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and all evidence points'},
      {href:'https://whc.unesco.org/en/list/1280/maps/',label:'Official maps of Chief Roi Mata’s Domain ↗'},
      {href:'https://doi.org/10.3853/j.0812-7387.29.2004.1408',label:'Roviana field maps and archaeology ↗'},
      {href:'../#story/solomons-vanuatu',label:'Play this region’s history ↗'},
    ],
  },
  aotearoa: {
    title: 'From the Waihemo estuary to the Waikato River',
    terrainAlt: 'Map of Aotearoa with two mainland islands and four coastal or river locations: Waihemo, Akaroa, Ruapekapeka and Ngāruawāhia',
    caption: 'The four stops link an early coastal village, a Te Tiriti signing, a Northland pā and the seat of the first Māori King.',
    groups: [
      {heading:'Te Waipounamu · South Island',tone:'blue',places:[
        {id:'waihemo',name:'Waihemo · coastal village',record:'cov15-aotearoa-shag-mouth',section:0,row:null},
        {id:'akaroa',name:'Ōnuku, Akaroa · Te Tiriti signing',record:'cov15-aotearoa-akaroa-treaty',section:1,row:null},
      ]},
      {heading:'Te Ika-a-Māui · North Island',tone:'green',places:[
        {id:'ruapekapeka',name:'Ruapekapeka · Northland pā',record:'cov15-aotearoa-ruapekapeka',section:2,row:null,offset:[-15,-9]},
        {id:'ngaruawahia',name:'Ngāruawāhia · the Kīngitanga',record:'cov15-aotearoa-ngaruawahia-king',section:3,row:null,offset:[15,10]},
      ]},
    ],
    links: [
      {label:'Ruapekapeka Trust’s site plan and reconstruction',href:'https://www.ruapekapeka.co.nz/te-ruapekapeka-site/te-ruapekapeka-reconstructed/'},
      {label:'The Kīngitanga’s regional map',href:'https://nzhistory.govt.nz/media/interactive/king-movement-map'},
    ],
  },
  'gunditjmara': {
    title:'Tae Rak, Kurtonitj and Lake Condah Mission',
    terrainAlt:'Shaded relief of the Lake Condah district showing Tae Rak, the mission locality west of the lake and Kurtonitj to the south',
    caption:'The markers identify public reference areas for the wetland, the stone house study and the mission. Follow a marker into the history or use the linked heritage maps for the larger landscape.',
    groups:[
      {heading:'Wetland and household evidence',tone:'green',places:[
        {id:'tae-rak',name:'Tae Rak · channels and managed water',record:'d19-budj-f10-minimum',section:0,row:null},
        {id:'kurtonitj',name:'Kurtonitj · an excavated stone house',record:'regional-kurtonitj-1840s',section:1,row:null},
      ]},
      {heading:'Mission history and land return',tone:'blue',places:[
        {id:'lake-condah-mission',name:'Lake Condah Mission · family history and land return',record:'d19-gunditjmara-mission-1867',section:2,row:null},
      ]},
    ],
    links:[
      {label:'Budj Bim engineering map',href:'budj-bim.html#place-map'},
      {label:'The national heritage nomination and archival views',href:'https://whc.unesco.org/document/166283#page=68'},
      {label:'Gunditj Mirring’s Lake Condah Mission guide',href:'https://www.budjbim.com.au/visit/cultural-sites/lake-condah-mission/'},
    ],
  },
  'budj-bim': {
    title: 'From the volcano to the eel wetlands',
    terrainAlt: 'Terrain map of the Budj Bim volcano and wetland landscape north of Portland Bay, in southwest Victoria',
    mapId: 'budj-bim-area',
    verticalCrop: [0,0.67],
    horizontalCrop: [0.08,0.81],
    caption: 'The numbered links follow the lava flow from Budj Bim and the wetlands of Tae Rak to the public reference points for Kurtonitj and Tyrendarra.',
    groups: [
      {heading:'Northern landscape',tone:'green',places:[
        {id:'budj-bim-crater',name:'Budj Bim · volcano and crater',coordinates:[141.923,-38.06],section:0,row:null,offset:[16,0]},
        {id:'tae-rak',name:'Tae Rak · the dated channel at Muldoons',record:'d19-budj-f10-minimum',section:1,row:null,offset:[-12,6]},
      ]},
      {heading:'Central and southern wetlands',tone:'blue',places:[
        {id:'kurtonitj',name:'Kurtonitj · channels and house sites',coordinates:[141.78444,-38.13416],section:2,row:null,offset:[10,-8]},
        {id:'tyrendarra',name:'Tyrendarra · wetland management',coordinates:[141.75639,-38.18999],section:2,row:null,offset:[-10,5]},
      ]},
    ],
    links: [
      {label:'World Heritage map · lava flow, wetlands and boundaries',href:'https://whc.unesco.org/document/175632'},
      {label:'National Museum photographs of the channel, pond and trap',href:'https://digital-classroom.nma.gov.au/defining-moments/budj-bim-cultural-landscape-given-world-heritage-status'},
      {label:'Lake Condah Mission',href:'#section-3'},
    ],
  },
  'fiji-tonga-samoa': {
    title: 'Five places across the date line',
    terrainAlt: 'Regional relief map with Viti Levu and Ovalau to the west, Savaiʻi to the northeast and Tongatapu to the southeast',
    caption: 'Choose a marker to compare settlement layers at Sigatoka, landscape construction on Tongatapu and Savaiʻi, or the deed signed at Levuka.',
    groups: [
      {heading:'Fiji',tone:'green',places:[
        {id:'sigatoka',name:'Sigatoka · buried settlement layers',record:'cov15-fiji-tonga-samoa-sigatoka-navatu',section:0,row:null},
        {id:'levuka',name:'Levuka · the Deed of Cession',record:'cov15-fiji-tonga-samoa-levuka-cession',section:2,row:null},
      ]},
      {heading:'Tonga and Sāmoa',tone:'blue',places:[
        {id:'fuaamotu',name:'Fuaʻamotu · early mound',record:'cov15-fiji-tonga-samoa-fuaamotu-mound',section:1,row:null,offset:[18,18]},
        {id:'lapaha',name:'Lapaha · reclamation and the wharf',record:'cov15-fiji-tonga-samoa-lapaha-wharf',section:1,row:null,offset:[-17,-14]},
        {id:'pulemelei',name:'Pulemelei · raised stone platforms',record:'cov15-fiji-tonga-samoa-pulemelei-mound',section:3,row:null},
      ]},
    ],
    links: [
      {label:'Lapaha survey plan',href:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4115531/#fig02'},
      {label:'Pulemelei plan and measured sections',href:'https://www.sadil.ws/bitstream/handle/123456789/4598/Archaeology_in_Samoa_The_Pulemelei_Inves.pdf?sequence=1#page=44'},
      {label:'Earlier Lapita settlements',href:'world-west-polynesia-tonga-fiji-samoa.html#area-map'},
    ],
  },
  'central-east-polynesia': {
    title:'Across the Cook, Society and Marquesas islands',
    terrainAlt:'Regional relief map with Aitutaki to the southwest, Huahine and Raiātea near the middle, and Nuku Hiva in the northeast',
    caption:'Use the numbered places to open an excavation, a ceremonial landscape or the account of the voyage to Aitutaki. The map shows their locations across the ocean.',
    labels:[{name:'COOK ISLANDS',coordinates:[-158.5,-20.3]},{name:'SOCIETY ISLANDS',coordinates:[-149.4,-17.5]},{name:'MARQUESAS',coordinates:[-138.9,-7.6]}],
    groups:[
      {heading:'Society Islands',tone:'green',places:[
        {id:'faahia',name:'Huahine · early deposits at Faʻahia',coordinates:[-151.03,-16.72],section:0,row:null,offset:[13,-12]},
        {id:'taputapuatea',name:'Raiātea · Taputapuātea marae and reef pass',coordinates:[-151.37,-16.84],section:2,row:null,offset:[-13,12]},
      ]},
      {heading:'Cook Islands and Marquesas',tone:'blue',places:[
        {id:'hatiheu',name:'Nuku Hiva · Hatiheu Valley and adzes',coordinates:[-140.08,-8.83],section:1,row:null},
        {id:'aitutaki',name:'Aitutaki · the teachers’ arrival in 1821',coordinates:[-159.75,-18.87],section:3,row:null},
      ]},
    ],
    links:[
      {label:'Faʻahia excavation plan',href:'guide-media/faahia-excavation-plan.jpg'},
      {label:'Taputapuātea heritage maps',href:'https://whc.unesco.org/en/list/1529/maps/'},
      {label:'Read the Cook Islands church proclamation',href:'https://www.cicc.net.ck/images/Bicentennial2023/Proclamation.pdf#page=2'},
    ],
  },
  'rapa-nui': {
    title:'From Anakena beach to Rano Kau and Haŋa Roa',
    terrainAlt:'Island relief map of Rapa Nui showing Anakena on the north coast, Rano Raraku and Ahu Tongariki in the east, and Haŋa Roa and Rano Kau in the southwest',
    caption:'Start at Anakena for the early settlement evidence, then follow the quarry and coastal platform or jump to the ceremonial village and the 1888 document.',
    labels:[{name:'TEREVAKA',coordinates:[-109.366,-27.095]},{name:'POIKE',coordinates:[-109.245,-27.087]}],
    groups:[
      {heading:'Settlement, quarry and platforms',tone:'green',places:[
        {id:'anakena',name:'Anakena · Ahu Nau Nau',coordinates:[-109.32,-27.07],section:0,row:null},
        {id:'raraku',name:'Rano Raraku · moai quarry and garden soils',coordinates:[-109.29,-27.12],section:1,row:null,offset:[-12,-8]},
        {id:'tongariki',name:'Ahu Tongariki · restored coastal platform',coordinates:[-109.277,-27.125],section:2,row:null,offset:[13,8]},
      ]},
      {heading:'Ceremony and sovereignty',tone:'blue',places:[
        {id:'orongo',name:'Ōroŋo · ceremonial village at Rano Kau',coordinates:[-109.44,-27.19],section:3,row:null,offset:[-5,-8]},
        {id:'hangaroa',name:'Haŋa Roa · the 1888 agreement',coordinates:[-109.43,-27.15],section:4,row:null,offset:[-8,-8]},
      ]},
    ],
    links:[
      {label:'Read the 1888 proclamation',href:'https://www.memoriachilena.gob.cl/602/w3-article-70701.html'},
      {label:'See the Ōroŋo field study',href:'https://pacificarchaeology.org/index.php/journal/article/view/198'},
      {label:'Maʻu Henua and Rapa Nui National Park',href:'https://www.rapanuinationalpark.com/en/'},
    ],
  },
  'lapita': {
    title:'Four settlements, from the Bismarcks to Tonga',
    terrainAlt:'Relief map of the western Pacific from the Bismarck Archipelago through Vanuatu and Fiji to Tonga',
    caption:'Choose a settlement to see the excavated evidence and its dates. The markers link four case studies across the region.',
    groups:[
      {heading:'Bismarcks and Vanuatu',tone:'green',places:[
        {id:'kamgot',name:'Kamgot · lagoon-side houses and taro residues',record:'d19-lapita-kamgot-early',section:0,row:null},
        {id:'uripiv',name:'Uripiv · diet and childhood mobility',record:'early-uripiv-lapita',section:1,row:null},
      ]},
      {heading:'Fiji and Tonga',tone:'blue',places:[
        {id:'bourewa',name:'Bourewa · competing settlement estimates',record:'px-bourewa-model',section:2,row:null,offset:[-8,-12]},
        {id:'nukuleka',name:'Nukuleka · a dated coral file',record:'r6-nukuleka-onset',section:3,row:null,offset:[12,7]},
      ]},
    ],
    links:[
      {label:'Obsidian sources and additional settlements',href:'world-lapita-melanesia-obsidian.html#area-map'},
      {label:'See the dated Nukuleka coral file',href:'https://doi.org/10.1371/journal.pone.0048769.g003'},
      {label:'Read the Bourewa dating study',href:'https://pacificarchaeology.org/index.php/journal/article/view/NunnPetchey'},
    ],
  },
  'yap-rai': {
    title:'From Palau’s quarries to Yap’s ceremonial grounds',
    terrainAlt:'Relief of the western Caroline Islands showing Palau to the southwest and Yap to the northeast',
    caption:'The islands are roughly 400 kilometres apart. Choose a quarry, gathering place or port to read about it. The Palau guide has a larger map of the area around Koror and Airai.',
    labels:[{name:'PALAU',coordinates:[134.3,7.02]},{name:'YAP',coordinates:[138.24,9.80]}],
    groups:[
      {heading:'Quarries in Palau',tone:'green',places:[
        {id:'omis',name:'Omis Cave · a tidal landing',record:'ym-omis-early-use',section:3,row:null,offset:[-38,-9]},
        {id:'metuker',name:'Metuker ra Bisech · stone-moving works',record:'ym-metuker-quarry-onset',section:2,row:null,offset:[-8,-29]},
        {id:'orrak',name:'Chelechol ra Orrak · cemetery and quarry',record:'ym-orrak-quarry',section:1,row:null,offset:[26,-26]},
        {id:'uet',name:'Uet el Daob ma Uet el Beluu · inland quarry',record:'ym-uet-inland-quarry',section:0,row:null,offset:[39,4]},
      ]},
      {heading:'Ceremonial and trading places on Yap',tone:'blue',places:[
        {id:'mangyol',name:'Mangyol and Baleyrach · gathering grounds',record:'ym-mangyol-ground',section:4,row:null,offset:[26,-8]},
        {id:'taraang',name:'Taraang · O’Keefe’s trading base',record:'ym-taraang-trading-base',section:5,row:null,offset:[-23,16]},
      ]},
    ],
    links:[
      {label:'Close-up map of Palau',href:'palau.html#place-map'},
      {label:'Quarry survey and radiocarbon results',href:'https://micronesica.org/sites/default/files/20_fitzpatrick_227-242.pdf'},
      {label:'Historic sites on Yap',href:'https://whc.unesco.org/en/tentativelists/1994/'},
    ],
  },
  'palau': {
    title:'From Babeldaob’s terraces to Ulong and the Rock Islands',
    terrainAlt:'Relief map of Babeldaob, the Koror islands, Ulong and the Rock Islands Southern Lagoon',
    caption:'Babeldaob’s volcanic hills rise north of the limestone islands. Numbered markers link to the places in the guide. Ulong has two markers because the early garden evidence and the 1783 wreck account refer to the same island.',
    labels:[{name:'BABELDAOB',coordinates:[134.49,7.51]},{name:'ROCK ISLANDS',coordinates:[134.22,7.22]},{name:'KOROR',coordinates:[134.43,7.37]}],
    groups:[
      {heading:'Early occupation and land use',tone:'green',places:[
        {id:'ulong',name:'Ulong · plants and early pottery',coordinates:[134.3,7.28],section:1,row:null,offset:[-13,-11]},
        {id:'orrak',name:'Chelechol ra Orrak · cemetery around 3,000 years ago',coordinates:[134.564667,7.350306],section:0,row:null,offset:[19,-13]},
        {id:'babeldaob',name:'Babeldaob · terraces and hilltops',coordinates:[134.6,7.53],section:2,row:null,offset:[4,-4]},
      ]},
      {heading:'Villages, quarries and the reef encounter',tone:'blue',places:[
        {id:'rock-islands',name:'Southern Lagoon · stone villages',coordinates:[134.3,7.2],section:3,row:null},
        {id:'omis',name:'Koror · Omis Cave',coordinates:[134.5,7.36],section:4,row:null,offset:[-14,9]},
        {id:'metuker',name:'Ngerusar · Metuker quarry',coordinates:[134.53,7.36],section:4,row:null,offset:[8,-15]},
        {id:'antelope',name:'Ulong · Antelope wreck and refuge, 1783',coordinates:[134.3,7.28],section:5,row:null,offset:[15,11]},
      ]},
    ],
    links:[
      {label:'Babeldaob earthwork maps and profiles',href:'https://press-files.anu.edu.au/downloads/press/n9214/html/ch07.xhtml'},
      {label:'Rock Islands village maps and inventory',href:'https://whc.unesco.org/uploads/nominations/1386.pdf'},
      {label:'Where Palauan stone travelled',href:'yap-rai.html'},
    ],
  },
  'pacific-complexes': {
    mapId:'pacific-complexes-area',
    title:'Four monumental landscapes across the Pacific',
    terrainAlt:'Pacific Ocean relief map with Pohnpei in the west, Tonga in the southwest, Hawaiʻi in the north and Rapa Nui far to the southeast',
    caption:'These places are thousands of kilometres apart. Choose a marker for the dated evidence and open the linked local guide to see individual structures.',
    labels:[{name:'PACIFIC OCEAN',coordinates:[214,-4]},{name:'EQUATOR',coordinates:[243,0]}],
    groups:[
      {heading:'Western Pacific',tone:'green',places:[
        {id:'pohnpei',name:'Pohnpei · Nan Madol',coordinates:[158.33,6.84],section:0,row:'Nan Madol, Pohnpei'},
        {id:'tonga',name:'Tonga · Heketā and Lapaha',coordinates:[-175.08,-21.16],section:1,row:'Heketā and Lapaha, Tongatapu'},
      ]},
      {heading:'Central and eastern Pacific',tone:'blue',places:[
        {id:'rapanui',name:'Rapa Nui · quarry, platforms and Orongo',coordinates:[-109.29,-27.12],section:2,row:'Rapa Nui: Rano Raraku, ahu, and Orongo'},
        {id:'hawaii',name:'Hawaiʻi · Puʻukoholā Heiau',coordinates:[-155.82,20.03],section:3,row:'Puʻukoholā Heiau, Kawaihae, Hawaiʻi Island'},
      ]},
    ],
    links:[
      {label:'Nan Madol islets and channels',href:'nan-madol.html'},
      {label:'Heketā and Lapaha on Tongatapu',href:'fiji-tonga-samoa.html#place-map'},
      {label:'Rapa Nui from Anakena to Haŋa Roa',href:'rapa-nui.html'},
      {label:'Hawaiian fishponds, fields and heiau',href:'world-hawaii-ahupuaa-unification.html#area-map'},
    ],
  },
  'new-guinea-islands': {
    title: 'From Waigeo to New Ireland and the south coast',
    terrainAlt: 'Relief map of New Guinea, Raja Ampat, the Bismarck Archipelago and the Coral Sea coast',
    caption: 'Cross the central mountains from the Gulf of Papua or follow the island arc northeast. Cave and valley markers show the local area. Choose a numbered place to jump to its evidence.',
    labels: [{name:'NEW GUINEA',coordinates:[139.9,-4.95]},{name:'BISMARCK SEA',coordinates:[147.9,-3.29]},{name:'CORAL SEA',coordinates:[145.6,-11.2]}],
    groups: [
      {heading:'Early occupation',tone:'green',places:[
        {id:'mololo',name:'Waigeo · Mololo Cave resin',coordinates:[130.917,-0.306],section:0,row:null},
        {id:'ivane',name:'Ivane Valley · highland occupation',coordinates:[147.21,-8.46],section:0,row:null,offset:[12,-9]},
        {id:'buang',name:'New Ireland · Buang Merabak cave',coordinates:[151.69,-3.17],section:0,row:null,offset:[14,1]},
      ]},
      {heading:'Gardens and crafts',tone:'rust',places:[
        {id:'kuk',name:'Kuk · cultivation and drainage',coordinates:[144.33,-5.78],section:1,row:null,offset:[13,14]},
        {id:'waim',name:'Jimi Valley · Waim stone carving',coordinates:[144.25,-5.21],section:2,row:null,offset:[-12,-12]},
      ]},
      {heading:'Pottery, trade and colonial ports',tone:'blue',places:[
        {id:'mussau',name:'Mussau · early Lapita pottery',coordinates:[149.6,-1.5],section:3,row:null},
        {id:'caution',name:'Caution Bay · shellfish, ceramics and obsidian',coordinates:[146.98,-9.31],section:4,row:null,offset:[-15,1]},
        {id:'agila',name:'Hood Bay · Agila’s changing pottery trade',coordinates:[147.79,-10.09],section:5,row:null,offset:[16,5]},
        {id:'rabaul',name:'Rabaul · the colonial waterfront',coordinates:[152.16,-4.2],section:6,row:null,offset:[17,10]},
      ]},
    ],
    links: [
      {label:'Kuk cultivation timeline',href:'kuk.html#kuk-chronology'},
      {label:'Agila and the south-coast pottery sites',href:'https://doi.org/10.1080/03122417.2023.2238251'},
      {label:'Mololo resin photos and the island-wide map',href:'world-new-guinea-highlands-exchange.html#area-map'},
    ],
  },
  'micronesian-island-networks': {
    title: 'Across the Marianas, Carolines and central Pacific',
    terrainAlt: 'Island and atoll map spanning from Palau and Saipan in the west to Kiribati and the Marshall Islands in the east',
    caption: 'Select a place to read the relevant evidence. The map shows pottery finds, settlement layers, buildings and historic connections at different dates.',
    groups: [
      {heading:'Western islands and voyaging',tone:'green',places:[
        {id:'bapot',name:'Unai Bapot · dating early Saipan',coordinates:[145.75,15.17],section:0,row:null},
        {id:'ngulu',name:'Ngulu · pottery from other islands',record:'ym-ngulu-palau-pottery',section:1,row:null,offset:[-12,-14]},
        {id:'lamotrek',name:'Lamotrek · canoe navigation',record:'ym-lamotrek-guam-1787',section:3,row:null,offset:[9,-10]},
      ]},
      {heading:'Building and atoll settlement',tone:'blue',places:[
        {id:'nan-madol',name:'Nan Madol · Pohnpei’s built islets',coordinates:[158.32,6.84],section:4,row:null,offset:[-14,-12]},
        {id:'leluh',name:'Leluh · Kosrae’s dated tombs',coordinates:[163.02,5.33],section:4,row:null,offset:[12,14]},
        {id:'utrok',name:'Utrōk · early occupation in the Marshalls',record:'r6-utrok-onset',section:2,row:null,offset:[17,-9]},
        {id:'ebon',name:'Ebon · changes in coastal food gathering',coordinates:[168.72,4.62],section:2,row:null,offset:[-12,10]},
      ]},
      {heading:'Kiribati',tone:'rust',places:[
        {id:'buota',name:'Buota · giant swamp taro',coordinates:[173.1273,1.3952],section:7,row:null,offset:[-16,-10]},
        {id:'manra',name:'Manra · basalt brought from Tutuila',coordinates:[-171.25,-4.45],section:7,row:null,offset:[18,3]},
      ]},
    ],
    links: [
      {label:'Historic navigation chart of 1787',href:'https://habeleinstitute.org/wiki/Zotero_reference%3AH73TQDQT'},
      {label:'Nan Madol guide and island plans',href:'nan-madol.html'},
      {label:'Palau to Yap quarry map',href:'https://micronesica.org/sites/default/files/20_fitzpatrick_227-242.pdf#page=2'},
    ],
  },
  'maya-centers': {
    title: 'Four Maya cities from Yucatán to Copán',
    terrainAlt: 'Relief map from the Gulf of Mexico and northern Yucatán to the highlands and Copán Valley',
    caption: 'Chichén Itzá lies on the northern Yucatán Peninsula. Palenque overlooks the lowlands from the west, Tikal sits in the Petén, and Copán lies in a river valley farther south.',
    groups: [
      {heading:'Northern Yucatán',tone:'rust',places:[
        {id:'chichen-itza',name:'Chichén Itzá',record:'site-chichen-itza',row:'Chichén Itzá, Yucatán, Mexico'},
      ]},
      {heading:'Southern lowlands and foothills',tone:'green',places:[
        {id:'palenque',name:'Palenque',record:'site-palenque',row:'Palenque, Chiapas, Mexico'},
        {id:'tikal',name:'Tikal',record:'site-tikal',row:'Tikal, Guatemala'},
      ]},
      {heading:'Copán Valley',tone:'blue',places:[
        {id:'copan',name:'Copán',record:'site-copan',row:'Copán, Honduras'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed regional terrain'},
      {href:'copan.html',label:'Copán’s buildings and stairway ↗'},
      {href:'maya-culture.html',label:'Maya writing, trade and politics ↗'},
      {href:'https://whc.unesco.org/en/list/64/maps/',label:'Tikal park maps ↗'},
    ],
  },
  'aleutian-islands': {
    title: 'From Attu to Sanak, with the Pribilofs to the north',
    terrainAlt: 'Relief of the Aleutian chain from Attu in the west to the Alaska Peninsula in the east, with the Pribilof Islands in the Bering Sea',
    verticalCrop: [.13,.9],
    caption: 'The Aleutian chain crosses the 180° meridian west of Atka. The Pribilofs lie to the north in the Bering Sea, where Russian companies compelled Unangan hunters to work.',
    groups: [
      {heading:'Western and central islands',tone:'blue',places:[
        {id:'attu',name:'Attu',record:'al-attu-winter-village',section:4,row:null},
        {id:'atka',name:'Atka and Korovinski',record:'al-korovinski-colonial',section:3,row:null},
      ]},
      {heading:'Eastern islands',tone:'green',places:[
        {id:'anangula',name:'Anangula and Umnak',record:'al-anangula-blades',section:0,row:null},
        {id:'unalaska',name:'Unalaska and Amaknak',record:'r10v-amaknak-bridge-architecture',section:1,row:null},
        {id:'sanak',name:'Sanak and Pauloff Harbor',record:'al-pauloff-cod-station',section:5,row:null},
      ]},
      {heading:'Pribilof Islands',tone:'rust',places:[
        {id:'st-paul',name:'St. Paul',record:'al-marunich-1787',section:2,row:null,offset:[-15,-8]},
        {id:'st-george',name:'St. George',record:'al-garden-cove-1786',section:2,row:null,offset:[15,11]},
      ]},
    ],
    links: [
      {href:'amaknak-bridge.html',label:'Amaknak Bridge houses ↗'},
      {href:'unalaska-village.html',label:'Unalaska village and harbor ↗'},
      {href:'#terrain-maps',label:'Detailed island terrain'},
      {href:'https://www.apiai.org/departments/cultural-heritage-department/culture-history/history/',label:'Unangax̂ history from APIA ↗'},
    ],
  },
  'canada-arctic': {
    title: 'Places from Lake Hazen to Hudson Bay',
    terrainAlt: 'Regional relief of Arctic Canada, with Ellesmere Island to the north, Victoria Island to the west, Baffin Island to the east and Hudson Bay to the south',
    verticalCrop: [.06,.94],
    caption: 'The numbered places link to accounts of early settlement, Inuit hunting and housing, commercial whaling, and the arrival of Canadian posts and courts. Archaeological markers locate the wider site areas.',
    groups: [
      {heading:'High Arctic',tone:'blue',places:[
        {id:'hazen',name:'Lake Hazen',record:'canada-rivendell-hazen',section:0,row:null},
        {id:'somerset',name:'Somerset Island',record:'north-somerset',section:0,row:null},
      ]},
      {heading:'Western Arctic',tone:'green',places:[
        {id:'iqaluktuuq',name:'Iqaluktuuq region',record:'iqaluktuuq-late-dorset',section:0,row:null},
        {id:'kugluk',name:'Kugluk',record:'canada-kugluk-1771',section:1,row:null},
      ]},
      {heading:'Baffin Island and Hudson Bay',tone:'rust',places:[
        {id:'mittimatalik',name:'Mittimatalik',record:'canada-pond-inlet-trial-1923',section:3,row:null},
        {id:'cumberland-sound',name:'Cumberland Sound',record:'canada-kekerten-buildings-1857',section:2,row:null,offset:[14,-6]},
        {id:'qaummaarviit',name:'Qaummaarviit',record:'canada-qaummaarviit-houses',section:1,row:null,offset:[-12,4]},
        {id:'arviat',name:'Arviat',record:'canada-arviat-post-1921',section:3,row:null},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed regional terrain'},
      {href:'https://nunavutparks.com/nunavut_parks/qaummaarviit-territorial-park/',label:'Qaummaarviit’s restored houses ↗'},
      {href:'https://www.qtcommission.ca/sites/default/files/community/community_histories_pond_inlet.pdf#page=17',label:'Mittimatalik community history ↗'},
    ],
  },
  'atlantic-brazil': {
    title: 'Shell mounds, river villages and pottery sites',
    terrainAlt: 'Relief map of eastern Brazil from the Maranhão wetlands to the Santa Catarina lagoons',
    verticalCrop: [.08,.93],
    caption: 'Follow the coast from the dune sites of Ceará to the shell mounds of Santa Catarina, or head inland to the river terraces, pottery villages and rock shelters.',
    groups: [
      {heading:'Northeast and Bahia',tone:'blue',places:[
        {id:'maranhao',name:'Maranhão stilt villages',record:'eb-ne-boca-do-rio',section:9,row:null},
        {id:'jericoacoara',name:'Jericoacoara',record:'eb-ne-jericoacoara-1',section:8,row:null},
        {id:'catimbau',name:'Catimbau rock shelters',record:'eb-ne-pedra-do-cachorro',section:11,row:null},
        {id:'canaa',name:'Canaã and its graphite pottery',record:'eb-ne-canaa-pottery',section:12,row:null},
      ]},
      {heading:'Southeast',tone:'rust',places:[
        {id:'rio-preto',name:'Rio Preto Oeste',record:'eb-se-rio-preto-oeste-village',section:6,row:null},
        {id:'zona-da-mata',name:'Zona da Mata pottery sites',record:'eb-se-mata-dos-bentes',section:4,row:null,offset:[-13,-13]},
        {id:'araruama',name:'Araruama lagoon',record:'eb-se-morro-grande-urn',section:7,row:null,offset:[23,10]},
        {id:'paraiba',name:'Paraíba Valley',record:'eb-se-cacapava-1-cemetery',section:5,row:null},
      ]},
      {heading:'Southern lagoons',tone:'green',places:[
        {id:'jabuticabeira',name:'Jabuticabeira II',record:'atl-br-jabuticabeira-shell',section:1,row:null,offset:[-17,-10]},
        {id:'galheta',name:'Galheta IV',record:'gap-galheta-site',section:2,row:null,offset:[19,14]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed regional terrain'},
      {href:'#section-0',label:'Fishing and the earliest mounds'},
      {href:'#section-3',label:'Fishing on the Rio de Janeiro coast'},
      {href:'#section-10',label:'Potters and burials inland'},
    ],
  },
  'canada-atlantic': {
    title: 'Coasts, ports and communities',
    terrainAlt: 'Relief map of Atlantic Canada from Nain on the Labrador coast to the Bay of Fundy and Nova Scotia',
    caption: 'Nain and Red Bay lie on the Labrador coast. Across the Strait of Belle Isle, the Newfoundland sites follow a different history. The southern markers lead to Mi’kmaq communities, treaty diplomacy and Acadian deportation.',
    groups: [
      {heading:'Labrador',tone:'blue',places:[
        {id:'nain',name:'Nain',record:'canada-east-nain-1771',section:3,row:null},
        {id:'red-bay',name:'Red Bay',record:'canada-east-red-bay-whaling',section:1,row:null,offset:[-15,-11]},
      ]},
      {heading:'Newfoundland',tone:'green',places:[
        {id:'lanse',name:'L’Anse aux Meadows',record:'lanse-1021',section:1,row:null,offset:[18,12]},
        {id:'boyds-cove',name:'Boyd’s Cove',record:'canada-east-boyds-cove',section:1,row:null},
        {id:'ferryland',name:'Ferryland',record:'canada-east-ferryland-1621',section:1,row:null},
      ]},
      {heading:'Maritimes',tone:'rust',places:[
        {id:'metepenagiag',name:'Metepenagiag',record:'canada-east-augustine-threshold',section:0,row:null,offset:[-19,-10]},
        {id:'skmaqn',name:'Skmaqn',record:'canada-east-skmaqn-1758',section:2,row:null,offset:[22,-24]},
        {id:'grand-pre',name:'Grand-Pré',record:'canada-east-grand-pre-1755',section:2,row:null,offset:[-35,7]},
        {id:'halifax',name:'Kjipuktuk / Halifax',record:'canada-east-halifax-treaty-1752',section:2,row:null,offset:[11,22]},
        {id:'shubenacadie',name:'Shubenacadie',record:'canada-east-shubenacadie-1930',section:3,row:null,offset:[44,-4]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed regional terrain'},
      {href:'https://www.metpark.ca/',label:'Metepenagiag Heritage Park ↗'},
      {href:'https://www.rcaanc-cirnac.gc.ca/eng/1100100029040/1581293867988',label:'Read the 1752 treaty ↗'},
    ],
  },
  'northern-mexico-baja': {
    title: 'Across the Gulf of California',
    terrainAlt: 'Relief of the Baja California Peninsula and northwestern Sonora on either side of the Gulf of California',
    caption: 'Bajamar–Jatay lies on the Pacific coast. The Sierra de San Francisco and the two missions are farther down the peninsula. Across the Gulf, La Ciénega and Cerro de Trincheras lie in different Sonoran valleys.',
    verticalCrop: [.05,.96],
    groups: [
      {heading:'Baja California Peninsula',tone:'green',places:[
        {id:'bajamar',name:'Bajamar–Jatay',record:'cov15-northern-mexico-baja-bajamar-jatay',section:4,row:'Bajamar–Jatay (northern Baja coast)'},
        {id:'sierra-san-francisco',name:'Sierra de San Francisco',coordinates:[-113.09,27.55],section:0,row:null},
        {id:'loreto',name:'Loreto Conchó',coordinates:[-111.34,26.01],href:'../#review/mission-loreto-concho',offset:[22,-16]},
        {id:'san-javier',name:'San Francisco Javier',record:'cov15-northern-mexico-baja-san-javier-church',section:4,row:'San Francisco Javier (Viggé-Biaundó)',offset:[-18,9]},
      ]},
      {heading:'Sonora',tone:'rust',places:[
        {id:'la-cienega',name:'La Ciénega',record:'cov15-northern-mexico-baja-la-cienega',section:4,row:'La Ciénega (Cocóspera River valley)'},
        {id:'trincheras',name:'Cerro de Trincheras',record:'cov15-northern-mexico-baja-trincheras-terraces',section:4,row:'Cerro de Trincheras, Sonora'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'https://whc.unesco.org/en/list/714/',label:'Sierra de San Francisco rock paintings ↗'},
      {href:'https://lugares.inah.gob.mx/es/node/5493',label:'INAH terrace survey ↗'},
    ],
  },
  'northern-inland-louisiana': {
    title: 'Caddo communities along the Red River',
    terrainAlt: 'Relief map from the Belcher area and Shreveport south to Natchitoches and Robeline',
    caption: 'Read the map from north to south. Belcher and Mounds Plantation mark different periods of Caddo history. Natchitoches and Los Adaes were eighteenth-century trading neighbors. The two mound markers show their general areas.',
    verticalCrop: [.05,.94],
    groups: [
      {heading:'Caddo mound communities',tone:'green',places:[
        {id:'mounds-plantation',name:'Mounds Plantation',record:'cov15-northern-inland-louisiana-mounds-plantation',section:4,row:'Mounds Plantation (north of Shreveport)'},
        {id:'belcher',name:'Belcher',record:'cov15-northern-inland-louisiana-belcher-mound',section:4,row:'Belcher mound site (Belcher area)'},
      ]},
      {heading:'Colonial posts and trade',tone:'rust',places:[
        {id:'fort-st-jean',name:'Fort St. Jean Baptiste',record:'cov15-northern-inland-louisiana-fort-st-jean',section:4,row:'Fort St. Jean Baptiste (Natchitoches)',offset:[18,-9]},
        {id:'los-adaes',name:'Los Adaes',record:'cov15-northern-inland-louisiana-los-adaes',section:4,row:'Los Adaes',offset:[-18,0]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'https://www.texasbeyondhistory.net/adaes/maps.html',label:'Eighteenth-century maps ↗'},
      {href:'https://www.nps.gov/places/los-adaes-state-historic-site.htm',label:'Los Adaes State Historic Site ↗'},
    ],
  },
  canada: {
    title: 'Eight regional histories',
    terrainAlt: 'Relief map of northern North America from the Pacific to the Atlantic, including the Arctic archipelago, Hudson Bay and the Great Lakes',
    caption: 'Each number marks one place to start a regional guide. The guides cover eight overlapping histories across waterways, coasts and interior routes.',
    verticalCrop: [.20,.92],
    groups: [
      {heading:'Pacific, interior and north',tone:'green',places:[
        {id:'pacific',name:'Pacific coast · Calvert Island',coordinates:[-128,51.6],href:'canada-pacific.html'},
        {id:'prairies',name:'Prairies · Batoche',coordinates:[-106.1,52.73],href:'canada-prairies.html'},
        {id:'northwest',name:'Northwest · Fort Selkirk',coordinates:[-137.39,62.77],href:'canada-northwest.html'},
        {id:'arctic',name:'Arctic · Qaummaarviit',coordinates:[-68.5,63.7],href:'canada-arctic.html'},
      ]},
      {heading:'Shield, Great Lakes and east',tone:'blue',places:[
        {id:'shield',name:'Canadian Shield · Kay-Nah-Chi-Wah-Nung',coordinates:[-94.07,48.65],href:'canada-shield.html'},
        {id:'great-lakes',name:'Great Lakes · Mnjikaning',coordinates:[-79.37,44.6],href:'canada-great-lakes.html',offset:[-13,-8]},
        {id:'st-lawrence',name:'St. Lawrence · Droulers',coordinates:[-74.31497,45.08297],href:'canada-st-lawrence.html',offset:[8,-8]},
        {id:'atlantic',name:'Atlantic · Grand-Pré',coordinates:[-64.31,45.1],href:'canada-atlantic.html'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'../#story/canada',label:'Watch the Canada movie ↗'},
    ],
  },
  'canada-shield': {
    title: 'Camps, lakes and routes across the Shield',
    terrainAlt: 'Relief map across Hudson Bay and the Canadian Shield from Great Slave Lake to Labrador and the Gulf of St. Lawrence',
    caption: 'These places mark ways that people used the lakes and rivers, from working stone and gathering at rapids to trading and negotiating treaties. Historic and archaeological markers indicate the surrounding area.',
    verticalCrop: [.07,.92],
    groups: [
      {heading:'Camps, workshops and gathering places',tone:'green',places:[
        {id:'black-lake',name:'Black Lake',record:'canada-shield-black-lake-early',section:0,row:null},
        {id:'kamestastin',name:'Kamestastin Lake',record:'canada-shield-shak-selma',section:0,row:null},
        {id:'renshaw',name:'Renshaw copper tools',record:'canada-shield-renshaw-copper',section:1,row:null,offset:[32,11]},
        {id:'wanipigow',name:'Wanipigow Lake',record:'canada-shield-wanipigow-pottery',section:2,row:null,offset:[-44,-15]},
        {id:'long-rapids',name:'Kay-Nah-Chi-Wah-Nung',record:'canada-shield-long-rapids-laurel',section:2,row:null,offset:[-24,18]},
        {id:'caniapiscau',name:'Caniapiscau',record:'canada-shield-caniapiscau-longhouses',section:3,row:null},
        {id:'waapushukamikw',name:'Waapushukamikw',record:'canada-shield-waapushukamikw',section:3,row:null},
      ]},
      {heading:'Posts, treaties and displacement',tone:'rust',places:[
        {id:'fort-resolution',name:'Fort Resolution',record:'canada-shield-fort-resolution',section:4,row:null},
        {id:'norway-house',name:'Norway House',record:'canada-shield-norway-house',section:4,row:null},
        {id:'northwest-angle',name:'Northwest Angle',record:'canada-shield-northwest-angle-treaty',section:5,row:null,offset:[-17,-18]},
        {id:'fort-mckenzie',name:'Fort McKenzie',record:'canada-shield-fort-mckenzie-move',section:5,row:null},
        {id:'lac-seul',name:'Lac Seul',record:'canada-shield-lac-seul-flood',section:5,row:null,offset:[19,-12]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://manitoumounds.com/history-culture/',label:'Rainy River First Nations history ↗'},
      {href:'https://gct3.ca/our-nation/our-treaty/',label:'Read Treaty 3 ↗'},
    ],
  },
  'castle-rock': {
    title: 'Castle Rock and its Sand Canyon neighbors',
    terrainAlt: 'Terrain map of Castle Rock at the mouth of Sand Canyon, Saddlehorn farther north, and Sand Canyon Pueblo above the head of the canyon',
    caption: 'Castle Rock Pueblo stood around a sandstone butte near the mouth of Sand Canyon. Saddlehorn lies upstream, and Sand Canyon Pueblo is near the head of the canyon. Open the survey for the buildings and the BLM map for marked trails.',
    groups: [
      {heading:'Lower Sand Canyon',tone:'green',places:[
        {id:'castle-rock',name:'Castle Rock Pueblo',record:'g20-canm-castle-rock-village',section:0,row:null,offset:[-21,10]},
        {id:'saddlehorn',name:'Saddlehorn Pueblo',record:'g20-canm-saddlehorn-households',section:1,row:null,offset:[18,-10]},
      ]},
      {heading:'Upper Sand Canyon',tone:'rust',places:[
        {id:'sand-canyon',name:'Sand Canyon Pueblo',record:'hovenweep-sand-canyon-pueblo',href:'sand-canyon.html'},
      ]},
    ],
    links: [
      {href:'https://crowcanyon.org/ResearchReports/ResearchDatabase/explore/explore-maps/5mt1825',label:'Crow Canyon excavation plans ↗'},
      {href:'https://www.blm.gov/sites/blm.gov/files/blm_co_canm_SandCanyon_RockCreekNewspaper2020.pdf#page=3',label:'BLM trail map ↗'},
      {href:'#section-2',label:'How the village’s ending is dated'},
    ],
  },
  'chaluka-nikolski': {
    title: 'Across Nikolski Bay',
    mapId: 'chaluka-nikolski-area',
    terrainAlt: 'Relief of Nikolski Bay on Umnak Island and of Ananiuliak Island across the bay',
    caption: 'Ananiuliak is across the bay from the Chaluka mound and present-day Nikolski. The island marker opens both archaeological chapters, and the village marker opens the church history.',
    horizontalCrop: [.14,.31],
    verticalCrop: [.73,.96],
    groups: [
      {heading:'Ananiuliak Island',tone:'blue',places:[
        {id:'ananiuliak',name:'Ananiuliak Island',coordinates:[-168.913,52.9965],section:0,row:null},
      ]},
      {heading:'Nikolski on Umnak',tone:'green',places:[
        {id:'chaluka',name:'Chaluka mound',coordinates:[-168.8635,52.9379],section:1,row:null,offset:[20,12]},
        {id:'nikolski',name:'Nikolski and St. Nicholas Church',coordinates:[-168.87,52.94],section:2,row:null,offset:[-22,-11]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Village scale and wider island maps'},
      {href:'https://tile.loc.gov/storage-services/master/pnp/habshaer/ak/ak0200/ak0287/data/ak0287data.pdf',label:'Historic survey of St. Nicholas Church ↗'},
      {href:'https://www.apiai.org/tribes/niko-lski/',label:'Nikolski community history ↗'},
    ],
  },
  'cortez-area': {
    title: 'Pueblos across the Great Sage Plain and Dolores',
    terrainAlt: 'Relief map from Lowry Pueblo on the Great Sage Plain north of McElmo Canyon to the pueblos near Dolores, with present-day Cortez marked',
    caption: 'Lowry lies northwest of today’s Cortez. The Sand Canyon communities follow the canyon toward McElmo Creek, while Escalante and Dominguez sit close together near Dolores.',
    groups: [
      {heading:'Great Sage Plain and Dolores',tone:'green',places:[
        {id:'lowry',name:'Lowry Pueblo',record:'g20-canm-lowry-first-build',href:'lowry.html'},
        {id:'escalante',name:'Escalante Pueblo',record:'g20-canm-escalante-first',section:1,row:'Escalante',offset:[22,-12]},
        {id:'dominguez',name:'Dominguez Pueblo',record:'g20-canm-dominguez-build',section:1,row:'Dominguez',offset:[-22,12]},
      ]},
      {heading:'Sand Canyon',tone:'rust',places:[
        {id:'sand-canyon',name:'Sand Canyon Pueblo',record:'hovenweep-sand-canyon-pueblo',href:'sand-canyon.html'},
        {id:'saddlehorn',name:'Saddlehorn Pueblo',record:'g20-canm-saddlehorn-households',section:2,row:null,offset:[20,-12]},
        {id:'castle-rock',name:'Castle Rock Pueblo',record:'g20-canm-castle-rock-village',href:'castle-rock.html',offset:[-20,10]},
      ]},
      {heading:'Modern reference',tone:'blue',places:[
        {id:'cortez',name:'Cortez',coordinates:[-108.5859265,37.3488827],section:0,row:null},
      ]},
    ],
    links: [
      {href:'https://www.blm.gov/sites/default/files/docs/2025-04/Escal-Dom-Pueblos-brochure.pdf#page=2',label:'BLM’s Escalante and Dominguez plans ↗'},
      {href:'https://www.blm.gov/sites/blm.gov/files/blm_co_canm_SandCanyon_RockCreekNewspaper2020.pdf#page=3',label:'BLM’s Sand Canyon trail map ↗'},
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
    ],
  },
  venezuela: {
    title: 'From the Orinoco to the offshore cays',
    terrainAlt: 'Relief of northern Venezuela from the Barinas foothills and middle Orinoco to the Los Roques archipelago and Cubagua',
    caption: 'El Gaván and La Tigra lie in the Barinas llanos. Parmana sits farther east on the Orinoco. The offshore pins mark different maritime settings at Los Roques and Cubagua.',
    verticalCrop: [.04,.94],
    groups: [
      {heading:'Orinoco and llanos',tone:'green',places:[
        {id:'parmana',name:'Parmana',record:'cov15-venezuela-parmana-maize',section:4,row:'Parmana (middle Orinoco)'},
        {id:'el-gavan',name:'El Gaván',record:'cov15-venezuela-el-gavan',section:4,row:'El Gaván (Barinas piedmont)',offset:[-16,-11]},
        {id:'la-tigra',name:'La Tigra',record:'cov15-venezuela-la-tigra-fields',section:4,row:'La Tigra drained fields (Barinas llanos)',offset:[17,9]},
      ]},
      {heading:'Caribbean islands',tone:'blue',places:[
        {id:'dos-mosquises',name:'Dos Mosquises',record:'cov15-venezuela-dos-mosquises',section:4,row:'Dos Mosquises, Los Roques'},
        {id:'nueva-cadiz',name:'Nueva Cádiz',record:'cov15-venezuela-nueva-cadiz-charter',section:4,row:'Nueva Cádiz, Cubagua'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'https://link.springer.com/article/10.1007/s12520-016-0453-6#Fig1',label:'Los Roques research maps ↗'},
      {href:'https://www.cambridge.org/core/journals/international-review-of-social-history/article/navigating-labour-shifts-early-modern-pearl-fishing-in-the-caribbean-15211563/0CD94BA698F1762C68C23D3ACCAC3161#fig02',label:'Cubagua and Caribbean pearl fisheries ↗'},
    ],
  },
  'western-montana': {
    title: 'Mountain passes, river valleys and meeting places',
    terrainAlt: 'Relief of western Montana from Lolo Pass and the Bitterroot Valley east to the Big Belt Mountains',
    caption: 'Lolo Pass reaches the Bitterroot Valley near Travelers’ Rest. Council Grove and Fort Connah lie to the north, the Big Hole valley to the south, and the Big Belts east of the Continental Divide.',
    verticalCrop: [.04,.96],
    groups: [
      {heading:'Passes and older sites',tone:'green',places:[
        {id:'lolo-pass',name:'Lolo Pass',coordinates:[-114.57972,46.63528],section:0,row:null},
        {id:'travelers-rest',name:'Travelers’ Rest',coordinates:[-114.09007,46.75306],section:0,row:null,offset:[19,1]},
        {id:'big-belt',name:'Big Belt Mountains',record:'cov15-western-montana-big-belt-pigment',section:4,row:'Big Belt Mountains (Missouri River reach)'},
      ]},
      {heading:'Trade, treaties and displacement',tone:'rust',places:[
        {id:'fort-connah',name:'Fort Connah',record:'cov15-western-montana-fort-connah',section:4,row:'Fort Connah (Post Creek)'},
        {id:'fort-owen',name:'Fort Owen',record:'cov15-western-montana-fortowen-post',section:4,row:'Fort Owen'},
        {id:'council-grove',name:'Council Grove',record:'cov15-western-montana-hellgate-council',section:4,row:'Council Grove (Hellgate Treaty grounds)',offset:[-16,-10]},
        {id:'big-hole',name:'Big Hole Battlefield',record:'cov15-western-montana-bighole-attack',section:4,row:'Big Hole Battlefield'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain maps'},
      {href:'https://www.nps.gov/biho/planyourvisit/park-brochure.htm',label:'National Park Service map of the 1877 flight ↗'},
      {href:'https://www.govinfo.gov/content/pkg/STATUTE-12/pdf/STATUTE-12-Pg975.pdf',label:'Read the 1855 Hellgate Treaty ↗'},
    ],
  },
  'four-corners': {
    title: 'Ancestral places and continuing homelands',
    terrainAlt: 'Relief map of the Four Corners from Canyon de Chelly across the San Juan Basin and Mesa Verde to the Northern Rio Grande',
    caption: 'Choose a place to open a local guide or a regional chapter. The map connects the San Juan, Mesa Verde and Northern Rio Grande areas and identifies places in distinct Ute and Diné histories.',
    horizontalCrop: [.08,.83],
    verticalCrop: [.06,.91],
    groups: [
      {heading:'Mesa Verde and Montezuma Valley',tone:'green',places:[
        {id:'hovenweep',name:'Hovenweep',record:'g20-hove-castle-architecture',href:'hovenweep.html',offset:[-12,-12]},
        {id:'cortez',name:'Communities around Cortez',coordinates:[-108.5859265,37.3488827],href:'cortez-area.html',offset:[0,-15]},
        {id:'mesa-verde',name:'Mesa Verde',record:'site-mesa-cliff-palace',href:'mesa-verde.html',offset:[21,9]},
      ]},
      {heading:'San Juan and Rio Grande',tone:'rust',places:[
        {id:'aztec',name:'Aztec Ruins',record:'g20-aztec-north-east-build',href:'aztec.html',offset:[17,-11]},
        {id:'salmon',name:'Salmon Pueblo',record:'g20-salmon-chacoan-occupation',href:'salmon.html',offset:[-14,10]},
        {id:'chaco',name:'Chaco Canyon',record:'site-chaco-pueblo-bonito',href:'chaco.html'},
        {id:'rio-grande',name:'Northern Rio Grande',coordinates:[-106.1,35.9],section:2,row:null},
      ]},
      {heading:'Diné and Ute places',tone:'blue',places:[
        {id:'chelly',name:'Canyon de Chelly',record:'g20-chelly-antelope-dibe-yazhi',href:'canyon-de-chelly.html'},
        {id:'ute-mountain',name:'Ute Mountain area',coordinates:[-108.7,37.1],section:4,row:null,offset:[-21,12]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'../#story/four-corners',label:'Watch the Four Corners movie ↗'},
      {href:'https://courts.navajo-nsn.gov/Treaty1868.htm',label:'Navajo Nation text of the 1868 treaty ↗'},
    ],
  },
  'canada-great-lakes': {
    title: 'Great Lakes waterways and communities',
    terrainAlt: 'Map of the Great Lakes from Lake Superior and Fort William through Sault Ste. Marie and Lake Huron to the settlements and fishing places of southern Ontario',
    caption: 'Read west to east from Fort William and the Sault to the narrows at Mnjikaning, the Wendat villages and Rice Lake. Closely spaced pins have short lines back to their individual locations.',
    horizontalCrop: [.13,.92],
    verticalCrop: [.035,.96],
    labels: [
      {name:'Lake Superior',coordinates:[-87.0,47.7]},
      {name:'Lake Huron',coordinates:[-82.9,45.65]},
      {name:'Lake Ontario',coordinates:[-77.82,43.57]},
    ],
    groups: [
      {heading:'Working shores and villages',tone:'green',places:[
        {id:'obsidian',name:'Submerged Lake Huron site',record:'r5-huron-obsidian',section:0,row:null},
        {id:'mnjikaning',name:'Mnjikaning fish weirs',record:'canada-east-mnjikaning-early',section:0,row:null,offset:[-10,6]},
        {id:'serpent-mounds',name:'Serpent Mounds',record:'canada-east-serpent-mounds',section:0,row:null,offset:[14,0]},
        {id:'laine',name:'Jean-Baptiste Lainé village',record:'canada-east-mantle-dated',section:1,row:null,offset:[4,19]},
      ]},
      {heading:'Missions, commerce and treaty places',tone:'rust',places:[
        {id:'saint-louis',name:'Saint-Louis',record:'canada-east-saint-louis-1649',section:2,row:null,offset:[-32,-16]},
        {id:'william',name:'Fort William',record:'canada-east-fort-william',section:2,row:null},
        {id:'robinson-huron',name:'Robinson-Huron Treaty',record:'canada-east-robinson-huron',section:3,row:null,offset:[-24,-9]},
        {id:'shingwauk',name:'Shingwauk Home',record:'canada-east-shingwauk-1875',section:3,row:null,offset:[24,9]},
        {id:'rama',name:'Rama and the Williams Treaties',record:'canada-east-williams-rama',section:3,row:null,offset:[30,-26]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://cirnac.gc.ca/eng/1100100028984/1581293724401',label:'Read the Robinson-Huron Treaty ↗'},
      {href:'https://algomau.ca/research/shingwauk-residential-schools-centre/',label:'Shingwauk Residential Schools Centre ↗'},
    ],
  },
  'lower-central-america': {
    title: 'Settlements on both sides of the isthmus',
    terrainAlt: 'Shaded relief of Costa Rica and Panama with the Caribbean Sea to the northeast and the Pacific Ocean to the south',
    caption: 'Start with Guayabo’s stone waterways, the Diquís sphere sites or the cemeteries of Gran Coclé. Two nearby Diquís pins are spaced so both can be selected.',
    horizontalCrop: [.035,.993],
    verticalCrop: [.085,.96],
    labels: [
      {name:'Caribbean Sea',coordinates:[-81.72,10.16]},
      {name:'Pacific Ocean',coordinates:[-82.03,7.79]},
    ],
    groups: [
      {heading:'Costa Rican river valleys',tone:'green',places:[
        {id:'lomas',name:'Lomas Entierros',record:'lca-lomas-entierros-households',section:1,row:null},
        {id:'mercedes',name:'Las Mercedes-1',record:'lca-las-mercedes-building',section:3,row:null,offset:[12,-8]},
        {id:'guayabo',name:'Guayabo',record:'lca-guayabo-monumental-works',section:3,row:null,offset:[-10,7]},
      ]},
      {heading:'Diquís Delta and Chiriquí',tone:'rust',places:[
        {id:'finca-6',name:'Finca 6',record:'lca-finca-6-ramp',section:4,row:null,offset:[-23,12]},
        {id:'el-silencio',name:'El Silencio',record:'lca-el-silencio-early-deposit',section:4,row:null,offset:[14,-12]},
        {id:'barriles',name:'Barriles Bajo',record:'lca-barriles-bajo-postholes',section:1,row:null},
      ]},
      {heading:'Panama’s Caribbean and Pacific regions',tone:'blue',places:[
        {id:'drago',name:'Sitio Drago',record:'lca-sitio-drago-coastal-village',section:5,row:null},
        {id:'el-cano',name:'El Caño and Sitio Conte',record:'lca-el-cano-tomb-7',section:2,row:null,offset:[4,-8]},
        {id:'sierra',name:'Sitio Sierra',record:'lca-sitio-sierra-river-food',section:1,row:null,offset:[-11,7]},
        {id:'panama-viejo',name:'Panamá Viejo',coordinates:[-79.485,9.007],section:5,row:null},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://whc.unesco.org/en/list/1453/maps/',label:'Maps of all four Diquís sites ↗'},
      {href:'https://www.laiesken.net/arqueologia/pdf/2016/AI3005.pdf',label:'El Caño Tomb 7 excavation report ↗'},
    ],
  },
  'southeast-tidewater': {
    title: 'Towns and treaty places along Tidewater rivers',
    terrainAlt: 'Relief map of the Virginia Tidewater from the lower Potomac south to the James River and Chesapeake Bay',
    caption: 'Follow the rivers from the Patawomeck village area on the Potomac to Werowocomoco on the York and Paspahegh on the James. Pins show the general areas of archaeological sites.',
    horizontalCrop: [.12,.92],
    verticalCrop: [.05,.94],
    labels: [
      {name:'Potomac River',coordinates:[-77.12,38.28]},
      {name:'Pamunkey River',coordinates:[-77.20,37.52]},
      {name:'Chesapeake Bay',coordinates:[-76.18,37.83]},
      {name:'James River',coordinates:[-77.03,37.16]},
    ],
    groups: [
      {heading:'Indigenous towns',tone:'green',places:[
        {id:'potomac',name:'Potomac Creek village area',record:'cov15-southeast-tidewater-potomac-palisades',section:4,row:'Potomac Creek (Patawomeck village region)'},
        {id:'werowocomoco',name:'Werowocomoco',record:'cov15-southeast-tidewater-werowocomoco',section:4,row:'Werowocomoco, York River, Virginia'},
        {id:'paspahegh',name:'Paspahegh village area',record:'cov15-southeast-tidewater-paspahegh',section:4,row:'Paspahegh settlement vicinity (James River)',offset:[-5,4]},
      ]},
      {heading:'Treaty and pottery school',tone:'rust',places:[
        {id:'middle-plantation',name:'Middle Plantation (Williamsburg)',record:'cov15-southeast-tidewater-middle-plantation',section:4,row:'Middle Plantation (Williamsburg)',offset:[9,3]},
        {id:'pamunkey',name:'Pamunkey Reservation and pottery school',record:'cov15-southeast-tidewater-pamunkey-pottery-school',section:4,row:'Pamunkey Indian Reservation (King William County)'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://www.lva.virginia.gov/collections/educator-resources/dbva/items/show/329',label:'View the 1677 treaty signatures ↗'},
      {href:'https://pamunkey.org/node/10',label:'Pamunkey history of the pottery school ↗'},
    ],
  },
  'northern-lesser-antilles': {
    title: 'Four landmarks across the Leeward Islands',
    terrainAlt: 'Relief map of Saint Kitts, Nevis, Antigua, Montserrat and Guadeloupe across the northeastern Caribbean',
    caption: 'The map locates two excavated Indigenous settlements and two later British military sites. Select a marker to read about the evidence and its date.',
    labels: [
      {name:'Northeastern Caribbean',coordinates:[-62.13,16.4]},
      {name:'Atlantic Ocean',coordinates:[-61.46,17.34]},
    ],
    groups: [
      {heading:'Indigenous coastal settlements',tone:'green',places:[
        {id:'trants',name:'Trants',record:'cov15-northern-lesser-antilles-trants-ceramics',section:4,row:'Trants, Montserrat'},
        {id:'anse-gourde',name:'Anse à la Gourde',record:'cov15-northern-lesser-antilles-anse-gourde-village',section:4,row:'Anse à la Gourde, Guadeloupe'},
      ]},
      {heading:'Fortress and naval dockyard',tone:'rust',places:[
        {id:'brimstone',name:'Brimstone Hill',record:'cov15-northern-lesser-antilles-brimstone-hill',section:4,row:'Brimstone Hill, Saint Kitts'},
        {id:'english-harbour',name:'English Harbour',record:'cov15-northern-lesser-antilles-english-harbour-works',section:4,row:'English Harbour, Antigua'},
      ]},
    ],
    links: [
      {href:'#section-0',label:'Upper Blakes and Trants'},
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://whc.unesco.org/document/152804',label:'English Harbour site plans and chronology ↗'},
      {href:'southern-lesser-antilles.html',label:'Explore the southern Lesser Antilles ↗'},
    ],
  },
  'southern-lesser-antilles': {
    title: 'Coastal villages and plantation-era landmarks',
    terrainAlt: 'Relief map of the Windward Islands from Saint Lucia south to Grenada, with Barbados to the east',
    caption: 'The coastal settlements cluster on Grenada, Carriacou and Saint Lucia. Soufrière and Bayley’s Plantation connect the map to records of plantation slavery and resistance.',
    labels: [
      {name:'Caribbean Sea',coordinates:[-61.95,13.34]},
      {name:'Atlantic Ocean',coordinates:[-59.95,14.11]},
    ],
    groups: [
      {heading:'Indigenous coastal villages',tone:'green',places:[
        {id:'pearls',name:'Pearls',record:'cov15-southern-lesser-antilles-pearls-shell',section:0,row:'Pearls (northeastern Grenada)'},
        {id:'grand-bay',name:'Grand Bay',record:'cov15-southern-lesser-antilles-grand-bay',section:0,row:'Grand Bay, Carriacou',offset:[23,-14]},
        {id:'sabazan',name:'Sabazan',record:'cov15-southern-lesser-antilles-sabazan',section:0,row:'Sabazan, Carriacou',offset:[-20,3]},
        {id:'lavoutte',name:'Lavoutte',record:'cov15-southern-lesser-antilles-lavoutte',section:1,row:'Lavoutte, Saint Lucia'},
      ]},
      {heading:'Places of resistance and emancipation',tone:'rust',places:[
        {id:'soufriere',name:'Soufrière',record:'cov15-southern-lesser-antilles-soufriere-emancipation',section:1,row:'Soufrière, Saint Lucia'},
        {id:'bayleys',name:'Bayley’s Plantation',record:'cov15-southern-lesser-antilles-bayleys-revolt',section:2,row:'Bayley’s Plantation (Saint Philip, Barbados)'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://www.nationalarchives.gov.uk/education/resources/bussas-rebellion/',label:'Documents on the Barbados rebellion ↗'},
      {href:'northern-lesser-antilles.html',label:'Explore the Leeward Islands'},
    ],
  },
  'northwestern-nevada': {
    title: 'Wetlands and Northern Paiute homelands',
    terrainAlt: 'Relief map of northwestern Nevada showing Pyramid Lake, the Humboldt Sink and the Carson River valley',
    caption: 'Lovelock Cave overlooks the Humboldt Sink. Farther west, the map follows Pyramid Lake and the Truckee River; to the south it locates Fort Churchill and the Stewart Indian School.',
    horizontalCrop: [.09,.89],
    verticalCrop: [.05,.96],
    labels: [
      {name:'Humboldt Sink',coordinates:[-118.60,39.78]},
      {name:'Truckee River',coordinates:[-119.78,39.65]},
      {name:'Carson River',coordinates:[-118.87,39.26]},
    ],
    groups: [
      {heading:'Marshes and homeland',tone:'green',places:[
        {id:'lovelock-cave',name:'Lovelock Cave',record:'cov15-northwestern-nevada-lovelock-decoy',section:4,row:'Lovelock Cave'},
        {id:'pyramid-lake',name:'Pyramid Lake',record:'cov15-northwestern-nevada-pyramid-conflict',section:4,row:'Pyramid Lake'},
      ]},
      {heading:'Schools and fort',tone:'rust',places:[
        {id:'winnemucca-school',name:'Sarah Winnemucca’s school area',record:'cov15-northwestern-nevada-winnemucca-school',section:4,row:'Lovelock (Sarah Winnemucca school area)'},
        {id:'fort-churchill',name:'Fort Churchill',record:'cov15-northwestern-nevada-fort-churchill',section:4,row:'Fort Churchill'},
        {id:'stewart',name:'Stewart Indian School',record:'cov15-northwestern-nevada-stewart-school',section:4,row:'Stewart Indian School (Carson City)'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://americanindian.si.edu/exhibitions/infinityofnations/california-greatbasin/134512.html',label:'See the Lovelock duck decoys ↗'},
      {href:'https://stewartindianschool.com/podcasts/',label:'Hear from Stewart alumni ↗'},
    ],
  },
  'northern-idaho': {
    title: 'From the Clearwater to Cataldo and Camas Prairie',
    terrainAlt: 'Shaded relief of northern Idaho with the Clearwater River and Camas Prairie south of the Coeur d’Alene River',
    caption: 'Follow Clearwater fishing and gathering places, then compare the Spalding and Cataldo missions. The Ahsahka marker locates the public river confluence. The Spalding and Fort Lapwai pins are spaced for selection.',
    horizontalCrop: [.12,.93],
    verticalCrop: [.042,.95],
    labels: [
      {name:'Clearwater River',coordinates:[-116.18,46.71]},
      {name:'Camas Prairie',coordinates:[-115.78,45.95]},
      {name:'Coeur d’Alene River',coordinates:[-115.70,47.55]},
    ],
    groups: [
      {heading:'River and prairie gathering places',tone:'green',places:[
        {id:'ahsahka',name:'Ahsahka river confluence',coordinates:[-116.33,46.5],section:0,row:null},
        {id:'weippe',name:'Weippe Prairie',record:'cov15-northern-idaho-weippe-1805',section:4,row:'Weippe Prairie'},
        {id:'tepahlewam',name:'Tepahlewam (Tolo Lake)',record:'cov15-northern-idaho-tepalhewam-gathering',section:4,row:'Tepahlewam (Tolo Lake)'},
      ]},
      {heading:'Missions and Fort Lapwai',tone:'rust',places:[
        {id:'spalding',name:'Spalding mission',record:'cov15-northern-idaho-spalding-relocation',section:4,row:'Spalding mission (Clearwater River)',offset:[-15,-10]},
        {id:'cataldo',name:'Cataldo Sacred Heart Mission',record:'cov15-northern-idaho-cataldo-mission',section:4,row:'Cataldo Sacred Heart Mission'},
        {id:'fort-lapwai',name:'Fort Lapwai',record:'cov15-northern-idaho-fort-lapwai-1862',section:4,row:'Fort Lapwai',offset:[14,12]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://nezperce.org/about/history/',label:'Nez Perce Tribe’s history ↗'},
      {href:'https://www.cdatribe-nsn.gov/public-works/wp-content/uploads/sites/16/2020/03/Final_Approved_Version_of_the_CDA_Res_Tourism_Plan.pdf#page=15',label:'Coeur d’Alene Tribe’s Cataldo account ↗'},
    ],
  },
  'canada-northwest': {
    title: 'Yukon and Mackenzie River places',
    terrainAlt: 'Relief map from the Yukon River in the west to the Mackenzie River and Great Slave Lake, with the Beaufort Sea to the north',
    caption: 'The map links places where evidence survives for hunting, trade, displacement and Treaty 11. The ice-patch dart is located only at the scale of southern Yukon. Nearby pins are spaced so each can be selected.',
    horizontalCrop: [.16,.89],
    verticalCrop: [.035,.96],
    labels: [
      {name:'Beaufort Sea',coordinates:[-139.5,69.8]},
      {name:'Yukon River',coordinates:[-141.2,63.0]},
      {name:'Mackenzie River',coordinates:[-126.0,64.6]},
      {name:'Great Slave Lake',coordinates:[-113,62.1]},
    ],
    groups: [
      {heading:'Ancient evidence',tone:'green',places:[
        {id:'bluefish',name:'Bluefish Caves region',coordinates:[-140.2,67.2],section:0,row:null},
        {id:'dart',name:'Southern Yukon dart region',record:'canada-yukon-composite-dart',section:0,row:null,offset:[-23,14]},
      ]},
      {heading:'Trade and Klondike displacement',tone:'rust',places:[
        {id:'reliance',name:'Fort Reliance',record:'canada-reliance-post-1874',section:2,row:null,offset:[-18,-15]},
        {id:'moosehide',name:'Moosehide Village',record:'canada-moosehide-move-1897',section:2,row:null,offset:[18,4]},
        {id:'selkirk',name:'Fort Selkirk',record:'canada-selkirk-1852',section:1,row:null,offset:[12,4]},
        {id:'mcpherson',name:'Teetł’it zheh / Fort McPherson',record:'canada-mcpherson-post-1840',section:1,row:null},
      ]},
      {heading:'Northern communities and Treaty 11',tone:'blue',places:[
        {id:'chooutla',name:'Chooutla residential school',record:'canada-chooutla-1911',section:3,row:null,offset:[20,-12]},
        {id:'aklavik',name:'Aktlarvik / Aklavik',record:'canada-aklavik-1912',section:3,row:null},
        {id:'fort-providence',name:'Fort Providence',record:'canada-fort-providence-treaty11',section:3,row:null},
        {id:'tuktut',name:'Tuktut Nogait',record:'north-tuktut',href:'canada-arctic.html'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://www.cirnac.gc.ca/eng/1100100028916/1581294101357',label:'Read Treaty 11 ↗'},
      {href:'https://trondek-klondike.com/index.php/project/jejik-dha-denezhu-kekit-moosehide-village/',label:'Moosehide history from Tr’ondëk-Klondike ↗'},
    ],
  },
  'canada-pacific': {
    title: 'Coastal villages and the Fraser interior',
    terrainAlt: 'Shaded relief from Haida Gwaii in the northwest to Vancouver Island, the lower Fraser and the interior Fraser near Quesnel',
    caption: 'Follow early footsteps and clam gardens along the coast, then explore Fraser River communities and colonial sites. The Alert Bay and Village Island pins are spaced so both can be selected.',
    horizontalCrop: [.09,.91],
    verticalCrop: [.05,.98],
    labels: [
      {name:'Pacific Ocean',coordinates:[-132.2,49.45]},
      {name:'Vancouver Island',coordinates:[-124.8,49.65]},
      {name:'Fraser River',coordinates:[-120.75,51.6]},
    ],
    groups: [
      {heading:'Early coastal and river sites',tone:'green',places:[
        {id:'calvert',name:'Calvert Island',coordinates:[-128.1,51.55],section:0,row:null},
        {id:'quadra',name:'Quadra Island clam gardens',record:'gap-quadra-clam-gardens',section:0,row:null,offset:[13,9]},
        {id:'keatley',name:'Keatley Creek',record:'canada-keatley-village',section:1,row:null},
        {id:'sgang-gwaay',name:'SG̱ang Gwaay',record:'canada-sgang-gwaay-houses',section:1,row:null},
      ]},
      {heading:'Trade and colonial authority',tone:'rust',places:[
        {id:'yuquot',name:'Yuquot',record:'context-fur-yuquot-trade',section:1,row:null},
        {id:'langley',name:'Fort Langley',record:'canada-langley-1827',section:2,row:null},
        {id:'quesnel',name:'Quesnel',record:'canada-quesnel-chiefs-1864',section:2,row:null},
      ]},
      {heading:'School and potlatch',tone:'blue',places:[
        {id:'alert-bay',name:'St. Michael’s at Alert Bay',record:'canada-alert-bay-school-1894',section:3,row:null,offset:[-21,-10]},
        {id:'mimkwamlis',name:'ʼMimkwa̱mlis (Village Island)',record:'canada-mimkwamlis-potlatch-1921',section:3,row:null,offset:[17,10]},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://www.umista.ca/pages/collection-history',label:'U’mista’s Potlatch Collection history ↗'},
      {href:'https://tsilhqotin.ca/governance/tsilhqotin-rights-title/tsilhqotin-war-timeline/',label:'Tŝilhqot’in Nation’s historical timeline ↗'},
    ],
  },
  'patagonia-tierra-del-fuego': {
    title: 'From Santa Cruz to the Beagle Channel',
    terrainAlt: 'Relief map of southern Patagonia and Tierra del Fuego with the Atlantic coast, the Strait of Magellan and the Beagle Channel',
    caption: 'Two shell middens record life on the Atlantic coast. Túnel I and Shamakush lie near the Beagle Channel and Dawson Island sits in the Strait of Magellan. Nearby Beagle Channel pins are spaced for selection.',
    horizontalCrop: [.25,.79],
    verticalCrop: [.06,.98],
    labels: [
      {name:'Atlantic Ocean',coordinates:[-61.65,-49.1]},
      {name:'Strait of Magellan',coordinates:[-71.75,-53.03]},
      {name:'Tierra del Fuego',coordinates:[-68.25,-53.65]},
      {name:'Beagle Channel',coordinates:[-66.08,-55.38]},
    ],
    groups: [
      {heading:'Santa Cruz shell middens',tone:'green',places:[
        {id:'sitio-moreno',name:'Sitio Moreno',record:'cov15-patagonia-tierra-del-fuego-moreno-bay',section:4,row:'Sitio Moreno (Bahía Lángara vicinity)'},
        {id:'cabo-blanco',name:'Cabo Blanco',record:'cov15-patagonia-tierra-del-fuego-cabo-blanco',section:4,row:'Cabo Blanco (north coast of Santa Cruz)'},
      ]},
      {heading:'Beagle Channel sites',tone:'blue',places:[
        {id:'tunel',name:'Túnel I',record:'cov15-patagonia-tierra-del-fuego-tunel-third',section:4,row:'Túnel I (Beagle Channel coast)',offset:[-17,-7]},
        {id:'shamakush',name:'Shamakush X',record:'cov15-patagonia-tierra-del-fuego-shamakush',section:4,row:'Shamakush (Beagle Channel vicinity)',offset:[17,7]},
      ]},
      {heading:'Dawson Island',tone:'rust',places:[
        {id:'dawson',name:'Puerto Harris',record:'cov15-patagonia-tierra-del-fuego-dawson-lease',section:4,row:'Puerto Harris, Dawson Island'},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://www.memoriachilena.gob.cl/602/articles-122901_recurso_2.pdf#page=497',label:'Dawson Island lease and historical record ↗'},
      {href:'https://imcabodehornos.cl/jsmallfib_top/pladetur2017b.pdf#page=97',label:'Bahía Mejillones Yaghan declaration ↗'},
    ],
  },
  'canada-prairies': {
    title: 'River places from Alberta to the Red River',
    terrainAlt: 'Relief map of the Canadian Prairies from the Rocky Mountain foothills to the Red River and Lake Winnipeg',
    caption: 'Follow hunting and farming sites, Métis communities, and the treaty places at Blackfoot Crossing and Lower Fort Garry. Nearby sites in southern Manitoba have spaced markers.',
    horizontalCrop: [.13,.91],
    verticalCrop: [.06,.96],
    labels: [
      {name:'South Saskatchewan River',coordinates:[-109.2,52.00]},
      {name:'Lake Winnipeg',coordinates:[-97.5,52.7]},
      {name:'Alberta foothills',coordinates:[-115.1,51.14]},
    ],
    groups: [
      {heading:'Hunting and cultivation',tone:'green',places:[
        {id:'wally',name:'Wally’s Beach',record:'canada-wally-horse-camel',section:0,row:null},
        {id:'atkinson',name:'Atkinson site',record:'canada-atkinson-processing',section:0,row:null,offset:[19,1]},
        {id:'olson',name:'Olson site near Melita',record:'canada-olson-horticulture',section:1,row:null,offset:[-18,4]},
        {id:'lockport',name:'Lockport',record:'canada-lockport-horticulture',section:1,row:null,offset:[-24,-18]},
      ]},
      {heading:'Métis trade and settlements',tone:'rust',places:[
        {id:'frog-plain',name:'Frog Plain (Seven Oaks)',record:'canada-seven-oaks-1816',section:2,row:null,offset:[-4,20]},
        {id:'batoche',name:'Batoche',record:'canada-batoche-ferry-1872',section:2,row:null},
      ]},
      {heading:'Treaties and colonial institutions',tone:'blue',places:[
        {id:'fort-garry',name:'Lower Fort Garry',record:'canada-treaty1-1871',section:3,row:null,offset:[24,-16]},
        {id:'blackfoot-crossing',name:'Blackfoot Crossing',record:'canada-blackfoot-treaty7-1877',section:3,row:null},
        {id:'lebret',name:'Lebret residential school',record:'canada-lebret-school-1884',section:3,row:null},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://treaty1.ca/our-future-is-about-forgiveness-reconciliation/',label:'Treaty One Nations’ account ↗'},
      {href:'https://www.rcaanc-cirnac.gc.ca/eng/1100100028793/1581292336658',label:'Read Treaty 7 ↗'},
    ],
  },
  'canada-st-lawrence': {
    title: 'Villages and alliances along the St. Lawrence',
    terrainAlt: 'Relief map of the St. Lawrence valley from the Ottawa River and Montréal to Rimouski, with the Saguenay and Lac Saint-Jean to the north',
    caption: 'Follow stone-working sites, St. Lawrence Iroquoian villages, places of diplomacy and continuing Indigenous communities. The Saint-Anicet marker opens all three nearby excavated villages.',
    horizontalCrop: [.12,.94],
    verticalCrop: [.04,.95],
    labels: [
      {name:'Ottawa River',coordinates:[-75.37,45.76]},
      {name:'St. Lawrence River',coordinates:[-70.75,47.35]},
      {name:'Lac Saint-Jean',coordinates:[-71.90,48.76]},
    ],
    groups: [
      {heading:'Archaeological places',tone:'green',places:[
        {id:'saint-anicet',name:'Saint-Anicet villages',record:'canada-east-droulers-village',section:0,row:null},
        {id:'kruger',name:'Kruger 2 site area',record:'northeast-kruger2-context',section:0,row:null,offset:[-12,14]},
        {id:'rimouski',name:'Rimouski site area',record:'northeast-rimouski-context',section:0,row:null},
      ]},
      {heading:'Colonial encounters and diplomacy',tone:'rust',places:[
        {id:'cap-rouge',name:'Cap-Rouge',record:'canada-east-caprouge-1541',section:1,row:null,offset:[-14,16]},
        {id:'alouettes',name:'Pointe aux Alouettes',record:'canada-east-tadoussac-1603',section:1,row:null},
        {id:'montreal',name:'Montréal and the Great Peace',record:'canada-east-great-peace-1701',section:2,row:null},
        {id:'wendake',name:'Wendake',record:'canada-east-wendake-1697',section:2,row:null,offset:[14,-11]},
        {id:'odanak',name:'Odanak',record:'canada-east-odanak-1759',section:2,row:null,offset:[11,-12]},
      ]},
      {heading:'Continuing homelands',tone:'blue',places:[
        {id:'kitigan-zibi',name:'Kitigan Zibi',record:'canada-east-kitigan-zibi-1853',section:3,row:null},
        {id:'mashteuiatsh',name:'Mashteuiatsh',record:'canada-east-mashteuiatsh-1856',section:3,row:null},
      ]},
    ],
    links: [
      {href:'#terrain-maps',label:'Detailed terrain and evidence map'},
      {href:'https://pacmusee.qc.ca/en/treaty-great-peace-montreal/',label:'Read the Great Peace of Montréal ↗'},
      {href:'https://www.surlestracesilnu.ca/en/sedentarisation/creation-ministere-affaires-indiennes/mashteuiatsh.php',label:'Pekuakamiulnuatsh history of Mashteuiatsh ↗'},
    ],
  },
};

export function siteMapOpening(
  id:string,
  maps:readonly GuideMap[],
  sections:readonly {rows:readonly {name:string}[]}[],
): {html:string;rowIds:Map<string,string>}|null {
  if(id==='poverty-point')return povertyPointOpening(sections[0]?.rows??[]);
  const config=openings[id];
  if(!config)return null;
  const map=maps.find(candidate=>candidate.id===(config.mapId??id));
  if(!map)throw Error('Opening terrain missing for '+id);
  const height=map.pixels?.[1]??600;
  const [cropTop,cropBottom]=config.verticalCrop??[0,1];
  const cropDepth=cropBottom-cropTop;
  const [cropLeft,cropRight]=config.horizontalCrop??[0,1];
  const cropWidth=cropRight-cropLeft;
  const rowIds=new Map<string,string>();
  const markers:string[]=[];
  const geographicLabels=(config.labels??[]).map(({name,coordinates:[lon,lat]})=>{
    const [x,y]=projectGuideMapPoint(map,{lon,lat});
    const left=(x/1200-cropLeft)/cropWidth*100;
    const top=(y/height-cropTop)/cropDepth*100;
    if(left<0||left>100||top<0||top>100)throw Error(`Opening map label outside its bounds for ${id}: ${name}`);
    return `<span aria-hidden="true" style="position:absolute;left:${left}%;top:${top}%;transform:translate(-50%,-50%);color:#153e57;background:#eef6f6e8;border-radius:.2rem;padding:.13rem .3rem;font-size:.85rem;font-weight:700;white-space:nowrap;pointer-events:none">${esc(name)}</span>`;
  }).join('');
  const groups=config.groups.map(group=>{
    const links=group.places.map(place=>{
      const sectionIndex=place.section??0;
      const section=sections[sectionIndex];
      const rowIndex=section?.rows.findIndex(row=>row.name===(place.row??place.name))??-1;
      const record=place.record;
      const point=place.coordinates?{lon:place.coordinates[0],lat:place.coordinates[1]}:
        map.points.find(candidate=>record && candidate.recordIds.includes(record));
      if(!point||(!place.href&&(!section||(place.row!==null&&rowIndex<0))))throw Error(`Missing opening map anchor for ${id}: ${place.name}`);
      const number=markers.length+1;
      const destination=place.row===null?'section-'+sectionIndex:'place-'+place.id;
      const href=place.href??'#'+destination;
      if(!place.href&&place.row!==null)rowIds.set(sectionIndex+'-'+rowIndex,destination);
      const [x,y]=projectGuideMapPoint(map,point);
      const visibleX=(x/1200-cropLeft)/cropWidth;
      const visibleY=(y/height-cropTop)/cropDepth;
      if(visibleX<0||visibleX>1||visibleY<0||visibleY>1)throw Error(`Opening map point outside its bounds for ${id}: ${place.name}`);
      const [dx,dy]=place.offset??[0,0];
      const leader=place.offset?`<i aria-hidden="true" style="width:${Math.hypot(dx,dy).toFixed(1)}px;transform:rotate(${Math.atan2(dy,dx)}rad)"></i>`:'';
      markers.push(`<span class="guide-place-position ${group.tone}" style="left:${(visibleX*100).toFixed(3)}%;top:${(visibleY*100).toFixed(3)}%;--pin-x:${dx}px;--pin-y:${dy}px">${leader}<a class="guide-place-number" href="${esc(href)}" aria-label="${esc(place.name)}">${number}</a></span>`);
      const view=place.camera ? ` <a href="#model-3d" data-camera-link="${esc(place.camera)}" aria-label="See ${esc(place.name)} in 3D" style="margin-left:.4rem;font-weight:700;font-size:.85em">3D</a>` : '';
      return `<li><a href="${esc(href)}"><span class="guide-place-number" aria-hidden="true">${number}</span>${esc(place.name)}</a>${view}</li>`;
    }).join('');
    return `<div class="guide-place-group ${group.tone}"><h4>${esc(group.heading)}</h4><ul>${links}</ul></div>`;
  }).join('');
  const [west,south,east,north]=map.bounds;
  const span=east-west;
  const scale=guideMapScale(config.horizontalCrop?{
    ...map,bounds:[west+span*cropLeft,south,west+span*cropRight,north],
  }:map);
  const links=config.links.map(link=>`<li><a href="${esc(link.href)}">${esc(link.label)}</a></li>`).join('');
  const outlines=id==='machu-picchu'?machuPicchuOutlines:null;
  if(outlines && map.bounds.some((value,index)=>Math.abs(value-outlines.bounds[index])>1e-8)){
    throw Error('Machu Picchu plan bounds do not match the terrain');
  }
  const plan=outlines?`<svg class="guide-place-outlines" viewBox="${outlines.viewBox.join(' ')}" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><path d="${esc(outlines.walls.join(' '))}" fill="none" stroke="#715d47" stroke-width="2.9" stroke-opacity=".72" stroke-linejoin="round"/><path d="${esc(outlines.buildings.join(' '))}" fill="#a78363" fill-opacity=".8" stroke="#604b3b" stroke-width="1.7" stroke-linejoin="round"/></svg>`:'';
  const planCredit=outlines?` Mapped ruins and walls: <a href="${esc(outlines.licenseUrl)}">${esc(outlines.credit)}</a> · <a href="https://github.com/TripoFisch/americaspeoples/blob/main/data/guide-maps/machu-picchu-osm-outlines.json">Outline data</a>.`:'';
  const cropped=config.verticalCrop||config.horizontalCrop;
  const cropStyle=cropped?` style="aspect-ratio:${1200*cropWidth} / ${height*cropDepth};overflow:hidden"`:'';
  const horizontalStyle=config.horizontalCrop?`left:${-100*cropLeft/cropWidth}%;width:${100/cropWidth}%;max-width:none;`:'';
  const cropImageStyle=cropped?` style="position:absolute;${horizontalStyle}top:${-100*cropTop/cropDepth}%"`:'';
  const html=`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">${esc(config.title)}</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain"${cropStyle}><img src="../guide-terrain/${esc(map.id)}.webp" width="1200" height="${height}" alt="${esc(config.terrainAlt??(id==='mesa-verde'?'Modern shaded relief of Mesa Verde':'Modern shaded relief of the Hovenweep area'))}" fetchpriority="high"${cropImageStyle}>${plan}${markers.join('')}${geographicLabels}<span class="guide-place-north" aria-label="North">↑ N</span><span class="guide-place-scale" style="--scale-width:${(scale.pixels/12).toFixed(2)}%" aria-label="Approximate scale ${esc(scale.label)}">${esc(scale.label)}</span></div>
      <figcaption>${esc(config.caption)} <a href="../guide-terrain/sources.json">Terrain sources</a>.${planCredit}</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3>${groups}<h3>Maps and views</h3><ul class="guide-place-extra">${links}</ul></nav>
    </div>
  </section>`;
  return {html,rowIds};
}

export const siteMapOpeningCSS=`
.guide-place-opening{margin:1.5rem 0 2rem}
.guide-place-opening>h2{margin:0 0 .75rem}
.guide-place-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(245px,26%);align-items:start;gap:1.35rem}
.guide-place-layout figure{min-width:0;margin:0}
.guide-place-terrain{position:relative;isolation:isolate;border:1px solid #8e99a0;border-radius:8px;background:#e9dfc7}
.guide-place-terrain img{display:block;width:100%;height:auto;border-radius:inherit}
.guide-place-layout figcaption{margin:.65rem 0;font-size:.9rem;color:#394c49}
.guide-place-position{position:absolute;z-index:2}
.guide-place-position:focus-within{z-index:4}
.guide-place-position i{position:absolute;left:0;top:0;height:2px;background:#233a35;transform-origin:0 50%}
.guide-place-position:has(i)::before{content:"";position:absolute;width:7px;height:7px;left:-3px;top:-3px;border-radius:50%;background:#233a35;box-shadow:0 0 0 1px white}
.guide-place-position a{position:absolute;left:var(--pin-x);top:var(--pin-y);transform:translate(-50%,-50%)}
.guide-place-number{display:inline-grid;place-items:center;width:2.05rem;height:2.05rem;border-radius:50%;border:2px solid #fff;background:var(--pin-color,#245b4a);color:#fff!important;font:700 .95rem/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 1px 3px #233a3559}
.guide-place-position a:hover,.guide-place-position a:focus-visible{outline:2px solid #152720;outline-offset:2px}
.guide-place-layout .rust{--pin-color:#834c2e}.guide-place-layout .blue{--pin-color:#365f79}
.guide-place-north,.guide-place-scale{position:absolute;background:#f8faf6ed;color:#182c27;border-radius:4px;font-weight:700;font-size:.82rem}
.guide-place-north{top:.6rem;right:.6rem;padding:.2rem .5rem}
.guide-place-scale{bottom:.6rem;left:.6rem;width:var(--scale-width);text-align:center;border-top:2px solid #182c27}
.guide-place-key{padding:.85rem 1rem;border:1px solid #b7c8ba;border-radius:8px;background:#f2f6f3}
.guide-place-key h3{margin:0 0 .35rem}
.guide-place-key h4{font-size:.93rem;margin:.5rem 0 .2rem}
.guide-place-key ul{list-style:none;padding:0;margin:0 0 .45rem}
.guide-place-key li{margin:.28rem 0}
.guide-place-key li a{display:inline-flex;align-items:center;gap:.55rem;line-height:1.25}
.guide-place-key .guide-place-number{width:1.46rem;height:1.46rem;flex:none;font-size:.74rem;border-width:0}
.guide-place-key .guide-place-extra li{margin:.5rem 0}
tr.guide-place-target{scroll-margin-top:9rem}
tr.guide-place-target:target>*{background:#e2eedb}
@media(max-width:760px){.guide-place-layout{grid-template-columns:1fr;gap:.7rem}.guide-place-position a{width:1.75rem;height:1.75rem;font-size:.8rem}.guide-place-key{margin-top:.15rem}}
`;
