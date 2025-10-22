import { getCSSNumber } from "../../helpers/index.js";

const app = document.querySelector("#app");

let perspective = app
  ? getCSSNumber(app, "--universePerspective")
  : 0;

export function getUniversePerspective() {
  return perspective;
}

export function setUniversePerspective(newPerspective) {
  perspective = newPerspective;
}
