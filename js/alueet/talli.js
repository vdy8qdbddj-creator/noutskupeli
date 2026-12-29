// Hevostalli, tarha ja maneesi
function sign(text, x, y, z, ry, w = 5) {
  const tx = new B.DynamicTexture('kyltti', {width: 512, height: 112}, scene, true), m = MB.CreatePlane('kyltti', {width: w, height: w * 112 / 512}, scene), g = tx.getContext();
  g.fillStyle = '#fff3d9'; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#2b1d14'; g.lineWidth = 12; g.strokeRect(4, 4, 504, 104);
  g.fillStyle = '#2b1d14'; g.font = '800 76px "M PLUS Rounded 1c", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 60); tx.update();
  m.material = new B.StandardMaterial('kyltti', scene); m.material.emissiveTexture = tx; m.material.disableLighting = true; m.position.set(x, y, z); m.rotation.y = ry; return m;
}
const JUMPS = [[ARENA.x, ARENA.z + 5], [ARENA.x, ARENA.z - 4.5]];
const STALLS = [-35.6, -32, -28.4]; // hevoset kurkistavat näistä
{
  const {x, z, w, d, door} = ARENA, H = 4.6, a = w / 2, b = d / 2, WD = '#c98d55', OUT = '#b8503f', IN = '#f6e6c8', walls = [];
  const wall = (nx, nz, parts) => walls.push({nx, nz, m: meld(parts, 0.05)});
  for (const s of [-1, 1]) {
    const p = [box(0.16, H, d, OUT, [x + s * (a + 0.08), H / 2, z]), lit(box(0.14, H, d - 0.2, IN, [x + s * (a - 0.07), H / 2, z]), 1.3), box(0.2, 1.4, d - 0.4, WD, [x + s * (a - 0.2), 0.7, z])];
    for (let k = -2; k <= 2; k++) p.push(box(0.5, 1.1, 3.2, '#bfeaff', [x + s * a, 3.4, z + k * 4.5]), box(0.3, H, 0.3, '#fff8ea', [x + s * (a + 0.1), H / 2, z + k * 4.5 + 2.25]));
    wall(s, 0, p); block(x + s * a, z, 0.3, d, 9, {noCam: 1});
  }
  wall(0, -1, [box(w, H, 0.16, OUT, [x, H / 2, z - b - 0.08]), lit(box(w - 0.2, H, 0.14, IN, [x, H / 2, z - b + 0.07]), 1.3), box(w - 0.4, 1.4, 0.2, WD, [x, 0.7, z - b + 0.2]), ...[-5, 0, 5].flatMap(k => [box(3.4, 1.9, 0.1, '#fff8ea', [x + k, 2.6, z - b + 0.18]), box(3.1, 1.6, 0.12, '#bfeaff', [x + k, 2.6, z - b + 0.2])])]);
  block(x, z - b, w, 0.3, 9, {noCam: 1});
  const seg = a - door, fr = [box(door * 2, H - 3.4, 0.3, OUT, [x, (H + 3.4) / 2, z + b])];
  for (const s of [-1, 1]) {
    const sx = x + s * (door + seg / 2);
    fr.push(box(seg, H, 0.16, OUT, [sx, H / 2, z + b + 0.08]), lit(box(seg - 0.1, H, 0.14, IN, [sx, H / 2, z + b - 0.07]), 1.3), box(seg, 1.4, 0.2, WD, [sx, 0.7, z + b - 0.2]), box(0.3, 3.4, 0.5, '#fff8ea', [x + s * door, 1.7, z + b]),
      box(2.6, 3.2, 0.14, WD, [x + s * (door + 1.5), 1.65, z + b + 0.28]), box(3.4, 0.24, 0.1, '#fff8ea', [x + s * (door + 1.5), 1.65, z + b + 0.38], [0, 0, s * 0.85]));
    block(sx, z + b, seg, 0.3, 9, {noCam: 1});
  }
  wall(0, 1, fr);
  const top = meld([gable(w + 0.02, 3.6, d - 0.05, OUT, [x, H, z]), gable(w + 1.6, 4, d + 1.4, '#5b6f8a', [x, H + 0.12, z])], 0.05);
  const plate = sign('MANEESI', x, 5.7, z + b + 0.86, Math.PI, 6); plate.parent = top;
  openHouses.push({x, z, w, d, walls, top, view: 0.55});
  keepFree.push({x, z, w: w + 5, d: d + 6}, {x: -30, z: -36, w: 22, d: 22}, {x: -13, z: -34, w: 15, d: 15}, {x: -22.5, z: -22, w: 5, d: 44}, {x: -22, z: -76, w: 14, d: 16});
  rug(x, z, w - 0.1, d - 0.1, '#e9d3a2', 0.06); rug(x, z, w - 5.4, d - 5.4, '#e2c890', 0.075); rug(x, z, w - 8, d - 8, '#e9d3a2', 0.09);
  JUMPS.forEach(([jx, jz], k) => {
    const p = [];
    for (const s of [-1, 1]) p.push(box(0.16, 1.2, 0.16, '#fff8ea', [jx + s * 1.9, 0.6, jz]), box(0.7, 0.12, 0.6, '#fff8ea', [jx + s * 1.9, 0.1, jz]));
    for (const y of [0.28, 0.56]) for (let i = 0; i < 6; i++) p.push(box(0.62, 0.12, 0.12, (i + k) % 2 ? '#ffffff' : ['#ef4136', '#4a90e2'][k], [jx - 1.55 + i * 0.62, y, jz]));
    S(x, z, ...p); block(jx, jz, 4.2, 0.3, 0.6, {thin: 1, noCam: 1});
  });
  // talli
  const tx = -32, tz = -35, tw = 12, td = 7, th = 3.4, p = [box(tw, th, td, RED, [tx, th / 2, tz]), box(tw + 0.3, 0.4, td + 0.3, '#a9a3b8', [tx, 0.2, tz])];
  const g1 = gable(td, 2.4, tw - 0.05, RED, [tx, th, tz], [0, Math.PI / 2, 0]), g2 = gable(td + 1.3, 2.75, tw + 1, '#4e4a5c', [tx, th + 0.12, tz], [0, Math.PI / 2, 0]); p.push(g1, g2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) p.push(box(0.28, th, 0.28, '#fff8ea', [tx + sx * tw / 2, th / 2, tz + sz * td / 2]));
  for (const q of STALLS) p.push(box(2, 2.7, 0.14, '#fff8ea', [q, 1.45, tz + td / 2 + 0.05]), box(1.7, 1.3, 0.12, '#34303c', [q, 2, tz + td / 2 + 0.09]), box(1.8, 1.25, 0.16, WD, [q, 0.72, tz + td / 2 + 0.12]), box(1.9, 0.12, 0.08, '#fff8ea', [q, 0.72, tz + td / 2 + 0.22], [0, 0, 0.55]));
  p.push(box(0.14, 2.9, 2.6, '#fff8ea', [tx + tw / 2 + 0.06, 1.45, tz]), box(0.16, 2.7, 2.3, WD, [tx + tw / 2 + 0.09, 1.35, tz]), box(0.1, 0.16, 3.4, '#fff8ea', [tx + tw / 2 + 0.18, 1.35, tz], [0.86, 0, 0]));
  for (const wx of [-4, 0, 4]) p.push(box(1.3, 1.1, 0.12, '#fff8ea', [tx + wx, 2, tz - td / 2 - 0.05]), box(1, 0.8, 0.14, '#8fdcff', [tx + wx, 2, tz - td / 2 - 0.08]));
  S(tx, tz, ...p); block(tx, tz, tw + 0.3, td + 0.5, 7);
  sign('TALLI', tx + tw / 2 + 0.12, 4.05, tz, -Math.PI / 2, 3.4);
  // heinäpaalit ja kottikärryt
  for (const [hx, hy, hz] of [[-36.6, 0.45, -40.6], [-34.9, 0.45, -40.6], [-35.8, 1.3, -40.6]]) S(hx, hz, box(1.6, 0.85, 1, '#f0c24f', [hx, hy, hz]), box(0.12, 0.89, 1.04, '#c8902f', [hx - 0.4, hy, hz]), box(0.12, 0.89, 1.04, '#c8902f', [hx + 0.4, hy, hz]));
  block(-35.75, -40.6, 3.4, 1.1, 1.7);
  S(-30, -40, box(0.9, 0.5, 1.3, '#41b36b', [-30.6, 0.7, -40.2]), ball('#8a6a35', [-30.6, 0.95, -40.2], [0.8, 0.5, 1.1]), cyl(0.14, 0.5, 0.5, '#34303c', [-30.6, 0.27, -39.4], [0, 0, Math.PI / 2], 12), box(0.07, 0.07, 1.1, '#a87850', [-30.95, 0.75, -41.2]), box(0.07, 0.07, 1.1, '#a87850', [-30.25, 0.75, -41.2])); round(-30.6, -40.2, 0.75, 1);
  // tarha
  const rail = (rx, rz, len, along) => { const q = []; for (let i = -len / 2; i <= len / 2 + 0.01; i += len / 5) q.push(box(0.2, 1.4, 0.2, '#a87850', along ? [rx + i, 0.7, rz] : [rx, 0.7, rz + i])); for (const y of [0.6, 1.15]) q.push(box(along ? len : 0.1, 0.15, along ? 0.1 : len, '#c98d55', [rx, y, rz])); S(rx, rz, ...q); block(rx, rz, along ? len + 0.2 : 0.2, along ? 0.2 : len + 0.2, 1.1, {thin: 1, noCam: 1}); };
  rail(-13, -40, 12, 1); rail(-13, -28, 12, 1); rail(-19, -34, 12, 0); rail(-7, -34, 12, 0);
  S(-13, -34, box(2.2, 0.55, 0.8, '#6d6a80', [-9, 0.35, -38.8]), box(1.9, 0.1, 0.55, '#8fdcff', [-9, 0.62, -38.8])); block(-9, -38.8, 2.2, 0.8, 0.65);
  // polut kylästä ja puistosta tallille
  rug(-22.5, -24, 3.4, 44, DIRT, 0.055); rug(-39, -27.6, 33, 3, DIRT, 0.05); rug(-29, -42.3, 16, 5.6, DIRT, 0.045);
  rug(-22, -76, 3.2, 14, DIRT, 0.05);
}
