/* ===== AVARUUSKENTTÄ: kypärät, avaruussorsat, palkinnot ===== */
const KUUSAVU = muisti.lue('avaruus', {merkki: false, hyppy: 0});
if (!KUUSAVU.merkki) KUUSAVU.hyppy = 0;
const lasi = (() => { const m = new B.StandardMaterial('kypärä', scene); m.diffuseColor = new B.Color3(0.75, 0.9, 1); m.emissiveColor = new B.Color3(0.25, 0.4, 0.55); m.alpha = 0.28; m.backFaceCulling = false; m.specularColor = new B.Color3(0.8, 0.9, 1); return m; })();
function teeKypara(par, y, s) {
  const root = new B.TransformNode('kypara', scene); root.parent = par; root.position.y = y;
  const pallo = MB.CreateSphere('kyp', {diameter: s, segments: 12}, scene); pallo.material = lasi; pallo.parent = root;
  const vanne = MB.CreateTorus('vanne', {diameter: s * 0.92, thickness: s * 0.08, tessellation: 16}, scene);
  vanne.material = glow('#dfe8f2', 0.95); vanne.parent = root; vanne.rotation.x = Math.PI / 2; vanne.position.y = -s * 0.28;
  root.setEnabled(false); return root;
}
const dogHats = dogs.map(d => teeKypara(d.head, 0.08, 1.22));
const folkHats = people.map(p => teeKypara(p.head, 0.06, 0.78));
function naytaKyparat(on) {
  dogHats.forEach(h => h.setEnabled(on));
  folkHats.forEach(h => h.setEnabled(on));
  if (typeof MP !== 'undefined') for (const v of MP.vieraat || []) {
    (v.koira.kypara ??= teeKypara(v.koira.head, 0.08, 1.22)).setEnabled(on && v.elossa);
  }
}

function buildSpaceDuck(i) {
  const d = buildDuck(i % 2 === 0);
  const hat = teeKypara(d.root, 0.92, 0.62); hat.setEnabled(true);
  d.root.setEnabled(false); d.root.scaling.setAll(DUCK_SCALE);
  return {...d, hat, state: 'fly', x: 0, y: 2, z: 0, ang: 0, t: i * 0.7, kind: i};
}
const spaceDucks = Array.from({length: 8}, (_, i) => buildSpaceDuck(i));
$('bubbles').insertAdjacentHTML('beforeend', spaceDucks.map(() => '<span class="quack" hidden>Kvaak!</span>').join(''));
const moonBubbles = [...$('bubbles').children].slice(6);

// Jokaisella sorsalla oma rata. 6 on kukkulan yllä, 7 piilossa violetin planeetan takana.
function duckPath(i, t) {
  if (i === 0) return {x: Math.cos(t * 0.7) * 6.5, y: 2.35 + Math.sin(t * 1.4) * 0.35, z: -8 + Math.sin(t * 0.7) * 5.2};
  if (i === 1) return {x: 8 + Math.sin(t * 0.85) * 5.5, y: 2.7 + Math.sin(t * 1.7) * 0.4, z: 2 + Math.sin(t * 1.7) * 4.2};
  if (i === 2) return {x: -11 + Math.sin(t * 0.55) * 2.2, y: 2.1 + (Math.sin(t * 1.15) * 0.5 + 0.5) * 2.3, z: 3 + Math.cos(t * 0.55) * 2.2};
  if (i === 3) return {x: 7.2 + Math.cos(t * 0.9) * 3.4, y: 2.9 + Math.sin(t * 1.8) * 0.3, z: 4.8 + Math.sin(t * 0.9) * 3.4};
  if (i === 4) { const a = t * 0.75; return {x: -3 + Math.sin(a) * 7, y: 3.15 + Math.sin(a * 2) * 0.45, z: -2 + Math.sin(a * 2) * 3.6}; }
  if (i === 5) return {x: -4.2 + Math.cos(t * 0.6) * 2.6, y: 2.4 + (Math.sin(t * 1.35) * 0.5 + 0.5) * 2.5, z: 11 + Math.sin(t * 0.6) * 2.4};
  if (i === 6) return {x: MOON.hill.x + Math.cos(t * 0.65) * 3.2, y: 7.35 + Math.sin(t * 1.2) * 0.35, z: MOON.hill.z + Math.sin(t * 0.65) * 3.2};
  const p = moonPlanets.find(q => q.piilo) || {x: -7.5, y: 6.6, z: 11.5};
  return {x: p.x + Math.sin(t * 0.8) * 0.7, y: 4.55 + Math.sin(t * 1.5) * 0.2, z: p.z + 2.85 + Math.cos(t * 0.8) * 0.45};
}

