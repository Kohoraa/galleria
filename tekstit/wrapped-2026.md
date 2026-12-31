## Kävijät

Gallerian kohderyhmänä ovat urheilevat nuoret ja näiden vanhemmat. Toisaalta ajattelin paikallisten medioiden löytävän sivulle ja pyytävän kuvia käyttöönsä - näin ei kuitenkaan tapahtunut vaikka kuvat olisivat olleet ilmaisia.

## Kuvat

Jokainen julkaistu kuva on työvoitto ja jokainen laji on tyystin erilainen kuvattava. Ensimmäinen kuvauskerta on aina hankalin - jokaisella eri lajitapahtumalla on oma juonensa jota ei ensimmäisellä kerralla arvaa. Jääkiekossa yhdistyy hallin yllättävän heikko ledivalaistus ja lajin muita suurempi vauhti - se asettaa suuret tekniset haasteet kuvaamiselle ja kuvauskalustolle.

## Jääkiekko

## Data

Kukin valokuva on oikeasti kuvattu raw-muodossa, jonka alkuperäinen tiedostokoko on yli 20 megatavua. Sivustolle niitä ei voi julkaista koska siirto vaatisi jo teratavujen siirtoa. Valmiit JPEG-muotoisetkaan kuvat eivät toimi nettisivulla vaan ovat liian suuria. Nopea sivun latautuminen mahdollistetaan käyttämällä jotain palvelua joka muuttaa kuvat kulloinkin tarvittavaan kuvakokoon. Thumbnail-kokoon riittää muutama kymmenen kilotavua - avattu kuva sivulla on taas jo suurempi. Alkuperäiset JPEG-kuvat ovat sivustolla myös yhteydenotolla tilattavissa. Silloinkin tarjotaan mahdollisuus selata ja ladata vain halutut kuvat. Näin datamäärät pysyvät kohtuudessa.

## Katsotuin galleria

Lentopallo kiinnostaa Orivedellä, mitäpä muuta voisi asiasta todeta. Sekä miesten että naisten ottelut olivat katsotuimmat tapahtumat mutta miesten ottelu julkaistiin vain päiviä ennen wrappedin tekoa joten klikkimäärät jäivät laskenta-ajankohtana hiukan pienemmiksi.

## Lajien kisa

Lentopallo on suosittua ja suhteellisen staattista - ja siten hiukan helpompaakin kuvattavaa. Kenttä on niin sanotusti saavutettavissa käytössä olevalla optiikalla toisin kuin vaikka jalkapallossa. Samoin salin valaistus on aavistuksen parempi, mikä hiukan helpottaa valokuvauksen pyhässä kolminaisuudessa: aukko - valotusaika - ISO-herkkyys.

## Jalkapallo

## Suosituin päivä

Iskuvolleyn ottelun markkinointi oli helppoa. Julkaisu instaan ja tagays Iskuvolleyn, Jankon ja OrPon tileihin. Tämän tason miesten lentopalloa ei Orivedellä juuri koskaan nähdä.

## Milloin katsotte

Puhelin on pääasiallinen kapine, jolla kuvia katsotaan ja katselukellonaika selittyy pääasiassa julkaisuajankohdalla, joka aina valuu iltaan. Tunnustan että sivuja on enemmän hinkattu siihen suuntaan että ne näyttävät mukavilta tietokoneen ruudulla, mutta se taitaa olla turhaa työtä. Olen kuitenkin yllättynyt Applen tuotteiden prosentista, vaikkei ehkä pitäisi. Jokaista Android-käyttäjää kohden on kaksi Applen käyttäjää?!?!

## Tahti ja yökyöpelit

Urheilukuva on tuoretuote, joka mieluiten kulutetaan heti ottelun jälkeen. Kiinnostus vähenee ajan kanssa nopeammin kuin kauniin kukan ihailu kasvin hiljaa kuihtuessa. Ehkä nuoriso katselee puhelimiaan yöllä - vanhemmat tuskin?

## Robotit ja tekoäly

