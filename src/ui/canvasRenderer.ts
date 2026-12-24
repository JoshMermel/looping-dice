import { ThemeMode } from '../data/strings';
import { GameBoard } from '../engine/board';
import { GameCell } from '../engine/cell';
import { ECCENTRICITY_THRESHOLD } from '../engine/gameSession';
import { Bounds, boundsHeight, boundsWidth, mod } from '../engine/types';

interface Palette {
  cellColors: [string, string, string, string, string, string];
  pipColor: string;
  bondColor: string;
  backgroundColor: string;
  legendBackground: string;
  pillarBg: string;
  pillarStroke: string;
  pillarIcon: string;
}

const LIGHT_PALETTE: Palette = {
  cellColors: ['#FF4242', '#A691AE', '#235FA4', '#6FDE6E', '#000000', '#E8F086'],
  pipColor: '#FFFFFF',
  bondColor: '#000000',
  backgroundColor: '#FFFFFF',
  legendBackground: '#F5F0F0',
  pillarBg: '#57534E',
  pillarStroke: '#292524',
  pillarIcon: '#F5F5F4',
};

const DARK_PALETTE: Palette = {
  cellColors: ['#FF4242', '#A691AE', '#235FA4', '#6FDE6E', '#FFFFFF', '#E8F086'],
  pipColor: '#2E2C27',
  bondColor: '#FFFFFF',
  backgroundColor: '#2E2C27',
  legendBackground: '#0E1717',
  pillarBg: '#46433D',
  pillarStroke: '#78716C',
  pillarIcon: '#E7E5E4',
};

function getPalette(theme: ThemeMode): Palette {
  return theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
}

// Exact Material icon SVG paths (24x24 viewBox) from Android res/drawable/ic_baseline_*_24.xml
const ICON_PATH_DATA = {
  lock: 'M18,8h-1L17,6c0,-2.76 -2.24,-5 -5,-5S7,3.24 7,6v2L6,8c-1.1,0 -2,0.9 -2,2v10c0,1.1 0.9,2 2,2h12c1.1,0 2,-0.9 2,-2L20,10c0,-1.1 -0.9,-2 -2,-2zM12,17c-1.1,0 -2,-0.9 -2,-2s0.9,-2 2,-2 2,0.9 2,2 -0.9,2 -2,2zM15.1,8L8.9,8L8.9,6c0,-1.71 1.39,-3.1 3.1,-3.1 1.71,0 3.1,1.39 3.1,3.1v2z',
  key: 'M12.65,10C11.83,7.67 9.61,6 7,6c-3.31,0 -6,2.69 -6,6s2.69,6 6,6c2.61,0 4.83,-1.67 5.65,-4H17v4h4v-4h2v-4H12.65zM7,14c-1.1,0 -2,-0.9 -2,-2s0.9,-2 2,-2 2,0.9 2,2 -0.9,2 -2,2z',
  hArrow: 'M6.99,11L3,15l3.99,4v-3H14v-2H6.99v-3zM21,9l-3.99,-4v3H10v2h7.01v3L21,9z',
  vArrow: 'M16,17.01V10h-2v7.01h-3L15,21l4,-3.99h-3zM9,3L5,6.99h3V14h2V6.99h3L9,3z',
  lightning: 'M7,2v11h3v9l7,-12h-4l4,-8z',
  weight: 'M12 3a3.5 3.5 0 0 0-3.5 3.5c0 .93.36 1.77.96 2.4L6.8 10.5A2 2 0 0 0 5.5 12.1L4.2 19a2 2 0 0 0 1.97 2.35h11.66A2 2 0 0 0 19.8 19l-1.3-6.9a2 2 0 0 0-1.3-1.6l-2.66-1.6a3.48 3.48 0 0 0 .96-2.4A3.5 3.5 0 0 0 12 3zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
  mirror: 'M15 21h2v-2h-2v2zm4-12h2V7h-2v2zM3 5v14c0 1.1.9 2 2 2h4v-2H5V5h4V3H5c-1.1 0-2 .9-2 2zm16-2v2h2c0-1.1-.9-2-2-2zm-8 20h2V1h-2v22zm8-6h2v-2h-2v2zM15 5h2V3h-2v2zm4 8h2v-2h-2v2zm0 8c1.1 0 2-.9 2-2h-2v2z',
  pillar: 'M3 19h18v2H3v-2zm2-2h3.5v-5.5C8.5 9.57 10.07 8 12 8s3.5 1.57 3.5 3.5V17H19V9.5C19 5.91 15.87 3 12 3S5 5.91 5 9.5V17z',
} as const;

