const places=[
  {name:'Lancaster Sound',x:560,y:149,href:'#section-2'},
  {name:'Beechey Island',x:472,y:130,href:'#section-3'},
  {name:'Victory Point',x:398,y:245,href:'#section-3'},
  {name:'Mercy Bay',x:289,y:153,href:'#section-4'},
  {name:'Gjoa Haven',x:434,y:309,href:'#section-5'},
  {name:'King Point',x:180,y:284,href:'#section-5'},
  {name:'Bering Strait',x:72,y:314,href:'#section-0'},
];
const plans='https://static-prod.lib.princeton.edu/visual_materials/maps/websites/northwest-passage/amundsen.htm';

export function northwestPassageOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Two Arctic corridors and three expeditions</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic of Northwest Passage waterways from Baffin Bay and Lancaster Sound to Bering Strait, highlighting Franklin at Beechey and Victory Point, Investigator at Mercy Bay, and Gjøa’s southern passage through Gjoa Haven and King Point" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#dbe9e9"/>
          <g fill="#e7e1c7" stroke="#9ea88e" stroke-width="2">
            <path d="M20 379L46 337L97 332L135 310L184 309L236 327L284 328L316 355L367 350L395 372L449 366L507 395L567 436L569 470H0V403Z"/>
            <path d="M257 166L285 139L320 151L319 183L291 217L261 202Z"/>
            <path d="M310 221L350 198L386 220L403 259L374 292L330 281L311 255Z"/>
            <path d="M388 268L419 263L441 278L431 301L405 305L388 291Z"/>
            <path d="M425 140L444 123L453 151L455 190L435 218L416 207L420 176Z"/>
            <path d="M468 152L487 143L509 164L506 204L479 218L468 197Z"/>
            <path d="M486 262L521 227L544 188L585 170L608 185L603 210L579 247L595 273L583 304L559 327L527 302L505 293Z"/>
            <path d="M594 90L622 56L688 24L720 18V199L684 215L650 180L636 139Z"/>
            <path d="M345 73L364 65L410 78L436 111L402 122L354 128L326 106Z M475 57L508 44L541 84L571 116L545 134L494 124L463 97Z"/>
          </g>
          <path d="M603 145L548 149L481 134L438 139L375 145L318 135L257 132" fill="none" stroke="#5e858c" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 8"/>
          <path d="M621 219Q601 205 593 162L561 149L493 142L452 145L418 182L396 247" fill="none" stroke="#a45738" stroke-width="4" stroke-linecap="round"/>
          <path d="M72 319L103 272L174 273L218 285L246 250L239 216L244 171L281 150" fill="none" stroke="#715c89" stroke-width="4" stroke-linecap="round"/>
          <path d="M606 220L585 145L544 156L484 156L451 157L460 216L453 265L441 308L391 317L348 321L304 306L261 301L222 294L180 284L112 284L72 314" fill="none" stroke="#246760" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <g fill="#354745" font-family="system-ui,sans-serif" font-size="15" font-weight="650">
            <text x="555" y="111" text-anchor="middle">Lancaster Sound</text>
            <text x="472" y="100" text-anchor="middle">Beechey Is.</text>
            <text x="402" y="221" text-anchor="middle">Victory Point</text>
            <text x="285" y="111" text-anchor="middle">Mercy Bay</text>
            <text x="440" y="349" text-anchor="middle">Gjoa Haven</text>
            <text x="182" y="319" text-anchor="middle">King Point</text>
            <text x="81" y="351" text-anchor="middle">Bering Strait</text>
            <text x="141" y="230">Beaufort Sea</text>
            <text x="618" y="246">Baffin Bay</text>
            <text x="651" y="125">Greenland</text>
            <text x="356" y="193" text-anchor="middle">Victoria Is.</text>
            <text x="451" y="402" text-anchor="middle">Canadian mainland</text>
          </g>
          <g transform="translate(49 407)" font-family="system-ui,sans-serif" font-size="14" font-weight="650" fill="#354745">
            <path d="M0 1H25" stroke="#a45738" stroke-width="4"/><text x="34" y="6">Franklin</text>
            <path d="M126 1H151" stroke="#715c89" stroke-width="4"/><text x="160" y="6">Investigator</text>
            <path d="M0 26H25" stroke="#246760" stroke-width="5"/><text x="34" y="31">Gjøa</text>
            <path d="M126 26H151" stroke="#5e858c" stroke-width="4" stroke-dasharray="5 4"/><text x="160" y="31">Parry Channel</text>
          </g>
        </svg>${markers}
      </div><figcaption>The lines connect documented parts of the voyages. The Victory Point marker opens the surviving note. The diagram simplifies coastlines and distances. <a href="#area-reference-maps">Open the detailed reference and expedition charts</a>.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="#section-1">Inuit travel and knowledge</a></li>
          <li><a href="#area-reference-maps">Full reference charts</a></li>
          <li><a href="${plans}">Hansen’s expedition map ↗</a></li>
          <li><a href="#section-6">Modern sea ice and weather</a></li>
        </ul></nav>
    </div>
  </section>`};
}
