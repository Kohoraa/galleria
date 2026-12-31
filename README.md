# Ottelukuvat — kuvagalleria urheiluseuroille

Tämä on valokuvagalleria, joka on rakennettu erityisesti paikallisten
urheiluseurojen otteluiden kuvaamiseen ja kuvien jakamiseen. Se on tehty
harrastelijavalokuvaajan omaan käyttöön, mutta koodi ja rakenne ovat
julkisia — jos haluat tehdä vastaavan omalle seurallesi, tämä dokumentti
kertoo sekä miltä sivusto näyttää käyttäjälle että miten se on rakennettu
teknisesti alusta loppuun.

**Live-esimerkki:** [kohoraa.netlify.app](https://kohoraa.netlify.app)

---

## Mitä tällä voi tehdä?

- **Julkaista otteluista kuvia** ryhmiteltynä ottelun mukaan, useasta
  lajista ja seurasta samalla sivustolla
- **Suodattaa lajin mukaan** (jääkiekko, jalkapallo, lentopallo, tai
  mikä tahansa muu laji jonka lisäät)
- **Kirjoittaa lyhyen otteluraportin** kuvien yhteyteen, ei pelkkää
  kuvagalleriaa
- **Rajata kuvien lisäämisen** vain itselleen (tai valituille
  henkilöille) Google-kirjautumisella — kuka tahansa ei voi ladata roskaa
  sivustolle
- **Jakaa ottelun linkkinä**, joka näkyy WhatsAppissa, Facebookissa,
  Applen Viesteissä ym. kuvallisena korttina: kansikuva, ottelun nimi,
  päivämäärä ja raportin alku
- **Ottaa vastaan yhteydenottoja ja kuvapyyntöjä** lomakkeella, joka
  osaa jo kertoa mistä ottelusta on kyse
- **Lähettää alkuperäisiä, vesileimattomia kuvia** pyytäjälle yhdellä
  klikkauksella, ilman käsin ladattavaa tiedostoa
- **Näyttää seuran oman brändin** — logon, värit, ja halutessaan
  vapaaehtoisen tukilinkin (esim. MobilePay)

Kaikki tämä ilman erillistä palvelinta ylläpidettäväksi, ja ilmaisilla
tai lähes ilmaisilla palveluilla.

---

## Miten tämä toimii — pähkinänkuoressa

Kolme ilmaista/edullista pilvipalvelua tekevät yhdessä kokonaisuuden.
Sinun ei tarvitse osata pyörittää mitään omaa palvelinta.

```
   Kävijä selaimessa
         │
         ▼
   ┌─────────────┐     staattiset tiedostot      ┌──────────────┐
   │   Netlify    │◄──────(HTML/CSS/JS)──────────│    GitHub     │
   │  (hostaus +  │        automaattinen deploy    │  (koodi +     │
   │  pieni       │───────joka pushista──────────►│  ottelurekisteri) │
   │  taustalogiikka) │                            └──────────────┘
   └──────┬───────┘
          │
          │ kuvien tallennus/nouto
          ▼
   ┌─────────────┐
   │  Cloudinary  │
   │  (kuvat)     │
   └─────────────┘
```

- **GitHub** säilyttää koodin ja pienen `games.json`-tiedoston, joka
  toimii "tietokantana" kaikille julkaistuille otteluille.
- **Netlify** hostaa itse sivuston ja ajaa muutaman pienen
  taustafunktion niitä harvoja asioita varten, joita täysin staattinen
  sivu ei voi tehdä turvallisesti (esim. kirjautumisen varmistaminen).
- **Cloudinary** säilyttää ja optimoi kuvat, ja osaa hakea ne
  automaattisesti "tagin" (yhden ottelun tunnisteen) perusteella.

**Miksi ei vain yksinkertainen staattinen sivu?** Koska halusimme, että
vain valtuutetut henkilöt voivat lisätä kuvia — ja se vaatii edes
pienen palvelinpuolen, jotta kirjautumista ei voi huijata selaimen
kehitystyökaluilla. Netlify Functions antaa juuri sen verran
palvelinpuolta ilman että täytyy pyörittää mitään omaa infraa.

---

## Rakenna oma vastaava sivusto

Jos haluat pystyttää tämän omalle seurallesi, tarvitset neljä ilmaista
(tai lähes ilmaista) tiliä:

| Palvelu | Mihin | Kustannus |
|---|---|---|
| [GitHub](https://github.com) | koodi ja versiohallinta | ilmainen |
| [Cloudinary](https://cloudinary.com) | kuvien tallennus ja optimointi | ilmainen taso riittää pienelle seuralle |
| [Google Cloud Console](https://console.cloud.google.com) | kirjautumisen varmistus | ilmainen |
| [Netlify](https://netlify.com) | sivuston hostaus + taustalogiikka | ilmainen taso yleensä riittää, isommalla käytöllä muutama euro/kk |

Koko käyttöönotto vie ensimmäisellä kerralla noin 30–45 minuuttia, koska
neljä palvelua pitää yhdistää toisiinsa. Yksityiskohtaiset,
vaihe-vaiheelta-ohjeet (mukaan lukien tarkat klikkauspolut) löytyvät alta
kohdasta ["Tekninen käyttöönotto"](#tekninen-käyttöönotto).

---

## Arjen käyttö kuvaajalle

Kun sivusto on pystyssä, uuden ottelun lisääminen menee näin:

1. Avaa lataussivu ja kirjaudu Googlella
2. Täytä päivämäärä, laji, kotijoukkue ja vierasjoukkue
3. Raahaa kuvat laatikkoon ja valitse niistä kansikuva
4. Paina "Lataa kuvat" — kuvat menevät automaattisesti oikeaan paikkaan
   ja ottelu ilmestyy galleriaan itsestään, ilman että sinun tarvitsee
   koskea koodiin

Ottelun saa jaettua galleriasta ottelun kohdalla olevalla
**Jaa ottelu** -napilla. Puhelimessa se avaa jakovalikon, tietokoneella
se kopioi linkin leikepöydälle. Linkki on muotoa
`/ottelu/<ottelun-tag>`, ja sen esikatselukortti syntyy automaattisesti
— uutta ottelua varten ei tarvitse tehdä mitään erikseen.

Jos joku pyytää alkuperäisen kuvan yhteydenottolomakkeella, voit luoda
hänelle valmiin latauslinkkipaketin ja vastausviestin parilla
klikkauksella samalta sivulta.

---

## Tekninen käyttöönotto

### 1. Cloudinary

1. Rekisteröidy [cloudinary.com](https://cloudinary.com) (ilmainen taso
   riittää reilusti pienelle seuralle: 25 GB tallennustilaa, 25 GB
   kuukausisiirtoa).
2. Dashboard-etusivulta löytyy heti **Cloud name** — kopioi talteen.
3. **Settings → Access Keys** → kopioi **API Key** ja **API Secret**.
4. **Settings → Security**:
   - Kytke päälle **"Allow list resources"** (tai "Resource list") —
     ilman tätä galleria ei voi hakea kuvia tagin perusteella.
   - Kytke päälle **"Allow delivery of PDF and ZIP files"**, jos aiot
     joskus koota kuvia zip-paketiksi (huom: raw-tiedostojen kokoraja on
     ilmaisella tasolla vain 10 MB, joten yksittäiset latauslinkit
     toimivat käytännössä paremmin isommille ottelukansioille).

### 2. Google-kirjautuminen

Tämä rajaa, kuka näkee ja voi käyttää lataussivun lomaketta.

1. [Google Cloud Console](https://console.cloud.google.com/) → uusi
   projekti.
2. **APIs & Services → OAuth consent screen** → User Type: **External**
   → täytä sovelluksen nimi ja oma sähköpostisi. Google saattaa näyttää
   "unverified app" -varoituksen pienelle sovellukselle — se on
   normaalia eikä estä toimintaa.
3. **APIs & Services → Credentials → Create Credentials → OAuth client
   ID** → Web application.
4. **Authorized JavaScript origins** → lopullinen Netlify-osoitteesi
   (voit täydentää tämän myöhemmin, kun osoite on tiedossa).
5. Kopioi syntynyt **Client ID**.

### 3. GitHub-token

Tätä käytetään siihen, että lataussivu voi automaattisesti päivittää
ottelurekisterin puolestasi.

1. GitHub → **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token**.
2. Rajaa oikeus **vain omaan repoosi**.
3. Anna oikeudeksi **Contents: Read and write**.
4. Kopioi token heti talteen (näytetään vain kerran).

### 4. Koodin asetukset

Avaa `js/config.js` ja täytä kaksi julkista (ei-salaista) arvoa:

```js
const CLOUDINARY_CONFIG = {
  cloudName: "sinun-cloud-name"
};

const GOOGLE_CONFIG = {
  clientId: "sinun-client-id.apps.googleusercontent.com"
};
```

Halutessasi voit täyttää myös `MOBILEPAY_CONFIG`-lohkon, jos haluat
näyttää vapaaehtoisen tukilinkin sivustolla — jätä se ennalleen jos et
tarvitse sitä.

### 5. Netlify

1. [netlify.com](https://netlify.com) → **Add new site → Import an
   existing project** → yhdistä GitHub-repo.
2. Build-asetukset: **jätä build-komento tyhjäksi**, publish directory
   `.` (juuri) — sivusto on täysin staattinen.
3. Deployn jälkeen: palaa Google Cloud Consoleen ja lisää lopullinen
   osoite *Authorized JavaScript origins* -listaan, jos et vielä
   tehnyt sitä.
4. **Site settings → Environment variables** — lisää:

   | Muuttuja | Arvo |
   |---|---|
   | `GOOGLE_CLIENT_ID` | sama kuin `js/config.js`:ssä |
   | `ALLOWED_EMAILS` | sallitut Gmail-osoitteet pilkulla eroteltuna |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | Cloudinary API secret |
   | `GITHUB_TOKEN` | vaiheessa 3 luotu token |
   | `GITHUB_OWNER` | GitHub-käyttäjänimesi |
   | `GITHUB_REPO` | repon nimi |
   | `GITHUB_BRANCH` | yleensä `main` |
   | `GITHUB_FILE_PATH` | `games.json` |

5. **Deploys → Trigger deploy → Deploy site**, jotta uudet muuttujat
   otetaan käyttöön.

### 6. Testaus

1. Avaa sivusto — etusivun pitäisi näkyä (aluksi ilman otteluita).
2. Mene lataussivulle, kirjaudu Google-tilillä joka on
   `ALLOWED_EMAILS`-listalla.
3. Lisää testiottelu, lataa 1–2 testikuvaa.
4. Tarkista että kuvat ilmestyvät Cloudinaryyn ja ottelu galleriaan
   muutaman sekunnin sisällä.
5. Poista testiottelu ja -kuvat kun olet varmistunut että kaikki toimii.

---

## Tiedostorakenne

```
index.html          Etusivu — tuoreimmat ottelut
ottelut.html        Galleria — kaikki ottelut, lajisuodatus, lightbox, jakonappi
lataa.html          Ottelukohtainen latausminisivu (pikkukuvat + latauslinkit)
upload.html         Lataussivu (Google-kirjautumisen takana) + ylläpitotyökalut
yhteydenotto.html   Yhteydenottolomake, osaa yhdistää viestin tiettyyn otteluun
tarinat.html        Tarinat — juttujen listaus
tarina.html         Yhden tarinan lukusivu (tarina.html?tarina=<tag>)
tarinat.json        Tarinoiden otsikot, päivämäärät ja kuvat
tekstit/            Tarinoiden tekstit, yksi .md-tiedosto per tarina
games.json          Ottelurekisteri — "tietokanta" ilman erillistä tietokantaa
manifest.json       Kotivalikkokuvake ja nimi (iOS/Android)

css/style.css   Koko ulkoasu
css/tarinat.css Tarinat-osion lisätyylit

js/config.js          Julkiset asetukset (ei salaisuuksia)
js/auth.js            Google-kirjautumisen käyttöliittymä
js/gallery.js         Galleria, lajisuodatus, lightbox, vesileima, pyyhkäisytuki, jakonappi
js/home.js            Etusivun tuoreimmat-ottelut-korttinäkymä
js/tarinat.js         Tarinoiden listaus ja lukusivu
js/upload.js          Kuvien lataus, kansikuvan valinta + ottelun rekisteröinti
js/contact.js         Yhteydenottolomakkeen lähetys
js/link-generator.js  Ylläpidon työkalu: yksittäiset latauslinkit kuvapyyntöihin

netlify.toml   Netlify-asetukset: jakolinkkien ohjaukset ja tietoturvaotsakkeet (CSP ym.)

netlify/functions/jaa.js                    Jakolinkkien esikatselukortit (Open Graph), ks. alla
netlify/functions/get-upload-signature.js   Varmistaa kirjautumisen, antaa allekirjoitetun latausluvan
netlify/functions/add-game.js               Varmistaa kirjautumisen, päivittää games.json:n GitHubissa
netlify/functions/get-download-link.js      Zip-paketti ottelun kuvista (ei oletuskäytössä)
netlify/functions/utils/                    Yhteiset apukoodit (Google-tunnisteen ja Cloudinary-allekirjoituksen tarkistus)
```

Huom: Netlify tekee funktion jokaisesta `netlify/functions`-kansion
suorasta tiedostosta. Apukoodit kuuluvat `utils`-kansioon, funktiot
eivät — ja funktion tiedostonimi kirjoitetaan pienillä kirjaimilla,
koska ohjaukset kutsuvat sitä nimellä.

---

## Tarinat

Tarinan teksti on tiedostossa `tekstit/<tag>.md` ja muut tiedot
(otsikko, päivämäärät, kuvat) tiedostossa `tarinat.json`.

### Tekstin muokkaaminen

Avaa tiedosto GitHubissa, paina kynäkuvaketta, muokkaa ja tallenna.
Muutos näkyy sivustolla noin minuutissa. Tyhjä rivi erottaa kappaleet.

```
## Väliotsikko

Tavallinen kappale, jossa on **lihavointia** ja *kursiivia*.

> Nostolause

- Luettelon kohta
- Toinen kohta

Claude: Kommentti, joka näkyy puhekuplassa.

![Kuvateksti](laukku)
```

Linkki kirjoitetaan `[näin](https://galleria.kohoraa.fi)`. Kuvan nimi
(yllä `laukku`) viittaa tarinan `kuvat`-kohtaan tiedostossa `tarinat.json`.

Kuvatarinassa (esim. Wrapped) teksti kirjoitetaan luvun otsikon alle.
Otsikon pitää olla sama kuin `tarinat.json`-tiedostossa. Luku ilman
tekstiä ei näy sivustolla, paitsi jos sen `tyyppi` on `kollaasi`.

### tarinat.json

- `tag` on tarinan osoite. Älä muuta sitä julkaisun jälkeen.
- `julkaistu` tyhjänä tarkoittaa luonnosta. Luonnos näkyy vain branchin
  esikatseluosoitteessa. Kun kenttään lisätään päivä (`"2027-01-15"`),
  tarina tulee sivustolle. Repo on julkinen, joten luonnoksen teksti on
  silti luettavissa GitHubissa.
- `paivitetty` vaihdetaan käsin. Se näytetään, jos se on
  julkaisupäivää myöhempi.
- `listakuva` on tarinan kuva Tarinat-sivulla, mieluiten 16:10.
- `linkki` tekee painikkeen otsikon alle, jos `osoite` on täytetty.
- `layout` on `lehtijuttu` (yksi pitkä teksti) tai `kuvatarina` (kuva ja
  teksti luvuittain).
- `kuvat` luettelee tekstissä käytetyt kuvat:

```json
"kuvat": {
  "laukku": { "kuva": { "public_id": "abc123", "format": "jpg" }, "alt": "Kameralaukku" }
}
```

`kuva` voi olla Cloudinary-kuva kuten yllä tai polku, esimerkiksi
`"assets/tarinat/kuva.webp"`.

---

## Linkkien esikatselukortit (Open Graph)

Kun linkki jaetaan WhatsAppissa, Facebookissa, Viesteissä tai
vastaavassa, sovellus hakee sivulta Open Graph -tagit (`og:title`,
`og:description`, `og:image` …) ja rakentaa niistä kuvallisen kortin.
Nämä sovellukset eivät aja galleriaa rakentavaa JavaScriptiä, joten
ottelukohtaiset tiedot pitää antaa niille valmiina HTML:nä.

**Kiinteät sivut** (`index.html`, `ottelut.html`, `yhteydenotto.html`)
sisältävät omat tagit suoraan HTML:ssä. Etusivun ja Ottelut-sivun
kortin kuva on `/og-kuva/uusin`, joka ohjaa aina tuoreimman ottelun
kansikuvaan.

**Ottelukohtaiset jakolinkit** `/ottelu/<tag>` hoitaa
`netlify/functions/jaa.js`:

- Funktio lukee ottelun tiedot `games.json`:sta. Tiedosto niputetaan
  funktioon deployn yhteydessä, joten uusi ottelu saa kortin samalla
  deployllä kuin muukin sivusto.
- Kortin kuva on ottelun kansikuva (tai vanhemmilla otteluilla
  Cloudinaryn ensimmäinen kuva), rajattuna kokoon 1200×630 ja
  vesileimattuna.
- Esikatselua hakevat botit tunnistetaan User-Agentista, ja ne saavat
  kortin tiedot. Tavallinen kävijä ohjataan palvelimen päässä suoraan
  galleriaan oikean ottelun kohdalle (`ottelut.html#ottelu-<tag>`).
  Tunnistus on tarpeen, koska esim. Applen Viestit ajaa JavaScriptin ja
  seuraisi muuten ohjausta Ottelut-sivulle.

**Testaus:** [Facebookin Sharing Debugger](https://developers.facebook.com/tools/debug/)
näyttää tarkalleen, mitä botti sivulta löytää. Varoituksen puuttuvasta
`fb:app_id`:stä voi jättää huomiotta. Sovellukset muistavat kerran
haetun esikatselun, joten testatessa linkin perään voi lisätä
esim. `?v=2`.

---

## Turvallisuusmalli lyhyesti

- Lataussivun *näkeminen* on julkista — se ei ole ongelma, koska pelkkä
  näkeminen ei anna oikeutta ladata mitään.
- Oikea tarkistus tapahtuu palvelinpuolella jokaisen latauksen
  yhteydessä, Googlen omaa rajapintaa vasten — ei ohitettavissa
  selaimen konsolista.
- API-avaimet ja salaisuudet ovat aina Netlifyn ympäristömuuttujissa,
  eivät koskaan koodissa tai GitHub-repossa.
- Kuvien vesileima suojaa julkisesti näkyviä esikatselukuvia — pyytäjä
  saa alkuperäisen, vesileimattoman version vasta erillisen
  yhteydenoton kautta.

---

## Vianetsintä

**"Google-kirjautumista ei saatu ladattua"** — tarkista Client ID ja
että Netlify-osoite on lisätty Google Cloud Consolen sallittujen
origin-osoitteiden listaan.

**Kuvat latautuvat, mutta eivät näy galleriassa** — todennäköisesti
Cloudinaryn "Allow list resources" -asetus ei ole päällä.

**Ottelu ei päivity automaattisesti latauksen jälkeen** — tarkista
`GITHUB_TOKEN`-muuttuja ja että sillä on kirjoitusoikeus juuri tähän
repoon.

**Jakolinkki antaa 404:n** — tarkista, että `jaa.js` on juuri
`netlify/functions`-kansiossa (ei `js`- tai `utils`-kansiossa) ja nimi
on kirjoitettu pienillä kirjaimilla, sekä että `netlify.toml`:ssa on
`/ottelu/*`-ohjaus.

**Jaetussa linkissä ei näy kuvaa** — aja linkki Sharing Debuggerin läpi.
Jos tagit ovat siellä kunnossa, vika on sovelluksen välimuistissa.
Varmista myös, että jaat `/ottelu/...`-linkin eikä selaimen
osoiteriviltä kopioitua `ottelut.html#...`-osoitetta.

**Latauslinkki ei toimi** — jos käytät zip-pakettia (ei suositella
ilmaisella Cloudinary-tasolla), tarkista raw-tiedostojen kokoraja ja
"Allow delivery of PDF and ZIP files" -asetus. Yksittäiset
latauslinkit (oletustapa tässä projektissa) eivät kärsi tästä
rajoituksesta.

---

## Teknologiat

Ei kehyksiä, ei build-vaihetta — pelkkää HTML:ää, CSS:ää ja
JavaScriptiä, plus kolme pilvipalvelua liimana. Tarkoituksella
yksinkertaista, jotta kuka tahansa voi ymmärtää ja muokata koodia ilman
että täytyy opetella erillistä työkaluketjua.
