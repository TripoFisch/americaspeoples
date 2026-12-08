const mississippianCenters = [
  {name:'Ocmulgee',location:'Georgia',phase:'Macon Plateau center',start:900,end:1200,href:'https://www.nps.gov/ocmu/learn/historyculture/mississippian-culture.htm'},
  {name:'Cahokia',location:'Illinois',phase:'At its height',start:1050,end:1150,href:'cahokia.html#place-map'},
  {name:'Emerald Mound',location:'Mississippi',phase:'Main period of construction and use',start:1250,end:1600,href:'https://www.nps.gov/natr/learn/historyculture/emeraldmound.htm'},
];

const firstYear=900;
const lastYear=1600;
const axisPercent=(years:number)=>(100*years/(lastYear-firstYear)).toFixed(2)+'%';

export function siteChronologyOpening(id:string):string {
  if(id!=='mississippian-cultures')return '';
  const rows=mississippianCenters.map(center=>`<a class="mound-chronology-row" href="${center.href}"><span><strong>${center.name}</strong> <span class="mound-location">${center.location}</span><br>${center.phase} · c. ${center.start}–${center.end}</span><span aria-hidden="true" class="mound-track"><i style="left:${axisPercent(center.start-firstYear)};width:${axisPercent(center.end-center.start)}"></i></span></a>`).join('');
  const ticks=[900,1100,1300,1500,1600].map(year=>`<span style="left:${axisPercent(year-firstYear)}">${year}</span>`).join('');
  return `<section id="mound-chronology" aria-labelledby="mound-chronology-title">
    <h2 id="mound-chronology-title">Three mound centers over time</h2>
    <figure><nav aria-label="Mound centers and dates"><div class="mound-axis" aria-hidden="true"><span>CE</span><div>${ticks}</div></div>${rows}</nav>
      <figcaption>The bars show the approximate period named in each row. The center names lead to the local guides.</figcaption>
    </figure>
    <nav class="mound-chapters" aria-label="Read about Mississippian cultures"><a href="#section-0">Ceremonial life</a><a href="#section-1">Movement and identity</a><a href="#section-2">Changing centers</a><a href="#historical-narrative">Earthworks in photographs</a></nav>
  </section>`;
}

export const siteChronologyOpeningCSS=`
#mound-chronology{margin:1.5rem 0 1.9rem}
#mound-chronology h2{margin:0 0 .75rem}
#mound-chronology figure{margin:0;padding:1rem 1.3rem;border:1px solid #b7c8ba;border-radius:8px;background:#f2f6f3}
.mound-axis,.mound-chronology-row{display:grid;grid-template-columns:minmax(240px,34%) minmax(0,1fr);align-items:center;gap:1rem}
.mound-axis{margin-bottom:.4rem;font-size:.85rem;color:#394c49}
.mound-axis div{position:relative;height:1.4em}
.mound-axis div span{position:absolute;transform:translateX(-50%)}
.mound-axis div span:first-child{transform:none}
.mound-axis div span:last-child{transform:translateX(-100%)}
.mound-chronology-row{padding:.55rem 0;border-top:1px solid #d4ddd6;text-decoration:none;font-size:.9rem;line-height:1.35}
.mound-chronology-row strong{font-size:1.05rem;text-decoration:underline}
.mound-location{margin-left:.25rem;color:#394c49}
.mound-track{position:relative;display:block;height:.75rem;background:#e1eae3;border-radius:6px}
.mound-track i{position:absolute;top:0;bottom:0;border-radius:6px;background:#316854}
.mound-chronology-row:nth-of-type(2) i{background:#805136}
.mound-chronology-row:nth-of-type(3) i{background:#3d6579}
.mound-chronology-row:is(:hover,:focus-visible) strong{color:#193b2e;text-decoration-thickness:2px}
#mound-chronology figcaption{margin:.65rem 0 0;color:#394c49;font-size:.85rem}
.mound-chapters{display:flex;flex-wrap:wrap;gap:.5rem 1rem;padding:.75rem .1rem 0}
@media(max-width:660px){.mound-axis,.mound-chronology-row{grid-template-columns:minmax(130px,1fr) minmax(0,1fr);gap:.55rem}.mound-axis div span:nth-child(2n){display:none}.mound-location{display:none}}
`;
