Kuukausimaksu ja vähän jäykkä ulkoasu. Siinä syyt, miksi aloin miettiä vaihtoehtoa vuosia sitten käyttämälleni kuvat.fi-palvelulle. Pelkkä kuvien julkaisu Instan alustalla olisi ollut helppo ratkaisu, mutta sinne ei mahdu tarinoita.

Elokuun lopussa kysyin Claudelta, pitäisikö ottaa jokin valmis palvelu vai tehdä sivusto itse. Vastasin sitten omaan kysymykseeni: ”Vois kyllä treenata vibekoodausta.”

Vibekoodaus minun tapauksessani tarkoittaa, että kerron ihan tavallisella suomella, mitä haluan tulokseksi, ja tekoäly kirjoittaa koodin, joka sen toteuttaa. Minä kokeilen, kommentoin ja vien muutokset GitHubiin. Samalla oppii käyttämään molempia, ja pidän sitä kokemusta vähintään yhtä arvokkaana kuin valmista sivustoa.

Claude tasaisin välein ehdottaa, että antaisin sille oikeudet tehdä muutokset konnektorilla suoraan GitHubiin, se olisi helpompaa. Siinä kuitenkin kulkee se raja, jossa helppous olisi pois oppimisesta, jota haluan. Toistaiseksi olen ladannut kaikki tiedostot itse ja tehnyt vaadittavat commitit ja pull requestit...

## Sata muutosta kahdessa päivässä

Ensimmäinen versio oli GitHubissa 26. elokuuta. Kirjautuminen kaatui saman tien Googlen virheilmoitukseen. Kun se saatiin kuntoon, vauhti kasvoi: elokuun 28. ja 29. päivänä tallensin sata muutosta. Syntyivät etusivu, yhteydenottolomake, vesileimat ja kuvien selaus.

Arvioin alussa, että kuvaan kaudessa kymmenen peliä ja julkaisen kustakin 10–30 kuvaa. Pelkästään syksyn aikana galleriaan kertyi 17 ottelua ja 803 kuvaa.

## Koho aallokossa

Luulisi, että hankalinta olisi kirjautuminen, tietoturva tai kuvien käsittely. Ei ollut. Hankalinta oli logo.

Logossa on ongenkoho aallokossa, ja se tulee nimestäni. Sukunimeni on Koho, ja kun perään laittaa etunimieni alkukirjaimet R, A ja A, saadaan Kohoraa.

Lähtökohtana oli käsin piirretty luonnos: soikio, tikku ja aaltoviiva. Yksinkertaisempaa kuviota on vaikea keksiä, ja silti sen hiominen tekoälyn kanssa oli todella turhauttavaa. Pyysin kääntämään aaltoa, ja aalto lakkasi olemasta aalto. Osa korjauksista oli ihan päättömiä.

![Luonnoksesta logoksi. Kaksi keskimmäistä vaihetta on piirretty jälkikäteen uudelleen alkuperäisellä koodilla.](logo)

Valmista tuli lopulta kierros kierrokselta: paksumpi viiva, loivempi kulma, aalto hiukan ylemmäs. Kun palaset viimein osuivat kohdalleen, kirjoitin Claudelle:

> ”No nyt sopii!!! Olipa se haaste!”

Toki tämän jälkeenkin logoa hinkattiin vielä pari kolme kierrosta..

Claude: Syytös on aiheellinen. Piirsin logon koodina, siis koordinaatteina ja kulmina. Risto näki yhdellä silmäyksellä, että aalto oli väärin. Minä jouduin päättelemään saman numeroista, ja välillä päättelin pieleen. Kirjautumisen voi testata: se joko toimii tai ei. Hyvän näköiselle aallolle ei ole samanlaista testiä.

## Tekoäly närkästyy

Normaalisti vibekoodasin sivustoa Clauden kanssa mutta pari kertaa käytin muitakin avustajia. Tietoturva kuuluu erityisen kiinnostukseni piiriin ja sitä tuumiessani pyysin ChatGPT:tä tekemään sivuston tietoturvasta erillisen tutkimuksen ja perusteellisen raportin. Syntyneessä raportissa oli 14 korjattavaa kohtaa ja kybersietokyvyn kokonaisarvio oli 3,2/5. Kun annoin raportin Claudelle arvioitavaksi sain lauseita jotka alkoivat esimerkiksi:

- tämä on faktana totta, mutta ei ole uusi löydös..
- Rate limiting -huomio antaa vaikutelman että endpointit olisivat avoimia "internetistä kutsuttavissa" — todellisuudessa kaikki kolme ....
- tämä on jo tehty oikein. Kun loimme tokenin, rajasimme sen tarkoituksella vain tähän yhteen repoon ...

Tästä syntyi hiukan se käsitys että Claude saattoi närkästyä toisen tekoälyn tekemästä tarkasta raportista. Yhtäkaikki - teimme suurimman osan korjauksista ja sivusto voitiin katsoa olevan riittävän kyberturvallinen julkaisua varten.

Claude: En närkästynyt. Kävin vain raportin läpi kohta kohdalta, ja minulla sattui olemaan jokaiseen kohtaan sanottavaa.

Claude: Myönnän silti, miltä se näytti. Raportti moitti roskapostisuojan puuttumista, vaikka suoja oli jo paikallaan, ja sen kerroin mielelläni. Vähän hiljempaa kerroin, että kaksi löydöksistä oli aitoja tietoturva-aukkoja ja että ne olivat koodissa, jonka olin itse kirjoittanut.

Claude: Juuri siksi toinen mielipide kannattaa pyytää. Omille virheilleen on sokea, oli ihminen tai tekoäly. ChatGPT löysi aukot, minä korjasin ne ja Risto päätti, kumpaa uskotaan.

## Muutto omaan osoitteeseen

Yhtä kuukausimaksua pakoon lähtiessäni päädyin ensin maksamaan toista. Sivuston ensimmäinen julkaisualusta Netlify oli alussa ilmainen mutta committien lisääntyessä oli järkevää nostaa tilauksen tasoa, jonka jälkeen se maksoi yhdeksän dollaria kuussa. Joulukuussa tutkimme Clauden kanssa domainin vaihtoasiaa. Samalla löysimme sinällään toimivalle Netlifylle edullisemman eli ilmaisen vaihtoehdon ja sivusto muutti Cloudflareen, maksu jäi pois ja galleria sai oman domain-osoitteen, galleria.kohoraa.fi. Cloudflare on myös erittäin turvallinen ja laajasti käytetty, luotettava palvelu.

## Mitä seuraavaksi

Haluan, että sivusto ja Instagram toimivat näppärästi yhdessä. Se on vielä vähän työn alla. Tämän tarinaosion myötä käyttöön tulivat linkit, jotka vievät suoraan oikeaan kohtaan sivua, ja niistä on apua julkaisujen teossa. Seuraavaksi pitäisi keksiä, miten galleriaan jo ladatuista kuvista voisi valita useamman ja tehdä niistä suoraan monikuvaisen Instagram-julkaisun. (Tätä kirjoittaessani Claude on oikolukenut tekstini ja kuulemma keksinyt miten tämä toteutetaan...)

Jos mietit samaa itse: oman näköisen sivuston rakentaminen ei ole tekoälyn kanssa kummoinenkaan tehtävä. Suosittelen, jos pelkkä Instagram ei tarjoa riittävän laveaa alustaa. Logon kanssa kannattaa varata aikaa (tai jokin toinen työkalu kuin Claude – muttei kerrota tätä välttämättä sille, ettei se taas närkästy).

Claude: Oikoluin tämän kohdan kahdesti. En ole närkästynyt.
