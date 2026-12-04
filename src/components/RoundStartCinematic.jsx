import React, { useEffect, useState } from 'react';
import { Card } from './Card';
import { Sparkles, Crown } from 'lucide-react';
import { cardAudio } from '../utils/audio';

export const RoundStartCinematic = ({
  roundNumber = 1,
  onComplete
}) => {
  // Stage 1: 'TURAP_REVEAL' (0 to 1.8s) -> Turap card flies to center and flips
  // Stage 2: 'CARD_DEAL' (1.8s to 3.2s) -> Turap card slides away & 13 cards fly to players
  // Stage 3: 'DONE' (3.2s) -> Callback triggered
  const [stage, setStage] = useState('TURAP_REVEAL');

  useEffect(() => {
    // Play dramatic Turap reveal sound
    cardAudio.playTrickWon();

    const dealTimer = setTimeout(() => {
      setStage('CARD_DEAL');
      cardAudio.playDealSwoosh();
    }, 1800);

    const completeTimer = setTimeout(() => {
      setStage('DONE');
      if (onComplete) onComplete();
    }, 3200);

    return () => {
      clearTimeout(dealTimer);
      clearTimeout(completeTimer);
    };
  }, []);

  if (stage === 'DONE') return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-500 animate-in fade-in select-none">
      {/* ========================================================
          STAGE 1: TURAP CUT & REVEAL (Turap nikalna animation)
          ======================================================== */}
      {stage === 'TURAP_REVEAL' && (
        <div className="flex flex-col items-center justify-center animate-in zoom-in-75 duration-500 text-center">
          {/* Round Tag */}
          <div className="px-4 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 font-black text-xs uppercase tracking-widest mb-4 shadow-lg animate-pulse">
            ★ Round {roundNumber} Beginning ★
          </div>

          {/* Golden Rotating Aura */}
          <div className="relative flex items-center justify-center my-2">
            <div className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full bg-gradient-to-tr from-amber-500/30 via-yellow-400/20 to-transparent blur-xl animate-spin-slow" />
            <div className="relative transform hover:scale-105 transition-transform duration-300 shadow-[0_0_50px_rgba(245,158,11,0.6)] ring-4 ring-amber-400 rounded-xl">
              {/* Real Ace of Spades (Turap) */}
              <Card card={{ rank: 'A', suit: '♠' }} />
            </div>
          </div>

          {/* Turap Announcement Banner */}
          <div className="mt-5 flex flex-col items-center">
            <div className="flex items-center gap-2 text-2xl sm:text-3xl font-black text-white tracking-wide drop-shadow-md">
              <span className="text-3xl sm:text-4xl text-amber-400 font-serif">♠</span>
              <span>SPADES IS TURAP</span>
              <span className="text-3xl sm:text-4xl text-amber-400 font-serif">♠</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-300 font-extrabold tracking-wider uppercase mt-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Permanent Trump Suit • Cuts all other suits!
            </p>
          </div>
        </div>
      )}

      {/* ========================================================
          STAGE 2: RAPID CARD DEALING FLIGHT (Cards distribute hona)
          ======================================================== */}
      {stage === 'CARD_DEAL' && (
        <div className="flex flex-col items-center justify-center text-center animate-in fade-in duration-300">
          {/* Center 3D Deck with Cards Flying in 4 Directions */}
          <div className="relative w-28 h-40 flex items-center justify-center">
            {/* Base Deck Stack */}
            <div className="relative deck-stack-3d rounded-xl">
              <Card faceDown />
            </div>

            {/* Simulated flying cards toward 4 seats */}
            <div className="absolute w-20 h-28 card-back-pattern border-2 border-amber-400/80 rounded-xl shadow-2xl animate-deal-fly-bottom" />
            <div className="absolute w-16 h-22 card-back-pattern border border-amber-400/80 rounded-xl shadow-xl animate-deal-fly-top" />
            <div className="absolute w-16 h-22 card-back-pattern border border-amber-400/80 rounded-xl shadow-xl animate-deal-fly-left" />
            <div className="absolute w-16 h-22 card-back-pattern border border-amber-400/80 rounded-xl shadow-xl animate-deal-fly-right" />
          </div>

          <div className="mt-6 flex flex-col items-center">
            <div className="px-5 py-2 rounded-full bg-slate-950/90 border border-emerald-400/60 shadow-[0_0_20px_rgba(16,185,129,0.5)]">
              <span className="text-sm font-black text-emerald-300 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                Distributing 13 Cards to each player...
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
