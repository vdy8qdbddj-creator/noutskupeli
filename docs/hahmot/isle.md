# Isle

![Isle, tummanruskea labradorinpentu juoksemassa](kuvat/isle-anime.jpg)

[Takaisin hahmojen listaan](README.md)

## Nimi

Isle

## Rotu ja ulkonäkö

Isle on tummanruskea labradorinnoutajan pentu. Kuvassa hän juoksee kieli ulkona, korvat lepattavat ja tassut ovat isot. Pentu näyttää vauhdikkaalta.

Pelissä Isle on ruskea ja pienempi kuin aikuiset koirat. Koko on 0,74, kun aikuisen koko on 1. Pää on pentumaisen suuri. Panta on keltainen. Ulkonäkö ja taito on määritelty tiedostossa `js/01-asetukset.js`.

## Ikä

Isle on 5 kuukautta vanha.

## Luonne

Isle on iloinen ja levoton pentu. Hän innostuu helposti ja lähtee täyteen vauhtiin. Hepulikohtaus on juuri sitä: pentu saa yhtäkkiä niin paljon virtaa, että muut jäävät jälkeen.

## Erikoistaito

Taito on **Hepuli**, eli hepulikohtaus. Valikossa lukee: 5 kk. Juoksee tuplanopeudella.

Näppäimistöllä taito käytetään näppäimellä E. Puhelimella painetaan taitonappia, jossa lukee Hepuli. Taitoa ei voi käyttää ilmassa. Islen jäähtymisaika on 9 sekuntia.

Kun taito onnistuu, peli sanoo: Hepulikohtaus! Hepuli kestää 4 sekuntia. Silloin Islen nopeus on kaksinkertainen. Kävely on 11,2, juoksu 18,8 ja peruutus 6. Tavallinen juoksu on 9,4. Hepulin aikana Isle kiihtyy myös nopeammin, ja eteenpäin kulkeminen muuttuu täydeksi vauhdiksi. Juostessa taakse jää pölypilviä.

Isle voi käyttää Hepulia myös silloin, kun kaikki sorsat on jo löydetty. Muut koirat eivät silloin saa taitoaan käyttöön.

Taikakissa pakenee nopeudella 11,4. Se on nopeampi kuin tavallinen juoksu, mutta hitaampi kuin Islen hepuli. Vain Isle hepulissa saa kissan kiinni. Hepulin aikana ohjaus auttaa hieman kissan perään, ja nappausetäisyys on 1,7. Jos hepuli ei ole päällä, kissa katoaa, ja peli sanoo: Puff! Kissa katosi. Vain Isle hepulissa saa sen kiinni. Kun kissan nappaa kolme kertaa, koira saa vekottimen.

Kuussa Hepuli toimii samalla tavalla kuin maassa.

Koodi on tiedostoissa `js/01-asetukset.js`, `js/05-kayttoliittyma.js`, `js/07-pelisilmukka.js` ja `js/tehtavat/taikakissa.js`.

## Vahvuudet ja heikkoudet

Isle on ainoa, joka saa taikakissan kiinni. Hepuli auttaa myös karkuun kakkajahdissa ja pitkillä matkoilla. Pieni koko tekee pennusta ketterän näköisen.

Hepuli kestää vain 4 sekuntia, ja jäähtyminen kestää 9 sekuntia. Isle ei houkuttele sorsia eikä näytä niiden suuntaa. Sorsat pitää löytää juoksemalla tai vaihtamalla toiseen koiraan.

Hauska tieto: kaupunkilainen sanoo pelissä, että sateenkaaren värinen kissa on nopeampi kuin yksikään koira. Paitsi ehkä Isle.

## Rooli pelissä

Isle on yksi kolmesta pelattavasta koirasta. Hänet voi valita alussa tai vaihtaa pelin aikana näppäimellä 3. Isle noutaa sorsia ja auttaa kylän tehtävissä. Hänen erityinen tehtävänsä on napata taikakissa hepulissa, jotta koira saa vekottimen.

## Kehitysideat

Roadmapissa on kohtia, jotka koskevat Isleä. Katso [ROADMAP.md](../../ROADMAP.md).

1. Vaihe 1, alkuohje: liiku, hyppää, käytä taitoa ja nouda ensimmäinen sorsa.
2. Vaihe 1, äänet: taitoon voi tulla oma ääni kohdassa SOUNDS.
3. Vaihe 1, pannat ja asusteet: pannan värin valinta ja ensimmäiset asusteet.
4. Vaihe 2, omat 3D mallit koirille ja liikkeet: juoksu, istuminen ja hännän heilutus.
5. Vaihe 3, koirille uusia taitoja, ja vanhat kehittyvät. Esimerkiksi Hepuli kestää pidempään.
6. Vaihe 3, kisat: juoksukisa ja joukkueiden sorsajahti. Hepuli sopisi juoksukisaan.
7. Vaihe 3, minipelit, kuten piilonen ja pallon nouto.
