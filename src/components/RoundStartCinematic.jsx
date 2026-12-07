import React, { useEffect, useState } from 'react';
import { Card } from './Card';
import { CardBack } from './CardBack';
import { cardAudio } from '../utils/audio';
import { useViewport } from '../utils/useViewport';
import { SUIT_NAMES } from '../utils/suits';
import { useLanguage } from '../context/LanguageContext';

const SEATS = ['bottom', 'left', 'top', 'right'];
const FLIGHTS = 12;
const GAP_MS = 48;
const REVEAL_MS = 2250;
const FLIGHT_MS = 450;
const DEFAULT_CARD = { rank: 'A', suit: '♠' };

export const RoundStartCinematic = ({ roundNumber = 1, trumpCard, firstLead, onComplete }) => {
  const { t } = useLanguage();
  const revealedCard = trumpCard ?? DEFAULT_CARD;
  const suitName = t(SUIT_NAMES[revealedCard.suit]);
  const [dealing, setDealing] = useState(false);
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const { width, height } = useViewport();
  const cardHeight = Math.round(Math.min(width * 0.34, height * 0.25, 168));

  useEffect(() => {
    const timers = reducedMotion
      ? [setTimeout(onComplete, 1800)]
      : [
        setTimeout(() => cardAudio.playDealSwoosh(), 45),
        setTimeout(() => cardAudio.playTrickWon(), 530),
        setTimeout(() => {
          setDealing(true);
          cardAudio.playDealSwoosh();
        }, REVEAL_MS),
        setTimeout(onComplete, REVEAL_MS + (FLIGHTS - 1) * GAP_MS + FLIGHT_MS)
      ];

    function skipWhenHidden() {
      if (document.hidden) onComplete();
    }

    document.addEventListener('visibilitychange', skipWhenHidden);
    return () => {
      timers.forEach(timer => clearTimeout(timer));
      document.removeEventListener('visibilitychange', skipWhenHidden);
    };
  }, [onComplete, reducedMotion]);

  return (
    <div className="round-intro" data-stage={dealing ? 'deal' : 'reveal'} style={{ '--reveal-height': `${cardHeight}px` }}>
      <div className="round-intro-light" aria-hidden="true" />
      <div className="round-intro-deck deck-stack-3d rounded-md" aria-hidden="true">
        <CardBack height={`${Math.round(cardHeight * 0.72)}px`} color="red" />
      </div>

      {dealing ? (
        <div className="round-intro-flights" aria-hidden="true">
          {Array.from({ length: FLIGHTS }, (_, index) => (
            <div key={index} className={`deal-flight deal-flight--${SEATS[index % SEATS.length]}`}
              style={{ animationDelay: `${index * GAP_MS}ms`, animationDuration: `${FLIGHT_MS}ms` }}>
              <CardBack height={`${Math.round(cardHeight * 0.59)}px`} color="red" />
            </div>
          ))}
        </div>
      ) : (
        <div className="turap-reveal" aria-hidden="true">
          <div className="turap-reveal-glow" />
          <div className="turap-reveal-card">
            <div className="turap-reveal-back">
              <CardBack height={`${cardHeight}px`} color="red" />
            </div>
            <div className="turap-reveal-face">
              <Card card={revealedCard} height={cardHeight} />
            </div>
          </div>
        </div>
      )}

      <p className="round-intro-caption" role="status">
        <span>{t('Round {number}', { number: roundNumber })} · {t(dealing ? 'Dealing cards' : 'Turap revealed')}</span>
        <strong>{t('{symbol} {suit} Turap', { symbol: revealedCard.suit, suit: suitName })}</strong>
        {!dealing && revealedCard.rank === 'J' && <span>{t('First Gulam')}</span>}
        {firstLead && <span>{firstLead}</span>}
      </p>
      <button type="button" className="hud-chip round-intro-skip" onClick={onComplete}>{t('Skip animation')}</button>
    </div>
  );
};
