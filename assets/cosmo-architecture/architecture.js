(function(){

  const scene=document.querySelector('.cv-scene');

  if(!scene)return;

  scene.dataset.enhanced='true';

  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');

  function syncMotion(){scene.dataset.paused=String(reduce.matches);}

  reduce.addEventListener('change',syncMotion);syncMotion();

  const dialog=scene.querySelector('.cv-dialog'),viewport=scene.querySelector('.cv-viewport'),svg=viewport.querySelector('svg');

  const expand=scene.querySelector('.cv-expand'),body=dialog.querySelector('.cv-dialog-body');

  const placeholder=document.createComment('Diagram returns here after closing the viewer');

  viewport.before(placeholder);

  let zoom=1,savedOverflow='',moved=false;

  function maxZoom(){return window.innerWidth<=600?5:3;}

  function fit(){

    if(!dialog.open)return;

    zoom=Math.min(zoom,maxZoom());
    const pad=window.innerWidth<=600?16:32;

    const width=Math.min(viewport.clientWidth-pad,(viewport.clientHeight-pad)*1600/880);

    svg.style.width=Math.max(1,width*zoom)+'px';

    dialog.querySelector('[data-cv-zoom="out"]').disabled=zoom<=1;

    dialog.querySelector('[data-cv-zoom="in"]').disabled=zoom>=maxZoom();

  }

  expand.disabled=typeof dialog.showModal!=='function';

  expand.addEventListener('click',()=>{

    zoom=1;savedOverflow=document.documentElement.style.overflow;

    body.appendChild(viewport);moved=true;dialog.showModal();

    document.documentElement.style.overflow='hidden';scene.dataset.offscreen='false';fit();

  });

  function restore(){

    if(!moved)return;

    placeholder.after(viewport);svg.style.removeProperty('width');viewport.scrollTop=0;viewport.scrollLeft=0;

    document.documentElement.style.overflow=savedOverflow;moved=false;expand.focus();

  }

  dialog.addEventListener('close',restore);

  dialog.querySelector('[data-cv-close]').addEventListener('click',()=>dialog.close());

  dialog.querySelectorAll('[data-cv-zoom]').forEach(button=>button.addEventListener('click',()=>{

    const action=button.dataset.cvZoom;zoom=action==='fit'?1:Math.max(1,Math.min(maxZoom(),zoom+(action==='in'?.5:-.5)));fit();

    if(action==='fit'){viewport.scrollTop=0;viewport.scrollLeft=0;}

  }));

  window.addEventListener('resize',fit);

  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{scene.dataset.offscreen=String(!dialog.open&&!entries[0].isIntersecting);},{threshold:0.05});observer.observe(scene);}

  let wasOpen=false;const full=document.querySelector('.cp-full-architecture');

  window.addEventListener('beforeprint',()=>{if(dialog.open){dialog.close();restore();}wasOpen=full.open;full.open=true;});

  window.addEventListener('afterprint',()=>{full.open=wasOpen;});

})();
