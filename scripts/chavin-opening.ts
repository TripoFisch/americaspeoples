const landmarks=[
  {name:'Building A and the Black-and-White Portal',x:290,y:299,href:'#section-0'},
  {name:'Circular Plaza',x:337,y:181,href:'#section-1'},
  {name:'Gallery 3, South Atrium',x:395,y:246,href:'#section-4'},
  {name:'Square Plaza',x:520,y:346,href:'#section-3'},
];
const plan='https://transparencia.cultura.gob.pe/sites/default/files/transparencia/2020/11/resoluciones-ministeriales/rm292-2020-dm-mc-anexo.pdf#page=71';
const excavation='https://dcontreras.netlify.app/publication/rick-2025/rick-2025.pdf#page=3';
const canals='https://www.scielo.org.pe/scielo.php?pid=S2616-49492021000100075&script=sci_arttext';

export function chavinOpening():{html:string;rowIds:Map<string,string>} {
  const width=730,height=450;
  const markers=landmarks.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=landmarks.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Plazas and galleries between two rivers</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Plan of the monumental center, with the Circular Plaza north of the Square Plaza, Gallery 3 along its south atrium, and the Mosna River east of the complex" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#e8e8d5"/>
          <g fill="none" stroke="#84bac2" stroke-width="14" stroke-linecap="round">
            <path d="M671 -10Q715 42 669 94T650 191Q666 243 662 289T609 365Q578 396 586 461"/>
            <path d="M-5 119Q114 99 201 111T362 88Q468 39 562 66T670 89"/>
          </g>
          <g fill="#d3c3a1" stroke="#7a6d54" stroke-width="2">
            <path d="M172 143L280 158L262 231L155 211Z"/>
            <path d="M278 120L408 139L398 170L272 151Z"/>
            <path d="M177 224L324 247L299 381L153 354Z"/>
            <path d="M332 243L441 260L436 284L327 269Z"/>
            <path d="M445 270L586 299L563 391L426 364Z" fill="#eee5c6"/>
            <path d="M453 279L573 304L554 381L435 356Z" fill="#d8c9a7"/>
            <circle cx="332" cy="185" r="37" fill="#f9f1d6"/>
            <circle cx="332" cy="185" r="28" fill="#d8c9a7"/>
          </g>
          <path d="M345 249L429 264" fill="none" stroke="#834c2e" stroke-width="5" stroke-dasharray="7 5"/>
          <g fill="#344840" font-family="system-ui,sans-serif" font-size="16" font-weight="650">
            <text x="86" y="89">Wacheqsa River</text>
            <text x="684" y="304" transform="rotate(-90 684 304)">Mosna River</text>
            <text x="171" y="409">Building A</text>
            <text x="379" y="210">Circular Plaza</text>
            <text x="414" y="242">South Atrium</text>
            <text x="470" y="418">Square Plaza</text>
            <text x="586" y="38">↑ N</text>
          </g>
        </svg>${markers}
      </div><figcaption>The Circular Plaza lies northwest of the Square Plaza. Gallery 3 lies within the Circular Plaza’s South Atrium, shown with a dashed line. These forms are schematic. <a href="${excavation}">Research plan and gallery section ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plan}">Peru’s archaeological plans ↗</a></li>
          <li><a href="${canals}">Mapped canal networks ↗</a></li>
          <li><a href="#section-6">Compare the dates</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
        </ul></nav>
    </div>
  </section>`};
}
