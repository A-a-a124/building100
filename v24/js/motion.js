/* Building 19 - motion: forklifts, trucks and people ease in and out and turn through arcs; forklifts keep to the right of their lane; contact shadows by day, headlight pools by night */
(function () {
  const B = window.B100, S = B.sim, W = B.world, T = THREE, A = B.actors;
  const { scene, hemi } = B.three;
  const { canvas } = B.loads;
  const seen = new WeakMap();
  const wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // The simulation moves things at a constant speed and stops them dead. What is drawn follows that position with a little lag,
  // which gives acceleration, braking and rounded corners without changing any of the simulation's own numbers.
  function chase(key, mesh, dt, tau) {
    let v = seen.get(key);
    const tx = mesh.position.x, tz = mesh.position.z;
    if (!v) { v = { x: tx, z: tz, h: mesh.rotation.y, vx: 0, vz: 0, roll: 0, off: 0, wx: NaN, wz: NaN }; seen.set(key, v); }
    v.live = false;
    if (tx === v.wx && tz === v.wz) { v.h = mesh.rotation.y; return v; } // nothing has moved it since it was last drawn
    if (dt <= 0 || Math.hypot(tx - v.x, tz - v.z) > 7) { v.x = tx; v.z = tz; v.h = mesh.rotation.y; v.vx = v.vz = 0; v.off = 0; v.wx = tx; v.wz = tz; return v; }
    const k = 1 - Math.exp(-dt / tau), nx = v.x + (tx - v.x) * k, nz = v.z + (tz - v.z) * k;
    v.vx = (nx - v.x) / dt; v.vz = (nz - v.z) / dt; v.x = nx; v.z = nz; v.live = true;
    return v;
  }
  const put = (v, m, x, z) => { m.position.x = v.wx = x; m.position.z = v.wz = z; };

  // ---------- flat decals: one instanced mesh for the shadows, one for the light pools ----------
  const glow = (stops) => canvas(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const blobMat = new T.MeshBasicMaterial({ map: glow([[0, 'rgba(0,0,0,1)'], [0.55, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]), transparent: true, opacity: 0.34, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const beamMat = new T.MeshBasicMaterial({ map: glow([[0, 'rgba(255,240,205,1)'], [0.4, 'rgba(255,236,196,0.45)'], [1, 'rgba(255,232,190,0)']]), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const MAX = 80, flat = new T.PlaneGeometry(1, 1);
  const blobs = new T.InstancedMesh(flat, blobMat, MAX), beams = new T.InstancedMesh(flat, beamMat, 32);
  [blobs, beams].forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 1 + i; scene.add(m); });
  const M = new T.Matrix4(), Q = new T.Quaternion(), QF = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2), Y = new T.Vector3(0, 1, 0), P = new T.Vector3(), SC = new T.Vector3();
  let n = 0, nb = 0;
  function decal(mesh, i, x, z, yaw, w, l, y) {
    Q.setFromAxisAngle(Y, yaw).multiply(QF);
    M.compose(P.set(x, y, z), Q, SC.set(w, l, 1));
    mesh.setMatrixAt(i, M);
  }
  const blob = (x, z, yaw, w, l) => { if (n < MAX) decal(blobs, n++, x, z, yaw, w, l, 0.046); };
  const beam = (x, z, yaw, w, l) => { if (nb < 32) decal(beams, nb++, x, z, yaw, w, l, 0.052); };

  B.hooks.frame.push((dt) => {
    const run = S.st.running && !(B.timeline && B.timeline.active());
    const sdt = run ? dt * S.st.speed : 0, adt = run ? dt * (S.st.speed >= 20 ? 2 : 1) : 0;
    const day = clamp01((hemi.intensity - 0.1) / 0.3), dark = 1 - day;
    n = 0; nb = 0;
    S.forklifts.forEach((f) => {
      const m = f.mesh;
      if (f.phase !== 'manual') {
        const v = chase(f, m, sdt, 0.34);
        if (v.live) {
          // the nose follows the direction of travel; standing still it turns to face the rack
          const sp = Math.hypot(v.vx, v.vz), want = sp > 0.5 ? Math.atan2(-v.vx, -v.vz) : f.head;
          const max = 3.2 * sdt, step = Math.max(-max, Math.min(max, wrap(want - v.h) * (1 - Math.exp(-sdt / 0.18))));
          v.h += step; m.rotation.y = v.h;
          v.roll += (Math.max(-0.028, Math.min(0.028, (-step / sdt) * 0.014 * Math.min(1, sp / 2))) - v.roll) * Math.min(1, sdt * 5);
          m.rotation.z = v.roll;
          // keep right: on the lanes each forklift runs 0.7 m to the right of the centre line, so two can pass; it moves back to the centre as it nears its stop
          const left = f.dest && f.path.length ? Math.hypot(f.dest.x - f.x, f.dest.z - f.z) : 0;
          v.off += ((f.path.length && !f.lift ? 0.7 * clamp01((left - 3) / 4) : 0) - v.off) * (1 - Math.exp(-sdt / 0.6));
          put(v, m, v.x + Math.cos(v.h) * v.off, v.z - Math.sin(v.h) * v.off);
        }
      }
      blob(m.position.x, m.position.z, m.rotation.y, 2.3, 3.7);
      if (dark > 0.05 && !f.down && ((f.path && f.path.length) || f.lift)) { const h = m.rotation.y; beam(m.position.x - Math.sin(h) * 3.6, m.position.z - Math.cos(h) * 3.6, h, 3.4, 6.5); }
    });
    S.trucks.forEach((tr) => {
      const m = tr.mesh, v = chase(tr, m, sdt, 0.9);
      if (v.live) put(v, m, v.x, v.z);
      if (!m.visible || !m.parent) return;
      const s = m.rotation.y ? 1 : -1; // the cab leads: the middle of the rig is 7.6 m ahead of the tail
      blob(m.position.x, m.position.z + s * 7.6, 0, 3.9, 18.5);
      if (dark > 0.05 && tr.phase !== 'work') beam(m.position.x, m.position.z + s * 21.5, 0, 6, 14);
    });
    A.list.forEach((a) => {
      if (a.kind !== 'person') return;
      const v = chase(a, a.mesh, adt, 0.2);
      if (v.live) put(v, a.mesh, v.x, v.z);
      if (a.mesh.visible) blob(a.mesh.position.x, a.mesh.position.z, 0, 1.05, 1.05);
    });
    if (B.dockwork) B.dockwork.list.forEach((q) => { const m = q.mesh; if (m.visible && m.position.y < 0.3) blob(m.position.x, m.position.z, m.rotation.y, 2.3, 3.7); });
    blobs.count = n; blobs.instanceMatrix.needsUpdate = true;
    beams.count = nb; beams.instanceMatrix.needsUpdate = true; beams.visible = nb > 0;
    // shadows soften in the dark, when there is little light to block; the headlights come up as it fades
    blobMat.opacity = 0.14 + 0.2 * day;
    beamMat.opacity = 0.55 * dark;
  });
  B.motion = { blobs, beams, seen };
})();
