/// <reference types="vite/client" />

/** Hash curto do commit, injetado pelo Vite no build. */
declare const __APP_REV__: string;

declare module '*.glsl?raw' {
  const source: string;
  export default source;
}
