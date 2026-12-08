const places=[
  {name:'Great House roomblocks',x:236,y:130,href:'#section-0'},
  {name:'Tower Kiva',x:361,y:156,href:'#tower-kiva'},
  {name:'Great Kiva',x:361,y:303,href:'#great-kiva-roof'},
  {name:'Room 96W',x:493,y:144,href:'#room-96w'},
];
const plans='https://salmonpueblo.org/explore/map';

export function salmonOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['1-0','tower-kiva'],['1-1','great-kiva'],['2-0','room-96w'],['3-0','great-kiva-roof']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Two kivas and a changing great house</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Salmon Pueblo with a north roomblock ending in two wings, a central Tower Kiva aligned with the Great Kiva in the plaza, and Room 96W in the northeast" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#eae5ce"/>
          <path d="M0 412Q115 393 224 420T434 418Q603 386 720 410L720 470H0Z" fill="#a4c4c6"/>
          <path d="M0 434Q115 413 224 440T434 438Q603 407 720 429" fill="none" stroke="#7fa9aa" stroke-width="3"/>
          <path d="M157 115H574V317H523V190H400V206H319V185H207V319H157Z" fill="#a77e60" stroke="#6a5545" stroke-width="2"/>
          <path d="M207 185H319V206H400V190H523V365H207Z" fill="#e5d5aa"/>
          <g fill="#e5c6a0" stroke="#6a5545" stroke-width="2">
            <path d="M167 125H202V176H167Z M212 125H253V176H212Z M263 125H303V176H263Z M313 125H332V176H313Z M390 125H431V178H390Z M441 125H467V178H441Z M476 125H513V180H476Z M523 125H563V180H523Z"/>
            <path d="M167 186H197V218H167Z M167 228H197V256H167Z M167 266H197V309H167Z M533 190H563V227H533Z M533 237H563V266H533Z M533 276H563V307H533Z"/>
            <circle cx="361" cy="156" r="25"/>
            <circle cx="493" cy="144" r="13"/>
          </g>
          <path d="M361 190V255" stroke="#80664a" stroke-width="2" stroke-dasharray="5 6"/>
          <circle cx="361" cy="303" r="42" fill="#b8916e" stroke="#6a5545" stroke-width="2"/>
          <circle cx="361" cy="303" r="33" fill="#e5c6a0" stroke="#6a5545" stroke-width="2"/>
          <g fill="#38453c" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="182" y="101">Great House roomblocks</text>
            <text x="364" y="101" text-anchor="middle">Tower Kiva</text>
            <text x="496" y="101" text-anchor="middle">Room 96W</text>
            <text x="268" y="239">Plaza</text>
            <text x="361" y="368" text-anchor="middle">Great Kiva</text>
            <text x="628" y="58">↑ N</text>
            <text x="34" y="452">San Juan River</text>
          </g>
        </svg>${markers}
      </div><figcaption>The Tower Kiva and Great Kiva line up north to south, across the main roomblock and plaza. The schematic simplifies room outlines and shows the river for orientation. <a href="${plans}">Salmon Pueblo excavation map ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">Salmon Pueblo excavation map ↗</a></li>
          <li><a href="#great-kiva">Great Kiva excavation evidence</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="aztec.html">Compare Aztec Ruins</a></li>
        </ul></nav>
    </div>
  </section>`};
}
