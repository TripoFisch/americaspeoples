import {esc} from '../src/dom';
import type {SpeciesMediaAsset} from './human-family-tree';

const comparisons = [
  {
    id: 'kenyanthropus-platyops',
    name: 'Kenyanthropus platyops',
    note: 'This skull from the wider West Turkana region is a comparison for the time of Lomekwi. The stone assemblage has no identified maker.',
  },
  {
    id: 'paranthropus-boisei',
    name: 'Paranthropus boisei',
    note: 'This later fossil illustrates one member of the genus. The much older Nyayanga teeth establish the presence of Paranthropus at the locality and leave the toolmaker’s identity open.',
  },
  {
    id: 'homo-habilis',
    name: 'Homo habilis',
    note: 'This early Homo fossil offers another comparison for the Oldowan world. Tool types alone cannot assign an assemblage to Homo habilis.',
  },
];

export function earlyToolMakersHTML(media: ReadonlyMap<string, SpeciesMediaAsset>): string {
  const figures = comparisons.map(({id, name, note}) => {
    const image = media.get(id);
    if (!image) throw new Error(`Missing fossil comparison image for ${id}`);
    return `<figure>
  <a href="species/${id}.html"><img src="species/media/${esc(image.file)}" width="${image.width}" height="${image.height}" alt="${esc(image.alt)}" loading="lazy" decoding="async"></a>
  <figcaption><strong><a href="species/${id}.html">${name}</a></strong><br>${note}
   <span class="world-guide-media-credit">${esc(image.title)} · ${esc(image.credit)} · <a href="${esc(image.sourceUrl)}">Image source</a> · <a href="${esc(image.licenseUrl)}">${esc(image.license)}</a></span>
  </figcaption>
 </figure>`;
  });
  return `<section id="tool-maker-comparisons"><h2>Faces from the human family</h2>
 <p>These fossil comparisons show some of the hominins alive in the early toolmaking world. The jaws and teeth preserve parts of their anatomy, and the stone preserves traces of their actions.</p>
 <div class="world-guide-media">${figures.join('')}</div>
 <p><a class="crosslink-btn" href="world-human-family.html">Read the branching human family →</a> <a class="crosslink-btn" href="../#origins">Open the human timeline →</a></p>
</section>`;
}
