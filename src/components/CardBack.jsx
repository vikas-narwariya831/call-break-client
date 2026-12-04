import React, { useId } from 'react';
import clsx from 'clsx';

/**
 * Premium Casino Card Back — Pure SVG, pixel-perfect at any size.
 * Uses deep crimson or navy blue with gold guilloche lattice pattern.
 */
export const CardBack = ({
  height = '140px',
  color = 'red',
  className = ''
}) => {
  const isRed = color !== 'blue';
  const bgTop = isRed ? '#8b1a1a' : '#1e3a8a';
  const bgBot = isRed ? '#3b0808' : '#0f172a';
  // Unique per card: a shared id would resolve to a hidden (display: none) copy and paint nothing
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 70 100"
      style={{ height, aspectRatio: '70/100', display: 'block', flexShrink: 0 }}
      className={clsx('select-none', className)}
    >
      <defs>
        <linearGradient id={`cbg${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={bgTop}/>
          <stop offset="100%" stopColor={bgBot}/>
        </linearGradient>
        {/* Diagonal guilloche lines - 45deg */}
        <pattern id={`gla${id}`} x="0" y="0" width="5.66" height="5.66" patternUnits="userSpaceOnUse" patternTransform="rotate(45 35 50)">
          <line x1="0" y1="0" x2="0" y2="10" stroke="#d4a855" strokeWidth="0.45" strokeOpacity="0.55"/>
          <line x1="2.83" y1="0" x2="2.83" y2="10" stroke="#d4a855" strokeWidth="0.2" strokeOpacity="0.2"/>
        </pattern>
        {/* Diagonal guilloche lines - -45deg */}
        <pattern id={`glb${id}`} x="0" y="0" width="5.66" height="5.66" patternUnits="userSpaceOnUse" patternTransform="rotate(-45 35 50)">
          <line x1="0" y1="0" x2="0" y2="10" stroke="#d4a855" strokeWidth="0.45" strokeOpacity="0.45"/>
        </pattern>
        {/* Glass sheen */}
        <linearGradient id={`sh${id}`} x1="0%" y1="0%" x2="50%" y2="80%">
          <stop offset="0%" stopColor="white" stopOpacity="0.22"/>
          <stop offset="50%" stopColor="white" stopOpacity="0.04"/>
          <stop offset="100%" stopColor="white" stopOpacity="0"/>
        </linearGradient>
        <clipPath id={`cl${id}`}>
          <rect x="2.5" y="2.5" width="65" height="95" rx="3.5" ry="3.5"/>
        </clipPath>
      </defs>

      {/* White card border */}
      <rect x="0" y="0" width="70" height="100" rx="5" ry="5" fill="white"/>
      {/* Thin grey edge line */}
      <rect x="0" y="0" width="70" height="100" rx="5" ry="5" fill="none" stroke="#b0b0b0" strokeWidth="0.5"/>

      {/* Colored card body */}
      <rect x="2.5" y="2.5" width="65" height="95" rx="3.5" ry="3.5" fill={`url(#cbg${id})`}/>

      {/* Guilloche lattice (clipped inside card body) */}
      <rect x="2.5" y="2.5" width="65" height="95" rx="3.5" ry="3.5" fill={`url(#gla${id})`} clipPath={`url(#cl${id})`}/>
      <rect x="2.5" y="2.5" width="65" height="95" rx="3.5" ry="3.5" fill={`url(#glb${id})`} clipPath={`url(#cl${id})`}/>

      {/* Outer gold border */}
      <rect x="5" y="5" width="60" height="90" rx="2.5" ry="2.5" fill="none" stroke="#d4a855" strokeWidth="0.8" strokeOpacity="0.75"/>
      {/* Inner gold border (double line) */}
      <rect x="7" y="7" width="56" height="86" rx="2" ry="2" fill="none" stroke="#d4a855" strokeWidth="0.35" strokeOpacity="0.4"/>

      {/* Center medallion */}
      <circle cx="35" cy="50" r="12.5" fill="none" stroke="#d4a855" strokeWidth="0.9" strokeOpacity="0.75"/>
      <circle cx="35" cy="50" r="10.2" fill="rgba(0,0,0,0.4)" stroke="#d4a855" strokeWidth="0.4" strokeOpacity="0.45"/>

      {/* Spade emblem */}
      <g transform="translate(28.5, 43)">
        {/* body */}
        <path
          d="M6.5 0 C3.5 3.5 0 6.5 0 9.5 C0 11.5 1.5 13 3.5 13 C5 13 6 12 6.5 11.5 C7 12 8 13 9.5 13 C11.5 13 13 11.5 13 9.5 C13 6.5 9.5 3.5 6.5 0 Z"
          fill="#d4a855" fillOpacity="0.9"
        />
        {/* stem */}
        <path d="M4.5 11 L3 15 L10 15 L8.5 11 Z" fill="#d4a855" fillOpacity="0.9"/>
      </g>

      {/* Corner decorative pips */}
      <text x="10" y="14" textAnchor="middle" fontSize="6.5" fill="#d4a855" fillOpacity="0.65" fontFamily="Georgia, serif">♠</text>
      <text x="60" y="14" textAnchor="middle" fontSize="6.5" fill="#d4a855" fillOpacity="0.65" fontFamily="Georgia, serif">♠</text>
      <text x="10" y="92" textAnchor="middle" fontSize="6.5" fill="#d4a855" fillOpacity="0.65" fontFamily="Georgia, serif">♠</text>
      <text x="60" y="92" textAnchor="middle" fontSize="6.5" fill="#d4a855" fillOpacity="0.65" fontFamily="Georgia, serif">♠</text>

      {/* Glass sheen */}
      <rect x="2.5" y="2.5" width="65" height="95" rx="3.5" ry="3.5" fill={`url(#sh${id})`} clipPath={`url(#cl${id})`}/>
    </svg>
  );
};
