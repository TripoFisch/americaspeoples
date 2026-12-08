const places=[
  {name:'Pacific entrance to the strait',x:168,y:130,href:'#section-0'},
  {name:'Punta Arenas',x:355,y:147,href:'#section-3'},
  {name:'Atlantic entrance to the strait',x:540,y:84,href:'#section-2'},
  {name:'Beagle Channel',x:470,y:268,href:'#section-1'},
  {name:'Cape Horn',x:565,y:377,href:'#section-2'},
  {name:'Drake Passage',x:456,y:412,href:'#section-5'},
];
const plans='https://wellcomecollection.org/works/cun78dra';

export function southernOceanOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Three passages around Tierra del Fuego</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic of southern South America with the Strait of Magellan to the north of Tierra del Fuego, the Beagle Channel to the south, and the Cape Horn route out in Drake Passage" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#d5e6e7"/>
          <g fill="#dedfc1" stroke="#9da990" stroke-width="2">
            <path d="M95 0H650L611 49L552 63L497 66L450 105L396 124L360 131L323 178L297 214L270 205L273 176L249 154L222 131L194 120L168 97L139 83L120 64Z"/>
            <path d="M510 107L567 107L597 137L598 177L578 216L563 231L524 229L499 245L447 249L420 236L371 252L344 238L336 207L364 178L388 151L414 146L447 133L482 111Z"/>
            <path d="M233 174L261 185L262 214L280 229L268 251L240 247L210 223L197 191Z M207 240L227 251L219 279L203 287L174 266L175 248Z"/>
            <path d="M345 260L377 269L398 258L430 272L420 298L387 307L372 290L342 293L323 285Z"/>
            <path d="M449 281L483 275L522 270L543 286L530 308L498 319L468 308L442 310Z"/>
            <path d="M549 272L576 257L596 272L594 295L569 307L552 297Z M587 320L615 308L632 319L616 338L596 346L580 339Z"/>
            <path d="M533 333L557 321L576 337L586 363L568 378L553 365L543 353Z"/>
          </g>
          <path d="M76 106L122 110L168 130L208 145L239 166L254 178L272 204L304 219L317 173L355 147L401 140L457 110L506 85L540 84L628 77" fill="none" stroke="#286c67" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M104 233L153 237L204 260L254 273L295 279L341 253L373 254L419 260L470 263L516 262L563 243L631 244" fill="none" stroke="#426c9c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M75 309Q152 351 267 365T449 383L515 390Q609 387 649 359L700 311" fill="none" stroke="#a25843" stroke-width="6" stroke-linecap="round"/>
          <g fill="#374842" font-family="system-ui,sans-serif" font-size="15" font-weight="650">
            <text x="287" y="62">South American mainland</text>
            <text x="167" y="160" text-anchor="middle">Pacific entrance</text>
            <text x="350" y="108" text-anchor="middle">Punta Arenas</text>
            <text x="615" y="58" text-anchor="middle">Atlantic entrance</text>
            <text x="454" y="200" text-anchor="middle">Isla Grande de Tierra del Fuego</text>
            <text x="480" y="231">Beagle Channel</text>
            <text x="588" y="396">Cape Horn</text>
            <text x="455" y="448" text-anchor="middle">Drake Passage</text>
            <text x="672" y="49">↑ N</text>
          </g>
          <g transform="translate(27 398)" fill="#374842" font-family="system-ui,sans-serif" font-size="14" font-weight="650">
            <path d="M0 0H22" stroke="#286c67" stroke-width="5"/><text x="29" y="5">Strait of Magellan</text>
            <path d="M0 22H22" stroke="#426c9c" stroke-width="5"/><text x="29" y="27">Beagle Channel</text>
            <path d="M0 44H22" stroke="#a25843" stroke-width="5"/><text x="29" y="49">Cape Horn route</text>
          </g>
        </svg>${markers}
      </div><figcaption>Magellan runs between the mainland and Tierra del Fuego. Beagle Channel lies south of the large island. The outer route rounds Cape Horn into Drake Passage. The lines show the corridors and simplify the coastline. <a href="#area-reference-maps">Open the full survey charts</a>.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="#area-reference-maps">Full historical and ocean charts</a></li>
          <li><a href="${plans}">FitzRoy’s Beagle survey chart ↗</a></li>
          <li><a href="#section-4">Wind and tides</a></li>
          <li><a href="#section-5">Wave heights</a></li>
        </ul></nav>
    </div>
  </section>`};
}
