const users = [{email:'test@test.com',password:'password123',name:'Test User'}];
let pendingUser=null, currentUser=null, isDark=true;
let userMusics=[], userArts=[], submissionsTab='music';
let musicFileData=null, artFileData=null;
let editItemType=null, editItemId=null;
let audioEl=null, playerInterval=null, currentMusicId=null, userAvatarData=null;

const audioBlobMap = {};

window.addEventListener('load', () => {
  isDark = localStorage.getItem('melodix_theme') !== 'light';
  applyTheme();

  try { const s=localStorage.getItem('melodix_user'); if(s){ currentUser=JSON.parse(s); openDashboard(currentUser); } } catch(e){}
  try { const s=localStorage.getItem('melodix_musics'); if(s) userMusics=JSON.parse(s); } catch(e){}
  try { const s=localStorage.getItem('melodix_arts'); if(s) userArts=JSON.parse(s); } catch(e){}
  try { const s=localStorage.getItem('melodix_avatar'); if(s) userAvatarData=s; } catch(e){}
});

function applyTheme() {
  const html = document.documentElement;
  if (isDark) {
    html.classList.add('dark');
    html.classList.remove('light');
  } else {
    html.classList.remove('dark');
    html.classList.add('light');
  }

  const ai = document.getElementById('themeIcon');
  if (ai) ai.className = isDark ? 'fa-solid fa-moon text-base' : 'fa-solid fa-sun text-base';
  const di = document.getElementById('dashThemeIcon');
  if (di) di.className = isDark ? 'fa-solid fa-moon text-sm' : 'fa-solid fa-sun text-sm';

  updateThemeBtns();
}

function updateThemeBtns() {
  const db = document.getElementById('theme-dark-btn');
  const lb = document.getElementById('theme-light-btn');
  if (!db || !lb) return;
  if (isDark) {
    db.style.cssText = 'flex:1;padding:10px;border-radius:12px;font-size:14px;font-family:Syne,sans-serif;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;background:rgba(239,68,68,.1);color:#ef4444;border:1px solid rgba(239,68,68,.3);';
    lb.style.cssText = 'flex:1;padding:10px;border-radius:12px;font-size:14px;font-family:Syne,sans-serif;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;background:var(--bg-input);color:var(--text-muted);border:1px solid var(--border-color);';
  } else {
    lb.style.cssText = 'flex:1;padding:10px;border-radius:12px;font-size:14px;font-family:Syne,sans-serif;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;background:rgba(239,68,68,.1);color:#ef4444;border:1px solid rgba(239,68,68,.3);';
    db.style.cssText = 'flex:1;padding:10px;border-radius:12px;font-size:14px;font-family:Syne,sans-serif;font-weight:600;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;background:var(--bg-input);color:var(--text-muted);border:1px solid var(--border-color);';
  }
}

function setTheme(t) { isDark = (t === 'dark'); localStorage.setItem('melodix_theme', t); applyTheme(); }
function toggleTheme() { isDark = !isDark; localStorage.setItem('melodix_theme', isDark ? 'dark' : 'light'); applyTheme(); }
function toggleDashTheme() { isDark = !isDark; localStorage.setItem('melodix_theme', isDark ? 'dark' : 'light'); applyTheme(); }

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
  clearErrors();
  window.scrollTo(0, 0);
}
function clearErrors() {
  document.querySelectorAll('[id^="e-"]').forEach(e => e.classList.add('hidden'));
  document.querySelectorAll('[id^="ok-"]').forEach(e => e.classList.add('hidden'));
}
function showErr(id) { const e = document.getElementById(id); if (e) e.classList.remove('hidden'); }
function hideErr(id) { const e = document.getElementById(id); if (e) e.classList.add('hidden'); }

