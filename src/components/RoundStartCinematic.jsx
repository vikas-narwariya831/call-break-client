import React, { useEffect } from 'react';
import { CardBack } from './CardBack';
import { cardAudio } from '../utils/audio';

const SEATS = ['left', 'top', 'right', 'bottom'];
const FLIGHTS = 20;
const GAP_MS = 80;

// Shuffle-and-deal shown directly on the table: cards fly from the deck to each seat
export const RoundStartCinematic = ({ roundNumber = 1, onComplete }) => {
  useEffect(() => {
    cardAudio.playDealSwoosh();
    const again = setTimeout(() => cardAudio.playDealSwoosh(), 800);
    const done = setTimeout(() => onComplete?.(), FLIGHTS * GAP_MS + 600);

    return () => {
      clearTimeout(again);
      clearTimeout(done);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden select-none">
      <div className="deck-stack-3d rounded-md">
        <CardBack height="110px" color="red" />
      </div>

      {Array.from({ length: FLIGHTS }).map((_, i) => (
        <div
          key={i}
          className={`deal-flight deal-flight--${SEATS[i % 4]}`}
          style={{ animationDelay: `${i * GAP_MS}ms` }}
        >
          <CardBack height="90px" color="red" />
        </div>
      ))}

      <div className="round-ribbon">
        <strong>Round {roundNumber}</strong>
        <span>♠ Spades is Turap</span>
      </div>
    </div>
  );
};
