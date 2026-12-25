const landmarks = [
  { name: 'El Castillo & Sea Cliff', x: 506, y: 266, href: '#section-0' },
  { name: 'Temple of the Frescoes', x: 422, y: 274, href: '#section-1' },
  { name: 'House of the Columns (Halach Uinic)', x: 400, y: 222, href: '#section-1' },
  { name: 'Temple of the Wind', x: 586, y: 146, href: '#section-0' },
  { name: 'Great Wall & Watchtowers', x: 256, y: 92, href: '#section-0' },
  { name: 'Beach Landing Cove', x: 536, y: 312, href: '#model-3d' },
];

export function tulumOpening(): { html: string; rowIds: Map<string, string> } {
  const width = 760;
  const height = 495;
  const pins = landmarks
    .map(
      ({ name, x, y, href }, index) =>
        `<span class="guide-place-position" style="left:${(x / width) * 100}%;top:${(y / height) * 100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index + 1}</a></span>`,
    )
    .join('');
  const key = landmarks
    .map(
      ({ name, href }, index) =>
        `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index + 1}</span>${name}</a></li>`,
    )
    .join('');

  return {
    rowIds: new Map(),
    html: `<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">The Walled Coastal Precinct of Tulum (Zama)</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Coastal precinct plan of Tulum showing the three-sided Great Wall on land, the 12-meter limestone sea cliff facing the Caribbean Sea, El Castillo above the beach cove, Temple of the Frescoes, House of the Columns, and Temple of the Wind." style="display:block;width:100%;height:auto;border-radius:inherit">
          <!-- Limestone shelf (land) -->
          <rect width="${width}" height="${height}" fill="#e6ebd6"/>
          <!-- Caribbean Sea -->
          <path d="M676 0 L632 95 L612 162 L575 232 L548 278 C530 302 522 325 538 345 L516 420 L488 495 L760 495 L760 0 Z" fill="#82c4cf"/>
          <!-- Reef shelf / deeper turquoise -->
          <path d="M716 0 L674 110 L652 190 L612 282 L582 375 L546 495 L760 495 L760 0 Z" fill="#5daab8" opacity="0.65"/>
          <!-- Sandy landing cove -->
          <path d="M548 278 C526 300 518 326 534 345 L550 326 C546 312 552 296 562 284 Z" fill="#f3e6be"/>
          <!-- 12m karst cliff rim -->
          <path d="M666 0 L620 96 L600 164 L562 232 L538 274 M525 350 L504 422 L476 495" fill="none" stroke="#8e6c49" stroke-width="4" stroke-linecap="round"/>
          <!-- Three-sided Great Wall -->
          <path d="M614 114 L322 48 L156 436 L478 468" fill="none" stroke="#6d7068" stroke-width="8" stroke-linejoin="round"/>
          <path d="M614 114 L322 48 L156 436 L478 468" fill="none" stroke="#d9dad2" stroke-width="3" stroke-linejoin="round"/>
          <!-- Watchtowers -->
          <rect x="312" y="38" width="18" height="18" fill="#c7b28e" stroke="#6c5a42" stroke-width="2"/>
          <rect x="148" y="426" width="18" height="18" fill="#c7b28e" stroke="#6c5a42" stroke-width="2"/>
          <!-- Inner plaza paving -->
          <path d="M362 192 L486 218 L462 340 L344 316 Z" fill="#efe9cf" stroke="#b9b59b" stroke-width="1.5"/>
          <!-- Monument footprints -->
          <g fill="#c9b086" stroke="#6d593e" stroke-width="2">
            <!-- El Castillo -->
            <rect x="486" y="236" width="44" height="58" rx="2" transform="rotate(14 508 265)"/>
            <rect x="495" y="248" width="26" height="32" rx="1" fill="#b49565" transform="rotate(14 508 265)"/>
            <!-- Temple of the Frescoes -->
            <rect x="406" y="260" width="30" height="24" rx="2" transform="rotate(14 421 272)"/>
            <!-- House of the Columns -->
            <rect x="372" y="206" width="56" height="24" rx="2" transform="rotate(14 400 218)"/>
            <!-- The Palace (House of the Cenote / Great Platform) -->
            <rect x="394" y="156" width="46" height="24" rx="2" transform="rotate(14 417 168)"/>
            <!-- Casa de Chultun -->
            <rect x="336" y="246" width="24" height="36" rx="2" transform="rotate(14 348 264)"/>
            <!-- Temple of the Wind -->
            <rect x="574" y="136" width="24" height="20" rx="2" transform="rotate(14 586 146)"/>
            <!-- South Palace / Temples -->
            <rect x="352" y="352" width="32" height="22" rx="2" transform="rotate(14 368 363)"/>
            <rect x="424" y="390" width="28" height="22" rx="2" transform="rotate(14 438 401)"/>
          </g>
          <!-- Clean labels -->
          <g fill="#22362d" font-family="system-ui,sans-serif" font-size="13.5" font-weight="650">
            <text x="588" y="266" fill="#103b47" font-size="15.5" font-weight="700">Caribbean Sea</text>
            <text x="588" y="285" fill="#184d5b" font-size="12" font-weight="600">Barrier reef offshore</text>
            <text x="418" y="144" text-anchor="middle">The Palace</text>
            <text x="356" y="198" text-anchor="end">House of the Columns</text>
            <text x="328" y="286" text-anchor="end">Casa de Chultún</text>
            <text x="412" y="314" text-anchor="middle">Temple of the Frescoes</text>
            <text x="536" y="232" text-anchor="start">El Castillo</text>
            <text x="556" y="346" text-anchor="start" fill="#103b47">Landing Cove</text>
            <text x="560" y="122" text-anchor="end">Temple of the Wind</text>
            <text x="200" y="268" transform="rotate(-67 200 268)" text-anchor="middle" fill="#475049" font-size="13">GREAT WALL (~780 m)</text>
            <text x="708" y="42" fill="#103b47" font-size="15" font-weight="700">↑ N</text>
          </g>
        </svg>${pins}
      </div><figcaption>Schematic plan derived from OpenStreetMap monument footprints and S.K. Lothrop’s 1924 Carnegie Institution survey. The three-sided limestone wall encloses the landward approaches while 12-meter cliffs and an offshore barrier reef guard the seaward flank.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Precinct landmarks</h3><ul>${key}</ul>
        <h3>Explore Tulum</h3><ul class="guide-place-extra">
          <li><a href="#model-3d">Interactive 3D precinct (As It IS ↔ ~1450 CE)</a></li>
          <li><a href="#historical-narrative">History &amp; photographs</a></li>
          <li><a href="#terrain-maps">Regional Yucatán coast map</a></li>
        </ul></nav>
    </div>
  </section>`,
  };
}
