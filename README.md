# Noutskupeli

Selaimessa pelattava 3D-seikkailu, jossa labradorinnoutajat pelastavat sorsia ja auttavat kylän väkeä. Tehty Babylon.js:llä.

Pelin voi avata tietokoneella kaksoisnapsauttamalla `index.html`-tiedostoa. Verkkoyhteys tarvitaan, koska pelimoottori ladataan verkosta.

Pelin kehityssuunnitelma on tiedostossa [ROADMAP.md](ROADMAP.md).

## Hahmot

Pelin koirien kortit ovat kansiossa [docs/hahmot](docs/hahmot/README.md). Mukana ovat Sinttu, Ansa ja Isle, kyläläinen Maisa ja tuleva hahmo Elli. Lue kortti ennen kuin muutat hahmoa.

## Mistä mikäkin löytyy

| Haluan muuttaa | Tiedosto |
|---|---|
| Koiria, ihmisiä, repliikkejä, noutotehtäviä, nopeuksia, ääniä | `js/01-asetukset.js` |
| Kylää, kaupunkia, puistoa, tallia, kuuta tai koristeita | `js/alueet/` |
| Kakkajahtia, taikakissaa, sorsia tai avaruussorsia | `js/tehtavat/` |
| Koirien ja muiden hahmojen ulkonäköä | `js/04-hahmot.js` |
| Varjostusta, valon portaita, ääriviivoja | `js/toon.js`, valojen värit `js/02-nayttamo.js` ja kuussa `js/tehtavat/avaruus.js` |
| Grafiikan laatua ja automaattista kevennystä | `js/laatu.js` |
| Tuloslistoja | `LISTAT` tiedostossa `js/01-asetukset.js` |
| Tulostaulun toimintaa | `js/tulostaulu.js` |
| Nappeja, tekstejä ja ohjausta | `js/05-kayttoliittyma.js` |
| Yhteispeliä ja huonekoodeja | `js/moninpeli.js` |
| Värejä ja asettelua ruudulla | `css/tyyli.css` |

## Uusi alue tai tehtävä

- **Noutotehtävä:** kopioi `tohveli`-rivi kohdassa `TASKS` (`js/01-asetukset.js`) ja lisää uusi esine kohtaan `ITEMS` (`js/04-hahmot.js`).
- **Alue:** tee uusi tiedosto kansioon `js/alueet/` ja lisää se `index.html`-tiedostoon ennen riviä `kasvit.js`. Kuu on poikkeus: `kuu.js` tulee `kasvit.js`-tiedoston jälkeen.
- **Muu tehtävä:** tee uusi tiedosto kansioon `js/tehtavat/`, lisää se `index.html`-tiedostoon ennen riviä `07-pelisilmukka.js` ja kutsu sitä funktiossa `step`.

Tiedostojen järjestys `index.html`:ssä on tärkeä.

## Piirretty ulkoasu

- Valossa on kolme porrasta: varjo (`hemi.groundColor`), puolivalo (`hemi.diffuse`) ja täysi valo (siihen lisätään `sun.diffuse`). Liukuvaa valoa ei ole.
- Tee uudet kappaleet muotojen apureilla (`box`, `ball`, `cyl`…) ja yhdistä ne: `meld` maisemalle ja esineille, `hahmo` hahmoille. Silloin portaat ja ääriviivat tulevat itsestään.
- Valikon Grafiikka-napissa on kolme vaihtoehtoa. Automaattinen keventää kuvaa, jos peli nykii: ensin ääriviivat jäävät vain hahmoille, sitten tarkkuus pienenee. Hieno ja kevyt pysyvät valittuina.
- `js/toon.js` muokkaa Babylonin omaa varjostinta. Jos Babylonin versio (7.30.0) vaihtuu, tarkista ulkoasu.

## Tulostaulu

- Listan tunnus alkaa `aika_` (nopein voittaa) tai `kpl_` (suurin määrä voittaa). Jokaisesta nimimerkistä jää vain paras tulos.
- **Sääntö: jokainen tehtävä näyttää pelin aikana ajan tai kappalemäärän, ja nimimerkin paras tulos jää tehtävän omalle listalle.**
- Noutotehtävä saa ajanoton ja listan automaattisesti. Tehtävän `id` kirjoitetaan pienillä kirjaimilla a–z.
- Muu tehtävä: lisää lista kohtaan `LISTAT`. Aikatehtävä kutsuu alussa `aloitaAika(id)` ja lopussa `tehtavaValmis(id)`. Kappaletehtävä kutsuu lopussa `tehtavaValmis(id, määrä)` ja näyttää määrän funktiossa `piirraTilanne`.
- Yhteinen lista tarvitsee Firebase Realtime Databasen: osoite kohtaan `TULOSPALVELU` ja säännöt tiedostosta `firebase-saannot.json`.
- Yhteispeli käyttää samaa tietokantaa, polkua `pelit`. Luo huone tai liity neljän merkin koodilla. Huoneeseen mahtuu neljä pelaajaa. Mukaan voi liittyä myös kesken pelin, ja koiraa voi vaihtaa pelin aikana. Huonekoodi näkyy pelissä Poistu-napissa. Jokaisella pelaajalla on eri värinen panta, ja huoneessa voi jutella Juttele-napista. Säännöt ovat samassa tiedostossa. Jos lisäät uusia kenttiä pelaajaan, päivitä säännöt Firebaseen.
- Kentällä on mutalammikoita ja pystyssä oleva maaliämpäri. Muta ja maali jättävät turkkiin roiskeita, jotka häviävät hetken päästä. Ämpäri kaatuu, kun koira osuu siihen, ja nousee myöhemmin takaisin pystyyn. Koristeet eivät muuta tehtäviä.
- Pelaaja kirjoittaa nimimerkin ennen peliä. Salasana vie tulokset yhteiselle listalle, ilman sitä ne jäävät laitteelle.
- Salasana on vain Firebasen säännöissä (4–24 merkkiä, a–z ja 0–9). Älä kirjoita sitä tähän repoon.
- Väärän nimimerkin tai tuloksen voi poistaa Firebasen Data-välilehdellä.

## Kun julkaiset muutoksen

Kasvata `index.html`:ssä jokaisen tiedoston `?v=`-numeroa, jotta selaimet hakevat uuden version.

## Muista

Repo on julkinen. Älä lisää tänne oikeita nimiä, valokuvia tai salasanoja.
