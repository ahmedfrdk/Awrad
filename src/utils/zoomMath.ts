export interface Point2D {
  x: number;
  y: number;
}

export interface RectSize {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;
export const SNAP_RESET_THRESHOLD = 1.06;

export function clampZoomScale(scale: number): number {
  if (!Number.isFinite(scale)) return MIN_ZOOM;
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, scale));
}

/**
 * Clamps translation offsets so a zoomed page (centered transform-origin)
 * never exposes blank space past the frame edges.
 */
export function clampZoomOffset(
  scale: number,
  x: number,
  y: number,
  width: number,
  height: number
): Point2D {
  const safeScale = clampZoomScale(scale);
  if (safeScale <= 1.001) {
    return { x: 0, y: 0 };
  }
  const maxX = Math.max(0, (width * (safeScale - 1)) / 2);
  const maxY = Math.max(0, (height * (safeScale - 1)) / 2);
  return {
    x: Math.max(-maxX, Math.min(maxX, x)),
    y: Math.max(-maxY, Math.min(maxY, y)),
  };
}

/**
 * Computes focal-point zoom transform so the content point under the user's
 * fingers stays anchored as they pinch in or out.
 */
export function computePinchTransform(params: {
  startScale: number;
  startOffset: Point2D;
  startDist: number;
  currentDist: number;
  startMid: Point2D;
  currentMid: Point2D;
  rect: RectSize;
}): { scale: number; offset: Point2D } {
  const { startScale, startOffset, startDist, currentDist, startMid, currentMid, rect } = params;
  if (startDist <= 0 || rect.width <= 0 || rect.height <= 0) {
    return {
      scale: clampZoomScale(startScale),
      offset: clampZoomOffset(startScale, startOffset.x, startOffset.y, rect.width, rect.height),
    };
  }

  const nextScale = clampZoomScale(startScale * (currentDist / startDist));
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  // Express start midpoint relative to container center
  const relStartX = startMid.x - centerX;
  const relStartY = startMid.y - centerY;
  const ratio = nextScale / startScale;

  // Keep the point under startMid anchored under currentMid
  const rawX = currentMid.x - centerX - (relStartX - startOffset.x) * ratio;
  const rawY = currentMid.y - centerY - (relStartY - startOffset.y) * ratio;

  return {
    scale: nextScale,
    offset: clampZoomOffset(nextScale, rawX, rawY, rect.width, rect.height),
  };
}

/**
 * Computes focal-point zoom transform around a single cursor position (Ctrl+Wheel).
 */
export function computeWheelZoomTransform(params: {
  currentScale: number;
  currentOffset: Point2D;
  targetScale: number;
  focalPoint: Point2D;
  rect: RectSize;
}): { scale: number; offset: Point2D } {
  const { currentScale, currentOffset, targetScale, focalPoint, rect } = params;
  const nextScale = clampZoomScale(targetScale);
  if (nextScale <= 1.001) {
    return { scale: MIN_ZOOM, offset: { x: 0, y: 0 } };
  }
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const relX = focalPoint.x - centerX;
  const relY = focalPoint.y - centerY;
  const ratio = nextScale / currentScale;
  const rawX = relX - (relX - currentOffset.x) * ratio;
  const rawY = relY - (relY - currentOffset.y) * ratio;
  return {
    scale: nextScale,
    offset: clampZoomOffset(nextScale, rawX, rawY, rect.width, rect.height),
  };
}

export function shouldSnapResetZoom(scale: number): boolean {
  return scale < SNAP_RESET_THRESHOLD;
}

export function getTouchDistance(
  p1: { clientX: number; clientY: number },
  p2: { clientX: number; clientY: number }
): number {
  return Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
}

export function getTouchMidpoint(
  p1: { clientX: number; clientY: number },
  p2: { clientX: number; clientY: number }
): Point2D {
  return {
    x: (p1.clientX + p2.clientX) / 2,
    y: (p1.clientY + p2.clientY) / 2,
  };
}
