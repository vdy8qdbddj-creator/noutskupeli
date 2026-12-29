# Noutskupeli

Selaimessa pelattava 3D-seikkailu, jossa labradorinnoutajat pelastavat sorsia ja auttavat kylän väkeä. Tehty Babylon.js:llä.

Pelin voi avata tietokoneella kaksoisnapsauttamalla `index.html`-tiedostoa. Verkkoyhteys tarvitaan, koska pelimoottori ladataan verkosta.

## Mistä mikäkin löytyy

| Haluan muuttaa | Tiedosto |
|---|---|
| Koiria, ihmisiä, repliikkejä, noutotehtäviä, nopeuksia, ääniä | `js/01-asetukset.js` |
| Kylää, kaupunkia, puistoa tai tallia | `js/alueet/` |
| Kakkajahtia, taikakissaa tai sorsia | `js/tehtavat/` |
| Koirien ja muiden hahmojen ulkonäköä | `js/04-hahmot.js` |
| Nappeja, tekstejä ja ohjausta | `js/05-kayttoliittyma.js` |
| Värejä ja asettelua ruudulla | `css/tyyli.css` |

## Uusi alue tai tehtävä

- **Noutotehtävä:** kopioi `tohveli`-rivi kohdassa `TASKS` (`js/01-asetukset.js`) ja lisää uusi esine kohtaan `ITEMS` (`js/04-hahmot.js`).
- **Alue:** tee uusi tiedosto kansioon `js/alueet/` ja lisää se `index.html`-tiedostoon ennen riviä `kasvit.js`.
- **Muu tehtävä:** tee uusi tiedosto kansioon `js/tehtavat/`, lisää se `index.html`-tiedostoon ennen riviä `07-pelisilmukka.js` ja kutsu sitä funktiossa `step`.

Tiedostojen järjestys `index.html`:ssä on tärkeä.

## Muista

Repo on julkinen. Älä lisää tänne oikeita nimiä, valokuvia tai salasanoja.
