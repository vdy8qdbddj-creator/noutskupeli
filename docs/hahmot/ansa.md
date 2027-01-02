# Ansa

![Ansa, aikuinen musta labradorinnoutaja haistelemassa](kuvat/ansa-anime.jpg)

[Takaisin hahmojen listaan](README.md)

## Nimi

Ansa

## Rotu ja ulkonäkö

Ansa on aikuinen musta labradorinnoutaja. Kuvassa hän nostaa kuonoaan ja haistelee ilmaa. Hänellä on vihreä panta ja sydämen muotoinen nimilaatta.

Pelissä Ansa on musta koira, jonka kuono on lähes samanvärinen kuin turkki. Panta on punainen. Koko on aikuisen koiran koko. Ulkonäkö ja taito on määritelty tiedostossa `js/01-asetukset.js`.

## Ikä

Ansa on aikuinen. Tarkkaa vuosimäärää pelissä ei kerrota.

## Luonne

Ansa on tarkka ja keskittynyt. Hän luottaa nenäänsä ja pysähtyy haistamaan, ennen kuin lähtee etsimään. Kun haju löytyy, hän tietää, mihin suuntaan kannattaa mennä.

## Erikoistaito

Taito on **Haistele**. Valikossa lukee: Aikuinen. Haistaa sorsan suunnan.

Näppäimistöllä taito käytetään näppäimellä E. Puhelimella painetaan taitonappia, jossa lukee Haistele. Taitoa ei voi käyttää ilmassa. Ansan jäähtymisaika on 6 sekuntia, eli lyhyempi kuin Sintulla tai Islellä.

Kun taito onnistuu, Ansa pysähtyy ja haistelee noin 1,1 sekuntia. Sen jälkeen koiran yläpuolelle ilmestyy pinkki nuoli. Nuoli näkyy 7 sekuntia ja osoittaa lähimmän kohteen suuntaan. Suuntaan tulee pieni satunnainen heitto, joten nuoli ei ole aivan tarkka. Nuoli katoaa, jos Ansa kantaa sorsaa.

Kohteena on lähin eksynyt sorsa tai kesken oleva noutotehtävä, kuten Mummon tohveli. Peli kertoo hajusta etäisyyden mukaan:

1. Alle 18 yksikön päässä: Haju on vahva. Sorsa on ihan lähellä!
2. Alle 45 yksikön päässä: Selvä sorsan haju tuolta suunnalta. Jos kohde on esine, peli sanoo esineen nimen.
3. Kauempana: Heikko haju kaukaa tuolta suunnalta.

Kakkajahdissa Ansan taito toimii toisin. Peli sanoo: Tarkka nenä! Ansa nappaa kakat kauempaakin. Viiden sekunnin ajan hevosenkakat, jotka ovat alle 4,6 yksikön päässä, liukuvat Ansaa kohti. Tavallinen nappausetäisyys on 1,05. Tämän taidon jäähtymisaika on 9 sekuntia.

Kuussa Ansa haistelee lähintä lentävää avaruussorsaa. Nuoli osoittaa suoraan sorsaan ilman satunnaista heittoa. Jos sorsa piileskelee planeetan takana, peli kertoo sen. Jos sorsa on ihan lähellä, peli kehottaa hyppäämään.

Jos kaikki sorsat on jo löydetty eikä kesken olevaa noutotehtävää ole, taito ei lähde käyntiin.

Koodi on tiedostoissa `js/05-kayttoliittyma.js`, `js/07-pelisilmukka.js`, `js/tehtavat/kakkajahti.js` ja `js/tehtavat/avaruus.js`.

## Vahvuudet ja heikkoudet

Ansa löytää suunnan nopeasti, ja taito jäähtyy muita nopeammin. Kakkajahdissa nenä auttaa keräämään kakkoja kauempaa. Noutotehtävässä hän haistaa myös kadonneen esineen.

Haistelun ajan Ansa ei liiku. Nuoli on hieman epätarkka, ja se katoaa sorsaa kantaessa. Nuoli näyttää suunnan, mutta ei kerro tarkkaa piilopaikkaa.

Hauska tieto: Ansan jäähtymisaika on 6 sekuntia, kun Sintulla se on 8 ja Islellä 9.

## Rooli pelissä

Ansa on yksi kolmesta pelattavasta koirasta. Hänet voi valita alussa tai vaihtaa pelin aikana näppäimellä 2. Ansa noutaa sorsia, auttaa kylän tehtävissä ja pelaa samoja tehtäviä kuin muutkin koirat. Hänen oma keinonsa on haistaa, missä suunnassa seuraava kohde on.

## Kehitysideat

Roadmapissa on kohtia, jotka koskevat Ansaa. Katso [ROADMAP.md](../../ROADMAP.md).

1. Vaihe 1, alkuohje: liiku, hyppää, käytä taitoa ja nouda ensimmäinen sorsa.
2. Vaihe 1, äänet: taitoon voi tulla oma ääni kohdassa SOUNDS.
3. Vaihe 1, pannat ja asusteet: pannan värin valinta ja ensimmäiset asusteet.
4. Vaihe 2, omat 3D mallit koirille ja liikkeet: juoksu, istuminen ja hännän heilutus.
5. Vaihe 2, kaivaminen: maasta löytyy tavaroita ja aarteita. Tarkka nenä sopisi tähän hyvin.
6. Vaihe 2, päätarinan alku: miksi sorsat eksyivät, ja kuka auttaa löytämään ne?
7. Vaihe 3, koirille uusia taitoja, ja vanhat kehittyvät.
