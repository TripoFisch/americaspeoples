const places=[
  {name:'Central Plaza',x:397,y:184,href:'#section-2'},
  {name:'House of the Macaws',x:364,y:264,href:'#section-4'},
  {name:'House of the Well',x:501,y:181,href:'#section-5'},
  {name:'Reservoir by the plaza',x:346,y:210,href:'#section-3'},
  {name:'House of the Pillars',x:472,y:351,href:'#section-2'},
  {name:'Mound of the Cross',x:461,y:100,href:'#section-6'},
  {name:'Western ballcourt',x:263,y:141,href:'#section-2'},
];
const plans='https://lugares.inah.gob.mx/sites/default/files/zonasf/203_paquime.pdf#page=3';

export function paquimeOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Paquimé’s plaza, houses and waterworks</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic of Paquimé showing the ballcourt on the west and the House of the Well east of the Central Plaza, with the House of the Macaws on the southwest and the Mound of the Cross to the north" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#e9e3c8"/>
          <path d="M0 410Q143 419 246 437T715 441L720 470H0Z" fill="#91b8bc"/>
          <path d="M121 381Q106 281 180 183T391 68Q511 35 622 112L655 260Q629 356 553 407L331 425Z" fill="#d2d3ae" stroke="#b0ad83" stroke-width="2"/>
          <path d="M374 143L456 150L487 169L517 166L552 204L550 263L524 288L532 352L488 382L390 352L369 309L333 296L344 253L370 231Z" fill="#f2dfb6"/>
          <g fill="#b68e65" stroke="#765d4b" stroke-width="2">
            <path d="M467 70V94H489V109H467V132H452V109H428V94H452V70Z"/>
            <path d="M246 109H280V122H273V161H283V175H241V161H250V122H246Z"/>
            <path d="M472 149H515V177H528V216H499V232H454V202H465V176H472Z"/>
            <path d="M348 245H394V270H411V305H370V294H340V271H348Z"/>
            <path d="M430 263H488V243H529V273H515V304H489V326H435V303H420Z"/>
            <path d="M433 326H477V345H521V372H492V378H440V359H418V341H433Z"/>
          </g>
          <g fill="#edd8b0" stroke="#765d4b" stroke-width="1.5">
            <path d="M482 161H507V184H482Z M472 190H495V218H472Z M503 193H520V222H503Z"/>
            <path d="M353 253H375V271H353Z M378 259H394V281H378Z M348 276H369V292H348Z"/>
            <path d="M443 274H482V295H443Z M495 255H519V274H495Z M459 302H480V316H459Z"/>
            <path d="M453 338H475V363H453Z M483 351H510V368H483Z"/>
          </g>
          <path d="M352 197Q345 193 336 200Q325 213 338 224Q351 230 363 219L367 203Z" fill="#85b2b9" stroke="#638c91" stroke-width="2"/>
          <g fill="#39483b" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="282" y="113">Ballcourt</text>
            <text x="498" y="105">Mound of the Cross</text>
            <text x="560" y="182">House of the Well</text>
            <text x="397" y="160" text-anchor="middle">Central Plaza</text>
            <text x="324" y="211" text-anchor="end">Reservoir</text>
            <text x="323" y="273" text-anchor="end">House of the Macaws</text>
            <text x="539" y="351">House of the Pillars</text>
            <text x="624" y="54">↑ N</text>
            <text x="36" y="445">Arroyo de los Mimbres</text>
          </g>
        </svg>${markers}
      </div><figcaption>The Central Plaza lies between the reservoir and the House of the Well. The House of the Macaws stands to the southwest. The diagram simplifies the plan to show the relationship of these places. <a href="${plans}">INAH site plan ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">INAH site plan ↗</a></li>
          <li><a href="#section-0">Earlier pit-house settlements</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="https://doi.org/10.15184/aqy.2024.94">House of the Well excavation evidence ↗</a></li>
        </ul></nav>
    </div>
  </section>`};
}
