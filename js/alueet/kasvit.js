// Puut: latvat ovat kopioita, jotta ne voi häivyttää kameran edestä
const crownSrc = [
  meld([ball('#43ad4b', [0, 3.1, 0], [3.4, 2.9, 3.4]), ball('#6acb55', [0.4, 4.3, -0.2], [2.1, 1.9, 2.1])], 0.05, false),
  meld([ball('#59bd4a', [0, 3.2, 0], [3, 3.2, 3]), ball('#85d75f', [-0.8, 3.9, 0.5], [2, 1.8, 2])], 0.05, false),
  meld([cyl(2.4, 0.5, 3.2, '#2f8f58', [0, 2.2, 0]), cyl(2, 0.3, 2.5, '#38a065', [0, 3.6, 0]), cyl(1.8, 0, 1.8, '#45b374', [0, 4.9, 0])], 0.05, false),
];
crownSrc.forEach(m => m.isVisible = false);
const trees = [];
function tree(x, z, s, k, solidOne = true) {
  S(x, z, cyl(2.4 * s, 0.4 * s, 0.6 * s, '#8a5a3b', [x, 1.2 * s, z], [0, 0, 0], 8));
  const c = crownSrc[k].createInstance('crown'); c.position.set(x, 0, z); c.rotation.y = rnd() * 6; c.scaling.setAll(s);
  shadows.addShadowCaster(c); trees.push({m: c, x, z, s, k: 1});
  if (solidOne) round(x, z, 0.4 * s);
}
// ihmisten reitit pidetään vapaina puista
const onPath = (x, z, r) => PEOPLE.some(({path: q}) => q.some(([ax, az], i) => { const [bx, bz] = q[(i + 1) % q.length], dx = bx - ax, dz = bz - az, f = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - ax - dx * f, z - az - dz * f) < r; }));
const inside = (o, x, z, r) => o.r ? Math.hypot(x - o.x, z - o.z) < o.r + r : Math.hypot(Math.max(0, Math.abs(x - o.x) - o.w / 2), Math.max(0, Math.abs(z - o.z) - o.d / 2)) < r;
const spotList = Object.values(LEVEL.spots).flat();
const roomy = (x, z, r) => Math.hypot(x, z) > PR + 6 && Math.abs(x) > 3.4 && Math.abs(z) > 3.4 && Math.abs(x + 57) > 3.2 && spotList.every(p => Math.hypot(p[0] - x, p[1] - z) > 3.5) && !onPath(x, z, r + 0.5) && !keepFree.some(o => inside(o, x, z, 0.5)) && !obstacles.some(o => inside(o, x, z, r));
let tries = 0, n = 0;
while (n < 78 && tries++ < 2500) {
  const x = -84 + rnd() * 120, z = (rnd() - 0.5) * 166;
  if (Math.hypot(x, z) > 85 || !roomy(x, z, x < -36 ? 2.6 : 2.2) || (z < -10 && z > -30 && Math.abs(x) < 8)) continue;
  tree(x, z, 0.85 + rnd() * 0.45, Math.floor(rnd() * 3)); n++;
}
for (let i = 0; i < 92; i++) { const a = i / 92 * 6.283, r = 92 + (i % 3) * 4, x = Math.cos(a) * r, z = Math.sin(a) * r; if (x < 38) tree(x, z, 1.3 + rnd() * 0.6, i % 4 ? 2 : 0, false); }
for (let i = 0; i < 16; i++) { const a = 1.3 + i / 16 * 3.7, x = Math.cos(a) * 128, z = Math.sin(a) * 128; F(x, z, ball(i % 2 ? '#6cb84c' : '#5fae52', [x, -4, z], [58, 26 + (i % 3) * 9, 40], [0, -a, 0], 10)); }
for (let i = 0; i < 230; i++) { const x = -84 + rnd() * 120, z = (rnd() - 0.5) * 164; if (Math.hypot(x, z) > PR + 6 && roomy(x, z, 0.3)) F(x, z, ball(PET[i % 5], [x, 0.2, z], [0.32, 0.26, 0.32], [0, 0, 0], 3)); }
for (let i = 0; i < 26; i++) { const x = -82 + rnd() * 116, z = (rnd() - 0.5) * 150; if (!roomy(x, z, 1.4)) continue; const s = 0.7 + rnd() * 0.7; if (i % 2) { S(x, z, ball('#4fae4b', [x, 0.5 * s, z], [2 * s, 1.5 * s, 1.8 * s]), ball('#6acb55', [x + 0.6, 0.6 * s, z + 0.3], [1.3 * s, 1.1 * s, 1.3 * s])); round(x, z, 0.9 * s, 0.85 * s, {soft: 1}); } else { S(x, z, ball('#aaa6b8', [x, 0.3 * s, z], [1.9 * s, 1.1 * s, 1.5 * s], [0, i, 0], 6)); round(x, z, 0.8 * s, 0.7); } }
for (const k in solid) { const m = meld(solid[k], 0.04); m.freezeWorldMatrix(); }
for (const k in flat) { const m = meld(flat[k], 0, false); m.freezeWorldMatrix(); }
const clouds = [];
for (let i = 0; i < 11; i++) { const p = []; for (let k = 0; k < 4; k++) p.push(ball('#ffffff', [k * 3.4 - 5, rnd() * 1.4, rnd() * 2], [5 + rnd() * 3, 3.6 + rnd() * 2, 4.5])); const m = B.Mesh.MergeMeshes(p, true, true); m.material = toonMat; m.applyFog = false; m.position.set((rnd() - 0.5) * 200, 34 + rnd() * 12, (rnd() - 0.5) * 200); clouds.push(m); }
