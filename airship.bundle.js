var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// helpers/degToRad.js
function degToRad(deg) {
  return deg * Math.PI / 180;
}
var init_degToRad = __esm({
  "helpers/degToRad.js"() {
  }
});

// state/pressedKeys.js
function getPressedKeys() {
  return pressedKeys;
}
function setPressedKeys(updater) {
  const next = typeof updater === "function" ? updater({ ...pressedKeys }) : updater;
  if (!next || typeof next !== "object") {
    return pressedKeys;
  }
  pressedKeys = {
    Space: Boolean(next.Space),
    ArrowUp: Boolean(next.ArrowUp),
    ArrowDown: Boolean(next.ArrowDown),
    ArrowLeft: Boolean(next.ArrowLeft),
    ArrowRight: Boolean(next.ArrowRight)
  };
  return pressedKeys;
}
var initialPressedKeys, pressedKeys;
var init_pressedKeys = __esm({
  "state/pressedKeys.js"() {
    initialPressedKeys = {
      Space: false,
      ArrowUp: false,
      ArrowDown: false,
      ArrowLeft: false,
      ArrowRight: false
    };
    pressedKeys = { ...initialPressedKeys };
  }
});

// constants.js
var MAP_WIDTH, MAP_HEIGHT, SPRITE_SIZE, FRAME_COUNT, FRAME_RATE, MIN_ALTITUDE, MAX_ALTITUDE, MIN_ALTITUDE_PERSPECTIVE_ORIGIN_Y, MAX_ALTITUDE_PERSPECTIVE_ORIGIN_Y, AIRSHIP_SPEED_PER_SECOND, ALTITUDE_UNITS_PER_SECOND, SPIN_DEGREES_PER_SECOND, SKY_WRAP_WIDTH, DEMO_ACTIVE_ON_LOAD, INITIAL_DEBUG_MODE;
var init_constants = __esm({
  "constants.js"() {
    MAP_WIDTH = 4096;
    MAP_HEIGHT = 4096;
    SPRITE_SIZE = 72;
    FRAME_COUNT = 2;
    FRAME_RATE = 60;
    MIN_ALTITUDE = 0;
    MAX_ALTITUDE = 100;
    MIN_ALTITUDE_PERSPECTIVE_ORIGIN_Y = 50;
    MAX_ALTITUDE_PERSPECTIVE_ORIGIN_Y = 0;
    AIRSHIP_SPEED_PER_SECOND = 800;
    ALTITUDE_UNITS_PER_SECOND = 60;
    SPIN_DEGREES_PER_SECOND = 60;
    SKY_WRAP_WIDTH = 768;
    DEMO_ACTIVE_ON_LOAD = true;
    INITIAL_DEBUG_MODE = false;
  }
});

// state/demoRunning.js
function getDemoRunning() {
  return demoRunning;
}
function setDemoRunning(updater) {
  demoRunning = typeof updater === "function" ? updater(demoRunning) : updater;
}
var demoRunning;
var init_demoRunning = __esm({
  "state/demoRunning.js"() {
    init_constants();
    demoRunning = DEMO_ACTIVE_ON_LOAD;
  }
});

// helpers/toggleDemoScheduler.js
function setDemoButtonResolver(resolver) {
  if (typeof resolver === "function") {
    resolveDemoButton = resolver;
  } else {
    resolveDemoButton = () => document.querySelector("#demo");
  }
}
function press(keys) {
  const newPressedKeys = {};
  keys.forEach((key) => {
    newPressedKeys[key] = true;
  });
  setPressedKeys((pressedKeys2) => ({ ...pressedKeys2, ...newPressedKeys }));
}
function release(keys) {
  const newPressedKeys = {};
  keys.forEach((key) => {
    newPressedKeys[key] = false;
  });
  setPressedKeys((pressedKeys2) => ({ ...pressedKeys2, ...newPressedKeys }));
}
function releaseAll() {
  setPressedKeys(() => initialPressedKeys);
}
function pickPatternName() {
  const d = randInt(0, 9);
  if (d === 1) return "STRAIGHT";
  if (d === 2) return "STRAIGHT_UP";
  if (d === 3) return "STRAIGHT_DOWN";
  if (d === 4) return "BANK_R";
  if (d === 5) return "BANK_L";
  if (d === 6) return "ASCEND";
  if (d === 7) return "DESCEND";
  if (d === 8) return "ORBIT_R";
  if (d === 9) return "ORBIT_L";
  return "STRAIGHT";
}
async function maybeSleep(msMin = 200, msMax = 600) {
  if (Math.random() < SLEEP_CHANCE) {
    await sleep(randInt(msMin, msMax));
  }
}
async function runOnePattern() {
  const name = pickPatternName();
  const p = PATTERNS[name];
  press(p.keys);
  await sleep(randInt(p.hold[0], p.hold[1]));
  release(p.keys);
  await maybeSleep(0, 500);
}
function stopDemoScheduler() {
  setDemoRunning(false);
  const demoButton = getDemoButton();
  if (demoButton) {
    demoButton.classList.remove("active");
  }
  releaseAll();
}
async function startDemoScheduler() {
  setDemoRunning(true);
  releaseAll();
  const demoButton = getDemoButton();
  if (demoButton) {
    demoButton.classList.add("active");
  }
  while (getDemoRunning()) await runOnePattern();
}
function toggleDemoScheduler() {
  const demoButton = getDemoButton();
  getDemoRunning() ? stopDemoScheduler() : startDemoScheduler();
  if (demoButton) {
    demoButton.setAttribute("aria-label", getDemoRunning() ? "Stop Demo" : "Start Demo");
  }
}
var sleep, randInt, resolveDemoButton, getDemoButton, PATTERNS, SLEEP_CHANCE;
var init_toggleDemoScheduler = __esm({
  "helpers/toggleDemoScheduler.js"() {
    init_pressedKeys();
    init_demoRunning();
    sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    resolveDemoButton = () => document.querySelector("#demo");
    getDemoButton = () => {
      const resolved = resolveDemoButton && resolveDemoButton();
      if (resolved && document.contains(resolved)) {
        return resolved;
      }
      const fallback = document.querySelector("#demo");
      return fallback && document.contains(fallback) ? fallback : null;
    };
    PATTERNS = {
      STRAIGHT: { keys: ["Space"], hold: [800, 2e3] },
      STRAIGHT_UP: { keys: ["Space", "ArrowDown"], hold: [800, 2e3] },
      STRAIGHT_DOWN: { keys: ["Space", "ArrowUp"], hold: [800, 2e3] },
      BANK_R: { keys: ["Space", "ArrowUp", "ArrowRight"], hold: [600, 1400] },
      BANK_L: { keys: ["Space", "ArrowUp", "ArrowLeft"], hold: [600, 1400] },
      ASCEND: { keys: ["ArrowDown"], hold: [300, 700] },
      DESCEND: { keys: ["ArrowUp"], hold: [200, 500] },
      ORBIT_R: { keys: ["ArrowRight"], hold: [200, 500] },
      ORBIT_L: { keys: ["ArrowLeft"], hold: [180, 320] }
    };
    SLEEP_CHANCE = 1 / 7;
  }
});

// helpers/getFrameOffset.js
function getFrameOffset(directionIndex, frame) {
  return [-frame * SPRITE_SIZE, -directionIndex * SPRITE_SIZE];
}
var init_getFrameOffset = __esm({
  "helpers/getFrameOffset.js"() {
    init_constants();
  }
});

// helpers/toggleDebugMode.js
function initFpsMeter() {
  if (fpsMeter) {
    return;
  }
  const el = document.createElement("div");
  el.id = "fps-meter";
  Object.assign(el.style, {
    position: "fixed",
    top: "12px",
    right: "16px",
    padding: "4px 8px",
    fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontSize: "12px",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    background: "rgba(0, 0, 0, 0.6)",
    color: "#9be7ff",
    borderRadius: "4px",
    pointerEvents: "none",
    zIndex: "1000"
  });
  el.textContent = "-- fps";
  document.body.appendChild(el);
  fpsMeter = el;
  applyDebugMode();
}
function updateFpsMeter(timestamp) {
  if (!fpsMeter || !debugMode) {
    return;
  }
  if (fpsSampleTimestamp === null) {
    fpsSampleTimestamp = timestamp;
    framesSinceLastFpsSample = 0;
    return;
  }
  framesSinceLastFpsSample += 1;
  const elapsed = timestamp - fpsSampleTimestamp;
  if (elapsed >= 500) {
    const fps = Math.round(framesSinceLastFpsSample / elapsed * 1e3);
    fpsMeter.textContent = `${fps} fps`;
    fpsSampleTimestamp = timestamp;
    framesSinceLastFpsSample = 0;
  }
}
function resetFpsMeter() {
  fpsSampleTimestamp = null;
  framesSinceLastFpsSample = 0;
  if (fpsMeter) {
    fpsMeter.textContent = "-- fps";
  }
}
function applyDebugMode() {
  const app7 = document.querySelector("#app");
  if (!app7) {
    return;
  }
  if (debugMode) {
    app7.classList.add("debug-mode");
  } else {
    app7.classList.remove("debug-mode");
  }
  if (fpsMeter) {
    fpsMeter.style.display = debugMode ? "block" : "none";
  }
}
function toggleDebugMode() {
  debugMode = !debugMode;
  if (debugMode) {
    initFpsMeter();
  } else {
    resetFpsMeter();
  }
  applyDebugMode();
}
var fpsMeter, framesSinceLastFpsSample, fpsSampleTimestamp, debugMode;
var init_toggleDebugMode = __esm({
  "helpers/toggleDebugMode.js"() {
    init_constants();
    fpsMeter = null;
    framesSinceLastFpsSample = 0;
    fpsSampleTimestamp = null;
    debugMode = INITIAL_DEBUG_MODE;
  }
});

// state/paused.js
function getPaused() {
  return paused;
}
function setPaused(updater) {
  paused = typeof updater === "function" ? updater(paused) : updater;
}
var paused;
var init_paused = __esm({
  "state/paused.js"() {
    paused = false;
  }
});

