
(function(){
  document.addEventListener('click',function(e){
    var logo=e.target.closest('.brand-logo,#pjaBrandLogo,header .brand-logo-main');
    if(!logo)return;
    document.querySelectorAll('.sp-page.open,.sp-page[style*="display: block"],#seasonPreview,#intlPreview,#retroPreview,#fullPreview,#clearancePreview,#fansetPreview,#winterPreview,#cricketPreview').forEach(function(pg){
      pg.classList.remove('open');pg.classList.remove('closing');pg.style.display='';
    });
    document.body.classList.remove('sp-open');
    document.body.style.overflow='';
    window.__pjLastUserScroll=Date.now();window.__pjLogoScrollUntil=Date.now()+2500;window.scrollTo({top:0,behavior:'smooth'});
  },true);
})();
