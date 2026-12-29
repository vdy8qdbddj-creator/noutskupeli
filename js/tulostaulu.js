/* ===== TULOSTAULU: ajanotto, nimimerkki ja jokaisen paras tulos ===== */
// Tulos on aina kokonaisluku: aika sekunnin kymmenyksinä tai kappalemäärä.
// Nimimerkki tallennetaan numeroina, esim. "3-7" = NIMET.alku[3] + NIMET.loppu[7]. Vapaata tekstiä ei tallenneta mihinkään.
const muisti = {
  lue(k, oletus) { try { return JSON.parse(localStorage.getItem('noutsku-' + k)) ?? oletus; } catch (e) { return oletus; } },
  tallenna(k, v) { try { localStorage.setItem('noutsku-' + k, JSON.stringify(v)); } catch (e) {} },
};
const nimiOk = k => { const m = /^(\d{1,2})-(\d{1,2})$/.exec(k); return !!m && +m[1] < NIMET.alku.length && +m[2] < NIMET.loppu.length; };
const nimi = k => { const [a, b] = k.split('-'); return `${NIMET.alku[a]} ${NIMET.loppu[b]}`; };
const arvoNimi = () => `${Math.random() * NIMET.alku.length | 0}-${Math.random() * NIMET.loppu.length | 0}`;
const onAika = id => id.startsWith('aika_');
const parempi = (id, a, b) => b === undefined || (onAika(id) ? a < b : a > b);
const aika = v => `${Math.floor(v / 600)}:${String(Math.floor(v / 10) % 60).padStart(2, '0')}`;
const tulosTeksti = (id, v) => onAika(id) ? `${aika(v)},${v % 10}` : `${v} kpl`;

const P = {nimi: muisti.lue('nimi', ''), valittu: true, huone: muisti.lue('huone', ''), taulu: LISTAT[0].id, ennen: null, jatko: null, verkko: ''};
if (!nimiOk(P.nimi)) { P.nimi = arvoNimi(); P.valittu = false; }
const tulokset = muisti.lue('tulokset', {}); // {lista: {nimimerkki: paras}}
const paras = (id, k = P.nimi) => tulokset[id]?.[k];
function kirjaa(id, k, v) { // palauttaa true, jos tulos on nimimerkin uusi paras
  if (!LISTAT.some(l => l.id === id) || !nimiOk(k) || !Number.isInteger(v) || v <= 0 || !parempi(id, v, paras(id, k))) return false;
  (tulokset[id] ??= {})[k] = v; muisti.tallenna('tulokset', tulokset); return true;
}
const jarjestys = id => Object.entries(tulokset[id] || {}).filter(([k]) => nimiOk(k)).sort((a, b) => onAika(id) ? a[1] - b[1] : b[1] - a[1]);

// Käynnissä olevat ajanotot. Aika kulkee vain pelatessa.
const ajot = new Map();
function aloitaAika(id) { if (!ajot.has(id)) { ajot.set(id, 0); score(); } }
const kello = id => ajot.has(id) ? ` <b class="kello" data-ajo="${id}">${aika(Math.floor(ajot.get(id) * 10))}</b>` : '';
function stepAjat(dt) {
  if (G.mode !== 'play') return;
  for (const [id, s] of ajot) ajot.set(id, s + dt);
  document.querySelectorAll('[data-ajo]').forEach(e => { const t = aika(Math.floor((ajot.get(e.dataset.ajo) || 0) * 10)); if (e.textContent !== t) e.textContent = t; });
}
// Tehtävä valmis: kirjaa tuloksen ja palauttaa pelaajalle näytettävän tekstin
function tehtavaValmis(id, maara) {
  const v = onAika(id) ? Math.max(1, Math.round((ajot.get(id) || 0) * 10)) : maara; ajot.delete(id);
  if (!v) return '';
  const uusi = kirjaa(id, P.nimi, v); if (uusi) laheta(id, P.nimi, v);
  const sija = jarjestys(id).findIndex(([k]) => k === P.nimi) + 1;
  return `${tulosTeksti(id, v)}. ` + (uusi ? `Uusi oma ennätys, sija ${sija}!` : `Oma ennätyksesi on ${tulosTeksti(id, paras(id))}.`);
}

/* Yhteinen tuloslista verkossa. Ilman TULOSPALVELU-osoitetta tulokset ovat vain tällä laitteella. */
const huoneOk = h => /^[a-z0-9]{8,24}$/.test(h);
const verkossa = () => !!TULOSPALVELU && huoneOk(P.huone);
const osoite = polku => `${TULOSPALVELU.replace(/\/$/, '')}/huoneet/${P.huone}${polku}.json`;
async function laheta(id, k, v) {
  if (!verkossa()) return;
  try { await fetch(osoite(`/${id}/${k}`), {method: 'PUT', body: String(v)}); } catch (e) {} // jää laitteelle ja lähtee, kun taulu avataan
}
async function paivita() {
  if (!verkossa()) return;
  const huone = P.huone;
  try {
    const r = await fetch(osoite(''), {cache: 'no-store'}); if (!r.ok) throw new Error(r.status);
    const data = await r.json() || {}; if (huone !== P.huone) return;
    for (const {id} of LISTAT) {
      const omat = {...tulokset[id]};
      for (const k in data[id] || {}) kirjaa(id, k, data[id][k]);
      for (const k in omat) if (nimiOk(k) && parempi(id, omat[k], data[id]?.[k])) laheta(id, k, omat[k]);
    }
    P.verkko = 'ok';
  } catch (e) { P.verkko = 'virhe'; }
  piirra();
}

