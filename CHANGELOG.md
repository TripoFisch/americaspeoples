# Changelog

Release notes, newest first. These paragraphs were moved here from the README, where they had accumulated release by release; their counts describe the catalogue at the time of each release, not necessarily today. Detailed per-release verification is in [docs/release-verification-history.md](docs/release-verification-history.md).

## 0.50.0 — December 30, 2026

The Athens Deep Dive adds two views of the Acropolis, nine camera positions, five field photographs and three Commons images. Seven close-ups link to research. The atlas build also includes its favicon.

## 0.49.0 — December 30, 2026

- Explore Hovenweep from Cajon to Goodman Point in a continuous terrain model with seven group links, local elevation data and interpretive architecture.
- Open credited, zoomable photographs from the Angkor Wat, Machu Picchu Hovenweep, Mesa Verde and Tulum viewers. Each detail pairs a building with published research.

## 0.48.0 — December 30, 2026

Machu Picchu now opens a 3D interpretation of the ridge from six landmarks on the guide map. Fourteen views connect the terraces, temples and eastern compounds. Photo credits and source notes distinguish estimated forms from the mapped plan and modern relief.

## 0.47.0 — December 30, 2026

Global Explore searches include mapped events that the unfiltered world overview hides. Switching from free playback to a guided story restores the focus caption.

The **Angkor Wat Deep Dive** now pairs an interactive precinct map with a self-hosted 3D study. Select a mapped building or use 33 camera views to follow the approach from the moat to the five sanctuary towers. The model covers 25 mapped footprints, including later Buddhist monuments. Source notes distinguish mapped positions from estimated elevations and architectural details. The model loads on request and the guide retains a photograph and source links for readers without 3D support.

## 0.46.2 — December 28, 2026

Enables first-party, cookie-free **Umami** analytics across **The Spread of Peoples (`americaspeoples.11mosswood.us`)** and **`tripofisch.com/spread-of-peoples/`** with SPA route tracking and active reading-time measurement:

- **SPA pageviews & active time (`src/analytics.ts`, `src/bootstrap.ts`, `index.html`):** Wires Umami (`data-auto-track="false"`, `data-performance="true"`, `data-do-not-track="true"`) to report clean hash routes (stripping `#explore?q=...` query strings so search terms are never sent in URLs) and `engaged_time` events (`page`, `seconds`, `bucket`) whenever visitors leave a route/tab after ≥ 5s of visible reading time.
- **Static guides, docs & World Hub (`scripts/site-guide-build.ts`, `scripts/build.ts`, `src/world-website.ts`):** Adds `sites/guide-analytics.js` and Umami beacon tags to all indexable guides, species profiles, the source register, Markdown-rendered docs (preserving CSP), and `tripofisch.com/spread-of-peoples/` pages (leaving `noindex` `sites/reports/*.html` notices minimal).
- **Tests (`tests/analytics.test.ts`, `tests/history-release.artifact.ts`, `scripts/static-server.mjs`):** Adds unit and built-artifact checks plus a local `/u/script.js` test stub so offline browser tests stay free of 404s and outbound requests.

## 0.46.1 — December 28, 2026

Aligns **The Spread of Peoples / Americas Peoples** (`https://americaspeoples.11mosswood.us/` and `https://tripofisch.com/spread-of-peoples/`) with `tripofisch.com`'s SEO, Content Signals, sitemap, `llms.txt`, social metadata, and Schema.org JSON-LD setup:

- **Shared SEO & crawlability module (`scripts/seo.ts`, `scripts/build.ts`):** Generates `robots.txt` (`Content-Signal: search=yes, ai-input=yes, ai-train=yes`, `Allow: /`, `Disallow: /api/`, `Sitemap:`), a 327-URL `sitemap.xml` (excluding `evidence-appendix.html`, `sites/reports/`, and `docs/intake/`), and a dynamic `llms.txt` index with live counts, regional stats, studies, guides, all 28 hominin species profiles, docs, and static JSON endpoints, plus `spread-of-peoples/{sitemap.xml,llms.txt}`.
- **Structured metadata across all pages (`index.html`, `scripts/site-guide-build.ts`, `scripts/source-attribution-build.ts`, `scripts/world-guide-build.ts`, `scripts/human-family-tree.ts`, `src/world-website.ts`):** Adds canonical URLs, `meta description`, `robots` (`max-image-preview:large,max-snippet:-1,max-video-preview:-1`), Open Graph / Twitter cards, `llms.txt` alternate links, and Schema.org JSON-LD across the app entry page, all regional/world/species guides, the source register, docs, and the `tripofisch.com/spread-of-peoples/` hub (marking thin `sites/reports/*.html` notices `noindex,follow`).
- **Server MIME types & tests (`server/app.py`, `scripts/static-server.mjs`, `tests/seo-alignment.test.ts`, `tests/history-release.artifact.ts`):** Explicitly registers `.xml` and `.txt` MIME types, adds SEO unit and built-artifact verification tests, and aligns stale UI-copy assertions in `tests/world.browser.mjs` and `tests/world-guides.browser.mjs` (`Flat map` toggle label and `finds` banner text).

## 0.45.0 — December 25, 2026

Adds a dedicated **Tulum (Zama)** place guide (`sites/tulum.html`) and post-deploy retention automation (`scripts/deploy.py --prune`):

- **Dedicated Tulum (Zama) place guide (`sites/tulum.html`, `data/site-guides.json`, `data/site-guide-content.json`, `data/guide-enrichment.json`, `data/guide-connections.json`):** Gives Tulum its own standalone guide under Maya Centers with primary-sourced Postclassic chronology (INAH, S.K. Lothrop 1924), coastal canoe-trade and freshwater-karst context, and all three interactive 3D models (`As It Is (2026)` ↔ `Reconstructed (~1450 CE)` + aerial photogrammetry close-up), surfaced directly in `#dives/places` and the `3D models` filter.
- **Deploy retention automation (`scripts/deploy.py`):** Adds `--prune` (verifying public HTTPS `/api/health` matches the newly deployed version before invoking `release_retention.py --apply` on CT 703) and prints a manual retention reminder when omitted.

## 0.44.0 — December 25, 2026

Publishes the December 11 guide expansion and playback streamlining together with site-wide audit fixes and 3D discoverability improvements:

- **New comparative & regional Deep Dives:** Publishes early stone toolmaking & watercraft (`world-early-technology.html`, `world-early-watercraft.html`), global farming & crop domestication (`world-farming-origins.html`, `world-maize-four-corners.html`), animal domestication (`world-animal-domestication.html`), Alexandria, Babylonia, Greek infrastructure, and reciprocal cross-guide connections, alongside streamlined playback and publishing.
- **3D model discoverability (`src/deep-dives.ts`, `src/deep-dives.css`):** Adds an **Interactive 3D** badge to Deep Dive cards with bundled 3D surveys (Hovenweep Castle, Hovenweep, Mesa Verde, Tulum / Maya Centers) and a 1-click **3D models** filter chip plus `"3d"` search matching in `#dives`.
- **Zero-404 polish (`index.html`, `scripts/site-guide-build.ts`, `scripts/site-map-opening.ts`):** Fixes the broken relative link to `guide-media/faahia-excavation-plan.jpg` in `sites/central-east-polynesia.html` (0 broken local links across all 309 generated HTML files) and adds an inline SVG atlas favicon across the app and all static guides to eliminate `/favicon.ico` 404 console errors.

