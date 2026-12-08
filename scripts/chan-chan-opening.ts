const compounds=[
  {name:'Chayhuac An',x:505,y:402,w:86,h:91,phase:0,tone:'early'},
  {name:'Xllangchic An',x:568,y:301,w:67,h:57,phase:0,tone:'early'},
  {name:'Tsuts An',x:316,y:291,w:61,h:45,phase:1,tone:'early'},
  {name:'Fechech An',x:208,y:245,w:76,h:110,phase:1,tone:'early'},
  {name:'Utzh An',x:573,y:112,w:102,h:108,phase:2,tone:'middle'},
  {name:'Fochic An',x:427,y:116,w:78,h:73,phase:2,tone:'middle'},
  {name:'Ñing An',x:300,y:126,w:75,h:128,phase:3,tone:'late'},
  {name:'Ñain An',x:507,y:236,w:83,h:79,phase:3,tone:'late'},
  {name:'Nik An',x:378,y:366,w:70,h:78,phase:4,tone:'late'},
  {name:'Chol An',x:256,y:360,w:43,h:79,phase:4,tone:'late'},
];
const ministryMap='https://chanchan.gob.pe/transparencia/app/infografias/2.%20Chan%20Chan.pdf';
const masterPlan='https://transparencia.cultura.gob.pe/sites/default/files/transparencia/2021/05/resoluciones-ministeriales/rm130-2021-dm-mc-anexo.pdf#page=62';
const kolataPhases='https://d3qi0qp55mx5f5.cloudfront.net/anthrolpology/images/faculty/zTheUrbanConceptOfChanChan.pdf#page=3';
const colors:Record<string,string>={early:'#e9c58f',middle:'#cab9a1',late:'#c9cbb0'};

export function chanChanOpening():{html:string;rowIds:Map<string,string>} {
  const width=730,height=481;
  const blocks=compounds.map(({x,y,w,h,tone,name})=>
    `<g transform="rotate(10 ${x} ${y})"><rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="3" fill="${colors[tone]}" stroke="#756650" stroke-width="2"/><title>${name}</title></g>`).join('');
  const markers=compounds.map(({x,y,name,phase},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="#section-${phase}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=compounds.map(({name,phase},index)=>
    `<li><a href="#section-${phase}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map(),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Ten walled compounds at Chan Chan</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Schematic plan of ten compounds at Chan Chan, from Utzh An in the north to Chayhuac An and Nik An in the south beside the coastal plain" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#efe4cc"/>
          <path d="M0 333Q83 364 106 405T231 481H0Z" fill="#a2c5c7"/>
          <path d="M0 311Q74 348 111 389T256 481" fill="none" stroke="#d7c79f" stroke-width="8"/>
          <path d="M115 62Q152 35 224 53L209 183Q187 265 151 317L124 289Q143 242 150 153Z" fill="#d9d8b0"/>
          <path d="M312 405Q342 415 346 450L318 466L282 449Z M598 366L647 357L670 412L641 465L587 442Z" fill="#d9d8b0"/>
          ${blocks}
          <g fill="#344840" font-family="system-ui,sans-serif" font-size="16" font-weight="650">
            <text x="28" y="428">Pacific Ocean</text>
            <text x="645" y="61">↑ N</text>
          </g>
        </svg>${markers}
      </div><figcaption>Choose a compound to jump to its chapter. The schematic follows the <a href="${ministryMap}">Peruvian Ministry of Culture’s plan ↗</a>. Each color marks a broad period in <a href="${kolataPhases}">Kolata’s sequence ↗</a>.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Compounds</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${masterPlan}">Survey map and individual plans ↗</a></li>
          <li><a href="#section-6">Compound chronology</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
        </ul></nav>
    </div>
  </section>`};
}
