# Deep Dives review plan

Review the published catalogue one guide at a time. Cahokia comes first and Machu Picchu follows. Continue in the listed order without waiting between guides. This inventory contains 243 guide pages and 36 movie-only entries from the published Deep Dives index.

## Before the next guide release

- [x] Published the v0.43.8 self-host bundle. The live Downloads link resolves to the release, and the published ZIP matches its SHA-256.

## Ten oldest archaeological sites

Continue with the [ten oldest-site guides](2026-12-08-oldest-sites-queue.md) after the guides already in progress. Six existing guides move up in the review order. Four new guides join the catalogue. Resume the remaining review below after finishing those ten.

## For each guide

1. Open the current desktop page. Check the first screen, excessive blank space, captions, navigation and the longest sections. Identify what readers most need to see or reach.
2. Check key claims against the cited primary studies, original records or responsible institutions. Shorten repetitive copy and keep material uncertainty, competing interpretations and attributed perspectives visible.
3. Lead with a graphic that serves the guide. Use a locator and direct links for physical places, a route map for voyages, or a timeline, figure or comparison where geography adds little. Reuse existing sourced assets, avoid invented footprints, and keep original maps easy to reach.
4. Verify the finished guide at 1440 × 950. Open the main links, zoom controls and source maps. Check nearby entries when shared rendering changes. Keep each review individually verifiable, deploy ready changes from main, and check them live.
5. Record each result and proceed to the next guide. Keep catalogue-only and movie-only entries in the queue until their published reading or viewing experience has been checked.

Place guides use `data/site-guide-content.json`, `scripts/site-map-opening.ts` and the assets under `data/guide-maps/` or `data/guide-terrain/`. World guides use their entries in `data/atlases/`, the world guide builder, and their existing media manifests. Verify site openings with `node tests/guide-layout.browser.mjs` after the regular release build. Use the existing world-guide and movie browser checks where they cover the change.

## Completed place guides

- [x] [Chaco Canyon](../../../sites/chaco.html)
- [x] [Hovenweep](../../../sites/hovenweep.html)
- [x] [Mesa Verde](../../../sites/mesa-verde.html)
- [x] [Canyons of the Ancients](../../../sites/canyons-of-the-ancients.html)
- [x] [Canyon de Chelly / Tséyi’: a living homeland](../../../sites/canyon-de-chelly.html)

## Next guides

- [x] [Cahokia and the American Bottom](../../../sites/cahokia.html) · live in v0.43.9
- [x] [Machu Picchu and the Inca heartland](../../../sites/machu-picchu.html) · live in v0.43.10
- [x] [Mississippian cultures and networks](../../../sites/mississippian-cultures.html) · live in v0.43.11
- [x] [Poverty Point](../../../sites/poverty-point.html) · live in v0.43.12
- [x] [Hopewell earthworks](../../../sites/hopewell.html) · live in v0.43.13
- [x] [Inca civilization and Qhapaq Ñan](../../../sites/inca-civilization.html) · live in v0.43.14
- [x] [Caral and the Supe Valley](../../../sites/caral-supe.html) · live in v0.43.15
- [x] [Aztec Ruins](../../../sites/aztec.html) · live in v0.43.16
- [x] [Pueblo Bonito](../../../sites/pueblo-bonito.html) · live in v0.43.17
- [x] [Hovenweep Castle](../../../sites/hovenweep-castle.html) · live in v0.43.18
- [x] [Maya centers and networks](../../../sites/maya-centers.html) · live in v0.43.19
- [x] [Teotihuacan](../../../sites/teotihuacan.html) · live in v0.43.20

## Remaining guides by region

A local check covers the rebuilt page and its navigation in the browser. Source checks open the original citations. Live checks verify the public page after publication.

An initial desktop scan loaded all 243 guide pages at 1440 × 950. Fourteen lacked a substantial visual within the first 600 pixels, and eight had at least one paragraph above 125 words. These are review leads. Each guide still needs an individual reading and source check.

### Americas

