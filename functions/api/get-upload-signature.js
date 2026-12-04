import { verifyGoogleToken } from "../_lib/verifyGoogle.js";
import { signParams } from "../_lib/cloudinarySign.js";
import { json } from "../_lib/http.js";

// POST /api/get-upload-signature
export async function onRequestPost({ request, env }) {
  try {
    const { idToken, tag } = await request.json().catch(() => ({}));
    if (!tag) {
      return json({ error: "tag puuttuu" }, 400);
    }

    await verifyGoogleToken(idToken, env);

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = await signParams({ tags: tag, timestamp }, env.CLOUDINARY_API_SECRET);

    return json({
      timestamp,
      signature,
      apiKey: env.CLOUDINARY_API_KEY,
      cloudName: env.CLOUDINARY_CLOUD_NAME
    });
  } catch (err) {
    return json({ error: err.message || "Ei oikeuksia" }, 403);
  }
}