function showToast(msg, type='success') {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  document.getElementById('toast-icon').className = type === 'error' ? 'fa-solid fa-circle-xmark text-red-400' : 'fa-solid fa-circle-check text-green-500';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}
function togglePass(id, btn) {
  const inp = document.getElementById(id);
  const isPass = inp.type === 'password';
  inp.type = isPass ? 'text' : 'password';
  btn.innerHTML = isPass ? '<i class="fa-regular fa-eye-slash"></i>' : '<i class="fa-regular fa-eye"></i>';
}
function setLoading(id, on) { const btn = document.getElementById(id); if (!btn) return; btn.classList.toggle('btn-loading', on); btn.disabled = on; }
function checkStrength(val) {
  const wrap = document.getElementById('strength-wrap');
  if (!val) { wrap.classList.add('hidden'); return; }
  wrap.classList.remove('hidden');
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
  if (/[0-9!@#$%^&*]/.test(val)) score++;
  const colors = ['#2a2a2a', '#ef4444', '#f59e0b', '#22c55e'];
  const labs = ['—', 'Weak', 'Medium', 'Strong'];
  ['s1','s2','s3'].forEach((id,i) => { document.getElementById(id).style.background = i < score ? colors[score] : '#2a2a2a'; });
  document.getElementById('s-label').textContent = 'Password strength: ' + labs[score];
}
function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

function handleSignup() {
  clearErrors();
  const name = document.getElementById('su-name').value.trim();
  const email = document.getElementById('su-email').value.trim();
  const pass = document.getElementById('su-pass').value;
  const terms = document.getElementById('su-terms').checked;
  let ok = true;
  if (!name) { showErr('e-su-name'); ok = false; }
  if (!validEmail(email)) { showErr('e-su-email'); ok = false; }
  if (pass.length < 8) { showErr('e-su-pass'); ok = false; }
  if (!terms) { showErr('e-su-terms'); ok = false; }
  if (!ok) return;
  setLoading('btn-signup', true);
  setTimeout(() => {
    setLoading('btn-signup', false);
    pendingUser = {name, email, password: pass};
    showPage('page-verify');
    showToast('Verification code sent!');
  }, 1400);
}

function handleSignin() {
  clearErrors();
  const email = document.getElementById('si-email').value.trim();
  const pass = document.getElementById('si-pass').value;
  let ok = true;
  if (!validEmail(email)) { showErr('e-si-email'); ok = false; }
  if (!pass) { showErr('e-si-pass'); ok = false; }
  if (!ok) return;
  setLoading('btn-signin', true);
  setTimeout(() => {
    setLoading('btn-signin', false);
    const user = users.find(u => u.email === email);
    if (!user) {
      document.getElementById('si-pass-msg').textContent = 'No account found with this email';
      showErr('e-si-pass');
      showToast('Account not found', 'error');
      return;
    }
    if (user.password !== pass) {
      document.getElementById('si-pass-msg').textContent = 'Incorrect password entered';
      showErr('e-si-pass');
      showToast('Incorrect password!', 'error');
      return;
    }
    showToast('Welcome back, ' + user.name + '!');
    setTimeout(() => { localStorage.setItem('melodix_user', JSON.stringify(user)); openDashboard(user); }, 600);
  }, 1300);
}

function otpMove(inp, idx) {
  inp.value = inp.value.replace(/[^0-9]/g, '');
  document.querySelectorAll('.otp-box').forEach(i => i.classList.remove('err'));
  hideErr('e-otp');
  if (inp.value && idx < 5) document.querySelectorAll('.otp-box')[idx + 1].focus();
}
function otpBack(e, idx) {
  if (e.key === 'Backspace' && !e.target.value && idx > 0) document.querySelectorAll('.otp-box')[idx - 1].focus();
}
function handleVerify() {
  const boxes = document.querySelectorAll('.otp-box');
  const code = Array.from(boxes).map(i => i.value).join('');
  hideErr('e-otp'); hideErr('ok-otp');
  if (code.length < 6) { showErr('e-otp'); boxes.forEach(i => { if (!i.value) i.classList.add('err'); }); return; }
  setLoading('btn-verify', true);
  setTimeout(() => {
    setLoading('btn-verify', false);
    if (code === '123456') {
      showErr('ok-otp');
      if (pendingUser) {
        users.push(pendingUser);
        const user = pendingUser; pendingUser = null;
        showToast('Email verified! Welcome 🎉');
        setTimeout(() => { localStorage.setItem('melodix_user', JSON.stringify(user)); openDashboard(user); }, 1400);
      } else {
        showToast('Verified!');
        setTimeout(() => showPage('page-signin'), 1400);
      }
    } else {
      showErr('e-otp');
      boxes.forEach(i => i.classList.add('err'));
      showToast('Wrong code', 'error');
    }
  }, 1100);
}
function resendCode() {
  document.querySelectorAll('.otp-box').forEach(i => { i.value = ''; i.classList.remove('err'); });
  hideErr('e-otp'); hideErr('ok-otp');
  document.querySelectorAll('.otp-box')[0].focus();
  showToast('New code sent!');
}
function handleForget() {
  clearErrors();
  const email = document.getElementById('fp-email').value.trim();
  if (!validEmail(email)) { showErr('e-fp-email'); return; }
  setLoading('btn-forget', true);
  setTimeout(() => { setLoading('btn-forget', false); showErr('ok-fp-email'); showToast('Reset link sent!'); }, 1200);
}
function handleGoogle() {
  const user = {name:'Google User', email:'google@demo.com'};
  showToast('Google sign-in (demo)');
  setTimeout(() => { localStorage.setItem('melodix_user', JSON.stringify(user)); openDashboard(user); }, 800);
}
function openDashboard(user) {
  currentUser = user;
  document.getElementById('authWrapper').style.display = 'none';
  const dash = document.getElementById('dashboardWrapper');
  dash.style.display = 'block';
  dash.style.animation = 'fadeUp .4s ease both';
  updateUserUI();
  applyTheme();
}

function updateUserUI() {
  if (!currentUser) return;
  const firstName = currentUser.name.split(' ')[0];
  const initials = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  document.getElementById('banner-name').textContent = firstName;
  document.getElementById('banner-username').textContent = currentUser.name;
  document.getElementById('dash-username').textContent = firstName;
  document.getElementById('dd-name').textContent = currentUser.name;
  document.getElementById('dd-email').textContent = currentUser.email || '';
  document.getElementById('profile-display-name').textContent = currentUser.name;
  document.getElementById('profile-display-email').textContent = currentUser.email || '';
  document.getElementById('account-name').textContent = currentUser.name;
  document.getElementById('account-email').textContent = currentUser.email || '';
  document.getElementById('account-musics').textContent = userMusics.length;
  document.getElementById('account-arts').textContent = userArts.length;
  // avatars
  const setAvatar = (el, fallback) => {
    if (!el) return;
    if (userAvatarData) {
      el.innerHTML = `<img src="${userAvatarData}" alt="avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
    } else {
      el.textContent = fallback;
    }
  };
  setAvatar(document.getElementById('dash-avatar'), initials);
  setAvatar(document.getElementById('banner-avatar'), initials);
  const bigAv = document.getElementById('profile-avatar-big');
  if (bigAv) {
    if (userAvatarData) {
      bigAv.innerHTML = `<img src="${userAvatarData}" alt="avatar" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
    } else {
      bigAv.textContent = initials;
    }
  }
}

function handleLogout() {
  if (audioEl) { audioEl.pause(); audioEl = null; }
  clearInterval(playerInterval);
  document.getElementById('playerBar').classList.remove('show');
  localStorage.removeItem('melodix_user'); currentUser = null;
  document.getElementById('dashboardWrapper').style.display = 'none';
  document.getElementById('authWrapper').style.display = '';
  showPage('page-signin');
  showToast('Signed out successfully');
}

function setNav(id) {
  document.querySelectorAll('[id^="nav-"]').forEach(btn => {
    btn.classList.remove('active-nav');
    btn.style.color = '#6b6b6b';
  });
  const btn = document.getElementById('nav-' + id);
  if (btn) { btn.classList.add('active-nav'); btn.style.color = ''; }

  document.querySelectorAll('.mob-nav-item').forEach(b => b.classList.remove('active-mob'));
  const mb = document.getElementById('mob-nav-' + id);
  if (mb) mb.classList.add('active-mob');

  document.getElementById('current-page-label').textContent = id;
  ['home','submissions','upload','submit','account'].forEach(s => {
    const el = document.getElementById('section-' + s);
    if (el) el.classList.toggle('hidden', s !== id);
  });
  if (id === 'submissions') renderSubmissionsPage();
  if (id === 'account') {
    document.getElementById('edit-name').value = currentUser ? currentUser.name : '';
    document.getElementById('edit-email').value = currentUser ? currentUser.email : '';
    updateUserUI();
  }
}

function openMobileSidebar() {
  document.getElementById('mobileSidebarPanel').classList.add('open');
}
function closeMobileSidebar(e) {
  if (e && e.target === document.getElementById('mobileSidebarPanel')) {
    document.getElementById('mobileSidebarPanel').classList.remove('open');
  }
}
function closeMobileSidebarDirect() {
  document.getElementById('mobileSidebarPanel').classList.remove('open');
}

function toggleProfileDropdown() { document.getElementById('profileDropdown').classList.toggle('open'); }
document.addEventListener('click', function(e) {
  const dd = document.getElementById('profileDropdown');
  if (dd && !dd.contains(e.target) && !e.target.closest('[onclick="toggleProfileDropdown()"]')) dd.classList.remove('open');
});

function toggleProfileEdit() {
  const form = document.getElementById('profile-edit-form');
  form.style.display = form.style.display === 'none' ? 'block' : 'none';
  if (form.style.display === 'block') {
    document.getElementById('edit-name').value = currentUser ? currentUser.name : '';
    document.getElementById('edit-email').value = currentUser ? currentUser.email : '';
  }
}
function saveProfile() {
  const name = document.getElementById('edit-name').value.trim();
  const email = document.getElementById('edit-email').value.trim();
  if (!name) { showToast('Name is required', 'error'); return; }
  if (!validEmail(email)) { showToast('Valid email required', 'error'); return; }
  currentUser.name = name; currentUser.email = email;
  localStorage.setItem('melodix_user', JSON.stringify(currentUser));
  document.getElementById('profile-edit-form').style.display = 'none';
  updateUserUI(); showToast('Profile updated!');
}
function handleAvatarChange(input) {
  const file = input.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = e => {
    userAvatarData = e.target.result;
    try { localStorage.setItem('melodix_avatar', userAvatarData); } catch(ex) {}
    updateUserUI(); showToast('Avatar updated!');
  };
  r.readAsDataURL(file);
}

function handleMusicFileSelect(input) {
  const file = input.files[0]; if (!file) return;
  musicFileData = file;
  showMusicFileChosen(file.name);
}
function handleMusicDrop(e) {
  e.preventDefault();
  document.getElementById('music-drop-zone').classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('audio/')) { musicFileData = file; showMusicFileChosen(file.name); }
  else showToast('Please drop an audio file', 'error');
}
function showMusicFileChosen(name) {
  document.getElementById('music-drop-icon').style.display = 'none';
  document.getElementById('music-file-chosen').style.display = 'flex';
  document.getElementById('music-filename').textContent = name.length > 28 ? name.substring(0,25)+'...' : name;
}
function clearMusicFile() {
  musicFileData = null;
  document.getElementById('music-file-input').value = '';
  document.getElementById('music-file-chosen').style.display = 'none';
  document.getElementById('music-drop-icon').style.display = 'flex';
}

function handleArtFileSelect(input) {
  const file = input.files[0]; if (!file) return;
  artFileData = file;
  const r = new FileReader();
  r.onload = e => showArtFileChosen(file.name, e.target.result);
  r.readAsDataURL(file);
}
function handleArtDrop(e) {
  e.preventDefault();
  document.getElementById('art-drop-zone').classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) {
    artFileData = file;
    const r = new FileReader(); r.onload = ev => showArtFileChosen(file.name, ev.target.result); r.readAsDataURL(file);
  } else showToast('Please drop an image file', 'error');
}
function showArtFileChosen(name, src) {
  document.getElementById('art-drop-icon').style.display = 'none';
  document.getElementById('art-file-chosen').style.display = 'flex';
  document.getElementById('art-preview').src = src;
  document.getElementById('art-filename').textContent = name.length > 28 ? name.substring(0,25)+'...' : name;
}
function clearArtFile() {
  artFileData = null;
  document.getElementById('art-file-input').value = '';
  document.getElementById('art-file-chosen').style.display = 'none';
  document.getElementById('art-drop-icon').style.display = 'flex';
}

