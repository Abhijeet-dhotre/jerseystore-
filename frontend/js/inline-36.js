
(function(){
  function dedupe(){
    ['pjaExistingList','pjaProductsList'].forEach(function(id){
      var list=document.getElementById(id);if(!list)return;
      var seen={};
      Array.from(list.children).forEach(function(row){
        var t=(row.textContent||'').replace(/\s+/g,' ').trim().slice(0,80);
        if(seen[t])row.remove();else seen[t]=1;
      });
    });
  }
  setInterval(dedupe,1200);
})();
