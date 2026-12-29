/* ===== TULOSTAULU: ajanotto, nimimerkki ja jokaisen paras tulos ===== */
// Tulos on aina kokonaisluku: aika sekunnin kymmenyksinä tai kappalemäärä.
// Nimimerkki tallennetaan pienin kirjaimin, ja ä, ö, å ja välilyönti koodataan: "vikkelä tassu" = "vikkel_e_stassu".
const muisti = {
  lue(k, oletus) { try { return JSON.parse(localStorage.getItem('noutsku-' + k)) ?? oletus; } catch (e) { return oletus; } },
  tallenna(k, v) { try { localStorage.setItem('noutsku-' + k, JSON.stringify(v)); } catch (e) {} },
};
const KOODI = {'å': '_a', 'ä': '_e', 'ö': '_o', ' ': '_s'}, PURKU = Object.fromEntries(Object.entries(KOODI).map(([a, b]) => [b, a]));
const pura = k => k.replace(/_[aeos]/g, m => PURKU[m]);
const nimiOk = k => { if (!/^([a-z0-9-]|_[aeos])+$/.test(k)) return false; const t = pura(k); return t.length >= 2 && t.length <= 14 && t === t.trim() && /[a-zåäö]/.test(t); };
const nimi = k => pura(k).replace(/(^|[ -])([a-zåäö])/g, (m, a, b) => a + b.toUpperCase());
function nimesta(teksti) { // palauttaa tunnuksen tai tyhjän, jos nimimerkki ei kelpaa
  const k = teksti.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase().replace(/[åäö ]/g, m => KOODI[m]); return nimiOk(k) ? k : '';
}
const onAika = id => id.startsWith('aika_');
const parempi = (id, a, b) => b === undefined || (onAika(id) ? a < b : a > b);
const aika = v => `${Math.floor(v / 600)}:${String(Math.floor(v / 10) % 60).padStart(2, '0')}`;
const tulosTeksti = (id, v) => onAika(id) ? `${aika(v)},${v % 10}` : `${v} kpl`;

const P = {nimi: muisti.lue('nimimerkki', ''), huone: muisti.lue('salasana', ''), taulu: LISTAT[0].id, jatko: null, verkko: ''};
if (!nimiOk(P.nimi)) P.nimi = '';
let tulokset = muisti.lue('parhaat', {}); // {lista: {nimimerkki: paras}}
const jono = muisti.lue('jono', {}); // tulokset, jotka eivät vielä ole yhteisellä listalla: {"lista|nimimerkki": arvo}
const paras = (id, k = P.nimi) => tulokset[id] && Object.hasOwn(tulokset[id], k) ? tulokset[id][k] : undefined;
function kirjaa(id, k, v) { // palauttaa true, jos tulos on nimimerkin uusi paras
  if (!LISTAT.some(l => l.id === id) || !nimiOk(k) || !Number.isInteger(v) || v <= 0 || !parempi(id, v, paras(id, k))) return false;
  (tulokset[id] ??= {})[k] = v; muisti.tallenna('parhaat', tulokset); return true;
}
const jarjestys = id => Object.entries(tulokset[id] || {}).filter(([k]) => nimiOk(k)).sort((a, b) => onAika(id) ? a[1] - b[1] : b[1] - a[1]);

