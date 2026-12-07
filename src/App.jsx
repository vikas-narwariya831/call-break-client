import React, { useCallback, useEffect, useState } from 'react';
import { SocketProvider, useSocket } from './context/SocketContext';
import { Lobby } from './components/Lobby';
import { Table } from './components/Table';
import { BiddingModal } from './components/BiddingModal';
import { Scoreboard } from './components/Scoreboard';
import { RoundStartCinematic } from './components/RoundStartCinematic';
import confetti from 'canvas-confetti';
import { cardAudio } from './utils/audio';
import { useLanguage } from './context/LanguageContext';
import { translateGameError } from './utils/translations';

function GameRoot() {
  const { t } = useLanguage();
  const {
    connected, joining, gameState, mySeatIndex, profile, setPlayerName, setAvatar, errorMsg,
    inviteCode, createRoom, joinRoom, leaveRoom, placeBid, playCard, nextRound, playAgain,
    reaction, sendReaction
  } = useSocket();

  const [scoreboardForRound, setScoreboardForRound] = useState(null);
  const [introDoneForRound, setIntroDoneForRound] = useState('');
  const phase = gameState?.phase;
  const roomId = gameState?.roomId;
  const trumpSuit = gameState?.trumpSuit ?? '♠';
  const roundKey = gameState && gameState.matchId + ':' + gameState.currentRound;
  const finishIntro = useCallback(() => setIntroDoneForRound(roundKey), [roundKey]);
  const myPlayer = gameState?.players[mySeatIndex];
  const myResult = gameState?.matchResult?.find(result => result.id === myPlayer?.id);
  const isRoundEnd = phase === 'ROUND_END';
  const isGameOver = phase === 'GAME_OVER';
  const winningMatch = isGameOver && myResult?.won && myResult?.eligible ? gameState.matchId : null;
  const myRoundPenalty = gameState?.roundHistory.at(-1)?.scores[mySeatIndex]?.circle;
  const lastCard = gameState?.currentTrick.at(-1)?.card;
  const leadCard = gameState?.currentTrick[0]?.card;
  const turapCut = lastCard?.suit === trumpSuit && leadCard?.suit !== trumpSuit ? lastCard.id : null;

  useEffect(() => {
    if (winningMatch) confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
  }, [winningMatch]);

  useEffect(() => {
    if (turapCut) cardAudio.playTurapCut();
  }, [roundKey, turapCut]);

  useEffect(() => {
    if (phase === 'TRICK_WON') cardAudio.playTrickWon();
    if (phase === 'ROUND_END') {
      if (myRoundPenalty) cardAudio.playCirclePenalty();
      else cardAudio.playTrickWon();
    }
  }, [phase, myRoundPenalty]);

  if (!gameState) {
    return <Lobby
      profile={profile} setPlayerName={setPlayerName} setAvatar={setAvatar}
      onCreateRoom={createRoom} onJoinRoom={joinRoom} inviteCode={inviteCode}
      connected={connected} joining={joining} errorMsg={errorMsg}
    />;
  }

  const shouldShowIntro = connected && phase === 'BIDDING' && introDoneForRound !== roundKey;
  const leadPlayer = gameState.players[gameState.trumpSeatIndex];
  const firstLead = gameState.trumpSeatIndex === mySeatIndex
    ? t('You lead the first trick')
    : leadPlayer && t('{name} leads the first trick', { name: leadPlayer.name });
  const isMyBiddingTurn = connected && !shouldShowIntro && phase === 'BIDDING'
    && gameState.currentTurnIndex === mySeatIndex;
  function exitTable() {
    setScoreboardForRound(null);
    leaveRoom();
  }

  return (
    <div className="w-full min-h-screen bg-[#040d07] select-none">
      <Table
        gameState={gameState}
        mySeatIndex={mySeatIndex}
        onPlayCard={playCard}
        onOpenScoreboard={() => setScoreboardForRound(roundKey)}
        onLeave={exitTable}
        connected={connected}
        reaction={reaction}
        onReaction={sendReaction}
        turapCut={turapCut}
        trumpSuit={trumpSuit}
        showingRoundIntro={shouldShowIntro}
      />

      {shouldShowIntro && (
        <RoundStartCinematic
          key={`intro:${roundKey}`}
          roundNumber={gameState.currentRound}
          trumpCard={gameState.trumpCard}
          firstLead={firstLead}
          onComplete={finishIntro}
        />
      )}

      <BiddingModal key={roundKey} isOpen={isMyBiddingTurn} onSubmitBid={placeBid} />

      {(scoreboardForRound === roundKey || isRoundEnd || isGameOver) && (
        <Scoreboard
          roundHistory={gameState.roundHistory}
          players={isGameOver ? gameState.matchResult : gameState.players}
          totalScores={gameState.totalScores}
          totalCircles={gameState.totalCircles}
          groupStandings={gameState.groupStandings}
          roomId={roomId}
          myResult={myResult}
          isRoundEnd={isRoundEnd}
          isGameOver={isGameOver}
          isHost={myPlayer?.id === gameState.hostId}
          connected={connected}
          onNextRound={async () => {
            const response = await (isGameOver ? playAgain() : nextRound());
            if (response.success) setScoreboardForRound(null);
          }}
          onClose={() => setScoreboardForRound(null)}
          onLeave={exitTable}
        />
      )}

      {(!connected || errorMsg) && (
        <div role="status" className="pointer-events-none fixed inset-x-0 top-2 z-[100] px-3 text-center">
          <span className="felt-toast inline-block">
            {errorMsg ? translateGameError(t, errorMsg) : t('Reconnecting… A bot is covering your seat for up to 75 seconds.')}
          </span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return <SocketProvider><GameRoot /></SocketProvider>;
}
