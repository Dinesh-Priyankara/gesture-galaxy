// Grab detector with hysteresis to prevent flickering
// grab requires tighter threshold, release requires looser threshold

let wasGrabbing = false;
let wasPinching = false;

function getHandScale(landmarks) {
  const wrist = landmarks?.[0];
  const middleMcp = landmarks?.[9];

  if (!wrist || !middleMcp) {
    return 0.0001;
  }

  const handDx = wrist.x - middleMcp.x;
  const handDy = wrist.y - middleMcp.y;
  return Math.max(0.0001, Math.hypot(handDx, handDy));
}

export function detectGrab(landmarks) {
  if (!landmarks || landmarks.length < 21) {
    wasGrabbing = false;
    return false;
  }

  const thumbTip   = landmarks[4];
  const indexTip   = landmarks[8];
  const middleTip  = landmarks[12];
  const ringTip    = landmarks[16];
  const wrist      = landmarks[0];
  const middleMcp  = landmarks[9];

  if (!thumbTip || !indexTip || !middleTip || !ringTip || !wrist || !middleMcp) {
    wasGrabbing = false;
    return false;
  }

  // Hand scale normalization (wrist to middle MCP)
  const handScale = getHandScale(landmarks);

  // Thumb-index pinch distance
  const pinchDistance = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y) / handScale;

  // Index-middle finger closeness
  const indexMiddleDist = Math.hypot(indexTip.x - middleTip.x, indexTip.y - middleTip.y) / handScale;

  // Middle-ring finger closeness (helps confirm closed fist)
  const middleRingDist = Math.hypot(middleTip.x - ringTip.x, middleTip.y - ringTip.y) / handScale;

  // Hysteresis: use tighter thresholds to grab, looser to release
  // This prevents the jittery grab/release flicker
  if (wasGrabbing) {
    // Easier to stay grabbed (release threshold)
    wasGrabbing = pinchDistance < 0.72 && indexMiddleDist < 0.85 && middleRingDist < 0.85;
  } else {
    // Harder to start grabbing (grab threshold)
    wasGrabbing = pinchDistance < 0.58 && indexMiddleDist < 0.68 && middleRingDist < 0.72;
  }

  return wasGrabbing;
}

export function detectRosePinch(landmarks) {
  if (!landmarks || landmarks.length < 21) {
    wasPinching = false;
    return false;
  }

  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];

  if (!thumbTip || !indexTip) {
    wasPinching = false;
    return false;
  }

  const pinchDistance = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y) / getHandScale(landmarks);

  if (wasPinching) {
    wasPinching = pinchDistance < 0.92;
  } else {
    wasPinching = pinchDistance < 0.72;
  }

  return wasPinching;
}
