const places=[
  {name:'San Andrés',x:115,y:220,href:'#san-andres'},
  {name:'Joya de Cerén',x:155,y:160,href:'#joya-de-ceren'},
  {name:'Ilopango caldera',x:279,y:305,href:'#section-0'},
  {name:'Tepetate',x:466,y:137,href:'#tepetate'},
  {name:'El Rayo',x:481,y:195,href:'#el-rayo'},
  {name:'Santa Isabel',x:555,y:341,href:'#santa-isabel'},
];
const plans='https://antharky.ucalgary.ca/mccafferty/nicaragua/chronology';

export function northernCentralAmericaOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['0-0','san-andres'],['0-1','joya-de-ceren'],['1-0','el-rayo'],['1-1','santa-isabel'],['2-0','tepetate']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">The Zapotitán Valley and Lake Cocibolca</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Two orientation maps: Joya de Cerén and San Andrés in western El Salvador, with Ilopango to the southeast, and three sites on the western side of Lake Cocibolca in Nicaragua" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#ebe7d2"/>
          <rect x="17" y="20" width="334" height="429" rx="14" fill="#dee0bd" stroke="#b7b898"/>
          <rect x="369" y="20" width="334" height="429" rx="14" fill="#e0e1c0" stroke="#b7b898"/>
          <path d="M18 204Q98 133 159 180T349 206V332Q290 323 243 369T18 338Z" fill="#c7cfab"/>
          <path d="M18 262Q102 201 151 242T350 257V340Q295 334 233 379T18 352Z" fill="#b9c6a0"/>
          <path d="M18 371Q102 355 173 403T345 405L349 447H18Z" fill="#a0bfc0"/>
          <path d="M243 293Q253 275 274 281T305 300Q316 319 294 333Q274 340 255 327T243 293Z" fill="#8aafb4" stroke="#6a9097" stroke-width="2"/>
          <path d="M509 77Q479 102 493 141L480 167L488 184L516 175Q511 202 490 213Q505 252 530 280L546 322Q576 368 588 402L613 447H690Q702 447 702 432V85Q598 65 509 77Z" fill="#9bbcc0" stroke="#73999f" stroke-width="2"/>
          <path d="M601 287Q613 277 626 289L640 310Q661 315 667 332Q663 343 645 337L630 322Q617 326 610 314Z" fill="#dce0be" stroke="#73999f" stroke-width="2"/>
          <g fill="#39463b" font-family="system-ui,sans-serif" font-size="16" font-weight="650">
            <text x="36" y="55" font-size="20">EL SALVADOR</text>
            <text x="388" y="55" font-size="20">NICARAGUA</text>
            <text x="305" y="55">↑ N</text><text x="660" y="55">↑ N</text>
            <text x="155" y="130" text-anchor="middle">Joya de Cerén</text>
            <text x="115" y="253" text-anchor="middle">San Andrés</text>
            <text x="30" y="176">Zapotitán Valley</text>
            <text x="276" y="365" text-anchor="middle">Ilopango caldera</text>
            <text x="388" y="122">Tepetate</text>
            <text x="388" y="202">El Rayo</text>
            <text x="470" y="364">Santa Isabel</text>
            <text x="589" y="235" text-anchor="middle" font-size="18">Lake Cocibolca</text>
            <text x="589" y="256" text-anchor="middle">(Lake Nicaragua)</text>
          </g>
        </svg>${markers}
      </div><figcaption>In the Zapotitán Valley, Joya de Cerén lies northeast of San Andrés. Ilopango is farther east. El Rayo lies south of Tepetate, and Santa Isabel lies farther down Lake Cocibolca’s western shore. The maps use separate scales.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">Nicaragua field dates ↗</a></li>
          <li><a href="https://whc.unesco.org/en/list/675/">UNESCO’s Joya de Cerén record ↗</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="lower-central-america.html">Costa Rica and Panama</a></li>
        </ul></nav>
    </div>
  </section>`};
}
