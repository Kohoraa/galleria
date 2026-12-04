// Cloudinaryn allekirjoitus (SHA-1).
// Cloudflare-versio: Noden crypto-moduulin tilalla on Web Crypto API,
// joka on asynkroninen -> kutsu aina muodossa: await signParams(...)

export async function signParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  const data = new TextEncoder().encode(sorted + apiSecret);
  const hash = await crypto.subtle.digest("SHA-1", data);
  return [...new Uint8Array(hash)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
