/* ===== MONINPELI: huonekoodi, aula ja yhteinen maailma ===== */
// Pelit käyttävät samaa Firebase Realtime Databasea kuin tulostaulu, mutta eri polkua: /pelit/KOODI.
// Pelaaja kirjoittaa vain oman solmunsa. Tavarat lukitaan polkuun otto, jotta kaksi koiraa ei saa samaa esinettä.
const KOODIABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const MP = {on: false, host: false, koodi: '', id: '', avain: '', liittyi: 0, tila: '', data: null, vieraat: [], otto: {}, pyynto: '', lukko: false, vie: false, lahetys: 0, maailmaT: 0, sykeT: 0, kuuntelu: null, valmis: false, aloitus: null, tulos: '', alkoi: 0, juhlittu: false, matkalla: 0, maailmoja: 0, viesti: '', viestiN: 0, chatT: 0, nahdyt: new Set()};
const PANNAT = ['#3f8fe8', '#ef4136', '#ffb51f', '#41c9b0'];
function pelaajaJarjestys() {
  return Object.entries((MP.data && MP.data.pelaajat) || {}).filter(([, p]) => p && nimiOk(p.nimi)).sort((a, b) => (a[1].liittyi || 0) - (b[1].liittyi || 0) || a[0].localeCompare(b[0]));
}
function pantaVari(id) {
  if (!MP.on) return DOGS[G.dog].collar;
  const i = Math.max(0, pelaajaJarjestys().findIndex(([pid]) => pid === id));
  return PANNAT[i % PANNAT.length];
}
function siistiViesti(t) {
  return String(t || '').normalize('NFC').replace(/[^\p{L}\p{N} .,!?'’\-:]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 80);
}
const listaksi = x => !x ? [] : Array.isArray(x) ? x : Object.keys(x).sort((a, b) => a - b).map(k => x[k]);
const pari = p => Array.isArray(p) ? p : p && typeof p === 'object' ? [p[0] ?? p.x, p[1] ?? p.z] : [0, 0];
const palveluKanta = () => {
  const q = new URLSearchParams(location.search).get('palvelu') || '';
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(q) ? q : TULOSPALVELU;
};
const peliOsoite = (polku = '') => `${palveluKanta().replace(/\/$/, '')}/pelit/${MP.koodi}${polku}.json`;
const satunnainen = n => Array.from({length: n}, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.random() * 36 | 0]).join('');
const uusiKoodi = () => Array.from({length: 4}, () => KOODIABC[Math.random() * KOODIABC.length | 0]).join('');
const koodiOk = k => /^[A-HJ-NP-Z2-9]{4}$/.test(k);
const nyt = () => Date.now();
const tuore = (t, raja = 12000) => t && nyt() - t < raja;
function fbLoki(laji, tapa, polku, tila, teksti) { console.warn('Yhteispeli', laji, tapa, polku || '/', tila, teksti || ''); }
async function fbVastaus(tapa, polku, data) {
  const r = await fetch(peliOsoite(polku), {method: tapa, cache: 'no-store', headers: data === undefined ? undefined : {'Content-Type': 'application/json'}, body: data === undefined ? undefined : JSON.stringify(data)});
  if (r.status === 401 || r.status === 403) {
    const teksti = await r.text().catch(() => '');
    fbLoki('saannot tai tarkistus', tapa, polku, r.status, teksti.replace(/\s+/g, ' ').slice(0, 180));
    throw new Error('saannot');
  }
  if (!r.ok) { fbLoki('verkko', tapa, polku, r.status, ''); throw new Error('verkko'); }
  return r.json();
}
async function fbHae(polku) { return fbVastaus('GET', polku); }
async function fbPut(polku, data) { return fbVastaus('PUT', polku, data); }
async function fbPatch(polku, data) { return fbVastaus('PATCH', polku, data); }
async function fbPoista(polku) { try { await fetch(peliOsoite(polku), {method: 'DELETE'}); } catch (e) {} }
const PELAAJIA_MAX = 4, PAIKKOJA_MAX = 6;
const pelaajaMaara = pelaajat => Object.values(pelaajat || {}).filter(p => p && p.nimi).length;
async function fbHaeEtag(polku) {
  const r = await fetch(peliOsoite(polku), {cache: 'no-store', headers: {'X-Firebase-ETag': 'true'}});
  if (r.status === 401 || r.status === 403) throw new Error('saannot');
  if (!r.ok) throw new Error('verkko');
  return {data: await r.json(), etag: r.headers.get('ETag') || r.headers.get('etag')};
}
async function fbLukitse(esine, arvo) { // Firebase-tapahtuma: kirjoitus onnistuu vain, jos arvo ei ole ehtinyt muuttua
  const url = peliOsoite('/otto/' + esine);
  for (let k = 0; k < 4; k++) {
    const g = await fetch(url, {cache: 'no-store', headers: {'X-Firebase-ETag': 'true'}});
    if (g.status === 401 || g.status === 403) throw new Error('saannot');
    const etag = g.headers.get('ETag') || g.headers.get('etag'), vanha = await g.json();
    if (vanha && vanha !== arvo) return false;
    if (vanha === arvo) return true;
    if (!etag) {
      const p = await fetch(url, {method: 'PUT', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(arvo)});
      if (!p.ok) continue;
      const nytArvo = await fbHae('/otto/' + esine); return nytArvo === arvo;
    }
    const p = await fetch(url, {method: 'PUT', headers: {'Content-Type': 'application/json', 'if-match': etag}, body: JSON.stringify(arvo)});
    if (p.status === 412) continue;
    if (p.ok) return true;
  }
  const uudestaan = await fbHae('/otto/' + esine); return uudestaan === arvo;
}
function mpVirhe(e) {
  const t = e && e.message === 'saannot' ? 'Huoneen tietoja ei saatu tallennettua. Yritä uudelleen tai pyydä aikuista katsomaan konsolia.' : 'Verkkoon ei saada yhteyttä. Yritä hetken päästä uudelleen.';
  say(t, 5); if ($('aulavirhe')) $('aulavirhe').textContent = t; if ($('liityvirhe')) $('liityvirhe').textContent = t;
}
function mpNimet() { return Object.values((MP.data && MP.data.pelaajat) || {}).filter(p => p && nimiOk(p.nimi)); }
function mpJoukkue() {
  const nimet = mpNimet().map(p => nimi(p.nimi));
  const yhdessa = nimet.join(' ja ');
  const k = nimesta(yhdessa.length <= 14 ? yhdessa : (nimet[0] || 'joukkue'));
  return k || P.nimi;
}
function piirraAula() {
  if (!MP.on) return;
  $('aulakoodi').textContent = MP.koodi;
  const rivit = Object.entries((MP.data && MP.data.pelaajat) || {}).filter(([, p]) => p && nimiOk(p.nimi)).sort((a, b) => (a[1].liittyi || 0) - (b[1].liittyi || 0));
  nollaa($('aulalista'), ...rivit.map(([id, p]) => {
    const e = tee('li', undefined, id === MP.id ? 'oma' : '');
    const panta = tee('i', undefined, 'panta'); panta.style.background = pantaVari(id);
    e.append(panta, tee('b', nimi(p.nimi)), tee('span', DOGS[p.koira | 0] ? DOGS[p.koira | 0].name : 'Koira'), tee('small', id === (MP.data.isanta || '') ? 'Isäntä' : 'Pelaaja'));
    return e;
  }));
  $('aulaohje').textContent = MP.host ? 'Kerro kaverille huonekoodi. Mukaan voi tulla myös kesken pelin.' : 'Odota, että isäntä aloittaa pelin.';
  $('aulaaloita').hidden = !MP.host; $('aulaaloita').disabled = rivit.length < 1;
}
function naytaAula() { $('aula').hidden = false; $('liityikkuna').hidden = true; $('menu').hidden = true; piirraAula(); }
function piilotaAula() { $('aula').hidden = true; }
function kuunteleHuone() {
  if (MP.kuuntelu) MP.kuuntelu.close();
  const es = new EventSource(peliOsoite());
  MP.kuuntelu = es;
  const paivita = (polku, data, patch) => {
    if (!MP.on) return;
    if (polku === '/') { if (patch && MP.data && data && typeof data === 'object') Object.assign(MP.data, data); else MP.data = data || {}; }
    else {
      MP.data ??= {};
      const osat = polku.split('/').filter(Boolean); let o = MP.data;
      for (let i = 0; i < osat.length - 1; i++) o = o[osat[i]] ??= {};
      if (data === null) delete o[osat[osat.length - 1]]; else if (patch && typeof data === 'object' && o[osat[osat.length - 1]] && typeof o[osat[osat.length - 1]] === 'object') Object.assign(o[osat[osat.length - 1]], data); else o[osat[osat.length - 1]] = data;
    }
    if (!MP.data || !MP.data.pelaajat) { if (G.mode !== 'menu') say('Huone suljettiin.', 4); poistuHuoneesta(true); return; }
    MP.otto = MP.data.otto || {};
    MP.host = MP.data.isanta === MP.id;
    if (MP.data.tila === 'aula') { if (G.mode === 'play' || G.mode === 'win' || G.mode === 'tauko') { /* peli jatkuu */ } else naytaAula(); }
    if (MP.data.tila === 'peli' && !MP.valmis) kaynnistaYhteispeli();
    if (MP.data.maailma && !MP.host) sovellaMaailma(MP.data.maailma);
    if (typeof sovellaMaaliVerkosta === 'function') sovellaMaaliVerkosta(MP.data.maali);
    paivitaVieraat(); piirraAula(); paivitaChatista(); if (typeof paivitaPanta === 'function') paivitaPanta();
  };
  es.addEventListener('put', e => { try { const d = JSON.parse(e.data); paivita(d.path, d.data, false); } catch (err) {} });
  es.addEventListener('patch', e => { try { const d = JSON.parse(e.data); paivita(d.path, d.data, true); } catch (err) {} });
  es.addEventListener('cancel', e => { fbLoki('kuuntelu estetty', 'LISTEN', '', 401, e && e.data); mpVirhe({message: 'saannot'}); });
  es.onerror = () => {};
}
function omaTila() {
  const D = dogs[G.dog];
  return {avain: MP.avain, nimi: P.nimi, koira: G.dog, liittyi: MP.liittyi, syke: nyt(), x: +G.x.toFixed(2), z: +G.z.toFixed(2), y: +G.y.toFixed(2), h: +G.h.toFixed(3), v: +G.v.toFixed(2), ph: +G.ph.toFixed(2), air: !!G.air, squat: G.squat > 0, sniff: G.sniff > 0, zoom: G.zoom > 0, carry: G.carry ? (WORLD.kuu ? spaceDucks.indexOf(G.carry) : ducks.indexOf(G.carry)) : -1, kuu: !!WORLD.kuu, item: G.item ? G.item.id : '', pyynto: MP.pyynto || '', lika: D && D.likaT > 0 ? D.likaHex : '', likaT: D ? +Math.max(0, D.likaT).toFixed(2) : 0, likaLaji: D && D.likaT > 0 ? D.likaLaji : '', viesti: MP.viesti || '', viestiN: MP.viestiN || 0};
}
async function lahetaOma(heti) {
  if (!MP.on) return;
  MP.matkalla++;
  try { await (MP.kesken = fbPatch('/pelaajat/' + MP.id, omaTila())); } catch (e) { if (heti) mpVirhe(e); }
  MP.matkalla--;
}
function vaihdaVieraanKoira(v, i) { // jokainen koira rakennetaan vain kerran, ja suussa oleva saalis siirtyy uudelle koiralle
  if (v.koiraMalli === i) return;
  const vanha = v.koira, uusi = v.koirat[i] ??= buildDog(DOGS[i]);
  if (vanha) {
    for (const n of [...ducks, ...spaceDucks, ...TASKS.filter(t => t.item)]) if (n.root.parent === vanha.mouth) n.root.parent = uusi.mouth;
    uusi.root.position.copyFrom(vanha.root.position); uusi.root.rotation.copyFrom(vanha.root.rotation); uusi.root.setEnabled(vanha.root.isEnabled()); vanha.root.setEnabled(false);
    if (vanha.root.isEnabled() || uusi.root.isEnabled()) for (let k = 0; k < 8; k++) puff(v.x, v.z, 1, 3);
  } else uusi.root.setEnabled(false);
  v.koira = uusi; v.koiraMalli = i;
}
function poistaVieras(v) { // saalis irti ennen kuin koirat poistetaan
  for (const k of v.koirat) if (k) {
    for (const d of [...ducks, ...spaceDucks]) if (d.root.parent === k.mouth) { d.root.parent = null; d.root.scaling.setAll(DUCK_SCALE); }
    for (const t of TASKS) if (t.item && t.root.parent === k.mouth) { t.root.parent = null; t.root.position.set(t.x || 0, t.y || 0, t.z || 0); t.root.scaling.setAll(1); }
    k.root.dispose();
  }
  v.nimilappu.remove();
}
function varmistaKaveri(id, p) {
  let v = MP.vieraat.find(q => q.id === id);
  if (!v) {
    const nimilappu = tee('span', undefined, 'nimilappu'); $('nimilaput').append(nimilappu);
    v = {id, koira: null, koirat: [], koiraMalli: -1, nimilappu, buf: [], x: 0, z: -17, y: 0, h: 0, v: 0, ph: 0, elossa: true};
    MP.vieraat.push(v);
    if (MP.valmis && nyt() - MP.alkoi > 3000) say(`${nimi(p.nimi)} liittyi peliin!`, 3);
  }
  vaihdaVieraanKoira(v, DOGS[p.koira | 0] ? p.koira | 0 : 0);
  v.nimi = p.nimi; v.koiraI = p.koira | 0; v.elossa = tuore(p.syke, 14000);
  asetaPanta(v.koira, pantaVari(id));
  v.nimilappu.replaceChildren(tee('i', undefined, 'panta'), document.createTextNode(nimi(p.nimi)));
  v.nimilappu.querySelector('.panta').style.background = pantaVari(id);
    v.buf.push({t: nyt(), x: p.x || 0, z: p.z || -17, y: p.y || 0, h: p.h || 0, v: p.v || 0, ph: p.ph || 0, air: !!p.air, squat: !!p.squat, sniff: !!p.sniff, zoom: !!p.zoom, carry: p.carry ?? -1, kuu: !!p.kuu, item: p.item || '', lika: /^#[0-9a-fA-F]{6}$/.test(p.lika || '') ? p.lika : '', likaT: Math.max(0, Math.min(12, +p.likaT || 0)), likaLaji: p.likaLaji === 'maali' ? 'maali' : p.likaLaji === 'muta' ? 'muta' : ''});
  if (v.buf.length > 8) v.buf.shift();
  return v;
}
function paivitaVieraat() {
  if (!MP.on || !MP.data) return;
  const pelaajat = MP.data.pelaajat || {}, nahdyt = new Set();
  for (const [id, p] of Object.entries(pelaajat)) {
    if (!p || id === MP.id) continue;
    nahdyt.add(id); const v = varmistaKaveri(id, p);
    v.koira.root.setEnabled((G.mode === 'play' || G.mode === 'win' || G.mode === 'tauko') && !!v.buf.at(-1)?.kuu === !!WORLD.kuu);
  }
  MP.vieraat = MP.vieraat.filter(v => nahdyt.has(v.id) || poistaVieras(v));
}
const sKuussa = v => !!(v.buf[v.buf.length - 1] && v.buf[v.buf.length - 1].kuu);
function piirraVieraat(dt) {
  const t = nyt() - 90;
  for (const v of MP.vieraat) {
    if (!v.elossa || (G.mode !== 'play' && G.mode !== 'win' && G.mode !== 'tauko') || !!sKuussa(v) !== !!WORLD.kuu) { v.koira.root.setEnabled(false); v.nimilappu.hidden = true; continue; }
    v.koira.root.setEnabled(true);
    (v.koira.kypara ??= teeKypara(v.koira.head, 0.08, 1.22)).setEnabled(!!WORLD.kuu);
    let a = v.buf[0], b = v.buf[v.buf.length - 1];
    for (let i = 0; i < v.buf.length - 1; i++) if (v.buf[i].t <= t && v.buf[i + 1].t >= t) { a = v.buf[i]; b = v.buf[i + 1]; break; }
    const k = a && b && b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 1, s = b || a || v;
    const lerp = (x, y) => x + (y - x) * k;
    v.x = a && b ? lerp(a.x, b.x) : s.x; v.z = a && b ? lerp(a.z, b.z) : s.z; v.y = a && b ? lerp(a.y, b.y) : s.y;
    v.h = s.h; v.v = s.v; v.ph = (v.ph || 0) + (s.v || 0) * dt * 2.1;
    const D = v.koira; D.root.position.set(v.x, v.y, v.z); D.root.rotation.y = v.h;
    const amp = Math.min(1, Math.abs(v.v) / 6), sn = Math.sin(v.ph), L = D.legs;
    if (s.air && v.y > 0.02) { L[0].rotation.x = L[1].rotation.x = -0.8; L[2].rotation.x = L[3].rotation.x = 0.8; }
    else { L[0].rotation.x = L[3].rotation.x = sn * 0.7 * amp; L[1].rotation.x = L[2].rotation.x = -sn * 0.7 * amp; }
    D.rig.position.y = Math.abs(Math.cos(v.ph)) * 0.12 * amp - (s.squat ? 0.18 : 0); D.tail.rotation.y = Math.sin(G.t * 10 * D.hanta) * (D.hanta > 1 ? 0.8 : 0.55);
    D.head.rotation.set(s.sniff ? 0.75 : 0, 0, 0);
    D.likaHex = s.lika || ''; D.likaT = s.likaT || 0; D.likaLaji = s.likaLaji || ''; D.likaKesto = D.likaLaji === 'maali' ? 11 : 9;
    asetaPanta(D, pantaVari(v.id)); asetaLika(D, D.likaHex, likaVoima(D));
    if (s.carry >= 0 && s.kuu && spaceDucks[s.carry]) { const d = spaceDucks[s.carry]; d.state = 'carry'; d.root.parent = D.mouth; d.root.position.set(0, -0.12, 0.06); d.root.rotation.set(0, Math.PI / 2, 0); d.root.scaling.setAll(1.15); d.root.setEnabled(true); }
    else if (s.carry >= 0 && ducks[s.carry]) { const d = ducks[s.carry]; d.state = 'carry'; d.root.parent = D.mouth; d.root.position.set(0, -0.12, 0.06); d.root.rotation.set(0, Math.PI / 2, 0); d.root.scaling.setAll(1.15); }
    if (s.item) { const task = TASKS.find(q => q.id === s.item); if (task) { task.root.parent = D.mouth; task.root.position.set(0, -0.1, 0.05); task.root.setEnabled(true); } }
    const p = V3.Project(new V3(v.x, 2.3 + v.y, v.z), B.Matrix.IdentityReadOnly, scene.getTransformMatrix(), cam.viewport);
    const show = p.z > 0 && p.z < 1; v.nimilappu.hidden = !show;
    if (show) v.nimilappu.style.transform = `translate(${p.x * innerWidth}px,${p.y * innerHeight}px) translate(-50%,-120%)`;
  }
}
function mpKoirat() {
  const a = [{id: MP.id || 'oma', x: G.x, z: G.z, y: G.y}];
  if (MP.on) for (const v of MP.vieraat) if (v.elossa) a.push(v);
  return a;
}
function mpLahin(x, z) { return mpKoirat().sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; }
function mpEtaisyys(p) { const k = mpLahin(p.x, p.z); return Math.hypot(k.x - p.x, k.z - p.z); }
function kokoaMaailma() {
  return {
    s: G.saved, t: Math.round(G.time * 10) / 10,
    d: ducks.map(d => [d.state, +d.x.toFixed(2), +d.z.toFixed(2), +(d.ang || 0).toFixed(2), +d.hx.toFixed(2), +d.hz.toFixed(2), d.tx, d.tz]),
    q: TASKS.filter(t => t.item).map(t => [t.id, t.st, t.x || 0, t.z || 0, t.y || 0, t.tehty ? 1 : 0]),
    h: {st: H.st, n: H.n, t: H.t, cakes: cakes.map(c => c.on ? [+c.x.toFixed(2), +c.z.toFixed(2)] : 0), ox: owner.x, oz: owner.z},
    c: {x: cat.x, z: cat.z, n: cat.n, seen: cat.seen, gone: cat.gone, run: cat.run, ang: cat.ang},
    g: gadget.on, ajat: Object.fromEntries(ajot), voitettu: G.mode === 'win' || G.saved >= 6,
    a: spaceDucks.map(d => [d.state, +d.x.toFixed(2), +d.y.toFixed(2), +d.z.toFixed(2), +(d.ang || 0).toFixed(2), +d.t.toFixed(2)]),
    as: WORLD.saved,
    maali: typeof MAALI !== 'undefined' ? {kaatunut: !!MAALI.kaatunut, aika: MAALI.kaatunut ? MAALI.aika || 0 : 0} : {kaatunut: false, aika: 0}
  };
}
function sovellaMaailma(m) {
  if (!m || MP.host) return;
  if (typeof m.s === 'number') G.saved = m.s;
  if (m.d) listaksi(m.d).forEach((r, i) => {
    const d = ducks[i]; if (!d || !r) return;
    const st = r[0];
    if (st === 'lost' && G.carry !== d && MP.otto['s' + i] !== MP.id) { d.state = 'lost'; d.x = r[1]; d.z = r[2]; d.ang = r[3]; d.hx = r[4]; d.hz = r[5]; d.root.parent = null; d.root.setEnabled(!WORLD.kuu); d.root.position.set(d.x, 0, d.z); d.root.rotation.set(0, d.ang, 0); d.root.scaling.setAll(DUCK_SCALE); }
    else if (st === 'swim' || st === 'drop') { if (d.state !== 'swim' && d.state !== 'drop') { d.state = 'drop'; d.t = 0; d.tx = r[1]; d.tz = r[2]; } }
    else if (st === 'carry' && G.carry !== d) d.state = 'carry';
  });
  if (m.q) for (const r of listaksi(m.q)) { const t = TASKS.find(q => q.id === r[0]); if (!t) continue; t.st = r[1]; t.x = r[2]; t.z = r[3]; t.y = r[4]; t.tehty = !!r[5]; if (t.st === 'kesken' && G.item !== t) { t.root.parent = null; t.root.position.set(t.x, t.y, t.z); t.root.setEnabled(true); } if (t.st === 'valmis' || t.tehty) { t.root.setEnabled(G.item === t); } }
  if (m.h) { H.st = m.h.st; H.n = m.h.n; H.t = m.h.t; owner.x = m.h.ox; owner.z = m.h.oz; listaksi(m.h.cakes).forEach((c, i) => { const q = cakes[i]; if (!q) return; if (c) { const xz = pari(c); q.on = true; q.x = xz[0]; q.z = xz[1]; q.m.position.set(q.x, 0.09, q.z); q.m.setEnabled(true); q.k = 1; q.m.scaling.setAll(1.15); } else { q.on = false; q.m.setEnabled(false); } }); }
  if (m.c) { Object.assign(cat, {x: m.c.x, z: m.c.z, n: m.c.n, seen: m.c.seen, gone: m.c.gone, run: m.c.run, ang: m.c.ang}); }
  if (m.ajat) { ajot.clear(); for (const [id, s] of Object.entries(m.ajat)) ajot.set(id, s); }
  if (m.voitettu && G.mode === 'play' && G.saved >= 6 && !MP.juhlittu) finish();
  if (typeof m.as === 'number') WORLD.saved = m.as;
  if (m.a) listaksi(m.a).forEach((r, i) => {
    const d = spaceDucks[i]; if (!d || !r) return;
    const st = r[0];
    if (st === 'fly' && G.carry !== d && MP.otto['a' + i] !== MP.id) { d.state = 'fly'; d.x = r[1]; d.y = r[2]; d.z = r[3]; d.ang = r[4]; d.t = r[5]; d.root.parent = null; d.root.setEnabled(WORLD.kuu); }
    else if (st === 'home') { d.state = 'home'; d.root.setEnabled(false); }
    else if (st === 'carry' && G.carry !== d) d.state = 'carry';
  });
  if (m.as >= 8 && G.mode === 'play' && WORLD.kuu && !WORLD.palkittu) avaruusValmis();
  if (m.maali && typeof sovellaMaaliVerkosta === 'function') sovellaMaaliVerkosta(m.maali);
  score();
}
async function yritaOtto(esine) {
  if (!MP.on) return true;
  if (MP.lukko) return false;
  MP.lukko = true;
  try {
    const ok = await yritaOttoNyt(esine); MP.lukko = false; if (MP.pyynto === esine) MP.pyynto = ''; return ok;
  } catch (e) { MP.lukko = false; return false; }
}
async function yritaOttoNyt(esine) {
  try {
    const ok = await fbLukitse(esine, MP.id);
    if (ok) { MP.otto[esine] = MP.id; return true; }
    say('Kaveri ehti ensin!', 2); return false;
  } catch (e) {
    if (MP.host) { try { await fbPut('/otto/' + esine, MP.id); MP.otto[esine] = MP.id; return true; } catch (err) { mpVirhe(err); return false; } }
    MP.pyynto = esine; await lahetaOma(); 
    for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 80)); const o = await fbHae('/otto/' + esine).catch(() => null); if (o === MP.id) return true; if (o && o !== MP.id) { say('Kaveri ehti ensin!', 2); return false; } }
    return false;
  }
}
async function vapautaOtto(esine) { if (!MP.on) return; try { const o = await fbHae('/otto/' + esine); if (o === MP.id) await fbPut('/otto/' + esine, ''); } catch (e) {} }
async function mpNappaaSorsa(i) {
  if (G.carry || G.item || MP.lukko) return;
  if (!await yritaOtto('s' + i)) return;
  const d = ducks[i]; if (!d || d.state !== 'lost' && d.state !== 'carry') { await vapautaOtto('s' + i); return; }
  aloitaAika('aika_sorsat'); G.carry = d; dist = pondField; d.state = 'carry'; d.root.parent = dogs[G.dog].mouth; d.root.position.set(0, -0.12, 0.06); d.root.rotation.set(0, Math.PI / 2, 0); d.root.scaling.setAll(1.15); play('pickup'); say('Sorsa hellästi suussa. Seuraa valoja Puistolammelle!', 4);
}
async function mpTuoSorsa() {
  if (!G.carry || MP.vie) return;
  MP.vie = true;
  const i = ducks.indexOf(G.carry), d = G.carry, p = dogs[G.dog].mouth.getAbsolutePosition();
  try { await fbPut('/otto/s' + i, 'kotona'); } catch (e) {}
  G.carry = null; d.root.parent = null; d.root.scaling.setAll(DUCK_SCALE);
  const a = Math.atan2(G.z, G.x); Object.assign(d, {state: 'drop', t: 0, x: p.x, z: p.z, tx: Math.cos(a) * 6.2, tz: Math.sin(a) * 6.2, ang: Math.atan2(-G.x, -G.z)});
  if (MP.host) G.saved = ducks.filter((_, k) => (MP.otto['s' + k] === 'kotona') || k === i).length;
  MP.otto['s' + i] = 'kotona'; MP.vie = false;
  score(); if (G.saved < 6) say(`Sorsa on kotona! Vielä ${6 - G.saved} etsittävänä.`);
}
function synkkaaOtot() {
  if (!MP.host) return;
  ducks.forEach((d, i) => {
    const o = MP.otto['s' + i];
    if (o === 'kotona' && d.state !== 'swim' && d.state !== 'drop') {
      if (G.carry === d) G.carry = null;
      d.root.parent = null; d.root.scaling.setAll(DUCK_SCALE);
      Object.assign(d, {state: 'drop', t: 0, tx: 6.2, tz: 0, ang: 0});
    } else if (o && o !== 'kotona' && o !== MP.id && d.state === 'lost') d.state = 'carry';
    else if (!o && d.state === 'carry' && G.carry !== d) { d.state = 'lost'; d.root.parent = null; d.root.setEnabled(true); }
  });
  G.saved = ducks.filter((_, i) => MP.otto['s' + i] === 'kotona').length;
  spaceDucks.forEach((d, i) => {
    const o = MP.otto['a' + i];
    if (o === 'kotona' && d.state !== 'home') {
      if (G.carry === d) G.carry = null;
      d.root.parent = null; d.root.scaling.setAll(DUCK_SCALE); d.state = 'home'; d.root.setEnabled(false);
    } else if (o && o !== 'kotona' && o !== MP.id && d.state === 'fly') d.state = 'carry';
    else if (!o && d.state === 'carry' && G.carry !== d) { d.state = 'fly'; d.root.parent = null; d.root.setEnabled(WORLD.kuu); }
  });
  WORLD.saved = spaceDucks.filter((_, i) => MP.otto['a' + i] === 'kotona').length;
  if (WORLD.saved >= 8 && G.mode === 'play' && !WORLD.palkittu) avaruusValmis();
}
async function mpNappaaAvaruus(i) {
  if (G.carry || G.item || MP.lukko) return;
  if (!await yritaOtto('a' + i)) return;
  const d = spaceDucks[i]; if (!d || d.state !== 'fly' && d.state !== 'carry') { await vapautaOtto('a' + i); return; }
  aloitaAika('aika_avaruussorsat'); G.carry = d; d.state = 'carry'; d.root.parent = dogs[G.dog].mouth; d.root.position.set(0, -0.12, 0.06); d.root.rotation.set(0, Math.PI / 2, 0); d.root.scaling.setAll(1.15); play('pickup'); say('Avaruussorsa hellästi suussa. Vie se vaaleanpunaiselle planeetalle!', 4);
}
async function mpTuoAvaruus() {
  if (!G.carry || MP.vie) return;
  MP.vie = true;
  const i = spaceDucks.indexOf(G.carry), d = G.carry;
  try { await fbPut('/otto/a' + i, 'kotona'); } catch (e) {}
  G.carry = null; d.root.parent = null; d.root.scaling.setAll(DUCK_SCALE); d.state = 'home'; d.root.setEnabled(false);
  if (MP.host) WORLD.saved = spaceDucks.filter((_, k) => MP.otto['a' + k] === 'kotona' || k === i).length;
  else WORLD.saved++;
  MP.otto['a' + i] = 'kotona'; MP.vie = false;
  score(); play('splash');
  if (WORLD.saved < 8) say(`Avaruussorsa on turvassa! Vielä ${8 - WORLD.saved} etsittävänä.`);
  else avaruusValmis();
}
async function mpNappaaEsine(t) {
  if (G.carry || G.item) return;
  if (!await yritaOtto(t.id)) return;
  G.talk = null; G.item = t; t.root.parent = dogs[G.dog].mouth; t.root.position.set(0, -0.1, 0.05); t.root.rotation.set(0, Math.PI / 2, 0); t.root.scaling.setAll(1.1); play('pickup');
  const p = people.find(q => q.c.id === t.giver); dist = makeField(p.x, p.z, 1.8); say(`${t.name} löytyi! Seuraa valoja takaisin.`, 4);
}
async function mpNappaaKakka(c, i) {
  if (!c.on) return;
  if (!await yritaOtto('k' + i)) return;
  c.on = false; c.m.setEnabled(false); H.n++; score(); play('pickup'); for (let k = 0; k < 3; k++) puff(c.x, c.z, 0.4, 2);
}
function kasittelePyynnot() {
  if (!MP.host || !MP.data) return;
  for (const [id, p] of Object.entries(MP.data.pelaajat || {})) {
    if (!p || !p.pyynto) continue;
    const e = String(p.pyynto);
    if (!MP.otto[e]) fbPut('/otto/' + e, id).then(() => { MP.otto[e] = id; }).catch(() => {});
  }
}
function siivoaPoistuneet() {
  if (!MP.host || !MP.data) return;
  const pelaajat = MP.data.pelaajat || {};
  for (const [id, p] of Object.entries(pelaajat)) {
    if (!p || tuore(p.syke, 14000) || id === MP.id) continue;
    fbPoista('/pelaajat/' + id);
    for (const [e, kuka] of Object.entries(MP.otto || {})) if (kuka === id) fbPut('/otto/' + e, '').catch(() => {});
  }
  // Lähteneen pelaajan saalis vapautuu, vaikka hän olisi sulkenut sivun
  for (const [e, kuka] of Object.entries(MP.otto || {})) if (kuka && kuka !== 'kotona' && !pelaajat[kuka] && !/^k\d+$/.test(e)) fbPut('/otto/' + e, '').catch(() => {});
  const jarj = Object.entries(pelaajat).filter(([, p]) => p && p.nimi && tuore(p.syke, 14000)).sort((a, b) => (a[1].liittyi || 0) - (b[1].liittyi || 0) || a[0].localeCompare(b[0]));
  for (const [id] of jarj.slice(PELAAJIA_MAX)) if (id !== MP.id) fbPoista('/pelaajat/' + id);
  if (!tuore(MP.data.syke, 20000) && MP.data.isanta !== MP.id) {
    const jaljella = Object.entries(pelaajat).filter(([, p]) => p && tuore(p.syke, 14000)).sort((a, b) => (a[1].liittyi || 0) - (b[1].liittyi || 0));
    if (jaljella[0] && jaljella[0][0] === MP.id) fbPatch('', {isanta: MP.id}).catch(() => {});
  }
}
async function luoHuone() {
  MP.id = satunnainen(12); MP.avain = satunnainen(16); MP.liittyi = nyt(); MP.host = true; MP.valmis = false;
  for (let n = 0; n < 8; n++) {
    MP.koodi = uusiKoodi();
    try {
      const vanha = await fbHae('');
      if (vanha && tuore(vanha.syke, 180000)) continue;
      if (vanha) await fbPoista('');
      await fbPut('', {isanta: MP.id, luotu: nyt(), syke: nyt(), tila: 'aula', pelaajat: {[MP.id]: {avain: MP.avain, nimi: P.nimi, koira: G.dog, liittyi: MP.liittyi, syke: nyt()}}});
      MP.on = true; MP.data = await fbHae(''); kuunteleHuone(); naytaAula(); say('Huone on valmis. Kerro koodi kaverille!', 4); return;
    } catch (e) { MP.on = false; mpVirhe(e); $('menu').hidden = false; return; }
  }
  say('Huonetta ei juuri nyt saatu luotua. Yritä uudelleen.', 4);
}
async function liityHuoneeseen(koodi) {
  MP.koodi = koodi; 
  try {
    const data = await fbHae('');
    if (!data || !data.pelaajat) { $('liityvirhe').textContent = 'Huonetta ei löytynyt. Tarkista koodi.'; return; }
    if (!tuore(data.syke, 180000) && !tuore(data.luotu, 180000)) { $('liityvirhe').textContent = 'Huone on vanhentunut. Pyydä uusi koodi.'; return; }
    if (data.tila !== 'aula' && data.tila !== 'peli') { $('liityvirhe').textContent = 'Peli on jo päättynyt. Pyydä uusi koodi.'; return; }
    const taynna = () => { $('liityvirhe').textContent = 'Huone on täynnä. Siihen mahtuu neljä pelaajaa.'; };
    if (pelaajaMaara(data.pelaajat) >= PELAAJIA_MAX) return taynna();
    MP.id = satunnainen(12); MP.avain = satunnainen(16); MP.liittyi = nyt(); MP.host = false; MP.valmis = false; MP.on = true; MP.data = data;
    const ennen = await fbHaeEtag('/pelaajat');
    if (pelaajaMaara(ennen.data) >= PELAAJIA_MAX) { MP.on = false; return taynna(); }
    await fbPut('/pelaajat/' + MP.id, {avain: MP.avain, nimi: P.nimi, koira: G.dog, liittyi: MP.liittyi, syke: nyt()});
    const jalkeen = await fbHae('/pelaajat') || {};
    const jarjestys = Object.entries(jalkeen).filter(([, p]) => p && p.nimi).sort((a, b) => (a[1].liittyi || 0) - (b[1].liittyi || 0) || a[0].localeCompare(b[0]));
    if (jarjestys.length > PELAAJIA_MAX && !jarjestys.slice(0, PELAAJIA_MAX).some(([id]) => id === MP.id)) {
      await fbPoista('/pelaajat/' + MP.id); MP.on = false; MP.id = ''; return taynna();
    }
    MP.data = await fbHae('') || data;
    kuunteleHuone();
    if (MP.data.tila === 'peli') kaynnistaYhteispeli(true); else naytaAula(); // käynnissä olevaan peliin pääsee suoraan
  } catch (e) { MP.on = false; mpVirhe(e); }
}
async function aloitaHuone() {
  if (!MP.host) return;
  const paikat = Object.values(LEVEL.spots).flatMap(pickTwo).slice(0, PAIKKOJA_MAX);
  try {
    await fbPatch('', {tila: 'peli', syke: nyt(), paikat, siemen: Math.random() * 1e9 | 0});
    MP.valmis = false; kaynnistaYhteispeli();
  } catch (e) { mpVirhe(e); }
}
function kaynnistaYhteispeli(kesken) {
  if (MP.valmis || !MP.data || MP.data.tila !== 'peli') return;
  MP.valmis = true; MP.alkoi = nyt(); MP.juhlittu = false; piilotaAula(); $('liityikkuna').hidden = true;
  const ids = Object.keys(MP.data.pelaajat || {}).sort();
  const oma = Math.max(0, ids.indexOf(MP.id));
  start(G.dog, {paikat: listaksi(MP.data.paikat).map(pari).slice(0, PAIKKOJA_MAX), x: (oma - (ids.length - 1) / 2) * 1.3, z: -17});
  $('dogs').hidden = false; $('poistu').hidden = false; $('poistu').textContent = `Huone ${MP.koodi} · Poistu`;
  naytaChat(true); paivitaPanta(); if (!touch) $('keys').textContent = 'Nuolet tai WASD liikkuu · Shift juoksee · Väli hyppää · E taito · Q vekotin · 1–3 vaihtaa koiraa · T juttele';
  score(); const m = kesken && MP.data.maailma;
  if (m) { // kesken tullut: jo kotona olevat sorsat uivat valmiiksi, eikä muiden voittoa juhlita uudelleen
    if (m.s >= 6) MP.juhlittu = true;
    if (m.as >= 8) WORLD.palkittu = true;
    listaksi(m.d).forEach((r, i) => { if (r && ducks[i] && (r[0] === 'swim' || r[0] === 'drop')) Object.assign(ducks[i], {state: 'swim', x: r[1], z: r[2], t: i * 1.05}); });
    MP.otto = MP.data.otto || {}; sovellaMaailma(m); paivitaVieraat();
  }
  say(kesken ? 'Pääsit mukaan peliin! Auta kavereita.' : 'Yhteispeli alkoi! Auttakaa toisianne.', 4);
}
async function poistuHuoneesta(hiljaa) {
  if (!MP.on && !MP.koodi) { piilotaAula(); $('liityikkuna').hidden = true; if (G.mode !== 'play') menu(); return; }
  const koodi = MP.koodi, id = MP.id, host = MP.host;
  if (MP.kuuntelu) { MP.kuuntelu.close(); MP.kuuntelu = null; }
  MP.on = false; MP.valmis = false; MP.data = null;
  const omat = Object.entries(MP.otto || {}).filter(([, kuka]) => kuka === id).map(([e]) => e);
  for (const v of MP.vieraat) poistaVieras(v);
  MP.vieraat = []; MP.viesti = ''; MP.viestiN = 0; MP.nahdyt = new Set(); $('chatviestit')?.replaceChildren(); $('nimilaput').replaceChildren(); $('dogs').hidden = false; $('poistu').hidden = true; naytaChat(false); piilotaAula(); $('liityikkuna').hidden = true;
  if ($('keys') && !touch) $('keys').textContent = 'Nuolet tai WASD liikkuu · Shift juoksee · Väli hyppää · E taito · Q vekotin · 1–3 vaihtaa koiraa';
  try {
    await Promise.resolve(MP.kesken).catch(() => {}); // myöhässä perille tuleva sijainti ei saa luoda pelaajaa uudelleen
    MP.koodi = koodi; for (const e of omat) await fbPut('/otto/' + e, ''); // kesken jäänyt saalis vapaaksi muille
    await fbPoista('/pelaajat/' + id);
    const jaljella = await fbHae('/pelaajat');
    if (!jaljella) await fbPoista('');
    else if (host) { const seuraava = Object.keys(jaljella)[0]; if (seuraava) await fbPatch('', {isanta: seuraava, syke: nyt()}); }
  } catch (e) {}
  MP.koodi = ''; MP.id = '';
  if (G.mode === 'play' || G.mode === 'win' || G.mode === 'tauko') menu();
  else { G.mode = 'menu'; $('menu').hidden = false; }
  if (!hiljaa) say('Poistuit huoneesta.', 3);
}
function stepMoninpeli(dt) {
  if (!MP.on) return;
  piirraVieraat(dt);
  MP.sykeT += dt; MP.lahetys += dt; MP.maailmaT += dt;
  if (MP.lahetys > 0.08 && MP.matkalla < 10) { // hidas verkko: ei kasata lähetyksiä jonoon
    MP.lahetys = 0; lahetaOma();
  }
  if (MP.sykeT > 2) {
    MP.sykeT = 0; lahetaOma();
    if (MP.host) { fbPatch('', {syke: nyt()}).catch(() => {}); siivoaPoistuneet(); kasittelePyynnot(); }
    else if (MP.data && !tuore(MP.data.syke, 20000)) {
      const jaljella = Object.entries(MP.data.pelaajat || {}).filter(([, p]) => p && tuore(p.syke, 14000)).sort((a, b) => (a[1].liittyi || 0) - (b[1].liittyi || 0));
      if (jaljella[0] && jaljella[0][0] === MP.id) { MP.host = true; fbPatch('', {isanta: MP.id, syke: nyt()}).catch(() => {}); say('Sinusta tuli huoneen isäntä.', 3); }
    }
  }
  if (MP.host && G.mode === 'play' && MP.maailmaT > 0.1 && MP.maailmoja < 10) { MP.maailmaT = 0; synkkaaOtot(); MP.maailmoja++; fbPut('/maailma', kokoaMaailma()).catch(() => {}).finally(() => { MP.maailmoja--; }); }
}
addEventListener('pagehide', () => { if (MP.on) { navigator.sendBeacon?.(peliOsoite('/pelaajat/' + MP.id), ''); fetch(peliOsoite('/pelaajat/' + MP.id), {method: 'DELETE', keepalive: true}).catch(() => {}); } });
$('luohuone').onclick = () => { $('luohuone').blur(); kysyNimi(() => luoHuone()); };
$('liity').onclick = () => { $('liity').blur(); kysyNimi(() => { $('liityikkuna').hidden = false; $('huonekoodi').value = ''; $('liityvirhe').textContent = ''; if (!touch) $('huonekoodi').focus(); }); };
$('liitylomake').onsubmit = e => { e.preventDefault(); const k = $('huonekoodi').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!koodiOk(k)) { $('liityvirhe').textContent = 'Kirjoita neljän merkin huonekoodi.'; return; } liityHuoneeseen(k); };
$('liityperu').onclick = () => { $('liityikkuna').hidden = true; $('menu').hidden = false; };
$('aulakoirat').innerHTML = DOGS.map((d, i) => `<button data-i="${i}"><b>${d.name}</b></button>`).join('');
$('aulakoirat').onclick = e => { const b = e.target.closest('button'); if (!b) return; G.dog = +b.dataset.i; [...$('aulakoirat').children].forEach((n, k) => n.setAttribute('aria-pressed', k === G.dog)); lahetaOma(); };
$('aulaaloita').onclick = () => aloitaHuone();
$('aulapoistu').onclick = () => poistuHuoneesta();
$('poistu').onclick = () => { $('poistu').blur(); poistuHuoneesta(); };
function naytaChat(on) {
  if (!$('chat')) return;
  $('chat').hidden = !on;
  if (!on) { $('chatlaatikko').hidden = true; $('chatteksti')?.blur(); }
}
function avaaChat() {
  if (!MP.on || G.mode !== 'play') return;
  $('chatlaatikko').hidden = false; $('chatnappi').setAttribute('aria-expanded', 'true');
  for (const k in keys) keys[k] = false;
  if (!touch) $('chatteksti').focus();
}
function suljeChat() {
  if (!$('chatlaatikko')) return;
  $('chatlaatikko').hidden = true; $('chatnappi').setAttribute('aria-expanded', 'false'); $('chatteksti').blur();
}
function lisaaChatRivi(id, n, teksti, pelaajaNimi, panta) {
  const avain = id + ':' + n; if (MP.nahdyt.has(avain) || !teksti) return;
  MP.nahdyt.add(avain);
  const rivi = tee('li'), merkki = tee('i', undefined, 'panta'), nimiEl = tee('b', nimi(pelaajaNimi) || 'Pelaaja'), viestiEl = tee('span', teksti);
  merkki.style.background = panta; rivi.append(merkki, nimiEl, viestiEl); $('chatviestit').append(rivi);
  while ($('chatviestit').children.length > 30) $('chatviestit').firstChild.remove();
  $('chatviestit').scrollTop = $('chatviestit').scrollHeight;
}
function paivitaChatista() {
  if (!MP.on || !MP.data || !$('chatviestit')) return;
  for (const [id, p] of Object.entries(MP.data.pelaajat || {})) {
    if (!p || !p.viestiN) continue;
    lisaaChatRivi(id, p.viestiN | 0, siistiViesti(p.viesti), p.nimi, pantaVari(id));
  }
}
async function lahetaChat(teksti) {
  if (!MP.on) return;
  const viesti = siistiViesti(teksti); if (!viesti) return;
  if (nyt() - MP.chatT < 700) return;
  MP.chatT = nyt(); MP.viestiN = (MP.viestiN || 0) + 1; MP.viesti = viesti;
  lisaaChatRivi(MP.id, MP.viestiN, viesti, P.nimi, pantaVari(MP.id));
  $('chatteksti').value = '';
  await lahetaOma(true);
}
$('chatnappi').onclick = () => { $('chatnappi').blur(); if ($('chatlaatikko').hidden) avaaChat(); else suljeChat(); };
$('chatsulje').onclick = () => suljeChat();
$('chatlomake').onsubmit = e => { e.preventDefault(); lahetaChat($('chatteksti').value); };
$('chatteksti').addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Escape') { e.preventDefault(); suljeChat(); } });
addEventListener('keydown', e => { if (e.code === 'Escape' && $('chatlaatikko') && !$('chatlaatikko').hidden) suljeChat(); });
function sovellaMaaliVerkosta(m) {
  if (typeof MAALI === 'undefined') return;
  if (MAALI.oma && MAALI.kaatunut && Date.now() - MAALI.aika < 2500 && (!m || !m.kaatunut)) return;
  if (m && m.kaatunut && m.aika && Date.now() - m.aika < MAALI.kesto * 1000) asetaMaali(true, +m.aika, false);
  else if (m && !m.kaatunut && !MAALI.oma) asetaMaali(false, 0, false);
}
async function lahetaMaali() {
  if (!MP.on || typeof MAALI === 'undefined') return;
  try { await fbPut('/maali', {kaatunut: !!MAALI.kaatunut, aika: MAALI.kaatunut ? MAALI.aika || 0 : 0}); } catch (e) {}
}
