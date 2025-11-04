import { clamp, degToRad, wrap } from "./helpers/index.js";
import {
  addControlListeners, removeControlListeners,
} from "./helpers/controlListeners.js";
import {
  updateAirship,
  updateAirshipShadow,
  updateWorld,
  updateMiniMap,
} from "./updaters/index.js";
import { setAirshipPosition } from "./state/airship/position.js";
import { getPaused, setPaused } from "./state/paused.js";
import {
  getAirshipDirection,
  setAirshipDirection,
} from "./state/airship/direction.js";
import {
  getAirshipAltitude,
  setAirshipAltitude,
} from "./state/airship/altitude.js";
import { setSkySlideState } from "./state/sky/skySlideState.js";
import { setSkyRotateState } from "./state/sky/skyRotateState.js";
import { updateUniverse } from "./updaters/updateUniverse.js";
import { updateSky } from "./updaters/updateSky.js";
import { setSkyPositionX } from "./state/sky/position.js";
import { getAirshipDepth } from "./state/airship/depth.js";
import { getUniversePerspective } from "./state/universe/perspective.js";

import {
  AIRSHIP_SPEED_PER_SECOND,
  ALTITUDE_UNITS_PER_SECOND,
  FRAME_RATE,
  MAP_HEIGHT,
  MAP_WIDTH,
  MAX_ALTITUDE,
  MIN_ALTITUDE,
  SPIN_DEGREES_PER_SECOND,
  SKY_WRAP_WIDTH,
} from "./constants.js";
import { getPressedKeys } from "./state/pressedKeys.js";
import { togglePause } from "./helpers/togglePause.js";
import { startDemoScheduler, toggleDemoScheduler, setDemoButtonResolver } from "./helpers/toggleDemoScheduler.js";
import { resetFpsMeter, updateFpsMeter } from "./helpers/toggleDebugMode.js";
import { getDemoRunning } from "./state/demoRunning.js";
import {
  getAnimationFrameId,
  setAnimationFrameId,
  getFrameTimeoutId,
  setFrameTimeoutId,
} from "./state/animationFrame.js";


let lastFrameTime = null;
const FRAME_DURATION_MS = 1000 / FRAME_RATE;
const FRAME_DURATION_SECONDS = 1 / FRAME_RATE;

let accumulator = 0;
let pausedBeforeVisibilityChange = null;

let loopActive = false;
let pausedByLoopControl = false;

let minimapVisible = false;
let minimapButton = null;
let minimapElement = null;

let controlsModalVisible = false;
let controlsToggleButton = null;
let controlsModalElement = null;
let pauseButtonElement = null;
let demoButtonElement = null;
let listenersAttached = false;
let listenerOwnerInstanceId = null;
let loopOwnerInstanceId = null;

const DEFAULT_ROOT_SELECTOR = "#app";
const PROJECT_KEY = "airship";
const PROJECT_CONTAINER_SELECTOR = `[data-project-id][data-project-key="${PROJECT_KEY}"]`;
let slideRootElement = null;
let slideInstanceCounter = 0;
let activeSlideInstanceId = null;

const resetScopedRefs = () => {
  minimapButton = null;
  minimapElement = null;
  controlsToggleButton = null;
  controlsModalElement = null;
  pauseButtonElement = null;
  demoButtonElement = null;
};

