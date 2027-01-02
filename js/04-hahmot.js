/* ===== 5. HAHMOT ===== */
// Palauttaa koiran osat. Oma 3D-malli: palauta samat osat (root, rig, head, mouth, legs, tail).
function buildDog(d) {
  const root = new B.TransformNode(d.id, scene), rig = new B.TransformNode('rig', scene), dark = '#17141c', pup = d.size < 1;
  rig.parent = root; root.scaling.setAll(d.size * DOG_SCALE);
  const node = (x, y, z, par = rig) => { const t = new B.TransformNode('n', scene); t.parent = par; t.position.set(x, y, z); return t; };
  const put = (parts, par) => { const m = hahmo(parts, 0.028); m.parent = par; return m; };
  put([caps(0.43, 1.9, d.fur, [0, 0.98, 0], [Math.PI / 2, 0, 0]), ball(d.fur, [0, 0.98, 0.58], [0.98, 1.02, 0.95]), ball(d.fur, [0, 1, -0.55], [0.9, 0.9, 0.9]),
    caps(0.31, 1.05, d.fur, [0, 1.3, 0.82], [0.65, 0, 0]), ball('#ffd84a', [0, 1.07, 1.12], [0.17, 0.2, 0.08])], rig);
  const panta = hahmo([ring(0.68, 0.13, d.collar, [0, 1.36, 0.86], [0.65, 0, 0])], 0.028); panta.parent = rig;
  const head = node(0, 1.68, 1.08), hs = pup ? 1.2 : 1; head.scaling.setAll(hs);
  const e = d.rengas ? 0.035 : 0; // silmät esiin renkaan päältä
  const hp = [ball(d.fur, [0, 0, 0], [0.88, 0.8, 0.86], [0, 0, 0], 14), ball(d.muzzle, [0, -0.13, 0.46], [0.47, 0.36, 0.66]), ball(d.muzzle, [0, -0.26, 0.4], [0.36, 0.18, 0.5]), ball(dark, [0, -0.02, 0.77], [0.2, 0.14, 0.13])];
  for (const s of [-1, 1]) {
    hp.push(ball('#c98338', [0.2 * s, 0.1, 0.36 + e], [0.19, 0.22, 0.12]), ball(dark, [0.2 * s, 0.1, 0.4 + e], [0.13, 0.16, 0.1]), ball('#ffffff', [0.17 * s, 0.14, 0.445 + e], [0.06, 0.06, 0.04]));
    if (d.rengas) hp.push(ball(d.rengas, [0.2 * s, 0.1, 0.335], [0.29, 0.33, 0.11])); // vaalea silmänympärys
    if (d.korvat === 'tonttu') hp.push( // korva taittuu tyvestä taakse niskaa vasten, tyvessä on kuoppa
      ball(d.fur, [0.4 * s, 0.2, -0.1], [0.2, 0.26, 0.28]), ball(dark, [0.475 * s, 0.2, -0.04], [0.08, 0.13, 0.13]),
      cyl(0.62, 0.34, 0.05, d.fur, [0.5 * s, 0.02, -0.38], [0.75, 0, 0.16 * s]));
    else hp.push(ball(d.fur, [0.45 * s, -0.04, -0.06], [0.17, 0.62, 0.4], [0.1, 0, 0.22 * s]));
    if (d.brow) hp.push(ball(d.brow, [0.2 * s, 0.25, 0.32], [0.2, 0.08, 0.12]));
  }
  put(hp, head);
  const tail = node(0, 1.18, -0.95), tm = put([cyl(1, 0.09, 0.27, d.fur, [0, 0.42, -0.24], [-0.55, 0, 0])], tail);
  const legs = [[0.27, 0.62], [-0.27, 0.62], [0.27, -0.62], [-0.27, -0.62]].map(([x, z]) => {
    const p = node(x, 0.86, z); put([caps(0.145, 0.86, d.fur, [0, -0.38, 0]), ball(d.fur, [0, -0.77, 0.07], pup ? [0.38, 0.22, 0.46] : [0.32, 0.2, 0.42])], p); return p;
  });
  const vartalo = rig.getChildMeshes().filter(m => m !== panta);
  vartalo.forEach(tallennaVarit); tallennaVarit(panta);
  const tahrat = [];
  const lisaaTahra = (par, x, y, z, s, kallistus) => {
    const m = hahmo([
      ball('#8a5a34', [0, 0, 0], [s, s * 0.46, s * 0.9], kallistus, 6),
      ball('#8a5a34', [s * 0.42, s * 0.06, s * 0.14], [s * 0.58, s * 0.32, s * 0.52], [0.4, 0.7, 0.2], 5),
      ball('#8a5a34', [-s * 0.34, -s * 0.02, -s * 0.18], [s * 0.46, s * 0.28, s * 0.42], [0.1, 1.1, 0.3], 5)
    ], 0.018, false);
    m.parent = par; m.position.set(x, y, z); m.setEnabled(false); m.receiveShadows = false; tahrat.push(m);
  };
  [[0.02, 1.48, 0.02, 0.34], [0.36, 1.3, -0.16, 0.32], [-0.38, 1.26, 0.14, 0.3], [0.24, 1.2, 0.5, 0.28], [-0.22, 1.14, -0.52, 0.3], [0.42, 1.04, 0.22, 0.26], [-0.42, 1.0, -0.2, 0.26], [0.1, 1.42, -0.4, 0.28]].forEach(([x, y, z, s], i) => lisaaTahra(rig, x, y, z, s, [0.15, i * 0.45, 0.2]));
  [[0.44, 0.12, 0.04, 0.22], [-0.42, 0.06, 0.16, 0.2], [0.02, 0.4, -0.02, 0.2], [0.16, 0.2, 0.34, 0.16]].forEach(([x, y, z, s], i) => lisaaTahra(head, x, y, z, s, [0.25, i * 0.6, 0.15]));
  legs.forEach((p, i) => lisaaTahra(p, 0.14 * (i % 2 ? -1 : 1), -0.32, 0.12, 0.2, [0.2, i * 0.4, 0]));
  return {root, rig, head, hanta: d.hanta || 1, tail, tm, legs, mouth: node(0, -0.3, 0.72, head), panta, vartalo, tahrat, pantaVari: d.collar, likaHex: '', likaT: 0, likaKesto: 9, likaLaji: ''};
}
function tallennaVarit(m) { const c = m.getVerticesData(B.VertexBuffer.ColorKind); m._alkuVarit = c ? Float32Array.from(c) : null; }
function varitaMesh(m, hex) {
  if (!m) return;
  const c = B.Color3.FromHexString(hex), n = m.getTotalVertices(), col = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b, 1], i * 4);
  m.setVerticesData(B.VertexBuffer.ColorKind, col, true);
}
function palautaVarit(m) { if (m && m._alkuVarit) m.setVerticesData(B.VertexBuffer.ColorKind, m._alkuVarit, true); }
function asetaPanta(D, hex) {
  if (!D || !hex || D.pantaVari === hex) return;
  D.pantaVari = hex; varitaMesh(D.panta, hex); tallennaVarit(D.panta);
}
function asetaLika(D, hex, k) {
  if (!D) return;
  const voima = Math.max(0, Math.min(1, k || 0));
  if (D.likaNyt === hex + voima) return; // kutsutaan joka ruudulla: värit viedään näytönohjaimelle vain muutoksessa
  D.likaNyt = hex + voima;
  for (const m of D.vartalo || []) palautaVarit(m);
  palautaVarit(D.panta);
  (D.tahrat || []).forEach((m, i) => {
    const nayta = voima > 0.06 && !!hex && (voima > 0.45 || i < Math.ceil((D.tahrat.length || 1) * (0.45 + voima)));
    m.setEnabled(nayta);
    if (nayta) { varitaMesh(m, hex); m.visibility = Math.min(1, 0.4 + voima); m.scaling.setAll(0.82 + voima * 0.22); }
  });
}
function nollaaLika(D) { if (!D) return; D.likaHex = ''; D.likaT = 0; D.likaLaji = ''; asetaLika(D, '', 0); }
function likaVoima(D) { return D && D.likaT > 0 ? Math.min(1, D.likaT / 2.2) : 0; }
function buildDuck(drake) {
  const f = drake ? '#cfc8bd' : '#b98a5c', w = drake ? '#a39a8e' : '#94673f', h = drake ? '#1f9a63' : '#a97a4e';
  const p = [ball(f, [0, 0.34, -0.02], [0.52, 0.46, 0.86]), ball(drake ? '#7a4530' : '#a97a4e', [0, 0.38, 0.24], [0.45, 0.44, 0.42]), cyl(0.42, 0.2, 0.25, h, [0, 0.62, 0.3], [0.15, 0, 0]), ball(h, [0, 0.86, 0.34], [0.35, 0.35, 0.37]),
    ball(drake ? '#ffd23a' : '#f08a35', [0, 0.82, 0.57], [0.19, 0.08, 0.3]), ball(drake ? '#3b3640' : w, [0, 0.46, -0.46], [0.2, 0.16, 0.3], [0.5, 0, 0])];
  if (drake) p.push(ring(0.23, 0.07, '#ffffff', [0, 0.6, 0.29], [0.15, 0, 0]));
  for (const s of [-1, 1]) p.push(ball(w, [0.24 * s, 0.4, -0.08], [0.14, 0.3, 0.6]), ball('#3f6fe0', [0.3 * s, 0.4, -0.2], [0.06, 0.12, 0.2]), ball('#17141c', [0.15 * s, 0.9, 0.42], [0.07, 0.08, 0.07], [0, 0, 0], 6), ball('#f08a35', [0.12 * s, 0.05, 0.06], [0.18, 0.08, 0.28], [0, 0, 0], 6));
  const root = new B.TransformNode('duck', scene), m = hahmo(p, 0.022); m.parent = root; root.scaling.setAll(DUCK_SCALE); return {root, m};
}
function buildHuman(c) { // ihminen: katse +z-suuntaan
  const root = new B.TransformNode(c.id, scene); root.scaling.setAll(c.size || 1);
  const node = (x, y, z) => { const t = new B.TransformNode('n', scene); t.parent = root; t.position.set(x, y, z); return t; };
  const put = (parts, par) => { const m = hahmo(parts, 0.022); m.parent = par; return m; };
  const dark = '#2b1d14', b = [caps(0.23, 0.78, c.shirt, [0, 1.14, 0], [0, 0, 0], [1, 1, 0.8]), cyl(0.2, 0.15, 0.17, c.skin, [0, 1.52, 0])];
  if (c.skirt) b.push(cyl(0.62, 0.42, 0.78, c.legs, [0, 0.68, 0], [0, 0, 0], 16)); else b.push(caps(0.215, 0.46, c.legs, [0, 0.88, 0], [0, 0, 0], [1, 1, 0.82]));
  if (c.apron) b.push(box(0.36, 0.6, 0.05, c.apron, [0, 0.98, 0.19]));
  if (c.bag) b.push(box(0.16, 0.36, 0.44, c.bag, [0.32, 0.86, 0]), box(0.06, 0.85, 0.4, c.bag, [0, 1.18, 0], [0, 0, 0.75]));
  put(b, root);
  const head = node(0, 1.78, 0), h = [ball(c.skin, [0, 0, 0], [0.54, 0.56, 0.52], [0, 0, 0], 14), ball(c.skin, [0, -0.04, 0.27], [0.08, 0.07, 0.07], [0, 0, 0], 6), ball('#b8433a', [0, -0.14, 0.232], [0.15, 0.05, 0.05], [0, 0, 0], 6)];
  for (const s of [-1, 1]) h.push(ball(dark, [0.115 * s, 0.02, 0.235], [0.085, 0.135, 0.06], [0, 0, 0], 8), ball('#ffffff', [0.1 * s, 0.05, 0.265], [0.035, 0.045, 0.02], [0, 0, 0], 5), ball('#ff9d8c', [0.18 * s, -0.08, 0.19], [0.1, 0.06, 0.05], [0, 0.6 * s, 0], 5), ball(c.skin, [0.27 * s, -0.01, 0], [0.09, 0.14, 0.1], [0, 0, 0], 6));
  h.push(ball(c.hair, [0, 0.09, -0.06], [0.6, 0.52, 0.55], [0, 0, 0], 14));
  if (c.style === 'nuttura') h.push(ball(c.hair, [0, 0.38, -0.12], [0.26, 0.24, 0.26]));
  if (c.style === 'saparot') for (const s of [-1, 1]) h.push(ball(c.hair, [0.36 * s, 0.02, -0.08], [0.2, 0.36, 0.2], [0, 0, 0.4 * s]));
  if (c.style === 'poninhanta') h.push(ball(c.hair, [0, 0.08, -0.42], [0.2, 0.46, 0.22], [0.5, 0, 0]));
  if (c.style === 'pitka') h.push(ball(c.hair, [0, -0.14, -0.15], [0.62, 0.72, 0.34]));
  if (c.style === 'lippis') h.push(ball(c.hat, [0, 0.17, -0.02], [0.63, 0.42, 0.6]), box(0.36, 0.05, 0.3, c.hat, [0, 0.17, 0.36], [0.12, 0, 0]));
  if (c.style === 'hattu') h.push(cyl(0.05, 0.86, 0.9, c.hat, [0, 0.2, -0.02], [-0.08, 0, 0], 20), cyl(0.26, 0.44, 0.54, c.hat, [0, 0.33, -0.04], [-0.08, 0, 0], 16));
  put(h, head);
  const legs = [-1, 1].map(s => { const n = node(0.115 * s, 0.84, 0); put([caps(0.095, 0.84, c.skirt ? c.skin : c.legs, [0, -0.4, 0]), ball(dark, [0, -0.77, 0.06], [0.2, 0.15, 0.34])], n); return n; });
  const arms = [-1, 1].map(s => { const n = node(0.26 * s, 1.4, 0); put([caps(0.075, 0.6, c.shirt, [0, -0.24, 0]), ball(c.skin, [0, -0.56, 0], [0.15, 0.17, 0.15], [0, 0, 0], 8)], n); return n; });
  if (c.broom) put([cyl(1.7, 0.06, 0.06, '#a87850', [0, -0.6, 0.35], [1.2, 0, 0], 6), box(0.5, 0.34, 0.16, '#f0c24f', [0, -0.92, 1.2], [1.2, 0, 0])], arms[1]);
  return {root, head, legs, arms};
}
// Maisa: dobermannin ja saksanpaimenkoiran sekoitus, violetti silinterihattu, punainen lintu ja vihreä panta. Katse +z-suuntaan.
function buildMaisa(c) {
  const root = new B.TransformNode(c.id, scene), f = '#1b1b23', dark = '#0f0e14', lila = '#7a35c8', puna = '#e8402f'; root.scaling.setAll(0.76);
  const node = (x, y, z, par = root) => { const t = new B.TransformNode('n', scene); t.parent = par; t.position.set(x, y, z); return t; };
  const put = (parts, par) => { const m = hahmo(parts, 0.028); m.parent = par; return m; };
  put([caps(0.35, 1.8, f, [0, 1.27, 0], [Math.PI / 2, 0, 0]), ball(f, [0, 1.24, 0.5], [0.8, 0.98, 0.9]), ball(f, [0, 1.28, -0.58], [0.72, 0.76, 0.76]), caps(0.24, 1.15, f, [0, 1.72, 0.84], [0.5, 0, 0]),
    ring(0.86, 0.1, '#4a4658', [0, 1.26, 0.22], [Math.PI / 2, 0, 0]), ring(0.56, 0.13, '#2fae55', [0, 1.8, 0.88], [0.5, 0, 0]), ball('#2fae55', [0, 1.55, 1.16], [0.17, 0.19, 0.08])], root);
  const jalat = [[0.24, 0.6], [-0.24, 0.6], [0.24, -0.64], [-0.24, -0.64]].map(([x, z]) => { const n = node(x, 1.12, z); put([caps(0.125, 1.12, f, [0, -0.5, 0]), ball(f, [0, -1.02, 0.07], [0.28, 0.2, 0.4])], n); return n; });
  const head = node(0, 2.22, 1.12), h = [ball(f, [0, 0, 0], [0.74, 0.7, 0.78], [0, 0, 0], 14), ball('#262630', [0, -0.12, 0.5], [0.36, 0.3, 0.84]), ball('#262630', [0, -0.25, 0.4], [0.28, 0.14, 0.6]), ball(dark, [0, -0.04, 0.9], [0.18, 0.14, 0.13]), ball('#ff8a95', [0.04, -0.33, 0.62], [0.15, 0.06, 0.34], [0.25, 0, 0]),
    cyl(0.06, 0.82, 0.82, lila, [0, 0.33, -0.03], [0, 0, 0], 18), cyl(0.6, 0.6, 0.48, lila, [0, 0.64, -0.03], [0, 0, 0], 18), cyl(0.12, 0.52, 0.5, '#4f1f8c', [0, 0.43, -0.03], [0, 0, 0], 18)];
  for (const s of [-1, 1]) h.push(ball('#ffffff', [0.17 * s, 0.07, 0.31], [0.19, 0.22, 0.12]), ball('#7a4a2c', [0.17 * s, 0.07, 0.34], [0.15, 0.18, 0.11]), ball(dark, [0.17 * s, 0.07, 0.37], [0.1, 0.12, 0.08]), ball('#ffffff', [0.145 * s, 0.11, 0.405], [0.05, 0.05, 0.03]),
    cyl(0.36, 0.16, 0.3, f, [0.38 * s, 0.32, -0.08], [0, 0, -0.5 * s], 8), cyl(0.28, 0.02, 0.22, f, [0.52 * s, 0.4, 0.05], [1.9, 0, -0.35 * s], 8)); // korvan kärki taittuu eteen
  put(h, head);
  const lintu = node(0, 0.94, -0.03, head); put([ball(puna, [0, 0.14, 0], [0.26, 0.24, 0.36]), ball(puna, [0, 0.31, 0.13], [0.2, 0.2, 0.2]), cyl(0.12, 0, 0.07, '#ffb51f', [0, 0.3, 0.27], [Math.PI / 2, 0, 0], 6), ball('#c22f22', [0, 0.2, -0.24], [0.14, 0.06, 0.24], [0.5, 0, 0]),
    ...[-1, 1].flatMap(s => [ball('#c22f22', [0.13 * s, 0.15, -0.02], [0.06, 0.15, 0.24]), ball(dark, [0.08 * s, 0.34, 0.19], [0.04, 0.05, 0.04], [0, 0, 0], 6)])], lintu);
  const tail = node(0, 1.45, -0.92); put([cyl(0.95, 0.06, 0.18, f, [0, 0.36, -0.26], [-0.65, 0, 0])], tail);
  return {root, head, legs: jalat, arms: [node(0, 0, 0), node(0, 0, 0)], tail, lintu};
}
const people = PEOPLE.map((c, i) => ({...(c.koira ? buildMaisa(c) : buildHuman(c)), c, x: c.path[0][0], z: c.path[0][1], ang: c.face || 0, i: 0, ph: i, talk: 0, rest: 0, line: 0, size: c.size || 1}));
// Noudettavat esineet
const ITEMS = {
  tohveli: () => [ball('#ff5f8f', [0, 0.1, 0], [0.42, 0.18, 0.85]), ball('#ff5f8f', [0, 0.2, 0.18], [0.44, 0.3, 0.48]), ball('#ffffff', [0, 0.27, -0.03], [0.46, 0.16, 0.16]), ball('#ffffff', [0, 0.37, 0.24], [0.16, 0.16, 0.16])],
};
for (const t of TASKS) if (t.item) { t.root = new B.TransformNode(t.id, scene); meld(ITEMS[t.item](), 0.025).parent = t.root; t.root.setEnabled(false);
  t.mark = meld([lit(cyl(0.5, 0.26, 0.13, '#ffd84a', [0, 0.4, 0]), 1.5), lit(ball('#ffd84a', [0, 0, 0], [0.2, 0.2, 0.2]), 1.5)], 0.035, false); t.mark.receiveShadows = false; t.mark.setEnabled(false); }
