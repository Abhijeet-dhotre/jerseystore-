
(function(){
  var logo=document.getElementById('brandLogoBtn');
  if(!logo) return;
  logo.addEventListener('click',function(e){
    var sec=document.getElementById('seasonPreview');
    if(sec && sec.classList.contains('open')){
      e.preventDefault();
      document.body.classList.remove('sp-open'); document.body.style.overflow='';
      sec.classList.add('closing');
      setTimeout(function(){
        sec.classList.remove('open'); sec.classList.remove('closing');
        window.scrollTo({top:0,behavior:'smooth'});
      },300);
    }
  });
})();
