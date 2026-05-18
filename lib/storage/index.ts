import { fileStorage } from "./fileStorage";
import { isNetlifyRuntime } from "./netlifyEnv";
import { netlifyBlobStorage } from "./netlifyBlobStorage";

/** Local: carpeta `data/`. En Netlify: Blobs (NETLIFY_SITE_ID en runtime). */
export const storage = isNetlifyRuntime() ? netlifyBlobStorage : fileStorage;