function buildHorse(col, mane, size = 1, headOnly = false) { // hevonen: katse +z-suuntaan
  const root = new B.TransformNode('hevonen', scene); root.scaling.setAll(size); const dark = '#2b1d14';
  const node = (x, y, z, par = root) => { const t = new B.TransformNode('n', scene); t.parent = par; t.position.set(x, y, z); return t; };
  const put = (parts, par) => { const m = hahmo(parts, 0.03); m.parent = par; return m; };
  const neck = node(0, 1.62, 0.8), np = [caps(0.25, 1.35, col, [0, 0.4, 0.25], [0.55, 0, 0], [0.9, 1, 1.15]), ball(col, [0, 0.98, 0.66], [0.42, 0.5, 0.56]), caps(0.17, 0.85, col, [0, 0.78, 0.92], [2.15, 0, 0]), ball('#f3d9c4', [0, 0.6, 1.2], [0.36, 0.32, 0.34]), box(0.1, 0.42, 0.04, '#ffffff', [0, 0.95, 0.98], [-0.98, 0, 0])];
  for (let k = 0; k < 6; k++) np.push(ball(mane, [0, 0.02 + k * 0.2, -0.16 + k * 0.125], [0.17, 0.36, 0.3]));
  np.push(ball(mane, [0, 1.2, 0.76], [0.2, 0.2, 0.4], [0.5, 0, 0]));
  for (const s of [-1, 1]) np.push(cyl(0.28, 0, 0.16, col, [0.14 * s, 1.32, 0.6], [0, 0, -0.15 * s], 6), ball(dark, [0.19 * s, 1.0, 0.82], [0.08, 0.16, 0.13]), ball('#ffffff', [0.225 * s, 1.04, 0.86], [0.03, 0.05, 0.05], [0, 0, 0], 5), ball(dark, [0.09 * s, 0.63, 1.35], [0.05, 0.07, 0.05], [0, 0, 0], 5));
  put(np, neck); if (headOnly) return {root, neck, legs: []};
  put([caps(0.47, 2.15, col, [0, 1.45, 0], [Math.PI / 2, 0, 0], [0.92, 1, 1]), ball(col, [0, 1.5, -0.62], [0.98, 1.04, 1]), ball(col, [0, 1.46, 0.6], [0.9, 1.02, 0.95])], root);
  const tail = node(0, 1.75, -1.05); put([caps(0.13, 1.1, mane, [0, -0.45, -0.14], [0.22, 0, 0])], tail);
  const legs = [[0.26, 0.68], [-0.26, 0.68], [0.26, -0.68], [-0.26, -0.68]].map(([x, z]) => { const n = node(x, 1.15, z); put([caps(0.14, 1.15, col, [0, -0.5, 0]), cyl(0.22, 0.26, 0.34, dark, [0, -1.04, 0.02])], n); return n; });
  return {root, neck, tail, legs};
}
const HA = ARENA.x, HZ = ARENA.z;
const horses = [
  {...buildHorse('#a8663a', '#3a2418'), run: 1, x: HA - 6.6, z: HZ, i: 0, sp: 2.4},
  {...buildHorse('#f2eadf', '#cfc4b4'), run: 1, x: HA + 6.6, z: HZ, i: 2, sp: 2.1},
  {...buildHorse('#d9a45c', '#fff3d9', 0.7), x: -15.5, z: -33, ang: 2.2, graze: 1},
  {...buildHorse('#5a4038', '#2b1d14'), x: -10, z: -32, ang: -0.8, graze: 1},
  ...STALLS.map((x, k) => ({...buildHorse(['#7a4a2c', '#e9dccb', '#4a3b3b'][k], ['#2b1d14', '#b9a58c', '#1f1a20'][k], 0.95, true), x, z: -32.35, ang: 0, stall: 1})),
].map((h, k) => ({ang: 0, ph: k * 1.7, drop: 1 + k, ...h}));
const TRACK = [[HA - 6.6, HZ + 9], [HA + 6.6, HZ + 9], [HA + 6.6, HZ - 9.4], [HA - 6.6, HZ - 9.4]];
const cakeSrc = meld([[0, 0.12, 0], [0.26, 0.11, 0.08], [-0.24, 0.11, 0.1], [0.08, 0.11, -0.25], [-0.13, 0.11, -0.2], [0.05, 0.11, 0.27], [0.1, 0.3, 0.04], [-0.1, 0.29, 0.02], [0, 0.44, 0]].map((p, k) => ball(k % 2 ? '#7d5a2a' : '#946c34', p, [0.32, 0.27, 0.3], [0, k, 0], 6)), 0.025, false); cakeSrc.isVisible = false;
const cakes = Array.from({length: HUNT.max}, () => { const m = cakeSrc.createInstance('kakka'); m.setEnabled(false); return {m, on: false, x: 0, z: 0, k: 0}; });
// Taikakissa lasten piirroksen väreillä: sininen reuna, iso sininen korva ja raidallinen jättihäntä
const BLUE = '#2f7fe0', tube = (path, rad, hex, p, ro) => paint(MB.CreateTube('u', {path: path.map(q => new V3(...q)), radius: rad, tessellation: 8, cap: 3}, scene), hex, p, ro);
function buildCat() {
  const root = new B.TransformNode('taikakissa', scene), rust = '#b4502a', gold = '#e0b325', lime = '#6fcb3c', pink = '#ff5fae', red = '#e8502f', plum = '#8a3fd0'; root.scaling.setAll(0.78);
  const node = (x, y, z, par = root) => { const t = new B.TransformNode('n', scene); t.parent = par; t.position.set(x, y, z); return t; };
  const put = (parts, par) => { const m = hahmo(parts, 0.04); m.outlineColor = B.Color3.FromHexString('#1d56b0'); m.parent = par; return m; };
  put([caps(0.25, 1.35, '#3b9be8', [0, 0.84, 0], [Math.PI / 2, 0, 0]), ball(rust, [0, 0.9, 0.42], [0.58, 0.6, 0.62]), ball(red, [0, 0.86, -0.42], [0.57, 0.56, 0.5]), ball(lime, [0, 1, -0.62], [0.4, 0.34, 0.4]), caps(0.17, 0.6, rust, [0, 1.12, 0.62], [0.5, 0, 0])], root);
  const head = node(0, 1.42, 0.78), arch = x => tube(Array.from({length: 9}, (_, i) => { const a = i / 8 * Math.PI, q = x + Math.cos(a) * 0.1, y = 0.0 + Math.sin(a) * 0.15; return [q, y, 0.47 * Math.sqrt(Math.max(0, 1 - (q / 0.52) ** 2 - (y / 0.46) ** 2)) + 0.015]; }), 0.032, '#ffffff');
  put([ball('#58b947', [0, 0, 0], [1, 0.88, 0.9], [0, 0, 0], 16), ball(pink, [0.17, 0.01, -0.01], [0.75, 0.84, 0.88], [0, 0, 0], 14), ball(BLUE, [0.27, 0.02, -0.05], [0.6, 0.78, 0.8], [0, 0, 0], 14), ball(gold, [-0.06, 0.2, 0], [0.5, 0.54, 0.76], [0, 0, 0], 12),
    lit(arch(-0.19), 1.4), lit(arch(0.19), 1.4), ball(BLUE, [0, -0.09, 0.45], [0.15, 0.1, 0.1]), ball('#ffffff', [0, -0.19, 0.41], [0.22, 0.09, 0.1]),
    cyl(0.62, 0, 0.34, BLUE, [-0.37, 0.52, -0.04], [0, 0, 0.38], 12), cyl(0.44, 0, 0.22, rust, [-0.35, 0.48, 0.07], [0, 0, 0.38], 10), ball(BLUE, [0.38, 0.34, -0.04], [0.52, 0.62, 0.42]), cyl(0.7, 0, 0.44, BLUE, [0.43, 0.77, -0.04], [0, 0, -0.12], 14)], head);
  // häntä: raidat tyvestä kärkeen
  const tail = node(0, 1.02, -0.72), tp = []; let y = 0;
  for (const [h, a, b, c] of [[0.28, 0.17, 0.26, lime], [0.22, 0.26, 0.55, lime], [0.2, 0.55, 0.74, rust], [0.2, 0.74, 0.84, rust], [0.32, 0.84, 0.84, gold], [0.28, 0.84, 0.68, plum], [0.34, 0.68, 0.36, BLUE], [0.34, 0.36, 0, BLUE]]) { tp.push(cyl(h, b, a, c, [0, y + h / 2, 0], [0, 0, 0], 16)); y += h; }
  put(tp, tail); tail.scaling.z = 0.72;
  const legs = [[0.17, 0.46, gold], [-0.17, 0.46, gold], [0.17, -0.46, red], [-0.17, -0.46, red]].map(([x, z, c]) => { const n = node(x, 0.76, z); put([caps(0.105, 0.72, c, [0, -0.32, 0]), ball(BLUE, [0, -0.68, 0.05], [0.25, 0.16, 0.32])], n); return n; });
  return {root, head, tail, legs};
}
const cat = {...buildCat(), x: 0, z: 0, ang: 0, ph: 0, n: 0, run: false, think: 0, wait: 0, tx: 0, tz: 0, gone: 0, seen: false, zoomT: 9, told: 0, pop: 0};
// Vekotin piirroksen mukaan: vyöllinen laatikko, spiraali, käsi ja vipu. Kulkee koiran selässä.
const gadget = (() => {
  const root = new B.TransformNode('vekotin', scene), wood = '#a8492a', put = (p, par) => { const m = hahmo(p, 0.028); m.parent = par; return m; }, node = (x, y, z, par = root) => { const t = new B.TransformNode('n', scene); t.parent = par; t.position.set(x, y, z); return t; };
  put([box(0.66, 0.5, 0.56, '#fff3d9', [0, 0.25, 0]), box(0.7, 0.12, 0.6, wood, [0, 0.26, 0]), box(0.2, 0.17, 0.05, '#ffd84a', [0, 0.26, -0.31]), box(0.86, 0.08, 0.36, wood, [0, -0.02, 0]),
    tube([[-0.2, 0.48, 0], [-0.14, 0.62, 0], [-0.3, 0.68, 0], [-0.2, 0.82, 0], [-0.36, 0.9, 0]], 0.035, wood)], root);
  const disc = node(-0.4, 1.08, 0); put([cyl(0.09, 0.52, 0.52, '#ffffff', [0, 0, 0], [Math.PI / 2, 0, 0], 22), ...[-0.06, 0.06].map(z => tube(Array.from({length: 26}, (_, i) => [Math.cos(i * 0.5) * i * 0.0085, Math.sin(i * 0.5) * i * 0.0085, z]), 0.022, wood))], disc);
  const lever = node(0.3, 0.42, 0); put([cyl(0.42, 0.06, 0.06, wood, [0, 0.2, 0]), box(0.2, 0.34, 0.2, '#e8502f', [0, 0.5, 0])], lever); lever.rotation.z = -0.7;
  const arm = node(0.02, 0.48, 0); put([tube(Array.from({length: 14}, (_, i) => [Math.sin(i * 0.95) * 0.07, i * 0.055, 0]), 0.035, wood)], arm);
  const hand = node(0.02, 1.2, 0); put([ball('#ffffff', [0, 0.1, 0], [0.32, 0.3, 0.18]), ...[-0.11, -0.035, 0.04, 0.115].map((x, k) => caps(0.042, 0.26, '#ffffff', [x, 0.28 - Math.abs(k - 1.5) * 0.02, 0], [0, 0, -x * 1.6])), caps(0.045, 0.22, '#ffffff', [-0.19, 0.12, 0], [0, 0, 0.9])], hand);
  root.setEnabled(false); return {root, disc, lever, arm, hand, on: false, t: 0};
})();
// Siivet lentävälle sorsalle
const wings = [-1, 1].map(s => { const n = new B.TransformNode('siipi', scene); hahmo([ball('#a39a8e', [0.36 * s, 0, 0], [0.75, 0.09, 0.42]), ball('#3f6fe0', [0.4 * s, 0.01, -0.13], [0.45, 0.08, 0.16])], 0.022).parent = n; n.position.set(0.18 * s, 0.5, 0); n.setEnabled(false); return n; });
const sparks = Array.from({length: 30}, (_, i) => { const m = MB.CreateSphere('kipinä', {diameter: 0.3, segments: 5}, scene); m.material = glow(['#ff5fae', '#ffd84a', '#6fcb3c', '#3b9be8', '#a45cf0', '#ff8f3f'][i % 6], 0.95); m.setEnabled(false); return {m, t: 0, vx: 0, vy: 0, vz: 0}; });
let sparkI = 0;
function spark(x, y, z, sp = 1) { const p = sparks[sparkI++ % sparks.length], a = Math.random() * 6.28; p.t = 0.9; p.vx = Math.cos(a) * sp; p.vz = Math.sin(a) * sp; p.vy = 0.6 + Math.random() * sp; p.m.position.set(x, y, z); p.m.setEnabled(true); }
const dogs = DOGS.map(buildDog);
const ducks = Array.from({length: 6}, (_, i) => ({...buildDuck(i % 2 === 0), state: 'lost', x: 0, z: 0, hx: 0, hz: 0, ang: 0, t: i, tx: 0, tz: 0, wait: 0}));

