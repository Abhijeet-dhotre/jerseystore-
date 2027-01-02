
(function(){
  // edit fixes: derive existing name from row text, front photo optional in edit
  document.addEventListener('click',function(e){
    var box=document.getElementById('pjaExistingList');
    if(box&&box.contains(e.target)){
      var btn=e.target.closest('button');
      if(btn&&btn.textContent.trim()==='Edit'){
        var row=btn.closest('#pjaExistingList > *');
        if(row&&!row.dataset.title){
          var t=(row.textContent||'').toUpperCase();
          document.querySelectorAll('#spGrid .sp-card,#intlGrid .sp-card').forEach(function(c){
            if(t.indexOf(c.dataset.name)>-1)row.dataset.title=c.dataset.name;
          });
        }
      }
    }
    if(e.target.closest&&e.target.closest('button')&&e.target.closest('button').textContent.trim()==='Edit'){
      setTimeout(function(){
        var front=document.getElementById('pjCatImgFront');
        if(front)front.removeAttribute('required');
      },300);
    }
  },true);
})();
