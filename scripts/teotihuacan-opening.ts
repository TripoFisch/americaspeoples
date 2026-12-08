const landmarks = [
  {name:'Pyramid of the Moon',x:663,y:223,href:'#moon-pyramid'},
  {name:'Pyramid of the Sun',x:482,y:302,href:'#section-0'},
  {name:'Superimposed Buildings',x:336,y:176,href:'#section-2'},
  {name:'La Ciudadela',x:168,y:293,href:'#citadel'},
  {name:'La Ventilla',x:169,y:106,href:'#section-1'},
];
const inahPlan='https://lugares.inah.gob.mx/sites/default/files/zonasf/382_teotihuacan.pdf#page=1';

export function teotihuacanOpening():{html:string;rowIds:Map<string,string>} {
  const width=760,height=405;
  const markers=landmarks.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=landmarks.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['0-0','moon-pyramid'],['0-1','citadel']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Along the Avenue of the Dead</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic of the Avenue of the Dead from the Ciudadela to the Moon Pyramid, with the Sun Pyramid to the east and La Ventilla to the west" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#ebead7"/>
          <path d="M264 0 C258 56 283 85 266 133 S254 187 263 222 S281 261 267 315 S276 371 258 405" fill="none" stroke="#8ab5bc" stroke-width="8"/>
          <path d="M108 222H629" stroke="#725738" stroke-width="30" stroke-linecap="round"/>
          <path d="M108 222H629" stroke="#d2a86e" stroke-width="23" stroke-linecap="round"/>
          <g fill="#cebc93" stroke="#796c4b" stroke-width="2">
            <rect x="133" y="71" width="72" height="70" rx="4"/>
            <rect x="306" y="151" width="60" height="40" rx="4"/>
            <path d="M214 240V347H114V240Z M125 253H202V334H125Z" fill-rule="evenodd"/>
            <rect x="150" y="309" width="36" height="24"/>
            <rect x="429" y="248" width="106" height="108" rx="4"/>
            <rect x="444" y="264" width="76" height="76" rx="3" fill="#bc9d6e"/>
            <rect x="460" y="281" width="44" height="42" rx="2" fill="#ab8657"/>
            <path d="M602 194H701V253H602Z M610 201H693V246H610Z" fill-rule="evenodd"/>
            <rect x="646" y="206" width="44" height="35" rx="3" fill="#b3905f"/>
          </g>
          <g fill="#344840" font-family="system-ui,sans-serif" font-size="15" font-weight="650">
            <text x="87" y="54">La Ventilla compounds</text>
            <text x="283" y="58">San Juan River</text>
            <text x="292" y="227">Avenue of the Dead</text>
            <text x="97" y="373">Ciudadela and Feathered Serpent Temple</text>
            <text x="447" y="381">Sun Pyramid</text>
            <text x="646" y="176" text-anchor="middle">Moon Plaza and Pyramid</text>
            <text x="700" y="70">N ↗</text>
          </g>
        </svg>${markers}
      </div><figcaption>The avenue links the Moon Plaza at the north end with the Ciudadela to the south. Building symbols are schematic. <a href="${inahPlan}">INAH site plan and visitor routes ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${inahPlan}">INAH site plan ↗</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="#section-4">Later use of the quarry tunnels</a></li>
          <li><a href="#section-7">Dates by excavation context</a></li>
        </ul></nav>
    </div>
  </section>`};
}