## 0.43.138 — December 8, 2026

Reviews ten Deep Dives from the Ethiopian and Eritrean Highlands to the Faroe Islands. Adds site navigation, archaeology and source comparisons, revised maps and credited images. Aligns the Iyonda-Centre location with its excavation report.

## 0.43.137 — December 8, 2026

Opens the Rosetta Stone with direct navigation to each of the three scripts and links to the translated registers and the original 1822 letter.

## 0.43.136 — December 8, 2026

Highlights the Congo and Lualaba on the opening map, adds the major rapids and the Iyonda-Centre finds, and shows a NASA photograph of Malebo Pool.

## 0.43.135 — December 8, 2026

Compares four expansion hypotheses in the opening figure and locates the archaeological evidence separately.

## 0.43.134 — December 8, 2026

Opens the Lucy guide with a navigable cast of the surviving bones and explains the evidence for walking, climbing and footprint comparisons.

## 0.43.133 — December 8, 2026

Adds an interactive February and August wind chart, a map of separate ports and the Belitung wreck, and cargo photographs.

## 0.43.132 — December 8, 2026

Maps fourteen places in the Rihla, explains the disputed China and Mali identifications and clarifies the published Downloads link.

## 0.43.131 — December 8, 2026

Leads with the papyrus of Heqanakht and makes the Egyptian scripts and archives easier to compare.

## 0.43.130 — December 8, 2026

Clarifies the dates of early art, corrects site locations and adds the original Jebel Misma engraving survey.

## 0.43.129 — December 8, 2026

Separates fossil localities, updates the Taung age discussion and opens the specimen table on demand.

## 0.43.128 — December 8, 2026

Adds a public index to the ten oldest tool and tool-mark guides from the early activity page.

## 0.43.127 — December 8, 2026

Moves the dated voyage directory directly below the regional map and adds an original voyage illustration.

## 0.43.126 — December 8, 2026

Maps the historic mosques of Timbuktu and the separate excavation sites at Gao, adds an Askia compound photograph and explains the debate over Tadmakka gold blanks.

## 0.43.125 — December 8, 2026

Maps fourteen Nile sites, links to original excavation plans and distinguishes proposed waterways from written evidence at Giza.

## 0.43.124 — December 8, 2026

Adds a clickable Hajj route diagram and a nineteenth-century photograph of Mecca. Separates the ritual stops and the historic routes to the Hijaz.

## 0.43.123 — December 8, 2026

Adds a navigable OMO 79 field section, a Lower Omo site map and new research on quartz transport.

## 0.43.122 — December 8, 2026

Maps the Ethiopian highland sites separately from Harar and Harlaa and adds detailed heritage plans and photographs.

## 0.43.121 — December 8, 2026

Adds the published Laetoli trackway map with links to Sites G, S and A, plus an original field photograph and clearer dating and species discussion.

## 0.43.120 — December 8, 2026

Maps nine distinct Swahili sites and adds the original Mida Creek field survey and a photograph of Songo Mnara.

## 0.43.119 — December 8, 2026

Reviews Hadar, Djenné and the cities of Kush. Adds original field maps, local photographs and revised archaeological chronologies.

## 0.43.116 — December 8, 2026

Reviews Aksum, Carthage and Great Zimbabwe. Adds clear site maps, photographs and the original Great Zimbabwe survey figures, and revises the evidence for chronology and exchange.

## 0.43.113 — December 8, 2026

Reviews Gunditjmara histories, Lapita communities and First Nations creation stories in Australia. Adds navigable opening maps and the original Tonga dating study map.

## 0.43.110 — December 8, 2026

Reviews Aboriginal Australian exchange, Island Melanesia and Lapita, and Yap rai. Adds the original Mithaka and Teouma study maps and a navigable Yap and Palau relief.

## 0.43.107 — December 8, 2026

Reviews eastern Polynesian voyages and Australian frontier histories. Separates dated quarry, village and exchange evidence in Polynesia and links individual frontier events to First Nations histories, archives and memorials.

## 0.43.105 — December 8, 2026

Adds the published Faʻahia excavation plan and linked map for the Society, Cook and Marquesas guide. Distinguishes early Wallacean tools, fossils, art and crossings, and adds the December 2026 research at Elivavan.

## 0.43.103 — December 8, 2026

Reviews Palau, Pleistocene Australia and Rapa Nui. Adds clear place maps, distinguishes competing dates at Madjedbebe and Cuddie Springs, and publishes the 1888 Rapa Nui proclamation beside the history of the agreement.

## 0.43.100 — December 8, 2026

Reviews four Pacific guides. Adds the field plan of Nan Madol, the first crossings and later sea trade of New Guinea, the archival Rabaul waterfront photograph, and a clickable comparison of four Pacific monumental landscapes.

## 0.43.96 — December 8, 2026

Reviews eight Deep Dives, with new opening maps or timelines for Budj Bim, Fiji, Tonga and Sāmoa, Hawaiʻi, Kuk, Lutruwita and Micronesia. The guides include original archaeological maps, dated evidence, and credited photographs.

## 0.43.88 — December 8, 2026

Adds a four-place opening map for Aotearoa and updates the Waihemo chronology in the guide, atlas and movie.

## 0.43.87 — December 8, 2026

Separates the Wairau and Waihemo excavations, adds the 2026 chronology and leads with Moriori sources and verified landscape photographs.

## 0.43.86 — December 8, 2026

Adds an eight-place opening map and clearer access to the published site plans for the Solomon Islands and Vanuatu.

## 0.43.85 — December 8, 2026

Updates North American and Mesoamerican origin accounts with publicly shared editions, community sources and precise regional map labels.

## 0.43.84 — December 8, 2026

Rewrites the South American origin stories with six named versions, source-led chapters and clear regional map labels.

## 0.43.83 — December 8, 2026

Adds the original Moquegua survey map, Cerro Mejía house plan and tighter chapters on the Wari enclave.

## 0.43.82 — December 8, 2026

Opens Huacas de Moche with the published excavation plan and a field photograph, and tightens the dated evidence and temple chronology.

## 0.43.81 — December 8, 2026

Opens the Maya cultures guide with a dated visual, a city map link and shorter chapters on archaeology, writing and living traditions.

## 0.43.80 — December 8, 2026

Adds Aïn Boucherit’s two dated layers, bone photographs, field map and clear account of the evidence.

## 0.43.79 — December 8, 2026

