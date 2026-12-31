# Chaco Canyon and Great North Road

The Chaco and Chaco Culture guides share a viewer at `sites/chaco-3d/index.html`. The standalone default opens Pueblo Bonito. The #roads fragment starts at regional scale. The guide button loads that viewer only on request through open.js in a shadow root. Keep the existing frame and script protections in place.

## What is measured

The survey links and licensing information appear under Survey, plans and research in the viewer. A regional Terrarium grid provides the wider setting. The canyon uses sampled elevations from the 2016 NCALM half-meter survey (Dorshow, OpenTopography, [DOI](https://doi.org/10.5069/G9XG9P8D), CC BY 4.0). Local grading around kivas and model resolution changes affect individual vertices. The vertical scale is 1 to 1. The road profile exaggerates relief for legibility.

The seven road nodes and six edges in land.js come from the atlas Chaco road network. Lines between nodes follow terrain and use scale-dependent width. These schematic corridors cannot establish a surveyed road alignment. Compare them with the survey images and the uncertainty notes already in the guide.

The relief, modern aerial coverage, mapped plans, archaeological plans and cited literature have different resolutions and dates. Buildings use interpreted wall profiles, openings, room grids and roofs. Do not use the reconstructions as measurements. The model includes representative wall texture samples from credited images. The viewer lists authors and licenses. Keep modified share-alike samples under their original terms. Public trail rock-art photos are shown without panel coordinates.

## Maintenance

Edit scripts/chaco-viewer.js. Use the Three.js build directory described in [field studies](field-studies.md) and bundle the viewer with the following command.

```powershell
node -e "require('esbuild').buildSync({entryPoints:['scripts/chaco-viewer.js'],bundle:true,minify:true,nodePaths:[process.env.FIELD_BUILD+'/node_modules'],outfile:'sites/chaco-3d/chaco-app.js'})"
```

The reviewed web inputs are land.js (sampled terrain, outlines and roads), chaco-data.js (imagery, samples and credits), and photos. Preserve relative paths and the Three.js license. Never bundle the private work area. Follow DEPLOYMENT.md and run `node scripts/check-chaco.mjs` after packaging. Repeat with the public atlas origin as the first argument after publishing. Check both guide routes as well as the viewer.
