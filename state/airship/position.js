import { getCSSNumber } from "../../helpers/index.js";

const app = document.querySelector("#app");

let airshipPosition = {
  x: app ? getCSSNumber(app, "--bgX") : 0,
  y: app ? getCSSNumber(app, "--bgY") : 0,
}

export function getAirshipPosition() {
  return airshipPosition;
}

export function setAirshipPosition(updater) {
  airshipPosition = updater(airshipPosition);
  return airshipPosition;
}
