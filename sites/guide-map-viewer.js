// Local progressive enhancement: no map-service calls or visitor tracking.
try{
 const raw=sessionStorage.getItem('americas-peoples-return-context-v1');
 if(raw){
  const ctx=JSON.parse(raw);
  if(ctx&&typeof ctx.hash==='string'&&ctx.hash.startsWith('#')){
   for(const link of document.querySelectorAll('[data-atlas-return]')){
    if(link.dataset.atlasReturnBound)continue;
    link.dataset.atlasReturnBound='1';
    link.setAttribute('href','../'+ctx.hash);
    link.addEventListener('click',()=>{try{sessionStorage.setItem('americas-peoples-return-context-v1',JSON.stringify({...ctx,pendingRestore:true}));}catch{}});
   }
  }
 }
}catch{}
for(const viewer of document.querySelectorAll('[data-map-viewer]')){
 const viewport=viewer.querySelector('.guide-map-viewport');
 const graphic=viewport?.querySelector('svg,img');
 if(!viewport||!graphic)continue;
 let zoom=1;
 const apply=(next)=>{
  const x=(viewport.scrollLeft+viewport.clientWidth/2)/Math.max(graphic.getBoundingClientRect().width,1);
  const y=(viewport.scrollTop+viewport.clientHeight/2)/Math.max(graphic.getBoundingClientRect().height,1);
  zoom=Math.min(6,Math.max(1,next));
  const box=graphic.getAttribute('viewBox')?.split(/\s+/).map(Number);
  const aspect=box?box[2]/box[3]:Number(graphic.getAttribute('width'))/Number(graphic.getAttribute('height'));
  const heightLimit=document.fullscreenElement===viewer?viewer.clientHeight-viewer.querySelector('.guide-map-toolbar').offsetHeight:window.innerHeight*.76;
  const fitWidth=Math.min(viewport.clientWidth,heightLimit*(Number.isFinite(aspect)?aspect:2));
  graphic.style.minWidth='0';graphic.style.margin='0 auto';graphic.style.width=`${fitWidth*zoom}px`;
  viewer.querySelector('output').textContent=`${Math.round(zoom*100)}%`;
  viewport.scrollLeft=x*graphic.getBoundingClientRect().width-viewport.clientWidth/2;
  viewport.scrollTop=y*graphic.getBoundingClientRect().height-viewport.clientHeight/2;
  viewer.querySelector('[data-map-action="out"]').disabled=zoom===1;
  viewer.querySelector('[data-map-action="in"]').disabled=zoom===6;
 };
 viewer.addEventListener('click',async event=>{
  const button=event.target.closest('[data-map-action]');if(!button)return;
  const action=button.dataset.mapAction;
  if(action==='in')apply(zoom*1.5);
  if(action==='out')apply(zoom/1.5);
  if(action==='reset'){apply(1);viewport.scrollLeft=viewport.scrollTop=0;}
  if(action==='fullscreen'){
   try{if(document.fullscreenElement===viewer)await document.exitFullscreen();else await viewer.requestFullscreen();}
   catch{viewer.querySelector('output').textContent='Use browser full screen';}
  }
 });
 viewport.addEventListener('keydown',event=>{
  if(event.target!==viewport)return;
  if(event.key==='+'||event.key==='='){event.preventDefault();apply(zoom*1.5);}
  if(event.key==='-'){event.preventDefault();apply(zoom/1.5);}
  if(event.key==='0'){event.preventDefault();apply(1);viewport.scrollLeft=viewport.scrollTop=0;}
 });

 // Standardized map-dot pop-up for all local anchor dots (#find-..., #evidence-..., etc.)
 const dotLinks=[...graphic.querySelectorAll('a[href^="#"]')].filter(a=>{
  const id=a.getAttribute('href')?.slice(1);
  // Interactive model controls must stay in the original viewer.
  return id&&id!=='model-3d'&&document.getElementById(id);
 });
 if(dotLinks.length){
  const popup=document.createElement('aside');
  popup.className='guide-map-popup';
  popup.setAttribute('role','dialog');
  popup.setAttribute('aria-modal','false');
  popup.hidden=true;
  popup.innerHTML='<div class="guide-map-popup-head"><span class="guide-map-popup-badge"></span><div class="guide-map-popup-nav"><button type="button" data-popup-prev aria-label="Previous mapped site">◀</button><button type="button" data-popup-next aria-label="Next mapped site">▶</button><button type="button" data-popup-close aria-label="Close site details">✕</button></div></div><div class="guide-map-popup-body"></div>';
  viewer.appendChild(popup);
  const badgeEl=popup.querySelector('.guide-map-popup-badge');
  const bodyEl=popup.querySelector('.guide-map-popup-body');
  const prevBtn=popup.querySelector('[data-popup-prev]');
  const nextBtn=popup.querySelector('[data-popup-next]');
  const closeBtn=popup.querySelector('[data-popup-close]');
  let activeIndex=-1;

  const closePopup=(restoreFocus=false)=>{
   if(popup.hidden)return;
   popup.hidden=true;
   const prior=activeIndex>=0?dotLinks[activeIndex]:null;
   for(const link of dotLinks)link.classList.remove('map-dot-active');
   activeIndex=-1;
   if(restoreFocus&&prior)prior.focus();
  };

  const openPopup=(index,updateHash=true)=>{
   if(index<0||index>=dotLinks.length)return;
   const link=dotLinks[index];
   const href=link.getAttribute('href')||'';
   const target=document.getElementById(href.slice(1));
   if(!target)return;
   activeIndex=index;
   for(const item of dotLinks)item.classList.toggle('map-dot-active',item===link);
   badgeEl.textContent=`Site ${index+1} of ${dotLinks.length}`;
   bodyEl.innerHTML=target.innerHTML;
   // Deep-dive / external links inside the quick-info popup close the popup and open in a new window.
   for(const inner of bodyEl.querySelectorAll('a[href]')){
    const innerHref=inner.getAttribute('href')||'';
    if(innerHref&&!innerHref.startsWith('#')){
     inner.setAttribute('target','_blank');
     inner.setAttribute('rel','noopener noreferrer');
    }
    inner.addEventListener('click',()=>{closePopup(false);});
   }
   prevBtn.disabled=dotLinks.length<=1;
   nextBtn.disabled=dotLinks.length<=1;
   popup.hidden=false;
   if(updateHash){
    try{history.replaceState(null,'',href);}catch{}
   }
  };

  graphic.addEventListener('click',event=>{
   const link=event.target.closest('a[href^="#"]');
   if(!link)return;
   const idx=dotLinks.indexOf(link);
   if(idx===-1)return;
   event.preventDefault();
   openPopup(idx,true);
  });
  prevBtn.addEventListener('click',()=>openPopup((activeIndex-1+dotLinks.length)%dotLinks.length,true));
  nextBtn.addEventListener('click',()=>openPopup((activeIndex+1)%dotLinks.length,true));
  closeBtn.addEventListener('click',()=>closePopup(true));
  viewport.addEventListener('click',event=>{
   if(!popup.hidden&&!event.target.closest('a[href^="#"]')&&!event.target.closest('.guide-map-popup'))closePopup(false);
  });
  document.addEventListener('keydown',event=>{
   if(popup.hidden)return;
   if(event.key==='Escape'){event.preventDefault();closePopup(true);}
   else if(event.key==='ArrowLeft'){event.preventDefault();openPopup((activeIndex-1+dotLinks.length)%dotLinks.length,true);}
   else if(event.key==='ArrowRight'){event.preventDefault();openPopup((activeIndex+1)%dotLinks.length,true);}
  });
 }

 window.addEventListener('resize',()=>apply(zoom));
 document.addEventListener('fullscreenchange',()=>apply(zoom));
 for(const disclosure of viewer.closest('details')?[viewer.closest('details')]:[])disclosure.addEventListener('toggle',()=>{if(disclosure.open)apply(zoom);});
 apply(1);
}
