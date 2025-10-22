import { getAirshipPosition } from "../state/airship/position.js";
import { getAirshipDirection } from "../state/airship/direction.js";

export function updateWorld() {
  const airshipPosition = getAirshipPosition();
  const airshipDirection = getAirshipDirection();

  const app = document.querySelector("#app");
  if (!app) {
    return;
  }

  app.style.setProperty("--bgX", `${-airshipPosition.x}px`);
  app.style.setProperty("--bgY", `${-airshipPosition.y}px`);
  app.style.setProperty("--worldRotateZ", `${airshipDirection}deg`);
}
