import { Accelerometer } from 'expo-sensors';

let shakeThreshold = 25; // Default sensitivity
let lastShakeTime = 0;
let tapCount = 0;
let tapTimeout = null;
let onShakeCallback = null;
let onTapCallback = null;

// Shake detection
export const startShakeDetection = (sensitivity = 5, callback) => {
  shakeThreshold = 30 - sensitivity; // Inverse: higher sensitivity = lower threshold
  onShakeCallback = callback;

  Accelerometer.setUpdateInterval(100);
  const subscription = Accelerometer.addListener(({ x, y, z }) => {
    const acceleration = Math.sqrt(x * x + y * y + z * z);
    const now = Date.now();

    if (acceleration > shakeThreshold && now - lastShakeTime > 500) {
      lastShakeTime = now;
      console.log('[v0] Shake detected! Acceleration:', acceleration);
      if (onShakeCallback) {
        onShakeCallback();
      }
    }
  });

  return subscription;
};

// Tap detection (using press count)
export const handleTap = (requiredTaps = 3, callback) => {
  onTapCallback = callback;
  tapCount++;

  clearTimeout(tapTimeout);

  if (tapCount === requiredTaps) {
    console.log(`[v0] ${requiredTaps} taps detected!`);
    tapCount = 0;
    if (onTapCallback) {
      onTapCallback();
    }
  } else {
    tapTimeout = setTimeout(() => {
      tapCount = 0;
    }, 1000); // Reset if no tap for 1 second
  }
};

// Stop shake detection
export const stopShakeDetection = (subscription) => {
  if (subscription) {
    subscription.remove();
  }
};

export default {
  startShakeDetection,
  handleTap,
  stopShakeDetection
};