type IconName = keyof typeof ICON_PATH_DATA;

let cachedPaths: Record<IconName, Path2D> | null = null;

function getIconPath(name: IconName): Path2D {
  if (!cachedPaths) {
    cachedPaths = {
      lock: new Path2D(ICON_PATH_DATA.lock),
      key: new Path2D(ICON_PATH_DATA.key),
      hArrow: new Path2D(ICON_PATH_DATA.hArrow),
      vArrow: new Path2D(ICON_PATH_DATA.vArrow),
      lightning: new Path2D(ICON_PATH_DATA.lightning),
      weight: new Path2D(ICON_PATH_DATA.weight),
      mirror: new Path2D(ICON_PATH_DATA.mirror),
      pillar: new Path2D(ICON_PATH_DATA.pillar),
    };
  }
  return cachedPaths[name];
}

const PIP_OFFSETS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [],
  [[0.5, 0.5]],
  [
    [1 / 3, 1 / 3],
    [2 / 3, 2 / 3],
  ],
  [
    [0.25, 0.75],
    [0.5, 0.5],
    [0.75, 0.25],
  ],
  [
    [0.25, 0.25],
    [0.25, 0.75],
    [0.75, 0.25],
    [0.75, 0.75],
  ],
  [
    [0.25, 0.25],
    [0.25, 0.75],
    [0.5, 0.5],
    [0.75, 0.25],
    [0.75, 0.75],
  ],
  [
    [0.25, 0.25],
    [0.25, 0.5],
    [0.25, 0.75],
    [0.75, 0.25],
    [0.75, 0.5],
    [0.75, 0.75],
  ],
];

export function computeBoardBounds(
  containerWidth: number,
  containerHeight: number,
  numRows: number,
  numCols: number,
  margin = 4,
  maxCellSize = Infinity,
): Bounds {
  const availW = Math.max(1, containerWidth - margin * 2);
  const availH = Math.max(1, containerHeight - margin * 2);
  const cellSize = Math.min(availW / numCols, availH / numRows, maxCellSize);
  const boardW = cellSize * numCols;
  const boardH = cellSize * numRows;
  const left = (containerWidth - boardW) / 2;
  const top = (containerHeight - boardH) / 2;
  return {
    left,
    top,
    right: left + boardW,
    bottom: top + boardH,
  };
}

function buildRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(left + r, top);
  ctx.arcTo(left + width, top, left + width, top + height, r);
  ctx.arcTo(left + width, top + height, left, top + height, r);
  ctx.arcTo(left, top + height, left, top, r);
  ctx.arcTo(left, top, left + width, top, r);
  ctx.closePath();
}

