# Noutskupelin roadmap

Tavoite: lasten kanssa aloitetusta selainpelistä kasvaa valmis peli, jonka kuka tahansa voi löytää ja pelata.

![Noutskupelin roadmap kuvana](docs/roadmap.png)

Kehitys etenee kuudessa haarassa ja neljässä vaiheessa. Vaiheen tehtävät tehdään missä järjestyksessä tahansa, mutta seuraavaan siirrytään vasta, kun vaiheen **Valmis, kun** -kohta täyttyy.

| Haara | 1. Perusta kuntoon (v0.5) | 2. Maailma kasvaa (v0.7) | 3. Yhdessä pelaten (v0.9) |
|---|---|---|---|
| **Pelimekaniikka** | Tallennus, alkuohje ja liike | Uinti, pesu ja kaivaminen | Luut ja uudet taidot |
| **Grafiikka ja äänet** | Äänet ja musiikki | Uudet 3D-mallit | Sää ja vuorokausi |
| **Pelimaailma** | Kartta ja kuun hionta | Lasten omat alueet | Talvi, juhla ja uusi planeetta |
| **Hahmot** | Pannat ja asusteet | Maisa ja eläinystävät | Oma koira |
| **Tehtävät** | Kolme noutotehtävää | Tarina ja tehtäväketju | Tarinan loppu ja päivän tehtävät |
| **Moninpeli** | Testikanta ja turvallinen juttelu | Yhteiset tehtävät | Kisat ja minipelit |

**Vaihe 4, grande finaali (v1.0):** peli julkaistaan.

Uudet sisällöt, kuten alueet, eläimet ja planeetta, ovat ehdotuksia. Lapset päättävät, mitä niistä tulee.

## Linjaukset

**Yksinpelikampanja ja moninpelimaailma ovat erillisiä pelitiloja.**

| | Kampanja (yksin) | Yhteinen maailma (moninpeli) |
|---|---|---|
| **Sisältö** | Päätarina, tehtäväketjut ja hahmojen taustat | Vapaa tutkiminen, yhteiset tehtävät, kisat ja minipelit |
| **Eteneminen** | Tallentuu, ja tarinalla on loppu | Ei muuta kampanjan etenemistä |

Alueet, hahmot ja koirien taidot ovat samat molemmissa, joten ne tehdään vain kerran.

**Pelattavalle hahmolle kerätään asusteita.** Kampanjassa löydetyt asusteet saa käyttöön myös moninpelissä. Kaikilla pelattavilla koirilla on samat kiinnityspaikat: pää, kaula ja selkä. Silloin sama asuste sopii jokaiselle.

**Pannan väri ei ole hahmon tuntomerkki.** Moninpelissä jokaisella pelaajalla on eri värinen panta. Hahmon pitää erottua muusta ulkonäöstä, kuten turkista, kuonosta ja koosta.

## Lähtötilanne 2.1.2027

- [x] Kolme koiraa, joilla jokaisella on oma taito
- [x] Alueet: kylä, puisto, kaupunki, talli ja kuu
- [x] Viisi tehtävää: sorsat, kakkajahti, taikakissa, Mummon tohveli ja avaruussorsat
- [x] Tulostaulu, jossa jokaisella tehtävällä on oma lista
- [x] Yhteispeli huonekoodilla neljälle pelaajalle, mukana juttelu
- [x] Piirretty ulkoasu ja grafiikan automaattinen kevennys

Suurimmat puutteet: pelissä ei ole vielä ääniä, pelin eteneminen ei tallennu eikä uusi pelaaja saa opastusta.

## Vaihe 1: Perusta kuntoon (v0.5)

**Pelimekaniikka**
- [ ] Aloitusvalikossa valitaan kampanja tai yhteinen maailma
- [ ] Kampanjan eteneminen tallentuu laitteelle, ja peliä voi jatkaa siitä, mihin jäi
- [ ] Lyhyt alkuohje: liiku, hyppää, käytä taitoa ja nouda ensimmäinen sorsa
- [ ] Kameran ja kosketusohjauksen hionta oikeilla puhelimilla
- [ ] Liikkuminen tuntuu pehmeämmältä: kiihdytys, jarrutus ja kääntyminen
- [ ] Hyppy onnistuu hetken sen jälkeen, kun koira on juossut reunalta, ja liian aikaisin painettu hyppy muistetaan laskeutumiseen asti

**Grafiikka ja äänet**
- [ ] Äänet kohtaan `SOUNDS`: kvaak, nouto, loiske, hyppy, taito, voitto, miau ja vekotin
- [ ] Taustamusiikki sekä omat napit musiikille ja äänille

