import { esc } from '../src/dom';

interface SectionLink {
 id: string;
 label: string;
}

function sectionLinks(links: SectionLink[]): string {
 return links.map(link=>`<a href="#${esc(link.id)}">${esc(link.label)}</a>`).join('');
}

export function guideSectionNavigation(primary: SectionLink[], chapters: SectionLink[]): string {
 const featured=primary.slice(0,6);
 const more=[...primary.slice(6),...chapters];
 return `<nav class="guide-jumps" aria-label="On this page"><div>${sectionLinks(featured)}</div><details class="guide-chapters"><summary>All sections</summary><div>${sectionLinks(more)}</div></details></nav>`;
}

export const siteGuideLayoutCSS=`
.guide-jumps{display:flex;flex-wrap:wrap;align-items:flex-start;gap:.75rem 1rem;margin:1.25rem 0 1.75rem;padding:0 0 1rem;border-bottom:1px solid #B4BEC4}
.guide-jumps>div,.guide-chapters>div{display:flex;align-items:baseline;flex-wrap:wrap;gap:.4rem .55rem}
.guide-jumps a,.guide-chapters summary{display:inline-block;padding:.5rem .75rem;border-radius:.35rem;color:#244D26;background:#E6EEE7;font-size:.94rem;font-weight:650;line-height:1.4;text-decoration:none}
.guide-jumps a:hover{background:#D4E5D5;text-decoration:underline}
.guide-chapters{margin:0;padding:0;border:0;background:transparent}
.guide-chapters summary{display:list-item;cursor:pointer}
.guide-chapters[open]{flex-basis:100%}
.guide-chapters>div{padding-top:.65rem}
.guide-chapters>div a{background:#EEF2F4}
main :is(section,figure,h2,div)[id]{scroll-margin-top:1.25rem}
.guide-more-maps>div{margin-top:1rem}
.road-survey-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,27%);align-items:start;gap:1.3rem;margin:1rem 0}
.road-survey-sidebar{grid-column:2;grid-row:1}
.road-survey-sidebar>h3{margin:0;font-size:1.08rem}
.road-survey-layout>.source-map{grid-column:1;grid-row:1}
.road-sheet-nav{display:grid;gap:.55rem;margin:.6rem 0}
.road-sheet-nav a{display:grid;align-content:start;gap:.3rem;padding:.9rem 1rem;background:#F2F6F8;border:1px solid #B4BEC4;border-radius:.45rem;text-decoration:none}
.road-sheet-nav a:hover,.road-sheet-nav a:focus-visible{border-color:#244D26;background:#E6EEE7}
.road-sheet-nav a strong{text-decoration:underline;text-underline-offset:.15em}
.road-sheet-nav a span{color:#27353D;font-size:.9rem;line-height:1.4}
.road-sheet-key{margin:1rem 0 1.5rem;padding:.9rem 1rem;background:#F2F6F8;border-left:3px solid #3B783D}
.road-sheet-key h4{margin:0 0 .35rem;font-size:1rem}
.road-sheet-key ul{display:grid;gap:.35rem;margin:.25rem 0;padding-left:1.2rem}
.road-sheet-key li{font-size:.91rem;line-height:1.45}
#roads #area-reference-maps .source-map{margin:.9rem 0 1.2rem}
#roads #area-reference-maps .source-map h3{margin:0 0 .35rem}
#roads #area-reference-maps .source-map h3+p{margin-top:0}
#roads #area-reference-maps .road-survey-layout>.source-map{margin:0}
.road-schematic>summary{font-size:1rem}
.road-map.road-corridor{margin:1rem 0}
.road-map.road-corridor>svg{display:block;max-width:520px}
.road-map.road-corridor>figcaption{margin:.75rem 0}
.road-map.road-corridor>figcaption p{margin:.35rem 0}
@media(max-width:740px){.road-survey-layout{display:block}.road-sheet-nav a{padding:.65rem .85rem}.guide-jumps{gap:.55rem}.guide-jumps a,.guide-chapters summary{font-size:.88rem}}
`;
