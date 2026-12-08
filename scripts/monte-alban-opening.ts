const places=[
  {name:'South Platform',x:111,y:293,href:'#section-5'},
  {name:'Danzantes gallery',x:215,y:139,href:'#section-1'},
  {name:'Building J inscriptions',x:233,y:240,href:'#section-2'},
  {name:'Great Plaza',x:383,y:224,href:'#section-0'},
  {name:'North Platform',x:539,y:218,href:'#section-4'},
  {name:'Main ballcourt',x:447,y:333,href:'#section-3'},
];
const plans='https://lugares.inah.gob.mx/sites/default/files/zonasf/201_monte_alban.pdf#page=2';

export function monteAlbanOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Across Monte Albán’s Great Plaza</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic of the Great Plaza from the South Platform on the left to the North Platform on the right, with the Danzantes on the west side, Building J in the center and the ballcourt on the east." style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#dce5d0"/>
          <path d="M63 124Q135 80 238 89L461 116Q553 101 642 178L665 311L571 389L258 375L104 344L62 260Z" fill="#d3d5a9" stroke="#a9ad83" stroke-width="2"/>
          <path d="M126 151L519 160L530 327L130 308Z" fill="#f3e4bc" stroke="#ac9e78" stroke-width="2"/>
          <g fill="#c6a77e" stroke="#745e48" stroke-width="2">
            <path d="M86 157H135V311H86Z M97 222H132V249H97Z"/>
            <path d="M498 156L571 160L580 295L495 292Z M515 195H555V249H515Z" fill-rule="evenodd"/>
            <path d="M179 123H237V161H179Z M251 125H272V164H251Z"/>
            <path d="M218 222L251 228L259 252L226 265L211 241Z"/>
            <rect x="272" y="230" width="35" height="30" rx="2"/><rect x="310" y="228" width="35" height="34" rx="2"/><rect x="348" y="230" width="35" height="31" rx="2"/>
            <path d="M425 305H475V318H463V344H475V357H425V344H437V318H425Z"/>
            <rect x="278" y="308" width="46" height="35" rx="2"/><rect x="332" y="310" width="36" height="37" rx="2"/><rect x="381" y="313" width="31" height="37" rx="2"/>
          </g>
          <g fill="#3e493c" font-family="system-ui,sans-serif" font-size="18" font-weight="650">
            <text x="216" y="104" text-anchor="middle">Danzantes</text>
            <text x="71" y="344">South Platform</text>
            <text x="568" y="141">North Platform</text>
            <text x="159" y="281">Building J</text>
            <text x="383" y="205" text-anchor="middle">Great Plaza</text>
            <text x="489" y="335">Ballcourt</text>
            <text x="647" y="64">N →</text>
          </g>
        </svg>${markers}
      </div><figcaption>The Great Plaza runs between the two platforms. The Danzantes are on its west side, Building J stands within the plaza, and the ballcourt is on the east. North is to the right. <a href="${plans}">INAH site plan ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">INAH site plan ↗</a></li>
          <li><a href="#section-6">Read about Tomb 7</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="teotihuacan.html">Explore Teotihuacan ↗</a></li>
        </ul></nav>
    </div>
  </section>`};
}
