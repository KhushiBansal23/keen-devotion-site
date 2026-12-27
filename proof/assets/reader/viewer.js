(function () {
  const story=document.querySelector('article.manuscript:not([hidden])');
  if (!story) return;
  const dialog=story.querySelector('dialog');
  const bar=dialog.querySelector('.zoom-bar');
  const image=dialog.querySelector('.zoom-paper img');
  const pane=dialog.querySelector('.zoom-paper');
  const caption=dialog.querySelector('#zoom-caption');
  const close=dialog.querySelector('[data-close-chart]');
  const detail=dialog.querySelector('[data-detail]');
  let opener;
  function sizeBar() {
    if (dialog.open) dialog.style.setProperty('--bar-height',Math.ceil(bar.getBoundingClientRect().height)+'px');
  }
  function setDetail(expanded) {
    dialog.classList.toggle('detail-view',expanded);
    detail.textContent=expanded?'Fit image':'Zoom in';
    detail.setAttribute('aria-pressed',String(expanded));
    pane.scrollTo(0,0);
    sizeBar();
  }
  for (const button of story.querySelectorAll('.figure-enlarge')) {
    button.addEventListener('click',event=>{
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !dialog.showModal) return;
      event.preventDefault();
      opener=button;
      const source=button.querySelector('img');
      image.src=source.currentSrc || source.src;
      image.alt=source.alt;
      caption.textContent=button.closest('figure').querySelector('figcaption').textContent;
      dialog.showModal();
      setDetail(false);
      close.focus({preventScroll:true});
    });
  }
  if ('ResizeObserver' in window) new ResizeObserver(sizeBar).observe(bar);
  window.addEventListener('resize',sizeBar,{passive:true});
  detail.addEventListener('click',()=>setDetail(!dialog.classList.contains('detail-view')));
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close();});
  dialog.addEventListener('close',()=>{if(opener) opener.focus({preventScroll:true});});
})();
