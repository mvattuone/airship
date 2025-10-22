import { getCSSNumber } from "../../helpers/index.js";

const app = document.querySelector("#app");

let depth = app ? getCSSNumber(app, "--airshipTranslateZ") : 0;

export function getAirshipDepth() {
  return depth;
}

export function setAirshipDepth(newDepth) {
  depth = newDepth;
}
