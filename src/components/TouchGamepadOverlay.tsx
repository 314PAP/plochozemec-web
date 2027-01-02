import React, { useRef, useState } from 'react';
import { ArrowUp, ChevronLeft, ChevronRight, Hand } from 'lucide-react';
import { strings } from '../i18n/locale';

export interface TouchGamepadOverlayProps {
  onMoveChange: (dir: number) => void;
  onJumpChange: (pressed: boolean) => void;
  onSlap: () => void;
  slapCooldownFraction: number;
  scale?: number;
  opacity?: number;
}

export const TouchGamepadOverlay: React.FC<TouchGamepadOverlayProps> = ({
  onMoveChange,
  onJumpChange,
  onSlap,
  slapCooldownFraction,
  scale = 1,
  opacity = 0.78,
}) => {
  const s = strings();
  const [leftActive, setLeftActive] = useState(false);
  const [rightActive, setRightActive] = useState(false);
  const [jumpActive, setJumpActive] = useState(false);
  const [slapActive, setSlapActive] = useState(false);
  const leftPtr = useRef<number | null>(null);
  const rightPtr = useRef<number | null>(null);
  const jumpPtr = useRef<number | null>(null);

  const emitDir = (l: boolean, r: boolean) => {
    if (l && !r) onMoveChange(-1);
    else if (r && !l) onMoveChange(1);
    else onMoveChange(0);
  };

  const handleLeftDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    leftPtr.current = e.pointerId;
    setLeftActive(true);
    emitDir(true, rightActive);
  };

  const handleLeftUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (leftPtr.current !== e.pointerId) return;
    leftPtr.current = null;
    setLeftActive(false);
    emitDir(false, rightActive);
  };

  const handleRightDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    rightPtr.current = e.pointerId;
    setRightActive(true);
    emitDir(leftActive, true);
  };

  const handleRightUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (rightPtr.current !== e.pointerId) return;
    rightPtr.current = null;
    setRightActive(false);
    emitDir(leftActive, false);
  };

  const handleJumpDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    jumpPtr.current = e.pointerId;
    setJumpActive(true);
    onJumpChange(true);
  };

  const handleJumpUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (jumpPtr.current !== e.pointerId) return;
    jumpPtr.current = null;
    setJumpActive(false);
    onJumpChange(false);
  };

  const handleSlapDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setSlapActive(true);
    onSlap();
  };

  const handleSlapUp = () => setSlapActive(false);

  return (
    <div
      className="touch-pad-wrap pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between"
      style={
        {
          paddingLeft: 'max(0.5rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.5rem, env(safe-area-inset-right))',
          paddingBottom: 'max(0.45rem, env(safe-area-inset-bottom))',
          '--touch-scale': String(scale),
          '--touch-opacity': String(opacity),
        } as React.CSSProperties
      }
    >
      {/* Left/Right compact translucent corner circles (52-60px visual, 34px ultra-short) */}
      <div className="touch-pad-group pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          data-active={leftActive}
          onPointerDown={handleLeftDown}
          onPointerUp={handleLeftUp}
          onPointerCancel={handleLeftUp}
          aria-label="Left"
          className="touch-pad-btn"
        >
          <ChevronLeft className="h-6 w-6" strokeWidth={2.4} />
        </button>
        <button
          type="button"
          data-active={rightActive}
          onPointerDown={handleRightDown}
          onPointerUp={handleRightUp}
          onPointerCancel={handleRightUp}
          aria-label="Right"
          className="touch-pad-btn"
        >
          <ChevronRight className="h-6 w-6" strokeWidth={2.4} />
        </button>
      </div>

      {/* Action buttons: Slap + Jump (icon only, translucent, snug right corner) */}
      <div className="touch-pad-group pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          data-active={slapActive}
          onPointerDown={handleSlapDown}
          onPointerUp={handleSlapUp}
          onPointerCancel={handleSlapUp}
          onPointerLeave={handleSlapUp}
          aria-label={s.ctrlSlap}
          className="touch-pad-btn touch-pad-slap overflow-hidden"
        >
          {slapCooldownFraction > 0.02 && (
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/45"
              style={{ height: `${Math.round(slapCooldownFraction * 100)}%` }}
            />
          )}
          <Hand className="relative z-10 h-5 w-5" strokeWidth={2.2} />
        </button>

        <button
          type="button"
          data-active={jumpActive}
          onPointerDown={handleJumpDown}
          onPointerUp={handleJumpUp}
          onPointerCancel={handleJumpUp}
          aria-label={s.ctrlJump}
          className="touch-pad-btn touch-pad-jump"
        >
          <ArrowUp className="h-6 w-6" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};
