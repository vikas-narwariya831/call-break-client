import React from 'react';

// Small cartoon portraits drawn in SVG, picked from the player's name
const LOOKS = [
  { bg: '#2563eb', skin: '#f1c27d', hair: '#2b1b12', shirt: '#f59e0b', style: 'short' },
  { bg: '#9333ea', skin: '#e0ac69', hair: '#111111', shirt: '#10b981', style: 'turban' },
  { bg: '#0d9488', skin: '#ffdbac', hair: '#6b3f1d', shirt: '#ef4444', style: 'spiky' },
  { bg: '#db2777', skin: '#f1c27d', hair: '#3b1f14', shirt: '#6366f1', style: 'long' },
  { bg: '#b91c1c', skin: '#c68642', hair: '#0f0f0f', shirt: '#e5e7eb', style: 'moustache' },
  { bg: '#ca8a04', skin: '#ffdbac', hair: '#1c1917', shirt: '#1d4ed8', style: 'spiky' },
  { bg: '#475569', skin: '#e0ac69', hair: '#451a03', shirt: '#f43f5e', style: 'short' }
];

// Looks the bots don't use, so people never look like a bot
const HUMAN_LOOKS = [LOOKS[0], LOOKS[5], LOOKS[6]];

const NAMED = { Aryan: 2, Kabir: 1, Rohan: 4, Simran: 3 };

const pickLook = (name = '') => {
  const first = name.split(' ')[0];
  if (Object.hasOwn(NAMED, first)) return LOOKS[NAMED[first]];
  const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return HUMAN_LOOKS[hash % HUMAN_LOOKS.length];
};

export const Avatar = ({ name, avatar, className = '' }) => {
  const { bg, skin, hair, shirt, style } = LOOKS[avatar] || pickLook(name);

  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label={name}>
      <rect width="64" height="64" fill={bg} />
      {style === 'long' && <path d="M14 30 C14 6 50 6 50 30 L52 52 L12 52 Z" fill={hair} />}
      <path d="M10 64 C12 46 52 46 54 64 Z" fill={shirt} />
      <rect x="27" y="40" width="10" height="9" rx="4" fill={skin} />
      <ellipse cx="32" cy="29" rx="14" ry="16" fill={skin} />
      {(style === 'short' || style === 'moustache') && <path d="M18 27 C16 8 48 8 46 27 C42 17 24 20 18 27 Z" fill={hair} />}
      {style === 'spiky' && <path d="M17 28 L16 15 L24 18 L27 8 L33 15 L41 9 L41 17 L49 17 L46 28 C40 19 25 20 17 28 Z" fill={hair} />}
      {style === 'long' && <path d="M18 27 C18 10 46 10 46 27 C38 25 30 20 28 16 C27 21 23 25 18 27 Z" fill={hair} />}
      {style === 'turban' && (
        <>
          <path d="M16 25 C14 2 50 2 48 25 C40 17 24 17 16 25 Z" fill="#f97316" />
          <path d="M17 22 C26 12 38 10 47 20" stroke="#c2410c" strokeWidth="2" fill="none" />
          <path d="M20 34 C22 50 42 50 44 34 C40 42 24 42 20 34 Z" fill={hair} />
        </>
      )}
      <circle cx="26.5" cy="29" r="2" fill="#1f1308" />
      <circle cx="37.5" cy="29" r="2" fill="#1f1308" />
      {style === 'moustache' && <path d="M32 35 C28 33 24 35 23 38 C27 38 30 38 32 36 C34 38 37 38 41 38 C40 35 36 33 32 35 Z" fill={hair} />}
      <path d="M27 39 Q32 43 37 39" stroke="#7c2d12" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
};
