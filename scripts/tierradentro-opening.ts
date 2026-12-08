const places=[
  {name:'San Andrés de Pisimbalá',x:178,y:89,href:'#section-3'},
  {name:'Alto de San Andrés',x:115,y:177,href:'#alto-san-andres'},
  {name:'El Tablón',x:304,y:148,href:'#el-tablon'},
  {name:'Alto de Segovia',x:467,y:241,href:'#alto-segovia'},
  {name:'El Duende',x:595,y:194,href:'#el-duende'},
  {name:'El Aguacate',x:104,y:330,href:'#el-aguacate'},
];
const plans='https://whc.unesco.org/document/154166#page=5';

export function tierradentroOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['0-0','alto-segovia'],['0-1','el-duende'],['0-2','el-aguacate'],['0-3','el-tablon'],['0-4','alto-san-andres']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Four tomb groups and a hillside of statues</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Tierradentro schematic with the town and El Tablón north, Alto de San Andrés west, El Aguacate southwest, Segovia and El Duende east, and a small cutaway of shaft, stairs, chamber and column" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#eae8d5"/>
          <path d="M0 145Q70 125 119 174T298 150Q421 110 490 176T720 155V305Q582 280 500 346T324 331Q234 323 167 394T0 380Z" fill="#d4dabb"/>
          <path d="M0 234Q87 212 118 254T260 233Q384 185 473 230T720 230V315Q596 293 522 352T336 347Q247 339 172 404T0 418Z" fill="#bdcca5"/>
          <path d="M0 275Q146 278 206 300T374 309Q456 299 497 306L577 338" fill="none" stroke="#789fa5" stroke-width="6"/>
          <g fill="#a3b48d" stroke="#77896d" stroke-width="2">
            <ellipse cx="115" cy="177" rx="34" ry="21"/><ellipse cx="304" cy="148" rx="29" ry="18"/>
            <ellipse cx="467" cy="241" rx="33" ry="21"/><ellipse cx="595" cy="194" rx="28" ry="18"/>
            <ellipse cx="104" cy="330" rx="31" ry="26"/>
          </g>
          <path d="M177 89Q220 144 264 169T364 218Q422 240 518 301" fill="none" stroke="#9f785a" stroke-width="5" stroke-linecap="round"/>
          <path d="M115 177Q105 239 104 330M467 241Q524 175 595 194" fill="none" stroke="#81704e" stroke-width="2" stroke-dasharray="4 6"/>
          <g fill="#3c4b3b" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="179" y="56" text-anchor="middle">San Andrés de Pisimbalá</text>
            <text x="115" y="147" text-anchor="middle">Alto de San Andrés</text>
            <text x="304" y="118" text-anchor="middle">El Tablón</text>
            <text x="462" y="207" text-anchor="middle">Alto de Segovia</text>
            <text x="595" y="160" text-anchor="middle">El Duende</text>
            <text x="104" y="377" text-anchor="middle">El Aguacate</text>
            <text x="529" y="306">Park museums</text>
            <text x="630" y="48">↑ N</text>
          </g>
          <g transform="translate(340 344)">
            <rect width="345" height="108" rx="9" fill="#f0e8d6" stroke="#ae9a76"/>
            <path d="M12 44H333V96H12Z" fill="#b89a77"/>
            <path d="M39 44H68V54H77V64H85V74H95V85H117Q128 59 177 57Q222 57 241 85H283V93H63L39 53Z" fill="#f7ebce"/>
            <path d="M175 59V88" stroke="#886449" stroke-width="6"/>
            <path d="M146 67L156 62L164 66M190 66L201 62L213 67" fill="none" stroke="#9c503a" stroke-width="3"/>
            <g fill="#3d493b" font-family="system-ui,sans-serif" font-size="13" font-weight="650">
              <text x="14" y="21">Cutaway of a hypogeum</text><text x="39" y="40">Shaft and steps</text><text x="177" y="40">Painted chamber</text>
            </g>
          </g>
        </svg>${markers}
      </div><figcaption>The map places the hilltop groups around San Andrés de Pisimbalá. The cutaway shows how a stair shaft leads into a chamber carved in volcanic rock. <a href="${plans}">ICOMOS park map and tomb section ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">ICOMOS park map and tomb section ↗</a></li>
          <li><a href="#section-2">Dating the chambers and paint</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="san-agustin.html">Compare San Agustín</a></li>
        </ul></nav>
    </div>
  </section>`};
}
