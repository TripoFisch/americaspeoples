# Deep time in 3D

The viewer at `sites/deep-time/index.html` uses a fragment to choose a study. The guide index and Human Family guide offer the whole collection. The main article for each study is also the return destination from that model.

| Fragment | Primary Deep Dive | Scope |
| --- | --- | --- |
| denisova | world-neanderthal-fossils | Three chambers, excavation cutaways and an evidence timeline |
| laetoli | world-laetoli | Site G impressions and a separate Site S comparison |
| hadar | world-lucy | Find setting and possible floodplain deposition |
| wonderwerk | world-early-technology | Cave profile, Excavation 1 and laboratory figures |
| dmanisi | world-earliest-activity | Composite excavation, basalt and channel fill |

## Evidence and reuse

The viewer distinguishes modern terrain from the interpretive models. Regional elevation samples come from the [Mapzen terrain tiles](https://registry.opendata.aws/terrain-tiles/) in a 257 by 257 grid at 40 m spacing. Each site has three research links in papers.js. Credits, licenses and original image links appear in the viewer. Some illustrated surfaces use cropped image samples. Retain attribution, modification notes and share-alike terms when editing or replacing them. For Wonderwerk, the survey and site photographs are linked on the Zamani Project site. The included figures show open research results.

Publish only reviewed image copies. Check photographic backgrounds and visitor faces, keeping reconstructed faces, motifs and fossils intact. Never place working folders, unreviewed originals or local contact sheets in the release.

## Maintenance

Guide links are generated in scripts/build.ts. Edit scripts/deep-time-viewer.js and rebuild app.js with the Three.js directory described in [field studies](field-studies.md).

```powershell
node -e "require('esbuild').buildSync({entryPoints:['scripts/deep-time-viewer.js'],bundle:true,minify:true,nodePaths:[process.env.FIELD_BUILD+'/node_modules'],outfile:'sites/deep-time/app.js'})"
```

Commit both source and browser bundle. Follow DEPLOYMENT.md. After packaging, run `node scripts/check-deep-time.mjs` from the atlas root. Repeat with the public atlas origin as its argument after deploying. This checks article links, model controls, reference image decoding, return paths, mobile width and published file integrity.
