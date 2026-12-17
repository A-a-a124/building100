/* Building 19 - a tidy view bar: the many buttons sorted into three menus, and a Formal view switch that hides the game-like parts for a management audience. Loads last, after every module has added its button */
(function () {
  const B = window.B100;
  const $ = (id) => document.getElementById(id);
  const bar = $('views');
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ---------- which button goes where ----------
  const MENUS = [
    { id: 'mView', label: 'Views', ids: ['[data-view]'] },
    { id: 'mWatch', label: 'Watch', ids: ['#vCinema', '#vStory', '#vJourney', '#vTime', '#vPredict', '#vHow'] },
    { id: 'mTools', label: 'Tools', ids: ['#vCams', '#vSensors', '#vCut', '#vPhoto', '#vLink', '#walkBtn', '#vDrive', '#vrBtn'] },
  ];
  const KEEP = ['[data-view="overview"]', '[data-view="top"]', '#vEvents']; // left on the bar itself

  const css = document.createElement('style');
  css.textContent = `.vmenu { position: relative; display: inline-flex; } .vmenu > .vbtn::after { content: ''; display: inline-block; width: 6px; height: 6px; margin-left: 8px; border-right: 2px solid currentColor; border-bottom: 2px solid currentColor; transform: translateY(-3px) rotate(45deg); opacity: 0.6; }
    .vpanel { position: fixed; z-index: 40; min-width: 210px; display: grid; gap: 2px; padding: 6px; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; box-shadow: var(--shadow); }
    .vpanel .vbtn { box-shadow: none; border-color: transparent; background: transparent; text-align: left; backdrop-filter: none; width: 100%; } .vpanel .vbtn:hover { background: var(--surface-2); } .vpanel .vbtn[aria-pressed="true"] { background: var(--accent-strong); color: var(--accent-ink); }
    .vpanel h5 { margin: 4px 8px 2px; font: 700 11px var(--f-mono, monospace); color: var(--muted); letter-spacing: 0.06em; text-transform: uppercase; }
    #formalBtn[aria-pressed="true"] { background: var(--ink); color: var(--bg); border-color: var(--ink); }
    body.formal #walkBtn, body.formal #vDrive, body.formal #vrBtn, body.formal #soundBtn, body.formal [data-tab="spot"], body.formal [data-tab="training"], body.formal .tourGame { display: none !important; }
    body.cine .vpanel { display: none !important; }
    #soundBtn { font-size: 0; gap: 0; padding-left: 11px; padding-right: 11px; } #soundBtn svg { margin: 0; } #soundBtn[aria-pressed="true"] { background: var(--accent-strong); color: var(--accent-ink); border-color: var(--accent-strong); }`;
  document.head.appendChild(css);

  // ---------- build the three menus ----------
  const panels = [];
  let open = null;
  function close() { if (!open) return; open.panel.hidden = true; open.btn.setAttribute('aria-expanded', 'false'); open = null; }
  function show(m) {
    if (open === m) return close();
    close(); open = m;
    const r = m.btn.getBoundingClientRect();
    m.panel.hidden = false;
    m.panel.style.left = Math.max(8, Math.min(innerWidth - m.panel.offsetWidth - 8, r.left)) + 'px';
    m.panel.style.top = r.bottom + 6 + 'px';
    m.btn.setAttribute('aria-expanded', 'true');
  }
  const keep = new Set(KEEP.map((q) => bar.querySelector(q)).filter(Boolean));
  const holders = MENUS.map((def) => {
    const wrap = document.createElement('div'); wrap.className = 'vmenu';
    const btn = document.createElement('button'); btn.className = 'vbtn'; btn.id = def.id; btn.textContent = def.label; btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
    const panel = document.createElement('div'); panel.className = 'vpanel'; panel.hidden = true; panel.setAttribute('role', 'menu');
    def.ids.forEach((q) => bar.querySelectorAll(q).forEach((b) => { if (!keep.has(b)) panel.appendChild(b); }));
    wrap.appendChild(btn); document.body.appendChild(panel);
    const m = { def, wrap, btn, panel };
    btn.addEventListener('click', (e) => { e.stopPropagation(); show(m); });
    // picking an item closes the menu; the item's own action still runs
    panel.addEventListener('click', (e) => { if (e.target.closest('.vbtn')) setTimeout(close, 0); }, true);
    panels.push(panel);
    return m;
  });
  // anything another module added that is not listed above goes into Tools, so nothing is lost
  [...bar.querySelectorAll(':scope > .vbtn')].forEach((b) => { if (!keep.has(b)) holders[2].panel.appendChild(b); });
  // the view presets keep working from inside the menu
  holders[0].panel.addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) { B.ui.setView(b.dataset.view); label(); } });
  // the bar: Overview, Plan view, the three menus, Live events
  const first = bar.querySelector('[data-view="overview"]'), plan = bar.querySelector('[data-view="top"]'), ev = $('vEvents');
  bar.innerHTML = '';
  [first, plan].forEach((b) => b && bar.appendChild(b));
  holders.forEach((m) => bar.appendChild(m.wrap));
  if (ev) bar.appendChild(ev);
  // a preset chosen in the menu shows as the menu's label, so it is clear where the camera is
  function label() { const p = holders[0].panel.querySelector('[aria-pressed="true"]'); holders[0].btn.textContent = p ? 'View: ' + p.textContent : 'Views'; }
  const label0 = () => { const p = holders[0].panel.querySelector('[aria-pressed="true"]'); holders[0].btn.textContent = p ? 'View: ' + p.textContent : 'Views'; };
  new MutationObserver(label).observe(holders[0].panel, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  label();
  document.addEventListener('click', (e) => { if (open && !open.panel.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  addEventListener('resize', close);
  B.three.stage.addEventListener('pointerdown', close);

  // ---------- Formal view: hides driving, walking, games and sound for a management audience ----------
  const btn = document.createElement('button');
  btn.className = 'btn'; btn.id = 'formalBtn';
  btn.title = 'Hide the game-like parts (driving, walking, Spot the hazard, training, sound) for a formal presentation';
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>Formal';
  const snd = $('soundBtn'); if (snd) snd.title = 'Sound on or off';
  $('tourBtn').before(btn);
  function setFormal(on) {
    document.body.classList.toggle('formal', on);
    btn.setAttribute('aria-pressed', on);
    store.set('b100.formal', on ? '1' : '0');
    if (on) {
      if (B.walk && B.walk.active) $('walkBtn').click();
      if (B.drive && B.drive.active && B.drive.stop) B.drive.stop();
      if (B.sound && B.sound.on()) B.sound.set(false);
      if (B.tools.isOpen('spot') || B.tools.isOpen('training')) B.tools.open('watch');
    }
  }
  btn.addEventListener('click', () => { setFormal(!document.body.classList.contains('formal')); B.tools.toast(document.body.classList.contains('formal') ? 'Formal view: driving, walking, games and sound are hidden' : 'Everything is shown again'); });
  setFormal(store.get('b100.formal') === '1');
  B.menus = { close, show: (i) => show(holders[i]), holders, setFormal, formal: () => document.body.classList.contains('formal') };
})();
