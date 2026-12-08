const places=[
  {name:'Sangay / Huapula, Complex XI',x:166,y:335,href:'#complex-xi'},
  {name:'Kilamope, western complex',x:116,y:135,href:'#kilamope'},
  {name:'Kilamope–Kunguints road',x:356,y:135,href:'#kilamope-kunguints'},
  {name:'Kunguints houses',x:599,y:135,href:'#section-1'},
  {name:'Uyunts–Jurumbono road',x:356,y:232,href:'#uyunts-jurumbono'},
  {name:'Lake Cormorán',x:543,y:335,href:'#section-2'},
];
const plans='https://images.nyr.ruv.is/media/public/documents/science.adi6317_sm.pdf';

export function upanoOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['0-0','complex-xi'],['0-1','kilamope'],['1-0','kilamope-kunguints'],['1-1','uyunts-jurumbono']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Two long roads through the Upano Valley</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Upano road diagram showing Kilamope linked to Kunguints by a route estimated at over 25 kilometres, and Uyunts linked to Jurumbono by a route of over 14 kilometres. Insets show Sangay’s platform group and Lake Cormorán separately." style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#ebead8"/>
          <path d="M0 279Q107 258 227 276T437 265Q562 246 720 266V470H0Z" fill="#d2d9b8"/>
          <rect x="32" y="41" width="656" height="236" rx="13" fill="#f4eedb" stroke="#c2b89a"/>
          <g fill="#435143" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="55" y="73">Road corridors recorded in the LiDAR survey</text>
            <text x="116" y="107" text-anchor="middle">Kilamope</text>
            <text x="599" y="107" text-anchor="middle">Kunguints</text>
            <text x="356" y="107" text-anchor="middle">Over 25 km</text>
            <text x="116" y="206" text-anchor="middle">Uyunts</text>
            <text x="599" y="206" text-anchor="middle">Jurumbono</text>
            <text x="356" y="206" text-anchor="middle">Over 14 km</text>
          </g>
          <g fill="#997759" stroke="#735942">
            <path d="M116 129H599V141H116Z"/>
            <path d="M116 227H599V237H116Z"/>
            <circle cx="116" cy="135" r="9"/><circle cx="599" cy="135" r="9"/>
            <circle cx="116" cy="232" r="8"/><circle cx="599" cy="232" r="8"/>
          </g>
          <rect x="32" y="291" width="315" height="144" rx="12" fill="#ece5ca" stroke="#acaa87"/>
          <rect x="373" y="291" width="315" height="144" rx="12" fill="#e4e8d4" stroke="#acaa87"/>
          <g fill="#b29366" stroke="#806849" stroke-width="2">
            <path d="M94 319H146V331H94Z M186 319H232V331H186Z M83 339H96V362H83Z M233 339H246V362H233Z M95 369H146V382H95Z M186 369H231V382H186Z"/>
            <rect x="155" y="331" width="23" height="35"/>
          </g>
          <path d="M469 343Q486 312 518 322T566 317Q606 316 615 353Q588 375 551 372T494 378Q460 364 469 343Z" fill="#86afb4" stroke="#5e888e" stroke-width="2"/>
          <g fill="#435143" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="190" y="412" text-anchor="middle">Sangay / Huapula platforms</text>
            <text x="531" y="412" text-anchor="middle">Lake Cormorán sediment record</text>
          </g>
        </svg>${markers}
      </div><figcaption>The lines connect the documented endpoints of two corridors. Their lengths are survey estimates and the diagram omits bearings and bends. The lower panels show separate evidence from excavation and sediment sampling. <a href="${plans}">Published survey maps ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">Published survey maps ↗</a></li>
          <li><a href="#section-1">Roads and the dating debate</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="https://doi.org/10.1038/s41467-025-62315-7">Lake Cormorán study ↗</a></li>
        </ul></nav>
    </div>
  </section>`};
}
