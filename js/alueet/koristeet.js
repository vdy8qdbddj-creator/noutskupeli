/* ===== KORISTEET: mutalammikot ja kaatunut maaliämpäri. Hauskoja yksityiskohtia, eivät vaikuta tehtäviin. ===== */
const KORISTEET = [];
const MUTA = '#6b4423';
function mutalammikko(x, z, r = 1.75) {
  keepFree.push({x, z, w: r * 2 + 2.4, d: r * 2 + 2.4});
  F(x, z, cyl(0.05, r * 2.15, r * 2.25, '#5a3a22', [x, 0.07, z], [0, 0, 0], 18), cyl(0.04, r * 1.45, r * 1.55, '#7a5230', [x, 0.095, z], [0, 0, 0], 16),
    ball('#4a301c', [x + 0.35, 0.11, z - 0.18], [0.55, 0.08, 0.42], [0, 0.4, 0], 6), ball('#8a5a34', [x - 0.4, 0.1, z + 0.22], [0.38, 0.07, 0.32], [0, 1.1, 0], 6));
  KORISTEET.push({id: 'muta' + KORISTEET.length, laji: 'muta', x, z, r: r * 0.82});
}
function kaatunutMaali(x, z, hex = '#ff5fae') {
  keepFree.push({x: x + 0.5, z, w: 5, d: 4});
  S(x, z, cyl(0.72, 0.52, 0.6, '#d9d2c5', [x, 0.3, z], [0.15, 0.4, 1.2], 14), cyl(0.08, 0.56, 0.56, hex, [x + 0.12, 0.46, z + 0.04], [0.15, 0.4, 1.2], 14),
    cyl(0.06, 0.62, 0.5, '#b9b3a8', [x - 0.02, 0.62, z - 0.02], [0.15, 0.4, 1.2], 14));
  F(x, z, cyl(0.045, 2.5, 2.7, hex, [x + 0.95, 0.08, z + 0.18], [0, 0, 0], 18), ball(hex, [x + 1.45, 0.1, z - 0.15], [0.7, 0.08, 0.5], [0, 0.5, 0], 6),
    ball('#ffffff', [x + 0.55, 0.1, z + 0.55], [0.28, 0.06, 0.22], [0, 0, 0], 5));
  KORISTEET.push({id: 'maali', laji: 'maali', x: x + 0.85, z: z + 0.15, r: 1.2, vari: hex});
}
mutalammikko(7.4, -22.4);
mutalammikko(-16.5, 9.2, 1.55);
kaatunutMaali(-7.2, -23.2, '#ff5fae');
function osuuKoriste(x, z) { return KORISTEET.find(k => Math.hypot(x - k.x, z - k.z) < k.r); }
