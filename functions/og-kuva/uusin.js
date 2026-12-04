import { handleLatestCover } from "../_lib/jaa.js";

// GET /og-kuva/uusin  -> tuoreimman ottelun kansikuva (ks. _lib/jaa.js)
export const onRequestGet = handleLatestCover;
