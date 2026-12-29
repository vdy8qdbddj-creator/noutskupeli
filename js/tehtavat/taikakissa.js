/* Taikakissa ja vekotin */
const catFree = (x, z) => Math.hypot(x, z) < LEVEL.radius - 2 && !wall[Math.floor(z - GO) * GN + Math.floor(x - GO)] && !openHouses.some(o => inside(o, x, z, 1));
function placeCat(min, max = 200) { // uusi paikka riittävän kaukana koirasta, avoimessa maastossa
  for (let k = 0; k < 900; k++) {
    const a = Math.random() * 6.283, q = 16 + Math.random() * 58, x = Math.cos(a) * q, z = Math.sin(a) * q, d = Math.hypot(x - G.x, z - G.z);
    if (d < min || d > max || pondField[Math.floor(z - GO) * GN + Math.floor(x - GO)] === Infinity) continue;
    let ok = catFree(x, z); for (let i = 0; i < 8 && ok; i++) ok = catFree(x + Math.cos(i * 0.785) * 2.5, z + Math.sin(i * 0.785) * 2.5);
    if (ok) { Object.assign(cat, {x, z, tx: x, tz: z, wait: 1, run: false, pop: 0}); return; }
  }
  Object.assign(cat, {x: 0, z: G.z < 0 ? 40 : -40, tx: 0, tz: G.z < 0 ? 40 : -40, wait: 1, run: false, pop: 0});
}
const catArea = () => cat.x < -36 ? 'kylässä' : cat.x > 38 ? 'kaupungissa' : 'puistossa';
function setGadget(on) { gadget.on = on; gadget.root.setEnabled(on); $('gadget').hidden = !on; }
function catPoof() { for (let k = 0; k < 24; k++) spark(cat.x, 0.4 + Math.random(), cat.z, 3.5); cat.gone = 1.4; cat.run = false; }
function catCaught() {
  catPoof(); play('miau');
  const lost = ducks.some(d => d.state === 'lost');
  aloitaAika('aika_taikakissa'); cat.n++;
  if (cat.n < CAT.need) { say(`Nappasit taikakissan! ${cat.n} / ${CAT.need}. Puff, se taikoi itsensä muualle!`, 4.5); score(); return; }
  cat.n = 0; const tulos = tehtavaValmis('aika_taikakissa'); play('win');
  if (gadget.on || !lost) { score(); return say(`Kolmas kerta! ${tulos}`, 6); }
  setGadget(true); gadget.t = 0; score(); say(`Kolmas kerta! ${tulos} Sait taikakissalta vekottimen. Paina ${touch ? 'Vekotin-nappia' : 'Q'}, niin sorsa lentää luoksesi!`, 7);
}
function useGadget() {
  if (G.mode !== 'play' || !gadget.on || gadget.t > 0) return;
  if (typeof WORLD !== 'undefined' && WORLD.kuu) return say('Vekotin toimii vain kotikylässä.');
  if (H.st === 'on' || H.st === 'kick') return say('Ei nyt, kakkajahti on kesken!');
  if (G.carry || G.item) return say('Suu on täynnä! Vie saalis ensin perille.');
  const d = ducks.filter(q => q.state === 'lost').sort((a, b) => V(b) - V(a))[0]; if (!d) return say('Kaikki sorsat on jo löydetty!');
  gadget.t = 3.6; $('gadget').hidden = true; play('vekotin'); say('Vekotin surisee… sorsa lentää luoksesi!', 1.3);
  const near = V(d) < 38, a = G.h + 0.1; // kaukainen sorsa ilmestyy taivaalle koiran eteen
  Object.assign(d, {state: 'fly', t: 0, sx: near ? d.x : G.x + Math.sin(a) * 38, sz: near ? d.z : G.z + Math.cos(a) * 38, sy: near ? 0 : 5});
  wings.forEach(w => { w.parent = d.root; w.setEnabled(true); });
}
function flyDuck(d, r) {
  const T = Math.max(0, d.t - 0.6), k = Math.min(1, T / 2.7), e = k * k * (3 - 2 * k), gx = G.x + Math.sin(G.h) * 1.1, gz = G.z + Math.cos(G.h) * 1.1, ox = r.position.x, oz = r.position.z;
  d.x = d.sx + (gx - d.sx) * e; d.z = d.sz + (gz - d.sz) * e; r.position.set(d.x, d.sy * (1 - e) + Math.sin(e * Math.PI) * 2.4 + G.y * e, d.z);
  if (k > 0 && k < 1 && Math.hypot(d.x - ox, d.z - oz) > 1e-3) d.ang = Math.atan2(d.x - ox, d.z - oz);
  r.rotation.set(-0.1, d.ang, Math.sin(d.t * 5) * 0.12); wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(d.t * 24) * 0.8; });
  if (k > 0 && k < 1) spark(d.x, r.position.y + 0.3, d.z, 0.6);
  if (k === 1) { wings.forEach(w => w.setEnabled(false)); Object.assign(d, {state: 'lost', hx: d.x, hz: d.z, tx: d.x, tz: d.z, wait: 2, t: 0}); push(d, 0.35, 0); for (let q = 0; q < 14; q++) spark(d.x, 0.5 + G.y, d.z, 3); }
}
function stepCat(dt) {
  for (const p of sparks) if (p.t > 0) { p.t -= dt; p.vy -= dt * 2; p.m.position.addInPlaceFromFloats(p.vx * dt, p.vy * dt, p.vz * dt); p.m.scaling.setAll(Math.max(0.01, p.t)); if (p.t <= 0) p.m.setEnabled(false); }
  // vekotin koiran selässä
  if (gadget.on) {
    const w = gadget.t > 0; gadget.disc.rotation.z -= dt * (w ? 16 : 1.6); const up = w ? 1.7 + Math.sin(G.t * 8) * 0.25 : 1; gadget.arm.scaling.y = up; gadget.hand.position.y = 0.48 + 0.72 * up; gadget.hand.rotation.z = Math.sin(G.t * (w ? 13 : 3)) * (w ? 0.5 : 0.15); gadget.lever.rotation.z = w ? 0.5 * Math.sin(G.t * 18) : -0.7;
    if (w && (gadget.t -= dt) <= 0) { setGadget(false); for (let k = 0; k < 12; k++) puff(G.x, G.z, 1.2 + G.y, 2); score(); }
  }
  const c = cat, el = $('meow'), on = G.mode === 'play' || G.mode === 'win' || G.mode === 'tauko'; let bub = false;
  if (typeof MP !== 'undefined' && MP.on && !MP.host) {
    cat.zoomT = G.zoom > 0 && DOGS[G.dog].id === 'isle' ? 0 : cat.zoomT + dt;
    const vis = on && c.gone <= 0; c.root.setEnabled(vis);
    if (vis) { c.root.position.set(c.x, 0, c.z); c.root.rotation.y = c.ang; }
    if (G.mode === 'play' && vis && Math.hypot(c.x - G.x, c.z - G.z) < (cat.zoomT < 0.4 ? CAT.reach : 1.1) && G.y < 1.6 && cat.zoomT < 0.4) catCaught();
    el.hidden = true; return;
  }
  cat.zoomT = G.zoom > 0 && DOGS[G.dog].id === 'isle' ? 0 : cat.zoomT + dt;
  if (on && c.gone > 0 && (c.gone -= dt) <= 0) { placeCat(32); if (G.mode === 'play' && c.seen && !gadget.on && toastT < 1.5) say(`Miau! Taikakissa naukuu nyt ${catArea()}.`, 3.5); }
  const far = V(c), vis = on && c.gone <= 0 && far < 90; c.root.setEnabled(vis);
  if (vis) {
    const zoom = c.zoomT < 0.4; c.pop = Math.min(1, c.pop + dt * 3); let go = 0, goal = c.ang;
    if (G.mode === 'play') {
      if (far < 20 && !c.seen) { c.seen = true; score(); say('Taikakissa! Ota se kiinni kolme kertaa, niin saat vekottimen. Vain Islen hepuli on tarpeeksi nopea!', 7); }
      if (far < 20) aloitaAika('aika_taikakissa'); else if (far > 40 && !c.n && ajot.delete('aika_taikakissa')) score(); // kissa jäi rauhaan ennen ensimmäistä kiinniottoa
      if (!c.run && far < CAT.notice) { c.run = true; c.think = 0; play('miau'); if (DOGS[G.dog].id !== 'isle' && c.told < 3 && toastT <= 0) { c.told++; say('Kissa on liian nopea! Vaihda Isleen ja paina Hepuli.', 3); } }
      if (c.run && far > CAT.calm) { c.run = false; c.tx = c.x; c.tz = c.z; c.wait = 1.2; }
      if (zoom && c.run && far > 0.5) { // hepulissa ohjaus auttaa hieman kissan perään
        const a = Math.atan2(c.x - G.x, c.z - G.z) - G.h, q = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(q) < 1.3) G.h += Math.sign(q) * Math.min(Math.abs(q), dt * 2.4);
      }
      if (far < (zoom ? CAT.reach : 1.1) && G.y < 1.6) { if (zoom) catCaught(); else { catPoof(); say('Puff! Kissa katosi. Vain Isle hepulissa saa sen kiinni.', 3.5); } }
    }
    if (c.run) {
      if ((c.think -= dt) <= 0) { // paras pakosuunta: poispäin koirasta ja tilaa edessä
        c.think = 0.12; const away = Math.atan2(c.x - G.x, c.z - G.z); let best = -9;
        for (let i = 0; i < 20; i++) { const a = c.ang + i / 20 * 6.283; let free = 0; while (free < 9 && catFree(c.x + Math.sin(a) * (free + 0.9), c.z + Math.cos(a) * (free + 0.9))) free += 0.9; const s = free / 9 * 2 + Math.cos(a - away) * 1.1 + Math.cos(a - c.ang) * 0.5; if (s > best) { best = s; c.dir = a; } }
      }
      goal = c.dir; go = CAT.flee; if (Math.random() < dt * 26) spark(c.x, 0.7, c.z, 0.7);
    } else {
      const dx = c.tx - c.x, dz = c.tz - c.z, l = Math.hypot(dx, dz);
      if (l > 0.3 && (c.give -= dt) > 0) { goal = Math.atan2(dx, dz); go = CAT.walk; }
      else if ((c.wait -= dt) <= 0) { c.wait = 0.6 + Math.random() * 1.6; for (let k = 0; k < 12; k++) { const a = Math.random() * 6.28, q = 3 + Math.random() * 6, x = c.x + Math.sin(a) * q, z = c.z + Math.cos(a) * q; let ok = true; for (let i = 1; i <= q + 1 && ok; i++) ok = catFree(c.x + Math.sin(a) * i, c.z + Math.cos(a) * i); if (ok) { c.tx = x; c.tz = z; c.give = q / CAT.walk + 1; break; } } }
      if (Math.random() < dt * 2.5) spark(c.x, 1.1, c.z, 0.5);
    }
    const da = Math.atan2(Math.sin(goal - c.ang), Math.cos(goal - c.ang)); c.ang += Math.sign(da) * Math.min(Math.abs(da), dt * (c.run ? 7 : 3.5));
    if (go) { c.x += Math.sin(c.ang) * go * dt; c.z += Math.cos(c.ang) * go * dt; push(c, 0.35, 0); }
    c.ph += dt * (c.run ? 17 : go ? 7 : 0); const s = Math.sin(c.ph), t = G.t;
    c.root.position.set(c.x, c.run ? Math.abs(s) * 0.22 : 0, c.z); c.root.rotation.y = c.ang; c.root.scaling.setAll(0.78 * Math.max(0.01, c.pop));
    c.legs.forEach((n, k) => { n.rotation.x = !go ? 0 : c.run ? (k < 2 ? s : -s) * 0.95 : (k === 0 || k === 3 ? s : -s) * 0.45; });
    c.tail.rotation.set(c.run ? -1.05 : -0.42, 0, Math.sin(t * (c.run ? 9 : 2.2)) * 0.22); c.head.rotation.set(0, go ? 0 : Math.sin(t * 0.9) * 0.5, Math.sin(t * 1.6) * 0.07);
    bub = G.mode === 'play' && c.gone <= 0 && far < 34 && !c.run && t % 4 < 1.6;
    if (bub) { const p = V3.Project(new V3(c.x, 2.3, c.z), B.Matrix.IdentityReadOnly, scene.getTransformMatrix(), cam.viewport); bub = p.z > 0 && p.z < 1 && p.x > 0 && p.x < 1 && p.y > 0; if (bub) el.style.transform = `translate(${p.x * innerWidth}px,${p.y * innerHeight}px) translateY(-100%)`; }
  }
  el.hidden = !bub;
}