// Käynnissä olevat ajanotot. Aika kulkee vain pelatessa.
const ajot = new Map();
function aloitaAika(id) { if (!ajot.has(id)) { ajot.set(id, 0); score(); } }
const kello = id => ajot.has(id) ? ` <b class="kello" data-ajo="${id}">${aika(Math.floor(ajot.get(id) * 10))}</b>` : '';
function stepAjat(dt) {
  if (G.mode !== 'play') return;
  if (!(typeof MP !== 'undefined' && MP.on && !MP.host)) for (const [id, s] of ajot) ajot.set(id, s + dt);
  document.querySelectorAll('[data-ajo]').forEach(e => { const t = aika(Math.floor((ajot.get(e.dataset.ajo) || 0) * 10)); if (e.textContent !== t) e.textContent = t; });
}
// Tehtävä valmis: kirjaa tuloksen ja palauttaa pelaajalle näytettävän tekstin
function tehtavaValmis(id, maara) {
  const v = onAika(id) ? Math.max(1, Math.round((ajot.get(id) || 0) * 10)) : maara; ajot.delete(id);
  if (!v) return '';
  const uusi = kirjaa(id, P.nimi, v); if (uusi) { jono[id + '|' + P.nimi] = v; muisti.tallenna('jono', jono); laheta(id, P.nimi, v); }
  const sija = jarjestys(id).findIndex(([k]) => k === P.nimi) + 1;
  return `${tulosTeksti(id, v)}. ` + (uusi ? `Uusi oma ennätys, sija ${sija}!` : `Oma ennätyksesi on ${tulosTeksti(id, paras(id))}.`);
}

/* Yhteinen tuloslista verkossa. Salasana on tietokannan säännöissä, ei tässä koodissa. Ilman sitä tulokset jäävät laitteelle. */
const salasanaOk = h => /^[a-z0-9]{4,24}$/.test(h);
const verkossa = () => !!TULOSPALVELU && salasanaOk(P.huone);
const osoite = (huone, polku = '') => `${TULOSPALVELU.replace(/\/$/, '')}/huoneet/${huone}${polku}.json`;
async function hae(huone) { // tila: ok, väärä (salasana) tai virhe (ei yhteyttä)
  try {
    const r = await fetch(osoite(huone), {cache: 'no-store'});
    return r.ok ? {tila: 'ok', data: await r.json() || {}} : {tila: r.status === 401 || r.status === 403 ? 'väärä' : 'virhe'};
  } catch (e) { return {tila: 'virhe'}; }
}
async function laheta(id, k, v) {
  if (!verkossa()) return;
  try { const r = await fetch(osoite(P.huone, `/${id}/${k}`), {method: 'PUT', body: String(v)}); if (r.ok && jono[id + '|' + k] === v) { delete jono[id + '|' + k]; muisti.tallenna('jono', jono); } } catch (e) {} // jää jonoon
}
async function paivita() {
  if (!verkossa()) return;
  const huone = P.huone, {tila, data} = await hae(huone); if (huone !== P.huone) return;
  P.verkko = tila;
  if (tila === 'ok') { // yhteinen lista on oikea lista: sieltä poistettu tulos poistuu myös laitteelta
    tulokset = {}; for (const {id} of LISTAT) for (const k in data[id] || {}) kirjaa(id, k, data[id][k]);
    for (const a in jono) { const [id, k] = a.split('|'); if (kirjaa(id, k, jono[a])) laheta(id, k, jono[a]); else delete jono[a]; }
    muisti.tallenna('parhaat', tulokset); muisti.tallenna('jono', jono); if (G.mode === 'play') score();
  }
  piirra();
}