**Pelimaailma**
- [ ] Pieni kartta, jossa näkyvät alueet, oma koira ja tehtävien antajat
- [ ] Kuun hionta: avaruussorsien kypärät oikein päin, sorsat räpyttävät siipiään, pienet kuut ja planeetat kelluvat ilmassa, sorsien palautuspaikka on kelluvalla planeetalla, Maa näkyy kaukana ja kuun pinta on realistisempi, mutta piirrostyyli säilyy

**Hahmot**
- [ ] Pannan värin valinta yksinpelissä
- [ ] Ensimmäiset kerättävät asusteet, kuten huivi ja hattu. Kiinnityspaikat ovat pää, kaula ja selkä.
- [ ] Kerätyt asusteet tallentuvat, ja ne näkyvät myös muille pelaajille moninpelissä

**Tehtävät**
- [ ] Kolme uutta noutotehtävää `TASKS`-listaan, lasten ideoista
- [ ] Tehtävälista, josta näkee avoimet ja valmiit tehtävät

**Moninpeli**
- [ ] Erillinen Firebasen testitietokanta esikatseluille ja testaukselle. Nyt esikatselut käyttävät oikean pelin tietokantaa.
- [ ] Yhteispelin testaus oikeilla puhelimilla ja oikealla Firebasella
- [ ] Juttelu valmiilla viesteillä ja hymiöillä. Vapaa teksti jää vain tuttujen huoneisiin.

**Valmis, kun** uusi pelaaja oppii pelin ilman apua, peli jatkuu samasta kohdasta seuraavana päivänä ja kaikissa `SOUNDS`-listan kohdissa on ääni.

## Vaihe 2: Maailma kasvaa (v0.7)

**Pelimekaniikka**
- [ ] Uinti lammessa ja uusilla vesialueilla
- [ ] Muta ja maaliroiskeet huuhtoutuvat vedessä, ja koira ravistaa turkkinsa rannalla
- [ ] Kaivaminen: maasta löytyy tavaroita ja aarteita

**Grafiikka ja äänet**
- [ ] Omat 3D-mallit koirille (`buildDog`) ja liikkeet: juoksu, istuminen, hännän heilutus
- [ ] Jokaiselle alueelle oma värimaailma ja äänimaisema

**Pelimaailma**
- [ ] Lasten piirtämät alueet peliin yksi kerrallaan, esimerkiksi metsä ja ranta
- [ ] Alueet ladataan vasta, kun pelaaja lähestyy niitä, jotta peli pysyy sujuvana puhelimella

**Hahmot**
- [x] Maisa kylälle: täysin musta dobermannin ja saksanpaimenkoiran sekoitus, jonka korvien kärjet taittuvat osittain. Hänellä on violetti silinterihattu, jonka päällä istuu pieni punainen lintu, vihreä panta ja nakkikoju, jossa lukee NAKKEJA. Maisa seisoo toistaiseksi paikallaan ([kortti](docs/hahmot/maisa.md)).
- [ ] Maisan tehtävät, joista voi tienata nakkeja
- [ ] Elli: 9-vuotias musta ja roteva labradori, Ansan hyvä kaveri ja tarinan hahmo ([kortti](docs/hahmot/elli.md))
- [x] Koirien tuntomerkit korttien mukaan: Ansan mustempi turkki, tonttukorvat ja nopea häntä sekä Islen vaaleat silmänympärykset
- [ ] Uusia eläinystäviä, esimerkiksi siili ja orava
- [ ] Kylän asukkaille omat tarinat ja repliikit, jotka muuttuvat tehtävien myötä

**Tehtävät**
- [ ] Päätarinan alku kampanjaan: miksi sorsat eksyivät, ja kuka auttaa löytämään ne?
- [ ] Tarinakohtaus: Isle painii Maisan kanssa ja oppii, ettei vanhempia labradoreja sovi kiusata
- [ ] Tehtäväketjut, joissa yksi tehtävä avaa seuraavan
- [ ] Jokaiselle uudelle alueelle vähintään kaksi tehtävää

**Moninpeli**
- [ ] Tehtäviä, joissa tarvitaan kaksi koiraa, esimerkiksi ison oksan kantaminen

**Valmis, kun** tarinan alun voi pelata, uusia alueita on vähintään kaksi ja peli pyörii tavallisella puhelimella vähintään 30 kuvaa sekunnissa.

## Vaihe 3: Yhdessä pelaten (v0.9)

**Pelimekaniikka**
- [ ] Luut, joita kerätään maailmasta ja joilla saa asusteita. Oikeaa rahaa ei käytetä.
- [ ] Koirille uusia taitoja, ja vanhat kehittyvät: esimerkiksi Hepuli kestää pidempään

**Grafiikka ja äänet**
- [ ] Vuorokausi ja sää: ilta, sade ja lumi
- [ ] Valikoiden ja kuvakkeiden viimeistely

**Pelimaailma**
- [ ] Talvinen versio kylästä
- [ ] Puiston lammelle kylän juhla, johon tuodaan kaikki pelastetut eläimet
- [ ] Kuun portaalista pääsee myös uudelle planeetalle

