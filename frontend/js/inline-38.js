(function(){
var league=document.getElementById('pjCatLeague');
if(league)league.addEventListener('change',function(){var t=document.getElementById('pjCatTeam');if(t)t.value='';var c=document.getElementById('pjTeamChosen');if(c)c.textContent='';document.querySelectorAll('.pj-team-tile.selected,.pj-logo-tile.selected').forEach(function(x){x.classList.remove('selected')})});
/* Availability colouring is derived from actual section cards in
   inline-39 (badge exists only with >=1 jersey); the old un-grey
   interval coloured badges with no jersey in the section - removed. */
})();