// helpers/controlListeners.js
function keydownHandler(e) {
  if ((e.ctrlKey || e.metaKey) && e.code === "KeyD" && !e.repeat) {
    e.preventDefault();
    toggleDebugMode();
    return;
  }
  if (e.code === "KeyP" && !e.repeat) {
    setPaused(!getPaused());
    return;
  }
  if (e.code === "Tab" && !e.repeat) {
    toggleDemoScheduler();
    return;
  }
  setPressedKeys((pressedKeys2) => ({ ...pressedKeys2, [e.code]: true }));
}
function keyupHandler(e) {
  setPressedKeys((pressedKeys2) => ({ ...pressedKeys2, [e.code]: false }));
}
function addControlListeners() {
  window.addEventListener("keydown", keydownHandler);
  window.addEventListener("keyup", keyupHandler);
  const hasTouchSupport = "ontouchstart" in window || window.navigator && window.navigator.maxTouchPoints > 0;
  if (!hasTouchSupport) {
    return;
  }
  window.addEventListener("touchstart", handleTouchStart, { passive: false });
  window.addEventListener("touchmove", handleTouchMove, { passive: false });
  window.addEventListener("touchend", handleTouchEnd, { passive: false });
  window.addEventListener("touchcancel", handleTouchEnd, { passive: false });
}
function removeControlListeners() {
  window.removeEventListener("keydown", keydownHandler);
  window.removeEventListener("keyup", keyupHandler);
  window.removeEventListener("touchstart", handleTouchStart);
  window.removeEventListener("touchmove", handleTouchMove);
  window.removeEventListener("touchend", handleTouchEnd);
  window.removeEventListener("touchcancel", handleTouchEnd);
}
var joystickActive, originX, originY, TOUCH_DRIFT_THRESHOLD, updateFromTouch, beginTouch, moveTouch, endTouch, handleTouchStart, handleTouchMove, handleTouchEnd;
var init_controlListeners = __esm({
  "helpers/controlListeners.js"() {
    init_pressedKeys();
    init_toggleDemoScheduler();
    init_toggleDebugMode();
    init_paused();
    joystickActive = false;
    originX = 0;
    originY = 0;
    TOUCH_DRIFT_THRESHOLD = 30;
    updateFromTouch = (deltaX, deltaY) => {
      setPressedKeys((prev) => ({
        ...prev,
        Space: true,
        ArrowLeft: deltaX < -TOUCH_DRIFT_THRESHOLD,
        ArrowRight: deltaX > TOUCH_DRIFT_THRESHOLD,
        ArrowUp: deltaY < -TOUCH_DRIFT_THRESHOLD,
        ArrowDown: deltaY > TOUCH_DRIFT_THRESHOLD
      }));
    };
    beginTouch = (x, y) => {
      joystickActive = true;
      originX = x;
      originY = y;
      updateFromTouch(0, 0);
    };
    moveTouch = (x, y) => {
      if (!joystickActive) {
        return;
      }
      const deltaX = x - originX;
      const deltaY = y - originY;
      updateFromTouch(deltaX, deltaY);
    };
    endTouch = () => {
      if (!joystickActive) {
        return;
      }
      joystickActive = false;
      setPressedKeys((prev) => ({
        ...prev,
        Space: false,
        ArrowLeft: false,
        ArrowRight: false,
        ArrowUp: false,
        ArrowDown: false
      }));
    };
    handleTouchStart = (event) => {
      if (joystickActive) {
        return;
      }
      const touch = event.changedTouches && event.changedTouches[0];
      if (!touch) {
        return;
      }
      if (event.target && event.target.closest && event.target.closest("button, a")) {
        return;
      }
      beginTouch(touch.clientX, touch.clientY);
      event.preventDefault();
    };
    handleTouchMove = (event) => {
      if (!joystickActive) {
        return;
      }
      const touch = event.changedTouches && event.changedTouches[0];
      if (!touch) {
        return;
      }
      moveTouch(touch.clientX, touch.clientY);
      event.preventDefault();
    };
    handleTouchEnd = (event) => {
      if (!joystickActive) {
        return;
      }
      endTouch();
      event.preventDefault();
    };
  }
});

// helpers/lerp.js
function lerp(minX, maxX, t) {
  return minX + t * (maxX - minX);
}
var init_lerp = __esm({
  "helpers/lerp.js"() {
  }
});

// helpers/togglePause.js
function togglePause() {
  const pauseButton = document.querySelector("#pause");
  setPaused((paused2) => !paused2);
  pauseButton.classList.toggle("paused", getPaused());
  pauseButton.setAttribute("aria-label", getPaused() ? "Play" : "Pause");
}
var init_togglePause = __esm({
  "helpers/togglePause.js"() {
    init_paused();
  }
});

// helpers/wrap.js
function wrap(value, max) {
  return (value % max + max) % max;
}
var init_wrap = __esm({
  "helpers/wrap.js"() {
  }
});

// helpers/unlerp.js
function unlerp(minX, maxX, x) {
  return (x - minX) / (maxX - minX);
}
var init_unlerp = __esm({
  "helpers/unlerp.js"() {
  }
});

// helpers/clamp.js
function clamp(x, min, max) {
  return Math.min(max, Math.max(x, min));
}
var init_clamp = __esm({
  "helpers/clamp.js"() {
  }
});

// helpers/getCSSNumber.js
function getCSSNumber(el, name) {
  return parseFloat(getComputedStyle(el).getPropertyValue(name));
}
var init_getCSSNumber = __esm({
  "helpers/getCSSNumber.js"() {
  }
});

// helpers/getMovementSpriteRow.js
function hasAny(classList, classNames) {
  for (const className of classNames) {
    if (classList.contains(className)) {
      return true;
    }
  }
  return false;
}
function getMovementSpriteRow() {
  const sky = document.querySelector(".sky");
  const { classList } = sky;
  const right = hasAny(classList, ROTATE_LEFT_CLASSES);
  const left = hasAny(classList, ROTATE_RIGHT_CLASSES);
  const up = hasAny(classList, SLIDE_UP_CLASSES);
  const down = hasAny(classList, SLIDE_DOWN_CLASSES);
  if (up && left) return 7;
  if (up && right) return 8;
  if (down && left) return 4;
  if (down && right) return 5;
  if (up) return 6;
  if (down) return 3;
  if (left) return 1;
  if (right) return 2;
  return 0;
}
var ROTATE_LEFT_CLASSES, ROTATE_RIGHT_CLASSES, SLIDE_UP_CLASSES, SLIDE_DOWN_CLASSES;
var init_getMovementSpriteRow = __esm({
  "helpers/getMovementSpriteRow.js"() {
    ROTATE_LEFT_CLASSES = ["rotate-left-enter", "rotate-left-exit"];
    ROTATE_RIGHT_CLASSES = ["rotate-right-enter", "rotate-right-exit"];
    SLIDE_UP_CLASSES = ["slide-up-enter", "slide-up-exit"];
    SLIDE_DOWN_CLASSES = ["slide-down-enter", "slide-down-exit"];
  }
});

// helpers/index.js
var init_helpers = __esm({
  "helpers/index.js"() {
    init_degToRad();
    init_toggleDemoScheduler();
    init_getFrameOffset();
    init_controlListeners();
    init_lerp();
    init_togglePause();
    init_wrap();
    init_toggleDebugMode();
    init_unlerp();
    init_clamp();
    init_getCSSNumber();
    init_getMovementSpriteRow();
  }
});

// state/airship/altitude.js
function getAirshipAltitude() {
  return altitude;
}
function setAirshipAltitude(newAltitude) {
  altitude = newAltitude;
}
var app, altitude;
var init_altitude = __esm({
  "state/airship/altitude.js"() {
    init_helpers();
    app = document.querySelector("#app");
    altitude = app ? getCSSNumber(app, "--airshipAltitude") : 0;
  }
});

// updaters/updateAirship.js
function updateAirship() {
  const airship = document.querySelector(".airship");
  if (!airship) {
    return;
  }
  const altitude2 = getAirshipAltitude();
  const timestamp = performance.now();
  const pressedKeys2 = getPressedKeys();
  const isMoving = pressedKeys2.Space;
  const frameInterval = isMoving ? 25 : 100;
  if (timestamp - lastFrameTime > frameInterval) {
    currentFrame = (currentFrame + 1) % FRAME_COUNT;
    lastFrameTime = timestamp;
  }
  const spriteRow = getMovementSpriteRow();
  const [x, y] = getFrameOffset(spriteRow, currentFrame);
  airship.style.backgroundPosition = `${x}px ${y}px`;
  const altitudeRaw = unlerp(MIN_ALTITUDE, MAX_ALTITUDE, altitude2);
  const app7 = document.querySelector("#app");
  if (!app7) {
    return;
  }
  app7.style.setProperty(
    "--airshipAltitude",
    `${altitude2}px`
  );
  app7.style.setProperty(
    "--airshipAltitudeRaw",
    `${altitudeRaw}`
  );
}
var currentFrame, lastFrameTime;
var init_updateAirship = __esm({
  "updaters/updateAirship.js"() {
    init_helpers();
    init_constants();
    init_altitude();
    init_pressedKeys();
    currentFrame = 0;
    lastFrameTime = 0;
  }
});

// updaters/updateAirshipShadow.js
function updateAirshipShadow() {
  const altitude2 = getAirshipAltitude();
  const altitudeRaw = unlerp(MIN_ALTITUDE, MAX_ALTITUDE, altitude2);
  const app7 = document.querySelector("#app");
  if (!app7) {
    return;
  }
  app7.style.setProperty(
    "--shadowScale",
    1 - altitudeRaw / 2
  );
}
var init_updateAirshipShadow = __esm({
  "updaters/updateAirshipShadow.js"() {
    init_helpers();
    init_altitude();
    init_constants();
  }
});

// state/airship/position.js
function getAirshipPosition() {
  return airshipPosition;
}
function setAirshipPosition(updater) {
  airshipPosition = updater(airshipPosition);
  return airshipPosition;
}
var app2, airshipPosition;
var init_position = __esm({
  "state/airship/position.js"() {
    init_helpers();
    app2 = document.querySelector("#app");
    airshipPosition = {
      x: app2 ? getCSSNumber(app2, "--bgX") : 0,
      y: app2 ? getCSSNumber(app2, "--bgY") : 0
    };
  }
});

