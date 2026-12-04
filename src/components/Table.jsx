import React, { useState, useEffect } from 'react';
import { PlayerSeat } from './PlayerSeat';
import { TrickZone } from './TrickZone';
import { Hand } from './Hand';
import { WonTricksPile } from './WonTricksPile';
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
      cardAudio.playDealSwoosh();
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

  return (
    <div className="relative w-full min-h-screen flex flex-col justify-between bg-[#040d07] p-2 sm:p-4 select-none perspective-container">
      {/* Top Header Bar */}
      <header className="w-full px-4 py-2 flex items-center justify-between z-30 bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl text-amber-400 leading-none">♠</span>
            <span
              className="text-sm sm:text-base font-bold tracking-wide text-amber-100"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              Call Break
            </span>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-md bg-black/40 text-amber-400/80 font-mono border border-white/8">
            #{roomId}
          </span>
        </div>

        {/* Center Round & Trump Badges */}
        <div className="hidden sm:flex items-center gap-3 bg-black/50 px-4 py-1.5 rounded-xl border border-white/10 text-xs shadow-inner">
          <div className="text-slate-300">
            Round: <strong className="text-amber-400 font-bold">{currentRound}</strong>/{totalRounds}
          </div>
          <span className="text-slate-600">|</span>
          <div className="text-slate-300">
            Trick: <strong className="text-emerald-400 font-bold">{Math.min(currentTrickIndex + 1, 13)}</strong>/13
          </div>
          <span className="text-slate-600">|</span>
          <div className="text-amber-300 font-black flex items-center gap-1.5">
            <span className="text-base">♠</span>
            <span>TURAP (Trump)</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleToggleMute}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          <button
            onClick={() => {
              cardAudio.playClick();
              onOpenScoreboard();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs transition-all shadow-md active:scale-95"
          >
            <Trophy className="w-4 h-4 fill-current" />
            <span>Scorecard</span>
          </button>
        </div>
      </header>

      {/* Main Luxury Casino Felt Table (Authentic Card Theme) */}
      <div className="relative flex-1 flex flex-col justify-between items-center my-2 poker-table-outer card-theme-felt p-3 sm:p-5">
        {/* Subtle Felt Oval Betting Inlay Line */}
        <div className="absolute inset-6 sm:inset-10 rounded-[38px] felt-betting-line pointer-events-none opacity-40" />

        {/* Corner Inlaid Gold Suit Watermarks */}
        <div className="absolute top-4 left-6 text-2xl text-amber-400/20 font-serif pointer-events-none select-none">♠</div>
        <div className="absolute top-4 right-6 text-2xl text-rose-400/20 font-serif pointer-events-none select-none">♥</div>
        <div className="absolute bottom-4 left-6 text-2xl text-amber-400/20 font-serif pointer-events-none select-none">♣</div>
        <div className="absolute bottom-4 right-6 text-2xl text-rose-400/20 font-serif pointer-events-none select-none">♦</div>

        {/* TOP OPPONENT + COLLECTED TRICKS */}
        <div className="z-20 flex items-center gap-3">
          <WonTricksPile
            tricksWon={tricksWon[topIndex]}
            playerName={players[topIndex]?.name}
            isUser={false}
          />
          <PlayerSeat
            player={players[topIndex]}
            seatIndex={topIndex}
            isTurn={currentTurnIndex === topIndex}
            isDealer={dealerIndex === topIndex}
            bid={bids[topIndex]}
            bidPlaced={bidsPlaced[topIndex]}
            won={tricksWon[topIndex]}
            totalScore={totalScores[topIndex]}
            circles={totalCircles[topIndex]}
            position="top"
            cardCount={players[topIndex]?.cardCount || 0}
          />
        </div>

        {/* MIDDLE SECTION: LEFT OPPONENT, CENTER FELT ARENA, RIGHT OPPONENT */}
        <div className="w-full flex-1 flex items-center justify-between px-2 sm:px-6 max-w-6xl">
          {/* LEFT OPPONENT */}
          <div className="z-20 flex flex-col items-center gap-2">
            <PlayerSeat
              player={players[leftIndex]}
              seatIndex={leftIndex}
              isTurn={currentTurnIndex === leftIndex}
              isDealer={dealerIndex === leftIndex}
              bid={bids[leftIndex]}
              bidPlaced={bidsPlaced[leftIndex]}
              won={tricksWon[leftIndex]}
              totalScore={totalScores[leftIndex]}
              circles={totalCircles[leftIndex]}
              position="left"
              cardCount={players[leftIndex]?.cardCount || 0}
            />
            <WonTricksPile
              tricksWon={tricksWon[leftIndex]}
              playerName={players[leftIndex]?.name}
              isUser={false}
            />
          </div>

          {/* CENTER TRICK FELT ARENA */}
          <div className="z-10 flex items-center justify-center">
            <TrickZone
              currentTrick={currentTrick}
              mySeatIndex={mySeatIndex}
              players={players}
              lastTrickWinner={lastTrickWinner}
              isTrickWonPhase={isTrickWonPhase}
              isDealing={isDealingAnimation}
            />
          </div>

          {/* RIGHT OPPONENT */}
          <div className="z-20 flex flex-col items-center gap-2">
            <PlayerSeat
              player={players[rightIndex]}
              seatIndex={rightIndex}
              isTurn={currentTurnIndex === rightIndex}
              isDealer={dealerIndex === rightIndex}
              bid={bids[rightIndex]}
              bidPlaced={bidsPlaced[rightIndex]}
              won={tricksWon[rightIndex]}
              totalScore={totalScores[rightIndex]}
              circles={totalCircles[rightIndex]}
              position="right"
              cardCount={players[rightIndex]?.cardCount || 0}
            />
            <WonTricksPile
              tricksWon={tricksWon[rightIndex]}
              playerName={players[rightIndex]?.name}
              isUser={false}
            />
          </div>
        </div>

        {/* BOTTOM USER SEAT + 13-CARD HAND + USER'S WON TRICKS COLLECTION TRAY */}
        <div className="w-full flex items-end justify-between px-2 sm:px-8 z-30">
          {/* USER SEAT INFO (Left) */}
          <div className="hidden sm:block pb-2">
            <PlayerSeat
              player={players[mySeatIndex]}
              seatIndex={mySeatIndex}
              isTurn={currentTurnIndex === mySeatIndex}
              isDealer={dealerIndex === mySeatIndex}
              bid={bids[mySeatIndex]}
              bidPlaced={bidsPlaced[mySeatIndex]}
              won={tricksWon[mySeatIndex]}
              totalScore={totalScores[mySeatIndex]}
              circles={totalCircles[mySeatIndex]}
              position="bottom"
              cardCount={myHand ? myHand.length : 0}
            />
          </div>

          {/* USER'S 13-CARD HAND (Center) */}
          <div className="flex-1 flex flex-col items-center">
            <div className="sm:hidden mb-1">
              <PlayerSeat
                player={players[mySeatIndex]}
                seatIndex={mySeatIndex}
                isTurn={currentTurnIndex === mySeatIndex}
                isDealer={dealerIndex === mySeatIndex}
                bid={bids[mySeatIndex]}
                bidPlaced={bidsPlaced[mySeatIndex]}
                won={tricksWon[mySeatIndex]}
                totalScore={totalScores[mySeatIndex]}
                circles={totalCircles[mySeatIndex]}
                position="bottom"
                cardCount={myHand ? myHand.length : 0}
              />
            </div>
            <Hand
              cards={myHand}
              legalMoveIds={legalMoveIds}
              onPlayCard={onPlayCard}
              isMyTurn={isMyTurn}
              isDealing={isDealingAnimation}
            />
          </div>

          {/* USER'S WON TRICKS COLLECTION TRAY */}
          <div className="pb-3 flex flex-col items-center">
            <WonTricksPile
              tricksWon={tricksWon[mySeatIndex]}
              bid={bids[mySeatIndex]}
              playerName="You"
              isUser={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
