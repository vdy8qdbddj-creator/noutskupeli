# Noutskupeli

Lasten kanssa tehtävä selainpeli. Lue README.md ennen muutoksia. Tekstit ja kommentit suomeksi.

- Jokainen uusi tehtävä noudattaa samaa sääntöä: pelin aikana näkyy aika tai kappalemäärä, ja nimimerkin paras tulos jää tehtävän omalle tuloslistalle (README, kohta Tulostaulu).
- Ei oikeita nimiä eikä salasanoja koodiin. Repo on julkinen. Yhteisen listan salasana on vain Firebasen säännöissä.
- Pelaajan vapaa teksti on nimimerkki ja yhteispelihuoneen lyhyt chat-viesti. Nimimerkki tarkistetaan (`nimesta`). Chat-viesti siistitään (`siistiViesti`), rajataan 80 merkkiin ja näytetään aina `textContent`-arvona. Kirjoittaminen chattiin ei saa ohjata koiraa.
- Kasvata `?v=`-numeroa tiedostossa `index.html` jokaisessa julkaisussa.
- Yhteispeli on tiedostossa `js/moninpeli.js`. Yksinpeli ei saa muuttua. Huoneiden säännöt ovat tiedostossa `firebase-saannot.json`.
