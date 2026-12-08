const places=[
  {name:'Spring',x:404,y:140,href:'#spring-ravine'},
  {name:'Enclosing wall',x:216,y:111,href:'#enclosing-wall'},
  {name:'Plaza',x:266,y:217,href:'#section-1'},
  {name:'D-shaped building',x:333,y:232,href:'#d-shaped-building'},
  {name:'Great Kiva 800',x:223,y:340,href:'#great-kiva-800'},
  {name:'Block 1200 homes',x:542,y:299,href:'#block-1200'},
];
const plans='https://crowcanyon.org/wp-content/uploads/ccac/data/attz7W5B4qgsfJpoB/thirteenth_century_pueblo_aggregation_and_organizational_change_in_southwestern_colorado_huber_edgar_kurt.pdf#page=30';

export function sandCanyonOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['0-0','spring-ravine'],['0-1','enclosing-wall'],['1-0','great-kiva-800'],['1-1','d-shaped-building'],['1-2','block-1200']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">The village on both sides of the ravine</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Sand Canyon Pueblo plan showing the spring and ravine between western and eastern building clusters, with the enclosing wall, plaza, D-shaped building and Great Kiva on the west and Block 1200 on the east" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#ede6ce"/>
          <path d="M414 0Q380 88 400 131T413 227L395 290Q377 369 421 470H490Q449 382 448 312L454 221Q460 143 436 99T461 0Z" fill="#d3d9b4"/>
          <path d="M407 0Q375 88 397 132T407 227L390 291Q374 371 418 470" fill="none" stroke="#a3ab83" stroke-width="3" stroke-dasharray="4 6"/>
          <path d="M365 57Q298 48 251 81L216 111L156 191L137 264M115 359Q131 395 214 424L274 406M464 69Q511 97 528 158L553 221Q566 266 565 335" fill="none" stroke="#654d3b" stroke-width="7" stroke-linecap="round"/>
          <g fill="#c3a07b" stroke="#80664c" stroke-width="2">
            <path d="M352 63L269 76L215 122L196 159L245 174L270 149L325 168L358 120Z"/>
            <path d="M177 184L213 173L226 206L204 251L173 252L156 232Z M295 160L358 159L376 194L361 215L306 205Z"/>
            <path d="M163 271L218 246L284 277L249 311L201 298L149 312Z M284 267L326 268L354 244L373 270L330 311L280 325Z"/>
            <path d="M145 317L186 321L194 358L264 365L268 404L226 412L187 399L161 376L114 362Z"/>
            <path d="M463 80L511 111L524 157L548 212L519 234L478 201L463 153L446 101Z M501 239L548 248L555 313L530 331L501 304Z M484 302L524 336L552 347L617 349L645 332L665 346L631 380L552 392L493 368L467 337Z"/>
          </g>
          <g fill="#ecd5aa" stroke="#80664c" stroke-width="2">
            <circle cx="246" cy="120" r="15"/><circle cx="304" cy="103" r="14"/><circle cx="198" cy="200" r="14"/><circle cx="184" cy="230" r="11"/>
            <circle cx="343" cy="185" r="12"/><circle cx="202" cy="276" r="15"/><circle cx="304" cy="282" r="14"/><circle cx="253" cy="288" r="11"/>
            <circle cx="223" cy="340" r="30"/><circle cx="160" cy="344" r="13"/><circle cx="253" cy="386" r="13"/>
            <circle cx="478" cy="119" r="13"/><circle cx="500" cy="168" r="13"/><circle cx="518" cy="206" r="14"/><circle cx="535" cy="277" r="13"/><circle cx="514" cy="348" r="14"/><circle cx="571" cy="365" r="17"/>
            <path d="M354 203V259H343Q309 258 309 231Q309 204 342 203Z"/>
            <path d="M349 215V248H340Q322 248 322 231Q322 215 340 215Z"/>
          </g>
          <circle cx="404" cy="140" r="14" fill="#8db2b6" stroke="#698f96" stroke-width="2"/>
          <g fill="#39453b" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="82" y="99">Enclosing wall</text>
            <text x="386" y="114" text-anchor="middle">Spring</text>
            <text x="246" y="199">Plaza</text>
            <path d="M340 254L367 326H395" fill="none" stroke="#39453b" stroke-width="1.5"/>
            <text x="401" y="332">D-shaped building</text>
            <text x="222" y="435" text-anchor="middle">Great Kiva 800</text>
            <text x="574" y="304">Block 1200</text>
            <text x="628" y="52">↑ N</text>
          </g>
        </svg>${markers}
      </div><figcaption>The spring lies in the central drainage. The D-shaped building faces the plaza, and the Great Kiva stands farther southwest. Heavy brown lines show mapped portions of the enclosing wall. Building outlines are simplified. <a href="${plans}">Crow Canyon archaeological plan ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">Crow Canyon archaeological plan ↗</a></li>
          <li><a href="#section-2">The village’s last years</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="castle-rock.html">Castle Rock Pueblo, farther down canyon</a></li>
        </ul></nav>
    </div>
  </section>`};
}
