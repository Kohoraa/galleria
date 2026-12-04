import { verifyGoogleToken } from "../_lib/verifyGoogle.js";
import { json } from "../_lib/http.js";

// POST /api/get-download-link
// Pyytää Cloudinarylta valmiin zip-paketin kaikista tietyn tagin kuvista.
// Cloudinary generoi ja isännöi zipin itse, palauttaa siihen suoran linkin.
export async function onRequestPost({ request, env }) {
  try {
    const { idToken, tag } = await request.json().catch(() => ({}));
    if (!tag) {
      return json({ error: "tag puuttuu" }, 400);
    }

    await verifyGoogleToken(idToken, env);

    const auth = btoa(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/generate_archive`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          tags: [tag],
          target_format: "zip",
          mode: "create"
        })
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error("Cloudinary-zip epäonnistui: " + errText);
    }

    const data = await res.json();
    return json({ url: data.secure_url, fileCount: data.file_count || null });
  } catch (err) {
    console.error(err);
    return json({ error: err.message || "Ei oikeuksia" }, 403);
  }
}
