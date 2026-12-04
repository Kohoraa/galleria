// Jakolinkit ja linkkien esikatselukortit (Open Graph).
//
// WhatsApp, Facebook, Messenger ym. eivät suorita JavaScriptiä, joten
// ottelukohtaiset tiedot (otsikko, kuvaus, kansikuva) pitää antaa niille
// valmiina HTML:nä. Tämä moduuli tekee sen:
//
//   /ottelu/<tag>       -> pieni HTML-sivu, jossa ottelun og:-tagit.
//                          Ihminen ohjataan heti varsinaiseen galleriaan
//                          (ottelut.html#ottelu-<tag>), botti lukee tagit.
//   /og-kuva/uusin      -> uudelleenohjaus tuoreimman ottelun kansikuvaan
//                          (etusivun ja Ottelut-sivun kiinteä og:image).
//
// Reitit: functions/ottelu/[[path]].js ja functions/og-kuva/uusin.js.
// games.json niputetaan funktioon buildin yhteydessä, joten uusi ottelu
// näkyy täällä samalla julkaisulla kuin muuallakin sivustolla.

import games from "../../games.json";
import { SECURITY_HEADERS, redirect } from "./http.js";

// Vesileiman teksti kortin kuvassa (sama kuin galleriassa).
const WATERMARK = "galleria.kohoraa.fi";

// Linkkien esikatselua hakevat botit. Applen Viestit esiintyy nimellä
// facebookexternalhit, Signal ja moni muu samoin, joten lista kattaa ne.
const PREVIEW_BOTS =
  /facebookexternalhit|facebot|whatsapp|twitterbot|telegrambot|slackbot|slack-imgproxy|discordbot|linkedinbot|skypeuripreview|teams|applebot|googlebot|bingbot|pinterest|redditbot|embedly|iframely|outbrain|vkshare|w3c_validator|signal|mastodon|bluesky|cardyb/i;

// 1200x630 on Facebookin/WhatsAppin suosittelema kortin kuvakoko.
// Sama vesileima kuin galleriassa, hieman pienempänä.
const OG_TRANSFORM =
  `w_1200,h_630,c_fill,g_auto,q_auto,f_jpg/l_text:Arial_30:${WATERMARK},co_white,o_80,g_south_east,x_20,y_20`;

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(iso) {
  const [y, m, d] = String(iso || "").split("-");
  return y && m && d ? `${Number(d)}.${Number(m)}.${y}` : "";
}

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

function shorten(text, max) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : max) + "…";
}

function imageUrl(cloud, publicId, format) {
  return `https://res.cloudinary.com/${cloud}/image/upload/${OG_TRANSFORM}/${publicId}.${format || "jpg"}`;
}

// Kansikuva: tallennettu kansikuva, tai vanhemmille otteluille sama
// varajärjestely kuin galleriassa (Cloudinaryn listan ensimmäinen kuva).
async function coverFor(game, cloud, site) {
  if (game.kansikuva && game.kansikuva.public_id) {
    return imageUrl(cloud, game.kansikuva.public_id, game.kansikuva.format);
  }
  try {
    const res = await fetch(
      `https://res.cloudinary.com/${cloud}/image/list/${encodeURIComponent(game.tag)}.json`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (res.ok) {
      const data = await res.json();
      const first = (data.resources || [])[0];
      if (first) return imageUrl(cloud, first.public_id, first.format);
    }
  } catch (e) {
    // ei kuvaa -> käytetään logoa
  }
  return `${site}/assets/logo.png`;
}

function latestGame() {
  return [...games].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
}

function sharePage(game, image, site) {
  const shareUrl = `${site}/ottelu/${encodeURIComponent(game.tag)}`;
  const target = `/ottelut.html#ottelu-${encodeURIComponent(game.tag)}`;
  const title = `${game.title || "Ottelu"} · ${formatDate(game.date)}`;
  const place = [capitalize(game.laji), game.venue].filter(Boolean).join(", ");
  const description = shorten([place, game.raportti].filter(Boolean).join(". "), 180);

  return `<!DOCTYPE html>
<html lang="fi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)} — Kohoraa</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${esc(shareUrl)}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Kohoraa" />
<meta property="og:locale" content="fi_FI" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${esc(shareUrl)}" />
<meta property="og:image" content="${esc(image)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(game.title || "Ottelukuva")}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="robots" content="noindex, follow" />
<meta name="theme-color" content="#121212" />
</head>
<body style="background:#121212;color:#e8eef5;font-family:sans-serif;padding:2rem">
<p><a href="${esc(target)}" style="color:#f5c518">Siirry ottelun kuviin: ${esc(game.title || "Ottelu")}</a></p>
</body>
</html>`;
}

// Sivuston osoite päätellään pyynnöstä, joten sama koodi toimii
// sekä galleria.kohoraa.fi:ssä että pages.dev-esikatseluissa.
function siteOf(request) {
  return new URL(request.url).origin;
}

function cloudOf(env) {
  return env.CLOUDINARY_CLOUD_NAME || "cnqsmdm5";
}

// /og-kuva/uusin
export async function handleLatestCover({ request, env }) {
  const site = siteOf(request);
  const game = latestGame();
  const location = game ? await coverFor(game, cloudOf(env), site) : `${site}/assets/logo.png`;
  return redirect(location, { "Cache-Control": "public, max-age=600" });
}

// /ottelu/<tag>
export async function handleShare({ request, env }) {
  const site = siteOf(request);
  const path = new URL(request.url).pathname.replace(/\/+$/, "");
  const tag = decodeURIComponent(path.split("/").pop() || "");
  const game = games.find((g) => g.tag === tag);

  if (!game) {
    return redirect("/ottelut.html");
  }

  // Ihmiset ohjataan suoraan galleriaan palvelimen päässä. Kortti näytetään
  // vain esikatselua hakeville boteille. Tämä on tärkeää, koska osa niistä
  // (esim. Applen Viestit) ajaa JavaScriptin ja seuraisi muuten
  // uudelleenohjausta Ottelut-sivulle, jolloin ottelun oma kortti jäisi pois.
  const ua = request.headers.get("user-agent") || "";
  if (!PREVIEW_BOTS.test(ua)) {
    return redirect(`/ottelut.html#ottelu-${encodeURIComponent(game.tag)}`, {
      "Cache-Control": "no-store",
      Vary: "User-Agent"
    });
  }

  const image = await coverFor(game, cloudOf(env), site);
  return new Response(sharePage(game, image, site), {
    status: 200,
    headers: {
      ...SECURITY_HEADERS,
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      Vary: "User-Agent"
    }
  });
}