const resolveRootCandidate = (candidate, label) => {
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

const findLatestProjectRoot = () => {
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

const ensureSlideRoot = (root, scopeRoot) => {
  const explicitRoot =
    resolveRootCandidate(scopeRoot, "scopeRoot") ||
    resolveRootCandidate(root, "root");
  const fallbackRoot =
    explicitRoot ||
    (slideRootElement && document.contains(slideRootElement) ? slideRootElement : null) ||
    findLatestProjectRoot() ||
    resolveRootCandidate(DEFAULT_ROOT_SELECTOR, "defaultRoot");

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

const getScopedRoot = () => {
  if (!slideRootElement || !document.contains(slideRootElement)) {
    ensureSlideRoot();
  }
  return slideRootElement;
};

const scopedQuery = (selector) => {
  const root = getScopedRoot();
  return root ? root.querySelector(selector) : null;
};


const belongsToActiveSlide = (element) => {
  if (!element || !activeSlideInstanceId) {
    return false;
  }

  const owner = element.closest("[data-slide-instance]");
  if (!owner) {
    return false;
  }

  return owner.dataset.slideInstance === activeSlideInstanceId;
};

const preventButtonFocus = (event) => event.preventDefault();

export const setSlideRoot = (root, { scopeRoot } = {}) => {
  ensureSlideRoot(root, scopeRoot);
};

function ensureMiniMapRefs() {
  if (!belongsToActiveSlide(minimapButton)) {
    minimapButton = scopedQuery("#map");
  }
  if (!belongsToActiveSlide(minimapElement)) {
    minimapElement = scopedQuery(".minimap");
  }
}

function setMiniMapVisibility(visible) {
  ensureMiniMapRefs();
  minimapVisible = visible;

  if (minimapElement) {
    minimapElement.dataset.visible = visible ? "true" : "false";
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

  const pressedKeys = getPressedKeys();
  let altitude = getAirshipAltitude();
  let direction = getAirshipDirection();
  let spinDirection = 0;

  if (pressedKeys.ArrowLeft) {
    spinDirection = 1;
  }
  if (pressedKeys.ArrowRight) {
    spinDirection = -1;
  }
  if (pressedKeys.ArrowUp) {
    altitude -= ALTITUDE_UNITS_PER_SECOND * deltaSeconds;
    setAirshipAltitude(clamp(altitude, MIN_ALTITUDE, MAX_ALTITUDE));
  }
  if (pressedKeys.ArrowDown) {
    altitude += ALTITUDE_UNITS_PER_SECOND * deltaSeconds;
    setAirshipAltitude(clamp(altitude, MIN_ALTITUDE, MAX_ALTITUDE));
  }

  const universePerspective = getUniversePerspective();
  const airshipDepth = getAirshipDepth();

  const parallaxFactor =
    (universePerspective - airshipDepth) / universePerspective;

  direction += spinDirection * SPIN_DEGREES_PER_SECOND * deltaSeconds;
  setAirshipDirection(wrap(direction, 360));

  if (pressedKeys.Space) {
    const angleRad = degToRad(direction);
    const moveDistance = AIRSHIP_SPEED_PER_SECOND * deltaSeconds;
    setAirshipPosition(({ x, y }) => ({
      x: wrap(x - Math.sin(angleRad) * moveDistance, MAP_WIDTH),
      y: wrap(y - Math.cos(angleRad) * moveDistance, MAP_HEIGHT)
    }));
  }

  const slideDown = pressedKeys.Space && pressedKeys.ArrowDown;
  const slideUp = pressedKeys.Space && pressedKeys.ArrowUp;
  if (slideDown) {
    setSkySlideState("SLIDE_DOWN");
  } else if (slideUp) {
    setSkySlideState("SLIDE_UP");
  } else {
    setSkySlideState("DEFAULT");
  }

  const rotateLeft = pressedKeys.Space && pressedKeys.ArrowRight;
  const rotateRight = pressedKeys.Space && pressedKeys.ArrowLeft;
  if (rotateLeft) {
    setSkyRotateState("ROTATE_LEFT");
  } else if (rotateRight) {
    setSkyRotateState("ROTATE_RIGHT");
  } else {
    setSkyRotateState("DEFAULT");
  }

  if (pressedKeys.ArrowLeft || pressedKeys.ArrowRight) {
    const parallaxBoost = pressedKeys.Space ? 1.75 : 1;
    const driftPerSecond =
      AIRSHIP_SPEED_PER_SECOND * parallaxFactor * spinDirection * parallaxBoost;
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

  if (lastFrameTime === null) {
    lastFrameTime = timestamp;
    scheduleNextFrame();
    return;
  }

  const deltaMillis = timestamp - lastFrameTime;
  lastFrameTime = timestamp;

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
    lastFrameTime = null;
    return;
  }

  if (pausedBeforeVisibilityChange !== null) {
    setPaused(pausedBeforeVisibilityChange);
    pausedBeforeVisibilityChange = null;
  }
  resetFpsMeter();
  accumulator = 0;
  lastFrameTime = null;
  scheduleNextFrame();
}

export function addEventListeners() {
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

const getInstanceIdFromRoot = (root) => {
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

export function removeEventListeners({ root, force = false } = {}) {
  if (!listenersAttached) {
    pauseButtonElement = null;
    demoButtonElement = null;
    return;
  }

  const targetInstanceId =
    getInstanceIdFromRoot(root) ?? listenerOwnerInstanceId ?? activeSlideInstanceId;

  if (!force && listenerOwnerInstanceId && targetInstanceId && targetInstanceId !== listenerOwnerInstanceId) {
    return;
  }

  removeControlListeners();
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  if (pauseButtonElement) {
    pauseButtonElement.removeEventListener("mousedown", preventButtonFocus);
    pauseButtonElement.removeEventListener("click", togglePause);
    logListenerTarget("detach", pauseButtonElement, "#pause");
  }
  if (demoButtonElement) {
    demoButtonElement.removeEventListener("mousedown", preventButtonFocus);
    demoButtonElement.removeEventListener("click", toggleDemoScheduler);
    logListenerTarget("detach", demoButtonElement, "#demo");
  }
  if (minimapButton) {
    minimapButton.removeEventListener("mousedown", preventButtonFocus);
    minimapButton.removeEventListener("click", toggleMiniMap);
    logListenerTarget("detach", minimapButton, "#map");
  }
  if (controlsToggleButton) {
    controlsToggleButton.removeEventListener("mousedown", preventButtonFocus);
    controlsToggleButton.removeEventListener("click", toggleControlsModal);
    logListenerTarget("detach", controlsToggleButton, "#controls-toggle");
  }
  pauseButtonElement = null;
  demoButtonElement = null;
  listenersAttached = false;
  listenerOwnerInstanceId = null;
}


export function startMeUp({ root, scopeRoot } = {}) {
  ensureSlideRoot(root, scopeRoot);
  ensureActionButtonRefs();
  ensureMiniMapRefs();
  ensureControlsModalRefs();

  setMiniMapVisibility(false);
  setControlsModalVisibility(false);

  if (getDemoRunning()) { startDemoScheduler() }

  startLoop();
}

const autoRoot = (() => {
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

export function startLoop() {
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
  lastFrameTime = null;
  const frameId = requestAnimationFrame(loop);
  setAnimationFrameId(frameId);
}

export function stopLoop({ root, force = false } = {}) {
  const targetInstanceId =
    getInstanceIdFromRoot(root) ?? activeSlideInstanceId ?? loopOwnerInstanceId;

  if (
    !force &&
    loopOwnerInstanceId &&
    targetInstanceId &&
    targetInstanceId !== loopOwnerInstanceId
  ) {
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
    lastFrameTime = null;
  }
  loopOwnerInstanceId = null;
}
