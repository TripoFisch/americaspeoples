const sites = [
  {number:1,name:'Mound A',target:'place-mound-a',row:'Mound A',x:176,y:230},
  {number:2,name:'Six earthen ridges',target:'section-0',row:null,x:374,y:148},
  {number:3,name:'Plaza and timber circles',target:'place-plaza-timber',row:'Plaza and timber circles',x:503,y:253},
];

const width=760;
const height=460;
const nomination='https://home.nps.gov/subjects/internationalcooperation/upload/Poverty_Point.pdf#page=40';

export function povertyPointOpening(rows:readonly {name:string}[]):{html:string;rowIds:Map<string,string>} {
  const rowIds=new Map<string,string>();
  const markers=sites.map(site=>{
    if(site.row){
      const index=rows.findIndex(row=>row.name===site.row);
      if(index<0)throw Error('Missing Poverty Point guide row: '+site.row);
      rowIds.set('0-'+index,site.target);
    }
    return `<span class="guide-place-position" style="left:${site.x/width*100}%;top:${site.y/height*100}%;--pin-x:0px;--pin-y:0px"><a class="guide-place-number" href="#${site.target}" aria-label="${site.name}">${site.number}</a></span>`;
  }).join('');
  const key=sites.map(site=>`<li><a href="#${site.target}"><span class="guide-place-number" aria-hidden="true">${site.number}</span>${site.name}</a></li>`).join('');
  const ridges=Array.from({length:6},(_,index)=>{
    const west=438-28*index;
    const north=163-17*index;
    const south=306+18*index;
    return `M528 ${north} C${west+49} ${north-9} ${west} 201 ${west} 220 M${west+1} 245 C${west+2} 273 ${west+49} ${south+8} 525 ${south}`;
  }).join(' ');
  const html=`<section id="place-map" class="guide-place-opening" aria-labelledby="place-map-heading">
    <h2 id="place-map-heading">Mounds, ridges and the plaza</h2>
    <div class="guide-place-layout">
      <figure><div class="guide-place-terrain">
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="poverty-map-title" style="display:block;width:100%;height:auto;border-radius:inherit">
          <title id="poverty-map-title">Schematic plan of Poverty Point with Mound A west of the ridges and Bayou Maçon east of the plaza</title>
          <rect width="${width}" height="${height}" fill="#e5e6cc"/>
          <path d="M694 -12 C708 48 633 53 610 96 S554 140 577 187 S572 227 591 264 S650 299 642 341 S633 418 595 470" fill="none" stroke="#abc8ca" stroke-width="27"/>
          <path d="M694 -12 C708 48 633 53 610 96 S554 140 577 187 S572 227 591 264 S650 299 642 341 S633 418 595 470" fill="none" stroke="#608a94" stroke-width="2"/>
          <path d="M531 175 C479 174 451 202 447 230 C445 271 477 287 530 288 Z" fill="#f1edda"/>
          <path d="${ridges}" fill="none" stroke="#a48d61" stroke-linecap="round" stroke-width="8"/>
          <path d="${ridges}" fill="none" stroke="#d5c59a" stroke-linecap="round" stroke-width="4"/>
          <path d="M146 221 C145 203 167 195 187 206 L231 217 L231 238 L185 248 C162 253 146 241 146 221Z" fill="#b98c64" stroke="#806143" stroke-width="2"/>
          <g fill="#b98c64" stroke="#806143" stroke-width="2">
            <ellipse cx="172" cy="83" rx="16" ry="12"/><ellipse cx="167" cy="382" rx="23" ry="13"/>
            <ellipse cx="530" cy="151" rx="12" ry="10"/>
          </g>
          <g fill="none" stroke="#765e4b" stroke-dasharray="3 4" stroke-width="2.4">
            <circle cx="484" cy="266" r="12"/><circle cx="511" cy="278" r="14"/><circle cx="534" cy="248" r="10"/>
          </g>
          <g fill="#30443c" font-family="system-ui, sans-serif" font-size="17" font-weight="600">
            <text x="110" y="61">Mound B</text><text x="104" y="419">Mound E</text><text x="485" y="128">Mound C</text>
            <text x="612" y="200">Bayou Maçon</text><text x="685" y="43">↑ N</text>
          </g>
        </svg>${markers}</div>
        <figcaption>Schematic layout based on the <a href="${nomination}">World Heritage nomination’s lidar map</a>. The ridges curve around the plaza and open toward Bayou Maçon.</figcaption></figure>
      <nav class="guide-place-key" aria-label="Earthworks and maps"><h3>Earthworks</h3><ul>${key}</ul>
        <h3>Maps and chapters</h3><ul class="guide-place-extra">
          <li><a href="#terrain-maps">Detailed terrain maps</a></li>
          <li><a href="${nomination}">Lidar site plan in the nomination ↗</a></li>
          <li><a href="#section-1">Cooking and imported materials</a></li>
          <li><a href="#section-2">Dating the earthworks</a></li>
        </ul></nav>
    </div>
  </section>`;
  return {html,rowIds};
}
