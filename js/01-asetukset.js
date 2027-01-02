/* ===== 1. ASETUKSET: näitä muuttamalla peli muuttuu ===== */
// Koirat: ulkonäkö ja taito. Omat 3D-mallit vaihdetaan funktioon buildDog().
const DOGS = [
  {id: 'sinttu', name: 'Sinttu', fur: '#3a3a46', muzzle: '#c9c9cf', brow: '#a9a9b2', collar: '#3f8fe8', size: 1,
   skill: 'Kakka', info: '14 v. Houkuttelee sorsat luokseen', cooldown: 8},
  {id: 'ansa', name: 'Ansa', fur: '#1f1f29', muzzle: '#2b2b37', brow: null, korvat: 'tonttu', hanta: 1.9, collar: '#ef4136', size: 1,
   skill: 'Haistele', info: 'Aikuinen. Haistaa sorsan suunnan', cooldown: 6},
  {id: 'isle', name: 'Isle', fur: '#5f3826', muzzle: '#704632', brow: null, rengas: '#d3a878', collar: '#ffb51f', size: 0.74,
   skill: 'Hepuli', info: '5 kk. Juoksee tupla\u00adnopeudella', cooldown: 9},
];
const DOG_SCALE = 0.65, DUCK_SCALE = 0.88; // eläinten koko ympäristöön nähden
// Ihmiset: path = kävelyreitti [x, z]; yksi piste = seisoo paikallaan ja katsoo suuntaan face.
const PEOPLE = [
  {id: 'mummo', name: 'Mummo', path: [[-45.4, 14.6]], face: Math.PI, size: 0.92, skin: '#f6cfae', hair: '#e4e1ea', style: 'nuttura', shirt: '#b98cff', legs: '#8f6bd0', skirt: true,
   lines: ['Ovi on auki, tulkaa vain sisään!', 'Voi miten hieno koira!']},
  {id: 'posti', name: 'Postinkantaja', path: [[-55.8, 42], [-55.8, -44]], speed: 1.8, skin: '#e8b48c', hair: '#5a3a26', style: 'lippis', hat: '#ffb51f', shirt: '#ffb51f', legs: '#34507d', bag: '#c8463a',
   lines: ['Huomenta! Sinulle ei ole tänään postia.', 'Kuulin kvaakutusta jostain talojen takaa.']},
  {id: 'lapsi', name: 'Leikkijä', path: [[24.6, 25], [24.6, 17], [14, 17], [14, 25]], speed: 3, size: 0.68, skin: '#f8d3b2', hair: '#e8a33a', style: 'saparot', shirt: '#ff6b4a', legs: '#4a90e2',
   lines: ['Osaatko hypätä penkin yli?', 'Pensaat ovat pomppivia, kokeile!', 'Jos nappaat taikakissan kolmesti, saat vekottimen!']},
  {id: 'juoksija', name: 'Lenkkeilijä', path: Array.from({length: 20}, (_, i) => [Math.cos(i / 20 * 6.283) * 14.8, Math.sin(i / 20 * 6.283) * 14.8]), speed: 4, skin: '#a86f48', hair: '#2b1d14', style: 'poninhanta', shirt: '#41c9b0', legs: '#3b3640',
   lines: ['Huh, juostaanko kilpaa?', 'Vielä yksi kierros lammen ympäri!']},
  {id: 'vaari', name: 'Vaari', path: [[-1, -22], [-1, -62]], speed: 1.1, skin: '#f3c6a2', hair: '#d9d6e0', style: 'hattu', hat: '#8a5a3b', shirt: '#5f9a57', legs: '#7a6248',
   lines: ['Kaunis päivä kävelylle.', 'Näin sorsan tallustelevan metsän reunassa.']},
  {id: 'myyja', name: 'Torimyyjä', path: [[62, 27.4]], face: Math.PI, skin: '#c98a5e', hair: '#3a2418', style: 'hattu', hat: '#f6e3a8', shirt: '#fff8ea', legs: '#41b36b', apron: '#41b36b',
   lines: ['Tuoreita omenoita ja appelsiineja!', 'Sorsat eivät osta mitään, mutta käyvät katsomassa.']},
  {id: 'kaupunkilainen', name: 'Kaupunkilainen', path: [[43, 5.2], [91, 5.2]], speed: 2, skin: '#f0c19a', hair: '#8d3f2a', style: 'pitka', shirt: '#ff7eb6', legs: '#4a4660',
   lines: ['Katso molempiin suuntiin ennen kuin ylität kadun!', 'Näin sateenkaaren värisen kissan! Se on nopeampi kuin yksikään koira. Paitsi ehkä Isle.', 'Suihkulähteellä on mukavan viileää.']},
  {id: 'talli', name: 'Tallinomistaja', path: [[-28, -42.2]], face: 0.6, skin: '#f1c39c', hair: '#c9702f', style: 'pitka', shirt: '#3f7f8c', legs: '#f0e2c4', broom: true,
   lines: ['Tervetuloa tallille! Maneesiin eivät koirat saa mennä.', 'Kuka täällä oikein vie kaikki kakat?', 'Hevoset tykkäävät porkkanoista.']},
  // Maisa on koira: malli on funktiossa buildMaisa ja nakkikärry tiedostossa js/alueet/kyla.js. Seisoo paikallaan, vain pää kääntyy.
  {id: 'maisa', name: 'Maisa', koira: true, path: [[-37, 4.6]], face: Math.PI / 2, size: 1.05,
   lines: ['Hauhau, tervetuloa! Kohta saattaa tulla tehtäviä, joilla voi tienata nakkeja!', 'Tehtäviä ei ole vielä, mutta nakit ovat jo grillissä. Käy pian uudestaan!']},
];
// Kakkajahti maneesissa: aika sekunteina, nopeus kuten SPEED. Suurempi speedUp = vaikeampi.
const HUNT = {start: 14, max: 30, dropEvery: 3.2, notice: 10, ownerSpeed: 3.6, speedUp: 0.09, topSpeed: 11.5, sweep: 4};
// Taikakissa (lasten piirros): kävelee rauhassa, pakenee koiraa. flee on nopeampi kuin koiran juoksu (9.4) mutta hitaampi kuin Islen hepuli (18.8).
const CAT = {need: 3, walk: 1.3, flee: 11.4, notice: 9, calm: 17, reach: 1.7};
const ARENA = {x: -22, z: -58, w: 18, d: 24, door: 2.6}; // ovi on lammen puolella (+z)
// Tehtävät: sorsat on yksi niistä. Uusi noutotehtävä syntyy kopioimalla tohveli-rivi ja vaihtamalla tekstit.
// giver = ihmisen id, item = esine kohdasta ITEMS, spots = mahdolliset piilopaikat [x, z, korkeus].
const TASKS = [
  {id: 'sorsat', name: 'Sorsat', count: 6},
  {id: 'tohveli', name: 'Mummon tohveli', giver: 'mummo', item: 'tohveli', spots: [[-45.5, 22.6, 0.62]],
   ask: 'Tohvelini jäi sisälle sängyn päälle. Hyppäätkö hakemaan sen?', hint: 'Tohveli on talossa sängyn päällä. Ovi on auki!', thanks: 'Kiitos, kultainen koira! Nyt varpaat pysyvät lämpiminä.'},
];
// Tuloslistat: aika_ = nopein voittaa, kpl_ = suurin määrä voittaa. Noutotehtävät saavat listan automaattisesti.
const LISTAT = [
  {id: 'aika_sorsat', nimi: 'Sorsat', ohje: 'Aika alkaa ensimmäisestä sorsasta ja päättyy, kun kaikki kuusi ovat lammella.'},
  {id: 'kpl_kakkajahti', nimi: 'Kakkajahti', ohje: 'Montako hevosenkakkaa ehdit kerätä maneesista?'},
  {id: 'aika_taikakissa', nimi: 'Taikakissa', ohje: 'Aika alkaa, kun näet kissan, ja päättyy kolmanteen kiinniottoon.'},
  {id: 'aika_tohveli', nimi: 'Tohveli', ohje: 'Aika alkaa Mummon pyynnöstä ja päättyy, kun tohveli on perillä.'},
  {id: 'aika_avaruussorsat', nimi: 'Avaruus', ohje: 'Aika alkaa ensimmäisestä avaruussorsasta ja päättyy, kun kaikki kahdeksan ovat vaaleanpunaisella planeetalla.'},
];
// Sääntö: jokaisella tehtävällä on aika tai kappalemäärä ja oma tuloslista. Tehtävän id: vain pieniä kirjaimia a-z.
for (const t of TASKS) if (t.item) { t.lista = 'aika_' + t.id; if (!LISTAT.some(l => l.id === t.lista)) LISTAT.push({id: t.lista, nimi: t.name, ohje: 'Aika alkaa pyynnöstä ja päättyy, kun esine on perillä.'}); }
// Yhteinen tuloslista: Firebase Realtime Databasen osoite. Tyhjä = tulokset vain omalla laitteella.
const TULOSPALVELU = 'https://noutskupeli-default-rtdb.europe-west1.firebasedatabase.app';
// Äänet: lisää tiedoston nimi, esim. quack: 'kvaak.mp3'. Tyhjä = ei ääntä.
const SOUNDS = {quack: '', pickup: '', splash: '', skill: '', jump: '', win: '', miau: '', vekotin: ''};
// Kenttä: joka alueelta arvotaan kaksi piilopaikkaa [x, z]. Lampi on kohdassa 0, 0.
const LEVEL = {
  radius: 88, pond: 9,
  spots: {
    kyla: [[-54, 31], [-73, 9], [-44, -34], [-70, -30], [-60, 48], [-47, 9], [-49.7, 22.2]],
    puisto: [[-20, 52], [22, -48], [16, 62], [-34, -73], [27, 33], [-27, 26]],
    kaupunki: [[57, 39], [75, -21], [66, 26], [48, -44], [57, -57], [75, 21]],
  },
};
const SPEED = {walk: 5.6, run: 9.4, back: 3, turn: 2.6, jump: 9, gravity: 22};
// Kuu: portaali maneesin takana, matala painovoima ja oma säde.
const WORLD = {kuu: false, cool: 0, saved: 0, palkittu: false};
const MOON = {radius: 34, portal: {x: 0, z: -16}, earthPortal: {x: -22, z: -76.5}, pink: {x: 3.2, z: 7.4}, hill: {x: 13.5, z: -6.5, r: 7.2, h: 3.5}};
