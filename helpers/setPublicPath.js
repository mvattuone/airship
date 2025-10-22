export const PUBLIC_PATH_KEY = "__airshipPublicPath__";

export function setPublicPath(url) {
  globalThis[PUBLIC_PATH_KEY] = url;
}
