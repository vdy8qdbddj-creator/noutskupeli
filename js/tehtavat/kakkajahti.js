/* Kakkajahti maneesissa */
const owner = people.find(p => p.c.id === 'talli'), DOORZ = ARENA.z + ARENA.d / 2;
const inArena = (x, z, m) => Math.abs(x - HA) < ARENA.w / 2 + m && Math.abs(z - HZ) < ARENA.d / 2 + m;
function clearCakes() { for (const c of cakes) { c.on = false; c.m.setEnabled(false); } }
function dropCake(x, z) { const c = cakes.find(q => !q.on); if (!c) return; Object.assign(c, {on: true, x, z, k: 0}); c.m.position.set(x, 0.09, z); c.m.rotation.y = Math.random() * 6; c.m.scaling.setAll(0.01); c.m.setEnabled(true); }
function fillArena() {
  clearCakes();
  for (let k = 0, tries = 0; k < HUNT.start && tries < 300; tries++) {
    const x = HA + (Math.random() - 0.5) * (ARENA.w - 3), z = HZ + (Math.random() - 0.5) * (ARENA.d - 3);
    if (cakes.some(c => c.on && Math.hypot(c.x - x, c.z - z) < 2.2) || JUMPS.some(([a, b]) => Math.abs(x - a) < 2.7 && Math.abs(z - b) < 1)) continue;
    dropCake(x, z); k++;
  }
}
function ownerGo(x, z, spd) { // kulkee aina ovesta
  const p = owner, a = p.z < DOORZ, b = z < DOORZ; p.spd = spd;
  p.to = a === b ? [x, z] : Math.abs(p.x - HA) > 1.6 ? [HA, DOORZ + (a ? -1.6 : 1.6)] : [HA + (p.x - HA) * 0.5, DOORZ + (a ? 2 : -2)];
}
function endHunt(caught) {
  const tulos = tehtavaValmis('kpl_kakkajahti', H.n);
  H.st = caught ? 'kick' : 'rest'; H.kt = 0; H.wait = 4; H.mag = 0; G.zoom = G.squat = G.sniff = 0; owner.sweeping = false; score();
  const got = H.n === 1 ? 'yhden hevosenkakan' : `${H.n} hevosenkakkaa`;
  H.msg = !H.n ? 'Yhtään kakkaa ei ehtinyt mukaan. Kokeile uudestaan!' : `Keräsit ${got}! ${tulos.slice(tulos.indexOf('. ') + 2)}`;
  if (caught) { play('win'); talk(owner, ['Hus, hus! Ulos maneesista!', 'Hopi hopi, koira! Nyt ulos!', 'Sinä senkin kakkavaras!'][Math.random() * 3 | 0]); for (let k = 0; k < 10; k++) puff(G.x, G.z, 0.6, 3); }
  else say(H.msg, 5);
}
function stepHunt(dt) {
  if (G.mode !== 'play') return;
  if (typeof MP !== 'undefined' && MP.on && !MP.host) {
    if (H.st === 'on') cakes.forEach((c, i) => { if (c.on && c.k > 0.5 && Math.hypot(c.x - G.x, c.z - G.z) < 1.05 && G.y < 0.9) mpNappaaKakka(c, i); });
    return;
  }
  const koirat = typeof mpKoirat === 'function' ? mpKoirat() : [{x: G.x, z: G.z, y: G.y}];
  const near = koirat.some(k => inside(ARENA, k.x, k.z, 8)), inn = koirat.some(k => inArena(k.x, k.z, -0.6)), full = G.carry || G.item; H.wait -= dt;
  if (H.st === 'rest') { if (H.wait <= 0) { H.st = 'offer'; fillArena(); } }
  else if (H.st === 'idle' && near) {
    if (full) { if (!H.told) { H.told = true; say('Suu on täynnä! Vie saalis ensin perille ja tule sitten kakkajahtiin.', 4); } }
    else { H.st = 'offer'; fillArena(); say('Tehtävä: kakkajahti! Kerää maneesista niin monta hevosenkakkaa kuin ehdit, ennen kuin tallinomistaja ajaa sinut ulos!', 7); }
  } else if (H.st === 'offer') {
    if (!near && !inside(ARENA, G.x, G.z, 16)) { H.st = 'idle'; clearCakes(); }
    else if (inn && !full) { Object.assign(H, {st: 'on', n: 0, t: 0, seen: false, sweep: 0}); owner.busy = 1; score(); say('Nyt äkkiä! Juokse kakkojen yli.', 2.5); }
  } else if (H.st === 'on') {
    H.t += dt; H.mag -= dt;
    for (const c of cakes) if (c.on && c.k > 0.5) {
      let d = V(c); if (H.mag > 0 && d < 4.6 && d > 0.1) { const q = Math.min(d, 13 * dt) / d; c.x += (G.x - c.x) * q; c.z += (G.z - c.z) * q; c.m.position.set(c.x, 0.3, c.z); d = V(c); }
      if (typeof MP !== 'undefined' && MP.on) {
        const ottaja = koirat.find(k => Math.hypot(c.x - k.x, c.z - k.z) < 1.05 && (k.y || 0) < 0.9);
        if (ottaja && ottaja.id === MP.id) mpNappaaKakka(c, cakes.indexOf(c));
        else if (ottaja && MP.otto && MP.otto['k' + cakes.indexOf(c)] === ottaja.id) { c.on = false; c.m.setEnabled(false); H.n++; score(); }
      } else if (d < 1.05 && G.y < 0.9) { c.on = false; c.m.setEnabled(false); H.n++; score(); play('pickup'); for (let k = 0; k < 3; k++) puff(c.x, c.z, 0.4, 2); if (H.n % 10 === 0) say(`Hurjaa, jo ${H.n} kakkaa!`, 2); }
    }
    if (H.t > HUNT.notice) {
      if (!H.seen) { H.seen = true; say('Tallinomistaja huomasi sinut! Karkuun!', 3); }
      const sp = Math.min(HUNT.topSpeed, HUNT.ownerSpeed + (H.t - HUNT.notice) * HUNT.speedUp), b = G.bait && inArena(G.bait.x, G.bait.z, 0) ? G.bait : null;
      owner.sweeping = false;
      if (b) { ownerGo(b.x, b.z + 0.9, sp + 1); if (Math.hypot(b.x - owner.x, b.z - owner.z) < 1.3) { owner.to = null; owner.sweeping = true; if ((H.sweep += dt) > HUNT.sweep) { H.sweep = 0; G.bait.t = 0; } } }
      else { const kohde = typeof mpLahin === 'function' ? mpLahin(owner.x, owner.z) : G; ownerGo(kohde.x, kohde.z, sp); }
      if (!b && koirat.some(k => Math.hypot(k.x - owner.x, k.z - owner.z) < 1.2)) return endHunt(true);
    }
    if (!koirat.some(k => inArena(k.x, k.z, 0.8))) endHunt(false);
  } else if (H.st === 'kick') { // koira juoksee ovesta pihalle
    H.kt += dt; const out = G.z > DOORZ - 1.5 && Math.abs(G.x - HA) < 2, tx = HA, tz = out ? DOORZ + 7 : DOORZ - 1;
    const a = Math.atan2(tx - G.x, tz - G.z); G.h += Math.atan2(Math.sin(a - G.h), Math.cos(a - G.h)) * Math.min(1, dt * 14);
    ownerGo(HA, DOORZ - 1.2, 7);
    if (G.z > DOORZ + 5 || H.kt > 4) { if (H.kt > 4) { G.x = HA; G.z = DOORZ + 6; } G.v = 0; H.st = 'rest'; H.wait = 4; say(H.msg, 6); }
  }
  if (H.st !== 'on' && H.st !== 'kick' && owner.to) { const [x, z] = owner.c.path[0]; ownerGo(x, z, 2.6); if (Math.hypot(owner.x - x, owner.z - z) < 0.3) { owner.to = null; owner.busy = 0; } }
}
function stepHorses(dt) {
  for (const c of cakes) if (c.on && c.k < 1) { c.k = Math.min(1, c.k + dt * 3); c.m.scaling.setAll(c.k * 1.15); }
  for (const h of horses) {
    const far = V(h), on = far < 85 && G.mode !== 'menu'; h.root.setEnabled(on); if (!on) continue;
    let go = 0; h.ph += dt;
    if (h.run) {
      const [tx, tz] = TRACK[h.i], dx = tx - h.x, dz = tz - h.z, l = Math.hypot(dx, dz), ahead = far < 2.6 && (G.x - h.x) * dx + (G.z - h.z) * dz > 0;
      if (l < 1.2) h.i = (h.i + 1) % 4;
      const a = Math.atan2(dx, dz); h.ang += Math.atan2(Math.sin(a - h.ang), Math.cos(a - h.ang)) * Math.min(1, dt * 2.6);
      if (!ahead) { go = h.sp; h.x += Math.sin(h.ang) * go * dt; h.z += Math.cos(h.ang) * go * dt; }
      if (H.st === 'on' && (h.drop -= dt) < 0) { h.drop = HUNT.dropEvery * (0.7 + Math.random() * 0.6); dropCake(h.x - Math.sin(h.ang) * 1.6, h.z - Math.cos(h.ang) * 1.6); }
    }
    h.root.position.set(h.x, 0, h.z); h.root.rotation.y = h.ang;
    const s = Math.sin(h.ph * 4.2) * (go ? 0.42 : 0); h.legs.forEach((n, k) => { n.rotation.x = k === 0 || k === 3 ? s : -s; });
    const up = Math.max(0, Math.sin(h.ph * 0.35)) > 0.75 ? 0 : 1;
    if (h.graze) { h.gz = (h.gz || 0) + (up - (h.gz || 0)) * Math.min(1, dt * 2); h.neck.rotation.x = h.gz * (1.45 + Math.sin(h.ph * 5) * 0.03); } else h.neck.rotation.set(0.1 + Math.sin(h.ph * (go ? 4.2 : 1.1)) * 0.06, h.stall ? Math.sin(h.ph * 0.6) * 0.35 : 0, 0);
    if (h.stall) h.root.position.y = -0.1;
    if (h.tail) h.tail.rotation.set(h.run && H.st === 'on' && h.drop < 0.6 ? 0.9 : 0.12, 0, Math.sin(h.ph * 2.4) * 0.22);
    if (h.legs.length && H.st !== 'kick' && G.mode === 'play') for (const o of [-0.75, 0.5]) { // koira kiertää hevosen
      const x = h.x + Math.sin(h.ang) * o, z = h.z + Math.cos(h.ang) * o, d = Math.hypot(G.x - x, G.z - z), m = 0.95; if (d < m && d > 1e-3) { G.x = x + (G.x - x) / d * m; G.z = z + (G.z - z) / d * m; push(G, 0.42, G.y); }
    }
  }
}