// state/airship/direction.js
function getAirshipDirection() {
  return direction;
}
function setAirshipDirection(newDirection) {
  direction = newDirection;
}
var app3, direction;
var init_direction = __esm({
  "state/airship/direction.js"() {
    init_helpers();
    app3 = document.querySelector("#app");
    direction = app3 ? getCSSNumber(app3, "--worldRotateZ") : 0;
  }
});

// updaters/updateWorld.js
function updateWorld() {
  const airshipPosition2 = getAirshipPosition();
  const airshipDirection = getAirshipDirection();
  const app7 = document.querySelector("#app");
  if (!app7) {
    return;
  }
  app7.style.setProperty("--bgX", `${-airshipPosition2.x}px`);
  app7.style.setProperty("--bgY", `${-airshipPosition2.y}px`);
  app7.style.setProperty("--worldRotateZ", `${airshipDirection}deg`);
}
var init_updateWorld = __esm({
  "updaters/updateWorld.js"() {
    init_position();
    init_direction();
  }
});

// updaters/updateMiniMap.js
function getMinimapElement() {
  if (!minimapElement) {
    minimapElement = document.querySelector(".minimap");
  }
  return minimapElement;
}
function ensureWorldMetrics() {
  if (!worldElement) {
    worldElement = document.querySelector(".world");
  }
  if (!worldElement) {
    return;
  }
  const worldHeight = worldElement.offsetHeight;
  if (Number.isFinite(worldHeight) && worldHeight !== cachedWorldHeight) {
    cachedWorldHeight = worldHeight;
    worldHalfHeight = worldHeight / 2;
  }
}
function updateMiniMap() {
  const minimap = getMinimapElement();
  if (!minimap) {
    return;
  }
  ensureWorldMetrics();
  const { x, y } = getAirshipPosition();
  const worldX = wrap(x + MAP_WIDTH / 2, MAP_WIDTH);
  const worldY = wrap(y + worldHalfHeight, MAP_HEIGHT);
  const normalizedX = worldX / MAP_WIDTH;
  const normalizedY = worldY / MAP_HEIGHT;
  minimap.style.setProperty("--minimapAirshipX", `${normalizedX}`);
  minimap.style.setProperty("--minimapAirshipY", `${normalizedY}`);
}
var minimapElement, worldElement, worldHalfHeight, cachedWorldHeight;
var init_updateMiniMap = __esm({
  "updaters/updateMiniMap.js"() {
    init_constants();
    init_position();
    init_helpers();
    minimapElement = null;
    worldElement = null;
    worldHalfHeight = MAP_HEIGHT / 2;
    cachedWorldHeight = null;
  }
});

// updaters/index.js
var init_updaters = __esm({
  "updaters/index.js"() {
    init_updateAirship();
    init_updateAirshipShadow();
    init_updateWorld();
    init_updateMiniMap();
  }
});

// state/sky/skySlideState.js
function getSkySlideState() {
  return skySlideState;
}
function setSkySlideState(newSkySlideState) {
  skySlideState = newSkySlideState;
}
var skySlideState;
var init_skySlideState = __esm({
  "state/sky/skySlideState.js"() {
    skySlideState = "DEFAULT";
  }
});

// state/sky/skyRotateState.js
function getSkyRotateState() {
  return skyRotateState;
}
function setSkyRotateState(newSkyRotateState) {
  skyRotateState = newSkyRotateState;
}
var skyRotateState;
var init_skyRotateState = __esm({
  "state/sky/skyRotateState.js"() {
    skyRotateState = "DEFAULT";
  }
});

// updaters/updateUniverse.js
function updateUniverse() {
  const airshipAltitude = getAirshipAltitude();
  const t = unlerp(MIN_ALTITUDE, MAX_ALTITUDE, airshipAltitude);
  const newUniversePerspectiveOriginY = lerp(
    MIN_ALTITUDE_PERSPECTIVE_ORIGIN_Y,
    MAX_ALTITUDE_PERSPECTIVE_ORIGIN_Y,
    t
  );
  const app7 = document.querySelector("#app");
  if (!app7) {
    return;
  }
  app7.style.setProperty(
    "--universePerspectiveOriginYOffset",
    `${newUniversePerspectiveOriginY}px`
  );
}
var init_updateUniverse = __esm({
  "updaters/updateUniverse.js"() {
    init_helpers();
    init_constants();
    init_altitude();
  }
});

// state/sky/position.js
function getSkyPositionX() {
  return skyPositionX;
}
function setSkyPositionX(updater) {
  skyPositionX = updater(skyPositionX);
  return skyPositionX;
}
var app4, skyPositionX;
var init_position2 = __esm({
  "state/sky/position.js"() {
    init_helpers();
    app4 = document.querySelector("#app");
    skyPositionX = app4 ? getCSSNumber(app4, "--skyPositionX") : 0;
  }
});

// updaters/updateSky.js
function updateSky() {
  const skySlideState2 = getSkySlideState();
  const skyRotateState2 = getSkyRotateState();
  const sky = document.querySelector(".sky");
  sky.style.setProperty("--skyPositionX", `${getSkyPositionX()}px`);
  if (skySlideState2 === "DEFAULT") {
    if (sky.classList.contains("slide-down-enter")) {
      sky.classList.remove("slide-down-enter");
      sky.classList.add("slide-down-exit");
      setTimeout(() => {
        sky.classList.remove("slide-down-exit");
      }, 150);
    }
    if (sky.classList.contains("slide-up-enter")) {
      sky.classList.remove("slide-up-enter");
      sky.classList.add("slide-up-exit");
      setTimeout(() => {
        sky.classList.remove("slide-up-exit");
      }, 150);
    }
  }
  if (skyRotateState2 === "DEFAULT") {
    if (sky.classList.contains("rotate-left-enter")) {
      sky.classList.remove("rotate-left-enter");
      sky.classList.add("rotate-left-exit");
      setTimeout(() => {
        sky.classList.remove("rotate-left-exit");
      }, 150);
    }
    if (sky.classList.contains("rotate-right-enter")) {
      sky.classList.remove("rotate-right-enter");
      sky.classList.add("rotate-right-exit");
      setTimeout(() => {
        sky.classList.remove("rotate-right-exit");
      }, 150);
    }
  }
  if (skySlideState2 === "SLIDE_DOWN") {
    sky.classList.add("slide-down-enter");
  }
  if (skySlideState2 === "SLIDE_UP") {
    sky.classList.add("slide-up-enter");
  }
  if (skyRotateState2 === "ROTATE_LEFT") {
    sky.classList.add("rotate-left-enter");
  }
  if (skyRotateState2 === "ROTATE_RIGHT") {
    sky.classList.add("rotate-right-enter");
  }
}
var init_updateSky = __esm({
  "updaters/updateSky.js"() {
    init_skySlideState();
    init_skyRotateState();
    init_position2();
  }
});

// state/airship/depth.js
function getAirshipDepth() {
  return depth;
}
var app5, depth;
var init_depth = __esm({
  "state/airship/depth.js"() {
    init_helpers();
    app5 = document.querySelector("#app");
    depth = app5 ? getCSSNumber(app5, "--airshipTranslateZ") : 0;
  }
});

// state/universe/perspective.js
function getUniversePerspective() {
  return perspective;
}
var app6, perspective;
var init_perspective = __esm({
  "state/universe/perspective.js"() {
    init_helpers();
    app6 = document.querySelector("#app");
    perspective = app6 ? getCSSNumber(app6, "--universePerspective") : 0;
  }
});

// state/animationFrame.js
function getAnimationFrameId() {
  return animationFrameId;
}
function setAnimationFrameId(updater) {
  animationFrameId = typeof updater === "function" ? updater(animationFrameId) : updater;
}
function getFrameTimeoutId() {
  return frameTimeoutId;
}
function setFrameTimeoutId(updater) {
  frameTimeoutId = typeof updater === "function" ? updater(frameTimeoutId) : updater;
}
var animationFrameId, frameTimeoutId;
var init_animationFrame = __esm({
  "state/animationFrame.js"() {
    animationFrameId = null;
    frameTimeoutId = null;
  }
});