Adds Longgupo’s limestone-cave setting, fossil ages, artifact debate, and regional study map.

## 0.43.78 — December 8, 2026

Adds Bouri’s Hata section, the marked-bone debate, a licensed fossil photograph and the original field map.

## 0.43.77 — December 8, 2026

Maps Gona’s two excavation areas at local scale and compares methods, dates and artifact illustrations.

## 0.43.76 — December 8, 2026

Adds Bokol Dora’s excavation context, the published dating debate and the distinct locality of the early Homo jaw.

## 0.43.75 — December 8, 2026

Adds a Masol guide with a terrain locator, links to the original specimen images and the published disagreement.

## 0.43.74 — December 8, 2026

Adds Namorotukunan’s three excavation walls, age models and evidence for repeated selection of toolstone.

## 0.43.73 — December 8, 2026

Expands Nyayanga with the stone-source study, published drainage map and evidence from tools, bones and molars.

## 0.43.72 — December 8, 2026

Expands Lomekwi 3 with the published stratigraphic dispute, three find contexts and links to the excavation photographs.

## 0.43.71 — December 8, 2026

Adds a dedicated Dikika guide, with a site locator, fossil photograph, chronological evidence and the competing interpretations of the bone marks.

## 0.43.70 — December 8, 2026

Adds a Chaco-to-San Juan opening map linked to the detailed road surveys and updates the Deep Dives queue.

## 0.43.69 — December 8, 2026

Links the High Andes opening map to the mountain comparison and adds newer Llullaillaco and El Plomo evidence.

## 0.43.68 — December 8, 2026

Adds a linked map of Magellan, Beagle Channel and Cape Horn, with clearer navigation to the historical charts and seasonal data.

## 0.43.67 — December 8, 2026

Adds direct opening navigation to the North American rock art specimens and corrects the sites, dating methods and source links for its 22 markers.

## 0.43.66 — December 8, 2026

Adds a Northwest Passage voyage diagram and tightens the chapters on Inuit knowledge, Arctic expeditions and sea-ice records.

## 0.43.65 — December 8, 2026

Shortens the early Americas exchange guide, connects its opening map to Explore, and revises the material sourcing claims.

## 0.43.64 — December 8, 2026

Adds a linked Windward Islands map and corrects the Pearls radiocarbon record to the published modeled range for the shell.

## 0.43.63 — December 8, 2026

Adds linked opening maps for El Salvador and Nicaragua and presents the source disagreements over eruption dates alongside the excavated evidence.

## 0.43.62 — December 8, 2026

Adds a linked diagram of two Upano road corridors and clarifies the settlement chronology and Lake Cormorán evidence.

## 0.43.61 — December 8, 2026

Adds a linked plan of Tiwanaku’s monuments and house compounds and rewrites its construction and settlement chronology.

## 0.43.60 — December 8, 2026

Adds a Tierradentro ridge map and chamber cutaway, and includes the study dating red paint from Segovia tomb 30.

## 0.43.59 — December 8, 2026

Adds a linked Sand Canyon Pueblo plan and revises the evidence for the enclosing wall, public buildings and village’s last years.

## 0.43.58 — December 8, 2026

Adds a map of Las Mesitas and Lavapatas, with revised chapters on burial mounds, households and the carved streambed.

## 0.43.57 — December 8, 2026

Adds a linked plan of Salmon Pueblo’s roomblocks and kivas, with revised chapters on the room conversions and the 1263 Great Kiva roof.

## 0.43.56 — December 8, 2026

Adds ten linked places along the St. Lawrence and tightens the chapters on Iroquoian communities, diplomacy and continuing homelands.

## 0.43.55 — December 8, 2026

Adds a linked map of Canadian prairie sites and clarifies the evidence for local cultivation, Métis settlements and treaty negotiations.

## 0.43.54 — December 8, 2026

Adds a linked Atlantic to Beagle Channel map and clarifies dated coastal evidence, the Dawson Island lease and continuing Indigenous communities.

## 0.43.53 — December 8, 2026

Adds a linked plaza and waterworks plan for Paquimé and rewrites the guide around published building, macaw and burial evidence.

## 0.43.52 — December 8, 2026

Adds nine linked places on the Pacific coast and Fraser River and clarifies the Keatley Creek chronology and Fort Langley’s construction phases.

## 0.43.51 — December 8, 2026

Adds an opening map of the Yukon and Mackenzie with clearer accounts of Bluefish Caves, the Klondike and Treaty 11.

## 0.43.50 — December 8, 2026

Adds a northern Idaho map with six linked gathering, mission and treaty-era places, with source-checked dates.

## 0.43.49 — December 8, 2026

Adds a linked Great Plaza plan and replaces editorial notes with concise accounts of the Danzantes, Building J and Tomb 7 debates.

## 0.43.48 — December 8, 2026

Adds a five-place map of northwestern Nevada with tighter evidence for the Lovelock decoys and the histories of both schools.

## 0.43.47 — December 8, 2026

Adds a plan of Lowry Pueblo with links to the Great House, Kiva B and Great Kiva, and clarifies differences between published structural counts.

## 0.43.46 — December 8, 2026

Adds four linked Leeward Islands landmarks and corrects the early Upper Blakes chronology against the excavation report.

## 0.43.45 — December 8, 2026

Adds a linked schematic of the L’Anse aux Meadows terrace, documents the tree-ring dates, and tightens the Greenland and Iceland chapters.

## 0.43.44 — December 8, 2026

Adds linked town, treaty and pottery school locations to the Virginia Tidewater opening and brings Patawomeck and Pamunkey accounts into the chapters.

## 0.43.43 — December 8, 2026

Adds an opening map with ten linked places in Costa Rica and Panama and tightens the chapters on burial, building and exchange.

## 0.43.42 — December 8, 2026

Moves the historic Iliuliuk harbor chart to the opening, adds linked landmarks, and documents both accounts of the early church dates.

## 0.43.41 — December 8, 2026

Adds a Great Lakes opening map with linked waterways, village sites and treaty chapters, and updates the Jean-Baptiste Lainé chronology.

## 0.43.40 — December 8, 2026

Adds a Four Corners map of local guides and regional chapters with updated evidence for continuing homelands.

## 0.43.39 — December 8, 2026

Maps western Montana’s passes and river valleys and distinguishes trade, treaty and rock-art evidence.

## 0.43.38 — December 8, 2026

Adds a Copan plan from the Great Plaza to Temple 16 and clarifies the two Stairway dedications and settlement debate.

## 0.43.37 — December 8, 2026

Maps five Venezuelan places from the Barinas llanos and middle Orinoco to the Caribbean and revises the source summaries.

## 0.43.36 — December 8, 2026

Maps the Great Sage Plain, Dolores and Sand Canyon pueblos near Cortez and clarifies the tree-ring and pottery evidence.

## 0.43.35 — December 8, 2026