- [x] [Aleutian and Pribilof Islands](../../../sites/aleutian-islands.html) · live in v0.43.21
- [x] [Amaknak Bridge](../../../sites/amaknak-bridge.html) · live in v0.43.22
- [x] [Arctic Canada](../../../sites/canada-arctic.html) · live in v0.43.23
- [x] [Atlantic Brazil](../../../sites/atlantic-brazil.html) · live in v0.43.24
- [x] [Atlantic Canada](../../../sites/canada-atlantic.html) · live in v0.43.25
- [x] [Baja California and the Sonoran desert](../../../sites/northern-mexico-baja.html) · live in v0.43.26
- [x] [Caddo communities and inland Louisiana](../../../sites/northern-inland-louisiana.html) · live in v0.43.27
- [x] [Calakmul](../../../sites/calakmul.html) · live in v0.43.28
- [x] [Canada: many histories, one shared map](../../../sites/canada.html) · live in v0.43.29
- [x] [Canadian Shield — camps, waterways and inland communities](../../../sites/canada-shield.html) · live in v0.43.30
- [x] [Casarabe urban landscapes](../../../sites/casarabe.html) · live in v0.43.31
- [x] [Castle Rock Pueblo](../../../sites/castle-rock.html) · live in v0.43.32
- [x] [Chaluka and Nikolski](../../../sites/chaluka-nikolski.html) · live in v0.43.33
- [x] [Chan Chan and Chimor](../../../sites/chan-chan.html) · live in v0.43.34
- [x] [Chavín de Huántar](../../../sites/chavin.html) · live in v0.43.35
- [x] [Communities around Cortez](../../../sites/cortez-area.html) · live in v0.43.36
- [x] [Venezuela’s rivers, llanos and islands](../../../sites/venezuela.html) · live in v0.43.37
- [x] [Copán](../../../sites/copan.html) · live in v0.43.38
- [x] [Crossing the mountains in western Montana](../../../sites/western-montana.html) · live in v0.43.39
- [x] [Four Corners history and homelands](../../../sites/four-corners.html) · live in v0.43.40
- [x] [Great Lakes waterways and treaty country](../../../sites/canada-great-lakes.html) · live in v0.43.41
- [x] [Iliuliuk and Unalaska](../../../sites/unalaska-village.html) · live in v0.43.42
- [x] [Indigenous communities of Costa Rica and Panama](../../../sites/lower-central-america.html) · live in v0.43.43
- [x] [Indigenous towns of the Virginia Tidewater](../../../sites/southeast-tidewater.html) · live in v0.43.44
- [x] [L’Anse aux Meadows and the Norse North Atlantic](../../../sites/lanse-aux-meadows.html) · live in v0.43.45
- [x] [Leeward islands of the northern Lesser Antilles](../../../sites/northern-lesser-antilles.html) · live in v0.43.46
- [x] [Lowry Pueblo](../../../sites/lowry.html) · live in v0.43.47
- [x] [Marshes and homelands of northwestern Nevada](../../../sites/northwestern-nevada.html) · live in v0.43.48
- [x] [Monte Albán](../../../sites/monte-alban.html) · live in v0.43.49
- [x] [Northern Idaho’s rivers and gathering places](../../../sites/northern-idaho.html) · live in v0.43.50
- [x] [Northwest Canada: Yukon and Mackenzie River places](../../../sites/canada-northwest.html) · live in v0.43.51
- [x] [Pacific Canada: coast and Fraser River](../../../sites/canada-pacific.html) · live in v0.43.52
- [x] [Paquimé](../../../sites/paquime.html) · live in v0.43.53
- [x] [Patagonia and Tierra del Fuego](../../../sites/patagonia-tierra-del-fuego.html) · live in v0.43.54
- [x] [Prairie Canada: farming, Métis towns and treaties](../../../sites/canada-prairies.html) · live in v0.43.55
- [x] [Québec and the St. Lawrence](../../../sites/canada-st-lawrence.html) · live in v0.43.56
- [x] [Salmon Pueblo: two kivas and a changing great house](../../../sites/salmon.html) · live in v0.43.57
- [x] [San Agustín: mounds, households and the carved stream](../../../sites/san-agustin.html) · live in v0.43.58
- [x] [Sand Canyon Pueblo: village life at the canyon head](../../../sites/sand-canyon.html) · live in v0.43.59
- [x] [Tierradentro: painted tombs and ridge settlements](../../../sites/tierradentro.html) · live in v0.43.60
- [x] [Tiwanaku: stone monuments and the city around them](../../../sites/tiwanaku.html) · live in v0.43.61
- [x] [Upano Valley: settlements, roads and fields](../../../sites/upano.html) · live in v0.43.62
- [x] [El Salvador and Nicaragua: volcanic valleys and lakeshore homes](../../../sites/northern-central-america.html) · live in v0.43.63
- [x] [Windward Islands and Barbados](../../../sites/southern-lesser-antilles.html) · live in v0.43.64
- [x] [Trade and exchange in the Americas before 100 CE](../../../sites/world-americas-trade-before-100ce.html) · live in v0.43.65
- [x] [Northwest Passage: waterways, Inuit knowledge and the long search](../../../sites/northwest-passage.html) · live in v0.43.66
- [x] [Rock art of North America](../../../sites/world-north-america-rock-art.html) · live in v0.43.67
- [x] [Southern ocean routes: Magellan, Beagle Channel and Cape Horn](../../../sites/southern-ocean-routes.html) · live in v0.43.68
- [x] [The children of the high Andes](../../../sites/world-andean-summit-children.html) · live in v0.43.69
- [x] [Chaco culture and regional connections](../../../sites/chaco-culture.html) · live in v0.43.70
- [x] [Maya cultures and histories](../../../sites/maya-culture.html)
- [x] [Moche: Huacas de Moche and a long-lived urban landscape](../../../sites/moche.html)
- [x] [Wari: cities, households and the Moquegua enclave](../../../sites/wari.html)
- [x] [Andean, Amazonian & Southern Cone Origin Stories: Viracocha at Lake Titicaca, Pacariqtambo, Huarochirí & the Anaconda Canoe](../../../sites/world-origin-stories-south-america.html)
- [x] [Mesoamerican & North American Origin Stories: Aztec Five Suns, Maya Popol Vuh, Diné Emergence & Turtle Island](../../../sites/world-origin-stories-americas.html)

### Australia & Pacific

