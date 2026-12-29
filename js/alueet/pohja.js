/* ===== 3. MAAILMA ===== */
const obstacles = []; // ympyrä {x,z,r,h} tai laatikko {x,z,w,d,h}
const solid = {}, flat = {};
const chunk = (bag, x, z) => bag[Math.floor(x / 45) + ',' + Math.floor(z / 45)] ??= [];
const S = (x, z, ...m) => chunk(solid, x, z).push(...m);
const F = (x, z, ...m) => chunk(flat, x, z).push(...m);
// more: soft = pomppiva pensas, thin = päällä ei voi seistä, noCam = ei estä kameraa
const block = (x, z, w, d, h, more) => obstacles.push({x, z, w, d, h, ...more});
const round = (x, z, r, h = 9, more) => obstacles.push({x, z, r, h, ...more});
const keepFree = []; // alueet, joille ei istuteta mitään {x, z, w, d}
const rug = (x, z, w, d, hex, y = 0.04) => F(x, z, box(w, 0.04, d, hex, [x, y - 0.02, z]));

const ground = paint(MB.CreateGround('ground', {width: 320, height: 320, subdivisions: 2}, scene), '#79c653');
ground.material = toonMat; ground.receiveShadows = true;

// Puistolampi
const PR = LEVEL.pond;
const disc = (r, hex, y) => F(0, 0, cyl(0.04, r * 2, r * 2, hex, [0, y, 0], [0, 0, 0], 48));
disc(PR + 5, '#ecd9a4', 0.05); disc(PR + 0.4, '#d8bd7e', 0.09); disc(PR, '#4fb4ec', 0.12); disc(PR * 0.62, '#69c6f5', 0.15);
round(0, 0, PR - 0.3, 99);
for (let i = 0; i < 26; i++) {
  const a = i / 26 * 6.283;
  if (Math.abs(Math.sin(a * 2)) < 0.35) continue; // aukot rantaan
  const x = Math.cos(a) * (PR + 0.2), z = Math.sin(a) * (PR + 0.2);
  if (i % 3) S(x, z, ball('#aaa6b8', [x, 0.15, z], [1.1, 0.6, 0.9], [0, i, 0], 6));
  else for (let k = 0; k < 3; k++) S(x, z, cyl(1.5, 0.08, 0.1, '#4f9a3f', [x + k * 0.25 - 0.25, 0.7, z + (k % 2) * 0.25], [0, 0, 0], 5), caps(0.1, 0.45, '#8a5a3b', [x + k * 0.25 - 0.25, 1.4, z + (k % 2) * 0.25]));
}
for (const [x, z] of [[4, 5], [5.4, 3.8], [-5.5, -3], [-4.6, -4.6], [-3, 6]]) F(x, z, cyl(0.05, 1.3, 1.3, '#4caf50', [x, 0.19, z], [0, 0, 0], 14), ball('#ff9ecb', [x + 0.2, 0.3, z], [0.4, 0.3, 0.4], [0, 0, 0], 5));
S(0, 12, box(0.2, 2, 0.2, '#8a5a3b', [6.2, 1, -11.6]), box(2.6, 0.9, 0.16, '#fff3d9', [6.2, 1.9, -11.7]), ball('#1f9a63', [5.5, 1.95, -11.8], [0.4, 0.4, 0.12]), ball('#ffb51f', [5.18, 1.9, -11.8], [0.3, 0.14, 0.1]), ball('#4fb4ec', [6.6, 1.85, -11.8], [1.1, 0.4, 0.08]));
round(6.2, -11.6, 0.4);

// Polut ja kadut
const DIRT = '#e2c48d', ROAD = '#7d8194', PAVE = '#c3c5d1';
rug(-51, 0, 76, 4, DIRT, 0.05); rug(0, 51, 4, 76, DIRT, 0.05); rug(0, -51, 4, 76, DIRT, 0.05); rug(26, 0, 26, 4, DIRT, 0.05);
rug(-57, 0, 4, 100, DIRT, 0.045);
rug(67, 0, 56, 150, PAVE, 0.05); rug(67, 0, 56, 9, ROAD, 0.08);
for (const x of [57, 75]) rug(x, 0, 4.6, 148, ROAD, 0.085);
for (let x = 42; x < 94; x += 5) if (![57, 75].some(s => Math.abs(s - x) < 4)) rug(x, 0, 2.2, 0.3, '#fff6dc', 0.11);
for (const x of [57, 75]) for (let i = -4; i < 5; i++) for (const z of [-6.5, 6.5]) rug(x + i * 0.5, z, 0.28, 2, '#fff6dc', 0.12);
