# Hovenweep landscape

The regional scene in the Hovenweep guide connects the six canyon groups and Goodman Point. Its map links select cameras. The Square Tower card underneath retains the detailed layers, and the Castle guide retains its own scan. Loading any card is optional.

## Terrain

The scene spans about 50 × 24 km. Coordinates are metres relative to UTM 12N easting 680000, northing 4140000 and elevation 1600. North points toward negative Z. A polynomial fitted against the project's UTM conversion locates samples in the regional tile mosaic. Its residual is checked at the fitting points. Elevations use the same scale as horizontal distances.

The background uses all 120 zoom 13 Terrarium tiles listed in the Hovenweep entry of [the terrain registry](../data/guide-terrain/sources.json). The generator checks their SHA-256 hashes. [Mapzen terrain tiles](https://registry.opendata.aws/terrain-tiles/) provide regional context. Five [USGS 3DEP](https://www.usgs.gov/3d-elevation-program) one-metre products provide local samples from the Utah Statewide South and Central South 2020 and Colorado Southwest NRCS 2018 projects. The download script names each source tile and checks the GeoTIFF projection, grid spacing and compression. It reads 78 compressed blocks from USGS and caches decoded arrays.

The renderer uses a single adaptive triangle mesh. Vertex spacing varies from about 119 m on the mesa to about 1.3 m in small areas. We blend the regional surface into the local grids and reuse the earlier Square Tower terrain near the original survey anchors. Interpolation, ground classification near masonry, scan gaps and differences between surveys can all affect the apparent contact between terrain and walls. The scene is unsuitable for field navigation, measurements or discovering archaeological features. Colors, plants, shadows and loose rocks are illustrative.

## Architecture and interpretation

- Square Tower uses the existing HABS and LiDAR study with a simplified, untextured version of [John Toeppen's Castle scan](https://skfb.ly/69HQB), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Vertices are grouped on a 22 cm grid and collapsed triangles removed. The separate Castle viewer preserves the higher resolution model.
- The [Holly](https://www.nps.gov/hove/planyourvisit/holly.htm), [Horseshoe and Hackberry](https://www.nps.gov/hove/planyourvisit/horseshoe.htm), [Cutthroat Castle](https://www.nps.gov/hove/planyourvisit/cutthroat.htm) and [Cajon](https://www.nps.gov/hove/planyourvisit/cajon.htm) studies illustrate forms described by the National Park Service. Their buildings are approximate examples placed near existing public group markers. Their number, relative positions, openings, individual blocks and heights are conjectural. Do not infer astronomical alignments from the geometry.
- The [Crow Canyon report](https://crowcanyon.org/ResearchReports/GoodmanPoint/interim_reports/2005_2008/GPP_interim_report_2005_2008.pdf), page 6, describes 13 room blocks, at least 114 kivas, a great kiva and an estimated 450 rooms. The model diagrams the blocks and kivas. Partitions are symbolic and the layout is schematic. No excavation plan is reproduced.

## Rebuilding

Run from the atlas root with Python, NumPy, SciPy, Pillow and tifffile. The cache is local and excluded from the release.

```
python scripts/hovenweep-sources.py test-results/mesa-cache
python scripts/hovenweep-mesa.py test-results/mesa-cache test-results/mesa-cache/mesa.glb
```

The second command also writes camera.json alongside the cached samples. Omitting the GLB argument produces analytical hillshades of the local elevation grids for inspection. Review any replacement visually before updating the registered GLB, counts and hash in data/site-3d-models.json. Keep the research notes and detail associations in the manifest when refreshing camera positions.

## Photograph details

A model annotation can reference one locally licensed photograph in the guide media manifest with a heading, observation, study credit and DOI. Check the photographer's reuse terms separately from the paper. Record source, license, size, changes and checksum in the media manifest. Keep the close-up distinct from the interpreted surface. A single image does not establish depth or the exact placement of a relief. When the location is only known to a gallery or site, state that uncertainty.

The model keeps the selected camera while the photograph opens in a dialog. Enlargement, keyboard scrolling, Escape, the close button, phone widths and deferred loading are covered by tests/site-3d-viewer.browser.mjs.