// main.js
var main_exports = {};
__export(main_exports, {
  addEventListeners: () => addEventListeners,
  removeEventListeners: () => removeEventListeners,
  setSlideRoot: () => setSlideRoot,
  startLoop: () => startLoop,
  startMeUp: () => startMeUp,
  stopLoop: () => stopLoop
});
function ensureMiniMapRefs() {
  if (!belongsToActiveSlide(minimapButton)) {
    minimapButton = scopedQuery("#map");
  }
  if (!belongsToActiveSlide(minimapElement2)) {
    minimapElement2 = scopedQuery(".minimap");
  }
}
function setMiniMapVisibility(visible) {
  ensureMiniMapRefs();
  minimapVisible = visible;
  if (minimapElement2) {
    minimapElement2.dataset.visible = visible ? "true" : "false";
  }
  if (minimapButton) {
    minimapButton.classList.toggle("active", visible);
    minimapButton.setAttribute("aria-pressed", visible ? "true" : "false");
    minimapButton.setAttribute("aria-label", visible ? "Hide Map" : "Show Map");
  }
}
function toggleMiniMap() {
  setMiniMapVisibility(!minimapVisible);
}
function ensureControlsModalRefs() {
  if (!belongsToActiveSlide(controlsToggleButton)) {
    controlsToggleButton = scopedQuery("#controls-toggle");
  }
  if (!belongsToActiveSlide(controlsModalElement)) {
    controlsModalElement = scopedQuery(".controls-modal");
  }
}
function ensureActionButtonRefs() {
  if (!belongsToActiveSlide(pauseButtonElement)) {
    pauseButtonElement = scopedQuery("#pause");
  }
  if (!belongsToActiveSlide(demoButtonElement)) {
    demoButtonElement = scopedQuery("#demo");
  }
  setDemoButtonResolver(() => {
    if (!belongsToActiveSlide(demoButtonElement)) {
      demoButtonElement = scopedQuery("#demo");
    }
    return demoButtonElement;
  });
}
function setControlsModalVisibility(visible) {
  ensureControlsModalRefs();
  controlsModalVisible = visible;
  if (controlsModalElement) {
    controlsModalElement.dataset.visible = visible ? "true" : "false";
    controlsModalElement.setAttribute("aria-hidden", visible ? "false" : "true");
  }
  if (controlsToggleButton) {
    controlsToggleButton.classList.toggle("active", visible);
    controlsToggleButton.setAttribute("aria-pressed", visible ? "true" : "false");
    controlsToggleButton.setAttribute(
      "aria-label",
      visible ? "Hide Controls" : "Show Controls"
    );
  }
}
function toggleControlsModal() {
  setControlsModalVisibility(!controlsModalVisible);
}
function cancelPendingAnimationFrame() {
  const frameId = getAnimationFrameId();
  if (frameId !== null) {
    cancelAnimationFrame(frameId);
    setAnimationFrameId(null);
  }
}
function clearScheduledFrameTimeout() {
  const timeoutId = getFrameTimeoutId();
  if (timeoutId !== null) {
    clearTimeout(timeoutId);
    setFrameTimeoutId(null);
  }
}
function scheduleNextFrame() {
  if (!loopActive) {
    return;
  }
  clearScheduledFrameTimeout();
  const timeoutId = setTimeout(() => {
    setFrameTimeoutId(null);
    const frameId = requestAnimationFrame(loop);
    setAnimationFrameId(frameId);
  }, FRAME_DURATION_MS);
  setFrameTimeoutId(timeoutId);
}
function step(deltaSeconds) {
  if (getPaused()) {
    return;
  }
  const pressedKeys2 = getPressedKeys();
  let altitude2 = getAirshipAltitude();
  let direction2 = getAirshipDirection();
  let spinDirection = 0;
  if (pressedKeys2.ArrowLeft) {
    spinDirection = 1;
  }
  if (pressedKeys2.ArrowRight) {
    spinDirection = -1;
  }
  if (pressedKeys2.ArrowUp) {
    altitude2 -= ALTITUDE_UNITS_PER_SECOND * deltaSeconds;
    setAirshipAltitude(clamp(altitude2, MIN_ALTITUDE, MAX_ALTITUDE));
  }
  if (pressedKeys2.ArrowDown) {
    altitude2 += ALTITUDE_UNITS_PER_SECOND * deltaSeconds;
    setAirshipAltitude(clamp(altitude2, MIN_ALTITUDE, MAX_ALTITUDE));
  }
  const universePerspective = getUniversePerspective();
  const airshipDepth = getAirshipDepth();
  const parallaxFactor = (universePerspective - airshipDepth) / universePerspective;
  direction2 += spinDirection * SPIN_DEGREES_PER_SECOND * deltaSeconds;
  setAirshipDirection(wrap(direction2, 360));
  if (pressedKeys2.Space) {
    const angleRad = degToRad(direction2);
    const moveDistance = AIRSHIP_SPEED_PER_SECOND * deltaSeconds;
    setAirshipPosition(({ x, y }) => ({
      x: wrap(x - Math.sin(angleRad) * moveDistance, MAP_WIDTH),
      y: wrap(y - Math.cos(angleRad) * moveDistance, MAP_HEIGHT)
    }));
  }
  const slideDown = pressedKeys2.Space && pressedKeys2.ArrowDown;
  const slideUp = pressedKeys2.Space && pressedKeys2.ArrowUp;
  if (slideDown) {
    setSkySlideState("SLIDE_DOWN");
  } else if (slideUp) {
    setSkySlideState("SLIDE_UP");
  } else {
    setSkySlideState("DEFAULT");
  }
  const rotateLeft = pressedKeys2.Space && pressedKeys2.ArrowRight;
  const rotateRight = pressedKeys2.Space && pressedKeys2.ArrowLeft;
  if (rotateLeft) {
    setSkyRotateState("ROTATE_LEFT");
  } else if (rotateRight) {
    setSkyRotateState("ROTATE_RIGHT");
  } else {
    setSkyRotateState("DEFAULT");
  }
  if (pressedKeys2.ArrowLeft || pressedKeys2.ArrowRight) {
    const parallaxBoost = pressedKeys2.Space ? 1.75 : 1;
    const driftPerSecond = AIRSHIP_SPEED_PER_SECOND * parallaxFactor * spinDirection * parallaxBoost;
    setSkyPositionX((x) => wrap(x + driftPerSecond * deltaSeconds, SKY_WRAP_WIDTH));
  }
  updateWorld();
  updateAirship();
  updateAirshipShadow();
  updateUniverse();
  updateSky();
  updateMiniMap();
}
function loop(timestamp) {
  if (!loopActive) {
    return;
  }
  if (lastFrameTime2 === null) {
    lastFrameTime2 = timestamp;
    scheduleNextFrame();
    return;
  }
  const deltaMillis = timestamp - lastFrameTime2;
  lastFrameTime2 = timestamp;
  accumulator += deltaMillis;
  while (accumulator >= FRAME_DURATION_MS) {
    step(FRAME_DURATION_SECONDS);
    accumulator -= FRAME_DURATION_MS;
  }
  updateFpsMeter(timestamp);
  scheduleNextFrame();
}
function handleVisibilityChange() {
  if (document.visibilityState === "hidden") {
    pausedBeforeVisibilityChange = getPaused();
    if (!pausedBeforeVisibilityChange) {
      setPaused(true);
    }
    clearScheduledFrameTimeout();
    cancelPendingAnimationFrame();
    resetFpsMeter();
    accumulator = 0;
    lastFrameTime2 = null;
    return;
  }
  if (pausedBeforeVisibilityChange !== null) {
    setPaused(pausedBeforeVisibilityChange);
    pausedBeforeVisibilityChange = null;
  }
  resetFpsMeter();
  accumulator = 0;
  lastFrameTime2 = null;
  scheduleNextFrame();
}
function addEventListeners() {
  if (listenersAttached) {
    return;
  }
  if (!slideRootElement || !document.contains(slideRootElement)) {
    ensureSlideRoot();
  }
  ensureActionButtonRefs();
  ensureMiniMapRefs();
  ensureControlsModalRefs();
  addControlListeners();
  document.addEventListener("visibilitychange", handleVisibilityChange);
  if (pauseButtonElement) {
    pauseButtonElement.addEventListener("mousedown", preventButtonFocus);
    pauseButtonElement.addEventListener("click", togglePause);
  }
  if (demoButtonElement) {
    demoButtonElement.addEventListener("mousedown", preventButtonFocus);
    demoButtonElement.addEventListener("click", toggleDemoScheduler);
  }
  if (minimapButton) {
    minimapButton.addEventListener("mousedown", preventButtonFocus);
    minimapButton.addEventListener("click", toggleMiniMap);
  }
  if (controlsToggleButton) {
    controlsToggleButton.addEventListener("mousedown", preventButtonFocus);
    controlsToggleButton.addEventListener("click", toggleControlsModal);
  }
  listenersAttached = true;
  listenerOwnerInstanceId = activeSlideInstanceId;
}
function removeEventListeners({ root, force = false } = {}) {
  if (!listenersAttached) {
    pauseButtonElement = null;
    demoButtonElement = null;
    return;
  }
  const targetInstanceId = getInstanceIdFromRoot(root) ?? listenerOwnerInstanceId ?? activeSlideInstanceId;
  if (!force && listenerOwnerInstanceId && targetInstanceId && targetInstanceId !== listenerOwnerInstanceId) {
    return;
  }
  removeControlListeners();
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  if (pauseButtonElement) {
    pauseButtonElement.removeEventListener("mousedown", preventButtonFocus);
    pauseButtonElement.removeEventListener("click", togglePause);
  }
  if (demoButtonElement) {
    demoButtonElement.removeEventListener("mousedown", preventButtonFocus);
    demoButtonElement.removeEventListener("click", toggleDemoScheduler);
  }
  if (minimapButton) {
    minimapButton.removeEventListener("mousedown", preventButtonFocus);
    minimapButton.removeEventListener("click", toggleMiniMap);
  }
  if (controlsToggleButton) {
    controlsToggleButton.removeEventListener("mousedown", preventButtonFocus);
    controlsToggleButton.removeEventListener("click", toggleControlsModal);
  }
  pauseButtonElement = null;
  demoButtonElement = null;
  listenersAttached = false;
  listenerOwnerInstanceId = null;
}
function startMeUp({ root, scopeRoot } = {}) {
  ensureSlideRoot(root, scopeRoot);
  ensureActionButtonRefs();
  ensureMiniMapRefs();
  ensureControlsModalRefs();
  setMiniMapVisibility(false);
  setControlsModalVisibility(false);
  if (getDemoRunning()) {
    startDemoScheduler();
  }
  startLoop();
}
function startLoop() {
  if (pausedByLoopControl) {
    setPaused(false);
    pausedByLoopControl = false;
  }
  if (loopActive) {
    if (activeSlideInstanceId) {
      loopOwnerInstanceId = activeSlideInstanceId;
    }
    return;
  }
  loopActive = true;
  loopOwnerInstanceId = activeSlideInstanceId;
  cancelPendingAnimationFrame();
  clearScheduledFrameTimeout();
  accumulator = 0;
  lastFrameTime2 = null;
  const frameId = requestAnimationFrame(loop);
  setAnimationFrameId(frameId);
}
function stopLoop({ root, force = false } = {}) {
  const targetInstanceId = getInstanceIdFromRoot(root) ?? activeSlideInstanceId ?? loopOwnerInstanceId;
  if (!force && loopOwnerInstanceId && targetInstanceId && targetInstanceId !== loopOwnerInstanceId) {
    return;
  }
  const wasActive = loopActive;
  loopActive = false;
  clearScheduledFrameTimeout();
  cancelPendingAnimationFrame();
  if (wasActive) {
    const wasPaused = getPaused();
    if (!wasPaused) {
      setPaused(true);
      pausedByLoopControl = true;
    } else {
      pausedByLoopControl = false;
    }
    accumulator = 0;
    lastFrameTime2 = null;
  }
  loopOwnerInstanceId = null;
}
var lastFrameTime2, FRAME_DURATION_MS, FRAME_DURATION_SECONDS, accumulator, pausedBeforeVisibilityChange, loopActive, pausedByLoopControl, minimapVisible, minimapButton, minimapElement2, controlsModalVisible, controlsToggleButton, controlsModalElement, pauseButtonElement, demoButtonElement, listenersAttached, listenerOwnerInstanceId, loopOwnerInstanceId, DEFAULT_ROOT_SELECTOR, PROJECT_KEY, PROJECT_CONTAINER_SELECTOR, slideRootElement, slideInstanceCounter, activeSlideInstanceId, resetScopedRefs, resolveRootCandidate, findLatestProjectRoot, ensureSlideRoot, getScopedRoot, scopedQuery, belongsToActiveSlide, preventButtonFocus, setSlideRoot, getInstanceIdFromRoot, autoRoot;
var init_main = __esm({
  "main.js"() {
    init_helpers();
    init_controlListeners();
    init_updaters();
    init_position();
    init_paused();
    init_direction();
    init_altitude();
    init_skySlideState();
    init_skyRotateState();
    init_updateUniverse();
    init_updateSky();
    init_position2();
    init_depth();
    init_perspective();
    init_constants();
    init_pressedKeys();
    init_togglePause();
    init_toggleDemoScheduler();
    init_toggleDebugMode();
    init_demoRunning();
    init_animationFrame();
    lastFrameTime2 = null;
    FRAME_DURATION_MS = 1e3 / FRAME_RATE;
    FRAME_DURATION_SECONDS = 1 / FRAME_RATE;
    accumulator = 0;
    pausedBeforeVisibilityChange = null;
    loopActive = false;
    pausedByLoopControl = false;
    minimapVisible = false;
    minimapButton = null;
    minimapElement2 = null;
    controlsModalVisible = false;
    controlsToggleButton = null;
    controlsModalElement = null;
    pauseButtonElement = null;
    demoButtonElement = null;
    listenersAttached = false;
    listenerOwnerInstanceId = null;
    loopOwnerInstanceId = null;
    DEFAULT_ROOT_SELECTOR = "#app";
    PROJECT_KEY = "airship";
    PROJECT_CONTAINER_SELECTOR = `[data-project-id][data-project-key="${PROJECT_KEY}"]`;
    slideRootElement = null;
    slideInstanceCounter = 0;
    activeSlideInstanceId = null;
    resetScopedRefs = () => {
      minimapButton = null;
      minimapElement2 = null;
      controlsToggleButton = null;
      controlsModalElement = null;
      pauseButtonElement = null;
      demoButtonElement = null;
    };
    resolveRootCandidate = (candidate, label) => {
      if (!candidate) {
        return null;
      }
      if (candidate instanceof Element) {
        if (candidate.matches(DEFAULT_ROOT_SELECTOR)) {
          return candidate;
        }
        if (typeof candidate.querySelector === "function") {
          const descendant = candidate.querySelector(DEFAULT_ROOT_SELECTOR);
          if (descendant) {
            return descendant;
          }
        }
        return null;
      }
      if (typeof candidate === "string") {
        const match = document.querySelector(candidate);
        if (match) {
          return match;
        }
      }
      return null;
    };
    findLatestProjectRoot = () => {
      const containers = document.querySelectorAll(PROJECT_CONTAINER_SELECTOR);
      if (!containers.length) {
        return null;
      }
      for (let index = containers.length - 1; index >= 0; index -= 1) {
        const container = containers[index];
        const scopedRoot = resolveRootCandidate(container);
        if (scopedRoot && document.contains(scopedRoot)) {
          return scopedRoot;
        }
      }
      return null;
    };
    ensureSlideRoot = (root, scopeRoot) => {
      const explicitRoot = resolveRootCandidate(scopeRoot, "scopeRoot") || resolveRootCandidate(root, "root");
      const fallbackRoot = explicitRoot || (slideRootElement && document.contains(slideRootElement) ? slideRootElement : null) || findLatestProjectRoot() || resolveRootCandidate(DEFAULT_ROOT_SELECTOR, "defaultRoot");
      if (!fallbackRoot || !document.contains(fallbackRoot)) {
        slideRootElement = null;
        activeSlideInstanceId = null;
        resetScopedRefs();
        return;
      }
      if (slideRootElement === fallbackRoot && activeSlideInstanceId) {
        return;
      }
      slideRootElement = fallbackRoot;
      if (!slideRootElement.dataset.slideInstance) {
        slideInstanceCounter += 1;
        slideRootElement.dataset.slideInstance = `airship-slide-${slideInstanceCounter}`;
      }
      activeSlideInstanceId = slideRootElement.dataset.slideInstance;
      resetScopedRefs();
    };
    getScopedRoot = () => {
      if (!slideRootElement || !document.contains(slideRootElement)) {
        ensureSlideRoot();
      }
      return slideRootElement;
    };
    scopedQuery = (selector) => {
      const root = getScopedRoot();
      return root ? root.querySelector(selector) : null;
    };
    belongsToActiveSlide = (element) => {
      if (!element || !activeSlideInstanceId) {
        return false;
      }
      const owner = element.closest("[data-slide-instance]");
      if (!owner) {
        return false;
      }
      return owner.dataset.slideInstance === activeSlideInstanceId;
    };
    preventButtonFocus = (event) => event.preventDefault();
    setSlideRoot = (root, { scopeRoot } = {}) => {
      ensureSlideRoot(root, scopeRoot);
    };
    getInstanceIdFromRoot = (root) => {
      if (!root) {
        return null;
      }
      if (root instanceof Element) {
        if (root.dataset?.slideInstance) {
          return root.dataset.slideInstance;
        }
        const descendant = root.querySelector("[data-slide-instance]");
        return descendant?.dataset?.slideInstance ?? null;
      }
      if (typeof root === "string") {
        const element = document.querySelector(root);
        return element?.dataset?.slideInstance ?? null;
      }
      return null;
    };
    autoRoot = (() => {
      const root = document.querySelector(DEFAULT_ROOT_SELECTOR);
      if (!root) {
        return null;
      }
      if (root.closest(PROJECT_CONTAINER_SELECTOR)) {
        return null;
      }
      return root;
    })();
    if (autoRoot) {
      startMeUp({ root: autoRoot });
      addEventListeners();
    }
  }
});

