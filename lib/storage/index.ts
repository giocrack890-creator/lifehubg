import { fileStorage } from "./fileStorage";
import { netlifyBlobStorage } from "./netlifyBlobStorage";

/** Local: carpeta `data/`. En Netlify: Blobs (sin configurar nada extra). */
export const storage =
  process.env.NETLIFY === "true" || process.env.NETLIFY_DEV === "true"
    ? netlifyBlobStorage
    : fileStorage;
