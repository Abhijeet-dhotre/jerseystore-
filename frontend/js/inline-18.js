
document.addEventListener('click',function(e){
  var logo=e.target.closest('#pjaBrandLogo');
  if(!logo)return;
  e.preventDefault();e.stopPropagation();
  var modal=document.getElementById('pjAdminModal');
  if(modal){modal.style.display='';modal.classList.remove('open');}
  document.body.classList.remove('pj-modal-open');
  document.body.style.overflow='';
  window.scrollTo(0,0);
},true);
