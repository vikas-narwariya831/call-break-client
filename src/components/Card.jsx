import React from 'react';
import PlayingCardsPackage from '@heruka_urgyen/react-playing-cards';
import clsx from 'clsx';
import { CardBack } from './CardBack';

// Resolve CJS / ESM interop for react-playing-cards component
const ReactCard = typeof PlayingCardsPackage === 'function'
  ? PlayingCardsPackage
  : (PlayingCardsPackage?.default || PlayingCardsPackage);

// Convert card rank & suit into react-playing-cards format ('Ts', 'Kh', etc.)
const SUIT_CODES = { '♠': 's', '♥': 'h', '♦': 'd', '♣': 'c' };
const getCardCode = (rank, suit) => `${rank === '10' ? 'T' : rank}${SUIT_CODES[suit] || 's'}`;

export const Card = ({
  card,
  height = 138,
  isPlayable = false,
  isDimmed = false,
  onClick,
  faceDown = false,
  className = ''
}) => {
  if (faceDown) {
    return (
      <div className={clsx('playing-card', className)}>
        <CardBack height={`${height}px`} color="red" />
      </div>
    );
  }

  return (
    <div
      onClick={() => isPlayable && onClick && onClick(card.id)}
      className={clsx(
        'playing-card',
        isPlayable && 'playing-card--playable cursor-pointer',
        isDimmed && 'playing-card--dimmed',
        className
      )}
    >
      <ReactCard card={getCardCode(card.rank, card.suit)} height={`${height}px`} className="pointer-events-none block" />
    </div>
  );
};
