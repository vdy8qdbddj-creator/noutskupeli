/* ===== 7. PELISILMUKKA ===== */
function push(o, r, y) { // työntää kohteen ulos esteistä
  const lista = typeof WORLD !== 'undefined' && WORLD.kuu ? moonObstacles : obstacles;
  for (const b of lista) {
    if (y > b.h - 0.3) continue;
    if (b.r) { const dx = o.x - b.x, dz = o.z - b.z, d = Math.hypot(dx, dz), m = b.r + r; if (d < m && d > 1e-4) { o.x = b.x + dx / d * m; o.z = b.z + dz / d * m; } continue; }
    const hx = b.w / 2, hz = b.d / 2, dx = o.x - b.x, dz = o.z - b.z;
    if (Math.abs(dx) >= hx + r || Math.abs(dz) >= hz + r) continue;
    const cx = Math.max(-hx, Math.min(hx, dx)), cz = Math.max(-hz, Math.min(hz, dz)), d = Math.hypot(dx - cx, dz - cz);
    if (d > r) continue;
    if (d > 1e-4) { o.x = b.x + cx + (dx - cx) / d * r; o.z = b.z + cz + (dz - cz) / d * r; }
    else if (hx - Math.abs(dx) < hz - Math.abs(dz)) o.x = b.x + Math.sign(dx || 1) * (hx + r); else o.z = b.z + Math.sign(dz || 1) * (hz + r);
  }
  const raja = typeof WORLD !== 'undefined' && WORLD.kuu ? MOON.radius : LEVEL.radius;
  const d = Math.hypot(o.x, o.z); if (d > raja) { o.x *= raja / d; o.z *= raja / d; }
}
function floorAt(x, z, y) { // korkein alusta koiran alla
  if (typeof WORLD !== 'undefined' && WORLD.kuu) {
    let f = {h: moonGroundH(x, z)};
    for (const o of moonObstacles) if (!o.thin && o.h > f.h && y >= o.h - 0.35 && inside(o, x, z, 0.12)) f = o;
    return f;
  }
  let f = {h: 0}; for (const o of obstacles) if (!o.thin && o.h < 2.2 && o.h > f.h && y >= o.h - 0.3 && inside(o, x, z, 0.12)) f = o; return f;
}
function taskDone(t, p) {
  const tulos = t.lista && !(typeof MP !== 'undefined' && MP.on && !MP.host) ? tehtavaValmis(t.lista) : ''; t.st = 'valmis'; t.tehty = true; G.item = null; t.root.parent = null; t.root.setEnabled(false); if (typeof MP !== 'undefined' && MP.on) fbPut('/otto/' + t.id, 'kotona').catch(() => {}); score(); talk(p, t.thanks); play('win');
  for (let k = 0; k < 10; k++) puff(p.x, p.z, 1 + Math.random(), 3);
  say(`Tehtävä valmis: ${t.name}! ${tulos}`, 6);
}
function stepPeople(dt) {
  for (const p of people) {
    const c = p.c, far = V(p), sees = G.mode === 'play' && far < 2.9; p.root.setEnabled(far < 80 && G.mode !== 'menu'); p.rest -= dt; p.talk -= dt;
    if (sees && !(p.busy > 0)) {
      const t = TASKS.find(q => q.giver === c.id && q.st !== 'valmis');
      if (t && G.item === t) { taskDone(t, p); p.rest = 9; }
      else if (t && t.st === 'uusi') { t.st = 'kesken'; [t.x, t.z, t.y] = t.spots[Math.random() * t.spots.length | 0]; t.root.position.set(t.x, t.y, t.z); t.root.rotation.set(0, 0, 0); t.root.scaling.setAll(1); t.root.setEnabled(true); if (t.lista) aloitaAika(t.lista); score(); talk(p, t.ask); p.rest = 9; }
      else if (p.rest <= 0) { talk(p, t ? t.hint : c.lines[p.line++ % c.lines.length]); p.rest = 9; }
    }
    let go = 0;
    if (p.to) { // tallinomistaja liikkuu jahdin ohjaamana
      const dx = p.to[0] - p.x, dz = p.to[1] - p.z, l = Math.hypot(dx, dz);
      if (l > 0.15) { go = p.spd; p.goal = Math.atan2(dx, dz); const q = Math.min(l, go * dt); p.x += dx / l * q; p.z += dz / l * q; }
    } else if (p.talk > 0 && far < 6 && !c.koira) p.goal = Math.atan2(G.x - p.x, G.z - p.z);
    else if (c.path.length > 1) {
      const [tx, tz] = c.path[p.i], dx = tx - p.x, dz = tz - p.z, l = Math.hypot(dx, dz); p.goal = Math.atan2(dx, dz);
      const blocked = far < 1.2 && G.y < 1 && ((G.x - p.x) * dx + (G.z - p.z) * dz) > 0;
      if (l < 0.3) p.i = (p.i + 1) % c.path.length; else if (!blocked) { go = c.speed; p.x += dx / l * go * dt; p.z += dz / l * go * dt; }
    } else p.goal = c.face;
    p.ang += Math.atan2(Math.sin(p.goal - p.ang), Math.cos(p.goal - p.ang)) * Math.min(1, dt * 7);
    p.ph += dt * (go ? 2.2 + go * 1.7 : 2) / Math.sqrt(p.size); const s = Math.sin(p.ph), amp = go ? Math.min(0.85, 0.3 + go * 0.13) : 0, wave = p.talk > 0 && far < 6;
    const over = p.to && JUMPS.some(([x, z]) => Math.abs(p.x - x) < 2.2 && Math.abs(p.z - z) < 0.8) ? 0.75 : 0; p.hop = (p.hop || 0) + (over - (p.hop || 0)) * Math.min(1, dt * 14);
    p.root.position.set(p.x, p.hop + (go ? Math.abs(Math.cos(p.ph)) * 0.05 * amp : 0), p.z); p.root.rotation.y = p.ang;
    p.legs[0].rotation.x = s * amp; p.legs[1].rotation.x = -s * amp; p.arms[0].rotation.set(-s * amp - (go > 3.5 ? 0.6 : 0), 0, -0.14); p.arms[1].rotation.set(s * amp - (go > 3.5 ? 0.6 : 0), 0, 0.14);
    if (wave) p.arms[1].rotation.set(0, 0, 2.5 + Math.sin(G.t * 9) * 0.3);
    if (p.sweeping) { p.arms[1].rotation.set(-0.5, Math.sin(G.t * 9) * 0.7, 0.1); p.arms[0].rotation.set(-0.6, 0, 0.3); }
    p.head.rotation.set(wave ? 0.22 : 0, 0, Math.sin(G.t * 1.4 + p.ph * 0.02) * 0.05);
    if (c.koira) { // Maisa: pää seuraa pelaajaa, häntä heiluu ja lintu hyppii puhuessa
      const k = far < 9 ? Math.atan2(G.x - p.x, G.z - p.z) - p.ang : 0, kohti = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(k), Math.cos(k))));
      p.kaanto = (p.kaanto || 0) + (kohti - (p.kaanto || 0)) * Math.min(1, dt * 5); p.head.rotation.set(wave ? 0.12 + Math.sin(G.t * 9) * 0.05 : 0, p.kaanto, Math.sin(G.t * 1.4) * 0.04);
      p.tail.rotation.y = Math.sin(G.t * (far < 9 ? 13 : 4)) * (far < 9 ? 0.6 : 0.25); p.lintu.position.y = 0.94 + (wave ? Math.abs(Math.sin(G.t * 8)) * 0.14 : 0);
    }
    // koira ei kulje ihmisen läpi
    const m = 0.62; if (H.st !== 'kick' && far < m && far > 1e-3 && G.y < 1.4 * p.size) { G.x = p.x + (G.x - p.x) / far * m; G.z = p.z + (G.z - p.z) / far * m; push(G, 0.42, G.y); }
  }
  for (const t of TASKS) if (t.item) {
    const p = people.find(q => q.c.id === t.giver); if (t.st === 'valmis' && V(p) > 14) t.st = 'uusi'; // tehtävän voi tehdä uudelleen
    const on = G.mode !== 'menu' && (t.st === 'uusi' || G.item === t); t.mark.setEnabled(on);
    if (on) { t.mark.position.set(p.x, 2.45 * p.size + 0.25 + Math.sin(G.t * 4) * 0.08, p.z); t.mark.rotation.y = G.t * 2; }
    if (t.st !== 'kesken' || G.item === t) continue;
    t.root.position.y = t.y + 0.12 + Math.sin(G.t * 3) * 0.07; t.root.rotation.y = G.t * 1.5;
    if (G.mode === 'play' && !G.carry && !G.item && V(t) < 1.05 && Math.abs(G.y - t.y) < 0.55) {
      if (typeof MP !== 'undefined' && MP.on) mpNappaaEsine(t);
      else {
        G.talk = null; G.item = t; t.root.parent = dogs[G.dog].mouth; t.root.position.set(0, -0.1, 0.05); t.root.rotation.set(0, Math.PI / 2, 0); t.root.scaling.setAll(1.1); play('pickup');
        dist = makeField(p.x, p.z, 1.8); say(`${t.name} löytyi! Seuraa valoja takaisin.`, 4);
      }
    }
  }
  const T = G.talk, el = $('talk'); let show = false;
  if (T && (T.t -= dt) > 0 && G.mode === 'play' && V(T.p) < 5) {
    const q = V3.Project(new V3(T.p.x, 2.25 * T.p.size, T.p.z), B.Matrix.IdentityReadOnly, scene.getTransformMatrix(), cam.viewport); show = q.z > 0 && q.z < 1;
    if (show) { el.hidden = false; const w = el.offsetWidth, h = el.offsetHeight; el.style.transform = `translate(${Math.max(8, Math.min(innerWidth - w - 8, q.x * innerWidth - w / 2))}px,${Math.max(innerHeight < 480 ? 60 : 152, Math.min(innerHeight * 0.62 - h, q.y * innerHeight - h))}px)`; }
  } else if (T && T.t <= 0) G.talk = null;
  el.hidden = !show;
}
