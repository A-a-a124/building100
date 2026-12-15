/* Building 19 - office furniture: real desks, swivel chairs, screens on stands and keyboards in place of plain blocks */
(function () {
  const B = window.B100, T = THREE, W = B.world;
  const { scene } = B.three;
  const off = B.zoneById('OFF'), cz = (off.z[0] + off.z[1]) / 2;
  // the plain blocks built with the shell and the team: desks, chair cubes and bare screens
  scene.traverse((o) => {
    const p = o.isMesh && o.geometry && o.geometry.parameters; if (!p) return;
    const inside = o.position.x > off.x[0] && o.position.x < off.x[1] && o.position.z > off.z[0] && o.position.z < off.z[1];
    if (inside && ((p.width === 1.6 && p.height === 0.75 && p.depth === 0.8) || (p.width === 0.5 && p.height === 0.5 && p.depth === 0.5) || (p.width === 0.6 && p.height === 0.38))) o.visible = false;
  });
  const g = new T.Group();
  const add = (geo, color, x, y, z, o) => { const m = new T.Mesh(geo, W.mat(color, o)); m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = true; g.add(m); return m; };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (r0, r1, h, n) => new T.CylinderGeometry(r0, r1, h, n || 14);
  const WOOD = '#8a6a48', FRAME = '#2b3138', FABRIC = '#1f2630', STEEL = '#8d96a0';
  for (let k = 0; k < 4; k++) {
    const x = off.x[0] + 2 + k * 3.2, z = cz + 1.5, used = k === 1 || k === 2;
    // desk: top, two side panels, a back panel and a drawer unit
    add(box(1.7, 0.045, 0.82), WOOD, x, 0.74, z, { roughness: 0.55 });
    [-0.82, 0.82].forEach((sx) => add(box(0.04, 0.72, 0.76), FRAME, x + sx, 0.36, z));
    add(box(1.6, 0.4, 0.03), FRAME, x, 0.5, z - 0.36);
    add(box(0.42, 0.56, 0.6), '#d9dde1', x + 0.56, 0.3, z + 0.04, { roughness: 0.5 });
    [0.16, 0.34, 0.5].forEach((y) => add(box(0.3, 0.02, 0.012), STEEL, x + 0.56, y, z + 0.345, { metalness: 0.6 }));
    // screen on a stand, keyboard and mouse
    const scr = add(box(0.62, 0.38, 0.03), '#11161b', x, 1.13, z - 0.1, used ? { emissive: '#2a6fb5', emissiveIntensity: 0.65 } : { roughness: 0.3 });
    scr.rotation.x = -0.06;
    add(box(0.66, 0.42, 0.02), '#22272d', x, 1.13, z - 0.118);
    add(cyl(0.022, 0.022, 0.2), FRAME, x, 0.86, z - 0.13);
    add(cyl(0.12, 0.13, 0.016, 20), FRAME, x, 0.77, z - 0.13);
    add(box(0.44, 0.018, 0.15), '#1b1f24', x - 0.04, 0.772, z + 0.2);
    add(box(0.06, 0.022, 0.1), '#1b1f24', x + 0.3, 0.774, z + 0.2);
    // swivel chair: seat, backrest, gas stem and a five-star base
    const cx = x, cz2 = z + 0.8;
    add(cyl(0.25, 0.23, 0.07, 18), FABRIC, cx, 0.47, cz2);
    const back = add(box(0.44, 0.5, 0.06), FABRIC, cx, 0.82, cz2 + 0.25); back.rotation.x = 0.1;
    add(box(0.05, 0.3, 0.03), FRAME, cx, 0.6, cz2 + 0.25);
    add(cyl(0.028, 0.028, 0.34), STEEL, cx, 0.27, cz2, { metalness: 0.6 });
    for (let a = 0; a < 5; a++) { const leg = add(box(0.3, 0.03, 0.045), FRAME, cx + Math.sin((a / 5) * Math.PI * 2) * 0.15, 0.07, cz2 + Math.cos((a / 5) * Math.PI * 2) * 0.15); leg.rotation.y = (a / 5) * Math.PI * 2 + Math.PI / 2; add(cyl(0.03, 0.03, 0.04, 8), '#111418', cx + Math.sin((a / 5) * Math.PI * 2) * 0.29, 0.03, cz2 + Math.cos((a / 5) * Math.PI * 2) * 0.29); }
  }
  // filing cabinets and a whiteboard along the back wall
  for (let k = 0; k < 3; k++) add(box(0.9, 1.3, 0.45), '#c9ced3', off.x[1] - 1.2 - k * 0.95, 0.65, off.z[0] + 0.45, { roughness: 0.5, metalness: 0.2 });
  add(box(2.4, 1.2, 0.04), '#f4f6f7', off.x[0] + 6.4, 1.7, off.z[0] + 0.22, { roughness: 0.25 });
  add(box(2.5, 1.3, 0.03), STEEL, off.x[0] + 6.4, 1.7, off.z[0] + 0.2);
  scene.add(g);
  B.office = { group: g };
})();