/* Näkymä */
const nollaa = (el, ...lapset) => el.replaceChildren(...lapset);
const tee = (tag, teksti, luokka) => { const e = document.createElement(tag); if (teksti !== undefined) e.textContent = teksti; if (luokka) e.className = luokka; return e; };
['alku', 'loppu'].forEach(o => nollaa($('nimi-' + o), ...NIMET[o].map((t, i) => { const e = tee('option', t); e.value = i; return e; })));
function piirra() {
  const [a, b] = P.nimi.split('-'); $('nimi-alku').value = a; $('nimi-loppu').value = b;
  $('pelaaja').textContent = `Pelaaja: ${nimi(P.nimi)}`;
  nollaa($('listat'), ...LISTAT.map(l => { const e = tee('button', l.nimi); e.dataset.id = l.id; e.setAttribute('aria-pressed', l.id === P.taulu); return e; }));
  const rivit = jarjestys(P.taulu), oma = rivit.findIndex(([k]) => k === P.nimi);
  const nayta = rivit.map((r, i) => [r, i]).filter(([, i]) => i < 10 || i === oma);
  nollaa($('rivit'), ...(nayta.length ? nayta.map(([[k, v], i]) => { const e = tee('li', undefined, k === P.nimi ? 'oma' : ''); e.append(tee('b', `${i + 1}.`), tee('span', nimi(k)), tee('b', tulosTeksti(P.taulu, v))); return e; }) : [tee('li', 'Ei vielä tuloksia. Ole ensimmäinen!', 'tyhja')]));
  $('ohje').textContent = LISTAT.find(l => l.id === P.taulu).ohje;
  $('huonerivi').hidden = !TULOSPALVELU; if (document.activeElement !== $('huone')) $('huone').value = P.huone;
  $('tila').textContent = !TULOSPALVELU ? 'Tulokset näkyvät toistaiseksi vain tällä laitteella.' : !verkossa() ? 'Kirjoita huonekoodi, niin näet kavereiden tulokset.' : P.verkko === 'virhe' ? 'Verkkoon ei saada yhteyttä. Tulokset ovat tallessa tällä laitteella.' : 'Yhteinen tuloslista on käytössä.';
}
function avaaTaulu(id) {
  if (!$('taulu').hidden) return;
  if (id) P.taulu = id;
  P.ennen = G.mode; if (G.mode === 'play') G.mode = 'tauko'; // peli odottaa
  for (const k in keys) keys[k] = false; joyId = null; joyIn.x = joyIn.y = 0; knob.style.transform = '';
  $('sulje').textContent = P.jatko ? 'Pelaamaan!' : P.ennen === 'play' ? 'Jatka peliä' : 'Sulje';
  $('taulu').hidden = false; piirra(); paivita(); $('sulje').focus({preventScroll: true});
}
function suljeTaulu() {
  $('taulu').hidden = true; if (G.mode === 'tauko') G.mode = 'play';
  P.valittu = true; muisti.tallenna('nimi', P.nimi);
  const j = P.jatko; P.jatko = null; if (j) j(); else if (G.mode === 'play') score();
}
function vaihdaNimi(k) { P.nimi = k; muisti.tallenna('nimi', k); piirra(); }
for (const o of ['alku', 'loppu']) $('nimi-' + o).onchange = () => vaihdaNimi(`${$('nimi-alku').value}-${$('nimi-loppu').value}`);
$('arvo').onclick = () => vaihdaNimi(arvoNimi());
$('listat').onclick = e => { const b = e.target.closest('button'); if (b) { P.taulu = b.dataset.id; piirra(); } };
$('huone').onchange = () => { P.huone = $('huone').value.trim().toLowerCase(); P.verkko = ''; muisti.tallenna('huone', P.huone); piirra(); paivita(); };
$('sulje').onclick = suljeTaulu;
for (const b of ['pelaaja', 'score', 'wintulos']) $(b).onclick = () => { $(b).blur(); avaaTaulu(H.st === 'on' ? 'kpl_kakkajahti' : ''); };
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('taulu').hidden) suljeTaulu(); });
// Kutsulinkki: …/noutskupeli/?huone=koodi tallentaa huoneen ja siivoaa osoitteen
{ const h = (new URLSearchParams(location.search).get('huone') || '').toLowerCase(); if (huoneOk(h)) { P.huone = h; muisti.tallenna('huone', h); history.replaceState(null, '', location.pathname); } }
piirra(); paivita();
