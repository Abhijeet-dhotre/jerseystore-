
(function(){
  var title=document.getElementById('pjCatTitle');
  var league=document.getElementById('pjCatLeague');
  var picker=document.getElementById('pjTeamLogoPicker');
  var price=document.getElementById('pjCatPrice');
  if(!title||!league||!picker)return;
  title.closest('.pja-field').style.gridColumn='1';
  league.closest('.pja-field').style.gridColumn='1';
  picker.style.gridColumn='2';picker.style.gridRow='1 / span 2';
  if(price)price.closest('.pja-field').style.gridColumn='1';
})();
