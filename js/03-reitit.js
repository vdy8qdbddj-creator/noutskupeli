/* ===== 4. REITTI LAMMELLE: etäisyys lampeen joka ruudusta esteet kiertäen ===== */
const GN = 180, GO = -90, wall = new Uint8Array(GN * GN);
for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) { const x = GO + i + 0.5, z = GO + j + 0.5; if (Math.hypot(x, z) > LEVEL.radius || obstacles.some(o => inside(o, x, z, 0.6))) wall[j * GN + i] = 1; }
function makeField(tx, tz, r) { // etäisyys kohteeseen joka ruudusta
  const dist = new Float32Array(GN * GN).fill(Infinity), q = [];
  for (let id = 0; id < GN * GN; id++) { const d = Math.hypot(GO + id % GN + 0.5 - tx, GO + (id / GN | 0) + 0.5 - tz); if (!wall[id] && d < r) { dist[id] = d; q.push(id); } }
  for (let h = 0; h < q.length; h++) {
    const id = q[h], i = id % GN, j = id / GN | 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const k = (j + b) * GN + i + a, c = dist[id] + (a && b ? 1.414 : 1);
      if ((a || b) && i + a >= 0 && i + a < GN && k >= 0 && k < GN * GN && !wall[k] && c < dist[k] - 0.001) { dist[k] = c; q.push(k); }
    }
  }
  return dist;
}
const pondField = makeField(0, 0, PR + 1.6); let dist = pondField;
function route(x, z, steps) {
  let i = Math.floor(x - GO), j = Math.floor(z - GO); const pts = [[x, z]];
  for (let s = 0; s < steps; s++) {
    let best = dist[j * GN + i] ?? Infinity, bi = i, bj = j; const R = best === Infinity ? 3 : 1;
    for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const d = dist[(j + b) * GN + i + a]; if (d < best) { best = d; bi = i + a; bj = j + b; } }
    if (bi === i && bj === j) break;
    i = bi; j = bj; pts.push([GO + i + 0.5, GO + j + 0.5]);
  }
  for (let k = 0; k < 3; k++) for (let p = 1; p < pts.length - 1; p++) pts[p] = [0, 1].map(c => (pts[p - 1][c] + pts[p][c] * 2 + pts[p + 1][c]) / 4);
  return pts;
}
