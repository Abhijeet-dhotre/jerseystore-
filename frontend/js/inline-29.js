
(function(){
  function fixBtn(){
    var btn=document.getElementById('pjAccountBtn')||document.querySelector('.pj-account-btn');
    if(!btn)return;
    var txt=(btn.textContent||'').trim();
    var letter='A';
    var m=txt.match(/[A-Za-z]/);
    if(m)letter=m[0].toUpperCase();
    if(btn.dataset.letter!==letter||btn.children.length!==1){
      btn.dataset.letter=letter;
      btn.innerHTML='<span class="pj-avatar-letter">'+letter+'</span>';
      btn.title='Account';
    }
  }
  fixBtn();setInterval(fixBtn,1000);
})();
