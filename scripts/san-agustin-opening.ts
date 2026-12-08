const places=[
  {name:'Mesita D and museum',x:513,y:72,href:'#section-0'},
  {name:'Mesita A',x:558,y:218,href:'#mesita-a'},
  {name:'Mesita B',x:463,y:182,href:'#mesita-b'},
  {name:'Mesita C',x:417,y:289,href:'#mesita-c'},
  {name:'Fuente de Lavapatas',x:324,y:323,href:'#fuente-lavapatas'},
  {name:'Alto de Lavapatas',x:91,y:359,href:'#alto-lavapatas'},
];
const plans='https://www.icanh.gov.co/wp-content/uploads/2025/05/sanagustin_en.pdf#page=27';

export function sanAgustinOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['0-0','mesita-a'],['0-1','mesita-b'],['0-2','mesita-c'],['2-0','fuente-lavapatas'],['2-1','alto-lavapatas'],['3-0','la-estacion']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">From the Mesitas to Lavapatas</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Diagram of San Agustín showing Mesita D and the museum north of Mesitas A and B. Mesita C is southwest, with the carved stream and Alto de Lavapatas farther west." style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#eeebd8"/>
          <path d="M0 280Q130 229 228 270T403 213Q540 140 720 161V470H0Z" fill="#d9ddbd"/>
          <path d="M0 340Q150 274 206 312T361 280Q580 225 720 260V470H0Z" fill="#cbd5ad"/>
          <path d="M0 406Q152 322 236 380T426 364Q580 312 720 346V470H0Z" fill="#bbc89b"/>
          <path d="M105 0Q170 112 217 154T254 262Q270 307 324 323T423 470" fill="none" stroke="#719fa6" stroke-width="9"/>
          <path d="M91 359Q167 375 228 343T324 323Q374 314 417 289" fill="none" stroke="#715d47" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/>
          <g fill="#c49870" stroke="#786149" stroke-width="2">
            <ellipse cx="91" cy="359" rx="33" ry="20"/>
            <ellipse cx="417" cy="289" rx="27" ry="18"/>
            <ellipse cx="463" cy="182" rx="35" ry="21"/>
            <ellipse cx="558" cy="218" rx="36" ry="21"/>
          </g>
          <rect x="495" y="60" width="35" height="25" rx="2" fill="#ad7d59" stroke="#786149" stroke-width="2"/>
          <g fill="#374637" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="513" y="44" text-anchor="middle">Museum and Mesita D</text>
            <text x="464" y="151" text-anchor="middle">Mesita B</text>
            <text x="598" y="225">Mesita A</text>
            <text x="451" y="294">Mesita C</text>
            <text x="324" y="283" text-anchor="middle">Fuente</text>
            <text x="324" y="301" text-anchor="middle">de Lavapatas</text>
            <text x="91" y="398" text-anchor="middle">Alto de Lavapatas</text>
            <text x="257" y="135">Lavapatas stream</text>
            <text x="635" y="48">↑ N</text>
          </g>
        </svg>${markers}
      </div><figcaption>Mesita C is southwest of A and B. Follow the dashed line from C to the carved streambed, then across to the hill. The diagram uses the park guide’s published sites and simplifies the path. <a href="${plans}">ICANH park plan ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">ICANH park plan ↗</a></li>
          <li><a href="#section-1">Households and craft</a></li>
          <li><a href="#la-estacion">La Estación</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="tierradentro.html">Compare Tierradentro</a></li>
        </ul></nav>
    </div>
  </section>`};
}
