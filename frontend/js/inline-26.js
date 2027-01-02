
(function(){
  // existing edit: show back image too (second card image)
  document.addEventListener('click',function(e){
    var btn=e.target.closest&&e.target.closest('button');
    if(!btn||btn.textContent.trim()!=='Edit')return;
    var row=btn.closest('#pjaExistingList > *');
    if(!row)return;
    setTimeout(function(){
      var title=document.getElementById('pjCatTitle').value.trim().toUpperCase();
      var card=document.querySelector('.sp-card[data-name="'+title+'"]');
      var back=document.getElementById('pjCatImgDetailDrop');
      if(card&&back){
        var imgs=card.querySelectorAll('img');
        if(imgs.length>1)back._showUrls([imgs[1].src]);
      }
    },700);
  },true);
  // stop scroll jumps: preserve scroll during realtime sync re-renders
  var lastY=0;
  window.addEventListener('scroll',function(){lastY=window.scrollY;},{passive:true});
  setInterval(function(){
    if(Math.abs(window.scrollY-lastY)>400&&document.activeElement&&document.activeElement.tagName!=='INPUT'){
      // only restore if jump was not user-initiated (no recent touch/wheel)
      if(Date.now()-(window.__pjLastUserScroll||0)>1200&&Date.now()>(window.__pjLogoScrollUntil||0))window.scrollTo(0,lastY);
    }
  },600);
  ['wheel','touchmove','keydown'].forEach(function(ev){
    window.addEventListener(ev,function(){window.__pjLastUserScroll=Date.now();},{passive:true});
  });
})();