// index.html
var index_default = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta property="og:type" content="website" />
    <meta property="og:title" content="Mike Vattuone's Personal Website" />
    <meta property="og:description" content="The personal website of Mike Vattuone: software engineer, musician, and builder of interactive web experiments." />
    <meta property="og:image" content="https://vattuo.net/og-image.png" />
    <meta property="og:url" content="https://vattuo.net" />
    <meta name="author" content="Mike Vattuone" />
    <meta property="article:author" content="https://vattuo.net" />
    <meta property="article:published_time" content="2025-10-06T00:00:00Z" />
    <title>Vattuo.net</title>
    <link rel="preload" as="image" href="./world.webp" type="image/webp" fetchpriority="high">
    <link rel="preload" as="image" href="./world.png" type="image/png" fetchpriority="high">
    <link rel="stylesheet" href="./style.css" />
    <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="32x32" href="./favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="./favicon-16x16.png">
  </head>

  <body>
    <div id="app">
      <div class="universe">
        <div class="sky">
          <div class="haze"></div>
          <div class="glare"></div>
        </div>

        <div class="world">
          <div class="origin-marker"></div>
        </div>
        <div class="airship"></div>
        <div class="shadow"></div>
      </div>

      <span class="paused-text" aria-hidden="true">Paused</span>

      <main>
        <aside class="controls">
          <button id="map" aria-label="Toggle Map" class="primary-button" type="button">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 5.5 9 3v15l-5 2.5V5.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
              <path d="M9 3l6 2.5v15l-6-2.5V3Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
              <path d="M15 5.5 20 3v15l-5 2.5V5.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
            </svg>
          </button>
          <button id="pause" aria-label="Pause" class="primary-button">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <!-- Play triangle -->
              <polygon class="play" points="6,4 20,12 6,20"/>
              <!-- Pause bars -->
              <g class="pause">
                <rect x="6" y="5" width="4" height="14"/>
                <rect x="14" y="5" width="4" height="14"/>
              </g>
            </svg>
          </button>
          <button id="demo" aria-label="Demo" class="primary-button">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <text x="12" y="15" font-size="7" fill="currentColor" text-anchor="middle">AUTO</text>
          </svg>
          </button>
          <button id="controls-toggle" aria-label="Toggle Controls" class="primary-button" type="button">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <text x="12" y="14" font-size="20" fill="currentColor" text-anchor="middle" dominant-baseline="middle" alignment-baseline="middle">?</text>
            </svg>
          </button>
        </aside>

        <div class="minimap">
            <div class="minimap-airship"></div>
        </div>

        <div class="controls-modal">
          <section aria-labelledby="controls-modal-title">
            <h3>Controls</h3>
            <div>
                <svg class="controls-modal__icon" viewBox="0 0 94 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="35" y="1" width="24" height="24" rx="5" stroke="currentColor" stroke-width="2" />
                  <rect x="1" y="35" width="24" height="24" rx="5" stroke="currentColor" stroke-width="2" />
                  <rect x="35" y="35" width="24" height="24" rx="5" stroke="currentColor" stroke-width="2" />
                  <rect x="69" y="35" width="24" height="24" rx="5" stroke="currentColor" stroke-width="2" />
                  <path d="M47 5l-8 8h6v10h4V13h6l-8-8Z" fill="currentColor" />
                  <path d="M47 55l8-8h-6V37h-4v10h-6l8 8Z" fill="currentColor" />
                  <path d="M5 47l8-8v6h10v4H13v6l-8-8Z" fill="currentColor" />
                  <path d="M89 47l-8-8v6H71v4h10v6l8-8Z" fill="currentColor" />
                </svg>
              <span>Steer/Adjust Altitude</span>
            </div>
            <div>
                <svg class="controls-modal__icon" viewBox="0 0 186 34" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="1" y="1" width="184" height="32" rx="10" stroke="currentColor" stroke-width="2" />
                  <text x="93" y="18" font-size="14" fill="currentColor" text-anchor="middle" dominant-baseline="middle" font-family="Inter, sans-serif">SPACE</text>
                </svg>
              <span>Move Forward</span>
            </div>
          </section>
        </div>
      </main>


    <script src="./main.js" type="module"><\/script>
    </div>
  </body>
