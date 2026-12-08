const landmarks=[
  {name:'Chiik Nahb Acropolis',x:369,y:83,href:'#section-4'},
  {name:'Structure V and Stela 33',x:374,y:281,href:'#stela-33'},
  {name:'Structure II',x:367,y:374,href:'#section-0'},
];
const inahPlan='https://lugares.inah.gob.mx/sites/default/files/zonasf/226_calakmul.pdf';

export function calakmulOpening():{html:string;rowIds:Map<string,string>} {
  const width=760,height=495;
  const pins=landmarks.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=landmarks.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['8-2','stela-33']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">From Chiik Nahb to the Great Plaza</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic plan of central Calakmul. Chiik Nahb is north of the Great Plaza. The Great Acropolis lies to the west, Structure II to the south, and Structure I farther southeast." style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#e8edda"/>
          <path d="M323 215 Q325 183 344 183 H406 Q422 183 420 207 L404 326 H320Z" fill="#f7f2d7" stroke="#a0a886" stroke-width="2"/>
          <g fill="#d9c6a1" stroke="#817052" stroke-width="2">
            <path d="M302 105L319 49H413L422 111H395V121H320Z"/>
            <path d="M102 151H218V169H244V223H224V280H184V301H88V268H68V197H98Z"/>
            <path d="M510 251L535 209H658V318H542L511 294Z"/>
            <rect x="339" y="156" width="37" height="23" rx="3"/>
            <rect x="313" y="222" width="21" height="35" rx="3"/>
            <rect x="414" y="201" width="18" height="67" rx="3"/>
            <rect x="354" y="274" width="41" height="14" rx="2"/>
            <rect x="312" y="332" width="108" height="90" rx="2"/>
            <rect x="323" y="342" width="86" height="70" rx="2" fill="#c1a574"/>
            <rect x="336" y="352" width="60" height="50" rx="2" fill="#af9160"/>
            <rect x="461" y="416" width="64" height="52" rx="2"/>
            <rect x="471" y="425" width="44" height="34" rx="2" fill="#c1a574"/>
          </g>
          <g fill="#31493b" font-family="system-ui,sans-serif" font-size="16" font-weight="650" text-anchor="middle">
            <text x="365" y="35">Chiik Nahb Acropolis</text>
            <text x="152" y="326">Great Acropolis</text>
            <text x="388" y="235">Great</text><text x="385" y="255">Plaza</text>
            <text x="320" y="302" text-anchor="end">Structure V</text>
            <text x="366" y="447">Structure II</text>
            <text x="552" y="448" text-anchor="start">Structure I</text>
            <text x="595" y="343">Small Acropolis</text>
            <text x="708" y="52">↑ N</text>
          </g>
        </svg>${pins}
      </div><figcaption>Structure V divides the Great Plaza. Chiik Nahb’s painted Structure 1 is in the northern acropolis. The larger Structure I southeast of the plaza is a different building. Building shapes are schematic. <a href="${inahPlan}">INAH plan and visitor routes ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${inahPlan}">INAH site plan ↗</a></li>
          <li><a href="#section-3">The Snake court and Dzibanché</a></li>
          <li><a href="#section-8">Dates by structure and source</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
        </ul></nav>
    </div>
  </section>`};
}
