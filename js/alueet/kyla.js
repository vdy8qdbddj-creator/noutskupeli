// Kylä

function house(x, z, w, d, hex, roof, turn) {
  const h = 3.4, [bw, bd] = turn ? [d, w] : [w, d], ry = turn ? Math.PI / 2 : 0, parts = [];
  const at = (lx, y, lz) => turn ? [x + lz, y, z - lx] : [x + lx, y, z + lz];
  const add = (m, lx, y, lz) => { m.position.set(...at(lx, y, lz)); m.rotation.y = ry; parts.push(m); };
  add(box(w, h, d, hex), 0, h / 2, 0); add(box(w + 0.3, 0.4, d + 0.3, '#a9a3b8'), 0, 0.2, 0);
  add(gable(w + 0.02, 2.4, d - 0.05, hex), 0, h, 0); add(gable(w + 1.3, 2.75, d + 1, roof), 0, h + 0.12, 0);
  add(box(0.8, 1.7, 0.8, '#b8604c'), w * 0.25, h + 2.2, d * 0.2);
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) add(box(0.28, h, 0.28, '#fff8ea'), s * w / 2, h / 2, e * d / 2);
    for (const lx of [-w * 0.3, w * 0.3]) { add(box(1.3, 1.3, 0.12, '#fff8ea'), lx, 1.9, s * (d / 2 + 0.05)); add(box(1, 1, 0.14, '#8fdcff'), lx, 1.9, s * (d / 2 + 0.08)); }
    add(box(0.12, 1.3, 1.3, '#fff8ea'), s * (w / 2 + 0.05), 1.9, 0); add(box(0.14, 1, 1, '#8fdcff'), s * (w / 2 + 0.08), 1.9, 0);
  }
  add(box(1.3, 2.3, 0.14, '#3f7f8c'), 0, 1.2, -d / 2 - 0.07);
  S(x, z, ...parts); block(x, z, bw + 0.3, bd + 0.3, 7);
}
const RED = '#c8463a', YEL = '#f6c95a', CRM = '#f3e3c0', BLU = '#7fb2d9';
house(-66, 20, 8, 7, YEL, '#8d4a3c', true); house(-48, -14, 7, 8, BLU, '#5b5566', true);
house(-66, -16, 7, 9, RED, '#4e4a5c'); house(-47, -42, 8, 7, CRM, '#a34a3a'); house(-68, -40, 8, 8, YEL, '#5b5566', true);
house(-47, 40, 7, 8, CRM, '#8d4a3c', true); house(-69, 40, 9, 8, RED, '#4e4a5c'); house(-78, 27, 6, 6, BLU, '#8d4a3c');
// Talo, jonka sisään pääsee: seinät ja katto ovat erillisiä, jotta kameran edessä olevat voi piilottaa
const openHouses = [];
function openHouse(x, z, w, d, hex, roof) {
  const H = 3.2, T = 0.3, a = w / 2, b = d / 2, G2 = 1.2, IN = '#fbeed2', walls = [];
  const wall = (nx, nz, parts) => walls.push({nx, nz, m: meld(parts, 0.04)});
  const win = (lx, lz, side) => side ? [box(0.12, 1.3, 1.3, '#fff8ea', [x + lx, 1.9, z + lz]), box(0.16, 1, 1, '#8fdcff', [x + lx, 1.9, z + lz])] : [box(1.3, 1.3, 0.12, '#fff8ea', [x + lx, 1.9, z + lz]), box(1, 1, 0.16, '#8fdcff', [x + lx, 1.9, z + lz])];
  const seg = a - G2, sx = G2 + seg / 2, fr = [];
  for (const s of [-1, 1]) {
    fr.push(box(seg, H, 0.16, hex, [x + s * sx, H / 2, z - b - 0.08]), lit(box(seg - 0.2, H, 0.14, IN, [x + s * (sx - 0.05), H / 2, z - b + 0.07]), 1.4), ...win(s * w * 0.35, -b - 0.18), ...win(s * w * 0.35, -b + 0.16),
      box(0.2, 2.6, 0.5, '#fff8ea', [x + s * G2, 1.3, z - b]), box(1.1, 2.4, 0.12, '#3f7f8c', [x + s * (G2 + 0.25), 1.22, z - b - 0.75], [0, s * 1.15, 0]), ball('#ffd84a', [x + s * (G2 + 0.36), 1.2, z - b - 1.1], [0.16, 0.16, 0.16]),
      box(0.28, H, 0.28, '#fff8ea', [x + s * a, H / 2, z - b]));
    block(x + s * sx, z - b, seg, T, 7, {noCam: 1});
    wall(s, 0, [box(0.16, H, d, hex, [x + s * (a + 0.08), H / 2, z]), lit(box(0.14, H, d - 0.2, IN, [x + s * (a - 0.07), H / 2, z]), 1.4), ...win(s * (a + 0.18), 0.4, 1), ...win(s * (a - 0.16), 0.4, 1), box(0.28, H, 0.28, '#fff8ea', [x + s * a, H / 2, z + b])]);
    block(x + s * a, z, T, d, 7, {noCam: 1});
  }
  fr.push(box(G2 * 2 + 0.2, H - 2.5, 0.3, hex, [x, (H + 2.5) / 2, z - b]), box(G2 * 2 + 0.5, 0.2, 0.5, '#fff8ea', [x, 2.6, z - b]));
  wall(0, -1, fr);
  wall(0, 1, [box(w, H, 0.16, hex, [x, H / 2, z + b + 0.08]), lit(box(w - 0.2, H, 0.14, IN, [x, H / 2, z + b - 0.07]), 1.4), ...win(-2.2, b + 0.18), ...win(-2.2, b - 0.16)]);
  block(x, z + b, w, T, 7, {noCam: 1});
  const top = meld([gable(w + 0.02, 2.4, d - 0.05, hex, [x, H, z]), gable(w + 1.3, 2.75, d + 1, roof, [x, H + 0.12, z]), box(0.8, 1.7, 0.8, '#b8604c', [x + w * 0.25, H + 2.2, z + d * 0.2])], 0.04);
  openHouses.push({x, z, w, d, walls, top});
  keepFree.push({x, z, w: w + 5, d: d + 5}, {x, z: z / 2 - 2, w: 6, d: z});
  // lattia, matot ja polku ovelle
  rug(x, z, w - 0.1, d - 0.1, '#d9a56c', 0.06); for (let i = -4; i <= 4; i++) rug(x + i * 0.98, z, 0.05, d - 0.2, '#b98450', 0.075);
  F(x, z, cyl(0.03, 3.4, 3.4, '#ef8f6b', [x - 0.6, 0.085, z - 0.2], [0, 0, 0], 28), cyl(0.03, 2.6, 2.6, '#fff3d9', [x - 0.6, 0.1, z - 0.2], [0, 0, 0], 28));
  rug(x, (z - b + 1.6) / 2, 2.2, z - b - 1.6, DIRT, 0.055); rug(x, z - b - 0.75, 1.8, 0.9, '#c8463a', 0.09);
  // kalusteet: [x, z, w, d, h] talon keskeltä mitattuna; matalien päälle voi hypätä
  const fur = (lx, lz, fw, fd, h, ...parts) => { S(x, z, ...parts.map(m => { m.position.x += x + lx; m.position.z += z + lz; return m; })); block(x + lx, z + lz, fw, fd, h, {noCam: 1}); };
  fur(-1.9, 3.1, 2.7, 1, 0.55, box(2.7, 0.5, 1, '#4a90e2', [0, 0.3, 0]), box(2.7, 0.75, 0.28, '#3d7cc6', [0, 0.75, 0.36]), box(0.28, 0.75, 1, '#3d7cc6', [-1.3, 0.42, 0]), box(0.28, 0.75, 1, '#3d7cc6', [1.3, 0.42, 0]), ball('#ffd84a', [-0.8, 0.78, 0.1], [0.55, 0.5, 0.25], [-0.3, 0, 0.2]));
  fur(3.2, 2.1, 1.9, 3, 0.6, box(1.9, 0.34, 3, '#a87850', [0, 0.25, 0]), box(1.8, 0.2, 2.9, '#fff8ea', [0, 0.5, 0]), box(1.86, 0.1, 1.9, '#ff7eb6', [0, 0.58, -0.5]), box(1.9, 1.2, 0.14, '#a87850', [0, 0.6, 1.5]), ball('#ffffff', [0, 0.66, 1.05], [1.2, 0.26, 0.6]));
  fur(-3.9, -1.6, 0.9, 2.9, 1.0, box(0.8, 0.9, 2.9, '#fff8ea', [0, 0.45, 0]), box(0.9, 0.1, 2.9, '#a87850', [0, 0.95, 0]), cyl(0.3, 0.45, 0.4, '#ef4136', [0, 1.15, 0.7]), cyl(0.04, 0.5, 0.5, '#34303c', [0, 1.02, 0.7]), cyl(0.04, 0.5, 0.5, '#34303c', [0, 1.02, 0]), box(0.5, 0.05, 0.7, '#9fd6ee', [0, 1.0, -0.9]));
  fur(-3.8, 0.45, 1, 1, 2.3, box(1, 2, 0.95, '#bfe6e0', [0, 1, 0]), box(0.04, 0.05, 0.9, '#6d6a80', [0.51, 1.3, 0]), box(0.08, 0.4, 0.07, '#6d6a80', [0.53, 1.6, -0.3]));
  fur(2.8, -2.2, 1.7, 1.2, 0.85, cyl(0.1, 1.8, 1.8, '#c98d55', [0, 0.8, 0], [0, 0, 0], 20), cyl(0.75, 0.2, 0.5, '#a87850', [0, 0.38, 0]), cyl(0.28, 0.6, 0.6, '#fff3d9', [0, 0.99, 0], [0, 0, 0], 16), cyl(0.08, 0.64, 0.64, '#ff9ecb', [0, 1.15, 0], [0, 0, 0], 16), ball('#ef4136', [0, 1.24, 0], [0.14, 0.14, 0.14]));
  fur(0.9, 3.5, 1.7, 0.6, 2.3, box(1.7, 2, 0.5, '#a87850', [0, 1, 0]), ...[0.5, 1.05, 1.6].flatMap(y => [box(1.5, 0.4, 0.06, '#6b4a30', [0, y, -0.24]), ...[0, 1, 2, 3, 4, 5].map(k => box(0.16, 0.3 + (k % 3) * 0.03, 0.1, PET_[(k + Math.round(y * 3)) % 5], [-0.55 + k * 0.21, y - 0.03, -0.28]))]));
  F(x, z, cyl(0.16, 1.5, 1.6, '#3f7f8c', [x + 3.3, 0.12, z - 0.35], [0, 0, 0], 20), cyl(0.06, 1.1, 1.1, '#fff3d9', [x + 3.3, 0.2, z - 0.35], [0, 0, 0], 20));
  for (const s of [-1, 1]) { const px = x + s * 3.4, pz = z - b - 0.7; S(x, z, cyl(0.45, 0.6, 0.42, '#c8694a', [px, 0.23, pz]), ball('#4fae4b', [px, 0.6, pz], [0.65, 0.5, 0.65]), ...[0, 1, 2, 3].map(k => ball(PET_[k], [px + Math.cos(k * 1.6) * 0.22, 0.82, pz + Math.sin(k * 1.6) * 0.22], [0.2, 0.2, 0.2], [0, 0, 0], 4))); round(px, pz, 0.32, 0.7); }
}
const PET_ = ['#ff7eb6', '#ffd84a', '#ffffff', '#b98cff', '#ff6b4a'];
openHouse(-48.5, 21, 9, 8, RED, '#5b5566');
function fence(x, z, len, along) {
  const p = [];
  for (let i = -len / 2; i <= len / 2 + 0.01; i += 0.8) p.push(box(along ? 0.36 : 0.12, 1, along ? 0.12 : 0.36, '#fffaf0', along ? [x + i, 0.5, z] : [x, 0.5, z + i]));
  for (const y of [0.35, 0.75]) p.push(box(along ? len : 0.08, 0.12, along ? 0.08 : len, '#fffaf0', [x, y, z]));
  S(x, z, ...p); block(x, z, along ? len + 0.3 : 0.2, along ? 0.2 : len + 0.3, 0.75, {thin: 1});
}
fence(-47, 28, 10, 1); fence(-41, 21, 10, 0); fence(-66, 27, 10, 1); fence(-48, -21, 9, 1); fence(-73, -16, 9, 0); fence(-66, -47, 11, 1); fence(-41, -42, 9, 0); fence(-69, 32, 9, 1);
for (const [x, z] of [[-76, -28], [-79, -25], [-60, 34]]) { S(x, z, cyl(1.7, 1.9, 1.9, '#f0c24f', [x, 0.95, z], [Math.PI / 2, 0.5, 0], 16)); round(x, z, 1.1, 1.9); }
for (const [x, z] of [[-53, 6], [-61, -6], [-61, 27]]) { S(x, z, cyl(1.2, 0.12, 0.12, '#8a5a3b', [x, 0.6, z]), box(0.5, 0.4, 0.7, '#ef4136', [x, 1.3, z])); round(x, z, 0.25, 1.4); }
// Maisan nakkikärry: Maisa seisoo aisojen edessä ja katsoo lammelle päin (+x). Kyltti on tien puolella (-z).
function nakkikarry(mx, z) {
  const x = mx - 2.75, TERAS = '#a9acb8', TUMMA = '#34303c', PUU = '#b8763f', p = [];
  p.push(box(1.7, 0.72, 0.95, TERAS, [x, 0.98, z]), box(1.9, 0.1, 1.15, '#cdd0da', [x, 1.38, z]), box(1.35, 0.46, 0.08, '#f0b24a', [x, 1.0, z - 0.5]));
  for (const s of [-1, 1]) {
    p.push(cyl(0.12, 0.84, 0.84, TUMMA, [x - 0.1, 0.42, z + s * 0.62], [Math.PI / 2, 0, 0], 18), cyl(0.15, 0.56, 0.56, '#cdd0da', [x - 0.1, 0.42, z + s * 0.62], [Math.PI / 2, 0, 0], 16), cyl(0.18, 0.16, 0.16, TUMMA, [x - 0.1, 0.42, z + s * 0.62], [Math.PI / 2, 0, 0], 8));
    p.push(cyl(2.3, 0.09, 0.09, PUU, [mx - 0.95, 0.9, z + s * 0.38], [0, 0, Math.PI / 2 - 0.05], 8)); // aisat
  }
  p.push(box(0.85, 0.2, 0.7, '#6d6a80', [x + 0.3, 1.52, z])); // grilli ja nakit
  for (let i = 0; i < 4; i++) p.push(lit(caps(0.075, 0.6, '#c8562e', [x + 0.06 + i * 0.16, 1.68, z], [Math.PI / 2, 0, 0]), 1.15));
  for (const [dx, vari] of [[-0.4, '#e8402f'], [-0.62, '#ffc93a']]) p.push(cyl(0.34, 0.15, 0.17, vari, [x + dx, 1.6, z - 0.25]), cyl(0.14, 0.02, 0.1, vari, [x + dx, 1.84, z - 0.25]));
  p.push(cyl(1.75, 0.08, 0.08, '#cdd0da', [x - 0.25, 2.25, z + 0.3], [0, 0, 0], 8), ball('#cdd0da', [x - 0.25, 3.62, z + 0.3], [0.16, 0.16, 0.16]));
  for (let i = 0; i < 8; i++) { // sateenvarjon raidat
    const lohko = kuori(MB.CreateCylinder('varjo', {height: 0.55, diameterTop: 0.08, diameterBottom: 2.7, tessellation: 3, arc: 1 / 8, enclose: true}, scene), 'lierio');
    p.push(paint(lohko, i % 2 ? '#fff8ea' : '#e0382f', [x - 0.25, 3.3, z + 0.3], [0, i * Math.PI / 4, 0]));
  }
  S(x, z, ...p); block(x, z, 1.9, 1.3, 3); block(mx - 0.35, z, 1.5, 0.6, 2.4); keepFree.push({x: mx - 1.5, z, w: 7, d: 5});
  // Kyltin kirjaimet viivoina: [x1, y1, x2, y2] ruudussa 0-1
  const K = {N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.38, 0.78, 0.38]], K: [[0, 0, 0, 1], [0, 0.42, 1, 1], [0.3, 0.58, 1, 0]],
    E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.5, 0.75, 0.5], [0, 0, 0.9, 0]], J: [[0.8, 0.2, 0.8, 1], [0.8, 0.2, 0.5, 0], [0.5, 0, 0.1, 0.18]]};
  const w = 0.115, h = 0.25, vali = 0.172, viivat = [...'NAKKEJA'].flatMap((k, i) => K[k].map(([a, b, c, d]) => {
    const dx = (c - a) * w, dy = (d - b) * h, l = Math.hypot(dx, dy);
    return box(l + 0.03, 0.036, 0.03, '#2b1d14', [x - 3 * vali - w / 2 + i * vali + (a + c) / 2 * w, 1.0 - h / 2 + (b + d) / 2 * h, z - 0.555], [0, 0, Math.atan2(dy, dx)]);
  }));
  meld(viivat, 0, false).freezeWorldMatrix();
}
{ const m = PEOPLE.find(c => c.id === 'maisa'); nakkikarry(...m.path[0]); }
