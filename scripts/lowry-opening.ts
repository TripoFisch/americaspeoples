const places=[
  {name:'Great House roomblocks',x:219,y:136,href:'#great-house'},
  {name:'Kiva B, the painted kiva',x:175,y:272,href:'#section-2'},
  {name:'Great Kiva',x:527,y:335,href:'#great-kiva'},
];
const plans='https://www.loc.gov/resource/hhh.co1027.sheet/?st=gallery';
const kiva='https://www.loc.gov/resource/hhh.co1027.sheet/?sp=7';

export function lowryOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['0-0','great-house'],['0-1','great-kiva']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">The Great House and its two kinds of kiva</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic of Lowry Pueblo. The Great House and painted Kiva B are west of the separate Great Kiva." style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#ebe9d8"/>
          <path d="M105 59Q275 40 388 102T629 178L655 348Q573 452 406 412T115 417Z" fill="#e4d8ba" stroke="#c8b995" stroke-width="2"/>
          <path d="M186 105L257 101L260 175L235 201L218 307L205 337L129 321L119 270L134 222L155 123Z" fill="#ae8f6d" stroke="#725b43" stroke-width="3"/>
          <g fill="#e7cc9c" stroke="#725b43" stroke-width="2">
            <path d="M159 129L206 119L232 124L223 162L195 174L183 221L151 228L145 197Z"/>
            <path d="M164 140L192 137L189 158L161 159Z M157 173L186 168L179 195L150 199Z M150 207L173 202L165 221L147 223Z"/>
            <path d="M126 276L145 241L169 235L193 246L208 272L204 300L191 324L139 314Z"/>
            <path d="M136 267L151 260L154 281L129 289Z M157 303L181 295L197 310L188 320L155 315Z"/>
            <circle cx="230" cy="148" r="22"/><circle cx="175" cy="272" r="25" fill="#ca9c73"/>
            <circle cx="527" cy="335" r="63" fill="#b79a74"/>
            <circle cx="527" cy="335" r="53" fill="#ead1a7"/>
            <rect x="511" y="267" width="32" height="17" rx="2"/>
            <path d="M498 305H517V358H498Z M537 305H556V358H537Z" fill="#a27c58"/>
          </g>
          <g fill="#35453c" font-family="system-ui,sans-serif" font-size="19" font-weight="650">
            <text x="279" y="141">Great House</text>
            <text x="217" y="276">Kiva B</text>
            <text x="526" y="426" text-anchor="middle">Great Kiva</text>
            <text x="650" y="58">↑ N</text>
          </g>
        </svg>${markers}
      </div><figcaption>Kiva B is built into the Great House. The larger community kiva sits separately to the southeast. The diagram simplifies the walls and rooms. <a href="${plans}">Measured Lowry Pueblo plans ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${kiva}">Great Kiva measured drawing ↗</a></li>
          <li><a href="#section-1">Connections with Chaco</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="canyons-of-the-ancients.html">Canyons of the Ancients guide ↗</a></li>
        </ul></nav>
    </div>
  </section>`};
}
