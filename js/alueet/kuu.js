/* ===== KUU: portaali maneesin takana ja kuun maisema piirroksen mukaan ===== */
const moonObstacles = [];
const moonRound = (x, z, r, h, more) => moonObstacles.push({x, z, r, h, ...more});
const moonRoot = new B.TransformNode('kuu', scene);
moonRoot.setEnabled(false);
const earthPortal = {x: MOON.earthPortal.x, z: MOON.earthPortal.z};
const moonPortal = {x: MOON.portal.x, z: MOON.portal.z};
const pinkMoon = {x: MOON.pink.x, z: MOON.pink.z};

function moonHillH(x, z) {
  const d = Math.hypot(x - MOON.hill.x, z - MOON.hill.z);
  if (d >= MOON.hill.r) return 0;
  const k = 1 - d / MOON.hill.r;
  return MOON.hill.h * k * k * (3 - 2 * k);
}
function moonGroundH(x, z) { return moonHillH(x, z); }

function portalMesh(name, x, z, hex) {
  const root = new B.TransformNode(name, scene);
  const ringM = MB.CreateTorus(name + 'r', {diameter: 3.4, thickness: 0.28, tessellation: 28}, scene);
  ringM.material = glow(hex, 0.92); ringM.parent = root; ringM.rotation.x = Math.PI / 2;
  const inner = MB.CreateDisc(name + 'd', {radius: 1.45, tessellation: 28}, scene);
  inner.material = glow(hex, 0.38); inner.material.backFaceCulling = false; inner.parent = root; inner.rotation.x = Math.PI / 2;
  const sparkM = MB.CreateTorus(name + 's', {diameter: 4.1, thickness: 0.08, tessellation: 24}, scene);
  sparkM.material = glow('#fff6c8', 0.7); sparkM.parent = root; sparkM.rotation.x = Math.PI / 2;
  root.position.set(x, 1.85, z);
  return {root, ringM, inner, sparkM};
}
const earthGate = portalMesh('porttiMaa', earthPortal.x, earthPortal.z, '#7a5cff');
const moonGate = portalMesh('porttiKuu', moonPortal.x, moonPortal.z, '#ff8ad4');
moonGate.root.parent = moonRoot;
const earthSign = sign('KUU', earthPortal.x, 4.15, earthPortal.z + 0.2, Math.PI, 3.2);

// Kuun maa: harmaa, kraattereita ja piirroksen kaltaisia tummia kiviä
{
  const maa = paint(MB.CreateGround('kuumaa', {width: 78, height: 78, subdivisions: 28}, scene), '#9a9aa3');
  const pos = maa.getVerticesData(B.VertexBuffer.PositionKind);
  for (let i = 0; i < pos.length; i += 3) pos[i + 1] = moonGroundH(pos[i], pos[i + 2]);
  maa.setVerticesData(B.VertexBuffer.PositionKind, pos);
  maa.createNormals(true); maa.material = toonMat; maa.receiveShadows = true; maa.parent = moonRoot;
  const palat = [];
  for (let i = 0; i < 18; i++) {
    const a = i * 2.17, r = 6 + (i % 5) * 4.2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - pinkMoon.x, z - pinkMoon.z) < 5 || Math.hypot(x, z + 14) < 5) continue;
    palat.push(cyl(0.08, 2.2 + (i % 3) * 0.7, 2.6 + (i % 3) * 0.8, i % 2 ? '#6d6d76' : '#7c7c86', [x, 0.03 + moonGroundH(x, z), z], [0, 0, 0], 16));
    palat.push(cyl(0.05, 1.3, 1.5, '#4e4e58', [x, 0.06 + moonGroundH(x, z), z], [0, 0, 0], 14));
  }
  for (let i = 0; i < 160; i++) {
    const x = (rnd() - 0.5) * 64, z = (rnd() - 0.5) * 64;
    if (Math.hypot(x, z) > 32 || moonHillH(x, z) > 0.4) continue;
    const h = 0.45 + rnd() * 2.1, w = 0.07 + rnd() * 0.12;
    palat.push(box(w, h, 0.07, i % 3 ? '#3a3a42' : '#2a2a32', [x, moonGroundH(x, z) + h / 2, z], [0, rnd() * 3, (rnd() - 0.5) * 0.55]));
  }
  const kivi = meld(palat, 0.02, false); kivi.parent = moonRoot; kivi.freezeWorldMatrix();
}

// Kumpare, jonka päältä ylettyy korkealle sorsalle
{
  const k = MOON.hill, palat = [];
  palat.push(cyl(0.2, k.r * 1.7, k.r * 2.05, '#8b8b94', [k.x, 0.08, k.z], [0, 0, 0], 22));
  palat.push(ball('#a3a3ac', [k.x, k.h * 0.42, k.z], [k.r * 1.55, k.h * 0.95, k.r * 1.55], [0, 0, 0], 14));
  palat.push(ball('#b0b0b8', [k.x - 1.1, k.h * 0.72, k.z + 0.6], [3.2, 1.3, 3.0], [0, 0, 0], 10));
  const m = meld(palat, 0.04); m.parent = moonRoot;
}

