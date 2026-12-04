import React from 'react';
import clsx from 'clsx';

// Crisp, perfectly balanced Suit Pips
export const SuitIcon = ({ suit, className = '' }) => {
  switch (suit) {
    case '♠':
      return (
        <svg viewBox="0 0 100 100" className={clsx('fill-current', className)}>
          <path d="M50 10 C34 32 14 50 14 68 C14 80 25 87 37 87 C45 87 50 82 50 82 C50 82 55 87 63 87 C75 87 86 80 86 68 C86 50 66 32 50 10 Z" />
          <path d="M46 76 L36 94 L64 94 L54 76 Z" />
        </svg>
      );
    case '♥':
      return (
        <svg viewBox="0 0 100 100" className={clsx('fill-current', className)}>
          <path d="M50 88 C18 60 8 42 8 26 C8 12 18 4 33 4 C42 4 47 8 50 14 C53 8 58 4 67 4 C82 4 92 12 92 26 C92 42 82 60 50 88 Z" />
        </svg>
      );
    case '♦':
      return (
        <svg viewBox="0 0 100 100" className={clsx('fill-current', className)}>
          <path d="M50 6 L90 50 L50 94 L10 50 Z" />
        </svg>
      );
    case '♣':
      return (
        <svg viewBox="0 0 100 100" className={clsx('fill-current', className)}>
          <circle cx="50" cy="28" r="21" />
          <circle cx="27" cy="56" r="21" />
          <circle cx="73" cy="56" r="21" />
          <path d="M46 54 L36 94 L64 94 L54 54 Z" />
        </svg>
      );
    default:
      return <span>{suit}</span>;
  }
};

// Royal Crown for King (K)
export const KingCrown = ({ isRed, className = '' }) => (
  <svg viewBox="0 0 100 70" className={clsx('fill-current', className)}>
    <path d="M10 60 L90 60 L85 20 L65 40 L50 10 L35 40 L15 20 Z" />
    <circle cx="50" cy="6" r="4" fill="#fbbf24" />
    <circle cx="15" cy="16" r="3.5" fill="#fbbf24" />
    <circle cx="85" cy="16" r="3.5" fill="#fbbf24" />
    <circle cx="50" cy="35" r="4" fill={isRed ? '#ffffff' : '#fbbf24'} />
    <rect x="20" y="52" width="60" height="4" rx="2" fill="#fbbf24" />
  </svg>
);

// Royal Tiara for Queen (Q)
export const QueenTiara = ({ isRed, className = '' }) => (
  <svg viewBox="0 0 100 70" className={clsx('fill-current', className)}>
    <path d="M15 55 Q50 65 85 55 Q75 25 50 15 Q25 25 15 55 Z" opacity="0.9" />
    <path d="M50 10 L56 22 L68 24 L59 32 L62 44 L50 38 L38 44 L41 32 L32 24 L44 22 Z" fill="#fbbf24" />
    <circle cx="28" cy="30" r="3" fill="#fbbf24" />
    <circle cx="72" cy="30" r="3" fill="#fbbf24" />
  </svg>
);

// Knight Helm for Jack (J)
export const JackHelm = ({ isRed, className = '' }) => (
  <svg viewBox="0 0 100 75" className={clsx('fill-current', className)}>
    <path d="M25 50 Q25 15 50 12 Q75 15 75 50 L68 62 L32 62 Z" />
    <path d="M35 32 L65 32 L62 40 L38 40 Z" fill="#fbbf24" />
    <circle cx="50" cy="22" r="3" fill="#fbbf24" />
    <path d="M48 6 Q50 0 54 2 Q60 6 56 12 Z" fill="#ef4444" />
  </svg>
);

// Grand Filigree Ace Center
export const GrandAce = ({ suit, isRed, isTrump, className = '' }) => (
  <div className="relative flex flex-col items-center justify-center">
    {/* Ornate Gold Sunburst Ring for Turap Ace */}
    {isTrump && (
      <div className="absolute inset-0 -m-3 rounded-full border border-amber-400/40 bg-radial from-amber-400/15 via-transparent to-transparent animate-spin-slow pointer-events-none" />
    )}
    <SuitIcon
      suit={suit}
      className={clsx(
        'drop-shadow-md',
        className,
        isRed ? 'text-red-600' : 'text-slate-950'
      )}
    />
  </div>
);
