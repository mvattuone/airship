import { getCSSNumber } from "../../helpers/index.js";

const app = document.querySelector("#app");

let altitude = app ? getCSSNumber(app, "--airshipAltitude") : 0;

export function getAirshipAltitude() {
  return altitude;
}

export function setAirshipAltitude(newAltitude) {
  altitude = newAltitude;
}
