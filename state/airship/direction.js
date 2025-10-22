import { getCSSNumber } from "../../helpers/index.js";

const app = document.querySelector("#app");

let direction = app ? getCSSNumber(app, "--worldRotateZ") : 0;

export function getAirshipDirection() {
  return direction;
}

export function setAirshipDirection(newDirection) {
  direction = newDirection; 
}
