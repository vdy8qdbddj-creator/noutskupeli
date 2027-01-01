/* ===== GRAFIIKAN LAATU: valinta valikossa ja automaattinen kevennys ===== */
// Tasot: 0 = hieno, 1 = ääriviivat vain hahmoilla, 2 = lisäksi pienempi tarkkuus ja kevyemmät varjot.
const LAATU = {valinta: muisti.lue('laatu', 'auto'), taso: 0, aika: 0, ruudut: 0, odota: 3000, alku: 0, lukko: false, raja: 40};
const LAADUT = {auto: 'automaattinen', hieno: 'hieno', kevyt: 'kevyt'};
if (!Object.hasOwn(LAADUT, LAATU.valinta)) LAATU.valinta = 'auto';
const TARKKUUS = touch ? 1.6 : 2;

function asetaTaso(n) {
  LAATU.taso = n; TOON.viivat = n ? 1 : 2;
  engine.setHardwareScalingLevel(1 / Math.min(devicePixelRatio || 1, n > 1 ? 1.1 : TARKKUUS));
  shadows.filteringQuality = n > 1 ? B.ShadowGenerator.QUALITY_LOW : touch ? B.ShadowGenerator.QUALITY_MEDIUM : B.ShadowGenerator.QUALITY_HIGH;
}
function valitseLaatu(v) {
  Object.assign(LAATU, {valinta: v, aika: 0, ruudut: 0, odota: 2000, alku: 0, lukko: false});
  $('laatu').textContent = `Grafiikka: ${LAADUT[v]}`; asetaTaso(v === 'kevyt' ? 2 : 0);
}
// Mittaa ruutunopeutta kahden sekunnin jaksoissa ja keventää askel kerrallaan, jos peli nykii.
// Jos kevennys ei auta, hitaus johtuu muusta (esim. iPadin virransäästö pitää 30 ruudussa), ja hieno laatu palaa.
function stepLaatu(ms) {
  if (LAATU.valinta !== 'auto' || LAATU.lukko || G.mode !== 'play') return;
  if (ms > 400) { LAATU.aika = LAATU.ruudut = 0; return; } // välilehti oli piilossa
  if (LAATU.odota > 0) { LAATU.odota -= ms; return; }
  LAATU.aika += ms; LAATU.ruudut++;
  if (LAATU.aika < 2000) return;
  const fps = LAATU.ruudut * 1000 / LAATU.aika; LAATU.aika = LAATU.ruudut = 0;
  if (fps >= LAATU.raja) return;
  if (LAATU.taso === 0) LAATU.alku = fps;
  if (LAATU.taso < 2) { asetaTaso(LAATU.taso + 1); LAATU.odota = 1000; return; }
  LAATU.lukko = true; if (fps < LAATU.alku * 1.12) asetaTaso(0);
}
$('laatu').onclick = () => { const k = Object.keys(LAADUT); $('laatu').blur(); valitseLaatu(k[(k.indexOf(LAATU.valinta) + 1) % k.length]); muisti.tallenna('laatu', LAATU.valinta); };
valitseLaatu(LAATU.valinta);
