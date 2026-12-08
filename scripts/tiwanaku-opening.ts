const places=[
  {name:'Putuni',x:306,y:135,href:'#putuni'},
  {name:'Kalasasaya',x:405,y:149,href:'#kalasasaya'},
  {name:'Semi-subterranean Temple',x:506,y:153,href:'#sunken-temple'},
  {name:'Akapana',x:471,y:254,href:'#akapana'},
  {name:'Akapana East',x:600,y:272,href:'#akapana-east'},
  {name:'Pumapunku',x:152,y:347,href:'#pumapunku'},
];
const plans='https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0288798#pone-0288798-g001';

export function tiwanakuOpening():{html:string;rowIds:Map<string,string>} {
  const width=720,height=470;
  const markers=places.map(({name,x,y,href},index)=>
    `<span class="guide-place-position" style="left:${x/width*100}%;top:${y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="${href}" aria-label="${name}">${index+1}</a></span>`).join('');
  const key=places.map(({name,href},index)=>
    `<li><a href="${href}"><span class="guide-place-number" aria-hidden="true">${index+1}</span>${name}</a></li>`).join('');
  return {rowIds:new Map([['0-0','akapana-east'],['1-0','kalasasaya'],['1-1','sunken-temple'],['2-0','akapana'],['2-1','pumapunku'],['3-0','putuni']]),html:`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Monuments and homes on the Titicaca plain</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Tiwanaku’s monuments and neighborhoods: Putuni and Kalasasaya west of the Semi-subterranean Temple, Akapana below, its eastern neighborhood beyond, and Pumapunku southwest" style="display:block;width:100%;height:auto;border-radius:inherit">
          <rect width="${width}" height="${height}" fill="#e8e1c4"/>
          <path d="M0 116Q181 126 286 84T509 85Q619 108 720 70V332Q563 352 475 378T231 382Q99 388 0 419Z" fill="#d6d7b4"/>
          <path d="M0 209Q153 209 232 176T474 170Q597 190 720 153M0 275Q148 284 252 239T466 245Q594 259 720 221M1 412Q138 406 249 376T457 373Q591 362 719 325" fill="none" stroke="#b7ba96" stroke-width="2"/>
          <g fill="#b48a68" stroke="#755a49" stroke-width="2">
            <path d="M273 110H333V161H273Z M285 118H320V153H285Z" fill-rule="evenodd"/>
            <path d="M355 107H460V190H355Z M374 123H444V174H374Z" fill-rule="evenodd"/>
            <path d="M486 135H526V171H486Z M493 142H519V164H493Z" fill-rule="evenodd"/>
            <path d="M410 215H505V231H533V285H509V304H416V288H394V232H410Z"/>
            <path d="M100 321H202V369H184V386H113V375H94V339H100Z"/>
          </g>
          <g fill="#debf98" stroke="#755a49" stroke-width="2">
            <path d="M419 228H495V240H519V277H499V292H426V279H407V240H419Z"/>
            <path d="M436 240H485V251H505V269H484V282H436V271H423V251H436Z"/>
            <path d="M111 331H188V360H176V374H121V363H106V345H111Z"/>
            <path d="M127 339H173V359H127Z"/>
            <path d="M568 240H601V259H581V276H565V257H568Z M610 240H631V271H619V256H610Z M582 287H616V301H582Z"/>
          </g>
          <g fill="#364439" font-family="system-ui,sans-serif" font-size="17" font-weight="650">
            <text x="303" y="87" text-anchor="middle">Putuni</text>
            <text x="405" y="87" text-anchor="middle">Kalasasaya</text>
            <text x="552" y="119" text-anchor="middle">Semi-subterranean Temple</text>
            <text x="467" y="329" text-anchor="middle">Akapana</text>
            <text x="602" y="327" text-anchor="middle">Akapana East</text>
            <text x="151" y="413" text-anchor="middle">Pumapunku</text>
            <text x="634" y="53">↑ N</text>
          </g>
        </svg>${markers}
      </div><figcaption>The sunken temple stands just east of Kalasasaya, Akapana rises to the south, and Pumapunku lies southwest of the main group. This diagram simplifies building footprints and distances. <a href="${plans}">Excavation map and aerial view ↗</a></figcaption></figure>
      <nav class="guide-place-key" aria-label="Places and maps"><h3>Places</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="${plans}">Excavation map and aerial view ↗</a></li>
          <li><a href="#section-4">The end of permanent residence</a></li>
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="https://doi.org/10.1017/laq.2023.72">The Bennett and Ponce monoliths ↗</a></li>
        </ul></nav>
    </div>
  </section>`};
}