function handleMusicSubmit() {
  const title = document.getElementById('mu-title').value.trim();
  const artist = document.getElementById('mu-artist').value.trim();
  const genre = document.getElementById('mu-genre').value;
  const terms = document.getElementById('mu-terms').checked;
  if (!musicFileData) { showToast('Please upload a music file', 'error'); return; }
  if (!title) { showToast('Song title is required', 'error'); return; }
  if (!artist) { showToast('Artist name is required', 'error'); return; }
  if (!genre) { showToast('Please select a genre', 'error'); return; }
  if (!terms) { showToast('Please agree to the terms', 'error'); return; }
  setLoading('btn-music-submit', true);
  const blobURL = URL.createObjectURL(musicFileData);
  setTimeout(() => {
    setLoading('btn-music-submit', false);
    const id = Date.now();
    const item = { id, title, artist, genre, cover: 'https://picsum.photos/seed/mu'+id+'/200/200' };
    audioBlobMap[id] = blobURL;
    userMusics.push(item);
    saveMusics();
    showToast('Music submitted! 🎵');
    ['mu-title','mu-artist','mu-album','mu-desc','mu-ig','mu-tw','mu-sp','mu-yt'].forEach(fid => { const el=document.getElementById(fid); if(el) el.value=''; });
    document.getElementById('mu-genre').value='';
    document.getElementById('mu-mood').value='';
    document.getElementById('mu-terms').checked=false;
    clearMusicFile();
    setTimeout(() => setNav('submissions'), 800);
  }, 1500);
}

