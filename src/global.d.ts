export {};

declare global {
  /**
   * Jest can set this to control API base resolution without bundler defines.
   */
  // eslint-disable-next-line no-var
  var __AMT2_API_BASE_URL_OVERRIDE__: string | undefined;

  /**
   * Injected by Vite (`vite.config.ts` `define`) for production builds.
   */
  // eslint-disable-next-line no-var
  var __API_BASE_URL__: string;
}
