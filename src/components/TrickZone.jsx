import React from 'react';
import clsx from 'clsx';
import { Card } from './Card';
import { useViewport } from '../utils/useViewport';
import { useLanguage } from '../context/LanguageContext';

const POSITIONS = ['bottom', 'right', 'top', 'left'];

export const TrickZone = ({
  currentTrick = [],
  mySeatIndex = 0,
  players = [],
  lastTrickWinner = null,
  isTrickWonPhase = false,
  turapCut,
  trumpSuit
}) => {
  const { t } = useLanguage();
  const { width, height } = useViewport();
  const cardHeight = width < 640 || height < 640 ? 80 : height < 820 ? 100 : 124;
  const positionOf = (seat) => POSITIONS[(seat - mySeatIndex + 4) % 4];
  const winnerPos = isTrickWonPhase && lastTrickWinner ? positionOf(lastTrickWinner.playerIndex) : null;

  return (
    <div className="relative" style={{ width: cardHeight * 2.5, height: cardHeight * 2.3 }}>
      {currentTrick.map((play) => {
        const pos = positionOf(play.playerIndex);
        return (
          <div key={play.card.id} className={clsx('trick-slot', `trick-slot--${pos}`)}>
            <div className={clsx(`play-from-${pos}`, winnerPos && `fly-winner-${winnerPos}`)}>
              <Card card={play.card} height={cardHeight} />
            </div>
          </div>
        );
      })}

      {winnerPos && (
        <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none">
          <div className="felt-toast">
            {winnerPos === 'bottom' ? t('You win the trick') : t('{name} wins the trick', { name: players[lastTrickWinner.playerIndex]?.name.replace(' (Bot)', '') })}
          </div>
        </div>
      )}
      {turapCut && (
        <div key={turapCut} className="pointer-events-none absolute inset-x-0 top-0 z-50 flex justify-center">
          <span className="felt-toast turap-cut">{trumpSuit} {t('Turap cut!')}</span>
        </div>
      )}
    </div>
  );
};
