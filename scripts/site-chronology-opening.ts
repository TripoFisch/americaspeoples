const mississippianCenters = [
  {name:'Ocmulgee',location:'Georgia',phase:'Macon Plateau center',start:900,end:1200,href:'https://www.nps.gov/ocmu/learn/historyculture/mississippian-culture.htm'},
  {name:'Cahokia',location:'Illinois',phase:'At its height',start:1050,end:1150,href:'cahokia.html#place-map'},
  {name:'Emerald Mound',location:'Mississippi',phase:'Main period of construction and use',start:1250,end:1600,href:'https://www.nps.gov/natr/learn/historyculture/emeraldmound.htm'},
];

const firstYear=900;
const lastYear=1600;
const axisPercent=(years:number)=>(100*years/(lastYear-firstYear)).toFixed(2)+'%';

const mayaExamples = [
  {name:'Aguada Fénix',description:'Platform construction · 1000–800 BCE',start:-1000,end:-800,anchor:'section-0'},
  {name:'Ceibal',description:'Preclassic to Terminal Classic · 1000 BCE–950 CE',start:-1000,end:950,anchor:'section-1'},
  {name:'Mayapán',description:'Northern capital · c. 1100–1450 CE',start:1100,end:1450,anchor:'section-1'},
];

function mayaChronology():string {
  const percent=(year:number)=>((year+1000)/25).toFixed(2)+'%';
  const ticks=[-1000,-500,0,500,1000,1500].map(year=>'<span style="left:'+percent(year)+'">'+(year<0?-year+' BCE':year===0?'1 CE':year)+'</span>').join('');
  const rows=mayaExamples.map(place=>'<a class="mound-chronology-row" href="#'+place.anchor+'"><span><strong>'+place.name+'</strong><br>'+place.description+'</span><span class="mound-track" aria-hidden="true"><i style="left:'+percent(place.start)+';width:'+((place.end-place.start)/25).toFixed(2)+'%"></i></span></a>').join('');
  return '<section id="maya-chronology" aria-labelledby="maya-chronology-title"><h2 id="maya-chronology-title">Three places across 2,500 years</h2><figure><nav aria-label="Maya places over time"><div class="mound-axis" aria-hidden="true"><span>Selected periods</span><div>'+ticks+'</div></div>'+rows+'</nav><figcaption>Each bar shows the period described by that study. Select a site to read about it.</figcaption></figure><nav class="mound-chapters" aria-label="Maya maps and chapters"><a href="maya-centers.html#place-map">Open the Maya cities map ↗</a><a href="#section-2">Read about writing</a><a href="#section-3">Explore living languages and traditions</a></nav></section>';
}


const kukPhases = [
  [
    "Plant use at the wetland edge",
    "10,220–9,910 cal BP",
    10220,
    9910,
    0
  ],
  [
    "Cultivation mounds",
    "6,950–6,440 cal BP",
    6950,
    6440,
    1
  ],
  [
    "Early ditch networks",
    "4,350–3,980 cal BP",
    4350,
    3980,
    1
  ],
  [
    "Gridded fields",
    "About 2,000–970 cal BP",
    2000,
    970,
    2
  ],
  [
    "Renewed ditching",
    "Dated samples around 1310–1650 CE",
    640,
    300,
    2
  ],
  [
    "Sweet-potato gardens",
    "About 1700–1900 CE",
    250,
    50,
    2
  ]
];

function kukChronology():string {
  const percent=(beforePresent:number)=>((10500-beforePresent)/105).toFixed(2)+'%';
  const ticks=[10500,8000,6000,4000,2000,0].map(beforePresent=>
    `<span style="left:${percent(beforePresent)}">${beforePresent.toLocaleString('en-US')}</span>`
  ).join('');
  const rows=kukPhases.map(([name,date,earliest,latest,section])=>
    `<a class="mound-chronology-row" href="#section-${section}"><span><strong>${name}</strong><br>${date}</span><span class="mound-track" aria-hidden="true"><i style="left:${percent(Number(earliest))};width:${((Number(earliest)-Number(latest))/105).toFixed(2)}%"></i></span></a>`
  ).join('');
  return `<section id="kuk-chronology" aria-labelledby="kuk-chronology-title">
    <h2 id="kuk-chronology-title">How gardening changed at Kuk</h2>
    <figure><nav aria-label="Kuk cultivation phases"><div class="mound-axis" aria-hidden="true"><span>Calibrated years before 1950</span><div>${ticks}</div></div>${rows}</nav>
      <figcaption>The first three bars show approximate ages of early evidence. The later bars show broad phases or dated samples. Select a row to read what archaeologists found.</figcaption>
    </figure>
    <nav class="mound-chapters" aria-label="Kuk maps and photographs">
      <a href="https://journals.australian.museum/media/Uploads/Journals/17987/1401_complete.pdf#page=2">Excavation plan</a>
      <a href="https://whc.unesco.org/en/list/887/maps/">World Heritage boundary map</a>
      <a href="https://science.nasa.gov/photojournal/kuk-new-guinea/">Satellite image of the Wahgi Valley</a>
      <a href="#section-3">Kawelka history</a>
    </nav>
  </section>`;
}

export function siteChronologyOpening(id:string):string {
  if(id==='kuk')return kukChronology();
  if(id==='maya-culture')return mayaChronology();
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
:is(#mound-chronology,#maya-chronology,#kuk-chronology){margin:1.5rem 0 1.9rem}
:is(#mound-chronology,#maya-chronology,#kuk-chronology) h2{margin:0 0 .75rem}
:is(#mound-chronology,#maya-chronology,#kuk-chronology) figure{margin:0;padding:1rem 1.3rem;border:1px solid #b7c8ba;border-radius:8px;background:#f2f6f3}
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
:is(#mound-chronology,#maya-chronology,#kuk-chronology) figcaption{margin:.65rem 0 0;color:#394c49;font-size:.85rem}
.mound-chapters{display:flex;flex-wrap:wrap;gap:.5rem 1rem;padding:.75rem .1rem 0}
@media(max-width:660px){.mound-axis,.mound-chronology-row{grid-template-columns:minmax(130px,1fr) minmax(0,1fr);gap:.55rem}.mound-axis div span:nth-child(2n){display:none}.mound-location{display:none}}
`;
