import React, { useState } from 'react';
import { Card } from './Card';
import { cardAudio } from '../utils/audio';
import { useViewport } from '../utils/useViewport';

export const Hand = ({ cards = [], legalMoveIds = [], onPlayCard, isMyTurn = false, isDealing = false }) => {
  const [hoveredId, setHoveredId] = useState(null);
  const { width, height } = useViewport();
  const total = cards.length;

  // Card size and overlap follow the screen, so all 13 cards always fit
  const cardHeight = width < 640 || height < 640 ? 96 : height < 820 ? 124 : 146;
  const cardWidth = cardHeight * 0.714;
  const available = Math.min(width - 24, 900);
  const spread = total > 1 ? Math.min(cardWidth * 0.55, (available - cardWidth) / (total - 1)) : 0;
  const mid = (total - 1) / 2;
  const maxAngle = width < 640 ? 9 : 13;

  return (
    <div className="relative w-full select-none" style={{ height: cardHeight + 44 }}>
      {cards.map((card, idx) => {
        const isPlayable = isMyTurn && legalMoveIds.includes(card.id);
        const isHovered = hoveredId === card.id;
        const offset = idx - mid;
        const norm = mid ? offset / mid : 0;
        const lift = isPlayable ? (isHovered ? -26 : -14) : 0;

        return (
          <div
            key={card.id}
            onMouseEnter={() => {
              setHoveredId(card.id);
              if (isPlayable) cardAudio.playClick();
            }}
            onMouseLeave={() => setHoveredId(null)}
            className="absolute bottom-6 left-1/2"
            style={{
              zIndex: idx + 1,
              transform: `translateX(calc(-50% + ${offset * spread}px)) translateY(${norm * norm * 18 + lift}px) rotate(${norm * maxAngle}deg)`,
              transition: 'transform 0.18s ease-out',
            }}
          >
            {/* Separate wrapper so the deal animation doesn't override the fan transform */}
            <div
              className={isDealing ? 'animate-deal-card' : ''}
              style={isDealing ? { animationDelay: `${idx * 45}ms` } : undefined}
            >
              <Card
                card={card}
                height={cardHeight}
                isPlayable={isPlayable}
                isDimmed={isMyTurn && !isPlayable}
                onClick={onPlayCard}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