/* Näkymä */
const nollaa = (el, ...lapset) => el.replaceChildren(...lapset);
const tee = (tag, teksti, luokka) => { const e = document.createElement(tag); if (teksti !== undefined) e.textContent = teksti; if (luokka) e.className = luokka; return e; };
function piirra() {
  nollaa($('listat'), ...LISTAT.map(l => { const e = tee('button', l.nimi); e.dataset.id = l.id; e.setAttribute('aria-pressed', l.id === P.taulu); return e; }));
  const rivit = jarjestys(P.taulu), oma = rivit.findIndex(([k]) => k === P.nimi);
  const nayta = rivit.map((r, i) => [r, i]).filter(([, i]) => i < 10 || i === oma);
  nollaa($('rivit'), ...(nayta.length ? nayta.map(([[k, v], i]) => { const e = tee('li', undefined, k === P.nimi ? 'oma' : ''); e.append(tee('b', `${i + 1}.`), tee('span', nimi(k)), tee('b', tulosTeksti(P.taulu, v))); return e; }) : [tee('li', 'Ei vielä tuloksia. Ole ensimmäinen!', 'tyhja')]));
  $('ohje').textContent = LISTAT.find(l => l.id === P.taulu).ohje;
  $('tila').textContent = !verkossa() ? 'Tulokset näkyvät vain tällä laitteella. Yhteiselle listalle pääsee salasanalla, kun aloitat pelin.' : {virhe: 'Verkkoon ei saada yhteyttä. Tulokset ovat tallessa tällä laitteella.', 'väärä': 'Salasana ei enää kelpaa. Kirjoita uusi, kun aloitat pelin.'}[P.verkko] || 'Yhteinen tuloslista on käytössä.';
}
function avaaTaulu(id) {
  if (!$('taulu').hidden) return;
  if (id) P.taulu = id;
  if (G.mode === 'play' && !(typeof MP !== 'undefined' && MP.on)) G.mode = 'tauko'; // peli odottaa, yhteispeli jatkuu
  for (const k in keys) keys[k] = false; joyId = null; joyIn.x = joyIn.y = 0; knob.style.transform = '';
  $('sulje').textContent = G.mode === 'tauko' ? 'Jatka peliä' : 'Sulje';
  $('taulu').hidden = false; piirra(); paivita(); $('sulje').focus({preventScroll: true});
}
function suljeTaulu() { $('taulu').hidden = true; if (G.mode === 'tauko') { G.mode = 'play'; score(); } }
$('listat').onclick = e => { const b = e.target.closest('button'); if (b) { P.taulu = b.dataset.id; piirra(); } };
$('sulje').onclick = suljeTaulu;
for (const b of ['tulokset', 'score', 'wintulos']) $(b).onclick = () => { $(b).blur(); avaaTaulu(H.st === 'on' ? 'kpl_kakkajahti' : ''); };
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('taulu').hidden) suljeTaulu(); });

/* Ennen peliä: nimimerkki on pakollinen, salasana avaa yhteisen listan */
function kysyNimi(jatko) {
  P.jatko = jatko; $('nimi').value = P.nimi && nimi(P.nimi); $('salasana').value = ''; $('nimivirhe').textContent = '';
  naytaSalasana(!!TULOSPALVELU && (!verkossa() || P.verkko === 'väärä')); $('aloitus').hidden = false; if (!touch) $('nimi').focus();
}
function naytaSalasana(on) { $('salarivi').hidden = !on; $('salaok').hidden = on || !verkossa(); }
$('salavaihto').onclick = () => { naytaSalasana(true); $('salasana').focus(); };
$('peruuta').onclick = () => { $('aloitus').hidden = true; P.jatko = null; };
$('nimilomake').onsubmit = async e => {
  e.preventDefault(); if ($('pelaa').disabled) return;
  const virhe = (t, kentta) => { $('nimivirhe').textContent = t; kentta.focus(); };
  const k = nimesta($('nimi').value); if (!k) return virhe('Kirjoita nimimerkki: 2–14 merkkiä, kirjaimia ja numeroita.', $('nimi'));
  const sana = $('salarivi').hidden ? '' : $('salasana').value.trim().toLowerCase();
  if (sana) {
    if (!salasanaOk(sana)) return virhe('Väärä salasana. Kokeile uudestaan tai jätä kohta tyhjäksi.', $('salasana'));
    $('pelaa').disabled = true; $('nimivirhe').textContent = 'Tarkistetaan salasanaa…'; const {tila} = await hae(sana); $('pelaa').disabled = false; $('nimivirhe').textContent = '';
    if ($('aloitus').hidden) return;
    if (tila === 'väärä') return virhe('Väärä salasana. Kokeile uudestaan tai jätä kohta tyhjäksi.', $('salasana'));
    if (tila === 'virhe') return virhe('Verkkoon ei saada yhteyttä. Jätä salasana tyhjäksi, niin pääset pelaamaan.', $('salasana'));
    P.huone = sana; P.verkko = 'ok'; muisti.tallenna('salasana', sana);
  }
  P.nimi = k; muisti.tallenna('nimimerkki', k); document.activeElement?.blur(); $('aloitus').hidden = true;
  const j = P.jatko; P.jatko = null; paivita(); j?.();
};
piirra(); paivita();
