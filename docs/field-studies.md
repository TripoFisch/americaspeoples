# Atlas 3D field studies

The deployable viewer, catalog, photographs, geometry and Three.js license are in `sites/field-studies`. The catalog uses relative links to the atlas media libraries as well as its own images. Keep all credits, license links, modification notes and distinctions between scans, modern remains and interpretive models when updating it. A repeated masonry sample conveys material and color only. It cannot establish the position of individual stones.

## Updating the viewer

After installing atlas dependencies, run the following from the repository root. Three.js is pinned in a temporary build directory to keep the viewer independent of the main atlas bundle.

```powershell
$env:FIELD_BUILD = Join-Path $env:TEMP "atlas-field-three-180"
npm.cmd install --prefix $env:FIELD_BUILD --no-save --ignore-scripts three@0.180.0
node -e "require('esbuild').buildSync({entryPoints:['scripts/field-viewer.js'],bundle:true,minify:true,nodePaths:[process.env.FIELD_BUILD+'/node_modules'],outfile:'sites/field-studies/viewer.js'})"
```

Commit both source and bundle. Follow the release procedure in DEPLOYMENT.md and run `node scripts/check-field-studies.mjs` against the built web tree. Repeat with the public atlas origin as the first argument after publishing.

## Reviewing photographs

1. Verify permission to publish and modify each image. Preserve attribution and share-alike terms. Leave private originals outside the public tree.
2. Strip metadata from display copies. Scan at multiple scales for human faces and inspect both the detections and full scenes visually. Check visitors in the distance and at the edges. Exclude motifs, carvings, statues and other depicted faces from blurring.
3. Blur people on the display copies, including any additional people found manually. Review the result at full size. Derive textures and previews from reviewed images. Update media hashes where applicable.
4. Check the packaged files against the reviewed copies, including aliases and direct links. Check again on the live server. Keep all album paths, unreviewed exports, contact sheets and local working folders out of the release.

The viewer test checks navigation and loading. It cannot certify privacy or historical accuracy.
