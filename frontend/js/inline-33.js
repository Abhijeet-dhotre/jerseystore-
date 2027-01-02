
(function(){
  // OTP code verification: after signup, ask 6-digit code from email
  function showOtp(email){
    var modal=document.getElementById('pjAuthModal');
    if(!modal||document.getElementById('pjOtpBox'))return;
    var box=document.createElement('div');box.id='pjOtpBox';
    box.style.cssText='margin-top:16px;padding:16px;border:1.5px solid #e3e3e3;border-radius:14px;background:#fff;font-family:var(--font-sans)';
    box.innerHTML='<div style="font-weight:800;margin-bottom:6px">Enter verification code</div><div style="font-size:13px;color:#666;margin-bottom:12px">We sent a 6-digit code to '+email+'</div><input id="pjOtpInput" inputmode="numeric" maxlength="6" placeholder="123456" style="width:100%;padding:13px;border:1.5px solid #ddd;border-radius:12px;font-size:20px;letter-spacing:8px;text-align:center;box-sizing:border-box"><button id="pjOtpVerify" style="width:100%;margin-top:12px;padding:13px;border:none;border-radius:12px;background:#111;color:#fff;font-weight:800;cursor:pointer">Verify Code</button><div id="pjOtpMsg" style="font-size:13px;margin-top:10px"></div>';
    var form=modal.querySelector('form');
    (form||modal).appendChild(box);
    document.getElementById('pjOtpVerify').onclick=async function(){
      var code=document.getElementById('pjOtpInput').value.trim();
      var msg=document.getElementById('pjOtpMsg');
      var sb=window.PereiraAuth&&window.PereiraAuth.supabase;
      if(!sb){msg.textContent='Please wait, loading...';return;}
      msg.textContent='Verifying...';
      var r=await sb.auth.verifyOtp({email:email,token:code,type:'signup'});
      if(r.error){var r2=await sb.auth.verifyOtp({email:email,token:code,type:'email'});r=r2;}
      if(r.error){msg.style.color='#c00';msg.textContent=r.error.message;}
      else{msg.style.color='#0a7d2c';msg.textContent='Verified! You are signed in.';setTimeout(function(){location.reload();},1200);}
    };
  }
  window.__pjShowOtp=showOtp;
  // watch signup success message
  setInterval(function(){
    var msg=document.getElementById('pjLoginMsg');
    var emailEl=document.querySelector('#pjAuthModal input[type="email"]');
    if(msg&&/verification|check your email|account created/i.test(msg.textContent)&&emailEl&&emailEl.value){
      showOtp(emailEl.value.trim());
    }
  },1000);
})();
