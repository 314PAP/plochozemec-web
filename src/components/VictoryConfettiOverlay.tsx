import React, { useMemo } from 'react';

const CONFETTI_COLORS = ['#FFD600', '#39E75F', '#00E5FF', '#FF4D9A', '#A78BFA', '#FFF8C4'];

export const VictoryConfettiOverlay: React.FC = () => {
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        left: (i * 23.7 + 4) % 98,
        delay: (i % 10) * 0.22,
        duration: 2.6 + (i % 5) * 0.45,
        size: 7 + (i % 4) * 3,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        isRound: i % 3 === 0,
        drift: i % 2 === 0 ? 18 : -18,
      })),
    []
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      {pieces.map((p, idx) => (
        <span
          key={idx}
          className="confetti-piece absolute -top-5"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.isRound ? p.size : p.size * 0.55}px`,
            borderRadius: p.isRound ? '9999px' : '2px',
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            opacity: 0.92,
            transform: `translateX(${p.drift}px)`,
          }}
        />
      ))}
    </div>
  );
};
