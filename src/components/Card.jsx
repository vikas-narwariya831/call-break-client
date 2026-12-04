import React from 'react';
import PlayingCardsPackage from '@heruka_urgyen/react-playing-cards';
import clsx from 'clsx';
import { cardAudio } from '../utils/audio';
import { CardBack } from './CardBack';

// Resolve CJS / ESM interop for react-playing-cards component
const ReactCard = typeof PlayingCardsPackage === 'function'
  ? PlayingCardsPackage
  : (PlayingCardsPackage?.default || PlayingCardsPackage);

// Convert card rank & suit into react-playing-cards format ('Ts', 'Kh', etc.)
const getCardCode = (rank, suit) => {
  const rankMap = {
    '10': 'T', 'A': 'A', 'K': 'K', 'Q': 'Q', 'J': 'J',
    '9': '9', '8': '8', '7': '7', '6': '6',
    '5': '5', '4': '4', '3': '3', '2': '2'
  };
  const suitMap = { '♠': 's', '♥': 'h', '♦': 'd', '♣': 'c' };
  const r = rankMap[rank] || rank;
  const s = suitMap[suit] || 's';
  return `${r}${s}`;
};

export const Card = ({
  card,
  isPlayable = false,
  isTurnActive = false,
  isHovered = false,
  onClick,
  small = false,
  faceDown = false,
  className = '',
  rotation = 0,
  style = {}
}) => {
  const cardCode = card ? getCardCode(card.rank, card.suit) : 'As';
  const isTrump = card?.suit === '♠';

  const handleClick = (e) => {
    e.stopPropagation();
    if (isPlayable && onClick) {
      cardAudio.playCardSnap();
      onClick(card.id);
    }
  };

  const heightStyle = small ? '54px' : '138px';

  if (faceDown) {
    return (
      <div
        style={{
          ...style,
          transform: rotation ? `rotate(${rotation}deg)` : style.transform,
          display: 'inline-block',
          flexShrink: 0,
        }}
        className={clsx(
          'relative select-none cursor-default',
          'drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]',
          className
        )}
      >
        <CardBack height={heightStyle} color="red" />
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      style={{
        ...style,
        transform: rotation ? `rotate(${rotation}deg)` : style.transform,
        display: 'inline-block',
        flexShrink: 0,
        position: 'relative',
      }}
      className={clsx(
        'select-none cursor-default transition-all duration-150',
        isPlayable && 'cursor-pointer',
        className
      )}
    >
      {/* Card face from react-playing-cards library */}
      <div
        style={{
          borderRadius: '5px',
          overflow: 'hidden',
          display: 'inline-block',
          position: 'relative',
          // Realistic card shadow
          boxShadow: isHovered
            ? '0 16px 36px rgba(0,0,0,0.65), 0 2px 4px rgba(0,0,0,0.4)'
            : '0 4px 14px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.3)',
          // Playable: subtle warm glow only — no border outline
          filter: isPlayable && isHovered
            ? 'drop-shadow(0 0 10px rgba(245,200,66,0.85)) brightness(1.04)'
            : isPlayable
              ? 'drop-shadow(0 0 5px rgba(245,200,66,0.5))'
              : 'none',
          // No outline at all — cleaner look
          outline: 'none',
          border: '1px solid rgba(203,213,225,0.4)',
          // Non-playable during your turn: very subtle dim + desaturate
          opacity: isTurnActive && !isPlayable ? 0.82 : 1,
          filter: isTurnActive && !isPlayable
            ? 'grayscale(30%) brightness(0.85)'
            : isPlayable && isHovered
              ? 'drop-shadow(0 0 10px rgba(245,200,66,0.85)) brightness(1.04)'
              : isPlayable
                ? 'drop-shadow(0 0 5px rgba(245,200,66,0.5))'
                : 'none',
        }}
      >
        {ReactCard && (
          <ReactCard card={cardCode} height={heightStyle} className="pointer-events-none block" />
        )}
        {/* Subtle card sheen */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%)',
            pointerEvents: 'none',
            borderRadius: '5px',
          }}
        />
      </div>

      {/* Turap badge — only on spades when it's your turn & card is playable */}
      {isTrump && isPlayable && (
        <div
          style={{
            position: 'absolute',
            bottom: '-6px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #92400e, #d97706)',
            color: '#fef3c7',
            fontSize: '7px',
            fontWeight: 900,
            letterSpacing: '0.08em',
            padding: '1px 5px',
            borderRadius: '3px',
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
            zIndex: 10,
          }}
        >
          TURAP
        </div>
      )}
    </div>
  );
};