Cloudflaren strategiajohtaja kommentoi hiljan [Ylen uutisessa](https://yle.fi/a/74-20263226) että tekoälyagentit valtasivat internetin. Yli puolet liikenteestä on jo koneiden välistä. Omalla sivustollani en ole samaa mieltä. Ei tämä tekoälyagenteista johdu - nehän ovat tuore keksintö.

Kun siirsin sivuston omaan osoitteeseen, Cloudflaren tilastoihin ilmestyi heti satoja kävijöitä, lähinnä ulkomailta, vaikka en ollut kertonut osoitetta vielä kenellekään. Selitys löytyi nopeasti: kun sivustolle myönnetään HTTPS-sertifikaatti, sen osoite kirjautuu julkisiin sertifikaattilokeihin, ja internetiä kartoittavat botit seuraavat näitä lokeja jatkuvasti. Muutamassa tunnissa paikalle ehtivät haavoittuvuusskannerit, jotka kokeilevat valmiita polkuja kuten `/wp-login.php` ja `/.env`, sekä kartoituspalvelut ja indeksoijat. Ne ajetaan halvoilta pilvipalvelimilta ympäri maailmaa, joten maa kertoo vain palvelinkeskuksen sijainnin. Kyse ei ole uudesta tekoälyagenttien aallosta vaan vanhasta bottikannasta, joka on koputellut jokaisen uuden osoitteen ovea jo vuosia. Minun sivustollani niillä ei ole mitään löydettävää, koska siinä ei ole WordPressiä eikä tietokantaa, ja kuvien lataus on kirjautumisen takana. Niiden käynnit ovat silti hyvä muistutus siitä, ettei mikään internetissä pysy piilossa, vaikka osoitetta ei mainostaisi missään.

Kortin 4 000 riviä koodia on karkea pyöristys: tarkka luku oli 3 998. Elokuun ensimmäisessä versiossa rivejä oli vajaat 1 500. Suurin yksittäinen tiedosto ei ole kuvagalleria vaan ulkoasu, sillä värit, fontit ja asettelu vievät 1 115 riviä. Itse galleria, joka hakee kuvat ja näyttää ne, mahtuu 560 riviin. Runsaat 800 riviä tekee työtä, jota kävijä ei koskaan näe: ne tarkistavat ylläpitäjän kirjautumisen, valvovat kuvien latausta ja rakentavat jakolinkkien esikatselut. Niistä puolet on tuplana, koska sivusto muutti joulukuussa Netlifystä Cloudflareen ja vanha koodi jäi muuttolaatikoihin odottamaan siivousta.

## Mistä tulitte

Arvaukseni on että suorat linkit tulevat erilaisiin vanhempien ja urheilijoiden Whatsapp-ryhmiin jaetuista linkeistä - se on tehokas tapa tavoittaa kohderyhmä. Insta ja Face ovat omia markkinointikeinojani, niissä julkaisen linkkejä kun kuvat ovat sivustolla.

## Lentopallo

## Kulissien takana

Otoksia on ihan jäätävä määrä vaikkei julkaisu/otos-suhde ihan hakoteillä olekaan. Ammattilainen pääsee varmaan parempaan tulokseen. Tuollainen räpsymäärä kuluttaa kameroita nopsaan - veikkaan että kamerarunkojeni sulkimet kestävät joitain satoja tuhansia räpsyjä.

Kuvankäsittelyssä en tee ihmeitä. Ensin poistan turhat otokset, sitten teen valkotasapainon tarkastuksen, koska eri hallien valot aiheuttavat hiukan erilaista harmia. Sitten rajaan lopulliset otokset ja teen ehkä pientä hienosäätöä - käytän ihan MacBookin Kuvat-sovelluksen säätöjä. Muitakin olen testannut mutten ole katsonut olevan syytä vaihtaa. Suuresta ISO-arvosta johtuvaa rakeisuutta voisi ehkä jatkossa harjoitella korjaamaan...

## Kiitos

Vuosi 2027 tosiaan - tässä ollaan kahden vaiheilla. Jatkaako nykyisellä linjalla vai rakentaako tästä isompaakin harrastusta eläkepäivien varalle :D

Kehitettävää voi kyllä keksiä aina - tämä Tarinat-osio sivustolla on nyt ensimmäinen uudistus!
