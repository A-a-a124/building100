/* Building 19 - Supervisor's experience: a short film of Ghazi using the twin. He checks the screen, the cameras flag two workers, he walks over, has a word, and each one is corrected */
(function () {
  const B = window.B100, S = B.sim, W = B.world, T = THREE, A = B.actors, Wt = B.watch;
  const { scene } = B.three;
  const fmt = (n, d) => B.tools.fmt(n, d);
  const ghazi = A.byId('ghazi');
  const STAND = { x: -2, z: -29.4 }, KIOSK = { x: -2, z: -30.7 };
  const ease = (k) => k * k * (3 - 2 * k);
  const who = (a) => (a.anon ? 'A warehouse worker' : a.name);

  // ---------- the supervisor's screen: a stand with the twin on it, between the office and the chargers ----------
  (function kiosk() {
    const g = new T.Group();
    const post = W.box(0.12, 1.15, 0.12, '#2b3138'); post.position.set(KIOSK.x, 0.575, KIOSK.z);
    const foot = W.box(0.6, 0.05, 0.5, '#2b3138'); foot.position.set(KIOSK.x, 0.025, KIOSK.z);
    const back = W.box(1.0, 0.64, 0.06, '#15191e'); back.position.set(KIOSK.x, 1.5, KIOSK.z); back.rotation.x = -0.18;
    const tex = B.loads.canvas(512, 320, (c, w, h) => {
      c.fillStyle = '#0d1620'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#f2b31b'; c.font = '700 22px sans-serif'; c.fillText('BUILDING 19 · LIVE TWIN', 18, 34);
      c.strokeStyle = '#3b556b'; c.lineWidth = 2; c.strokeRect(18, 52, 300, 200);
      c.fillStyle = '#2a8c82'; for (let k = 0; k < 7; k++) c.fillRect(70, 70 + k * 24, 190, 12);
      c.fillStyle = '#3a7bd5'; c.fillRect(26, 60, 80, 14); c.fillStyle = '#d08a12'; c.fillRect(110, 232, 150, 14); c.fillStyle = '#c0392b'; c.fillRect(270, 150, 42, 90);
      [[52, 110], [282, 96], [150, 226], [296, 62]].forEach(([x, y], i) => { c.fillStyle = i < 2 ? '#ff3b30' : '#3df08a'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); });
      c.fillStyle = '#dfe8ef'; c.font = '600 15px sans-serif';
      ['Safety Watch', 'Open tickets', 'Trucks at doors', 'Near misses'].forEach((t, i) => { c.fillStyle = '#9fb1bf'; c.fillText(t, 336, 76 + i * 48); c.fillStyle = i ? '#dfe8ef' : '#ff6a5c'; c.font = '700 22px monospace'; c.fillText(['2 new', '3', '4', '1'][i], 336, 100 + i * 48); c.font = '600 15px sans-serif'; });
      c.fillStyle = '#ff3b30'; c.fillRect(18, 268, 476, 34); c.fillStyle = '#fff'; c.font = '700 16px sans-serif'; c.fillText('ALERT · worker without a helmet · east walkway', 28, 290);
    });
    const face = new T.Mesh(new T.PlaneGeometry(0.92, 0.575), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
    face.position.set(KIOSK.x, 1.5, KIOSK.z + 0.034); face.rotation.x = -0.18;
    g.add(post, foot, back, face); scene.add(g);
  })();

  // ---------- Ghazi follows the script while the film runs ----------
  const st = { mode: 'stand', path: [], point: false, look: null };
  const orig = ghazi.update;
  function act(a, dt) {
    const u = a.mesh.userData;
    let walking = false;
    a.t += dt;
    if (st.mode === 'walk') {
      const p = st.path[0];
      if (!p) st.mode = st.then || 'stand';
      else {
        const dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz), step = 1.55 * dt;
        if (d <= step) { a.x = p.x; a.z = p.z; st.path.shift(); } else { a.x += (dx / d) * step; a.z += (dz / d) * step; a.head = Math.atan2(dx, dz); }
        a.phase += dt * 1.55 * 5.2; walking = true; a.status = 'Walking to the spot';
      }
    }
    if (!walking && st.look) a.head = Math.atan2(st.look.x - a.x, st.look.z - a.z);
    const sw = walking ? Math.sin(a.phase) * 0.5 : 0, g = Math.sin(a.t * 4.5);
    u.legL.rotation.x = sw; u.legR.rotation.x = -sw;
    if (st.mode === 'talk' && !walking) { u.armR.rotation.x = -0.5 + 0.28 * g; u.elbowR.rotation.x = -1.05 - 0.35 * g; u.armL.rotation.x = -0.15; u.elbowL.rotation.x = -0.5; a.status = 'Talking to a worker about a safety rule'; }
    else if (st.point && !walking) { u.armR.rotation.x = -1.15 + 0.05 * g; u.elbowR.rotation.x = -0.35; u.armL.rotation.x = 0.05; u.elbowL.rotation.x = -0.2; a.status = 'Checking the twin'; }
    else { u.armL.rotation.x = -sw * 0.8; u.armR.rotation.x = sw * 0.8; u.elbowL.rotation.x = u.elbowR.rotation.x = -0.22; }
    a.mesh.position.set(a.x, walking ? Math.abs(Math.sin(a.phase)) * 0.03 : 0, a.z);
    let d = a.head - a.mesh.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    a.mesh.rotation.y += d * Math.min(1, dt * 6);
  }
  const place = (x, z, head) => { ghazi.x = x; ghazi.z = z; ghazi.head = head; ghazi.mesh.position.set(x, 0, z); ghazi.mesh.rotation.y = head; };

  // ---------- the workers in the film ----------
  const cast = { a: null, b: null, held: null };
  const pick = (not) => { const l = A.list.filter((a) => a.route && !a.brk && a !== not && !Wt.active.has(a)); return l.find((a) => !a.anon) || l[0] || A.list.find((a) => a.route && a !== not); };
  const inRacks = (x, z) => x > -34 && x < 37.5 && z > -21.5 && z < 26.5;
  // where Ghazi walks in from, and where the camera stands, for a meeting with this worker
  function meet(w) {
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    const d = dirs.find(([x, z]) => Wt.onPath(w.x + x * 6, w.z + z * 6) && !inRacks(w.x + x * 6, w.z + z * 6)) || dirs.find(([x, z]) => !inRacks(w.x + x * 6, w.z + z * 6)) || dirs[0];
    const mid = { x: w.x + d[0] * 0.8, z: w.z + d[1] * 0.8 }, side = [1, -1].map((s) => ({ x: mid.x - d[1] * 5.2 * s, z: mid.z + d[0] * 5.2 * s }));
    const cam = side.find((p) => !inRacks(p.x, p.z) && Math.abs(p.x) < 67 && Math.abs(p.z) < 38.5) || side[0];
    return { from: { x: w.x + d[0] * 6.5, z: w.z + d[1] * 6.5 }, to: { x: w.x + d[0] * 1.5, z: w.z + d[1] * 1.5 }, mid, cam };
  }
  const feed = (w) => { const c = Wt.seenBy(w.x, 1, w.z); Wt.setCams(true); if (c) Wt.openCam(c); };
  const noFeed = () => { Wt.closeCam(); Wt.setCams(false); };

  // ---------- the shots ----------
  const C = () => B.cinema, a3 = new T.Vector3();
  const move = (p0, p1, l) => (k) => { C().P.fromArray(p0).lerp(a3.fromArray(p1), ease(k)); C().L.fromArray(l); return true; };
  const onWorker = (w) => () => { C().P.set(w.mesh.position.x + 3.3, 1.9, w.mesh.position.z + 2.9); C().L.set(w.mesh.position.x, 1.3, w.mesh.position.z); return true; };
  function flag(key, rule, title, text) {
    return { title, dur: 7, soft: true,
      start() { const w = (cast[key] = pick(key === 'b' ? cast.a : null)); Wt.dress(); Wt.stage(w, rule, 900); feed(w); st.mode = 'stand'; st.point = true; return onWorker(w); },
      line: () => who(cast[key]) + text };
  }
  function talk(key, title, before, after) {
    let m = null, fixed = false;
    return { title, dur: 11.5,
      start() { const w = cast[key] || (cast[key] = pick(key === 'b' ? cast.a : null)); fixed = false; noFeed(); m = meet(w); cast.held = w; place(m.from.x, m.from.z, Math.atan2(w.x - m.from.x, w.z - m.from.z)); st.point = false; st.look = w; st.path = [m.to]; st.then = 'talk'; st.mode = 'walk';
        return (k) => { if (k > 0.72 && !fixed) { fixed = true; Wt.endStage(w); if (B.sound) B.sound.ok(); } C().P.set(m.cam.x, 1.85, m.cam.z); C().L.set(m.mid.x, 1.25, m.mid.z); return true; }; },
      end() { cast.held = null; st.look = null; },
      line: () => (fixed ? after : before) };
  }
  const SHOTS = [
    { title: 'The supervisor opens the twin', dur: 7.5,
      start() { ghazi.update = act; A.showTags(true); st.mode = 'stand'; st.point = true; st.look = KIOSK; st.path = []; place(STAND.x, STAND.z, Math.PI); return move([0.4, 2.15, -26.4], [-0.5, 1.95, -27.3], [KIOSK.x, 1.4, KIOSK.z]); },
      line: () => 'Ghazi starts his round at the screen instead of walking every aisle · ' + fmt(Wt.events.length) + ' detections on record so far' },
    flag('a', 'helmet', 'A camera flags a worker', ' is on the floor without a helmet · the twin logs who, where and when · simulated detection'),
    { title: 'He goes straight to the spot', dur: 4.6, soft: true,
      start() { noFeed(); st.point = false; st.look = null; st.path = [{ x: -2, z: -25.2 }, { x: cast.a.x > -2 ? 10 : -14, z: -25.2 }]; st.then = 'stand'; st.mode = 'walk'; return () => { C().P.set(-8.5, 2.3, -22.6); C().L.set(ghazi.mesh.position.x, 1.2, ghazi.mesh.position.z); return true; }; },
      line: () => 'No radio call and no searching: the screen already showed him the place' },
    talk('a', 'A word on the spot', 'Ghazi explains the rule, face to face', 'Helmet back on · dealt with in minutes, and on record'),
    flag('b', 'phone', 'A second alert', ' is using a phone while walking in a traffic area · simulated detection'),
    talk('b', 'Corrected again', 'A short reminder: eyes on the traffic', 'Phone away · the same shift, not the weekly walk-round'),
    { title: 'What the twin changed', dur: 9,
      start() { st.mode = 'stand'; st.point = true; st.look = KIOSK; st.path = []; place(STAND.x, STAND.z, Math.PI); return move([-26, 13, -9], [-17, 8.5, -16], [-2, 1.2, -29]); },
      line: () => fmt(Wt.events.length) + ' detections logged with time, place and camera · ' + Wt.open.length + ' tickets still open · problems are corrected while they happen' },
  ];
  B.hooks.frame.push(() => {
    const w = cast.held; if (!w) return;
    w.wait = Math.max(w.wait, 0.5); w.head = Math.atan2(ghazi.x - w.x, ghazi.z - w.z); w.status = 'Talking with the supervisor';
  });
  function done() {
    ghazi.update = orig; ghazi.path = null; ghazi.state = 'go'; ghazi.t = 0; ghazi.mesh.userData.armR.rotation.z = 0;
    [cast.a, cast.b].forEach((w) => w && Wt.endStage(w));
    cast.a = cast.b = cast.held = null; st.look = null; st.point = false; st.mode = 'stand';
    noFeed();
  }
  function start() { B.cinema.start({ shots: SHOTS, onStop: done }); }
  document.getElementById('views').insertAdjacentHTML('beforeend', '<button class="vbtn" id="vStory" title="A short film: Ghazi uses the twin, spots two problems and puts them right">Supervisor\'s experience</button>');
  document.getElementById('vStory').addEventListener('click', start);
  const css = document.createElement('style');
  css.textContent = 'body.cinema .camfeed { bottom: 13vh; left: 3vw; }';
  document.head.appendChild(css);
  B.story = { start, shots: SHOTS, cast, state: st };
})();
