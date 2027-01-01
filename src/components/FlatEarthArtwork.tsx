import React from 'react';

export const FlatEarthEmblemSvg: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 128 128"
    xmlns="http://www.w3.org/2000/svg"
    shapeRendering="crispEdges"
    role="img"
    aria-label="Plochozemec Dominik Emblem"
    className={className}
  >
    <defs>
      <linearGradient id="emblemSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#060B13" />
        <stop offset="55%" stopColor="#0D1F38" />
        <stop offset="100%" stopColor="#0A3656" />
      </linearGradient>
      <radialGradient id="emblemDomeGlow" cx="50%" cy="62%" r="48%">
        <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.28" />
        <stop offset="70%" stopColor="#9D4EDD" stopOpacity="0.1" />
        <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Background */}
    <rect width="128" height="128" fill="url(#emblemSky)" />

    {/* Pixel stars */}
    <g fill="#F4F8FF">
      <rect x="14" y="14" width="2" height="2" opacity="0.9" />
      <rect x="34" y="10" width="2" height="2" opacity="0.65" />
      <rect x="62" y="8" width="4" height="4" fill="#FFD600" />
      <rect x="92" y="14" width="2" height="2" opacity="0.85" />
      <rect x="112" y="20" width="2" height="2" opacity="0.7" />
      <rect x="20" y="34" width="2" height="2" opacity="0.6" />
      <rect x="106" y="42" width="2" height="2" opacity="0.8" />
      <rect x="46" y="24" width="2" height="2" fill="#A8E6FF" />
      <rect x="82" y="26" width="2" height="2" fill="#A8E6FF" />
    </g>

    {/* Sun & Moon local spotlights */}
    <rect x="24" y="44" width="12" height="12" fill="#FFD600" />
    <rect x="26" y="46" width="8" height="8" fill="#FFF3CC" />
    <rect x="92" y="40" width="10" height="10" fill="#A8E6FF" />
    <rect x="94" y="42" width="6" height="6" fill="#F4F8FF" />

    {/* Glass Dome glow & arch */}
    <circle cx="64" cy="78" r="52" fill="url(#emblemDomeGlow)" />
    <path
      d="M12 82 C12 36, 116 36, 116 82"
      fill="none"
      stroke="#00E5FF"
      strokeWidth="3"
      strokeOpacity="0.9"
    />
    <path
      d="M18 82 C18 44, 110 44, 110 82"
      fill="none"
      stroke="#A8E6FF"
      strokeWidth="1.5"
      strokeOpacity="0.35"
    />

    {/* Flat Earth underside & bedrock */}
    <rect x="14" y="88" width="100" height="10" fill="#3B2F2F" />
    <rect x="20" y="98" width="88" height="6" fill="#231D22" />
    <rect x="30" y="104" width="68" height="4" fill="#16141C" />

    {/* Antarctic Ice Wall rim */}
    <rect x="10" y="80" width="108" height="8" fill="#A8E6FF" />
    <rect x="14" y="80" width="16" height="4" fill="#F4F8FF" />
    <rect x="98" y="80" width="16" height="4" fill="#F4F8FF" />

    {/* Flat disk surface: ocean + green continents */}
    <rect x="18" y="82" width="92" height="6" fill="#0088CC" />
    <rect x="30" y="80" width="22" height="4" fill="#39E75F" />
    <rect x="64" y="79" width="30" height="5" fill="#39E75F" />
    <rect x="70" y="77" width="18" height="2" fill="#7BFF99" />

    {/* Pixel Dominik hero with cyan cap */}
    <g transform="translate(50, 42)">
      {/* Cap */}
      <rect x="6" y="4" width="16" height="4" fill="#00E5FF" />
      <rect x="4" y="8" width="22" height="3" fill="#0088CC" />
      {/* Face */}
      <rect x="6" y="11" width="14" height="10" fill="#FFCC99" />
      <rect x="10" y="14" width="2" height="3" fill="#080E17" />
      <rect x="16" y="14" width="2" height="3" fill="#080E17" />
      {/* Torso */}
      <rect x="6" y="21" width="14" height="11" fill="#FF3D57" />
      <rect x="8" y="23" width="10" height="4" fill="#FFD600" />
      {/* Legs */}
      <rect x="6" y="32" width="5" height="6" fill="#1F3550" />
      <rect x="15" y="32" width="5" height="6" fill="#1F3550" />
      <rect x="5" y="37" width="6" height="2" fill="#F4F8FF" />
      <rect x="15" y="37" width="6" height="2" fill="#F4F8FF" />
      {/* Fly swatter held high */}
      <rect x="20" y="18" width="4" height="4" fill="#FFCC99" />
      <rect x="22" y="10" width="3" height="12" fill="#8B5A2B" />
      <rect x="18" y="2" width="11" height="9" fill="#FF3D57" />
      <rect x="20" y="4" width="7" height="5" fill="#080E17" />
      <rect x="22" y="4" width="1" height="5" fill="#FFD600" />
      <rect x="24" y="4" width="1" height="5" fill="#FFD600" />
      <rect x="20" y="6" width="7" height="1" fill="#FFD600" />
    </g>

    {/* 0.00 deg bottom badge */}
    <rect x="38" y="111" width="52" height="11" rx="2" fill="#080E17" stroke="#00E5FF" strokeWidth="1.5" />
    <text
      x="64"
      y="119.5"
      textAnchor="middle"
      fill="#FFD600"
      fontFamily="monospace"
      fontWeight="bold"
      fontSize="7"
    >
      0.00° FLAT
    </text>
  </svg>
);

