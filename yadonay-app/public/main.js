(() => {
  const EMAIL = 'yadonaywondewossen@gmail.com';
  const PROJECTS = [
    { id: 'sonder', name: 'Sonder', cat: 'Brand', type: 'Brand & digital experience', year: 2025, role: 'Strategy, design, development',
      desc: 'A thoughtful identity and online home for a new kind of neighborhood stay.', tags: ['Brand strategy', 'Web design', 'Development'] },
    { id: 'morrow', name: 'Morrow', cat: 'Product', type: 'Product design', year: 2025, role: 'Product design, prototyping',
      desc: 'Making personal finance feel a little more human, one small step at a time.', tags: ['Product design', 'Prototyping', 'Development'] },
    { id: 'field', name: 'Form & Field', cat: 'Web', type: 'E-commerce', year: 2024, role: 'Art direction, front end',
      desc: 'A considered shopping experience for objects made to last.', tags: ['Art direction', 'E-commerce', 'Development'] },
    { id: 'atlas', name: 'Atlas', cat: 'Product', type: 'Dashboard', year: 2024, role: 'UX, interface design',
      desc: 'A calm, readable dashboard for a small logistics team.', tags: ['UX', 'Data viz', 'Development'] },
  ];
  const NAV = [['#home', 'Home'], ['#work', 'Work'], ['#about', 'About'], ['#services', 'Services'], ['#contact', 'Contact']];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

  /* theme */
  const saved = store.get('theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = saved;

  const label = () => { const d = document.documentElement.dataset.theme === 'dark'; $('#theme').textContent = d ? '☀ Light' : '☾ Dark'; $('#theme').setAttribute('aria-pressed', d); };
  label();
  $('#theme').onclick = () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; store.set('theme', t); label();
  };
  const yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();
  $('#menu').onclick = e => {
    const open = $('#nav').classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', open);
  };

  /* Addis Ababa clock */
  const tick = () => { const c = $('#clock'); if (c) c.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Addis_Ababa', hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 30000);

  /* scroll progress */
  addEventListener('scroll', () => {
    const h = document.documentElement;
    $('#bar').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100 + '%';
  }, { passive: true });

  /* close mobile menu + scroll spy */
  $('#nav').onclick = e => { if (e.target.closest('a')) { $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', false); } };
  const links = $$('#nav a');
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id]').forEach(x => spy.observe(x));

  /* projects */
  const artHTML = p => `<div class="art a-${p.id}" aria-hidden="true">${p.name}</div>`;
  const grid = $('[data-projects]');
  if (grid) {
    const limit = +grid.dataset.limit || 99;
    const draw = cat => {
      grid.innerHTML = PROJECTS.filter(p => cat === 'All' || p.cat === cat).slice(0, limit).map(p =>
        `<button class="card" data-id="${p.id}" aria-label="Open ${p.name}">${artHTML(p)}<div class="body"><h3>${p.name}</h3>
        <p>${p.desc}</p><div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div></div></button>`).join('')
        || '<p>No projects in this category yet.</p>';
    };
    draw('All');
    const f = $('.filters');
    if (f) {
      f.innerHTML = ['All', ...new Set(PROJECTS.map(p => p.cat))].map((c, i) => `<button class="chip" aria-pressed="${i === 0}">${c}</button>`).join('');
      f.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; $$('.chip', f).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.textContent); };
    }
    const dlg = document.createElement('dialog');
    document.body.append(dlg);
    grid.onclick = e => {
      const c = e.target.closest('.card'); if (!c) return;
      const p = PROJECTS.find(x => x.id === c.dataset.id);
      dlg.innerHTML = `${artHTML(p)}<div class="body"><h2>${p.name}</h2><p class="lead" style="margin-top:.5rem">${p.desc}</p>
        <dl><dt>Type</dt><dd>${p.type}</dd><dt>Year</dt><dd>${p.year}</dd><dt>Role</dt><dd>${p.role}</dd></dl>
        <form method="dialog" class="row" style="margin-top:1rem"><a class="btn" href="#contact" data-ask="${p.name}">Ask about this project</a><button class="btn ghost">Close</button></form></div>`;
      dlg.showModal();
    };
    dlg.onclick = e => {
      if (e.target === dlg) dlg.close();
      const ask = e.target.closest('[data-ask]');
      if (ask) { const f = $('#contact-form'); f.message.value = `Hi Yadonay, I'd like to talk about ${ask.dataset.ask}.\n\n`; dlg.close(); }
    };
  }

  /* skill meters */
  const meters = $$('.meter i');
  if (meters.length) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.style.width = en.target.dataset.v + '%'; io.unobserve(en.target); } }), { threshold: .4 });
    meters.forEach(m => io.observe(m));
  }

  /* contact form */
  const form = $('#contact-form');
  if (form) {
    form.onsubmit = e => {
      e.preventDefault();
      let ok = true;
      $$('.err', form).forEach(x => (x.textContent = ''));
      const fail = (n, m) => { form[n].closest('.field').querySelector('.err').textContent = m; ok = false; };
      if (form.name.value.trim().length < 2) fail('name', 'Enter your name.');
      if (!/^\S+@\S+\.\S+$/.test(form.email.value)) fail('email', 'Enter a valid email address.');
      if (form.message.value.trim().length < 15) fail('message', 'Write at least a couple of sentences.');
      if (!ok) return;
      const body = `${form.message.value}\n\n— ${form.name.value} (${form.email.value})\nBudget: ${form.budget.value}`;
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Project enquiry: ' + form.topic.value)}&body=${encodeURIComponent(body)}`;
      $('#sent').hidden = false;
    };
  }
})();
