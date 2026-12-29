/// <reference types="vite/client" />

declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.jpeg' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}

declare module '*.webp' {
  const src: string;
  export default src;
}

declare const __APP_LAST_UPDATE__: string;
declare const __APP_VERSION_YEAR__: string;
declare const __APP_VERSION__: string;

declare module 'virtual:system-build-info' {
  export const LAST_UPDATE_FORMATTED: string;
  export const LAST_UPDATE_ISO: string;
  export const BUILD_YEAR: string;
  export const APP_VERSION: string;
}
