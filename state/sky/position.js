import { getCSSNumber } from "../../helpers/index.js";

const app = document.querySelector("#app");

let skyPositionX = app ? getCSSNumber(app, "--skyPositionX") : 0;

export function getSkyPositionX() {
  return skyPositionX;
}

export function setSkyPositionX(updater) {
  skyPositionX = updater(skyPositionX);
  return skyPositionX;
}