// Valo-opaste ja taitojen tehosteet
const beam = MB.CreateCylinder('beam', {height: 70, diameter: 7, tessellation: 24, cap: 0}, scene); beam.position.y = 35; beam.material = glow('#fff09a', 0.38); beam.material.backFaceCulling = false; beam.setEnabled(false);
const trailMat = glow('#fff27a', 0.95), trail = Array.from({length: 12}, () => { const m = MB.CreateSphere('t', {diameter: 0.5, segments: 8}, scene); m.material = trailMat; m.renderOutline = true; m.outlineWidth = 0.04; m.outlineColor = B.Color3.FromHexString('#e08a1c'); m.setEnabled(false); return m; });
const arrow = meld([cyl(1.1, 0, 1.1, '#ff5fa2', [0, 0, 1], [Math.PI / 2, 0, 0], 4), box(0.42, 0.34, 1.3, '#ff5fa2', [0, 0, -0.1])], 0.05, false); arrow.setEnabled(false);
const poop = meld([ball('#8a5a34', [0, 0.16, 0], [1, 0.4, 1]), ball('#96643b', [0, 0.4, 0], [0.74, 0.36, 0.74]), ball('#a36f43', [0, 0.62, 0], [0.46, 0.32, 0.46]), cyl(0.3, 0, 0.22, '#a36f43', [0.03, 0.82, 0], [0, 0, -0.3])], 0.03); poop.setEnabled(false);
const waves = [0, 1, 2].map(() => { const m = MB.CreateTorus('w', {diameter: 2, thickness: 0.09, tessellation: 32}, scene); m.material = glow('#b7e35a', 0.7); m.setEnabled(false); return m; });
const puffs = Array.from({length: 14}, () => { const m = MB.CreateSphere('p', {diameter: 0.7, segments: 6}, scene); m.material = glow('#fff6e0', 0.85); m.setEnabled(false); return {m, t: 0, vx: 0, vz: 0}; });
let puffI = 0;
function puff(x, z, y = 0.3, sp = 1.5) { const p = puffs[puffI++ % puffs.length], a = Math.random() * 6.28; p.t = 0.6; p.vx = Math.cos(a) * sp; p.vz = Math.sin(a) * sp; p.m.position.set(x, y, z); p.m.setEnabled(true); }
const roiskeet = Array.from({length: 20}, () => { const m = MB.CreateSphere('roiske', {diameter: 0.2, segments: 5}, scene); m.material = toonMat; m.setEnabled(false); m.receiveShadows = false; return {m, t: 0, vx: 0, vy: 0, vz: 0}; });
let roiskeI = 0;
function roiskuta(x, z, hex, n = 7, y = 0.28) {
  for (let i = 0; i < n; i++) {
    const p = roiskeet[roiskeI++ % roiskeet.length], a = Math.random() * 6.28, sp = 1.4 + Math.random() * 2.2;
    p.t = 0.45 + Math.random() * 0.25; p.vx = Math.cos(a) * sp; p.vz = Math.sin(a) * sp; p.vy = 1.6 + Math.random() * 2.2;
    varitaMesh(p.m, hex); p.m.position.set(x, y, z); p.m.scaling.setAll(0.7 + Math.random() * 0.7); p.m.setEnabled(true);
  }
}