// Pienet lohkareet, joiden päälle voi hypätä
const MOON_ROCKS = [[-8.5, -4, 1.15, 1.05], [7.2, 4.8, 1.25, 1.15], [-4.2, 11, 1.05, 0.95], [10.4, 9.2, 1.35, 1.2], [-13, 6, 1.1, 1], [5.5, -12, 1.2, 1.05], [-10, -12, 0.95, 0.85], [16, 2, 1.15, 1.1]];
{
  const palat = [];
  for (const [x, z, r, h] of MOON_ROCKS) {
    palat.push(ball('#7a7a84', [x, h * 0.45, z], [r * 2.1, h, r * 1.9], [0, x, 0], 8));
    palat.push(ball('#5c5c66', [x + r * 0.3, h * 0.7, z - r * 0.2], [r * 1.1, h * 0.55, r], [0, z, 0], 7));
    moonRound(x, z, r * 0.92, h);
  }
  const m = meld(palat, 0.035); m.parent = moonRoot;
}

// Pieni kuuasema ja vaaleanpunainen planeetta, johon sorsat viedään
{
  const palat = [
    cyl(1.6, 3.4, 3.8, '#d9d4cc', [-4.6, 0.8, -10.2], [0, 0, 0], 16),
    ball('#ece7df', [-4.6, 1.7, -10.2], [3.5, 2.2, 3.5], [0, 0, 0], 12),
    box(0.9, 1.3, 0.12, '#7fd3ff', [-4.6, 0.85, -8.35]),
    cyl(2.4, 0.12, 0.12, '#c8c2b8', [-6.4, 1.2, -10.2]),
    ball('#ffd84a', [-6.4, 2.5, -10.2], [0.28, 0.28, 0.28]),
  ];
  const asema = meld(palat, 0.035); asema.parent = moonRoot;
  moonRound(-4.6, -10.2, 1.9, 2.4);
  const pink = meld([
    ball('#ff8ec8', [pinkMoon.x, 0.72, pinkMoon.z], [2.5, 1.7, 2.5], [0, 0, 0], 14),
    ball('#ffb6dc', [pinkMoon.x - 0.35, 1.15, pinkMoon.z + 0.2], [1.1, 0.7, 1.1], [0, 0, 0], 10),
    cyl(0.12, 2.8, 3.1, '#f4a0c8', [pinkMoon.x, 0.06, pinkMoon.z], [0, 0, 0], 18),
  ], 0.04);
  pink.parent = moonRoot;
  moonRound(pinkMoon.x, pinkMoon.z, 1.15, 1.35);
}

// Kelluvat planeetat piirroksen väreillä: sininen, violetti ja kaksi oranssia. Maa näkyy taivaalla.
const moonPlanets = [];
function kelluva(hex, x, y, z, s, piilo) {
  const m = meld([ball(hex, [0, 0, 0], [s, s, s], [0, 0, 0], 14), ball('#ffffff', [s * 0.22, s * 0.18, s * 0.2], [s * 0.28, s * 0.22, s * 0.18], [0, 0, 0], 8)], 0.03, false);
  m.parent = moonRoot; m.position.set(x, y, z); m.receiveShadows = false;
  moonPlanets.push({m, x, y, z, s, piilo: !!piilo, ph: moonPlanets.length});
  return m;
}
kelluva('#4a78e8', -16, 5.6, 6, 2.8);
kelluva('#9a58e0', -7.5, 5.3, 11.5, 2.45, true);
kelluva('#ff9a3a', 2.2, 6.4, 1.5, 2.15);
kelluva('#ffb24a', 15.5, 5.8, 8.5, 3.05);
{
  const maa = meld([ball('#3f8fe0', [0, 0, 0], [4.6, 4.6, 4.6], [0, 0, 0], 16), ball('#4caf50', [1.1, 0.6, 1.4], [2.2, 1.6, 1.8]), ball('#4caf50', [-1.3, -0.4, 1.2], [1.6, 1.3, 1.4]), ball('#ffffff', [0.4, 1.6, 1.5], [1.3, 0.5, 0.8])], 0.03, false);
  maa.parent = moonRoot; maa.position.set(-18, 13.5, 18); maa.receiveShadows = false;
}

// Tähdet
{
  const tahdet = [];
  for (let i = 0; i < 90; i++) {
    const a = rnd() * 6.283, b = rnd() * 1.2 + 0.15, r = 70 + rnd() * 30;
    tahdet.push(ball(i % 7 ? '#fff8dc' : '#cfe4ff', [Math.cos(a) * Math.cos(b) * r, 12 + Math.sin(b) * r * 0.7, Math.sin(a) * Math.cos(b) * r], [0.18 + rnd() * 0.22, 0.18, 0.18], [0, 0, 0], 4));
  }
  const m = meld(tahdet, 0, false); m.parent = moonRoot; m.receiveShadows = false;
}

function stepPortals(dt) {
  WORLD.cool = Math.max(0, WORLD.cool - dt);
  for (const g of [earthGate, moonGate]) {
    g.root.rotation.y += dt * 0.7;
    g.sparkM.rotation.z += dt * 1.4;
    const s = 1 + Math.sin(G.t * 3) * 0.04; g.root.scaling.setAll(s);
  }
  for (const p of moonPlanets) {
    p.m.position.y = p.y + Math.sin(G.t * 0.7 + p.ph) * 0.35;
    p.m.rotation.y += dt * 0.25;
  }
}