Adds a Chavin plaza and gallery map and clarifies the competing architectural, ceramic and deposit dates.

## 0.43.34 — December 8, 2026

Adds a plan linking ten Chan Chan compounds to their chapters and presents differing estimates of the early and middle phases.

## 0.43.33 — December 8, 2026

Adds a close map of Nikolski Bay and tightens the history of Ananiuliak, the Chaluka houses and St. Nicholas Church.

## 0.43.32 — December 8, 2026

Adds a Castle Rock and Sand Canyon opening map and clarifies the tree-ring evidence for construction and the village’s ending.

## 0.43.31 — December 8, 2026

Brings the published Casarabe causeway maps to the opening and updates the farming and chronology chapters.

## 0.43.30 — December 8, 2026

Maps twelve Canadian Shield places and tightens its accounts of camps, trade, treaties and displacement.

## 0.43.29 — December 8, 2026

Adds an opening map linking the Canada overview to all eight regional guides and tightens the summaries.

## 0.43.28 — December 8, 2026

Adds an opening plan of Calakmul and clarifies the chronology of its stelae, murals and later building phases.

## 0.43.27 — December 8, 2026

Maps four Caddo and colonial places along the Red River and clarifies their dates.

## 0.43.26 — December 8, 2026

Maps six places across Baja and northern Mexico and clarifies burial, terrace, settlement and mission dates.

## 0.43.25 — December 8, 2026

Adds an Atlantic Canada opening map with chapter links and clarifies the evidence for coastal settlement, treaty diplomacy and forced removal.

## 0.43.24 — December 8, 2026

Adds a map from the Maranhão wetlands to the Santa Catarina lagoons and tightens Atlantic Brazil’s archaeological chapters.

## 0.43.23 — December 8, 2026

Adds an opening map for Arctic Canada and tightens the histories of local settlement, hunting, whaling and Canadian institutions.

## 0.43.22 — December 8, 2026

Moves the Amaknak Bridge house diagram to the opening and clarifies the rebuilding sequence, hearths and dates.

## 0.43.21 — December 8, 2026

Adds an opening map of the Aleutian and Pribilof Islands and tightens the history of maritime work, village life and forced labor.

## 0.43.20 — December 8, 2026

Leads with the Avenue of the Dead schematic and clarifies the separate construction, burning and reuse dates at Teotihuacan.

## 0.43.19 — December 8, 2026

Adds a four-city Maya map that reaches Copán and clarifies the chronology and evidence at each city.

## 0.43.18 — December 8, 2026

Adds a linked canyon map, easier access to measured plans and 3D views, and clearer evidence for the Hovenweep Castle guide.

## 0.43.17 — December 8, 2026

Brings the measured Pueblo Bonito plan to the opening, with links to the courts, Room 33 and Chaco’s road surveys.

## 0.43.16 — December 8, 2026

Adds a linked map of Aztec Ruins, Park Service construction plans, and clearer explanations of the site’s building dates.

## 0.43.15 — December 8, 2026

Adds a linked coast-to-valley map and clearer construction and occupation dates to the Caral and Supe Valley guide.

## 0.43.14 — December 8, 2026

Moves the Qhapaq Ñan corridor map to the top of the Inca civilization guide and tightens the chapters on roads, languages, and imperial history.

## 0.43.13 — December 8, 2026

Adds an opening locator for all eight Hopewell World Heritage earthworks and clearer chapters on site chronology and Indigenous interpretation.

## 0.43.12 — December 8, 2026

Adds a linked earthworks plan and clearer chapters on settlement, construction dates, and trade at Poverty Point.

## 0.43.11 — December 8, 2026

Adds a linked timeline for Mississippian mound centers and clearer chapters on regional histories and earthworks.

## 0.43.10 — December 8, 2026

Adds a clickable opening map and clearer chapters on architecture, water and dating at Machu Picchu.

## 0.43.9 — December 8, 2026

Adds a clickable opening map, direct visitor and lidar map links, and shorter source-checked chapters to Cahokia.

## 0.43.8 — December 8, 2026

Adds clickable opening maps and shorter, source-checked chapters to Canyons of the Ancients and Canyon de Chelly.

## 0.43.7 — December 7, 2026

Adds clickable opening maps and clearer links to detailed terrain and National Park Service maps at Mesa Verde and Hovenweep.

## 0.43.6 — December 7, 2026

Rewrites and source-checks fossil catalogue summaries, with clearer evidence labels and dated alternatives where researchers disagree.

## 0.43.5 — December 7, 2026

- Makes the Chacoan road surveys easy to reach and compare, with clearer keys and a separate schematic.
- Adds illustrated openings and section navigation to Deep Dives and site guides.
- Removes duplicated and misplaced prose, clarifies fossil catalogue coverage, and improves dated Explore links.

## 0.43.4 — December 7, 2026

Revalidates the Spread of Peoples landing page data so returning visitors see updated evidence labels on a normal visit.

## 0.43.3 — December 7, 2026

- Adds a compact region picker for phone screens.
- Labels Graecopithecus as a contested hominin candidate on the European card and the opening world movie frame.
- Adds regional and dated Explore starting points, with date and map position carried over from the world movie.
- Replaces the Tulum model previews with credited coastal and aerial photographs of Tulum.

## 0.43.2 — December 7, 2026

Uses the same published Chiquihuite Cave locator in the world catalogue and the canonical evidence record.

## 0.43.1 — December 7, 2026

- Updates the Chiquihuite Cave record and world map to use the published cave locality.
- Adds Spread to the world movie, with soft lineage patches, sourced dispersal paths and an evidence view at the same date.
- Publishes the versioned self-host package and workbooks with checksums.

## 0.43.0 — December 5, 2026

Adds three interactive 3D models for **Tulum (Zama)** on the Maya Centers guide (`sites/maya-centers.html`) with live **As It IS ↔ ~1450 CE** switching and seaward/plaza `Fly to` viewpoints:

