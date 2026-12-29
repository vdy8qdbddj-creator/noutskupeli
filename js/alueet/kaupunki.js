// Kaupunki
const CITYC = ['#f08a6c', '#f5c96b', '#8fb8de', '#e7a3b8', '#9fcfae', '#d9c7f0', '#f1e2c3'];
function tower(x, z, h, i, w = 11) {
  const p = [box(w, h, w, CITYC[i % 7], [x, h / 2, z]), box(w + 0.6, 0.6, w + 0.6, '#fff6e6', [x, h, z]), box(w + 0.25, 0.7, w + 0.25, '#6d6a80', [x, 0.35, z])];
  if (i % 2) p.push(cyl(2, 2.4, 2.4, '#a87850', [x + 2, h + 1.6, z + 1]), cyl(1, 0, 2.8, '#6d6a80', [x + 2, h + 3.1, z + 1])); else p.push(box(3, 1.8, 3, '#a9a3b8', [x - 2, h + 1.1, z]));
  for (let y = 5; y < h - 1.4; y += 3) for (const s of [-1, 1]) for (const o of [-3.3, 0, 3.3]) {
    const c = (i + y + Math.round(o)) % 4 ? '#bfeaff' : '#ffe58a';
    p.push(box(1.7, 1.7, 0.14, c, [x + o, y, z + s * w / 2]), box(0.14, 1.7, 1.7, c, [x + s * w / 2, y, z + o]));
  }
  const aw = CITYC[(i + 3) % 7];
  for (const s of [-1, 1]) p.push(box(0.14, 2, 6.5, '#bfeaff', [x + s * w / 2, 1.7, z]), box(1.3, 0.22, 7.4, aw, [x + s * (w / 2 + 0.55), 3.1, z], [0, 0, -s * 0.35]));
  S(x, z, ...p); block(x, z, w + 0.4, w + 0.4, h);
}
let ti = 0;
for (const x of [48, 66, 84]) for (const z of [-66, -48, -30, -12, 12, 30, 48, 66]) {
  ti++;
  if (Math.hypot(x, z) > 100 || (x === 66 && z === 30) || (x === 48 && z === -48)) continue;
  tower(x, z, 8 + rnd() * 9, ti);
}
for (let z = -60; z <= 60; z += 20) tower(110, z, 16 + rnd() * 14, ti++, 15);
// aukio ja suihkulähde
rug(66, 30, 12, 12, '#eadfc8', 0.09);
S(66, 31, cyl(0.7, 5, 5, '#d5d2df', [66, 0.35, 32], [0, 0, 0], 20), cyl(0.1, 4.4, 4.4, '#4fb4ec', [66, 0.72, 32], [0, 0, 0], 20), cyl(1.8, 0.5, 0.8, '#d5d2df', [66, 1.2, 32]), cyl(0.3, 2, 0.8, '#d5d2df', [66, 2.1, 32], [0, 0, 0], 14), ball('#8fdcff', [66, 2.4, 32], [1.3, 0.7, 1.3])); round(66, 32, 2.6, 3);
function car(x, z, hex, turn) {
  const r = [0, turn ? Math.PI / 2 : 0, 0], o = (a, b) => turn ? [x + b, z - a] : [x + a, z + b], p = [];
  p.push(box(1.9, 0.8, 4, hex, [x, 0.85, z], r), box(1.6, 0.8, 2.1, '#bfeaff', [x, 1.6, z], r), box(1.7, 0.16, 2.2, hex, [x, 2.05, z], r));
  for (const a of [-0.9, 0.9]) for (const b of [-1.2, 1.2]) { const [cx, cz] = o(a, b); p.push(cyl(0.3, 0.85, 0.85, '#34303c', [cx, 0.45, cz], [0, r[1], Math.PI / 2], 12)); }
  S(x, z, ...p); block(x, z, turn ? 4 : 2, turn ? 2 : 4, 2);
}
car(44.5, -50, '#ef4136'); car(51.5, -50, '#ffd84a'); car(60.2, 13, '#4a90e2'); car(72, -47, '#41b36b'); car(46, 3.4, '#ff8f3f', true); car(82, -3.4, '#9b6be0', true);
for (const [x, z] of [[41, 6], [62, 6], [80, 6], [41, -6], [62, -6], [80, -6], [60, 24], [72, 36]]) { S(x, z, cyl(4.2, 0.14, 0.22, '#4a4660', [x, 2.1, z], [0, 0, 0], 8), ball('#fff2a8', [x, 4.4, z], [0.7, 0.7, 0.7])); round(x, z, 0.2); }
[['#ef4136', 62], ['#41b36b', 70]].forEach(([c, x]) => { S(x, 27, box(3, 1, 1.4, '#c98d55', [x, 0.5, 25.6]), box(3.4, 0.2, 2, c, [x, 2.6, 25.6], [0.15, 0, 0])); for (const s of [-1.4, 1.4]) S(x, 27, box(0.12, 2.6, 0.12, '#fff8ea', [x + s, 1.3, 25.6])); for (let k = 0; k < 6; k++) S(x, 27, ball(['#ff8f3f', '#ef4136', '#8bd13f'][k % 3], [x - 1.2 + k * 0.48, 1.12, 25.5], [0.42, 0.42, 0.42], [0, 0, 0], 6)); block(x, 25.6, 3, 1.6, 2.4); });
