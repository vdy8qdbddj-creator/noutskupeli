/* ===== 6. PELITILA JA KÄYTTÖLIITTYMÄ ===== */
const G = {mode: 'menu', dog: 0, x: 0, z: -17, y: 0, vy: 0, h: 0, v: 0, ph: 0, t: 0, time: 0, saved: 0, carry: null, cd: [0, 0, 0], sniff: 0, squat: 0, zoom: 0, arrowT: 0, arrowA: 0, bait: null, swap: 0, air: false, item: null, talk: null, ins: 0, hinted: false, jumpT: 0, landT: 0, koriste: ''};
const face = d => `<svg viewBox="0 0 40 38" aria-hidden="true"><g stroke="#2b1d14" stroke-width="2"><ellipse cx="20" cy="18" rx="13" ry="13" fill="${d.fur}"/><ellipse cx="7" cy="19" rx="5" ry="10" fill="${d.fur}"/><ellipse cx="33" cy="19" rx="5" ry="10" fill="${d.fur}"/><ellipse cx="20" cy="25" rx="8" ry="7" fill="${d.muzzle}"/></g><ellipse cx="20" cy="22" rx="3.4" ry="2.4" fill="#17141c"/><g fill="#fff"><circle cx="14.5" cy="15" r="2.6"/><circle cx="25.5" cy="15" r="2.6"/></g><circle cx="14.8" cy="15.3" r="1.5"/><circle cx="25.2" cy="15.3" r="1.5"/><rect x="11" y="33" width="18" height="4" rx="2" fill="${d.collar}"/></svg>`;
$('pick').innerHTML = DOGS.map((d, i) => `<button data-i="${i}"><b>${d.name}</b>${d.info}</button>`).join('');
$('dogs').innerHTML = DOGS.map((d, i) => `<button data-i="${i}" aria-label="Vaihda koiraksi ${d.name}">${face(d)}${d.name}</button>`).join('');
$('bubbles').innerHTML = ducks.map(() => '<span class="quack" hidden>Kvaak!</span>').join('');
const bubbles = [...$('bubbles').children];
let toastT = 0;
function say(text, s = 3.2) { $('toast').textContent = text; $('toast').style.opacity = 1; toastT = s; }
// Kakkajahdin tila: idle = ei lähellä, offer = tehtävä annettu, on = käynnissä, kick = koira hätistetään ulos
const H = {st: 'idle', n: 0, t: 0, best: 0, mag: 0, wait: 0, told: false, seen: false, sweep: 0, kt: 0};
const audio = {};
function play(name) { if (!SOUNDS[name]) return; const a = audio[name] ??= new Audio(SOUNDS[name]); a.currentTime = 0; a.play().catch(() => {}); }
function score() { piirraTilanne(); if (innerHeight >= 480) $('toast').style.top = Math.max(104, $('score').getBoundingClientRect().bottom + 10, $('poistu').getBoundingClientRect().bottom + 10) + 'px'; else $('toast').style.top = ''; }
function piirraTilanne() { // painike: avaa tulostaulun
  const loppu = '<small class="avaa">Tulokset ›</small>'; H.best = paras('kpl_kakkajahti') || 0;
  if (H.st === 'on') { $('score').innerHTML = `Kakat <b class="kello">${H.n} kpl</b><small>Oma ennätys ${H.best}</small>${loppu}`; return; }
  $('score').innerHTML = `Sorsat ${G.saved} / 6${kello('aika_sorsat')}`
    + TASKS.filter(t => t.item && (t.tehty || t.st === 'kesken')).map(t => `<small>${t.st === 'kesken' ? '○' : '✓'} ${t.name}${kello(t.lista)}</small>`).join('')
    + (H.best ? `<small>✓ Kakkajahti ${H.best}</small>` : '')
    + (cat.seen ? `<small>${gadget.on && !cat.n ? '✓ Vekotin valmis!' : `○ Taikakissa ${cat.n} / ${CAT.need}`}${kello('aika_taikakissa')}</small>` : '') + loppu;
}
const V = p => p.x === undefined ? 0 : Math.hypot(p.x - G.x, p.z - G.z);
function talk(p, text) { G.talk = {p, t: Math.max(3.2, text.length * 0.075)}; p.talk = G.talk.t; $('talk').innerHTML = `<b>${p.c.name}</b>${text}`; }
function omaPanta() {
  if (typeof MP !== 'undefined' && MP.on) return pantaVari(MP.id);
  return DOGS[G.dog].collar;
}
function paivitaPanta() {
  const hex = omaPanta();
  dogs.forEach(d => asetaPanta(d, typeof MP !== 'undefined' && MP.on ? hex : DOGS[dogs.indexOf(d)].collar));
}
function choose(i) {
  G.dog = i; dogs.forEach((d, k) => d.root.setEnabled(G.mode === 'menu' || k === i));
  $('skill').textContent = DOGS[i].skill;
  [...$('dogs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  G.sniff = G.squat = G.zoom = 0;
  if (G.carry) G.carry.root.parent = dogs[i].mouth;
  if (G.item) G.item.root.parent = dogs[i].mouth;
  gadget.root.parent = dogs[i].rig; gadget.root.position.set(0, 1.42, -0.12);
  paivitaPanta(); asetaLika(dogs[i], dogs[i].likaHex, likaVoima(dogs[i]));
}
function swapDog(i) { if (G.mode !== 'play' || i === G.dog) return; for (let k = 0; k < 8; k++) puff(G.x, G.z, 1, 3); choose(i); if (typeof MP !== 'undefined' && MP.on) lahetaOma(); say(`${DOGS[i].name}: ${DOGS[i].info.split('. ')[1].toLowerCase()}`); }
const pickTwo = a => [...a].sort(() => Math.random() - 0.5).slice(0, 2);
function start(i, mp) {
  Object.assign(G, {mode: 'play', x: mp && mp.x !== undefined ? mp.x : 0, z: mp && mp.z !== undefined ? mp.z : -17, y: 0, vy: 0, v: 0, time: 0, saved: 0, carry: null, cd: [0, 0, 0], arrowT: 0, bait: null, item: null, talk: null, air: false, hinted: false});
  for (const t of TASKS) if (t.item) { t.st = 'uusi'; t.tehty = false; t.root.parent = null; t.root.setEnabled(false); }
  ajot.clear();
  Object.assign(H, {st: 'idle', n: 0, t: 0, mag: 0, wait: 0, told: false, sweep: 0}); clearCakes(); Object.assign(owner, {x: owner.c.path[0][0], z: owner.c.path[0][1], to: null, busy: 0});
  Object.assign(cat, {n: 0, seen: false, gone: 0, run: false, told: 0}); placeCat(20, 34); setGadget(false); wings.forEach(w => w.setEnabled(false));
  G.h = 0; G.koriste = ''; poop.setEnabled(false); dogs.forEach(nollaaLika); if (typeof nollaaMaali === 'function') nollaaMaali(); if (typeof MP !== 'undefined' && MP.on && MP.data && MP.data.maali && typeof sovellaMaaliVerkosta === 'function') sovellaMaaliVerkosta(MP.data.maali); score();
  const paikat = mp && mp.paikat ? mp.paikat : Object.values(LEVEL.spots).flatMap(pickTwo);
  [...(Array.isArray(paikat) ? paikat : Object.values(paikat))].forEach((p, k) => { const x = Array.isArray(p) ? p[0] : (p[0] ?? p.x), z = Array.isArray(p) ? p[1] : (p[1] ?? p.z); const d = ducks[k]; if (!d) return; d.root.parent = null; d.root.rotation.set(0, 0, 0); d.root.scaling.setAll(DUCK_SCALE); d.root.setEnabled(true); Object.assign(d, {state: 'lost', x, z, hx: x, hz: z, tx: x, tz: z, wait: Math.random() * 3}); });
  $('menu').hidden = true; $('win').hidden = true; $('hud').hidden = false; if ($('aula')) $('aula').hidden = true;
  choose(i); say(mp ? 'Yhteispeli alkoi! Auttakaa toisianne.' : 'Etsi sorsia, juttele ihmisille ja käy tallilla. Maneesin takana on portaali kuuhun!', 5);
}
function menu() {
  G.mode = 'menu'; dogs.forEach((d, i) => { d.root.setEnabled(true); d.root.position.set((i - 1) * 1.02, 0, i === 1 ? -17.26 : -17); d.root.rotation.y = Math.PI + (i - 1) * 0.2; d.rig.position.y = 0; nollaaLika(d); asetaPanta(d, DOGS[i].collar); }); if (typeof nollaaMaali === 'function') nollaaMaali(); setGadget(false); wings.forEach(w => w.setEnabled(false));
  if (typeof naytaChat === 'function') naytaChat(false);
  if (typeof paivitaPalkinnot === 'function') paivitaPalkinnot();
  ducks.forEach((d, i) => { d.state = 'swim'; d.t = i * 1.05; });
  if (typeof MP !== 'undefined') for (const v of MP.vieraat || []) v.koira.root.setEnabled(false);
  $('menu').hidden = false; $('hud').hidden = true; if ($('dogs')) $('dogs').hidden = false; if ($('poistu')) $('poistu').hidden = true;
}
function skill() {
  if (G.mode !== 'play' || G.cd[G.dog] > 0 || G.air) return;
  const lost = ducks.filter(d => d.state === 'lost'), id = DOGS[G.dog].id;
  if (H.st === 'kick') return;
  if (H.st === 'on' && id === 'ansa') { G.cd[G.dog] = DOGS[G.dog].cooldown + 3; H.mag = 5; play('skill'); return say('Tarkka nenä! Ansa nappaa kakat kauempaakin.', 2.5); }
  const near = [...lost, ...TASKS.filter(t => t.st === 'kesken' && G.item !== t)].map(d => [Math.hypot(d.x - G.x, d.z - G.z), d]).sort((a, b) => a[0] - b[0]);
  if (id !== 'isle' && H.st !== 'on' && !(id === 'ansa' ? near : lost).length) return say(G.carry ? 'Viimeinen sorsa on jo suussa. Vie se lammelle!' : 'Kaikki sorsat on löydetty!');
  G.cd[G.dog] = DOGS[G.dog].cooldown; play('skill');
  if (id === 'sinttu') { G.squat = 1.1; G.v = 0; }
  if (id === 'ansa') {
    G.sniff = 1.1; G.v = 0; G.arrowT = 7;
    const [d, k] = near[0]; G.arrowA = Math.atan2(k.x - G.x, k.z - G.z) + (Math.random() - 0.5) * 0.45;
    const w = k.item ? k.name : 'Sorsa'; say(d < 18 ? `Haju on vahva. ${w} on ihan lähellä!` : d < 45 ? k.item ? `${w} haisee tuolla suunnalla.` : 'Selvä sorsan haju tuolta suunnalta.' : 'Heikko haju kaukaa tuolta suunnalta.');
  }
  if (id === 'isle') { G.zoom = 4; say('Hepulikohtaus!', 1.6); }
}
function dropPoop() {
  const x = G.x - Math.sin(G.h), z = G.z - Math.cos(G.h);
  G.bait = {x, z, t: 14}; poop.position.set(x, floorAt(x, z, G.y + 0.1).h, z); poop.scaling.setAll(0.75); poop.setEnabled(true);
  if (H.st === 'on') return say('Tallinomistajan on pakko siivota tämä ensin!', 2.5);
  const c = ducks.filter(d => d.state === 'lost' && Math.hypot(d.x - x, d.z - z) < 32).length;
  say(c ? 'Sorsa haistoi houkutuskakan ja on tulossa!' : 'Tässä ei ole sorsia lähellä. Kokeile muualla!');
}
$('pick').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.blur(); const i = +b.dataset.i; kysyNimi(() => start(i)); };
$('dogs').onclick = e => { const b = e.target.closest('button'); if (b) { b.blur(); swapDog(+b.dataset.i); } };
$('more').onclick = () => { $('win').hidden = true; G.mode = 'play'; say(TASKS.some(t => t.item && !t.tehty) ? 'Sorsat ovat kotona. Kylällä on vielä tehtäviä!' : 'Kaikki tehtävät on tehty. Leikitään lisää!', 4); };
$('again').onclick = () => { $('win').hidden = true; if (typeof MP !== 'undefined' && MP.on) poistuHuoneesta(); else menu(); };

// Ohjaus
const keys = {}, joyIn = {x: 0, y: 0}; let wantJump = false;
const kirjoittaa = e => { const t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable); };
addEventListener('keydown', e => {
  if (kirjoittaa(e) || G.mode !== 'play' || e.ctrlKey || e.metaKey) return;
  if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
  keys[e.code] = true; if (e.repeat) return;
  if (e.code === 'Space') wantJump = true;
  if (e.code === 'KeyE') skill();
  if (e.code === 'KeyQ') useGadget();
  if (e.code === 'KeyT' && typeof MP !== 'undefined' && MP.on && typeof avaaChat === 'function') avaaChat();
  if (/^Digit[123]$/.test(e.code)) swapDog(+e.code[5] - 1);
});
addEventListener('keyup', e => { if (!kirjoittaa(e)) keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const joy = $('joy'), knob = $('knob'); let joyId = null;
function joyMove(e) {
  const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 50, y = (e.clientY - r.top - r.height / 2) / 50;
  const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
  knob.style.transform = `translate(${x * 50}px,${y * 50}px)`; joyIn.x = Math.abs(x) < 0.12 ? 0 : x; joyIn.y = Math.abs(y) < 0.12 ? 0 : -y;
}
joy.addEventListener('pointerdown', e => { joyId = e.pointerId; joy.setPointerCapture(joyId); joyMove(e); });
joy.addEventListener('pointermove', e => { if (e.pointerId === joyId) joyMove(e); });
for (const t of ['pointerup', 'pointercancel']) joy.addEventListener(t, e => { if (e.pointerId === joyId) { joyId = null; joyIn.x = joyIn.y = 0; knob.style.transform = ''; } });
$('jump').addEventListener('pointerdown', e => { e.preventDefault(); wantJump = true; });
$('gadget').addEventListener('pointerdown', e => { e.preventDefault(); useGadget(); });
$('skill').addEventListener('pointerdown', e => { e.preventDefault(); skill(); });
if (touch) $('keys').hidden = true; else joy.hidden = true;
