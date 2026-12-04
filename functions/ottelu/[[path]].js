import { handleShare } from "../_lib/jaa.js";

// GET /ottelu/<tag>  -> ottelukohtainen jakolinkki (ks. _lib/jaa.js)
export const onRequestGet = handleShare;
