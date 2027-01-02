export interface ScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SignpostPoint {
  x: number;
}

export function filterNonOverlappingSignposts<T extends SignpostPoint>(
  signposts: T[],
  reservedWorldXs: number[],
  minGapPx = 120
): T[] {
  if (reservedWorldXs.length === 0) return signposts;
  return signposts.filter((s) =>
    reservedWorldXs.every((rx) => Math.abs(s.x - rx) > minGapPx)
  );
}

export function rectsOverlap(a: ScreenRect, b: ScreenRect, pad = 6): boolean {
  return !(
    a.left + a.width + pad < b.left ||
    b.left + b.width + pad < a.left ||
    a.top + a.height + pad < b.top ||
    b.top + b.height + pad < a.top
  );
}

export interface SignBoardLayoutInput {
  viewWidth: number;
  viewHeight?: number;
  bottomClearancePx?: number;
  anchorScreenX: number;
  groundScreenY: number;
  textWidth: number;
  fontSize: number;
  scale: number;
  verticalOffsetPx: number;
  avoidPlayerScreenX?: number | null;
}

export function computeSignBoardBox(input: SignBoardLayoutInput): ScreenRect & { postX: number } {
  const s = Math.max(0.7, input.scale);
  const boardW = Math.min(input.viewWidth * 0.44, Math.max(92, input.textWidth + 20));
  const boardH = input.fontSize + 13;
  const postH = 46 * s;

  let desiredCenterX = input.anchorScreenX;
  if (input.avoidPlayerScreenX !== null && input.avoidPlayerScreenX !== undefined) {
    const minClear = boardW * 0.5 + 34 * s;
    if (desiredCenterX - input.avoidPlayerScreenX < minClear && desiredCenterX >= input.avoidPlayerScreenX - 24 * s) {
      desiredCenterX = input.avoidPlayerScreenX + minClear;
    }
  }

  const rawTop = input.groundScreenY - postH - boardH;
  const hudFloor = input.viewHeight !== undefined && input.viewHeight <= 260 ? 28 : 54;
  const minScreenY = hudFloor - input.verticalOffsetPx;
  const maxLocalBottom =
    input.viewHeight !== undefined
      ? input.viewHeight - (input.bottomClearancePx ?? 0) - input.verticalOffsetPx
      : Number.POSITIVE_INFINITY;
  const maxTop = Math.max(minScreenY, maxLocalBottom - boardH);
  const top = Math.max(minScreenY, Math.min(maxTop, rawTop));
  const left = Math.max(10, Math.min(input.viewWidth - boardW - 10, desiredCenterX - boardW * 0.5));
  const postX = Math.max(left + 12, Math.min(left + boardW - 12, input.anchorScreenX));

  return { left, top, width: boardW, height: boardH, postX };
}

export interface NpcBubbleLayoutInput {
  viewWidth: number;
  viewHeight?: number;
  bottomClearancePx?: number;
  npcScreenX: number;
  npcGroundY: number;
  textWidth: number;
  fontSize: number;
  scale: number;
  verticalOffsetPx: number;
  reservedBoxes: ScreenRect[];
}

export function computeNpcBubbleBox(input: NpcBubbleLayoutInput): ScreenRect & { tailX: number } {
  const s = Math.max(0.72, input.scale);
  const width = Math.min(input.viewWidth - 20, Math.max(132, input.textWidth + 22));
  const height = input.fontSize + 16;
  const hudFloor = input.viewHeight !== undefined && input.viewHeight <= 260 ? 28 : 54;
  const minTop = hudFloor - input.verticalOffsetPx;
  const tailSpace = 10;
  const maxLocalBottom =
    input.viewHeight !== undefined
      ? input.viewHeight - (input.bottomClearancePx ?? 0) - input.verticalOffsetPx
      : Number.POSITIVE_INFINITY;
  const maxTop = Math.max(minTop, maxLocalBottom - height - tailSpace);

  let top = Math.max(minTop, Math.min(maxTop, input.npcGroundY - 56 * s - height));
  let left = Math.max(10, Math.min(input.viewWidth - width - 10, input.npcScreenX - width * 0.5));

  const candidate: ScreenRect = { left, top, width, height };
  for (const box of input.reservedBoxes) {
    if (rectsOverlap(candidate, box, 6)) {
      const liftedTop = box.top - height - 10;
      if (liftedTop >= minTop) {
        top = Math.min(maxTop, liftedTop);
        candidate.top = top;
      } else {
        const pushRight = box.left + box.width + 10;
        if (pushRight + width <= input.viewWidth - 10) {
          left = pushRight;
          candidate.left = left;
        } else {
          const pushLeft = box.left - width - 10;
          if (pushLeft >= 10) {
            left = pushLeft;
            candidate.left = left;
          }
        }
      }
    }
  }

  top = Math.max(minTop, Math.min(maxTop, top));
  const tailX = Math.max(left + 16, Math.min(left + width - 16, input.npcScreenX));
  return { left, top, width, height, tailX };
}
