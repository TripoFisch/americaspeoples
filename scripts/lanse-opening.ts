const landmarks=[
  {name:'Hall F and Hut G',x:440,y:105,href:'#section-2'},
  {name:'Hall D and the dated wood',x:497,y:250,href:'#section-1'},
  {name:'Hall A and its neighboring buildings',x:439,y:366,href:'#section-2'},
  {name:'Iron furnace across the brook',x:234,y:349,href:'#section-2'},
];
const survey='https://journals.lib.unb.ca/index.php/NFLDS/article/download/140/237#page=8';
const study='https://www.nature.com/articles/s41586-021-03972-8';

export function lanseOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=landmarks.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=landmarks.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Halls and ironworking at Epaves Bay</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic of the excavated turf halls east of Black Duck Brook, with the iron furnace across the brook near Epaves Bay" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#dce5cf"/>
          <path d="M0 0H153L149 65L164 117L145 164L114 215L106 249L67 297L0 340Z" fill="#b2d1d5"/>
          <path d="M156 110C214 99 214 160 228 177S309 237 319 270S262 299 257 331S255 394 289 418S345 468 357 427S348 389 384 421S491 443 545 452S559 466 565 470" fill="none" stroke="#79a3aa" stroke-width="15"/>
          <path d="M394 46C453 37 502 59 508 127S560 205 545 279S504 335 504 403L398 420C365 387 399 340 419 295S421 220 397 183S358 95 394 46Z" fill="#eee6c8" stroke="#a2a784" stroke-width="2"/>
          <g fill="#b48566" stroke="#5f5144" stroke-width="2.4">
            <path d="M425 70L456 83L442 126L409 115Z M432 74L418 118 M425 96L449 103" fill-rule="evenodd"/>
            <rect x="455" y="138" width="15" height="14" rx="2"/><rect x="492" y="203" width="15" height="13" rx="2"/>
            <path d="M493 230L514 238L500 278L479 270Z M485 254L507 262"/>
            <path d="M434 350L449 361L416 399L402 387Z M416 371L430 383"/>
            <rect x="457" y="375" width="17" height="13" rx="2"/><rect x="444" y="397" width="14" height="12" rx="2"/>
            <rect x="220" y="342" width="19" height="14" rx="3"/>
          </g>
          <g fill="#304941" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="34" y="76">Epaves Bay</text>
            <text x="464" y="104">Hall F and Hut G</text>
            <text x="523" y="251">Hall D and Hut E</text>
            <text x="469" y="363">Halls and houses A–C</text>
            <text x="210" y="354" text-anchor="end">Iron furnace</text>
            <text x="310" y="332" transform="rotate(35 310 332)">Black Duck Brook</text>
            <text x="644" y="54">↖ N</text>
          </g>
        </svg>${markers}
      </div><figcaption>Three groups of dwellings stand on the terrace. The iron furnace sits across the brook. The diagram simplifies the terrain and buildings. <a href="${survey}">Parks Canada excavation plan ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${study}">The 1021 tree-ring study ↗</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="../#story/norse-north-atlantic">North Atlantic movie ↗</a></li>
          <li><a href="#section-5">Indigenous sites and encounters</a></li>
          <li><a href="#section-7">Greenland’s settlements</a></li>
        </ul></nav>
    </div>
  </section>`};
}
