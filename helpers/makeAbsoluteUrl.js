import { PUBLIC_PATH_KEY } from "./setPublicPath.js";

export function makeAbsoluteUrl(path) {
  return new URL(path, globalThis[PUBLIC_PATH_KEY]).href;
}
