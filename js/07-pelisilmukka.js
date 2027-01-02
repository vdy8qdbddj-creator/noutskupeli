const look = new V3(0, 1.2, -17); let camD = 6;
function step(dt) {
  G.t += dt; const D = dogs[G.dog], conf = DOGS[G.dog], play_ = G.mode === 'play';
  if (toastT > 0 && (toastT -= dt) <= 0) $('toast').style.opacity = 0;
  if (G.mode === 'menu') {
    dogs.forEach((d, i) => { d.tail.rotation.y = Math.sin(G.t * 11 * d.hanta + i) * (d.hanta > 1 ? 0.8 : 0.6); d.head.rotation.set(0, Math.sin(G.t * 0.8 + i * 2) * 0.2, Math.sin(G.t * 1.3 + i) * 0.1); d.legs.forEach(l => l.rotation.x = 0); });
    const far = Math.max(4.2, 1.8 / (0.514 * innerWidth / innerHeight)); cam.position.set(Math.sin(G.t * 0.25) * 0.4, 1.55, -17 - far); look.set(0, innerWidth < innerHeight ? 0.9 : 0.8, -17); cam.setTarget(look);
  } else {
    if (play_) G.time += dt; stepAjat(dt);
    let ix = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0) + joyIn.x, iy = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) + joyIn.y;
    const busy = G.squat > 0 || G.sniff > 0 || !play_ || H.st === 'kick'; if (busy) ix = iy = 0;
    const run = keys.ShiftLeft || keys.ShiftRight || Math.hypot(joyIn.x, joyIn.y) > 0.92, boost = G.zoom > 0 ? 2 : 1;
    if (G.zoom > 0 && iy > 0) iy = 1;
    const goal = (iy < 0 ? iy * SPEED.back : iy * (run ? SPEED.run : SPEED.walk)) * boost;
    G.v += (goal - G.v) * (1 - Math.exp(-(G.zoom > 0 ? 9 : 6) * dt)); G.h += ix * SPEED.turn * dt; if (H.st === 'kick') G.v = 10;
    const sub = Math.max(1, Math.ceil(Math.abs(G.v) * dt / 0.2)), px = G.x, pz = G.z; // pienet askeleet: ei seinien läpi
    for (let k = 0; k < sub; k++) { G.x += Math.sin(G.h) * G.v * dt / sub; G.z += Math.cos(G.h) * G.v * dt / sub; if (H.st !== 'kick') push(G, 0.42, G.y); }
    if (!G.hinted && G.v > 3 && !G.air && Math.hypot(G.x - px, G.z - pz) < G.v * dt * 0.5 && obstacles.some(o => o.h < 1.4 && inside(o, G.x, G.z, 0.5))) { G.hinted = true; say('Tästä pääsee yli hyppäämällä!'); }
    G.jumpT = wantJump ? 0.15 : G.jumpT - dt; G.landT = G.air ? G.landT - dt : 0.1; wantJump = false; // pieni jousto napin ajoitukseen
    if (G.jumpT > 0 && G.landT > 0 && !busy) {
      let voima = SPEED.jump;
      if (!WORLD.kuu && KUUSAVU.hyppy > 0) { voima = SPEED.jump * Math.sqrt(3); KUUSAVU.hyppy--; tallennaAvaruus(); paivitaPalkinnot(); say(KUUSAVU.hyppy ? `Iso hyppy! Jäljellä ${KUUSAVU.hyppy}.` : 'Viimeinen iso hyppy!', 2); }
      G.vy = voima; G.jumpT = G.landT = 0; G.air = true; play('jump');
    }
    const under = floorAt(G.x, G.z, G.y); G.vy -= (WORLD.kuu ? SPEED.gravity / 3 : SPEED.gravity) * dt; G.y += G.vy * dt; G.air = true;
    if (G.y <= under.h && G.vy <= 0) {
      G.y = under.h;
      if (under.soft) { G.vy = 6.6; for (let k = 0; k < 5; k++) puff(G.x, G.z, G.y + 0.2, 2.5); } // pensas pomppauttaa
      else { G.vy = 0; G.air = false; }
    }
    // taidot
    G.cd = G.cd.map(c => Math.max(0, c - dt)); $('skill').style.setProperty('--cd', G.cd[G.dog] / conf.cooldown * 100 + '%');
    if (G.squat > 0 && (G.squat -= dt) <= 0) dropPoop();
    if (G.sniff > 0) G.sniff -= dt;
    if (G.zoom > 0) { G.zoom -= dt; if (Math.abs(G.v) > 4 && Math.random() < dt * 22) puff(G.x - Math.sin(G.h), G.z - Math.cos(G.h)); }
    if (G.bait && (G.bait.t -= dt) <= 0) { G.bait = null; poop.setEnabled(false); }
    stepKoristeet(dt);
    waves.forEach((w, i) => { w.setEnabled(!!G.bait); if (G.bait) { const k = (G.t * 0.5 + i / 3) % 1; w.position.set(G.bait.x, 0.25, G.bait.z); w.scaling.setAll(0.4 + k * 5); w.visibility = 1 - k; } });
    G.arrowT = Math.max(0, G.arrowT - dt); const sa = G.arrowT > 0 && G.sniff <= 0 && play_ && conf.id === 'ansa' && !G.carry; arrow.setEnabled(sa);
    if (sa) { const o = Math.sin(G.t * 6) * 0.25; arrow.position.set(G.x + Math.sin(G.arrowA) * o, 2.1 + G.y, G.z + Math.cos(G.arrowA) * o); arrow.rotation.y = G.arrowA; }
    // liikeanimaatio
    D.root.position.set(G.x, G.y, G.z); D.root.rotation.y = G.h;
    const amp = Math.min(1, Math.abs(G.v) / 6), fast = Math.abs(G.v) > 8; G.ph += G.v * dt * (fast ? 1.35 : 2.1) / Math.sqrt(conf.size * DOG_SCALE); const s = Math.sin(G.ph);
    const L = D.legs; if (G.air && G.y > 0.02) { L[0].rotation.x = L[1].rotation.x = -0.8; L[2].rotation.x = L[3].rotation.x = 0.8; }
    else if (fast) { L[0].rotation.x = s; L[1].rotation.x = Math.sin(G.ph + 0.5); L[2].rotation.x = -s; L[3].rotation.x = -Math.sin(G.ph + 0.5); }
    else { L[0].rotation.x = L[3].rotation.x = s * 0.7 * amp; L[1].rotation.x = L[2].rotation.x = -s * 0.7 * amp; }
    const sq = G.squat > 0 ? 1 : 0, ease = 1 - Math.exp(-12 * dt);
    G.sq = (G.sq || 0) + (sq - (G.sq || 0)) * ease; G.sn = (G.sn || 0) + ((G.sniff > 0 ? 1 : 0) - (G.sn || 0)) * ease;
    D.rig.position.y = Math.abs(Math.cos(G.ph)) * 0.12 * amp - G.sq * 0.18; D.rig.rotation.x = Math.sin(G.ph * 2) * (fast ? 0.09 : 0.03) * amp - G.sq * 0.3 + G.sn * 0.12;
    if (G.sq > 0.1) { L[2].rotation.x = L[3].rotation.x = -0.7 * G.sq; }
    D.head.rotation.set(G.sn * (0.75 + Math.sin(G.t * 25) * 0.08), G.sn * Math.sin(G.t * 7) * 0.4, Math.sin(G.t * 1.7) * 0.06 * (1 - amp)); D.head.position.y = 1.68 - G.sn * 0.45;
    D.tail.rotation.y = Math.sin(G.t * (G.carry ? 16 : 10) * D.hanta) * (D.hanta > 1 ? 0.8 : 0.55);
    // lammelle palautus
    if (play_ && !WORLD.kuu && G.carry && Math.hypot(G.x, G.z) < PR + 2.6) {
      if (typeof MP !== 'undefined' && MP.on) mpTuoSorsa();
      else {
        const d = G.carry, p = D.mouth.getAbsolutePosition(); G.carry = null; G.saved++; d.root.parent = null; d.root.scaling.setAll(DUCK_SCALE);
        const a = Math.atan2(G.z, G.x); Object.assign(d, {state: 'drop', t: 0, x: p.x, z: p.z, tx: Math.cos(a) * 6.2, tz: Math.sin(a) * 6.2, ang: Math.atan2(-G.x, -G.z)});
        score(); if (G.saved < 6) say(`Sorsa on kotona! Vielä ${6 - G.saved} etsittävänä.`);
      }
    }
    // kamera pehmeästi perässä, ei seinien läpi
    const CD = 6.2 - G.ins * 0.9; let want = CD; for (let d = 1.2; d <= CD + 0.6; d += 0.4) { const x = G.x - Math.sin(G.h) * d, z = G.z - Math.cos(G.h) * d; if (obstacles.some(o => o.w && o.h > 3 && !o.noCam && inside(o, x, z, 0.5))) { want = Math.max(1.4, d - 0.7); break; } }
    camD += (want - camD) * (1 - Math.exp(-(want < camD ? 12 : 3) * dt));
    const k = 1 - Math.exp(-5 * dt), hgt = 2.9 + Math.max(0, 6.2 - camD) * 0.35 + G.y * 0.4 + G.ins * 1.9 + (WORLD.kuu ? 0.7 : 0);
    V3.LerpToRef(cam.position, new V3(G.x - Math.sin(G.h) * camD, hgt, G.z - Math.cos(G.h) * camD), k, cam.position);
    V3.LerpToRef(look, new V3(G.x + Math.sin(G.h) * (2 - G.ins * 1.2), 0.95 - G.ins * 0.35 + G.y * 0.5 + (WORLD.kuu ? 1.7 : 0), G.z + Math.cos(G.h) * (2 - G.ins * 1.2)), Math.min(1, k * 1.6), look); cam.setTarget(look);
  }
  if (!WORLD.kuu) { stepHunt(dt); stepHorses(dt); stepDucks(dt); stepCat(dt); stepPeople(dt); stepHouses(dt); }
  else { bubbles.forEach(b => b.hidden = true); $('meow').hidden = true; }
  if (typeof stepAvaruus === 'function') stepAvaruus(dt);
  if (typeof stepMoninpeli === 'function') stepMoninpeli(dt);
  // valo-opaste
  const lead = G.mode === 'play' && (G.carry || G.item); beam.setEnabled(!!lead);
  if (lead && WORLD.kuu) {
    beam.position.x = pinkMoon.x; beam.position.z = pinkMoon.z; beam.scaling.x = beam.scaling.z = 0.45;
    beam.visibility = 0.8 + Math.sin(G.t * 3) * 0.2;
    const dx = pinkMoon.x - G.x, dz = pinkMoon.z - G.z, l = Math.hypot(dx, dz) || 1;
    trail.forEach((m, n) => { const f = ((G.t * 0.35 + n / trail.length) % 1); m.setEnabled(f * l > 0.8); m.scaling.setAll(0.7); m.position.set(G.x + dx * f, 0.45 + moonGroundH(G.x + dx * f, G.z + dz * f) + Math.sin(G.t * 5 - n) * 0.12, G.z + dz * f); });
  } else if (lead) {
    const to = G.item ? people.find(p => p.c.id === G.item.giver) : null; beam.position.x = to ? to.x : 0; beam.position.z = to ? to.z : 0; beam.scaling.x = beam.scaling.z = to ? 0.35 : 1;
    beam.visibility = 0.8 + Math.sin(G.t * 3) * 0.2; const pts = route(G.x, G.z, 32); let di = 1.2 + (G.t * 4) % 2, acc = 0, n = 0;
    for (let i = 1; i < pts.length && n < trail.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); while (acc + l >= di && n < trail.length) { const f = (di - acc) / l, m = trail[n++]; m.setEnabled(true); m.scaling.setAll(0.7); m.position.set(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, 0.45 + Math.sin(G.t * 5 - di) * 0.12, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); di += 2; } acc += l; }
    for (; n < trail.length; n++) trail[n].setEnabled(false);
  } else trail.forEach(m => m.setEnabled(false));
  for (const p of puffs) if (p.t > 0) { p.t -= dt; p.m.position.x += p.vx * dt; p.m.position.z += p.vz * dt; p.m.position.y += dt; p.m.scaling.setAll(Math.max(0.01, p.t / 0.6)); if (p.t <= 0) p.m.setEnabled(false); }
  for (const p of roiskeet) if (p.t > 0) { p.t -= dt; p.vy -= 9 * dt; p.m.position.x += p.vx * dt; p.m.position.z += p.vz * dt; p.m.position.y += p.vy * dt; if (p.m.position.y < 0.06) { p.m.position.y = 0.06; p.vy *= -0.25; } p.m.scaling.setAll(Math.max(0.01, p.t * 1.4)); if (p.t <= 0) p.m.setEnabled(false); }
  // latvat pois kameran ja koiran välistä
  const cx = cam.position.x, cz = cam.position.z, dx = G.x - cx, dz = G.z - cz, l2 = dx * dx + dz * dz || 1;
  if (!WORLD.kuu) for (const t of trees) { const f = Math.max(-0.1, Math.min(0.9, ((t.x - cx) * dx + (t.z - cz) * dz) / l2)), hide = Math.hypot(t.x - cx - dx * f, t.z - cz - dz * f) < 1.9 * t.s, g = hide ? 0 : 1; if (t.k !== g) { t.k += Math.sign(g - t.k) * Math.min(Math.abs(g - t.k), dt * 5); t.m.scaling.setAll(Math.max(0.001, t.s * t.k)); t.m.setEnabled(t.k > 0.02); } }
  if (!WORLD.kuu) for (const c of clouds) { c.position.x += dt * 0.9; if (c.position.x > 130) c.position.x = -130; }
  sun.position.set(G.x - sunDir.x * 60 + Math.sin(G.h) * 12, -sunDir.y * 60, G.z - sunDir.z * 60 + Math.cos(G.h) * 12);
}
function tahraaKoira(D, hex, laji, kesto) {
  D.likaHex = hex; D.likaLaji = laji; D.likaKesto = kesto; D.likaT = kesto;
}
function stepKoristeet(dt) {
  if (typeof stepMaali === 'function') stepMaali(dt);
  const D = dogs[G.dog], osuma = G.mode === 'play' && !WORLD.kuu && !G.air ? osuuKoriste(G.x, G.z) : null;
  if (osuma) {
    if (G.koriste !== osuma.id) {
      G.koriste = osuma.id;
      if (osuma.laji === 'muta') { tahraaKoira(D, MUTA, 'muta', 9); say('Loiskis! Mutaa turkissa.', 2.2); roiskuta(G.x, G.z, MUTA, 8, 0.22); }
      else if (osuma.laji === 'kaada') {
        kaadaMaali(); G.koriste = 'maali'; tahraaKoira(D, osuma.vari || MAALI.hex, 'maali', 11); say('Hups! Ämpäri kaatui ja maalia roiskui!', 2.6); roiskuta(G.x, G.z, MAALI.hex, 10, 0.45);
      } else { tahraaKoira(D, osuma.vari || MAALI.hex, 'maali', 11); say('Lisää maalia turkissa!', 2.2); roiskuta(G.x, G.z, MAALI.hex, 6, 0.22); }
    } else if (osuma.laji === 'muta' && Math.abs(G.v) > 2.2 && Math.random() < dt * 7) roiskuta(G.x, G.z, MUTA, 3, 0.18);
    else if (osuma.laji === 'maali' && Math.abs(G.v) > 2.2 && Math.random() < dt * 5) roiskuta(G.x, G.z, MAALI.hex, 2, 0.18);
    if (osuma.laji !== 'kaada' || MAALI.kaatunut) D.likaT = D.likaKesto;
  } else G.koriste = '';
  for (const d of dogs) {
    if (!osuma || d !== D) d.likaT = Math.max(0, d.likaT - dt);
    asetaLika(d, d.likaHex, likaVoima(d));
    if (d.likaT <= 0) { d.likaHex = ''; d.likaLaji = ''; }
  }
}
menu(); $('load').remove();
addEventListener('resize', () => { engine.resize(); if (G.mode !== 'menu') score(); });
window.sorsapeli = {P, get tulokset() { return tulokset; }, jono, ajot, LISTAT, avaaTaulu, suljeTaulu, piirra, cat, gadget, useGadget, setGadget, cam, dogs, G, H, HUNT, ARENA, owner, cakes, horses, joyIn, ducks, people, TASKS, obstacles, inside, floorAt, press: () => { wantJump = true; }, step, scene, engine, start, skill, swapDog, pondField, wall, route, LEVEL, keys, MP, luoHuone, liityHuoneeseen, aloitaHuone, poistuHuoneesta, WORLD, MOON, spaceDucks, KUUSAVU, LAATU, TOON, meneKuuhun, palaaMaahan, earthPortal, moonPortal, pinkMoon, KORISTEET, MAALI, pantaVari, lahetaChat, siistiViesti};
engine.runRenderLoop(() => { stepLaatu(engine.getDeltaTime()); step(Math.min(engine.getDeltaTime() / 1000, 0.05)); scene.render(); });
