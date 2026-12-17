/* Building 19 - drones as an add-on: the warehouse runs without them, and one click adds the two drones and shows what they are worth, from the model's own cycle-count plan */
(function () {
  const B = window.B100, A = B.actors, P = B.panel;
  const { scene, stage } = B.three;
  const fmt = (n, d) => B.tools.fmt(n, d);
  const $ = (id) => document.getElementById(id);
  const drones = A.list.filter((a) => a.kind === 'drone');
  const own = new Map(drones.map((d) => [d, d.update]));
  // the landing pads, so they go too while there are no drones
  const pads = [];
  scene.traverse((o) => { const t = o.geometry && o.geometry.type; if (o.isMesh && (t === 'CircleGeometry' || t === 'RingGeometry') && drones.some((d) => Math.hypot(o.position.x - d.padX, o.position.z - d.padZ) < 0.2)) pads.push(o); });

  // ---------- what two drones are worth (estimates, stated on the card and in About) ----------
  const AS = { teamHighS: 120, droneS: 15, yardManualMin: 180, yardDroneMin: 12, accManual: 97.5, accDrone: 99.5, priceIndoor: 120000, priceYard: 40000, running: 15000, highPositions: 0 };
  function value() {
    const p = B.cycle.plan(), high = p.days.reduce((n, d) => n + d.list.filter((s) => s.level >= 3).length, 0);
    const a = (B.roi && B.roi.assumptions) || {}, labour = a.labour || 85, lift = labour + (a.forkliftHour || 140); // a count at height needs a counter plus a forklift with its driver
    const heightH = (high * (AS.teamHighS - AS.droneS)) / 3600, yardH = (AS.yardManualMin - AS.yardDroneMin) / 60, hoursWeek = heightH + yardH;
    // the yearly wall-to-wall count of the high levels is no longer needed once the drone covers them every cycle
    const positions = B.SLOTS.filter((s) => s.level >= 3).length, stockTake = ((positions * AS.teamHighS) / 3600) * lift;
    const yearly = heightH * 52 * lift + yardH * 52 * labour + stockTake, price = AS.priceIndoor + AS.priceYard, net = yearly - AS.running;
    return { high, hoursWeek, lifts: high, yearly, price, payback: net > 0 ? (price / net) * 12 : Infinity, labour, lift, stockTake, positions };
  }

  // ---------- on and off ----------
  let on = false;
  const idle = () => {};
  function set(v) {
    on = !!v;
    drones.forEach((d) => {
      d.mesh.visible = on;
      d.update = on ? own.get(d) : idle;
      if (!on) { Object.assign(d, { x: d.padX, y: d.padY, z: d.padZ, plan: [], status: 'Not installed' }); d.mesh.position.set(d.x, d.y, d.z); }
      else if (d.status === 'Not installed') d.status = 'Charging on the pad';
    });
    pads.forEach((p) => (p.visible = on));
    if (P.renderTeam) P.renderTeam();
    const th = $('team') && $('team').previousElementSibling; if (th) th.textContent = on ? 'Team and drones' : 'Team';
    const ch = document.querySelector('#examples [data-ex="Drone"]'); if (ch) ch.hidden = !on;
    const det = $('details'); if (det && /Click anything/.test(det.textContent)) P.showWelcome();
    const b = $('vDrones'); if (b) { b.textContent = on ? 'Remove drones' : 'Add drones'; b.setAttribute('aria-pressed', on); }
    if (B.tools.isOpen('count')) B.tools.refresh();
    if (on) paint(); else card.hidden = true;
  }
  // people lists leave out drones that are not there
  const team = P.renderTeam;
  P.renderTeam = function () { team(); if (!on) drones.forEach((d) => { const b = document.querySelector('#team [data-actor="' + d.id + '"]'); if (b) b.remove(); }); };

  // ---------- the value card ----------
  const card = document.createElement('div'); card.className = 'dncard'; card.hidden = true; stage.appendChild(card);
  const css = document.createElement('style');
  css.textContent = `.dncard { position: absolute; z-index: 7; left: 14px; bottom: 14px; width: min(380px, calc(100% - 28px)); background: var(--surface); border: 1px solid var(--line); border-top: 4px solid #33c3ff; border-radius: 12px; box-shadow: var(--shadow); padding: 12px 14px; display: grid; gap: 8px; font-size: 13px; }
    .dncard h4 { margin: 0; font: 700 16px var(--f-display); } .dncard small { color: var(--muted); } .dncard .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; } .dncard .stat b { font-size: 17px; } body.cine .dncard { display: none; }`;
  document.head.appendChild(css);
  function paint() {
    const v = value();
    card.innerHTML = `<h4>What two drones are worth</h4><small>Drone D1 counts the high rack levels; drone D2 surveys the open yard.</small>
      <div class="row2"><div class="stat"><b>${fmt(v.hoursWeek, 1)} h</b><small>team hours saved a week</small></div><div class="stat"><b>${fmt(v.lifts)}</b><small>counts at height a week with nobody on a lift</small></div>
      <div class="stat"><b>${AS.accManual}% → ${AS.accDrone}%</b><small>count accuracy at height</small></div><div class="stat"><b>${AS.yardManualMin / 60} h → ${AS.yardDroneMin} min</b><small>yard survey</small></div>
      <div class="stat"><b>SAR ${fmt(v.yearly / 1000, 0)}k</b><small>saved a year: counter and forklift time at height, the yard survey, and the high levels of the yearly stock-take</small></div><div class="stat"><b>${isFinite(v.payback) ? fmt(v.payback, 0) + ' months' : 'never'}</b><small>payback on SAR ${fmt(v.price / 1000, 0)}k plus SAR ${fmt(AS.running / 1000, 0)}k a year</small></div></div>
      <small>Estimates from this week's cycle-count plan and set assumptions (see About this model).</small>
      <div class="btnrow"><button class="btn" id="dnOff">Remove drones</button><button class="btn" id="dnX">Close</button></div>`;
    $('dnOff').addEventListener('click', () => set(false));
    $('dnX').addEventListener('click', () => (card.hidden = true));
    card.hidden = false;
  }
  document.getElementById('views').insertAdjacentHTML('beforeend', '<button class="vbtn" id="vDrones" aria-pressed="false" title="What if we add drones? Add them and see what they are worth">Add drones</button>');
  $('vDrones').addEventListener('click', () => { set(!on); if (on) B.ui.setView('aisle'); });
  set(false);
  B.droneAddon = { set, on: () => on, value, assumptions: AS, show: paint, hide: () => (card.hidden = true) };
})();
