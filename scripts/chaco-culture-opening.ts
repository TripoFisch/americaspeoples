const places=[
  {name:'Chaco Canyon',x:339,y:344,href:'chaco.html#place-map'},
  {name:'Great North Road',x:314,y:231,href:'#section-0'},
  {name:'Kutz Canyon',x:302,y:177,href:'chaco.html#roads'},
  {name:'Salmon Pueblo',x:326,y:115,href:'salmon.html#place-map'},
  {name:'Aztec Ruins',x:348,y:66,href:'aztec.html#place-map'},
];
const plans='https://doi.org/10.1017/aap.2017.25';

export function chacoCultureOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">From Chaco Canyon to the San Juan River</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Simplified northern San Juan Basin showing Chaco Canyon in the south, traces of a nearly northward road toward Kutz Canyon, Salmon on the San Juan River and Aztec farther north on the Animas River" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#eeead6"/>
          <path d="M0 68Q158 27 239 74T463 70T720 41V470H0Z" fill="#ddd9b7"/>
          <path d="M0 151Q119 91 203 144T447 137Q600 120 720 149V470H0Z" fill="#d5caa1"/>
          <path d="M0 280Q126 251 255 257T449 221Q581 190 720 237V470H0Z" fill="#e0cc9d"/>
          <path d="M0 367Q137 344 216 376T406 352Q577 318 720 341V470H0Z" fill="#d1b987"/>
          <path d="M2 136Q162 109 244 134T324 119Q364 113 421 111T514 110Q603 76 720 111" fill="none" stroke="#709da6" stroke-width="6" stroke-linecap="round"/>
          <path d="M367 0Q350 30 348 66T323 121" fill="none" stroke="#709da6" stroke-width="5" stroke-linecap="round"/>
          <path d="M292 153Q301 189 292 213M298 144Q317 166 308 196T306 217" fill="none" stroke="#977f59" stroke-width="3"/>
          <path d="M234 367Q301 323 346 343T425 367Q464 374 490 359" fill="none" stroke="#96774f" stroke-width="4"/>
          <path d="M339 344L332 287M329 271L321 251M317 242L309 211M306 202L302 183" fill="none" stroke="#9a4b34" stroke-width="6" stroke-linecap="round"/>
          <g fill="#3a4a3d" font-family="system-ui,sans-serif" font-size="18" font-weight="650">
            <text x="449" y="88">San Juan River</text>
            <text x="414" y="35">Animas River</text>
            <text x="375" y="70">Aztec Ruins</text>
            <text x="259" y="95" text-anchor="end">Salmon Pueblo</text>
            <text x="258" y="184" text-anchor="end">Kutz Canyon</text>
            <text x="351" y="238">Great North Road</text>
            <text x="363" y="382">Chaco Canyon</text>
            <text x="634" y="47">↑ N</text>
          </g>
          <g transform="translate(36 423)" fill="#3a4a3d" font-family="system-ui,sans-serif" font-size="15" font-weight="600">
            <path d="M0 0H12M18 0H26" stroke="#9a4b34" stroke-width="5" stroke-linecap="round"/><text x="36" y="5">Simplified road corridor</text>
          </g>
        </svg>${markers}
      </div><figcaption>The rust line shows the approximate corridor toward Kutz Canyon. The actual surveyed traces are discontinuous. The markers link the canyon road maps to the great houses of the San Juan and Animas valleys. <a href="${plans}">Published lidar survey ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="chaco.html#roads">Chaco’s detailed road maps</a></li>
          <li><a href="#roads">Regional road-network diagram</a></li>
          <li><a href="#section-2">Great houses and changing communities</a></li>
          <li><a href="${plans}">Published lidar survey ↗</a></li>
        </ul></nav>
    </div>
  </section>`};
}
