import React, { useState, useEffect } from 'react';
import { PlayerSeat } from './PlayerSeat';
import { TrickZone } from './TrickZone';
import { Hand } from './Hand';
import { LogOut, MessageCircle, Trophy, Volume2, VolumeX } from 'lucide-react';
import { cardAudio } from '../utils/audio';
import { SUIT_NAMES } from '../utils/suits';
import { ShareMenu } from './ShareMenu';
import { LanguageSwitch } from './LanguageSwitch';
import { useLanguage } from '../context/LanguageContext';

export const Table = ({
  gameState,
  mySeatIndex = 0,
  onPlayCard,
  onOpenScoreboard,
  onLeave,
  connected,
  reaction,
  onReaction,
  turapCut,
  trumpSuit,
  showingRoundIntro
}) => {
  const { t } = useLanguage();
  const [muted, setMuted] = useState(cardAudio.isMuted());
  const [completedDeal, setCompletedDeal] = useState(null);
  const dealKey = gameState && gameState.matchId + ':' + gameState.currentRound;
  const isDealingAnimation = !showingRoundIntro && gameState?.phase === 'BIDDING' && completedDeal !== dealKey;
  const [reactionMenu, setReactionMenu] = useState(false);
  const [expiredReaction, setExpiredReaction] = useState(null);

  useEffect(() => {
    if (!reaction) return;
    const timer = setTimeout(() => setExpiredReaction(reaction), 2400);
    return () => clearTimeout(timer);
  }, [reaction]);

  useEffect(() => {
    if (!isDealingAnimation) return;
    const timer = setTimeout(() => setCompletedDeal(dealKey), 1200);
    return () => clearTimeout(timer);
  }, [dealKey, isDealingAnimation]);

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
    roomId,
    trumpCard
  } = gameState;

  // Relative seat mapping
  const rightIndex = (mySeatIndex + 1) % 4;
  const topIndex = (mySeatIndex + 2) % 4;
  const leftIndex = (mySeatIndex + 3) % 4;

  const isMyTurn = connected && currentTurnIndex === mySeatIndex && phase === 'PLAYING';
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
    bubble: reaction && reaction !== expiredReaction && reaction.seat === index
      ? t(reaction.text)
      : phase === 'BIDDING' && bidsPlaced[index] ? t("I'll take {count}", { count: bids[index] }) : ''
  });

  return (
    <div className="room-bg relative w-full h-[100dvh] flex flex-col overflow-hidden select-none">
      {/* Top bar */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-1 px-3 py-2">
        <div className="hud-chip">
          <span className="font-mono">#{roomId}</span>
        </div>

        <div className="hud-chip">
          <span>{t('Round')} <strong className="text-amber-300">{currentRound}/{totalRounds}</strong></span>
          <span className="text-white/20">|</span>
          <span>{t('Trick')} <strong className="text-amber-300">{Math.min(currentTrickIndex + 1, 13)}/13</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleToggleMute} className="hud-chip" title={t(muted ? 'Unmute Sound' : 'Mute Sound')}>
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              cardAudio.playClick();
              onOpenScoreboard();
            }}
            className="hud-chip"
            title={t('Scorecard')}
          >
            <Trophy className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">{t('Scores')}</span>
          </button>
          <button type="button" onClick={onLeave} className="hud-chip" title={t('Leave table')} aria-label={t('Leave table')}>
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <LanguageSwitch />
      </header>

      <div className="relative z-30 flex flex-wrap items-center justify-between gap-1 px-3 pb-1">
        <ShareMenu roomId={roomId} />
        <div className="table-turap" role="group" aria-label={t('Turap is {suit}', { suit: t(SUIT_NAMES[trumpSuit]) })}>
          <span className="table-turap-card" data-red={trumpSuit === '♥' || trumpSuit === '♦'}>
            {trumpCard?.rank}{trumpSuit}
          </span>
          <span><strong>{t(SUIT_NAMES[trumpSuit])}</strong><small>{t('Turap')}</small></span>
        </div>
        <div className="relative">
          <button type="button" className="hud-chip" disabled={!connected}
            onClick={() => setReactionMenu(open => !open)} aria-expanded={reactionMenu}>
            <MessageCircle className="h-4 w-4 text-amber-300" /> {t('Reactions')}
          </button>
          {connected && reactionMenu && (
            <div className="bid-panel absolute right-0 top-full mt-1 flex w-52 flex-wrap gap-1 p-2">
              {gameState.reactions.map((text, index) => (
                <button type="button" key={text} className="hud-chip" onClick={() => {
                  onReaction(index);
                  setReactionMenu(false);
                }}>{t(text)}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table: wooden rail around felt, opponents seated on the rim */}
      <div className="relative flex-1 min-h-0 mx-1 sm:mx-6">
        <div className="table-rail absolute inset-x-0 top-6 bottom-0 mx-auto max-w-5xl">
          <div className="table-felt">
            <div className="table-line" />
            <div className="table-emblem">
              <span className="text-6xl sm:text-8xl leading-none">{trumpSuit}</span>
              <span className="text-[10px] sm:text-xs uppercase">{t('Call Break')}</span>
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
            turapCut={turapCut}
            trumpSuit={trumpSuit}
          />
        </div>
      </div>

      {/* My seat and hand */}
      <div className="relative z-30 flex flex-col items-center pb-1">
        <div className="flex items-center gap-3 -mt-4">
          <PlayerSeat {...seatProps(mySeatIndex)} isMe bubbleSide="top" />
          {isMyTurn && <span className="felt-toast">{t('Your turn')}</span>}
        </div>
        <div className={showingRoundIntro ? 'invisible w-full' : 'w-full'}>
          <Hand
            cards={myHand}
            legalMoveIds={legalMoveIds}
            onPlayCard={onPlayCard}
            isMyTurn={isMyTurn}
            isDealing={isDealingAnimation}
          />
        </div>
      </div>
    </div>
  );
};