const earthSky = {clear: scene.clearColor.clone(), fog: scene.fogColor.clone(), start: scene.fogStart, end: scene.fogEnd, hemi: hemi.intensity, sun: sun.intensity, ground: ground.isEnabled()};
let earthMeshes = null;
function kuuluu(m, juuri) { let p = m; while (p) { if (p === juuri) return true; p = p.parent; } return false; }
function kokoaMaa() {
  if (earthMeshes) return;
  const hahmot = [...dogs.map(d => d.root), ...people.map(p => p.root), ...horses.map(h => h.root), cat.root, gadget.root, ...ducks.map(d => d.root), ...spaceDucks.map(d => d.root), ...(typeof MP !== 'undefined' ? MP.vieraat.flatMap(v => v.koirat.filter(Boolean).map(k => k.root)) : [])];
  earthMeshes = scene.meshes.filter(m => {
    if (!m || kuuluu(m, moonRoot) || kuuluu(m, moonGate.root) || kuuluu(m, earthGate.root)) return false;
    return !hahmot.some(r => kuuluu(m, r));
  });
}
function naytaMaa(on) {
  kokoaMaa();
  for (const m of earthMeshes) if (m) m.setEnabled(on);
  ground.setEnabled(on);
  moonRoot.setEnabled(!on);
  earthGate.root.setEnabled(on); earthSign.setEnabled(on);
  clouds.forEach(c => c.setEnabled(on));
  trees.forEach(t => t.m.setEnabled(on && t.k > 0.02));
  dogs.forEach((d, k) => d.root.setEnabled(G.mode === 'menu' || k === G.dog));
  if (gadget.on) gadget.root.setEnabled(true);
}
function asetaTaivas(kuu) {
  if (kuu) {
    const c = B.Color3.FromHexString('#070814');
    scene.clearColor = B.Color4.FromColor3(c, 1); scene.fogColor = c; scene.fogStart = 70; scene.fogEnd = 160;
    hemi.intensity = 0.55; hemi.groundColor = new B.Color3(0.78, 0.74, 1.2); sun.diffuse = new B.Color3(0.58, 0.6, 0.7); sun.intensity = 0.72;
    document.body.style.background = '#070814';
  } else {
    scene.clearColor = earthSky.clear.clone(); scene.fogColor = earthSky.fog.clone(); scene.fogStart = earthSky.start; scene.fogEnd = earthSky.end;
    hemi.intensity = earthSky.hemi; hemi.groundColor = MAAN_VARJO.clone(); sun.diffuse = AURINKO.clone(); sun.intensity = earthSky.sun;
    document.body.style.background = '#9bd6f7';
  }
}
function piilotaMaanOliot(kuu) {
  people.forEach(p => p.root.setEnabled(!kuu && G.mode !== 'menu'));
  horses.forEach(h => h.root.setEnabled(!kuu && G.mode !== 'menu'));
  cat.root.setEnabled(!kuu && cat.gone <= 0 && G.mode !== 'menu');
  ducks.forEach(d => { if (kuu) d.root.setEnabled(false); });
  spaceDucks.forEach(d => d.root.setEnabled(kuu && d.state === 'fly'));
  beam.setEnabled(false); trail.forEach(m => m.setEnabled(false));
}

