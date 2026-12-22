import { inClaude } from './config.js';

// Wide desktop webcams are cropped to 9:16, so ask them for more pixels.
const isTouch = matchMedia('(pointer: coarse)').matches;
const size = isTouch ? { width: { ideal: 1920 }, height: { ideal: 1080 } } : { width: { ideal: 3840 }, height: { ideal: 2160 } };

export async function openCamera(facingMode) {
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('No camera API', 'NotSupportedError');
  return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode, ...size } });
}

export const closeCamera = (stream) => stream?.getTracks().forEach((t) => t.stop());

export function explain(error) {
  switch (error?.name) {
    case 'NotFoundError':
      return 'No camera was found on this device.';
    case 'NotSupportedError':
      return 'This browser has no camera access. Open the page in Chrome or Safari.';
    case 'NotAllowedError':
      return inClaude
        ? "The camera isn't allowed here yet. If you just allowed it, press again. In the Claude app, open this page in a browser."
        : "Camera access is off. Allow it in your browser's site settings, then try again.";
    default:
      return "The camera couldn't start. Close other apps that use it, then try again.";
  }
}
