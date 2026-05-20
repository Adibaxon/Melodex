  const users = [{ email:'test@test.com', password:'password123', name:'Test User' }];
  let pendingUser = null;

  function toggleTheme() {
    const b = document.body;
    const isDark = b.classList.contains('dark') || !b.classList.contains('light');
    b.classList.toggle('dark', !isDark);
    b.classList.toggle('light', isDark);
    if (isDark) {
      b.style.background = '#f4f6f9';
      b.style.color = '#0d0d0d';
    } else {
      b.style.background = '#0d0d0d';
      b.style.color = '#f0f0f0';
    }
    document.getElementById('themeIcon').className = isDark ? 'fa-solid fa-moon text-base' : 'fa-solid fa-sun text-base';
  }

  function showPage(id) {
    document.querySelectorAll('.page').forEach(p => { p.classList.remove('active'); });
    const el = document.getElementById(id);
    el.classList.add('active');
    clearErrors();
    window.scrollTo(0,0);
  }

  function clearErrors() {
    document.querySelectorAll('[id^="e-"]').forEach(e => e.classList.add('hidden'));
    document.querySelectorAll('[id^="ok-"]').forEach(e => e.classList.add('hidden'));
  }
  function showErr(id) { const e=document.getElementById(id); if(e) e.classList.remove('hidden'); }
  function hideErr(id) { const e=document.getElementById(id); if(e) e.classList.add('hidden'); }

  
  function showToast(msg, type='success') {
    const t = document.getElementById('toast');
    const icon = document.getElementById('toast-icon');
    document.getElementById('toast-msg').textContent = msg;
    icon.className = type==='error'
      ? 'fa-solid fa-circle-xmark text-red-400'
      : 'fa-solid fa-circle-check text-green-500';
    t.classList.add('show');
    setTimeout(()=>t.classList.remove('show'), 3000);
  }

  function togglePass(id, btn) {
    const inp = document.getElementById(id);
    const isPass = inp.type === 'password';
    inp.type = isPass ? 'text' : 'password';
    btn.innerHTML = isPass
      ? '<i class="fa-regular fa-eye-slash"></i>'
      : '<i class="fa-regular fa-eye"></i>';
  }

  function setLoading(id, on) {
    const btn = document.getElementById(id);
    btn.classList.toggle('btn-loading', on);
    btn.disabled = on;
  }
  function checkStrength(val) {
    const wrap = document.getElementById('strength-wrap');
    if (!val) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
    if (/[0-9!@#$%^&*]/.test(val)) score++;
    const colors = ['#2a2a2a','#ef4444','#f59e0b','#22c55e'];
    const labs = ['—','Weak','Medium','Strong'];
    ['s1','s2','s3'].forEach((id,i) => {
      document.getElementById(id).style.background = i < score ? colors[score] : '#2a2a2a';
    });
    document.getElementById('s-label').textContent = 'Password strength: ' + labs[score];
  }

  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }


  function handleSignup() {
    clearErrors();
    const name  = document.getElementById('su-name').value.trim();
    const email = document.getElementById('su-email').value.trim();
    const pass  = document.getElementById('su-pass').value;
    const terms = document.getElementById('su-terms').checked;
    let ok = true;
    if (!name)               { showErr('e-su-name');  ok=false; }
    if (!validEmail(email))  { showErr('e-su-email'); ok=false; }
    if (pass.length < 8)     { showErr('e-su-pass');  ok=false; }
    if (!terms)              { showErr('e-su-terms'); ok=false; }
    if (!ok) return;
    setLoading('btn-signup', true);
    setTimeout(() => {
      setLoading('btn-signup', false);
      pendingUser = { name, email, password: pass };
      showPage('page-verify');
      showToast('Verification code sent!');
    }, 1400);
  }

  function handleSignin() {
    clearErrors();
    const email = document.getElementById('si-email').value.trim();
    const pass  = document.getElementById('si-pass').value;
    let ok = true;
    if (!validEmail(email)) { showErr('e-si-email'); ok=false; }
    if (!pass)              { showErr('e-si-pass');  ok=false; }
    if (!ok) return;
    setLoading('btn-signin', true);
    setTimeout(() => {
      setLoading('btn-signin', false);
      const user = users.find(u => u.email===email);
      if (!user) {
        document.getElementById('si-pass-msg').textContent = 'No account found with this email';
        showErr('e-si-pass'); showToast('Account not found','error'); return;
      }
      if (user.password !== pass) {
        document.getElementById('si-pass-msg').textContent = 'Incorrect password entered';
        showErr('e-si-pass'); showToast('Incorrect password!','error'); return;
      }
      showToast('Welcome back, ' + user.name + '!');
      setTimeout(() => showPage('page-verify'), 600);
    }, 1300);
  }

  const DEMO_OTP = '123456';
  function otpMove(inp, idx) {
    inp.value = inp.value.replace(/[^0-9]/g,'');
    document.querySelectorAll('.otp-box').forEach(i=>i.classList.remove('err'));
    hideErr('e-otp');
    if (inp.value && idx < 5) document.querySelectorAll('.otp-box')[idx+1].focus();
  }
  function otpBack(e, idx) {
    if (e.key==='Backspace' && !e.target.value && idx>0)
      document.querySelectorAll('.otp-box')[idx-1].focus();
  }
  function handleVerify() {
    const boxes = document.querySelectorAll('.otp-box');
    const code = Array.from(boxes).map(i=>i.value).join('');
    hideErr('e-otp'); hideErr('ok-otp');
    if (code.length < 6) {
      showErr('e-otp');
      boxes.forEach(i=>{ if(!i.value) i.classList.add('err'); }); return;
    }
    setLoading('btn-verify', true);
    setTimeout(() => {
      setLoading('btn-verify', false);
      if (code === DEMO_OTP) {
        showErr('ok-otp');
        if (pendingUser) { users.push(pendingUser); pendingUser=null; }
        showToast('Email verified! Welcome 🎉');
        setTimeout(()=>showPage('page-signin'), 1400);
      } else {
        showErr('e-otp');
        boxes.forEach(i=>i.classList.add('err'));
        showToast('Wrong code','error');
      }
    }, 1100);
  }
  function resendCode() {
    document.querySelectorAll('.otp-box').forEach(i=>{ i.value=''; i.classList.remove('err'); });
    hideErr('e-otp'); hideErr('ok-otp');
    document.querySelectorAll('.otp-box')[0].focus();
    showToast('New code sent!');
  }

  function handleForget() {
    clearErrors();
    const email = document.getElementById('fp-email').value.trim();
    if (!validEmail(email)) { showErr('e-fp-email'); return; }
    setLoading('btn-forget', true);
    setTimeout(() => {
      setLoading('btn-forget', false);
      showErr('ok-fp-email');
      showToast('Reset link sent!');
      setTimeout(()=>showPage('page-reset'), 1500);
    }, 1200);
  }

  function handleReset() {
    clearErrors();
    const pass = document.getElementById('rp-pass').value;
    const conf = document.getElementById('rp-conf').value;
    let ok = true;
    if (pass.length < 8) { showErr('e-rp-pass'); ok=false; }
    if (!conf) {
      document.getElementById('rp-conf-msg').textContent='Please confirm your password';
      showErr('e-rp-conf'); ok=false;
    } else if (pass !== conf) {
      document.getElementById('rp-conf-msg').textContent='Passwords do not match';
      showErr('e-rp-conf'); ok=false;
    }
    if (!ok) return;
    setLoading('btn-reset', true);
    setTimeout(() => {
      setLoading('btn-reset', false);
      showToast('Password updated successfully!');
      setTimeout(()=>showPage('page-signin'), 1100);
    }, 1200);
  }

  function handleGoogle() { showToast('Google sign-in (demo)'); }