function tallennaAvaruus() { muisti.tallenna('avaruus', KUUSAVU); }
function paivitaPalkinnot() {
  const merkki = $('merkki'), hyp = $('hyppyja');
  if (merkki) { merkki.hidden = !KUUSAVU.merkki; merkki.textContent = 'Avaruusmerkki'; }
  if (hyp) {
    const nayta = !WORLD.kuu && KUUSAVU.hyppy > 0 && G.mode === 'play';
    hyp.hidden = !nayta; hyp.textContent = `Hyppylaite ${KUUSAVU.hyppy}`;
  }
  if ($('jump')) $('jump').textContent = !WORLD.kuu && KUUSAVU.hyppy > 0 ? 'Iso' : 'Hyppy';
}
function nollaaAvaruus() {
  WORLD.saved = 0; WORLD.palkittu = false;
  spaceDucks.forEach((d, i) => { d.state = 'fly'; d.root.parent = null; d.root.scaling.setAll(DUCK_SCALE); d.root.setEnabled(false); d.t = i * 0.7; });
  if (G.carry && spaceDucks.includes(G.carry)) G.carry = null;
}

function meneKuuhun() {
  if (WORLD.kuu || WORLD.cool > 0) return;
  WORLD.kuu = true; WORLD.cool = 1.4;
  G.x = moonPortal.x; G.z = moonPortal.z + 3.2; G.y = 0; G.vy = 0; G.air = false; G.v = 0; G.h = 0;
  naytaMaa(false); asetaTaivas(true); naytaKyparat(true); piilotaMaanOliot(true);
  spaceDucks.forEach(d => { if (d.state === 'fly') d.root.setEnabled(true); });
  score(); paivitaPalkinnot();
  say('Tervetuloa kuuhun! Hypyt ovat isoja ja leijuvia. Nappaa avaruussorsat hyppäämällä.', 5);
}
function palaaMaahan() {
  if (!WORLD.kuu || WORLD.cool > 0) return;
  if (G.carry && spaceDucks.includes(G.carry)) return say('Vie avaruussorsa ensin vaaleanpunaiselle planeetalle!', 3);
  WORLD.kuu = false; WORLD.cool = 1.4;
  G.x = earthPortal.x; G.z = earthPortal.z + 3.4; G.y = 0; G.vy = 0; G.air = false; G.v = 0; G.h = Math.PI;
  naytaMaa(true); asetaTaivas(false); naytaKyparat(false); piilotaMaanOliot(false);
  ducks.forEach(d => d.root.setEnabled(d.state !== 'carry' || G.carry === d));
  score(); paivitaPalkinnot();
  say(KUUSAVU.hyppy ? `Takaisin kotona. Hyppylaitteessa on ${KUUSAVU.hyppy} isoa hyppyä.` : 'Takaisin kotikylään!', 4);
}

