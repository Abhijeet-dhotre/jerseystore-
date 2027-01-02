
(function(){
  var box=document.getElementById('pjaExistingList');
  var search=document.getElementById('pjaExistSearch');
  var club=document.getElementById('pjaExistClub');
  var sec=document.getElementById('pjaExistSection');
  if(!box||!club)return;
  function cardMap(){
    var map={};
    document.querySelectorAll('#spGrid .sp-card').forEach(function(c){map[c.dataset.name]={team:c.dataset.team,section:'season'}});
    document.querySelectorAll('#intlGrid .sp-card').forEach(function(c){map[c.dataset.name]={team:c.dataset.team,section:'international'}});
    return map;
  }
  function applyFilter(){
    var map=cardMap();
    var q=(search.value||'').trim().toUpperCase();
    Array.from(box.children).forEach(function(row){
      var t=(row.textContent||'').toUpperCase();
      var info=null,name='';
      Object.keys(map).forEach(function(n){if(t.indexOf(n)>-1){info=map[n];name=n;}});
      var ok=true;
      if(q&&t.indexOf(q)===-1)ok=false;
      if(club.value&&(!info||info.team!==club.value))ok=false;
      if(sec.value&&(!info||info.section!==sec.value))ok=false;
      row.style.display=ok?'flex':'none';
    });
  }
  [search,club,sec].forEach(function(el){
    el.addEventListener('input',function(){setTimeout(applyFilter,0);});
    el.addEventListener('change',function(){setTimeout(applyFilter,0);});
  });
  window.__pjApplyExistingFilter=applyFilter;
})();
