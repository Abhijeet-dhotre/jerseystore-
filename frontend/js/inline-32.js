
(function(){
  function fix(){
    var sub=document.getElementById('pjAuthSub');
    if(sub&&sub.textContent.includes('Client'))sub.textContent='Sign in to track orders & fast-checkout.';
    document.querySelectorAll('#pjAuthModal button').forEach(function(b){
      if(b.textContent.includes('Continue with Google')){
        var panel=b.closest('form')||b.parentElement;
        if(panel&&!panel.querySelector('.pj-or-div')){
          var d=document.createElement('div');d.className='pj-or-div pj-auth-divider';d.textContent='OR continue with email';
          b.after(d);
        }
      }
    });
  }
  fix();setInterval(fix,800);
})();
