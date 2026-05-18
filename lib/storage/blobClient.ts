import { getStore } from "@netlify/blobs";

const STORE_NAME = "lifehub-users";

/** Store de Blobs con contexto automático o credenciales explícitas (PAT). */
export function getBlobStore() {
  if (
    process.env.NETLIFY_BLOBS_CONTEXT ||
    (globalThis as { netlifyBlobsContext?: string }).netlifyBlobsContext
  ) {
    return getStore(STORE_NAME);
  }

  const siteID = process.env.NETLIFY_SITE_ID ?? process.env.SITE_ID;
  const token =
    process.env.NETLIFY_BLOB_READ_WRITE_TOKEN ?? process.env.NETLIFY_AUTH_TOKEN;

  if (siteID && token) {
    return getStore({ name: STORE_NAME, siteID, token });
  }

  return getStore(STORE_NAME);
}