function handleArtSubmit() {
  const title = document.getElementById('art-title').value.trim();
  const artist = document.getElementById('art-artist').value.trim();
  const terms = document.getElementById('art-terms').checked;
  if (!artFileData) { showToast('Please upload an image', 'error'); return; }
  if (!title) { showToast('Art title is required', 'error'); return; }
  if (!artist) { showToast('Artist name is required', 'error'); return; }
  if (!terms) { showToast('Please agree to the terms', 'error'); return; }
  setLoading('btn-art-submit', true);
  const r = new FileReader();
  r.onload = ev => {
    setTimeout(() => {
      setLoading('btn-art-submit', false);
      const item = { id: Date.now(), title, artist, cover: ev.target.result };
      userArts.push(item);
      saveArts();
      showToast('Art submitted! ');
      ['art-title','art-artist','art-desc','art-ig','art-tw'].forEach(fid => { const el=document.getElementById(fid); if(el) el.value=''; });
      document.getElementById('art-cat').value='';
      document.getElementById('art-terms').checked=false;
      clearArtFile();
      setTimeout(() => setNav('submissions'), 800);
    }, 1500);
  };
  r.readAsDataURL(artFileData);
}

function saveMusics() {
  try { localStorage.setItem('melodix_musics', JSON.stringify(userMusics)); } catch(e) {}
}
function saveArts() {
  try {
    const toSave = userArts.map(a => ({...a, cover: a.cover && a.cover.length > 500 ? 'https://picsum.photos/seed/art'+a.id+'/200/200' : a.cover}));
    localStorage.setItem('melodix_arts', JSON.stringify(toSave));
  } catch(e) {}
}