export const FlatEarthTitleBackdropSvg: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 1280 720"
    preserveAspectRatio="xMidYMid slice"
    xmlns="http://www.w3.org/2000/svg"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className={className}
  >
    <defs>
      <linearGradient id="bgSpace" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#050A12" />
        <stop offset="52%" stopColor="#0B1B33" />
        <stop offset="100%" stopColor="#07121F" />
      </linearGradient>
      <radialGradient id="domeAura" cx="50%" cy="66%" r="52%">
        <stop offset="0%" stopColor="#00E5FF" stopOpacity="0.32" />
        <stop offset="48%" stopColor="#9D4EDD" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#050A12" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="sunAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFD600" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#FFD600" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="moonAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#A8E6FF" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#A8E6FF" stopOpacity="0" />
      </radialGradient>
    </defs>

    <rect width="1280" height="720" fill="url(#bgSpace)" />

    {/* Starfield */}
    <g fill="#F4F8FF">
      <rect x="64" y="48" width="4" height="4" opacity="0.8" />
      <rect x="148" y="96" width="6" height="6" opacity="0.65" />
      <rect x="242" y="38" width="4" height="4" opacity="0.9" />
      <rect x="364" y="112" width="4" height="4" fill="#A8E6FF" opacity="0.85" />
      <rect x="492" y="54" width="6" height="6" fill="#FFD600" opacity="0.7" />
      <rect x="636" y="44" width="8" height="8" fill="#FFD600" />
      <rect x="784" y="76" width="4" height="4" opacity="0.9" />
      <rect x="912" y="42" width="6" height="6" fill="#A8E6FF" />
      <rect x="1044" y="118" width="4" height="4" opacity="0.85" />
      <rect x="1168" y="62" width="6" height="6" opacity="0.75" />
      <rect x="114" y="248" width="4" height="4" opacity="0.55" />
      <rect x="1142" y="264" width="4" height="4" opacity="0.6" />
      <rect x="312" y="208" width="4" height="4" opacity="0.5" />
      <rect x="954" y="220" width="4" height="4" opacity="0.5" />
    </g>

    {/* Soft aurora ribbon & glass dome */}
    <ellipse cx="640" cy="510" rx="590" ry="386" fill="url(#domeAura)" />
    <path
      d="M150 280 Q410 190, 640 245 T1130 270"
      fill="none"
      stroke="#39E75F"
      strokeWidth="24"
      strokeOpacity="0.09"
      strokeLinecap="round"
    />
    <path
      d="M70 520 C70 90, 1210 90, 1210 520"
      fill="none"
      stroke="#00E5FF"
      strokeWidth="6"
      strokeOpacity="0.68"
    />
    <path
      d="M120 520 C120 140, 1160 140, 1160 520"
      fill="none"
      stroke="#A8E6FF"
      strokeWidth="2"
      strokeOpacity="0.34"
    />

    {/* Local Sun & Moon */}
    <circle cx="290" cy="250" r="102" fill="url(#sunAura)" />
    <circle cx="290" cy="250" r="26" fill="#FFD600" />
    <circle cx="290" cy="250" r="16" fill="#FFF7D6" />

    <circle cx="990" cy="240" r="88" fill="url(#moonAura)" />
    <circle cx="990" cy="240" r="21" fill="#A8E6FF" />
    <circle cx="984" cy="236" r="12" fill="#F4F8FF" />

    {/* Layered clouds */}
    <g fill="#1A3A5A" opacity="0.68">
      <rect x="160" y="390" width="160" height="24" rx="12" />
      <rect x="190" y="370" width="100" height="20" rx="10" />
      <rect x="880" y="376" width="200" height="26" rx="13" />
      <rect x="920" y="354" width="120" height="22" rx="11" />
      <rect x="520" y="420" width="180" height="20" rx="10" />
    </g>

    {/* Flat Earth Ice Wall & Disk */}
    <rect x="40" y="514" width="1200" height="38" fill="#0088CC" />
    <rect x="40" y="514" width="1200" height="8" fill="#38BDF8" opacity="0.45" />
    <rect x="40" y="502" width="1200" height="16" fill="#A8E6FF" />
    <rect x="40" y="500" width="210" height="14" fill="#F4F8FF" />
    <rect x="1030" y="500" width="210" height="14" fill="#F4F8FF" />

    {/* Styled continents on the disk */}
    <rect x="280" y="492" width="220" height="22" rx="6" fill="#218B43" />
    <rect x="310" y="482" width="150" height="12" rx="5" fill="#39E75F" />
    <rect x="660" y="488" width="260" height="26" rx="6" fill="#218B43" />
    <rect x="700" y="476" width="180" height="14" rx="5" fill="#39E75F" />

    {/* Rocky underside */}
    <rect x="70" y="552" width="1140" height="62" fill="#232B3A" />
    <rect x="130" y="614" width="1020" height="48" fill="#141C2B" />
    <rect x="220" y="662" width="840" height="58" fill="#0B111E" />

    {/* Subtle retro horizon grid lines */}
    <g stroke="#00E5FF" strokeOpacity="0.16" strokeWidth="2">
      <line x1="0" y1="590" x2="1280" y2="590" />
      <line x1="0" y1="640" x2="1280" y2="640" />
      <line x1="0" y1="690" x2="1280" y2="690" />
      <line x1="640" y1="552" x2="640" y2="720" />
      <line x1="480" y1="552" x2="260" y2="720" />
      <line x1="800" y1="552" x2="1020" y2="720" />
      <line x1="300" y1="552" x2="0" y2="680" />
      <line x1="980" y1="552" x2="1280" y2="680" />
    </g>
  </svg>
);