function nappaaAvaruus(i) {
  const d = spaceDucks[i]; if (!d || d.state !== 'fly' || G.carry || G.item) return;
  if (typeof MP !== 'undefined' && MP.on) return mpNappaaAvaruus(i);
  aloitaAika('aika_avaruussorsat');
  G.carry = d; d.state = 'carry'; d.root.parent = dogs[G.dog].mouth; d.root.position.set(0, -0.12, 0.06); d.root.rotation.set(0, Math.PI / 2, 0); d.root.scaling.setAll(1.15);
  play('pickup'); say('Avaruussorsa hellästi suussa. Vie se vaaleanpunaiselle planeetalle!', 4);
}
function palautaAvaruus() {
  if (!G.carry || !spaceDucks.includes(G.carry)) return;
  if (typeof MP !== 'undefined' && MP.on) return mpTuoAvaruus();
  const d = G.carry; G.carry = null; WORLD.saved++;
  d.state = 'home'; d.root.parent = null; d.root.scaling.setAll(DUCK_SCALE); d.root.setEnabled(false);
  score(); play('splash');
  if (WORLD.saved < 8) say(`Avaruussorsa on turvassa! Vielä ${8 - WORLD.saved} etsittävänä.`);
  else avaruusValmis();
}
function avaruusValmis() {
  const tulos = !(typeof MP !== 'undefined' && MP.on && !MP.host) ? tehtavaValmis('aika_avaruussorsat') : (MP.tulos || '');
  const eka = !KUUSAVU.merkki;
  KUUSAVU.merkki = true; if (eka || KUUSAVU.hyppy <= 0) KUUSAVU.hyppy = 3; tallennaAvaruus();
  WORLD.palkittu = true; play('win'); score(); paivitaPalkinnot();
  G.mode = 'win';
  $('win').querySelector('h2').textContent = 'Kaikki avaruussorsat turvassa!';
  $('wintext').textContent = `Sait avaruusmerkin ja hyppylaitteen. Hyppylaitteella saat kolme isoa hyppyä tavallisessa maailmassa. ${tulos}`.trim();
  document.querySelectorAll('#win i').forEach(i => i.remove());
  $('win').insertAdjacentHTML('afterbegin', Array.from({length: 36}, (_, i) => `<i style="left:${i * 2.8}%;background:${['#ffd84a', '#7fd3ff', '#ff8ec8', '#ffffff', '#c9a0ff'][i % 5]};animation-delay:-${(i * 1.7) % 4}s"></i>`).join(''));
  setTimeout(() => { if (G.mode === 'win') $('win').hidden = false; }, 900);
}

function stepAvaruus(dt) {
  stepPortals(dt);
  if (G.mode === 'play' && WORLD.cool <= 0) {
    if (!WORLD.kuu && Math.hypot(G.x - earthPortal.x, G.z - earthPortal.z) < 2.1) meneKuuhun();
    else if (WORLD.kuu && Math.hypot(G.x - moonPortal.x, G.z - moonPortal.z) < 2.1) palaaMaahan();
  }
  const host = !(typeof MP !== 'undefined' && MP.on && !MP.host);
  if (host) spaceDucks.forEach((d, i) => { if (d.state === 'fly') { d.t += dt; const p = duckPath(i, d.t); d.x = p.x; d.y = p.y; d.z = p.z; d.ang = Math.atan2(duckPath(i, d.t + 0.05).x - p.x, duckPath(i, d.t + 0.05).z - p.z); } });
  if (!WORLD.kuu) {
    if (G.mode === 'play' && !WORLD.vihje && Math.hypot(G.x - earthPortal.x, G.z - earthPortal.z) < 14) { WORLD.vihje = true; say('Maneesin takana hohtaa portaali. Siitä pääsee kuuhun!', 4); }
    spaceDucks.forEach(d => { if (d.state !== 'carry') d.root.setEnabled(false); });
    paivitaPalkinnot(); return;
  }
  naytaKyparat(true);
  spaceDucks.forEach((d, i) => {
    if (!host) d.t += dt;
    if (d.state === 'fly') {
      d.root.parent = null; d.root.setEnabled(true); d.root.position.set(d.x, d.y, d.z); d.root.rotation.set(0.1, d.ang, Math.sin(d.t * 8) * 0.12); d.root.scaling.setAll(DUCK_SCALE);
      const dx = d.x - G.x, dy = d.y - (G.y + 0.9), dz = d.z - G.z, far = Math.hypot(dx, dy, dz);
      if (G.mode === 'play' && !G.carry && !G.item && (G.air || G.y > 0.7) && far < 1.85) nappaaAvaruus(i);
      const b = moonBubbles[i]; let show = false;
      if (G.mode === 'play' && Math.hypot(d.x - G.x, d.z - G.z) < 22) {
        const q = V3.Project(new V3(d.x, d.y + 1.1, d.z), B.Matrix.IdentityReadOnly, scene.getTransformMatrix(), cam.viewport);
        show = q.z > 0 && q.z < 1 && q.x > 0 && q.x < 1 && q.y > 0; if (show) b.style.transform = `translate(${q.x * innerWidth}px,${q.y * innerHeight}px) translateY(-100%)`;
      }
      b.hidden = !show;
    } else if (d.state === 'carry') moonBubbles[i].hidden = true;
    else { d.root.setEnabled(false); moonBubbles[i].hidden = true; }
  });
  if (G.mode === 'play' && G.carry && spaceDucks.includes(G.carry) && Math.hypot(G.x - pinkMoon.x, G.z - pinkMoon.z) < 2.8 && G.y < 2.4) palautaAvaruus();
  paivitaPalkinnot();
}

