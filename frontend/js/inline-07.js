
(function(){
  document.querySelectorAll('[data-sp-nav]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var menu=document.getElementById('mobileMenuModal');
      if(menu) menu.classList.remove('open');
      var k=btn.dataset.spNav;
      if(k==='season'){ if(window.openSeasonPreview) window.openSeasonPreview(); return; }
      ['seasonPreview','intlPreview'].forEach(function(id){var sec=document.getElementById(id);if(sec&&sec.classList.contains('open')){sec.classList.remove('open');document.body.classList.remove('sp-open');document.body.style.overflow='';}});
      if(k==='player'||k==='retro'||k==='full'||k==='clearance'||k==='fanset'||k==='winter'||k==='cricket'){var fn=window['open'+k.charAt(0).toUpperCase()+k.slice(1)+'Preview'];if(fn)fn();return;}
      var target={}[k];
      if(k==='international'){ if(window.openIntlPreview) window.openIntlPreview(); return; }
      var el=document.getElementById(target);
      if(el) el.scrollIntoView({behavior:'smooth'});
    });
  });
})();
