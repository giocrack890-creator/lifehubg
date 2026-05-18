/** true en deploy de Netlify (SITE_ID existe en runtime, no solo en build). */
export function isNetlifyRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY_SITE_ID ||
      process.env.SITE_ID ||
      process.env.NETLIFY === "true" ||
      process.env.NETLIFY_DEV === "true"
  );
}
