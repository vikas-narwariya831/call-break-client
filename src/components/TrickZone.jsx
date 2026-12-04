import React from 'react';
import { Card } from './Card';
import clsx from 'clsx';
import { Crown, Sparkles } from 'lucide-react';

export const TrickZone = ({
  currentTrick = [],
  mySeatIndex = 0,
  players = [],
  lastTrickWinner = null,
  isTrickWonPhase = false,
  isDealing = false
}) => {
  // Map playerIndex to visual position relative to current user
  const getRelativePosition = (playerIndex) => {
    const diff = (playerIndex - mySeatIndex + 4) % 4;
    switch (diff) {
      case 0: return { pos: 'bottom', rotate: 0, flyClass: 'fly-winner-bottom' };
      case 1: return { pos: 'right', rotate: -6, flyClass: 'fly-winner-right' };
      case 2: return { pos: 'top', rotate: 4, flyClass: 'fly-winner-top' };
      case 3: return { pos: 'left', rotate: 6, flyClass: 'fly-winner-left' };
      default: return { pos: 'bottom', rotate: 0, flyClass: 'fly-winner-bottom' };
    }
  };

  const getPositionClasses = (pos) => {
    switch (pos) {
      case 'bottom':
        return 'translate-y-14 sm:translate-y-18';
      case 'top':
        return '-translate-y-14 sm:-translate-y-18';
      case 'left':
        return '-translate-x-16 sm:-translate-x-22';
      case 'right':
        return 'translate-x-16 sm:translate-x-22';
      default:
        return '';
    }
  };

  const winnerRelPos = lastTrickWinner ? getRelativePosition(lastTrickWinner.playerIndex) : null;

  return (
    <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full border-4 border-amber-500/25 bg-emerald-950/45 felt-texture flex items-center justify-center shadow-[inset_0_0_120px_rgba(0,0,0,0.9)]">
      {/* Table Center Felt Emblem */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-20">
        <span className="text-8xl sm:text-9xl text-amber-300 font-serif leading-none">♠</span>
        <span className="text-xs uppercase tracking-widest text-amber-200 font-black mt-1">
          CALL BREAK
        </span>
      </div>

      {/* Dealing Deck Animation */}
      {isDealing && (
        <div className="absolute flex flex-col items-center justify-center z-30 animate-pulse">
          <div className="relative deck-stack-3d rounded-xl">
            <Card faceDown className="w-18 h-27 sm:w-22 sm:h-33" />
          </div>
          <span className="text-xs font-black uppercase tracking-wider text-amber-400 bg-black/70 px-3.5 py-1 rounded-full mt-3 border border-amber-400/40 shadow-lg">
            Dealing 13 Cards to each player...
          </span>
        </div>
      )}

      {/* Cards Played in this Trick */}
      {!isDealing && currentTrick.map((play) => {
        const { pos, rotate } = getRelativePosition(play.playerIndex);
        const flyToWinnerClass = isTrickWonPhase && winnerRelPos ? winnerRelPos.flyClass : '';

        return (
          <div
            key={play.card.id}
            className={clsx(
              'absolute transition-all duration-300 z-20 flex flex-col items-center',
              getPositionClasses(pos),
              flyToWinnerClass
            )}
          >
            <Card card={play.card} rotation={rotate} />
            <div className="text-[10px] text-center mt-1 text-amber-200 font-bold bg-slate-950/90 border border-white/10 px-2.5 py-0.5 rounded-full shadow-lg">
              {players[play.playerIndex]?.name || `Seat ${play.playerIndex + 1}`}
            </div>
          </div>
        );
      })}

      {/* Trick Winner Announcement Spotlight Banner */}
      {isTrickWonPhase && lastTrickWinner && (
        <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md rounded-full flex flex-col items-center justify-center p-6 text-center animate-in zoom-in duration-300 z-40 border-2 border-amber-400/60 shadow-[0_0_60px_rgba(245,158,11,0.5)]">
          <div className="w-12 h-12 rounded-full bg-amber-400/20 border border-amber-400 flex items-center justify-center mb-2 animate-bounce">
            <Crown className="w-7 h-7 text-amber-400" />
          </div>
          <span className="text-[11px] uppercase tracking-widest text-amber-300 font-extrabold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Trick Won by
          </span>
          <span className="text-xl sm:text-2xl font-black text-white mt-0.5 drop-shadow-md">
            {players[lastTrickWinner.playerIndex]?.name}
          </span>
          <div className="mt-2.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-yellow-300 px-4 py-1 rounded-full shadow-md flex items-center gap-1.5">
            <span>Winning Card:</span>
            <strong>{lastTrickWinner.winningCard?.rank} {lastTrickWinner.winningCard?.suit}</strong>
          </div>
        </div>
      )}

      {/* Empty Trick Waiting Notice */}
      {currentTrick.length === 0 && !isTrickWonPhase && !isDealing && (
        <div className="flex flex-col items-center text-amber-300/40 text-xs font-bold tracking-widest uppercase">
          <span>Lead the Trick</span>
        </div>
      )}
    </div>
  );
};
