import { Axis, Bounds, Direction, boundsHeight, boundsWidth } from '../engine/types';

export interface SwipeResult {
  axis: Axis;
  direction: Direction;
  offset: number;
  progress: number;
}

export const ALLOWED_ANGLE_ERROR_RAD = 0.35; // ~20 degrees from axis

export function computeSwipeThresholds(
  bounds: Bounds,
  numRows: number,
  numCols: number,
): { cellSize: number; commitThreshold: number; previewThreshold: number } {
  const cellW = boundsWidth(bounds) / numCols;
  const cellH = boundsHeight(bounds) / numRows;
  const cellSize = Math.min(cellW, cellH);
  const commitThreshold = Math.max(14, Math.min(38, cellSize * 0.22));
  const previewThreshold = Math.max(6, commitThreshold * 0.45);
  return { cellSize, commitThreshold, previewThreshold };
}

export function interpretSwipe(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  bounds: Bounds,
  numRows: number,
  numCols: number,
  minDistance: number,
): SwipeResult | null {
  if (
    startX < bounds.left ||
    startX > bounds.right ||
    startY < bounds.top ||
    startY > bounds.bottom
  ) {
    return null;
  }

  const dx = endX - startX;
  const dy = endY - startY;
  const dist = Math.hypot(dx, dy);
  if (dist < minDistance) {
    return null;
  }

  // Angle relative to positive X axis, folded into [-PI/2, PI/2]
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  const angleFromHorizontal = Math.atan2(absDy, absDx);
  const angleFromVertical = Math.atan2(absDx, absDy);

  let axis: Axis;
  if (angleFromHorizontal <= ALLOWED_ANGLE_ERROR_RAD) {
    axis = Axis.HORIZONTAL;
  } else if (angleFromVertical <= ALLOWED_ANGLE_ERROR_RAD) {
    axis = Axis.VERTICAL;
  } else {
    return null;
  }

  const direction =
    axis === Axis.HORIZONTAL
      ? dx > 0
        ? Direction.FORWARD
        : Direction.BACKWARD
      : dy > 0
        ? Direction.FORWARD
        : Direction.BACKWARD;

  const rawOffset =
    axis === Axis.HORIZONTAL
      ? Math.floor((numRows * (startY - bounds.top)) / boundsHeight(bounds))
      : Math.floor((numCols * (startX - bounds.left)) / boundsWidth(bounds));

  const maxOffset = (axis === Axis.HORIZONTAL ? numRows : numCols) - 1;
  const offset = Math.max(0, Math.min(maxOffset, rawOffset));

  const cellSpan =
    axis === Axis.HORIZONTAL
      ? boundsWidth(bounds) / numCols
      : boundsHeight(bounds) / numRows;
  const directionalDist = axis === Axis.HORIZONTAL ? absDx : absDy;
  const progress = Math.min(0.65, directionalDist / Math.max(1, cellSpan));

  return { axis, direction, offset, progress };
}

export interface SwipeHandlers {
  getBounds: () => Bounds;
  getGridSize: () => { numRows: number; numCols: number };
  onPreview: (result: SwipeResult) => void;
  onCancelPreview: () => void;
  onCommit: (result: SwipeResult) => void;
}

export function attachSwipeController(
  canvas: HTMLCanvasElement,
  handlers: SwipeHandlers,
): () => void {
  let activePointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let rectLeft = 0;
  let rectTop = 0;

  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (activePointerId !== null) return;
    const rect = canvas.getBoundingClientRect();
    rectLeft = rect.left;
    rectTop = rect.top;
    const x = e.clientX - rectLeft;
    const y = e.clientY - rectTop;
    const bounds = handlers.getBounds();
    if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) {
      return;
    }
    activePointerId = e.pointerId;
    startX = x;
    startY = y;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-dragging');
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== activePointerId) return;
    const x = e.clientX - rectLeft;
    const y = e.clientY - rectTop;
    const bounds = handlers.getBounds();
    const { numRows, numCols } = handlers.getGridSize();
    const { previewThreshold } = computeSwipeThresholds(bounds, numRows, numCols);
    const result = interpretSwipe(
      startX,
      startY,
      x,
      y,
      bounds,
      numRows,
      numCols,
      previewThreshold,
    );
    if (result) {
      handlers.onPreview(result);
    } else {
      handlers.onCancelPreview();
    }
  };

  const finishGesture = (e: PointerEvent, commit: boolean) => {
    if (e.pointerId !== activePointerId) return;
    activePointerId = null;
    canvas.classList.remove('is-dragging');
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }

    if (commit) {
      const x = e.clientX - rectLeft;
      const y = e.clientY - rectTop;
      const bounds = handlers.getBounds();
      const { numRows, numCols } = handlers.getGridSize();
      const { commitThreshold } = computeSwipeThresholds(bounds, numRows, numCols);
      const result = interpretSwipe(
        startX,
        startY,
        x,
        y,
        bounds,
        numRows,
        numCols,
        commitThreshold,
      );
      if (result) {
        handlers.onCommit(result);
      }
    }
    handlers.onCancelPreview();
  };

  const onPointerUp = (e: PointerEvent) => finishGesture(e, true);
  const onPointerCancel = (e: PointerEvent) => finishGesture(e, false);

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);

  return () => {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerCancel);
  };
}
