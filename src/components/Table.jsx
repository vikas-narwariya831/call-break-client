import React, { useState, useEffect } from 'react';
import { PlayerSeat } from './PlayerSeat';
import { TrickZone } from './TrickZone';
import { Hand } from './Hand';
import { Trophy, Volume2, VolumeX } from 'lucide-react';
import { cardAudio } from '../utils/audio';

export const Table = ({
  gameState,
  mySeatIndex = 0,
  onPlayCard,
  onOpenScoreboard
}) => {
  const [muted, setMuted] = useState(cardAudio.isMuted());
  const [isDealingAnimation, setIsDealingAnimation] = useState(false);

  // Trigger dealing animation whenever a new round starts
  useEffect(() => {
    if (gameState?.phase === 'BIDDING' && gameState?.currentTrickIndex === 0) {
      setIsDealingAnimation(true);
      const timer = setTimeout(() => {
        setIsDealingAnimation(false);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [gameState?.currentRound, gameState?.phase]);

  if (!gameState) return null;

  const handleToggleMute = () => {
    const isMuted = cardAudio.toggleMute();
    setMuted(isMuted);
  };

  const {
    players,
    currentTurnIndex,
    dealerIndex,
    bids,
    bidsPlaced,
    tricksWon,
    totalScores,
    totalCircles,
    currentTrick,
    lastTrickWinner,
    phase,
    currentRound,
    totalRounds,
    currentTrickIndex,
    myHand,
    legalMoveIds,
    roomId
  } = gameState;

  // Relative seat mapping
  const rightIndex = (mySeatIndex + 1) % 4;
  const topIndex = (mySeatIndex + 2) % 4;
  const leftIndex = (mySeatIndex + 3) % 4;

  const isMyTurn = currentTurnIndex === mySeatIndex && phase === 'PLAYING';
  const isTrickWonPhase = phase === 'TRICK_WON';

  const seatProps = (index) => ({
    player: players[index],
    isTurn: currentTurnIndex === index && (phase === 'PLAYING' || phase === 'BIDDING'),
    isDealer: dealerIndex === index,
    bid: bids[index],
    bidPlaced: bidsPlaced[index],
    won: tricksWon[index],
    totalScore: totalScores[index],
    circles: totalCircles[index],
    bubble: phase === 'BIDDING' && bidsPlaced[index] ? `I'll take ${bids[index]}` : ''
  });

  return (
    <div className="room-bg relative w-full h-[100dvh] flex flex-col overflow-hidden select-none">
      {/* Top bar */}
      <header className="relative z-30 flex items-center justify-between px-3 py-2">
        <div className="hud-chip">
          <span className="text-amber-300 text-base leading-none">♠</span>
          <span className="font-mono">#{roomId}</span>
        </div>

        <div className="hud-chip">
          <span>Round <strong className="text-amber-300">{currentRound}/{totalRounds}</strong></span>
          <span className="text-white/20">|</span>
          <span>Trick <strong className="text-amber-300">{Math.min(currentTrickIndex + 1, 13)}/13</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleToggleMute} className="hud-chip" title={muted ? 'Unmute Sound' : 'Mute Sound'}>
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              cardAudio.playClick();
              onOpenScoreboard();
            }}
            className="hud-chip"
            title="Scorecard"
          >
            <Trophy className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Scores</span>
          </button>
        </div>
      </header>

      {/* Table: wooden rail around felt, opponents seated on the rim */}
      <div className="relative flex-1 min-h-0 mx-1 sm:mx-6">
        <div className="table-rail absolute inset-x-0 top-6 bottom-0 mx-auto max-w-5xl">
          <div className="table-felt">
            <div className="table-line" />
            <div className="table-emblem">
              <span className="text-6xl sm:text-8xl leading-none">♠</span>
              <span className="text-[10px] sm:text-xs tracking-[0.5em]">CALL BREAK</span>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 mx-auto max-w-5xl pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
            <PlayerSeat {...seatProps(topIndex)} fanBeside />
          </div>
          <div className="absolute left-0 top-[27%] sm:top-1/2 -translate-y-1/2 z-20">
            <PlayerSeat {...seatProps(leftIndex)} bubbleSide="right" />
          </div>
          <div className="absolute right-0 top-[27%] sm:top-1/2 -translate-y-1/2 z-20">
            <PlayerSeat {...seatProps(rightIndex)} bubbleSide="left" />
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-center pt-8 z-10">
          <TrickZone
            currentTrick={currentTrick}
            mySeatIndex={mySeatIndex}
            players={players}
            lastTrickWinner={lastTrickWinner}
            isTrickWonPhase={isTrickWonPhase}
          />
        </div>
      </div>

      {/* My seat and hand */}
      <div className="relative z-30 flex flex-col items-center pb-1">
        <div className="flex items-center gap-3 -mt-4">
          <PlayerSeat {...seatProps(mySeatIndex)} isMe bubbleSide="top" />
          {isMyTurn && <span className="felt-toast">Your turn</span>}
        </div>
        <Hand
          cards={myHand}
          legalMoveIds={legalMoveIds}
          onPlayCard={onPlayCard}
          isMyTurn={isMyTurn}
          isDealing={isDealingAnimation}
        />
      </div>
    </div>
  );
};