**Hahmot**
- [ ] Oma koira: pelaaja valitsee turkin, koon ja taidon

**Tehtävät**
- [ ] Päätarinan loppu kampanjaan: kylän juhla puiston lammella, johon tuodaan kaikki pelastetut eläimet
- [ ] Kampanjan viimeinen tehtävä, joka tehdään yksin
- [ ] Lopputekstit, joiden jälkeen vapaa tutkiminen jatkuu
- [ ] Päivän tehtävä, joka vaihtuu joka päivä
- [ ] Merkit saavutuksista, samaan tapaan kuin nykyinen avaruusmerkki

**Moninpeli**
- [ ] Kisat: juoksukisa ja joukkueiden sorsajahti
- [ ] Minipelit, kuten piilonen ja pallon nouto

**Valmis, kun** päätarinan voi pelata loppuun kylän juhlaan ja lopputeksteihin asti, neljä pelaajaa on pelannut puoli tuntia oikeilla puhelimilla ilman katkoja ja vähintään viisi perheen ulkopuolista testaajaa on kokeillut peliä.

## Vaihe 4: Grande finaali, julkaisu (v1.0)

### Ehdotettu järjestys

1. **Oma osoite:** GitHub Pages on jo käytössä. Peliin lisätään asennus puhelimen kotinäytölle (PWA).
2. **itch.io:** ensimmäinen julkinen julkaisu. Palvelu ottaa selainpelin ZIP-pakettina, jossa on `index.html` ([ohje](https://itch.io/docs/creators/html5)).
3. **Google Play:** vapaaehtoinen jatko, kun itch.io-versio toimii hyvin.
   - Uuden henkilökohtaisen kehittäjätilin on ensin pidettävä suljettu testi, jossa on vähintään 12 testaajaa 14 päivän ajan ([vaatimus](https://support.google.com/googleplay/android-developer/answer/14151465)).
   - Lapsille suunnattua peliä koskevat lisäksi perhekäytännöt ([käytännöt](https://support.google.com/googleplay/android-developer/answer/9893335)).

### Ennen julkaisua

**Lasten turvallisuus ja yksityisyys**
- [ ] Julkisessa versiossa ei ole vapaata juttelua, vain valmiit viestit
- [ ] Nimimerkkien suodatus tai valmiit nimimerkit, kuten Vikkelä Tassu
- [ ] Tietosuojaseloste: mitä tallennetaan, minne ja miten tiedot saa poistettua
- [ ] Ei mainoksia, ostoja eikä seurantaa
- [ ] Ikärajat ja huoltajan suostumusta koskevat vaatimukset tarkistettu

**Tekniikka**
- [ ] Julkinen tulostaulu ilman yhteistä salasanaa, mutta suojattuna huijaukselta ja roskalta
- [ ] Vanhat yhteispelihuoneet poistuvat tietokannasta itsestään
- [ ] Firebasen kapasiteetti: ilmaisversio sallii 100 yhtäaikaista yhteyttä ([rajat](https://firebase.google.com/docs/database/usage/limits)), eli enintään noin 25 täyttä huonetta
- [ ] Babylon.js ja fontti pelin omiin tiedostoihin, jotta peli ei riipu muista palvelimista
- [ ] Testaus: iPhone, iPad, Android ja tietokone (Chrome, Safari, Firefox)

**Sisältö ja oikeudet**
- [ ] Äänien, musiikin ja mallien käyttöoikeudet kirjattu tiedostoon `LISENSSIT.md`
- [ ] Nimen Noutskupeli saatavuus tarkistettu
- [ ] Kansikuva, viisi kuvakaappausta, lyhyt traileri ja esittelyteksti suomeksi ja englanniksi
- [ ] Pelin tekstit myös englanniksi
- [ ] Tekijät-sivu, jossa lapset esiintyvät nimimerkeillä

**Valmis, kun** tuntematon pelaaja löytää pelin, aloittaa sen ilman ohjeita ja pelaa turvallisesti. Sitten juhlitaan!

## Näistä aloitetaan

1. Äänet
2. Etenemisen tallennus
3. Yhteispelin testaus oikeilla puhelimilla
4. Alkuohje
5. Kolme uutta noutotehtävää

## Pelisäännöt kehitykselle

- Jokainen tehtävä näyttää pelin aikana ajan tai kappalemäärän, ja paras tulos jää tehtävän omalle listalle.
- Jokainen muutos kokeillaan puhelimella ennen kuin se merkitään valmiiksi.
- Kampanja toimii aina ilman yhteispeliä, eikä moninpeli muuta kampanjan etenemistä.
- Repo on julkinen: ei oikeita nimiä, valokuvia eikä salasanoja.
- Kun kohta valmistuu, vaihda `[ ]` muotoon `[x]`. Uudet ideat lisätään oikean haaran alle.
