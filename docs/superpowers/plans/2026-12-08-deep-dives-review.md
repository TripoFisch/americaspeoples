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
- [ ] [Moche: Huacas de Moche and a long-lived urban landscape](../../../sites/moche.html)
- [ ] [Wari: cities, households and the Moquegua enclave](../../../sites/wari.html)
- [ ] [Andean, Amazonian & Southern Cone Origin Stories: Viracocha at Lake Titicaca, Pacariqtambo, Huarochirí & the Anaconda Canoe](../../../sites/world-origin-stories-south-america.html)
- [ ] [Mesoamerican & North American Origin Stories: Aztec Five Suns, Maya Popol Vuh, Diné Emergence & Turtle Island](../../../sites/world-origin-stories-americas.html)

### Australia & Pacific

- [ ] [After Lapita in the Solomon Islands and Vanuatu](../../../sites/solomons-vanuatu.html)
- [ ] [Aotearoa & Rēkohu: Polynesian Settlement, Pounamu Networks, Pā Fortifications & Wars](../../../sites/world-aotearoa-maori-moriori.html)
- [ ] [Aotearoa’s coastal villages, pā and Māori political centers](../../../sites/aotearoa.html)
- [ ] [Budj Bim: an engineered water landscape](../../../sites/budj-bim.html)
- [ ] [Fiji, Tonga & Samoa: Lapita Foundations, Fortified Chiefdoms & the Tuʻi Tonga Network](../../../sites/world-west-polynesia-tonga-fiji-samoa.html)
- [ ] [Fiji, Tonga and Samoa after initial settlement](../../../sites/fiji-tonga-samoa.html)
- [ ] [Hawaiʻi: Ahupuaʻa Landscapes, Mauna Kea Quarries, Heiau & Kingdom Unification](../../../sites/world-hawaii-ahupuaa-unification.html)
- [ ] [Kuk](../../../sites/kuk.html)
- [ ] [Lutruwita / Tasmania: Ice-Age Caves, Bass Strait Separation & Aboriginal Survival](../../../sites/world-tasmania-lutruwita.html)
- [ ] [Micronesia: island chains and many histories](../../../sites/micronesian-island-networks.html)
- [ ] [Micronesia’s Stone & Coral Worlds: Marianas Latte, Palau, Yap, Nan Madol & Leluh](../../../sites/world-micronesia-stone-architectures.html)
- [ ] [Nan Madol: building, water and chiefly life](../../../sites/nan-madol.html)
- [ ] [New Guinea & Papua: Highland Agriculture, Bird's Head Pioneers, Hiri & the Kula Ring](../../../sites/world-new-guinea-highlands-exchange.html)
- [ ] [New Guinea and neighbouring islands](../../../sites/new-guinea-islands.html)
- [ ] [Pacific complexes and island networks](../../../sites/pacific-complexes.html)
- [ ] [Palau: inhabited islands, earthworks and connected shores](../../../sites/palau.html)
- [ ] [Pleistocene Australia: Madjedbebe, Kimberley Shelters, Willandra & Arid Pioneers](../../../sites/world-pleistocene-australia.html)
- [ ] [Rapa Nui from Anakena to Haŋa Roa](../../../sites/rapa-nui.html)
- [ ] [Society, Cook and Marquesas island histories](../../../sites/central-east-polynesia.html)
- [ ] [Wallacea to Sahul: Early Hominins, Sea Crossings & Deep-Time Pioneers](../../../sites/world-sahul-wallacea-hominins.html)
- [ ] [Central & Eastern Polynesia: Taputapuātea, Eiao Adze Trade, Rapa Iti Forts & Rapa Nui](../../../sites/world-polynesian-voyaging-east.html)
- [ ] [Conflict & Resistance in Australia: From Pre-Colonial Evidence to the Frontier Wars](../../../sites/world-australian-frontier-conflicts.html)
- [ ] [Continental Trade Routes of Aboriginal Australia: Ochre, Pituri, Greenstone & Pearl Shell](../../../sites/world-australian-trade-routes.html)
- [ ] [Island Melanesia & Lapita: Obsidian Corridors, Villages & Chiefdoms](../../../sites/world-lapita-melanesia-obsidian.html)
- [ ] [Yap rai: stone, sea crossings and social value](../../../sites/yap-rai.html)
- [ ] [Gunditjmara histories: Country, work and persistence](../../../sites/gunditjmara.html)
- [ ] [Lapita communities and successors](../../../sites/lapita.html)
- [ ] [Indigenous Australian Origin Stories: The Dreaming (Tjukurpa, Wangarr, Bugarrigarra, Nyitting & Lutruwita)](../../../sites/world-origin-stories-australia.html)

### Africa & Middle East

- [x] [Aïn Boucherit](../../../sites/world-ain-boucherit.html)
- [ ] [Aksum, Yeha and the Northern Horn Highlands](../../../sites/world-aksum.html)
- [x] [Bokol Dora 1, Ledi-Geraru](../../../sites/world-bokol-dora.html)
- [ ] [Carthage, Leptis Magna & North Africa](../../../sites/world-carthage-leptis-north-africa.html)
- [x] [Gona Oldowan localities](../../../sites/world-gona.html)
- [ ] [Great Zimbabwe and the Zimbabwe Plateau](../../../sites/world-great-zimbabwe.html)
- [ ] [Hadar’s Makaamitalu localities](../../../sites/world-hadar-oldowan.html)
- [ ] [Jenné-jeno and the Inland Niger Delta](../../../sites/world-jenne-jeno.html)
- [ ] [Kerma, Napata and Meroë: Cities of Kush](../../../sites/world-kerma-meroe.html)
- [ ] [Kilwa Kisiwani and the Swahili Coral-Stone Towns](../../../sites/world-kilwa-kisiwani.html)
- [ ] [Laetoli footprint trails](../../../sites/world-laetoli.html)
- [ ] [Lalibela, Gondar & Harar Jugol](../../../sites/world-lalibela-harar-ethiopia.html)
- [x] [Lomekwi 3](../../../sites/world-lomekwi.html)
- [ ] [Lower Omo, Shungura Formation](../../../sites/world-shungura.html)
- [ ] [Mecca, the Hijaz and the Hajj Pilgrimage](../../../sites/world-mecca.html)
- [ ] [Memphis, Giza & Ancient Thebes](../../../sites/world-pyramids-memphis-thebes.html)
- [x] [Namorotukunan](../../../sites/world-namorotukunan.html)
- [x] [Nyayanga](../../../sites/world-nyayanga.html)
- [ ] [Timbuktu, Gao & Inland Niger Delta](../../../sites/world-timbuktu-gao-mali.html)
- [ ] [Africa and the Atlantic islands: linked voyages](../../../sites/world-voyages-africa.html)
- [ ] [Australopithecus fossils and footprints across Africa](../../../sites/world-australopithecus-fossils.html)
- [ ] [Early Art & First Settlements of Africa and the Middle East (to 100 BCE)](../../../sites/world-africa-middle-east-art-habitations.html)
- [ ] [Egyptian writing, from hieroglyphs to household letters](../../../sites/world-egyptian-writing.html)
- [ ] [Ibn Battuta’s Twenty-Nine Years Across the Afro-Eurasian World](../../../sites/world-ibn-battuta.html)
- [ ] [Indian Ocean Monsoon Trade Before European Sails](../../../sites/world-indian-ocean-monsoon.html)
- [ ] [Lucy and her world](../../../sites/world-lucy.html)
- [ ] [Ten early traces of hominin activity](../../../sites/world-earliest-activity.html)
- [ ] [The Bantu Expansion Across Sub-Saharan Africa](../../../sites/world-bantu-dispersal.html)
- [ ] [The Congo River: connections, rapids and rainforest histories](../../../sites/world-congo-river.html)
- [ ] [The Rosetta Stone](../../../sites/world-rosetta-stone.html)
- [ ] [Ethiopian & Eritrean Highland Traditions: Aksum, Lalibela & Gondar](../../../sites/world-ethiopian-highland-tradition.html)
- [ ] [The Swahili Coast: Coral-Stone Towns of Africa’s Monsoon Shore](../../../sites/world-swahili-coast-world.html)
- [ ] [West African Sahel & Forest States: Wagadu, Mali, Songhai, Ife & Benin](../../../sites/world-west-african-sahel-empires.html)
- [ ] [Afroasiatic & Semitic Languages: From the Nile to Red Sea Scripts](../../../sites/world-afroasiatic-semitic-languages.html)
- [ ] [Niger–Congo & Bantu Languages: Noun Classes & Continental Reach](../../../sites/world-niger-congo-bantu-languages.html)
- [ ] [African Origin Stories: Ilé-Ifẹ̀, Mande & Dogon Cosmogonies, Ancient Egyptian Creation Centers, Unkulunkulu & ǀKaggen](../../../sites/world-origin-stories-africa.html)

### Europe & Mediterranean

- [ ] [Calanais and the stone settings of Loch Roag](../../../sites/world-calanais.html)
- [ ] [Denmark from Ice Age hunters to 1900](../../../sites/world-denmark.html)
- [ ] [England from ice-age landscapes to 1900](../../../sites/world-england.html)
- [ ] [Faroe Islands — early livestock, ocean connections and local institutions](../../../sites/world-faroe-islands-history.html)
- [ ] [Finland from the earliest secure camps to 1900](../../../sites/world-finland.html)
- [ ] [Greenland / Kalaallit Nunaat — homelands, farms and colonial harbours](../../../sites/world-greenland-history.html)
- [ ] [Hadrian’s Wall](../../../sites/world-hadrians-wall.html)
- [ ] [Iceland — settlement, assemblies and an enduring population](../../../sites/world-iceland-history.html)
- [ ] [Ireland from early settlement to 1900](../../../sites/world-ireland-history.html)
- [ ] [Kilmartin Glen’s cairns, stone settings and rock art](../../../sites/world-kilmartin.html)
- [ ] [Knossos, Mycenae & Classical Athens](../../../sites/world-knossos-mycenae-athens.html)
- [ ] [Lascaux and the Vézère Valley](../../../sites/world-lascaux.html)
- [ ] [Neolithic Orkney’s houses, tombs and stone circles](../../../sites/world-orkney.html)
- [ ] [Norway from postglacial camps to 1900](../../../sites/world-norway.html)
- [ ] [Pompeii, Imperial Rome & Ostia](../../../sites/world-pompeii-rome-ostia.html)
- [ ] [Scotland and its islands through 1900](../../../sites/world-scotland-history.html)
- [ ] [Shetland’s early farms, standing stones and brochs](../../../sites/world-shetland.html)
- [ ] [Stonehenge and Its Landscape](../../../sites/world-stonehenge.html)
- [ ] [Svalbard from the earliest documented voyages to 1900](../../../sites/world-svalbard.html)
- [ ] [Sweden from Ice Age tools to 1900](../../../sites/world-sweden.html)
- [ ] [Ulster and the north of Ireland through 1900](../../../sites/world-ulster-history.html)
- [ ] [Wales from the first people to 1900](../../../sites/world-wales.html)
- [ ] [Ahmad ibn Fadlan: the 921–922 CE Volga Embassy (Reality vs. Eaters of the Dead)](../../../sites/world-ibn-fadlan.html)
- [ ] [Early people and changing landscapes of Britain and Ireland](../../../sites/world-britain-ireland-ice-age.html)
- [ ] [Endurance (1915/2022) & Vasa (1628/1961): Polar Ice, Baltic Hubris & Intact Survival](../../../sites/world-endurance-and-vasa.html)
- [ ] [Europe: departures, returns and American connections](../../../sites/world-voyages-europe.html)
- [ ] [Hannibal: the campaign and the elephants](../../../sites/world-hannibal.html)
- [ ] [Ötzi and the Copper Age Alps](../../../sites/world-otzi.html)
- [ ] [Scotland’s standing stones, settlements and tombs](../../../sites/world-scotland-stones.html)
- [ ] [Sápmi across borders, from early landscapes to 1900](../../../sites/world-sapmi.html)
- [ ] [The Picts, their kingdoms and the emergence of Alba](../../../sites/world-picts.html)
- [ ] [Indo-European Languages: Steppes, Anatolia & the Hybrid Origin Debate](../../../sites/world-indo-european-languages.html)

### Asia

- [ ] [Angkor Wat and the waters of Greater Angkor](../../../sites/world-angkor-wat.html)
- [ ] [Borneo and Brunei](../../../sites/borneo-brunei.html)
- [ ] [Borobudur, Prambanan & Bagan](../../../sites/world-borobudur-bagan-se-asia.html)
- [ ] [Cebu and its maritime neighbours](../../../sites/cebu-philippines.html)
- [ ] [Central Asia: Kazakhstan to Afghanistan Across BMAC Oases, Bactria & Silk Caravan Passes](../../../sites/world-central-asia-oases-steppes.html)
- [ ] [China's Dynastic Capitals & Grand Canal: Hydraulic States from Erlitou to Ming–Qing](../../../sites/world-china-dynastic-capitals-canal.html)
- [ ] [Göbekli Tepe, Çatalhöyük & Hattusha](../../../sites/world-gobekli-catalhoyuk-anatolia.html)
- [ ] [Himalaya & Tea Horse Road (Chama Gudao): Denisovans, Mountain Passes & Bhutan Dzongs](../../../sites/world-himalaya-tea-horse-road.html)
- [ ] [India Across Three Millennia: Mahajanapadas, Maurya & Gupta Empires, Southern Kingdoms, Sultanates, Mughals, Ahom & Sikh Polities](../../../sites/world-india-empires-cities-networks.html)
- [ ] [Japanese Castles & Ryukyuan Gusuku: Timber Tenshu Keeps, Stone Ramparts & Castle Towns](../../../sites/world-japan-historic-castles.html)
- [ ] [Korea: Paleolithic Valleys, Three Kingdoms Gold, Metal Type & Joseon Mountain Citadels](../../../sites/world-korea-kingdoms-fortresses.html)
- [ ] [Mohenjo-daro, Harappa & Dholavira](../../../sites/world-mohenjo-daro-harappa-indus.html)
- [ ] [Persepolis, Pasargadae & Bisotun](../../../sites/world-persepolis-pasargadae-iran.html)
- [ ] [Petra, Hegra & Palmyra](../../../sites/world-petra-palmyra-levant.html)
- [ ] [Saudi Arabia & the Arabian Peninsula (1000 BCE–1900 CE): Incense Oases, Nabataeans, Caliphates & Diriyah](../../../sites/world-arabia-incense-oases-empires.html)
- [ ] [Shangchen, Chinese Loess Plateau](../../../sites/world-shangchen.html)
- [ ] [Siberia, the Urals & Altai: Ice Age Mammoth Hunters to Scythian Frozen Barrows](../../../sites/world-russia-siberia-paleolithic-steppe.html)
- [ ] [Southeast Asia & the Spice Islands: Early Hominins, Jade Voyagers, Maritime Entrepôts & Maluku](../../../sites/world-southeast-asia-maritime-spice.html)
- [ ] [The Great Wall of China (Changcheng): Multi-Millennium Frontier Ecology & Stone Ramparts](../../../sites/world-great-wall-of-china.html)
- [ ] [The Taj Mahal and Mughal Agra’s Yamuna riverfront](../../../sites/world-taj-mahal.html)
- [ ] [The Terracotta Army and Qin imperial mausoleum](../../../sites/world-terracotta-army.html)
- [ ] [Timor](../../../sites/timor.html)
- [ ] [Uruk, Ur, Babylon & Nineveh](../../../sites/world-uruk-babylon-nineveh.html)
- [ ] [Across Siberia by River & Tea Caravan: Tobolsk, Mangazeya, Irkutsk, Kiakhta & Amur](../../../sites/world-russia-siberian-rivers-fur-tea.html)
- [ ] [Asia and the Pacific: the other shores of the voyages](../../../sites/world-voyages-asia-pacific.html)
- [ ] [Buddhist temples, monasteries and networks](../../../sites/world-buddhist-networks.html)
- [ ] [Confucian temples, learning and government](../../../sites/world-confucian-traditions.html)
- [ ] [Genghis Khan: conquest, camps and cities](../../../sites/world-genghis-khan.html)
- [ ] [Hindu and Muslim histories in South Asia](../../../sites/world-south-asian-religions.html)
- [ ] [Marco Polo: journey, cities and a difficult book](../../../sites/world-marco-polo.html)
- [ ] [Mesopotamia and the lives written on clay](../../../sites/world-mesopotamian-writing.html)
- [ ] [The Dead Sea Scrolls: manuscripts, caves and the lives around them](../../../sites/world-dead-sea-scrolls.html)
- [ ] [Tibet and the Dalai Lama institution](../../../sites/world-tibet-dalai-lamas.html)
- [ ] [East Asian Literate Traditions: Grand Canal, Hangeul, Kyoto & Edo Crafts](../../../sites/world-east-asian-literate-traditions.html)
- [ ] [Japan's Three Shogunates: Kamakura, Muromachi & Tokugawa Bakufu (1185–1868)](../../../sites/world-japan-shogunate-samurai.html)
- [ ] [Mongolia: Deer Stones, Xiongnu, Orkhon Turks, Uyghurs & Mobile Urbanism Beyond 1206](../../../sites/world-mongolia-steppe-empires-culture.html)
- [ ] [North Sentinel Island & the Sentinelese: Reef Uplift, Isolation & Indian Ocean History](../../../sites/world-north-sentinel-island.html)
- [ ] [Rus, Volga & Muscovy: Birch-Bark Republics, Timber Craft & Imperial Synthesis](../../../sites/world-russia-rus-muscovy-culture.html)
- [ ] [South Asian Classical Traditions: Maurya, Gupta, Chola & Mughal Worlds](../../../sites/world-south-asian-classical-traditions.html)
- [ ] [Steppe & Silk Road Oasis Cultures Across Inner Eurasia](../../../sites/world-steppe-pastoralists-eurasia.html)
- [ ] [Austronesian Languages: From Taiwan Across Half the Globe’s Oceans](../../../sites/world-austronesian-languages.html)
- [ ] [Dravidian & Austroasiatic Languages Across South and Mainland SE Asia](../../../sites/world-dravidian-austroasiatic-languages.html)
- [ ] [Sino-Tibetan Languages: Yellow River Millet Farmers to Over 400 Tongues](../../../sites/world-sino-tibetan-languages.html)
- [ ] [South Asian, East Asian & Pacific Origin Stories: Vedic Hymns, Pangu & Nüwa, Kojiki, Dangun & Polynesian Cosmogonies](../../../sites/world-origin-stories-asia-pacific.html)

### Global & Cross-Regional

- [ ] [Archaic Interbreeding Worldwide: Neanderthals, Denisovans, Ghost Lineages & Adaptive DNA](../../../sites/world-archaic-interbreeding-introgression.html)
- [ ] [Cape Hatteras and the Outer Banks](../../../sites/graveyard-hatteras.html)
- [ ] [Chinese Ceramics & Porcelain: 20,000 Years from Xianrendong Clay to Global Blue-and-White](../../../sites/world-chinese-ceramics.html)
- [ ] [Chinese Explorers, Envoys & Geographers: Zhang Qian to Zheng He and Xu Xiake](../../../sites/world-chinese-explorers.html)
- [ ] [Chinese Gunpowder & Explosives: From Tang Daoist Elixirs to Global Artillery](../../../sites/world-chinese-gunpowder-explosives.html)
- [ ] [Christianity: early churches, councils, branches and global traditions](../../../sites/world-christian-traditions.html)
- [ ] [Columbia Bar and the outer Pacific Northwest](../../../sites/graveyard-pacific-northwest.html)
- [ ] [Early human relatives and stone tools before one million years ago](../../../sites/world-pre-1ma-world.html)
- [ ] [Graveyards of the Sea: Golden Gate, Columbia Bar, Cape Hatteras & Global Chokepoints](../../../sites/world-shipwreck-graveyards.html)
- [ ] [Great Lakes: Thunder Bay and Whitefish Point](../../../sites/graveyard-great-lakes.html)
- [ ] [Houtman Abrolhos and Western Australia’s wreck coast](../../../sites/graveyard-western-australia.html)
- [ ] [How migration and isolation shaped human genetic variation](../../../sites/world-global-genetic-drift-divergence.html)
- [ ] [Islam: origins, branches, law schools and global networks](../../../sites/world-muslim-faith.html)
- [ ] [Isles of Scilly and the Western Approaches](../../../sites/graveyard-scilly.html)
- [ ] [Late Antiquity and the Eastern Roman Empire](../../../sites/world-roman-transformations.html)
- [ ] [Marks on Stone: Global Wall & Rock Art in Toto](../../../sites/world-rock-art-in-toto.html)
- [ ] [Neanderthal fossils and ancient DNA across Eurasia](../../../sites/world-neanderthal-fossils.html)
- [ ] [People preserved in cold landscapes](../../../sites/world-cold-preserved-people.html)
- [ ] [Roman Cities, Trade and People](../../../sites/world-roman-cities.html)
- [ ] [Roman Expansion and Frontiers](../../../sites/world-roman-frontiers.html)
- [ ] [Sable Island: wrecks in moving sand](../../../sites/graveyard-sable-island.html)
- [ ] [Shipwrecks of Antiquity: Sunken Hulls & Maritime Worlds](../../../sites/world-ancient-shipwrecks.html)
- [ ] [Silk Roads: changing networks of towns, ports and people](../../../sites/world-silk-roads.html)
- [ ] [Superlative Shipwrecks: The Oldest, the Deepest & the Only Examples of Their Kind](../../../sites/world-superlative-shipwrecks.html)
- [ ] [The branching human family](../../../sites/world-human-family.html)
- [ ] [The Quest for Blue & Ancient Dyes: Pigments, Snails, Bugs, Poison & Global Trade](../../../sites/world-history-of-blue-and-dyes.html)
- [ ] [The Roman Empire](../../../sites/world-roman-empire.html)
- [ ] [Trade on the Mediterranean Sea: ports, shipwrecks and connected civilizations](../../../sites/world-mediterranean-trade.html)
- [ ] [Everyday writing: receipts, complaints and ordinary lives](../../../sites/world-everyday-writing.html)
- [ ] [Near Eastern, Abrahamic & European Origin Stories: Atrahasis, Genesis & Qur'anic Creation, Bundahishn, Hesiod & the Eddas](../../../sites/world-origin-stories-near-east-europe.html)
- [ ] [Where Did We Come From? Origin & Creation Stories Across World Cultures and Religions](../../../sites/world-origin-stories-compendium.html)

## Movie-only entries

Review each directory card, opening scene, map key and playback navigation as its own item.

- [ ] Across the Pacific · [Contextual movie](../../../index.html#story/pacific-arrivals)
- [ ] Amazonian peoples and languages · [Independent movie](../../../index.html#topic/amazonian-peoples)
- [ ] Australian mining: Country, labour and industrial towns · [Independent movie](../../../index.html#topic/australian-mining)
- [ ] Australian wool: labour, land and ocean passages · [Independent movie](../../../index.html#topic/australian-wool)
- [ ] Austronesian languages across the islands · [Independent movie](../../../index.html#topic/austronesian-languages)
- [ ] Boats, crossings and voyaging · [Independent movie](../../../index.html#topic/boats)
- [ ] Cities across the Caribbean and Latin America · [Contextual movie](../../../index.html#story/caribbean-latin-cities)
- [ ] Communities before and during westward colonization · [Contextual movie](../../../index.html#story/communities-westward-colonization)
- [ ] Copper: working metal, connecting communities · [Independent movie](../../../index.html#topic/copper)
- [ ] Dogs travel with people · [Independent movie](../../../index.html#topic/dogs)
- [ ] East Coast whaling across the Pacific · [Independent movie](../../../index.html#topic/whaling)
- [ ] Forced crossings and lives rebuilt · [Contextual movie](../../../index.html#story/coercion-and-atlantic-crossings)
- [ ] Forced Indigenous relocations · [Independent movie](../../../index.html#topic/forced-relocations)
- [ ] Haudenosaunee history and lacrosse · [Independent movie](../../../index.html#topic/haudenosaunee)
- [ ] Hawaiʻi in a connected Pacific · [Contextual movie](../../../index.html#story/hawaii-connections)
- [ ] Hawaiʻi: the queen, overthrow and statehood · [Independent movie](../../../index.html#topic/hawaii-statehood)
- [ ] Horses across the Americas · [Independent movie](../../../index.html#topic/horses)
- [ ] Iroquoian languages · [Independent movie](../../../index.html#topic/iroquoian-languages)
- [ ] Islands exchanging with islands · [Contextual movie](../../../index.html#story/pacific-exchange)
- [ ] Languages: roots, movement and contact · [Independent movie](../../../index.html#topic/languages)
- [ ] Maize: a crop changes worlds · [Independent movie](../../../index.html#topic/maize)
- [ ] Maya languages · [Independent movie](../../../index.html#topic/maya-languages)
- [ ] Missionaries and the communities around them · [Independent movie](../../../index.html#topic/missionaries)
- [ ] Obsidian exchange across land and sea · [Independent movie](../../../index.html#topic/obsidian)
- [ ] Peoples of the North · [Contextual movie](../../../index.html#story/peoples-of-the-north)
- [ ] Places people built · [Contextual movie](../../../index.html#story/built-places)
- [ ] Ports, crossings, and colonial systems · [Contextual movie](../../../index.html#story/connected-oceans)
- [ ] Pottery: making, cooking and connections · [Independent movie](../../../index.html#topic/pottery)
- [ ] Quechuan and Aymaran histories · [Independent movie](../../../index.html#topic/andean-languages)
- [ ] Reading early American evidence · [Contextual movie](../../../index.html#story/early-american-evidence)
- [ ] Russian and other Pacific-coast fur trades · [Independent movie](../../../index.html#topic/pacific-fur-trades)
- [ ] Spanish silver, gold and treasure fleets · [Independent movie](../../../index.html#topic/spanish-treasure)
- [ ] Sweet potatoes across the Pacific · [Independent movie](../../../index.html#topic/sweet-potatoes)
- [ ] Territorial purchases and the people already there · [Independent movie](../../../index.html#topic/territorial-purchases)
- [ ] The Caribbean and forced African migration · [Independent movie](../../../index.html#topic/caribbean-enslavement)
- [ ] Trade networks: materials moving across the world · [Independent movie](../../../index.html#topic/trade)