- [x] [After Lapita in the Solomon Islands and Vanuatu](../../../sites/solomons-vanuatu.html)
- [x] [Aotearoa & Rēkohu: Polynesian Settlement, Pounamu Networks, Pā Fortifications & Wars](../../../sites/world-aotearoa-maori-moriori.html)
- [x] [Aotearoa’s coastal villages, pā and Māori political centers](../../../sites/aotearoa.html)
- [x] [Budj Bim: an engineered water landscape](../../../sites/budj-bim.html)
- [x] [Fiji, Tonga & Samoa: Lapita Foundations, Fortified Chiefdoms & the Tuʻi Tonga Network](../../../sites/world-west-polynesia-tonga-fiji-samoa.html)
- [x] [Fiji, Tonga and Samoa after initial settlement](../../../sites/fiji-tonga-samoa.html)
- [x] [Hawaiʻi: Ahupuaʻa Landscapes, Mauna Kea Quarries, Heiau & Kingdom Unification](../../../sites/world-hawaii-ahupuaa-unification.html)
- [x] [Kuk](../../../sites/kuk.html)
- [x] [Lutruwita / Tasmania: Ice-Age Caves, Bass Strait Separation & Aboriginal Survival](../../../sites/world-tasmania-lutruwita.html)
- [x] [Micronesia: island chains and many histories](../../../sites/micronesian-island-networks.html)
- [x] [Micronesia’s Stone & Coral Worlds: Marianas Latte, Palau, Yap, Nan Madol & Leluh](../../../sites/world-micronesia-stone-architectures.html)
- [x] [Nan Madol: building, water and chiefly life](../../../sites/nan-madol.html)
- [x] [New Guinea & Papua: Highland Agriculture, Bird's Head Pioneers, Hiri & the Kula Ring](../../../sites/world-new-guinea-highlands-exchange.html)
- [x] [New Guinea and neighbouring islands](../../../sites/new-guinea-islands.html)
- [x] [Pacific complexes and island networks](../../../sites/pacific-complexes.html)
- [x] [Palau: inhabited islands, earthworks and connected shores](../../../sites/palau.html)
- [x] [Pleistocene Australia: Madjedbebe, Kimberley Shelters, Willandra & Arid Pioneers](../../../sites/world-pleistocene-australia.html)
- [x] [Rapa Nui from Anakena to Haŋa Roa](../../../sites/rapa-nui.html)
- [x] [Society, Cook and Marquesas island histories](../../../sites/central-east-polynesia.html)
- [x] [Wallacea to Sahul: Early Hominins, Sea Crossings & Deep-Time Pioneers](../../../sites/world-sahul-wallacea-hominins.html)
- [x] [Central & Eastern Polynesia: Taputapuātea, Eiao Adze Trade, Rapa Iti Forts & Rapa Nui](../../../sites/world-polynesian-voyaging-east.html)
- [x] [Conflict & Resistance in Australia: From Pre-Colonial Evidence to the Frontier Wars](../../../sites/world-australian-frontier-conflicts.html)
- [x] [Continental Trade Routes of Aboriginal Australia: Ochre, Pituri, Greenstone & Pearl Shell](../../../sites/world-australian-trade-routes.html)
- [x] [Island Melanesia & Lapita: Obsidian Corridors, Villages & Chiefdoms](../../../sites/world-lapita-melanesia-obsidian.html)
- [x] [Yap rai: stone, sea crossings and social value](../../../sites/yap-rai.html)
- [x] [Gunditjmara histories: Country, work and persistence](../../../sites/gunditjmara.html)
- [x] [Lapita communities and successors](../../../sites/lapita.html)
- [x] [Indigenous Australian Origin Stories: The Dreaming (Tjukurpa, Wangarr, Bugarrigarra, Nyitting & Lutruwita)](../../../sites/world-origin-stories-australia.html)

### Africa & Middle East

- [x] [Aïn Boucherit](../../../sites/world-ain-boucherit.html)
- [x] [Aksum, Yeha and the Northern Horn Highlands](../../../sites/world-aksum.html)
- [x] [Bokol Dora 1, Ledi-Geraru](../../../sites/world-bokol-dora.html)
- [x] [Carthage, Leptis Magna & North Africa](../../../sites/world-carthage-leptis-north-africa.html)
- [x] [Gona Oldowan localities](../../../sites/world-gona.html)
- [x] [Great Zimbabwe and the Zimbabwe Plateau](../../../sites/world-great-zimbabwe.html)
- [x] [Hadar’s Makaamitalu localities](../../../sites/world-hadar-oldowan.html)
- [x] [Jenné-jeno and the Inland Niger Delta](../../../sites/world-jenne-jeno.html)
- [x] [Kerma, Napata and Meroë: Cities of Kush](../../../sites/world-kerma-meroe.html)
- [x] [Kilwa Kisiwani and the Swahili Coral-Stone Towns](../../../sites/world-kilwa-kisiwani.html)
- [x] [Laetoli footprint trails](../../../sites/world-laetoli.html)
- [x] [Lalibela, Gondar & Harar Jugol](../../../sites/world-lalibela-harar-ethiopia.html)
- [x] [Lomekwi 3](../../../sites/world-lomekwi.html)
- [x] [Lower Omo, Shungura Formation](../../../sites/world-shungura.html)
- [x] [Mecca, the Hijaz and the Hajj Pilgrimage](../../../sites/world-mecca.html)
- [x] [Memphis, Giza & Ancient Thebes](../../../sites/world-pyramids-memphis-thebes.html)
- [x] [Namorotukunan](../../../sites/world-namorotukunan.html)
- [x] [Nyayanga](../../../sites/world-nyayanga.html)
- [x] [Timbuktu, Gao & Inland Niger Delta](../../../sites/world-timbuktu-gao-mali.html)
- [x] [Africa and the Atlantic islands: linked voyages](../../../sites/world-voyages-africa.html)
- [x] [Australopithecus fossils and footprints across Africa](../../../sites/world-australopithecus-fossils.html)
- [x] [Early Art & First Settlements of Africa and the Middle East (to 100 BCE)](../../../sites/world-africa-middle-east-art-habitations.html)
- [x] [Egyptian writing, from hieroglyphs to household letters](../../../sites/world-egyptian-writing.html)
- [x] [Ibn Battuta’s Twenty-Nine Years Across the Afro-Eurasian World](../../../sites/world-ibn-battuta.html)
- [x] [Indian Ocean Monsoon Trade Before European Sails](../../../sites/world-indian-ocean-monsoon.html)
- [x] [Lucy and her world](../../../sites/world-lucy.html)
- [x] [Ten early traces of hominin activity](../../../sites/world-earliest-activity.html)
- [x] [The Bantu Expansion Across Sub-Saharan Africa](../../../sites/world-bantu-dispersal.html)
- [x] [The Congo River: connections, rapids and rainforest histories](../../../sites/world-congo-river.html)
- [x] [The Rosetta Stone](../../../sites/world-rosetta-stone.html)
- [x] [Ethiopian & Eritrean Highland Traditions: Aksum, Lalibela & Gondar](../../../sites/world-ethiopian-highland-tradition.html)
- [x] [The Swahili Coast: Coral-Stone Towns of Africa’s Monsoon Shore](../../../sites/world-swahili-coast-world.html)
- [x] [West African Sahel & Forest States: Wagadu, Mali, Songhai, Ife & Benin](../../../sites/world-west-african-sahel-empires.html)
- [x] [Afroasiatic & Semitic Languages: From the Nile to Red Sea Scripts](../../../sites/world-afroasiatic-semitic-languages.html)
- [x] [Niger–Congo & Bantu Languages: Noun Classes & Continental Reach](../../../sites/world-niger-congo-bantu-languages.html)
- [x] [African Origin Stories: Ilé-Ifẹ̀, Mande & Dogon Cosmogonies, Ancient Egyptian Creation Centers, Unkulunkulu & ǀKaggen](../../../sites/world-origin-stories-africa.html)

### Europe & Mediterranean

- [x] [Calanais and the stone settings of Loch Roag](../../../sites/world-calanais.html)
- [x] [Denmark from Ice Age hunters to 1900](../../../sites/world-denmark.html)
- [x] [England from ice-age landscapes to 1900](../../../sites/world-england.html)
- [x] [Faroe Islands — early livestock, ocean connections and local institutions](../../../sites/world-faroe-islands-history.html)
- [ ] [Finland from the earliest secure camps to 1900](../../../sites/world-finland.html) · locally revised, source and live checks pending
- [ ] [Greenland / Kalaallit Nunaat — homelands, farms and colonial harbours](../../../sites/world-greenland-history.html) · locally revised, source and live checks pending
- [ ] [Hadrian’s Wall](../../../sites/world-hadrians-wall.html) · locally revised, source and live checks pending
- [ ] [Iceland — settlement, assemblies and an enduring population](../../../sites/world-iceland-history.html) · locally revised, source and live checks pending
- [ ] [Ireland from early settlement to 1900](../../../sites/world-ireland-history.html) · locally revised, source and live checks pending
- [ ] [Kilmartin Glen’s cairns, stone settings and rock art](../../../sites/world-kilmartin.html) · locally revised, source and live checks pending
- [ ] [Knossos, Mycenae & Classical Athens](../../../sites/world-knossos-mycenae-athens.html) · revised and checked locally, source and live checks pending
- [ ] [Lascaux and the Vézère Valley](../../../sites/world-lascaux.html) · revised and checked locally, source and live checks pending
- [ ] [Neolithic Orkney’s houses, tombs and stone circles](../../../sites/world-orkney.html) · revised and checked locally, source and live checks pending
- [ ] [Norway from postglacial camps to 1900](../../../sites/world-norway.html) · revised and checked locally, source and live checks pending
- [ ] [Pompeii, Imperial Rome & Ostia](../../../sites/world-pompeii-rome-ostia.html) · revised and checked locally, source and live checks pending
- [ ] [Scotland and its islands through 1900](../../../sites/world-scotland-history.html) · revised and checked locally, source and live checks pending
- [ ] [Shetland’s early farms, standing stones and brochs](../../../sites/world-shetland.html) · revised and checked locally, source and live checks pending
- [ ] [Stonehenge and Its Landscape](../../../sites/world-stonehenge.html) · revised and checked locally, source and live checks pending
- [ ] [Svalbard from the earliest documented voyages to 1900](../../../sites/world-svalbard.html) · revised and checked locally, source and live checks pending
- [ ] [Sweden from Ice Age tools to 1900](../../../sites/world-sweden.html) · revised and checked locally, source and live checks pending
- [ ] [Ulster and the north of Ireland through 1900](../../../sites/world-ulster-history.html) · revised and checked locally, source and live checks pending
- [ ] [Wales from the first people to 1900](../../../sites/world-wales.html) · revised and checked locally, source and live checks pending
- [ ] [Ahmad ibn Fadlan and the Volga embassy, 921–922](../../../sites/world-ibn-fadlan.html) · revised and checked locally, source and live checks pending
- [ ] [Early people and changing landscapes of Britain and Ireland](../../../sites/world-britain-ireland-ice-age.html) · revised and checked locally, source and live checks pending
- [ ] [Endurance and Vasa: two wrecks and how they survived](../../../sites/world-endurance-and-vasa.html) · revised and checked locally, source and live checks pending
- [ ] [Europe: departures, returns and American connections](../../../sites/world-voyages-europe.html) · revised and checked locally, source and live checks pending
- [ ] [Hannibal: the campaign and the elephants](../../../sites/world-hannibal.html) · revised and checked locally, source and live checks pending
- [ ] [Ötzi and the Copper Age Alps](../../../sites/world-otzi.html) · revised and checked locally, source and live checks pending
- [ ] [Scotland’s standing stones, settlements and tombs](../../../sites/world-scotland-stones.html) · revised and checked locally, source and live checks pending
- [ ] [Sápmi across borders, from early landscapes to 1900](../../../sites/world-sapmi.html) · revised and checked locally, source and live checks pending
- [ ] [The Picts, their kingdoms and the emergence of Alba](../../../sites/world-picts.html) · revised and checked locally, source and live checks pending
- [ ] [Indo-European Languages: Steppes, Anatolia & the Hybrid Origin Debate](../../../sites/world-indo-european-languages.html) · revised and checked locally, source and live checks pending

### Asia

- [ ] [Angkor Wat and the waters of Greater Angkor](../../../sites/world-angkor-wat.html) · revised and checked locally, source and live checks pending
- [ ] [Borneo and Brunei](../../../sites/borneo-brunei.html) · revised and checked locally, source and live checks pending
- [ ] [Borobudur, Prambanan & Bagan](../../../sites/world-borobudur-bagan-se-asia.html) · revised and checked locally, source and live checks pending
- [ ] [Cebu and its maritime neighbours](../../../sites/cebu-philippines.html) · revised and checked locally, source and live checks pending
- [ ] [Central Asia: Kazakhstan to Afghanistan Across BMAC Oases, Bactria & Silk Caravan Passes](../../../sites/world-central-asia-oases-steppes.html) · revised and checked locally, source and live checks pending
- [ ] [China's Dynastic Capitals & Grand Canal: Hydraulic States from Erlitou to Ming–Qing](../../../sites/world-china-dynastic-capitals-canal.html) · revised and checked locally, source and live checks pending
- [ ] [Göbekli Tepe, Çatalhöyük & Hattusha](../../../sites/world-gobekli-catalhoyuk-anatolia.html) · revised and checked locally, source and live checks pending
- [ ] [Himalaya & Tea Horse Road (Chama Gudao): Denisovans, Mountain Passes & Bhutan Dzongs](../../../sites/world-himalaya-tea-horse-road.html) · revised and checked locally, source and live checks pending
- [ ] [India Across Three Millennia: Mahajanapadas, Maurya & Gupta Empires, Southern Kingdoms, Sultanates, Mughals, Ahom & Sikh Polities](../../../sites/world-india-empires-cities-networks.html) · revised and checked locally, source and live checks pending
- [ ] [Japanese Castles & Ryukyuan Gusuku: Timber Tenshu Keeps, Stone Ramparts & Castle Towns](../../../sites/world-japan-historic-castles.html) · revised and checked locally, source and live checks pending
- [ ] [Korea: Paleolithic Valleys, Three Kingdoms Gold, Metal Type & Joseon Mountain Citadels](../../../sites/world-korea-kingdoms-fortresses.html) · revised and checked locally, source and live checks pending
- [ ] [Mohenjo-daro, Harappa & Dholavira](../../../sites/world-mohenjo-daro-harappa-indus.html) · revised and checked locally, source and live checks pending
- [ ] [Persepolis, Pasargadae & Bisotun](../../../sites/world-persepolis-pasargadae-iran.html) · revised and checked locally, source and live checks pending
- [ ] [Petra, Hegra & Palmyra](../../../sites/world-petra-palmyra-levant.html) · revised and checked locally, source and live checks pending
- [ ] [Saudi Arabia & the Arabian Peninsula (1000 BCE–1900 CE): Incense Oases, Nabataeans, Caliphates & Diriyah](../../../sites/world-arabia-incense-oases-empires.html) · revised and checked locally, source and live checks pending
- [ ] [Shangchen, Chinese Loess Plateau](../../../sites/world-shangchen.html) · revised and checked locally, source and live checks pending
- [ ] [Siberia, the Urals & Altai: Ice Age Mammoth Hunters to Scythian Frozen Barrows](../../../sites/world-russia-siberia-paleolithic-steppe.html) · revised and checked locally, source and live checks pending
- [ ] [Southeast Asia & the Spice Islands: Early Hominins, Jade Voyagers, Maritime Entrepôts & Maluku](../../../sites/world-southeast-asia-maritime-spice.html) · revised and checked locally, source and live checks pending
- [ ] [The Great Wall of China (Changcheng): Multi-Millennium Frontier Ecology & Stone Ramparts](../../../sites/world-great-wall-of-china.html) · revised and checked locally, source and live checks pending
- [ ] [The Taj Mahal and Mughal Agra’s Yamuna riverfront](../../../sites/world-taj-mahal.html) · revised and checked locally, source and live checks pending
- [ ] [The Terracotta Army and Qin imperial mausoleum](../../../sites/world-terracotta-army.html) · revised and checked locally, source and live checks pending
- [ ] [Timor](../../../sites/timor.html) · revised and checked locally, source and live checks pending
- [ ] [Uruk, Ur, Babylon & Nineveh](../../../sites/world-uruk-babylon-nineveh.html) · revised and checked locally, source and live checks pending
- [ ] [Across Siberia by River & Tea Caravan: Tobolsk, Mangazeya, Irkutsk, Kiakhta & Amur](../../../sites/world-russia-siberian-rivers-fur-tea.html) · revised and checked locally, source and live checks pending
- [ ] [Asia and the Pacific: the other shores of the voyages](../../../sites/world-voyages-asia-pacific.html) · revised and checked locally, source and live checks pending
- [ ] [Buddhist temples, monasteries and networks](../../../sites/world-buddhist-networks.html) · revised and checked locally, source and live checks pending
- [ ] [Confucian temples, learning and government](../../../sites/world-confucian-traditions.html) · revised and checked locally, source and live checks pending
- [ ] [Genghis Khan: conquest, camps and cities](../../../sites/world-genghis-khan.html) · revised and checked locally, source and live checks pending
- [ ] [Hindu and Muslim histories in South Asia](../../../sites/world-south-asian-religions.html) · revised and checked locally, source and live checks pending
- [ ] [Marco Polo: journey, cities and a difficult book](../../../sites/world-marco-polo.html) · revised and checked locally, source and live checks pending
- [ ] [Mesopotamia and the lives written on clay](../../../sites/world-mesopotamian-writing.html) · revised and checked locally, source and live checks pending
- [ ] [The Dead Sea Scrolls: manuscripts, caves and the lives around them](../../../sites/world-dead-sea-scrolls.html) · revised and checked locally, source and live checks pending
- [ ] [Tibet and the Dalai Lama institution](../../../sites/world-tibet-dalai-lamas.html) · revised and checked locally, source and live checks pending
- [ ] [East Asian Literate Traditions: Grand Canal, Hangeul, Kyoto & Edo Crafts](../../../sites/world-east-asian-literate-traditions.html) · revised and checked locally, source and live checks pending
- [ ] [Japan's Three Shogunates: Kamakura, Muromachi & Tokugawa Bakufu (1185–1868)](../../../sites/world-japan-shogunate-samurai.html) · revised and checked locally, source and live checks pending
- [ ] [Mongolia: Deer Stones, Xiongnu, Orkhon Turks, Uyghurs & Mobile Urbanism Beyond 1206](../../../sites/world-mongolia-steppe-empires-culture.html) · revised and checked locally, source and live checks pending
- [ ] [North Sentinel Island & the Sentinelese: Reef Uplift, Isolation & Indian Ocean History](../../../sites/world-north-sentinel-island.html) · revised and checked locally, source and live checks pending
- [ ] [Rus, Volga & Muscovy: Birch-Bark Republics, Timber Craft & Imperial Synthesis](../../../sites/world-russia-rus-muscovy-culture.html) · revised and checked locally, source and live checks pending
- [ ] [South Asian Classical Traditions: Maurya, Gupta, Chola & Mughal Worlds](../../../sites/world-south-asian-classical-traditions.html) · revised and checked locally, source and live checks pending
- [ ] [Steppe & Silk Road Oasis Cultures Across Inner Eurasia](../../../sites/world-steppe-pastoralists-eurasia.html) · revised and checked locally, source and live checks pending
- [ ] [Austronesian Languages: From Taiwan Across Half the Globe’s Oceans](../../../sites/world-austronesian-languages.html) · revised and checked locally, source and live checks pending
- [ ] [Dravidian & Austroasiatic Languages Across South and Mainland SE Asia](../../../sites/world-dravidian-austroasiatic-languages.html) · revised and checked locally, source and live checks pending
- [ ] [Sino-Tibetan Languages: Yellow River Millet Farmers to Over 400 Tongues](../../../sites/world-sino-tibetan-languages.html) · revised and checked locally, source and live checks pending
- [ ] [South Asian, East Asian & Pacific Origin Stories: Vedic Hymns, Pangu & Nüwa, Kojiki, Dangun & Polynesian Cosmogonies](../../../sites/world-origin-stories-asia-pacific.html) · revised and checked locally, source and live checks pending

### Global & Cross-Regional

- [ ] [Archaic Interbreeding Worldwide: Neanderthals, Denisovans, Ghost Lineages & Adaptive DNA](../../../sites/world-archaic-interbreeding-introgression.html) · revised and checked locally, source and live checks pending
- [ ] [Cape Hatteras and the Outer Banks](../../../sites/graveyard-hatteras.html) · revised and checked locally, source and live checks pending
- [ ] [Chinese Ceramics & Porcelain: 20,000 Years from Xianrendong Clay to Global Blue-and-White](../../../sites/world-chinese-ceramics.html) · revised and checked locally, source and live checks pending
- [ ] [Chinese Explorers, Envoys & Geographers: Zhang Qian to Zheng He and Xu Xiake](../../../sites/world-chinese-explorers.html) · revised and checked locally, source and live checks pending
- [ ] [Chinese Gunpowder & Explosives: From Tang Daoist Elixirs to Global Artillery](../../../sites/world-chinese-gunpowder-explosives.html) · revised and checked locally, source and live checks pending
- [ ] [Christianity: early churches, councils, branches and global traditions](../../../sites/world-christian-traditions.html) · revised and checked locally, source and live checks pending
- [ ] [Columbia Bar and the outer Pacific Northwest](../../../sites/graveyard-pacific-northwest.html) · revised and checked locally, source and live checks pending
- [ ] [Early human relatives and stone tools before one million years ago](../../../sites/world-pre-1ma-world.html) · revised and checked locally, source and live checks pending
- [ ] [Graveyards of the Sea: Golden Gate, Columbia Bar, Cape Hatteras & Global Chokepoints](../../../sites/world-shipwreck-graveyards.html) · revised and checked locally, source and live checks pending
- [ ] [Great Lakes: Thunder Bay and Whitefish Point](../../../sites/graveyard-great-lakes.html) · revised and checked locally, source and live checks pending
- [ ] [Houtman Abrolhos and Western Australia’s wreck coast](../../../sites/graveyard-western-australia.html) · revised and checked locally, source and live checks pending
- [ ] [How migration and isolation shaped human genetic variation](../../../sites/world-global-genetic-drift-divergence.html) · revised and checked locally, source and live checks pending
- [ ] [Islam: origins, branches, law schools and global networks](../../../sites/world-muslim-faith.html) · revised and checked locally, source and live checks pending
- [ ] [Isles of Scilly and the Western Approaches](../../../sites/graveyard-scilly.html) · revised and checked locally, source and live checks pending
- [ ] [Late Antiquity and the Eastern Roman Empire](../../../sites/world-roman-transformations.html) · revised and checked locally, source and live checks pending
- [ ] [Marks on Stone: Global Wall & Rock Art in Toto](../../../sites/world-rock-art-in-toto.html) · revised and checked locally, source and live checks pending
- [ ] [Neanderthal fossils and ancient DNA across Eurasia](../../../sites/world-neanderthal-fossils.html) · revised and checked locally, source and live checks pending
- [ ] [People preserved in cold landscapes](../../../sites/world-cold-preserved-people.html) · revised and checked locally, source and live checks pending
- [ ] [Roman Cities, Trade and People](../../../sites/world-roman-cities.html) · revised and checked locally, source and live checks pending
- [ ] [Roman Expansion and Frontiers](../../../sites/world-roman-frontiers.html) · revised and checked locally, source and live checks pending
- [ ] [Sable Island: wrecks in moving sand](../../../sites/graveyard-sable-island.html) · revised and checked locally, source and live checks pending
- [ ] [Shipwrecks of Antiquity: Sunken Hulls & Maritime Worlds](../../../sites/world-ancient-shipwrecks.html) · revised and checked locally, source and live checks pending
- [ ] [Silk Roads: changing networks of towns, ports and people](../../../sites/world-silk-roads.html) · revised and checked locally, source and live checks pending
- [ ] [Superlative Shipwrecks: The Oldest, the Deepest & the Only Examples of Their Kind](../../../sites/world-superlative-shipwrecks.html) · revised and checked locally, source and live checks pending
- [ ] [The branching human family](../../../sites/world-human-family.html) · revised and checked locally, source and live checks pending
- [ ] [The Quest for Blue & Ancient Dyes: Pigments, Snails, Bugs, Poison & Global Trade](../../../sites/world-history-of-blue-and-dyes.html) · revised and checked locally, source and live checks pending
- [ ] [The Roman Empire](../../../sites/world-roman-empire.html) · revised and checked locally, source and live checks pending
- [ ] [Trade on the Mediterranean Sea: ports, shipwrecks and connected civilizations](../../../sites/world-mediterranean-trade.html) · revised and checked locally, source and live checks pending
- [ ] [Everyday writing: receipts, complaints and ordinary lives](../../../sites/world-everyday-writing.html) · revised and checked locally, source and live checks pending
- [ ] [Near Eastern, Abrahamic & European Origin Stories: Atrahasis, Genesis & Qur'anic Creation, Bundahishn, Hesiod & the Eddas](../../../sites/world-origin-stories-near-east-europe.html) · revised and checked locally, source and live checks pending
- [ ] [Where Did We Come From? Origin & Creation Stories Across World Cultures and Religions](../../../sites/world-origin-stories-compendium.html) · revised and checked locally, source and live checks pending

## Classical infrastructure and libraries

- [The Roman Empire](../../../sites/world-roman-empire.html) now maps selected works on the Via Appia, Via Egnatia and Via Traiana Nova, as well as the Pont du Gard. Itiner-e provides the larger road-network reference.
- [Greek Roads, Waterworks and Ports](../../../sites/world-greek-roads-and-public-works.html) adds a focused comparison of the Corinthian portage, the Samos tunnel, Athenian harbour connections, sanctuaries and Delos.
- [Babylonia and the Cities of the Euphrates](../../../sites/world-babylonia.html) traces Hammurabi’s kingdom, later dynasties, Neo-Babylonian building, tablet collections and astronomy. Nineveh is included as an Assyrian collecting centre.
- [Alexandria and Its Ancient Library](../../../sites/world-alexandria-library.html) covers the Ptolemaic harbour, the Mouseion and the evidence for the library. The Rosetta Stone and Oxyrhynchus papyri have their own map markers.

These additions use existing relief assets with matching map extents and link to the related guides. External citation access and publication checks are pending.

## Movie-only entries

Review each directory card, opening scene, map key and playback navigation as its own item.

All 36 movies were reviewed in the local build at desktop and phone widths. Each check followed the directory card through the opening scene, map key, previous and next controls, seek, play, pause and restart. Changed cards and scenes retain their original evidence and dates. Independent movies now have a map key beside the evidence list. External source and live publication checks remain pending.

- [x] Across the Pacific · [Contextual movie](../../../index.html#story/pacific-arrivals)
- [x] Amazonian peoples and languages · [Independent movie](../../../index.html#topic/amazonian-peoples)
- [x] Australian mining: Country, labour and industrial towns · [Independent movie](../../../index.html#topic/australian-mining)
- [x] Australian wool: labour, land and ocean passages · [Independent movie](../../../index.html#topic/australian-wool)
- [x] Austronesian languages across the islands · [Independent movie](../../../index.html#topic/austronesian-languages)
- [x] Boats, crossings and voyaging · [Independent movie](../../../index.html#topic/boats)
- [x] Cities across the Caribbean and Latin America · [Contextual movie](../../../index.html#story/caribbean-latin-cities)
- [x] Communities before and during westward colonization · [Contextual movie](../../../index.html#story/communities-westward-colonization)
- [x] Copper: working metal, connecting communities · [Independent movie](../../../index.html#topic/copper)
- [x] Dogs travel with people · [Independent movie](../../../index.html#topic/dogs)
- [x] East Coast whaling across the Pacific · [Independent movie](../../../index.html#topic/whaling)
- [x] Forced crossings and lives rebuilt · [Contextual movie](../../../index.html#story/coercion-and-atlantic-crossings)
- [x] Forced Indigenous relocations · [Independent movie](../../../index.html#topic/forced-relocations)
- [x] Haudenosaunee history and lacrosse · [Independent movie](../../../index.html#topic/haudenosaunee)
- [x] Hawaiʻi in a connected Pacific · [Contextual movie](../../../index.html#story/hawaii-connections)
- [x] Hawaiʻi: the queen, overthrow and statehood · [Independent movie](../../../index.html#topic/hawaii-statehood)
- [x] Horses across the Americas · [Independent movie](../../../index.html#topic/horses)
- [x] Iroquoian languages · [Independent movie](../../../index.html#topic/iroquoian-languages)
- [x] Islands exchanging with islands · [Contextual movie](../../../index.html#story/pacific-exchange)
- [x] Languages: roots, movement and contact · [Independent movie](../../../index.html#topic/languages)
- [x] Maize: a crop changes worlds · [Independent movie](../../../index.html#topic/maize)
- [x] Maya languages · [Independent movie](../../../index.html#topic/maya-languages)
- [x] Missionaries and the communities around them · [Independent movie](../../../index.html#topic/missionaries)
- [x] Obsidian exchange across land and sea · [Independent movie](../../../index.html#topic/obsidian)
- [x] Peoples of the North · [Contextual movie](../../../index.html#story/peoples-of-the-north)
- [x] Places people built · [Contextual movie](../../../index.html#story/built-places)
- [x] Ports, crossings, and colonial systems · [Contextual movie](../../../index.html#story/connected-oceans)
- [x] Pottery: making, cooking and connections · [Independent movie](../../../index.html#topic/pottery)
- [x] Quechuan and Aymaran histories · [Independent movie](../../../index.html#topic/andean-languages)
- [x] Reading early American evidence · [Contextual movie](../../../index.html#story/early-american-evidence)
- [x] Russian and other Pacific-coast fur trades · [Independent movie](../../../index.html#topic/pacific-fur-trades)
- [x] Spanish silver, gold and treasure fleets · [Independent movie](../../../index.html#topic/spanish-treasure)
- [x] Sweet potatoes across the Pacific · [Independent movie](../../../index.html#topic/sweet-potatoes)
- [x] Territorial purchases and the people already there · [Independent movie](../../../index.html#topic/territorial-purchases)
- [x] The Caribbean and forced African migration · [Independent movie](../../../index.html#topic/caribbean-enslavement)
- [x] Trade networks: materials moving across the world · [Independent movie](../../../index.html#topic/trade)

## Everyday Writing and the Memphis decree

The collection adds four Sumerian proverbs checked against the Oxford corpus, Nanni’s complaint to Ea-nāṣir from Ur, and three dated Old Babylonian accounts from Larsa checked against Eleanor Robson’s edited lines and catalogue. The Babylonia guide also quotes two receipts in C. H. W. Johns’s 1904 translation. Theme filters work with language, genre, region and text search. The Rosetta Stone guide places Budge’s 1913 rendering of the closing order after the photograph and links directly to the complete published English translation of the Greek register. Where an original is transliterated, the text exposes the Latin script to assistive technology and names the source edition.
