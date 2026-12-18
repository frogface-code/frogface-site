// Inquiry pop-up (opened by PROJECT INQUIRY and OPEN FOR WORK): sends through Web3Forms when an access key is set, otherwise opens a filled-in Gmail draft.
(() => {
  const wrap = document.getElementById('inquiry'), f = document.getElementById('iq'); if (!wrap || !f) return;
  let last = null;
  const open = () => { last = document.activeElement; wrap.hidden = false; document.documentElement.classList.add('iq-open'); setTimeout(() => f.elements.name.focus(), 30); };
  const close = () => { wrap.hidden = true; document.documentElement.classList.remove('iq-open'); last?.focus?.(); };
  document.querySelectorAll('[data-iq-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
  wrap.querySelectorAll('[data-iq-close]').forEach(b => b.addEventListener('click', close));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !wrap.hidden) close(); });
  if (location.hash === '#inquiry') open();
  f.addEventListener('input', e => { e.target.closest('.fld')?.classList.remove('err'); if (!f.querySelector('.err')) say(''); });
  const msg = f.querySelector('.iq-msg'), btn = f.querySelector('button[type=submit]');
  const say = (t, bad) => { msg.textContent = t; msg.classList.toggle('bad', !!bad); };
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const d = new FormData(f);
    if (d.get('botcheck')) return;
    const name = (d.get('name') || '').trim(), email = (d.get('email') || '').trim(), text = (d.get('message') || '').trim();
    f.querySelectorAll('.err').forEach(el => el.classList.remove('err'));
    const missing = [];
    if (!name) missing.push('name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) missing.push('email');
    if (!text) missing.push('message');
    if (missing.length) { missing.forEach(n => f.elements[n].closest('.fld').classList.add('err')); f.elements[missing[0]].focus(); return say('PLEASE FILL IN YOUR ' + missing.join(', ').toUpperCase() + '.', true); }
    const services = d.getAll('services').join(', ') || '—';
    const lines = [`Name: ${name}`, `Email: ${email}`, `Needs: ${services}`, '', text];
    const key = f.dataset.key;
    if (!key) {
      const u = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(f.dataset.email)}&su=${encodeURIComponent('Project Inquiry — ' + name)}&body=${encodeURIComponent(lines.join('\n'))}`;
      window.open(u, '_blank', 'noopener'); return say('OPENED AN EMAIL DRAFT. HIT SEND THERE.');
    }
    btn.disabled = true; say('SENDING…');
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: key, subject: `Project Inquiry — ${name}`, from_name: 'FROGFACE website', replyto: email,
          name, email, needs: services, message: text }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || j.success === false) throw new Error(j.message || r.status);
      f.reset(); say('THANKS — MESSAGE SENT. I’LL GET BACK TO YOU SOON.');
    } catch { say(`SOMETHING WENT WRONG. EMAIL ME AT ${f.dataset.email.toUpperCase()}.`, true); }
    finally { btn.disabled = false; }
  });
})();
