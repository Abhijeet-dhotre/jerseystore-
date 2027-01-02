
(function(){
  // keep Existing list = static jerseys only; prune dynamic/test rows
  setInterval(function(){
    var box=document.getElementById('pjaExistingList');if(!box)return;
    var names={};
    document.querySelectorAll('#spGrid .sp-card:not([data-product-id]),#intlGrid .sp-card:not([data-product-id])').forEach(function(c){names[c.dataset.name]=1;});
    Array.from(box.children).forEach(function(row){
      var t=(row.textContent||'').toUpperCase();var known=false;
      Object.keys(names).forEach(function(n){if(t.indexOf(n)>-1)known=true;});
      if(!known)row.remove();
    });
  },1500);
})();
