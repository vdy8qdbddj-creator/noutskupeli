/* ===== KORISTEET: mutalammikot ja maaliämpäri. Hauskoja yksityiskohtia, eivät vaikuta tehtäviin. ===== */
const KORISTEET = [];
const MUTA = '#6b4423';
const MAALI = {x: -7.2, z: -23.2, hex: '#ff5fae', kaatunut: false, aika: 0, anim: 0, kesto: 25, oma: false, juuri: null, ampari: null, latakko: []};
function mutalammikko(x, z, r = 1.75) {
  keepFree.push({x, z, w: r * 2 + 2.4, d: r * 2 + 2.4});
  F(x, z, cyl(0.05, r * 2.15, r * 2.25, '#5a3a22', [x, 0.07, z], [0, 0, 0], 18), cyl(0.04, r * 1.45, r * 1.55, '#7a5230', [x, 0.095, z], [0, 0, 0], 16),
    ball('#4a301c', [x + 0.35, 0.11, z - 0.18], [0.55, 0.08, 0.42], [0, 0.4, 0], 6), ball('#8a5a34', [x - 0.4, 0.1, z + 0.22], [0.38, 0.07, 0.32], [0, 1.1, 0], 6));
  KORISTEET.push({id: 'muta' + KORISTEET.length, laji: 'muta', x, z, r: r * 0.82});
}
function rakennaMaali() {
  const {x, z, hex} = MAALI;
  keepFree.push({x: x + 0.5, z, w: 5, d: 4});
  const juuri = new B.TransformNode('maali', scene); juuri.position.set(x, 0, z);
  const ampari = new B.TransformNode('ampari', scene); ampari.parent = juuri;
  const osat = [
    cyl(0.72, 0.52, 0.6, '#d9d2c5', [0, 0.36, 0], [0, 0, 0], 14),
    cyl(0.08, 0.56, 0.56, hex, [0, 0.7, 0], [0, 0, 0], 14),
    cyl(0.06, 0.62, 0.5, '#b9b3a8', [0, 0.74, 0], [0, 0, 0], 14),
    cyl(0.04, 0.5, 0.5, '#8d8680', [0, 0.78, 0], [0, 0, 1.15], 10)
  ];
  for (const m of osat) { m.parent = ampari; m.material = toonMat; m.renderOutline = true; m.outlineWidth = 0.028; m.outlineColor = INK; }
  const latakko = [
    cyl(0.045, 2.5, 2.7, hex, [0.95, 0.08, 0.18], [0, 0, 0], 18),
    ball(hex, [1.45, 0.1, -0.15], [0.7, 0.08, 0.5], [0, 0.5, 0], 6),
    ball('#ffffff', [0.55, 0.1, 0.55], [0.28, 0.06, 0.22], [0, 0, 0], 5)
  ];
  for (const m of latakko) { m.parent = juuri; m.material = toonMat; m.setEnabled(false); m.receiveShadows = false; }
  MAALI.juuri = juuri; MAALI.ampari = ampari; MAALI.latakko = latakko;
  piirraMaali();
}
function piirraMaali() {
  if (!MAALI.ampari) return;
  const k = MAALI.anim, nakyy = typeof WORLD === 'undefined' || !WORLD.kuu;
  MAALI.juuri.setEnabled(nakyy);
  MAALI.ampari.rotation.z = k * 1.38;
  MAALI.ampari.position.set(k * 0.22, k * 0.1, 0);
  for (const m of MAALI.latakko) {
    const s = Math.max(0.001, k);
    m.setEnabled(nakyy && k > 0.04);
    m.scaling.set(s, 1, s);
    m.visibility = Math.min(1, k * 1.2);
  }
}
function asetaMaali(kaatunut, aika, oma) {
  MAALI.kaatunut = !!kaatunut;
  MAALI.aika = kaatunut ? (aika || Date.now()) : 0;
  MAALI.oma = !!oma && !!kaatunut;
  if (!kaatunut) MAALI.anim = Math.min(MAALI.anim, 1);
}
function nollaaMaali() { asetaMaali(false, 0, false); MAALI.anim = 0; piirraMaali(); }
function kaadaMaali() {
  if (MAALI.kaatunut) return false;
  asetaMaali(true, Date.now(), true);
  if (typeof MP !== 'undefined' && MP.on && typeof lahetaMaali === 'function') lahetaMaali();
  return true;
}
function nostaMaali() {
  if (!MAALI.kaatunut && MAALI.anim <= 0) return;
  asetaMaali(false, 0, false);
  if (typeof MP !== 'undefined' && MP.on && typeof lahetaMaali === 'function') lahetaMaali();
}
function stepMaali(dt) {
  if (MAALI.kaatunut && MAALI.aika && Date.now() - MAALI.aika > MAALI.kesto * 1000) nostaMaali();
  const tavoite = MAALI.kaatunut ? 1 : 0;
  if (MAALI.anim !== tavoite) MAALI.anim += Math.sign(tavoite - MAALI.anim) * Math.min(Math.abs(tavoite - MAALI.anim), dt * (MAALI.kaatunut ? 2.4 : 1.6));
  piirraMaali();
}
function osuuKoriste(x, z) {
  const muta = KORISTEET.find(k => Math.hypot(x - k.x, z - k.z) < k.r);
  if (muta) return muta;
  if (Math.hypot(x - MAALI.x, z - MAALI.z) < 1.12 && !MAALI.kaatunut) return {id: 'ampari', laji: 'kaada', x: MAALI.x, z: MAALI.z, vari: MAALI.hex};
  if (MAALI.kaatunut && (Math.hypot(x - MAALI.x, z - MAALI.z) < 1.2 || (MAALI.anim > 0.28 && Math.hypot(x - (MAALI.x + 0.95), z - (MAALI.z + 0.18)) < 1.25))) return {id: 'maali', laji: 'maali', x: MAALI.x + 0.95, z: MAALI.z + 0.18, r: 1.25, vari: MAALI.hex};
  return null;
}
mutalammikko(7.4, -22.4);
mutalammikko(-16.5, 9.2, 1.55);
rakennaMaali();
