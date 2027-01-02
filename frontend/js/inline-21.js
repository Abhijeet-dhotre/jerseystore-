
(function(){
  var title=document.getElementById('pjCatTitle');
  var league=document.getElementById('pjCatLeague');
  var picker=document.getElementById('pjTeamLogoPicker');
  var price=document.getElementById('pjCatPrice');
  if(!title||!league||!picker)return;
  title.closest('.pja-field').style.gridColumn='';
  league.closest('.pja-field').style.gridColumn='';
  picker.style.gridColumn='1 / -1';picker.style.gridRow='';
  if(price)price.closest('.pja-field').style.gridColumn='';
  title.closest('.pja-field').after(league.closest('.pja-field'));
  league.closest('.pja-field').after(picker);
})();
