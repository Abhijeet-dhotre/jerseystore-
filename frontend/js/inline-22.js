
(function(){
  var picker=document.getElementById('pjTeamLogoPicker');
  var price=document.getElementById('pjCatPrice');
  if(!picker||!price)return;
  picker.style.gridColumn='1';picker.style.gridRow='';
  price.closest('.pja-field').style.gridColumn='2';
  picker.after(price.closest('.pja-field'));
})();
