
(function(){
  function fixBtn(){
    var av=document.getElementById('authHeaderAvatar');
    if(av&&av.textContent.trim().length>1)av.textContent=av.textContent.trim()[0].toUpperCase();
  }
  fixBtn();setInterval(fixBtn,800);
})();