function drawIcon(
  ctx: CanvasRenderingContext2D,
  icon: IconName,
  left: number,
  top: number,
  right: number,
  bottom: number,
  color: string,
): void {
  const w = right - left;
  const h = bottom - top;
  if (w <= 0 || h <= 0) return;
  ctx.save();
  ctx.translate(left, top);
  ctx.scale(w / 24, h / 24);
  ctx.fillStyle = color;
  ctx.fill(getIconPath(icon));
  ctx.restore();
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function drawLineClamped(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  bounds: Bounds,
): void {
  const bx0 = clamp(x0, bounds.left, bounds.right);
  const bx1 = clamp(x1, bounds.left, bounds.right);
  const by0 = clamp(y0, bounds.top, bounds.bottom);
  const by1 = clamp(y1, bounds.top, bounds.bottom);

  let diffs = 0;
  if (x0 !== bx0) diffs++;
  if (x1 !== bx1) diffs++;
  if (y0 !== by0) diffs++;
  if (y1 !== by1) diffs++;

  if (diffs < 2) {
    ctx.beginPath();
    ctx.moveTo(bx0, by0);
    ctx.lineTo(bx1, by1);
    ctx.stroke();
  }
}

/**
 * Draws a single cell copy at its full unclamped geometry (left..right, top..bottom).
 * Because renderBoard() clips the canvas context to the board's outer bounds, any
 * cell crossing an edge keeps its exact full corner radius on the unclipped side and
 * is sliced cleanly flat right at the board boundary.
 */
function drawCellInstance(
  ctx: CanvasRenderingContext2D,
  cell: GameCell,
  left: number,
  top: number,
  right: number,
  bottom: number,
  bounds: Bounds,
  padding: number,
  palette: Palette,
): void {
  const fullW = right - left;
  const fullH = bottom - top;
  if (fullW <= 0 || fullH <= 0) return;

  const visibleLeft = Math.max(left, bounds.left);
  const visibleTop = Math.max(top, bounds.top);
  const visibleRight = Math.min(right, bounds.right);
  const visibleBottom = Math.min(bottom, bounds.bottom);

  const visibleW = visibleRight - visibleLeft;
  const visibleH = visibleBottom - visibleTop;
  if (visibleW <= 0 || visibleH <= 0) return;

  // Suppress tiny opposite-edge slivers caused by easeOutBack overshoot past 1.0
  if (
    visibleW / fullW < ECCENTRICITY_THRESHOLD ||
    visibleH / fullH < ECCENTRICITY_THRESHOLD
  ) {
    return;
  }

  const { config } = cell;
  const isSquare = config.isEnabler || config.isFixed || config.isHeavy || config.isPillar;

  // Draw cell background (outer board clip in renderBoard handles seam slicing;
  // all pips and icons sit comfortably inside the cell boundary without per-cell clipping).
  if (config.isPillar) {
    buildRoundedRectPath(ctx, left, top, fullW, fullH, fullH / 8);
    ctx.fillStyle = palette.pillarBg;
    ctx.fill();
    ctx.strokeStyle = palette.pillarStroke;
    ctx.lineWidth = Math.max(1.5, fullW * 0.045);
    ctx.stroke();
  } else {
    ctx.fillStyle = palette.cellColors[config.color] ?? palette.cellColors[0];
    if (isSquare) {
      ctx.fillRect(left, top, fullW, fullH);
    } else {
      buildRoundedRectPath(ctx, left, top, fullW, fullH, fullH / 4);
      ctx.fill();
    }
  }

  if (cell.shouldDrawKey) {
    drawIcon(ctx, 'key', left, top, right, bottom, palette.pipColor);
  } else if (cell.shouldDrawLock) {
    const lockColor = config.isPillar ? palette.pillarIcon : palette.pipColor;
    drawIcon(ctx, 'lock', left, top, right, bottom, lockColor);
  } else if (config.isPillar) {
    const pad = fullW * 0.16;
    drawIcon(ctx, 'pillar', left + pad, top + pad, right - pad, bottom - pad, palette.pillarIcon);
  } else if (config.isLightning) {
    drawIcon(ctx, 'lightning', left, top, right, bottom, palette.pipColor);
  } else if (config.isMirror) {
    const pad = fullW * 0.14;
    drawIcon(ctx, 'mirror', left + pad, top + pad, right - pad, bottom - pad, palette.pipColor);
  } else if (config.isHeavy) {
    const pad = fullW * 0.14;
    drawIcon(ctx, 'weight', left + pad, top + pad, right - pad, bottom - pad, palette.pipColor);
  } else if (config.isHoriz) {
    drawIcon(ctx, 'hArrow', left, top, right, bottom, palette.pipColor);
  } else if (config.isVert) {
    drawIcon(ctx, 'vArrow', left, top, right, bottom, palette.pipColor);
  } else if (config.isFixed && config.numPips === 0) {
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const r = fullW / 4;
    drawIcon(ctx, 'lock', cx - r, cy - r, cx + r, cy + r, palette.pipColor);
  } else {
    const offsets = PIP_OFFSETS[config.numPips];
    if (offsets && offsets.length > 0) {
      const pipRadius = fullW / 9;
      ctx.fillStyle = palette.pipColor;
      for (const [ox, oy] of offsets) {
        const px = left + ox * fullW;
        const py = top + oy * fullH;
        if (isSquare) {
          ctx.fillRect(px - pipRadius, py - pipRadius, pipRadius * 2, pipRadius * 2);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, pipRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // Bonds extend across the padding gap into neighboring cells, clipped to board bounds
  if (
    config.hasBondUp ||
    config.hasBondDown ||
    config.hasBondLeft ||
    config.hasBondRight
  ) {
    const pipX = (right + left) / 2;
    const pipY = (bottom + top) / 2;
    const bondLen = fullH + padding;

    ctx.save();
    ctx.strokeStyle = palette.bondColor;
    ctx.lineWidth = fullW / 6;
    ctx.lineCap = 'round';
    if (config.hasBondUp) {
      drawLineClamped(ctx, pipX, pipY, pipX, pipY - bondLen, bounds);
    }
    if (config.hasBondDown) {
      drawLineClamped(ctx, pipX, pipY, pipX, pipY + bondLen, bounds);
    }
    if (config.hasBondLeft) {
      drawLineClamped(ctx, pipX, pipY, pipX - bondLen, pipY, bounds);
    }
    if (config.hasBondRight) {
      drawLineClamped(ctx, pipX, pipY, pipX + bondLen, pipY, bounds);
    }
    ctx.restore();
  }
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  cell: GameCell,
  bounds: Bounds,
  padding: number,
  palette: Palette,
): void {
  const w = boundsWidth(bounds);
  const h = boundsHeight(bounds);

  // Normalize position into [0, numCols) x [0, numRows) so multi-cell shifts
  // (e.g. Lightning moves on 2x2/3x3 boards) always wrap cleanly across the seam.
  const ux = mod(cell.x + cell.offsetX, cell.numCols);
  const uy = mod(cell.y + cell.offsetY, cell.numRows);

  const left = (w * ux) / cell.numCols + padding + bounds.left;
  const right = (w * (ux + 1)) / cell.numCols - padding + bounds.left;
  const top = (h * uy) / cell.numRows + padding + bounds.top;
  const bottom = (h * (uy + 1)) / cell.numRows - padding + bounds.top;

  drawCellInstance(ctx, cell, left, top, right, bottom, bounds, padding, palette);

  const wrapsX = right > bounds.right;
  const wrapsY = bottom > bounds.bottom;

  if (wrapsX) {
    drawCellInstance(ctx, cell, left - w, top, right - w, bottom, bounds, padding, palette);
  }
  if (wrapsY) {
    drawCellInstance(ctx, cell, left, top - h, right, bottom - h, bounds, padding, palette);
  }
  if (wrapsX && wrapsY) {
    drawCellInstance(
      ctx,
      cell,
      left - w,
      top - h,
      right - w,
      bottom - h,
      bounds,
      padding,
      palette,
    );
  }
}

export function renderBoard(
  ctx: CanvasRenderingContext2D,
  board: GameBoard,
  bounds: Bounds,
  padding: number,
  theme: ThemeMode,
): void {
  const palette = getPalette(theme);
  ctx.save();
  ctx.beginPath();
  ctx.rect(bounds.left, bounds.top, boundsWidth(bounds), boundsHeight(bounds));
  ctx.clip();

  // Draw moving dice first, then stationary Pillar arches on top so dice visibly tunnel underneath.
  let hasPillars = false;
  for (let row = 0; row < board.numRows; row++) {
    for (let col = 0; col < board.numCols; col++) {
      const cell = board.getCell(row, col);
      if (cell.isPillar()) {
        hasPillars = true;
      } else {
        drawCell(ctx, cell, bounds, padding, palette);
      }
    }
  }
  if (hasPillars) {
    for (let row = 0; row < board.numRows; row++) {
      for (let col = 0; col < board.numCols; col++) {
        const cell = board.getCell(row, col);
        if (cell.isPillar()) {
          drawCell(ctx, cell, bounds, padding, palette);
        }
      }
    }
  }

  ctx.restore();
}

export function syncCanvasSize(
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number,
): CanvasRenderingContext2D | null {
  const dpr = window.devicePixelRatio || 1;
  const targetW = Math.max(1, Math.round(cssWidth * dpr));
  const targetH = Math.max(1, Math.round(cssHeight * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}
