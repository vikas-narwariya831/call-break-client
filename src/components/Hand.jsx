import React, { useState } from 'react';
import { Card } from './Card';
import { cardAudio } from '../utils/audio';

export const Hand = ({ cards = [], legalMoveIds = [], onPlayCard, isMyTurn = false, isDealing = false }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const totalCards = cards.length;

  if (totalCards === 0) return null;

  return (
    <div className="relative flex flex-col items-center justify-end w-full pb-2 z-30 pointer-events-auto select-none">
      {/* Minimal, elegant turn indicator — no pill, just a soft golden text glow */}
      <div className="mb-3 h-6 flex items-center justify-center">
        {isMyTurn ? (
          <span
            className="text-[11px] font-bold tracking-[0.2em] uppercase"
            style={{
              color: '#f5c842',
              textShadow: '0 0 18px rgba(245,200,66,0.9), 0 0 6px rgba(245,200,66,0.6)',
              letterSpacing: '0.22em'
            }}
          >
            ♠ Your Turn — Play a Card
          </span>
        ) : (
          <span
            className="text-[10px] tracking-widest uppercase"
            style={{ color: 'rgba(148,163,184,0.5)' }}
          >
            Waiting...
          </span>
        )}
      </div>

      {/* Card Fan */}
      <div
        className="relative flex items-end justify-center"
        style={{ height: '165px', minWidth: `${Math.min(totalCards * 42, 560)}px`, maxWidth: '95vw' }}
      >
        {cards.map((card, idx) => {
          const isPlayable = isMyTurn && legalMoveIds.includes(card.id);
          const isHovered = hoveredIdx === idx;

          // Tight, even fan — all cards same spacing
          const midPoint = (totalCards - 1) / 2;
          const offset = idx - midPoint;

          // Rotation: gentle arc — max ±14° for 13 cards
          const rotationAngle = offset * (Math.min(14, 160 / totalCards) / midPoint || 1.4);

          // Parabolic vertical drop from center — center highest, edges lower
          const arcDrop = (offset * offset) * 0.7;

          // Fixed even horizontal spread — 36px gap per card
          const spread = 36;
          const xPos = offset * spread;

          // Lift on hover / playable
          let liftY = arcDrop;
          if (isHovered) liftY = arcDrop - 36;
          else if (isPlayable) liftY = arcDrop - 12;

          // Z-index
          let zIdx = 10 + idx;
          if (isHovered) zIdx = 100;
          else if (isPlayable) zIdx = 50 + idx;

          return (
            <div
              key={card.id || idx}
              onMouseEnter={() => {
                setHoveredIdx(idx);
                if (isPlayable) cardAudio.playClick();
              }}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                position: 'absolute',
                bottom: 0,
                left: '50%',
                zIndex: zIdx,
                transform: `translateX(calc(-50% + ${xPos}px)) translateY(${liftY}px) rotate(${rotationAngle}deg)`,
                transformOrigin: 'center bottom',
                transition: 'transform 0.18s cubic-bezier(0.25, 0.8, 0.25, 1)',
                animationDelay: isDealing ? `${idx * 45}ms` : undefined,
              }}
              className={isDealing ? 'animate-deal-card' : ''}
            >
              <Card
                card={card}
                isPlayable={isPlayable}
                isTurnActive={isMyTurn}
                isHovered={isHovered}
                onClick={() => onPlayCard && onPlayCard(card.id)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
