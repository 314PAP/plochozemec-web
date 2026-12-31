import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { strings } from '../i18n/locale';

export interface TouchGamepadOverlayProps {
  onMoveChange: (dir: number) => void;
  onJumpChange: (pressed: boolean) => void;
  onSlap: () => void;
  slapCooldownFraction: number;
}

export const TouchGamepadOverlay: React.FC<TouchGamepadOverlayProps> = ({
  onMoveChange,
  onJumpChange,
  onSlap,
  slapCooldownFraction,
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

  const btnBase =
    'flex items-center justify-center rounded-2xl border-2 font-body font-extrabold select-none touch-none transition-transform duration-75 backdrop-blur-sm shadow-lg';

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between"
      style={{
        paddingLeft: 'max(0.85rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.85rem, env(safe-area-inset-right))',
        paddingBottom: 'max(0.65rem, env(safe-area-inset-bottom))',
      }}
    >
      {/* Left/Right D-pad — larger comfortable touch targets */}
      <div className="pointer-events-auto flex items-center gap-[clamp(0.6rem,1.8vw,1.1rem)]">
        <button
          type="button"
          onPointerDown={handleLeftDown}
          onPointerUp={handleLeftUp}
          onPointerCancel={handleLeftUp}
          aria-label="Left"
          className={`${btnBase} ${
            leftActive
              ? 'scale-95 border-[#00E5FF] bg-[#00E5FF]/40 text-white shadow-[0_0_22px_rgba(0,229,255,0.5)]'
              : 'border-[#00E5FF]/65 bg-[#0B1726]/72 text-[#5CEEFF]'
          }`}
          style={{
            width: 'clamp(3.6rem, 15vh, 5.2rem)',
            height: 'clamp(3.6rem, 15vh, 5.2rem)',
          }}
        >
          <ChevronLeft className="h-[clamp(1.9rem,7vh,2.7rem)] w-[clamp(1.9rem,7vh,2.7rem)]" />
        </button>
        <button
          type="button"
          onPointerDown={handleRightDown}
          onPointerUp={handleRightUp}
          onPointerCancel={handleRightUp}
          aria-label="Right"
          className={`${btnBase} ${
            rightActive
              ? 'scale-95 border-[#00E5FF] bg-[#00E5FF]/40 text-white shadow-[0_0_22px_rgba(0,229,255,0.5)]'
              : 'border-[#00E5FF]/65 bg-[#0B1726]/72 text-[#5CEEFF]'
          }`}
          style={{
            width: 'clamp(3.6rem, 15vh, 5.2rem)',
            height: 'clamp(3.6rem, 15vh, 5.2rem)',
          }}
        >
          <ChevronRight className="h-[clamp(1.9rem,7vh,2.7rem)] w-[clamp(1.9rem,7vh,2.7rem)]" />
        </button>
      </div>

      {/* Action buttons: Slap + Jump — larger and crisp labels */}
      <div className="pointer-events-auto flex items-center gap-[clamp(0.6rem,1.8vw,1.1rem)]">
        <button
          type="button"
          onPointerDown={handleSlapDown}
          onPointerUp={handleSlapUp}
          onPointerCancel={handleSlapUp}
          onPointerLeave={handleSlapUp}
          className={`${btnBase} relative overflow-hidden ${
            slapActive
              ? 'scale-95 border-[#FFD600] bg-[#FF3D57]/65 text-white shadow-[0_0_24px_rgba(255,61,87,0.55)]'
              : 'border-[#FF4D6A]/85 bg-[#3B0F1D]/78 text-[#FFE875]'
          }`}
          style={{
            width: 'clamp(4.1rem, 16.5vh, 5.7rem)',
            height: 'clamp(3.6rem, 15vh, 5.2rem)',
            fontSize: 'clamp(0.84rem, 2.3vh, 1.08rem)',
          }}
        >
          {slapCooldownFraction > 0.02 && (
            <span
              className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#080E17]/65"
              style={{ height: `${Math.round(slapCooldownFraction * 100)}%` }}
            />
          )}
          <span className="relative z-10">{s.ctrlSlap}</span>
        </button>

        <button
          type="button"
          onPointerDown={handleJumpDown}
          onPointerUp={handleJumpUp}
          onPointerCancel={handleJumpUp}
          className={`${btnBase} ${
            jumpActive
              ? 'scale-95 border-[#39E75F] bg-[#39E75F]/45 text-white shadow-[0_0_22px_rgba(57,231,95,0.5)]'
              : 'border-[#39E75F]/80 bg-[#0C2A1A]/76 text-[#7DFF9C]'
          }`}
          style={{
            width: 'clamp(4.1rem, 16.5vh, 5.7rem)',
            height: 'clamp(3.6rem, 15vh, 5.2rem)',
            fontSize: 'clamp(0.84rem, 2.3vh, 1.08rem)',
          }}
        >
          {s.ctrlJump}
        </button>
      </div>
    </div>
  );
};
