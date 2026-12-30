# Machu Picchu ridge model

This is a photo-informed study of the standing ruins and landscape. It combines a modern plan, modern elevation tiles and an interpretation of masonry seen in openly licensed photographs. No survey-grade measurements or camera calibration are implied. The model does not depict all buildings as they would have looked at a single historic date.

## Rebuilding

Use Python with NumPy, SciPy, Pillow and Shapely 2. The generator runs separately from the web build. Normal atlas builds use the committed GLB and validate the file against the manifest.

1. In `data/guide-terrain/sources.json`, find the `machu-picchu` map. Download its four Terrarium tiles to a working directory, naming each file `X-Y.png` from the last two parts of the URL. The generator verifies the registered SHA-256 digests.
2. From the repository root, run `python scripts/machu-picchu-model.py path/to/tiles data/site-3d/machu-picchu-ridge.glb`.
3. Record the printed vertex count, length in bytes, triangle count and SHA-256 in `data/site-3d-models.json`. Increment the model revision for edits. Run the guide build and inspect the camera selections, including the long ridge view and the stone basins. Numerical library differences may change triangulation and file hashes.

## Reading the model

The scene uses metres, with X east, Z south and Y up from a local reference of 2,400 metres. A plan unit in the guide’s 1,200 × 600 frame is about 0.55 m. The generator reads all 88 mapped building polygons and 168 wall paths. Minimum rotated rectangles simplify rooms. The U-shaped Main Temple and the Three Windows have separate treatments. The plan’s polygon and path ordering matters. Compare the numbered features before replacing the extract.

The ridge uses the same Mapzen elevation inventory as the guide. A fine mesh near the buildings grades into a coarser surrounding landscape. The generator levels pads and introduces stepped cuts and fills where the tiles cannot resolve individual terraces. The southern stair and agricultural flights, the watch hut, the Intihuatana platforms, the arrangement of the cave boulders, and the course heights and paths are illustrative. Neither the paths nor the ground are suitable for navigation. The trees, quarry blocks and shadow colors are visual aids. The open gables and selected thatched roofs invite comparison of building forms.

The architectural and landscape references below are supplemented by the guide’s existing archaeological records. The list in the model manifest is also displayed in the Deep Dive. No photo pixels are embedded in the geometry.

- [Plan · © OpenStreetMap contributors, ODbL 1.0](https://www.openstreetmap.org/#map=18/-13.1640/-72.5451)
- [Modern relief · Mapzen Terrain Tiles, AWS Open Data](https://registry.opendata.aws/terrain-tiles/)
- [Terrain data sources and attribution · Tilezen](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)
- [Sasha India · Terraces and gables, CC BY 2.0](https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Peru_(36130383073).jpg)
- [Brian Jeffery Beggerly · Ridge panorama, CC BY 2.0](https://commons.wikimedia.org/wiki/File:Machu_Picchu_panorama.jpg)
- [Pierre André Leclercq · Temple of the Sun, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Machu_Picchu,_le_temple_du_soleil.jpg)
- [Hiram Bingham · Three Windows in 1912, public domain in the US](https://commons.wikimedia.org/wiki/File:The_temple_of_the_three_windows_in_1912.jpg)
- [Alesegura · Intihuatana, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Intihuatana_in_Machu_Picchu.jpg)
- [Colegota · Temple of the Condor, CC BY-SA 2.5 Spain](https://commons.wikimedia.org/wiki/File:Machu-picchu-c19.jpg)
- [Hugh Llewelyn · Water Mirrors, CC BY-SA 2.0](https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Water_Mirrors.jpg)
