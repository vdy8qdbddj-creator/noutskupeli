// Avoin talo: katto ja kameran puoleiset seinät väistyvät, kun ne ovat kameran ja koiran välissä
function stepHouses(dt) {
  let ins = 0; const cx = cam.position.x, cz = cam.position.z;
  for (const o of openHouses) {
    let cut = false; if (G.mode !== 'menu') for (let k = 0; k <= 12 && !cut; k++) cut = inside(o, cx + (G.x - cx) * k / 12, cz + (G.z - cz) * k / 12, 0.4);
    if (inside(o, G.x, G.z, 0.01)) ins = o.view || 1;
    o.top.setEnabled(!cut);
    for (const w of o.walls) { const e = w.nx ? o.x + w.nx * o.w / 2 : o.z + w.nz * o.d / 2, n = w.nx || w.nz, side = v => (v - e) * n > 0; w.m.setEnabled(!(cut && side(w.nx ? cx : cz) !== side(w.nx ? G.x : G.z)) ); }
  }
  G.ins += (ins - G.ins) * (1 - Math.exp(-4 * dt));
}
function stepDucks(dt) {
  ducks.forEach((d, i) => {
    d.t += dt; const r = d.root; let bubble = false;
    if (d.state === 'lost') {
      if (typeof MP !== 'undefined' && MP.on && !MP.host) {
        r.position.set(d.x, 0, d.z); r.rotation.set(0, d.ang, 0);
        const farG = Math.hypot(d.x - G.x, d.z - G.z); bubble = farG < 24 && d.t % 3 < 1.5;
        if (!G.carry && !G.item && farG < 1.35 && G.y < 1 && G.mode === 'play') mpNappaaSorsa(i);
        const b0 = bubbles[i]; b0.hidden = true; return;
      }
      const lure = G.bait && Math.hypot(G.bait.x - d.x, G.bait.z - d.z) < 32;
      if (lure) { d.tx = G.bait.x; d.tz = G.bait.z; d.hx = d.x; d.hz = d.z; d.wait = 0; }
      else if (Math.hypot(d.tx - d.x, d.tz - d.z) < 0.3 || d.wait > 0) { d.wait -= dt; if (d.wait <= 0) { const a = Math.random() * 6.28; d.tx = d.hx + Math.cos(a) * 1.8; d.tz = d.hz + Math.sin(a) * 1.8; d.wait = 0; d.give = 3; } else { d.tx = d.x; d.tz = d.z; } }
      const dx = d.tx - d.x, dz = d.tz - d.z, l = Math.hypot(dx, dz), go = l > (lure ? 1.3 : 0.3);
      if (go) {
        const v = lure ? 4.2 : 0.9; d.ang = Math.atan2(dx, dz); d.x += dx / l * v * dt; d.z += dz / l * v * dt; push(d, 0.35, 0);
        if (!lure && (d.give -= dt) < 0) { d.tx = d.x; d.tz = d.z; d.wait = 2; }
      } else if (!lure && d.wait <= 0) d.wait = 1.5 + Math.random() * 3;
      r.position.set(d.x, go ? Math.abs(Math.sin(d.t * 11)) * 0.07 : 0, d.z); r.rotation.set(0, d.ang, go ? Math.sin(d.t * 11) * 0.16 : 0);
      const far = Math.hypot(d.x - G.x, d.z - G.z); bubble = far < 24 && d.t % 3 < 1.5;
      if (bubble && !d.said) play('quack'); d.said = bubble;
      if (!G.carry && !G.item && far < 1.35 && G.y < 1 && G.mode === 'play') {
        if (typeof MP !== 'undefined' && MP.on) mpNappaaSorsa(i);
        else { aloitaAika('aika_sorsat'); G.carry = d; dist = pondField; d.state = 'carry'; r.parent = dogs[G.dog].mouth; r.position.set(0, -0.12, 0.06); r.rotation.set(0, Math.PI / 2, 0); r.scaling.setAll(1.15); play('pickup'); say('Sorsa hellästi suussa. Seuraa valoja Puistolammelle!', 4); bubble = false; }
      }
    } else if (d.state === 'fly') flyDuck(d, r);
    else if (d.state === 'drop') {
      const k = Math.min(1, d.t / 0.9); r.position.set(d.x + (d.tx - d.x) * k, 0.9 * (1 - k) + Math.sin(k * Math.PI) * 1.3 + 0.02, d.z + (d.tz - d.z) * k); r.rotation.set(0, d.ang, 0);
      if (k === 1) { d.state = 'swim'; d.t = Math.atan2(d.tz, d.tx) * 4; for (let q = 0; q < 6; q++) puff(d.tx, d.tz, 0.3, 2.5); play('splash'); if (G.saved === 6) finish(); }
    } else if (d.state === 'swim') {
      const a = d.t * 0.25 + (G.mode === 'menu' ? i : 0), R = 5.2 + (i % 3) * 1.1; const tx = Math.cos(a) * R, tz = Math.sin(a) * R, k = G.mode === 'menu' ? 1 : Math.min(1, dt * 1.5);
      d.x += (tx - d.x) * k; d.z += (tz - d.z) * k; r.parent = null; r.position.set(d.x, -0.02 + Math.sin(d.t * 2.5) * 0.04, d.z); r.rotation.set(0, -a, 0); r.scaling.setAll(DUCK_SCALE);
    }
    const b = bubbles[i]; let show = false;
    if (bubble && G.mode === 'play') {
      const p = V3.Project(new V3(d.x, 1.4, d.z), B.Matrix.IdentityReadOnly, scene.getTransformMatrix(), cam.viewport), w = innerWidth, h = innerHeight;
      show = p.z > 0 && p.z < 1 && p.x > 0 && p.x < 1 && p.y > 0; if (show) b.style.transform = `translate(${p.x * w}px,${p.y * h}px) translateY(-100%)`;
    }
    b.hidden = !show;
  });
}
function finish() {
  const yhteinen = typeof MP !== 'undefined' && MP.on;
  if (yhteinen) { if (MP.juhlittu) return; MP.juhlittu = true; } // voitto juhlitaan vain kerran
  G.mode = 'win';
  if (yhteinen && P.nimi) { const vanha = P.nimi; P.nimi = mpJoukkue() || vanha; var tulos = MP.host ? tehtavaValmis('aika_sorsat') : (MP.tulos || ''); P.nimi = vanha; }
  else var tulos = tehtavaValmis('aika_sorsat');
  score(); play('win');
  $('win').querySelector('h2').textContent = 'Kaikki sorsat turvassa!';
  $('wintext').textContent = yhteinen ? `Joukkue nouti kaikki kuusi sinisorsaa kotiin. Aika ${tulos} Seikkailu jatkuu, jos haluatte!` : `Koirat noutivat kaikki kuusi sinisorsaa kotiin. Aika ${tulos} Seikkailu jatkuu, jos haluatte!`;
  document.querySelectorAll('#win i').forEach(i => i.remove());
  $('win').insertAdjacentHTML('afterbegin', Array.from({length: 36}, (_, i) => `<i style="left:${i * 2.8}%;background:${PET[i % 5]};animation-delay:-${(i * 1.7) % 4}s"></i>`).join(''));
  setTimeout(() => { if (G.mode === 'win') $('win').hidden = false; }, 1200);
}
