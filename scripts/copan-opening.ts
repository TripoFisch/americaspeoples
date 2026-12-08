const landmarks=[
  {name:'Great Plaza',x:351,y:91,href:'#section-0'},
  {name:'Ballcourt',x:393,y:200,href:'#section-1'},
  {name:'Hieroglyphic Stairway',x:433,y:253,href:'#section-4'},
  {name:'Temple 16 and buried temples',x:425,y:384,href:'#section-2'},
];
const guidebook='https://www.ancientamericas.org/sites/default/files/CKguidebook_english.compressed.pdf#page=13';
const conservation='https://www.getty.edu/projects/maya-initiative/hieroglyphic-stairway-at-copan/';
const stairway='https://peabody.harvard.edu/cmhicurrent-researchhieriglyphic-stairway';

export function copanOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=landmarks.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=landmarks.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">From the Great Plaza to the Acropolis</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic plan of Copán’s Principal Group, from the Great Plaza in the north past the ballcourt and Hieroglyphic Stairway to Temple 16, between the West and East courts of the Acropolis" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#e8ead9"/>
          <path d="M259 71L361 48L467 71L474 139H292L286 224L373 253L447 227L490 263L489 401L307 422L284 356L279 269L239 236L238 140Z" fill="#f4edd3" stroke="#a0a083" stroke-width="2"/>
          <g fill="#cdbb99" stroke="#796b51" stroke-width="2">
            <path d="M244 71L357 44L466 63L494 109L470 137L458 125L475 112L456 78L357 62L260 85L262 130H247Z"/>
            <rect x="331" y="120" width="43" height="25" rx="3"/>
            <rect x="368" y="177" width="14" height="47" rx="2"/>
            <rect x="404" y="177" width="14" height="47" rx="2"/>
            <path d="M443 232H473V273H443Z M415 246H443V260H415Z"/>
            <path d="M303 299L405 294L497 307L493 407L300 427Z" fill="#b2ab83"/>
            <rect x="321" y="326" width="75" height="60" rx="3" fill="#f4edd3"/>
            <rect x="427" y="325" width="54" height="40" rx="3" fill="#f4edd3"/>
            <rect x="396" y="371" width="58" height="30" rx="2"/>
            <rect x="409" y="376" width="34" height="20" rx="2" fill="#b18e60"/>
          </g>
          <g fill="#344840" font-family="system-ui,sans-serif" font-size="16" font-weight="650">
            <text x="206" y="100" text-anchor="end">Great Plaza</text>
            <text x="349" y="205" text-anchor="end">Ballcourt</text>
            <text x="492" y="257">Hieroglyphic Stairway</text>
            <text x="304" y="289">Acropolis</text>
            <text x="357" y="351" text-anchor="middle">West</text><text x="357" y="370" text-anchor="middle">Court</text>
            <text x="456" y="350" text-anchor="middle">East</text>
            <text x="470" y="391">Temple 16</text>
            <text x="652" y="58">↑ N</text>
          </g>
        </svg>${markers}
      </div><figcaption>The ballcourt stands between the Great Plaza and the Hieroglyphic Stairway. Temple 16 rises between two Acropolis courts and encloses earlier buildings. The shapes are schematic. <a href="${guidebook}">Published plan of the Principal Group ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${guidebook}">Published site plan ↗</a></li>
          <li><a href="${stairway}">Peabody’s Stairway research ↗</a></li>
          <li><a href="${conservation}">Getty conservation project ↗</a></li>
          <li><a href="#section-5">Water and households</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
        </ul></nav>
    </div>
  </section>`};
}
