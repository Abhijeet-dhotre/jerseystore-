
(function(){
  // auto-refresh admin data (orders/clients/payments/products) realtime
  function refreshAdmin(){
    var modal=document.getElementById('pjAdminModal');
    var btn=document.getElementById('pjaRefreshBtn');
    if(modal&&btn&&(modal.classList.contains('open')||modal.style.display==='flex'||modal.offsetParent!==null)){
      var scrollers=Array.from(modal.querySelectorAll('*')).filter(function(el){return el.scrollTop>0;}).map(function(el){return [el,el.scrollTop];});
      var winY=window.scrollY;
      btn.click();
      setTimeout(function(){
        scrollers.forEach(function(pair){pair[0].scrollTop=pair[1];});
        window.scrollTo(0,winY);
      },350);
    }
  }
  /* auto-refresh removed root fix */
  
})();