function playMusic(id) {
  const track = userMusics.find(m => m.id === id);
  if (!track) return;

  const blobURL = audioBlobMap[id];
  if (!blobURL) {
    showToast('Audio not available — please re-submit the file', 'error');
    return;
  }

  if (audioEl) { audioEl.pause(); clearInterval(playerInterval); }
  audioEl = new Audio(blobURL);
  currentMusicId = id;

  document.getElementById('player-title').textContent = track.title;
  document.getElementById('player-artist').textContent = track.artist;
  const coverEl = document.getElementById('player-cover');
  coverEl.src = track.cover || '';
  coverEl.onerror = () => { coverEl.style.display = 'none'; };

  document.getElementById('playerBar').classList.add('show');
  document.getElementById('player-progress').style.width = '0%';
  document.getElementById('player-current').textContent = '0:00';

  audioEl.play().catch(() => showToast('Cannot play audio', 'error'));
  document.getElementById('play-icon').className = 'fa-solid fa-pause text-white text-sm';

  audioEl.addEventListener('loadedmetadata', () => {
    document.getElementById('player-duration').textContent = formatTime(audioEl.duration);
  });
  audioEl.addEventListener('ended', () => {
    document.getElementById('play-icon').className = 'fa-solid fa-play text-white text-sm';
    clearInterval(playerInterval);
    updateGridPlayBtns(-1);
  });

  clearInterval(playerInterval);
  playerInterval = setInterval(() => {
    if (!audioEl || audioEl.paused) return;
    const pct = (audioEl.currentTime / audioEl.duration) * 100 || 0;
    document.getElementById('player-progress').style.width = pct + '%';
    document.getElementById('player-current').textContent = formatTime(audioEl.currentTime);
  }, 300);

  updateGridPlayBtns(id);
}

