// Nämä kaksi arvoa ovat julkisia (eivät ole salaisuuksia):
// - cloudName tarvitaan kuvien näyttämiseen galleriassa
// - Google client_id on tarkoitettu näkymään selaimessa, se ei yksin päästä ketään sisään

const CLOUDINARY_CONFIG = {
  cloudName: "cnqsmdm5"
};

// client_id luodaan Google Cloud Consolessa: APIs & Services -> Credentials
// -> Create Credentials -> OAuth client ID -> Web application
// Authorized JavaScript origins: https://galleria.kohoraa.fi (ja testausta varten pages.dev-osoite)
const GOOGLE_CONFIG = {
  clientId: "874779800458-971q6i0t01d0627q4gs9g85a6t5flfdu.apps.googleusercontent.com"
};

// Yhteydenottolomakkeen viestit lähetetään Web3Formsin kautta sähköpostiin.
// Access key luodaan osoitteessa web3forms.com (syötä sähköpostiosoite, johon
// viestit halutaan). Avain on tarkoitettu julkiseksi, se ei ole salaisuus.
const WEB3FORMS_CONFIG = {
  accessKey: "f41c8ca2-4c96-4a78-b5ba-78e74834aaf2"
};

// Vapaaehtoinen tuki joukkueelle (ei pakollinen, mainitaan hillitysti)
const MOBILEPAY_CONFIG = {
  teamName: "Fortuna U18",
  recipientName: "Fortuna ry",
  code: "1502AQ"
};

// Sallitut sähköpostit ja Cloudinary/GitHub-salaisuudet asetetaan
// Cloudflaressa ympäristömuuttujina (Pages-projekti -> Settings -> Variables and Secrets),
// EI tähän tiedostoon — ks. README.
