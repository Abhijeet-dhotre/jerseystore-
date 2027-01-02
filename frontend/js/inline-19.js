
(function(){
  var title=document.getElementById('pjCatTitle');
  var league=document.getElementById('pjCatLeague');
  var picker=document.getElementById('pjTeamLogoPicker');
  if(!title||!league||!picker)return;
  var titleField=title.closest('.pja-field');
  var leagueField=league.closest('.pja-field');
  picker.style.gridColumn='auto';
  titleField.after(leagueField);
  leagueField.after(picker);
})();
