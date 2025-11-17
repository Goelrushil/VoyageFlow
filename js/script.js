/* script.js — unified, fixed, themeable, animated
   - Controls theme, brightness, blur, accent, fonts, animations
   - Handles pages, form validation, calculator, summary, modal
*/

document.addEventListener('DOMContentLoaded', () => {
  // DOM refs
  const appRoot = document.getElementById('appRoot');
  const pages = [...document.querySelectorAll('.page')];
  const tabs = [...document.querySelectorAll('.tab')];
  const nextButtons = [...document.querySelectorAll('[data-next]')];

  // settings UI
  const openSettings = document.getElementById('openSettings');
  const closeSettings = document.getElementById('closeSettings');
  const settingsPanel = document.getElementById('settingsPanel');
  const themeSelect = document.getElementById('themeSelect');
  const brightness = document.getElementById('brightness');
  const blur = document.getElementById('blur');
  const accentColor = document.getElementById('accentColor');
  const fontSelect = document.getElementById('fontSelect');
  const animToggle = document.getElementById('animToggle');
  const brightnessLabel = document.getElementById('brightnessLabel');
  const currentThemeLabel = document.getElementById('currentThemeLabel');
  const saveTheme = document.getElementById('saveTheme');
  const resetTheme = document.getElementById('resetTheme');

  // forms and UI
  const regForm = document.getElementById('regForm');
  const calcForm = document.getElementById('calcForm');
  const totalAmount = document.getElementById('totalAmount');
  const resetCalc = document.getElementById('resetCalc');
  const confirmCalc = document.getElementById('confirmCalc');
  const summaryContent = document.getElementById('summaryContent');
  const startOver = document.getElementById('startOver');
  const downloadBtn = document.getElementById('download');

  // modal
  const modalOverlay = document.getElementById('modalOverlay');
  const modalTitle = document.getElementById('modalTitle');
  const modalMessage = document.getElementById('modalMessage');
  const modalOk = document.getElementById('modalOk');
  const modalClose = document.getElementById('modalClose');

  // year
  document.getElementById('year').textContent = new Date().getFullYear();

  // storage key & defaults
  const STORAGE_KEY = 'voyageflow:prefs';
  const defaults = {
    theme: 'sunset',
    brightness: 100,
    blur: 8,
    accent: '#ffb570',
    accent2: '#ff7a8a',
    font: 'system',
    animations: true
  };

  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  const prefs = Object.assign({}, defaults, saved || {});

  // helper: shade color
  function shadeColor(hex, percent) {
    if (!hex) return hex;
    let c = hex.replace('#','');
    if (c.length === 3) c = c.split('').map(s=>s+s).join('');
    let num = parseInt(c,16);
    let r = (num >> 16) + percent;
    let g = ((num >> 8) & 0x00FF) + percent;
    let b = (num & 0x0000FF) + percent;
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    return '#' + ((1<<24) + (r<<16) + (g<<8) + b).toString(16).slice(1);
  }

  // apply prefs to UI/CSS
  function applyPrefs() {
    // theme class
    appRoot.setAttribute('data-theme', prefs.theme);

    // brightness
    document.documentElement.style.setProperty('--app-bright', (prefs.brightness/100).toString());
    document.documentElement.style.setProperty('--app-brightness', (prefs.brightness/100).toString());
    brightnessLabel.textContent = prefs.brightness + '%';

    // blur and card blur var
    document.documentElement.style.setProperty('--app-card-blur', prefs.blur + 'px');

    // accent colors
    document.documentElement.style.setProperty('--app-accent', prefs.accent);
    document.documentElement.style.setProperty('--app-accent-2', prefs.accent2 || shadeColor(prefs.accent, -12));

    // font
    let fontVar = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial';
    if (prefs.font === 'rounded') fontVar = 'Inter, "Segoe UI", system-ui, -apple-system';
    if (prefs.font === 'serif') fontVar = 'Georgia, "Times New Roman", Times, serif';
    document.documentElement.style.setProperty('--app-font-family', fontVar);
    document.documentElement.style.setProperty('--app-font', fontVar);

    // animations toggle
    if (prefs.animations) document.documentElement.classList.remove('reduce-animations');
    else document.documentElement.classList.add('reduce-animations');

    // update visible label
    currentThemeLabel.textContent = themeLabel(prefs.theme);
  }

  function themeLabel(key){
    return {
      sunset: 'Sunset Gold',
      ocean: 'Oceanic Neon',
      mint: 'Mint Breeze',
      royal: 'Royal Blue',
      darkcyber: 'Dark Cyber'
    }[key] || key;
  }

  // initialize settings UI values
  function syncUI(){
    themeSelect.value = prefs.theme;
    brightness.value = prefs.brightness;
    blur.value = prefs.blur;
    accentColor.value = prefs.accent;
    fontSelect.value = prefs.font;
    animToggle.checked = !!prefs.animations;
    brightnessLabel.textContent = prefs.brightness + '%';
  }

  // initial apply
  syncUI();
  applyPrefs();

  // === Settings interactions ===
  openSettings.addEventListener('click', ()=> settingsPanel.classList.add('open'));
  closeSettings.addEventListener('click', ()=> {
    settingsPanel.classList.remove('open');
    // auto-save when closing
    persistPrefs();
  });

  themeSelect.addEventListener('change', (e)=> { prefs.theme = e.target.value; applyPrefs(); });
  brightness.addEventListener('input', (e)=> { prefs.brightness = Number(e.target.value); applyPrefs(); });
  blur.addEventListener('input', (e)=> { prefs.blur = Number(e.target.value); applyPrefs(); });
  accentColor.addEventListener('input', (e)=> { prefs.accent = e.target.value; prefs.accent2 = shadeColor(prefs.accent, -18); applyPrefs(); });
  fontSelect.addEventListener('change', (e)=> { prefs.font = e.target.value; applyPrefs(); });
  animToggle.addEventListener('change', (e)=> { prefs.animations = e.target.checked; applyPrefs(); });

  saveTheme.addEventListener('click', ()=> { persistPrefs(); showModal('Saved','Appearance saved to your browser.'); settingsPanel.classList.remove('open'); });
  resetTheme.addEventListener('click', ()=> { Object.assign(prefs, defaults); syncUI(); applyPrefs(); persistPrefs(); showModal('Reset','Defaults restored.'); });

  function persistPrefs(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); }

  // === Page navigation & blog tabs ===
  function showPage(id){
    pages.forEach(p=> p.classList.toggle('active', p.id===id));
    if (prefs.animations) window.scrollTo({top:0, behavior:'smooth'}); else window.scrollTo(0,0);
  }
  showPage('page1');

  tabs.forEach(t => t.addEventListener('click', ()=>{
    showPage('page2');
    setTimeout(()=>{
      const target = document.querySelector(t.dataset.target);
      if (target) target.scrollIntoView({behavior: prefs.animations ? 'smooth' : 'auto', block: 'start'});
    }, 200);
  }));

  nextButtons.forEach(b => b.addEventListener('click', ()=> { showPage(b.dataset.next); }));

  // === Registration validation ===
  const validators = {
    name: v => v.trim().length >= 2,
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    phone: v => /^\d{10}$/.test(v),
    pin: v => /^\d{6}$/.test(v)
  };

  function setError(field, msg){ const el = document.querySelector(`.error[data-for="${field}"]`); if (el) el.textContent = msg || ''; }

  ['name','email','phone','pin'].forEach(f => {
    const el = document.getElementById(f);
    if (!el) return;
    el.addEventListener('input', ()=> {
      const ok = validators[f](el.value);
      setError(f, ok ? '' : (f==='name' ? 'Name must be at least 2 characters' : f==='email' ? 'Enter a valid email' : f==='phone' ? 'Phone must be 10 digits' : 'PIN must be 6 digits'));
    });
  });

  regForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const okAll = ['name','email','phone','pin'].every(f => {
      const el = document.getElementById(f);
      const ok = validators[f](el.value);
      setError(f, ok ? '' : (f==='name' ? 'Name must be at least 2 characters' : f==='email' ? 'Enter a valid email' : f==='phone' ? 'Phone must be 10 digits' : 'PIN must be 6 digits'));
      return ok;
    });
    if (!okAll) return showModal('Fix fields','Please correct the highlighted fields.');
    showModal('Registration successful', `Welcome, ${document.getElementById('name').value.trim()}!`, ()=> showPage('page2'));
  });

  // === Calculator ===
  function updateTotal(){
    const checks = [...calcForm.querySelectorAll('input[type="checkbox"]')];
    const total = checks.reduce((s,cb)=> s + (cb.checked ? Number(cb.value) : 0), 0);
    totalAmount.textContent = `₹${total.toLocaleString('en-IN')}`;
    return total;
  }
  calcForm.addEventListener('change', updateTotal);
  updateTotal();

  resetCalc.addEventListener('click', ()=> { calcForm.reset(); updateTotal(); showModal('Reset','Selections cleared.'); });
  confirmCalc.addEventListener('click', ()=> {
    const total = updateTotal();
    const selected = [...calcForm.querySelectorAll('input[type="checkbox"]:checked')];
    if (!selected.length) return showModal('No selection','Please choose at least one option.');
    showModal('Confirmed', `Your total is ₹${total.toLocaleString('en-IN')}.`, ()=> { buildSummary(); showPage('page4'); });
  });

  // === Summary & download ===
  function buildSummary(){
    const picks = [...calcForm.querySelectorAll('input[type="checkbox"]:checked')];
    summaryContent.innerHTML = '';
    const user = {
      name: document.getElementById('name').value || 'Guest',
      email: document.getElementById('email').value || '-',
      phone: document.getElementById('phone').value || '-'
    };
    const userEl = document.createElement('div');
    userEl.innerHTML = `<p><strong>${escapeHtml(user.name)}</strong> • ${escapeHtml(user.email)} • ${escapeHtml(user.phone)}</p>`;
    summaryContent.appendChild(userEl);

    if (picks.length){
      const ul = document.createElement('ul');
      picks.forEach(cb => { const li = document.createElement('li'); li.textContent = cb.dataset.label; ul.appendChild(li); });
      summaryContent.appendChild(ul);
    } else {
      summaryContent.innerHTML += '<p class="muted">No trip options selected.</p>';
    }
    const tot = document.createElement('p'); tot.style.marginTop = '12px'; tot.innerHTML = `<strong>Total:</strong> ₹${updateTotal().toLocaleString('en-IN')}`;
    summaryContent.appendChild(tot);
  }

  startOver.addEventListener('click', ()=> { regForm.reset(); calcForm.reset(); updateTotal(); summaryContent.innerHTML = '<p class="muted">No selections yet.</p>'; showPage('page1'); showModal('Reset', 'Simulation restarted.'); });

  downloadBtn.addEventListener('click', ()=> {
    const text = summaryContent.innerText || 'VoyageFlow summary';
    const blob = new Blob([text], {type:'text/plain'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'voyageflow-summary.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showModal('Downloaded','Summary downloaded.');
  });

  // === Modal helpers ===
  function showModal(title, message, onOk){
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalOverlay.classList.remove('hidden');
    modalOverlay.setAttribute('aria-hidden','false');

    function done(){
      modalOverlay.classList.add('hidden');
      modalOverlay.setAttribute('aria-hidden','true');
      modalOk.removeEventListener('click', okHandler);
      modalClose.removeEventListener('click', okHandler);
      if (typeof onOk === 'function') onOk();
    }
    function okHandler(){ done(); }

    modalOk.addEventListener('click', okHandler);
    modalClose.addEventListener('click', okHandler);
  }

  modalOverlay.addEventListener('click', (e)=> { if (e.target === modalOverlay) modalOverlay.classList.add('hidden'); });

  // small util
  function escapeHtml(str){ return String(str||'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s])); }

  // persist on page unload
  window.addEventListener('beforeunload', ()=> localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)));
});