function updateGridPlayBtns(activeId) {
  document.querySelectorAll('[data-music-id]').forEach(btn => {
    const id = parseInt(btn.dataset.musicId);
    btn.innerHTML = (id === activeId && audioEl && !audioEl.paused)
      ? '<i class="fa-solid fa-pause text-white" style="font-size:13px;"></i>'
      : '<i class="fa-solid fa-play text-white" style="font-size:13px;margin-left:2px;"></i>';
  });
}

function togglePlay() {
  if (!audioEl) return;
  if (audioEl.paused) {
    audioEl.play();
    document.getElementById('play-icon').className = 'fa-solid fa-pause text-white text-sm';
    updateGridPlayBtns(currentMusicId);
  } else {
    audioEl.pause();
    document.getElementById('play-icon').className = 'fa-solid fa-play text-white text-sm';
    updateGridPlayBtns(-1);
  }
}
function seekForward() { if (audioEl) audioEl.currentTime = Math.min(audioEl.duration, audioEl.currentTime + 10); }
function seekBackward() { if (audioEl) audioEl.currentTime = Math.max(0, audioEl.currentTime - 10); }
function seekTo(e, bar) {
  if (!audioEl || !audioEl.duration) return;
  const rect = bar.getBoundingClientRect();
  const pct = (e.clientX - rect.left) / rect.width;
  audioEl.currentTime = pct * audioEl.duration;
}
function closePlayer() {
  if (audioEl) { audioEl.pause(); audioEl = null; }
  clearInterval(playerInterval); currentMusicId = null;
  document.getElementById('playerBar').classList.remove('show');
  document.getElementById('play-icon').className = 'fa-solid fa-play text-white text-sm';
  updateGridPlayBtns(-1);
}
function formatTime(s) {
  if (isNaN(s)) return '0:00';
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return m + ':' + (sec < 10 ? '0' : '') + sec;
}
function openEditModal(type, id) {
  editItemType = type; editItemId = id;
  const item = type === 'music' ? userMusics.find(m => m.id === id) : userArts.find(a => a.id === id);
  if (!item) return;
  document.getElementById('edit-modal-title').textContent = 'Edit ' + (type === 'music' ? 'Music' : 'Artwork');
  document.getElementById('edit-item-title').value = item.title;
  document.getElementById('edit-item-artist').value = item.artist;
  document.getElementById('editModal').style.setProperty('display', 'flex', 'important');
}
function closeEditModal() {
  editItemType = null; editItemId = null;
  document.getElementById('editModal').style.setProperty('display', 'none', 'important');
}
function saveEditModal() {
  const title = document.getElementById('edit-item-title').value.trim();
  const artist = document.getElementById('edit-item-artist').value.trim();
  if (!title || !artist) { showToast('Title and artist required', 'error'); return; }
  if (editItemType === 'music') { const m = userMusics.find(x => x.id === editItemId); if (m) { m.title = title; m.artist = artist; } saveMusics(); }
  else { const a = userArts.find(x => x.id === editItemId); if (a) { a.title = title; a.artist = artist; } saveArts(); }
  closeEditModal(); renderSubmissionsPage(); showToast('Updated!');
}
function deleteItem(type, id) {
  if (!confirm('Are you sure you want to delete this?')) return;
  if (type === 'music') {
    if (currentMusicId === id) closePlayer();
    if (audioBlobMap[id]) { URL.revokeObjectURL(audioBlobMap[id]); delete audioBlobMap[id]; }
    userMusics = userMusics.filter(m => m.id !== id); saveMusics();
  } else {
    userArts = userArts.filter(a => a.id !== id); saveArts();
  }
  renderSubmissionsPage(); updateAccountCounts(); showToast('Deleted');
}
function updateAccountCounts() {
  const am = document.getElementById('account-musics'), aa = document.getElementById('account-arts');
  if (am) am.textContent = userMusics.length;
  if (aa) aa.textContent = userArts.length;
}
function renderSubmissionsPage() {
  const container = document.getElementById('submissions-content'); if (!container) return;
  updateAccountCounts();
  const C='var(--card-bg)', B='var(--border-color)', T='var(--text-main)';

  function emptyState(icon, msg, navId, btnLabel) {
    return `<div style="display:flex;flex-direction:column;align-items:center;padding:60px 20px;text-align:center;">
      <div style="opacity:.18;color:${T};margin-bottom:14px;">${icon}</div>
      <p style="font-family:'Syne',sans-serif;font-weight:600;font-size:14px;color:${T};margin:0 0 5px;">${msg}</p>
      <p style="font-size:12px;color:#6b6b6b;margin:0 0 16px;">Nothing submitted yet</p>
      <button onclick="setNav('${navId}')" style="padding:8px 20px;border-radius:10px;background:#ef4444;color:#fff;border:none;font-family:'Syne',sans-serif;font-weight:600;font-size:13px;cursor:pointer;">${btnLabel}</button>
    </div>`;
  }

  function musicGrid(items) {
    return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:14px;padding:4px 0 16px;">`
      + items.map(m => {
        const hasAudio = !!audioBlobMap[m.id];
        return `
        <div style="background:${C};border:1px solid ${B};border-radius:14px;overflow:hidden;">
          <div style="position:relative;aspect-ratio:1;overflow:hidden;cursor:pointer;" onclick="playMusic(${m.id})">
            <img src="${m.cover||'https://picsum.photos/seed/'+m.id+'/200/200'}" alt="${m.title}" style="width:100%;height:100%;object-fit:cover;" loading="lazy">
            <div style="position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;">
              <button data-music-id="${m.id}" onclick="event.stopPropagation();playMusic(${m.id})" style="width:36px;height:36px;border-radius:50%;background:${hasAudio?'#ef4444':'rgba(100,100,100,.6)'};display:flex;align-items:center;justify-content:center;border:none;cursor:pointer;padding:0;flex-shrink:0;">
                <i class="fa-solid fa-play text-white" style="font-size:13px;margin-left:2px;"></i>
              </button>
              ${!hasAudio?`<span style="font-size:9px;color:rgba(255,255,255,.6);background:rgba(0,0,0,.5);padding:2px 6px;border-radius:4px;">session only</span>`:''}
            </div>
          </div>
          <div style="padding:9px 11px;">
            <p style="font-family:'Syne',sans-serif;font-weight:600;font-size:12px;color:${T};margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.title}</p>
            <p style="font-size:11px;color:#6b6b6b;margin:3px 0 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.artist}</p>
            <div style="display:flex;gap:6px;">
              <button onclick="openEditModal('music',${m.id})" style="flex:1;padding:4px;border-radius:7px;background:rgba(239,68,68,.1);color:#ef4444;border:none;cursor:pointer;font-size:11px;">
                <i class="fa-solid fa-pen-to-square" style="font-size:10px;"></i>
              </button>
              <button onclick="deleteItem('music',${m.id})" style="flex:1;padding:4px;border-radius:7px;background:rgba(239,68,68,.08);color:#ef4444;border:none;cursor:pointer;font-size:11px;">
                <i class="fa-solid fa-trash" style="font-size:10px;"></i>
              </button>
            </div>
          </div>
        </div>`;
      }).join('') + `</div>`;
  }

  function artGrid(items) {
    return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:14px;padding:4px 0 16px;">`
      + items.map(a => `
        <div style="background:${C};border:1px solid ${B};border-radius:14px;overflow:hidden;">
          <div style="position:relative;aspect-ratio:1;overflow:hidden;">
            <img src="${a.cover}" alt="${a.title}" style="width:100%;height:100%;object-fit:cover;" loading="lazy">
          </div>
          <div style="padding:9px 11px;">
            <p style="font-family:'Syne',sans-serif;font-weight:600;font-size:12px;color:${T};margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${a.title}</p>
            <p style="font-size:11px;color:#6b6b6b;margin:3px 0 6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${a.artist}</p>
            <div style="display:flex;gap:6px;">
              <button onclick="openEditModal('art',${a.id})" style="flex:1;padding:4px;border-radius:7px;background:rgba(239,68,68,.1);color:#ef4444;border:none;cursor:pointer;font-size:11px;">
                <i class="fa-solid fa-pen-to-square" style="font-size:10px;"></i>
              </button>
              <button onclick="deleteItem('art',${a.id})" style="flex:1;padding:4px;border-radius:7px;background:rgba(239,68,68,.08);color:#ef4444;border:none;cursor:pointer;font-size:11px;">
                <i class="fa-solid fa-trash" style="font-size:10px;"></i>
              </button>
            </div>
          </div>
        </div>`).join('') + `</div>`;
  }

  const musicIcon = `<svg width="68" height="68" viewBox="0 0 96 96" fill="none"><rect x="8" y="20" width="52" height="60" rx="6" stroke="currentColor" stroke-width="2.5"/><path d="M28 44C28 44 32 38 40 38C48 38 52 44 52 44" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><circle cx="28" cy="54" r="6" stroke="currentColor" stroke-width="2"/><circle cx="52" cy="54" r="6" stroke="currentColor" stroke-width="2"/><line x1="34" y1="54" x2="46" y2="54" stroke="currentColor" stroke-width="2"/></svg>`;
  const artIcon = `<svg width="68" height="68" viewBox="0 0 96 96" fill="none"><rect x="10" y="10" width="76" height="76" rx="8" stroke="currentColor" stroke-width="2.5"/><circle cx="30" cy="30" r="8" stroke="currentColor" stroke-width="2"/><path d="M10 62L30 42L46 58L62 40L86 62" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const mc = userMusics.length === 0 ? emptyState(musicIcon, 'No music submitted yet', 'upload', '<i class="fa-solid fa-music" style="margin-right:5px"></i>Submit Music') : musicGrid(userMusics);
  const ac = userArts.length === 0 ? emptyState(artIcon, 'No art submitted yet', 'submit', '<i class="fa-regular fa-image" style="margin-right:5px"></i>Submit Art') : artGrid(userArts);

  const tabStyle = (active) => active
    ? 'display:flex;align-items:center;gap:7px;padding:9px 18px;font-size:13px;font-weight:500;cursor:pointer;background:none;border:none;border-bottom:2px solid #ef4444;color:#ef4444;margin-bottom:-1px;font-family:DM Sans,sans-serif;'
    : 'display:flex;align-items:center;gap:7px;padding:9px 18px;font-size:13px;font-weight:500;cursor:pointer;background:none;border:none;border-bottom:2px solid transparent;color:#6b6b6b;margin-bottom:-1px;font-family:DM Sans,sans-serif;';

  container.innerHTML = `
    <h3 style="font-family:'Syne',sans-serif;font-weight:600;font-size:15px;margin:0 0 16px;color:${T};">My Submissions</h3>
    <div style="display:flex;border-bottom:1px solid var(--border-color);margin-bottom:16px;">
      <button id="stab-music" onclick="switchSubmissionsTab('music')" style="${tabStyle(submissionsTab==='music')}">
        <i class="fa-solid fa-music" style="font-size:11px;"></i> Music
        ${userMusics.length>0?`<span style="font-size:10px;padding:1px 7px;border-radius:20px;font-weight:700;background:rgba(239,68,68,.15);color:#ef4444;">${userMusics.length}</span>`:''}
      </button>
      <button id="stab-arts" onclick="switchSubmissionsTab('arts')" style="${tabStyle(submissionsTab==='arts')}">
        <i class="fa-regular fa-image" style="font-size:11px;"></i> Art
        ${userArts.length>0?`<span style="font-size:10px;padding:1px 7px;border-radius:20px;font-weight:700;background:rgba(239,68,68,.15);color:#ef4444;">${userArts.length}</span>`:''}
      </button>
    </div>
    <div style="display:${submissionsTab==='music'?'block':'none'}">${mc}</div>
    <div style="display:${submissionsTab==='arts'?'block':'none'}">${ac}</div>
  `;
  if (currentMusicId && audioEl && !audioEl.paused) {
    const btn = document.querySelector(`[data-music-id="${currentMusicId}"]`);
    if (btn) btn.innerHTML = '<i class="fa-solid fa-pause text-white" style="font-size:13px;"></i>';
  }
}


function switchSubmissionsTab(tab) { submissionsTab = tab; renderSubmissionsPage(); }