function moonSkillHint() {
  if (!WORLD.kuu) return false;
  const lost = spaceDucks.filter(d => d.state === 'fly');
  const id = DOGS[G.dog].id;
  if (id !== 'isle' && !lost.length) { say(G.carry ? 'Viimeinen avaruussorsa on jo suussa. Vie se vaaleanpunaiselle planeetalle!' : 'Kaikki avaruussorsat on löydetty!'); return true; }
  if (id === 'ansa') {
    const near = lost.map(d => [Math.hypot(d.x - G.x, d.y - G.y, d.z - G.z), d]).sort((a, b) => a[0] - b[0]);
    if (!near.length) { say('Kaikki avaruussorsat on löydetty!'); return true; }
    G.cd[G.dog] = DOGS[G.dog].cooldown; play('skill'); G.sniff = 1.1; G.v = 0; G.arrowT = 7;
    const [dist, k] = near[0]; G.arrowA = Math.atan2(k.x - G.x, k.z - G.z);
    const piilo = spaceDucks[7] && k === spaceDucks[7];
    say(piilo ? 'Haju vie planeetan taakse. Yksi sorsa piileskelee siellä!' : dist < 10 ? 'Avaruussorsa on ihan lähellä, hyppää!' : 'Avaruussorsan haju tuolta suunnalta.');
    return true;
  }
  if (id === 'sinttu') { G.cd[G.dog] = DOGS[G.dog].cooldown; play('skill'); G.squat = 1.1; G.v = 0; say('Avaruussorsat eivät haista kakkua kuussa. Hyppää niiden luo!', 3); return true; }
  if (id === 'isle') { G.cd[G.dog] = DOGS[G.dog].cooldown; play('skill'); G.zoom = 4; say('Hepulikohtaus!', 1.6); return true; }
  return false;
}

// Maailma takaisin Maahan, kun peli alkaa tai palataan valikkoon
const vanhaStart = start, vanhaMenu = menu, vanhaSkill = skill, vanhaScore = piirraTilanne, vanhaChoose = choose;
start = function (i, mp) {
  if (WORLD.kuu) { WORLD.kuu = false; naytaMaa(true); asetaTaivas(false); naytaKyparat(false); }
  nollaaAvaruus(); WORLD.cool = 0; vanhaStart(i, mp); paivitaPalkinnot();
};
menu = function () {
  if (WORLD.kuu) { WORLD.kuu = false; naytaMaa(true); asetaTaivas(false); naytaKyparat(false); }
  nollaaAvaruus(); vanhaMenu(); paivitaPalkinnot();
};
skill = function () {
  if (G.mode !== 'play' || G.cd[G.dog] > 0 || G.air) return;
  if (WORLD.kuu && moonSkillHint()) return;
  vanhaSkill();
};
choose = function (i) { vanhaChoose(i); naytaKyparat(WORLD.kuu); };
piirraTilanne = function () {
  if (WORLD.kuu) {
    const loppu = '<small class="avaa">Tulokset ›</small>';
    $('score').innerHTML = `Avaruussorsat ${WORLD.saved} / 8${kello('aika_avaruussorsat')}` + (KUUSAVU.merkki ? '<small>✓ Avaruusmerkki</small>' : '') + loppu;
    return;
  }
  vanhaScore();
  if (KUUSAVU.merkki) $('score').insertAdjacentHTML('beforeend', '<small>✓ Avaruusmerkki</small>');
};
