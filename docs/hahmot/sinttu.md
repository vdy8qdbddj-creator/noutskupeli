# Sinttu

![Sinttu, musta labradorinnoutaja harmaalla kuonolla](kuvat/sinttu-anime.jpg)

[Takaisin hahmojen listaan](README.md)

## Nimi

Sinttu

## Rotu ja ulkonäkö

Sinttu on tummanharmaa labradorinnoutaja, aikuisen koiran kokoinen.

| Kohta | Väri |
|---|---|
| Turkki | `#3a3a46` |
| Kuono | `#c9c9cf` |
| Kulmakarvat ja tassut | `#a9a9b2` |
| Silmät | `#c98338` |

**Ei saa muuttua:** harmaa kuono, harmaat kulmakarvat ja harmaat tassut.

**Saa muuttua:** panta ja asusteet vaihtuvat. Asusteiden paikat ovat pää, kaula ja selkä. Pannan väri ei ole tuntomerkki, koska moninpelissä jokaisella pelaajalla on eri värinen panta.

**Kuvassa korjattavaa:** turkki on liian musta, ja harmaat kulmakarvat ja tassut puuttuvat.

**Kuvaus renderöintiin:** Vanha tummanharmaa labradorinnoutaja, jolla on vaaleanharmaa kuono, harmaat kulmakarvat, harmaat tassut ja meripihkanruskeat silmät. Miettelijäs ja lempeä ilme. Piirretty animetyyli, selkeät mustereunat, kolme valon porrasta ja yksinkertainen tausta.

## Ikä

Sinttu on 14 vuotta vanha. Ikä ei muutu pelissä.

## Luonne

Sinttu on hassu, miettelijäs ja välillä vanhuudenhöperö. Hän on myös kokenut ja rauhallinen.

## Tarina

- **Tausta:** nuorempana Sinttu oli sorsanhakumestari, joka pelasti sorsia. Nyt hän on eläkkeellä, ja Isle opettelee hänen työtään. Sinttu on aiemmin ollut Ellin omistajan kanssa ja käynyt Ellin kanssa lenkillä.
- **Ystävät:** Ansa, jonka kanssa Sinttu on ollut pisimpään, ja Elli
- **Tykkää:** peppurapsuista ja pitkistä päiväunista
- **Pelkää:** Islen hepulia
- **Inhoaa:** sitä, että ruoka on myöhässä
- **Sanoo:** "Milloin ruoka on valmis?" ja höperönä "Missä olen?"

## Erikoistaito

Taito on **Kakka**, eli sorsanhoukutuskakka. Valikossa lukee: 14 v. Houkuttelee sorsat luokseen.

Näppäimistöllä taito käytetään näppäimellä E. Puhelimella painetaan taitonappia, jossa lukee Kakka. Taitoa ei voi käyttää ilmassa. Sintun jäähtymisaika on 8 sekuntia.

Kun taito onnistuu, Sinttu pysähtyy ja kyykistyy noin 1,1 sekunniksi. Sen jälkeen koiran taakse ilmestyy houkutuskakka. Kakan ympärillä näkyy vihreitä aaltoja. Kakka pysyy maassa 14 sekuntia.

Eksyneet sorsat, jotka ovat enintään 32 yksikön päässä kakasta, lähtevät kävelemään sitä kohti. Houkuteltu sorsa kulkee nopeudella 4,2. Tavallinen eksynyt sorsa kuljeskelee nopeudella 0,9. Jos lähellä on sorsa, peli sanoo: Sorsa haistoi houkutuskakan ja on tulossa! Jos sorsia ei ole lähellä, peli sanoo: Tässä ei ole sorsia lähellä. Kokeile muualla!

Kakkajahdissa kakka toimii toisin. Tallinomistaja menee siivoamaan kakan, ja peli sanoo: Tallinomistajan on pakko siivota tämä ensin! Siivoaminen kestää 4 sekuntia. Sillä aikaa koira ehtii kerätä lisää hevosenkakkoja.

Kuussa peli kertoo: Avaruussorsat eivät haista kakkua kuussa. Hyppää niiden luo! Avaruussorsat napataan hyppäämällä.

Jos kaikki sorsat on jo löydetty, taito ei lähde käyntiin. Peli kertoo, että sorsat on löydetty, tai että viimeinen sorsa on jo suussa ja se pitää viedä lammelle.

Koodi on tiedostoissa `js/05-kayttoliittyma.js`, `js/07-pelisilmukka.js`, `js/tehtavat/sorsat.js`, `js/tehtavat/kakkajahti.js` ja `js/tehtavat/avaruus.js`.

## Vahvuudet ja heikkoudet

Sinttu saa sorsan tulemaan luokseen, joten pelaajan ei aina tarvitse juosta piilopaikalle. Kakkajahdissa kakka antaa hetken rauhaa, koska tallinomistaja siivoaa.

Kyykistymisen ajan Sinttu ei liiku. Kakka houkuttelee vain lähellä olevia sorsia, ja se katoaa 14 sekunnin kuluttua. Kuussa houkutus ei auta avaruussorsien kanssa.

Hauska tieto: pelissä Sintulla on harmaat kulmakarvat, joita muilla koirilla ei ole.

## Rooli pelissä

Sinttu on yksi kolmesta pelattavasta koirasta. Hänet voi valita alussa tai vaihtaa pelin aikana näppäimellä 1. Sinttu noutaa sorsia, auttaa kylän tehtävissä ja pelaa samoja tehtäviä kuin muutkin koirat. Hänen oma keinonsa on houkutella sorsa luokseen.

## Kehitysideat

Roadmapissa on kohtia, jotka koskevat Sinttua. Katso [ROADMAP.md](../../ROADMAP.md).

1. Vaihe 1, alkuohje: liiku, hyppää, käytä taitoa ja nouda ensimmäinen sorsa.
2. Vaihe 1, äänet: taitoon voi tulla oma ääni kohdassa SOUNDS.
3. Vaihe 1, pannat ja asusteet: pannan värin valinta ja ensimmäiset asusteet, kuten huivi ja hattu.
4. Vaihe 2, omat 3D mallit koirille ja liikkeet: juoksu, istuminen ja hännän heilutus.
5. Vaihe 2, uinti lammessa ja uusilla vesialueilla.
6. Vaihe 2, päätarinan alku: miksi sorsat eksyivät, ja kuka auttaa löytämään ne?
7. Vaihe 3, koirille uusia taitoja, ja vanhat kehittyvät.
