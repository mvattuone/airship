let animationFrameId = null;
let frameTimeoutId = null;

export function getAnimationFrameId() {
  return animationFrameId;
}

export function setAnimationFrameId(updater) {
  animationFrameId =
    typeof updater === "function" ? updater(animationFrameId) : updater;
}

export function getFrameTimeoutId() {
  return frameTimeoutId;
}

export function setFrameTimeoutId(updater) {
  frameTimeoutId =
    typeof updater === "function" ? updater(frameTimeoutId) : updater;
}
