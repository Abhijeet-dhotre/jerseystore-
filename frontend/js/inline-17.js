
document.addEventListener('click',function(e){
  var logo=e.target.closest('#pjaBrandLogo');
  if(!logo)return;
  e.preventDefault();
  var modal=document.getElementById('pjAdminModal');
  if(modal){modal.classList.remove('open');modal.classList.remove('active');modal.style.display='none';}
  document.body.style.overflow='';document.body.classList.remove('sp-open');
  window.scrollTo(0,0);
},true);
