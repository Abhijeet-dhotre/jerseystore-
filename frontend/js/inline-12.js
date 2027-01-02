
(function(){
  // hide empty Team Name field, move logo picker after League
  var teamInput=document.getElementById('pjCatTeam');
  var picker=document.getElementById('pjTeamLogoPicker');
  var league=document.getElementById('pjCatLeague');
  if(teamInput)teamInput.closest('.pja-field').style.display='none';
  if(picker&&league)league.closest('.pja-field').after(picker);
  // populate All Clubs directly from section cards
  var sel=document.getElementById('pjaExistClub');
  if(sel){
    var clubs={};
    document.querySelectorAll('#spGrid .sp-card,#intlGrid .sp-card').forEach(function(c){if(c.dataset.team)clubs[c.dataset.team]=1;});
    sel.innerHTML='<option value="">All Clubs</option>'+Object.keys(clubs).sort().map(function(c){return '<option value="'+c+'">'+c+'</option>'}).join('');
    // re-tag rows by matching title text to card name
    var box=document.getElementById('pjaExistingList');
    function retag(){
      var map={};
      document.querySelectorAll('#spGrid .sp-card').forEach(function(c){map[c.dataset.name]={team:c.dataset.team,section:'season'}});
      document.querySelectorAll('#intlGrid .sp-card').forEach(function(c){map[c.dataset.name]={team:c.dataset.team,section:'international'}});
      Array.from(box.children).forEach(function(row){
        var t=(row.textContent||'').toUpperCase();
        Object.keys(map).forEach(function(name){if(t.indexOf(name)>-1){row.dataset.team=map[name].team;row.dataset.section=map[name].section;row.dataset.title=name;}});
      });
    }
    retag();setTimeout(retag,1000);
    sel.addEventListener('change',function(){setTimeout(retag,50);});
  }
})();
