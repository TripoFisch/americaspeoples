# Acropolis of Athens

The [Athens Deep Dive](https://americaspeoples.11mosswood.us/sites/world-knossos-mycenae-athens.html#model-3d) has two layers. Fly to a landmark, then switch layers to compare it from the same point.

## Interpretation

The first layer places the four principal Classical buildings on the rock around 400 BCE. The west approach leads through the Propylaia, past Athena Nike. The Parthenon has eight columns across each end and seventeen along each flank. The Erechtheion bridges different levels, with six simplified figures on the south porch. The three timber seating banks at Dionysus illustrate [Moretti’s proposal](https://doi.org/10.3406/reg.2000.4419). Other reconstructions are possible.

Standing remains combines surviving and restored architecture. Look for the Roman Odeon of Herodes Atticus, the line of the Stoa of Eumenes and the later stone auditorium of Dionysus. The Odeon has no roof in this view. [Acoustic modeling](https://doi.org/10.3813/aaa.918151) explores what the lost roof would have changed.

The upper circuit, cliff, paths, scattered foundations, vegetation and secondary precincts are generalized. Heights, color, paving, column damage, roof details and the locations of loose blocks are illustrative. The models omit much of the sculpture, smaller monuments, modern scaffolding and city. They are unsuitable for measurements or navigation.

## Plan and sources

Plan data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under ODbL 1.0. The [source area](https://api.openstreetmap.org/api/0.6/map.json?bbox=23.7225,37.9698,23.7288,37.97335) includes ways 910010382, 910010327 and 910010328 for the circuit, 910010406, 910010334, 910010385 and 910010390 on the summit, and 985645894 and 10973697 below. The simplified plan is included in [the generator](../scripts/acropolis-model.py). Local axes run east, up and south in metres around 23.726° E, 37.9716° N. The terrain is an approximation built around the circuit and theater levels.

Architectural references include the [Parthenon](https://parthenonalive.culture.gov.gr/exhibit/parthenon), [Erechtheion](https://www.theacropolismuseum.gr/en/other-monuments-periklean-building-programme/erechtheion), [Propylaia](https://www.theacropolismuseum.gr/en/other-monuments-periklean-building-programme/propylaia), [Athena Nike](https://www.ysma.gr/en/monuments/temple-of-athena-nike/), [Odeon](https://parthenonalive.culture.gov.gr/exhibit/odeion-herodes-atticus) and [Stoa](https://parthenonalive.culture.gov.gr/exhibit/stoa-eumenes). The [scene records](../data/site-3d-models.json) give the papers found through Consensus, with a DOI on each close-up.

## Photographs

The photographer authorized atlas publication of five January 2017 images credited to the Atlas field collection. These cover the illuminated summit, Odeon, Nike bastion, Propylaia and Parthenon. Copyright remains with the photographer. Further use requires permission. The published copies exclude private camera metadata.

The other images are by Coolcaesar (Caryatids, CC BY 4.0), Jebulon (marble seat, CC0 1.0) and Steve Swayne (west frieze, CC BY-SA 2.0). See the [image manifest](../data/guide-media/manifest.json) for file pages, license links, changes and checksums. No photographs are embedded as textures.

## Rebuilding

With NumPy, SciPy and Shapely 2 installed, run both commands from the repository root. The generator needs neither private photographs nor network access. Update the scene counts, sizes and checksums if the geometry changes.

```
python scripts/acropolis-model.py classical data/site-3d/acropolis-classical.glb
python scripts/acropolis-model.py standing data/site-3d/acropolis-standing.glb
```