</html>
`;

// style.css
var style_default = '\n*, *:before, *:after {\n  box-sizing: border-box;\n}\n\n* {\n  margin: 0;\n}\n\n@font-face {\n  font-family: "Inter";\n  src: url("./fonts/Inter-Variable.ttf") format("truetype");\n  font-weight: 100 900;\n  font-style: normal;\n  font-display: swap;\n}\n\n@font-face {\n  font-family: "Inter";\n  src: url("./fonts/Inter-Variable-Italic.ttf") format("truetype");\n  font-weight: 100 900;\n  font-style: italic;\n  font-display: swap;\n}\n\n@property --universePerspective {\n  syntax: "<length>";\n  initial-value: 600px;\n  inherits: true;\n}\n@property --waterX {\n  syntax: "<length>";\n  initial-value: 0px;\n  inherits: true;\n}\n@property --waterY {\n  syntax: "<length>";\n  initial-value: 0px;\n  inherits: true;\n}\n@property --worldTiltOffset {\n  syntax: "<angle>";\n  initial-value: 0deg;\n  inherits: true;\n}\n@property --universeRotateZ {\n  syntax: "<angle>";\n  initial-value: 0deg;\n  inherits: true;\n}\n@property --skyWidthOverflow {\n  syntax: "<length>";\n  initial-value: 175px;\n  inherits: true;\n}\n@property --universeTranslateY { syntax: "<length>"; initial-value: 0px; inherits: true; }\n@property --universePerspectiveOriginYOffset { syntax: "<length>"; initial-value: 0px; inherits: true; }\n@property --fovY { syntax: "<angle>"; initial-value: 57deg; inherits: true; } /* optional */\n\n@property --skyTranslateX { syntax: "<length>"; initial-value: 0px; inherits: true; }\n@property --skyTranslateY { syntax: "<length>"; initial-value: -200px; inherits: true; }\n@property --skySlideYOffset { syntax: "<length>"; initial-value: 100px; inherits: true; }\n@property --skyPositionX { syntax: "<length>"; initial-value: 0px; inherits: true; }\n\n@property --airshipRotationShift { syntax: "<length>"; initial-value: 0px; inherits: true; }\n@property --airshipTranslateZ { syntax: "<length>"; initial-value: 350px; inherits: true; }\n@property --airshipAltitude { syntax: "<length>"; initial-value: 60px; inherits: true; }\n@property --airshipAltitudeRaw { syntax: "<number>"; initial-value: 0.6; inherits: true; }\n@property --shadowScale { syntax: "<number>"; initial-value: 1; inherits: true; }\n\n@property --worldOriginX { syntax: "<percentage>"; initial-value: 50%; inherits: true; }\n@property --worldOriginY { syntax: "<length>"; initial-value: calc(var(--refH) * 1px - 20px); inherits: true; }\n@property --worldTilt { syntax: "<angle>"; initial-value: 67deg; inherits: true; }\n\n@property --skyTileWidth { syntax: "<length>"; initial-value: 32px; inherits: true; }\n@property --waterTileSize { syntax: "<length>"; initial-value: 512px; inherits: true; }\n\n#app {\n  --bgX: 0;\n  --bgY: 0;\n\n  --refW: 1512;\n  --refH: 797;\n\n  --vw: var(--root-slot-width, 100dvw);\n  --vh: var(--root-slot-height, 100dvh);\n\n  --pixelZoom: 1;\n  --pixelScaleComp: 1;\n\n  --sx: calc(var(--vw) / var(--refW));\n  --sy: calc(var(--vh) / var(--refH));\n\n  --s-contain: min(var(--sx), var(--sy));\n  --s-cover: max(var(--sx), var(--sy));\n\n  --s: var(--s-cover);\n  --contentW: calc(var(--refW) * var(--s));\n  --contentH: calc(var(--refH) * var(--s));\n  --offsetX: calc((var(--vw) - var(--contentW)) / 2);\n  --offsetY: calc((var(--vh) - var(--contentH)) / 2);\n  --zRef: 1vmin;\n  --worldTiltBaseline: 67deg;\n  --worldTiltAtMaxAltitude: 67deg;\n  --worldTiltAtMinAltitude: 72deg;\n  --worldTiltOffset: 0deg;\n  --worldTiltFromAltitude: calc(\n    var(--worldTiltAtMinAltitude) +\n    (var(--worldTiltAtMaxAltitude) - var(--worldTiltAtMinAltitude)) * var(--airshipAltitudeRaw)\n  );\n  --worldTilt: calc(var(--worldTiltFromAltitude) + var(--worldTiltOffset));\n\n  --pitch:  var(--worldTiltOffset);\n  --horizon: calc(\n    (var(--refH) * 1px) / 2\n    - var(--universePerspective) * tan(var(--pitch))\n  );\n\n  --shadowScreenOffset: 20px;\n  --groundAnchorY: calc(var(--refH) * 1px - var(--shadowScreenOffset));\n\n  --universeHeight: 100vh;\n\n  --universeRotationShiftX: calc(\n    -0.5 * var(--universeHeight) * sin(var(--universeRotateZ))\n  );\n  --universeRotationShiftY: calc(\n    0.5 * var(--universeHeight) * (1 - cos(var(--universeRotateZ)))\n  );\n\n  --fovY: 57deg;\n  --universePerspective: calc((var(--refH) * 1px / 2) / tan(var(--fovY) / 2));\n  --universePerspectiveOriginX: 50%;\n  --universePerspectiveOriginY: 50%;\n  --universePerspectiveOriginYOffset: 0px;\n  --universePerspectiveOrigin: var(--universePerspectiveOriginX) calc(var(--universePerspectiveOriginY) + var(--universePerspectiveOriginYOffset));\n  --skyPositionX: 0px;\n  --skyTranslateY: -300px;\n  --skySlideYOffset: 200px;\n  --skyHeight: calc(var(--refH) * 1px - var(--horizon) + var(--skySlideYOffset));\n  --skyWidthOverflow: 175px;\n  --universeTranslateY: 0px;\n  --universeRotateZ: 0deg;\n  --skyTranslateX: calc(var(--skyWidthOverflow) / 2 * -1);\n  --universeWidth: 100%;\n  --airshipTranslateX: -50%;\n  --airshipTranslateY: -50%;\n  --worldOriginX: 50%;\n  --worldOriginY: var(--groundAnchorY);\n  --worldRotateZ: 90deg;\n  --airshipTranslateZ: 350px;\n  --airshipAltitudeYGain: 0.8;\n\n  --minWorldOriginZ: 180px;\n  --maxWorldOriginZ: 480px;\n\n  --minWorldTranslateZ: 400px;\n  --maxWorldTranslateZ: 800px;\n  --minAltitude: 0px;\n  --maxAltitude: 100px;\n  --minAltitudeRaw: 0;\n  --maxAltitudeRaw: 1;\n  --airshipAltitude: 60px;\n  --airshipAltitudeRaw: 0.6;\n  --waterTileSize: 512px;\n  --waterX: 0px;\n  --waterY: 0px;\n  --skyTileWidth: 32px;\n\n  --glareColorSunsetA: rgba(255, 180, 80, 0.55) 0%;\n  --glareColorSunsetB: rgba(255, 180, 80, 0.32) 14%;\n  --glareColorSunsetC: rgba(255, 180, 80, 0.12) 34%;\n  --glareColorSunsetD: rgba(255, 180, 80, 0) 65%;\n\n  --glareColorDaylightA: rgba(160, 220, 255, 0.55) 0%;\n  --glareColorDaylightB: rgba(160, 220, 255, 0.32) 15%;\n  --glareColorDaylightC: rgba(210, 215, 255, 0.18) 32%;\n  --glareColorDaylightD: rgba(255, 200, 150, 0.08) 50%;\n  --glareColorDaylightE: rgba(255, 180, 80, 0) 72%;\n\n  --cloudImageWidth: 1536px;\n  --cloudImageHeight: 850px;\n\n  --shadowScale: 1;\n\n  --worldOriginXCorrected: calc(\n    var(--worldOriginX)\n  );\n  --worldOriginYCorrected: calc(\n    var(--worldOriginY) + (var(--universePerspectiveOriginYOffset) / 2) +\n      var(--universeTranslateY)\n  );\n  --worldTranslateZPerAltitude: calc(\n    (var(--maxWorldTranslateZ) - var(--minWorldTranslateZ)) /\n      (var(--maxAltitudeRaw) - var(--minAltitudeRaw))\n  );\n  --worldOriginZPerAltitude: calc(\n    (var(--maxWorldOriginZ) - var(--minWorldOriginZ)) /\n      (var(--maxAltitudeRaw) - var(--minAltitudeRaw))\n  );\n  --clampedWorldTranslateZ: clamp(\n    var(--minWorldTranslateZ),\n    calc(\n      var(--maxWorldTranslateZ) -\n        (var(--airshipAltitudeRaw) * var(--worldTranslateZPerAltitude))\n    ),\n    var(--maxWorldTranslateZ)\n  );\n  --clampedWorldOriginZ: clamp(\n    var(--minWorldOriginZ),\n    calc(\n      var(--maxWorldOriginZ) -\n        (var(--airshipAltitudeRaw) * var(--worldOriginZPerAltitude))\n    ),\n    var(--maxWorldOriginZ)\n  );\n\n\n  --widthGrossRotateScale: abs(calc(cos(var(--worldTiltBaseline)) + sin(var(--worldTiltBaseline))));\n\n  --airshipRotationShift: var(--universeRotationShiftX);\n\n  --pixelZoom: 1; \n  --pixelScaleComp: 1;\n\n  &:has(.sky.rotate-left-enter) {\n    --universeRotateZ: -7deg;\n\n    transition:\n      --universeRotateZ 0.3s ease,\n  }\n\n  &:has(.sky.rotate-right-enter) {\n    --universeRotateZ: 7deg;\n    --skyTranslateX: calc(var(--skyWidthOverflow) / 2 * -1);\n\n    transition:\n      --universeRotateZ 0.3s ease,\n  }\n\n  &:has(.sky.rotate-left-enter.slide-down-enter) {\n    --skyTranslateX: calc(var(--skyWidthOverflow) / 2 * -1);\n  }\n\n  &:has(.sky.rotate-right-exit) \n  &:has(.sky.rotate-left-exit)  {\n    transition:\n      --universeRotateZ 0.3s ease,\n  }\n}\n\n.universe .world {\n  --worldTiltOffset: 0deg;\n}\n\n.universe:has(.sky.slide-up-enter) .world {\n  --worldTiltOffset: -5deg;\n}\n.universe:has(.sky.slide-down-enter) .world {\n  --worldTiltOffset: 5deg;\n}\n.universe:has(.sky.slide-up-exit) .world,\n.universe:has(.sky.slide-down-exit) .world {\n  --worldTiltOffset: 0deg;\n}\n\n@keyframes waterDrift {\n  from {\n    --waterX: 0px;\n    --waterY: 0px;\n  }\n  to {\n    --waterX: calc(-1 * var(--waterTileSize));\n    --waterY: 0px;\n  }\n}\n\n@keyframes minimapBlink {\n  0%, 100% {\n    opacity: 1;\n  }\n  50% {\n    opacity: 0.25;\n  }\n}\n\n#app {\n  background-color: transparent;\n  margin: 0;\n  padding: 0;\n  overflow: clip;\n  position: relative;\n  width: var(--vw);\n  height: var(--vh);\n  font-family: "Inter", sans-serif;\n  mask: linear-gradient(#000 0 0);\n  transform-origin: top left;\n}\n\n\n@supports (zoom: 1) {\n  #app {\n    zoom: var(--pixelZoom);\n    transform: scale(var(--pixelScaleComp));\n  }\n}\n\n@supports not (zoom: 1) {\n  #app {\n    width: calc(var(--vw) / var(--pixelScaleComp));\n    height: calc(var(--vh) / var(--pixelScaleComp));\n    transform: scale(var(--pixelScaleComp));\n  }\n}\n\n.universe {\n  background-color: transparent;\n\n  width: var(--vw);\n  height: calc(var(--refH) * 1px);\n  position: absolute;\n\n  clip-path: inset(-250px);\n\n  perspective: var(--universePerspective);\n  perspective-origin: var(--universePerspectiveOrigin);\n\n  transform: translate3d(\n      var(--universeRotationShiftX),\n      calc(var(--universeTranslateY) + var(--universeRotationShiftY)),\n      0\n    )\n    rotateZ(var(--universeRotateZ));\n  will-change: transform;\n  transition:\n    transform 0.3s ease,\n    width 0.3s ease;\n\n\n  &:has(.sky.slide-down-enter) {\n    --universeTranslateY: 100px;\n  }\n  &:has(.sky.slide-up-enter) {\n    --universeTranslateY: -100px;\n  }\n\n  &:has(.sky.rotate-left-enter) .world,\n  &:has(.sky.rotate-right-enter) .world {\n    animation-play-state: paused;\n  }\n}\n\n.paused-text {\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  z-index: 6;\n  font-family: "Courier New", Courier, monospace;\n  font-size: 48px;\n  font-weight: 700;\n  letter-spacing: 0.5rem;\n  line-height: 1;\n  color: #fff;\n  text-transform: uppercase;\n  text-shadow:\n    2px 2px 0 #000,\n    -2px 2px 0 #000,\n    2px -2px 0 #000,\n    -2px -2px 0 #000;\n  transform: translate(-50%, -50%);\n  opacity: 0;\n}\n\n#app:has(#pause.paused) .paused-text {\n  opacity: 1;\n}\n\n.sky {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: calc(var(--vw) + var(--skyWidthOverflow));\n  height: var(--skyHeight);\n  background-image: url("./clouds.png"), url("./sky2.png");\n  background-image:\n    image-set(\n      url("./clouds.webp") type("image/webp"),\n      url("./clouds.png") type("image/png")\n    ),\n    image-set(\n      url("./sky2.webp") type("image/webp"),\n      url("./sky2.png") type("image/png")\n    );\n  background-repeat: repeat, repeat;\n  background-size:\n    calc(var(--cloudImageWidth) / 2) calc(var(--cloudImageHeight) / 2),\n    calc(var(--skyTileWidth) * 2) var(--skyHeight);\n  background-position:\n    calc(var(--skyPositionX)) 140px,\n    calc(var(--skyPositionX) * 0.75) 0;\n  z-index: 1;\n  transform: translate3d(var(--skyTranslateX), var(--skyTranslateY), 0);\n  will-change: transform, background-position;\n  backface-visibility: hidden;\n  transition:\n    transform 0.3s ease,\n    height 0.3s ease,\n    width 0.3s ease;\n}\n\n.haze {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background:\n    linear-gradient(\n      to top,\n      color-mix(in oklab, #000 0%, transparent 100%) 0%,\n      color-mix(in oklab, #000 0%, transparent 100%) var(--horizon, 62%),\n      color-mix(in oklab, #3f729d 45%, transparent 55%) 100%\n    );\n  mix-blend-mode: soft-light;\n  opacity: 0.8;\n  z-index: 2;\n}\n\n.glare {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: calc(var(--vw) + var(--skyWidthOverflow));\n  height: 200px;\n  pointer-events: none;\n  z-index: 3;\n  transform: translate3d(0, var(--skyHeight), 0);\n  will-change: transform;\n\n  transition:\n    transform 0.3s ease,\n    height 0.3s ease,\n    width 0.3s ease;\n\n  background: linear-gradient(\n    to bottom,\n    var(--glareColorDaylightA),\n    var(--glareColorDaylightB),\n    var(--glareColorDaylightC),\n    var(--glareColorDaylightD),\n    var(--glareColorDaylightE)\n  );\n  mix-blend-mode: screen;\n}\n\n.world {\n  --worldHeight: 4900px;\n  --worldTranslateY: calc(-1 * var(--worldHeight) / 2);\n  --worldWidthOverscan: 1600px;\n  \n  animation: waterDrift 15s linear infinite;\n  width: calc(var(--vw) + var(--worldWidthOverscan));\n  height: var(--worldHeight);\n  transform: translateX(calc(-1 * (var(--worldWidthOverscan)) / 2)) rotateX(var(--worldTilt)) rotateZ(var(--worldRotateZ)) translateY(var(--worldTranslateY)) translateZ(var(--clampedWorldTranslateZ));\n  transform-origin: var( --worldOriginXCorrected) var(--worldOriginYCorrected) var(--clampedWorldOriginZ);\n  background-color: #0a2740;\n  background-image: url("./world.png"), url("./water.png");\n  background-image:\n    image-set(\n      url("./world.webp") type("image/webp"),\n      url("./world.png") type("image/png")\n    ),\n    image-set(\n      url("./water.webp") type("image/webp"),\n      url("./water.png") type("image/png")\n    );\n  background-repeat: repeat, repeat;\n  background-size:\n    4096px 4096px,\n    var(--waterTileSize) var(--waterTileSize);\n  background-position:\n    calc(var(--worldOriginXCorrected) + var(--bgX)) calc(var(--worldOriginYCorrected) + var(--bgY)),\n    calc(var(--worldOriginXCorrected) + var(--bgX) + var(--waterX, 0px))\n      calc(var(--worldOriginYCorrected) + var(--bgY) + var(--waterY, 0px));\n  image-rendering: pixelated;\n  position: relative;\n  will-change: transform, background-position, transform-origin;\n  backface-visibility: hidden;\n  transition: --worldTiltOffset 0.3s ease;\n}\n\n.airship {\n  image-rendering: pixelated;\n  background-image: url("./airship.png");\n  background-image: image-set(\n    url("./airship.webp") type("image/webp"),\n    url("./airship.png") type("image/png")\n  );\n  background-repeat: no-repeat;\n  width: 72px;\n  height: 72px;\n  position: absolute;\n  bottom: calc(\n    var(--shadowScreenOffset) +\n    var(--airshipTranslateZ) * sin(var(--worldTilt)) +\n    (var(--airshipAltitude) * var(--airshipAltitudeYGain))\n  );\n  left: 50%;\n  transform-origin: 50% 100%;\n  transform: translateX(-50%) translateZ(var(--airshipTranslateZ));\n  z-index: 999;\n}\n\n.shadow {\n  --shadowWidth: 100px;\n  --shadowHeight: 200px;\n\n  width: var(--shadowWidth);\n  height: var(--shadowHeight);\n  background: rgba(0, 0, 0, 0.7);\n  border-radius: 50%;\n  position: absolute;\n  left: 50%;\n  bottom: 20px;\n  transform: rotateZ(calc(-1 * var(--universeRotateZ))) rotateX(125deg)\n    translateX(\n      calc(\n        var(--clampedWorldTranslateZ) * sin(var(--universeRotateZ)) -\n          (var(--shadowWidth) / 2)\n      )\n    )\n    translateZ(1px) scale(var(--shadowScale));\n  transition: transform 0.3s ease;\n}\n\n/* This is just for debugging purposes */\n.origin-marker {\n  --markerSize: 5px;\n\n  display: none;\n  position: absolute;\n  width: var(--markerSize);\n  height: var(--markerSize);\n  background: red;\n  border-radius: 50%;\n  /* Place marker at corrected world pivot (after countering universe shift) */\n  left: calc(var(--worldOriginXCorrected) - var(--markerSize) / 2);\n  top: calc(var(--worldOriginYCorrected) - var(--markerSize) / 2);\n  transform: translateZ(1px);\n}\n\n.debug-mode .origin-marker {\n  display: block;\n}\n\n#app main {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  justify-content: flex-end;\n  height: var(--vh);\n  width: var(--vw);\n  position: absolute;\n}\n\n#app section {\n  background: black;\n  display: flex;\n  flex-direction: column;\n  padding: 30px;\n  text-align: center;\n  gap: 24px;\n  width: var(--vw);\n}\n\n#app nav ul {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  display: flex;\n  justify-content: space-between;\n}\n\n#app h3,\n#app p,\n#app a {\n  color: white;\n  margin: 0;\n  font-family: "Inter", sans-serif;\n}\n\n#app a {\n  text-transform: uppercase;\n}\n\n#app h3 {\n  text-transform: uppercase;\n}\n\n#app aside {\n  position: absolute;\n  top: 20px;\n  right: 20px;\n  display: flex;\n  gap: 8px;\n  z-index: 5;\n}\n\n@media (hover: none) {\n  #controls-toggle {\n    display: none;\n  }\n}\n\n.primary-button {\n  appearance: none;\n  display: grid;\n  width: 44px;\n  height: 44px;\n  border: 0;\n  border-radius: 999px;\n  background: #111;\n  color: #fff;\n  font-size: 18px; \n  line-height: 1;\n  margin: 0;\n  opacity: 0.5;\n  cursor: pointer;\n  place-items: center;\n  transition: opacity 0.3s ease;\n}\n.primary-button:active {\n  transform: translateY(1px);\n}\n\n.primary-button.active {\n  opacity: 1;\n}\n\n.controls-modal {\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  opacity: 0;\n  visibility: hidden;\n  pointer-events: none;\n  transition: opacity 0.3s ease;\n  transform: translate(-50%, -50%);\n  z-index: 5;\n  display: flex;\n  align-items: flex-end;\n  color: #fff;\n  max-width: 300px;\n}\n\n.controls-modal[data-visible="true"] {\n  opacity: 1;\n  visibility: visible;\n  pointer-events: auto;\n}\n\n#pause svg .play { display: none; }\n#pause svg .pause { display: inline; }\n\n#pause.paused svg .play { display: inline; }\n#pause.paused svg .pause { display: none; }\n\n\n.minimap {\n  --minimapSize: 300px;\n  position: absolute;\n  width: var(--minimapSize);\n  height: var(--minimapSize);\n  pointer-events: none;\n  left: 50%;\n  top: 50%;\n  opacity: 0;\n  visibility: hidden;\n  transition: opacity 0.3s ease;\n  z-index: 4;\n  background-color: rgba(30, 52, 68, 0.55);\n  background-image: url("./world.png");\n  background-image: image-set(\n    url("./world.webp") type("image/webp"),\n    url("./world.png") type("image/png")\n  );\n  background-size: 100% 100%;\n  image-rendering: pixelated;\n  filter: saturate(0) contrast(1.18) brightness(0.8) blur(0.35px);\n  transform: translate(-50%, -50%);\n}\n\n.minimap[data-visible="true"] {\n  opacity: 1;\n  visibility: visible;\n  pointer-events: auto;\n}\n\n.minimap-airship {\n  position: absolute;\n  top: calc(var(--minimapAirshipY, 0.5) * 100%);\n  left: calc(var(--minimapAirshipX, 0.5) * 100%);\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: #fff;\n  transform: translate(-50%, -50%);\n  animation: minimapBlink 0.8s steps(1, end) infinite;\n}\n\n@media all and (min-width: 600px) {\n  .primary-button {\n    bottom: 20px;\n    top: unset;\n  }\n\n  .minimap {\n    --minimapSize: 240px;\n    left: auto;\n    top: auto;\n    right: 40px;\n    bottom: 40px;\n    transform: none;\n  }\n\n  #app section {\n    display: inline-flex;\n    margin-bottom: 40px;\n    margin-left: 40px;\n    margin-right: 40px;\n    width: auto;\n  }\n\n  .controls-modal {\n    left: auto;\n    right: 0;\n    bottom: 0;\n    top: auto;\n    transform: none;\n  }\n}\n\n@media all and (min-height: 900px) {\n  .universe {\n    clip-path: inset(-800px);\n  }\n\n  .world {\n    --worldHeight: 6400px;\n  }\n}\n\n@media all and (min-width: 1600px) {\n  .world {\n    --worldWidthOverscan: calc(var(--refW) * 2px);\n  }\n}\n\n@media (resolution: 1.5dppx), (-webkit-min-device-pixel-ratio: 1.5) {\n  #app {\n    --pixelZoom: 0.666667;\n    --pixelScaleComp: 1.5;\n  }\n}\n\n@media (resolution: 2dppx), (-webkit-min-device-pixel-ratio: 2) {\n  #app {\n    --pixelZoom: 0.5;\n    --pixelScaleComp: 2;\n  }\n}\n\n@media (resolution: 3dppx), (-webkit-min-device-pixel-ratio: 3) {\n  #app {\n    --pixelZoom: 0.333333;\n    --pixelScaleComp: 3;\n  }\n}\n\n@media (resolution: 4dppx), (-webkit-min-device-pixel-ratio: 4) {\n  #app {\n    --pixelZoom: 0.25;\n    --pixelScaleComp: 4;\n  }\n}\n\n@supports (font: -apple-system-body) {\n  #app {\n    --pixelZoom: 1;\n    --pixelScaleComp: 1;\n  }\n}\n';

// helpers/setPublicPath.js
var PUBLIC_PATH_KEY = "__airshipPublicPath__";
function setPublicPath(url) {
  globalThis[PUBLIC_PATH_KEY] = url;
}

// helpers/makeAbsoluteUrl.js
function makeAbsoluteUrl(path) {
  return new URL(path, globalThis[PUBLIC_PATH_KEY]).href;
}

// microfrontend.js
init_main();
var templateString = null;
var cachedAppModule = null;
var loadingAppModulePromise = null;
var ABSOLUTE_URL_PATTERN = /^(?:[a-z]+:|\/\/|data:|blob:|#)/i;
var publicPath = new URL("./", import.meta.url).href;
setPublicPath(publicPath);
function ensureApp() {
  if (cachedAppModule) {
    return Promise.resolve(cachedAppModule);
  }
  if (!loadingAppModulePromise) {
    loadingAppModulePromise = Promise.resolve().then(() => (init_main(), main_exports)).then((module) => {
      cachedAppModule = module;
      return module;
    });
  }
  return loadingAppModulePromise;
}
function getTemplateFragment(root) {
  if (templateString === null) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(index_default, "text/html");
    const rootEl = doc.querySelector(root);
    if (!rootEl) {
      throw new Error(`Unable to locate ${root} in in index.html template`);
    }
    templateString = rootEl.outerHTML;
  }
  const template = document.createElement("template");
  template.innerHTML = templateString;
  return template.content.cloneNode(true);
}
async function unmount(root) {
  const target = typeof root === "string" ? document.querySelector(root) : root instanceof Element ? root : null;
  if (!target) {
    throw new Error("no root present to unmount!");
  }
  const appModule = await ensureApp();
  if (appModule && typeof appModule.stopLoop === "function") {
    appModule.stopLoop({ root: target });
  }
  removeEventListeners({ root: target });
  target.remove();
  return;
}
async function mount({ container, root } = {}) {
  if (!container) {
    throw new Error("mount() requires an { element } to attach to");
  }
  const modulePromise = ensureApp();
  const fragment = getTemplateFragment(root);
  const rootEl = fragment.querySelector(root);
  if (!rootEl) {
    throw new Error(`Root ${root} should be present in the DOM`);
  }
  const style = document.createElement("style");
  style.textContent = rewriteCssAssetReferences(style_default);
  rootEl.appendChild(style);
  rewriteAssetReferences(fragment);
  container.style.backgroundColor = getComputedStyle(rootEl).backgroundColor;
  container.replaceChildren(fragment);
  const appModule = await modulePromise;
  if (appModule) {
    if (typeof appModule.removeEventListeners === "function") {
      appModule.removeEventListeners();
    }
    const projectScopeRoot = container.closest("[data-project-id]") || container;
    if (typeof appModule.startMeUp === "function") {
      appModule.startMeUp({ root: rootEl, scopeRoot: projectScopeRoot });
    } else if (typeof appModule.setSlideRoot === "function") {
      appModule.setSlideRoot(rootEl, { scopeRoot: projectScopeRoot });
    } else if (typeof appModule.startLoop === "function") {
      appModule.startLoop();
    }
    if (typeof appModule.addEventListeners === "function") {
      appModule.addEventListeners();
    }
  }
  return;
}
function rewriteAssetReferences(root) {
  if (!root) {
    return;
  }
  const mappings = [
    { selector: "img[src]", attribute: "src" }
  ];
  mappings.forEach(({ selector, attribute }) => {
    const elements = root.querySelectorAll(selector);
    elements.forEach((element) => {
      const current = element.getAttribute(attribute);
      if (!current) {
        return;
      }
      if (ABSOLUTE_URL_PATTERN.test(current)) {
        return;
      }
      const nextValue = makeAbsoluteUrl(current);
      if (nextValue !== current) {
        element.setAttribute(attribute, nextValue);
      }
    });
  });
}
function rewriteCssAssetReferences(cssText) {
  if (!cssText) {
    return cssText;
  }
  const URL_PATTERN = /url\(([^)]+)\)/gi;
  return cssText.replace(URL_PATTERN, (match, rawUrl) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return match;
    }
    const hasQuote = trimmed.startsWith('"') || trimmed.startsWith("'");
    const quote = hasQuote ? trimmed[0] : "";
    const unquoted = hasQuote ? trimmed.slice(1, -1) : trimmed;
    if (!unquoted || ABSOLUTE_URL_PATTERN.test(unquoted)) {
      return match;
    }
    if (/^var\(/i.test(unquoted)) {
      return match;
    }
    const normalizedPath = unquoted.startsWith("/") ? unquoted.slice(1) : unquoted;
    const absoluteUrl = makeAbsoluteUrl(normalizedPath);
    return `url(${quote}${absoluteUrl}${quote})`;
  });
}
export {
  mount,
  unmount
};
