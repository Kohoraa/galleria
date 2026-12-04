import { verifyGoogleToken } from "../_lib/verifyGoogle.js";
import { json, base64ToText, textToBase64 } from "../_lib/http.js";

// POST /api/add-game
// Lisää ottelun games.json-tiedostoon GitHubissa. Commit käynnistää
// uuden julkaisun, jolloin ottelu näkyy sivustolla ja jakolinkeissä.
export async function onRequestPost({ request, env }) {
  try {
    const { idToken, entry } = await request.json().catch(() => ({}));
    if (!entry || !entry.tag) {
      return json({ error: "entry puuttuu" }, 400);
    }

    await verifyGoogleToken(idToken, env);

    const owner = env.GITHUB_OWNER;
    const repo = env.GITHUB_REPO;
    const branch = env.GITHUB_BRANCH || "main";
    const path = env.GITHUB_FILE_PATH || "games.json";
    const ghHeaders = {
      Authorization: `token ${env.GITHUB_TOKEN}`,
      "User-Agent": "ottelukuvat-app",
      Accept: "application/vnd.github+json"
    };

    const getRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${branch}`,
      { headers: ghHeaders }
    );
    if (!getRes.ok) {
      throw new Error("games.json ei löytynyt repositorystä");
    }
    const fileData = await getRes.json();
    const currentContent = JSON.parse(base64ToText(fileData.content));

    // Jos sama ottelu (sama tag) on jo listalla, ei lisätä uutta riviä.
    // Uudet kuvat samalla tagilla liittyvät automaattisesti samaan
    // otteluun Cloudinaryn puolella — mitään ei tarvitse kirjoittaa uudelleen.
    if (currentContent.some((g) => g.tag === entry.tag)) {
      return json({ ok: true, duplicate: true });
    }

    currentContent.push(entry);

    const putRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
      {
        method: "PUT",
        headers: { ...ghHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Lisää ottelu: ${entry.date} - ${entry.title}`,
          content: textToBase64(JSON.stringify(currentContent, null, 2) + "\n"),
          sha: fileData.sha,
          branch
        })
      }
    );

    if (!putRes.ok) {
      const errText = await putRes.text();
      throw new Error("GitHub-päivitys epäonnistui: " + errText);
    }

    return json({ ok: true, duplicate: false });
  } catch (err) {
    console.error(err);
    return json({ error: err.message || "Ei oikeuksia" }, 403);
  }
}
