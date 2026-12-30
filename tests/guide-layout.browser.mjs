import assert from "node:assert/strict";
import { browserFixture } from "../scripts/browser-fixture.mjs";

const fixture = await browserFixture({ viewport: { width: 1440, height: 950 } });
const { page, url } = fixture;
const checkWideOpening = async () => {
  const visual = await page.locator(".world-guide-visual").boundingBox();
  const navigation = await page.getByRole("navigation", { name: "Page sections" }).boundingBox();
  assert.ok(visual && navigation);
  assert.ok(Math.abs(visual.y - navigation.y) < 30, "the chapter menu sits beside the opening visual");
  assert.ok(navigation.x >= visual.x + visual.width, "the two desktop columns do not overlap");
  assert.ok(navigation.y < 700, "the section links start in the first screen");
};

try {
  for (const [slug, marker, place, officialMap, mapLabel, total] of [
    ["mesa-verde", "cliff-palace", "Cliff Palace", "mesa-verde-nps-park", "Park Service map", 6],
    ["hovenweep", "goodman-point", "Goodman Point", "hovenweep-nps-regional-relief", "Park Service map", 7],
    ["canyons-of-the-ancients", "castle-rock-pueblo", "Castle Rock Pueblo", "canyons-of-the-ancients-blm", "BLM monument map", 6],
    ["canyon-de-chelly", "mummy-cave", "Mummy Cave", "canyon-de-chelly-geologic-relief-nps", "Park Service relief map", 3],
    ["machu-picchu", "sacred-plaza", "Sacred Plaza", "machu-picchu-1912-relief-survey", "1912 survey map", 6],
  ]) {
    await page.goto(url + "sites/" + slug + ".html");
    const opening = page.locator("#place-map");
    const graphic = opening.locator(".guide-place-terrain");
    const places = opening.getByRole("navigation", { name: "Places and maps" });
    const mapBox = await graphic.boundingBox();
    const keyBox = await places.boundingBox();
    assert.ok(mapBox && keyBox && mapBox.y < 500 && keyBox.x >= mapBox.x + mapBox.width);
    const markers = graphic.getByRole("link");
    assert.equal(await markers.count(), total);
    const bounds = await markers.evaluateAll(links => links.map(link => link.getBoundingClientRect().toJSON()));
    assert.ok(bounds.every((a,i) => bounds.slice(i+1).every(b =>
      a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom
    )), slug + " desktop markers have separate hit targets");
    await graphic.locator("img").evaluate(img => img.decode());
    await graphic.getByRole("link", { name: place, exact: true }).click();
    await page.waitForURL(new RegExp("#place-" + marker + "$"));
    assert.ok((await page.locator("#place-" + marker + " th").textContent()).startsWith(place));
    await places.getByRole("link", { name: mapLabel }).click();
    await page.waitForURL(new RegExp("#map-" + officialMap + "$"));
    await page.locator("#map-" + officialMap + " img").evaluate(img => img.decode());
    await places.getByRole("link", { name: "Detailed terrain map" }).click();
    await page.waitForURL(/#terrain-maps$/);
    const map = page.locator("#terrain-maps [data-map-viewer]").first();
    await map.getByRole("button", { name: "Zoom into map" }).click();
    assert.match(await map.locator("output").textContent(), /150%/);
    if (slug === "canyons-of-the-ancients") {
      await graphic.getByRole("link", { name: "Escalante and Dominguez" }).click();
      await page.waitForURL(/#section-3$/);
      assert.equal(await page.locator("#section-3 h2").textContent(), "Escalante and Dominguez");
    }
    if (slug === "canyon-de-chelly") {
      await places.getByRole("link", { name: "Forced removal and return" }).click();
      await page.waitForURL(/#section-4$/);
      assert.equal(await page.locator("#section-4 h2").textContent(), "Violence, forced removal and return");
    }
    if (slug === "machu-picchu") {
      assert.equal(await graphic.locator(".guide-place-outlines path").count(), 2);
      assert.equal(await opening.getByRole("link", { name: "© OpenStreetMap contributors" }).getAttribute("href"), "https://www.openstreetmap.org/copyright");
      await places.getByRole("link", { name: "Beneath Plaza Principal" }).click();
      await page.waitForURL(/#section-7$/);
      assert.match(await page.locator("#section-7 h2").textContent(), /Plaza Principal/);
      assert.equal(await graphic.getByRole("link", { name: "Plaza Principal", exact: true }).count(), 0);
    }
  }

  await page.goto(url + "sites/cahokia.html");
  const cahokiaMap = page.locator("#place-map .guide-place-terrain");
  const cahokiaKey = page.getByRole("navigation", { name: "Places and maps" });
  await cahokiaMap.locator("img").evaluate(img => img.decode());
  const cahokiaMapBox = await cahokiaMap.boundingBox();
  const cahokiaKeyBox = await cahokiaKey.boundingBox();
  assert.ok(cahokiaMapBox.y < 500 && cahokiaMapBox.x + cahokiaMapBox.width <= cahokiaKeyBox.x);
  assert.equal(await cahokiaMap.getByRole("link").count(), 6);
  await cahokiaMap.getByRole("link", { name: "Grand Plaza", exact: true }).click();
  await page.waitForURL(/#place-grand-plaza$/);
  assert.equal(await page.locator("#place-grand-plaza th").textContent(), "Grand Plaza construction");
  await cahokiaKey.getByRole("link", { name: "Detailed terrain maps" }).click();
  await page.waitForURL(/#terrain-maps$/);
  const cahokiaTerrain = page.locator("#terrain-maps [data-map-viewer]").first();
  await cahokiaTerrain.getByRole("button", { name: "Zoom into map" }).click();
  assert.match(await cahokiaTerrain.locator("output").textContent(), /150%/);
  assert.equal(await cahokiaKey.getByRole("link", { name: "Historic Site visitor map" }).getAttribute("href"), "https://cahokiamounds.org/map/");

  await page.goto(url + "sites/mississippian-cultures.html");
  const chronology = page.locator("#mound-chronology");
  assert.ok((await chronology.boundingBox()).y < 500);
  const comparisons = chronology.getByRole("navigation", { name: "Mound centers and dates" });
  assert.equal(await comparisons.getByRole("link").count(), 3);
  assert.equal(await comparisons.getByRole("link", { name: /Cahokia/ }).getAttribute("href"), "cahokia.html#place-map");
  assert.match(await comparisons.getByRole("link", { name: /Emerald Mound/ }).textContent(), /1250–1600/);
  await chronology.getByRole("link", { name: "Changing centers" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2 h2").textContent(), /Changes across regions/);

  await page.goto(url + "sites/poverty-point.html");
  const earthworks = page.locator("#place-map");
  const layout = earthworks.getByRole("img", { name: /Schematic plan of Poverty Point/ });
  assert.ok((await layout.boundingBox()).y < 500);
  const earthworkKey = earthworks.getByRole("navigation", { name: "Earthworks and maps" });
  await earthworks.locator(".guide-place-terrain").getByRole("link", { name: "Mound A" }).click();
  await page.waitForURL(/#place-mound-a$/);
  assert.equal(await page.locator("#place-mound-a th").textContent(), "Mound A");
  await earthworkKey.getByRole("link", { name: "Dating the earthworks" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /3535–3430 cal BP/);
  assert.match(await earthworkKey.getByRole("link", { name: /Lidar site plan/ }).getAttribute("href"), /Poverty_Point\.pdf#page=40$/);

  await page.goto(url + "sites/hopewell.html");
  const hopewell = page.locator("#place-map .guide-place-terrain");
  assert.ok((await hopewell.boundingBox()).y < 500);
  await hopewell.locator("img").evaluate(img => img.decode());
  const hopewellMarkers = hopewell.getByRole("link");
  assert.equal(await hopewellMarkers.count(), 8);
  const hopewellBounds = await hopewellMarkers.evaluateAll(links => links.map(link => link.getBoundingClientRect().toJSON()));
  assert.ok(hopewellBounds.every((a,i) => hopewellBounds.slice(i+1).every(b =>
    a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom
  )));
  await hopewell.getByRole("link", { name: "Seip Earthworks", exact: true }).click();
  await page.waitForURL(/#place-seip$/);
  assert.equal(await page.locator("#place-seip th").textContent(), "Seip");
  assert.match(await hopewell.getByRole("link", { name: "Great Circle Earthworks" }).getAttribute("href"), /\/great-circle-earthworks\/$/);
  assert.equal(await page.getByRole("link", { name: "UNESCO property maps" }).getAttribute("href"), "https://whc.unesco.org/en/list/1689/maps/");

  await page.goto(url + "sites/inca-civilization.html");
  const incaRoads = page.locator("#roads.inca-road-opening");
  assert.ok((await incaRoads.boundingBox()).y < 500);
  const incaKey = incaRoads.getByRole("navigation", { name: "Andean road places and chapters" });
  const incaMap = incaRoads.locator(".road-map > svg");
  assert.equal(await incaMap.locator("a").count(), 4);
  await incaMap.locator('a[href="#huanuco-pampa"]').click();
  await page.waitForURL(/#huanuco-pampa$/);
  assert.match(await page.locator("#huanuco-pampa th").textContent(), /administration and storage/);
  assert.equal(await incaKey.getByRole("link", { name: "UNESCO road-section maps" }).getAttribute("href"), "https://whc.unesco.org/en/list/1459/maps/");
  assert.equal(await incaRoads.locator("details").evaluate(el => el.open), false);

  await page.goto(url + "sites/caral-supe.html");
  const caral = page.locator("#place-map .guide-place-terrain");
  assert.ok((await caral.boundingBox()).y < 500);
  const caralMarkers = caral.getByRole("link");
  assert.equal(await caralMarkers.count(), 5);
  const caralBounds = await caralMarkers.evaluateAll(links => links.map(link => link.getBoundingClientRect().toJSON()));
  assert.ok(caralBounds.every((a,i) => caralBounds.slice(i+1).every(b =>
    a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom
  )));
  await caral.getByRole("link", { name: "Caral", exact: true }).click();
  await page.waitForURL(/#place-caral$/);
  assert.match(await page.locator("#place-caral").textContent(), /2020.*1977/);
  await caral.getByRole("link", { name: "Vichama", exact: true }).click();
  await page.waitForURL(/#place-vichama$/);
  assert.equal(await page.locator("#place-vichama th").textContent(), "Vichama: early sequence");
  assert.equal(await page.getByRole("link", { name: "UNESCO property map" }).getAttribute("href"), "https://whc.unesco.org/en/list/1269/maps/");

  await page.goto(url + "sites/aztec.html");
  const aztecMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await aztecMap.boundingBox()).y < 500);
  assert.equal(await aztecMap.getByRole("link").count(), 4);
  await aztecMap.getByRole("link", { name: "Great Kiva", exact: true }).click();
  await page.waitForURL(/#place-west-great-kiva$/);
  assert.match(await page.locator("#place-west-great-kiva").textContent(), /1934/);
  await aztecMap.getByRole("link", { name: "Aztec East", exact: true }).click();
  await page.waitForURL(/#place-aztec-east$/);
  assert.equal(await page.locator("#place-aztec-east th").textContent(), "Aztec East");
  assert.match(await page.getByRole("link", { name: "Park Service site plan" }).getAttribute("href"), /^https:\/\/www\.nps\.gov\/npgallery\//);

  await page.goto(url + "sites/pueblo-bonito.html");
  const bonitoPlan = page.locator("#place-map .guide-place-terrain");
  assert.ok((await bonitoPlan.boundingBox()).y < 500);
  const bonitoImage = bonitoPlan.getByRole("img", { name: /Measured plan of the D-shaped Pueblo Bonito/ });
  assert.equal(await bonitoImage.evaluate(async image => { await image.decode(); return image.naturalWidth; }), 1620);
  assert.equal(await bonitoPlan.getByRole("link").count(), 4);
  await bonitoPlan.getByRole("link", { name: "Room 33" }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(), /691–877.*690–873/);
  await bonitoPlan.getByRole("link", { name: "East Court" }).click();
  await page.waitForURL(/#section-0$/);
  assert.equal(await page.locator("#place-map").getByRole("link", { name: "Chaco road surveys" }).getAttribute("href"), "chaco.html#roads");

  await page.goto(url + "sites/hovenweep-castle.html");
  const castleMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await castleMap.boundingBox()).y < 500);
  assert.equal(await castleMap.getByRole("link").count(), 6);
  await castleMap.getByRole("link", { name: "Square Tower", exact: true }).click();
  await page.waitForURL(/#place-square-tower$/);
  assert.match(await page.locator("#place-square-tower").textContent(), /two standing stories.*three when/);
  await page.locator("#place-map").getByRole("link", { name: "Measured Castle plan and elevation" }).click();
  await page.waitForURL(/#village-plans$/);
  assert.ok(await page.locator("#village-plans img").evaluate(async image => { await image.decode(); return image.naturalWidth > 1000; }));
  const castlePopulation = await page.locator("#section-1").textContent();
  assert.match(castlePopulation, /400–500.*100–150/);

  await page.goto(url + "sites/maya-centers.html");
  const mayaMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await mayaMap.boundingBox()).y < 500);
  assert.equal(await mayaMap.getByRole("link").count(), 4);
  await mayaMap.getByRole("link", { name: "Copán", exact: true }).click();
  await page.waitForURL(/#place-copan$/);
  assert.equal(await page.locator("#place-copan th").textContent(), "Copán, Honduras");
  await mayaMap.getByRole("link", { name: "Chichén Itzá", exact: true }).click();
  await page.waitForURL(/#place-chichen-itza$/);
  assert.match(await page.locator("#place-chichen-itza").textContent(), /800–1050.*950–1150/);

  await page.goto(url + "sites/teotihuacan.html");
  const teoMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await teoMap.boundingBox()).y < 500);
  assert.equal(await teoMap.getByRole("link").count(), 5);
  assert.ok(await teoMap.locator("svg").evaluate(svg => [...svg.querySelectorAll("text")].every(label => {
    const box = label.getBBox();
    return box.x >= 0 && box.x + box.width <= svg.viewBox.baseVal.width;
  })));
  await teoMap.getByRole("link", { name: "Pyramid of the Moon", exact: true }).click();
  await page.waitForURL(/#moon-pyramid$/);
  assert.match(await page.locator("#moon-pyramid").textContent(), /Seven construction stages/);
  await teoMap.getByRole("link", { name: "Pyramid of the Sun", exact: true }).click();
  await page.waitForURL(/#section-0$/);
  assert.match(await page.locator("#section-0").textContent(), /170–310.*140–240.*first-century/);
  assert.equal(await page.getByRole("link", { name: "INAH site plan", exact: false }).count() >= 1,true);

  await page.goto(url + "sites/aleutian-islands.html");
  const aleutianMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await aleutianMap.boundingBox()).y < 500);
  assert.equal(await aleutianMap.getByRole("link").count(), 7);
  const west = await aleutianMap.getByRole("link", { name: "Attu", exact: true }).boundingBox();
  const east = await aleutianMap.getByRole("link", { name: "Sanak and Pauloff Harbor" }).boundingBox();
  assert.ok(west.x < east.x);
  await aleutianMap.getByRole("link", { name: "St. George" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /1786.*1787/);
  assert.equal(await page.locator("#place-map").getByRole("link", { name: "Amaknak Bridge houses" }).getAttribute("href"), "amaknak-bridge.html");

  await page.goto(url + "sites/amaknak-bridge.html");
  const housePlan = page.locator("#village-plans .village-plan-diagram");
  const houseKey = page.getByRole("navigation", { name: "Amaknak Bridge chapters" });
  assert.ok((await housePlan.boundingBox()).y < 550);
  assert.ok(await housePlan.getByRole("link", { name: /Earlier Structure A/ }).isVisible());
  await houseKey.getByRole("link", { name: "The disputed layout of Structure 7" }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(), /Knecht and Davis.*Rogers/);
  await houseKey.getByRole("link", { name: "Charcoal dates and sea-ice evidence" }).click();
  await page.waitForURL(/#section-3$/);
  assert.match(await page.locator("#section-3").textContent(), /1950–1620.*1280–820/);

  await page.goto(url + "sites/canada-arctic.html");
  const arcticMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await arcticMap.boundingBox()).y < 500);
  assert.equal(await arcticMap.getByRole("link").count(), 8);
  await arcticMap.getByRole("link", { name: "Iqaluktuuq region" }).click();
  await page.waitForURL(/#section-0$/);
  assert.match(await page.locator("#section-0").textContent(), /after 1300.*overlap/);
  await arcticMap.getByRole("link", { name: "Mittimatalik" }).click();
  await page.waitForURL(/#section-3$/);
  assert.match(await page.locator("#section-3").textContent(), /Nuqallaq.*ten-year/);

  await page.goto(url + "sites/atlantic-brazil.html");
  const brazilMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await brazilMap.boundingBox()).y < 500);
  assert.equal(await brazilMap.getByRole("link").count(), 10);
  await brazilMap.getByRole("link", { name: "Jabuticabeira II" }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(), /Jabuticabeira II/);
  await brazilMap.getByRole("link", { name: "Rio Preto Oeste" }).click();
  await page.waitForURL(/#section-6$/);
  assert.match(await page.locator("#section-6").textContent(), /fourteenth century.*contamination/);

  await page.goto(url + "sites/canada-atlantic.html");
  const atlanticMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await atlanticMap.boundingBox()).y < 500);
  assert.equal(await atlanticMap.getByRole("link").count(), 10);
  await atlanticMap.getByRole("link", { name: "L’Anse aux Meadows" }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(), /wood.*1021 CE/);
  await atlanticMap.getByRole("link", { name: "Grand-Pré" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /5 September 1755/);

  await page.goto(url + "sites/northern-mexico-baja.html");
  const bajaMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await bajaMap.boundingBox()).y < 550);
  assert.equal(await bajaMap.getByRole("link").count(), 6);
  await bajaMap.getByRole("link", { name: "San Francisco Javier" }).click();
  await page.waitForURL(/#place-san-javier$/);
  assert.match(await page.locator("#place-san-javier").textContent(), /1757.*1758.*1759/);
  await bajaMap.getByRole("link", { name: "La Ciénega" }).click();
  await page.waitForURL(/#place-la-cienega$/);
  assert.match(await page.locator("#place-la-cienega").textContent(), /800–1200/);

  await page.goto(url + "sites/northern-inland-louisiana.html");
  const caddoMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await caddoMap.boundingBox()).y < 550);
  assert.equal(await caddoMap.getByRole("link").count(), 4);
  await caddoMap.getByRole("link", { name: "Los Adaes" }).click();
  await page.waitForURL(/#place-los-adaes$/);
  assert.match(await page.locator("#place-los-adaes").textContent(), /1717.*1721/);

  await page.goto(url + "sites/calakmul.html");
  const calakmulMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await calakmulMap.boundingBox()).y < 500);
  assert.equal(await calakmulMap.getByRole("link").count(), 3);
  await calakmulMap.getByRole("link", { name: "Structure V and Stela 33" }).click();
  await page.waitForURL(/#stela-33$/);
  assert.match(await page.locator("#stela-33").textContent(), /657 CE.*579 CE/);

  await page.goto(url + "sites/canada.html");
  const canadaMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await canadaMap.boundingBox()).y < 550);
  assert.equal(await canadaMap.getByRole("link").count(), 8);
  await canadaMap.getByRole("link", { name: "Great Lakes · Mnjikaning" }).click();
  await page.waitForURL(/canada-great-lakes\.html$/);

  await page.goto(url + "sites/canada-shield.html");
  const shieldMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await shieldMap.boundingBox()).y < 560);
  assert.equal(await shieldMap.getByRole("link").count(), 12);
  await shieldMap.getByRole("link", { name: "Lac Seul" }).click();
  await page.waitForURL(/#section-5$/);
  assert.match(await page.locator("#section-5").textContent(), /flooding in 1930/);

  await page.goto(url + "sites/casarabe.html");
  const casarabeMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await casarabeMap.boundingBox()).y < 500);
  assert.equal(await casarabeMap.getByRole("link").count(), 2);
  await casarabeMap.getByRole("link", { name: "Landívar (left)", exact: true }).click();
  await page.waitForURL(/#landivar$/);
  assert.match(await page.locator("#landivar").textContent(), /315 hectares/);

  await page.goto(url + "sites/castle-rock.html");
  const castleRockMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await castleRockMap.boundingBox()).y < 500);
  assert.equal(await castleRockMap.getByRole("link").count(), 3);
  await castleRockMap.getByRole("link", { name: "Saddlehorn Pueblo" }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(), /1228–1232.*1250.*1285/);

  await page.goto(url + "sites/chaluka-nikolski.html");
  const nikolskiMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await nikolskiMap.boundingBox()).y < 550);
  assert.equal(await nikolskiMap.getByRole("link").count(), 3);
  await nikolskiMap.getByRole("link", { name: "Nikolski and St. Nicholas Church" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /1806.*1828.*1930/);

  await page.goto(url + "sites/chan-chan.html");
  const chanChanMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await chanChanMap.boundingBox()).y < 500);
  assert.equal(await chanChanMap.getByRole("link").count(), 10);
  await chanChanMap.getByRole("link", { name: "Nik An", exact: true }).click();
  await page.waitForURL(/#section-4$/);
  assert.match(await page.locator("#section-4").textContent(), /1400–1470.*1400–1450/);

  await page.goto(url + "sites/chavin.html");
  const chavinMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await chavinMap.boundingBox()).y < 500);
  assert.equal(await chavinMap.getByRole("link").count(), 4);
  await chavinMap.getByRole("link", { name: "Gallery 3, South Atrium" }).click();
  await page.waitForURL(/#section-4$/);
  assert.match(await page.locator("#section-4").textContent(), /800–350 BCE/);

  await page.goto(url + "sites/cortez-area.html");
  const cortezMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await cortezMap.boundingBox()).y < 500);
  assert.equal(await cortezMap.getByRole("link").count(), 7);
  await cortezMap.getByRole("link", { name: "Dominguez Pueblo" }).click();
  await page.waitForURL(/#place-dominguez$/);
  assert.match(await page.locator("#place-dominguez").textContent(), /1123/);

  await page.goto(url + "sites/venezuela.html");
  const venezuelaMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await venezuelaMap.boundingBox()).y < 500);
  assert.equal(await venezuelaMap.getByRole("link").count(), 5);
  await venezuelaMap.getByRole("link", { name: "La Tigra", exact: true }).click();
  await page.waitForURL(/#place-la-tigra$/);
  assert.match(await page.locator("#place-la-tigra").textContent(), /550–1000 CE/);

  await page.goto(url + "sites/copan.html");
  const copanMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await copanMap.boundingBox()).y < 500);
  assert.equal(await copanMap.getByRole("link").count(), 4);
  await copanMap.getByRole("link", { name: "Hieroglyphic Stairway", exact: true }).click();
  await page.waitForURL(/#section-4$/);
  assert.match(await page.locator("#section-4").textContent(), /755.*756/);

  await page.goto(url + "sites/western-montana.html");
  const montanaMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await montanaMap.boundingBox()).y < 550);
  assert.equal(await montanaMap.getByRole("link").count(), 7);
  await montanaMap.getByRole("link", { name: "Council Grove" }).click();
  await page.waitForURL(/#place-council-grove$/);
  assert.match(await page.locator("#place-council-grove").textContent(), /16 July 1855/);

  await page.goto(url + "sites/four-corners.html");
  const fourCornersMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await fourCornersMap.boundingBox()).y < 550);
  assert.equal(await fourCornersMap.getByRole("link").count(), 9);
  await fourCornersMap.getByRole("link", { name: "Northern Rio Grande" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /turkeys.*Picuris Pueblo/);

  await page.goto(url + "sites/canada-great-lakes.html");
  const greatLakesMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await greatLakesMap.boundingBox()).y < 550);
  assert.equal(await greatLakesMap.getByRole("link").count(), 9);
  await greatLakesMap.getByRole("link", { name: "Jean-Baptiste Lainé village" }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(), /1500–1530.*1595–1626/);

  await page.goto(url + "sites/unalaska-village.html");
  const unalaskaChart = page.locator("#place-map .guide-place-terrain");
  assert.ok((await unalaskaChart.boundingBox()).y < 550);
  assert.equal(await unalaskaChart.getByRole("link").count(), 4);
  await unalaskaChart.getByRole("link", { name: "Church shown on the survey" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /1825.*1826.*1858/s);

  await page.goto(url + "sites/lower-central-america.html");
  const isthmusMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await isthmusMap.boundingBox()).y < 550);
  assert.equal(await isthmusMap.getByRole("link").count(), 10);
  await isthmusMap.getByRole("link", { name: "Finca 6" }).click();
  await page.waitForURL(/#section-4$/);
  assert.match(await page.locator("#section-4").textContent(), /Grijalba-2.*2\.57/s);

  await page.goto(url + "sites/southeast-tidewater.html");
  const tidewaterMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await tidewaterMap.boundingBox()).y < 550);
  assert.equal(await tidewaterMap.getByRole("link").count(), 5);
  await tidewaterMap.getByRole("link", { name: "Middle Plantation (Williamsburg)" }).click();
  await page.waitForURL(/#place-middle-plantation$/);
  assert.match(await page.locator("#place-middle-plantation").textContent(), /29 May 1677/);

  await page.goto(url + "sites/lanse-aux-meadows.html");
  const lanseMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await lanseMap.boundingBox()).y < 550);
  assert.equal(await lanseMap.getByRole("link").count(), 4);
  await lanseMap.getByRole("link", { name: "Hall D and the dated wood" }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(), /993.*1021/s);

  await page.goto(url + "sites/northern-lesser-antilles.html");
  const leewardMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await leewardMap.boundingBox()).y < 550);
  assert.equal(await leewardMap.getByRole("link").count(), 4);
  await leewardMap.getByRole("link", { name: "English Harbour" }).click();
  await page.waitForURL(/#place-english-harbour$/);
  assert.match(await page.locator("#place-english-harbour").textContent(), /1725.*St. Helena/s);

  await page.goto(url + "sites/lowry.html");
  const lowryMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await lowryMap.boundingBox()).y < 550);
  assert.equal(await lowryMap.getByRole("link").count(), 3);
  await lowryMap.getByRole("link", { name: "Great Kiva",exact:true }).click();
  await page.waitForURL(/#great-kiva$/);
  assert.match(await page.locator("#great-kiva").textContent(), /1086.*1160–1170/s);

  await page.goto(url + "sites/northwestern-nevada.html");
  const nevadaMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await nevadaMap.boundingBox()).y < 550);
  assert.equal(await nevadaMap.getByRole("link").count(), 5);
  await nevadaMap.getByRole("link", { name: "Stewart Indian School" }).click();
  await page.waitForURL(/#place-stewart$/);
  assert.match(await page.locator("#place-stewart").textContent(), /17 December 1890/);

  await page.goto(url + "sites/monte-alban.html");
  const monteAlbanMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await monteAlbanMap.boundingBox()).y < 550);
  assert.equal(await monteAlbanMap.getByRole("link").count(), 6);
  await monteAlbanMap.getByRole("link", { name: "Building J inscriptions" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /300–100 BCE.*Carter/s);

  await page.goto(url + "sites/northern-idaho.html");
  const idahoMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await idahoMap.boundingBox()).y < 550);
  assert.equal(await idahoMap.getByRole("link").count(), 6);
  await idahoMap.getByRole("link", { name: "Weippe Prairie" }).click();
  await page.waitForURL(/#place-weippe$/);
  assert.match(await page.locator("#place-weippe").textContent(), /20 September 1805/);

  await page.goto(url + "sites/canada-northwest.html");
  const northwestMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await northwestMap.boundingBox()).y < 550);
  assert.equal(await northwestMap.getByRole("link").count(), 10);
  await northwestMap.getByRole("link", { name: "Fort Providence" }).click();
  await page.waitForURL(/#section-3$/);
  assert.match(await page.locator("#section-3").textContent(), /27 June 1921.*peace and friendship/s);

  await page.goto(url + "sites/canada-pacific.html");
  const pacificCanadaMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await pacificCanadaMap.boundingBox()).y < 550);
  assert.equal(await pacificCanadaMap.getByRole("link").count(), 9);
  await pacificCanadaMap.getByRole("link", { name: "Fort Langley" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /1827.*1839.*1840.*1858/s);

  await page.goto(url + "sites/paquime.html");
  const paquimeMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await paquimeMap.boundingBox()).y < 550);
  assert.equal(await paquimeMap.getByRole("link").count(), 7);
  await paquimeMap.getByRole("link", { name: "House of the Well" }).click();
  await page.waitForURL(/#section-5$/);
  assert.match(await page.locator("#section-5").textContent(), /1301–1397 CE.*95\.4%/s);

  await page.goto(url + "sites/patagonia-tierra-del-fuego.html");
  const patagoniaMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await patagoniaMap.boundingBox()).y < 550);
  assert.equal(await patagoniaMap.getByRole("link").count(), 5);
  await patagoniaMap.getByRole("link", { name: "Puerto Harris" }).click();
  await page.waitForURL(/#place-dawson$/);
  assert.match(await page.locator("#place-dawson").textContent(), /11 June 1890/);

  await page.goto(url + "sites/canada-prairies.html");
  const prairiesMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await prairiesMap.boundingBox()).y < 550);
  assert.equal(await prairiesMap.getByRole("link").count(), 9);
  await prairiesMap.getByRole("link", { name: "Lower Fort Garry" }).click();
  await page.waitForURL(/#section-3$/);
  assert.match(await page.locator("#section-3").textContent(), /3 August 1871.*outside the written treaty.*22 September 1877/s);

  await page.goto(url + "sites/canada-st-lawrence.html");
  const stLawrenceMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await stLawrenceMap.boundingBox()).y < 550);
  assert.equal(await stLawrenceMap.getByRole("link").count(), 10);
  await stLawrenceMap.getByRole("link", { name: "Montréal and the Great Peace" }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(), /4 August 1701.*Kondiaronk/s);

  await page.goto(url + "sites/salmon.html");
  const salmonMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await salmonMap.boundingBox()).y < 550);
  assert.equal(await salmonMap.getByRole("link").count(), 4);
  await salmonMap.getByRole("link", { name: "Great Kiva", exact: true }).click();
  await page.waitForURL(/#great-kiva-roof$/);
  assert.match(await page.locator("#great-kiva-roof").textContent(), /1263/);

  await page.goto(url + "sites/san-agustin.html");
  const sanAgustinMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await sanAgustinMap.boundingBox()).y < 550);
  assert.equal(await sanAgustinMap.getByRole("link").count(), 6);
  await sanAgustinMap.getByRole("link", { name: "Alto de Lavapatas", exact: true }).click();
  await page.waitForURL(/#alto-lavapatas$/);
  assert.match(await page.locator("#alto-lavapatas").textContent(), /3300 BCE/);

  await page.goto(url + "sites/sand-canyon.html");
  const sandCanyonMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await sandCanyonMap.boundingBox()).y < 550);
  assert.equal(await sandCanyonMap.getByRole("link").count(), 6);
  await sandCanyonMap.getByRole("link", { name: "D-shaped building", exact: true }).click();
  await page.waitForURL(/#d-shaped-building$/);
  assert.match(await page.locator("#d-shaped-building").textContent(), /1260.*1261.*1270/);

  await page.goto(url + "sites/tierradentro.html");
  const tierradentroMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await tierradentroMap.boundingBox()).y < 550);
  assert.equal(await tierradentroMap.getByRole("link").count(), 6);
  await tierradentroMap.getByRole("link", { name: "Alto de Segovia", exact: true }).click();
  await page.waitForURL(/#alto-segovia$/);
  assert.match(await page.locator("#alto-segovia").textContent(), /1070–1150 CE/);

  await page.goto(url + "sites/tiwanaku.html");
  const tiwanakuMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await tiwanakuMap.boundingBox()).y < 550);
  assert.equal(await tiwanakuMap.getByRole("link").count(), 6);
  await tiwanakuMap.getByRole("link", { name: "Pumapunku", exact: true }).click();
  await page.waitForURL(/#pumapunku$/);
  assert.match(await page.locator("#pumapunku").textContent(), /580–710 CE/);

  await page.goto(url + "sites/upano.html");
  const upanoMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await upanoMap.boundingBox()).y < 550);
  assert.equal(await upanoMap.getByRole("link").count(), 6);
  await upanoMap.getByRole("link", { name: "Kilamope–Kunguints road", exact: true }).click();
  await page.waitForURL(/#kilamope-kunguints$/);
  assert.match(await page.locator("#kilamope-kunguints").textContent(), /over 25 km/i);

  await page.goto(url + "sites/northern-central-america.html");
  const northernIsthmusMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await northernIsthmusMap.boundingBox()).y < 550);
  assert.equal(await northernIsthmusMap.getByRole("link").count(), 6);
  await northernIsthmusMap.getByRole("link", { name: "San Andrés", exact: true }).click();
  await page.waitForURL(/#san-andres$/);
  assert.match(await page.locator("#san-andres").textContent(), /545–570 CE/);

  await page.goto(url + "sites/southern-lesser-antilles.html");
  const windwardMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await windwardMap.boundingBox()).y < 550);
  assert.equal(await windwardMap.getByRole("link").count(), 6);
  await windwardMap.getByRole("link", { name: "Pearls", exact: true }).click();
  await page.waitForURL(/#place-pearls$/);
  assert.match(await page.locator("#place-pearls").textContent(), /370–645 CE/);

  await page.goto(url + "sites/world-americas-trade-before-100ce.html");
  const exchangeMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await exchangeMap.boundingBox()).y < 550);
  assert.equal(await exchangeMap.locator("svg a").count(), 8);
  await page.getByRole("link", { name: "Hopewell obsidian in Ohio and Illinois", exact: true }).click();
  await page.waitForURL(/#reading-1$/);
  assert.match(await page.locator("#reading-1").textContent(), /Obsidian Cliff.*Bear Gulch/);

  await page.goto(url + "sites/northwest-passage.html");
  const northwestPassageMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await northwestPassageMap.boundingBox()).y < 550);
  assert.equal(await northwestPassageMap.getByRole("link").count(), 7);
  await northwestPassageMap.getByRole("link", { name: "Victory Point", exact: true }).click();
  await page.waitForURL(/#section-3$/);
  assert.match(await page.locator("#section-3").textContent(), /22 April 1848/);

  await page.goto(url + "sites/world-north-america-rock-art.html");
  const rockMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await rockMap.boundingBox()).y < 550);
  assert.equal(await rockMap.locator("svg a").count(), 22);
  await page.getByRole("link", { name: "Open the specimen archive" }).click();
  await page.waitForURL(/#rock-art-gallery$/);
  assert.match(await page.locator("#reading-0").textContent(), /14,800–13,200 or 11,300–10,500/);

  await page.goto(url + "sites/southern-ocean-routes.html");
  const southernOceanMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await southernOceanMap.boundingBox()).y < 550);
  assert.equal(await southernOceanMap.getByRole("link").count(), 6);
  await southernOceanMap.getByRole("link", { name: "Beagle Channel", exact: true }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(), /Yagán.*canoe/);

  await page.goto(url + "sites/world-andean-summit-children.html");
  const andeanMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await andeanMap.boundingBox()).y < 550);
  assert.equal(await andeanMap.locator("svg a").count(), 11);
  await page.getByRole("link", { name: "Compare six mountain sites →", exact: true }).click();
  await page.waitForURL(/#reading-13$/);
  assert.match(await page.locator("#reading-2").textContent(), /1462–1507 CE/);

  await page.goto(url + "sites/chaco-culture.html");
  const regionalChacoMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await regionalChacoMap.boundingBox()).y < 550);
  assert.equal(await regionalChacoMap.getByRole("link").count(), 5);
  await regionalChacoMap.getByRole("link", { name: "Great North Road", exact: true }).click();
  await page.waitForURL(/#section-0$/);
  assert.match(await page.locator("#section-0").textContent(), /Great North Road.*Kutz Canyon/);

  await page.goto(url + "sites/world-dikika-tools.html");
  const dikikaMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await dikikaMap.boundingBox()).y < 550);
  assert.equal(await dikikaMap.locator("svg a").count(), 2);
  await page.getByRole("link", { name: "Read the cut-mark debate →", exact: true }).click();
  await page.waitForURL(/#reading-2$/);
  assert.match(await page.locator("#reading-2").textContent(), /experimental trampling/);
  await page.locator("#guide-media img").evaluate(img=>img.decode());

  await page.goto(url + "sites/world-lomekwi.html");
  const lomekwiMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await lomekwiMap.boundingBox()).y < 550);
  assert.equal(await lomekwiMap.locator("svg a").count(), 1);
  await page.getByRole("link", { name: "Read the excavation debate →", exact: true }).click();
  await page.waitForURL(/#reading-4$/);
  assert.match(await page.locator("#reading-4").textContent(), /younger slope deposits/);

  await page.goto(url + "sites/world-nyayanga.html");
  const nyayangaMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await nyayangaMap.boundingBox()).y < 550);
  assert.equal(await nyayangaMap.locator("svg a").count(), 1);
  await page.getByRole("link", { name: "Follow the stone to its source →", exact: true }).click();
  await page.waitForURL(/#reading-3$/);
  assert.match(await page.locator("#reading-3").textContent(), /Oboro/);

  await page.goto(url + "sites/world-namorotukunan.html");
  const namorotukunanMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await namorotukunanMap.boundingBox()).y < 550);
  assert.equal(await namorotukunanMap.locator("svg a").count(), 1);
  await page.getByRole("link", { name: "Compare the three excavation layers →", exact: true }).click();
  await page.waitForURL(/#reading-0$/);
  assert.equal(await page.locator("#reading-0 tbody tr").count(), 3);

  await page.goto(url + "sites/world-masol.html");
  const masolMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await masolMap.boundingBox()).y < 550);
  assert.equal(await masolMap.locator("svg a").count(), 2);
  await page.getByRole("link", { name: "Read the evidence and the dispute →", exact: true }).click();
  await page.waitForURL(/#reading-2$/);
  assert.match(await page.locator("#reading-2").textContent(), /redeposition/);

  await page.goto(url + "sites/world-bokol-dora.html");
  const bokolDoraMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await bokolDoraMap.boundingBox()).y < 550);
  assert.equal(await bokolDoraMap.locator("svg a").count(), 1);
  await page.getByRole("link", { name: "Read the published dating debate →", exact: true }).click();
  await page.waitForURL(/#reading-2$/);
  assert.match(await page.locator("#reading-2").textContent(), /Sahle and Gossa/);

  await page.goto(url + "sites/world-gona.html");
  const gonaToolMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await gonaToolMap.boundingBox()).y < 550);
  assert.equal(await gonaToolMap.locator("svg a").count(), 2);
  await page.getByRole("link", { name: "Compare the excavations →", exact: true }).click();
  await page.waitForURL(/#reading-0$/);
  assert.equal(await page.locator("#reading-0 tbody tr").count(), 2);

  await page.goto(url + "sites/world-bouri-hata.html");
  const bouriHataMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await bouriHataMap.boundingBox()).y < 550);
  assert.equal(await bouriHataMap.locator("svg a").count(), 1);
  await page.getByRole("link", { name: "Compare the bone-mark interpretations →", exact: true }).click();
  await page.waitForURL(/#reading-1$/);
  assert.match(await page.locator("#reading-1").textContent(), /crocodile bites/);
  await page.locator("#guide-media img").evaluate(img=>img.decode());

  await page.goto(url + "sites/world-longgupo.html");
  const longgupoMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await longgupoMap.boundingBox()).y < 550);
  assert.equal(await longgupoMap.locator("svg a").count(), 2);
  await page.getByRole("link", { name: "Compare the teeth, tools and dating →", exact: true }).click();
  await page.waitForURL(/#reading-2$/);
  assert.equal(await page.locator("#reading-2 tbody tr").count(), 3);
  await page.locator("#guide-media img").evaluate(img=>img.decode());

  await page.goto(url + "sites/world-aotearoa-maori-moriori.html");
  const rekohuMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await rekohuMap.boundingBox()).y<550);
  assert.equal(await rekohuMap.locator("svg a").count(),7);
  await page.getByRole("link",{name:"Early settlement at Wairau and Waihemo",exact:true}).click();
  await page.waitForURL(/#reading-0$/);
  assert.match(await page.locator("#reading-0").textContent(),/1320 to 1440/);
  assert.equal(await page.locator("#guide-media img").count(),2);
  await page.locator("#guide-media img").evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
  await page.goto(url + "sites/world-lucy.html");
  const lucyCast=page.locator(".world-guide-opening .world-media-plan");
  await lucyCast.locator("img").evaluate(img=>img.decode());
  assert.equal(await lucyCast.getByRole("link").count(),2);
  await lucyCast.getByRole("link",{name:/Pelvis and walking/}).click();
  await page.waitForURL(/#reading-1$/);
  assert.match(await page.locator("#reading-1").textContent(),/supported her weight/);
  await page.goto(url + "sites/world-indian-ocean-monsoon.html");
  const winds=page.locator(".world-guide-opening .world-media-plan").getByRole("link");
  assert.equal(await winds.count(),2);
  await winds.nth(1).click();
  await page.waitForURL(/#reading-1$/);
  assert.match(await page.locator("#reading-1").textContent(),/southwesterly winds/);
  assert.equal(await page.locator("#area-map svg a").count(),11);
  await page.goto(url + "sites/world-ibn-battuta.html");
  const rihlaPlaces=page.locator("#area-map svg a");
  assert.equal(await rihlaPlaces.count(),14);
  await rihlaPlaces.nth(10).click();
  await page.waitForURL(/#find-g-ibn-quanzhou$/);
  assert.match(await page.locator(".guide-map-popup:not([hidden])").textContent(),/extent of Ibn Battuta/);
  await page.goto(url + "sites/world-egyptian-writing.html");
  const hieraticOpening=page.locator(".world-writing-feature");
  await hieraticOpening.locator("img").evaluate(img=>img.decode());
  await hieraticOpening.getByRole("link",{name:"Read the object record"}).click();
  await page.waitForURL(/#text-egypt-heqanakht-rations$/);
  assert.equal(await page.locator("#reading-1 tbody tr").count(),4);
  assert.equal(await page.locator("#area-map svg a").count(),9);
  await page.goto(url + "sites/world-africa-middle-east-art-habitations.html");
  const artSites=page.locator("#area-map svg a");
  assert.equal(await artSites.count(),23);
  await artSites.nth(7).click();
  await page.waitForURL(/#find-afme-qurta$/);
  assert.match(await page.locator(".guide-map-popup:not([hidden])").textContent(),/minimum age/);
  await page.goto(url + "sites/world-australopithecus-fossils.html");
  assert.equal(await page.locator("#area-map svg a").count(),19);
  await page.locator("#area-map svg a").last().click();
  await page.waitForURL(/#find-taung$/);
  assert.match(await page.locator(".guide-map-popup:not([hidden])").textContent(),/2.96–3.03/);
  await page.getByText("Open the full specimen catalogue",{exact:true}).click();
  await page.getByRole("row",{name:/Ileret Area 40/}).waitFor();
  await page.goto(url + "sites/world-earliest-activity.html");
  await page.getByRole("link",{name:"Compare the ten oldest sites"}).click();
  await page.waitForURL(/#oldest-tool-sites$/);
  const oldestSites=page.locator("#oldest-tool-sites");
  assert.equal(await oldestSites.locator("tbody tr").count(),10);
  assert.match(await oldestSites.getByRole("row",{name:/Longgupo/}).innerText(),/both disputed/);
  await oldestSites.getByRole("link",{name:"Dikika, Ethiopia"}).click();
  await page.waitForURL(/world-dikika-tools[.]html$/);
  await page.goto(url + "sites/world-voyages-africa.html");
  const africanVoyages=page.locator("#connected-voyages");
  assert.equal(await africanVoyages.locator("details").count(),15);
  await page.getByRole("link",{name:"Browse dated voyages"}).click();
  await page.waitForURL(/#connected-voyages$/);
  await africanVoyages.locator("#voyage-beagle-1831-1836 summary").click();
  await africanVoyages.getByRole("link",{name:"Follow this journey on the shared map"}).waitFor();
  await page.goto(url + "sites/world-timbuktu-gao-mali.html");
  const nigerSites=page.locator("#area-map svg a");
  assert.equal(await nigerSites.count(),9);
  await nigerSites.nth(7).click();
  await page.waitForURL(/#find-tm-gao-saney$/);
  assert.match(await page.locator(".guide-map-popup:not([hidden])").textContent(),/different contexts/);
  await page.goto(url + "sites/world-pyramids-memphis-thebes.html");
  const nileSites=page.locator("#area-map svg a");
  assert.equal(await nileSites.count(),14);
  await nileSites.nth(9).click();
  await page.waitForURL(/#find-valley-of-the-kings$/);
  assert.match(await page.locator(".guide-map-popup:not([hidden])").textContent(),/Eighteenth through Twentieth/);
  await page.goto(url + "sites/world-mecca.html");
  const hajjStops=page.locator(".hajj-route svg a");
  assert.equal(await hajjStops.count(),4);
  await hajjStops.nth(2).click();
  await page.waitForURL(/#reading-2$/);
  assert.match(await page.locator("#reading-2").textContent(),/ninth day/);
  await page.goto(url + "sites/world-shungura.html");
  await page.locator(".world-guide-opening .world-media-plan").getByRole("link").nth(1).click();
  await page.waitForURL(/#reading-1$/);
  assert.match(await page.locator("#reading-1").textContent(),/121 artifacts in place/);
  assert.equal(await page.locator("#area-map svg a").count(),7);
  await page.goto(url + "sites/world-lalibela-harar-ethiopia.html");
  assert.equal(await page.locator("#area-map svg a").count(),5);
  await page.locator("#area-map svg a").nth(3).click();
  await page.waitForURL(/#find-et-harlaa$/);
  assert.match(await page.locator(".guide-map-popup:not([hidden])").textContent(),/northwest of Harar/);
  await page.goto(url + "sites/world-laetoli.html");
  const laetoliPlan=page.locator(".world-media-plan a[href^='#reading-']");
  assert.equal(await laetoliPlan.count(),3);
  await laetoliPlan.nth(2).click();
  await page.waitForURL(/#reading-2$/);
  assert.match(await page.locator("#reading-2").textContent(),/bear/);
  await page.goto(url + "sites/world-kilwa-kisiwani.html");
  assert.equal(await page.locator("#area-map svg a").count(),9);
  await page.locator("#area-map svg a").nth(8).click();
  await page.waitForURL(/#find-songo-mnara$/);
  assert.match(await page.locator(".guide-map-popup:not([hidden])").textContent(),/earthen buildings/);
  await page.goto(url + "sites/world-kerma-meroe.html");
  const kushPlaces = page.locator("#area-map svg a");
  assert.equal(await kushPlaces.count(),12);
  await kushPlaces.nth(9).click();
  await page.waitForURL(/#find-hamadab$/);
  const kushPopup=page.locator(".guide-map-popup:not([hidden])");
  await kushPopup.waitFor({state:"visible"});
  assert.match(await kushPopup.textContent(),/mid-sixth centuries/);
  for(const file of ["meroe-slag-map.png","western-deffufa-kerma.jpg"]){
    const picture=page.locator("img[src$="+JSON.stringify(file)+"]");
    await picture.scrollIntoViewIfNeeded();
    await picture.evaluate(img=>img.decode());
  }
  await page.goto(url + "sites/world-jenne-jeno.html");
  const jenneMoundPins = page.locator("#area-map svg a");
  assert.equal(await jenneMoundPins.count(),5);
  await jenneMoundPins.nth(2).click();
  await page.waitForURL(/#find-old-jenne$/);
  const jenneMoundPopup = page.locator(".guide-map-popup:not([hidden])");
  await jenneMoundPopup.waitFor({state:"visible"});
  assert.match(await jenneMoundPopup.textContent(),/thirteenth or fourteenth century/);
  const jenneFigure = page.locator('img[src$="jenne-inland-niger-seated-figure.jpg"]');
  await jenneFigure.scrollIntoViewIfNeeded();
  await jenneFigure.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-hadar-oldowan.html");
  const hadarPlan = page.locator(".world-guide-opening .world-media-plan");
  await hadarPlan.locator("img").evaluate(img=>img.decode());
  assert.equal(await hadarPlan.getByRole("link").count(),3);
  await hadarPlan.getByRole("link",{name:"BKT-3 volcanic ash",exact:true}).click();
  await page.waitForURL(/#reading-0$/);
  assert.match(await page.locator("#reading-0").textContent(),/2.35 ± 0.07/);
  await page.goto(url + "sites/world-great-zimbabwe.html");
  const zimbabwePlan = page.locator(".world-guide-opening .world-media-plan");
  await zimbabwePlan.locator("img").evaluate(img=>img.decode());
  assert.equal(await zimbabwePlan.getByRole("link").count(),3);
  await zimbabwePlan.getByRole("link",{name:"Great Enclosure",exact:true}).click();
  await page.waitForURL(/#reading-1$/);
  assert.match(await page.locator("#reading-1").textContent(),/1285–1395 CE/);
  const zimbabweWaterMap=page.locator('img[src$="great-zimbabwe-dhaka-survey.jpg"]');
  await zimbabweWaterMap.scrollIntoViewIfNeeded();
  await zimbabweWaterMap.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-carthage-leptis-north-africa.html");
  const northAfricaPins = page.locator("#area-map svg a");
  assert.equal(await northAfricaPins.count(),9);
  await northAfricaPins.last().click();
  await page.waitForURL(/#find-na-cartagena$/);
  const northAfricaPopup = page.locator(".guide-map-popup:not([hidden])");
  await northAfricaPopup.waitFor({state:"visible"});
  assert.match(await northAfricaPopup.textContent(),/209 BCE/);
  for(const file of ["carthage-punic-harbours.jpg","leptis-magna-amphitheatre.jpg"]){
    const photo=page.locator("img[src$="+JSON.stringify(file)+"]");
    await photo.scrollIntoViewIfNeeded();
    await photo.evaluate(img=>img.decode());
  }
  await page.goto(url + "sites/world-aksum.html");
  const aksumRegionalPins = page.locator("#area-map svg a");
  assert.equal(await aksumRegionalPins.count(),6);
  await aksumRegionalPins.nth(4).click();
  await page.waitForURL(/#find-beta-samati$/);
  const aksumRegionalPopup = page.locator(".guide-map-popup:not([hidden])");
  await aksumRegionalPopup.waitFor({state:"visible"});
  assert.match(await aksumRegionalPopup.textContent(),/771–485 BCE/);
  const yehaTemple = page.locator('img[src$="yeha-great-temple.jpg"]');
  await yehaTemple.scrollIntoViewIfNeeded();
  await yehaTemple.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-origin-stories-australia.html");
  const countryStoryPins = page.locator("#area-map svg a");
  assert.equal(await countryStoryPins.count(),13);
  await countryStoryPins.nth(3).click();
  await page.waitForURL(/#find-yawuru-roebuck$/);
  const countryStoryPopup = page.locator(".guide-map-popup:not([hidden])");
  await countryStoryPopup.waitFor({state:"visible"});
  assert.match(await countryStoryPopup.textContent(),/Marrimarrigun/);
  const craterPhoto = page.locator('img[src$="budj-bim-lake-surprise.jpg"]');
  await craterPhoto.scrollIntoViewIfNeeded();
  await craterPhoto.evaluate(img=>img.decode());
  await page.goto(url + "sites/lapita.html");
  const lapitaSettlementLinks = page.locator(".guide-place-terrain a");
  assert.equal(await lapitaSettlementLinks.count(),4);
  await lapitaSettlementLinks.last().click();
  await page.waitForURL(/#section-3$/);
  assert.match(await page.locator("#section-3").textContent(),/2838 ± 8/);
  const tongaSiteFigure = page.locator('img[src$="lapita-tonga-sites.png"]');
  await tongaSiteFigure.scrollIntoViewIfNeeded();
  await tongaSiteFigure.evaluate(img=>img.decode());
  await page.goto(url + "sites/gunditjmara.html");
  const gunditjmaraPlaces = page.locator(".guide-place-terrain a");
  assert.equal(await gunditjmaraPlaces.count(),3);
  await gunditjmaraPlaces.nth(2).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(),/1832–33/);
  const gunditjmaraTerrain = page.locator('.guide-place-terrain img');
  await gunditjmaraTerrain.scrollIntoViewIfNeeded();
  await gunditjmaraTerrain.evaluate(img=>img.decode());
  await page.goto(url + "sites/yap-rai.html");
  const raiPlaces = page.locator(".guide-place-terrain a");
  assert.equal(await raiPlaces.count(),6);
  await raiPlaces.nth(4).click();
  await page.waitForURL(/#section-4$/);
  assert.match(await page.locator("#section-4").textContent(),/Makiy village/);
  const raiTerrain = page.locator('.guide-place-terrain img');
  await raiTerrain.scrollIntoViewIfNeeded();
  await raiTerrain.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-lapita-melanesia-obsidian.html");
  const islandMelanesiaPins = page.locator("#area-map svg a");
  assert.equal(await islandMelanesiaPins.count(),8);
  await islandMelanesiaPins.nth(6).click();
  await page.waitForURL(/#find-teouma-efate$/);
  const islandMelanesiaPopup = page.locator(".guide-map-popup:not([hidden])");
  await islandMelanesiaPopup.waitFor({state:"visible"});
  assert.match(await islandMelanesiaPopup.textContent(),/2940–2880 cal BP/);
  const teoumaFieldMap = page.locator('img[src$="teouma-efate-map.png"]');
  await teoumaFieldMap.scrollIntoViewIfNeeded();
  await teoumaFieldMap.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-australian-trade-routes.html");
  const exchangePins = page.locator("#area-map svg a");
  assert.equal(await exchangePins.count(),8);
  await exchangePins.last().click();
  await page.waitForURL(/#find-ormi$/);
  const straitPopup = page.locator(".guide-map-popup:not([hidden])");
  await straitPopup.waitFor({state:"visible"});
  assert.match(await straitPopup.textContent(),/2600–1700 cal BP/);
  const mithaka = page.locator('img[src$="mithaka-pituri-map.png"]');
  await mithaka.scrollIntoViewIfNeeded();
  await mithaka.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-australian-frontier-conflicts.html");
  const frontier = page.locator("#area-map svg a");
  assert.equal(await frontier.count(),11);
  await frontier.nth(6).click();
  await page.waitForURL(/#find-myall-rufus$/);
  const myall = page.locator(".guide-map-popup:not([hidden])");
  await myall.waitFor({state:"visible"});
  assert.match(await myall.textContent(),/Seven men were convicted/);
  const memorial = page.locator('img[src$="myall-creek-memorial.jpg"]');
  await memorial.scrollIntoViewIfNeeded();
  await memorial.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-polynesian-voyaging-east.html");
  const voyagingPins = page.locator("#area-map svg a");
  assert.equal(await voyagingPins.count(),8);
  await voyagingPins.nth(3).click();
  await page.waitForURL(/#find-rarotonga$/);
  const adzePopup = page.locator(".guide-map-popup:not([hidden])");
  await adzePopup.waitFor({state:"visible"});
  assert.match(await adzePopup.textContent(),/2,500 kilometres/);
  const coastalMarae = page.locator('img[src$="taputapuatea-raiatea.jpg"]');
  await coastalMarae.scrollIntoViewIfNeeded();
  await coastalMarae.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-sahul-wallacea-hominins.html");
  const wallacea = page.locator("#area-map svg a");
  assert.equal(await wallacea.count(),9);
  await wallacea.nth(7).click();
  await page.waitForURL(/#find-elivavan$/);
  const wallaceaPopup = page.locator(".guide-map-popup:not([hidden])");
  await wallaceaPopup.waitFor({state:"visible"});
  assert.match(await wallaceaPopup.textContent(),/42,000 years old/);
  const fossils = page.locator('img[src$="mata-menge-fossils.jpg"]');
  await fossils.scrollIntoViewIfNeeded();
  await fossils.evaluate(img=>img.decode());
  await page.goto(url + "sites/central-east-polynesia.html");
  const centralPolynesia = page.locator("#place-map .guide-place-terrain");
  assert.ok((await centralPolynesia.boundingBox()).y<550);
  assert.equal(await centralPolynesia.getByRole("link").count(),4);
  await centralPolynesia.getByRole("link",{name:/Huahine · early deposits/}).click();
  await page.waitForURL(/#section-0$/);
  assert.match(await page.locator("#section-0").textContent(),/1050–1160 CE/);
  for (const file of ["faahia-excavation-plan.jpg","taputapuatea-marae.jpg"]) {
    const image = page.locator("img[src$=\""+file+"\"]");
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(img=>img.decode());
  }
  await page.goto(url + "sites/rapa-nui.html");
  const rapanui = page.locator("#place-map .guide-place-terrain");
  assert.ok((await rapanui.boundingBox()).y<550);
  assert.equal(await rapanui.getByRole("link").count(),5);
  await rapanui.getByRole("link",{name:/Haŋa Roa · the 1888 agreement/}).click();
  await page.waitForURL(/#section-4$/);
  assert.match(await page.locator("#section-4").textContent(),/Toro’s acceptance/);
  const proclamation = page.locator('img[src$="rapa-nui-1888-proclamation.jpg"]');
  await proclamation.scrollIntoViewIfNeeded();
  await proclamation.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-pleistocene-australia.html");
  const australiaPins = page.locator("#area-map svg a");
  assert.equal(await australiaPins.count(),10);
  await australiaPins.first().click();
  await page.waitForURL(/#find-madjedbebe$/);
  await page.locator(".guide-map-popup:not([hidden])").waitFor({state:"visible"});
  assert.match(await page.locator(".guide-map-popup:not([hidden])").textContent(),/65,000 years, debated/);
  const mungo = page.locator('img[src$="mungo-lunette.jpg"]');
  await mungo.scrollIntoViewIfNeeded();
  await mungo.evaluate(img=>img.decode());
  await page.goto(url + "sites/palau.html");
  const palau = page.locator("#place-map .guide-place-terrain");
  assert.ok((await palau.boundingBox()).y<550);
  assert.equal(await palau.getByRole("link").count(),7);
  await palau.getByRole("link",{name:/Babeldaob · terraces and hilltops/}).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(),/2,400–1,100/);
  const palauAerial = page.locator('img[src$="palau-rock-islands-aerial.jpg"]');
  await palauAerial.scrollIntoViewIfNeeded();
  await palauAerial.evaluate(img=>img.decode());
  await page.goto(url + "sites/pacific-complexes.html");
  const islandPins = page.locator("#place-map .guide-place-terrain").getByRole("link");
  assert.equal(await islandPins.count(),4);
  await islandPins.nth(2).click();
  await page.waitForURL(/#place-rapanui$/);
  assert.match(await page.locator("#place-rapanui").textContent(),/Rano Raraku/);
  for (const file of ["nan-madol-aerial-and-wall.jpg","haamonga.jpg","ahu-tongariki.jpg","puukohola-heiau.jpg"]) {
    const photo = page.locator("img[src$=\""+file+"\"]");
    await photo.scrollIntoViewIfNeeded();
    await photo.evaluate(img=>img.decode());
  }
  await page.goto(url + "sites/new-guinea-islands.html");
  const newGuineaLocalPins = page.locator("#place-map .guide-place-terrain").getByRole("link");
  assert.equal(await newGuineaLocalPins.count(),9);
  await newGuineaLocalPins.last().click();
  await page.waitForURL(/#section-6$/);
  assert.match(await page.locator("#section-6").textContent(),/Rabaul/);
  const rabaulPhoto = page.locator('img[src$="rabaul-waterfront-1910.jpg"]');
  await rabaulPhoto.scrollIntoViewIfNeeded();
  await rabaulPhoto.evaluate(img=>img.decode());
  await page.goto(url + "sites/world-new-guinea-highlands-exchange.html");
  const guineaPins = page.locator("#area-map svg a");
  assert.equal(await guineaPins.count(),9);
  await guineaPins.first().click();
  await page.waitForURL(/#find-mololo$/);
  assert.match(await page.locator("#find-mololo").textContent(),/55,000 cal BP/);
  const resinPhoto = page.locator('img[src$="mololo-resin-figure.jpg"]');
  await resinPhoto.scrollIntoViewIfNeeded();
  await resinPhoto.evaluate(img=>img.decode());
  await page.goto(url + "sites/nan-madol.html");
  const nanPlan = page.locator("#place-map .guide-place-terrain");
  assert.ok((await nanPlan.boundingBox()).y<550);
  await nanPlan.locator("img").evaluate(img=>img.decode());
  assert.equal(await nanPlan.getByRole("link").count(),6);
  await nanPlan.getByRole("link",{name:/Nandowas · enclosure and vault/}).click();
  await page.waitForURL(/#section-0$/);
  assert.match(await page.locator("#section-0").textContent(),/1197–1209 CE/);
  await page.goto(url + "sites/world-micronesia-stone-architectures.html");
  const islandArchitecture = page.locator("#area-map svg a");
  assert.equal(await islandArchitecture.count(),7);
  await islandArchitecture.last().click();
  await page.waitForURL(/#find-kosrae-leluh$/);
  assert.match(await page.locator("#find-kosrae-leluh").textContent(),/1322 CE/);
  await page.locator("#guide-media img").evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  await page.goto(url + "sites/micronesian-island-networks.html");
  const micronesianMap = page.locator("#place-map .guide-place-terrain");
  assert.ok((await micronesianMap.boundingBox()).y<550);
  await micronesianMap.locator("img").evaluate(img=>img.decode());
  assert.equal(await micronesianMap.getByRole("link").count(),9);
  await micronesianMap.getByRole("link",{name:/Unai Bapot/}).click();
  await page.waitForURL(/#section-0$/);
  assert.match(await page.locator("#section-0").textContent(),/1250–1130 BCE/);
  await page.goto(url + "sites/world-tasmania-lutruwita.html");
  const tasmaniaPins = page.locator("#area-map svg a");
  assert.equal(await tasmaniaPins.count(),7);
  await tasmaniaPins.nth(1).click();
  await page.waitForURL(/#find-laymina-paywuta$/);
  assert.match(await page.locator("#find-laymina-paywuta").textContent(),/41,600 years/);
  await page.locator("#guide-media img").evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  await page.goto(url + "sites/kuk.html");
  const kukChronology = page.locator("#kuk-chronology");
  assert.ok((await kukChronology.boundingBox()).y<550);
  assert.equal(await kukChronology.locator(".mound-track i").count(),6);
  await kukChronology.getByRole("link",{name:/Plant use at the wetland edge/}).click();
  await page.waitForURL(/#section-0$/);
  assert.match(await page.locator("#section-0").textContent(),/older natural channel/);
  await page.goto(url + "sites/world-hawaii-ahupuaa-unification.html");
  const hawaiiPins = page.locator("#area-map svg a");
  assert.equal(await hawaiiPins.count(),8);
  await hawaiiPins.first().click();
  await page.waitForURL(/#find-nanakuli-oahu-fishpond$/);
  assert.match(await page.locator("#find-nanakuli-oahu-fishpond").textContent(),/Paepae o Heʻeia/);
  await page.locator('img[src$="heeia-fishpond.jpg"]').evaluate(img=>img.decode());
  await page.goto(url + "sites/fiji-tonga-samoa.html");
  const islandTerrain = page.locator("#place-map .guide-place-terrain");
  assert.ok((await islandTerrain.boundingBox()).y<550);
  await islandTerrain.locator("img").evaluate(img=>img.decode());
  assert.equal(await islandTerrain.getByRole("link").count(),5);
  await islandTerrain.getByRole("link",{name:"Lapaha · reclamation and the wharf"}).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(),/1490–1640 CE/);
  await page.goto(url + "sites/world-west-polynesia-tonga-fiji-samoa.html");
  const lapitaPins = page.locator("#area-map svg a");
  assert.equal(await lapitaPins.count(),11);
  await lapitaPins.filter({hasText:"3"}).click();
  await page.waitForURL(/#find-nukuleka$/);
  assert.match(await page.locator("#find-nukuleka").textContent(),/2838 ± 8/);
  await page.locator('img[src$="bourewa-shell-jewellery.jpg"]').evaluate(img=>img.decode());
  await page.goto(url + "sites/budj-bim.html");
  const budjTerrain = page.locator("#place-map .guide-place-terrain");
  assert.ok((await budjTerrain.boundingBox()).y<550);
  await budjTerrain.locator("img").evaluate(img=>img.decode());
  assert.equal(await budjTerrain.getByRole("link").count(),4);
  await budjTerrain.getByRole("link",{name:"Tae Rak · the dated channel at Muldoons"}).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(),/6,600 years/);
  await page.goto(url + "sites/aotearoa.html");
  const waihemo = page.locator("#place-map .guide-place-terrain");
  assert.ok((await waihemo.boundingBox()).y<550);
  await waihemo.locator("img").evaluate(img=>img.decode());
  assert.equal(await waihemo.getByRole("link").count(),4);
  await waihemo.getByRole("link",{name:"Waihemo · coastal village"}).click();
  await page.waitForURL(/#section-0$/);
  assert.match(await page.locator("#section-0").textContent(),/1320 to 1440 CE/);
  await page.goto(url + "sites/solomons-vanuatu.html");
  const svTerrain = page.locator("#place-map .guide-place-terrain");
  assert.ok((await svTerrain.boundingBox()).y<550);
  await svTerrain.locator("img").evaluate(img=>img.decode());
  assert.equal(await svTerrain.getByRole("link").count(),8);
  await svTerrain.getByRole("link",{name:"Mangaas, Efate · Roi Mata"}).click();
  await page.waitForURL(/#section-6$/);
  assert.match(await page.locator("#section-6").textContent(),/Artok/);
  await page.goto(url + "sites/world-origin-stories-americas.html");
  const northStoryMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await northStoryMap.boundingBox()).y<550);
  assert.equal(await northStoryMap.locator("svg a").count(),6);
  await page.getByRole("link", { name: "Sky Woman in an Oneida account", exact: true }).click();
  await page.waitForURL(/#reading-3$/);
  assert.match(await page.locator("#reading-3").textContent(),/Turtle/);
  await page.goto(url + "sites/world-origin-stories-south-america.html");
  const southStoryMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await southStoryMap.boundingBox()).y<550);
  assert.equal(await southStoryMap.locator("svg a").count(),6);
  await page.getByRole("link", { name: "The Transformation Canoe in the Upper Rio Negro", exact: true }).click();
  await page.waitForURL(/#reading-3$/);
  assert.match(await page.locator("#reading-3").textContent(),/Ipanoré/);
  await page.goto(url + "sites/wari.html");
  const wariPlan = page.locator("#place-map");
  const wariPlanImage = wariPlan.locator(".guide-place-terrain img");
  assert.ok((await wariPlanImage.boundingBox()).y<550);
  await wariPlanImage.evaluate(img=>img.decode());
  assert.equal(await wariPlan.locator(".guide-place-terrain a").count(),4);
  await wariPlan.locator(".guide-place-terrain").getByRole("link", { name: "Cerro Baúl summit", exact: true }).click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(),/chicha/);
  await page.locator("#historical-narrative img").evaluate(img=>img.decode());
  await page.goto(url + "sites/moche.html");
  const mochePlan = page.locator("#place-map");
  const mochePlanImage = mochePlan.locator(".guide-place-terrain img");
  assert.ok((await mochePlanImage.boundingBox()).y<550);
  await mochePlanImage.evaluate(img=>img.decode());
  assert.equal(await mochePlan.locator(".guide-place-terrain a").count(),6);
  await mochePlan.getByRole("link", { name: "Huaca del Sol and the southern terrace", exact: true }).first().click();
  await page.waitForURL(/#section-2$/);
  assert.match(await page.locator("#section-2").textContent(),/tenth century/);
  await page.locator("#historical-narrative img").evaluate(img=>img.decode());
  await page.goto(url + "sites/maya-culture.html");
  const historyTimeline = page.locator("#maya-chronology");
  assert.ok((await historyTimeline.boundingBox()).y < 650);
  assert.equal(await historyTimeline.locator(".mound-chronology-row").count(),3);
  await historyTimeline.getByRole("link", { name: /Mayapán/ }).click();
  await page.waitForURL(/#section-1$/);
  assert.match(await page.locator("#section-1").textContent(),/1400–1450/);
  assert.equal(await historyTimeline.getByRole("link", { name: "Open the Maya cities map ↗" }).getAttribute("href"),"maya-centers.html#place-map");
  await page.goto(url + "sites/world-ain-boucherit.html");
  const ainBoucheritMap = page.locator(".world-guide-opening #area-map");
  assert.ok((await ainBoucheritMap.boundingBox()).y < 550);
  assert.equal(await ainBoucheritMap.locator("svg a").count(), 1);
  await page.getByRole("link", { name: "Compare the two dated layers →", exact: true }).click();
  await page.waitForURL(/#reading-0$/);
  assert.equal(await page.locator("#reading-0 tbody tr").count(), 2);
  await page.locator("#guide-media img").evaluate(img=>img.decode());

  await page.goto(url + "sites/chaco.html");
  const chacoRoads = page.getByRole("navigation", { name: "On this page" }).getByRole("link", { name: "Chacoan roads" });
  assert.ok((await chacoRoads.boundingBox()).y < 650);
  await chacoRoads.click();
  const survey = page.getByRole("navigation", { name: "Chaco road survey sheets" });
  const side = await survey.boundingBox();
  const plate = await page.locator("#map-chaco-ancient-roads-san-juan-basin img").boundingBox();
  assert.ok(plate.x + plate.width <= side.x && Math.abs(plate.y - side.y) < 280);
  for (const [name, id] of [["Great North Road", "chaco-great-north-road-survey"], ["South Road", "chaco-south-road-survey"]]) {
    await survey.getByRole("link", { name: new RegExp("^" + name) }).click();
    const sheet = page.locator("#map-" + id);
    await sheet.locator("img").evaluate(img => img.decode());
    await sheet.getByRole("button", { name: "Zoom into map" }).click();
    assert.match(await sheet.locator("output").textContent(), /150%/);
  }

  await page.goto(url + "sites/world-laetoli.html");
  await checkWideOpening();
  await page.locator(".world-guide-opening .world-media-plan").getByRole("link").first().waitFor();
  await page.getByRole("navigation", { name: "Page sections" }).getByRole("link", { name: "Sources" }).click();
  await page.waitForURL(/\/world-laetoli\.html#sources$/);

  await page.goto(url + "sites/world-everyday-writing.html");
  await checkWideOpening();
  const feature = page.locator(".world-writing-feature");
  await feature.getByRole("img").waitFor();
  assert.match(await feature.locator("blockquote").textContent(), /fresh.*cacao/i);
  await page.getByRole("link", { name: "Browse originals and translations" }).click();
  assert.ok(await page.getByRole("searchbox", { name: "Find a word or object" }).isVisible());
  assert.doesNotMatch(await page.locator("main").textContent(), /Limits of Sea-Lane Maps/);

  await page.goto(url + "sites/world-roman-cities.html#reading-6");
  await page.locator('[id="reading-6"] + section[id="reading-4"]').waitFor();
  assert.equal(await page.locator(".world-guide-feature img").count(), 1);

  for (const [guide, period, reading, heading] of [
    ["world-finland", "Saarenoja and Sujala", 0, /dated camps after the ice/],
    ["world-greenland-history", "Norse farms in the southwest", 3, /districts in the southwest/],
    ["world-hadrians-wall", "Building the frontier", 0, /about 122 CE/],
    ["world-iceland-history", "The Laki eruption", 7, /1783–1784/],
    ["world-ireland-history", "Rail, famine and migration", 4, /famine, migration and the census/],
    ["world-kilmartin", "Dunadd and Dál Riata", 4, /Dunadd above the River Add/],
    ["world-knossos-mycenae-athens", "Clay records", 0, /Mycenae and Pylos/],
    ["world-lascaux", "What the dated bones tell us", 2, /dated bones/],
    ["world-orkney", "When the lochs and shorelines changed", 4, /shorelines changed/],
    ["world-norway", "Churches and the stockfish trade", 3, /stockfish trade/],
    ["world-pompeii-rome-ostia", "From Rome’s public buildings", 0, /Pompeii’s shops/],
    ["world-scotland-history", "Displacement, labour and the Forth crossing", 4, /Forth crossing/],
    ["world-shetland", "Mousa, Old Scatness and Jarlshof", 3, /Mousa, Old Scatness and Jarlshof/],
    ["world-stonehenge", "Sarsens, bluestones and the Altar Stone", 2, /Altar Stone/],
    ["world-svalbard", "Summer whaling and a winter at Smeerenburg", 1, /Smeerenburg/],
    ["world-sweden", "Copper, overseas trade and the railway timetable", 3, /railway timetable/],
    ["world-ulster-history", "A timber circle, a gold boat and a tide mill", 1, /gold boat/],
    ["world-wales", "Caernarfon, Glyndŵr and Welsh in print", 3, /Welsh in print/],
  ]) {
    await page.goto(url + "sites/" + guide + ".html");
    await checkWideOpening();
    const map = page.locator(".world-guide-opening #area-map");
    const box = await map.boundingBox();
    assert.ok(box.y < page.viewportSize().height - 300 && box.height >= 300,
      guide + " shows at least 300px of the opening map at y=" + box.y);
    const periodLink = page.getByRole("navigation", { name: "Jump to a period" })
      .getByRole("link", { name: new RegExp(period) });
    await periodLink.click();
    await page.waitForURL(new RegExp("#reading-" + reading + "$"));
    assert.match(await page.locator("#reading-" + reading + " h2").textContent(), heading);
  }

  await page.goto(url + "sites/world-finland.html");
  const finlandMap = page.locator("#area-map");
  const finlandViewer = finlandMap.locator("[data-map-viewer]");
  await finlandViewer.getByRole("link", { name: /Kuurmanpohja/ }).click();
  await finlandViewer.getByRole("heading", { name: /Kuurmanpohja/ }).waitFor();
  await finlandViewer.getByRole("button", { name: "Zoom into map" }).click();
  assert.match(await finlandViewer.locator("output").textContent(), /150%/);
  await page.goto(url + "sites/world-finland.html#reference-maps");
  const officialMap = page.locator("#reference-maps").getByRole("link", { name: /Paikkatietoikkuna/ });
  assert.equal(await officialMap.getAttribute("href"), "https://kartta.paikkatietoikkuna.fi/");
  await page.locator('#guide-media img[src$="/finland.jpg"]').evaluate(img => img.decode());

  await page.goto(url + "sites/world-human-family.html");
  await checkWideOpening();
  assert.equal(await page.locator(".family-overview li").count(), 4);
  await page.getByRole("link", { name: "Branching family tree", exact: true }).click();
  await page.locator("#family-tree svg").first().waitFor();

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto(url + "sites/graveyard-scilly.html");
    const scillyMap = page.locator("#place-map .guide-place-terrain");
    const markers = scillyMap.getByRole("link");
    assert.equal(await markers.count(), 3);
    const bounds = await markers.evaluateAll(links => links.map(link => link.getBoundingClientRect().toJSON()));
    assert.ok(bounds.every((a, i) => bounds.slice(i + 1).every(b =>
      a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom
    )), "Scilly wreck markers have separate hit targets at width " + width);
    await scillyMap.getByRole("link", { name: "Schiller", exact: true }).click();
    await page.waitForURL(/#section-3$/);
  }
} finally {
  await fixture.close();
}
