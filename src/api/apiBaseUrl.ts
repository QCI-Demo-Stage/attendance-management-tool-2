export function getApiBaseUrl(): string {
  if (typeof __AMT2_API_BASE_URL_OVERRIDE__ === "string") {
    return __AMT2_API_BASE_URL_OVERRIDE__.replace(/\/$/, "");
  }

  // Replaced at build time by Vite `define` in `vite.config.ts`.
  return readBundledApiBaseUrl();
}

function readBundledApiBaseUrl(): string {
  return __API_BASE_URL__;
}