- **Tulum (Zama) Walled Coastal Precinct — As It IS ↔ Reconstructed (~1450 CE) (`data/site-3d-models.json`, `data/site-3d/`):** Bundles 1:1 metric Yucatán karst sea cliffs, sandy cove, turquoise Caribbean Sea, Great Wall, and monument footprints derived from OpenStreetMap (`ODbL 1.0`) and Lothrop (1924) / INAH architectural plans, paired in a single live camera-preserving switcher between **As It Is (2026)** (`2.56 MB`) and **Reconstructed (~1450 CE)** (`2.69 MB`, restoring cream-white lime stucco, cinnabar-red & Maya-blue friezes, thatched roofs, El Castillo's seaward beacon fires, and coastal trading canoes) with 7 anchored monuments (`El Castillo & Beach Cove`, `Temple of the Frescoes`, `House of the Columns`, `The Palace`, `Temple of the Wind`, `Casa de Chultún`, `House of the Cenote`).
- **Tulum Aerial Photogrammetry Close-Up (`sites/maya-centers.html`):** Adds a dedicated close-up card for GSXNet’s leveled aerial photogrammetry survey (`2.76 MB`, 67k tris, 2048px JPEG, `CC BY-NC 4.0`).

## 0.42.0 — December 5, 2026

Adds four interactive 3D models for **Mesa Verde National Park** (`sites/mesa-verde.html`) with live **As It IS ↔ ~1260 CE** switching and alcove-facing `Fly to` viewpoints:

- **Chapin Mesa Canyons — As It IS ↔ Reconstructed (~1260 CE) (`data/site-3d-models.json`, `data/site-3d/`):** Bundles 100% Public Domain 1:1 metric USGS 3DEP LiDAR of Cliff, Fewkes & Soda Canyons (`CO_Southwest_NRCS_2018_D18`, `230 m` canyon relief) with carved sandstone alcoves and seven anchored complexes (`Cliff Palace`, `Balcony House`, `Sun Temple`, `Oak Tree House`, `Fire Temple`, `New Fire House`, `Sun Point Pueblo`), paired in a single live camera-preserving switcher between **As It Is (2018)** (`5.94 MB`) and **Reconstructed (~1260 CE)** (`6.57 MB`).
- **Close-up textured photogrammetry (`sites/mesa-verde.html`):** Adds dedicated close-up 3D cards for **Cliff Palace** (`4.54 MB`, 130k tris, 4×1536px JPEGs, Sara Carena `CC BY-NC 4.0`) and **Balcony House** (`1.85 MB`, 33k tris, 2048px JPEG, John Toeppen `CC BY-SA 4.0`).
- **Per-structure alcove camera presets (`scripts/site-3d-build.ts`, `src/site-3d-viewer.ts`):** Extends `Fly to` annotations with optional directional camera viewpoints so selecting Cliff Palace or Balcony House looks directly across the canyon into the cliff alcove.

## 0.41.0 — December 5, 2026

Adds full Hovenweep Square Tower Group **As It IS**, **Reconstructed (~1277 CE)**, and **Hovenweep Castle Ground Photogrammetry** 3D models with live camera-preserving layer switching:

- **Three new Hovenweep 3D models (`data/site-3d-models.json`, `data/site-3d/`):** Bundles **Square Tower Group — As It IS** (2 m USGS 3DEP classified LiDAR + John Toeppen CC BY 4.0 Hovenweep Castle photogrammetry + HABS UT-132 standing ruins, `7.77 MB`), **Square Tower Group — Survey-Derived Reconstruction (~1277 CE)** (aligned 1:1 UTM 12N reconstruction adding upper stories, viga/latilla timber roofs, kiva roofs, and T-shaped doorways in distinct earthen plaster, `8.17 MB`), and **Hovenweep Castle — Ground Photogrammetry Close-Up** (John Toeppen CC BY 4.0, 136k tris, 2048px texture, `7.36 MB`).
- **Live camera-preserving layer switcher & Fly-to navigation (`scripts/site-3d-build.ts`, `src/site-3d-viewer.ts`):** Pairs `As It Is (2020)`, `Reconstructed (~1277 CE)`, and `Bare-earth LiDAR` inside a single Square Tower Group viewer so visitors can toggle eras in place from the exact same camera angle and snap directly to any of the eight documented structures (`Fly to`).
- **PBR/photogrammetry rendering fidelity (`src/site-3d-viewer.ts`):** Adds double-sided normal shading (`gl_FrontFacing`), proper linear-to-sRGB conversion for glTF PBR materials and float vertex colors, default `[1, 1, 1, 1]` base color for textured meshes, automatic redraw when embedded textures finish decoding, and closer minimum zoom (`span × 0.012`) for wall-level inspection.

## 0.40.0 — December 5, 2026

Upgrades interactive map zoom depth and adds live public topographic & shaded-relief terrain tiles across every regional and world map:

- **Public topographic & shaded-relief tile layer (`src/topo-tiles.ts`, `src/map.ts`, `src/world-page.ts`):** Zooming in past continental scale seamlessly streams high-resolution public terrain tiles aligned to the existing equirectangular maps—combining **USGS National Map `USGSTopo` & 3DEP Shaded Relief** (Public Domain, up to `z=15` in the US/Alaska/Hawaiʻi), **OpenTopoMap** (`CC BY-SA 3.0`, worldwide contour/relief up to `z=15`), and **Esri World Shaded Relief** (pure road-free terrain hillshade up to `z=13`)—with a 1-click **Topo | Relief | Offline** terrain switcher in the map controls and live attribution updates.
- **Deeper, smoother zoom across all maps (`src/map.ts`, `src/world-page.ts`):** Raises zoom depth on `#origins`, Africa, Asia, and study movies from `8×` to **`512×`** with pointer-centered wheel zoom and double-click zoom, and increases `+`/`−` button zoom steps to `1.8×` across all interactive maps.
- **CSP alignment (`index.html`, `server/app.py`):** Allows `img-src` from the three public terrain tile hosts (`basemap.nationalmap.gov`, `tile.opentopomap.org`, `server.arcgisonline.com`).
- **3D viewer reliability (`src/site-3d-viewer.ts`, `scripts/site-3d-build.ts`):** Fixes WebGL context-loss `Unknown shader compile error` on reload/retry by mounting a fresh `<canvas>` per load, adds WebGL2→WebGL1 fallback plus an automatic 2D Canvas software-3D fallback when WebGL is blocked/lost, and properly hides `.site-3d-toolbar` when unloaded.

## 0.39.0 — December 5, 2026

Cleans up the front-page navigation, Origin Stories explorer, Branching Human Family Tree, guide map pop-ups, and global parity across all five world regions:

- **Front page (`src/world-page.ts`, `src/world-page.css`, `scripts/world-build.ts`, `src/world-website.ts`):** Moves the five regional atlas tiles to flank a more compact globe (Americas and Australia & Pacific on the left; Europe & Mediterranean, Africa & Middle East, and Asia on the right), rewrites regional descriptions and earliest-mapped-evidence summaries in plain English, and adds a compact 4-card Deep Dives, Human Origins & Stories strip directly below the globe so *Where the data came from* slides cleanly upward.
- **Origin Stories (`src/origin-stories-globe.ts`, `src/deep-dives.ts`, `src/deep-dives.css`):** Adds a compact interactive spinning globe beneath Global & Cross-Regional with approximate regional labels linking to their guides, widens the Deep Dives index to 4-column Foundations and a single 5-column horizontal regional row to eliminate vertical sprawl.
- **Branching Human Family Tree & 28 Species Subpages (`scripts/human-family-tree.ts`, `data/species-media.json`, `sites/species/*.html`):** Adds a time-scaled evolutionary tree SVG on `sites/world-human-family.html` distinguishing fossil-supported splits, DNA-resolved splits, unresolved ancestry gaps (`?`), and ancient DNA interbreeding arcs; generates 28 dedicated species subpages with 20 verified CC/Public Domain specimen photographs, locality maps, knowledge gaps, and `?taxon=` / `?site=` deep links into `#origins`.
- **Standardized map-dot pop-ups (`sites/guide-map-viewer.js`, `src/guide-map-viewer.ts`, `scripts/world-guide-build.ts`):** Clicking numbered dots on world guide and species maps now opens an in-map quick-info pop-up (with Prev/Next stepping, Escape close, and new-window deep links) instead of jumping down the page, while collapsing long tile lists into an expandable drawer.
- **Global parity on `#origins` (`data/world/americas-pacific-parity.json`, `src/world-model.ts`, `scripts/world-build.ts`, `src/main.ts`):** Brings 659 vetted Americas records (including Pre-Clovis, Blackwater Draw Clovis Type Site, Anzick-1, La Prele, Colby, White Sands, Bluefish Caves, Monte Verde II, and major Holocene/historical sites), 351 Australia & Pacific records, and 5 Americas peopling dispersal waves into `world-catalogue.json` with `canonicalRecordId` deduplication, and removes Americas-only default return-route assumptions.

## 0.38.0 — November 28, 2026

Completes the full 18-swatch **Electric Eel** color palette rollout across all UI surfaces, topic movies, climate charts, site guides, and landing pages while keeping cartographic symbol contrast and layout intact:

- **Complete palette tokens (`src/tokens.css`):** adds Dolphin 600 (`--slate-700: #354047`), Cadmium Signal Core (`--ember-600: #d4501e`), and Tertiary teal (`--teal-400: #84bec4`) alongside the existing Polar Cathode, Obsidian Chassis, Dolphin 100–500, Focus green, and Cadmium Signal tokens.
- **Unmigrated views & shared chrome (`src/topic-dives.css`, `src/atlas-context.css`, `src/atlas-ui.css`, `src/styles.css`, `src/world-page.css`, `src/europe-page.css`, `src/deep-dives.css`, `src/physical-page.css`):** migrates Topic Movies, expeditions/voyage/local-phase panels, world globe SVG selectors (`.world-ocean`, `.world-land`), map controls, tooltips, and human-family views to Electric Eel tokens while preserving verified cartographic contrast colors.
- **Charts, guides, maps & landing pages (`src/physical-charts.ts`, `src/physical-proxies.ts`, `src/world-model.ts`, `src/world-page.ts`, `src/map.ts`, `src/world-website.ts`, `src/road-map.ts`, `src/site-overview-map.ts`, `src/guide-map-viewer.ts`, `scripts/`):** aligns paleoclimate/proxy SVGs, world/explore globe sea gradients, schematic road/site-overview maps, site guides (`sites/guide.css`), village plans, writing/rock-art collections, generated docs/appendix pages, and the TripoFisch landing page to the Electric Eel palette.

## 0.37.0 — November 24, 2026

Introduces **site deep dives with on-demand 3D models**, starting with Hovenweep Castle & Square Tower Group (related to [Issue #1](https://github.com/gavinfischer-keenan/americaspeoples/issues/1)):

- **Hovenweep 3D site deep dive (`sites/hovenweep-castle.html`):** adds a building-level deep dive covering the 1200–1300 CE masonry horizon, the 1277 CE roof-timber cutting date, settlement-level population context, and neighboring Little Ruin Canyon structures alongside `hovenweep-castle.webp` terrain and Library of Congress HABS `UTAH,19-ANET.V,1C-` measured drawings and photographs.
- **Public-domain USGS 3DEP 1 m LiDAR GLB (`data/site-3d/hovenweep-little-ruin-canyon-lidar.glb`):** stitches USGS 1 m DEM tiles `x66y414` + `x67y414` (`749 × 519 m`) into a 2.10 MB centered metric glTF 2.0 surface (`43,250` vertices, `85,656` triangles) with anchored labels for all eight Square Tower Group points, wired into both `hovenweep-castle.html` and `hovenweep.html`.
- **Zero-dependency, CSP-safe on-demand 3D viewer (`src/site-3d-viewer.ts`):** fetches zero `.glb` bytes until requested, supports WebGL orbit/pan/zoom/keyboard controls, embedded texture decoding via `createImageBitmap`, download cancel/error/retry fallback, unload cleanup, explicit observed-survey vs. reconstruction badges, and provenance/attribution integration (`data/site-3d-models.json`, `scripts/site-3d-build.ts`, `scripts/ingest-3d-model.py`).
- **Bidirectional atlas context preservation (`src/guide-return.ts`, `src/main.ts`):** preserves and restores the active atlas hash, year, story/scene, camera, and selected record when opening and returning from site deep dives, and adds `.glb`/`.gltf` MIME support in `server/app.py` and `scripts/static-server.mjs`.

## 0.36.0 — November 24, 2026

Expands the atlas to **11,564 validated evidence records** and **152 deep-dive guides** across `8,144` world/shared records and `6,726` references (`3,069` Americas, `791` Pacific, `893` Africa, `2,488` Europe, `921` Asia-Pacific):

- **Australia & Pacific deep history:** expands early hominins, Sahul/Wallacea, Pleistocene Australia, Tasmania (Lutruwita), New Guinea Highlands exchange, Lapita/Melanesia obsidian networks, Micronesia stone architectures, Polynesia (Aotearoa, Hawaiʻi, West Polynesia), Australian trade routes, frontier conflicts, and dedicated Pacific/Australian deep-dive guides.
- **Systematic Asia expansion:** adds country-by-country evidence, monsoon and overland trade corridors, and new deep dives spanning China (Great Wall, dynastic capitals & Grand Canal), Russia/Siberia (Paleolithic steppe, siberian river corridors, Rus/Muscovy culture), Mongolia steppe empires, Japan (shogunate/samurai & historic castles), Korea kingdoms/fortresses, the Himalaya Tea-Horse Road, Central Asia oases & steppes, and Southeast Asia maritime spice networks.
- **Pre-100 CE Americas trade:** adds `61` `amtr-*` exchange records, `5` `#topic/trade` chapters (`-7000` through `1 CE`), `12` world trade corridors, and the `world-americas-trade-before-100ce` deep dive across Arctic/Beringia, Pacific Northwest/Plateau, California/Great Basin, Old Copper/Poverty Point/Hopewell, Southwest Archaic/Basketmaker, Olmec & Preclassic Mesoamerica, Andean South America (*Spondylus*, *Theobroma cacao*, obsidian, cinnabar, caravans), and Caribbean Saladoid–Huecoid canoes.
- **Global genetic drift & archaic interbreeding:** expands `world-human-family` to `17` sections, adds `world-global-genetic-drift-divergence` and `world-archaic-interbreeding-introgression`, and maps `24` global `genetics` pins and `10` dispersal/admixture waves covering the serial founder effect, Sahul isolation and dual Denisovan pulses, European three-wave synthesis, Beringian Standstill, Population Y, African ghost hominins, and adaptive archaic alleles.

## 0.35.0 — November 24, 2026

Build, repository, and deployment pipeline cleanup; evidence stays unchanged at 11,370 records.

- **Delta production deploy:** `scripts/deploy.py` and `scripts/deploy_remote_ct703.py` compute a SHA-256 manifest diff against the live container release, hardlink unchanged media/assets on the server cleanly, and upload only changed/added files (`tar.gz`) while keeping rollback releases immutable.
- **Decoupled self-host archive:** routine `npm run build` skips building the 467 MB `selfhost.zip` (moved behind `npm run package:selfhost`), and production web deploys omit the 142 MB legacy static JSON/HTML monolith dumps in favor of the SQLite `/api/export` endpoint.
- **Repository deduplication:** retired the 5.5 MB generated `americas-peoples-researched-import.xlsx` snapshot (keeping the 300 KB contributor template `templates/americas-peoples-import.xlsx` and archiving `scripts/archive/workbook-tables.ts`) and stopped tracking 189 MB of duplicate build-copied media under `sites/`.

## 0.34.0 — November 24, 2026

Adds evidence-backed early trade corridors across Africa, the Middle East, and Europe through 100 CE alongside a more compact map timeline bar. The main archive catalogue remains 11,370 records.

- **Compact map controls:** bottom playback and explore control bars across Americas/Pacific, Global Explore, Europe, Africa/Asia/Origins, and Topic Movies now take roughly 50% less vertical height (`44–62 px` on desktop) while retaining every control in place.
- **Early Afro-Eurasian trade routes (earliest through 100 CE):** adds 16 peer-reviewed schematic trade corridors and 14 archaeological/historical hub anchors to the World/Africa catalogue (`data/world/ancient-trade-africa-mideast-europe.json`, with a gold-dashed legend entry) plus 9 two-endpoint trade routes to the Europe atlas (`data/atlases/europe/ancient-trade-evidence.json`), spanning East African MSA obsidian, Anatolian–Levantine–European Neolithic obsidian, Badakhshan lapis lazuli, Gulf Dilmun–Magan–Meluhha, Egypt–Nubia/Kerma & Punt, Assur–Kanesh caravans, Baltic–Adriatic–Levant Amber Roads, Cornish tin via Nuragic Sardinia, Faynan/Timna copper, Meroitic Nile exchange, Garamantian trans-Saharan oases, West African Niger–Sahel networks, Nabataean/Palmyrene caravans, and Berenike–Myos Hormos Red Sea routes.

## 0.33.0 — November 24, 2026

A maintenance and quality release from a full code and UI review. No evidence records were added or changed; the catalogue remains 11,370 records.

- **Data safety:** saved suggestions that a newer version cannot read are kept under a backup key instead of being overwritten, and saves from other tabs are adopted. Personal file paths were removed from published intake data.
- **Fixes:** routes beneath crowded place markers can be selected again; topic movies no longer grow without bound on portrait tablets; the timeline fits 304-pixel phones; plural labels read correctly; imported overlays cannot inject markup into the map.
- **Consistency:** every timeline player uses one playback engine and the same Play/Pause controls; the colour palette is defined once; all guide pages share one stylesheet; the site title uses one font.
- **Reproducible builds:** the paleoclimate download cache is committed and verified by checksum, so a build from a fresh checkout reproduces the published source credits. The release check (`npm run verify:release`, 66 phases) passes end to end, and CI runs on every pull request.
- **Structure:** story and topic content moved from code into subject-named JSON under `data/stories/` and `data/topics/`; one-off intake scripts are archived.
- **Performance:** bounded screen-space stroke dashes beyond 32× zoom (`--map-dash-scale`) prevent deep-zoom raster stalls on political boundaries and voyage tracks, and bulk import indexes records, cultures, and claims once instead of rescanning per row.

## 0.32.0 and earlier


The world catalogue adds a playable branching human-family framework, a genetics/interbreeding guide, four dated studies (Genghis Khan, Marco Polo, Silk Roads and Hannibal), and 130 new African evidence observations through 15,000 BCE. The focused Africa map retains the calendar cutoff, dated site phases, source access and uncertainty. Shared map navigation keeps settings compact and facts visible. This is a substantially expanded, source-backed first inventory, not an exhaustive census of sites or peoples.

The world overview and shared **Region** menu open Americas, Africa & human origins, Europe & Mediterranean, and Asia & Pacific. All four regions have playable maps with separate clocks and saved camera state. Americas and northern Europe retain their detailed historical players; Africa and Asia & Pacific begin with the sourced human-family framework and linked deep dives. Ordinary map timelines end in **1900 inclusive**; Hawaiʻi statehood alone retains 1959. Later historical records remain in the research archive.

Northern Europe begins with **396 dated entries across 14 regions**, **362 sourced political geometry versions**, and **25 connected canonical voyages**. Trade, roads, railways, settlement observations and warfare have distinct evidence and display rules. The 75 new warfare entries cover Norse raids, battles, sieges and internal conflicts, including opposing Scottish factions. Seventeen population observations support town sizes; interpolation is explicit and limited to comparable observations. These are selected histories with documented gaps, not a complete inventory of every event or boundary.

**Nineteen new deep dives** cover the northern regions, the Picts and the emergence of Alba, Ötzi, other cold-preserved people and Andean summit children. Each has a full-area terrain map; six licensed photographs support the cold-preservation studies. The combined world-guide collection now contains 60 studies. [Northern coverage and next research priorities](docs/northern-europe-next-pass.md).

The preceding world expansion added **40 regional guides and one shared writing guide**, with **87 historical originals paired with published English readings**. The writing collection includes 13 examples from the Americas, from Classic Maya cacao vessels to colonial wills, accounts, and a petition. The three regional voyage guides reuse **251 documented stops across 80 existing itineraries**. [World deep dives and sources](docs/world-deep-dives.md).

The shared movie uses clearer movement and trade paths, quieter overview terrain and expandable groups where places crowd together. During playback, graphics emphasize connections and a few dated changes. Pausing reveals counts and detail while preserving the date, camera and selection. Symbol and arrow size improve readability; they do not encode population or traffic volume.

The previous maritime release added **38 new trade observations, an enriched Lake Huron connection, 14 itineraries and 145 dated voyage records**, with a Norse North Atlantic story, separate Greenland settlement endings and Iceland continuity through 1934. The shipwreck topic contains **7,512 loss records** from public catalogues and reviewed archaeology. Six maritime graveyard guides join Northwest Passage, southern-ocean route and L’Anse aux Meadows guides, with large maps, photographs and qualified seasonal/weather context. Place previews describe what is there; the ice layer uses explicitly labeled interpolation. [Sources and limits](docs/maritime-trade-expansion.md).

The earlier v0.28 release added 87 dated journeys and phases. The current catalogue contains **175 itineraries and 126 dated activity periods**, with 58 reviewed inventory entries and remaining questions retained. [Coverage and route uncertainty](docs/voyage-coverage-review.md) remain explicit.

The preceding release filled **15 previously unreviewed regional gaps**, adding 70 shared evidence records, 15 connected guides and 15 contextual stories. [The ranked review](docs/coverage-15-review.md) gives the places, selection limits and before/after locality counts.

The combined guide collection provides 187 labeled topographic frames, with 3,600-pixel terrain images and 4,800-pixel images for Chaco and Machu Picchu. Whole-area frames precede local details where needed. Six Chaco road-survey sheets, the historic Machu Picchu relief survey and other original maps form 26 additional credited map assets. Zoom, full-screen viewing and original-source links preserve useful detail. Source sampling and survey accuracy are stated separately from image size.

The Americas atlas contains **11,201 records (11,128 shared, 73 focused)**, 28 independent movies, 84 contextual stories and 90 guides. There are 39 existing individually credited guide media items alongside the maps, plus six new world-guide photographs. This campaign used no Consensus calls. [Full coverage audit](docs/world-coverage-audit.md) · [Sources, attributions and licenses](sites/sources-attributions.html).

A gap between dated discoveries retains earlier place evidence. It does not establish abandonment or automatically prove continuous occupation. Source-supported enduring communities remain inhabited across their documented history. Explicit departures receive a separate cue, such as Kiritimati’s reported 1905–1912 occupation gap. Trade and migration still follow their own supported activity windows.

The preceding eastern Brazil campaign added 30 records across 28 archaeological localities, 12 contextual chapters and two trade chapters. [Its evidence and coverage](docs/eastern-brazil.md) remain available alongside the new regional history.

The earlier history collection added 25 foundation/arrival milestones, 16 migration/exchange records, eight maritime loss records, and five regional habitation intervals. Earlier occupation markers remain as explicitly labeled history; active routes respect separate activity windows, and losses accumulate only after their dates. Colonial colors identify founding attribution, not ongoing sovereignty. The v0.9 expansion adds Pacific and Australian evidence, Caribbean and Latin American settlements, all 21 Alta California mission foundations, violence, forced Atlantic transport, Acadian migration stages, dated voyages, built railways, and dotted historical borders. See [the expansion guide](docs/atlas-expansion.md) and [the history update](docs/history-update.md) for source and display limits.

The v0.17 release adds 37 shared observations across early Americas and Pacific continuity, plus detailed Caral/Supe, Kuk and Upano guides with contextual movies. Existing movies and guides are reorganized under Deep dives: Subjects, Places, Languages and Cultures, with Coming soon lists. There are 2,017 shared records and 58 focused records. At completion of v0.17, cumulative Consensus Deep usage was **70/100 calls**, including polls. See [evidence and navigation changes](docs/early-continuity.md).

The v0.15 update adds 43 shared observations at 33 locality IDs: Central American communities, resistance and refugee settlement; South American towns, labor and conflicts; and Australian local histories and working landscapes. The master atlas contains 1,945 shared records, with 58 focused topic records unchanged. At completion of v0.15, Consensus Deep usage was 58/100 calls, including polls. See [regional evidence and source decisions](docs/regional-gap-evidence.md).

The v0.14 update completed all ten then-requested dives: forced relocations, Hawaiʻi and statehood, territorial purchases, Pacific fur trades, whaling, Spanish treasure, missionaries, pottery, obsidian and copper. Twenty independent movies now contain 184 chapters. One hundred new observations include 88 shared records and 12 focused records; four later Hawaiian political events stay outside the shared 1934 endpoint. Eight Australia/Aotearoa archaeological observations and sixteen targeted gap observations improve local coverage. That completed the previous topic queue, not its historical research. The subsequent Australian wool/pastoral and mining movies are now included; their finer coverage remains part of [continuing research](docs/roadmap.md). See [coverage audit](docs/world-coverage-audit.md), [land and sovereignty](docs/land-sovereignty-dives.md), and [trade, missions and materials](docs/remaining-topic-dives.md).

The v0.13 update adds Haudenosaunee history and lacrosse, Amazonian peoples and languages, and Caribbean societies and forced African migration. These three movies add 31 chapters and 26 records, including 24 shared historical records. Ten independent topics contain 83 chapters. See [community history evidence and coverage](docs/community-topic-dives.md).

The v0.12 update adds sweet-potato, boats/voyaging and dog movies, 25 sourced records, reciprocal links to shared history, and a linked queue of later dives. Seven independent topics now contain 52 chapters. Tablet and computer screens are the primary targets. See [Pacific topic evidence and coverage](docs/pacific-topic-dives.md).

The v0.11 update adds 473 source-linked records: 41 city and local-phase records, 401 mapped encounters, three northern evidence records and 28 topic-only evidence records. Four independent Topic Dives follow horses, maize, trade networks and languages; the ordinary atlas keeps its shared world and saved position. The Peoples of the North story and expanded chapter explanations remain contextual. See [the topic update](docs/cities-conflicts-topic-dives.md) and [coverage ledger](docs/cities-conflicts-coverage.md).

The v0.10 update restores an automatically playing, shared-date Americas movie. Every story and expedition retains the surrounding historical world. Modern topographic relief, deeper local zoom, individual archaeological places, local chronology, and separate date/location precision accompany 70 new sourced records. See [the shared history update](docs/shared-history-update.md) for Hawaiian conflicts, Pacific connections, local settlement coverage and remaining gaps.

The previous collection holds 962 records. Ten regional Consensus DEEP reviews were run sequentially, followed by original-source checks and geographic reconciliation:68 new findings and7 explicit revisions, including corrections to site classification and chronology.64 additions have supported calendar windows and36 have named-locality anchors; these are records, not68 new settlements.442 bibliographic leads retain their discovery trail, with held claims and source-access limitations explicit. Full generated reports and quotations remain private; published records cite the underlying sources. The separate author-supplied colonial registry remains visibly marked **AI generated facts**, with conflicting population columns excluded. See docs/round12-synthesis.html and docs/coverage-audit.html.

The new places/cultures collection adds twelve populated pages and five research-source access notices. The Chaco and Inca culture pages include schematic geographic road-network maps, and culture pages introduce ritual, languages and historical transformation. Raw third-party research reports are retained privately; public pages link to independently checked sources. The earlier archaeological collection is retained; selected location and interpretation corrections are documented in [the source-correction guide](docs/history-source-corrections.md). NOAA/NCEI contributes 1,580 historical earthquake entries, alongside existing eruptions and tsunamis; a master Natural events control preserves individual selections and keeps ENSO independent.

The browser renders a compact map catalog and handles smooth timeline playback. SQLite handles authoritative evidence/source storage and indexed queries. Full reviews and large climate snapshots are loaded on demand, rather than compiled into JavaScript. The separately sourced physical catalog contains8896 hazard/ENSO entries and147 ice-scenario snapshots. Geographic/time coverage, uncertainties and source-access limits remain explicit.
